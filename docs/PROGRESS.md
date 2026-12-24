# Progress (update after every task)

## State
Current phase: 0 (awaiting owner approval to begin Phase 1)
Next task: T1.1
Last passing commit: b56ff1c

## Blockers / needed from owner
- **Layered high-resolution poster art:** separate sky, far clouds, turquoise wave, foreground cloud, and lone traveler figure (plus mobile crop variants) — `design-reference/design_reference.png` is a 1050x467 screenshot with grid lines and pin icons that must not be shipped.
- **Official SVG lockup & logo:** `E-SUMMIT '27` official vector lockup and E-Cell DTU official vector logo (currently only `318x159` and `225x225` raster PNGs exist).
- **Missing E-SUMMIT '27 content (if full summit pages are desired beyond Venture Fellows):**
  - Event schedule / day-wise agenda (5–7 Feb 2027)
  - Full competition & workshop listings (rules, prize pools, dates, registration links)
  - Summit gallery photos (high-res, consistent grade)
  - Attendee registration / pass pricing & links (currently only Venture Fellows CA application & Society MoU forms exist)
- **Visual & scope contradictions to resolve before Phase 1:**
  1. `SPEC.md`/`DESIGN.md` describe a bright `#F4F1EA` E-SUMMIT '27 site, while the current repo is a dark-navy `#071426` Venture Fellows CA portal. Confirm whether the Venture Fellows portal should move into a sub-route (e.g. `/fellows` or `/ca`) with `/` becoming the E-SUMMIT '27 landing page, or remain integrated on `/`.
  2. Confirm which hero statistics to use (`ecelldtu.com` stats: `17+` years, `100K+` students, `50+` startups, `₹15Cr+` valuation vs. E-Summit '27 PDF stats: `50,000` footfall, `10M+` reach, `12+` events, `₹4.5 Cr` Shark Tank pool).
  3. Confirm how to handle the 26 dark-background sponsor PNGs on `DESIGN.md`'s bright `#F4F1EA` cloud surfaces (e.g. dark `#152B3B` navy containers, or transparent/light logo files from the owner).
  4. Confirm Next.js backend plan: port `server.js` + `node:sqlite` (`db.js`) into Next.js App Router `app/api/**/route.ts` using Node.js runtime (`next.config` `serverExternalPackages`), keeping `ADMIN_PASSWORD` in `.env` (`.env.example` committed).

## Decisions (decision, reason, who approved)

## Log entry format
Task: T0.1–T0.4 (Phase 0 Audit)
Files: `docs/AUDIT.md`, `docs/PROGRESS.md`, `docs/TODO.md`
Commands and results: Python inventory script inspected all repo files and exact image dimensions/sizes; no build/lint commands run (no Next.js app scaffolded yet).
Verified in browser (widths): Not applicable in Phase 0 (poster `design-reference/design_reference.png` visually inspected).
NOT verified: Runtime execution of Next.js stack (Phase 1).
Next: Wait for owner approval and answers to Phase 0 blockers/contradictions before starting T1.1.
