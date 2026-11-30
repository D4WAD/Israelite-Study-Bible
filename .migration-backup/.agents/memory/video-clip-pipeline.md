---
name: Video clip pipeline quirks
description: Lessons from building server-side video download/transcription (yt-dlp, ffmpeg, AI gateway audio models)
---

- The Nix-packaged `yt-dlp` is too old for YouTube's current API ("Precondition check failed" / "No video formats found"). The server downloads the latest standalone `yt-dlp_linux` binary at first use (refreshed every 30 days) and prefers it over the system one.
  **Why:** Nix pins old versions; YouTube breaks old yt-dlp regularly.
  **How to apply:** If YouTube downloads start failing, verify the auto-updated binary is being used/refreshed rather than the system binary.
- The Replit AI gateway does NOT support `whisper-1` for transcription (400 "Model 'whisper-1' is not supported"). Use `gpt-4o-mini-transcribe`, which returns no timestamps — get coarse timestamps by splitting audio into fixed 60s chunks with ffmpeg's segment muxer and transcribing each chunk.
- Server-side fetch of user-supplied URLs needs an SSRF guard (DNS-resolve + block private/link-local ranges, refuse redirects) and streamed download with a hard byte cap — architect review flags these as blockers otherwise.
