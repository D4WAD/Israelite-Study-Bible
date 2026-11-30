# Native implementation contracts

The native app is `artifacts/isb-mobile`; `/mobile` is its unique registered
preview path because the preserved website already owns `/`. Metro/native
requests use the Expo hostname/root, not a `/mobile` prefix inside app routes.
No design-system artifact currently exists; use the actual website CSS, fonts
and copied assets as the brand source.

Parent-owned files (do not modify concurrently):

- `lib/api.ts`: `api<T>(path, {method?, json?, ...RequestInit})`, `ApiError.status`,
  `apiOrigin()`, `authenticatedFetch(path, options)`, shared `queryClient`,
  `currentPrincipal()`, `sessionEpoch()`, `getSessionToken()`,
  `registerSessionCleanup(asyncCallback)` and `clearPrivateState()`.
  Existing legacy endpoints have no generated hooks; preserve their existing
  contracts rather than rewriting them. The shared generated fetch is reused.
- `lib/auth.tsx`: `AuthProvider`, `useAuth()` returns `user`, `isLoading/loading`,
  `isAuthenticated`, `ownerKey`, `offline`, `error`, and async `login`, `logout`,
  `refresh`, `deleteAccount`. `NativeUser` includes id, createdAt, firstName,
  lastName, email, profileImageUrl, isAdmin, isPremium and billingStatus.
  Native opaque tokens use SecureStore; browser preview uses secure cookies.
  Custom-scheme sign-in requires the signed app, not Expo Go.
- `lib/billing.ts`: `annualOffering()` returns the actual RevenueCat package
  (`product.priceString` is the localized label), `purchaseAnnual()`,
  `restoreAnnual()`, `manageAppleSubscriptions()`, `purchasesAvailable()`,
  `purchaseUnavailableReason()`, `nativePurchaseInProgress()`.
  Purchase/restore only succeed after server verification. Call auth.refresh()
  afterwards. Preview/Expo Go is never represented as a real StoreKit purchase.
- `app.json`, package/dependency installation, backend/auth/notification changes,
  native media-file helpers and release documentation are parent-owned.
- `lib/native-files.ts`: `getPrivateFile`, `leasePrivateFile`, `sharePrivateFile`,
  `getSpeechFile`, and `appendNativeUpload`. Only trusted authenticated file
  endpoints are accepted; previews use local files/blob URLs, never credentials
  in URLs. Release preview leases on unmount. Downloads use `expo/fetch` and
  are deduplicated, bounded and removed on identity changes.
- `lib/audio.ts`: `ClipPlayer.play(uri)`, `stop()` and `setRate(value)`, plus
  `synthesize(text, lang)`. Audio uses the private file cache and stops on
  identity changes. Reading speed and voice are connected to preferences.
- `lib/native-notifications.ts`: permission, registration/status/test and
  conditional unregister helpers. A signed physical-device build with a real
  Expo project ID is required for remote registration. Routing supports the
  reader, study plan, inbox and feasts, with owner checks before navigation.

Frontend-owned files: native screens, components, theme/preferences, public
offline-library handling and UI-only helpers. Keep private offline queues scoped
to the complete `ownerKey`, not just user ID; clear them through the registered
cleanup hook on logout/deletion/switching. Never persist credentials outside
SecureStore or let queued changes move to a different account.

Keep the existing top-level providers/font splash gating. Use the shared
queryClient, mount AuthProvider beneath QueryClientProvider, and key the native
navigation content by `ownerKey ?? "anonymous"` to discard prior users' local
component state. Public downloaded Bible packs stay separate from private state.
The public offline adapter also caches at most 32 recent public Scripture,
Strong's and reference responses, including accurate custom-name variants
already read online. It never caches account endpoints or falls back across an
authoritative access-denied/not-found response. Full packs list the included
versions; other books/name combinations are not claimed to be downloaded.

Source UI/routes/APIs: `artifacts/israelite-study-bible/src`,
`artifacts/api-server/src/routes.ts`, `lib/db/src/schema/routes.ts`.
Read `docs/expo-feature-parity.md`; a menu item does not count as an implemented
feature. Reuse real source content and actual API responses, never invented
Bible entries, generated placeholder content or stock images.
