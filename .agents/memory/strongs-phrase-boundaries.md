---
name: Strong’s phrase boundaries
description: The identity rule for grouping multiword Strong’s tags in the reader
---

# Strong’s phrase boundaries

Treat the ordered source token as the authoritative boundary for a multiword
Strong’s phrase. A tap on any aligned display word may select the other display
words only when they share that same source-token identity.

**Why:** English phrase text and Strong’s numbers are not unique within a verse.
The same tagged phrase can occur more than once, so matching by phrase text,
contiguity, or Strong’s ID can incorrectly join separate occurrences.

**How to apply:** Preserve source-token identity through verse alignment and the
chapter Strong’s response. Use it for phrase highlighting, popup labels, and
lexicon lookup while continuing to use the token’s complete ordered Strong’s
number list for the definition.