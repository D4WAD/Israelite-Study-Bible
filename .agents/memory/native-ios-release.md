---
name: Native iOS release and purchases
description: Preserve the existing Capacitor app when preparing App Store purchases and submission.
---

Keep the existing Capacitor iOS project; connecting RevenueCat is not approval to convert the app to Expo or React Native.

**Why:** The project already has a native Capacitor wrapper and the release approach explicitly preserved it. Expo-oriented RevenueCat templates are not drop-in client code for a React DOM app.

**How to apply:** Use RevenueCat's official Capacitor SDK documentation for native client integration, and the connected API for catalog management. Do not import React Native purchase libraries into the web client. Reference: https://www.revenuecat.com/docs/getting-started/installation/capacitor.

Check the purchase plugin's iOS dependency-manager requirements before choosing a version or changing the native project.

**Why:** The provider documentation warns that Capacitor SDK version 15 changes iOS dependency support to Swift Package Manager; this app's native setup uses CocoaPods. Blindly installing the latest plugin may require a broader migration.

**How to apply:** Verify current compatibility and make any dependency-manager migration explicit. An OAuth connection, empty catalog, successful web build, or mock purchase is not proof that Apple products exist or native purchases work.
