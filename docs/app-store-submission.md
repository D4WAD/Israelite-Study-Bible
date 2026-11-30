# ISB iOS release handoff

> **Legacy reference:** The user has since selected Expo. The website/backend
> workspace port is documented in `workspace-migration.md`; a separate Expo
> client must replace the Capacitor release path below before submission.
> Do not treat the old root npm/build/sync commands as current workspace commands.
> The Expo client is now implemented separately. Follow `expo-ios-release.md`
> for the current build/release route and verification status; this document
> remains only a legacy Capacitor reference.
> Authentication has also migrated to Clerk. The old Passport/PKCE transport
> described below is historical and is no longer accepted by the backend.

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
- Capacitor CLI/core/iOS are aligned to 8.6.3, using Node 22. The Podfile and
  Xcode targets use the SDK's iOS 15.0 minimum.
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
The operator reported completing Apple's product/connection setup. That report
is not a verified StoreKit purchase or confirmation of Apple's live price.
The native purchase client is now integrated in source, but no iOS build has
been signed or uploaded here. The app displays the
localized price returned by StoreKit/RevenueCat, never a hardcoded price or
the setup metadata.

Maintenance commands (run only in the connected Replit project):

```sh
npm run setup:revenuecat  # Idempotent catalog setup; not an Apple submission.
npm run check:revenuecat # Read-only inspection, without exposing API keys.
npm run check:native-billing # Validate public SDK config and deny an unknown customer.
npm run test:billing
```

### Native integration implemented in source

- `/premium` provides purchase, restore, subscription-management, legal links,
  and explicit unverified/error states. Browser users cannot invoke native
  checkout. The app checks the current annual offering and Apple's `P1Y` period.
- RevenueCat's Capacitor plugin 14.2 is used because this project uses CocoaPods;
  version 15 changes to Swift Package Manager. Do not add React Native libraries
  or install a second standalone RevenueCat iOS SDK.
- Before an Apple purchase sheet opens, its product must be attached to the
  configured Premium entitlement. Subscription state is verified on the server
  through the connected RevenueCat API; no client-selected user ID, premium flag,
  or SDK-only success response grants access. Admin/manual grants remain valid.
- Subscription checks use the authenticated account's generation-specific,
  pseudonymous customer ID. Results are cached for at most 30 seconds, capped
  by a future entitlement expiry. Refund/revocation/expiry is rechecked; failures
  never extend an unverified entitlement or write permanent Premium flags.
- Native sign-in keeps Replit Auth/Passport. It uses a fixed `com.isb.app://auth`
  callback, state, SHA-256 PKCE, short-lived atomic single-use handoffs, and
  server-side sessions. Only an opaque session handle is stored in the
  non-synchronizing, device-only iOS Keychain. Account-generation checks and
  deletion session cleanup also apply to native sessions/handoffs.
- `VITE_NATIVE_API_ORIGIN` is a build-time HTTPS origin, set to the verified
  published backend. Only same-origin JavaScript `/api/` fetches are forwarded;
  authorization is never added to third-party URLs. The backend allows the
  fixed Capacitor origin. Publish the new backend before testing this bundle.
- Native/billing response payloads are excluded from API body logging.

### Sandbox and App Review

Production entitlement checks reject sandbox purchases by default. For a
TestFlight/App Review test account, set the server-only non-secret environment
variable `REVENUECAT_SANDBOX_CUSTOMER_IDS` to its exact `appUserId` returned by
the authenticated `/api/billing/config` response (comma-separated for multiple
approved test accounts). Redeploy after changing production configuration.
Do not replace it with a client-supplied sandbox flag, use arbitrary customer
IDs, or enable test access for all production users. Development accepts
verified sandbox subscriptions automatically. An Apple sandbox receipt is
still required; an allowlist entry alone does not grant anything.

### Remaining release checks

1. **Mac build:** run CocoaPods and compile/archive with Xcode. Linux sync can
   enumerate plugins and copy assets but cannot install/validate Apple's native
   dependencies or prove that Swift code compiles.
2. **Native sign-in:** on an actual iPhone test fresh and returning sign-in,
   canceled/expired login, cold-start callbacks, account switching, sign-out,
   account deletion, and rejection of old sessions. Do not put server credentials
   or OAuth tokens in the app bundle. Local assets remain bundled; this is not
   a remote-website wrapper.
3. **Real purchases:** verify the exact Apple product identifier, one-year period,
   US $9.99 base price, sandbox tester/reviewer setup, purchase, cancellation,
   restoration, expiration/refund handling, backend verification, and reviewer
   access. No actual Apple transaction has been tested from this workspace.
4. **Notifications and offline use:** test on a real iPhone. Browser web push and
   PWA service-worker caching do not establish equivalent behavior inside the
   native Capacitor container. Implement the native paths if these features are
   advertised for the iOS app.
   **Private media is also a known native gap:** Clip Studio and Media Studio
   still use relative `/api/.../file` media-element sources. These are not
   JavaScript fetches and are not intercepted by the new native transport.
   Implement authenticated native previews/playback/downloads before releasing
   those features in the iOS app. Never make private files public or put session
   handles in media URLs to bypass this limitation.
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

### Workspace verification

- Web/server production build passed.
- 35 targeted tests passed across purchase policy/PKCE, study permissions and
  reminders, offline PWA behavior, and account deletion.
- Read-only RevenueCat checks recognized the Apple public SDK configuration
  and denied access to an unknown unpaid customer. No real purchase was made.
- The browser journey passed sign-in, native handoff exchange/replay rejection,
  Bearer identity checks, refusal of client-selected Premium grants, and
  revocation of browser/native sessions on deletion of the isolated test account.
  It used the supported test OIDC issuer, not a real user's provider credentials.
  The custom-scheme redirect was captured server-side, not opened on an iPhone.
- Capacitor sync enumerated all four native plugins and updated the Podfile.
  It explicitly skipped CocoaPods installation and Xcode compilation because
  those tools are unavailable on this Linux workspace.
- The whole-project TypeScript check still reports pre-existing errors in
  unrelated translation/notification code. No diagnostics referenced the new
  billing/native integration files. Do not describe the global check as passing.

## Build on your Mac after the issues above are resolved

Use a version of Xcode and iOS SDK currently accepted by App Store Connect, plus
Node 22 and CocoaPods. Work from a complete copy of this
project; do not copy secrets, database contents, or users' uploaded/generated files.

From the project root:

```sh
npm ci
VITE_NATIVE_API_ORIGIN=https://israelitestudybible.com npm run build
npx cap sync ios
npx cap open ios
```

The build-time backend origin above is public configuration, not a secret.
Replit's environment variables do not automatically transfer to your Mac. Do not
copy backend session, OpenAI, VAPID, database, or connector credentials into the
iOS build. The native app receives only its public purchase SDK configuration
after sign-in. Resolve the existing durable-storage and publish-security tasks
before republishing; local generated media is not safe across redeploys.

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
