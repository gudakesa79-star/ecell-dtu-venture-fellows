# Tasks
Do in order. Tick only when "Done when" is proven. Stop after each phase.

## Phase 0: Audit
- [x] T0.1 Inventory per MIGRATION Step 1. Done when: docs/AUDIT.md complete.
- [x] T0.2 Parity checklist. Done when: every behaviour listed.
- [x] T0.3 Missing content and art. Done when: listed in PROGRESS blockers.
- [x] T0.4 Route map old URL -> new route. Done when: in AUDIT.md.

## Phase 1: Migration
- [x] T1.1 Branch; move originals to legacy/. Done when: originals intact.
- [x] T1.2 Scaffold Next.js, TS strict, Tailwind, scripts. Done when: lint, typecheck, build pass.
- [x] T1.3 Root layout, header, footer, metadata. Done when: shared by all routes.
- [x] T1.4 Typed content files. Done when: no event facts in components.
- [x] T1.5 Migrate pages, one subtask each (`/`, `/portal`, `/leaderboard`, `/verify/[code]`, `/admin`). Done when: each route renders all its content.
- [x] T1.6 Rewrite scripts as React behaviour. Done when: no direct DOM scripting left from legacy.
- [x] T1.7 Forms and integrations. Done when: same payloads and states.
- [x] T1.8 Redirects and assets. Done when: old URLs resolve locally.
- [x] T1.9 Parity gate. Done when: checklist passes and I approve.

## Phase 2: Design system
- [x] T2.1 Colour, spacing, radius, shadow, motion tokens.
- [x] T2.2 Fonts and type scale.
- [x] T2.3 Buttons, fields, cards, modal, accordion with all states.
- [x] T2.4 Navigation and mobile menu.
- [x] T2.5 Backgrounds, grain, masks, section edges.
Done when (each): matches DESIGN, keyboard and 360 px verified.

## Phase 3: Motion foundation
- [x] T3.1 GSAP registration and cleanup pattern.
- [x] T3.2 Lenis sync and reduced-motion switch.
- [x] T3.3 Reveal, split text, mask and parallax components.
- [x] T3.4 Pinned and horizontal components.
- [x] T3.5 Page transition.
Done when (each): used on a test route, no leaks after navigating away; remove the test route at phase end.

## Phase 4: Pages (static composition first, then motion)
- [x] T4.1 Home, static.
- [x] T4.2 Hero sequence.
- [x] T4.3 Home scroll story.
- [x] T4.4 Secondary pages (static, motion, mobile):
  - [x] T4.4a `/leaderboard`
  - [x] T4.4b `/portal`
  - [x] T4.4c `/verify` & `/verify/[code]`
  - [x] T4.4d `/admin`
- [x] T4.5 Registration and forms.
- [x] T4.6 404, loading, error, empty states.
- [x] T4.7 Footer scene.
Done when (each): matches SPEC, DESIGN, MOTION; checked at all widths.

## Phase 5: Refinement
- [x] T5.1 Page by page comparison with poster; log 3 weaknesses per page and fix them.
- [x] T5.2 Microinteractions and atmosphere.
- [x] T5.3 Mobile recomposition pass.

## Phase 6: Verification
- [x] T6.1 All QUALITY tests, results recorded.
- [x] T6.2 Performance and accessibility fixes.
- [x] T6.3 Acceptance list, each item with evidence.
- [ ] T6.4 Ask approval to delete legacy/.