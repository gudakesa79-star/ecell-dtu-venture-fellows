"use client";

import Link from "next/link";
import Image from "next/image";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SITE } from "@/content/site";

interface SiteFooterProps {
  onOpenMou: () => void;
}

export function SiteFooter({ onOpenMou }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <ScrollReveal>
        <div className="container footer-inner">
          <div className="footer-brand" data-reveal-item>
          <Image
            src="/assets/ecell-logo-white.png"
            alt={SITE.brand}
            width={60}
            height={30}
            className="brand-logo"
          />
          <p>
            Entrepreneurship Cell, Delhi Technological University
            <br />
            {SITE.address}
          </p>
        </div>
        <div className="footer-links">
          <div data-reveal-item>
            <h4>Program</h4>
            <a href="#why">The Shift</a>
            <a href="#responsibilities">Responsibilities</a>
            <a href="#rewards">Rewards &amp; Dossier</a>
            <a href="#points">Points Simulator</a>
          </div>
          <div data-reveal-item>
            <h4>Apply</h4>
            <a href="#selection">Selection Process</a>
            <a href="#initiatives">Initiatives</a>
            <a href="#faq">FAQ</a>
            <Link href="/portal">Login</Link>
            <Link href="/leaderboard">Live Leaderboard</Link>
            <Link href="/admin">Admin Portal</Link>
            <button type="button" className="footer-btn-link" onClick={onOpenMou}>
              Institutional MoU
            </button>
          </div>
          <div data-reveal-item>
            <h4>Connect</h4>
            <a href={SITE.website} target="_blank" rel="noopener noreferrer">
              {SITE.websiteDisplay} ↗
            </a>
            <a href={SITE.eventsUrl} target="_blank" rel="noopener noreferrer">
              E-Cell Events
            </a>
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">
              Instagram ({SITE.instagramHandle})
            </a>
            <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={SITE.facebook} target="_blank" rel="noopener noreferrer">
              Facebook
            </a>
          </div>
        </div>
        </div>
      </ScrollReveal>
      <div className="container footer-bottom">
        <span>&copy; 2026 {SITE.brand} &middot; {SITE.programName} Program</span>
        <span className="footer-note">Non-DTU Cohort &middot; Built for builders, not spam</span>
      </div>
    </footer>
  );
}
