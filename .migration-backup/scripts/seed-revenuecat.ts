import capacitor from "../capacitor.config";
import { revenueCatList, revenueCatProjectPath, revenueCatRequest, RevenueCatError } from "./revenuecat-client";

const base = revenueCatProjectPath();
const bundleId = capacitor.appId;
if (!bundleId) throw new Error("Capacitor appId is missing");
const productIdentifier = `${bundleId}.premium.yearly`;

async function ensure(path: string, matches: (item: any) => boolean, body: unknown) {
  const existing = (await revenueCatList(path)).filter(matches);
  if (existing.length > 1) throw new Error(`Ambiguous existing RevenueCat resource at ${path}`);
  if (existing[0]) return existing[0];
  try { return await revenueCatRequest(path, "POST", body); }
  catch (error) {
    if (!(error instanceof RevenueCatError) || error.status !== 409) throw error;
    const raced = (await revenueCatList(path)).filter(matches);
    if (raced.length !== 1) throw error;
    return raced[0];
  }
}

async function attach(path: string, listPath: string, productId: string, body: unknown) {
  const alreadyAttached = (await revenueCatList(listPath))
    .some(item => (item.product?.id ?? item.product_id ?? item.id) === productId);
  if (!alreadyAttached) await revenueCatRequest(path, "POST", body);
}

async function setup() {
  const app = await ensure(`${base}/apps`,
    item => item.type === "app_store" && item.app_store?.bundle_id === bundleId,
    { name: "Israelite Study Bible iOS", type: "app_store", app_store: { bundle_id: bundleId } });
  const product = await ensure(`${base}/products`,
    item => item.app_id === app.id && item.store_identifier === productIdentifier,
    { app_id: app.id, store_identifier: productIdentifier, type: "subscription", display_name: "Premium Yearly" });
  if (product.type !== "subscription") throw new Error("The existing yearly product has an incompatible type");
  const entitlement = await ensure(`${base}/entitlements`,
    item => item.lookup_key === "premium",
    { lookup_key: "premium", display_name: "Premium Access" });
  await attach(`${base}/entitlements/${entitlement.id}/actions/attach_products`,
    `${base}/entitlements/${entitlement.id}/products`, product.id, { product_ids: [product.id] });
  const offering = await ensure(`${base}/offerings`,
    item => item.lookup_key === "default",
    { lookup_key: "default", display_name: "ISB Premium",
      metadata: { requested_currency: "USD", requested_amount: "9.99", requested_duration: "P1Y", apple_product_status: "setup_required" } });
  const pkg = await ensure(`${base}/offerings/${offering.id}/packages`,
    item => item.lookup_key === "$rc_annual",
    { lookup_key: "$rc_annual", display_name: "Premium Yearly", position: 1 });
  await attach(`${base}/packages/${pkg.id}/actions/attach_products`,
    `${base}/packages/${pkg.id}/products`, product.id,
    { products: [{ product_id: product.id, eligibility_criteria: "all" }] });
  if (!offering.is_current) await revenueCatRequest(`${base}/offerings/${offering.id}`, "POST", { is_current: true });

  // No API keys, credentials, customer records, or fabricated Apple prices.
  console.log(JSON.stringify({
    app_id: app.id, product_id: product.id, store_identifier: productIdentifier,
    entitlement: entitlement.lookup_key, offering: offering.lookup_key, package: pkg.lookup_key,
    requested_price: "USD 9.99 per year",
    apple_status: "Not created or priced in App Store Connect by this script",
  }, null, 2));
}

setup().catch(error => { console.error(error.message); process.exitCode = 1; });
