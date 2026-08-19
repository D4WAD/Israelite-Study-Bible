# Lexicon Study System

## Imports

The package is intentionally portable and uses TypeScript, React, and plain CSS only:

```ts
import "@workspace/lexicon-study-system/styles.css";
import { StudyShell, OriginalWordHero, SourcePanel } from "@workspace/lexicon-study-system/components";
```

The full entry (`@workspace/lexicon-study-system`) exports components, `DesignSystemPreview`, and `lexiconTokens`. `./tokens` is available when a host needs the token map without components.

## Component intent

`StudyShell` scopes the palette and provides light/dark context. `UtilityBar` is the compact global reference strip. `SectionBand` creates an obvious information boundary. `OriginalWordHero` presents the exact Strong's number, original script, transliteration, and definition. `MetadataGrid` is for small auditable facts. `StatusBadge` communicates verification state. `AuditNotice` keeps warnings adjacent to scholarly text. `SourcePanel` requires edition, rights, and links. `OccurrenceTable` handles tabular verse rows. `StudyButton` and `StudyInput` are portable controls.

## Density and responsive rules

This is a reference console, not a marketing page: use stacked bands, 1px borders, compact controls, and metadata cells. Keep the primary content width near 1040px. Tables may scroll horizontally; hero and metadata grids collapse to one column below 580px. Do not add decorative cards that obscure source hierarchy.

## Dark mode and RTL

Pass `theme="dark"` to `StudyShell`, or set `data-theme="dark"` on a scoped `.lexicon-study` root. Never replace tokens with app-global colors. Put Hebrew/Aramaic values in an element with `dir="rtl"` and keep surrounding labels in the reader's direction. The components do not assume the host document's direction.

## Focus and accessibility

Use real headings, table captions, labels, and buttons. All controls have visible `:focus-visible` rings. Keep link destinations descriptive and use `rel="noreferrer"` for new tabs. Do not remove the `AuditNotice` role or table headers.

## Source-provenance non-negotiables

Never infer an exact headword match from an English gloss. Scholarly text must retain its real source title, edition, rights/license, verification state, and a source or scan link. Gesenius and Hatch–Redpath OCR should be labeled as draft/source-only as applicable; Hatch–Redpath is an LXX occurrence concordance, not a dictionary definition. If dependable text is unavailable, render a source-only state rather than inventing a definition.

## Blue Letter Bible reference boundary

The local Blue Letter Bible screenshot may inform workflow density only. Do not reproduce its branding, logo, proprietary wording, exact colors, advertisements, sponsor modules, or exact layout. Build an original, source-forward Israelite Study Bible console.