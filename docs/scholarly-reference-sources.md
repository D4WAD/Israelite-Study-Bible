# Scholarly reference sources

The app keeps Strong's, historical lexicons, and the Septuagint concordance as
separate sources. It does not generate text for any of these reference works.

## Thayer's Greek-English Lexicon

- Edition: original 1889 text
- Transcription: Every Promise Thayer's
- Pinned revision: `a31ff38c40a681ef1029dcc51eb7e7ee3f2ea409`
- Source: <https://github.com/EveryPromiseBible/Every-Promise-Thayers>
- License: CC0 1.0
- Lookup: exact Greek Strong's number
- Display status: verified source transcription

## Gesenius' Hebrew-Chaldee Lexicon

- Edition: 1854 Tregelles English translation
- Scan: Library of Congress copy at Internet Archive
- Source: <https://archive.org/details/hebrewenglishlex00gese>
- Rights: public-domain nineteenth-century edition
- Lookup: exact normalized Hebrew headword from the selected Strong's record
- Display status: OCR draft

Internet Archive's indexed-book service supplies the OCR paragraph and scan
leaf number. Entry headings require an exact normalized Hebrew token. A small
page-anchor list covers headings whose first Hebrew letter was damaged by OCR;
those leaves were checked against the scan image. When Gesenius lists a word
only as a derivative or cross-reference rather than a standalone article, the
app may show that exact Hebrew occurrence with a separate warning that it is
not a standalone heading. It never substitutes an English-word match or
estimates pages from Strong's numbers. Every result links to the selected scan
page. OCR is visibly warned as unverified because Hebrew, Greek, and typography
can be recognized incorrectly.

## Hatch–Redpath Septuagint Concordance

- Edition: Oxford 1897, Volumes I and II
- Sources:
  - <https://archive.org/details/HatchRedpath1>
  - <https://archive.org/details/HatchRedpath2>
- Rights: Public Domain Mark 1.0
- Lookup: exact normalized Greek headword only
- Display status: OCR draft or source-only

Hatch–Redpath is shown as an LXX occurrence concordance, not a dictionary
definition. It is never selected by an English word. If the scan index cannot
return a dependable exact Greek-headword match, the app links to the source
volume and explicitly declines to infer an LXX alignment.

## Deliberate exclusions

- AI-generated prose is never labeled as Thayer, Gesenius, or Hatch–Redpath.
- Modern Strong-number-coded reprints are not used.
- English glosses are not used to guess Hebrew or Greek headwords.
- OCR drafts are never labeled as verified transcriptions.