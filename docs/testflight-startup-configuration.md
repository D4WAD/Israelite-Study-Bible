# TestFlight startup configuration

## Investigation

The latest available Expo Launch iOS workflow
`01a22e19-3cd3-7bbd-8edf-9c1819e31ec6` succeeded.
This rules out the earlier CocoaPods failure for that workflow, but says
nothing about runtime behavior on an iPhone. Its returned logs contain no
device crash trace.

The initial screenshot showed only the system's TestFlight crash dialog.
The subsequently supplied Apple crash report establishes a native loader failure,
not a JavaScript or sign-in exception.

## Confirmed device crash and native compatibility repair

The report for version 1.0.0, build 2, records `DYLD / Symbol missing`:
`_OBJC_CLASS_$_RCTStatusBarAppearance`, referenced by `ExpoModulesCore.framework`
and expected in `React.framework`. The process terminated at launch before
JavaScript could run. The public configuration repair below cannot resolve
this particular native loader failure.

Installed Expo modules referenced this class, while React Native 0.88.0 did
not supply its implementation. Expo's compatibility check required 0.88.1.
The SDK-prescribed alignment updated React Native and its Metro configuration
to 0.88.1, Expo to the compatible 58.1 line, web-browser and safe-area-context
to the recommended versions, and React DOM types. The missing `expo-asset`
audio peer was declared directly. This also removed the duplicate native
web-browser dependency. RevenueCat remains exactly 11.1.0.

Verification after alignment:
- Clean forced frozen-lockfile install passed with security protections retained.
- Expo dependency check passed; Expo Doctor passed all 20 checks.
- React Native now contains `RCTStatusBarAppearance`'s implementation.
- Mobile types and four existing public-build configuration tests passed.
- Production iOS and Android Hermes exports passed.
- Focused native compatibility regression checks cover SDK/runtime alignment,
  the missing class implementation, and the required asset/purchase declarations.

No signed native build or physical-device check was performed locally.
A new Expo Launch build and TestFlight installation must verify the repair.

## Confirmed project defect and repair

The root Clerk provider requires `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`. Previously
only the package dev script and custom web/native-serving build script
forwarded the managed public key. Native Expo Launch bundling does not rely
on those scripts.

Metro now forwards that public key before Expo captures client environment
substitutions. It also maps the supplied HTTPS deployment domain to the
release-only API origin expected by the API client and resolves the managed
proxy setting against that same origin. Explicit public settings take
precedence. No managed keys were rotated, edited, or printed.

Production bundling fails clearly when required sign-in or backend configuration
is absent, instead of generating a binary that cannot initialize.
Only explicitly enumerated public configuration can be forwarded.

## Verification

- Four public-build configuration tests passed, including missing configuration,
  server-secret exclusion, explicit overrides, and cross-origin rejection.
- Mobile TypeScript check passed.
- Production iOS and Android Hermes exports passed with the prefixed Clerk
  variables deliberately unset; the shared bundler populated the public key.
- No physical-device or new signed native build has yet confirmed that this
  repair resolves the reported crash.

## Release and further diagnosis

Republish the updated source, then start a new Expo Launch build and install
the resulting newer TestFlight version. A source update does not change an
already-installed binary.

For a confirmed diagnosis, obtain the matching `.ips` report from iPhone
Settings → Privacy & Security → Analytics & Improvements → Analytics Data.
The exception and crashing thread distinguish a JavaScript startup failure
from a native initialization or operating-system termination.
