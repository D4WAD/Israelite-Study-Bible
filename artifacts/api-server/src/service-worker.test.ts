import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { onlineManager } from "@tanstack/react-query";
import { queryClient } from "../../israelite-study-bible/src/lib/queryClient";

const origin = "https://offline.test";
const workerSource = readFileSync(new URL("../../israelite-study-bible/public/sw.js", import.meta.url), "utf8");

test("offline queries still reach the service worker rather than pausing", { timeout: 1000 }, async () => {
  onlineManager.setOnline(false);
  try {
    const data = await queryClient.fetchQuery({
      queryKey: ["offline-worker-regression"],
      queryFn: async () => ["downloaded chapter"],
    });
    assert.deepEqual(data, ["downloaded chapter"]);
    assert.notEqual(queryClient.getDefaultOptions().mutations?.networkMode, "always");
  } finally {
    onlineManager.setOnline(true);
    queryClient.removeQueries({ queryKey: ["offline-worker-regression"] });
  }
});

function createWorker() {
  const listeners = new Map<string, Function>();
  const stores = new Map<string, Map<string, Response>>();
  let online = true;
  const requests: string[] = [];
  const replies: any[] = [];
  let handler = async (url: string): Promise<Response> => {
    if (url === "/") return new Response('<script src="/assets/app.js"></script><link href="/assets/app.css" rel="stylesheet">');
    return new Response("asset");
  };
  class BrowserRequest extends Request {
    constructor(input: string | Request, init?: RequestInit) {
      super(typeof input === "string" ? new URL(input, origin) : input, init);
    }
  }
  const key = (request: string | Request) => typeof request === "string"
    ? new URL(request, origin).href : request.url;
  const fetcher = async (request: string | Request) => {
    const url = new URL(key(request));
    requests.push(url.pathname + url.search);
    if (!online) throw new TypeError("Offline");
    return handler(url.pathname + url.search);
  };
  const cacheStorage = {
    async open(name: string) {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name)!;
      return {
        async put(request: string | Request, response: Response) { store.set(key(request), response.clone()); },
        async match(request: string | Request) { return store.get(key(request))?.clone(); },
        async add(request: string | Request) {
          const response = await fetcher(request);
          if (!response.ok) throw new Error("Download failed");
          store.set(key(request), response.clone());
        },
        async addAll(requests: string[]) { await Promise.all(requests.map((request) => this.add(request))); },
      };
    },
    async match(request: string | Request) {
      for (const store of stores.values()) {
        const response = store.get(key(request));
        if (response) return response.clone();
      }
    },
    async keys() { return [...stores.keys()]; },
    async delete(name: string) { return stores.delete(name); },
  };
  const context = vm.createContext({
    self: {
      location: { origin },
      addEventListener(type: string, listener: Function) { listeners.set(type, listener); },
      async skipWaiting() {},
      clients: { async claim() {}, async matchAll() { return []; } },
    },
    caches: cacheStorage,
    fetch: fetcher,
    Request: BrowserRequest,
    Response, URL, AbortController, setTimeout, clearTimeout, console,
  });
  vm.runInContext(workerSource, context);
  return {
    stores, requests, cacheStorage,
    setOnline(value: boolean) { online = value; },
    setHandler(value: typeof handler) { handler = value; },
    async install() {
      let task: Promise<unknown> | undefined;
      listeners.get("install")!({ waitUntil(value: Promise<unknown>) { task = value; } });
      await task;
    },
    async activate() {
      let task: Promise<unknown> | undefined;
      listeners.get("activate")!({ waitUntil(value: Promise<unknown>) { task = value; } });
      await task;
    },
    async navigate(path: string, mode = "navigate"): Promise<Response | undefined> {
      let response: Promise<Response> | undefined;
      const request = new BrowserRequest(path);
      Object.defineProperty(request, "mode", { value: mode });
      listeners.get("fetch")!({ request, respondWith(value: Promise<Response>) { response = value; } });
      return response;
    },
    async message(data: Record<string, unknown>) {
      let task: Promise<unknown> | undefined;
      listeners.get("message")!({
        data,
        source: { postMessage(value: unknown) { replies.push(value); } },
        waitUntil(value: Promise<unknown>) { task = value; },
      });
      await task;
      return replies.at(-1);
    },
  };
}

test("installation saves the production bundles and deep links reopen offline", async () => {
  const worker = createWorker();
  worker.setHandler(async (url) => {
    if (url === "/") return new Response('<script src="/assets/app.js"></script><link href="/assets/app.css">');
    if (url === "/assets/app.js") return new Response('import("./feature.js");');
    if (url === "/api/premium-panels") return Response.json({ panelIds: ["media-studio"] });
    return new Response("asset");
  });
  await worker.install();
  worker.setOnline(false);
  assert.match(await (await worker.navigate("/offline-library"))!.text(), /assets\/app.js/);
  assert.match(await (await worker.navigate("/assets/app.js", "cors"))!.text(), /feature.js/);
  assert.equal(await (await worker.navigate("/assets/app.css", "cors"))!.text(), "asset");
  assert.equal(await (await worker.navigate("/assets/feature.js", "cors"))!.text(), "asset");
  assert.deepEqual(await (await worker.navigate("/api/premium-panels", "cors"))!.json(), { panelIds: ["media-studio"] });
});

test("a failed required bundle prevents activation of a broken shell", async () => {
  const worker = createWorker();
  worker.setHandler(async (url) => url === "/"
    ? new Response('<script src="/assets/app.js"></script>')
    : new Response("Unavailable", { status: 503 }));
  await assert.rejects(worker.install());
});

test("an unknown offline route without a cached shell returns a real error response", async () => {
  const worker = createWorker();
  worker.setOnline(false);
  const response = await worker.navigate("/not-cached");
  assert.equal(response!.type, "error");
});

test("authentication callbacks and private APIs never enter navigation caches", async () => {
  const worker = createWorker();
  assert.equal(await worker.navigate("/api/callback?code=test"), undefined);
  assert.equal(await worker.navigate("/api/auth/user", "cors"), undefined);
  assert.equal(await worker.navigate("/api/account", "cors"), undefined);
  assert.equal(await worker.navigate("/api/__clerk/v1/client", "cors"), undefined);
  assert.equal(await worker.navigate("/sign-in"), undefined);
  assert.equal(await worker.navigate("/sign-up"), undefined);
  assert.equal(await worker.navigate("/api/study-plan/progress", "cors"), undefined);
  assert.equal(worker.stores.size, 0);
});

test("failed packs resume without redownloading successful packs and reject private entries", async () => {
  const worker = createWorker();
  let secondFailed = true;
  worker.setHandler(async (url) => {
    if (url === "/api/offline-library/manifest") return Response.json({
      revision: "test", packs: ["/pack-one", "/pack-two"],
    });
    if (url === "/pack-one") return Response.json({ items: [
      { url: "/api/books", body: [{ id: 1 }] },
      { url: "//another.test/api/books", body: "unsafe" },
      { url: "/api/auth/user", body: "private" },
    ] });
    if (secondFailed) return new Response("Unavailable", { status: 503 });
    return Response.json({ items: [{
      url: "/api/strongs/chapter?bookId=1&chapter=1&version=isb", body: { words: ["test"] },
    }] });
  });
  assert.equal((await worker.message({ type: "OFFLINE_LIBRARY_START" })).state, "installed-with-errors");
  secondFailed = false;
  assert.equal((await worker.message({ type: "OFFLINE_LIBRARY_START" })).state, "installed");
  assert.equal(worker.requests.filter((url) => url === "/pack-one").length, 1);
  assert.equal(await worker.cacheStorage.match("/api/auth/user"), undefined);
  assert.equal(await worker.cacheStorage.match("https://another.test/api/books"), undefined);
  worker.setOnline(false);
  const map = await worker.navigate("/api/strongs/chapter?bookId=1&chapter=1&version=isb", "cors");
  assert.deepEqual(await map!.json(), { words: ["test"] });
  await worker.activate();
  assert.ok(await worker.cacheStorage.match("/api/books"), "library survives shell cache cleanup");
});

test("server outages fall back to saved public Bible responses", async () => {
  const worker = createWorker();
  await (await worker.cacheStorage.open("isb-offline-library-v2")).put(
    "/api/books", Response.json([{ id: 1 }]),
  );
  worker.setHandler(async () => new Response("Unavailable", { status: 503 }));
  assert.deepEqual(await (await worker.navigate("/api/books", "cors"))!.json(), [{ id: 1 }]);
});
