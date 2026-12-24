"use client";

import { useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/gsap";

interface PinnedStoryProps {
  children: ReactNode;
  className?: string;
  scrollLengthVh?: number;
  stages?: number;
}

/**
 * Pinned scroll story container (<= 300vh).
 * Pins only on >= 768 px with prefers-reduced-motion: no-preference.
 * Wraps the pinned element in a block-level outer div so pinSpacing works even inside flex/grid parents.
 * Exposes progress via `--pin-progress` CSS var and `data-active-stage` attribute (zero per-frame React state).
 */
export function PinnedStory({
  children,
  className,
  scrollLengthVh = 180,
  stages = 3
}: PinnedStoryProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const clampedVh = Math.min(scrollLengthVh, 300);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const outer = outerRef.current;
      const pinEl = pinRef.current;
      if (!outer || !pinEl) return;

      const mm = gsap.matchMedia();

      mm.add(
        `(min-width: ${MOTION_TOKENS.breakpointMobile + 1}px) and (prefers-reduced-motion: no-preference)`,
        () => {
          gsap.to(pinEl, {
            ease: MOTION_TOKENS.ease.scrub,
            scrollTrigger: {
              trigger: pinEl,
              start: "top top",
              end: () => `+=${Math.round((window.innerHeight * clampedVh) / 100)}`,
              pin: true,
              pinSpacing: true,
              scrub: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                pinEl.style.setProperty("--pin-progress", self.progress.toFixed(4));
                const stage = Math.min(stages - 1, Math.floor(self.progress * stages));
                pinEl.dataset.activeStage = String(stage);
              }
            }
          });
        }
      );

      return () => {
        mm.revert();
        pinEl.style.removeProperty("--pin-progress");
        delete pinEl.dataset.activeStage;
      };
    },
    { scope: outerRef, dependencies: [clampedVh, stages] }
  );

  return (
    <div ref={outerRef}>
      <div ref={pinRef} className={className} data-active-stage="0">
        {children}
      </div>
    </div>
  );
}
