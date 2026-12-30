"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FOOTER, NAV_ITEMS, PERSON, SOCIALS } from "@/data/portfolio";
import { copyToClipboard } from "@/lib/clipboard";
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
    const ok = await copyToClipboard(PERSON.email);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div id="contact" className="relative z-[2] w-full bg-[#101010] text-white">
      <section
        aria-labelledby="closing-cta-heading"
        className="relative flex min-h-[70vh] w-full flex-col items-center justify-center overflow-hidden px-[17px] py-[96px] text-center md:px-[26px]"
      >
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <div className="kb-drift-alt relative h-full w-full">
            <Image
              src="/images/km/ARCH5.webp"
              alt="Rooftop domes beneath moody twilight clouds"
              fill
              sizes="100vw"
              className="object-cover opacity-50"
              style={{ objectPosition: "50% 40%" }}
            />
          </div>
          <div className="closing-grid-lines absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#101010]/60 via-[#101010]/38 to-[#101010]" />
        </div>

        <div className="relative z-10 flex max-w-[960px] flex-col items-center">
          <h2
            id="closing-cta-heading"
            className="font-sans font-semibold text-white"
            style={{
              fontSize: "clamp(2.4rem, calc(var(--u) * 62.45), 5.6rem)",
              lineHeight: 0.95,
              letterSpacing: "-0.07em",
            }}
          >
            {FOOTER.ctaLines[0]}
            <br />
            {FOOTER.ctaLines[1]}
          </h2>
          <p className="mt-6 max-w-[50ch] text-[15px] leading-[1.58] text-white/72">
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

      <footer className="border-t border-white/12 px-[17px] pt-10 pb-8 md:px-[26px] md:pt-12 md:pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-7">
          <div
            data-testid="jakarta-clock"
            className="font-mono text-[12px] tracking-[0.02em] text-white/85 tabular-nums"
          >
            {clockLabel}
          </div>
          <a
            href="#top"
            data-cursor="grow"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.05em] text-white/65 uppercase transition-colors hover:text-white"
          >
            <span>Back to top</span>
            <ArrowUpIcon className="h-3 w-3" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-x-10 gap-y-10 py-11 sm:grid-cols-2 lg:grid-cols-4">
          <div className="grid grid-cols-[96px_1fr] gap-4">
            <h3 className="font-serif-editorial text-[15px] text-white">navigation</h3>
            <ul className="flex flex-col gap-1.5 text-[14px] text-white/65">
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

          <div className="grid grid-cols-[96px_1fr] gap-4">
            <h3 className="font-serif-editorial text-[15px] text-white">socials</h3>
            <ul className="flex flex-col gap-1.5 text-[14px] text-white/65">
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

          <div className="grid grid-cols-[96px_1fr] gap-4">
            <h3 className="font-serif-editorial text-[15px] text-white">location</h3>
            <div className="flex flex-col gap-1 text-[14px] text-white/65">
              <span>{PERSON.fullName}</span>
              <span>Bogor / Jakarta</span>
              <span>Indonesia</span>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-[96px_1fr] gap-4">
              <h3 className="font-serif-editorial text-[15px] text-white">documents</h3>
              <div className="flex flex-col gap-1.5 text-[14px] text-white/65">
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

            <div className="grid grid-cols-[96px_1fr] gap-4">
              <h3 className="font-serif-editorial text-[15px] text-white">contact</h3>
              <div className="flex flex-col items-start gap-2 text-[14px] text-white/65">
                <a
                  href={`mailto:${PERSON.email}`}
                  data-cursor="grow"
                  className="break-all text-white/85 transition-colors hover:text-white"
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
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor="grow"
                  data-testid="copy-email-button"
                  aria-live="polite"
                  className="mt-1 inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1 font-mono text-[10.5px] text-white/85 uppercase transition-colors hover:bg-white hover:text-black"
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
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 items-end gap-10 border-t border-white/10 pt-10 pb-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h3 className="font-serif-editorial text-[16px] text-white">
              {FOOTER.philosophyTitle}
            </h3>
            <p className="mt-3 max-w-[38ch] text-[14px] leading-[1.6] text-white/65">
              {FOOTER.philosophyText}
            </p>
          </div>

          <div className="lg:col-span-8">
            <BrandMark variant="footer" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 font-mono text-[11px] text-white/55">
          <span>{FOOTER.legalLine}</span>
          <span>IO Psychology · Human Resources · Creative Archive</span>
        </div>
      </footer>
    </div>
  );
}
