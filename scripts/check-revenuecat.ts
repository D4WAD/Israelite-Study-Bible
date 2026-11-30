import { revenueCatList, revenueCatProjectPath } from "./revenuecat-client";

async function check() {
  const base = revenueCatProjectPath();
  const [apps, products, entitlements, offerings] = await Promise.all(
    ["apps", "products", "entitlements", "offerings"].map(resource => revenueCatList(`${base}/${resource}`)));
  const details = await Promise.all(offerings.map(async offering => ({
    identifier: offering.lookup_key, current: offering.is_current,
    requested_configuration: {
      currency: offering.metadata?.requested_currency,
      amount: offering.metadata?.requested_amount,
      duration: offering.metadata?.requested_duration,
      apple_product_status: offering.metadata?.apple_product_status,
    },
    packages: await Promise.all((await revenueCatList(`${base}/offerings/${offering.id}/packages`))
      .map(async pkg => ({ id: pkg.id, identifier: pkg.lookup_key,
        product_ids: (await revenueCatList(`${base}/packages/${pkg.id}/products`))
          .map(item => item.product?.id ?? item.product_id ?? item.id) }))),
  })));
  console.log(JSON.stringify({
    apps: apps.map(app => ({ id: app.id, name: app.name, type: app.type, bundle_id: app.app_store?.bundle_id })),
    products: products.map(product => ({ id: product.id, identifier: product.store_identifier, type: product.type, app_id: product.app_id })),
    entitlements: await Promise.all(entitlements.map(async entitlement => ({
      id: entitlement.id, identifier: entitlement.lookup_key,
      product_ids: (await revenueCatList(`${base}/entitlements/${entitlement.id}/products`)).map(product => product.id),
    }))),
    offerings: details,
    note: "RevenueCat catalog records do not confirm Apple product availability, pricing, or a successful native purchase.",
  }, null, 2));
}
check().catch(error => { console.error(error.message); process.exitCode = 1; });
