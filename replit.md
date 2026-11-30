# Israelite Study Bible (ISB) — Bible Study App

## Overview
The Israelite Study Bible (ISB) is a comprehensive Progressive Web App (PWA) designed for in-depth Bible study. It features an expanded 82-book canon, integrated Strong's concordance with enriched lexicons, Bible dictionaries, and AI-powered study tools. The project aims to provide a robust, feature-rich platform for users to engage with scripture, offering multiple Bible versions, AI-powered study assistance, and community sharing capabilities. The business vision is to become a leading digital resource for advanced biblical research and community-driven study, catering to users seeking a deeper understanding of biblical texts within an expanded canon.

## User Preferences
- I prefer clear and concise communication.
- I appreciate detailed explanations for complex features.
- I like iterative development, with small, focused changes.
- Please ask for confirmation before making significant architectural changes or adding new external dependencies.
- Ensure all user-facing text is inclusive and respectful.
- Do not make changes to the `artifacts/api-server/src/strongs-migration.ts` file without explicit instruction.
- Do not make changes to the `scripts/data/` folder unless new data sources are being integrated.

## System Architecture
The application is a PWA built with React, TypeScript, Vite, Wouter, and TanStack Query for the frontend. The backend uses Express.js with TypeScript and PostgreSQL managed by Drizzle ORM. Styling leverages Tailwind CSS and shadcn/ui, featuring a default sepia color scheme with serif fonts and a customizable theme system.

Key architectural decisions include:
- **Expanded Canon Support**: Integration of 82 books, including 16 Septuagint/Deuterocanonical books, with robust navigation and search.
- **Interactive Study Tools**: On-demand Strong's concordance lookup, integrated dictionaries, and an AI-powered Bible study assistant (OpenAI GPT-4o) with multi-turn conversation.
- **Multi-version Bible Support**: Eight integrated Bible versions, including the ISB Edition (sacred names) and a Lexicon (Interlinear) version.
- **User Authentication & Authorization**: Replit-managed Clerk for sign-in; the original local user IDs, roles, entitlements and user-scoped data are retained. Migrated accounts bridge through verified `sessionClaims.userId` (Clerk externalId), never Clerk's native ID. Web uses cookies; Expo uses Clerk bearer tokens.
- **Content Moderation**: Server-side content filtering for user-generated content, with admin notifications and flagging.
- **PWA Features**: Offline capabilities, app installation, responsive design, and Web Push notifications for alerts and daily verses.
- **Custom Feast Date Overrides**: Users can override calculated Levitical feast dates on the calendar, with fuzzy name matching and multi-day range support.
- **Sacred Name Transliterations**: All Hebrew person names across the app use "EnglishName (SacredName)" format, implemented via migration scripts and client-side transformations.
- **Dedicated Study Pages**: Specialized pages for figures like the 12 Disciples, King David, and a comprehensive Israelite Study Keyboard with typing modes, AI translation, and name study.
- **Internationalization (i18n)**: Full bilingual support (English/Spanish) across the app, including static data, app guides, and dynamic content translation (community posts, Strong's definitions, Apocrypha text).
- **Sundown / Location Services**: Opt-in geolocation for accurate sunset time calculations to support feast and Sabbath notifications.
- **AI Audiobook Integration**: OpenAI TTS for continuous audio playback of Bible text.
- **Dietary Law Checker**: AI-powered tool for identifying clean/unclean foods.
- **Share Verse as Image**: Users can share verses on customizable background images.
- **CMS (Content Management System)**: Admin and premium users can edit text content in-place across various study pages, with changes persisted and applied system-wide or as personal overrides.
- **Sacred Name Style Consistency**: User-selected sacred name preferences (e.g., Yahawah/Yahuah) are consistently applied across the entire application, including dynamic data and editable content.
- **Triple-Tap Pronunciation**: Users can triple-tap a word in the Bible reader to add or edit custom pronunciation guides, which are stored and used by the TTS system.
- **Admin Verse Editing**: Admins can inline-edit verse text in the Bible reader, with a system for global find-and-replace that includes Strong's validation and pronunciation management.
- **Admin Book Name Editing**: Admins can rename Bible books via an inline editor (pencil icon next to chapter title). Changes are persisted and reflected throughout the app.
- **Source-Verified Strong's Data**: The reader uses ordered verse-level Strong's tags from a pinned CrossWire KJV OSIS source. Greek, Hebrew, and Aramaic language metadata and dictionary provenance are stored explicitly. Full Thayer/Gesenius panels display an unavailable state until a verified redistribution-safe source is imported; AI-generated substitutes are prohibited.
- **Cross References & Marginal Notes**: KJV-style cross references and marginal notes appear as tappable icons, providing navigation to linked verses. These are AI-generated and cached.
- **Section Headings**: Descriptive section headings with cross-references and sacred names are integrated into various books.
- **Tappable Scripture References**: All scripture references throughout the app are tappable, navigating directly to the specified book, chapter, and verse in the Bible reader.
- **1611 KJV Book Introductions**: Each of the 82 books (including Apocrypha) has an "Introduction" chapter (chapter 0) in the reader, styled after the American Bible Society KJV arguments. ISB version applies sacred name transliterations; KJV uses standard English names. Accessible via the chapter selector, prev/next navigation, and swipe gestures.
- **Clip Studio (Premium/Admin)**: A gated page (`/clip-studio`) where premium users and admins paste a YouTube link or direct video file URL and create clips. Two modes: manual start/end trim (mm:ss input, max 3 min) and AI highlights (audio chunked to 60s, transcribed via gpt-4o-mini-transcribe, gpt-5-mini picks segments, ffmpeg cuts). Server keeps a self-updating yt-dlp binary in `generated_clips/` (Nix version is outdated); clips stored on disk with DB metadata (`video_clips` table); missing files return 410 (regenerate). SSRF guard blocks private-IP URLs; job limits: 1 active job per user, 3 global.
- **Media Studio (Premium/Admin)**: A gated page (`/media-studio`) where premium users and admins create doctrine-styled AI pictures and videos. Every prompt is wrapped in a doctrine style guide (melanated Israelites, ancient Hebrew garments per Num 15:38, sepia palette, no anachronisms/text). Images: gpt-image-1 via the AI gateway (`/images/generations`, or `/images/edits` when the user uploads pictures as input). Videos: gpt-5-mini plans scenes → gpt-image-1 renders each → ffmpeg Ken Burns pan/zoom segments joined at 1280x720/30fps; uploaded pictures (as extra segments) and videos (normalized, max 10s each) are woven in; 60s total cap. Uploads via multer (4 files, 100MB video/20MB image caps, mimetype + magic-byte sniffing); inputs deleted after processing. Outputs in `generated_media/` (gitignored) with DB metadata (`media_creations`); missing files return 410. Shares job slots with Clip Studio (1/user, 3 global). The AI gateway does not support `/videos` (no Sora) or `/audio/speech`.
- **Israelite History Timeline & AI Research Search**: A History page presents 40 curated, title-keyed events seeded each boot (admins can edit/delete; user-added rows are skipped by the seeder via `addedByUserId IS NULL`). An AI Research panel (POST `/api/history/ai-search`, gpt-4o, auth required, per-user 8s cooldown) returns a sanitized JSON list of documented Israelite events on any topic (e.g. Byzantine era, dark ages, slave trade). Authenticated users can add findings to the shared timeline via the loosened POST `/api/history` (server forces `addedByUserId` and a constrained `source` of `"user" | "ai-research"`, with case-insensitive title dedupe). Community-added cards display a "Community" / "Community · AI" badge.

## External Dependencies
- **bolls.life API**: For various Bible versions (NLT, NIV, ESV, TS2009) and GNTD API.
- **OpenAI API**: For AI Audiobook (TTS), Bible AI (GPT-4o vision), and content translation.
- **Clerk**: For user authentication, through the Replit-managed tenant and production proxy.
- **ipapi.co**: For IP geolocation.
- **html5-qrcode**: For barcode scanning.
- **Open Food Facts API**: For product information with barcode scanning.
- **TruthMuzic.com (FastCast4u)**: For live streaming radio.
- **CrossWire KJV OSIS (pinned commit)**: Ordered per-verse Strong's tags and morphology for the 66-book KJV corpus.
- **OpenScriptures HebrewLexicon (pinned commit)**: Strong's Hebrew/Aramaic dictionary enrichment; it is not presented as full Gesenius text.
- **morphgnt/strongs-dictionary-xml (pinned commit)**: Strong's Greek dictionary enrichment; it is not presented as Thayer text.

## Workspace operation
- The existing website is `artifacts/israelite-study-bible`, served at `/`. The existing backend is `artifacts/api-server`, served at `/api`.
- Use the managed artifact workflows, not the old root `npm run dev`. Use pnpm for dependency management and the root `test:*` commands for the preserved focused checks.
- Shared legacy schema and contracts live in `lib/db/src/schema`; the existing database and account/session identities are retained. A workspace move is not permission to recreate or reset data.
- Run backend services from the workspace root in development and production so existing relative runtime file locations remain consistent. Existing media directories and `scripts/data` keep their original paths.
- The website retains its original React/Tailwind/Zod major versions locally. A separate Expo app may use its own supported versions; do not upgrade the website as a side effect.
- Keep HTML security headers, canonical redirects and server-rendered SEO on the website's production server; static-only serving is not equivalent to the original app.
- `scripts/post-merge.sh` reconciles pnpm dependencies and the existing development cleanup outbox only. Do not add a full legacy schema push or production database mutations.
- The legacy `ios/` project and `capacitor.config.ts` remain available as references until the user-approved Expo replacement is verified.
- Clerk owns identity fields. Postgres retains app roles and study state; do not re-sync identity columns or replace existing foreign keys. The anonymous Bible AI cookie is guest-only, never an account credential.
- ISB account deletion queues removal of that app's Clerk identity and blocks its outstanding JWTs before deleting the local account. Independent social-provider accounts remain untouched.