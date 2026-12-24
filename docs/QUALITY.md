# Quality and acceptance

## Performance (mobile, production build, local)
LCP < 2.5 s, CLS < 0.1, INP < 200 ms; Lighthouse Performance >= 85, Accessibility >= 95; initial JS <= 200 KB gzipped; hero art <= 250 KB mobile, <= 500 KB desktop.
Animate transform, opacity, clip-path. Lazy-load below the fold, code-split heavy effects, use will-change sparingly, no idle animation loops, limit DOM size. Prefer CSS for simple effects.

## Accessibility
Semantic landmarks, one h1 per page, keyboard operation, visible focus, skip link, AA contrast, labelled controls, announced errors, descriptive alt (empty for decoration), reduced motion.

## Tests for each phase
- lint, typecheck, production build, existing tests
- every route, link, form, image
- scroll effects forwards, backwards, after resize, after back navigation
- no leaked ScrollTriggers after repeated navigation
- widths 360, 390, 768, 1024, 1440, 1920
- touch and keyboard only
- console and hydration errors: zero
- reduced motion
- JavaScript disabled: content readable

## Final review
Walk every page top to bottom beside the poster. Fix anything generic, unfinished, inconsistent or disconnected. Check composition, hierarchy, imagery, sequencing, transitions, type, depth and section continuity. Add an effect only if it improves the story.

## Acceptance
- [ ] Next.js, React, strict TypeScript; no legacy HTML rendering
- [ ] All pages migrated; functionality at parity
- [ ] Reusable components; typed content
- [ ] Poster identity on every page
- [ ] Cinematic hero, scroll storytelling, parallax, image reveals, text animation, pinned scenes, page transitions, microinteractions
- [ ] Mobile designed deliberately; no overflow
- [ ] Reduced motion supported
- [ ] Budgets met and recorded
- [ ] Build passes; no placeholders