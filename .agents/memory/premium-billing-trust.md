---
name: Premium billing trust and identity
description: Why purchased access stays separate from manual grants and how native test access is constrained.
---

Keep administrator-granted Premium separate from store subscriptions. Never permanently set the manual Premium flag solely because a native SDK reports purchase success.

**Why:** Permanent flags would survive refunds/expiration and could accidentally erase or misclassify legitimate administrative grants when subscriptions lapse. RevenueCat is the billing authority; the app combines verified purchased access with existing manual/admin access.

**How to apply:** Validate against the authenticated account's server-selected RevenueCat identity and eligible entitlement/product data. Client-supplied identities or access flags must not grant privileges. Keep profile responses and study skip permissions consistent with that decision.

Purchase identities must be stable across sign-ins and session-secret rotations but distinct after deleting and recreating an app account.

**Why:** Rotating a session secret must not strand paid subscriptions, while recreated accounts must not inherit old app-session authority. Including account generation in a pseudonymous deterministic identity was intentional; do not replace it with a session ID, email, or session-secret-derived hash.

**How to apply:** Preserve the identity convention when extending purchase flows, and explicitly test account switching/restoration and deletion. Store receipt ownership/transfers are governed by RevenueCat/Apple, not a frontend access flag.

Production rejects sandbox subscription grants except for explicitly allowlisted test/reviewer customer identities.

**Why:** A caller declaring itself a sandbox build is not proof of a valid purchase. Conversely, App Review/TestFlight normally use sandbox transactions and need an intentional server configuration to test Premium.

**How to apply:** Follow the release handoff's server-only sandbox allowlist; still require a provider-verified Apple subscription. Do not remove the restriction or enable all production users as a shortcut to passing a test.
