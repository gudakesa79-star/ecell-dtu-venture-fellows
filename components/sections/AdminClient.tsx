"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { POINT_RULE_MAP, SITE, type PointActivityRule } from "@/content/site";
import type {
  ApplicationRecord,
  FellowWithMetrics,
  MouRequestRecord,
  TaskSubmissionRecord
} from "@/lib/types";

interface OverviewData {
  totalSeats: number;
  totalApplications: number;
  activeFellows: number;
  totalPointsIssued: number;
  newMouInquiries: number;
  pendingTasks: number;
  byStatus: Record<string, number>;
  byCollegeTier: Record<string, number>;
}

export function AdminClient() {
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [tab, setTab] = useState<"applications" | "tasks" | "fellows" | "mou" | "cohort">("applications");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [rules, setRules] = useState<Record<string, PointActivityRule>>(POINT_RULE_MAP);
  const [apps, setApps] = useState<ApplicationRecord[]>([]);
  const [tasks, setTasks] = useState<TaskSubmissionRecord[]>([]);
  const [fellows, setFellows] = useState<FellowWithMetrics[]>([]);
  const [mous, setMous] = useState<MouRequestRecord[]>([]);
  const [tasksError, setTasksError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [trackFilter, setTrackFilter] = useState("all");

  // Review Modal
  const [reviewApp, setReviewApp] = useState<ApplicationRecord | null>(null);
  const [rvNetwork, setRvNetwork] = useState(0);
  const [rvExecution, setRvExecution] = useState(0);
  const [rvComm, setRvComm] = useState(0);
  const [rvHunger, setRvHunger] = useState(0);
  const [rvStatus, setRvStatus] = useState<ApplicationRecord["status"]>("submitted");
  const [rvTier, setRvTier] = useState<"A" | "B" | "C">("A");
  const [rvNotes, setRvNotes] = useState("");
  const [rvOnboarding, setRvOnboarding] = useState(false);
  const [rvError, setRvError] = useState("");

  // Points Modal
  const [pointsFellow, setPointsFellow] = useState<FellowWithMetrics | null>(null);
  const [ptActivity, setPtActivity] = useState("onboarding_sprint");
  const [ptQty, setPtQty] = useState(1);
  const [ptMonth, setPtMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [ptTag, setPtTag] = useState("");
  const [ptProof, setPtProof] = useState("");
  const [ptError, setPtError] = useState("");
  const [ptSuccess, setPtSuccess] = useState("");

  // MoU local drafts
  const [mouDrafts, setMouDrafts] = useState<Record<number, { status: MouRequestRecord["status"]; notes: string }>>({});
  const [mouSavedId, setMouSavedId] = useState<number | null>(null);

  const loadApplications = useCallback(async (s: string, st: string, tr: string) => {
    const qs = new URLSearchParams({ search: s, status: st, track: tr });
    const res = await fetch(`/api/admin/applications?${qs}`, { credentials: "same-origin" });
    if (res.ok) {
      const d = (await res.json()) as { applications: ApplicationRecord[] };
      setApps(d.applications);
    }
  }, []);

  const loadAll = useCallback(async () => {
    const [ovRes, rRes, tRes, fRes, mRes] = await Promise.all([
      fetch("/api/admin/overview", { credentials: "same-origin" }),
      fetch("/api/admin/points-rules", { credentials: "same-origin" }),
      fetch("/api/admin/tasks", { credentials: "same-origin" }),
      fetch("/api/admin/fellows", { credentials: "same-origin" }),
      fetch("/api/admin/mou", { credentials: "same-origin" })
    ]);
    if (ovRes.ok) setOverview((await ovRes.json()) as OverviewData);
    if (rRes.ok) {
      const d = (await rRes.json()) as { rules: Record<string, PointActivityRule> };
      setRules(d.rules);
    }
    if (tRes.ok) {
      const d = (await tRes.json()) as { tasks: TaskSubmissionRecord[] };
      setTasks(d.tasks);
    }
    if (fRes.ok) {
      const d = (await fRes.json()) as { fellows: FellowWithMetrics[] };
      setFellows(d.fellows);
      setPointsFellow((prev) => (prev ? d.fellows.find((f) => f.id === prev.id) ?? null : null));
    }
    if (mRes.ok) {
      const d = (await mRes.json()) as { requests: MouRequestRecord[] };
      setMous(d.requests);
      const drafts: Record<number, { status: MouRequestRecord["status"]; notes: string }> = {};
      for (const r of d.requests) drafts[r.id] = { status: r.status, notes: r.notes };
      setMouDrafts(drafts);
    }
    await loadApplications(search, statusFilter, trackFilter);
  }, [loadApplications, search, statusFilter, trackFilter]);

  useEffect(() => {
    fetch("/api/admin/me", { credentials: "same-origin" })
      .then((res) => {
        if (res.ok) {
          setAuthed(true);
          return loadAll();
        }
        return undefined;
      })
      .finally(() => setCheckedAuth(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!authed) return;
    loadApplications(search, statusFilter, trackFilter);
  }, [authed, search, statusFilter, trackFilter, loadApplications]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setLoginError(data.error || `Request failed (${res.status})`);
      return;
    }
    setPassword("");
    setAuthed(true);
    await loadAll();
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
    setAuthed(false);
  }

  function openReview(app: ApplicationRecord) {
    setReviewApp(app);
    setRvNetwork(app.score_network);
    setRvExecution(app.score_execution);
    setRvComm(app.score_communication);
    setRvHunger(app.score_hunger);
    setRvStatus(app.status);
    setRvTier(app.college_tier);
    setRvNotes(app.reviewer_notes);
    setRvOnboarding(false);
    setRvError("");
  }

  async function saveReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewApp) return;
    setRvError("");
    const res = await fetch(`/api/admin/applications/${reviewApp.id}`, {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        score_network: rvNetwork,
        score_execution: rvExecution,
        score_communication: rvComm,
        score_hunger: rvHunger,
        status: rvStatus,
        college_tier: rvTier,
        reviewer_notes: rvNotes,
        awardOnboarding: rvOnboarding
      })
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setRvError(data.error || "Failed to save review.");
      return;
    }
    setReviewApp(null);
    await loadAll();
  }

  async function deleteReviewApp() {
    if (!reviewApp || !window.confirm("Delete this application permanently?")) return;
    await fetch(`/api/admin/applications/${reviewApp.id}`, { method: "DELETE", credentials: "same-origin" });
    setReviewApp(null);
    await loadAll();
  }

  async function handleTaskDecision(taskId: number, decision: "approved" | "rejected") {
    setTasksError("");
    const reviewerNote = decision === "rejected"
      ? window.prompt("Reason for rejection (shown to Fellow):") || "Please re-submit with clearer proof."
      : "Verified by E-Cell DTU Core";
    const res = await fetch(`/api/admin/tasks/${taskId}`, {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, reviewerNote })
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setTasksError(data.error || "Could not update task.");
      return;
    }
    await loadAll();
  }

  async function awardFellowPoints(e: React.FormEvent) {
    e.preventDefault();
    if (!pointsFellow) return;
    setPtError("");
    setPtSuccess("");
    const res = await fetch(`/api/admin/fellows/${pointsFellow.id}/points`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activityType: ptActivity,
        quantity: ptQty,
        awardedMonth: ptMonth,
        eventTag: ptTag,
        proofNote: ptProof
      })
    });
    const data = (await res.json().catch(() => ({}))) as { pointsAwarded?: number; error?: string };
    if (!res.ok) {
      setPtError(data.error || "Could not award points.");
      return;
    }
    setPtSuccess(`✓ Awarded +${data.pointsAwarded} verified points!`);
    await loadAll();
  }

  async function revokePoint(eventId: number) {
    await fetch(`/api/admin/points/${eventId}`, { method: "DELETE", credentials: "same-origin" });
    await loadAll();
  }

  async function saveMou(id: number) {
    const draft = mouDrafts[id];
    if (!draft) return;
    await fetch(`/api/admin/mou/${id}`, {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft)
    });
    setMouSavedId(id);
    setTimeout(() => setMouSavedId((prev) => (prev === id ? null : prev)), 1400);
    await loadAll();
  }

  if (!checkedAuth) {
    return <main id="main-content" className="login-screen"><p className="muted">Checking session...</p></main>;
  }

  if (!authed) {
    return (
      <main id="main-content" className="login-screen">
        <ScrollReveal immediate distance={24}>
          <div className="login-card">
          <Image src="/assets/ecell-logo-white.png" alt={SITE.brand} width={68} height={34} className="login-logo" />
          <span className="mono-tag">CORE TEAM PORTAL</span>
          <h1>Venture Fellows Admin</h1>
          <p className="muted">Review applicants on the 100-pt rubric, issue <code>EVF-XXXX</code> codes, and manage verified points with anti-fraud caps.</p>
          <form onSubmit={handleLogin}>
            <label htmlFor="adminPassword">Admin Password</label>
            <input id="adminPassword" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter admin password" required autoComplete="current-password" />
            <div className="error-msg" role="alert">{loginError}</div>
            <button type="submit" className="btn btn-primary btn-block">Sign In →</button>
          </form>
          <p className="login-hint">Configured via <code>ADMIN_PASSWORD</code> environment variable (see <code>.env.example</code>).</p>
          <Link href="/" className="back-link">← Back to public landing page</Link>
        </div>
        </ScrollReveal>
      </main>
    );
  }

  const exportType = tab === "cohort" ? "fellows" : tab === "tasks" ? "points" : tab;
  const totalFellows = Math.max(1, overview?.activeFellows ?? 0);
  const totalApps = Math.max(1, overview?.totalApplications ?? 0);

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand">
            <Link href="/" className="brand-link">
              <Image src="/assets/ecell-logo-white.png" alt={SITE.brand} width={56} height={28} className="nav-logo" />
            </Link>
            <span className="divider" />
            <span className="mono-tag">ADMIN CONSOLE</span>
          </div>
          <nav className="topbar-links" aria-label="Admin navigation">
            <Link href="/">Landing Page</Link>
            <Link href="/portal">Fellow Portal ↗</Link>
            <Link href="/leaderboard">Leaderboard ↗</Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>Sign Out</button>
          </nav>
        </div>
      </header>

      <main id="main-content" className="container">
        <section className="kpi-grid">
          <div className="kpi-card">
            <span className="kpi-label">Applications</span>
            <strong className="kpi-val">{overview?.totalApplications ?? 0}</strong>
            <span className="kpi-sub">{overview?.byStatus.submitted ?? 0} submitted &middot; {overview?.byStatus.shortlisted ?? 0} shortlisted</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Active Fellows</span>
            <strong className="kpi-val text-lime">{overview?.activeFellows ?? 0}</strong>
            <span className="kpi-sub">of {overview?.totalSeats ?? 250} cohort seats</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Verified Points Issued</span>
            <strong className="kpi-val text-lavender">{(overview?.totalPointsIssued ?? 0).toLocaleString("en-IN")}</strong>
            <span className="kpi-sub">Anti-fraud caps enforced</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">New MoU Inquiries</span>
            <strong className="kpi-val">{overview?.newMouInquiries ?? 0}</strong>
            <span className="kpi-sub">Institutional partnerships</span>
          </div>
        </section>

        <div className="toolbar">
          <div className="tabs" role="tablist">
            <button type="button" className={`tab${tab === "applications" ? " active" : ""}`} role="tab" onClick={() => setTab("applications")}>Applicants</button>
            <button type="button" className={`tab${tab === "tasks" ? " active" : ""}`} role="tab" onClick={() => setTab("tasks")}>Task Proofs ({overview?.pendingTasks ?? 0})</button>
            <button type="button" className={`tab${tab === "fellows" ? " active" : ""}`} role="tab" onClick={() => setTab("fellows")}>Fellows &amp; Points</button>
            <button type="button" className={`tab${tab === "mou" ? " active" : ""}`} role="tab" onClick={() => setTab("mou")}>Society MoUs</button>
            <button type="button" className={`tab${tab === "cohort" ? " active" : ""}`} role="tab" onClick={() => setTab("cohort")}>Cohort Mix</button>
          </div>
          <a className="btn btn-ghost btn-sm" href={`/api/admin/export.csv?type=${exportType}`}>Export CSV ↓</a>
        </div>

        {tab === "applications" && (
          <section className="panel">
            <div className="filter-bar">
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, college, email, ref ID..." />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Statuses</option>
                <option value="submitted">Submitted</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="approved">Approved</option>
                <option value="waitlisted">Waitlisted</option>
                <option value="rejected">Rejected</option>
              </select>
              <select value={trackFilter} onChange={(e) => setTrackFilter(e.target.value)}>
                <option value="all">All Tracks</option>
                <option value="Campus Venture Fellow">Campus Venture Fellow</option>
                <option value="Regional Cluster Lead">Regional Cluster Lead</option>
              </select>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Ref</th><th>Applicant</th><th>College &amp; Tier</th><th>Track</th><th>Rubric / 100</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {apps.length ? apps.map((a) => (
                    <tr key={a.id}>
                      <td><code>{a.ref_id}</code>{a.fellow_code && <small className="text-lime">{a.fellow_code}</small>}</td>
                      <td><strong>{a.full_name}</strong><small>{a.email}</small></td>
                      <td>{a.college}<small>Tier {a.college_tier} &middot; {a.city}</small></td>
                      <td>{a.track}</td>
                      <td><strong>{a.total_score}</strong><small>{a.score_network}/{a.score_execution}/{a.score_communication}/{a.score_hunger}</small></td>
                      <td><span className={`badge b-${a.status}`}>{a.status}</span></td>
                      <td><button type="button" className="btn btn-ghost btn-sm" onClick={() => openReview(a)}>Review</button></td>
                    </tr>
                  )) : (
                    <tr><td colSpan={7} className="muted" style={{ textAlign: "center", padding: 28 }}>No matching applications found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "tasks" && (
          <section className="panel">
            <div className="table-wrap">
              <table>
                <thead><tr><th>Ref</th><th>Fellow</th><th>Task &amp; Qty</th><th>Proof</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {tasks.length ? tasks.map((t) => (
                    <tr key={t.id}>
                      <td><code>{t.ref_id}</code></td>
                      <td><strong>{t.fellow_name}</strong><small><code>{t.fellow_code}</code> &middot; {t.fellow_college}</small></td>
                      <td><strong>{rules[t.activity_type]?.label ?? t.activity_type}</strong><small>{t.quantity}x &middot; {t.awarded_month}{t.event_tag ? ` · #${t.event_tag}` : ""}</small></td>
                      <td>
                        {t.proof_url && <a href={t.proof_url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--lavender)", textDecoration: "underline", fontSize: "0.8rem" }}>Open Proof ↗</a>}
                        <small>{t.proof_note}</small>
                      </td>
                      <td><span className={`badge ${t.status === "approved" ? "b-approved" : t.status === "rejected" ? "b-rejected" : "b-contacted"}`}>{t.status}</span></td>
                      <td>
                        {t.status === "pending" ? (
                          <div className="action-group">
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => handleTaskDecision(t.id, "approved")}>Approve</button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => handleTaskDecision(t.id, "rejected")}>Reject</button>
                          </div>
                        ) : t.status === "approved" ? (
                          <strong className="text-lime">+{t.points_awarded} pts</strong>
                        ) : (
                          <small>{t.reviewer_note || "Rejected"}</small>
                        )}
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={6} className="muted" style={{ textAlign: "center", padding: 28 }}>No task submissions yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="error-msg" style={{ marginTop: 10 }}>{tasksError}</div>
          </section>
        )}

        {tab === "fellows" && (
          <section className="panel">
            <div className="table-wrap">
              <table>
                <thead><tr><th>Code</th><th>Fellow</th><th>College</th><th>Verified Points</th><th>Tier</th><th>Impact</th><th>Actions</th></tr></thead>
                <tbody>
                  {fellows.length ? fellows.map((f) => (
                    <tr key={f.id}>
                      <td><code>{f.code}</code></td>
                      <td><strong>{f.full_name}</strong><small>{f.track}</small></td>
                      <td>{f.college}<small>Tier {f.college_tier} &middot; {f.city}</small></td>
                      <td><strong className="text-lime">{f.total_points.toLocaleString("en-IN")} pts</strong></td>
                      <td><span className={`tier-chip t-${f.tier}`}>{f.tier_label}</span></td>
                      <td><small>{f.attendees_driven} att &middot; {f.startups_scouted} startups &middot; {f.mous_signed} MoUs</small></td>
                      <td>
                        <div className="action-group">
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setPointsFellow(f); setPtError(""); setPtSuccess(""); }}>+ Points</button>
                          <Link className="btn btn-ghost btn-sm" href={`/verify/${encodeURIComponent(f.code)}`}>Dossier ↗</Link>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={7} className="muted" style={{ textAlign: "center", padding: 28 }}>No approved fellows yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "mou" && (
          <section className="panel">
            <div className="table-wrap">
              <table>
                <thead><tr><th>Ref</th><th>Contact</th><th>Society &amp; College</th><th>Contact Info</th><th>Status</th><th>Notes</th></tr></thead>
                <tbody>
                  {mous.length ? mous.map((r) => {
                    const draft = mouDrafts[r.id] ?? { status: r.status, notes: r.notes };
                    return (
                      <tr key={r.id}>
                        <td><code>{r.ref_id}</code></td>
                        <td><strong>{r.contact_name}</strong></td>
                        <td>{r.society_college}</td>
                        <td>{r.contact_info}</td>
                        <td>
                          <select className="inline-select" value={draft.status} onChange={(e) => setMouDrafts((prev) => ({ ...prev, [r.id]: { ...draft, status: e.target.value as MouRequestRecord["status"] } }))}>
                            {["new", "contacted", "signed", "archived"].map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td>
                          <div className="action-group">
                            <input className="inline-input" value={draft.notes} onChange={(e) => setMouDrafts((prev) => ({ ...prev, [r.id]: { ...draft, notes: e.target.value } }))} placeholder="Add note..." />
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveMou(r.id)}>{mouSavedId === r.id ? "Saved ✓" : "Save"}</button>
                          </div>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr><td colSpan={6} className="muted" style={{ textAlign: "center", padding: 28 }}>No MoU inquiries yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "cohort" && (
          <section className="panel">
            <div className="mix-grid">
              <div className="mix-card">
                <h3>Active Fellows vs. 40/30/30 Target</h3>
                <p className="muted">Compare current approved Fellows across college tiers against the blueprint target.</p>
                <div className="mix-bars">
                  {[
                    { label: "Tier A — Delhi-NCR Core (Target 40%)", count: overview?.byCollegeTier.A ?? 0 },
                    { label: "Tier B — Pan-India Premier (Target 30%)", count: overview?.byCollegeTier.B ?? 0 },
                    { label: "Tier C — Emerging Campuses (Target 30%)", count: overview?.byCollegeTier.C ?? 0 }
                  ].map((t) => {
                    const pct = overview?.activeFellows ? Math.round((t.count / totalFellows) * 100) : 0;
                    return (
                      <div key={t.label}>
                        <div className="bar-row-head"><span>{t.label}</span><strong>{t.count} ({pct}%)</strong></div>
                        <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="mix-card">
                <h3>Status Pipeline Breakdown</h3>
                <div className="mix-bars">
                  {["submitted", "shortlisted", "approved", "waitlisted", "rejected"].map((s) => {
                    const count = overview?.byStatus[s] ?? 0;
                    const pct = overview?.totalApplications ? Math.round((count / totalApps) * 100) : 0;
                    return (
                      <div key={s}>
                        <div className="bar-row-head"><span style={{ textTransform: "capitalize" }}>{s}</span><strong>{count} ({pct}%)</strong></div>
                        <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Review Modal */}
      {reviewApp && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setReviewApp(null); }}>
          <div className="modal-dialog">
            <button type="button" className="modal-close" aria-label="Close" onClick={() => setReviewApp(null)}><X size={16} /></button>
            <span className="mono-tag">{reviewApp.ref_id}{reviewApp.fellow_code ? ` · ${reviewApp.fellow_code}` : ""}</span>
            <h2>{reviewApp.full_name}</h2>
            <p className="muted">{reviewApp.college} ({reviewApp.city}) &middot; {reviewApp.degree} &middot; Exam: {reviewApp.exam_month} &middot; {reviewApp.email} &middot; {reviewApp.phone}</p>
            <div className="rv-details">
              <div><strong>Footprint &amp; Clubs</strong><p>{reviewApp.footprint}</p></div>
              <div><strong>Scenario Q1</strong><p>{reviewApp.scenario1}</p></div>
              <div><strong>Scenario Q2</strong><p>{reviewApp.scenario2}</p></div>
              <div className="rv-links">
                <a href={reviewApp.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
                {reviewApp.video_url && <a href={reviewApp.video_url} target="_blank" rel="noopener noreferrer">60-sec Video Pitch ↗</a>}
              </div>
            </div>
            <form onSubmit={saveReview}>
              <h3 className="subhead">100-Point Selection Rubric <span className="text-lime">{rvNetwork + rvExecution + rvComm + rvHunger} / 100</span></h3>
              <div className="rubric-grid">
                <label>Campus Network (0–30)<input type="number" min={0} max={30} value={rvNetwork} onChange={(e) => setRvNetwork(Number(e.target.value))} /></label>
                <label>Execution Thinking (0–30)<input type="number" min={0} max={30} value={rvExecution} onChange={(e) => setRvExecution(Number(e.target.value))} /></label>
                <label>Communication (0–20)<input type="number" min={0} max={20} value={rvComm} onChange={(e) => setRvComm(Number(e.target.value))} /></label>
                <label>Hunger &amp; Reliability (0–20)<input type="number" min={0} max={20} value={rvHunger} onChange={(e) => setRvHunger(Number(e.target.value))} /></label>
              </div>
              <div className="form-row">
                <label>Status
                  <select value={rvStatus} onChange={(e) => setRvStatus(e.target.value as ApplicationRecord["status"])}>
                    <option value="submitted">Submitted</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="approved">Approved (Issue EVF-XXXX)</option>
                    <option value="waitlisted">Waitlisted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </label>
                <label>College Tier
                  <select value={rvTier} onChange={(e) => setRvTier(e.target.value as "A" | "B" | "C")}>
                    <option value="A">Tier A — Delhi-NCR Core (40%)</option>
                    <option value="B">Tier B — Pan-India Premier (30%)</option>
                    <option value="C">Tier C — Emerging Campus (30%)</option>
                  </select>
                </label>
              </div>
              {!reviewApp.fellow_code && (
                <label className="checkbox-inline">
                  <input type="checkbox" checked={rvOnboarding} onChange={(e) => setRvOnboarding(e.target.checked)} />
                  <span>Also award +100 Onboarding Sprint points when approving</span>
                </label>
              )}
              <label>Reviewer Notes<textarea rows={2} value={rvNotes} onChange={(e) => setRvNotes(e.target.value)} /></label>
              <div className="error-msg">{rvError}</div>
              <div className="modal-actions">
                <button type="button" className="btn btn-danger btn-sm" onClick={deleteReviewApp}>Delete</button>
                <button type="submit" className="btn btn-primary">Save Review</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Points Modal */}
      {pointsFellow && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setPointsFellow(null); }}>
          <div className="modal-dialog">
            <button type="button" className="modal-close" aria-label="Close" onClick={() => setPointsFellow(null)}><X size={16} /></button>
            <span className="mono-tag">{pointsFellow.code}</span>
            <h2>{pointsFellow.full_name}</h2>
            <p className="muted">{pointsFellow.college} &middot; {pointsFellow.total_points} pts &middot; {pointsFellow.tier_label}</p>
            <form onSubmit={awardFellowPoints}>
              <label>Activity Type (anti-fraud caps enforced server-side)
                <select value={ptActivity} onChange={(e) => setPtActivity(e.target.value)} required>
                  {Object.entries(rules).map(([key, r]) => <option key={key} value={key}>{r.label} (+{r.points} pts)</option>)}
                </select>
              </label>
              <p className="rule-desc">{rules[ptActivity]?.description ?? ""}</p>
              <div className="form-row">
                <label>Quantity<input type="number" min={1} max={50} value={ptQty} onChange={(e) => setPtQty(Number(e.target.value) || 1)} required /></label>
                <label>Month (YYYY-MM)<input type="month" value={ptMonth} onChange={(e) => setPtMonth(e.target.value)} required /></label>
              </div>
              <div className="form-row">
                <label>Event Tag<input type="text" value={ptTag} onChange={(e) => setPtTag(e.target.value)} placeholder="e.g. blueprints-27" /></label>
                <label>Proof Note<input type="text" value={ptProof} onChange={(e) => setPtProof(e.target.value)} placeholder="e.g. QR sheet verified" /></label>
              </div>
              <div className="error-msg">{ptError}</div>
              <div className="success-msg">{ptSuccess}</div>
              <div className="modal-actions"><span /><button type="submit" className="btn btn-primary">Award Verified Points</button></div>
            </form>
            <div className="audit-section">
              <h3 className="subhead">Verified Points Ledger</h3>
              <div className="audit-list">
                {pointsFellow.events.length ? pointsFellow.events.map((ev) => (
                  <div key={ev.id} className="audit-item">
                    <div>
                      <strong>{rules[ev.activity_type]?.label ?? ev.activity_type}</strong>
                      <small>{ev.awarded_month} &middot; qty {ev.quantity}{ev.event_tag ? ` · #${ev.event_tag}` : ""}{ev.proof_note ? ` · ${ev.proof_note}` : ""}</small>
                    </div>
                    <div className="action-group" style={{ alignItems: "center" }}>
                      <strong className="text-lime">+{ev.points}</strong>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => revokePoint(ev.id)}>Undo</button>
                    </div>
                  </div>
                )) : <p className="muted">No points logged yet.</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
