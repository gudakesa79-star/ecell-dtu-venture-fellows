"use client";

import { useEffect, useRef } from "react";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/gsap";

/**
 * Drifting sky/cloud atmosphere layer for the hero.
 * Pauses automatically when off-screen or when the browser tab is hidden.
 * Static under prefers-reduced-motion: reduce; simplified below 768 px.
 */
export function AmbientBackground() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const tweensRef = useRef<gsap.core.Tween[]>([]);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const root = scopeRef.current;
      if (!root) return;

      const glowA = root.querySelector<HTMLElement>(".hero-glow-lavender");
      const glowB = root.querySelector<HTMLElement>(".hero-glow-lime");
      const grid = root.querySelector<HTMLElement>(".hero-grid-pattern");
      if (!glowA || !glowB) return;

      const mm = gsap.matchMedia();

      mm.add(
        `(min-width: ${MOTION_TOKENS.breakpointMobile + 1}px) and (prefers-reduced-motion: no-preference)`,
        () => {
          const t1 = gsap.to(glowA, {
            x: 24,
            y: 18,
            scale: 1.06,
            duration: 9,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
          });
          const t2 = gsap.to(glowB, {
            x: -22,
            y: -14,
            scale: 1.05,
            duration: 11,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
          });
          tweensRef.current = [t1, t2];

          const onMouseMove = (e: MouseEvent) => {
            if (!window.matchMedia("(pointer: fine)").matches) return;
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            if (grid) {
              gsap.to(grid, { x: nx * -10, y: ny * -10, duration: 0.6, ease: "power2.out" });
            }
          };

          window.addEventListener("mousemove", onMouseMove, { passive: true });

          return () => {
            window.removeEventListener("mousemove", onMouseMove);
            tweensRef.current = [];
            t1.kill();
            t2.kill();
          };
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: scopeRef }
  );

  useEffect(() => {
    const root = scopeRef.current;
    if (!root) return;

    let isVisible = true;
    const syncPlayback = () => {
      const active = isVisible && !document.hidden;
      for (const tween of tweensRef.current) {
        if (active) tween.resume();
        else tween.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.05 }
    );

    observer.observe(root);
    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, []);

  return (
    <div ref={scopeRef} className="hero-ambient-layer" aria-hidden="true">
      <div className="hero-grid-pattern" />
      <div className="hero-glow hero-glow-lavender" />
      <div className="hero-glow hero-glow-lime" />
    </div>
  );
}
