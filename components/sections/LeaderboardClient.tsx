"use client";

import { useState } from "react";
import Link from "next/link";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import type { EplEntry, LeaderboardEntry } from "@/lib/types";

interface LeaderboardClientProps {
  fellows: LeaderboardEntry[];
  epl: EplEntry[];
}

export function LeaderboardClient({ fellows, epl }: LeaderboardClientProps) {
  const [view, setView] = useState<"fellows" | "epl">("fellows");

  return (
    <>
      <div className="switch-wrap" style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
        <div className="tabs" role="tablist">
          <button
            type="button"
            className={`tab${view === "fellows" ? " active" : ""}`}
            role="tab"
            aria-selected={view === "fellows"}
            onClick={() => setView("fellows")}
          >
            Individual Fellows
          </button>
          <button
            type="button"
            className={`tab${view === "epl" ? " active" : ""}`}
            role="tab"
            aria-selected={view === "epl"}
            onClick={() => setView("epl")}
          >
            College Premier League (EPL)
          </button>
        </div>
      </div>

      {view === "fellows" ? (
        <ScrollReveal immediate distance={24}>
          <section className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Fellow</th>
                <th>College</th>
                <th>Verified Points</th>
                <th>Tier</th>
                <th>Impact</th>
                <th>Credential</th>
              </tr>
            </thead>
            <tbody>
              {fellows.length ? (
                fellows.map((f) => (
                  <tr key={f.code}>
                    <td>
                      <span
                        style={{
                          fontFamily: "var(--font-display)",
                          fontWeight: 700,
                          fontSize: "1.05rem",
                          color: f.rank === 1 ? "var(--lime)" : f.rank === 2 ? "var(--lavender)" : f.rank === 3 ? "var(--gold)" : undefined
                        }}
                      >
                        #{f.rank}
                      </span>
                    </td>
                    <td>
                      <strong>{f.full_name}</strong>
                      <small>
                        <code>{f.code}</code> &middot; {f.track}
                      </small>
                    </td>
                    <td>
                      {f.college}
                      <small>{f.city}</small>
                    </td>
                    <td>
                      <strong className="text-lime">{f.total_points.toLocaleString("en-IN")}</strong>
                    </td>
                    <td>
                      <span className={`tier-chip t-${f.tier}`}>{f.tier_label}</span>
                    </td>
                    <td>
                      <small>
                        {f.attendees_driven} attendees &middot; {f.startups_scouted} startups &middot; {f.mous_signed} MoUs
                      </small>
                    </td>
                    <td>
                      <Link className="btn btn-ghost btn-sm" href={`/verify/${encodeURIComponent(f.code)}`}>
                        View Dossier →
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="muted" style={{ textAlign: "center", padding: 28 }}>
                    No fellows ranked yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
        </ScrollReveal>
      ) : (
        <section className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>College</th>
                <th>City</th>
                <th>Tier</th>
                <th>Fellows</th>
                <th>Startups</th>
                <th>MoUs</th>
                <th>Total EPL Points</th>
              </tr>
            </thead>
            <tbody>
              {epl.length ? (
                epl.map((c) => (
                  <tr key={c.college}>
                    <td>
                      <span
                        style={{
                          fontFamily: "var(--font-display)",
                          fontWeight: 700,
                          fontSize: "1.05rem",
                          color: c.rank === 1 ? "var(--lime)" : c.rank === 2 ? "var(--lavender)" : c.rank === 3 ? "var(--gold)" : undefined
                        }}
                      >
                        #{c.rank}
                      </span>
                    </td>
                    <td><strong>{c.college}</strong></td>
                    <td>{c.city}</td>
                    <td><span className="tier-chip">Tier {c.college_tier}</span></td>
                    <td>{c.fellows}</td>
                    <td>{c.startups_scouted}</td>
                    <td>{c.mous_signed}</td>
                    <td><strong className="text-lavender">{c.total_points.toLocaleString("en-IN")} pts</strong></td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="muted" style={{ textAlign: "center", padding: 28 }}>
                    No colleges ranked yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
