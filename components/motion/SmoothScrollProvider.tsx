"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import Lenis from "lenis";
import {
  ensureGsapRegistered,
  gsap,
  MOTION_TOKENS,
  refreshScrollTriggersAfterMedia,
  ScrollTrigger
} from "@/lib/gsap";

export interface MotionPreferences {
  reducedMotion: boolean;
  isMobile: boolean;
  canPin: boolean;
  canParallax: boolean;
  lenisActive: boolean;
}

const DEFAULT_PREFS: MotionPreferences = {
  reducedMotion: false,
  isMobile: false,
  canPin: false,
  canParallax: false,
  lenisActive: false
};

const MotionPreferencesContext = createContext<MotionPreferences>(DEFAULT_PREFS);

export function useMotionPreferences(): MotionPreferences {
  return useContext(MotionPreferencesContext);
}

interface SmoothScrollProviderProps {
  children: ReactNode;
}

/**
 * Single scroll loop: Lenis driven by the GSAP ticker, ScrollTrigger synced from it.
 * Disabled below 768 px and when prefers-reduced-motion: reduce is active.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [lenisActive, setLenisActive] = useState(false);

  useEffect(() => {
    ensureGsapRegistered();

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia(`(max-width: ${MOTION_TOKENS.breakpointMobile}px)`);

    const syncFlags = () => {
      setReducedMotion(reducedQuery.matches);
      setIsMobile(mobileQuery.matches);
    };

    syncFlags();
    reducedQuery.addEventListener("change", syncFlags);
    mobileQuery.addEventListener("change", syncFlags);

    return () => {
      reducedQuery.removeEventListener("change", syncFlags);
      mobileQuery.removeEventListener("change", syncFlags);
    };
  }, []);

  useEffect(() => {
    ensureGsapRegistered();
    const stopMediaRefresh = refreshScrollTriggersAfterMedia();

    if (reducedMotion || isMobile) {
      setLenisActive(false);
      return () => {
        stopMediaRefresh();
      };
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenisActive(true);
    ScrollTrigger.refresh();

    return () => {
      stopMediaRefresh();
      gsap.ticker.remove(tick);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      setLenisActive(false);
    };
  }, [reducedMotion, isMobile]);

  const value = useMemo<MotionPreferences>(
    () => ({
      reducedMotion,
      isMobile,
      canPin: !reducedMotion && !isMobile,
      canParallax: !reducedMotion && !isMobile,
      lenisActive
    }),
    [reducedMotion, isMobile, lenisActive]
  );

  return (
    <MotionPreferencesContext.Provider value={value}>
      {children}
    </MotionPreferencesContext.Provider>
  );
}
