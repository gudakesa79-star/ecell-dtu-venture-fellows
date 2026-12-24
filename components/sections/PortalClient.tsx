"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import {
  OFFICIAL_TASK_CARDS,
  POINT_RULES,
  POINT_RULE_MAP,
  SITE,
  TIERS,
  type PointActivityRule
} from "@/content/site";
import type { FellowWithMetrics, TaskSubmissionRecord } from "@/lib/types";

const DEMO_EMAIL = "aarav.sharma@srcc.du.ac.in";
const DEMO_CODE = "EVF-2047";

function getNextTierText(points: number): string {
  if (points >= 900) return "Top Elite Tier Unlocked!";
  if (points >= 550) return `${900 - points} pts to Elite`;
  if (points >= 300) return `${550 - points} pts to Gold`;
  if (points >= 100) return `${300 - points} pts to Silver`;
  return `${100 - points} pts to Bronze`;
}

export function PortalClient() {
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [fellow, setFellow] = useState<FellowWithMetrics | null>(null);
  const [rules, setRules] = useState<Record<string, PointActivityRule>>(POINT_RULE_MAP);
  const [submissions, setSubmissions] = useState<TaskSubmissionRecord[]>([]);
  const [activeTab, setActiveTab] = useState<"tasks" | "submissions" | "ledger" | "perks">("tasks");

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Copy states
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Task submission state
  const [tActivity, setTActivity] = useState("free_event_attended");
  const [tQty, setTQty] = useState(1);
  const [tMonth, setTMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [tProofUrl, setTProofUrl] = useState("");
  const [tEventTag, setTEventTag] = useState("");
  const [tProofNote, setTProofNote] = useState("");
  const [tError, setTError] = useState("");
  const [tSuccess, setTSuccess] = useState("");
  const [tSubmitting, setTSubmitting] = useState(false);

  const proofUrlRef = useRef<HTMLInputElement>(null);
  const submitCardRef = useRef<HTMLElement>(null);

  async function loadMe(): Promise<boolean> {
    const res = await fetch("/api/fellow/me", { credentials: "same-origin" });
    if (res.status === 401) {
      setFellow(null);
      return false;
    }
    if (!res.ok) return false;
    const data = (await res.json()) as {
      fellow: FellowWithMetrics;
      rules: Record<string, PointActivityRule>;
      submissions: TaskSubmissionRecord[];
    };
    setFellow(data.fellow);
    setRules(data.rules || POINT_RULE_MAP);
    setSubmissions(data.submissions || []);
    return true;
  }

  useEffect(() => {
    loadMe().finally(() => setCheckedAuth(true));
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/fellow/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail.trim().toLowerCase(), code: loginCode.trim().toUpperCase() })
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setLoginError(data.error || "Invalid email or EVF-XXXX code.");
        return;
      }
      await loadMe();
    } catch {
      setLoginError("Could not reach the authentication server.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/fellow/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
    setFellow(null);
    setSubmissions([]);
  }

  async function handleCopy(text: string, type: "code" | "link") {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
    if (type === "code") {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1400);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1400);
    }
  }

  async function handleTaskSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTError("");
    setTSuccess("");
    if (!tProofNote.trim()) {
      setTError("Please add a short proof summary.");
      return;
    }
    setTSubmitting(true);
    try {
      const res = await fetch("/api/fellow/tasks", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activityType: tActivity,
          quantity: tQty,
          awardedMonth: tMonth,
          eventTag: tEventTag.trim(),
          proofUrl: tProofUrl.trim(),
          proofNote: tProofNote.trim()
        })
      });
      const data = (await res.json().catch(() => ({}))) as { submission?: TaskSubmissionRecord; error?: string };
      if (!res.ok || !data.submission) {
        setTError(data.error || "Could not submit task.");
        return;
      }
      setSubmissions((prev) => [data.submission!, ...prev]);
      setTProofUrl("");
      setTEventTag("");
      setTProofNote("");
      setTQty(1);
      setTSuccess(`✓ Submitted (${data.submission.ref_id})! Sent to E-Cell DTU Core for verification.`);
    } catch {
      setTError("Network error while submitting task.");
    } finally {
      setTSubmitting(false);
    }
  }

  if (!checkedAuth) {
    return (
      <main id="main-content" className="login-screen">
        <p className="muted">Checking session...</p>
      </main>
    );
  }

  if (!fellow) {
    return (
      <main id="main-content" className="login-screen">
        <ScrollReveal immediate distance={24}>
          <div className="login-card">
          <Image src="/assets/ecell-logo-white.png" alt={SITE.brand} width={68} height={34} className="login-logo" />
          <span className="mono-tag">CAMPUS AMBASSADOR PORTAL</span>
          <h1>Venture Fellow Login</h1>
          <p className="muted">
            Sign in with your registered email and unique attribution code (<code>EVF-XXXX</code>) to view tasks, track progress, and submit proof of work.
          </p>

          <form onSubmit={handleLogin}>
            <div className="login-field">
              <label htmlFor="loginEmail">Registered Email</label>
              <input id="loginEmail" type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder={DEMO_EMAIL} required autoComplete="email" />
            </div>
            <div className="login-field">
              <label htmlFor="loginCode">Fellow Code (EVF-XXXX)</label>
              <input id="loginCode" type="text" value={loginCode} onChange={(e) => setLoginCode(e.target.value)} placeholder={DEMO_CODE} required autoComplete="off" />
            </div>
            <div className="error-msg" role="alert">{loginError}</div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loggingIn}>
              {loggingIn ? "Signing In..." : "Sign In to Portal →"}
            </button>
          </form>

          <div className="demo-box">
            <span>Want to preview the portal?</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setLoginEmail(DEMO_EMAIL);
                setLoginCode(DEMO_CODE);
              }}
            >
              Use Demo Fellow ({DEMO_CODE})
            </button>
          </div>

          <p className="login-hint">
            Not a Fellow yet? <Link href="/">Apply in 4 minutes →</Link>
          </p>
          <Link href="/" className="back-link">← Back to public landing page</Link>
        </div>
        </ScrollReveal>
      </main>
    );
  }

  const refUrl = `${SITE.website}?ref=${encodeURIComponent(fellow.code)}`;
  const pct = Math.min(100, Math.max(4, Math.round((fellow.total_points / 900) * 100)));
  const pendingCount = submissions.filter((s) => s.status === "pending").length;
  const activeRule = rules[tActivity];

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand">
            <Link href="/" className="brand-link">
              <Image src="/assets/ecell-logo-white.png" alt={SITE.brand} width={56} height={28} className="nav-logo" />
            </Link>
            <span className="divider" />
            <span className="mono-tag">FELLOW PORTAL</span>
          </div>
          <nav className="topbar-links" aria-label="Portal navigation">
            <Link href="/">Home</Link>
            <Link href="/leaderboard">Leaderboard</Link>
            <Link href={`/verify/${encodeURIComponent(fellow.code)}`}>My Dossier ↗</Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>Sign Out</button>
          </nav>
        </div>
      </header>

      <main id="main-content" className="container">
        <section className="portal-hero">
          <div>
            <span className="mono-tag">{fellow.track.toUpperCase()} &middot; {fellow.code}</span>
            <h1>Welcome back, {fellow.full_name.split(" ")[0]}</h1>
            <p className="muted">{fellow.college} &middot; {fellow.city} &middot; {fellow.email}</p>
          </div>
          <div className="ref-card">
            <div className="ref-row">
              <div>
                <span className="kpi-label">YOUR ATTRIBUTION CODE</span>
                <strong className="ref-code">{fellow.code}</strong>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleCopy(fellow.code, "code")}>
                {copiedCode ? "Copied!" : "Copy Code"}
              </button>
            </div>
            <div className="ref-row ref-link-row">
              <span className="ref-link-text">{refUrl.replace("https://", "")}</span>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleCopy(refUrl, "link")}>
                {copiedLink ? "Copied!" : "Copy Link"}
              </button>
            </div>
          </div>
        </section>

        <section className="progress-card">
          <div className="prog-top">
            <div>
              <span className={`tier-chip t-${fellow.tier}`}>{fellow.tier_label}</span>
              <h2>{fellow.total_points.toLocaleString("en-IN")} Verified Points</h2>
            </div>
            <span className="prog-next">{getNextTierText(fellow.total_points)}</span>
          </div>
          <div className="bar-track prog-track">
            <div className="bar-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="prog-milestones">
            <span>Bronze (100)</span>
            <span>Silver (300)</span>
            <span>Gold (550)</span>
            <span>Elite (900+)</span>
          </div>
        </section>

        <section className="kpi-grid">
          <div className="kpi-card"><span className="kpi-label">Attendees Driven</span><strong className="kpi-val">{fellow.attendees_driven}</strong><span className="kpi-sub">Verified check-ins &amp; teams</span></div>
          <div className="kpi-card"><span className="kpi-label">Startups Scouted</span><strong className="kpi-val text-lavender">{fellow.startups_scouted}</strong><span className="kpi-sub">Accepted Directory entries</span></div>
          <div className="kpi-card"><span className="kpi-label">Society MoUs</span><strong className="kpi-val text-lime">{fellow.mous_signed}</strong><span className="kpi-sub">Signed partner MoUs</span></div>
          <div className="kpi-card"><span className="kpi-label">Pending Submissions</span><strong className="kpi-val">{pendingCount}</strong><span className="kpi-sub">Awaiting Core verification</span></div>
        </section>

        <div className="toolbar">
          <div className="tabs" role="tablist">
            <button type="button" className={`tab${activeTab === "tasks" ? " active" : ""}`} role="tab" onClick={() => setActiveTab("tasks")}>Tasks &amp; Submit</button>
            <button type="button" className={`tab${activeTab === "submissions" ? " active" : ""}`} role="tab" onClick={() => setActiveTab("submissions")}>My Submissions ({submissions.length})</button>
            <button type="button" className={`tab${activeTab === "ledger" ? " active" : ""}`} role="tab" onClick={() => setActiveTab("ledger")}>Verified Ledger</button>
            <button type="button" className={`tab${activeTab === "perks" ? " active" : ""}`} role="tab" onClick={() => setActiveTab("perks")}>Tier Perks</button>
          </div>
          <Link className="btn btn-primary btn-sm" href={`/verify/${encodeURIComponent(fellow.code)}`}>Open Impact Dossier ↗</Link>
        </div>

        {activeTab === "tasks" && (
          <section className="panel">
            <div className="portal-tasks-layout">
              <div className="task-board">
                {OFFICIAL_TASK_CARDS.map((t) => (
                  <article key={t.activity} className="task-card">
                    <div className="task-card-top">
                      <span className={`badge ${t.badgeTone === "cyan" ? "b-shortlisted" : t.badgeTone === "gold" ? "b-contacted" : "b-approved"}`}>{t.tag}</span>
                      <span className="task-pts">{t.ptsLabel}</span>
                    </div>
                    <h3>{t.title}</h3>
                    <p>{t.description}</p>
                    <div className="task-card-foot">
                      <small>{t.cadence}</small>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          setTActivity(t.activity);
                          submitCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                          proofUrlRef.current?.focus();
                        }}
                      >
                        Submit Proof →
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <aside className="submit-card" ref={submitCardRef}>
                <span className="mono-tag">PROOF OF WORK</span>
                <h3>Submit a Completed Task</h3>
                <p className="muted">Every submission goes to E-Cell DTU Core for verification. Anti-fraud monthly &amp; tenure caps apply automatically.</p>

                <form onSubmit={handleTaskSubmit}>
                  <label>Task / Activity *
                    <select value={tActivity} onChange={(e) => setTActivity(e.target.value)} required>
                      {POINT_RULES.map((r) => (
                        <option key={r.key} value={r.key}>{r.label} (+{r.points} pts)</option>
                      ))}
                    </select>
                  </label>
                  <p className="rule-desc">{activeRule?.description ?? ""}</p>

                  <div className="form-row">
                    <label>Quantity *
                      <input type="number" min={1} max={50} value={tQty} onChange={(e) => setTQty(Number(e.target.value) || 1)} required />
                    </label>
                    <label>Month *
                      <input type="month" value={tMonth} onChange={(e) => setTMonth(e.target.value)} required />
                    </label>
                  </div>

                  <label>Proof Link (Post / Drive / Photo / Sheet URL)
                    <input ref={proofUrlRef} type="url" value={tProofUrl} onChange={(e) => setTProofUrl(e.target.value)} placeholder="https://linkedin.com/posts/... or Drive link" />
                  </label>

                  <label>Event / Campaign Tag (optional)
                    <input type="text" value={tEventTag} onChange={(e) => setTEventTag(e.target.value)} placeholder="e.g. esummit-27, blueprints" />
                  </label>

                  <label>Short Proof Summary *
                    <textarea rows={3} value={tProofNote} onChange={(e) => setTProofNote(e.target.value)} placeholder="Briefly describe what you completed, attendee count, or founder name." required />
                  </label>

                  <div className="error-msg" role="alert">{tError}</div>
                  <div className="success-msg" role="status">{tSuccess}</div>
                  <button type="submit" className="btn btn-primary btn-block" disabled={tSubmitting}>
                    {tSubmitting ? "Submitting..." : "Submit Proof for Review →"}
                  </button>
                </form>
              </aside>
            </div>
          </section>
        )}

        {activeTab === "submissions" && (
          <section className="panel">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Ref</th><th>Task</th><th>Qty / Month</th><th>Proof</th><th>Status</th><th>Feedback / Pts</th></tr>
                </thead>
                <tbody>
                  {submissions.length ? (
                    submissions.map((s) => (
                      <tr key={s.ref_id}>
                        <td><code>{s.ref_id}</code></td>
                        <td>
                          <strong>{rules[s.activity_type]?.label ?? s.activity_type}</strong>
                          {s.event_tag && <small>#{s.event_tag}</small>}
                        </td>
                        <td>{s.quantity}x<small>{s.awarded_month}</small></td>
                        <td>
                          {s.proof_url && <a className="proof-link" href={s.proof_url} target="_blank" rel="noopener noreferrer">Open Proof ↗</a>}
                          <small>{s.proof_note}</small>
                        </td>
                        <td><span className={`badge ${s.status === "approved" ? "b-approved" : s.status === "rejected" ? "b-rejected" : "b-contacted"}`}>{s.status}</span></td>
                        <td>
                          {s.status === "approved" ? (
                            <><strong className="text-lime">+{s.points_awarded} pts</strong><small>{s.reviewer_note || "Verified"}</small></>
                          ) : s.status === "rejected" ? (
                            <small style={{ color: "var(--danger)" }}>{s.reviewer_note || "Needs revision"}</small>
                          ) : (
                            <small>Pending review</small>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={6} className="muted" style={{ textAlign: "center", padding: 28 }}>No task submissions yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "ledger" && (
          <section className="panel">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Activity</th><th>Verification Note</th><th>Month</th><th>Qty</th><th>Points</th></tr>
                </thead>
                <tbody>
                  {fellow.events.length ? (
                    fellow.events.map((ev) => (
                      <tr key={ev.id}>
                        <td><strong>{rules[ev.activity_type]?.label ?? ev.activity_type}</strong></td>
                        <td>{ev.proof_note || "Verified by E-Cell DTU Core"}</td>
                        <td>{ev.awarded_month}</td>
                        <td>{ev.quantity}</td>
                        <td><strong className="text-lime">+{ev.points}</strong></td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={5} className="muted" style={{ textAlign: "center", padding: 28 }}>No verified points yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "perks" && (
          <section className="panel">
            <div className="perks-grid">
              {TIERS.map((t) => {
                const unlocked = fellow.total_points >= t.min;
                return (
                  <div key={t.key} className={`perk-tier-card${unlocked ? " unlocked" : ""}`}>
                    <div className="perk-tier-head">
                      <h3>{t.name.split(" ")[0]}</h3>
                      <span className={`badge ${unlocked ? "b-approved" : "b-submitted"}`}>{unlocked ? "Unlocked ✓" : `${t.min}+ pts`}</span>
                    </div>
                    <ul className="perk-list">
                      {t.perks.map((p) => <li key={p}>{p}</li>)}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
