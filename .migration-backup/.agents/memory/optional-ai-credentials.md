---
name: Optional AI credentials
description: Startup isolation and credential-provider boundaries for optional AI features.
---

AI clients used by optional features must initialize on demand, not during imports or route registration.

**Why:** Deleting AI credentials previously prevented the whole app from starting, including Bible reading and concordance features that do not need AI.

**How to apply:** Preserve startup without AI configuration and return an explicit service-unavailable response when an AI feature is requested without credentials. Do not use fake keys to bypass SDK checks.

A direct OpenAI key must target OpenAI's API, never an orphaned Replit gateway URL. Managed gateway configuration requires both its managed key and base URL.

**Why:** Mixing providers can send personal credentials to the wrong service and fail authentication.

**How to apply:** Select credentials and endpoint as a pair. Prefer complete managed configuration when available; otherwise use explicitly configured direct credentials.
