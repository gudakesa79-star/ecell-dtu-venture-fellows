"use client";

import { useRef } from "react";
import { ensureGsapRegistered, gsap, useGSAP } from "@/lib/gsap";

/** Counts the numeric part of a stat (e.g. "₹15Cr") up once it scrolls into view. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    ensureGsapRegistered();
    const el = ref.current;
    const match = value.match(/^(\D*)(\d+)(\D*)$/);
    if (!el || !match) return;
    const [, prefix, digits, suffix] = match;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const counter = { n: 0 };
      gsap.to(counter, {
        n: Number(digits),
        duration: 1.8,
        delay: 0.4,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 95%", once: true },
        onUpdate: () => {
          el.textContent = `${prefix}${Math.round(counter.n)}${suffix}`;
        }
      });
      return () => {
        el.textContent = value;
      };
    });
    return () => mm.revert();
  }, [value]);

  return <span ref={ref}>{value}</span>;
}
