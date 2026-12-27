"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NAV_ITEMS, PERSON } from "@/data/portfolio";
import { BrandMark } from "./BrandMark";
import { ArrowUpRightIcon, CloseIcon, GridMenuIcon } from "./Icons";
import { useSiteOverlay } from "./SiteOverlayContext";

const EASE = [0.19, 1, 0.22, 1] as const;

export function Header() {
  const { openDrawer } = useSiteOverlay();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header
        data-track-location="header"
        className="pointer-events-none fixed top-0 left-0 z-[100] w-full bg-transparent pt-[16px] pr-[16px] pb-4 pl-[17px] text-white mix-blend-difference md:pt-[28px] md:pr-[28px] md:pl-[26px]"
      >
        <div className="flex w-full items-start justify-between">
          {/* Far Left: Architectural Brand Lockup */}
          <div className="pointer-events-auto">
            <a
              href="#top"
              data-cursor="grow"
              aria-label="Khaerul Moenawar Home"
              className="block origin-top-left max-md:scale-[0.78] transition-opacity duration-200 hover:opacity-75"
            >
              <BrandMark variant="header" />
            </a>
          </div>

          {/* Desktop Center-Right Cluster matching Baseline's 16px / -0.04em Navigation Grid */}
          <div className="hidden items-start gap-[clamp(24px,4.5vw,84px)] text-[16px] leading-[1.18] tracking-[-0.04em] md:flex">
            {/* Role Tag aligned over the right stage */}
            <div className="w-[180px] font-semibold text-white">
              (HR Generalist &amp;
              <br />
              IO Psychology)
            </div>

            {/* Menu label + Vertical Nav Links */}
            <div className="flex items-start gap-[clamp(22px,3.2vw,54px)]">
              <span className="font-semibold text-white/45 select-none">Menu</span>
              <nav aria-label="Primary navigation">
                <ul className="flex flex-col gap-[3px]">
                  {NAV_ITEMS.filter((item) => item.href !== "#contact").map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        data-cursor="grow"
                        className="pointer-events-auto inline-block font-semibold text-white transition-opacity duration-200 hover:opacity-55"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Far Right: Quick CV PDF Shortcut + Let's Talk Drawer Trigger */}
            <div className="flex flex-col items-end gap-2.5">
              <a
                href={PERSON.cvPath}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="arrow"
                data-testid="header-cv-link"
                className="pointer-events-auto inline-flex items-center gap-1.5 font-semibold text-white transition-opacity duration-200 hover:opacity-60"
              >
                <span>CV (PDF)</span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </a>

              <button
                type="button"
                onClick={() => openDrawer("message")}
                data-cursor="grow"
                data-testid="header-talk-btn"
                className="pointer-events-auto inline-flex items-center gap-1.5 border border-white/35 px-2.5 py-1 text-[14px] font-semibold tracking-[-0.03em] text-white transition-opacity duration-200 hover:opacity-65"
              >
                <span>Let’s Talk</span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Mobile Right Controls (matching Baseline mobile 0% screenshot) */}
          <div className="pointer-events-auto flex items-center gap-3 md:hidden">
            <a
              href={PERSON.cvPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-white px-3 py-1.5 text-[13px] font-medium tracking-[-0.03em] text-black"
            >
              <span>CV PDF</span>
              <ArrowUpRightIcon className="h-2.5 w-2.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-8 w-8 items-center justify-center text-white"
            >
              {mobileOpen ? (
                <CloseIcon className="h-5 w-5" />
              ) : (
                <GridMenuIcon className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Solid Monochrome Mobile Navigation Sheet */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="fixed inset-0 z-[95] flex flex-col justify-between bg-[#131313] px-5 pt-24 pb-8 text-white md:hidden"
          >
            <div className="flex flex-col border-t border-white/14">
              {NAV_ITEMS.map((item, idx) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-baseline justify-between border-b border-white/14 py-4 font-tight text-[28px] font-semibold tracking-[-0.04em]"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-white/40">0{idx + 1}</span>
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openDrawer("message");
                }}
                className="flex items-center justify-between border-b border-white/14 py-4 text-left font-tight text-[24px] font-semibold tracking-[-0.04em] text-white"
              >
                <span>Let’s Talk</span>
                <ArrowUpRightIcon className="h-4 w-4" />
              </button>
              <a
                href={PERSON.cvPath}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between border-b border-white/14 py-4 text-[18px] font-medium tracking-[-0.03em] text-white/75"
              >
                <span>Open Full CV (PDF)</span>
                <ArrowUpRightIcon className="h-4 w-4" />
              </a>
            </div>

            <div className="flex items-center justify-between font-mono text-[11px] text-white/50">
              <span>{PERSON.location}</span>
              <span>{PERSON.statusText}</span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
