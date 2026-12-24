# Migration: HTML/CSS to Next.js

This is mandatory. Restyling the old HTML, or injecting it into React with dangerouslySetInnerHTML or an iframe, does not count.

## Target stack
| Purpose | Choice |
|---|---|
| Framework | Next.js, App Router, current stable |
| UI | React |
| Language | TypeScript, `strict: true` |
| Styling | Tailwind CSS plus CSS Modules for complex art compositions |
| Animation | GSAP, ScrollTrigger, SplitText, @gsap/react |
| Component transitions | Motion, only for enter/exit that CSS or GSAP handles badly, after approval |
| Smooth scroll | Lenis |
| 3D | Three.js / React Three Fiber only if approved under MOTION.md |
| Icons | lucide-react |
| Images, fonts | next/image, next/font |

Verify each package's current API in its official docs or the installed version. Do not rely on memory. Inspect existing dependencies first and avoid duplicates. If another architecture is genuinely better for this repo, explain why before doing anything else.

## Step 1: Audit (docs/AUDIT.md)
- Repo tree, every HTML page and its URL
- CSS files, global selectors, breakpoints, fonts
- Every script: what it does, which DOM it touches, third-party libraries
- Forms: fields, validation, action URL, method, field names, success and error behaviour
- Embeds, analytics, APIs, backend connections, data files
- Assets with dimensions and size; unused assets
- SEO: titles, descriptions, Open Graph, favicon, sitemap, robots
- Parity checklist: every behaviour that must survive

## Step 2: Safety
Work on a branch. Keep the original files in legacy/ (excluded from build and lint) until parity is signed off, then ask before deleting.

## Step 3: Scaffold
```
app/
  layout.tsx  page.tsx  globals.css  not-found.tsx  error.tsx  loading.tsx
  <route>/page.tsx
components/
  layout/    Header, Footer, MobileMenu
  ui/        Button, Card, Field, Modal, Accordion
  sections/  page sections
  motion/    reusable animation
content/     typed event data
lib/         gsap registration, utils, validation
hooks/
public/      art/, logos/, images/
```
Scripts: dev, build, start, lint, typecheck.

## Step 4: Translate
| Old | New |
|---|---|
| x.html | app/x/page.tsx |
| repeated header/footer | app/layout.tsx + components/layout |
| head tags | Metadata API |
| `<a>` between pages | next/link |
| `<img>` | next/image with sizes |
| font links | next/font |
| querySelector and listeners | state, props, refs, handlers |
| repeated markup | components mapping over content/ |
| global CSS | tokens in globals.css, scoped styles elsewhere |
| old .html URLs | redirects in next.config |

Rules:
- Server Components by default. "use client" only on interactive leaves, never a whole page for one animation.
- Pass only serialisable props from server to client.
- No window or document access during server render.
- One component per concern; split anything that gets hard to read.

## Step 5: Functionality
Keep action URLs, methods and field names exactly unless approved. Recreate validation and add accessible error, pending and success states. Third-party scripts go through next/script. Secrets go in environment variables with a committed .env.example.

## Step 6: Parity gate
Visit every route, follow every link, submit every form (ask me before sending anything to a live endpoint). Compare with the audit checklist. Redesign starts only after the parity gate passes.