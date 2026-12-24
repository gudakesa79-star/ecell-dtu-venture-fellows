"use strict";

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const DEFAULT_RULES = {
  onboarding_sprint: { label: "Onboarding Sprint Completion", points: 100, description: "Quiz >=80% + Campus Map submitted (one-time)" },
  free_event_attended: { label: "Verified Free Event Registration (Attended)", points: 15, description: "EVF-XXXX code + Zoom/offline QR check-in (uncapped)" },
  paid_comp_entry: { label: "Verified Paid / Competition Team Entry", points: 40, description: "EVF-XXXX code + Round 1 deck submitted (uncapped)" },
  original_post: { label: "Original LinkedIn Post / IG Reel", points: 40, description: "Original storytelling tagged @ecelldtu (max 2/month)" },
  content_bonus: { label: "High-Engagement Content Bonus", points: 30, description: "1,500+ organic views or 25+ meaningful comments (max 1/month)" },
  startup_scouted: { label: "Campus Startup / Builder Scouted", points: 50, description: "Verified founder completes Directory form (max 3/month)" },
  society_mou: { label: "Signed College Society MoU", points: 150, description: "Official Society President email/MoU + co-branded post (max 2/tenure)" },
  on_ground_activation: { label: "On-Ground Campus Activation (25+ Attendees)", points: 250, description: "Geotagged photos + verified QR sheet of 25+ emails (max 2/tenure)" },
  monthly_pulse: { label: "Monthly Pulse Survey & Pod Call", points: 25, description: "Submitted on time + attended monthly huddle (1/month)" },
  peer_collab: { label: "Peer Assist / Collaboration Bonus", points: 30, description: "Co-hosting a cross-college session with another Fellow (max 1/month)" }
};

const OFFICIAL_TASKS = [
  { activity: "free_event_attended", tag: "MANDATORY", badge: "b-shortlisted", pts: "+15 / check-in", title: "Event Promotion & Outreach", cadence: "Per flagship campaign", desc: "Share tailored event pitches with your unique referral link. Points count on real check-ins." },
  { activity: "paid_comp_entry", tag: "MANDATORY", badge: "b-shortlisted", pts: "+40 / team", title: "Competition Team Conversions", cadence: "Blueprints / Startup Weekend", desc: "Bring teams that register with your EVF-XXXX code and submit their Round 1 deck." },
  { activity: "original_post", tag: "MANDATORY", badge: "b-shortlisted", pts: "+40 / post", title: "Original LinkedIn / IG Post", cadence: "2 posts / month", desc: "Publish authentic founder takeaways or campus Reels tagged @ecelldtu (max 2/mo)." },
  { activity: "startup_scouted", tag: "MANDATORY", badge: "b-shortlisted", pts: "+50 / startup", title: "Campus Startup Scouting", cadence: "2+ per quarter", desc: "Nominate verified student startups/builders for E-Cell DTU's Campus Startup Directory." },
  { activity: "monthly_pulse", tag: "MANDATORY", badge: "b-shortlisted", pts: "+25 / month", title: "Monthly Pulse & Pod Call", cadence: "Monthly (5-min)", desc: "Complete your campus insight pulse form and attend the monthly regional pod huddle." },
  { activity: "peer_collab", tag: "BONUS", badge: "b-contacted", pts: "+30 / collab", title: "Cross-College Collaboration", cadence: "Max 1 / month", desc: "Co-host a quick idea teardown or watch-party with a Fellow from another campus." },
  { activity: "society_mou", tag: "HIGH BONUS", badge: "b-contacted", pts: "+150 / MoU", title: "College Society Partner MoU", cadence: "Max 2 / tenure", desc: "Connect E-Cell DTU with your college E-Cell, Enactus, or Tech Club for a 1-page MoU." },
  { activity: "on_ground_activation", tag: "GOLD / ELITE", badge: "b-approved", pts: "+250 / event", title: "On-Ground Campus Activation", cadence: "25+ verified attendees", desc: "Host a 45-min mini-workshop, pitch jam, or founder watch-party on your home campus." }
];

const TIER_PERKS = [
  { key: "bronze", name: "Bronze", min: 100, perks: ["Official LinkedIn Badge & EVF-XXXX code", "Verified Impact Dossier PDF", "Regional Pod & Discord hub", "Pulse Report contributor credit"] },
  { key: "silver", name: "Silver", min: 300, perks: ["Startup Internship Fair priority shortlisting", "E-Summit Day-0 Fellows Conclave invite", "Closed-door Founder & VC AMAs", "60-Sec Campus Founder Reel eligibility"] },
  { key: "gold", name: "Gold", min: 550, perks: ["E-Summit '27 VIP Pass & Merch Crate", "On-Ground Activation Kit & @ecelldtu feature", "Performance voucher / reward pool", "Software & workshop credits"] },
  { key: "elite", name: "Elite", min: 900, perks: ["E-Summit Founder Gala Lunch Pass", "Signed LOR from E-Cell DTU leadership", "Convention stage felicitation & EPL trophy", "Fast-track to Regional Cluster Lead"] }
];

// Demo fallback used ONLY when static-hosted without the Node.js backend
const DEMO_FELLOW = {
  code: "EVF-2047",
  full_name: "Aarav Sharma",
  email: "aarav.sharma@srcc.du.ac.in",
  college: "SRCC, University of Delhi",
  city: "New Delhi",
  track: "Regional Cluster Lead",
  total_points: 530,
  attendees_driven: 14,
  startups_scouted: 2,
  mous_signed: 0,
  tier: "silver",
  tier_label: "SILVER FELLOW",
  next_tier_min: 550,
  events: [
    { activity_type: "free_event_attended", points: 120, quantity: 8, proof_note: "8 verified Zoom check-ins", awarded_month: "2026-11" },
    { activity_type: "onboarding_sprint", points: 100, quantity: 1, proof_note: "Quiz 92% + Campus Map verified", awarded_month: "2026-10" },
    { activity_type: "startup_scouted", points: 100, quantity: 2, proof_note: "CampusDrop & NoteLoop verified", awarded_month: "2026-12" },
    { activity_type: "paid_comp_entry", points: 80, quantity: 2, proof_note: "2 B-Plan Round 1 decks submitted", awarded_month: "2026-11" },
    { activity_type: "original_post", points: 80, quantity: 2, proof_note: "2 original founder takeaway posts", awarded_month: "2026-11" },
    { activity_type: "monthly_pulse", points: 50, quantity: 2, proof_note: "Oct & Nov pulse submitted on time", awarded_month: "2026-12" }
  ]
};

const DEMO_SUBS_KEY = "evf_demo_portal_submissions";
const DEMO_SESSION_KEY = "evf_demo_portal_active";

let isDemoMode = false;
let currentRules = { ...DEFAULT_RULES };
let currentFellow = null;
let currentSubs = [];

const loginView = document.getElementById("loginView");
const portalView = document.getElementById("portalView");

function showLogin() {
  loginView.hidden = false;
  portalView.hidden = true;
}

function showPortal() {
  loginView.hidden = true;
  portalView.hidden = false;
  document.getElementById("demoModeBanner").hidden = !isDemoMode;
}

function getDemoSubs() {
  try {
    const saved = JSON.parse(localStorage.getItem(DEMO_SUBS_KEY) || "null");
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {}
  return [
    { ref_id: "TSK-4210", activity_type: "original_post", quantity: 1, event_tag: "esummit-27", proof_url: "https://www.linkedin.com/company/ecelldtu/", proof_note: "Original LinkedIn breakdown of E-Summit '27 Renaissance theme + fellow tag.", awarded_month: "2026-12", status: "pending", points_awarded: 0, reviewer_note: "" },
    { ref_id: "TSK-3890", activity_type: "startup_scouted", quantity: 1, event_tag: "directory", proof_url: "https://ecelldtu.com/", proof_note: "Scouted NoteLoop — peer study-notes exchange built by 2 SRCC sophomores.", awarded_month: "2026-12", status: "approved", points_awarded: 50, reviewer_note: "Verified by directory team." }
  ];
}

function getNextTierText(points) {
  if (points >= 900) return "Top Elite Tier Unlocked!";
  if (points >= 550) return `${900 - points} pts to Elite`;
  if (points >= 300) return `${550 - points} pts to Gold`;
  if (points >= 100) return `${300 - points} pts to Silver`;
  return `${100 - points} pts to Bronze`;
}

function renderPortal() {
  const f = currentFellow;
  if (!f) return;

  document.getElementById("fTrack").textContent = `${f.track.toUpperCase()} · ${f.code}`;
  document.getElementById("fName").textContent = `Welcome back, ${f.full_name.split(" ")[0]}`;
  document.getElementById("fMeta").textContent = `${f.college} · ${f.city} · ${f.email}`;
  document.getElementById("fCode").textContent = f.code;
  const refUrl = `https://ecelldtu.com/?ref=${encodeURIComponent(f.code)}`;
  document.getElementById("fRefLink").textContent = refUrl.replace("https://", "");
  document.getElementById("navDossierLink").href = `verify.html?code=${encodeURIComponent(f.code)}`;
  document.getElementById("dossierBtn").href = `verify.html?code=${encodeURIComponent(f.code)}`;

  const tierChip = document.getElementById("fTierChip");
  tierChip.textContent = f.tier_label;
  tierChip.className = `tier-chip t-${f.tier}`;
  document.getElementById("fPointsHeading").textContent = `${Number(f.total_points).toLocaleString("en-IN")} Verified Points`;
  document.getElementById("fNextText").textContent = getNextTierText(f.total_points);
  const pct = Math.min(100, Math.max(4, Math.round((f.total_points / 900) * 100)));
  document.getElementById("fProgressFill").style.width = `${pct}%`;

  const pendingCount = currentSubs.filter((s) => s.status === "pending").length;
  document.getElementById("kpiAtt").textContent = f.attendees_driven;
  document.getElementById("kpiStartups").textContent = f.startups_scouted;
  document.getElementById("kpiMous").textContent = f.mous_signed;
  document.getElementById("kpiPending").textContent = pendingCount;
  document.getElementById("subCount").textContent = currentSubs.length;

  // Task board
  document.getElementById("taskBoard").innerHTML = OFFICIAL_TASKS.map(
    (t) => `<article class="task-card">
      <div class="task-card-top">
        <span class="badge ${t.badge}">${esc(t.tag)}</span>
        <span class="task-pts">${esc(t.pts)}</span>
      </div>
      <h3>${esc(t.title)}</h3>
      <p>${esc(t.desc)}</p>
      <div class="task-card-foot">
        <small>${esc(t.cadence)}</small>
        <button type="button" class="btn btn-ghost btn-sm" data-pick-task="${esc(t.activity)}">Submit Proof →</button>
      </div>
    </article>`
  ).join("");

  // Populate activity dropdown
  const sel = document.getElementById("tActivity");
  const prevVal = sel.value;
  sel.innerHTML = Object.entries(currentRules)
    .map(([k, r]) => `<option value="${esc(k)}">${esc(r.label)} (+${r.points} pts)</option>`)
    .join("");
  if (prevVal && currentRules[prevVal]) sel.value = prevVal;
  updateRuleDesc();

  // Submissions table
  const subsBody = document.getElementById("subsTableBody");
  subsBody.innerHTML = currentSubs.length
    ? currentSubs
        .map((s) => {
          const ruleLabel = (currentRules[s.activity_type] && currentRules[s.activity_type].label) || s.activity_type;
          const proofHtml = s.proof_url
            ? `<a class="proof-link" href="${esc(s.proof_url)}" target="_blank" rel="noopener">Open Proof ↗</a><small>${esc(s.proof_note)}</small>`
            : `<small>${esc(s.proof_note)}</small>`;
          const statusClass = s.status === "approved" ? "b-approved" : s.status === "rejected" ? "b-rejected" : "b-contacted";
          const outcome =
            s.status === "approved"
              ? `<strong class="text-lime">+${s.points_awarded} pts</strong><small>${esc(s.reviewer_note || "Verified")}</small>`
              : s.status === "rejected"
              ? `<small style="color:var(--danger)">${esc(s.reviewer_note || "Needs revision")}</small>`
              : `<small>Pending review</small>`;
          return `<tr>
            <td><code>${esc(s.ref_id)}</code></td>
            <td><strong>${esc(ruleLabel)}</strong>${s.event_tag ? `<small>#${esc(s.event_tag)}</small>` : ""}</td>
            <td>${s.quantity}x<small>${esc(s.awarded_month)}</small></td>
            <td>${proofHtml}</td>
            <td><span class="badge ${statusClass}">${esc(s.status)}</span></td>
            <td>${outcome}</td>
          </tr>`;
        })
        .join("")
    : `<tr><td colspan="6" class="muted" style="text-align:center;padding:28px;">No task submissions yet. Pick a task to submit proof!</td></tr>`;

  // Verified ledger
  const ledgerBody = document.getElementById("ledgerTableBody");
  const events = f.events || [];
  ledgerBody.innerHTML = events.length
    ? events
        .map((ev) => {
          const lbl = (currentRules[ev.activity_type] && currentRules[ev.activity_type].label) || ev.activity_type;
          return `<tr>
            <td><strong>${esc(lbl)}</strong></td>
            <td>${esc(ev.proof_note || "Verified by E-Cell DTU Core")}</td>
            <td>${esc(ev.awarded_month)}</td>
            <td>${ev.quantity}</td>
            <td><strong class="text-lime">+${ev.points}</strong></td>
          </tr>`;
        })
        .join("")
    : `<tr><td colspan="5" class="muted" style="text-align:center;padding:28px;">No verified points yet.</td></tr>`;

  // Tier Perks
  document.getElementById("perksGrid").innerHTML = TIER_PERKS.map((t) => {
    const unlocked = f.total_points >= t.min;
    return `<div class="perk-tier-card ${unlocked ? "unlocked" : ""}">
      <div class="perk-tier-head">
        <h3>${esc(t.name)}</h3>
        <span class="badge ${unlocked ? "b-approved" : "b-submitted"}">${unlocked ? "Unlocked ✓" : t.min + "+ pts"}</span>
      </div>
      <ul class="perk-list">${t.perks.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
    </div>`;
  }).join("");
}

function updateRuleDesc() {
  const key = document.getElementById("tActivity").value;
  const r = currentRules[key];
  document.getElementById("tRuleDesc").textContent = r ? r.description : "";
}
document.getElementById("tActivity").addEventListener("change", updateRuleDesc);

async function loadFromBackend() {
  const res = await fetch("/api/fellow/me", { credentials: "same-origin" });
  if (res.status === 401) {
    isDemoMode = false;
    return false;
  }
  if (!res.ok) throw new Error("Static host");
  const data = await res.json();
  isDemoMode = false;
  currentFellow = data.fellow;
  currentRules = data.rules || DEFAULT_RULES;
  currentSubs = data.submissions || [];
  showPortal();
  renderPortal();
  return true;
}

async function init() {
  document.getElementById("tMonth").value = new Date().toISOString().slice(0, 7);
  try {
    const authed = await loadFromBackend();
    if (!authed) showLogin();
  } catch {
    // Static GitHub Pages fallback
    if (localStorage.getItem(DEMO_SESSION_KEY) === "1") {
      isDemoMode = true;
      currentFellow = DEMO_FELLOW;
      currentRules = DEFAULT_RULES;
      currentSubs = getDemoSubs();
      showPortal();
      renderPortal();
    } else {
      showLogin();
    }
  }
}

document.getElementById("fillDemoBtn").addEventListener("click", () => {
  document.getElementById("loginEmail").value = DEMO_FELLOW.email;
  document.getElementById("loginCode").value = DEMO_FELLOW.code;
});

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errEl = document.getElementById("loginError");
  errEl.textContent = "";
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const code = document.getElementById("loginCode").value.trim().toUpperCase();

  try {
    const res = await fetch("/api/fellow/login", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code })
    });
    if (res.status === 404 || res.status === 405) throw new Error("STATIC_HOST");
    const data = await res.json();
    if (!res.ok) {
      errEl.textContent = data.error || "Invalid email or EVF code.";
      return;
    }
    await loadFromBackend();
  } catch (err) {
    if (err.message === "STATIC_HOST" || err.name === "TypeError") {
      if (email === DEMO_FELLOW.email && code === DEMO_FELLOW.code) {
        isDemoMode = true;
        localStorage.setItem(DEMO_SESSION_KEY, "1");
        currentFellow = DEMO_FELLOW;
        currentRules = DEFAULT_RULES;
        currentSubs = getDemoSubs();
        showPortal();
        renderPortal();
      } else {
        errEl.textContent = "Static hosting preview only supports the demo Fellow (EVF-2047 / aarav.sharma@srcc.du.ac.in). Click 'Use Demo Fellow' above.";
      }
    } else {
      errEl.textContent = err.message;
    }
  }
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  localStorage.removeItem(DEMO_SESSION_KEY);
  await fetch("/api/fellow/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
  showLogin();
});

// Tabs
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.tab;
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === tab));
    document.querySelectorAll(".panel").forEach((p) => (p.hidden = p.id !== `tab-${target}`));
  });
});

// Pre-select task when clicking "Submit Proof ->" on task card
document.getElementById("taskBoard").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-pick-task]");
  if (!btn) return;
  const sel = document.getElementById("tActivity");
  sel.value = btn.dataset.pickTask;
  updateRuleDesc();
  document.getElementById("submitCard").scrollIntoView({ behavior: "smooth", block: "center" });
  document.getElementById("tProofUrl").focus();
});

// Submit Task Proof
document.getElementById("taskForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errEl = document.getElementById("tError");
  const okEl = document.getElementById("tSuccess");
  const btn = document.getElementById("tSubmitBtn");
  errEl.textContent = "";
  okEl.textContent = "";

  const payload = {
    activityType: document.getElementById("tActivity").value,
    quantity: Number(document.getElementById("tQty").value) || 1,
    awardedMonth: document.getElementById("tMonth").value,
    eventTag: document.getElementById("tEventTag").value.trim(),
    proofUrl: document.getElementById("tProofUrl").value.trim(),
    proofNote: document.getElementById("tProofNote").value.trim()
  };

  if (!payload.proofNote) {
    errEl.textContent = "Please add a short proof summary.";
    return;
  }

  btn.disabled = true;
  btn.textContent = "Submitting...";

  if (isDemoMode) {
    const sub = {
      ref_id: `TSK-${Math.floor(1000 + Math.random() * 9000)}`,
      activity_type: payload.activityType,
      quantity: payload.quantity,
      event_tag: payload.eventTag,
      proof_url: payload.proofUrl,
      proof_note: payload.proofNote,
      awarded_month: payload.awardedMonth,
      status: "pending",
      points_awarded: 0,
      reviewer_note: ""
    };
    currentSubs.unshift(sub);
    localStorage.setItem(DEMO_SUBS_KEY, JSON.stringify(currentSubs));
    document.getElementById("taskForm").reset();
    document.getElementById("tMonth").value = new Date().toISOString().slice(0, 7);
    okEl.textContent = `✓ Submitted in preview mode (${sub.ref_id})! Check 'My Submissions' tab.`;
    btn.disabled = false;
    btn.textContent = "Submit Proof for Review →";
    renderPortal();
    return;
  }

  try {
    const res = await fetch("/api/fellow/tasks", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      errEl.textContent = data.error || "Could not submit task.";
    } else {
      currentSubs.unshift(data.submission);
      document.getElementById("taskForm").reset();
      document.getElementById("tMonth").value = new Date().toISOString().slice(0, 7);
      okEl.textContent = `✓ Submitted (${data.submission.ref_id})! Sent to E-Cell DTU Core for verification.`;
      renderPortal();
    }
  } catch {
    errEl.textContent = "Network error while submitting task.";
  } finally {
    btn.disabled = false;
    btn.textContent = "Submit Proof for Review →";
  }
});

// Copy helpers
async function copyText(btn, text) {
  try { await navigator.clipboard.writeText(text); } catch {}
  const orig = btn.textContent;
  btn.textContent = "Copied!";
  setTimeout(() => (btn.textContent = orig), 1400);
}
document.getElementById("copyCodeBtn").addEventListener("click", (e) => {
  if (currentFellow) copyText(e.currentTarget, currentFellow.code);
});
document.getElementById("copyLinkBtn").addEventListener("click", (e) => {
  if (currentFellow) copyText(e.currentTarget, `https://ecelldtu.com/?ref=${encodeURIComponent(currentFellow.code)}`);
});

init();
