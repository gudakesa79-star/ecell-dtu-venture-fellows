import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import "@/app/styles/verify.css";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { POINT_RULE_MAP, SITE } from "@/content/site";
import { getDb, getFellowWithMetrics } from "@/lib/db";
import { PrintButton } from "@/components/ui/PrintButton";
import type { FellowRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verified Impact Dossier",
  description: "Official E-Cell DTU Venture Fellows recruiter-ready proof-of-work dossier."
};

export default async function VerifyDossierPage({
  params
}: {
  params: Promise<{ code: string }>;
}) {
  const { code: rawCode } = await params;
  const code = decodeURIComponent(rawCode).trim().toUpperCase();
  const row = getDb()
    .prepare("SELECT * FROM fellows WHERE UPPER(code) = ? AND active = 1")
    .get(code) as unknown as FellowRecord | undefined;

  if (!row) {
    return (
      <main id="main-content" className="verify-page">
        <div className="verify-actions">
          <div>
            <Link href="/leaderboard">← Live Leaderboard</Link> &nbsp;&middot;&nbsp;
            <Link href="/">E-Cell DTU Home</Link>
          </div>
        </div>
        <div className="verify-not-found">
          <h1>Credential Not Found</h1>
          <p>No verified Fellow found for code &ldquo;{code}&rdquo;.</p>
          <Link href="/leaderboard">Browse Verified Fellows →</Link>
        </div>
      </main>
    );
  }

  const data = getFellowWithMetrics(row);

  return (
    <main id="main-content" className="verify-page">
      <div className="verify-actions">
        <div>
          <Link href="/leaderboard">← Live Leaderboard</Link> &nbsp;&middot;&nbsp;
          <Link href="/">E-Cell DTU Home</Link>
        </div>
        <PrintButton />
      </div>

      <ScrollReveal immediate distance={24}>
        <article className="verify-sheet">
        <div className="verify-head">
          <div className="verify-brand">
            <Image src="/assets/ecell-logo-dark.png" alt={SITE.brand} width={48} height={48} />
            <div>
              <div className="verify-org">ENTREPRENEURSHIP CELL DTU</div>
              <div className="verify-doc-title">Verified Impact Dossier &rsquo;27</div>
            </div>
          </div>
          <span className="verify-pill">✓ {data.tier_label}</span>
        </div>

        <div className="verify-person">
          <div>
            <h1>{data.full_name}</h1>
            <p>{data.college} &middot; {data.city} &middot; {data.track}</p>
          </div>
          <div className="verify-code-box">ID: <strong>{data.code}</strong></div>
        </div>

        <div className="verify-metrics">
          <div className="verify-metric"><strong>{data.total_points.toLocaleString("en-IN")}</strong><span>Verified Points</span></div>
          <div className="verify-metric"><strong>{data.attendees_driven}</strong><span>Attendees Driven</span></div>
          <div className="verify-metric"><strong>{data.startups_scouted}</strong><span>Startups Scouted</span></div>
          <div className="verify-metric"><strong>{data.mous_signed}</strong><span>Society MoUs</span></div>
        </div>

        <h2>Verified Proof-of-Work Ledger</h2>
        <table>
          <thead>
            <tr><th>Activity</th><th>Verification Note</th><th>Month</th><th>Pts</th></tr>
          </thead>
          <tbody>
            {data.events.length ? (
              data.events.map((ev) => (
                <tr key={ev.id}>
                  <td>{POINT_RULE_MAP[ev.activity_type]?.label ?? ev.activity_type}</td>
                  <td>{ev.proof_note || "Verified by E-Cell DTU Core"}</td>
                  <td>{ev.awarded_month}</td>
                  <td className="verify-pts">+{ev.points}</td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={4}>No point entries logged yet.</td></tr>
            )}
          </tbody>
        </table>

        <div className="verify-foot">
          <div>
            <div className="verify-sign-line" />
            <small>Verified by Entrepreneurship Cell DTU &middot; {SITE.websiteDisplay}</small>
          </div>
          <small>VERIFIED ONLINE ✓</small>
        </div>
      </article>
      </ScrollReveal>
    </main>
  );
}
