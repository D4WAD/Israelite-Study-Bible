# Website/backend workspace migration

The existing website and backend have been ported into the pnpm workspace.
This is not an Expo implementation, a signed iOS archive, or an App Store
submission. The approved Expo client remains a separate phase.

## Preserved layout and behavior

- Website: `artifacts/israelite-study-bible`, preview path `/`.
- API: `artifacts/api-server`, preview path `/api`.
- Existing schema and contracts: `lib/db/src/schema`; the API uses the same
  existing database through `@workspace/db`, not a replacement database.
- The original registration-based API routes remain intact rather than being
  rewritten into the scaffold's sample router or generated OpenAPI contracts.
- Original website source, custom query client, bilingual content, sacred-name
  handling, theme, offline library and service worker remain in place.
- Local website dependency majors retain the original React 18, Tailwind 3 and
  Zod 3 behavior. The workspace catalog is not a mandate to upgrade that app.
- Runtime media directories and `scripts/data` retain their original root
  locations. Backend run commands deliberately use the workspace root.
- Legacy `ios/` and Capacitor configuration are retained as references, not
  evidence that the replacement Expo client or native purchases are verified.

## Operation

Use the managed `artifacts/israelite-study-bible: web` and
`artifacts/api-server: API Server` workflows.

The API workflow builds its server bundle and starts it with the existing
environment. The website's production service builds and runs its Vite preview
server so original HTML security headers, canonical redirects, route-specific
SEO, and Apple association-file content type are not lost to static-only serving.
`preview:production` can exercise that build/server through the managed workflow.

Root `test:*` commands forward to the migrated focused checks. Existing
RevenueCat/native configuration checks forward to the workspace scripts package.
The post-merge hook uses pnpm and the existing development cleanup-outbox check;
it does not perform a blanket schema push or seed/reset the database.

## Verification performed

- Read-only database baseline: 82 books, 37,534 verses and 14,197 Strong's entries.
  No database replacement, blanket schema push, or manual reseed was performed.
- 78 focused checks passed across billing/native auth policies, account deletion,
  study plan/position/reminders, offline/service-worker behavior, Greek Apocrypha
  research, search, red-letter rendering, SEO, Strong's migration, OpenAI
  configuration and push-subscription handling.
- Public requests returned real book/chapter data, contextual Strong's tags and
  H430's entry. Anonymous account, billing and admin requests were denied.
- One mobile browser journey passed: reading, contextual H430 lookup, Replit
  sign-in, completing a session, persisted progress after reload, unpaid Premium
  denial, and deletion of only the newly created fixture account. Its study rows
  were removed and protected requests returned 401 afterwards.
- The production website build completed and rendered at desktop width.
  Search/Strong's HTML titles, noindex headers, CSP and JSON Apple association
  content type were checked through the shared proxy.
- The native configuration check recognized the existing Apple public SDK key
  and denied an unknown customer. It did not validate StoreKit or Apple pricing.
- Original frontend source matches the backup apart from the Wouter base-path
  wrapper; original API routes, schema, Strong's migration, theme CSS and research
  data were retained. Additional unused scaffold components are not replacements.

## Limits and release handoff

- Full workspace strict typechecking is not clean: the unused mockup scaffold
  reports React 18/19 type conflicts. The legacy code also had strict-type issues;
  this parity port does not claim to resolve them. Managed production builds and
  the focused runtime checks above passed.
- Existing admin accounts were not impersonated or modified. Admin UI editing,
  real Apple purchases, native Keychain, paid AI generation, external push
  delivery and an actual offline-device session were not newly browser-tested.
- The browser observed legacy Select controlled/uncontrolled warnings and a
  Strong's panel that did not close on Escape; neither blocked the study journey.
- Review the workspace's Linux-only optional dependency exclusions when preparing
  Mac/EAS builds. No Mac signing or iOS build compatibility is established here.
- Existing local-only media durability remains unchanged; preserving files in
  this workspace is not a claim that they survive a fresh deployment.
- Review the migrated website for parity before replacing its native release
  client. Preserve accounts, server-verified Premium, the existing Apple catalog,
  attribution and study content in the Expo phase.
