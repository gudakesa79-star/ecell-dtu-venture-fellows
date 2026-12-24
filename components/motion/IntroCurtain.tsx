"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/content/site";

const SEEN_KEY = "evf_intro_seen";

/** Once-per-session cloud curtain. Pure CSS animation, never blocks input. */
export function IntroCurtain() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.sessionStorage.getItem(SEEN_KEY)) {
      setDone(true);
      return;
    }
    const id = window.setTimeout(() => {
      window.sessionStorage.setItem(SEEN_KEY, "1");
      setDone(true);
    }, 2000);
    return () => window.clearTimeout(id);
  }, []);

  if (done) return null;

  return (
    <div className="intro-curtain" aria-hidden="true">
      <div className="intro-half intro-top" />
      <div className="intro-half intro-bottom" />
      <div className="intro-mark">
        <span className="intro-ring" />
        <span className="intro-word">Renaissance</span>
        <span className="intro-sub">{SITE.summitName}</span>
      </div>
    </div>
  );
}
