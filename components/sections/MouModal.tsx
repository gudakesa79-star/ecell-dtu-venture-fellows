"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

interface MouModalProps {
  open: boolean;
  onClose: () => void;
}

export function MouModal({ open, onClose }: MouModalProps) {
  const [contactName, setContactName] = useState("");
  const [societyCollege, setSocietyCollege] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [submitted, setSubmitted] = useState(false);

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setMessage(null);
    try {
      const res = await fetch("/api/mou", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName: contactName.trim(),
          societyCollege: societyCollege.trim(),
          contactInfo: contactInfo.trim()
        })
      });
      const data = (await res.json().catch(() => ({}))) as { refId?: string; error?: string };
      if (!res.ok) {
        setMessage({ text: data.error || "Submission failed.", isError: true });
        return;
      }
      setMessage({
        text: `✓ Saved (Ref: ${data.refId})! We'll reach out with the 1-page MoU & Fellowship Brochure.`,
        isError: false
      });
      setSubmitted(true);
    } catch {
      setMessage({ text: "Server unreachable. Please try again.", isError: true });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mouModalTitle" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-dialog modal-sm">
        <button type="button" className="modal-close" aria-label="Close partnership form" onClick={onClose}>
          <X size={16} />
        </button>
        <div className="modal-header">
          <span className="section-tag">INSTITUTIONAL PARTNER NETWORK</span>
          <h2 id="mouModalTitle">Sign a Zero-Cost Society MoU</h2>
          <p className="modal-sub">Unlock co-branded workshops, founder AMAs, E-Summit delegation perks, and Startup Directory spotlights for your college society.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="mName">Your Name &amp; Role *</label>
            <input id="mName" value={contactName} onChange={(e) => setContactName(e.target.value)} type="text" placeholder="e.g. Kabir Mehta, President" required />
          </div>
          <div className="field">
            <label htmlFor="mSociety">College &amp; Society Name *</label>
            <input id="mSociety" value={societyCollege} onChange={(e) => setSocietyCollege(e.target.value)} type="text" placeholder="e.g. E-Cell SRCC / Enactus NSUT" required />
          </div>
          <div className="field">
            <label htmlFor="mEmail">Official Email or WhatsApp *</label>
            <input id="mEmail" value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} type="text" placeholder="ecell@college.edu or +91 ..." required />
          </div>
          {message && (
            <div className={message.isError ? "form-error" : "mou-success"} role="status">
              {message.text}
            </div>
          )}
          <div className="modal-footer">
            <span className="modal-hint">Zero fees &middot; 10-min intro call</span>
            <button type="submit" className="btn btn-primary" disabled={sending || submitted}>
              {submitted ? "Request Sent ✓" : sending ? "Sending..." : "Request 1-Page MoU →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
