# Israelite Study Bible — Expo iPhone release

## Release status

This document is a release checklist, not evidence that a binary exists.
The native source is in `artifacts/isb-mobile`. The preserved website/API are
separate artifacts; the legacy Capacitor `ios/` project is reference material,
not the Expo build target. The native artifact uses `/mobile` as its unique
workspace preview path because the website already owns `/`.

| Stage | Evidence / remaining requirement |
| --- | --- |
| Expo configuration | Static `app.json`, existing `com.isb.app` bundle ID and callback scheme; original ISB artwork and fonts |
| Source parity | Tracked separately in `expo-feature-parity.md`; navigation entries alone are not completion |
| Shared API types | OpenAPI generation and shared-library TypeScript build passed |
| Core native types | Completed native app TypeScript passed |
| Focused checks | 30 checks passed: 25 billing/authentication/study/push checks plus five native scripture-link and source-token identity checks |
| JavaScript exports | iOS and Android production JavaScript exports passed; these are not signed native binaries |
| Dependency install | Frozen pnpm install passed; Expo reported newer patch recommendations, not a demonstrated runtime incompatibility. Existing SDK/exact native pins were retained |
| Browser preview | Account journey passed: real Reader, sign-in, private note persistence and cross-account isolation, daily check-in persistence/isolation, sign-out and both fixture deletions through the UI |
| Expo Go / physical device | Not tested; browser evidence never proves native Clerk/SecureStore, StoreKit, APNs, permissions or offline-device behavior |
| Signed iPhone build | **Not built or device-tested** |
| TestFlight / upload | **Not uploaded** |
| App Store review | **Not submitted** |

No paid build, upload, Apple account action or submission is authorized merely
by this checklist. Obtain explicit user approval before starting those steps.
The browser run did not test session advancement, paid AI generation or native
purchases. Test claims were cleared, workflow issuer overrides were removed and
both temporary accounts were deleted. A clean remote install/native preparation
in Expo Launch's actual SDK-selected runtime remains unverified until a build.

## Current supported publishing route

Use Replit's **Publish / Expo Launch** flow for the selected native artifact.
The current SDK publishing guidance supersedes the older task wording about
creating EAS development/production/submit profiles. Do not run EAS CLI,
`expo prebuild`, `expo run:ios`, create speculative EAS project IDs, or add a
dynamic app configuration. The supported flow manages build/signing steps.

Official references consulted:

- https://docs.replit.com/features/artifact-types/building-mobile-apps
- https://docs.replit.com/tutorials/build-and-launch-a-mobile-app
- https://docs.replit.com/build/mobile-upload-ios
- https://docs.replit.com/build/mobile-payments
- https://docs.replit.com/build/mobile-push-notifications

Review the selected source checkpoint before publishing. Expo Launch publishes
that checkpoint, not an unverified legacy Xcode directory or an `eas.json`.
Do not upload signing credentials, passwords, private keys or tokens in chat.
Use only the publishing tool's supported secure Apple connection.

## Backend and environments

Native release requests require a trusted HTTPS `EXPO_PUBLIC_API_ORIGIN`.
It was configured in the **production** environment using the production URL
returned by the deployment service, not a guessed `.replit.app` address.
Development retains the managed development origin. Browser preview uses its
own same-origin `/api` routes and secure cookies.

Before building a phone release:

1. Verify the published backend URL again, and update the production public
   origin through environment settings if it changed.
2. Publish the preserved website/API changes, including Clerk authentication
   and native push, before distributing an app that needs them.
3. Verify `/api/healthz`, `/api/books` and sign-in on that published backend.
4. Keep database, session, OpenAI and private billing credentials server-side.
   The app receives public Clerk/RevenueCat configuration and its own
   short-lived Clerk session tokens; never a server-side secret key.
5. Preserve the existing database and accounts. The added native device table
   is additive; no database replacement or full legacy schema push is needed.

**Reminder hosting prerequisite:** deployment metadata reported the current
published server as `autoscale`. Existing daily verse, sundown and study
schedulers run inside the server process; autoscaling can sleep between
requests. Reliable timed delivery therefore needs the previously requested
always-running hosting before release. Do not claim that code changes alone
have converted the live hosting or that notifications were delivered.

## Authentication and account safety

- Authentication now uses the app's managed Clerk tenant, not the retired
  Passport/one-use handoff transport. The old callback is a harmless landing
  route only and does not accept or exchange credentials.
- Native uses Clerk's token cache in SecureStore and a current bearer token
  obtained through the shared client hook. Browser previews use cookies only.
- Validate email/password, verification, password recovery and enabled Google/
  Apple SSO on a signed iPhone; browser evidence is not native SSO evidence.
- Private server credentials never enter the app. Build with the public Clerk
  key and the configured public proxy/API origins.
- Sign-out clears private queries, files, audio, billing state and the Clerk
  session. Retired opaque credentials are discarded, never reused.
- Startup cache sanitization must not revoke notification consent. Preserve the
  saved registration for the same verified account generation; unlink it on
  confirmed sign-out, an account switch or account recreation.
- Preserve original local account IDs through verified session claims and keep
  roles/entitlements in Postgres. Profile identity belongs to Clerk.
- Account deletion blocks the app Clerk identity before erasing local data;
  provider deletion has a durable retry so an outstanding JWT cannot revive it.
- Check switching between two accounts, expired sessions, deletion/recreation
  and private media caches. Public Scripture downloads remain separate.
- App-account deletion does **not** itself cancel an Apple subscription.

## Annual Apple purchases

Preserve:

- Bundle ID: `com.isb.app`
- Apple product: `com.isb.app.premium.yearly`
- RevenueCat entitlement: `premium`
- Existing default offering's annual package: `$rc_annual`
- Intended US storefront price: **$9.99 per year**

Display the package's actual localized `priceString`, not the intended US
price as a universal price. Confirm Apple's agreement/tax/banking requirements
and product availability in App Store Connect.

The backend selects a generation-specific customer identity and verifies
entitlement, product, expiry, revocation and sandbox eligibility. Manual/admin
grants remain separate from store entitlement. A successful SDK dialog,
Expo Go mock or manual premium flag is **not** verification of an Apple payment.

On a signed device, explicitly test purchase, cancellation, restore after
reinstall/sign-in, expiry/error states, account switching and Manage Subscription.
Use an explicitly approved review/sandbox identity; do not enable sandbox access
for every production user or change restore-transfer policy casually.

## Native notifications

Web VAPID keys are not Apple push credentials. Native device registration and
delivery are separate and retain the existing scheduler's 9 AM/7 PM local-time,
daily check-in suppression and self-paced study rules.

Before claiming push delivery:

1. Use a physical signed iPhone and connect the real Expo project/APNs setup
   through the supported publishing/configuration flow.
2. Confirm a real project UUID is present in native configuration
   (`Constants.easConfig.projectId` or `extra.eas.projectId`). None is invented
   or checked into the app as a placeholder.
3. Permit notifications on that device; verify server registration separately
   from system permission.
4. Send a test and observe it on the device. Provider acceptance is not delivery.
   Backend receipt processing removes unregistered devices and reports APNs
   errors without logging notification credentials.
5. Check foreground/background/cold-open navigation, logout, account switching,
   local timezone/DST, today's check-in, and both reminder slots.

Private message text and names are omitted from native lock-screen payloads.
Only the public daily Scripture notification carries its public verse text.
Every notification is scoped to its owning account generation.

## Device and App Store review checklist

- Brand and every route checked against `expo-feature-parity.md`.
- Reader, original-language lookup and introductions across all 82 books.
- English/Spanish, sacred-name variants and persisted preferences.
- Community, private messages, admin/CMS and both studios with actual roles.
- Photo/camera/barcode/location denial, limited access, cancellation and retry.
- Authenticated image/video/audio, explicit sharing and cache removal on logout.
- Download/reopen/airplane-mode reading, interrupted installs, quota and removal.
- Study completion/undo/check-in, premium/admin skip and local reminders.
- Legal links, in-app account deletion and separate Apple subscription management.
- Real-device launch, keyboard/safe areas, deep links, background audio and errors.
- Accurate screenshots, app description, age rating, privacy labels, support and
  legal URLs, review notes and review-account access in App Store Connect.

Record the signed build number, device/OS and exact outcomes only after testing.
Upload/TestFlight and review submission are separate, user-approved steps.
