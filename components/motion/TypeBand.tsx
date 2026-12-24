"use client";

import { useRef } from "react";
import { ensureGsapRegistered, gsap, useGSAP } from "@/lib/gsap";

/** Oversized poster type that travels with scroll, in two opposing rows. */
export function TypeBand({ top, bottom }: { top: string; bottom: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const scrollTrigger = { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 1 };
        gsap.fromTo(".type-row-a", { xPercent: 0 }, { xPercent: -30, ease: "none", scrollTrigger });
        gsap.fromTo(".type-row-b", { xPercent: -30 }, { xPercent: 0, ease: "none", scrollTrigger: { ...scrollTrigger } });
      });
      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className="type-band" aria-hidden="true">
      <div className="type-row type-row-a">{Array.from({ length: 4 }, (_, i) => <span key={i}>{top}</span>)}</div>
      <div className="type-row type-row-b">{Array.from({ length: 4 }, (_, i) => <span key={i}>{bottom}</span>)}</div>
    </div>
  );
}
