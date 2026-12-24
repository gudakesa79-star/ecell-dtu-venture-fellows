# Motion design (high priority)

## Philosophy
Motion creates depth, discovery, anticipation, continuity and narrative. It behaves like water and cloud: slow, weighted, continuous. Design pages around motion from the start, but a page must already look complete when still.

## Tokens
Durations: 180 ms hover, 500 ms reveal, 900 ms hero and masks, 400 ms page transition. Easing: power3.out entrances, power2.inOut transitions, linear for scrubbed. Stagger 60 ms. Distance 24-64 px.

## Hero
Sequence: atmosphere resolves from soft shadow to light; sky; cloud layers part; lockup reveal; tagline; date and CTA; gentle ambient drift.
Add layered scroll parallax, light movement, depth between layers, mouse response up to 12 px on desktop.
Text and CTA are usable at once; no preloader gate; sequence under 2.5 s; do not replay on every return.

## Scroll storytelling
- Object movement: images entering from off screen, paths, layer speeds, horizontal travel driven by vertical scroll (at most one such section), scale and opacity, shifting backgrounds.
- Pinned: at most two on the homepage, each <= 300vh. Stages change environment, image and text together.
- Parallax: 3-4 depth layers with clear foreground and background separation.
- Reveals: mask, circular, vertical and horizontal clip, curtain, small to full viewport, blur to sharp (small areas only), scale, overlapping layers.
- A signature sequence: a large image enters from the side, grows to full screen, becomes the background and hands over to the next section.

## Text
Character (hero only), word and line reveals, masks, split entrances, scroll-linked and oversized travelling type. Headings and key statements only. Split text stays readable to screen readers.

## Page transitions
Cloud fade, expanding circle, curtain, blur and focus, layered scale, shared element where practical. Must not break back/forward, focus or scroll position, and never delay navigation noticeably. Pick one primary transition.

## Microinteractions
Magnetic CTAs, hover light on buttons, nav indicator, image hover, animated icons, accordion, interactive cards, loading indicator, optional cursor follower on fine pointers only. Never hide the system cursor.

## Atmosphere
Sparse mist particles, light rays, drifting cloud texture, soft glow. Pause when off screen or tab hidden.
WebGL only if it clearly beats layered images; propose with a fallback and size cost first.

## Architecture
components/motion: ScrollReveal, ParallaxImage, SplitTextReveal, PinnedStory, ImageMaskReveal, HorizontalScroll, MagneticButton, PageTransition, AmbientBackground. Create each only when used.
- Register plugins once in lib/.
- useGSAP with scope; full revert on unmount and route change.
- One scroll loop: Lenis driven by the GSAP ticker, ScrollTrigger updated from it.
- Refresh triggers after fonts and images load.
- gsap.matchMedia for desktop, mobile, reduced motion.
- No per-frame React state. Animation code separate from business logic.

## Mobile and reduced motion
Below 768 px: no pinning, pointer effects or smooth-scroll library; shorter travel; fewer layers.
Reduced motion: static final states, no parallax, pin, particles or split text; instant or simple fade transitions.

## Banned
Bounce, random spin, floating cards, perpetually moving body text, one fade-in everywhere, long delays, scroll hijacking, layout shift, content hidden if JavaScript fails.