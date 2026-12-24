"use client";

import { useEffect, useState } from "react";
import { Globe, Instagram, Linkedin, Mail, MessageSquare, Phone, X } from "lucide-react";
import { SITE } from "@/content/site";

interface ContactSidebarProps {
  onOpenApply: () => void;
  onOpenMou: () => void;
}

export function ContactSidebar({ onOpenApply, onOpenMou }: ContactSidebarProps) {
  const [open, setOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1400);
  }

  return (
    <>
      <aside className="contact-rail" aria-label="Quick Contact Sidebar">
        <button
          type="button"
          className="rail-btn rail-primary"
          aria-label="Open Contact Sidebar"
          aria-controls="contactDrawer"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <MessageSquare size={18} aria-hidden="true" />
          <span className="rail-tooltip">Contact Us</span>
        </button>
        <div className="rail-sep" aria-hidden="true" />
        <a className="rail-btn" href={`mailto:${SITE.email}`} aria-label="Email E-Cell DTU">
          <Mail size={17} aria-hidden="true" />
          <span className="rail-tooltip">{SITE.email}</span>
        </a>
        <a className="rail-btn" href={`tel:${SITE.phoneHref}`} aria-label="Call E-Cell DTU">
          <Phone size={17} aria-hidden="true" />
          <span className="rail-tooltip">{SITE.phoneDisplay}</span>
        </a>
        <a className="rail-btn" href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="E-Cell DTU Instagram">
          <Instagram size={17} aria-hidden="true" />
          <span className="rail-tooltip">Instagram {SITE.instagramHandle}</span>
        </a>
        <a className="rail-btn" href={SITE.linkedin} target="_blank" rel="noopener noreferrer" aria-label="E-Cell DTU LinkedIn">
          <Linkedin size={17} aria-hidden="true" />
          <span className="rail-tooltip">LinkedIn</span>
        </a>
        <a className="rail-btn" href={SITE.website} target="_blank" rel="noopener noreferrer" aria-label="E-Cell DTU Main Website">
          <Globe size={17} aria-hidden="true" />
          <span className="rail-tooltip">{SITE.websiteDisplay}</span>
        </a>
      </aside>

      {open && (
        <>
          <div className="drawer-backdrop" onClick={() => setOpen(false)} />
          <aside
            className="contact-drawer"
            id="contactDrawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contactDrawerTitle"
          >
            <div className="drawer-head">
              <div>
                <span className="section-tag">GET IN TOUCH</span>
                <h2 id="contactDrawerTitle">Contact {SITE.brand}</h2>
              </div>
              <button
                type="button"
                className="modal-close drawer-close"
                aria-label="Close contact sidebar"
                onClick={() => setOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <p className="drawer-sub">
              Questions about the Venture Fellows cohort, {SITE.summitName}, or college society MoUs? Reach our core team directly.
            </p>

            <div className="drawer-cards">
              <div className="drawer-card">
                <div className="drawer-card-info">
                  <span className="drawer-card-label">EMAIL</span>
                  <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                </div>
                <button type="button" className="copy-chip" onClick={() => handleCopy("email", SITE.email)}>
                  {copiedKey === "email" ? "Copied!" : "Copy"}
                </button>
              </div>

              <div className="drawer-card">
                <div className="drawer-card-info">
                  <span className="drawer-card-label">PHONE</span>
                  <a href={`tel:${SITE.phoneHref}`}>{SITE.phoneDisplay}</a>
                </div>
                <button type="button" className="copy-chip" onClick={() => handleCopy("phone", SITE.phoneHref)}>
                  {copiedKey === "phone" ? "Copied!" : "Copy"}
                </button>
              </div>

              <a className="drawer-card drawer-card-link" href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                <div className="drawer-card-info">
                  <span className="drawer-card-label">INSTAGRAM</span>
                  <strong>{SITE.instagramHandle}</strong>
                </div>
                <span className="drawer-arrow" aria-hidden="true">↗</span>
              </a>

              <a className="drawer-card drawer-card-link" href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
                <div className="drawer-card-info">
                  <span className="drawer-card-label">LINKEDIN</span>
                  <strong>{SITE.brand}</strong>
                </div>
                <span className="drawer-arrow" aria-hidden="true">↗</span>
              </a>

              <a className="drawer-card drawer-card-link" href={SITE.website} target="_blank" rel="noopener noreferrer">
                <div className="drawer-card-info">
                  <span className="drawer-card-label">MAIN WEBSITE</span>
                  <strong>{SITE.websiteDisplay}</strong>
                </div>
                <span className="drawer-arrow" aria-hidden="true">↗</span>
              </a>

              <a className="drawer-card drawer-card-link" href={SITE.facebook} target="_blank" rel="noopener noreferrer">
                <div className="drawer-card-info">
                  <span className="drawer-card-label">FACEBOOK</span>
                  <strong>ECellDTU</strong>
                </div>
                <span className="drawer-arrow" aria-hidden="true">↗</span>
              </a>

              <div className="drawer-card drawer-address">
                <div className="drawer-card-info">
                  <span className="drawer-card-label">CAMPUS</span>
                  <p>{SITE.address}</p>
                </div>
              </div>
            </div>

            <div className="drawer-actions">
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => {
                  setOpen(false);
                  onOpenApply();
                }}
              >
                Apply as Venture Fellow →
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-block"
                onClick={() => {
                  setOpen(false);
                  onOpenMou();
                }}
              >
                Partner Your College Society
              </button>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
