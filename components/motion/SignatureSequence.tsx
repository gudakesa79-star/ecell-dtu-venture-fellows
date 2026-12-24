"use client";

import { useRef } from "react";
import Image from "next/image";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/gsap";
import { SITE } from "@/content/site";

/**
 * Pinned signature sequence: a framed image enters from the side, opens to full
 * screen, carries three statements and dissolves into the next section.
 * Below 768 px or with reduced motion it is a static image with stacked text.
 */
export function SignatureSequence() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const section = ref.current;
      if (!section) return;
      const mm = gsap.matchMedia();

      mm.add(
        `(min-width: ${MOTION_TOKENS.breakpointMobile + 1}px) and (prefers-reduced-motion: no-preference)`,
        () => {
          section.classList.add("is-cinematic");
          const lines = gsap.utils.toArray<HTMLElement>(".sig-line", section);
          const tl = gsap.timeline({
            defaults: { ease: "power2.inOut" },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "+=240%",
              pin: true,
              scrub: 0.8,
              anticipatePin: 1,
              invalidateOnRefresh: true
            }
          });

          tl.fromTo(
            ".sig-media",
            { clipPath: "inset(24% 4% 24% 62% round 240px)", xPercent: 18 },
            { clipPath: "inset(14% 22% 14% 22% round 32px)", xPercent: 0, duration: 1 }
          )
            .to(".sig-media", { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.2 })
            .fromTo(".sig-media img", { scale: 1.35 }, { scale: 1, duration: 4.6, ease: "none" }, 0);

          lines.forEach((line, i) => {
            tl.fromTo(
              line,
              { autoAlpha: 0, yPercent: 60, filter: "blur(14px)" },
              { autoAlpha: 1, yPercent: 0, filter: "blur(0px)", duration: 0.6 },
              i === 0 ? 1.2 : "<0.25"
            );
            if (i < lines.length - 1) {
              tl.to(line, { autoAlpha: 0, yPercent: -60, filter: "blur(14px)", duration: 0.5 }, ">0.6");
            }
          });

          tl.fromTo(".sig-veil", { opacity: 0 }, { opacity: 1, duration: 0.7 }, ">0.5");

          return () => section.classList.remove("is-cinematic");
        }
      );

      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <section ref={ref} className="signature" aria-label={SITE.tagline}>
      <div className="sig-media">
        <Image src="/assets/dtu-oat-night.jpg" alt="Delhi Technological University Open Air Theatre at night" fill sizes="100vw" />
        <div className="sig-shade" />
      </div>
      <div className="sig-copy">
        <p className="sig-line">{SITE.tagline}</p>
        <p className="sig-line">A rebirth of ideas. A revival of innovation.</p>
        <p className="sig-line">The Renaissance awaits.</p>
      </div>
      <div className="sig-veil" aria-hidden="true" />
    </section>
  );
}
