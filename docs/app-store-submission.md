# ISB iOS release handoff

This repository contains an existing Capacitor iOS project, not an Expo app.
No signed archive has been built or uploaded, and no App Store submission has
been made from this workspace. A working web deployment does not establish that
the native app works on an iPhone.

## Verified project details

- Display name: Israelite Study Bible.
- Bundle identifier: `com.isb.app`. Confirm this identifier belongs to your Apple
  Developer team before creating or selecting the App Store Connect record.
- Current marketing version: `1.0`; build number: `1`. Increment the build number
  if that version/build combination has already been uploaded.
- The installed Capacitor iOS SDK requires iOS 15.0. The Podfile and Xcode targets
  have been aligned to that minimum.
- Published backend, verified through deployment information:
  `https://israelitestudybible.com`.
- Legal pages added to the website source: `/privacy` and `/terms`. Publish and
  verify the latest website before using those URLs in a store listing.

## Resolve before creating a release candidate

### Approved premium offer

The operator approved **US $9.99 per year**, not a lifetime purchase.
RevenueCat now has an iOS app for the existing bundle identifier and the following
catalog configuration:

- Store product identifier: `com.isb.app.premium.yearly`.
- Product type: subscription. In App Store Connect select a **one-year
  auto-renewable subscription** and configure the US base price at **$9.99**.
- RevenueCat entitlement: `premium`.
- Current offering: `default`; annual package: `$rc_annual`.

The requested price and period are recorded as setup metadata; they are **not
proof that Apple has created, priced, approved, or made the product available**.
RevenueCat catalog setup has not connected Apple credentials, installed the
native purchase client, or uploaded an iOS build. The app must display the
localized price returned by StoreKit/RevenueCat, never a hardcoded price or
the setup metadata.

Maintenance commands (run only in the connected Replit project):

```sh
npm run setup:revenuecat  # Idempotent catalog setup; not an Apple submission.
npm run check:revenuecat # Read-only inspection, without exposing API keys.
```

### Remaining release checks

1. **Capacitor tooling:** the manifest currently mixes CLI major 7 with core/iOS
   major 8. Align compatible versions and use the Node version required by the
   selected CLI. Do not force unrelated dependency upgrades or replace the
   existing native project merely to bypass this mismatch.
2. **Backend and sign-in:** the current native configuration bundles local web
   assets, and the client uses relative `/api` requests. Those requests do not
   automatically reach the published backend from the local Capacitor origin.
   Implement and test native connectivity, authenticated sessions, sign-in
   callbacks, sign-out, and account deletion. Never place server credentials or
   provider API keys inside the iOS bundle. Loading a remote website instead is
   a different architecture and is not, by itself, a verified native release.
3. **Purchases:** RevenueCat is connected for catalog management, but the native
   purchase client and Apple store connection still need implementation and
   configuration. Verify the applicable Apple storefront rules, configure any
   required products, and verify purchase, restoration, entitlement validation,
   cancellation guidance, and reviewer access. Do not invent product identifiers
   or declare purchases implemented.
4. **Notifications and offline use:** test on a real iPhone. Browser web push and
   PWA service-worker caching do not establish equivalent behavior inside the
   native Capacitor container. Implement the native paths if these features are
   advertised for the iOS app.
5. **Security:** complete the queued dependency fixes and verify private-upload
   ownership/cleanup, especially interrupted uploads. Do not duplicate the
   existing security task or claim a clean security assessment.
6. **Disclosures:** review the draft legal pages; complete App Privacy and age
   rating answers based on actual collection, sharing, AI processing, community
   content, uploads, diagnostics, location, and purchases. Privacy-policy text
   alone is not an implementation of consent or an age gate.
7. **Content and permissions:** verify report/moderation behavior and any required
   community safety controls. Add only permissions actually used, with accurate
   purpose descriptions and privacy manifests where required by the native SDKs.

## Build on your Mac after the issues above are resolved

Use a version of Xcode and iOS SDK currently accepted by App Store Connect, plus
the compatible Node version and CocoaPods. Work from a complete copy of this
project; do not copy secrets, database contents, or users' uploaded/generated files.

From the project root:

```sh
npm ci
npm run build
npx cap sync ios
npx cap open ios
```

These commands are the preparation workflow, not proof of a successful signed
archive. Stop and resolve errors rather than ignoring CocoaPods or SDK warnings.
When opening manually, use `ios/App/App.xcworkspace` after dependency sync, not
only the `.xcodeproj`.

In Xcode:

1. Select the App target, then **Signing & Capabilities**.
2. Select your Apple Developer team and confirm the bundle identifier. Configure
   signing in Xcode; do not paste passwords, certificates, or private keys in chat.
3. Confirm the release version and unused build number.
4. Run on an actual iPhone and test the complete feature checklist above.
5. Select a generic/physical iOS device destination, then **Product → Archive**.
6. In Organizer, validate the archive, then **Distribute App → App Store Connect**
   using the options shown by your installed Xcode version.

## App Store Connect and review

1. Create or select the iOS app under your team and registered bundle identifier.
   Choose your own internal SKU if creating a record; it is not an Apple-issued
   credential or an in-app purchase product ID.
2. Wait for the uploaded build to finish processing. Distribute through TestFlight
   and verify the native flows before attaching it to a public release.
3. Supply accurate screenshots from the working iOS app, description, support
   contact, reachable support and privacy-policy URLs, age rating, App Privacy,
   content-rights answers, and any purchase/subscription information.
4. Provide Apple with working reviewer access and instructions for premium and
   account-only features. Never put private reviewer credentials into this repo.
5. Resolve export-compliance and other submission questions truthfully based on
   the actual build. Do not assume answers from a generic checklist.
6. Add the validated build to the version and submit for review. Choose manual
   release if you want to control publication after approval. Apple controls
   review and acceptance; this project preparation does not guarantee approval.
