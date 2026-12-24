# E-Cell DTU Venture Fellows (2026–27) — Full-Stack App

Zero-dependency **Node.js + built-in `node:sqlite`** backend + responsive frontend for the E-Cell DTU Campus Ambassador (Venture Fellows) program.

## Run Locally

Requires **Node.js 22+** (verified on `v26.13.1`). No `npm install` needed.

```bash
node server.js
```

Open:
- **Landing page:** `http://127.0.0.1:4173/`
- **Admin portal:** `http://127.0.0.1:4173/admin` (default password: `ecelldtu2026`, override with `ADMIN_PASSWORD` env var)
- **Live leaderboard & College EPL:** `http://127.0.0.1:4173/leaderboard`
- **QR-verified Impact Dossier:** `http://127.0.0.1:4173/verify/EVF-2047`

## Backend Architecture

- `server.js` — HTTP server, REST API routes, strict static file allowlist, `HttpOnly` session auth, CSV exporter.
- `db.js` — SQLite schema (`applications`, `fellows`, `point_events`, `mou_requests`, `sessions`, `fellow_sessions`, `task_submissions`), server-side anti-fraud cap enforcement, and idempotent seed data.
- `data/fellows.db` — Persistent SQLite database (auto-created on first run; override directory via `DATA_DIR`).

## Deploy Full Stack (Render / Railway)

Includes `package.json`, `Dockerfile` (`node:22-slim` for built-in `node:sqlite`), `.dockerignore`, and `render.yaml`:

1. Go to [Render](https://render.com/) → **New + → Blueprint** (or **Web Service → Docker**).
2. Connect `kunaldevbuilds/ecell-dtu-venture-fellows` (`main`).
3. Set **`ADMIN_PASSWORD`** to a strong secret password.
4. Click **Deploy** — `/`, `/admin`, `/portal.html`, `/leaderboard.html`, and `/verify/EVF-2047` all run live over HTTPS.

*(On Render's free tier, SQLite resets on redeploy and re-seeds cleanly. Upgrade to Starter + attach a persistent disk at `/var/data` with `DATA_DIR=/var/data` for permanent production storage.)*

## API Endpoints

**Public**
- `GET /api/health`
- `GET /api/stats`
- `POST /api/apply` — Validates 7-field application (100/80-word limits, duplicate email check).
- `POST /api/mou` — Saves society partnership inquiry.
- `GET /api/leaderboard` — Individual Fellow rankings + College Premier League (EPL).
- `GET /api/verify/:code` — Verified Impact Dossier JSON.

**Admin (requires session cookie via `POST /api/admin/login`)**
- `GET /api/admin/overview`
- `GET /api/admin/applications`
- `PATCH /api/admin/applications/:id` — Score 100-pt rubric, update status, auto-issue `EVF-XXXX` on approval.
- `DELETE /api/admin/applications/:id`
- `GET /api/admin/fellows`
- `POST /api/admin/fellows/:id/points` — Award verified points with monthly / tenure / per-event anti-fraud caps.
- `DELETE /api/admin/points/:eventId`
- `GET /api/admin/mou` / `PATCH /api/admin/mou/:id`
- `GET /api/admin/export.csv?type=applications|fellows|points|mou`
