---
name: OpenAI gpt-5 / gpt-5-mini migration constraints
description: API param differences when moving Chat Completions from gpt-4o(-mini) to gpt-5(-mini), and the project's chosen migration shape.
---

# gpt-5 / gpt-5-mini Chat Completions migration

When upgrading OpenAI Chat Completions calls from `gpt-4o` → `gpt-5` and `gpt-4o-mini` → `gpt-5-mini` in this codebase, the model swap alone breaks calls. gpt-5 reasoning models:

- **Reject `max_tokens`** — must be renamed to `max_completion_tokens`.
- **Reject non-default `temperature`** — only `1` is supported; remove the param entirely (do not set 0.2/0.3 etc.).

**Chosen migration shape (be consistent):** swap model, rename `max_tokens`→`max_completion_tokens`, and replace each `temperature: N` with `reasoning_effort: "minimal"`. Calls that had no temperature (vision + the streaming Bible-AI chat) get `reasoning_effort: "minimal"` added explicitly.

**Why `reasoning_effort: "minimal"`:** gpt-5 reasoning tokens count against `max_completion_tokens`. With the default (medium) effort, small output budgets (500–1000) can be fully consumed by reasoning and return empty/truncated content. `minimal` keeps latency/cost close to gpt-4o and preserves the snappy streaming UX. SDK `openai@6.25.0` types `reasoning_effort` (`'none'|'minimal'|'low'|'medium'|'high'|'xhigh'`), so it typechecks.

**How to apply:** all 13 AI Chat Completions call sites live in `server/routes.ts`, `server/storage.ts`, `server/replit_integrations/chat/routes.ts`. `response_format: { type: "json_object" }` and `image_url` vision inputs still work on gpt-5. **Out of scope / leave alone:** audio transcription models (`gpt-4o-mini-transcribe`) and image (`gpt-image-1`) — they have no in-scope gpt-5 equivalent.

**Known residual risk (not fixed, by design — keep scope tight):** small-budget strict-JSON calls can still occasionally hit `finish_reason: "length"`. If empty/truncated outputs are reported, add a one-shot retry with a larger `max_completion_tokens` rather than bumping every budget.

**Tooling quirk:** the bash/grep tool *output* redacts literal model strings (e.g. `gpt-4o` shows as `ln`); the `read` tool shows real file content. Verify model edits with `read`, not grep output.
