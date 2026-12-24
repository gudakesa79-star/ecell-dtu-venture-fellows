"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

let registered = false;

/** Register GSAP plugins once in client runtime. */
export function ensureGsapRegistered(): void {
  if (typeof window === "undefined" || registered) return;
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  registered = true;
}

/** Motion tokens aligned with docs/MOTION.md. */
export const MOTION_TOKENS = {
  duration: {
    hover: 0.18,
    reveal: 0.5,
    hero: 0.9,
    transition: 0.4
  },
  ease: {
    entrance: "power3.out",
    transition: "power2.inOut",
    scrub: "none"
  },
  stagger: 0.06,
  distance: {
    sm: 24,
    md: 36,
    lg: 56
  },
  breakpointMobile: 767
} as const;

/** Refresh ScrollTrigger after fonts and images settle to prevent stale trigger positions. */
export function refreshScrollTriggersAfterMedia(): () => void {
  if (typeof window === "undefined") return () => {};
  ensureGsapRegistered();

  let cancelled = false;
  const doRefresh = () => {
    if (!cancelled) ScrollTrigger.refresh();
  };

  if (document.fonts?.ready) {
    void document.fonts.ready.then(doRefresh);
  }

  const pendingImages = Array.from(document.images).filter((img) => !img.complete);
  for (const img of pendingImages) {
    img.addEventListener("load", doRefresh, { once: true });
    img.addEventListener("error", doRefresh, { once: true });
  }

  return () => {
    cancelled = true;
    for (const img of pendingImages) {
      img.removeEventListener("load", doRefresh);
      img.removeEventListener("error", doRefresh);
    }
  };
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
