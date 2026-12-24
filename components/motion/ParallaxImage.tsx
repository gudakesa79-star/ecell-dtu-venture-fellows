"use client";

import { useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/gsap";

interface ParallaxImageProps {
  children: ReactNode;
  className?: string;
  speed?: number;
}

/**
 * Scrubbed vertical parallax layer (linear ease).
 * Active only >= 768 px and when prefers-reduced-motion is no-preference.
 */
export function ParallaxImage({ children, className, speed = 14 }: ParallaxImageProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const outer = outerRef.current;
      const inner = innerRef.current;
      if (!outer || !inner) return;

      const mm = gsap.matchMedia();

      mm.add(
        `(min-width: ${MOTION_TOKENS.breakpointMobile + 1}px) and (prefers-reduced-motion: no-preference)`,
        () => {
          gsap.fromTo(
            inner,
            { yPercent: -speed / 2 },
            {
              yPercent: speed / 2,
              ease: MOTION_TOKENS.ease.scrub,
              scrollTrigger: {
                trigger: outer,
                start: "top bottom",
                end: "bottom top",
                scrub: true
              }
            }
          );
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: outerRef, dependencies: [speed] }
  );

  return (
    <div ref={outerRef} className={className} style={{ overflow: "hidden" }}>
      <div ref={innerRef} style={{ position: "relative", width: "100%", height: "100%", willChange: "transform" }}>
        {children}
      </div>
    </div>
  );
}
