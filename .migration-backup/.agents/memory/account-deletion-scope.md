---
name: Account deletion scope and concurrency
description: Privacy boundaries and tradeoffs for deleting an app account safely.
---

Deletion removes the app account and its owned private records, authored community posts, and media. Preserve shared scripture and editorial material, anonymizing retained attribution. Do not imply that the external Replit identity or provider-managed backups are deleted.

**Why:** The account-deletion requirements explicitly distinguish app ownership from shared resources and external identity providers.

**How to apply:** Inventory new account-owned resources when adding features. Include their deletion and any dependencies in the same transactional cleanup; never erase unrelated users' records.

Refuse deletion clearly while an account's generation work is active, rather than deleting its records while that work can still produce files. Register file ownership before writing, and retain anonymized removal references until local and remote deletion succeed.

**Why:** External generation cannot be rolled back atomically with the database. Deleting the only file references during active work can leave untraceable outputs after an apparent success. A temporary refusal is safer than falsely claiming erasure.

**How to apply:** Keep background writers coordinated with deletion across processes, preserve durable retries after failures, and keep retry errors free of personal prompts and provider credentials. Never reuse an old app session as proof of access to a newly created account with the same external identity.

A disconnected HTTP socket does not mean the corresponding account writer has finished. Track asynchronous work until its promise settles before allowing deletion, including final messages persisted after an AI stream.

**Why:** Releasing ownership at socket close allows a delayed stream to write private content after the account and conversation were erased.

**How to apply:** Cover route-handler lifetimes as well as background jobs. Add a disconnect regression when introducing long-running writers or alternate routing layers.

Treat session-store saves as writers too, including saves that occur after the handler settles. Extend a matching request's lease rather than acquiring another connection while retaining its first one.

**Why:** A delayed save can restore revoked session contents; nested acquisitions can also deadlock a bounded pool when every request holds one connection and waits for another.

**How to apply:** Independent session saves must verify the current account generation. Test both late saves and a pool-sized batch of simultaneous request saves.

Source downloads, partial files, and extracted audio are temporary job data, not long-term account media.

**Why:** Keeping full source videos until account deletion causes unbounded storage growth for active users.

**How to apply:** Record retryable temporary-file references before writing; protect them during active work, reclaim them on both success and failure, and let crash recovery reclaim them after writer ownership ends.
