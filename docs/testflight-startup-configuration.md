# TestFlight startup configuration

## Investigation

The latest available Expo Launch iOS workflow
`01a22e19-3cd3-7bbd-8edf-9c1819e31ec6` succeeded.
This rules out the earlier CocoaPods failure for that workflow, but says
nothing about runtime behavior on an iPhone. Its returned logs contain no
device crash trace.

The supplied screenshot shows the system's TestFlight crash dialog, not the
exception or native backtrace. The exact device crash cause remains unconfirmed.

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
