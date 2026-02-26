# Israelite Study Bible (ISB) — Bible Study App

## Overview
A comprehensive Bible study Progressive Web App (PWA) featuring the full KJV Bible with Septuagint canon (including Psalm 151, 3 & 4 Maccabees), Strong's concordance, Zondervan Bible Dictionary, and Cruden's Concordance.

## Features
- **82 books**: 66 canonical KJV + 16 Septuagint/Deuterocanonical books (all canon), 36,819 total verses
- **14,197 Strong's entries**: 8,674 Hebrew (enriched with Gesenius' Hebrew-Chaldee Lexicon via openscriptures) + 5,523 Greek (enriched with Strong's Greek Dictionary via morphgnt)
- **Interactive word lookup**: Click any word in the Bible text to open a Strong's concordance panel
- **Reference tools**: Zondervan's Compact Bible Dictionary (379 entries — people, places, theology, key events, plus Lashawan Qadash Hebrew & Greek vocabulary), Cruden's Concordance
- **Version Toggle**: Switch between ISB Edition (sacred names: Yahawah, Yahawashi, Yasharahla) and original KJV with Apocrypha text
- **AI Audiobook**: OpenAI TTS with "onyx" deep male voice via Replit AI Integrations (no API key needed, billed to Replit credits)
- **User Authentication**: Sign in with Replit Auth (Google, GitHub, Apple, email) — user-scoped highlights and notes
- **Profile Editing**: Click avatar to edit display name (first/last name) and upload profile picture (resized to 200x200, stored as base64)
- **Admin System**: Repl owner (dariuskey94 / "Dawad Yashiyah") is auto-admin with gold star badge — can delete any community post and manage premium users via Admin Panel (/admin); admin identified via REPL_OWNER_ID or ADMIN_USER_IDS env var
- **Premium Users**: Admin can grant/revoke premium status to users via Admin Panel; isPremium flag stored in users table
- **Community Sharing**: Share study notes, scripture reflections, and discussions with other users; like and interact with posts
- **Highlight & Notes**: Tap any verse number to highlight with 6 color options and add personal study notes (per-user when signed in)
- **Scroll Memory**: Scroll positions preserved per page — navigate away and back without losing your place
- **Full-text verse search**
- **Laws of Moses**: 322 comprehensive Torah commandments sorted by category and biblical book order
- **PWA**: installable on iOS/Android, offline-capable service worker, bottom navigation bar

## Tech Stack
- **Frontend**: React + TypeScript + Vite + Wouter + TanStack Query
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL + Drizzle ORM
- **Styling**: Tailwind CSS + shadcn/ui
- **Design**: Sepia color scheme, serif fonts (Lora/Merriweather) for Bible text

## Architecture
- `shared/schema.ts` — Drizzle schema: books, verses, strongs, dictionary, crudens, highlights, notes, sharedPosts, postLikes tables
- `shared/models/auth.ts` — Users and sessions tables for Replit Auth
- `server/replit_integrations/auth/` — Authentication module (OIDC with Replit, passport sessions)
- `server/storage.ts` — Storage interface and all DB queries
- `server/routes.ts` — Express API routes
- `client/src/pages/` — Read, Search, Strongs, Dictionary, Crudens, Kings, Prophets, Maps, Feasts, Laws of Moses, Lashawan Qadash pages
- `client/src/lib/kings-data.ts` — Static data: Kings of Israel & Judah with reign years, prophets, scriptures
- `client/src/lib/feasts-data.ts` — Static data: Appointed feasts, holy days, sabbaths with scriptures and prophetic significance
- `client/src/lib/maps-data.ts` — Static data: Biblical maps with images, key locations, and scriptures
- `client/src/components/profile-editor.tsx` — Profile editing dialog (name, photo upload)
- `client/src/components/user-menu.tsx` — Header user menu with avatar (clickable for profile edit) and logout
- `client/src/components/app-sidebar.tsx` — Desktop sidebar navigation
- `client/src/components/bottom-nav.tsx` — Mobile bottom navigation bar
- `client/src/lib/version-context.tsx` — Bible version toggle context (ISB vs KJV) with `displayBookName()` helper that strips parenthetical transliterations in KJV mode
- `client/src/components/version-toggle.tsx` — Version selector dropdown UI
- `scripts/populate-original-text.mjs` — Populates original_text column from KJV/Apocrypha sources
- `client/public/sw.js` — Service worker (cache-first for assets, network-first for API)
- `client/public/manifest.json` — PWA manifest

## PWA Setup
- Manifest at `/manifest.json` with SVG + PNG icons
- Service worker registered in `client/src/main.tsx`
- Viewport uses `viewport-fit=cover` for iPhone notch support
- Bottom nav uses `env(safe-area-inset-bottom)` for safe area padding
- Theme color: `#9B6B52` (warm earthy brown)

## Database Notes
- Books 1-38 = Old Testament (testament='OT'), 39-65 = New Testament (testament='NT')
- Book 66 = Solomon's Song (testament='OT', canonical Song of Solomon)
- Books 67-82 = Apocrypha/Deuterocanon (testament='Apocrypha')
- The seed-apocrypha.mjs script detects books by name and fixes testament values if wrongly labeled

## Data Sources
- KJV Bible: `kjv` npm package (used by seed scripts and original-text-migration)
- Apocrypha: scrollmapper/bible_databases KJVA.json
- Strong's concordance: openscriptures GitHub repository
- Hebrew lexicon: openscriptures/HebrewLexicon (HebrewStrong.xml) — Gesenius' Hebrew-Chaldee Lexicon derivative
- Greek lexicon: morphgnt/strongs-dictionary-xml (strongsgreek.xml) — Strong's Greek Dictionary
- Dictionary/Cruden's: hand-curated reference entries
- Seed data JSON files: `scripts/data/` (apocrypha.json, dictionary.json, strongs.json)

## Strong's Enrichment
The strongs table has 4 enriched columns (gloss, part_of_speech, pronunciation, etymology) populated by `scripts/enrich-strongs.mjs`. Re-run this script to refresh if needed. Hebrew entries are attributed to Gesenius' Hebrew-Chaldee Lexicon; Greek entries to Strong's Greek Dictionary.

## Build & Deploy
- Build script (`script/build.ts`) automatically seeds the production database including original_text population and Strong's enrichment
- Runtime migrations (`server/original-text-migration.ts`, `server/strongs-migration.ts`) serve as safety nets if build-time seeding was incomplete
- Migrations run in the background after the server starts listening, so healthchecks pass quickly

## Running
Workflow: `npm run dev` → starts Express + Vite on port 5000
