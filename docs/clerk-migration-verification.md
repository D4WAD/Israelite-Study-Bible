# Clerk sign-in migration verification

## Result

The managed identity migration completed for **32 existing users**. The website
and Expo app now use Clerk. Existing local user IDs, account generations,
roles, manual Premium grants, store entitlements and user-owned records remain
in the existing database. Neither the users/sessions tables nor their foreign
keys were replaced.

Clerk owns profile identity. The application still owns authorization and study
data. The guest Bible AI cookie remains guest-only. Account deletion records a
durable Clerk-identity tombstone before removing local data, preventing an old
JWT from recreating the erased account while provider deletion retries.

## Completed checks

- **49 focused checks passed:** identity bridging/JIT (2), push ownership
  and key rotation (10), account deletion and concurrent writers (11), annual
  purchase policy (6), study permissions/reminders (7), offline caching (9),
  and native notification restoration/ownership transitions (4).
- OpenAPI generation and shared-library TypeScript builds passed.
- Website production build and backend production bundle passed.
- Full Expo TypeScript check passed; iOS and Android production JavaScript/
  Hermes exports passed. These exports are not signed phone binaries.
- Frozen-lockfile installation and whitespace validation passed.
- All three changed application workflows were restarted and are running.

## Browser journey

A new, non-admin, non-Premium test user signed in programmatically:

1. Login reached the reader, not another sign-in redirect.
2. Study progress returned HTTP 200 and only then displayed its saved progress
   overview, including the completed-session count.
3. A unique private note saved successfully and appeared on the Notes &
   Bookmarks page, including after a full reload.
4. Protected account/bookmark requests returned HTTP 200 using cookies only,
   without bearer headers, and retained the same local account ID.
5. UI sign-out returned home. The protected account request then returned 401,
   and the private note was no longer visible.

The fixture account, its private data and its Clerk identity were removed after
the checks. No existing user's data was used for this journey.

## Mobile preview

Testing found and fixed a navigation reset when Clerk finished loading. The
navigation tree now remains mounted; account-keyed screen contents still reset
to discard private local state on ownership changes.

The same tester then confirmed direct loads and reloads of `/sign-in`, direct
loads of `/sign-up`, and switching back to sign-in. Both branded forms rendered
without redirects to the reader, redboxes, navigation-unmounted warnings or
application console errors. A separate 402-pixel screenshot confirmed the
sign-in layout.

Final review also found that startup private-cache cleanup was treating session
restoration as a departure and deleting saved push consent. Restoration now
cleans private queries/files without revoking push. Verified same-owner restores
preserve configuration; different owners, recreated account generations,
confirmed sign-out and explicit departure unlink the previous registration.
The four additional ownership tests cover remount/SDK loading, owner changes,
sign-out/deletion and stale asynchronous restoration. Both native exports and
the full mobile TypeScript check passed again after this correction.

## Limits and release requirements

- The Expo browser origin has no supported programmatic-auth testing helper.
  Its authenticated data journey was not simulated using copied cookies,
  fabricated tokens or a web bearer-token workaround.
- Signed-iPhone email/password, verification/recovery, enabled Google/Apple SSO,
  SecureStore lifecycle and physical-device session switching still require
  device verification. StoreKit/APNs and offline-device release checks remain
  separate.
- Legacy website/API full-project TypeScript checks still report existing
  diagnostics outside the migrated authentication wiring. Do not describe
  those entire projects as typecheck-clean. Their production builds passed.
- Existing Zod peer-range warnings remain in the workspace. The migration did
  not upgrade the website/shared schema major versions to hide them.
- Development-key and browser push-token warnings are expected in previews;
  no application console errors were observed in the completed browser flows.
- No production publish, signed Apple build, upload or App Store submission was
  performed. Publish the website/API update before distributing a native build
  that depends on the new sign-in transport. Follow `expo-ios-release.md` for
  the separate device and release checks.
