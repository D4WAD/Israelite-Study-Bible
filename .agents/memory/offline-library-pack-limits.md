---
name: Offline library pack limits
description: Constraints that keep maximum public offline-library installs usable within browser memory and API rate limits.
---

Maximum offline installs must use resumable, bounded server packs that the service worker unpacks into the exact public GET cache keys used by the app. Keep the full install below the API rate-limit window, and keep individual Bible packs small enough for service-worker JSON parsing; never ship a manifest of tens of thousands of direct endpoint requests or one whole-book response for very large books.

**Why:** A naive full-library manifest produced more than 71,000 requests against a 300-request window. Whole-book packing then made Psalms about 77 MB in one response, while per-entry Strong’s aggregation took about 89 seconds. Chapter-range packs plus set-based Strong’s SQL made the package practical.

**How to apply:** When adding offline content, measure manifest request count, the largest live pack size, and slowest pack time. Split large books into chapter ranges, use set-based database work for reference packs, preserve exact query-string cache keys, and keep AI, personal, authenticated, and mutation responses out of shared caches.