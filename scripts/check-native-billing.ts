import { getStorePremium, nativeBillingConfig } from "../artifacts/api-server/src/billing";

// Read-only catalog/key validation. This does not create a customer, transaction,
// or entitlement, and deliberately never prints a key or customer identifier.
const identity = { id: "native-configuration-validation", createdAt: null };
Promise.all([nativeBillingConfig(identity), getStorePremium(identity)]).then(([config, status]) => {
  console.log(JSON.stringify({ enabled: config.enabled,
    applePublicSdkKeyRecognized: config.enabled && config.iosApiKey.startsWith("appl_"),
    unknownCustomerWasDenied: status.active === false,
    note: "Native StoreKit purchases, Apple price, and signing are not validated by this check." }, null, 2));
}).catch(() => {
  console.error("Native billing configuration could not be loaded through the connected RevenueCat project.");
  process.exitCode = 1;
});
