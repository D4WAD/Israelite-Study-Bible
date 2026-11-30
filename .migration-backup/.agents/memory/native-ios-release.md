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
