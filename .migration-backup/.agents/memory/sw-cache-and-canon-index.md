---
name: Service worker cache versioning & canon-index freshness
description: How the PWA service worker caches data and the rule for making newly added content appear in installed apps
---

# Service worker caching (PWA)

The SW lives at `client/public/sw.js`. Its cache name is `CACHE_VERSION`, and the
client reload/activation logic in `client/src/main.tsx` compares against
`EXPECTED_SW_CACHE`.

**Rule: these two constants MUST be bumped together in lockstep on any release
that needs to invalidate client caches.** If they drift, the activate handler
(which deletes caches not in the current set) and the "new SW activated" reload
logic stop agreeing, and clients can get stuck on stale data.

**Why:** Most read-only Bible/study endpoints are served *stale-while-revalidate*.
That returns the cached copy first and only refreshes in the background — so when
new content is added server-side (e.g. a newly added book like Jude), already-installed
PWAs keep showing the OLD cached response on first paint. The data/API/DB can all be
correct while the user still "doesn't see" the new content. Symptom: "X doesn't appear"
even though X exists in dev DB, prod DB, and the API response.

**How to apply:**
- For freshness-sensitive *index* endpoints (the canon book list `/api/books`), use
  **network-first** (`networkFirst()` + `NETWORK_FIRST_API_EXACT`), not SWR, so new
  entries show immediately when online (cache is only a fallback for offline).
- Bulk content (chapters/verses) stays on SWR for offline resilience — a brand-new
  book's chapters aren't cached yet so they hit the network anyway.
- When debugging "new content not appearing in the published/installed app," check the
  SW caching strategy for that endpoint before suspecting data/code.
