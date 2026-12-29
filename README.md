# Weavora — Indian Traditional Textile & Tamil Nadu Handloom Heritage

A full-stack web and Android application dedicated to showcasing, preserving, and educating users about Indian traditional textiles and Tamil Nadu’s GI-tagged handloom heritage.

---

## 1. Application Name

- **Display Name:** **Weavora** (*Weavora — Indian Traditional Textile & Tamil Nadu Handloom Heritage*)
- **Workspace Packages:**
  - Root Workspace (`Source-Code/package.json`): `weavora` (`v1.0.0`)
  - Frontend Client (`Source-Code/client/package.json`): `weavora-client` (`v1.0.0`)
  - Backend Server (`Source-Code/server/package.json`): `weavora-server` (`v1.0.0`)
  - Android App Label (`Source-Code/android/app/src/main/res/values/strings.xml`): `Weavora`

---

## 2. Application ID

- **Android Application ID (`applicationId` & `namespace`):** `com.weavora.heritage`
  - **Build Config (`Source-Code/android/app/build.gradle`):** `versionName "1.0.0"` (`versionCode 1`), `minSdk 24` (Android 7.0+), `targetSdk 37` / `compileSdk 37` (Android 17)
  - **Debug Build Variant ID:** `com.weavora.heritage.debug`
- **Backend API Service Identifier (`/api/health`):** `weavora-heritage-api`

---

## 3. Application Features

### Heritage Discovery & Education
- **Home Page (`HomeView.tsx`):** Editorial hero section with global archive search, live catalog metrics, Tamil Nadu & Pan-India spotlights, and quick navigation cards.
- **Indian Traditional Textiles & Tamil Nadu Collection (`TextileCatalogView.tsx`, `TextileDetailModal.tsx`):**
  - 20 seeded Indian weaves including **10 Tamil Nadu specialties** (*Kanchipuram Silk*, *Chettinad Cotton (Kandangi)*, *Madurai Sungudi*, *Bhavani Jamakkalam*, *Kovai Kora Cotton*, *Salem Venpattu*, *Toda Embroidery (Poothkuli)*, *Thirubuvanam Silk*, *Negamam Cotton*, *Arni Silk*) alongside *Banarasi Katan Brocade*, *Patan Patola*, *Kashmir Kani Pashmina*, *Assam Muga Silk*, *Pochampally Ikat*, *Chanderi Silk-Cotton*, *Sambalpuri Bandha*, *Phulkari*, *Srikalahasti Kalamkari*, and *Bengal Jamdani*.
  - Detailed textile dossiers covering fiber, loom architecture, weave technique, dye chemistry, drape, weight, price range, motifs, auspicious palettes, festival pairings, care instructions, and historical lineage.
- **Search & Multi-Facet Filtering:** Live keyword search across weaves, cities, motifs, and fibers, paired with region filters, category pills (`Silk`, `Cotton`, `Brocade & Zari`, `Resist-Dyed`, `Wool & Shawl`, `Embroidery`, `Durrie & Floor`), and GI-certified filtering.
- **Textile Pattern Gallery (`PatternGalleryView.tsx`, `PatternArtwork.tsx`):** Custom SVG motif visualizations (*Temple Gopuram Border*, *Annapakshi*, *Mayil Chakram*, *Rudraksham*, *Kattam & Vari*, *Sungudi Star Dots*, *Manga/Kalga Paisley*, *Patola Navratna Grid*) with symbolism, weave notes, and dye palettes.
- **Traditional Weaving Techniques (`TechniquesView.tsx`):** Step-by-step loom process guides and SVG diagrams for *Korvai & Petni Interlocking*, *Double & Single Ikat*, *Kadwa Extra-Weft Brocade*, and *Sungudi & Bandhani Micro-Knot Dyeing*.
- **Textile History Timeline (`HistoryView.tsx`):** Era-filterable 4,500-year timeline spanning the Indus Valley, Sangam Tamilakam, Pallava-Chola Temple Guilds, Mughal Karkhanas, Swadeshi Khadi Revival, and the Geographical Indication (GI) era.
- **Interactive Indian Textile Map (`IndiaTextileMapView.tsx`):** Clickable Pan-India weaving cluster atlas with a **Tamil Nadu Zoom** mode.
- **Master Artisans Directory (`ArtisansView.tsx`):** Searchable artisan profiles with Tamil Nadu filter, cluster details, years of experience, awards, and linked textiles.
- **Festival Textile Collection (`FestivalsView.tsx`):** Ceremonial guides, auspicious palettes, and curated weaves for *Thai Pongal*, *Deepavali*, *Navratri & Bommai Golu*, *South Indian Muhurtham Weddings*, and *Durga Puja & Rongali Bihu*.
- **Textile Comparison Studio (`CompareView.tsx`):** Side-by-side comparison of up to 3 textiles across 13 craft attributes plus quick comparison presets.
- **Educational Quiz (`QuizView.tsx`):** Category-filtered heritage quiz (`Tamil Nadu Heritage`, `Pan-India Textiles`, `Techniques & Motifs`) with server-side grading, mastery ranks, and answer explanations.
- **Learning Resources (`ResourcesView.tsx`):** Guides on pure zari authentication, Tamil weaving glossary, natural dye chemistry, heirloom storage, and bookmark/completion tracking.

### Accounts, Analytics & Administration
- **User Registration & Login (`AuthModal.tsx`, `routes/auth.js`):** Secure registration and login using `scrypt` salted password hashing and HMAC-SHA256 tokens, plus instant demo sign-in for Learner (`ananya@weavora.in`) and Admin (`admin@weavora.in`).
- **User Dashboard, Favorites & Profile (`UserDashboardView.tsx`, `FavoritesView.tsx`, `ProfileView.tsx`):** Personal stats, saved favorite textiles, quiz attempt history, bookmarked guides, and editable profile preferences (city, state, preferred region, preferred craft, bio, avatar color).
- **Users Analytics Dashboard (`UsersDashboardView.tsx`, `GET /api/users/dashboard`):** Live SQLite-backed telemetry displaying total registered users, recently registered users with exact registration date & time, daily/weekly/monthly active and interactive user metrics, interactive SVG bar & engagement ring charts, region/craft breakdowns, user search & status filters, and automatic updates upon new registrations or interactions.
- **Feedback System (`FeedbackView.tsx`):** Star-rated feedback submission linked to optional textiles, with status tracking (`Pending`, `Reviewed`, `Resolved`) and curator responses.
- **Admin Dashboard (`AdminDashboardView.tsx`, `routes/admin.js`):** Role-protected (`role === 'admin'`) management for adding/deleting textiles, moderating feedback with replies, and viewing user engagement metrics.
- **Mobile Responsiveness, Light/Dark Themes & Offline Android APK (`MainActivity.java`, `offlineApi.ts`):** Responsive layout with mobile navigation drawer, persistent Light/Dark theme toggle, and a self-contained Android 17 release APK (`apk/Weavora-1.0.0-release.apk`) with `localStorage` offline persistence.

---

## 4. End Users

| End User Group | Role / Access Level | Primary Workflows |
|---|---|---|
| **Textile Enthusiasts & Cultural Explorers** | Guest or Registered Member (`user`) | Browse Indian and Tamil Nadu collections, explore the interactive India/Tamil Nadu map, compare sarees/weaves side-by-side, and discover festival outfits. |
| **Design Students & Craft Researchers** | Guest or Registered Member (`user`) | Study SVG pattern iconography, step-by-step loom techniques (Korvai, Ikat, Kadwa, Sungudi), 4,500-year textile history, learning guides/glossary, and test knowledge via quizzes. |
| **Registered Community Members** | Authenticated (`user`) | Register and manage personal profiles, curate Favorite textile collections, track quiz scores and study completions on the personal User Dashboard, and submit feedback. |
| **Platform Owners & Community Analysts** | Any viewer / Operator (`Users Analytics`) | Monitor who is using Weavora via the live Users Dashboard—viewing registered names, emails, profiles, exact registration timestamps, active/interactive user counts, and daily/weekly/monthly growth graphs. |
| **Heritage Archivists & Administrators** | Authenticated (`admin`) | Add or remove catalog textiles, review and respond to user feedback in the moderation queue, and oversee platform-wide metrics in the Admin Dashboard. |

---

## 5. Technical Flow

### Architecture Overview
1. **Presentation Layer (`Source-Code/client`):** Built with **React 19, TypeScript, Vite, and Tailwind CSS v4**. `App.tsx` manages view navigation, theme persistence, session restoration, and triggers automatic refreshes across components (such as `usersRefreshSignal` for the Users Dashboard).
2. **Transport & Offline Layer (`client/src/api.ts` & `offlineApi.ts`):**
   - When served by Express (`http://localhost:4000` or Vite dev proxy `:5173`), API calls route over REST (`/api/auth/*`, `/api/catalog/*`, `/api/user/*`, `/api/users/dashboard`, `/api/quiz/*`, `/api/feedback`, `/api/admin/*`) with `Authorization: Bearer <token>`.
   - When running standalone inside the Android WebView (`https://appassets.androidplatform.net/assets/www/index.html` loaded by `MainActivity.java`) or if the backend is unreachable, `withFallback()` transparently delegates to `offlineApi.ts` backed by bundled `offlineData.ts` and `localStorage`.
3. **API & Auth Layer (`Source-Code/server`):** **Express 5** (`app.js`) attaches optional authenticated user context (`attachOptionalUser` verifying HMAC-SHA256 tokens and updating `last_active_at`), dispatches requests across `auth.js`, `catalog.js`, `userFeatures.js`, and `admin.js`, and serves `client/dist` in production.
4. **Database & Activity Layer (`server/src/db.js`, `queries.js`):** **SQLite (`node:sqlite` `DatabaseSync`)** persists 14 tables (`users`, `user_activity_logs`, `textiles`, `patterns`, `artisans`, `techniques`, `history_eras`, `festivals`, `learning_resources`, `quiz_questions`, `favorites`, `quiz_attempts`, `resource_bookmarks`, `feedback`). Registration, login, favorites, quizzes, bookmarks, profile updates, and feedback write real timestamps to `users.last_active_at` and `user_activity_logs`, powering real-time Users Dashboard statistics.

### Technical Flow Diagram

```mermaid
flowchart TD
    U[End Users: Web Browser or Android APK] --> UI[React 19 + TypeScript UI<br/>Source-Code/client/src/App.tsx]
    AND[Android Shell: com.weavora.heritage<br/>MainActivity.java WebView] -->|Serves bundled assets/www| UI

    UI --> API_CLIENT[API Client + Fallback<br/>client/src/api.ts]

    API_CLIENT -->|Online REST + Bearer JWT| EXP[Express 5 Server<br/>server/src/app.js]
    API_CLIENT -->|Standalone Mobile / Offline| OFF[Offline Engine<br/>offlineApi.ts + localStorage]

    EXP --> AUTH_MW[Auth & Activity Middleware<br/>auth.js: scrypt + HMAC JWT]
    AUTH_MW --> R_AUTH[/api/auth: register, login, demo, me/]
    AUTH_MW --> R_CAT[/api/catalog: textiles, patterns, map, history, artisans/]
    AUTH_MW --> R_USER[/api/user & /api/users/dashboard: stats, quiz, favorites, feedback/]
    AUTH_MW --> R_ADMIN[/api/admin: textile CRUD & feedback moderation/]

    R_AUTH --> DB[(SQLite: weavora_heritage.sqlite<br/>14 Tables + user_activity_logs)]
    R_CAT --> DB
    R_USER --> DB
    R_ADMIN --> DB

    DB -->|Real-time aggregations & charts| R_USER
    R_USER -->|Auto-updated metrics & profiles| UI
```

---

## Quick Start & Verification

```powershell
# 1. Run backend API integration tests (5/5 tests)
cd Source-Code
npm.cmd test

# 2. Build production frontend bundle
npm.cmd run build

# 3. Start Express server (API + Web UI at http://localhost:4000)
npm.cmd run start
```
