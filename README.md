# Tea Spill ☕

<p align="center">
	<img src="branding/spill-wise-logo.png.png" alt="Tea Spill logo" width="160" />
</p>

<p align="center">
	India's anonymous campus social platform — spill tea, react, and connect with your college community.<br/>
	Built as a fast static web app with Android delivery through Capacitor and OTA updates via Netlify.
</p>

<p align="center">
	<a href="https://github.com/Diwakar-odds/Tea_Spill/stargazers"><img src="https://img.shields.io/github/stars/Diwakar-odds/Tea_Spill?style=for-the-badge" alt="Stars" /></a>
	<img src="https://img.shields.io/badge/license-ISC-blue?style=for-the-badge" alt="License" />
	<img src="https://img.shields.io/badge/frontend-HTML%20%7C%20CSS%20%7C%20Vanilla%20JS-111827?style=for-the-badge" alt="Frontend" />
	<img src="https://img.shields.io/badge/mobile-Capacitor%20Android-0f766e?style=for-the-badge" alt="Mobile" />
	<img src="https://img.shields.io/badge/backend-Supabase-3ECF8E?style=for-the-badge" alt="Backend" />
	<img src="https://img.shields.io/badge/deploy-Netlify-00C7B7?style=for-the-badge" alt="Netlify" />
</p>

---

## Table of Contents

- [Why Tea Spill](#why-tea-spill)
- [Features](#features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Runtime Configuration](#runtime-configuration)
- [Mobile Build Flow](#mobile-build-flow)
- [How Updates Work (OTA)](#how-updates-work-ota)
- [NPM Command Reference](#npm-command-reference)
- [Project Structure](#project-structure)
- [Seeded Demo Data](#seeded-demo-data)
- [Deployment on Netlify](#deployment-on-netlify)
- [Security Notes](#security-notes)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [FAQ](#faq)
- [License](#license)

---

## Why Tea Spill

Tea Spill is a lightweight anonymous social platform tailored for Indian college campuses. Students can post short "spills" (confessions, gossip, experiences) anonymously using a randomly assigned emoji alias — completely protected from identity exposure.

It supports:

- 350+ Indian college communities
- Company employee circles
- Topic-driven pages, groups, and broadcast channels
- Real-time feed, reactions, comments, and moderation
- Android APK distribution with automatic OTA updates

---

## Features

### 📱 Instagram-style Post Actions
- ❤️ **Like / React** — tap to react, long-press to open emoji reaction picker
- ☕ **Double-tap** — quick-react with a floating ☕ animation (like Instagram heart)
- 💬 **Comment** — jump directly to the comment box
- 📤 **Share** — native share sheet or clipboard copy
- 📑 **Save / Bookmark** — save posts for later, viewable in your profile
- ⋯ **3-dot menu** — open/report/bookmark/share from header

### 🔥 Feed & Discovery
- **Trending / Hot / New / Top** sort modes
- **Category filter tabs** — Confessions, Placements, Hostel, Memes, etc.
- **Explore page** — search posts, browse categories, college leaderboard
- **Tea Temperature** — algorithmic heat score (Cold → Warm → Hot → On Fire → Nuclear)
- **Infinite scroll** with IntersectionObserver
- **Daily Challenge** banner for community engagement

### 👥 Communities
- **Pages** — follow curated topic pages
- **Groups** — join public / private / secret groups with group chat
- **Channels** — subscribe to broadcast-only feeds (like Telegram channels)
- **College detail pages** — view all spills from a specific college

### 🔐 Identity & Verification
- 100% anonymous posting — only emoji alias shown
- **College ID verification** flow — submit ID doc for admin approval
- **Age gate** — 13+ enforced on onboarding (DOB check)
- **Pending / Verified / Banned** account states
- Cross-device profile sync via Supabase user metadata

### 🏅 Gamification
- **Tea Points** — karma-style score earned via posting, reacting, commenting
- **8 Badges** — First Spill, Ghost Mode, Tea Master, Hot Spiller, Social Butterfly, etc.
- **Spill of the Month** award in profile
- **Self-destruct posts** — ephemeral content flag

### 🛡️ Moderation & Safety
- 5-category report system (Bullying, Fake, Personal Info, Hate Speech, Spam)
- **Admin panel** — nuke posts, nuke comments, ban users
- Automatic banned-user lock screen on app load
- Read-only mode for unverified accounts

### 🔔 Notifications
- Real-time in-app notifications via Supabase WebSocket
- Native push notifications via Capacitor on Android

---

## Architecture

```mermaid
flowchart LR
		U[User] --> W[Web UI\nindex.html + app.html]
		W --> M[JS Modules\nfeed · spill · reader · profile · pages · explore · admin]
		M --> S[Storage Layer\nlocalStorage + Supabase sync]
		M --> A[Supabase\nauth · database · storage · realtime]
		W --> R[runtime-config.js]
		W --> C[Capacitor Android Shell]
		C -->|OTA hybrid| N[Netlify\nspill-wise.netlify.app]
		C -->|local bundle| APK[Offline APK]
```

---

## Quick Start

### 1) Run in Browser (Dev)

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 2) Build Android (Hosted / OTA Mode)

```bash
npm run mobile:sync
# Then open android/ in Android Studio and build APK
```

### 3) Build Android APK (Local Bundle Mode)

```bash
npm run mobile:apk:release:local
```

APK output: `android/app/build/outputs/apk/release/app-release-unsigned.apk`

---

## Runtime Configuration

Runtime values are injected via `runtime-config.js` (generated by build scripts, never committed with real secrets).

| Key | Description |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_KEY` | Supabase anon/public key |
| `MOBILE_OTA_MODE` | `hybrid` (default) — loads live Netlify app if reachable |
| `MOBILE_REMOTE_APP_URL` | Netlify URL for OTA delivery |
| `MOBILE_REMOTE_BOOT_TIMEOUT_MS` | Max ms to wait for remote before falling back (default: 2500) |

> ⚠️ Never place `service_role` or server-secret keys in frontend runtime files.

---

## Mobile Build Flow

<details>
	<summary><strong>Hosted-first / OTA flow (default, recommended)</strong></summary>

1. `npm run mobile:sync` — builds web assets, syncs into `android/`
2. Open `android/` in Android Studio
3. Build APK — the app shell is thin; all UI loads from Netlify at runtime
4. Push new features to Netlify → users get the update **instantly** on next app open

</details>

<details>
	<summary><strong>Local bundle flow (offline-first)</strong></summary>

Use `:local` commands to package all web assets directly into the APK. Useful for:
- Testing in airplane mode
- Distribution without a live server
- Ensuring a specific version is frozen into the APK

```bash
npm run mobile:apk:release:local
```

</details>

---

## How Updates Work (OTA)

Tea Spill uses a **hybrid OTA (Over The Air) update system** — no Play Store required for most updates.

```
You push code → Netlify auto-deploys → User opens app → Gets latest version ✅
```

**On app launch:**
1. App checks if `spill-wise.netlify.app` is reachable (within 2.5 seconds)
2. ✅ Online → loads the latest live version from Netlify automatically
3. ❌ Offline → falls back to the local APK bundle seamlessly

**When you DO need a new APK:**
- Adding/changing Capacitor plugins
- Changing Android permissions
- Updating app icon or splash screen
- Major native SDK changes

For everything else — new features, UI changes, bug fixes — just **deploy to Netlify**.

---

## NPM Command Reference

| Command | Purpose |
|---|---|
| `npm run dev` | Start local dev server (Vite) |
| `npm run build` | Build web app to `dist/` |
| `npm run config:runtime` | Generate `runtime-config.js` from environment |
| `npm run mobile:prepare` | Build web assets for mobile (`dist-mobile/`) |
| `npm run mobile:icons:ensure` | Repair/ensure Android launcher icon resources |
| `npm run mobile:copy` | Copy hosted build into Android project |
| `npm run mobile:copy:local` | Copy local build into Android project |
| `npm run mobile:sync` | Sync hosted build into Android project |
| `npm run mobile:sync:local` | Sync local build into Android project |
| `npm run mobile:open` | Open Android project in Android Studio (hosted) |
| `npm run mobile:open:local` | Open Android project in Android Studio (local) |
| `npm run mobile:doctor` | Check Android SDK / environment setup |
| `npm run mobile:apk:debug` | Build debug APK (hosted mode) |
| `npm run mobile:apk:release` | Build release APK (hosted mode) |
| `npm run mobile:apk:debug:local` | Build debug APK (local bundle) |
| `npm run mobile:apk:release:local` | Build release APK (local bundle) |
| `npm test` | Run unit tests (Vitest) |

---

## Project Structure

```text
.
├── index.html                  # Login / onboarding entry screen
├── app.html                    # Main authenticated app shell
├── runtime-config.js           # Runtime frontend config (generated)
├── capacitor.config.js         # Capacitor Android configuration
├── vite.config.js              # Vite bundler config
├── css/
│   ├── global.css              # Design tokens, resets, layout
│   ├── components.css          # Shared component styles (cards, buttons, feed)
│   └── pages.css               # Page-specific styles
├── js/
│   ├── app.js                  # SPA router, onboarding, navigation, push notifications
│   ├── feed.js                 # Home feed, spill cards, reactions, sort/filter
│   ├── spill.js                # Post composer modal
│   ├── reader.js               # Full post view, comments, share, report
│   ├── profile.js              # User profile, badges, saved posts, settings
│   ├── explore.js              # Search, trending, category browser, leaderboard
│   ├── pages.js                # Pages / Groups / Channels communities
│   ├── college.js              # College directory and detail pages
│   ├── admin.js                # Admin moderation panel
│   ├── api.js                  # Supabase auth, database, storage, realtime
│   ├── storage.js              # localStorage layer + cloud sync
│   ├── data.js                 # Seed data, REACTIONS, CATEGORIES, MOCK_SPILLS
│   ├── utils.js                # Helpers: sort, filter, format, escape
│   └── theme.js                # Dark/light theme toggle
├── data/                       # Static JSON datasets (colleges, states, etc.)
├── scripts/                    # Build and helper scripts
├── android/                    # Capacitor Android project
├── branding/                   # App logos and assets
└── netlify.toml                # Netlify build/publish settings
```

---

## Seeded Demo Data

The app includes seeded demo data for a rich first-time experience:

- 100+ anonymous spills across all categories
- 350+ Indian college entries
- 10 pages, 10 groups (public/private/secret), 10 channels
- Gen Z campus-themed content (confessions, placements, hostel drama, memes)

All seeded data is fictional and can be removed as real user content grows.

---

## Deployment on Netlify

Configured via `netlify.toml`:

- **Build command:** `bash scripts/netlify-build.sh`
- **Publish directory:** `.`

Required Netlify environment variables:

| Variable | Description |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anon key |

Build script auto-generates `runtime-config.js` during deploy.

---

## Security Notes

- Keep `.env` local — **never commit secrets to the repo**
- Runtime config must contain only **public-safe** anon keys
- All posts are anonymous — real identity is only stored in admin-only Supabase tables
- College ID documents are stored in a **private Supabase storage bucket** (admin access only)
- Content moderation via report system + admin panel (`/admin` route)
- Banned users are blocked at app boot — no data is accessible after ban

---

## Roadmap

- [x] Core feed, reactions, and comments
- [x] Pages, groups, and channels
- [x] Android packaging workflow via Capacitor
- [x] OTA hybrid update system (Netlify → APK)
- [x] Supabase auth, realtime sync, push notifications
- [x] College ID verification + admin approval flow
- [x] Instagram-style action bar (Like, Comment, Share, Save, 3-dot menu)
- [x] Double-tap to react animation
- [x] Tea Points gamification + badge system
- [x] Admin moderation panel (nuke, ban)
- [ ] Notifications inbox / activity tab
- [ ] Follow specific users
- [ ] Comment reactions and threaded replies
- [ ] Short video / Reels-style posting
- [ ] Automated moderation scoring (AI)
- [ ] iOS delivery path
- [ ] Deep links per post (shareable URLs)
- [ ] Self-destruct post auto-deletion scheduler

---

## Contributing

Contributions are welcome!

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Commit focused changes
4. Open a pull request with clear context, screenshots, or logs

---

## FAQ

<details>
	<summary><strong>Is this production-ready?</strong></summary>

Core flows are deployed and functional. Before large-scale public rollout, harden monitoring, moderation automation, and release operations.

</details>

<details>
	<summary><strong>Why does fresh seeded data not appear on my device?</strong></summary>

Local storage may have older cached state. Clear app/localStorage and reload to rehydrate from latest seeded constants.

</details>

<details>
	<summary><strong>Which APK build mode should I use?</strong></summary>

- For **distribution testing**: `npm run mobile:apk:release:local` (self-contained)
- For **production**: `npm run mobile:apk:release` (OTA via Netlify, always up-to-date)

</details>

<details>
	<summary><strong>How do I push an update to users without a new APK?</strong></summary>

Just push your changes and deploy to Netlify. Users running in OTA/hybrid mode will automatically get the latest version the next time they open the app.

</details>

<details>
	<summary><strong>How do I set up Android Studio on a different device?</strong></summary>

1. Run `npm run mobile:sync` on the dev machine
2. Push the `android/` folder via git (`git push`)
3. On the other device: `git pull`, then `npm install`
4. Open the `android/` folder in Android Studio
5. Build → Build APK(s)

</details>

---

## License

ISC
