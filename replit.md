# Israelite Study Bible (ISB) — Bible Study App

## Overview
A comprehensive Bible study Progressive Web App (PWA) featuring 82 books with Septuagint canon (including Psalm 151, 3 & 4 Maccabees), Strong's concordance, Zondervan Bible Dictionary, and Cruden's Concordance.

## Features
- **82 books**: 66 canonical + 16 Septuagint/Deuterocanonical books (all canon), 36,819 total verses
- **14,197 Strong's entries**: 8,674 Hebrew (enriched with Gesenius' Hebrew-Chaldee Lexicon via openscriptures) + 5,523 Greek (enriched with Strong's Greek Dictionary via morphgnt)
- **Interactive word lookup**: Click any word in the Bible text to open a Strong's concordance panel
- **Reference tools**: Zondervan's Compact Bible Dictionary (379 entries — people, places, theology, key events, plus Lashawan Qadash Hebrew & Greek vocabulary), Cruden's Concordance
- **Red Letter Bible**: Words of Christ displayed in red across all Bible versions; verse-level red-letter data in `client/src/lib/red-letter-verses.ts` covering Matthew, Mark, Luke, John, Acts, and Revelation
- **6 Bible Versions**: ISB Edition (sacred names), clean KJV with Apocrypha (original text, no sacred names), NLT, NIV, ESV (all via bolls.life API, 66 books each), and Good News Translation (GNT via bolls.life GNTD API with apocrypha) — toggle in header
- **Verse Jump Input**: Text field below nav bar where users type any Bible reference (e.g. "John 3:16", "Gen 1:1", "Ps 23", "Rev 21:4") to navigate directly; supports full names, common abbreviations (Gen, Ex, Lev, Matt, Rev, etc.), numbered books (1 John, 2 Kings); parser matches against all 82 books with alias table; Enter key or Go button triggers navigation
- **Search History**: Recent searches saved to localStorage (up to 20 entries); shown as clickable pill/chips below the search input when no active search; individual items removable with X button; "Clear All" button to wipe history; clicking a history item re-runs the search instantly
- **Verse Jump History**: Recent verse jumps saved to localStorage key `isb-verse-jump-history` (up to 15 entries); dropdown appears when verse jump input is focused and empty; click to re-navigate, X to remove individual, "Clear All" to wipe; closes on click outside or Escape
- **AI Audiobook**: OpenAI TTS with "onyx" deep male voice via Replit AI Integrations; continuous playback across chapters and books until manually stopped (15s timeout safeguard for failed transitions)
- **User Authentication**: Sign in with Replit Auth (Google, GitHub, Apple, email) — user-scoped highlights and notes; no passwords stored locally (OIDC delegation to Replit)
- **Security System**: Helmet security headers (XSS protection, HSTS, X-Frame-Options, no-sniff, referrer policy); rate limiting on all API routes (300 req/15min) and stricter auth limits (20 req/15min); XSS sanitization on all user-submitted content (notes, posts, comments, messages); emails hidden from non-admin API responses; httpOnly secure session cookies; server-side session storage in PostgreSQL
- **Profile Editing**: Click avatar to edit display name (first/last name) and upload profile picture (resized to 200x200, stored as base64)
- **Admin System**: Repl owner (dariuskey94 / "Dawad Yashiyah") is auto-admin with gold star badge — can delete any community post and manage premium users via Admin Panel (/admin); admin identified via REPL_OWNER_ID or ADMIN_USER_IDS env var; admin panel has Analytics, Users, and Reports tabs
- **Analytics Dashboard**: Admin-only analytics with panel usage stats (bar chart), daily usage (30 days), total views, unique users, users by country, users by region/state; page_views table tracks panelId, userId, country, region, city; frontend tracking hook fires on page navigation; IP geolocation via ipapi.co (non-blocking, rate-limited)
- **Premium Users**: Admin can grant/revoke premium status to users via Admin Panel; isPremium flag stored in users table
- **Notification System**: Bell icon in header with unread badge; users can send messages and share notes with others; admin gets notified of new user signups, can message any user with admin badge
- **Clean or Unclean Checker**: AI-powered dietary law checker based on Leviticus 11 & Deuteronomy 14; supports photo analysis (GPT-4o vision), barcode scanning (html5-qrcode + Open Food Facts API), product link analysis, and name search; returns clean/unclean/uncertain verdict with scripture references and ingredient analysis
- **Truth Muzic Radio**: Live streaming radio player from TruthMuzic.com (FastCast4u stream); shows now-playing track with album art, upcoming tracks, play/pause, volume control; stream URL: `https://usa19.fastcast4u.com/truthmuzic`, API: `https://usa19.fastcast4u.com:6310/api/v2/forecast/?server=1`
- **Community Sharing**: Share study notes, scripture reflections, and discussions with other users; like posts, comment on posts with threaded comment sections; comment counts shown on each post
- **Content Flagging**: Users can flag posts and comments for inappropriate behavior (6 preset reasons + free-text "Other"); flags table tracks reporter, target, reason, status; duplicate reports prevented; admin Reports tab shows pending flags with content preview, reporter info, and dismiss/remove actions; removing a flag deletes the flagged content; pending flag count badge on admin Reports tab with 30s auto-refresh
- **Automatic Content Moderation**: Server-side content filter (`server/content-filter.ts`) automatically blocks sexual content, profanity, and explicit material from posts, comments, and messages; uses keyword/phrase matching with regex patterns; scripture context exceptions (e.g. discussing Galatians 5:19 on fornication is allowed); blocked attempts send admin notification with the user's name and the blocked text preview; filter applied on all user-generated content routes before storage
- **Account Deletion**: Admin can delete any non-admin user account from the Users tab (trash icon with confirmation); users can delete their own account from the profile editor dialog ("Delete My Account" button with warning confirmation); deletion is fully transactional — removes all related data (flags, comments, posts, likes, bookmarks, notifications, conversations, messages, notes, highlights, sessions) atomically; admin accounts cannot be self-deleted or deleted by other admins
- **Welcome Dialog**: First-time users see a welcome popup after signing in with greeting by name, community standards (what gets flagged/removed: profanity, explicit content, harassment, spam, violence), privacy assurance (personal info protected, notes/highlights private, only shared content visible), and "Begin Studying" button; tracked per-user via localStorage so each user sees it once
- **Layout Customization**: Reorder, show, or hide navigation panels via `/customize` page (Layout tab); preferences persist in localStorage; sidebar and bottom nav dynamically reflect layout choices
- **App Guide**: Interactive guide on the Settings page (App Guide tab) with illustrated phone mockups, step-by-step instructions, animated indicators, and feature cards covering all app sections: Getting Started (signing in, navigation, header controls), Bible Reader (highlighting, notes, audio, bookmarks), Study Tools (AI, search, concordances, dictionary), History & Law (kings, prophets, maps, feasts, laws, Yahawashi), Language Tools (Lashawan Qadash, Name Translator), Lifestyle Tools (Clean/Unclean checker, TruthMuzic radio), Community & Social (posts, likes, comments, bookmarks, notifications), and Customizing Layout
- **Notes & Bookmarks Page**: Combined page at `/bookmarks` with three tabs — Notes (all study notes with verse references and content preview), Bookmarks (saved chapters/verses), and Highlights (grouped by chapter with color dots); each item links back to the Bible reader at the exact location; API routes: `GET /api/notes` (all notes), `GET /api/bookmarks` (all bookmarks), `GET /api/highlights/all` (all highlights, auth required)
- **Highlight & Notes**: Tap any verse number to highlight with 6 color options and add personal study notes (per-user when signed in)
- **Scroll Memory**: Scroll positions preserved per page — navigate away and back without losing your place
- **Bible AI**: AI-powered Bible study assistant using OpenAI GPT-4o via Replit AI Integrations; understands sacred names, 82 books, Strong's references; supports multi-turn conversations with streaming responses; conversation history persisted in PostgreSQL
- **Full-text verse search**
- **Yahawashi HaMashiach Page**: Comprehensive study page with 4 sections — genealogy (42 generations from Abraham), 31 prophecies (fulfilled/unfulfilled with scripture links), 20 teachings & parables, and 35 recorded miracles; searchable and filterable by category
- **Laws of Moses**: 322 comprehensive Torah commandments sorted by category and biblical book order
- **PWA**: installable on iOS/Android, offline-capable service worker, bottom navigation bar

## Tech Stack
- **Frontend**: React + TypeScript + Vite + Wouter + TanStack Query
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL + Drizzle ORM
- **Styling**: Tailwind CSS + shadcn/ui
- **Design**: Sepia color scheme (default), serif fonts (Lora/Merriweather) for Bible text
- **Theme System**: User-customizable accent color (12 presets + custom color picker) and dark/light mode; persisted in localStorage under `isb_theme` key; ThemeProvider in `client/src/lib/theme-context.tsx` applies CSS custom property overrides dynamically

## Architecture
- `shared/schema.ts` — Drizzle schema: books, verses, strongs, dictionary, crudens, highlights, notes, sharedPosts, postLikes, postComments, bookmarks, notifications tables
- `shared/models/auth.ts` — Users and sessions tables for Replit Auth
- `server/replit_integrations/auth/` — Authentication module (OIDC with Replit, passport sessions)
- `server/storage.ts` — Storage interface and all DB queries; GNT fetched via bolls.life GNTD API with DB_BOOK_TO_GNT_API mapping
- `server/routes.ts` — Express API routes
- `client/src/pages/` — Read, Search, Strongs, Dictionary, Crudens, Kings, Prophets, Maps, Feasts, Laws of Moses, Lashawan Qadash pages
- `client/src/lib/kings-data.ts` — Static data: Kings of Israel & Judah with reign years, prophets, scriptures
- `client/src/lib/feasts-data.ts` — Static data: Appointed feasts, holy days, sabbaths with scriptures and prophetic significance
- `client/src/lib/maps-data.ts` — Static data: Biblical maps with images, key locations, and scriptures
- `client/src/components/profile-editor.tsx` — Profile editing dialog (name, photo upload)
- `client/src/components/user-menu.tsx` — Header user menu with avatar (clickable for profile edit) and logout
- `client/src/components/app-sidebar.tsx` — Desktop sidebar navigation
- `client/src/components/bottom-nav.tsx` — Mobile bottom navigation bar
- `client/src/lib/layout-context.tsx` — Layout customization context: reorder/show/hide navigation panels; persisted in localStorage under `isb_layout` key
- `client/src/pages/customize.tsx` — Layout customization page at `/customize`: drag-style reorder (up/down), visibility toggles, reset to default
- `client/src/lib/version-context.tsx` — Bible version context (ISB/KJV/NLT/NIV/ESV/GNT) with `displayBookName()` helper and localStorage persistence
- `client/src/components/version-toggle.tsx` — Version toggle dropdown (ISB, KJV, NLT, NIV, ESV, GNT) in header
- `client/src/components/notification-bell.tsx` — Header bell icon with unread count badge (polls every 30s)
- `client/src/pages/notifications.tsx` — Notification panel: view messages, share notes, send messages; admin sees new user alerts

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
- `original_text` column in `verses` table stores clean KJV text (no sacred names); used when KJV version is selected

## Data Sources
- Bible text: ISB Edition with sacred name replacements (Yahawah, Yahawashi, Yasharahla); Genesis 1 uses "Ahlahayam" (H430/Elohim) instead of "Yahawah" since YHWH first appears at Gen 2:4
- Apocrypha: scrollmapper/bible_databases
- Good News Translation: bolls.life GNTD API (fetched on demand, not stored locally)
- Strong's concordance: openscriptures GitHub repository
- Hebrew lexicon: openscriptures/HebrewLexicon (HebrewStrong.xml) — Gesenius' Hebrew-Chaldee Lexicon derivative
- Greek lexicon: morphgnt/strongs-dictionary-xml (strongsgreek.xml) — Strong's Greek Dictionary
- Dictionary/Cruden's: hand-curated reference entries
- Seed data JSON files: `scripts/data/` (apocrypha.json, dictionary.json, strongs.json)

## Strong's Enrichment
The strongs table has 4 enriched columns (gloss, part_of_speech, pronunciation, etymology) populated by `scripts/enrich-strongs.mjs`. Re-run this script to refresh if needed. Hebrew entries are attributed to Gesenius' Hebrew-Chaldee Lexicon; Greek entries to Strong's Greek Dictionary.

## Build & Deploy
- Build script (`script/build.ts`) compiles the frontend (Vite) and bundles the server (esbuild) — no database seeding
- Database is assumed to be already seeded; runtime migration (`server/strongs-migration.ts`) serves as a safety net
- Migrations run in the background after the server starts listening, so healthchecks pass quickly

## Running
Workflow: `npm run dev` → starts Express + Vite on port 5000
