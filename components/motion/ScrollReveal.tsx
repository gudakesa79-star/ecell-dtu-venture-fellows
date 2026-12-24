"use client";

import { useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/gsap";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  direction?: "up" | "down" | "left" | "right";
  delay?: number;
  distance?: number;
  stagger?: number;
  immediate?: boolean;
}

/**
 * Scroll-triggered entrance using GSAP + matchMedia.
 * If children contain `[data-reveal-item]`, staggers those items; otherwise animates the wrapper.
 * Static final state under prefers-reduced-motion: reduce; shorter travel below 768 px.
 */
export function ScrollReveal({
  children,
  className,
  direction = "up",
  delay = 0,
  distance = MOTION_TOKENS.distance.md,
  stagger = MOTION_TOKENS.stagger,
  immediate = false
}: ScrollRevealProps) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const el = scopeRef.current;
      if (!el) return;

      const items = el.querySelectorAll<HTMLElement>("[data-reveal-item]");
      const targets = items.length > 0 ? items : el;

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: `(min-width: ${MOTION_TOKENS.breakpointMobile + 1}px) and (prefers-reduced-motion: no-preference)`,
          mobile: `(max-width: ${MOTION_TOKENS.breakpointMobile}px) and (prefers-reduced-motion: no-preference)`
        },
        (context) => {
          const isMobile = Boolean(context.conditions?.mobile);
          const travel = isMobile ? Math.min(distance, MOTION_TOKENS.distance.sm) : distance;
          const x = direction === "left" ? travel : direction === "right" ? -travel : 0;
          const y = direction === "up" ? travel : direction === "down" ? -travel : 0;

          gsap.from(targets, {
            opacity: 0,
            x,
            y,
            duration: MOTION_TOKENS.duration.reveal,
            delay,
            stagger: items.length > 0 ? stagger : 0,
            ease: MOTION_TOKENS.ease.entrance,
            clearProps: "opacity,transform",
            scrollTrigger: immediate
              ? undefined
              : {
                  trigger: el,
                  start: "top 86%",
                  once: true
                }
          });
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: scopeRef, dependencies: [direction, delay, distance, stagger, immediate] }
  );

  return (
    <div ref={scopeRef} className={className}>
      {children}
    </div>
  );
}
