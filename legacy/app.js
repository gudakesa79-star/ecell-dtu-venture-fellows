/* =========================================================
   E-Cell DTU Venture Fellows (2026–27) — Interactive Logic
   Connected to the local Node.js + SQLite backend (/api/*)
   ========================================================= */

const API_BASE = ""; // Same-origin backend server (server.js)

// Hydrate live seat count from SQLite backend
fetch(`${API_BASE}/api/stats`)
  .then((r) => (r.ok ? r.json() : null))
  .then((stats) => {
    if (!stats) return;
    const chip = document.getElementById("liveSeatsChip");
    if (chip) chip.textContent = `${stats.seatsRemaining} / ${stats.totalSeats} OPEN`;
  })
  .catch(() => {});

// Live Countdown to E-Summit '27: Renaissance (5 February 2027, 09:00 IST)
(function initCountdown() {
  const target = new Date("2027-02-05T09:00:00+05:30").getTime();
  const dEl = document.getElementById("cdDays");
  const hEl = document.getElementById("cdHours");
  const mEl = document.getElementById("cdMins");
  const sEl = document.getElementById("cdSecs");
  if (!dEl || !hEl || !mEl || !sEl) return;

  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / 86400000);
    const hrs = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    dEl.textContent = pad(days);
    hEl.textContent = pad(hrs);
    mEl.textContent = pad(mins);
    sEl.textContent = pad(secs);
  }
  tick();
  setInterval(tick, 1000);
})();

const TIER_DATA = {
  bronze: {
    name: "Bronze Fellow",
    badge: "BRONZE FELLOW",
    min: 100,
    max: 299,
    nextName: "Silver",
    nextMin: 300,
    perks: [
      "Official Venture Fellow LinkedIn Badge & EVF-XXXX code",
      "Verified Impact Dossier PDF with real metrics & QR verification",
      "Access to Regional Pod, Discord community & Fellow Playbook",
      "Certificate of Fellowship & Pulse Report contributor credit"
    ]
  },
  silver: {
    name: "Silver Fellow",
    badge: "SILVER FELLOW",
    min: 300,
    max: 549,
    nextName: "Gold",
    nextMin: 550,
    perks: [
      "Everything in Bronze + Priority Resume Shortlisting at DTU Startup Internship Fair",
      "Invite to National Venture Fellows Convention (E-Summit DTU Day 0/1)",
      "Closed-door Founder & VC AMAs with live Q&A access",
      "Featured shoutout eligible in 60-Sec Campus Founder Reels"
    ]
  },
  gold: {
    name: "Gold Fellow",
    badge: "GOLD FELLOW",
    min: 550,
    max: 899,
    nextName: "Elite",
    nextMin: 900,
    perks: [
      "Everything in Silver + E-Summit DTU VIP Pass & Merch Crate",
      "On-Ground Campus Activation Kit & spotlight on @ecelldtu",
      "Performance-linked voucher / cash reward pool eligibility",
      "Software/learning tools & workshop credits as available"
    ]
  },
  elite: {
    name: "Elite Fellow",
    badge: "ELITE FELLOW",
    min: 900,
    max: 9999,
    nextName: null,
    nextMin: 900,
    perks: [
      "Everything in Gold + E-Summit Founder Gala Lunch Pass",
      "Signed Letter of Recommendation (LOR) from E-Cell DTU leadership",
      "National Convention stage felicitation & Top-5 EPL trophy contention",
      "Fast-track path to next-cycle Regional Cluster Lead / Campus Lead"
    ]
  }
};

function getTierKey(points) {
  if (points >= 900) return "elite";
  if (points >= 550) return "gold";
  if (points >= 300) return "silver";
  return "bronze";
}

/* ---------- Header scroll & mobile nav ---------- */
const siteHeader = document.getElementById("siteHeader");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navLinks = document.getElementById("navLinks");

window.addEventListener("scroll", () => {
  siteHeader.classList.toggle("scrolled", window.scrollY > 24);
});

mobileMenuBtn?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  });
});

/* ---------- Responsibilities filter ---------- */
const filterButtons = document.querySelectorAll("[data-resp-filter]");
const respCards = document.querySelectorAll("#responsibilitiesGrid .resp-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.respFilter;
    filterButtons.forEach((b) => {
      b.classList.toggle("active", b === btn);
      b.setAttribute("aria-selected", String(b === btn));
    });
    respCards.forEach((card) => {
      const show = filter === "all" || card.dataset.status === filter;
      card.classList.toggle("hidden", !show);
    });
  });
});

/* ---------- Seamless Infinite Marquee Duplication ---------- */
["guestsMarqueeTrack", "sponsorsMarqueeTrack"].forEach((id) => {
  const track = document.getElementById(id);
  if (!track) return;
  const clone = track.innerHTML;
  track.insertAdjacentHTML("beforeend", clone);
  // Hide duplicated decorative items from screen readers
  Array.from(track.children)
    .slice(track.children.length / 2)
    .forEach((el) => el.setAttribute("aria-hidden", "true"));
});

/* ---------- Sponsor Category Filter with Pop-In Animation ---------- */
const sponsorFilterBtns = document.querySelectorAll("[data-sponsor-filter]");
const sponsorCards = document.querySelectorAll("#sponsorsGrid .sponsor-card");

sponsorFilterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.sponsorFilter;
    sponsorFilterBtns.forEach((b) => {
      b.classList.toggle("active", b === btn);
      b.setAttribute("aria-selected", String(b === btn));
    });
    let visIndex = 0;
    sponsorCards.forEach((card) => {
      const cats = (card.dataset.cat || "").split(/\s+/);
      const show = filter === "all" || cats.includes(filter);
      card.classList.toggle("filtered-out", !show);
      card.classList.remove("pop-in");
      if (show) {
        card.classList.add("in-view");
        card.style.animationDelay = `${Math.min(visIndex * 28, 320)}ms`;
        void card.offsetWidth;
        card.classList.add("pop-in");
        visIndex++;
      }
    });
  });
});

/* ---------- Staggered Scroll-Reveal for Guest & Sponsor Cards ---------- */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealTargets = document.querySelectorAll(".guest-card, #sponsorsGrid .sponsor-card");
  revealTargets.forEach((el, idx) => {
    el.classList.add("reveal-card");
    el.dataset.stagger = String(idx);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      let delayStep = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.style.transitionDelay = `${Math.min(delayStep * 45, 420)}ms`;
        el.classList.add("in-view");
        observer.unobserve(el);
        delayStep++;
        // Clear stagger delay after reveal so hover stays instantaneous
        setTimeout(() => {
          el.style.transitionDelay = "0ms";
        }, 750);
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
  );

  revealTargets.forEach((el) => observer.observe(el));
}

/* ---------- Tier explorer tabs ---------- */
const tierTabs = document.querySelectorAll(".tier-tab");
const tierDetailCard = document.getElementById("tierDetailCard");

function renderTierDetail(tierKey) {
  const t = TIER_DATA[tierKey];
  if (!t || !tierDetailCard) return;

  tierTabs.forEach((tab) => {
    const active = tab.dataset.tier === tierKey;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  const ptsLabel = tierKey === "elite" ? "900+ pts" : `${t.min}–${t.max} pts`;
  const perksHtml = t.perks.map((p) => `<li>${p}</li>`).join("");

  tierDetailCard.innerHTML = `
    <div class="tier-detail-head">
      <h4>${t.name}</h4>
      <span class="tier-pts-chip">${ptsLabel}</span>
    </div>
    <ul class="tier-perks">${perksHtml}</ul>
  `;
}

tierTabs.forEach((tab) => {
  tab.addEventListener("click", () => renderTierDetail(tab.dataset.tier));
});
renderTierDetail("silver");

/* ---------- Points Simulator + Live Dossier sync ---------- */
const sim = {
  onboarding: document.getElementById("simOnboarding"),
  attendees: document.getElementById("simAttendees"),
  teams: document.getElementById("simTeams"),
  posts: document.getElementById("simPosts"),
  startups: document.getElementById("simStartups"),
  mous: document.getElementById("simMous"),
  activations: document.getElementById("simActivations"),
  pulses: document.getElementById("simPulses"),
  reset: document.getElementById("simReset")
};

function updateSimulator() {
  const onboarding = sim.onboarding.checked ? 100 : 0;
  const attendees = Number(sim.attendees.value);
  const teams = Number(sim.teams.value);
  const posts = Number(sim.posts.value);
  const startups = Number(sim.startups.value);
  const mous = Number(sim.mous.value);
  const activations = Number(sim.activations.value);
  const pulses = Number(sim.pulses.value);

  document.getElementById("valAttendees").textContent = attendees;
  document.getElementById("valTeams").textContent = teams;
  document.getElementById("valPosts").textContent = posts;
  document.getElementById("valStartups").textContent = startups;
  document.getElementById("valMous").textContent = mous;
  document.getElementById("valActivations").textContent = activations;
  document.getElementById("valPulses").textContent = pulses;

  const total =
    onboarding +
    attendees * 15 +
    teams * 40 +
    posts * 40 +
    startups * 50 +
    mous * 150 +
    activations * 250 +
    pulses * 25;

  const tierKey = getTierKey(total);
  const tier = TIER_DATA[tierKey];

  document.getElementById("simTotal").textContent = total.toLocaleString("en-IN");
  document.getElementById("simTierBadge").textContent = tier.badge;

  const progressFill = document.getElementById("simProgressFill");
  const nextText = document.getElementById("simNextText");
  if (tier.nextName) {
    const remaining = tier.nextMin - total;
    const pct = Math.min(100, Math.max(4, Math.round((total / 900) * 100)));
    progressFill.style.width = `${pct}%`;
    nextText.textContent = `${remaining} pts to ${tier.nextName}`;
  } else {
    progressFill.style.width = "100%";
    nextText.textContent = "Top Elite Tier unlocked!";
  }

  // Sync live Verified Impact Dossier mockup
  document.getElementById("dossierPts").textContent = total.toLocaleString("en-IN");
  document.getElementById("dossierAttendees").textContent = attendees + teams * 3;
  document.getElementById("dossierStartups").textContent = startups;
  document.getElementById("dossierMous").textContent = mous;
  document.getElementById("dossierTierBadge").textContent = tier.badge;
}

Object.values(sim).forEach((el) => {
  if (!el || el === sim.reset) return;
  el.addEventListener("input", updateSimulator);
  el.addEventListener("change", updateSimulator);
});

sim.reset?.addEventListener("click", () => {
  sim.onboarding.checked = true;
  sim.attendees.value = 8;
  sim.teams.value = 2;
  sim.posts.value = 2;
  sim.startups.value = 2;
  sim.mous.value = 0;
  sim.activations.value = 0;
  sim.pulses.value = 2;
  updateSimulator();
});

updateSimulator();

/* ---------- FAQ Accordion ---------- */
document.querySelectorAll(".faq-question").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest(".faq-item");
    const isOpen = item.classList.contains("open");
    document.querySelectorAll(".faq-item").forEach((other) => {
      other.classList.remove("open");
      other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
    });
    if (!isOpen) {
      item.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
    }
  });
});

/* ---------- Modals ---------- */
function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeAllModals() {
  document.querySelectorAll(".modal-backdrop").forEach((m) => (m.hidden = true));
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-open-modal]").forEach((btn) => {
  btn.addEventListener("click", () => openModal(btn.dataset.openModal));
});

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", closeAllModals);
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeAllModals();
  });
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeAllModals();
    closeContactDrawer();
  }
});

/* ---------- Right-Side Contact Sidebar Drawer ---------- */
const openContactBtn = document.getElementById("openContactDrawer");
const closeContactBtn = document.getElementById("closeContactDrawer");
const contactDrawer = document.getElementById("contactDrawer");
const contactBackdrop = document.getElementById("contactBackdrop");

function openContactDrawer() {
  if (!contactDrawer || !contactBackdrop) return;
  contactDrawer.hidden = false;
  contactBackdrop.hidden = false;
  openContactBtn?.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
}

function closeContactDrawer() {
  if (!contactDrawer || !contactBackdrop) return;
  contactDrawer.hidden = true;
  contactBackdrop.hidden = true;
  openContactBtn?.setAttribute("aria-expanded", "false");
  if (!document.querySelector(".modal-backdrop:not([hidden])")) {
    document.body.style.overflow = "";
  }
}

openContactBtn?.addEventListener("click", openContactDrawer);
closeContactBtn?.addEventListener("click", closeContactDrawer);
contactBackdrop?.addEventListener("click", closeContactDrawer);

document.querySelectorAll("[data-drawer-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    closeContactDrawer();
    openModal(btn.dataset.drawerModal);
  });
});

document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
    const orig = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => (btn.textContent = orig), 1400);
  });
});

/* ---------- 7-Field Multi-Step Application Form ---------- */
const applyForm = document.getElementById("applyForm");
const formSteps = document.querySelectorAll("[data-form-step]");
const stepIndicators = document.querySelectorAll("[data-step-indicator]");
const step1Error = document.getElementById("step1Error");
const step2Error = document.getElementById("step2Error");

function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function bindWordCounter(textareaId, counterId, maxWords) {
  const ta = document.getElementById(textareaId);
  const counter = document.getElementById(counterId);
  if (!ta || !counter) return;
  const update = () => {
    const words = countWords(ta.value);
    counter.textContent = `${words} / ${maxWords} words`;
    counter.classList.toggle("over", words > maxWords);
  };
  ta.addEventListener("input", update);
  update();
}

bindWordCounter("fScenario1", "wc1", 100);
bindWordCounter("fScenario2", "wc2", 80);

function setFormStep(stepNum) {
  formSteps.forEach((s) => {
    s.classList.toggle("active", Number(s.dataset.formStep) === stepNum);
  });
  stepIndicators.forEach((ind) => {
    const n = Number(ind.dataset.stepIndicator);
    ind.classList.toggle("active", n === stepNum);
    ind.classList.toggle("done", n < stepNum);
  });
}

document.getElementById("nextStepBtn")?.addEventListener("click", () => {
  step1Error.textContent = "";
  const requiredIds = ["fName", "fEmail", "fPhone", "fCollege", "fCity", "fDegree", "fLinkedin", "fFootprint"];
  for (const id of requiredIds) {
    const el = document.getElementById(id);
    if (!el.value.trim() || !el.checkValidity()) {
      step1Error.textContent = "Please complete all required fields with valid details.";
      el.focus();
      return;
    }
  }
  setFormStep(2);
});

document.getElementById("prevStepBtn")?.addEventListener("click", () => {
  step2Error.textContent = "";
  setFormStep(1);
});

applyForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  step2Error.textContent = "";

  const s1 = document.getElementById("fScenario1").value.trim();
  const s2 = document.getElementById("fScenario2").value.trim();
  const exam = document.getElementById("fExamMonth").value;
  const commit = document.getElementById("fCommit").checked;

  if (!s1 || !s2) {
    step2Error.textContent = "Please answer both scenario questions.";
    return;
  }
  if (countWords(s1) > 100) {
    step2Error.textContent = "Scenario Q1 must be 100 words or fewer.";
    return;
  }
  if (countWords(s2) > 80) {
    step2Error.textContent = "Scenario Q2 must be 80 words or fewer.";
    return;
  }
  if (!exam) {
    step2Error.textContent = "Please select your upcoming mid-sem exam month.";
    return;
  }
  if (!commit) {
    step2Error.textContent = "Please confirm the weekly time commitment & non-DTU eligibility.";
    return;
  }

  const payload = {
    fullName: document.getElementById("fName").value.trim(),
    email: document.getElementById("fEmail").value.trim(),
    phone: document.getElementById("fPhone").value.trim(),
    college: document.getElementById("fCollege").value.trim(),
    city: document.getElementById("fCity").value.trim(),
    degree: document.getElementById("fDegree").value.trim(),
    linkedin: document.getElementById("fLinkedin").value.trim(),
    footprint: document.getElementById("fFootprint").value.trim(),
    scenario1: s1,
    scenario2: s2,
    track: applyForm.querySelector('input[name="track"]:checked').value,
    videoUrl: document.getElementById("fVideo").value.trim(),
    examMonth: exam
  };

  const submitBtn = applyForm.querySelector('button[type="submit"]');
  const origLabel = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  try {
    const res = await fetch(`${API_BASE}/api/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      step2Error.textContent = data.error || "Could not submit application. Please try again.";
      submitBtn.disabled = false;
      submitBtn.textContent = origLabel;
      return;
    }

    document.getElementById("receiptId").textContent = data.refId;
    document.getElementById("receiptName").textContent = data.fullName;
    document.getElementById("receiptCollege").textContent = data.college;
    document.getElementById("receiptTrack").textContent = data.track;
    submitBtn.disabled = false;
    submitBtn.textContent = origLabel;
    setFormStep(3);
  } catch {
    step2Error.textContent = "Online submission backend isn't connected on static hosting yet. Please email info@ecelldtu.com or connect the Node.js backend.";
    submitBtn.disabled = false;
    submitBtn.textContent = origLabel;
  }
});

/* ---------- Institutional MoU Form ---------- */
const mouForm = document.getElementById("mouForm");
mouForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("mouSubmitBtn");
  const successEl = document.getElementById("mouSuccess");
  btn.disabled = true;
  btn.textContent = "Sending...";

  try {
    const res = await fetch(`${API_BASE}/api/mou`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contactName: document.getElementById("mName").value.trim(),
        societyCollege: document.getElementById("mSociety").value.trim(),
        contactInfo: document.getElementById("mEmail").value.trim()
      })
    });
    const data = await res.json();
    if (!res.ok) {
      successEl.hidden = false;
      successEl.textContent = data.error || "Submission failed.";
      btn.disabled = false;
      btn.textContent = "Request 1-Page MoU →";
      return;
    }
    successEl.hidden = false;
    successEl.textContent = `✓ Saved (Ref: ${data.refId})! We'll reach out with the 1-page MoU & Fellowship Brochure.`;
    btn.textContent = "Request Sent ✓";
  } catch {
    successEl.hidden = false;
    successEl.textContent = "Server unreachable. Please try again.";
    btn.disabled = false;
    btn.textContent = "Request 1-Page MoU →";
  }
});
