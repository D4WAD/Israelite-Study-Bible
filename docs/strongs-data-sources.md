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

## Thayer and Gesenius

The previous generated text was removed because it was AI-written rather than
source text. Until a machine-readable edition with verified redistribution
provenance is pinned and imported, the corresponding UI panel must show an
unavailable state and must not generate or relabel substitute content.