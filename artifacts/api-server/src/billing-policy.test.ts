import test from "node:test";
import assert from "node:assert/strict";
import { billingCustomerId, verifiedAnnualAccess } from "./billing-policy";

const now = 1_800_000_000_000;
const subscription = { product_id: "annual", store: "app_store", gives_access: true, environment: "production" };
const entitlement = { entitlement_id: "premium", expires_at: now + 60_000 };
const check = (subscriptions = [subscription], entitlements = [entitlement], sandbox = false) =>
  verifiedAnnualAccess(subscriptions, entitlements, "annual", "premium", now, sandbox);

test("only a verified matching Apple annual subscription and entitlement grant access", () => {
  assert.equal(check().active, true);
  assert.equal(check([]).active, false);
  assert.equal(check([subscription], []).active, false);
  assert.equal(check([{ ...subscription, product_id: "another-product" }]).active, false);
  assert.equal(check([{ ...subscription, store: "test_store" }]).active, false);
  assert.equal(check([subscription], [{ ...entitlement, entitlement_id: "other" }]).active, false);
});
test("expired or revoked access fails closed; cancellation before expiry can retain access", () => {
  assert.equal(check([subscription], [{ ...entitlement, expires_at: now - 1 }]).active, false);
  assert.equal(check([{ ...subscription, gives_access: false }]).active, false);
  assert.equal(check([{ ...subscription, auto_renewal_status: "will_not_renew" } as any]).active, true);
});
test("sandbox purchases never unlock production access unless explicitly allowed", () => {
  assert.equal(check([{ ...subscription, environment: "sandbox" }]).active, false);
  assert.equal(check([{ ...subscription, environment: "sandbox" }], [entitlement], true).active, true);
  assert.equal(check([{ ...subscription, environment: "unknown" }], [entitlement], true).active, false);
});
test("malformed provider flags or timestamps cannot grant access", () => {
  assert.equal(check([{ ...subscription, gives_access: "true" } as any]).active, false);
  assert.equal(check([subscription], [{ ...entitlement, expires_at: String(now + 60_000) } as any]).active, false);
});
test("verified Apple billing grace periods keep access without indefinite caching", () => {
  const result = check([{ ...subscription, status: "in_grace_period" } as any],
    [{ ...entitlement, expires_at: now - 1 }]);
  assert.equal(result.active, true);
  assert.equal(result.expiresAt, null);
});
test("billing identity is stable across sessions but changes when an account is recreated", () => {
  const user = { id: "example-account", createdAt: new Date("2026-01-01Z") };
  assert.equal(billingCustomerId(user), billingCustomerId({ ...user, createdAt: user.createdAt.toISOString() }));
  assert.notEqual(billingCustomerId(user), billingCustomerId({ ...user, createdAt: new Date("2026-02-01Z") }));
  assert.match(billingCustomerId(user), /^isb_[a-f0-9]{64}$/);
  assert.equal(billingCustomerId(user).includes(user.id), false);
});
