---
name: TTS audiobook copyright refusals
description: Why the AI audiobook spoke a copyright refusal aloud, the working audio backend, and constraints on alternatives.
---

# AI Audiobook (TTS) — copyright refusals

The read-aloud feature audibly spoke a refusal ("...can't make because of copyrights") when
reading KJV/ISB scripture.

**Root cause:** `textToSpeech()` (server/replit_integrations/audio/client.ts) uses the
`gpt-audio` **chat** model. The original framing — system "You are an assistant that performs
text-to-speech", user "Repeat the following text verbatim: {text}" — triggers content-policy
refusals on recognizable scripture, and because `modalities` includes `audio`, the model
**speaks the refusal aloud** instead of returning a hard error.

**Fix:** reframe the prompt to assert provenance/authorization (public-domain KJV 1611 / user's
own notes), forbid refusals and copyright mentions, and pass the text as plain user content
(no "repeat verbatim"). Plus a high-precision guard: if audio is empty or the transcript matches
refusal markers (`copyright`, `as an AI`, `I'm sorry, but`, `unable to comply/provide/reproduce`),
throw so `/api/tts`'s existing 3x-retry + 500 path engages rather than playing a refusal.
Keep the refusal regex high-precision — those phrases don't occur in scripture, so no false
positives on verse text.

**Why gpt-audio at all (constraints, verified 2026-07):**
- OpenAI's dedicated `POST /audio/speech` endpoint is **NOT** supported by Replit's modelfarm
  proxy (`AI_INTEGRATIONS_OPENAI_BASE_URL`) — returns 400 "Endpoint not supported".
- `FISH_AUDIO_API_KEY` secret exists but is **invalid** (Fish Audio TTS returns 401 Invalid Token)
  and is not wired into any code.
- So `gpt-audio` chat completions is the only working audio-out backend. Revisit if either the
  proxy adds `/audio/speech` or a valid Fish Audio token is provided.

**How to apply:** TTS is called per-verse from client/src/hooks/use-tts.ts → POST /api/tts
(server/routes.ts). Any future TTS prompt changes must keep the provenance/no-refusal framing.
