# Israelite Study Bible (ISB) — Bible Study App

## Overview
The Israelite Study Bible (ISB) is a comprehensive Progressive Web App (PWA) for in-depth Bible study. It features an expanded 82-book canon, integrated Strong's concordance with enriched lexicons, Bible dictionaries, and AI-powered study tools. The project aims to provide a robust, feature-rich platform for users to engage with scripture, offering multiple Bible versions, AI-powered study tools, and community sharing capabilities. The business vision is to become a leading digital resource for advanced biblical research and community-driven study, catering to users seeking a deeper understanding of biblical texts within an expanded canon.

## User Preferences
- I prefer clear and concise communication.
- I appreciate detailed explanations for complex features.
- I like iterative development, with small, focused changes.
- Please ask for confirmation before making significant architectural changes or adding new external dependencies.
- Ensure all user-facing text is inclusive and respectful.
- Do not make changes to the `server/strongs-migration.ts` file without explicit instruction.
- Do not make changes to the `scripts/data/` folder unless new data sources are being integrated.

## System Architecture
The application is a PWA built with React, TypeScript, Vite, Wouter, and TanStack Query for the frontend. The backend uses Express.js with TypeScript and PostgreSQL managed by Drizzle ORM. Styling leverages Tailwind CSS and shadcn/ui, featuring a default sepia color scheme with serif fonts and a customizable theme system.

Key architectural decisions include:
- **Expanded Canon Support**: Integration of 82 books, including 16 Septuagint/Deuterocanonical books, with robust navigation and search.
- **Interactive Study Tools**: On-demand Strong's concordance lookup, integrated dictionaries, and an AI-powered Bible study assistant (OpenAI GPT-4o) with multi-turn conversation.
- **Multi-version Bible Support**: Eight integrated Bible versions, including the ISB Edition (sacred names), a Lexicon (Interlinear) version, and The Scriptures 2009 (sacred names, Hebrew-roots).
- **User Authentication & Authorization**: Replit Auth for secure sign-in, supporting user-scoped features and an admin system for management and moderation.
- **Content Moderation**: Server-side content filtering for user-generated content, with admin notifications and flagging.
- **Admin Broadcast Notifications**: System for administrators to send notifications to all users.
- **PWA Features**: Offline capabilities, app installation, responsive design, and Web Push notifications.
- **Web Push Notifications**: VAPID-based push subscription system for alerts (messages, notes, admin, feast reminders, Verse of the Day).
- **Verse of the Day**: Daily verse popup and push notification, including feast-specific verses.
- **Custom Feast Date Overrides**: Users can override calculated Levitical feast dates on the calendar, with fuzzy name matching and multi-day range support.
- **Multi-Day Feast Range Highlighting**: Calendar view highlights multi-day feast ranges with color-coded backgrounds.
- **Sacred Name Transliterations (Lashawan Qadash)**: All Hebrew person names across the app use "EnglishName (SacredName)" format, implemented via migration scripts with PostgreSQL word-boundary regex (`(^|[^a-zA-Z])Name([^a-zA-Z(]|$)` pattern) to prevent matching inside compound names (e.g., "Shem" won't match "Shemaiah", "Job" won't match "Jobab", "Canaan" won't match "Canaanites", "God" won't match "gods/godly"). Disciple names are handled by a separate `server/disciples-names-migration.ts` (Peter→Pawatar, James→Yaiqab, John→Yawachanan, Simon→Shamaiwan, Andrew→Anadara'ahwas, Thomas→Tha'ahwam, Philip→Payalayap, Matthew→Mathathayahan, Bartholomew/Nathanael→Nathana'ahla, Thaddaeus/Judas→Yahawadah, compound "Simon Peter"→Shamaiwan Pawatar, "Judas Iscariot"→Yahawadah Ahyasha-Qarawatha).
- **12 Disciples Page**: Dedicated page (`/disciples`) with all 12 apostles, sacred Hebrew names, categories (Inner Circle/The Twelve/Replaced), key teachings, scripture references, bilingual data, search and category filtering.
- **King David Page**: Dedicated page (`/david`) covering King David (Dawad) with three sections: (1) Messianic prophecies from the Psalms with fulfillment references and status tracking; (2) Notable Psalms with themes, categories (Praise/Lament/Thanksgiving/Royal/Wisdom/Penitential/Messianic/Imprecatory), and key verses; (3) David's children with mothers, birthplaces (color-coded Hebron/Jerusalem), and historical notes. Full bilingual i18n, search, and category filtering. Data in `client/src/lib/david-data.ts`.
- **Israelite Study Keyboard**: Replaces the old Name Translator page at `/name-translator`. Three tabs: (1) **Keyboard** — 5 typing modes (English QWERTY, Modern Hebrew, Paleo Hebrew, LQ Modern, LQ Paleo) with character grid, spelling box, and clipboard toolbar (Copy/Paste/Share/Clear); (2) **Translate** — AI-powered bidirectional English↔Hebrew translation via `POST /api/keyboard-translate` (OpenAI gpt-4o-mini) with script selection and example chips; (3) **Name Study** — preserved from old Name Translator with Strong's concordance lookup, letter-by-letter breakdown table, and transliteration for 23 biblical names. i18n key namespace changed from `translator` to `keyboard`.
- **Static Data i18n**: All study tool data files (`yahawashi-data.ts`, `prophets-data.ts`, `kings-data.ts`, `laws-data.ts`, `maps-data.ts`, `feasts-data.ts`) include Spanish translations with `*Es` fields and localization helpers.
- **Translate Buttons**: Globe icon translate buttons for notification cards and bookmark notes using `POST /api/community/translate`.
- **App Guide i18n**: The in-app guide (`app-guide.tsx`) has complete Spanish translations.
- **Modular Data Management**: Drizzle ORM for database interactions, ensuring clear separation of schema and data logic.
- **Dynamic Layout Customization**: Users can reorder and hide navigation panels, with preferences persisted locally.
- **Redesigned Settings Page**: Comprehensive settings page (`customize.tsx`) with General, Appearance, Audio, Notifications, Share Verse Images, App Guide, and Layout tabs, fully i18n'd, with preferences persisted to `localStorage`.
- **Internationalization (i18n)**: Full bilingual support (English/Spanish) across all pages using `client/src/lib/i18n/` files and `useLanguage()` hook.
- **Community Post Translation**: Posts can be translated between English and Spanish via `POST /api/community/translate` (OpenAI gpt-4o-mini), with client-side caching.
- **Strong's Definition Translation**: Strong's definitions are auto-translated to Spanish via `POST /api/strongs/translate` (OpenAI gpt-4o-mini) when Spanish is selected, with server-side caching.
- **Spanish Apocrypha Translation**: For Spanish versions requesting Apocrypha, English text is fetched, translated to Spanish via OpenAI gpt-4o-mini in batches, and cached. Sacred name replacements are applied for `isb-es`.
- **Sundown / Location Services**: Opt-in geolocation with IANA timezone storage for sunset time calculations (NOAA solar position algorithm). Push notifications for feast beginnings and weekly Sabbath begin/end include the actual local sunset time. The upcoming feasts banner shows Friday and Saturday sundown times for weekly sabbaths, and sundown times for all upcoming feasts.
- **AI Audiobook Integration**: OpenAI TTS for continuous audio playback of Bible text.
- **Dietary Law Checker**: AI-powered tool for identifying clean/unclean foods using various input methods.
- **Share Verse as Image**: Users can share verses on customizable background images (pre-generated, AI-generated, or user-uploaded) using the Canvas API, with download and Web Share API support.
- **CMS (Content Management System)**: Admin and premium users can edit text content on any page in-place. Admin edits become the default for all users; premium user edits are personal overrides. Built with `page_content` table (pageId, sectionId, content, userId), REST API (`/api/page-content`), `EditableText` component with inline editing, and `EditModeToggle` floating button. Integrated into: lashawan-qadash, feasts, kings, prophets, disciples, paul, yahawashi, laws, clean-check pages. i18n keys in `cms` namespace.
- **Sacred Name Style Consistency**: The user's sacred name style preference (Yah/Yahuah/Custom) is applied consistently across the entire app. H3068 (YHWH) displays as "Yah" in the default ISB edition. The Bible reader (ISB) applies it server-side via API query params. All study pages (kings, disciples, prophets, yahawashi, feasts, paul, laws, clean-check, lashawan-qadash) apply it client-side via `useSacredNames()` hook's `transformData()` on their localized/static data. The `EditableText` component also applies `sn()` transformation on display. Key files: `client/src/lib/sacred-names.ts` (transform logic), `client/src/hooks/use-sacred-names.ts` (React hook).
- **Triple-Tap Pronunciation**: Any user can triple-tap a word in the Bible reader to open a pronunciation dialog. The dialog shows the word and lets the user enter/edit/remove a custom pronunciation guide (e.g. "yah-HAH-wah"). Pronunciations are stored in the `name_pronunciations` table via `POST /api/name-pronunciations` and `DELETE /api/name-pronunciations/:name`. The multi-tap gesture system: single tap = Strong's popup; double-tap = verse editor (admin only); triple-tap = pronunciation dialog (all users); long press = Strong's panel.
- **Admin Verse Editing**: Admins can double-tap any verse in the ISB reader to inline-edit the verse text. Uses `PUT /api/verses/:id` (admin-only) endpoint. The `VerseEditor` component in `read.tsx` provides a textarea with auto-resize, Enter to save, Escape to cancel. Changes persist to the database and the chapter cache is invalidated on save.
- **Global Find-and-Replace with Strong's Validation**: When an admin saves a verse edit, the system detects word-level changes by diffing old vs new text. Before applying globally, it calls `POST /api/admin/validate-name-change` to look up matching Strong's concordance entries for the name being changed. A validation dialog shows the Strong's number, original Hebrew/Greek word, definition, gloss, pronunciation, and the number of affected verses. The admin can also enter a TTS pronunciation guide. Only after reviewing and confirming does it call `POST /api/admin/replace-all-verses` with `{find, replace, pronunciation}` to apply the substitution across all verses. Each replacement is saved to the `name_replacements` table (for section headings etc.) and the pronunciation is saved to `name_pronunciations` (for TTS). The TTS system (`use-tts.ts`) dynamically fetches `name_pronunciations` on mount and applies them with word-boundary-safe, case-insensitive matching after the hardcoded phonetic replacements.
- **Section Headings**: KJVA-style descriptive section headings with cross-references and sacred names for Genesis, Exodus, Leviticus, Matthew, Mark, John, and Revelation. Defined in `client/src/lib/section-headings.ts`. Name replacements from `GET /api/name-replacements` are applied dynamically at render time so admin name changes propagate everywhere.
- **Tappable Scripture References**: All scripture references throughout the app are tappable and navigate to the exact book/chapter/verse in the Bible reader. The `ScriptureLink` component (pill-style badge) is used on study pages (prophets, kings, disciples, feasts, laws, maps, yahawashi, paul, clean-check, lashawan-qadash). The `ScriptureText` component parses arbitrary text for inline references (used in section headings). Both support full book names ("Genesis 1:1") and abbreviations ("Gen.", "Matt.", "Psa.", "1 Cor.", "Heb.", etc.) via `ABBREV_TO_BOOK` map in `client/src/components/scripture-link.tsx`.

## External Dependencies
- **bolls.life API**: For NLT, NIV, ESV, TS2009 (The Scriptures 2009) Bible versions, and GNTD API.
- **OpenAI API**: For AI Audiobook (TTS "onyx" voice) and Bible AI (GPT-4o vision).
- **Replit Auth**: For user authentication.
- **ipapi.co**: For IP geolocation.
- **html5-qrcode**: For barcode scanning.
- **Open Food Facts API**: For product information with barcode scanning.
- **TruthMuzic.com (FastCast4u)**: For live streaming radio.
- **openscriptures GitHub repository**: For Strong's concordance data and Hebrew lexicon.
- **morphgnt/strongs-dictionary-xml**: For Greek lexicon data.