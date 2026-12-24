"use client";

import { useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, SplitText, useGSAP } from "@/lib/gsap";

interface SplitTextRevealProps {
  text?: string;
  children?: ReactNode;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  variant?: "lines" | "words" | "chars";
  immediate?: boolean;
  delay?: number;
}

/**
 * GSAP SplitText reveal for headings & key statements.
 * Preserves full text in `aria-label` so screen readers read naturally.
 * Disabled under prefers-reduced-motion: reduce and fully reverted on unmount.
 */
export function SplitTextReveal({
  text,
  children,
  as: Tag = "h2",
  className,
  variant = "words",
  immediate = false,
  delay = 0
}: SplitTextRevealProps) {
  const textRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const el = textRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const splitType =
          variant === "chars" ? "chars,words" : variant === "lines" ? "lines" : "lines,words";
        const split = SplitText.create(el, {
          type: splitType,
          mask: "lines"
        });

        const targets =
          variant === "chars" ? split.chars : variant === "lines" ? split.lines : split.words;

        // Hide split nodes from screen readers while parent keeps aria-label
        for (const node of targets) {
          node.setAttribute("aria-hidden", "true");
        }

        gsap.from(targets, {
          yPercent: 105,
          opacity: 0,
          duration: variant === "chars" ? MOTION_TOKENS.duration.hero : MOTION_TOKENS.duration.reveal,
          stagger: variant === "chars" ? 0.018 : MOTION_TOKENS.stagger,
          delay,
          ease: MOTION_TOKENS.ease.entrance,
          clearProps: "transform,opacity",
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: el,
                start: "top 88%",
                once: true
              }
        });

        return () => {
          split.revert();
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: textRef, dependencies: [text, variant, immediate, delay] }
  );

  return (
    <Tag
      ref={(node) => {
        textRef.current = node;
      }}
      className={className}
      aria-label={text}
    >
      {children ?? text}
    </Tag>
  );
}
