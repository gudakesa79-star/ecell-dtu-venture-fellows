"use client";

import { useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/gsap";

interface ImageMaskRevealProps {
  children: ReactNode;
  className?: string;
  shape?: "curtain-up" | "curtain-left" | "circle";
  delay?: number;
}

const CLIP_START: Record<NonNullable<ImageMaskRevealProps["shape"]>, string> = {
  "curtain-up": "inset(100% 0% 0% 0%)",
  "curtain-left": "inset(0% 100% 0% 0%)",
  circle: "circle(0% at 50% 50%)"
};

const CLIP_END: Record<NonNullable<ImageMaskRevealProps["shape"]>, string> = {
  "curtain-up": "inset(0% 0% 0% 0%)",
  "curtain-left": "inset(0% 0% 0% 0%)",
  circle: "circle(75% at 50% 50%)"
};

/**
 * Clip-path reveal (900 ms, power3.out) for photography and poster layers.
 * Static under prefers-reduced-motion: reduce.
 */
export function ImageMaskReveal({
  children,
  className,
  shape = "curtain-up",
  delay = 0
}: ImageMaskRevealProps) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const el = scopeRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          el,
          { clipPath: CLIP_START[shape], scale: 1.04 },
          {
            clipPath: CLIP_END[shape],
            scale: 1,
            duration: MOTION_TOKENS.duration.hero,
            delay,
            ease: MOTION_TOKENS.ease.entrance,
            clearProps: "clipPath,transform",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true
            }
          }
        );
      });

      return () => {
        mm.revert();
      };
    },
    { scope: scopeRef, dependencies: [shape, delay] }
  );

  return (
    <div ref={scopeRef} className={className}>
      {children}
    </div>
  );
}
