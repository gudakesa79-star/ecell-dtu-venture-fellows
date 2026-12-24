"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";

const CARDS =
  ".resp-card, .reward-card, .compare-card, .step-card, .stat-card, .init-card, .guest-card, .sponsor-card, .dossier-card, .event-pill";
const INTERACTIVE = "a, button, input, label, select, textarea";

/** Site-wide pointer and scroll effects: progress bar, cursor halo, card tilt and light, active nav. */
export function EliteEffects() {
  const barRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    let timer = 0;
    let height = document.body.scrollHeight;

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    const resize = new ResizeObserver(() => {
      if (document.body.scrollHeight === height) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        height = document.body.scrollHeight;
        ScrollTrigger.refresh();
        onScroll();
      }, 250);
    });
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const link = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
          if (entry.isIntersecting) link?.setAttribute("aria-current", "location");
          else link?.removeAttribute("aria-current");
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("main section[id]").forEach((el) => spy.observe(el));

    onScroll();
    resize.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      resize.disconnect();
      spy.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const halo = haloRef.current;
    const target = { x: -100, y: -100 };
    const current = { ...target };
    let frame = 0;
    let card: HTMLElement | null = null;

    const follow = () => {
      current.x += (target.x - current.x) * 0.18;
      current.y += (target.y - current.y) * 0.18;
      if (halo) halo.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      const settled = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) < 0.2;
      frame = settled ? 0 : requestAnimationFrame(follow);
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!frame) frame = requestAnimationFrame(follow);

      const node = e.target instanceof Element ? e.target : null;
      halo?.classList.toggle("is-active", Boolean(node?.closest(INTERACTIVE)));
      halo?.classList.add("is-visible");

      const next = node?.closest<HTMLElement>(CARDS) ?? null;
      if (card && card !== next) card.style.rotate = "";
      card = next;
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const strength = Math.hypot(px, py);
      card.style.setProperty("--mx", `${(px + 0.5) * 100}%`);
      card.style.setProperty("--my", `${(py + 0.5) * 100}%`);
      card.style.rotate = strength ? `${-py / strength} ${px / strength} 0 ${strength * 9}deg` : "";
    };

    const onLeave = () => {
      halo?.classList.remove("is-visible");
      if (card) card.style.rotate = "";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div ref={barRef} className="scroll-progress" aria-hidden="true" />
      <div ref={haloRef} className="cursor-halo" aria-hidden="true" />
      <div className="grain-overlay" aria-hidden="true" />
    </>
  );
}
