# Repository Audit — Phase 0 (T0.1 – T0.4)

Generated for the migration of the E-Cell DTU / E-SUMMIT '27 website to **Next.js (App Router) + React + strict TypeScript + Tailwind CSS + GSAP/Lenis** per `docs/MIGRATION.md`, `docs/SPEC.md`, `docs/DESIGN.md`, `docs/MOTION.md`, and `docs/QUALITY.md`.

---

## 1. Repository Tree (T0.1)

Workspace root: `venture-fellows/` (`git` repo on `main`, `data/` and `.env` gitignored).

```text
venture-fellows/
├── .dockerignore                  (25 B)
├── .gitignore                     (11 B)
├── AGENTS.MD                      (2,373 B)
├── Dockerfile                     (139 B)
├── README.md                      (2,772 B)
├── package.json                   (344 B — no dependencies; Node >=22.5.0)
├── render.yaml                    (522 B)
├── db.js                          (22,660 B — SQLite schema, caps, seed data)
├── server.js                      (34,681 B — node:http static + REST API server)
├── index.html                     (83,565 B — Main landing page)
├── styles.css                     (58,166 B — Landing styles)
├── app.js                         (20,973 B — Landing interactivity)
├── portal.html                    (9,847 B — CA / Venture Fellow login & dashboard)
├── portal.css                     (6,407 B — Portal styles)
├── portal.js                      (20,525 B — Portal auth, tasks, tabs, demo fallback)
├── admin.html                     (12,567 B — Core Team admin console)
├── admin.css                      (12,119 B — Admin, leaderboard & portal base styles)
├── admin.js                       (21,302 B — Admin auth, rubric, points, tasks, MoUs)
├── leaderboard.html               (8,401 B — Individual & College EPL leaderboard)
├── verify.html                    (13,650 B — Printable QR-verified Impact Dossier)
├── design-reference/
│   └── design_reference.png       (740,449 B — 1050x467 screenshot reference)
├── docs/
│   ├── DESIGN.md, MIGRATION.md, MOTION.md, PROGRESS.md, QUALITY.md, SPEC.md, TODO.md
└── assets/
    ├── dtu-campus-day.jpg         (588,853 B — 2048x1151)
    ├── dtu-oat-night.jpg          (385,267 B — 2048x1040)
    ├── ecell-logo-dark.png        (2,879 B — 225x225)
    ├── ecell-logo-white.png       (3,060 B — 318x159)
    ├── guests/                    (15 JPG portraits)
    └── sponsors/                  (41 PNGs + 1 SVG = 42 logos)
```

Runtime database (gitignored, auto-created): `data/fellows.db`.

---

## 2. HTML Pages & URLs

| File | Local Node URL (`server.js`) | Static / GitHub Pages URL | Purpose |
|---|---|---|---|
| `index.html` | `/`, `/fellows` | `/`, `/index.html` | Main landing page: E-Summit '27 Renaissance hero, countdown, marquees, Venture Fellows program, simulator, FAQ, modals, 15 guests, 42 sponsors, contact rail/drawer |
| `portal.html` | `/portal`, `/portal/`, `/ca`, `/portal.html` | `/portal.html` | CA / Venture Fellow login (`email` + `EVF-XXXX`) & task/progress portal |
| `leaderboard.html` | `/leaderboard`, `/leaderboard/`, `/leaderboard.html` | `/leaderboard.html` | Public Individual Fellows & College Premier League (EPL) leaderboard |
| `verify.html` | `/verify/:code`, `/verify.html?code=...` | `/verify.html?code=...` | Printable Verified Impact Dossier credential |
| `admin.html` | `/admin`, `/admin/`, `/admin.html` | `/admin.html` | Core Team Admin console (rubric scoring, task proofs, points, MoUs, cohort mix, CSV export) |

---

## 3. CSS Files, Global Selectors, Breakpoints & Fonts

- **External Google Fonts (`<link>` in all 5 HTML files):**
  - `Space Grotesk` (500, 600, 700)
  - `Inter` (400, 500, 600, 700)
  - `JetBrains Mono` (400, 500, 600, 700)
  - `Cormorant Garamond` (italic/regular 500, 600, 700 — `index.html` only)
- **`styles.css` (`index.html`):**
  - `:root` dark-navy tokens (`--bg: #071426`, `--surface: #0e243f`, `--lime: #f4bd43`, `--lavender: #6dd6e8`, `--parchment: #fff7db`).
  - Global element selectors: `*, *::before, *::after`, `html`, `body`, `img`, `a`, `code`, `button, input, textarea, select`.
  - Breakpoints: `1080px`, `1024px`, `820px`, `720px`, `640px`, `600px`, plus `prefers-reduced-motion: reduce`.
- **`admin.css` (`admin.html`, `leaderboard.html`, `portal.html`):**
  - `:root` dark-navy tokens (`--bg: #071426`, `--surface: #0e243f`, `--lime: #f4bd43`, `--lavender: #6dd6e8`).
  - Global selectors: `*`, `body`, `a`, `code`, `table`, `th`, `td`.
  - Breakpoints: `900px`, `560px`.
- **`portal.css` (`portal.html`):**
  - Extends `admin.css` with portal hero, progress card, task board, submit card, and perks grid.
  - Breakpoints: `1024px`, `680px`.
- **Inline `<style>`:**
  - `leaderboard.html`: `.hero-mini`, `.rank-num`, `.rank-1..3`, `.switch-wrap`, `.status-note`.
  - `verify.html`: full standalone printable white-sheet dossier styles + `@media (max-width: 600px)` + `@media print`.

---

## 4. Scripts & Behaviour

No third-party JS libraries are used; all client scripts are vanilla ES2022+ and all backend scripts use built-in Node.js modules (`node:http`, `node:fs`, `node:path`, `node:crypto`, `node:sqlite`).

| Script | Responsibility & DOM Touched |
|---|---|
| `app.js` | Fetches `/api/stats` (`#liveSeatsChip`); live 1s countdown to `2027-02-05T09:00:00+05:30` (`#cdDays..#cdSecs`); sticky header & mobile drawer (`#siteHeader`, `#mobileMenuBtn`, `#navLinks`); marquee track cloning (`#guestsMarqueeTrack`, `#sponsorsMarqueeTrack`); responsibility & sponsor category filters; `IntersectionObserver` scroll-reveal; tier tabs (`#tierDetailCard`); interactive Points Simulator synced to live Impact Dossier preview; FAQ accordion; `#applyModal` (2-step, 7-field form with 100/80-word counters) & `#mouModal` submissions; `#contactDrawer` open/close/Esc & clipboard copy. |
| `portal.js` | Checks `/api/fellow/me` on load (falls back to `localStorage` demo mode for `EVF-2047` on static hosting); handles `#loginForm`, `#fillDemoBtn`, `#logoutBtn`; renders referral card, tier progress bar, 4 KPIs, 8 official task cards, `#taskForm` proof submission, `#subsTableBody`, `#ledgerTableBody`, and `#perksGrid`. |
| `admin.js` | Checks `/api/admin/me`; handles `#loginForm` (`405` message on static host), `#logoutBtn`; loads overview KPIs, 40/30/30 cohort mix bars, applications table (search/status/track filters), `#reviewModal` (100-pt rubric, approve -> `EVF-XXXX`), `#tasksTableBody` (approve/reject), `#fellowsTableBody`, `#pointsModal` (award/undo with cap feedback), `#mouTableBody` inline save, CSV export links. |
| `leaderboard.html` (inline) | Tab switcher (`#view-fellows` / `#view-epl`), fetches `/api/leaderboard` with `SAMPLE_DATA` fallback. |
| `verify.html` (inline) | Reads `?code=` or path segment, fetches `/api/verify/:code` with `SAMPLE_DOSSIERS` fallback, renders printable dossier (`window.print()`). |
| `db.js` | Initializes `data/fellows.db`, enforces `POINT_RULES` caps (monthly, tenure, per-event), computes tier/metrics, seeds 4 fellows, 3 pending/shortlisted apps, 2 MoU inquiries, 3 task submissions. |
| `server.js` | Serves allowlisted static files (`ALLOWED_PUBLIC_FILES`, `/assets/*`, clean routes `/`, `/fellows`, `/admin`, `/portal`, `/ca`, `/leaderboard`, `/verify/:code`), cookie sessions (`evf_admin_session`, `evf_fellow_session`), REST APIs, and formula-safe CSV export. |

---

## 5. Forms, Validation & Submissions

| Form / Page | Fields & Names | Validation & Limits | Endpoint & Method | Success / Error Behaviour |
|---|---|---|---|---|
| `#applyForm` (`index.html`) | `fullName`, `email`, `phone`, `college`, `city`, `degree`, `linkedin`, `footprint`, `scenario1`, `scenario2`, `track` (`Campus Venture Fellow` / `Regional Cluster Lead`), `videoUrl`, `examMonth`, `#fCommit` | Step 1 required + HTML5 validity; Step 2 `scenario1` <= 100 words, `scenario2` <= 80 words, `examMonth` required, `#fCommit` checked | `POST /api/apply` | `201`: advances to Step 3 receipt (`refId`); `409` duplicate email / `400` / network error shown inline in `#step2Error` |
| `#mouForm` (`index.html`) | `#mName` (`contactName`), `#mSociety` (`societyCollege`), `#mEmail` (`contactInfo`) | HTML5 `required` | `POST /api/mou` | `201`: shows `#mouSuccess` with `MOU-XXXX` ref; error shown in `#mouSuccess` |
| `#loginForm` (`portal.html`) | `#loginEmail`, `#loginCode` | Required; case-insensitive `EVF-XXXX` | `POST /api/fellow/login` | `200`: sets `evf_fellow_session` cookie & loads dashboard (`404/405` triggers demo `EVF-2047` check); `401` shown in `#loginError` |
| `#taskForm` (`portal.html`) | `#tActivity`, `#tQty` (1–50), `#tMonth` (`YYYY-MM`), `#tProofUrl`, `#tEventTag`, `#tProofNote` | Required `proofNote`, `http(s)` URL check server-side | `POST /api/fellow/tasks` | `201`: prepends to `#subsTableBody`, updates pending KPI, shows `#tSuccess` (or saves to `localStorage` in demo mode); `400` in `#tError` |
| `#loginForm` (`admin.html`) | `#adminPassword` | Required (`timingSafeEqual` vs `ADMIN_PASSWORD`) | `POST /api/admin/login` | `200`: sets `evf_admin_session` cookie & loads console; `401` / `405` shown in `#loginError` |
| `#reviewForm` (`admin.html`) | `score_network` (0–30), `score_execution` (0–30), `score_communication` (0–20), `score_hunger` (0–20), `status`, `college_tier` (`A/B/C`), `awardOnboarding`, `reviewer_notes` | Server clamps rubric scores | `PATCH /api/admin/applications/:id` | `200`: saves & auto-generates `EVF-XXXX` if `approved`; `DELETE` removes application |
| `#pointsForm` (`admin.html`) | `activityType`, `quantity`, `awardedMonth`, `eventTag`, `proofNote` | Server enforces monthly/tenure/per-event anti-fraud caps | `POST /api/admin/fellows/:id/points` | `201`: updates ledger; `409` cap error shown in `#ptError`; `DELETE /api/admin/points/:eventId` undoes |
| Tasks & MoU inline (`admin.html`) | Task Approve/Reject (`decision`, `reviewerNote`); MoU `status` + `notes` | Pending-only task review; anti-fraud cap check on approve | `PATCH /api/admin/tasks/:id`, `PATCH /api/admin/mou/:id` | `200`: awards points on approve & refreshes tables; `409` cap error in `#tasksError` |

---

## 6. APIs, Data & Deployment Files

- **Public REST APIs:** `GET /api/health`, `GET /api/stats`, `POST /api/apply`, `POST /api/mou`, `GET /api/leaderboard`, `GET /api/verify/:code`.
- **Fellow APIs (`evf_fellow_session`):** `POST /api/fellow/login`, `POST /api/fellow/logout`, `GET /api/fellow/me`, `POST /api/fellow/tasks`.
- **Admin APIs (`evf_admin_session`):** `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`, `GET /api/admin/overview`, `GET /api/admin/points-rules`, `GET|PATCH|DELETE /api/admin/applications`, `GET|POST /api/admin/fellows`, `DELETE /api/admin/points/:id`, `GET|PATCH /api/admin/tasks`, `GET|PATCH /api/admin/mou`, `GET /api/admin/export.csv`.
- **SQLite Tables (`db.js`):** `applications`, `fellows`, `point_events`, `mou_requests`, `sessions`, `fellow_sessions`, `task_submissions`.
- **Client Storage:** `localStorage` keys `evf_demo_portal_submissions`, `evf_demo_portal_active` (static demo fallback only).

---

## 7. Assets Inventory

- **Hero / Venue:** `assets/dtu-oat-night.jpg` (`2048x1040`, `385,267 B`), `assets/dtu-campus-day.jpg` (`2048x1151`, `588,853 B`).
- **Logos:** `assets/ecell-logo-white.png` (`318x159`, `3,060 B`), `assets/ecell-logo-dark.png` (`225x225`, `2,879 B`). *(No official SVG lockup or official SVG logo in repo yet.)*
- **Design Reference:** `design-reference/design_reference.png` (`1050x467`, `740,449 B` — reference screenshot only, do not ship).
- **Guests (`assets/guests/`, 15 JPGs, 28 KB – 97 KB each):**
  - `492x456`: `alakh-pandey.jpg`, `ankur-warikoo.jpg`, `ashneer-grover.jpg`, `bipin-kaul.jpg`, `kiran-bedi.jpg`, `nikhil-kamath.jpg`, `rohit-chadha.jpg`, `vijay-shekhar-sharma.jpg`, `vinod-dham.jpg`, `viraj-bahl.jpg`.
  - `980x797`: `amit-bhadana.jpg`, `barkha-singh.jpg`, `parul-gulati.jpg`, `raj-shamani.jpg`.
  - `816x919`: `samay-raina.jpg`.
- **Sponsors (`assets/sponsors/`, 42 files: 41 PNGs 11 KB – 162 KB + `coca-cola.svg` 366 B):**
  - Dark-card PNGs (26): `adda52`, `adobe`, `aeologic`, `aws`, `beast-life`, `bosch`, `coding-ninjas`, `coindcx`, `dukaan`, `gail`, `geeksforgeeks`, `google-startups`, `haldirams`, `havells`, `igl`, `indian-bank`, `lenskart`, `maggi`, `monster`, `ntpc`, `oneplus`, `ongc`, `portronics`, `pvr`, `red-bull`, `techstars`, `young-influx` (note: 26 PNGs have dark/black backgrounds; `coca-cola.svg` is red `#F40009`).
  - Light-card PNGs (15): `autodesk`, `ayouth-veda`, `bank-of-baroda`, `ds-group`, `gmac`, `hpcl`, `inc42`, `indianoil`, `internshala`, `jiosaavn`, `max-protein`, `qelica`, `safexpress`, `shahnaz-husain` (some have white backgrounds baked in).
- **Unused assets:** None in `venture-fellows/assets/`.

---

## 8. SEO Inventory

- `index.html`: `<title>`, `<meta name="description">`, `og:title`, `og:description`, `og:type`, PNG favicon (`ecell-logo-dark.png`). Missing: `og:image`, `twitter:card`, canonical URL, `sitemap.xml`, `robots.txt`.
- `portal.html`: `<title>`, `<meta name="description">`, PNG favicon. Missing: OG tags.
- `leaderboard.html`, `verify.html`, `admin.html`: `<title>` and PNG favicon only.

---

## 9. Route Map: Old URL -> New Next.js Route (T0.4)

| Legacy URL(s) | New Next.js App Router Route | Legacy Redirect (`next.config`) |
|---|---|---|
| `/`, `/index.html`, `/fellows` | `/` (`app/page.tsx`) | `/index.html` -> `/`, `/fellows` -> `/` |
| `/portal`, `/portal/`, `/ca`, `/portal.html` | `/portal` (`app/portal/page.tsx`) | `/portal.html` -> `/portal`, `/ca` -> `/portal` |
| `/leaderboard`, `/leaderboard/`, `/leaderboard.html` | `/leaderboard` (`app/leaderboard/page.tsx`) | `/leaderboard.html` -> `/leaderboard` |
| `/verify/:code`, `/verify.html?code=...` | `/verify/[code]` (`app/verify/[code]/page.tsx`) + `/verify` redirect/lookup | `/verify.html` -> `/verify` |
| `/admin`, `/admin/`, `/admin.html` | `/admin` (`app/admin/page.tsx`) | `/admin.html` -> `/admin` |
| `/api/*` (`server.js` endpoints) | `app/api/**/route.ts` (Node.js runtime + `node:sqlite`) | Same `/api/*` paths preserved |

*(Note: Secondary pages from `SPEC.md` such as `/schedule`, `/competitions`, `/workshops`, `/gallery` are NOT created until real event content is provided, per `SPEC.md`: "Do not create pages with no real content.")*

---

## 10. Parity Checklist (T0.2)

- [ ] Sticky navigation with active state, mobile menu (focus trap + Escape), and links to Home, Leaderboard, Login (`/portal`), and Apply CTA
- [ ] Live seat count (`GET /api/stats`) and live countdown to `5 Feb 2027 09:00 IST`
- [ ] Infinite dual marquee for famous guests and top sponsors (pause on hover, reduced-motion safe)
- [ ] 8-track Responsibilities grid with `All / Mandatory / High-Bonus` filtering
- [ ] Rewards & 4-tier explorer (`Bronze`, `Silver`, `Gold`, `Elite`) + live Verified Impact Dossier preview
- [ ] Official 11-row Points & anti-fraud caps table + interactive Points Simulator synced to Dossier preview
- [ ] 6 Signature Initiatives & 5 Flagship Events strip
- [ ] 2-stage Selection Process + 40/30/30 Cohort Mix breakdown
- [ ] Accessible FAQ accordion
- [ ] 15-guest gallery (`#guests`) and 42-sponsor wall (`#sponsors`) with 6 category filter pills
- [ ] Fixed right-side Contact Rail + slide-out Contact Drawer with clipboard copy & quick modal triggers
- [ ] 2-step, 7-field Application Modal (`POST /api/apply`, word counters, duplicate email `409`, receipt ID)
- [ ] Society MoU Modal (`POST /api/mou`, `MOU-XXXX` ref)
- [ ] CA Portal (`/portal`): Email + `EVF-XXXX` cookie auth, referral copy, tier progress bar, 8 task cards, `POST /api/fellow/tasks` proof submission, submissions table, verified ledger, tier perks, plus static fallback if no DB
- [ ] Public Leaderboard (`/leaderboard`): Individual Fellows & College EPL tabs, links to `/verify/[code]`
- [ ] Verified Impact Dossier (`/verify/[code]`): Printable proof-of-work ledger + `404` state
- [ ] Admin Console (`/admin`): Password cookie auth, KPIs, 40/30/30 mix bars, Applicants search/filter + 100-pt rubric modal + auto `EVF-XXXX` on approval, Task Proofs approve/reject queue with server-side anti-fraud caps, Fellows & Points modal + audit undo, MoU inline editor, formula-safe CSV export
