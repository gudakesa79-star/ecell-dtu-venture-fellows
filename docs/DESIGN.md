# Design system

## Poster analysis (look at it yourself too)
- Luminous, painterly cinematic surrealism: a vast turquoise wave curling into a vortex of cloud.
- Warm ochre and golden light breaking through the upper sky; faint iridescence.
- Icy blue and turquoise formations with deep atmospheric depth.
- A lone figure with a backpack, seen from behind, giving scale.
- Small surreal details: dolphin, crystal shape, translucent sphere.
- Huge, heavy, extended black uppercase type on the brightest area, very little supporting text.

It is a BRIGHT world. Do not build a dark space theme. Dark sections are short contrast breaks (at most about 1 in 4) plus footer.
The reference is a screenshot: ignore the vertical divider lines and pin icons. Do not ship the screenshot as art.

## Colour tokens (verify against original art)
| Token | Hex | Use |
|---|---|---|
| cloud | #F4F1EA | main surface |
| pale-ice | #D5E6E7 | alternate surface |
| icy | #91C6D2 | highlights, gradients |
| atmosphere | #568A9A | large accents, borders |
| storm | #294A5B | secondary dark, links |
| navy | #152B3B | contrast sections |
| black | #080A0D | headlines, body |
| champagne | #D8C18E | soft warm wash |
| amber | #E8A72C | selective emphasis, primary CTA with black text |
| summit | #1551A0 | branded accent, secondary CTA with cloud text |
The lockup keeps the colours of its official file. Every text pair meets WCAG AA. No small amber or icy text on light surfaces. Do not make the site uniformly blue.

## Typography
- Display: Archivo, weight 900, width 125, uppercase, tracking -0.04em (closest free match by eye to the poster).
- Headings: Space Grotesk. Body and UI: Inter.
- Lockup: official SVG, never retyped.
- Fluid scale: display clamp(3rem, 11vw, 11rem); h2 clamp(2rem, 6vw, 5rem); h3 clamp(1.4rem, 2.5vw, 2.25rem); body 1-1.125rem, line height 1.6, max 68ch.
- Check long words at 360 px.

## Layout
4 px spacing base; section padding clamp(4rem, 12vh, 10rem); 12 columns desktop, 4 mobile; content max 1280 px with deliberate full-bleed art. Breakpoints 640, 768, 1024, 1440.

## Environment
Multi-layer gradients, radial light, cloud imagery, light rays, subtle grain, restrained glow, layered compositions. Each section has a deliberate composition. Section edges flow like water and cloud. Put a soft wash behind text over busy art.

## Components
- Surfaces: lightly translucent or solid cloud, 1 px fine borders, soft blue-grey shadow, radius 4/12/24 px. Little glassmorphism, no wall of identical cards.
- Buttons: primary (amber), brand (summit), ghost, dark. Each has hover, focus-visible, active, disabled and loading states. Minimum 44 px target.
- Navigation: transparent over hero, soft cloud surface after scroll, active indicator, full-screen mobile menu with focus trap and Escape.
- Forms: visible labels, inline errors, clear success state.
- Images: curved and circular masks, layered overlaps, consistent grade.

## Mobile
Recompose; do not shrink. Separate art crops that keep the figure and wave, stacked narratives, touch-friendly equivalents for every hover.