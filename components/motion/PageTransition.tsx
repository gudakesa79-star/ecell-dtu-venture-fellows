"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ensureGsapRegistered, gsap, MOTION_TOKENS } from "@/lib/gsap";
import { useMotionPreferences } from "./SmoothScrollProvider";

interface PageTransitionProps {
  children: ReactNode;
}

/**
 * Cloud-fade route transition (400 ms, power2.inOut).
 * Skips initial paint, respects reduced motion, and never blocks back/forward or scroll.
 */
export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);
  const hasMountedRef = useRef(false);
  const { reducedMotion } = useMotionPreferences();

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const el = containerRef.current;
    if (!el || reducedMotion) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.72, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION_TOKENS.duration.transition,
          ease: MOTION_TOKENS.ease.transition,
          clearProps: "opacity,transform"
        }
      );
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [pathname, reducedMotion]);

  return (
    <div ref={containerRef} data-route-path={pathname}>
      {children}
    </div>
  );
}
