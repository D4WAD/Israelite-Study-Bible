---
name: Public-domain lexicon OCR retrieval
description: Non-obvious OCR behaviors that affect safe Gesenius, Thayer, and Hatch–Redpath evidence selection.
---

Treat an original-language lexical heading as much stronger evidence than an
English gloss match, a passing headword mention, or a running page header.
Short Greek headwords may be transformed into Latin-looking OCR shapes (for
example, pi and other letters can be recognized as unrelated capitals), while
Hebrew scan OCR often interleaves the two printed columns.

**Why:** Naive term scoring repeatedly ranked unrelated entries and printed page
headers above the actual article. It also missed a known Greek entry because the
headword's OCR rendering no longer resembled standard transliteration.

**How to apply:** Normalize diacritics, include conservative OCR-shape variants,
give strong priority to grammatical/headword-heading markers, penalize page
headers, and let the model refuse when the selected passage is only a mention.
For multi-volume sources, use any successfully retrieved volume rather than
hiding the whole work when one archive request times out.