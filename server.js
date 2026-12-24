"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const {
  db,
  POINT_RULES,
  getTier,
  generateUniqueFellowCode,
  generateRefId,
  getFellowWithMetrics,
  awardPoints
} = require("./db");

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || (process.env.PORT ? "0.0.0.0" : "127.0.0.1");
// Override in production via environment variable: ADMIN_PASSWORD="your-strong-password"
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "ecelldtu2026";
const TOTAL_SEATS = 250;
const COOKIE_NAME = "evf_admin_session";
const FELLOW_COOKIE_NAME = "evf_fellow_session";

function cookieFlags(req, maxAge) {
  const isHttps = String(req.headers["x-forwarded-proto"] || "").includes("https") || process.env.NODE_ENV === "production";
  return `HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${isHttps ? "; Secure" : ""}`;
}

const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

// Strict allowlist of public static files (blocks server.js, db.js, data/*, dotfiles)
const ALLOWED_PUBLIC_FILES = new Set([
  "index.html",
  "styles.css",
  "app.js",
  "admin.html",
  "admin.css",
  "admin.js",
  "portal.html",
  "portal.css",
  "portal.js",
  "leaderboard.html",
  "verify.html"
]);

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end(body);
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const headers = { "Content-Type": contentType };
    if (ext === ".html") headers["Cache-Control"] = "no-store";
    res.writeHead(200, headers);
    res.end(content);
  });
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    out[key] = decodeURIComponent(val);
  }
  return out;
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8").trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function countWords(text) {
  const t = String(text || "").trim();
  return t ? t.split(/\s+/).length : 0;
}

function safeEqual(a, b) {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

function requireAdmin(req, res) {
  const token = parseCookies(req)[COOKIE_NAME];
  if (!token) {
    sendJson(res, 401, { error: "Admin authentication required." });
    return null;
  }
  const session = db
    .prepare("SELECT token, expires_at FROM sessions WHERE token = ? AND datetime(expires_at) > datetime('now')")
    .get(token);
  if (!session) {
    sendJson(res, 401, { error: "Session expired. Please sign in again." });
    return null;
  }
  return session;
}

function requireFellow(req, res) {
  const token = parseCookies(req)[FELLOW_COOKIE_NAME];
  if (!token) {
    sendJson(res, 401, { error: "Please sign in with your email and EVF-XXXX code." });
    return null;
  }
  const session = db
    .prepare(
      `SELECT fs.token, fs.fellow_id FROM fellow_sessions fs
       JOIN fellows f ON f.id = fs.fellow_id
       WHERE fs.token = ? AND f.active = 1 AND datetime(fs.expires_at) > datetime('now')`
    )
    .get(token);
  if (!session) {
    sendJson(res, 401, { error: "Session expired. Please sign in again." });
    return null;
  }
  const fellow = db.prepare("SELECT * FROM fellows WHERE id = ?").get(session.fellow_id);
  return fellow;
}

function isValidHttpUrl(str) {
  if (!str) return true;
  try {
    const u = new URL(str);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function csvEscape(value) {
  const s = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@]/.test(s) ? "'" + s : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function buildCsv(headers, rows) {
  const lines = [headers.map(csvEscape).join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => csvEscape(row[h])).join(","));
  }
  return lines.join("\r\n");
}

function handleApi(req, res, url) {
  const { pathname, searchParams } = url;
  const method = req.method;

  // ---------- Health ----------
  if (method === "GET" && pathname === "/api/health") {
    return sendJson(res, 200, { ok: true, database: "sqlite", time: new Date().toISOString() });
  }

  // ---------- Public Cohort Stats ----------
  if (method === "GET" && pathname === "/api/stats") {
    const activeFellows = db.prepare("SELECT COUNT(*) AS c FROM fellows WHERE active = 1").get().c;
    const totalApps = db.prepare("SELECT COUNT(*) AS c FROM applications").get().c;
    const campuses = db.prepare("SELECT COUNT(DISTINCT LOWER(college)) AS c FROM fellows WHERE active = 1").get().c;
    const startups = db
      .prepare("SELECT COALESCE(SUM(quantity), 0) AS c FROM point_events WHERE activity_type = 'startup_scouted'")
      .get().c;
    const mous = db
      .prepare("SELECT COALESCE(SUM(quantity), 0) AS c FROM point_events WHERE activity_type = 'society_mou'")
      .get().c;
    return sendJson(res, 200, {
      totalSeats: TOTAL_SEATS,
      filledSeats: activeFellows,
      seatsRemaining: Math.max(0, TOTAL_SEATS - activeFellows),
      totalApplications: totalApps,
      campusesActive: campuses,
      startupsScouted: startups,
      mousSigned: mous
    });
  }

  // ---------- Public Application Submit ----------
  if (method === "POST" && pathname === "/api/apply") {
    return readJsonBody(req)
      .then((b) => {
        const required = ["fullName", "email", "phone", "college", "city", "degree", "linkedin", "footprint", "scenario1", "scenario2", "track", "examMonth"];
        for (const key of required) {
          if (!String(b[key] || "").trim()) {
            return sendJson(res, 400, { error: `Missing required field: ${key}` });
          }
        }
        const email = String(b.email).trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return sendJson(res, 400, { error: "Please enter a valid email address." });
        }
        if (countWords(b.scenario1) > 100) {
          return sendJson(res, 400, { error: "Scenario Q1 must be 100 words or fewer." });
        }
        if (countWords(b.scenario2) > 80) {
          return sendJson(res, 400, { error: "Scenario Q2 must be 80 words or fewer." });
        }
        const existing = db.prepare("SELECT ref_id FROM applications WHERE LOWER(email) = ?").get(email);
        if (existing) {
          return sendJson(res, 409, {
            error: `An application with ${email} already exists (Ref: ${existing.ref_id}).`
          });
        }

        const track = b.track === "Regional Cluster Lead" ? "Regional Cluster Lead" : "Campus Venture Fellow";
        const refId = generateRefId("EVF-APP");
        const allowedTiers = new Set(["A", "B", "C"]);
        const collegeTier = allowedTiers.has(b.collegeTier) ? b.collegeTier : "A";

        const info = db
          .prepare(
            `INSERT INTO applications (
              ref_id, full_name, email, phone, college, college_tier, city, degree, linkedin,
              footprint, scenario1, scenario2, track, video_url, exam_month, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted')`
          )
          .run(
            refId,
            String(b.fullName).trim(),
            email,
            String(b.phone).trim(),
            String(b.college).trim(),
            collegeTier,
            String(b.city).trim(),
            String(b.degree).trim(),
            String(b.linkedin).trim(),
            String(b.footprint).trim(),
            String(b.scenario1).trim(),
            String(b.scenario2).trim(),
            track,
            String(b.videoUrl || "").trim(),
            String(b.examMonth).trim()
          );

        return sendJson(res, 201, {
          ok: true,
          id: Number(info.lastInsertRowid),
          refId,
          fullName: String(b.fullName).trim(),
          college: String(b.college).trim(),
          track
        });
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  // ---------- Public Society MoU Submit ----------
  if (method === "POST" && pathname === "/api/mou") {
    return readJsonBody(req)
      .then((b) => {
        const contactName = String(b.contactName || "").trim();
        const societyCollege = String(b.societyCollege || "").trim();
        const contactInfo = String(b.contactInfo || "").trim();
        if (!contactName || !societyCollege || !contactInfo) {
          return sendJson(res, 400, { error: "Please complete all fields." });
        }
        const refId = generateRefId("MOU");
        db.prepare(
          "INSERT INTO mou_requests (ref_id, contact_name, society_college, contact_info, status) VALUES (?, ?, ?, ?, 'new')"
        ).run(refId, contactName, societyCollege, contactInfo);
        return sendJson(res, 201, { ok: true, refId });
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  // ---------- Public Leaderboard + Inter-College EPL ----------
  if (method === "GET" && pathname === "/api/leaderboard") {
    const rawFellows = db.prepare("SELECT * FROM fellows WHERE active = 1").all();
    const enriched = rawFellows
      .map(getFellowWithMetrics)
      .sort((a, b) => b.total_points - a.total_points || a.full_name.localeCompare(b.full_name))
      .map((f, idx) => ({
        rank: idx + 1,
        code: f.code,
        full_name: f.full_name,
        college: f.college,
        college_tier: f.college_tier,
        city: f.city,
        track: f.track,
        total_points: f.total_points,
        tier: f.tier,
        tier_label: f.tier_label,
        attendees_driven: f.attendees_driven,
        startups_scouted: f.startups_scouted,
        mous_signed: f.mous_signed,
        activations_hosted: f.activations_hosted
      }));

    // Inter-College Entrepreneurship Premier League (EPL)
    const eplMap = new Map();
    for (const f of enriched) {
      const key = f.college.trim().toLowerCase();
      if (!eplMap.has(key)) {
        eplMap.set(key, {
          college: f.college,
          city: f.city,
          college_tier: f.college_tier,
          fellows: 0,
          total_points: 0,
          startups_scouted: 0,
          mous_signed: 0
        });
      }
      const entry = eplMap.get(key);
      entry.fellows += 1;
      entry.total_points += f.total_points;
      entry.startups_scouted += f.startups_scouted;
      entry.mous_signed += f.mous_signed;
    }
    const epl = Array.from(eplMap.values())
      .sort((a, b) => b.total_points - a.total_points)
      .map((c, idx) => ({ rank: idx + 1, ...c }));

    return sendJson(res, 200, { fellows: enriched, epl });
  }

  // ---------- Public QR-Verified Impact Dossier ----------
  if (method === "GET" && pathname.startsWith("/api/verify/")) {
    const code = decodeURIComponent(pathname.replace("/api/verify/", "")).trim().toUpperCase();
    const row = db.prepare("SELECT * FROM fellows WHERE UPPER(code) = ? AND active = 1").get(code);
    if (!row) {
      return sendJson(res, 404, { error: `No verified Fellow found for code "${code}".` });
    }
    const data = getFellowWithMetrics(row);
    return sendJson(res, 200, {
      verified: true,
      code: data.code,
      full_name: data.full_name,
      college: data.college,
      city: data.city,
      track: data.track,
      joined_at: data.joined_at,
      total_points: data.total_points,
      tier: data.tier,
      tier_label: data.tier_label,
      attendees_driven: data.attendees_driven,
      startups_scouted: data.startups_scouted,
      mous_signed: data.mous_signed,
      activations_hosted: data.activations_hosted,
      posts_published: data.posts_published,
      events: data.events.map((ev) => ({
        activity_label: (POINT_RULES[ev.activity_type] && POINT_RULES[ev.activity_type].label) || ev.activity_type,
        points: ev.points,
        quantity: ev.quantity,
        proof_note: ev.proof_note,
        awarded_month: ev.awarded_month
      }))
    });
  }

  // ---------- Fellow / CA Auth & Portal ----------
  if (method === "POST" && pathname === "/api/fellow/login") {
    return readJsonBody(req)
      .then((b) => {
        const email = String(b.email || "").trim().toLowerCase();
        const code = String(b.code || "").trim().toUpperCase();
        if (!email || !code) {
          return sendJson(res, 400, { error: "Enter both your registered email and EVF-XXXX code." });
        }
        const fellow = db
          .prepare("SELECT * FROM fellows WHERE LOWER(email) = ? AND UPPER(code) = ? AND active = 1")
          .get(email, code);
        if (!fellow) {
          return sendJson(res, 401, { error: "No active Venture Fellow matches that email and code." });
        }
        const token = crypto.randomBytes(24).toString("hex");
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().replace("T", " ").slice(0, 19);
        db.prepare("INSERT INTO fellow_sessions (token, fellow_id, expires_at) VALUES (?, ?, ?)").run(token, fellow.id, expiresAt);
        return sendJson(
          res,
          200,
          { ok: true, code: fellow.code, fullName: fellow.full_name },
          {
            "Set-Cookie": `${FELLOW_COOKIE_NAME}=${encodeURIComponent(token)}; ${cookieFlags(req, 604800)}`
          }
        );
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  if (method === "POST" && pathname === "/api/fellow/logout") {
    const token = parseCookies(req)[FELLOW_COOKIE_NAME];
    if (token) db.prepare("DELETE FROM fellow_sessions WHERE token = ?").run(token);
    return sendJson(
      res,
      200,
      { ok: true },
      { "Set-Cookie": `${FELLOW_COOKIE_NAME}=; ${cookieFlags(req, 0)}` }
    );
  }

  if (method === "GET" && pathname === "/api/fellow/me") {
    const fellowRow = requireFellow(req, res);
    if (!fellowRow) return;
    const fellow = getFellowWithMetrics(fellowRow);
    const submissions = db
      .prepare("SELECT * FROM task_submissions WHERE fellow_id = ? ORDER BY id DESC")
      .all(fellowRow.id);
    return sendJson(res, 200, { fellow, rules: POINT_RULES, submissions });
  }

  if (method === "POST" && pathname === "/api/fellow/tasks") {
    const fellowRow = requireFellow(req, res);
    if (!fellowRow) return;
    return readJsonBody(req)
      .then((b) => {
        const activityType = String(b.activityType || "").trim();
        const rule = POINT_RULES[activityType];
        if (!rule) return sendJson(res, 400, { error: "Please select a valid task / activity." });

        const qty = Math.min(50, Math.max(1, Math.floor(Number(b.quantity) || 1)));
        const proofUrl = String(b.proofUrl || "").trim();
        if (!isValidHttpUrl(proofUrl)) {
          return sendJson(res, 400, { error: "Proof link must start with https:// or http://." });
        }
        const proofNote = String(b.proofNote || "").trim();
        if (!proofNote) {
          return sendJson(res, 400, { error: "Please add a short proof description." });
        }
        const eventTag = String(b.eventTag || "").trim().slice(0, 60);
        const month = /^\d{4}-\d{2}$/.test(String(b.awardedMonth || ""))
          ? String(b.awardedMonth)
          : new Date().toISOString().slice(0, 7);
        const refId = generateRefId("TSK");

        const info = db
          .prepare(
            `INSERT INTO task_submissions (ref_id, fellow_id, activity_type, quantity, event_tag, proof_url, proof_note, awarded_month, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
          )
          .run(refId, fellowRow.id, activityType, qty, eventTag, proofUrl, proofNote.slice(0, 500), month);

        const created = db.prepare("SELECT * FROM task_submissions WHERE id = ?").get(Number(info.lastInsertRowid));
        return sendJson(res, 201, { ok: true, submission: created });
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  // ---------- Admin Auth ----------
  if (method === "POST" && pathname === "/api/admin/login") {
    return readJsonBody(req)
      .then((b) => {
        const pass = String(b.password || "");
        if (!safeEqual(pass, ADMIN_PASSWORD)) {
          return sendJson(res, 401, { error: "Invalid admin password." });
        }
        const token = crypto.randomBytes(24).toString("hex");
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().replace("T", " ").slice(0, 19);
        db.prepare("INSERT INTO sessions (token, expires_at) VALUES (?, ?)").run(token, expiresAt);
        return sendJson(
          res,
          200,
          { ok: true },
          {
            "Set-Cookie": `${COOKIE_NAME}=${encodeURIComponent(token)}; ${cookieFlags(req, 604800)}`
          }
        );
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  if (method === "POST" && pathname === "/api/admin/logout") {
    const token = parseCookies(req)[COOKIE_NAME];
    if (token) db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return sendJson(
      res,
      200,
      { ok: true },
      { "Set-Cookie": `${COOKIE_NAME}=; ${cookieFlags(req, 0)}` }
    );
  }

  if (method === "GET" && pathname === "/api/admin/me") {
    const session = requireAdmin(req, res);
    if (!session) return;
    return sendJson(res, 200, { authenticated: true });
  }

  // ---------- Admin Overview ----------
  if (method === "GET" && pathname === "/api/admin/overview") {
    if (!requireAdmin(req, res)) return;
    const statusRows = db.prepare("SELECT status, COUNT(*) AS c FROM applications GROUP BY status").all();
    const byStatus = { submitted: 0, shortlisted: 0, approved: 0, waitlisted: 0, rejected: 0 };
    for (const r of statusRows) byStatus[r.status] = r.c;

    const tierRows = db.prepare("SELECT college_tier, COUNT(*) AS c FROM fellows WHERE active = 1 GROUP BY college_tier").all();
    const byTier = { A: 0, B: 0, C: 0 };
    for (const r of tierRows) byTier[r.college_tier] = r.c;

    const totalApps = db.prepare("SELECT COUNT(*) AS c FROM applications").get().c;
    const activeFellows = db.prepare("SELECT COUNT(*) AS c FROM fellows WHERE active = 1").get().c;
    const totalPoints = db.prepare("SELECT COALESCE(SUM(points), 0) AS c FROM point_events").get().c;
    const mouNew = db.prepare("SELECT COUNT(*) AS c FROM mou_requests WHERE status = 'new'").get().c;
    const pendingTasks = db.prepare("SELECT COUNT(*) AS c FROM task_submissions WHERE status = 'pending'").get().c;

    return sendJson(res, 200, {
      totalSeats: TOTAL_SEATS,
      totalApplications: totalApps,
      activeFellows,
      totalPointsIssued: totalPoints,
      newMouInquiries: mouNew,
      pendingTasks,
      byStatus,
      byCollegeTier: byTier
    });
  }

  // ---------- Admin Points Rules ----------
  if (method === "GET" && pathname === "/api/admin/points-rules") {
    if (!requireAdmin(req, res)) return;
    return sendJson(res, 200, { rules: POINT_RULES });
  }

  // ---------- Admin Applications List ----------
  if (method === "GET" && pathname === "/api/admin/applications") {
    if (!requireAdmin(req, res)) return;
    const status = searchParams.get("status") || "";
    const track = searchParams.get("track") || "";
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    const clauses = [];
    const params = [];
    if (status && status !== "all") {
      clauses.push("status = ?");
      params.push(status);
    }
    if (track && track !== "all") {
      clauses.push("track = ?");
      params.push(track);
    }
    if (search) {
      clauses.push("(LOWER(full_name) LIKE ? OR LOWER(college) LIKE ? OR LOWER(email) LIKE ? OR LOWER(ref_id) LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const rows = db
      .prepare(`SELECT * FROM applications ${where} ORDER BY total_score DESC, id DESC`)
      .all(...params);

    return sendJson(res, 200, { applications: rows });
  }

  // ---------- Admin Update / Score / Approve Application ----------
  if (method === "PATCH" && /^\/api\/admin\/applications\/\d+$/.test(pathname)) {
    if (!requireAdmin(req, res)) return;
    const id = Number(pathname.split("/").pop());
    const app = db.prepare("SELECT * FROM applications WHERE id = ?").get(id);
    if (!app) return sendJson(res, 404, { error: "Application not found." });

    return readJsonBody(req)
      .then((b) => {
        const clamp = (val, min, max, fallback) => {
          if (val === undefined || val === null || val === "") return fallback;
          const n = Math.floor(Number(val));
          if (Number.isNaN(n)) return fallback;
          return Math.min(max, Math.max(min, n));
        };

        const scoreNetwork = clamp(b.score_network, 0, 30, app.score_network);
        const scoreExecution = clamp(b.score_execution, 0, 30, app.score_execution);
        const scoreCommunication = clamp(b.score_communication, 0, 20, app.score_communication);
        const scoreHunger = clamp(b.score_hunger, 0, 20, app.score_hunger);
        const totalScore = scoreNetwork + scoreExecution + scoreCommunication + scoreHunger;

        const validStatuses = new Set(["submitted", "shortlisted", "approved", "waitlisted", "rejected"]);
        const nextStatus = validStatuses.has(b.status) ? b.status : app.status;
        const validTiers = new Set(["A", "B", "C"]);
        const collegeTier = validTiers.has(b.college_tier) ? b.college_tier : app.college_tier;
        const notes = b.reviewer_notes !== undefined ? String(b.reviewer_notes).trim() : app.reviewer_notes;

        let fellowCode = app.fellow_code;

        // Auto-provision official Fellow record with unique EVF-XXXX code when approved!
        if (nextStatus === "approved" && !fellowCode) {
          fellowCode = generateUniqueFellowCode();
          const fInfo = db
            .prepare(
              `INSERT INTO fellows (application_id, code, full_name, email, college, college_tier, city, track)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
            )
            .run(id, fellowCode, app.full_name, app.email, app.college, collegeTier, app.city, app.track);
          // Sync college tier if changed later
          if (b.awardOnboarding === true) {
            awardPoints(Number(fInfo.lastInsertRowid), {
              activityType: "onboarding_sprint",
              quantity: 1,
              eventTag: "cohort-1",
              proofNote: "Awarded on approval"
            });
          }
        } else if (fellowCode) {
          db.prepare("UPDATE fellows SET college_tier = ?, active = ? WHERE code = ?").run(
            collegeTier,
            nextStatus === "approved" ? 1 : 0,
            fellowCode
          );
        }

        db.prepare(
          `UPDATE applications
           SET status = ?, college_tier = ?, score_network = ?, score_execution = ?,
               score_communication = ?, score_hunger = ?, total_score = ?,
               reviewer_notes = ?, fellow_code = ?, updated_at = datetime('now')
           WHERE id = ?`
        ).run(
          nextStatus, collegeTier, scoreNetwork, scoreExecution,
          scoreCommunication, scoreHunger, totalScore, notes, fellowCode, id
        );

        const updated = db.prepare("SELECT * FROM applications WHERE id = ?").get(id);
        return sendJson(res, 200, { ok: true, application: updated });
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  if (method === "DELETE" && /^\/api\/admin\/applications\/\d+$/.test(pathname)) {
    if (!requireAdmin(req, res)) return;
    const id = Number(pathname.split("/").pop());
    db.prepare("DELETE FROM applications WHERE id = ?").run(id);
    return sendJson(res, 200, { ok: true });
  }

  // ---------- Admin Fellows & Points ----------
  if (method === "GET" && pathname === "/api/admin/fellows") {
    if (!requireAdmin(req, res)) return;
    const fellows = db.prepare("SELECT * FROM fellows ORDER BY id DESC").all().map(getFellowWithMetrics);
    fellows.sort((a, b) => b.total_points - a.total_points);
    return sendJson(res, 200, { fellows });
  }

  if (method === "POST" && /^\/api\/admin\/fellows\/\d+\/points$/.test(pathname)) {
    if (!requireAdmin(req, res)) return;
    const fellowId = Number(pathname.split("/")[4]);
    return readJsonBody(req)
      .then((b) => {
        const result = awardPoints(fellowId, {
          activityType: b.activityType,
          quantity: b.quantity,
          eventTag: b.eventTag || "",
          proofNote: b.proofNote || "",
          awardedMonth: b.awardedMonth
        });
        if (!result.ok) return sendJson(res, result.status, { error: result.error });
        return sendJson(res, 201, result);
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  if (method === "DELETE" && /^\/api\/admin\/points\/\d+$/.test(pathname)) {
    if (!requireAdmin(req, res)) return;
    const evId = Number(pathname.split("/").pop());
    db.prepare("DELETE FROM point_events WHERE id = ?").run(evId);
    return sendJson(res, 200, { ok: true });
  }

  // ---------- Admin Task Proof Review Queue ----------
  if (method === "GET" && pathname === "/api/admin/tasks") {
    if (!requireAdmin(req, res)) return;
    const status = searchParams.get("status") || "all";
    const where = status && status !== "all" ? "WHERE t.status = ?" : "";
    const params = status && status !== "all" ? [status] : [];
    const rows = db
      .prepare(
        `SELECT t.*, f.code AS fellow_code, f.full_name AS fellow_name, f.college AS fellow_college
         FROM task_submissions t
         JOIN fellows f ON f.id = t.fellow_id
         ${where}
         ORDER BY CASE t.status WHEN 'pending' THEN 0 ELSE 1 END, t.id DESC`
      )
      .all(...params);
    return sendJson(res, 200, { tasks: rows });
  }

  if (method === "PATCH" && /^\/api\/admin\/tasks\/\d+$/.test(pathname)) {
    if (!requireAdmin(req, res)) return;
    const id = Number(pathname.split("/").pop());
    const task = db.prepare("SELECT * FROM task_submissions WHERE id = ?").get(id);
    if (!task) return sendJson(res, 404, { error: "Task submission not found." });
    if (task.status !== "pending") {
      return sendJson(res, 409, { error: `This task has already been ${task.status}.` });
    }
    return readJsonBody(req)
      .then((b) => {
        const decision = b.decision === "approved" ? "approved" : b.decision === "rejected" ? "rejected" : null;
        if (!decision) return sendJson(res, 400, { error: "Decision must be 'approved' or 'rejected'." });
        const reviewerNote = String(b.reviewerNote || "").trim().slice(0, 300);

        let pointsAwarded = 0;
        if (decision === "approved") {
          const result = awardPoints(task.fellow_id, {
            activityType: task.activity_type,
            quantity: task.quantity,
            eventTag: task.event_tag,
            proofNote: task.proof_note || `Task ${task.ref_id}`,
            awardedMonth: task.awarded_month
          });
          if (!result.ok) return sendJson(res, result.status, { error: result.error });
          pointsAwarded = result.pointsAwarded;
        }

        db.prepare(
          `UPDATE task_submissions
           SET status = ?, points_awarded = ?, reviewer_note = ?, reviewed_at = datetime('now')
           WHERE id = ?`
        ).run(decision, pointsAwarded, reviewerNote, id);

        const updated = db.prepare("SELECT * FROM task_submissions WHERE id = ?").get(id);
        return sendJson(res, 200, { ok: true, task: updated, pointsAwarded });
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  // ---------- Admin MoU Inquiries ----------
  if (method === "GET" && pathname === "/api/admin/mou") {
    if (!requireAdmin(req, res)) return;
    const rows = db.prepare("SELECT * FROM mou_requests ORDER BY id DESC").all();
    return sendJson(res, 200, { requests: rows });
  }

  if (method === "PATCH" && /^\/api\/admin\/mou\/\d+$/.test(pathname)) {
    if (!requireAdmin(req, res)) return;
    const id = Number(pathname.split("/").pop());
    return readJsonBody(req)
      .then((b) => {
        const existing = db.prepare("SELECT * FROM mou_requests WHERE id = ?").get(id);
        if (!existing) return sendJson(res, 404, { error: "MoU request not found." });
        const valid = new Set(["new", "contacted", "signed", "archived"]);
        const nextStatus = valid.has(b.status) ? b.status : existing.status;
        const notes = b.notes !== undefined ? String(b.notes).trim() : existing.notes;
        db.prepare("UPDATE mou_requests SET status = ?, notes = ? WHERE id = ?").run(nextStatus, notes, id);
        return sendJson(res, 200, { ok: true, request: db.prepare("SELECT * FROM mou_requests WHERE id = ?").get(id) });
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  // ---------- Admin CSV Export (Google Sheets / Autocrat backup) ----------
  if (method === "GET" && pathname === "/api/admin/export.csv") {
    if (!requireAdmin(req, res)) return;
    const type = searchParams.get("type") || "applications";
    let csv = "";
    let filename = `${type}.csv`;

    if (type === "applications") {
      const rows = db.prepare("SELECT * FROM applications ORDER BY total_score DESC, id DESC").all();
      csv = buildCsv(
        ["ref_id", "full_name", "email", "phone", "college", "college_tier", "city", "degree", "track", "status", "total_score", "fellow_code", "exam_month", "created_at"],
        rows
      );
    } else if (type === "fellows") {
      const rows = db.prepare("SELECT * FROM fellows").all().map(getFellowWithMetrics);
      csv = buildCsv(
        ["code", "full_name", "email", "college", "college_tier", "city", "track", "total_points", "tier_label", "attendees_driven", "startups_scouted", "mous_signed", "activations_hosted"],
        rows
      );
    } else if (type === "points") {
      const rows = db
        .prepare(
          `SELECT p.id, f.code, f.full_name, f.college, p.activity_type, p.points, p.quantity, p.event_tag, p.proof_note, p.awarded_month, p.created_at
           FROM point_events p JOIN fellows f ON f.id = p.fellow_id ORDER BY p.id DESC`
        )
        .all();
      csv = buildCsv(
        ["id", "code", "full_name", "college", "activity_type", "points", "quantity", "event_tag", "proof_note", "awarded_month", "created_at"],
        rows
      );
    } else if (type === "mou") {
      const rows = db.prepare("SELECT * FROM mou_requests ORDER BY id DESC").all();
      csv = buildCsv(["ref_id", "contact_name", "society_college", "contact_info", "status", "notes", "created_at"], rows);
    } else {
      return sendJson(res, 400, { error: "Unknown export type." });
    }

    res.writeHead(200, {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store"
    });
    return res.end(csv);
  }

  return sendJson(res, 404, { error: "API route not found." });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
  const { pathname } = url;

  if (pathname.startsWith("/api/")) {
    return handleApi(req, res, url);
  }

  // Clean page routes
  if (pathname === "/" || pathname === "/fellows") {
    return sendFile(res, path.join(ROOT, "index.html"));
  }
  if (pathname === "/admin" || pathname === "/admin/") {
    return sendFile(res, path.join(ROOT, "admin.html"));
  }
  if (pathname === "/portal" || pathname === "/portal/" || pathname === "/ca") {
    return sendFile(res, path.join(ROOT, "portal.html"));
  }
  if (pathname === "/leaderboard" || pathname === "/leaderboard/") {
    return sendFile(res, path.join(ROOT, "leaderboard.html"));
  }
  if (pathname.startsWith("/verify/")) {
    return sendFile(res, path.join(ROOT, "verify.html"));
  }

  // Public assets directory
  if (pathname.startsWith("/assets/")) {
    const safeRel = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, "");
    const resolved = path.join(ROOT, safeRel);
    if (!resolved.startsWith(path.join(ROOT, "assets") + path.sep)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    return sendFile(res, resolved);
  }

  // Explicitly allowlisted root static files only
  const cleanName = pathname.replace(/^\/+/, "");
  if (ALLOWED_PUBLIC_FILES.has(cleanName)) {
    return sendFile(res, path.join(ROOT, cleanName));
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(PORT, HOST, () => {
  console.log(`E-Cell DTU Venture Fellows server running at http://${HOST}:${PORT}`);
  console.log(`  Landing page: http://${HOST}:${PORT}/`);
  console.log(`  Admin portal: http://${HOST}:${PORT}/admin  (ADMIN_PASSWORD env or local default)`);
  console.log(`  Leaderboard:  http://${HOST}:${PORT}/leaderboard`);
  console.log(`  Verify demo:  http://${HOST}:${PORT}/verify/EVF-2047`);
});
