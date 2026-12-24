"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/content/site";

interface TimeLeft {
  days: string;
  hours: string;
  mins: string;
  secs: string;
}

const TARGET_MS = new Date(SITE.countdownIso).getTime();

function computeTimeLeft(): TimeLeft {
  const diff = Math.max(0, TARGET_MS - Date.now());
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    days: pad(Math.floor(diff / 86400000)),
    hours: pad(Math.floor((diff % 86400000) / 3600000)),
    mins: pad(Math.floor((diff % 3600000) / 60000)),
    secs: pad(Math.floor((diff % 60000) / 1000))
  };
}

export function CountdownBar() {
  const [time, setTime] = useState<TimeLeft>({ days: "--", hours: "--", mins: "--", secs: "--" });

  useEffect(() => {
    setTime(computeTimeLeft());
    const id = window.setInterval(() => setTime(computeTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="countdown-bar" aria-label="Countdown to E-Summit 2027">
      <span className="cd-label">E-SUMMIT &rsquo;27 IN</span>
      <div className="cd-units">
        <div className="cd-unit"><strong>{time.days}</strong><span>DAYS</span></div>
        <span className="cd-sep">:</span>
        <div className="cd-unit"><strong>{time.hours}</strong><span>HRS</span></div>
        <span className="cd-sep">:</span>
        <div className="cd-unit"><strong>{time.mins}</strong><span>MIN</span></div>
        <span className="cd-sep">:</span>
        <div className="cd-unit"><strong>{time.secs}</strong><span>SEC</span></div>
      </div>
    </div>
  );
}
