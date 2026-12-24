"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { EXAM_MONTHS, SITE } from "@/content/site";
import { countWords } from "@/lib/utils";

interface ApplyModalProps {
  open: boolean;
  onClose: () => void;
}

interface ReceiptData {
  refId: string;
  fullName: string;
  college: string;
  track: string;
}

export function ApplyModal({ open, onClose }: ApplyModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [college, setCollege] = useState("");
  const [city, setCity] = useState("");
  const [degree, setDegree] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [footprint, setFootprint] = useState("");
  const [scenario1, setScenario1] = useState("");
  const [scenario2, setScenario2] = useState("");
  const [track, setTrack] = useState<"Campus Venture Fellow" | "Regional Cluster Lead">("Campus Venture Fellow");
  const [videoUrl, setVideoUrl] = useState("");
  const [examMonth, setExamMonth] = useState("");
  const [committed, setCommitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const w1 = countWords(scenario1);
  const w2 = countWords(scenario2);

  function goToStep2() {
    setError("");
    if (!fullName.trim() || !email.trim() || !phone.trim() || !college.trim() || !city.trim() || !degree.trim() || !linkedin.trim() || !footprint.trim()) {
      setError("Please complete all required fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setStep(2);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!scenario1.trim() || !scenario2.trim()) {
      setError("Please answer both scenario questions.");
      return;
    }
    if (w1 > 100) {
      setError("Scenario Q1 must be 100 words or fewer.");
      return;
    }
    if (w2 > 80) {
      setError("Scenario Q2 must be 80 words or fewer.");
      return;
    }
    if (!examMonth) {
      setError("Please select your upcoming mid-sem exam month.");
      return;
    }
    if (!committed) {
      setError("Please confirm the weekly time commitment & non-DTU eligibility.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          college: college.trim(),
          city: city.trim(),
          degree: degree.trim(),
          linkedin: linkedin.trim(),
          footprint: footprint.trim(),
          scenario1: scenario1.trim(),
          scenario2: scenario2.trim(),
          track,
          videoUrl: videoUrl.trim(),
          examMonth
        })
      });
      const data = (await res.json().catch(() => ({}))) as Partial<ReceiptData> & { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not submit application. Please try again.");
        return;
      }
      setReceipt({
        refId: data.refId ?? "EVF-APP",
        fullName: data.fullName ?? fullName,
        college: data.college ?? college,
        track: data.track ?? track
      });
      setStep(3);
    } catch {
      setError(`Online submission backend isn't reachable right now. Please email ${SITE.email}.`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="applyModalTitle" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-dialog">
        <button type="button" className="modal-close" aria-label="Close application form" onClick={onClose}>
          <X size={16} />
        </button>

        <div className="modal-header">
          <span className="section-tag">4-MINUTE APPLICATION</span>
          <h2 id="applyModalTitle">Apply to {SITE.brand} {SITE.programName}</h2>
          <div className="form-stepper" aria-label="Application steps">
            <div className={`stepper-item${step === 1 ? " active" : step > 1 ? " done" : ""}`}><span>1</span>Basics &amp; Campus</div>
            <div className="stepper-line" />
            <div className={`stepper-item${step === 2 ? " active" : step > 2 ? " done" : ""}`}><span>2</span>Scenarios &amp; Track</div>
            <div className="stepper-line" />
            <div className={`stepper-item${step === 3 ? " active" : ""}`}><span>3</span>Submitted</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {step === 1 && (
            <div className="form-step active">
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="fName">Full Name *</label>
                  <input id="fName" value={fullName} onChange={(e) => setFullName(e.target.value)} type="text" placeholder="e.g. Riya Verma" required />
                </div>
                <div className="field">
                  <label htmlFor="fEmail">Email Address *</label>
                  <input id="fEmail" value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="riya@college.edu" required />
                </div>
                <div className="field">
                  <label htmlFor="fPhone">WhatsApp Number *</label>
                  <input id="fPhone" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" placeholder="+91 98765 43210" required />
                </div>
                <div className="field">
                  <label htmlFor="fCollege">College Name (Non-DTU) *</label>
                  <input id="fCollege" value={college} onChange={(e) => setCollege(e.target.value)} type="text" placeholder="e.g. Hindu College, DU" required />
                </div>
                <div className="field">
                  <label htmlFor="fCity">City / State *</label>
                  <input id="fCity" value={city} onChange={(e) => setCity(e.target.value)} type="text" placeholder="e.g. New Delhi" required />
                </div>
                <div className="field">
                  <label htmlFor="fDegree">Degree &amp; Year *</label>
                  <input id="fDegree" value={degree} onChange={(e) => setDegree(e.target.value)} type="text" placeholder="e.g. B.Tech CSE, 2nd Year" required />
                </div>
                <div className="field field-full">
                  <label htmlFor="fLinkedin">LinkedIn Profile URL *</label>
                  <input id="fLinkedin" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} type="url" placeholder="https://linkedin.com/in/yourhandle" required />
                </div>
                <div className="field field-full">
                  <label htmlFor="fFootprint">Current Societies / Clubs, Roles &amp; Active Reach *</label>
                  <textarea id="fFootprint" value={footprint} onChange={(e) => setFootprint(e.target.value)} rows={2} placeholder="e.g. Marketing Head at Enactus (120 members), CR for batch of 90" required />
                </div>
              </div>
              <div className="form-error" role="alert">{error}</div>
              <div className="modal-footer">
                <span className="modal-hint">All non-DTU UG &amp; PG students eligible</span>
                <button type="button" className="btn btn-primary" onClick={goToStep2}>Continue to Scenarios →</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="form-step active">
              <div className="field">
                <div className="label-row">
                  <label htmlFor="fScenario1">Scenario Q1: Free pitch comp next week. Beyond WhatsApp groups, list 2 specific ways you&rsquo;d get 25 smart students to participate. *</label>
                  <span className={`word-count${w1 > 100 ? " over" : ""}`}>{w1} / 100 words</span>
                </div>
                <textarea id="fScenario1" value={scenario1} onChange={(e) => setScenario1(e.target.value)} rows={3} placeholder="Tip: Specific campus tactics beat vague essays every time." required />
              </div>

              <div className="field">
                <div className="label-row">
                  <label htmlFor="fScenario2">Scenario Q2: Name 1 student startup, side-hustle, or entrepreneurial club on your campus (or 1 campus problem needing a startup). *</label>
                  <span className={`word-count${w2 > 80 ? " over" : ""}`}>{w2} / 80 words</span>
                </div>
                <textarea id="fScenario2" value={scenario2} onChange={(e) => setScenario2(e.target.value)} rows={2} placeholder="Show us you know what's actually happening on your campus." required />
              </div>

              <div className="field">
                <label>Track Preference *</label>
                <div className="radio-cards">
                  <label className="radio-card">
                    <input type="radio" name="track" value="Campus Venture Fellow" checked={track === "Campus Venture Fellow"} onChange={() => setTrack("Campus Venture Fellow")} />
                    <div>
                      <strong>Campus Venture Fellow</strong>
                      <span>Lead outreach, scouting &amp; activations on your campus</span>
                    </div>
                  </label>
                  <label className="radio-card">
                    <input type="radio" name="track" value="Regional Cluster Lead" checked={track === "Regional Cluster Lead"} onChange={() => setTrack("Regional Cluster Lead")} />
                    <div>
                      <strong>Regional Cluster Lead</strong>
                      <span>Prior leadership proof required (+10-min group call)</span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="fVideo">Optional 60-sec Video Pitch Link (+Bonus Pts)</label>
                  <input id="fVideo" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} type="url" placeholder="Unlisted YouTube / Google Drive link" />
                </div>
                <div className="field">
                  <label htmlFor="fExamMonth">Upcoming Mid-Sem Exam Month *</label>
                  <select id="fExamMonth" value={examMonth} onChange={(e) => setExamMonth(e.target.value)} required>
                    <option value="">Select month...</option>
                    {EXAM_MONTHS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="checkbox-row">
                <input type="checkbox" checked={committed} onChange={(e) => setCommitted(e.target.checked)} required />
                <span>I confirm I can commit <strong>~3&ndash;4 hrs/week</strong> (with exam-friendly pauses) and am a non-DTU student.</span>
              </label>

              <div className="form-error" role="alert">{error}</div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep(1)}>← Back</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit Application →"}
                </button>
              </div>
            </div>
          )}

          {step === 3 && receipt && (
            <div className="form-step active">
              <div className="success-panel">
                <div className="success-icon" aria-hidden="true">✓</div>
                <h3>Application Received!</h3>
                <p>Your application has been saved to our SQLite database and queued for E-Cell DTU Core review. Save your reference ID below.</p>
                <div className="receipt-box">
                  <div><span>Reference ID</span><strong>{receipt.refId}</strong></div>
                  <div><span>Applicant</span><strong>{receipt.fullName}</strong></div>
                  <div><span>Campus</span><strong>{receipt.college}</strong></div>
                  <div><span>Track</span><strong>{receipt.track}</strong></div>
                </div>
                <button type="button" className="btn btn-primary" onClick={onClose}>Done</button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
