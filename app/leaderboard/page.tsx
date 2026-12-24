import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import "@/app/styles/console.css";
import { getLeaderboardData } from "@/lib/db";
import { LeaderboardClient } from "@/components/sections/LeaderboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live Leaderboard & College EPL",
  description: "Real-time Venture Fellows rankings and Inter-College Entrepreneurship Premier League."
};

export default function LeaderboardPage() {
  const { fellows, epl } = getLeaderboardData();

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand">
            <Link href="/" className="brand-link">
              <Image src="/assets/ecell-logo-white.png" alt="E-Cell DTU" width={56} height={28} className="nav-logo" />
            </Link>
            <span className="divider" />
            <span className="mono-tag">LEADERBOARD</span>
          </div>
          <nav className="topbar-links" aria-label="Leaderboard navigation">
            <Link href="/">← Back to Program</Link>
            <Link href="/portal">Login</Link>
            <Link href="/admin">Admin Portal</Link>
          </nav>
        </div>
      </header>

      <main id="main-content" className="container">
        <section style={{ padding: "48px 0 24px", textAlign: "center" }}>
          <span className="mono-tag">LIVE FROM SQLITE &middot; COHORT 2026&ndash;27</span>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(2rem, 4vw, 3.1rem)", margin: "10px 0", letterSpacing: "-0.03em" }}>
            National Fellows &amp; <span className="text-lavender">College EPL</span><span className="text-lime">.</span>
          </h1>
          <p className="muted">
            Rankings powered by verified check-ins, submitted decks, scouted startups, and signed MoUs.
          </p>
        </section>

        <LeaderboardClient fellows={fellows} epl={epl} />
      </main>
    </>
  );
}
