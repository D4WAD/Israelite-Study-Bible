# Israelite Study Bible (ISB) — Bible Study App

## Overview
The Israelite Study Bible (ISB) is a comprehensive Progressive Web App (PWA) designed for in-depth Bible study. It features an expanded 82-book canon (including Septuagint and Deuterocanonical books), integrated Strong's concordance with enriched lexicons, Zondervan Bible Dictionary, and Cruden's Concordance. The project aims to provide a robust, feature-rich platform for users to engage with scripture, offering multiple Bible versions, AI-powered study tools, and community sharing capabilities. The business vision is to become a leading digital resource for advanced biblical research and community-driven study, catering to users seeking a deeper understanding of the biblical texts within an expanded canon.

## User Preferences
- I prefer clear and concise communication.
- I appreciate detailed explanations for complex features.
- I like iterative development, with small, focused changes.
- Please ask for confirmation before making significant architectural changes or adding new external dependencies.
- Ensure all user-facing text is inclusive and respectful.
- Do not make changes to the `server/strongs-migration.ts` file without explicit instruction.
- Do not make changes to the `scripts/data/` folder unless new data sources are being integrated.

## System Architecture
The application is built as a PWA, ensuring installability and offline capabilities across devices. The frontend utilizes React, TypeScript, Vite, Wouter for routing, and TanStack Query for data fetching. The backend is an Express.js server written in TypeScript. PostgreSQL is the chosen database, managed with Drizzle ORM. Styling is handled with Tailwind CSS and shadcn/ui, featuring a default sepia color scheme with serif fonts (Lora/Merriweather) for readability, and a user-customizable theme system supporting accent colors and dark/light modes.

Key architectural decisions include:
- **Expanded Canon Support**: Integration of 82 books, including 16 Septuagint/Deuterocanonical books, with a robust verse navigation and search system.
- **Interactive Study Tools**: On-demand Strong's concordance lookup, integrated dictionaries, and AI-powered Bible study assistant (utilizing OpenAI GPT-4o) with multi-turn conversation and streaming responses.
- **Multi-version Bible Support**: Six integrated Bible versions, including the ISB Edition (sacred names), KJV with Apocrypha, NLT, NIV, ESV, and GNT.
- **User Authentication & Authorization**: Replit Auth integration for secure sign-in (Google, GitHub, Apple, email), supporting user-scoped features like notes, highlights, and community interactions. An admin system allows for user management, content moderation, and analytics access.
- **Content Moderation**: Server-side content filtering with keyword/regex patterns to block inappropriate user-generated content, with admin notifications and content flagging capabilities.
- **Admin Broadcast Notifications**: `POST /api/admin/broadcast` sends a notification to all users simultaneously. Admin users see a "Broadcast Update" button on the Notifications page with a dialog for composing title + message. Used to announce new features and updates.
- **PWA Features**: Offline-capable service worker, manifest for app installation, responsive design with mobile-first considerations for safe area padding, and Web Push notifications for mobile/desktop alerts.
- **Web Push Notifications**: VAPID-based push subscription system using `web-push` package. Users can enable/disable push from the Notifications page. Push alerts are sent for messages, shared notes, admin notifications, feast reminders, and daily Verse of the Day. Push subscriptions stored in `push_subscriptions` table. VAPID keys stored in env vars `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VITE_VAPID_PUBLIC_KEY`.
- **Verse of the Day**: Daily verse popup shown once per day when opening the app (tracked via `localStorage` key `isb-votd-seen`). Server-side VOTD selection is deterministic (day-of-year modulo curated list in `server/votd.ts`). Client fetches from `GET /api/votd` which also includes feast-specific verses (`feastVerses` map). On feast days, an additional themed verse appears in the VOTD dialog. Daily push notification sent to all subscribed users at 7am+ via `startDailyVotdPush()` scheduler (15-min interval check, persisted to `app_settings` table to prevent duplicates across restarts).
- **Custom Feast Date Overrides**: When users add a custom feast whose name matches a Levitical feast (Passover, Tabernacles, etc.), the custom date overrides the calculated Levitical date on the calendar and upcoming banner. Name matching is fuzzy (supports English names, Hebrew names, and common variations via `FEAST_NAME_MAP`). Multi-day feasts (e.g., Unleavened Bread) collapse to a single entry when overridden. Unmatched custom feasts still appear as separate entries. Custom feasts are NOT shown in the feast list tab; management (view/delete with "overrides" badge) is in the settings panel under "Your Observed Dates".
- **Modular Data Management**: Drizzle ORM for database interactions, with a clear separation of schema definitions, authentication models, and data storage logic.
- **Dynamic Layout Customization**: Users can reorder, show, or hide navigation panels, with preferences persisted locally.
- **Internationalization (i18n)**: Full bilingual support (English/Spanish) across ALL pages. Translation files in `client/src/lib/i18n/` (en.ts, es.ts). `LanguageProvider` wraps the app in `App.tsx`, `useLanguage()` hook provides `t` translations and `setLanguage()`. Language preference stored in `localStorage` key `isb_language`. Language selector available in the theme/appearance popover (palette icon in header). Every page uses `useLanguage()` except `lashawan-qadash.tsx` (intentionally untranslated per user request). Spanish book names mapped in `SPANISH_BOOK_NAMES` in `version-context.tsx`. i18n key sections: `nav.*`, `navShort.*`, `sidebar.*`, `common.*`, `read.*`, `search.*`, `strongs.*`, `dictionary.*`, `crudens.*`, `feasts.*`, `bookmarks.*`, `community.*`, `community2.*`, `notifications.*`, `customize.*`, `bibleAI.*`, `cleanCheck.*`, `laws.*`, `kings.*`, `prophets.*`, `maps.*`, `music.*`, `translator.*`, `yahawashi.*`, `admin.*`. To add a new language: create a new translation file matching the `TranslationKeys` type, add to `LANGUAGES` array and `translations` map in `index.ts`.
- **Community Post Translation**: Posts can be translated between English and Spanish via `POST /api/community/translate` endpoint (uses OpenAI gpt-4o-mini). Frontend shows a globe icon button on each post; clicking it fetches translation and displays it inline with a "Show Original" toggle. Translations are cached client-side to avoid repeat API calls.
- **Strong's Definition Translation**: When language is Spanish, Strong's concordance definitions/gloss/etymology are auto-translated via `POST /api/strongs/translate` endpoint (OpenAI gpt-4o-mini). Server caches translations in-memory (up to 5000 entries). StrongsCard shows a "Traduciendo definición..." loading state while translating. Chapter/Verse dropdown labels in read.tsx use `t.read.chapter`/`t.read.verse` i18n keys.
- **Spanish Apocrypha Translation**: Since no Spanish Bible API provides deuterocanonical/Apocrypha books, when a Spanish version (isb-es, rv1960, nvi-es, lbla) requests an Apocrypha book (IDs 67-82), the server fetches the English text from the local database and translates it to Spanish via OpenAI gpt-4o-mini in batches of 15 verses. Translations are cached in-memory (up to 2000 chapters). The `originalText` field preserves the English source. For `isb-es`, sacred name replacements are applied after translation. First load may take 10-15 seconds per chapter.
- **AI Audiobook Integration**: OpenAI TTS for continuous audio playback of Bible text across chapters.
- **Dietary Law Checker**: AI-powered tool for identifying clean/unclean foods based on biblical dietary laws, supporting various input methods (vision, barcode, text).

## External Dependencies
- **bolls.life API**: For NLT, NIV, ESV Bible versions, and the GNTD API for Good News Translation.
- **OpenAI API**: For AI Audiobook (TTS "onyx" voice) and Bible AI (GPT-4o vision).
- **Replit Auth**: For user authentication (Google, GitHub, Apple, email).
- **ipapi.co**: For IP geolocation services (used in analytics).
- **html5-qrcode**: For barcode scanning functionality in the Clean or Unclean Checker.
- **Open Food Facts API**: Used with barcode scanning for product information in the Clean or Unclean Checker.
- **TruthMuzic.com (FastCast4u)**: For live streaming radio content.
- **openscriptures GitHub repository**: Source for Strong's concordance data and Hebrew lexicon.
- **morphgnt/strongs-dictionary-xml**: Source for Greek lexicon data.