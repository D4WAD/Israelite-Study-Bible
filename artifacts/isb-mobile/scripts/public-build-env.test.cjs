const { test } = require("node:test");
const assert = require("node:assert/strict");
const { publicBuildEnv } = require("./public-build-env.cjs");

test("native bundling forwards public Clerk config without package scripts", () => {
  const values = publicBuildEnv({
    NODE_ENV: "production",
    CLERK_PUBLISHABLE_KEY: "pk_live_public_fixture",
    CLERK_PROXY_URL: "/api/__clerk",
    EXPO_PUBLIC_DOMAIN: "bible.example.com",
    CLERK_SECRET_KEY: "server-only-fixture",
    SESSION_SECRET: "server-only-fixture",
  });
  assert.deepEqual(values, {
    EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_live_public_fixture",
    EXPO_PUBLIC_API_ORIGIN: "https://bible.example.com",
    EXPO_PUBLIC_CLERK_PROXY_URL: "https://bible.example.com/api/__clerk",
  });
});

test("explicit public config takes precedence and no development proxy is invented", () => {
  const values = publicBuildEnv({
    EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_public_fixture",
    CLERK_PUBLISHABLE_KEY: "different_fixture",
    EXPO_PUBLIC_API_ORIGIN: "https://api.example.com",
    EXPO_PUBLIC_DOMAIN: "preview.example.com",
    EXPO_PUBLIC_CLERK_PROXY_URL: "https://api.example.com/api/__clerk",
    CLERK_PROXY_URL: "/ignored",
  });
  assert.equal(values.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY, "pk_test_public_fixture");
  assert.equal(values.EXPO_PUBLIC_API_ORIGIN, "https://api.example.com");
  assert.equal(values.EXPO_PUBLIC_CLERK_PROXY_URL, undefined);
  assert.deepEqual(publicBuildEnv({}), {});
});

test("missing release config fails at build time rather than on the iPhone", () => {
  assert.throws(() => publicBuildEnv({ NODE_ENV: "production" }), /public sign-in configuration/);
  assert.throws(() => publicBuildEnv({
    NODE_ENV: "production", CLERK_PUBLISHABLE_KEY: "pk_live_public_fixture",
  }), /backend origin/);
});

test("untrusted backend and proxy addresses cannot receive mobile credentials", () => {
  for (const address of ["http://api.example.com", "https://name:pass@api.example.com", "https://api.example.com/path", "https://api.example.com/?query=1"]) {
    assert.throws(() => publicBuildEnv({ EXPO_PUBLIC_API_ORIGIN: address }));
  }
  assert.throws(() => publicBuildEnv({
    EXPO_PUBLIC_DOMAIN: "api.example.com", CLERK_PROXY_URL: "https://other.example.com/api/__clerk",
  }), /backend origin/);
});
