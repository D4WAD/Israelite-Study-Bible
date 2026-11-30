import { test } from "node:test";
import assert from "node:assert/strict";
import { createPushOwnershipLifecycle } from "../../isb-mobile/lib/notification-ownership";

function device() {
  let saved: { scope: string; locale: string } | null = { scope: "scope:A:generation-1", locale: "es" };
  let serverScope: string | null = saved.scope;
  const unlinked: string[] = [];
  const deps = {
    readScope: async () => saved?.scope ?? null,
    scopeForOwner: async (owner: string) => `scope:${owner}`,
    disable: async () => {
      if (saved) {
        unlinked.push(saved.scope);
        if (serverScope === saved.scope) serverScope = null;
      }
      saved = null;
    },
  };
  return {
    deps, unlinked, saved: () => saved, server: () => serverScope,
    enable(owner: string) { saved = { scope: `scope:${owner}`, locale: "en" }; serverScope = saved.scope; },
  };
}

test("enabled push survives provider remount, Clerk loading and same-account restoration", async () => {
  const d = device();
  let provider = createPushOwnershipLifecycle(d.deps);
  await provider.cleanup("restore");
  await provider.restoreOwner(undefined); // SDK has not established a user yet.
  await provider.restoreOwner("A:generation-1");
  provider = createPushOwnershipLifecycle(d.deps); // actual provider/app restart.
  await provider.cleanup("restore");
  await provider.restoreOwner("A:generation-1"); // new Clerk session, same owner.
  assert.deepEqual(d.unlinked, []);
  assert.equal(d.saved()?.locale, "es", "saved consent/configuration is retained");
  assert.equal(d.server(), "scope:A:generation-1");
});

test("different owner or recreated account unlinks the previous registration, not the next one", async () => {
  const d = device();
  const provider = createPushOwnershipLifecycle(d.deps);
  await provider.cleanup("restore");
  await provider.restoreOwner("B:generation-2");
  assert.deepEqual(d.unlinked, ["scope:A:generation-1"]);
  assert.equal(d.saved(), null, "a new owner must enable their own notifications");
  assert.equal(d.server(), null);
  d.enable("B:generation-2");
  await provider.restoreOwner("A:generation-1", () => false); // late prior query.
  assert.equal(d.server(), "scope:B:generation-2");
  await provider.restoreOwner("B:generation-3"); // same ID, new local generation.
  assert.deepEqual(d.unlinked, ["scope:A:generation-1", "scope:B:generation-2"]);
  assert.equal(d.server(), null);
});

test("confirmed signed-out restoration and explicit sign-out/deletion remove saved registrations", async () => {
  const d = device();
  const provider = createPushOwnershipLifecycle(d.deps);
  await provider.restoreOwner(undefined);
  assert.equal(d.server(), "scope:A:generation-1");
  await provider.restoreOwner(null); // Clerk loaded and confirmed signed out.
  assert.equal(d.server(), null);
  d.enable("A:generation-1");
  await provider.cleanup("depart");
  assert.equal(d.server(), null);
  assert.equal(d.saved(), null);
  d.enable("A:generation-1");
  await provider.cleanup(); // existing deletion/sign-out callers default to full cleanup.
  assert.equal(d.server(), null);
});

test("serialized owner reconciliation ignores a stale restore before touching a later owner", async () => {
  const d = device();
  let release!: () => void;
  const hold = new Promise<void>(resolve => { release = resolve; });
  const provider = createPushOwnershipLifecycle({ ...d.deps,
    readScope: async () => { await hold; return d.deps.readScope(); },
  });
  let current = true;
  const stale = provider.restoreOwner("B:generation-2", () => current);
  current = false;
  const actual = provider.restoreOwner("A:generation-1");
  release();
  await Promise.all([stale, actual]);
  assert.equal(d.server(), "scope:A:generation-1");
  assert.deepEqual(d.unlinked, []);
});
