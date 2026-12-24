"use client";

import { useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/gsap";

interface HorizontalScrollProps {
  children: ReactNode;
  className?: string;
  trackClassName?: string;
}

/**
 * Vertical-scroll-driven horizontal track (at most one per homepage).
 * Active on >= 768 px with prefers-reduced-motion: no-preference; falls back cleanly on mobile/reduced motion.
 * Wraps the pinned viewport in a block-level outer div so pinSpacing works even inside flex/grid parents.
 */
export function HorizontalScroll({ children, className, trackClassName }: HorizontalScrollProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!viewport || !track) return;

      const mm = gsap.matchMedia();

      mm.add(
        `(min-width: ${MOTION_TOKENS.breakpointMobile + 1}px) and (prefers-reduced-motion: no-preference)`,
        () => {
          const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

          gsap.to(track, {
            x: () => -getDistance(),
            ease: MOTION_TOKENS.ease.scrub,
            scrollTrigger: {
              trigger: viewport,
              start: "top top",
              end: () => `+=${Math.max(getDistance(), 400)}`,
              pin: true,
              pinSpacing: true,
              scrub: true,
              invalidateOnRefresh: true,
              anticipatePin: 1
            }
          });
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: outerRef }
  );

  return (
    <div ref={outerRef}>
      <div ref={viewportRef} className={className} style={{ overflow: "hidden" }}>
        <div
          ref={trackRef}
          className={trackClassName}
          style={{ display: "flex", width: "max-content", willChange: "transform" }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
