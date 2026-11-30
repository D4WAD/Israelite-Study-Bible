# Expo Launch iOS purchase dependency repair

## Captured failure

The latest failed iOS workflow (`01a22deb-e0e6-74f9-88db-9ee2139dfaf1`)
stopped during **Install iOS dependencies**, before compilation, signing, or
App Store submission. CocoaPods reported:

> RNPurchases 12.0.0 depends on PurchasesHybridCommon (= 21.0.0).
> None of your spec sources contain a spec satisfying the dependency.

The public CocoaPods Specs path for that exact version returned 404 when
investigated. This was not a website deployment or Apple account error.

## Repair

Pin `react-native-purchases` to **11.1.0**, rather than a floating major range.
Its published podspec requires **PurchasesHybridCommon 20.15.0**, whose published
spec requires **RevenueCat 5.103.2**. Both exact native specs were verified in
the public CocoaPods Specs repository. The SDK supports React Native >=0.80.0,
including this project's 0.88.0.

The newer 11.1.1 hotfix was inside the workspace's minimum release-age window;
the repair uses the mature 11.1.0 release without bypassing that protection.
No billing logic, product identifiers, entitlement identifiers, bundle IDs,
Expo version, or React Native version changed.

## Verification

- Forced reinstall from the frozen pnpm lockfile passed.
- Mobile TypeScript check passed.
- All six server billing-policy tests passed.
- iOS and Android production JavaScript/Hermes exports passed.
- Exact native pod dependency availability verified upstream.
- Expo compatibility check recommended newer SDK patches and type packages;
  these recommendations were not part of this captured CocoaPods failure and
  were not applied as an unrelated SDK update.

These are local checks, not a successful native compilation or StoreKit test.
The remote CocoaPods/native preparation stage and its exact build runtime can
only be confirmed by another Expo Launch run.

## Retry order

Republish the changed Replit project source first: Expo Launch builds from the
published source checkpoint, not unpublished workspace edits. After publishing
succeeds, start a new Expo Launch attempt from Publish. An existing attempt may
still reference the previous source.

Do not use EAS CLI or edit generated native projects to retry this repair.
