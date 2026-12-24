# Progress (update after every task)

## State
Current phase: 1 (complete — awaiting owner parity gate approval `T1.9` before Phase 2)
Next task: T1.9 (sign-off) -> T2.1
Last passing commit: migration/nextjs (Phase 1 commit pending final browser check)

## Blockers / needed from owner
- **Layered high-resolution poster art:** separate sky, far clouds, turquoise wave, foreground cloud, and lone traveler figure (plus mobile crop variants) — `design-reference/design_reference.png` is a 1050x467 screenshot with grid lines and pin icons that must not be shipped.
- **Official SVG lockup & logo:** `E-SUMMIT '27` official vector lockup and E-Cell DTU official vector logo.
- **Missing E-SUMMIT '27 content (if full summit pages are desired beyond Venture Fellows):** schedule/agenda, competitions/workshops details, gallery photos, attendee ticket pricing/links.
- **Hero stats confirmation:** confirm `ecelldtu.com` stats (`17+`, `100K+`, `50+`, `₹15Cr+`) vs PDF stats (`50,000`, `10M+`, `12+`, `₹4.5Cr`).
- **Dark-bg sponsor PNGs on bright `#F4F1EA` world (Phase 2):** confirm keeping dark `#152B3B` contrast frames for the 26 dark-background sponsor PNGs or supplying transparent/light SVG/PNG logos.

## Decisions (decision, reason, who approved)
- Keep Venture Fellows integrated on `/` during Phase 1 migration (preserves 100% parity with zero empty pages); `/fellows` redirects to `/`, `/ca` redirects to `/portal`.
- Port `server.js` + `db.js` (`node:sqlite`) directly into Next.js App Router `app/api/**/route.ts` with `serverExternalPackages: ["node:sqlite"]` and `runtime = "nodejs"`.
- Remove hardcoded `"ecelldtu2026"` fallback when `NODE_ENV === "production"` (returns `500` until `ADMIN_PASSWORD` is configured); added `.env.example`.
- Cookie `secure` flag derived from `x-forwarded-proto` / request URL protocol so HTTPS deployments stay secure and local `next start` over HTTP works cleanly.
- Legacy files archived untouched in `legacy/` on branch `migration/nextjs`, excluded from TypeScript and ESLint.

## Log entry
Task: T1.1 – T1.8 (Next.js App Router Migration)
Files:
- Archived originals into `legacy/`
- Added `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.env.example`
- Added `content/site.ts`, `lib/types.ts`, `lib/utils.ts`, `lib/db.ts`, `lib/auth.ts`
- Added 25 Route Handlers under `app/api/**/route.ts`
- Added `app/layout.tsx`, `app/globals.css`, `app/not-found.tsx`, `app/error.tsx`, `app/loading.tsx`, `app/sitemap.ts`, `app/robots.ts`
- Added `app/page.tsx`, `app/portal/page.tsx`, `app/leaderboard/page.tsx`, `app/verify/page.tsx`, `app/verify/[code]/page.tsx`, `app/admin/page.tsx`
- Added `components/layout/*`, `components/ui/PrintButton.tsx`, `components/sections/*`
- Copied all assets to `public/assets/`
Commands and results:
- `npm.cmd run typecheck` — passed (0 errors, strict + `noUncheckedIndexedAccess`)
- `npm.cmd run lint` — passed (0 errors, 0 warnings)
- `npm.cmd run build` — passed (17 static + dynamic routes; `/` First Load JS 134 kB)
- Live smoke test against `next start -p 4173 -H 127.0.0.1`: all 7 redirects, 7 pages (HTTP 200), public APIs, auth guards, and prod `ADMIN_PASSWORD` safety check passed.
Verified in browser (widths): Pending final visual check.
NOT verified: Full Admin mutations with `ADMIN_PASSWORD` env set (tested unauthenticated `401` and missing-env `500`); Phase 2 bright poster redesign (starts after `T1.9` approval).
Next: Owner approves Phase 1 parity gate (`T1.9`), then begin Phase 2 (`T2.1` bright poster design tokens).
