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
  variant?: "rise" | "clip" | "split" | "flip" | "scale";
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
  immediate = false,
  variant = "rise"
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

          const entrance: Record<typeof variant, gsap.TweenVars> = {
            rise: { opacity: 0, x, y },
            clip: { opacity: 0, y, clipPath: "inset(100% 0% 0% 0% round 16px)" },
            split: { opacity: 0, x: (i: number) => (i % 2 ? travel * 3 : -travel * 3), rotationY: (i: number) => (i % 2 ? -18 : 18), transformPerspective: 1000 },
            flip: { opacity: 0, y: travel * 2, rotationX: -55, transformPerspective: 900, transformOrigin: "50% 0%" },
            scale: { opacity: 0, scale: 0.6 }
          };
          if (variant === "clip") gsap.set(targets, { clipPath: "inset(0% 0% 0% 0% round 16px)" });

          gsap.from(targets, {
            ...entrance[variant],
            duration: MOTION_TOKENS.duration.hero,
            delay,
            stagger: items.length > 0 ? stagger : 0,
            ease: MOTION_TOKENS.ease.entrance,
            clearProps: "opacity,transform,clipPath",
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
    { scope: scopeRef, dependencies: [direction, delay, distance, stagger, immediate, variant] }
  );

  return (
    <div ref={scopeRef} className={className}>
      {children}
    </div>
  );
}
