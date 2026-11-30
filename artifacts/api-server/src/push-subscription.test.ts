import assert from "node:assert/strict";
import { test } from "node:test";
import { decodePushKey, registerPushSubscription } from "../../israelite-study-bible/src/lib/push-subscription";

const key = "AQID";
function setup(existingKey?: number[], unsubscribeOK = true) {
  const events: string[] = [];
  const subscription = {
    options: { applicationServerKey: Uint8Array.from(existingKey ?? [1, 2, 3]).buffer },
    unsubscribe: async () => { events.push("unsubscribe"); return unsubscribeOK; },
    toJSON: () => ({ endpoint: "https://push.example.test/device" }),
  } as unknown as PushSubscription;
  const manager = {
    getSubscription: async () => existingKey ? subscription : null,
    subscribe: async () => { events.push("subscribe"); return subscription; },
  } as unknown as PushManager;
  return { events, manager };
}

test("decodes URL-safe browser push keys", () => {
  assert.deepEqual([...decodePushKey(key)], [1, 2, 3]);
});

test("new devices are subscribed and registered with the server", async () => {
  const { events, manager } = setup();
  await registerPushSubscription(manager, key, async () => { events.push("save"); });
  assert.deepEqual(events, ["subscribe", "save"]);
});

test("unchanged keys preserve the browser subscription", async () => {
  const { events, manager } = setup([1, 2, 3]);
  await registerPushSubscription(manager, key, async () => { events.push("save"); });
  assert.deepEqual(events, ["save"]);
});

test("rotated keys replace the old browser subscription before registration", async () => {
  const { events, manager } = setup([4, 5, 6]);
  await registerPushSubscription(manager, key, async () => { events.push("save"); });
  assert.deepEqual(events, ["unsubscribe", "subscribe", "save"]);
});

test("failed server registration cannot report success", async () => {
  const { manager } = setup();
  await assert.rejects(registerPushSubscription(manager, key, async () => {
    throw new Error("Registration failed");
  }), /Registration failed/);
});

test("failed unsubscribe during rotation stops registration", async () => {
  const { events, manager } = setup([4, 5, 6], false);
  await assert.rejects(registerPushSubscription(manager, key, async () => {
    events.push("save");
  }), /Could not reconnect/);
  assert.deepEqual(events, ["unsubscribe"]);
});
