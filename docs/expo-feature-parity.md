# Expo feature and release checklist

Source of truth: the existing website routes/components and backend contracts.
This checklist was created before native implementation. A listed screen is not
implemented merely because its navigation item exists.

## Product and identity

- [x] Same existing icon, splash/content images, sepia/dark colors, DM Sans/Lora
  families and theme choices, with native accessibility and touch targets.
- [x] English/Spanish labels and content translation, sacred-name choices,
  pronunciation preferences, font/reading settings and persistent customization.
- [x] Real 82-book backend data and existing accounts; no replacement database,
  fabricated lexicon content, new catalog or changed pricing.

## Route and interaction inventory

| Existing route/surface | Features to preserve | Native implementation status |
| --- | --- | --- |
| `/` | Canon/book/chapter/version selection, introductions, verse jump, swipes, reader controls | Implemented: picker, versions, intro, jump, swipe, nonce-based re-scroll for repeated links, section headings (getHeadingForVerse + name replacements + sacred names) (tsc clean; not device-verified) |
| Reader word actions | Ordered contextual Strong's tags, Hebrew/Greek/Aramaic, lexicon/interlinear, occurrence navigation, source attribution, genuine unavailable full dictionaries | Implemented: whitespace-safe \S+ tokenization matching wordIndex; phrases resolved by sourceTokenIndex (port of shared/strongs-phrases.ts); Lexicon version renders real interlinear cells (contiguous same-sourceTokenIndex words grouped, originalWord + Strong's numbers, English/Hebrew/Greek display toggle, RTL Hebrew); explicit unavailable states for Apocrypha/no-source chapters (no fabricated words); popup and Strong's detail keep verse ref + source surface + token identity with back-to-verse link (not device-verified) |
| Reader personal tools | Highlights, bookmarks, notes, share verse image, sacred names, triple-tap pronunciation | Implemented: highlights, bookmarks, notes, text share, verse IMAGE share (6 copied web backgrounds, AI background via /api/generate-image, photo upload, 1200x900 capture, save to Photos, share sheet; web preview falls back to text share), triple-tap pronunciation (admin edit, others read-only + listen) (not device-verified) |
| Reader admin tools | Book/verse/introduction edits, validated name replacement, cross-reference management | Implemented, admin-gated: double-tap/verse-sheet verse edit (PUT), detectWordReplacements, validate-name-change dialog with per-entry TTS pronunciation, replace-all-verses; book name PATCH; introduction PATCH. Cross-references (all users, as web): per-verse marginal icon with count, sheet, ±2 verse preview with shift + go to chapter, generate, add (validated format), remove with confirm, generate-all for sparse chapters (not device-verified) |
| Reader audio | Authenticated OpenAI TTS, playback controls, continuous chapter progression and pronunciation | Implemented with selected voice, pronunciation, bounded/reused speech files and ClipPlayer.setRate applied to chapter/word playback and voice previews. Audible output/background behavior require device verification |
| Verse of the Day | Real daily verse, share and read chapter | Implemented in Library tab (GET /api/votd, share, open chapter) (not device-verified) |
| `/search` | Scripture/version search, result navigation, Strong's/dictionary search | Native screen written earlier (not device-verified) |
| `/strongs` | Search/detail, morphology, sources, concordance, supported full-lexicon/unavailable states, Apocrypha Greek research | Native screen written earlier (not device-verified) |
| `/dictionary` | Search/detail and scripture navigation | Native screen written earlier (not device-verified) |
| `/crudens` | Concordance lookup and occurrence navigation | Native screen written earlier (not device-verified) |
| `/kings` | Existing king content, scripture links and authorized CMS changes | Native screen written (tsc clean; not device-verified) |
| `/prophets` | Existing prophet content, scripture links and authorized CMS changes | Native screen written (tsc clean; not device-verified) |
| `/maps` | Existing map content, images, interaction and scripture references | Native screen written (tsc clean; not device-verified) |
| `/feasts` | Feast calendar, custom overrides, photo import, local/sundown settings and reminders | Implemented (app/feasts.tsx; not device-verified) |
| `/laws` | Existing law categories, references and authorized content edits | Native screen written (tsc clean; not device-verified) |
| `/lashawan-qadash` | Keyboard modes, original-language study, AI translation and existing controls | Implemented (not device-verified) |
| `/name-translator` | Existing name study/translation, scripture references and saved preferences | Implemented (not device-verified) |
| `/translator` | Existing original-language translation and contextual tools | Implemented (not device-verified) |
| `/yahawashi` | Existing study content, images, references and authorized CMS edits | Native screen written (tsc clean; not device-verified) |
| `/disciples` | All existing disciple profiles, references and authorized CMS edits | Native screen written (tsc clean; not device-verified) |
| `/paul` | Existing study/profile content, references and authorized CMS edits | Native screen written (tsc clean; not device-verified) |
| `/david` | Existing study/profile content, references and authorized CMS edits | Native screen written (tsc clean; not device-verified) |
| `/history` | Real timeline, existing images, AI research, community contributions and role-appropriate edits/deletes | Native screen written (tsc clean; not device-verified) |
| `/music` | Existing radio source and playback/error states | Native screen written (tsc clean; not device-verified) |
| `/bible-ai` | Existing authenticated text conversations, streaming, history and role rules | Implemented against the existing conversation API; no new image-upload API was invented (not device-verified) |
| `/clean-check` | Real text/camera/barcode food checks, results and permission/error states | Implemented (not device-verified) |
| `/community` | Real posts, likes, comments, creation/deletion, translations, shared media and moderation | Implemented (not device-verified) |
| `/bookmarks` | Own saved bookmarks and scripture navigation | Native screen written earlier (not device-verified) |
| `/notifications` | Inbox, messages/threads, read/delete, note sharing and registration feedback | Implemented (not device-verified) |
| `/study-plan` | Original 112 sessions, reference bounds, completion/undo, local check-in, reminder preferences, premium/admin-only skipping | Implemented in Study tab (`/study-plan` redirects). Editable IANA timezone field validated with Intl, saved via POST /api/study-plan/progress preferences, plus device-detect button; EN/ES messages copied from web (not device-verified) |
| `/study-progress` | Persistent completion counts, next session, era/filter controls and session links | Implemented (app/study-progress.tsx mirrors web page, EN/ES) (not device-verified) |
| `/customize` | Existing appearance, language, sacred-name, font and reading preferences | Implemented (app/customize.tsx): General (language, version, sacred names incl. custom, theme mode, 12 preset accents + validated custom hex using web HSL math applied app-wide via useColors, XS–XL text size, voice picker with preview, speed chips, native push toggle, share-image info), Guide (web guideText EN/ES; browser install section omitted as not applicable), Layout (web ALL_PANELS ids, up/down/visibility/reset persisted in prefs, drives Library panel order; admin POST /api/admin/default-layout; GET /api/default-layout adopted when no local layout) (not device-verified) |
| `/offline-library` | Public downloaded canon/versions/study/lexicon packs, revision checks, quota/errors and safe removal | Native screen written earlier (not device-verified) |
| `/admin` | Existing user/manual-grant controls, moderation, broadcasts, analytics, defaults, premium panels and ownership rules | Implemented, admin-only (not device-verified) |
| `/clip-studio` | Existing manual/AI clipping, jobs, limits, authenticated preview/download/delete | Implemented (not device-verified) |
| `/media-studio` | Existing image/video generation, uploads, jobs, private preview/download/share/delete | Implemented (not device-verified) |
| `/premium` | Existing annual offering, Apple's localized price, purchase, restore, manage, verified status, cancellations/errors/expiry | Native screen written earlier (not device-verified) |
| Header/account | Secure sign-in, profile, user switch, sign-out, cache isolation, account deletion and revocation | Implemented (Settings account card, parent-owned native auth/PKCE, owner-keyed caches, deletion flow); backend checks by parent; not device-verified |
| `/account-deleted` | Confirmed deletion, local cleanup and authenticated-state reset | Native screen written earlier (not device-verified) |
| `/privacy`, `/terms` | Existing legal content and accessible account/paywall links | Native screen written (tsc clean; not device-verified) |
| Deep links | Fixed `com.isb.app://auth`, safe one-use PKCE handoff, scripture/navigation handling | Implemented: app/+native-intent.tsx redirectSystemPath; `auth` routed to `/auth` with query stripped; `read?book=(id or name)&chapter&verse` parsed by pure bounded lib/deep-link.ts; malformed → `/`. Not device-verified |

## Cross-cutting notes (this pass)

- Web preview confirmations: lib/web-alert.ts replaces RN Web's no-op Alert.alert with window.alert/confirm (single action = confirm, cancel style honoured).
- Native tabs import uses `expo-router/native-tabs`.
- Spanish: Library panels/tools, feast alerts, location error, Apple subscription note, Offline Library, Settings account/preview strings, Study timezone, interlinear notices and Customize are localized. Admin-only reader editor strings remain English (as on web).

## Cross-cutting safety

- [x] Opaque native session only in secure device storage; provider secrets stay
  server-side. Replay/state/expiry and account-generation checks stay intact.
- [x] Authenticated media uses headers/cookies and app-private bounded caches,
  never public file routes or credentials in URLs.
- [x] Switching/deleting accounts clears private query/cache/offline/subscription
  state and revokes server access. Public downloaded Scripture stays separate.
- [x] Native notification registration replaces browser VAPID assumptions while
  preserving 9 AM/7 PM local-time and daily-completion suppression rules.
- [x] The website still works and existing role, source and ownership rules are
  preserved for every route.

## Release truth

- [x] Static Expo configuration retains bundle/scheme `com.isb.app` and existing
  Apple product `com.isb.app.premium.yearly`, entitlement `premium` and offering.
- [x] Current supported Replit Expo Launch publishing/signing guidance documented;
  no invented project IDs, signing values or claims of upload/submission.
- [x] Explicit user approval before a paid build, upload or submission remains required; none was initiated.
- [x] JavaScript, browser, Expo Go, signed-device, StoreKit, APNs, offline-device,
  TestFlight and submission evidence recorded separately.

Status meaning: rows marked Implemented have native code that passes the
TypeScript check. No row has been verified on a physical iOS device, in Expo Go,
with StoreKit, APNs, TestFlight or App Store submission. Those checks are still
outstanding and have not been claimed.

## Final verification evidence

- Completed native TypeScript and production iOS/Android JavaScript exports passed.
- Frozen pnpm installation passed; SDK checker recommended newer patches, while
  the existing SDK/native pins were preserved under the current app standard.
- Thirty focused tests passed: billing/native auth, study rules, native device
  registration isolation and cleanup, safe deep links and source-token grouping.
- Browser account journey passed on the Expo hostname: real Genesis reading,
  OIDC sign-in, own-note persistence and isolation, daily check-in persistence
  and isolation, logout and two fixture account deletions through the UI.
  Session advancement, AI/provider generation and StoreKit were not browser-tested.
- Both fixture accounts were confirmed absent from the development database;
  the existing 13 accounts remained. No public content/posts or notifications
  were created by the browser test. Temporary issuer overrides were removed.
- Source artwork hashes matched the website. The website and native API routes
  returned HTTP 200; malformed revocation and unauthorized registration were
  rejected. Full workflow/account evidence is not a signed native-build result.
- The first final capture showed only tabs during a cold development load.
  A fresh-context follow-up confirmed the complete Genesis Reader rendered in
  about 5.5 seconds, without error text or an error overlay, and captured its
  ready state. This is development preview evidence, not native launch timing.
- See `expo-ios-release.md` for real Expo project/APNs, always-running scheduler
  hosting and signed iPhone acceptance prerequisites.
