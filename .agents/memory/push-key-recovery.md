---
name: Push key recovery
description: Recovery constraints when notification signing keys are deleted or rotated.
---

Replacing a lost VAPID pair requires device subscriptions to be recreated with the new public key.

**Why:** Browser push subscriptions are bound to the original application-server key. Restoring database subscription rows alone cannot repair them.

**How to apply:** Preserve opted-out users' choices, reconnect permitted devices when they return, and label registration failures explicitly. Do not cache the public-key endpoint or prefer a build-time key after rotation. Require successful server registration before displaying notifications as enabled.
