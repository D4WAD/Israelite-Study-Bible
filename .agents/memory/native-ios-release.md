---
name: Native iOS release and purchases
description: User approved switching to Expo; keep the existing app intact until its replacement is verified.
---

The user explicitly chose “Switch to Expo” for the iOS/App Store release. This supersedes the earlier decision to retain Capacitor as the release approach. Keep the existing website/backend and legacy iOS project intact until the Expo replacement is verified.

**Why:** The user approved the architectural change after being told it requires rebuilding parts of the app and replacing the native purchase/sign-in integration.

**How to apply:** Build Expo separately while preserving existing accounts, content, branding and server-verified Premium rules. Use the appropriate Expo/React Native purchase and sign-in facilities, not Capacitor plugins in the Expo app or React Native libraries in the React DOM website. Preserve existing Apple product/catalog linkage; migrating clients is not permission to recreate it.

When maintaining the legacy Capacitor project, check the purchase plugin's iOS dependency-manager requirements before choosing a version or changing that native project.

**Why:** The provider documentation warns that Capacitor SDK version 15 changes iOS dependency support to Swift Package Manager; this app's native setup uses CocoaPods. Blindly installing the latest plugin may require a broader migration.

**How to apply:** Verify current compatibility and make any dependency-manager migration explicit. An OAuth connection, empty catalog, successful web build, or mock purchase is not proof that Apple products exist or native purchases work.

For React Native purchase SDK updates, verify that the exact CocoaPods dependencies in the package's podspec are published, and use an exact SDK pin when resolving a native-release availability mismatch.

**Why:** A published JavaScript SDK requested an unavailable native pod and stopped Expo Launch before compilation. A successful npm install or JavaScript export cannot detect this.

**How to apply:** Check the installed podspec and the public CocoaPods Specs repository, including its RevenueCat dependency. Keep package-release-age protections enabled; native build success still requires a new Expo Launch run.

Native release configuration must be available when Expo Launch invokes Metro directly, not only through the package's preview or web build scripts.

**Why:** The preview scripts forwarded Clerk's public settings, but the native bundling path did not; the root sign-in provider cannot mount without its public key. Expo Launch build logs do not contain subsequent iPhone crash reports.

**How to apply:** Keep public-only configuration forwarding shared by native bundling, fail missing release configuration at build time, and distinguish a verified configuration repair from a confirmed TestFlight crash diagnosis.

Prioritize the native termination reason over JavaScript startup hypotheses when an Apple crash report becomes available.

**Why:** A TestFlight crash was a `DYLD` missing-symbol failure between Expo modules and an older React Native binary; it happened before JavaScript ran, despite successful bundle exports.

**How to apply:** Match native dependency requirements to the installed Expo SDK and inspect the missing symbol's implementation. Do not treat browser startup, Hermes exports, or successful cloud compilation as proof of native loader compatibility.

Treat automatic port helpers as advisory, not as proof that this app was preserved.

**Why:** Helpers intended for smaller apps reported dependency installation after failures, missed dynamic import relocation, and selected the wrong family from the existing multi-font stylesheet. Their success messages did not establish ISB parity.

**How to apply:** Compare against the original app's behavior and appearance, inspect actual dependency manifests and runtime imports, and preserve complex initialization where adapting it is safer than imposing scaffold conventions.
