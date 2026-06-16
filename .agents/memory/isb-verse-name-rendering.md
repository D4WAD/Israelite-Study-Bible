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
- **`verses.original_text` = genuine clean KJV** (independent of the ISB text; keeps `the God which fed me`, plain `Abraham/Isaac`, no parentheticals). It is the authoritative reference for "mirror the KJV" requests. To check possessive-`my` placement around the name, compare `regexp_count(original_text,'\mmy God\M')` vs `regexp_count(text,'my God \(Ahla')` per verse — only a handful (~5) ever mismatch. KJV appositives like `God my Saviour/rock/lord/maker` are CORRECT as-is; do not move `my` in front of the name there.
- **Sandbox quirk:** `process.env.DATABASE_URL` is undefined in the code_execution JS sandbox. Use the `executeSql({sqlQuery, params})` callback (returns `.output` string); for `pg` you'd need creds you don't have there.
