// Metro is used by Expo Launch directly; package dev/build scripts are not.
// Forward ONLY public client configuration. Never copy server credentials into
// EXPO_PUBLIC_* variables or log the values received here.
function publicBuildEnv(env) {
  const values = {};
  const key = env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || env.CLERK_PUBLISHABLE_KEY;
  if (key) values.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY = key;

  const address = env.EXPO_PUBLIC_API_ORIGIN || env.EXPO_PUBLIC_DOMAIN;
  if (address) {
    const url = new URL(address.startsWith("https://") ? address : `https://${address}`);
    if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
      throw new Error("Mobile builds require a trusted HTTPS backend origin.");
    }
    values.EXPO_PUBLIC_API_ORIGIN = url.origin;
    if (!env.EXPO_PUBLIC_CLERK_PROXY_URL && env.CLERK_PROXY_URL) {
      const proxy = new URL(env.CLERK_PROXY_URL, url.origin);
      if (proxy.origin !== url.origin || proxy.search || proxy.hash) {
        throw new Error("The mobile sign-in proxy must use the Bible backend origin.");
      }
      values.EXPO_PUBLIC_CLERK_PROXY_URL = proxy.href;
    }
  }

  if (env.NODE_ENV === "production") {
    if (!key) throw new Error("Mobile release build is missing Clerk's public sign-in configuration.");
    if (!address) throw new Error("Mobile release build is missing its published backend origin.");
  }
  return values;
}

module.exports = { publicBuildEnv };
