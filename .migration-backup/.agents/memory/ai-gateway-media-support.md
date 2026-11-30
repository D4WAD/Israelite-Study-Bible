---
name: AI gateway media endpoint support
description: Which OpenAI media endpoints the AI_INTEGRATIONS gateway supports at app runtime
---

Verified by direct curl against `$AI_INTEGRATIONS_OPENAI_BASE_URL` (July 2026):

- **Supported**: `/images/generations` and `/images/edits` with `gpt-image-1` (returns `b64_json`; edits take multipart `image[]` files). Chat completions incl. gpt-5 family.
- **Not supported**: `POST /videos` (no Sora — INVALID_ENDPOINT), `/audio/speech`, `whisper-1` transcription.

**How to apply:** For runtime video features, compose video server-side with ffmpeg from generated images (Ken Burns zoompan + concat, as in `server/media-studio.ts`) instead of expecting a video model. Test the gateway with curl before designing around an endpoint.
