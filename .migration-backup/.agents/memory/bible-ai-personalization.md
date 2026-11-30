---
name: Bible AI personalization & conversation access control
description: How the Bible AI "learns from your history" and the ownership rule for the messages route
---

# Bible AI personalization

Per-user "training" of the Bible AI is NOT fine-tuning. It is **retrieval +
system-prompt injection**: before each completion, the route pulls the
authenticated user's own past exchanges — BOTH their questions and the AI's prior
answers — from their OTHER conversations and appends them as a chronological Q:/A:
transcript in the system prompt, so the model recalls prior topics, stays
consistent with answers it already gave, and lets users build continuity across
separate conversations. Roles other than user/assistant are skipped to avoid
mislabeling.

**Why:** OpenAI fine-tuning per user is impractical/costly; context injection gives
the same "remembers what I've studied" effect cheaply and immediately.

**How to apply / constraints:**
- Scope history strictly to the requester's authenticated `userId` — never mix users'
   histories. Guests must have a server-created, cookie-bound identity rather than a shared anonymous identity.
- Exclude the current conversation from the history pull; its full messages are
  already replayed into the completion separately (avoid duplication).
- Keep a hard char/token budget on the injected history (it stacks on top of full
  conversation replay) to avoid prompt bloat, latency, and cost.

# Access control (IDOR) rule for the messages route

`POST /api/conversations/:id/messages` MUST verify ownership via
`chatStorage.getConversation(id, userId)` and 404 before reading or writing any
messages. Without it, a user can append to / read another conversation by guessing
its id. **Any new conversation/message endpoint must apply the same userId-scoped
ownership check** — the chat storage methods already accept a `userId` arg for this.

## Public guest access

Bible AI must be available without sign-in or premium membership when online. Keep guest history separate from signed-in history; do not automatically merge chats into an account.

**Why:** The user requested internet-based access for all visitors. Guest ownership still needs to prevent one visitor from reading or changing another's chats.

**How to apply:** Preserve a server-generated guest identity bound to the signed session cookie, retain ownership checks for all conversation operations, and retain authentication plus administrator checks on administrative history. Guest access does not fix a production AI-provider authorization failure.
