---
name: Production verse data repairs
description: How to fix corrupted verse text that exists only in the production DB
---

Prod and dev verse tables can diverge: admin global find-and-replace runs against prod, so text corruption may exist only in production while dev is clean (e.g. stray "my" after sacred names affected ~4k rows).

**How to repair:** query the prod read replica (read-only) for corrupted rows, diff against clean dev text by verse id, ship a JSON fix list (id/bad/good) statically imported into the server (esbuild bundles JSON into dist/index.cjs — do NOT use runtime fs paths; `import.meta.dirname` is undefined in the CJS prod bundle), and apply at boot via batched `UPDATE ... FROM unnest` guarded by exact match `v.text = f.bad` so later admin edits are never clobbered. Boot-time fix blocks live in server/index.ts after the seeders.

**Why:** prod DB is read-only from the workspace; writes must ship inside the app and run at startup.
