import test from "node:test";
import assert from "node:assert/strict";
import { installationHash, nativeForget, nativeOwnerScope, nativeRegistration, nativeUnlink, safeNativeNotification } from "./native-push-policy";

test("native registration rejects browser subscriptions and client ownership claims", () => {
  const valid = { deviceSecret: "1".repeat(64), token: `ExpoPushToken[${"x".repeat(22)}]`, locale: "en" };
  assert.ok(nativeRegistration.safeParse(valid).success);
  assert.ok(!nativeRegistration.safeParse({ ...valid, userId: "another-user" }).success);
  assert.ok(!nativeRegistration.safeParse({ ...valid, token: "https://example.invalid/push" }).success);
  assert.ok(!nativeRegistration.safeParse({ ...valid, deviceSecret: "short" }).success);
  assert.ok(!nativeRegistration.safeParse({ ...valid, locale: "unknown" }).success);
  assert.ok(!nativeForget.safeParse({ deviceSecret: valid.deviceSecret, arbitrary: true }).success);
  assert.ok(!nativeUnlink.safeParse({ deviceSecret: valid.deviceSecret }).success);
  assert.ok(nativeUnlink.safeParse({ deviceSecret: valid.deviceSecret, ownerScope: "2".repeat(64) }).success);
});
test("native device proofs and account scopes are hashed and generation-specific", () => {
  assert.match(installationHash("1".repeat(64)), /^[a-f0-9]{64}$/);
  assert.notEqual(installationHash("1".repeat(64)), "1".repeat(64));
  assert.notEqual(nativeOwnerScope("same-id", "2026-01-01"), nativeOwnerScope("same-id", "2026-02-01"));
  assert.notEqual(nativeOwnerScope("first", "same-generation"), nativeOwnerScope("second", "same-generation"));
});
test("lock-screen payloads exclude private messages and reject external navigation", () => {
  const result = safeNativeNotification({ url: "https://external.invalid", title: "Private name", body: "Private message" } as any, "en", "scope");
  assert.equal(result.data.route, "/notifications");
  assert.equal(result.data.ownerScope, "scope");
  assert.ok(!JSON.stringify(result).includes("Private"));
  assert.equal(safeNativeNotification({ url: "/study-plan" }, "es", "scope").body, "Es hora de tu estudio bíblico.");
  assert.equal(safeNativeNotification({ url: "/feasts" }, "en", "scope").data.route, "/feasts");
  assert.equal(safeNativeNotification({ url: "/", tag: "isb-votd", body: "Public Scripture" }, "en", "scope").body, "Public Scripture");
});
