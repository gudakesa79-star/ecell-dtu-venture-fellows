"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const DB_PATH = path.join(DATA_DIR, "fellows.db");

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

// Exact point rules & anti-fraud caps from the E-Cell DTU Venture Fellows blueprint
const POINT_RULES = {
  onboarding_sprint: {
    label: "Onboarding Sprint Completion",
    points: 100,
    capType: "tenure",
    capCount: 1,
    description: "Quiz >=80% + Campus Map submitted (one-time)"
  },
  free_event_attended: {
    label: "Verified Free Event Registration (Attended)",
    points: 15,
    capType: "none",
    capCount: null,
    description: "EVF-XXXX code + Zoom/offline QR check-in (uncapped)"
  },
  paid_comp_entry: {
    label: "Verified Paid / Competition Team Entry",
    points: 40,
    capType: "none",
    capCount: null,
    description: "EVF-XXXX code + Round 1 deck submitted (uncapped)"
  },
  raw_noshow: {
    label: "Raw Registration (No-Show)",
    points: 2,
    capType: "event",
    capPoints: 40,
    description: "Registered via code only — max 40 pts per event (anti-farming)"
  },
  original_post: {
    label: "Original LinkedIn Post / IG Reel",
    points: 40,
    capType: "month",
    capCount: 2,
    description: "Original storytelling tagged @ecelldtu (max 2/month)"
  },
  content_bonus: {
    label: "High-Engagement Content Bonus",
    points: 30,
    capType: "month",
    capCount: 1,
    description: "1,500+ organic views or 25+ meaningful comments (max 1/month)"
  },
  startup_scouted: {
    label: "Campus Startup / Builder Scouted",
    points: 50,
    capType: "month",
    capCount: 3,
    description: "Verified founder completes Directory form & confirms referral (max 3/month)"
  },
  society_mou: {
    label: "Signed College Society MoU",
    points: 150,
    capType: "tenure",
    capCount: 2,
    description: "Official Society President email/MoU + co-branded post (max 2/tenure)"
  },
  on_ground_activation: {
    label: "On-Ground Campus Activation (25+ Attendees)",
    points: 250,
    capType: "tenure",
    capCount: 2,
    description: "Geotagged photos + verified QR sheet of 25+ unique emails (max 2/tenure)"
  },
  monthly_pulse: {
    label: "Monthly Pulse Survey & Pod Call",
    points: 25,
    capType: "month",
    capCount: 1,
    description: "Submitted on time + attended monthly huddle (1/month)"
  },
  peer_collab: {
    label: "Peer Assist / Collaboration Bonus",
    points: 30,
    capType: "month",
    capCount: 1,
    description: "Co-hosting a cross-college session with another Fellow (max 1/month)"
  }
};

function getTier(points) {
  if (points >= 900) return { key: "elite", label: "ELITE FELLOW", name: "Elite", nextMin: null };
  if (points >= 550) return { key: "gold", label: "GOLD FELLOW", name: "Gold", nextMin: 900 };
  if (points >= 300) return { key: "silver", label: "SILVER FELLOW", name: "Silver", nextMin: 550 };
  if (points >= 100) return { key: "bronze", label: "BRONZE FELLOW", name: "Bronze", nextMin: 300 };
  return { key: "provisional", label: "PROVISIONAL", name: "Provisional", nextMin: 100 };
}

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref_id TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    college TEXT NOT NULL,
    college_tier TEXT DEFAULT 'A',
    city TEXT NOT NULL,
    degree TEXT NOT NULL,
    linkedin TEXT NOT NULL,
    footprint TEXT NOT NULL,
    scenario1 TEXT NOT NULL,
    scenario2 TEXT NOT NULL,
    track TEXT NOT NULL,
    video_url TEXT DEFAULT '',
    exam_month TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'submitted',
    score_network INTEGER DEFAULT 0,
    score_execution INTEGER DEFAULT 0,
    score_communication INTEGER DEFAULT 0,
    score_hunger INTEGER DEFAULT 0,
    total_score INTEGER DEFAULT 0,
    reviewer_notes TEXT DEFAULT '',
    fellow_code TEXT UNIQUE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS fellows (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    application_id INTEGER UNIQUE REFERENCES applications(id) ON DELETE SET NULL,
    code TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    college TEXT NOT NULL,
    college_tier TEXT NOT NULL DEFAULT 'A',
    city TEXT NOT NULL,
    track TEXT NOT NULL DEFAULT 'Campus Venture Fellow',
    active INTEGER NOT NULL DEFAULT 1,
    joined_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS point_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fellow_id INTEGER NOT NULL REFERENCES fellows(id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL,
    points INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    event_tag TEXT DEFAULT '',
    proof_note TEXT DEFAULT '',
    awarded_month TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS mou_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref_id TEXT UNIQUE NOT NULL,
    contact_name TEXT NOT NULL,
    society_college TEXT NOT NULL,
    contact_info TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS fellow_sessions (
    token TEXT PRIMARY KEY,
    fellow_id INTEGER NOT NULL REFERENCES fellows(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS task_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref_id TEXT UNIQUE NOT NULL,
    fellow_id INTEGER NOT NULL REFERENCES fellows(id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    event_tag TEXT DEFAULT '',
    proof_url TEXT DEFAULT '',
    proof_note TEXT NOT NULL DEFAULT '',
    awarded_month TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    points_awarded INTEGER DEFAULT 0,
    reviewer_note TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    reviewed_at TEXT
  );
`);

function generateUniqueFellowCode() {
  const check = db.prepare("SELECT 1 FROM fellows WHERE code = ?");
  for (let i = 0; i < 50; i++) {
    const num = crypto.randomInt(1000, 9999);
    const code = `EVF-${num}`;
    if (!check.get(code)) return code;
  }
  return `EVF-${Date.now().toString().slice(-4)}`;
}

function generateRefId(prefix) {
  return `${prefix}-${crypto.randomInt(1000, 9999)}`;
}

function getMonthKey(dateStr) {
  if (dateStr && /^\d{4}-\d{2}$/.test(dateStr)) return dateStr;
  return new Date().toISOString().slice(0, 7);
}

function getFellowWithMetrics(fellowRow) {
  if (!fellowRow) return null;
  const events = db
    .prepare(
      "SELECT id, activity_type, points, quantity, event_tag, proof_note, awarded_month, created_at FROM point_events WHERE fellow_id = ? ORDER BY created_at DESC, id DESC"
    )
    .all(fellowRow.id);

  let totalPoints = 0;
  let attendeesDriven = 0;
  let startupsScouted = 0;
  let mousSigned = 0;
  let activationsHosted = 0;
  let postsPublished = 0;

  for (const ev of events) {
    totalPoints += ev.points;
    if (ev.activity_type === "free_event_attended") attendeesDriven += ev.quantity;
    if (ev.activity_type === "paid_comp_entry") attendeesDriven += ev.quantity * 3;
    if (ev.activity_type === "startup_scouted") startupsScouted += ev.quantity;
    if (ev.activity_type === "society_mou") mousSigned += ev.quantity;
    if (ev.activity_type === "on_ground_activation") activationsHosted += ev.quantity;
    if (ev.activity_type === "original_post") postsPublished += ev.quantity;
  }

  const tier = getTier(totalPoints);
  return {
    ...fellowRow,
    total_points: totalPoints,
    attendees_driven: attendeesDriven,
    startups_scouted: startupsScouted,
    mous_signed: mousSigned,
    activations_hosted: activationsHosted,
    posts_published: postsPublished,
    tier: tier.key,
    tier_label: tier.label,
    tier_name: tier.name,
    next_tier_min: tier.nextMin,
    events
  };
}

function awardPoints(fellowId, { activityType, quantity = 1, eventTag = "", proofNote = "", awardedMonth }) {
  const rule = POINT_RULES[activityType];
  if (!rule) {
    return { ok: false, status: 400, error: "Invalid activity type." };
  }
  const fellow = db.prepare("SELECT * FROM fellows WHERE id = ?").get(fellowId);
  if (!fellow) {
    return { ok: false, status: 404, error: "Fellow not found." };
  }

  const qty = Math.max(1, Math.floor(Number(quantity) || 1));
  const monthKey = getMonthKey(awardedMonth);
  let computedPoints = rule.points * qty;

  // Enforce server-side anti-fraud caps from the Google Doc
  if (rule.capType === "tenure") {
    const existing = db
      .prepare("SELECT COALESCE(SUM(quantity), 0) AS total FROM point_events WHERE fellow_id = ? AND activity_type = ?")
      .get(fellowId, activityType).total;
    if (existing + qty > rule.capCount) {
      return {
        ok: false,
        status: 409,
        error: `Tenure cap reached for "${rule.label}" (max ${rule.capCount} per tenure; already logged ${existing}).`
      };
    }
  } else if (rule.capType === "month") {
    const existing = db
      .prepare(
        "SELECT COALESCE(SUM(quantity), 0) AS total FROM point_events WHERE fellow_id = ? AND activity_type = ? AND awarded_month = ?"
      )
      .get(fellowId, activityType, monthKey).total;
    if (existing + qty > rule.capCount) {
      return {
        ok: false,
        status: 409,
        error: `Monthly cap reached for "${rule.label}" in ${monthKey} (max ${rule.capCount}/month; already logged ${existing}).`
      };
    }
  } else if (rule.capType === "event") {
    const tag = String(eventTag || "default").trim().toLowerCase();
    const existingPts = db
      .prepare(
        "SELECT COALESCE(SUM(points), 0) AS total FROM point_events WHERE fellow_id = ? AND activity_type = ? AND LOWER(event_tag) = ?"
      )
      .get(fellowId, activityType, tag).total;
    if (existingPts >= rule.capPoints) {
      return {
        ok: false,
        status: 409,
        error: `Event anti-fraud cap reached for "${tag}" (max ${rule.capPoints} pts/event).`
      };
    }
    computedPoints = Math.min(computedPoints, rule.capPoints - existingPts);
  }

  const info = db
    .prepare(
      `INSERT INTO point_events (fellow_id, activity_type, points, quantity, event_tag, proof_note, awarded_month)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(fellowId, activityType, computedPoints, qty, eventTag.trim(), proofNote.trim(), monthKey);

  return {
    ok: true,
    eventId: Number(info.lastInsertRowid),
    pointsAwarded: computedPoints,
    fellow: getFellowWithMetrics(fellow)
  };
}

// Seed realistic initial data once so Admin, Leaderboard & /verify/EVF-2047 work immediately
function seedIfEmpty() {
  const count = db.prepare("SELECT COUNT(*) AS c FROM applications").get().c;
  if (count > 0) return;

  const insertApp = db.prepare(`
    INSERT INTO applications (
      ref_id, full_name, email, phone, college, college_tier, city, degree, linkedin,
      footprint, scenario1, scenario2, track, video_url, exam_month,
      status, score_network, score_execution, score_communication, score_hunger, total_score,
      reviewer_notes, fellow_code
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertFellow = db.prepare(`
    INSERT INTO fellows (application_id, code, full_name, email, college, college_tier, city, track)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertEv = db.prepare(`
    INSERT INTO point_events (fellow_id, activity_type, points, quantity, event_tag, proof_note, awarded_month)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const seededFellows = [
    {
      ref_id: "EVF-APP-2047",
      full_name: "Aarav Sharma",
      email: "aarav.sharma@srcc.du.ac.in",
      phone: "+91 98111 20471",
      college: "SRCC, University of Delhi",
      college_tier: "A",
      city: "New Delhi",
      degree: "B.Com (Hons), 2nd Year",
      linkedin: "https://linkedin.com/in/aarav-sharma-srcc",
      footprint: "Events Head at E-Cell SRCC (180+ members), Commerce Society coordinator",
      scenario1: "Partner with the Case Club for a 15-min live teardown teaser in class, and host a hostel canteen quick-pitch leaderboard with coffee coupons.",
      scenario2: "CampusDrop — a student-run late-night stationery & snack micro-delivery service across North Campus PGs.",
      track: "Regional Cluster Lead",
      exam_month: "May",
      scores: [28, 27, 18, 19],
      notes: "Strong DU North Campus reach. Great concrete execution plan.",
      code: "EVF-2047",
      events: [
        ["onboarding_sprint", 100, 1, "cohort-1", "Quiz 92% + Campus Map verified", "2026-10"],
        ["free_event_attended", 120, 8, "esummit-ama", "8 verified Zoom check-ins", "2026-11"],
        ["paid_comp_entry", 80, 2, "blueprints", "2 B-Plan Round 1 decks submitted", "2026-11"],
        ["original_post", 80, 2, "linkedin", "2 original founder takeaway posts", "2026-11"],
        ["startup_scouted", 100, 2, "directory", "CampusDrop & NoteLoop verified", "2026-12"],
        ["monthly_pulse", 50, 2, "pulse", "Oct & Nov pulse submitted on time", "2026-12"]
      ]
    },
    {
      ref_id: "EVF-APP-3182",
      full_name: "Ananya Iyer",
      email: "ananya.iyer@iitbhu.ac.in",
      phone: "+91 98222 31820",
      college: "IIT (BHU) Varanasi",
      college_tier: "B",
      city: "Varanasi, UP",
      degree: "B.Tech Mechanical, 3rd Year",
      linkedin: "https://linkedin.com/in/ananya-iyer-iitbhu",
      footprint: "Core member Entrepreneurship Cell IIT BHU, Robotics Club alum",
      scenario1: "Co-host an evening pitch jam with the hostel tech secretaries and put up QR booth standees outside the main mess during lunch.",
      scenario2: "LabKits — rentable Arduino and sensor kits for first-year electronics courses.",
      track: "Campus Venture Fellow",
      exam_month: "November",
      scores: [27, 28, 19, 18],
      notes: "Executed a 38-student pitch jam on campus.",
      code: "EVF-3182",
      events: [
        ["onboarding_sprint", 100, 1, "cohort-1", "Quiz 96% + Campus Map verified", "2026-10"],
        ["on_ground_activation", 250, 1, "pitch-jam", "38 QR-checked students + photos", "2026-11"],
        ["society_mou", 150, 1, "mou-robotics", "1-page MoU signed by President", "2026-11"],
        ["paid_comp_entry", 120, 3, "startup-weekend", "3 teams completed Round 1", "2026-12"],
        ["startup_scouted", 50, 1, "directory", "LabKits confirmed", "2026-12"],
        ["content_bonus", 30, 1, "ig-reel", "60-sec founder reel hit 4.2k views", "2026-12"],
        ["monthly_pulse", 25, 1, "pulse", "Dec pulse completed", "2026-12"]
      ]
    },
    {
      ref_id: "EVF-APP-4091",
      full_name: "Rohan Deshmukh",
      email: "rohan.d@vitstudent.ac.in",
      phone: "+91 98333 40911",
      college: "VIT Vellore",
      college_tier: "B",
      city: "Vellore, TN",
      degree: "B.Tech CSE, 2nd Year",
      linkedin: "https://linkedin.com/in/rohan-deshmukh-vit",
      footprint: "GDG core volunteer, runs a 600-member campus builders Discord",
      scenario1: "Run a 48-hour idea teardown challenge in our Discord with peer voting, and pair CS coders with MBA/BBA pitchers before registration.",
      scenario2: "MessSwap — peer marketplace for trading hostel mess slots and fest passes.",
      track: "Campus Venture Fellow",
      exam_month: "April",
      scores: [25, 29, 17, 20],
      notes: "Massive builder energy; elite tier candidate.",
      code: "EVF-4091",
      events: [
        ["onboarding_sprint", 100, 1, "cohort-1", "Quiz 100% + Campus Map verified", "2026-10"],
        ["on_ground_activation", 250, 1, "watch-party", "44 students attended founder AMA", "2026-11"],
        ["society_mou", 150, 1, "mou-gdg", "Co-branded hackathon promo MoU", "2026-11"],
        ["free_event_attended", 180, 12, "execute-hack", "12 verified check-ins", "2026-11"],
        ["paid_comp_entry", 160, 4, "blueprints", "4 decks submitted", "2026-12"],
        ["original_post", 80, 2, "linkedin", "2 founder reels published", "2026-12"],
        ["peer_collab", 30, 1, "collab-srcc", "Cross-college pitch review", "2026-12"]
      ]
    },
    {
      ref_id: "EVF-APP-5120",
      full_name: "Mehak Gupta",
      email: "mehak.gupta@nsut.ac.in",
      phone: "+91 98444 51205",
      college: "NSUT Delhi",
      college_tier: "A",
      city: "New Delhi",
      degree: "B.Tech IT, 2nd Year",
      linkedin: "https://linkedin.com/in/mehak-gupta-nsut",
      footprint: "DebSoc speaker, Design lead at Startup Cell NSUT",
      scenario1: "Personal DM outreach to 40 hackathon finalists from last semester and host a 20-min deck clinic in the library lounge.",
      scenario2: "ThriftCampus — sustainable hostel wardrobe exchange.",
      track: "Campus Venture Fellow",
      exam_month: "May",
      scores: [24, 25, 18, 17],
      notes: "Solid NCR presence.",
      code: "EVF-5120",
      events: [
        ["onboarding_sprint", 100, 1, "cohort-1", "Quiz 88% + Campus Map verified", "2026-10"],
        ["free_event_attended", 75, 5, "esummit-ama", "5 verified check-ins", "2026-11"],
        ["original_post", 80, 2, "instagram", "2 campus stories/reels approved", "2026-11"],
        ["startup_scouted", 50, 1, "directory", "ThriftCampus confirmed", "2026-12"]
      ]
    }
  ];

  for (const f of seededFellows) {
    const [sn, se, sc, sh] = f.scores;
    const total = sn + se + sc + sh;
    const res = insertApp.run(
      f.ref_id, f.full_name, f.email, f.phone, f.college, f.college_tier, f.city, f.degree, f.linkedin,
      f.footprint, f.scenario1, f.scenario2, f.track, "", f.exam_month,
      "approved", sn, se, sc, sh, total, f.notes, f.code
    );
    const fRes = insertFellow.run(
      Number(res.lastInsertRowid), f.code, f.full_name, f.email, f.college, f.college_tier, f.city, f.track
    );
    const fellowId = Number(fRes.lastInsertRowid);
    for (const [type, pts, qty, tag, note, month] of f.events) {
      insertEv.run(fellowId, type, pts, qty, tag, note, month);
    }
  }

  // Pending & shortlisted applications for Admin review demo
  const pendingApps = [
    [
      "EVF-APP-6401", "Kabir Malhotra", "kabir.m@hinducollege.ac.in", "+91 98555 64010",
      "Hindu College, DU", "A", "New Delhi", "B.A. Economics (Hons), 1st Year",
      "https://linkedin.com/in/kabir-hindu", "Finance & Investment Cell associate, hostel rep (80 students)",
      "Collaborate with Economics Society for a mini-case warm-up session and physically invite first-year section CRs.",
      "ChaiLedger — an app tracking flatmate expense splits tailored for North Campus PGs.",
      "Campus Venture Fellow", "", "May", "shortlisted", 24, 22, 16, 17, 79,
      "Micro-task sent; strong first-year energy.", null
    ],
    [
      "EVF-APP-7290", "Sanya Verma", "sanya.verma@jecrc.ac.in", "+91 98666 72901",
      "JECRC University, Jaipur", "C", "Jaipur, RJ", "BBA, 2nd Year",
      "https://linkedin.com/in/sanya-verma-jaipur", "Cultural fest sponsorship lead, Instagram micro-creator (4.5k followers)",
      "Shoot a 30-sec reel with our college fest winners pitching why they'd compete, plus host a 15-min Q&A outside the cafeteria.",
      "JaipurBites — home-cooked tiffin subscription started by 3 hostel seniors.",
      "Campus Venture Fellow", "https://youtube.com/watch?v=demo", "April", "submitted", 0, 0, 0, 0, 0,
      "", null
    ],
    [
      "EVF-APP-8145", "Devansh Kulkarni", "devansh.k@iiitd.ac.in", "+91 98777 81452",
      "IIIT-Delhi", "A", "New Delhi", "B.Tech CSAI, 3rd Year",
      "https://linkedin.com/in/devansh-iiitd", "President of Product Club, previously interned at a YC-backed seed startup",
      "Run a weekend PRD teardown sprint at the incubation center and directly DM founders from our internal alumni Slack.",
      "EvalForge — lightweight prompt regression testing built by 2 CSAI seniors.",
      "Regional Cluster Lead", "", "April", "submitted", 0, 0, 0, 0, 0,
      "", null
    ]
  ];

  for (const row of pendingApps) {
    insertApp.run(...row);
  }

  // Seed MoU inquiries
  const insertMou = db.prepare(
    "INSERT INTO mou_requests (ref_id, contact_name, society_college, contact_info, status, notes) VALUES (?, ?, ?, ?, ?, ?)"
  );
  insertMou.run("MOU-1041", "Pranav Jain, President", "E-Cell SSCBS", "ecell@sscbs.du.ac.in", "signed", "Reciprocal E-Summit promotion finalized.");
  insertMou.run("MOU-1088", "Nisha Rao, VP Events", "Enactus IGDTUW", "+91 98111 77420", "new", "Requested 1-page MoU & workshop details.");
}

seedIfEmpty();

function seedTasksIfEmpty() {
  const count = db.prepare("SELECT COUNT(*) AS c FROM task_submissions").get().c;
  if (count > 0) return;
  const aarav = db.prepare("SELECT id FROM fellows WHERE code = 'EVF-2047'").get();
  const ananya = db.prepare("SELECT id FROM fellows WHERE code = 'EVF-3182'").get();
  const ins = db.prepare(
    `INSERT INTO task_submissions (ref_id, fellow_id, activity_type, quantity, event_tag, proof_url, proof_note, awarded_month, status, points_awarded, reviewer_note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  if (aarav) {
    ins.run("TSK-4210", aarav.id, "original_post", 1, "esummit-27", "https://www.linkedin.com/company/ecelldtu/", "Original LinkedIn breakdown of E-Summit '27 Renaissance theme + fellow tag.", "2026-12", "pending", 0, "");
    ins.run("TSK-3890", aarav.id, "startup_scouted", 1, "directory", "https://ecelldtu.com/", "Scouted NoteLoop — peer study-notes exchange built by 2 SRCC sophomores.", "2026-12", "approved", 50, "Verified by directory team.");
  }
  if (ananya) {
    ins.run("TSK-4315", ananya.id, "peer_collab", 1, "collab-ncr", "https://www.instagram.com/ecelldtu/", "Co-hosted cross-college E-Summit AMA teaser with SRCC fellow.", "2026-12", "pending", 0, "");
  }
}
seedTasksIfEmpty();

module.exports = {
  db,
  POINT_RULES,
  getTier,
  generateUniqueFellowCode,
  generateRefId,
  getFellowWithMetrics,
  awardPoints
};
