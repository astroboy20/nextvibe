"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import DocsSidebar from "./docs-sidebar";
import DocsContent from "./docs-content";

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState("introduction");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">

      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <header className="fixed top-0 inset-x-0 z-50 h-14 border-b border-border bg-background/95 backdrop-blur-sm flex items-center px-4 gap-3">

        {/* Logo */}
        <Link href="/" className="flex items-center shrink-0">
          <Image
            src="/logos/new/logo_black_text.png"
            alt="NextVibe"
            width={100}
            height={26}
            className="h-6 w-auto object-contain"
          />
        </Link>

        {/* / Docs v1 */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-border text-lg font-light select-none">/</span>
          <span className="text-sm font-semibold text-foreground">Docs</span>
          <span className="hidden xs:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20 uppercase tracking-wide">
            v1
          </span>
        </div>

        <div className="flex-1" />

        {/* Right — hidden on very small screens */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="https://mynextvibe.com"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            nextvibe.com
          </a>
          <a
            href="mailto:hello@mynextvibe.com"
            className="text-xs px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium whitespace-nowrap"
          >
            Get API Access
          </a>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Toggle navigation"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileNavOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </header>

      {/* ── Body ────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 pt-14">

        {/* Left sidebar — fixed on desktop, slide-in drawer on mobile */}
        <aside
          className={`
            fixed top-14 left-0 bottom-0 z-40 w-64 shrink-0
            bg-background border-r border-border overflow-y-auto
            transition-transform duration-200 ease-in-out
            ${mobileNavOpen ? "translate-x-0 shadow-xl" : "-translate-x-full lg:translate-x-0"}
          `}
        >
          <div className="p-4 pb-10">
            <DocsSidebar
              activeSection={activeSection}
              onSelect={(s) => {
                setActiveSection(s);
                setMobileNavOpen(false);
              }}
            />
          </div>
        </aside>

        {/* Mobile backdrop */}
        {mobileNavOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/30 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          />
        )}

        {/* Main content
            - On mobile: full width, normal padding
            - On desktop: left-pad by sidebar width (256px = w-64) */}
        <main className="flex-1 min-w-0 w-full lg:pl-64">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
            <DocsContent activeSection={activeSection} onNavigate={setActiveSection} />
          </div>
        </main>
      </div>
    </div>
  );
}
