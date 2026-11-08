# Strong's data sources

The application keeps dictionary entries and verse-level attestations separate.
An English word is never assigned a Strong's number by globally searching
dictionary usage text.

## Verse tags

- Source: CrossWire Bible Society KJV OSIS repository
- Pinned commit: `d490be7e34762deb2c76cb2c1306d4808e27890d`
- Source file: `kjv.osis.xml`
- Local source version: `git-d490be7e34762deb2c76cb2c1306d4808e27890d`
- License metadata: CrossWire KJV module version 3.1 identifies the text and
  module as GPL-distributed. Keep this attribution with redistributed data.

The boot importer preserves each ordered `<w>` phrase, every attached Strong's
number, original-language lemma, and morphology. Displayed ISB words are aligned
to that ordered source sequence. Added sacred-name transliterations use the
project's explicit mapping table; unmatched words stay untagged.

## Dictionary entries

- Greek Strong's: `morphgnt/strongs-dictionary-xml`, pinned commit
  `dd6758b82f46b620804a8ea677d715844679eea1` (CC0/public-domain dedication).
- Hebrew/Aramaic Strong's enrichment: `openscriptures/HebrewLexicon`, pinned
  commit `21c9add13bc727d3a951361778e97e3ff7afd1ce`.

These are Strong's dictionary sources. They are not presented as Thayer's
Greek-English Lexicon or Gesenius' Hebrew-Chaldee Lexicon.

## Sourced lexicon study summaries

The application retrieves pinned OCR transcriptions of public-domain editions,
ranks possible passages using the resolved original-language headword and its
Strong's entry, and asks the model to select evidence only when it can identify
the matching source entry. The UI always keeps the selected OCR passage,
original-edition link, and clearly labeled AI study summary separate. If a
matching passage cannot be established, no generated summary is shown.

- Hebrew and Aramaic: Gesenius, 1894 public-domain edition,
  Internet Archive identifier
  `gesenius-a-hebrew-and-english-lexicon-of-the-old-testament-1894`.
- New Testament Greek: Grimm-Wilke/Thayer, 1889 public-domain edition,
  Internet Archive identifier `greekenglishlexi00grimuoft`.
- Septuagint and Apocrypha Greek reference: Hatch and Redpath, 1897 volumes
  with the 1906 supplement, Internet Archive identifiers `HatchRedpath1`,
  `HatchRedpath2`, and `HatchRedpath3`.

Hatch-Redpath is presented separately as a concordance. Its summaries may
describe only occurrence references and textual notes visible in the selected
evidence; they must not be labeled as Strong's, Thayer, Gesenius, or as a
dictionary definition.

The OCR is scan-generated and may contain transcription errors. The original
scan remains the authority for scholarly citation.

Successful summaries are cached durably and may be read without starting a new
AI request. Creating a previously uncached summary requires a signed-in user,
is limited per account per day, and is protected by a cross-instance generation
concurrency cap. Transient source or model failures use only a short negative
cache so later requests can recover.

Each available reference also includes an **Outline of biblical usage**. Its
items are generated only from distinctions stated in the selected OCR passage.
The separate tagged-occurrence overview comes from this app's CrossWire-derived
Strong's tagging rather than from the historical lexicon. Its total and
per-book rankings are computed over every tagged verse; only the displayed
example-reference list is bounded.

KJV translation counts are likewise calculated from every matching
CrossWire-tagged KJV token. The display retains the source token's wording, so
it can distinguish renderings such as a bare word, a possessive phrase, or a
prepositional phrase rather than silently combining them.

## Apocrypha English concordance

The Apocrypha study view searches the app's stored ISB English Apocrypha text
using whole-word or exact-phrase matching. Counts are matching **verses**, not
Greek lemma attestations or token counts. Results are paginated and can be
filtered to an individual Apocrypha book.

English Bible dictionary definitions and Strong's lexicon search candidates
are separate from these occurrences. An English gloss match is not proof of
the underlying word in an Apocrypha verse. Strong's-number occurrence lists
continue to reflect only the existing CrossWire Old/New Testament corpus.

No Greek interlinear alignment has been imported for the Apocrypha. A source
must supply reliable source-language data, suitable redistribution rights, and
alignment to the actual displayed text before exact word tags may be added.