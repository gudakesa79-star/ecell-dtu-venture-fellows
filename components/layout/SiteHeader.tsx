"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { SITE } from "@/content/site";

interface SiteHeaderProps {
  onOpenApply: () => void;
}

const NAV_ITEMS = [
  { href: "#responsibilities", label: "What You Do" },
  { href: "#rewards", label: "Rewards" },
  { href: "#points", label: "Points" },
  { href: "#faq", label: "FAQ" },
  { href: "#guests", label: "Guests" },
  { href: "#sponsors", label: "Sponsors" }
];

export function SiteHeader({ onOpenApply }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className={`site-header${scrolled ? " scrolled" : ""}`} id="siteHeader">
      <div className="container nav-inner">
        <Link href="/#top" className="brand" aria-label={`${SITE.brand} ${SITE.programName} Home`}>
          <Image
            src="/assets/ecell-logo-dark.png"
            alt={SITE.brand}
            width={34}
            height={34}
            className="brand-logo"
            priority
          />
          <span className="brand-wordmark">cell<strong>DTU</strong></span>
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-tag">VENTURE FELLOWS</span>
        </Link>

        <nav className={`nav-links${menuOpen ? " open" : ""}`} id="navLinks" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
          <Link href="/leaderboard" onClick={() => setMenuOpen(false)}>
            Leaderboard
          </Link>
        </nav>

        <div className="nav-actions">
          <Link href="/portal" className="btn btn-ghost btn-sm">
            Login
          </Link>
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenApply}>
            Apply Now <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            aria-controls="navLinks"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
