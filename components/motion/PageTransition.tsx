"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

interface PageTransitionProps {
  children: ReactNode;
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Layered wave curtain that lifts off the incoming route.
 * Skips the first paint, never delays navigation and is off under reduced motion.
 */
export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const curtainRef = useRef<HTMLDivElement>(null);
  const previousPath = useRef(pathname);

  useIsomorphicLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    const curtain = curtainRef.current;
    if (!curtain || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.set(curtain, { display: "block" });
      gsap.fromTo(
        ".route-layer",
        { yPercent: 0 },
        {
          yPercent: -130,
          duration: 0.75,
          stagger: -0.08,
          ease: "power3.inOut",
          onComplete: () => {
            gsap.set(curtain, { display: "none" });
          }
        }
      );
    }, curtainRef);

    return () => ctx.revert();
  }, [pathname]);

  return (
    <div data-route-path={pathname}>
      <div ref={curtainRef} className="route-curtain" aria-hidden="true">
        <div className="route-layer route-layer-a" />
        <div className="route-layer route-layer-b" />
        <div className="route-layer route-layer-c" />
      </div>
      {children}
    </div>
  );
}
