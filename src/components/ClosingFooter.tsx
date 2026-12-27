"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FOOTER, NAV_ITEMS, PERSON, SOCIALS } from "@/data/portfolio";
import { BrandMark } from "./BrandMark";
import {
  ArrowUpIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
} from "./Icons";
import { useSiteOverlay } from "./SiteOverlayContext";

function formatJakartaDateTime(): string {
  const now = new Date();
  const dateStr = new Intl.DateTimeFormat("en-US", {
    timeZone: PERSON.timezone,
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(now);
  const timeStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: PERSON.timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);
  return `${dateStr} · ${timeStr} (WIB / GMT+07)`;
}

export function ClosingFooter() {
  const { openDrawer } = useSiteOverlay();
  const [clockLabel, setClockLabel] = useState<string>("Jakarta, Indonesia (WIB / GMT+07)");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const update = () => setClockLabel(formatJakartaDateTime());
    const initial = window.setTimeout(update, 0);
    const id = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(id);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSON.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div id="contact" className="relative z-[2] w-full bg-[#101010] text-white">
      {/* =====================================================================
          CLOSING CTA BANNER WITH KEN BURNS AMBIENT MOTION
         ===================================================================== */}
      <section
        aria-labelledby="closing-cta-heading"
        className="relative flex min-h-[68vh] w-full flex-col items-center justify-center overflow-hidden px-[17px] py-[96px] text-center md:px-[26px]"
      >
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <div className="kb-drift-alt relative h-full w-full">
            <Image
              src="/assets/km/ARCH3.webp"
              alt="Monochrome twilight architectural backdrop"
              fill
              sizes="100vw"
              className="object-cover opacity-32 grayscale contrast-110"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#101010]/70 via-[#101010]/55 to-[#101010]" />
        </div>

        <div className="relative z-10 flex max-w-[920px] flex-col items-center">
          <span className="font-mono text-[11px] tracking-[0.06em] text-white/55 uppercase">
            {PERSON.statusText}
          </span>
          <h2
            id="closing-cta-heading"
            className="mt-5 font-tight text-[clamp(2.5rem,6.5vw,6rem)] leading-[0.94] font-semibold tracking-[-0.06em] text-white"
          >
            Let’s build clarity
            <br />
            that holds up.
          </h2>
          <p className="mt-5 max-w-[50ch] text-[15px] leading-[1.58] text-white/65">
            {FOOTER.availableText}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openDrawer("message")}
              data-cursor="grow"
              className="bl-btn bl-btn-light"
            >
              <span className="bl-btn-layer bl-btn-base">
                <span>Send a message</span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </span>
              <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                <span>Send a message</span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </span>
            </button>

            <a
              href={PERSON.cvPath}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="arrow"
              className="bl-btn bl-btn-ghost-dark"
            >
              <span className="bl-btn-layer bl-btn-base">
                <span>Open CV (PDF)</span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </span>
              <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                <span>Open CV (PDF)</span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </span>
            </a>

            <a
              href={PERSON.cvPath}
              download={PERSON.cvDownloadName}
              data-cursor="grow"
              className="bl-btn bl-btn-ghost-dark"
            >
              <span className="bl-btn-layer bl-btn-base">
                <span>Download CV</span>
                <DownloadIcon className="h-3.5 w-3.5" />
              </span>
              <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                <span>Download CV</span>
                <DownloadIcon className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          OBSIDIAN BASELINE FOOTER (#101010)
         ===================================================================== */}
      <footer className="border-t border-white/12 px-[17px] pt-10 pb-8 md:px-[26px] md:pt-14 md:pb-10">
        {/* Live Jakarta WIB Timestamp */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-8">
          <div
            data-testid="jakarta-clock"
            className="font-mono text-[12px] tracking-[0.02em] text-white/85 tabular-nums"
          >
            {clockLabel}
          </div>
          <a
            href="#top"
            data-cursor="grow"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.05em] text-white/55 uppercase transition-colors hover:text-white"
          >
            <span>Back to top</span>
            <ArrowUpIcon className="h-3 w-3" />
          </a>
        </div>

        {/* Structured Averia Serif Columns (1:1 Baseline Footer Layout) */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 py-12 md:grid-cols-12">
          {/* Navigation */}
          <div className="md:col-span-2">
            <h3 className="font-serif-editorial text-[16px] text-white">navigation</h3>
            <ul className="mt-3.5 flex flex-col gap-2 text-[14px] text-white/55">
              <li>
                <a href="#top" data-cursor="grow" className="transition-colors hover:text-white">
                  Back at the top
                </a>
              </li>
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    data-cursor="grow"
                    className="transition-colors hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Socials */}
          <div className="md:col-span-2">
            <h3 className="font-serif-editorial text-[16px] text-white">socials</h3>
            <ul className="mt-3.5 flex flex-col gap-2 text-[14px] text-white/55">
              {SOCIALS.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="arrow"
                    className="transition-colors hover:text-white"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Location & CV */}
          <div className="md:col-span-2">
            <h3 className="font-serif-editorial text-[16px] text-white">location</h3>
            <div className="mt-3.5 flex flex-col gap-1 text-[14px] text-white/55">
              <span>{PERSON.fullName}</span>
              <span>Bogor / Jakarta</span>
              <span>Indonesia</span>
            </div>

            <h3 className="mt-7 font-serif-editorial text-[16px] text-white">documents</h3>
            <div className="mt-3 flex flex-col gap-2 text-[14px] text-white/55">
              <a
                href={PERSON.cvPath}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="arrow"
                className="transition-colors hover:text-white"
              >
                View CV (PDF)
              </a>
              <a
                href={PERSON.cvPath}
                download={PERSON.cvDownloadName}
                data-cursor="grow"
                className="transition-colors hover:text-white"
              >
                Download CV (PDF)
              </a>
            </div>
          </div>

          {/* Contact */}
          <div className="md:col-span-3">
            <h3 className="font-serif-editorial text-[16px] text-white">contact</h3>
            <div className="mt-3.5 flex flex-col items-start gap-2.5 text-[14px] text-white/55">
              <a
                href={`mailto:${PERSON.email}`}
                data-cursor="grow"
                className="break-all text-white/80 transition-colors hover:text-white"
              >
                {PERSON.email}
              </a>
              <a
                href={PERSON.phoneHref}
                data-cursor="grow"
                className="transition-colors hover:text-white"
              >
                {PERSON.phone}
              </a>
              <div className="mt-1 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor="grow"
                  data-testid="copy-email-button"
                  className="inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1 font-mono text-[11px] text-white/85 uppercase transition-colors hover:bg-white hover:text-black"
                >
                  {copied ? (
                    <>
                      <CheckIcon className="h-3 w-3" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <CopyIcon className="h-3 w-3" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openDrawer("message")}
                  data-cursor="grow"
                  className="inline-flex items-center gap-1 border border-white/20 px-2.5 py-1 font-mono text-[11px] text-white/85 uppercase transition-colors hover:bg-white hover:text-black"
                >
                  <span>Message Drawer</span>
                  <ArrowUpRightIcon className="h-2.5 w-2.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Philosophy */}
          <div className="col-span-2 md:col-span-3">
            <h3 className="font-serif-editorial text-[16px] text-white">
              {FOOTER.philosophyTitle}
            </h3>
            <p className="mt-3.5 text-[14px] leading-[1.6] text-white/55">
              {FOOTER.philosophyText}
            </p>
          </div>
        </div>

        {/* Monumental Architectural Wordmark Lockup */}
        <div className="pt-4 pb-8">
          <BrandMark variant="footer" />
        </div>

        {/* Legal Line */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 font-mono text-[11px] text-white/45">
          <span>{FOOTER.legalLine}</span>
          <span>IO Psychology · Human Resources · Creative Archive</span>
        </div>
      </footer>
    </div>
  );
}
