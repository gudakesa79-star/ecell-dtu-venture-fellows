"use strict";

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let pointRules = {};
let appsCache = [];
let fellowsCache = [];
let currentTab = "applications";

const loginView = document.getElementById("loginView");
const appView = document.getElementById("appView");

async function api(url, opts = {}) {
  const res = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 405 && url === "/api/admin/login") {
    throw new Error("Static hosting (GitHub Pages) cannot run Admin Login. Open your live Render/Railway backend URL or run `node server.js` locally.");
  }
  if (res.status === 401 && url !== "/api/admin/login") {
    showLogin();
    throw new Error("Unauthorized");
  }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function showLogin() {
  loginView.hidden = false;
  appView.hidden = true;
}

function showApp() {
  loginView.hidden = true;
  appView.hidden = false;
}

async function init() {
  try {
    await api("/api/admin/me");
    showApp();
    await loadAll();
  } catch {
    showLogin();
  }
}

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errEl = document.getElementById("loginError");
  errEl.textContent = "";
  const password = document.getElementById("adminPassword").value;
  try {
    await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password }) });
    document.getElementById("adminPassword").value = "";
    showApp();
    await loadAll();
  } catch (err) {
    errEl.textContent = err.message;
  }
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  await api("/api/admin/logout", { method: "POST" }).catch(() => {});
  showLogin();
});

async function loadAll() {
  const [rulesData] = await Promise.all([
    api("/api/admin/points-rules"),
    loadOverview(),
    loadApplications(),
    loadTasks(),
    loadFellows(),
    loadMou()
  ]);
  pointRules = rulesData.rules || {};
  populateActivitySelect();
}

async function loadOverview() {
  const d = await api("/api/admin/overview");
  document.getElementById("kpiApps").textContent = d.totalApplications;
  document.getElementById("kpiAppsSub").textContent = `${d.byStatus.submitted || 0} submitted · ${d.byStatus.shortlisted || 0} shortlisted`;
  document.getElementById("kpiFellows").textContent = d.activeFellows;
  document.getElementById("kpiSeatsSub").textContent = `of ${d.totalSeats} cohort seats`;
  document.getElementById("kpiPoints").textContent = Number(d.totalPointsIssued).toLocaleString("en-IN");
  document.getElementById("kpiMous").textContent = d.newMouInquiries;
  const badge = document.getElementById("pendingTasksBadge");
  if (badge) badge.textContent = d.pendingTasks || 0;

  const totalFellows = Math.max(1, d.activeFellows);
  const tiers = [
    { label: "Tier A — Delhi-NCR Core (Target 40%)", count: d.byCollegeTier.A || 0 },
    { label: "Tier B — Pan-India Premier (Target 30%)", count: d.byCollegeTier.B || 0 },
    { label: "Tier C — Emerging Campuses (Target 30%)", count: d.byCollegeTier.C || 0 }
  ];
  document.getElementById("mixBars").innerHTML = tiers
    .map((t) => {
      const pct = d.activeFellows ? Math.round((t.count / totalFellows) * 100) : 0;
      return `<div>
        <div class="bar-row-head"><span>${esc(t.label)}</span><strong>${t.count} (${pct}%)</strong></div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
      </div>`;
    })
    .join("");

  const totalApps = Math.max(1, d.totalApplications);
  const statuses = ["submitted", "shortlisted", "approved", "waitlisted", "rejected"];
  document.getElementById("statusBars").innerHTML = statuses
    .map((s) => {
      const count = d.byStatus[s] || 0;
      const pct = d.totalApplications ? Math.round((count / totalApps) * 100) : 0;
      return `<div>
        <div class="bar-row-head"><span style="text-transform:capitalize">${esc(s)}</span><strong>${count} (${pct}%)</strong></div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
      </div>`;
    })
    .join("");
}

async function loadApplications() {
  const status = document.getElementById("appStatusFilter").value;
  const track = document.getElementById("appTrackFilter").value;
  const search = document.getElementById("appSearch").value.trim();
  const qs = new URLSearchParams({ status, track, search });
  const d = await api(`/api/admin/applications?${qs}`);
  appsCache = d.applications || [];

  const body = document.getElementById("appsTableBody");
  if (!appsCache.length) {
    body.innerHTML = `<tr><td colspan="7" class="muted" style="text-align:center;padding:28px;">No matching applications found.</td></tr>`;
    return;
  }
  body.innerHTML = appsCache
    .map(
      (a) => `<tr>
        <td><code>${esc(a.ref_id)}</code>${a.fellow_code ? `<small class="text-lime">${esc(a.fellow_code)}</small>` : ""}</td>
        <td><strong>${esc(a.full_name)}</strong><small>${esc(a.email)}</small></td>
        <td>${esc(a.college)}<small>Tier ${esc(a.college_tier)} · ${esc(a.city)}</small></td>
        <td>${esc(a.track)}</td>
        <td><strong>${a.total_score}</strong><small>${a.score_network}/${a.score_execution}/${a.score_communication}/${a.score_hunger}</small></td>
        <td><span class="badge b-${esc(a.status)}">${esc(a.status)}</span></td>
        <td><button class="btn btn-ghost btn-sm" data-review-id="${a.id}">Review</button></td>
      </tr>`
    )
    .join("");
}

async function loadTasks() {
  const d = await api("/api/admin/tasks");
  const rows = d.tasks || [];
  const body = document.getElementById("tasksTableBody");
  if (!body) return;
  if (!rows.length) {
    body.innerHTML = `<tr><td colspan="6" class="muted" style="text-align:center;padding:28px;">No CA task submissions yet.</td></tr>`;
    return;
  }
  body.innerHTML = rows
    .map((t) => {
      const ruleLabel = (pointRules[t.activity_type] && pointRules[t.activity_type].label) || t.activity_type;
      const proofHtml = t.proof_url
        ? `<a href="${esc(t.proof_url)}" target="_blank" rel="noopener" style="color:var(--lavender);text-decoration:underline;font-size:0.8rem;">Open Proof ↗</a><small>${esc(t.proof_note)}</small>`
        : `<small>${esc(t.proof_note)}</small>`;
      const statusCls = t.status === "approved" ? "b-approved" : t.status === "rejected" ? "b-rejected" : "b-contacted";
      const actions =
        t.status === "pending"
          ? `<div class="action-group">
               <button class="btn btn-primary btn-sm" data-task-approve="${t.id}">Approve</button>
               <button class="btn btn-danger btn-sm" data-task-reject="${t.id}">Reject</button>
             </div>`
          : t.status === "approved"
          ? `<strong class="text-lime">+${t.points_awarded} pts</strong>`
          : `<small>${esc(t.reviewer_note || "Rejected")}</small>`;
      return `<tr>
        <td><code>${esc(t.ref_id)}</code></td>
        <td><strong>${esc(t.fellow_name)}</strong><small><code>${esc(t.fellow_code)}</code> · ${esc(t.fellow_college)}</small></td>
        <td><strong>${esc(ruleLabel)}</strong><small>${t.quantity}x · ${esc(t.awarded_month)}${t.event_tag ? " · #" + esc(t.event_tag) : ""}</small></td>
        <td>${proofHtml}</td>
        <td><span class="badge ${statusCls}">${esc(t.status)}</span></td>
        <td>${actions}</td>
      </tr>`;
    })
    .join("");
}

async function loadFellows() {
  const d = await api("/api/admin/fellows");
  fellowsCache = d.fellows || [];
  const body = document.getElementById("fellowsTableBody");
  if (!fellowsCache.length) {
    body.innerHTML = `<tr><td colspan="7" class="muted" style="text-align:center;padding:28px;">No approved fellows yet.</td></tr>`;
    return;
  }
  body.innerHTML = fellowsCache
    .map(
      (f) => `<tr>
        <td><code>${esc(f.code)}</code></td>
        <td><strong>${esc(f.full_name)}</strong><small>${esc(f.track)}</small></td>
        <td>${esc(f.college)}<small>Tier ${esc(f.college_tier)} · ${esc(f.city)}</small></td>
        <td><strong class="text-lime">${Number(f.total_points).toLocaleString("en-IN")} pts</strong></td>
        <td><span class="tier-chip t-${esc(f.tier)}">${esc(f.tier_label)}</span></td>
        <td><small>${f.attendees_driven} att · ${f.startups_scouted} startups · ${f.mous_signed} MoUs</small></td>
        <td>
          <div class="action-group">
            <button class="btn btn-primary btn-sm" data-points-id="${f.id}">+ Points</button>
            <a class="btn btn-ghost btn-sm" href="verify.html?code=${encodeURIComponent(f.code)}" target="_blank" rel="noopener">Dossier ↗</a>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

async function loadMou() {
  const d = await api("/api/admin/mou");
  const rows = d.requests || [];
  const body = document.getElementById("mouTableBody");
  if (!rows.length) {
    body.innerHTML = `<tr><td colspan="6" class="muted" style="text-align:center;padding:28px;">No MoU inquiries yet.</td></tr>`;
    return;
  }
  body.innerHTML = rows
    .map(
      (r) => `<tr>
        <td><code>${esc(r.ref_id)}</code></td>
        <td><strong>${esc(r.contact_name)}</strong></td>
        <td>${esc(r.society_college)}</td>
        <td>${esc(r.contact_info)}</td>
        <td>
          <select class="inline-select" data-mou-status="${r.id}">
            ${["new", "contacted", "signed", "archived"]
              .map((s) => `<option value="${s}" ${r.status === s ? "selected" : ""}>${s}</option>`)
              .join("")}
          </select>
        </td>
        <td>
          <div class="action-group">
            <input class="inline-input" data-mou-notes="${r.id}" value="${esc(r.notes)}" placeholder="Add note..." />
            <button class="btn btn-ghost btn-sm" data-mou-save="${r.id}">Save</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

/* ---------- Tabs ---------- */
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    currentTab = tab.dataset.tab;
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === tab));
    document.querySelectorAll(".panel").forEach((p) => (p.hidden = p.id !== `tab-${currentTab}`));
    const exportType = currentTab === "cohort" ? "fellows" : currentTab === "tasks" ? "points" : currentTab;
    document.getElementById("exportCsvBtn").href = `/api/admin/export.csv?type=${exportType}`;
  });
});

/* ---------- Filters ---------- */
["appSearch", "appStatusFilter", "appTrackFilter"].forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener(id === "appSearch" ? "input" : "change", () => loadApplications().catch(() => {}));
});

/* ---------- Modals ---------- */
function closeModals() {
  document.querySelectorAll(".modal-backdrop").forEach((m) => (m.hidden = true));
}
document.querySelectorAll("[data-close-modal]").forEach((b) => b.addEventListener("click", closeModals));
document.querySelectorAll(".modal-backdrop").forEach((m) => {
  m.addEventListener("click", (e) => { if (e.target === m) closeModals(); });
});

/* ---------- Review Modal ---------- */
document.getElementById("appsTableBody").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-review-id]");
  if (!btn) return;
  const app = appsCache.find((a) => a.id === Number(btn.dataset.reviewId));
  if (!app) return;

  document.getElementById("rvId").value = app.id;
  document.getElementById("rvRef").textContent = `${app.ref_id}${app.fellow_code ? " · " + app.fellow_code : ""}`;
  document.getElementById("rvName").textContent = app.full_name;
  document.getElementById("rvMeta").textContent = `${app.college} (${app.city}) · ${app.degree} · Exam: ${app.exam_month} · ${app.email} · ${app.phone}`;
  document.getElementById("rvFootprint").textContent = app.footprint;
  document.getElementById("rvS1").textContent = app.scenario1;
  document.getElementById("rvS2").textContent = app.scenario2;
  document.getElementById("rvLinks").innerHTML =
    `<a href="${esc(app.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>` +
    (app.video_url ? `<a href="${esc(app.video_url)}" target="_blank" rel="noopener">60-sec Video Pitch ↗</a>` : "");

  document.getElementById("rvNetwork").value = app.score_network;
  document.getElementById("rvExecution").value = app.score_execution;
  document.getElementById("rvComm").value = app.score_communication;
  document.getElementById("rvHunger").value = app.score_hunger;
  document.getElementById("rvStatus").value = app.status;
  document.getElementById("rvTier").value = app.college_tier;
  document.getElementById("rvNotes").value = app.reviewer_notes || "";
  document.getElementById("rvAwardOnboarding").checked = false;
  document.getElementById("rvOnboardingWrap").hidden = Boolean(app.fellow_code);
  document.getElementById("rvError").textContent = "";
  updateRubricTotal();
  document.getElementById("reviewModal").hidden = false;
});

function updateRubricTotal() {
  const n = Number(document.getElementById("rvNetwork").value || 0);
  const ex = Number(document.getElementById("rvExecution").value || 0);
  const c = Number(document.getElementById("rvComm").value || 0);
  const h = Number(document.getElementById("rvHunger").value || 0);
  document.getElementById("rvTotal").textContent = `${n + ex + c + h} / 100`;
}
["rvNetwork", "rvExecution", "rvComm", "rvHunger"].forEach((id) => {
  document.getElementById(id).addEventListener("input", updateRubricTotal);
});

document.getElementById("reviewForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("rvId").value;
  document.getElementById("rvError").textContent = "";
  try {
    await api(`/api/admin/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        score_network: document.getElementById("rvNetwork").value,
        score_execution: document.getElementById("rvExecution").value,
        score_communication: document.getElementById("rvComm").value,
        score_hunger: document.getElementById("rvHunger").value,
        status: document.getElementById("rvStatus").value,
        college_tier: document.getElementById("rvTier").value,
        reviewer_notes: document.getElementById("rvNotes").value,
        awardOnboarding: document.getElementById("rvAwardOnboarding").checked
      })
    });
    closeModals();
    await Promise.all([loadOverview(), loadApplications(), loadFellows()]);
  } catch (err) {
    document.getElementById("rvError").textContent = err.message;
  }
});

document.getElementById("rvDeleteBtn").addEventListener("click", async () => {
  const id = document.getElementById("rvId").value;
  if (!confirm("Delete this application permanently?")) return;
  await api(`/api/admin/applications/${id}`, { method: "DELETE" });
  closeModals();
  await Promise.all([loadOverview(), loadApplications(), loadFellows()]);
});

/* ---------- Award Points Modal ---------- */
function populateActivitySelect() {
  const sel = document.getElementById("ptActivity");
  sel.innerHTML = Object.entries(pointRules)
    .map(([key, r]) => `<option value="${esc(key)}">${esc(r.label)} (+${r.points} pts)</option>`)
    .join("");
  updateRuleDesc();
}

function updateRuleDesc() {
  const key = document.getElementById("ptActivity").value;
  const r = pointRules[key];
  document.getElementById("ptRuleDesc").textContent = r ? r.description : "";
}
document.getElementById("ptActivity").addEventListener("change", updateRuleDesc);

function renderAuditList(fellow) {
  const list = document.getElementById("ptAuditList");
  if (!fellow.events || !fellow.events.length) {
    list.innerHTML = `<p class="muted">No points logged yet.</p>`;
    return;
  }
  list.innerHTML = fellow.events
    .map(
      (ev) => `<div class="audit-item">
        <div>
          <strong>${esc((pointRules[ev.activity_type] && pointRules[ev.activity_type].label) || ev.activity_type)}</strong>
          <small>${esc(ev.awarded_month)} · qty ${ev.quantity}${ev.event_tag ? " · #" + esc(ev.event_tag) : ""}${ev.proof_note ? " · " + esc(ev.proof_note) : ""}</small>
        </div>
        <div class="action-group" style="align-items:center;">
          <strong class="text-lime">+${ev.points}</strong>
          <button class="btn btn-danger btn-sm" data-revoke-id="${ev.id}">Undo</button>
        </div>
      </div>`
    )
    .join("");
}

function openPointsModal(fellowId) {
  const f = fellowsCache.find((x) => x.id === fellowId);
  if (!f) return;
  document.getElementById("ptFellowId").value = f.id;
  document.getElementById("ptCode").textContent = f.code;
  document.getElementById("ptName").textContent = f.full_name;
  document.getElementById("ptSummary").textContent = `${f.college} · ${f.total_points} pts · ${f.tier_label}`;
  document.getElementById("ptMonth").value = new Date().toISOString().slice(0, 7);
  document.getElementById("ptQty").value = 1;
  document.getElementById("ptTag").value = "";
  document.getElementById("ptProof").value = "";
  document.getElementById("ptError").textContent = "";
  document.getElementById("ptSuccess").textContent = "";
  renderAuditList(f);
  document.getElementById("pointsModal").hidden = false;
}

document.getElementById("fellowsTableBody").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-points-id]");
  if (!btn) return;
  openPointsModal(Number(btn.dataset.pointsId));
});

document.getElementById("pointsForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fellowId = Number(document.getElementById("ptFellowId").value);
  const errEl = document.getElementById("ptError");
  const okEl = document.getElementById("ptSuccess");
  errEl.textContent = "";
  okEl.textContent = "";

  try {
    const res = await api(`/api/admin/fellows/${fellowId}/points`, {
      method: "POST",
      body: JSON.stringify({
        activityType: document.getElementById("ptActivity").value,
        quantity: Number(document.getElementById("ptQty").value),
        awardedMonth: document.getElementById("ptMonth").value,
        eventTag: document.getElementById("ptTag").value,
        proofNote: document.getElementById("ptProof").value
      })
    });
    okEl.textContent = `✓ Awarded +${res.pointsAwarded} verified points!`;
    await Promise.all([loadOverview(), loadFellows()]);
    const updated = fellowsCache.find((x) => x.id === fellowId);
    if (updated) {
      document.getElementById("ptSummary").textContent = `${updated.college} · ${updated.total_points} pts · ${updated.tier_label}`;
      renderAuditList(updated);
    }
  } catch (err) {
    errEl.textContent = err.message;
  }
});

document.getElementById("ptAuditList").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-revoke-id]");
  if (!btn) return;
  const evId = Number(btn.dataset.revokeId);
  const fellowId = Number(document.getElementById("ptFellowId").value);
  await api(`/api/admin/points/${evId}`, { method: "DELETE" });
  await Promise.all([loadOverview(), loadFellows()]);
  const updated = fellowsCache.find((x) => x.id === fellowId);
  if (updated) {
    document.getElementById("ptSummary").textContent = `${updated.college} · ${updated.total_points} pts · ${updated.tier_label}`;
    renderAuditList(updated);
  }
});

/* ---------- Task Proof Approve / Reject ---------- */
document.getElementById("tasksTableBody")?.addEventListener("click", async (e) => {
  const errEl = document.getElementById("tasksError");
  if (errEl) errEl.textContent = "";
  const approveBtn = e.target.closest("[data-task-approve]");
  const rejectBtn = e.target.closest("[data-task-reject]");
  if (!approveBtn && !rejectBtn) return;

  const id = approveBtn ? approveBtn.dataset.taskApprove : rejectBtn.dataset.taskReject;
  const decision = approveBtn ? "approved" : "rejected";
  const reviewerNote = decision === "rejected" ? (prompt("Reason for rejection (shown to CA):") || "Please re-submit with clearer proof.") : "Verified by E-Cell DTU Core";

  try {
    await api(`/api/admin/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ decision, reviewerNote })
    });
    await Promise.all([loadOverview(), loadTasks(), loadFellows()]);
  } catch (err) {
    if (errEl) errEl.textContent = err.message;
  }
});

/* ---------- MoU Inline Save ---------- */
document.getElementById("mouTableBody").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-mou-save]");
  if (!btn) return;
  const id = btn.dataset.mouSave;
  const status = document.querySelector(`[data-mou-status="${id}"]`).value;
  const notes = document.querySelector(`[data-mou-notes="${id}"]`).value;
  await api(`/api/admin/mou/${id}`, { method: "PATCH", body: JSON.stringify({ status, notes }) });
  btn.textContent = "Saved ✓";
  setTimeout(() => (btn.textContent = "Save"), 1400);
  await loadOverview();
});

init();
