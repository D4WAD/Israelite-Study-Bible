---
name: bash/rg output identifier obfuscation
description: Why grep/bash tool output shows garbled identifiers (e.g. isAdmin as "n") and which tool to trust for exact code.
---

In this repo, `bash`/`rg` tool output passes through an identifier obfuscator that
collapses many distinct source identifiers to short tokens like `n` / `ln`.
Observed: `isAdmin` → `n`, `registerChatRoutes` → `n`, `isAuthenticated` → `n`,
`suggestedQuestions` → `ln`, etc. Multiple different identifiers all render as the
same token, so grep output is misleading for exact names/values.

**Why:** it caused a wrong conclusion once (thought the client used `user.n` for
admin, when the real field is `user.isAdmin`).

**How to apply:** use the `read` tool (or the `edit` tool's echoed context) for
exact identifier/content verification. Use `bash`/`rg` only to locate files and
line numbers, not to read precise symbol names or string values.
