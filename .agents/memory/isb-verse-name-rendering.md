---
name: ISB verse text & sacred-name rendering
description: How divine names render in ISB verses; there is no possessive/"my" auto-insertion
---

# ISB verse text & sacred-name rendering

- ISB verse text is stored **inline** in `verses.text` already containing sacred names, e.g. the divine name is stored literally as `God (Ahlahayam)` (Spanish: `Dios (Ahlahayam)`). It is NOT a bare token injected at runtime.
- At serve time (`/api/books/:bookId/chapters/:chapter`), only **name-style swaps** are applied for non-default styles: `yahuah` → `convertToYahuahStyle` (Ahlahayam→Elohim, Yahawah→Yahuah, etc.) and `custom`. Default `yahawah` style applies no transform. Spanish names are injected by `applySpanishSacredNames` in `server/storage.ts`. Client mirror: `client/src/lib/sacred-names.ts`.
- **No code anywhere inserts a possessive "my" after the divine name.** A user once reported seeing `God (Ahlahayam) my` (e.g. Genesis 48:15) — that string does not exist in the DB, in any transform, or in the live render. Treat such reports as either a stale PWA cache or the user describing a *desired* edit, not current state.
- **Why:** the divine name renders as `God (Ahlahayam)`, so a possessive reads `my God (Ahlahayam)` — there is no bare `my Ahlahayam`. A blanket "put my before the name when both appear in a verse" is destructive: of ~496 verses with both `my` + `Ahlahayam`, most have `my` bound to an unrelated noun (my salvation/father/people/heart). Only ~138 already read `my God (Ahlahayam)` correctly.
- **How to apply:** possessive edits to the name must be per-verse and interpretive (when the text addresses God personally). Never auto-bulk it. The sacred-names boot migration won't revert a `my God (Ahlahayam)` edit because it skips text already containing `God (Ahlahayam)`.
- Tooling quirk: bash/grep output **masks** the literal `Ahlahayam` (shows as `n`/`ln`). Use the `read` tool, or write SQL results to `.agents/outputs/*.txt` and read them, to see real content.
