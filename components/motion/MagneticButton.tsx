"use client";

import { useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/gsap";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Subtle magnetic pull on fine-pointer desktop (>= 768 px) with no-preference motion.
 * Never hides the system cursor; zero effect on touch/mobile/reduced motion.
 */
export function MagneticButton({ children, className, strength = 8 }: MagneticButtonProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const el = wrapRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add(
        `(min-width: ${MOTION_TOKENS.breakpointMobile + 1}px) and (pointer: fine) and (prefers-reduced-motion: no-preference)`,
        () => {
          const xTo = gsap.quickTo(el, "x", { duration: MOTION_TOKENS.duration.hover, ease: "power3.out" });
          const yTo = gsap.quickTo(el, "y", { duration: MOTION_TOKENS.duration.hover, ease: "power3.out" });

          const onMove = (e: MouseEvent) => {
            const rect = el.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width - 0.5;
            const relY = (e.clientY - rect.top) / rect.height - 0.5;
            xTo(relX * strength * 2);
            yTo(relY * strength * 2);
          };

          const onLeave = () => {
            xTo(0);
            yTo(0);
          };

          el.addEventListener("mousemove", onMove);
          el.addEventListener("mouseleave", onLeave);

          return () => {
            el.removeEventListener("mousemove", onMove);
            el.removeEventListener("mouseleave", onLeave);
            gsap.set(el, { clearProps: "transform" });
          };
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: wrapRef, dependencies: [strength] }
  );

  return (
    <div ref={wrapRef} className={className} style={{ display: "inline-block" }}>
      {children}
    </div>
  );
}
