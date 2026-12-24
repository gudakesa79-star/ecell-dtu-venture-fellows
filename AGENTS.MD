# Agent rules: E-SUMMIT '27 website

## Mission
Turn the existing HTML/CSS site into a production-quality Next.js + React + TypeScript site whose visual world is the official poster. Visual storytelling and motion are top priorities, together with function, responsiveness, accessibility and performance.

## Documents and when to read them
| File | Governs | Read |
|---|---|---|
| docs/PROGRESS.md | state, blockers, decisions | every session |
| docs/TODO.md | tasks and order | every session |
| docs/SPEC.md | scope, pages, content, assets | every session |
| docs/MIGRATION.md | Next.js migration and architecture | any code structure work |
| docs/DESIGN.md | visual system | any UI work |
| docs/MOTION.md | animation | any motion work |
| docs/QUALITY.md | performance, accessibility, testing, acceptance | before ticking any task |

## Precedence
Owner's latest message > this file > the governing doc > your preference. If docs conflict with each other or with the repository, stop and ask.

## Work loop
1. Pick the first unchecked task in TODO.md. One task at a time, in order.
2. State: task ID, docs re-read, files to be touched.
3. Implement completely. No "rest follows the same pattern".
4. Run lint, typecheck and build. Verify in a browser where the task has visible output.
5. Tick only if "Done when" is met.
6. Record in PROGRESS.md: files, commands, results, what was not verified.
7. Commit as `T<id>: <summary>`.
8. At the end of each phase, stop and wait for approval.

## Hard rules
- Never invent speakers, guests, sponsors, partners, schedules, statistics, prices, links, testimonials or dates.
- Missing information: log a blocker and hide that section. No placeholders.
- Never remove or silently change working functionality.
- Never claim something was tested or works unless you ran it. No browser access means you say so and give me a manual checklist.
- Never weaken lint, types or checks to get a pass. No `any` or `@ts-ignore` without a written reason.
- No new dependency without a one-line reason and approval. Free and open source only.
- No dead code, TODO stubs, lorem ipsum or commented-out blocks.
- Do not edit SPEC, MIGRATION, DESIGN, MOTION or QUALITY to match your output. Propose changes and wait.
- Never commit secrets.
- Deployment is out of scope. Do not configure hosting or CI.