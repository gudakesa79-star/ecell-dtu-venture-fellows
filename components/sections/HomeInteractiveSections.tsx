"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, SplitText, useGSAP } from "@/lib/gsap";
import { AmbientBackground } from "@/components/motion/AmbientBackground";
import { CountUp } from "@/components/motion/CountUp";
import { HorizontalScroll } from "@/components/motion/HorizontalScroll";
import { IntroCurtain } from "@/components/motion/IntroCurtain";
import { MistCanvas } from "@/components/motion/MistCanvas";
import { SignatureSequence } from "@/components/motion/SignatureSequence";
import { TypeBand } from "@/components/motion/TypeBand";
import { ImageMaskReveal } from "@/components/motion/ImageMaskReveal";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SplitTextReveal } from "@/components/motion/SplitTextReveal";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ContactSidebar } from "@/components/layout/ContactSidebar";
import { CountdownBar } from "@/components/sections/CountdownBar";
import { ApplyModal } from "@/components/sections/ApplyModal";
import { MouModal } from "@/components/sections/MouModal";
import {
  ALSO_FEATURED_GUESTS,
  COHORT_MIX,
  FAQS,
  FLAGSHIP_EVENTS,
  GUESTS,
  HERO_STATS,
  INITIATIVES,
  NEW_FELLOW_POINTS,
  OLD_CA_POINTS,
  POINT_RULES,
  RESPONSIBILITIES,
  REWARD_PILLARS,
  SELECTION_STEPS,
  SITE,
  SPONSORS,
  TIERS,
  getTierForPoints,
  type SponsorCategory,
  type TierKey
} from "@/content/site";

interface HomeClientProps {
  totalSeats: number;
  seatsRemaining: number;
}

const SPONSOR_FILTERS: { key: "all" | SponsorCategory; label: string }[] = [
  { key: "all", label: `All (${SPONSORS.length})` },
  { key: "tech", label: "Tech & Cloud" },
  { key: "startup", label: "Startups & EdTech" },
  { key: "psu", label: "PSUs & Banking" },
  { key: "consumer", label: "Consumer & D2C" },
  { key: "media", label: "Media & Lifestyle" }
];

export function HomeClient({ totalSeats, seatsRemaining }: HomeClientProps) {
  const heroRef = useRef<HTMLElement>(null);
  const [applyOpen, setApplyOpen] = useState(false);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const heroEl = heroRef.current;
      if (!heroEl) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const delay = window.sessionStorage.getItem("evf_intro_seen") ? 0.1 : 1.15;
        const split = SplitText.create(".hero-title", { type: "words,chars", mask: "words", ignore: ".font-renaissance" });

        gsap
          .timeline({ delay, defaults: { ease: MOTION_TOKENS.ease.entrance } })
          .fromTo(".hero-bg-img", { scale: 1.25, opacity: 0 }, { scale: 1.05, opacity: 0.14, duration: 1.3 }, 0)
          .from(split.chars, { yPercent: 115, rotation: 8, duration: MOTION_TOKENS.duration.hero, stagger: 0.012 }, 0)
          .fromTo(
            ".hero-title .font-renaissance",
            { clipPath: "inset(0% 100% 0% 0%)", y: 30 },
            { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.1, clearProps: "clipPath,transform" },
            0.35
          )
          .from(
            "[data-hero-stagger]",
            { y: MOTION_TOKENS.distance.md, opacity: 0, filter: "blur(10px)", duration: 0.7, stagger: 0.07, clearProps: "opacity,transform,filter" },
            0.25
          );

        return () => split.revert();
      });

      mm.add(
        `(min-width: ${MOTION_TOKENS.breakpointMobile + 1}px) and (prefers-reduced-motion: no-preference)`,
        () => {
          const scrollTrigger = { trigger: heroEl, start: "top top", end: "bottom top", scrub: true };
          gsap.to(".hero-bg-img", { yPercent: 14, ease: "none", scrollTrigger: { ...scrollTrigger } });
          gsap.to(".hero-title", { yPercent: 38, scale: 0.9, opacity: 0.15, ease: "none", scrollTrigger: { ...scrollTrigger } });
          gsap.to(".hero-waves", { yPercent: -35, scaleY: 1.5, transformOrigin: "bottom", ease: "none", scrollTrigger: { ...scrollTrigger } });

          const xTo = gsap.quickTo(".hero-title", "x", { duration: 0.8, ease: "power3.out" });
          const onMove = (e: PointerEvent) => xTo((e.clientX / window.innerWidth - 0.5) * 24);
          heroEl.addEventListener("pointermove", onMove);
          return () => heroEl.removeEventListener("pointermove", onMove);
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: heroRef }
  );
  const [mouOpen, setMouOpen] = useState(false);
  const [respFilter, setRespFilter] = useState<"all" | "mandatory" | "bonus">("all");
  const [selectedTier, setSelectedTier] = useState<Exclude<TierKey, "provisional">>("silver");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [sponsorFilter, setSponsorFilter] = useState<"all" | SponsorCategory>("all");

  // Points Simulator State (default matches 530 pts Silver Fellow)
  const [simOnboarding, setSimOnboarding] = useState(true);
  const [simAttendees, setSimAttendees] = useState(8);
  const [simTeams, setSimTeams] = useState(2);
  const [simPosts, setSimPosts] = useState(2);
  const [simStartups, setSimStartups] = useState(2);
  const [simMous, setSimMous] = useState(0);
  const [simActivations, setSimActivations] = useState(0);
  const [simPulses, setSimPulses] = useState(2);

  const simTotal =
    (simOnboarding ? 100 : 0) +
    simAttendees * 15 +
    simTeams * 40 +
    simPosts * 40 +
    simStartups * 50 +
    simMous * 150 +
    simActivations * 250 +
    simPulses * 25;

  const simTier = getTierForPoints(simTotal);
  const simPct = simTier.nextMin ? Math.min(100, Math.max(4, Math.round((simTotal / 900) * 100))) : 100;
  const simNextText = simTier.nextMin
    ? `${simTier.nextMin - simTotal} pts to ${simTier.key === "provisional" ? "Bronze" : simTier.key === "bronze" ? "Silver" : simTier.key === "silver" ? "Gold" : "Elite"}`
    : "Top Elite Tier unlocked!";

  const activeTierDef = TIERS.find((t) => t.key === selectedTier) ?? TIERS[1]!;
  const marqueeGuests = GUESTS.filter((g) => g.featuredInMarquee);
  const marqueeSponsors = SPONSORS.filter((s) => s.featuredInMarquee);

  const filteredResps = RESPONSIBILITIES.filter((r) => respFilter === "all" || r.status === respFilter);
  const filteredSponsors = SPONSORS.filter(
    (s) => sponsorFilter === "all" || s.categories.includes(sponsorFilter)
  );

  function resetSimulator() {
    setSimOnboarding(true);
    setSimAttendees(8);
    setSimTeams(2);
    setSimPosts(2);
    setSimStartups(2);
    setSimMous(0);
    setSimActivations(0);
    setSimPulses(2);
  }

  return (
    <>
      <IntroCurtain />
      <SiteHeader onOpenApply={() => setApplyOpen(true)} />

      <main id="main-content">
        <div id="top" />

        {/* Hero Section */}
        <section className="hero" ref={heroRef}>
          <div className="hero-backdrop" aria-hidden="true">
            <Image
              src="/assets/dtu-oat-night.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              className="hero-bg-img"
            />
            <div className="hero-overlay" />
            <div className="hero-rays" />
            <AmbientBackground />
            <MistCanvas />
            <div className="hero-waves">
              {(["back", "mid", "front"] as const).map((layer, i) => (
                <svg key={layer} className={`wave-${layer}`} viewBox="0 0 2880 150" preserveAspectRatio="none">
                  <path
                    d="M0 80C240 10 480 10 720 80S1200 150 1440 80C1680 10 1920 10 2160 80S2640 150 2880 80V150H0Z"
                    fill={["rgba(86,138,154,0.18)", "rgba(145,198,210,0.34)", "rgba(244,241,234,0.85)"][i]}
                    transform={`translate(0 ${i * 22})`}
                  />
                </svg>
              ))}
            </div>
          </div>

          <div className="container hero-content">
            <div className="eyebrow" data-hero-stagger>
              <span className="pulse-dot" aria-hidden="true" />
              <span>E-SUMMIT &rsquo;27: RENAISSANCE &middot; {SITE.datesLabel}</span>
              <span className="eyebrow-chip">{seatsRemaining} / {totalSeats} OPEN</span>
            </div>

            <h1 className="hero-title">
              {SITE.tagline}
              <br />
              <span className="font-renaissance">The Renaissance</span>{" "}
              <span className="text-cobalt">awaits</span>
              <span className="text-gold">.</span>
            </h1>

            <p className="hero-subtitle" data-hero-stagger>
              A rebirth of ideas. A revival of innovation. Stop forwarding posters &mdash; represent{" "}
              <strong>{SITE.brand}&rsquo;s {SITE.programName} Program</strong> across India ahead of{" "}
              <strong>E-Summit &rsquo;27</strong> ({SITE.datesFull}). Strictly{" "}
              <strong>{totalSeats} seats</strong>, zero WhatsApp spam.
            </p>

            <div data-hero-stagger>
              <CountdownBar />
            </div>

            <div className="hero-ctas" data-hero-stagger>
              <MagneticButton>
                <button type="button" className="btn btn-primary btn-lg" onClick={() => setApplyOpen(true)}>
                  Apply in 4 Minutes <span aria-hidden="true">→</span>
                </button>
              </MagneticButton>
              <a href="#rewards" className="btn btn-ghost btn-lg">
                Explore Rewards &amp; Dossier
              </a>
            </div>

            <div className="hero-meta-strip" data-hero-stagger>
              <div className="meta-item"><span className="meta-dot" /><span><strong>{totalSeats}</strong> Seats Strictly Capped</span></div>
              <div className="meta-item"><span className="meta-dot" /><span><strong>150+</strong> Campuses &middot; 18+ States</span></div>
              <div className="meta-item"><span className="meta-dot" /><span><strong>3&ndash;4 hrs/wk</strong> &middot; Exam Pauses Built In</span></div>
              <div className="meta-item"><span className="meta-dot" /><span>Open to <strong>Non-DTU UG &amp; PG</strong></span></div>
            </div>

            <div className="proof-stats" role="region" aria-label="E-Cell DTU Track Record" data-hero-stagger>
              {HERO_STATS.map((stat) => (
                <div key={stat.label} className="stat-card">
                  <div className="stat-value">
                    <CountUp value={stat.value} />
                    <span className={stat.suffixTone === "gold" ? "text-gold" : "text-cobalt"}>{stat.suffix}</span>
                  </div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dual Infinite Marquee Band */}
        <section className="marquee-band" aria-label="Featured Famous Guests and Sponsors">
          <div className="marquee-row">
            <div className="marquee-label-chip"><span className="pulse-dot" />FAMOUS GUESTS</div>
            <div className="marquee-viewport">
              <div className="marquee-track track-left">
                {[0, 1].map((dup) =>
                  marqueeGuests.map((g) => (
                    <div key={`${dup}-${g.slug}`} className="mq-guest" aria-hidden={dup === 1}>
                      <Image src={g.image} alt="" width={38} height={38} />
                      <span>
                        <strong>{g.name}</strong>
                        <small>{g.shortRole}</small>
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="marquee-row">
            <div className="marquee-label-chip chip-lavender">TOP SPONSORS</div>
            <div className="marquee-viewport">
              <div className="marquee-track track-right">
                {[0, 1].map((dup) =>
                  marqueeSponsors.map((s) => (
                    <div
                      key={`${dup}-${s.slug}`}
                      className={`mq-sponsor${s.tone === "dark" ? " sponsor-dark" : s.tone === "light" ? " sponsor-light" : ""}`}
                      style={s.tone === "red" ? { background: "#F40009", borderColor: "#F40009" } : undefined}
                      aria-hidden={dup === 1}
                    >
                      <Image src={s.image} alt={s.name} width={110} height={30} style={{ width: "auto", height: "auto", maxHeight: 30, maxWidth: 112 }} />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

        <SignatureSequence />

        {/* The Shift */}
        <section className="section" id="why">
          <div className="container">
            <div className="section-header center">
              <span className="section-tag">THE REALITY CHECK</span>
              <SplitTextReveal className="section-title">Why 90% of Campus Ambassador programs waste your time.</SplitTextReveal>
              <p className="section-desc">Most programs treat students like human billboards. We rebuilt the model around merit, proof of work, and real startup-ecosystem access.</p>
            </div>

            <ScrollReveal variant="split">
              <div className="comparison-grid">
                <article className="compare-card compare-old" data-reveal-item>
                <div className="compare-badge badge-muted">OLD CAMPUS AMBASSADOR</div>
                <h3>Forward to 5 groups.<br />Get a forgettable PDF.</h3>
                <ul className="compare-list">
                  {OLD_CA_POINTS.map((text) => (
                    <li key={text}><span className="icon-cross" aria-hidden="true">✕</span> {text}</li>
                  ))}
                </ul>
              </article>

                <article className="compare-card compare-new" data-reveal-item>
                <div className="compare-badge badge-lime">E-CELL DTU VENTURE FELLOW</div>
                <h3>Scout builders. Host pitch jams.<br />Fast-track your career<span className="text-lime">.</span></h3>
                <ul className="compare-list">
                  {NEW_FELLOW_POINTS.map((text) => (
                    <li key={text}><span className="icon-check" aria-hidden="true">✓</span> {text}</li>
                  ))}
                </ul>
              </article>
            </div>
            </ScrollReveal>
          </div>
        </section>

        <TypeBand top={`${SITE.summitName} \u2022`} bottom={`${SITE.datesFull} \u2022`} />

        {/* Responsibilities */}
        <section className="section section-alt" id="responsibilities">
          <div className="container">
            <div className="section-header row-header">
              <div>
                <span className="section-tag">YOUR PLAYBOOK</span>
                <SplitTextReveal as="h2" className="section-title" text="What you'll actually do." />
                <p className="section-desc">Eight focused tracks designed to fit inside <strong>3&ndash;4 hours per week</strong> &mdash; with clear deliverables and zero busywork.</p>
              </div>
              <div className="filter-pills" role="tablist" aria-label="Filter responsibilities">
                <button type="button" className={`pill${respFilter === "all" ? " active" : ""}`} role="tab" aria-selected={respFilter === "all"} onClick={() => setRespFilter("all")}>All (8)</button>
                <button type="button" className={`pill${respFilter === "mandatory" ? " active" : ""}`} role="tab" aria-selected={respFilter === "mandatory"} onClick={() => setRespFilter("mandatory")}>Mandatory (6)</button>
                <button type="button" className={`pill${respFilter === "bonus" ? " active" : ""}`} role="tab" aria-selected={respFilter === "bonus"} onClick={() => setRespFilter("bonus")}>High-Bonus / Optional (2)</button>
              </div>
            </div>

            <ScrollReveal variant="clip">
              <div className="bento-grid">
                {filteredResps.map((r) => (
                  <article key={r.num} className={`resp-card${r.highlight ? " resp-card-highlight" : ""}`} data-reveal-item>
                  <div className="resp-top">
                    <span className="resp-num">{r.num}</span>
                    <span className={`status-tag ${r.badgeLabel === "MANDATORY" ? "status-mandatory" : r.badgeLabel === "HIGH BONUS" ? "status-bonus" : "status-elite"}`}>
                      {r.badgeLabel}
                    </span>
                  </div>
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                  <div className="resp-meta">
                    <span><strong>Cadence:</strong> {r.cadence}</span>
                    <span><strong>Metric:</strong> {r.metric}</span>
                  </div>
                </article>
              ))}
            </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Rewards & Live Impact Dossier */}
        <section className="section" id="rewards">
          <div className="container">
            <div className="section-header center">
              <span className="section-tag">INCENTIVES &amp; PROOF OF WORK</span>
              <SplitTextReveal as="h2" className="section-title" text="Rewards that actually move your career." />
              <p className="section-desc">Everything is merit-verified through your real attribution metrics &mdash; no lotteries, no empty promises.</p>
            </div>

            <ScrollReveal variant="flip">
              <div className="rewards-grid">
                {REWARD_PILLARS.map((p) => (
                  <div key={p.num} className="reward-card" data-reveal-item>
                    <div className="reward-icon" aria-hidden="true">{p.num}</div>
                    <h3>{p.title}</h3>
                    <p>{p.description}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            <div className="dossier-showcase">
              <div className="tier-panel">
                <span className="section-tag">FELLOWSHIP TIERS</span>
                <h3 className="tier-panel-title">Climb from Fellow to Elite.</h3>
                <p className="tier-panel-note">Select a tier to inspect perks. Point benchmarks below are cohort targets tied to verified impact.</p>

                <div className="tier-tabs" role="tablist" aria-label="Fellowship Tiers">
                  {TIERS.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      className={`tier-tab${selectedTier === t.key ? " active" : ""}`}
                      role="tab"
                      aria-selected={selectedTier === t.key}
                      onClick={() => setSelectedTier(t.key)}
                    >
                      <span className={`tier-dot dot-${t.key}`} />
                      {t.name.split(" ")[0]}
                      <small>{t.min}+ pts</small>
                    </button>
                  ))}
                </div>

                <div className="tier-detail-card">
                  <div className="tier-detail-head">
                    <h4>{activeTierDef.name}</h4>
                    <span className="tier-pts-chip">
                      {activeTierDef.max ? `${activeTierDef.min}–${activeTierDef.max} pts` : `${activeTierDef.min}+ pts`}
                    </span>
                  </div>
                  <ul className="tier-perks">
                    {activeTierDef.perks.map((perk) => (
                      <li key={perk}>{perk}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <ImageMaskReveal shape="curtain-up">
                <div className="dossier-card-wrap">
                <div className="dossier-label">LIVE PREVIEW &middot; VERIFIED IMPACT DOSSIER</div>
                <div className="dossier-card">
                  <div className="dossier-header">
                    <div className="dossier-brand">
                      <Image src="/assets/ecell-logo-dark.png" alt={SITE.brand} width={36} height={36} className="dossier-logo" />
                      <div>
                        <div className="dossier-org">ENTREPRENEURSHIP CELL DTU</div>
                        <div className="dossier-doc-title">Verified Impact Dossier &rsquo;27</div>
                      </div>
                    </div>
                    <span className="dossier-tier-badge">{simTier.label}</span>
                  </div>

                  <div className="dossier-person">
                    <div>
                      <div className="dossier-name">Aarav Sharma</div>
                      <div className="dossier-college">SRCC, University of Delhi &middot; Cohort 2026&ndash;27</div>
                    </div>
                    <div className="dossier-code">ID: <span>EVF-2047</span></div>
                  </div>

                  <div className="dossier-metrics">
                    <div className="d-metric"><strong>{simTotal.toLocaleString("en-IN")}</strong><span>Verified Points</span></div>
                    <div className="d-metric"><strong>{simAttendees + simTeams * 3}</strong><span>Attendees Driven</span></div>
                    <div className="d-metric"><strong>{simStartups}</strong><span>Startups Scouted</span></div>
                    <div className="d-metric"><strong>{simMous}</strong><span>Society MoUs</span></div>
                  </div>

                  <div className="dossier-footer">
                    <div className="dossier-sign">
                      <div className="sign-line" />
                      <span>Verified by E-Cell DTU Core &middot; {SITE.websiteDisplay}/verify</span>
                    </div>
                    <svg viewBox="0 0 36 36" width="44" height="44" fill="currentColor" className="dossier-qr" aria-hidden="true">
                      <rect x="2" y="2" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2" />
                      <rect x="5" y="5" width="4" height="4" />
                      <rect x="24" y="2" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2" />
                      <rect x="27" y="5" width="4" height="4" />
                      <rect x="2" y="24" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2" />
                      <rect x="5" y="27" width="4" height="4" />
                      <rect x="15" y="3" width="3" height="3" />
                      <rect x="19" y="6" width="3" height="3" />
                      <rect x="15" y="10" width="3" height="3" />
                      <rect x="15" y="15" width="6" height="6" rx="1" />
                      <rect x="24" y="15" width="3" height="4" />
                      <rect x="29" y="16" width="5" height="3" />
                      <rect x="15" y="24" width="4" height="3" />
                      <rect x="21" y="23" width="3" height="5" />
                      <rect x="26" y="24" width="4" height="4" />
                      <rect x="16" y="30" width="6" height="4" />
                    </svg>
                  </div>
                </div>
                <p className="dossier-hint">
                  Tip: Move the sliders in the <a href="#points">Points Simulator</a> below &middot;{" "}
                  <Link href="/verify/EVF-2047">Open Live Verified Dossier →</Link>
                </p>
              </div>
              </ImageMaskReveal>
            </div>
          </div>
        </section>

        {/* Points Table & Simulator */}
        <section className="section section-alt" id="points">
          <div className="container">
            <div className="section-header center">
              <span className="section-tag">GAMIFICATION &amp; ANTI-FRAUD</span>
              <SplitTextReveal as="h2" className="section-title" text="Points built for real impact." />
              <p className="section-desc">Raw no-show registrations are capped to block spam. Real attendance, competition submissions, scouted startups, and MoUs drive the leaderboard.</p>
            </div>

            <div className="points-layout">
              <div className="points-table-wrap">
                <table className="points-table">
                  <thead>
                    <tr><th>Activity</th><th>Pts</th><th>Verification &amp; Cap</th></tr>
                  </thead>
                  <tbody>
                    {POINT_RULES.map((rule) => (
                      <tr key={rule.key} className={rule.tone === "muted" ? "row-muted" : rule.tone === "highlight" ? "row-lime" : undefined}>
                        <td>{rule.label}</td>
                        <td className="pts-val">+{rule.points}</td>
                        <td>{rule.tableNote}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <aside className="calc-card" aria-label="Interactive Points Calculator">
                <div className="calc-header">
                  <div>
                    <span className="calc-tag">PLAN YOUR SEASON</span>
                    <h3>Points Simulator</h3>
                  </div>
                  <div className="calc-score">
                    <span>{simTotal.toLocaleString("en-IN")}</span>
                    <small>PTS</small>
                  </div>
                </div>

                <div className="calc-progress-wrap">
                  <div className="calc-progress-meta">
                    <span className="calc-tier-pill">{simTier.label}</span>
                    <span>{simNextText}</span>
                  </div>
                  <div className="calc-progress-track">
                    <div className="calc-progress-fill" style={{ width: `${simPct}%` }} />
                  </div>
                </div>

                <div className="calc-controls">
                  <label className="calc-toggle">
                    <input type="checkbox" checked={simOnboarding} onChange={(e) => setSimOnboarding(e.target.checked)} />
                    <span>Onboarding Sprint Completed</span>
                    <strong>+100</strong>
                  </label>

                  <div className="calc-slider-group">
                    <div className="slider-top"><span>Verified Event Attendees (<em>+15 each</em>)</span><strong>{simAttendees}</strong></div>
                    <input type="range" min={0} max={30} value={simAttendees} onChange={(e) => setSimAttendees(Number(e.target.value))} />
                  </div>

                  <div className="calc-slider-group">
                    <div className="slider-top"><span>Competition Team Entries (<em>+40 each</em>)</span><strong>{simTeams}</strong></div>
                    <input type="range" min={0} max={10} value={simTeams} onChange={(e) => setSimTeams(Number(e.target.value))} />
                  </div>

                  <div className="calc-slider-group">
                    <div className="slider-top"><span>Original LinkedIn/IG Posts (<em>+40 each</em>)</span><strong>{simPosts}</strong></div>
                    <input type="range" min={0} max={12} value={simPosts} onChange={(e) => setSimPosts(Number(e.target.value))} />
                  </div>

                  <div className="calc-slider-group">
                    <div className="slider-top"><span>Campus Startups Scouted (<em>+50 each</em>)</span><strong>{simStartups}</strong></div>
                    <input type="range" min={0} max={8} value={simStartups} onChange={(e) => setSimStartups(Number(e.target.value))} />
                  </div>

                  <div className="calc-slider-group">
                    <div className="slider-top"><span>Signed Society MoUs (<em>+150, max 2</em>)</span><strong>{simMous}</strong></div>
                    <input type="range" min={0} max={2} value={simMous} onChange={(e) => setSimMous(Number(e.target.value))} />
                  </div>

                  <div className="calc-slider-group">
                    <div className="slider-top"><span>On-Ground Activations 25+ (<em>+250, max 2</em>)</span><strong>{simActivations}</strong></div>
                    <input type="range" min={0} max={2} value={simActivations} onChange={(e) => setSimActivations(Number(e.target.value))} />
                  </div>

                  <div className="calc-slider-group">
                    <div className="slider-top"><span>Monthly Pulses &amp; Pod Calls (<em>+25 each</em>)</span><strong>{simPulses}</strong></div>
                    <input type="range" min={0} max={6} value={simPulses} onChange={(e) => setSimPulses(Number(e.target.value))} />
                  </div>
                </div>

                <div className="calc-actions">
                  <button type="button" className="btn btn-primary btn-block" onClick={() => setApplyOpen(true)}>Lock In Your Seat →</button>
                  <button type="button" className="btn-link" onClick={resetSimulator}>Reset simulator</button>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Initiatives */}
        <section className="section" id="initiatives">
          <div className="container">
            <div className="section-header center">
              <span className="section-tag">ONLY AT E-CELL DTU</span>
              <SplitTextReveal className="section-title">Six signature experiences you won&rsquo;t find in ordinary CA programs.</SplitTextReveal>
              <p className="section-desc">Built to give Fellows published credit, national visibility, and an unforgettable capstone at DTU.</p>
            </div>

            <ScrollReveal variant="clip">
              <div className="initiatives-grid">
                {INITIATIVES.map((item) => (
                  <article
                    key={item.title}
                    data-reveal-item
                    className={`init-card${item.featured ? " init-featured" : ""}${item.wide ? " init-wide" : ""}`}
                  >
                    {item.featured && item.image ? (
                      <>
                        <Image src={item.image} alt="Delhi Technological University Open Air Theatre" fill sizes="(max-width: 1024px) 100vw, 66vw" className="init-bg-img" />
                        <div className="init-bg-overlay" />
                        <div className="init-featured-body">
                          <span className="init-badge badge-lime">{item.badge}</span>
                          <h3>{item.title}</h3>
                          <p>{item.description}</p>
                        </div>
                      </>
                    ) : item.wide ? (
                      <>
                        <div>
                          <span className="init-num">{item.num}</span>
                          <h3>{item.title}</h3>
                          <p>{item.description}</p>
                        </div>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMouOpen(true)}>
                          Nominate Your College →
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="init-num">{item.num}</span>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                      </>
                    )}
                  </article>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Flagship Events Strip */}
        <section className="section section-compact">
          <div className="container">
            <div className="events-strip">
              <div className="events-label">FLAGSHIP EVENTS<br /><span>YOU REPRESENT</span></div>
              <div className="events-pills">
                {FLAGSHIP_EVENTS.map((ev) => (
                  <div key={ev.name} className="event-pill">
                    <strong>{ev.name}</strong>
                    <span>{ev.subtitle}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Selection Process & Cohort Mix */}
        <section className="section section-alt" id="selection">
          <div className="container">
            <div className="section-header center">
              <span className="section-tag">HOW SELECTION WORKS</span>
              <SplitTextReveal className="section-title">No bloated interviews. Built to spot builders fast.</SplitTextReveal>
              <p className="section-desc">We target 500&ndash;800 high-intent applicants and select strictly <strong>{totalSeats} Fellows</strong> (30&ndash;40% acceptance rate).</p>
            </div>

            <ScrollReveal variant="flip">
              <div className="steps-grid">
                {SELECTION_STEPS.map((st) => (
                  <article key={st.title} data-reveal-item className={`step-card${st.highlight ? " step-card-accent" : ""}`}>
                    <div className={`step-badge${st.highlight ? " badge-lime" : ""}`}>{st.badge}</div>
                    <h3>{st.title}</h3>
                    <p>{st.description}</p>
                    <div className="step-weight">{st.weight}</div>
                  </article>
                ))}
              </div>
            </ScrollReveal>

            <div className="cohort-box">
              <div className="cohort-head">
                <h3>Designed National Cohort Mix</h3>
                <span>{totalSeats} Seats &middot; 150+ Campuses &middot; 18+ States</span>
              </div>
              <div className="cohort-bar" role="img" aria-label="40% Delhi-NCR Core, 30% Pan-India Premier, 30% Emerging Campuses">
                <div className="bar-seg seg-a" style={{ width: "40%" }}>40%</div>
                <div className="bar-seg seg-b" style={{ width: "30%" }}>30%</div>
                <div className="bar-seg seg-c" style={{ width: "30%" }}>30%</div>
              </div>
              <div className="cohort-legend">
                {COHORT_MIX.map((c) => (
                  <div key={c.key} className="legend-item">
                    <span className={`legend-dot dot-${c.key.toLowerCase()}`} />
                    <div>
                      <strong>{c.label}</strong>
                      <p>{c.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section" id="faq">
          <div className="container faq-container">
            <div className="section-header center">
              <span className="section-tag">FAQ</span>
              <SplitTextReveal className="section-title">Questions, answered clearly.</SplitTextReveal>
            </div>

            <div className="faq-list">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.question} className={`faq-item${isOpen ? " open" : ""}`}>
                    <button
                      type="button"
                      className="faq-question"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    >
                      <span>{item.question}</span>
                      <span className="faq-plus" aria-hidden="true">+</span>
                    </button>
                    <div className="faq-answer">
                      <p>{item.answer}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="cta-banner">
          <ParallaxImage className="cta-bg" speed={12}>
            <Image src="/assets/dtu-oat-night.jpg" alt="" fill sizes="100vw" />
            <div className="cta-overlay" />
          </ParallaxImage>
          <div className="container cta-inner">
            <span className="eyebrow"><span className="pulse-dot" /><span>E-SUMMIT &rsquo;27: RENAISSANCE &middot; {SITE.datesLabel}</span></span>
            <h2>{SITE.tagline}<br /><span className="font-renaissance">Step into the new era.</span></h2>
            <p>{totalSeats} seats. 150+ campuses. Zero flyer spam. Specific campus ideas beat long essays every time &mdash; apply in 4 minutes.</p>
            <div className="hero-ctas center-ctas">
              <MagneticButton>
                <button type="button" className="btn btn-primary btn-lg" onClick={() => setApplyOpen(true)}>
                  Apply for Cohort 2026&ndash;27 →
                </button>
              </MagneticButton>
              <button type="button" className="btn btn-ghost btn-lg" onClick={() => setMouOpen(true)}>
                Partner Your College Society
              </button>
            </div>
          </div>
        </section>

        {/* Past Guests (Positioned Above Footer) */}
        <section className="section showcase-section" id="guests" aria-label="Past Guests and Speakers">
          <div className="container">
            <div className="section-header center">
              <span className="section-tag">RENAISSANCE HALL &middot; PAST GUESTS &amp; SPEAKERS</span>
              <SplitTextReveal className="section-title">Represent the stage that hosted <span className="font-renaissance">India&rsquo;s visionaries.</span></SplitTextReveal>
              <p className="section-desc">Where human instinct meets ambition &mdash; founders, operators, investors, and changemakers who graced the E-Cell DTU stage.</p>
            </div>

          </div>

          <HorizontalScroll className="guest-rail" trackClassName="guest-rail-track">
                {GUESTS.map((g) => (
                  <article key={g.slug} className="guest-card">
                    <div className="guest-photo-wrap">
                      <Image src={g.image} alt={g.name} width={300} height={306} style={{ width: "100%", height: "100%" }} />
                    </div>
                    <div className="guest-info">
                      <h3>{g.name}</h3>
                      <p>{g.role}</p>
                    </div>
                  </article>
                ))}
          </HorizontalScroll>

          <div className="container">
            <div className="also-strip">
              <span className="also-label">ALSO FEATURED</span>
              {ALSO_FEATURED_GUESTS.map((name) => (
                <span key={name} className="also-pill">{name}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Past Sponsors (Positioned Above Footer) */}
        <section className="section section-alt" id="sponsors" aria-label="Our Past Sponsors">
          <div className="container">
            <div className="section-header center">
              <span className="section-tag">OUR PAST SPONSORS</span>
              <SplitTextReveal className="section-title">Backed by 40+ leading brands &amp; institutions.</SplitTextReveal>
              <p className="section-desc">Global tech leaders, PSUs, high-growth startups, and iconic consumer brands that have partnered with E-Cell DTU.</p>
            </div>

            <div className="sponsor-filter-wrap">
              <div className="filter-pills" role="tablist" aria-label="Filter sponsors by category">
                {SPONSOR_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`pill${sponsorFilter === f.key ? " active" : ""}`}
                    role="tab"
                    aria-selected={sponsorFilter === f.key}
                    onClick={() => setSponsorFilter(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <ScrollReveal stagger={0.02} variant="scale">
              <div className="sponsors-grid">
                {filteredSponsors.map((s) => (
                  <div
                    key={s.slug}
                    data-reveal-item
                    className={`sponsor-card${s.tone === "dark" ? " sponsor-dark" : s.tone === "light" ? " sponsor-light" : ""}`}
                    style={s.tone === "red" ? { background: "#F40009", borderColor: "rgba(255,255,255,0.22)" } : undefined}
                    title={s.name}
                  >
                    <Image src={s.image} alt={s.name} width={150} height={64} style={{ width: "auto", height: "auto", maxWidth: "100%", maxHeight: "100%" }} />
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <SiteFooter onOpenMou={() => setMouOpen(true)} />
      <ContactSidebar onOpenApply={() => setApplyOpen(true)} onOpenMou={() => setMouOpen(true)} />
      <ApplyModal open={applyOpen} onClose={() => setApplyOpen(false)} />
      <MouModal open={mouOpen} onClose={() => setMouOpen(false)} />
    </>
  );
}
