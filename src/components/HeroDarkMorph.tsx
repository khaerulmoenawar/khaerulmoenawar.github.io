"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  EXPERIENCES,
  HERO,
  PERSON,
  PROJECTS,
  STATEMENT,
} from "@/data/portfolio";
import { ArrowUpRightIcon, ChevronDownIcon, DownloadIcon } from "./Icons";
import { useSiteOverlay } from "./SiteOverlayContext";

gsap.registerPlugin(ScrollTrigger);

export function HeroDarkMorph() {
  const { openDrawer, openLightbox } = useSiteOverlay();
  const pinStageRef = useRef<HTMLDivElement>(null);
  const gridVarsRef = useRef<HTMLDivElement>(null);
  const darkClipRef = useRef<HTMLDivElement>(null);
  const vLineRef = useRef<HTMLDivElement>(null);
  const hLineRef = useRef<HTMLDivElement>(null);
  const crossTickRef = useRef<HTMLDivElement>(null);
  const ctaCollapseRef = useRef<HTMLSpanElement>(null);
  const heroLightContentRef = useRef<HTMLDivElement>(null);
  const darkLeftCopyRef = useRef<HTMLDivElement>(null);
  const darkRightStageRef = useRef<HTMLDivElement>(null);

  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [openExpId, setOpenExpId] = useState<string | null>(EXPERIENCES[0]?.id ?? null);

  useEffect(() => {
    const stage = pinStageRef.current;
    const gridVars = gridVarsRef.current;
    const darkClip = darkClipRef.current;
    const vLine = vLineRef.current;
    const hLine = hLineRef.current;
    const crossTick = crossTickRef.current;

    if (!stage || !gridVars || !darkClip || !vLine || !hLine || !crossTick) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const state = {
        colR: 44.5, // exact Baseline 44.5vw right -> 55.5vw left
        rowT: 59.76, // exact Baseline 59.76vh top -> 40.24vh bottom letterbox
        wipe: 100, // clip-path top inset 100% -> 0%
      };

      const applyGrid = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const leftPx = vw * ((100 - state.colR) / 100);
        const topPx = vh * (state.rowT / 100);

        gridVars.style.setProperty("--col-r", state.colR.toFixed(3));
        gridVars.style.setProperty("--row-t", state.rowT.toFixed(3));
        darkClip.style.setProperty("--col-r", state.colR.toFixed(3));
        darkClip.style.setProperty("--row-t", state.rowT.toFixed(3));
        darkClip.style.clipPath = `inset(${state.wipe.toFixed(2)}% 0% 0% 0%)`;

        vLine.style.transform = `translate3d(${leftPx.toFixed(2)}px, 0px, 0px)`;
        hLine.style.transform = `translate3d(0px, ${topPx.toFixed(2)}px, 0px)`;
        crossTick.style.transform = `translate3d(${leftPx.toFixed(2)}px, ${topPx.toFixed(2)}px, 0px)`;
      };

      applyGrid();

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: "+=155%",
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: applyGrid,
        },
      });

      tl.to(
        state,
        {
          wipe: 0,
          duration: 0.55,
          ease: "power2.inOut",
          onUpdate: applyGrid,
        },
        0
      );

      tl.to(
        state,
        {
          colR: 70.82,
          rowT: 16.23,
          duration: 0.85,
          ease: "power2.inOut",
          onUpdate: applyGrid,
        },
        0.05
      );

      if (ctaCollapseRef.current) {
        tl.to(
          ctaCollapseRef.current,
          {
            maxWidth: 0,
            opacity: 0,
            duration: 0.35,
            ease: "power2.inOut",
          },
          0.18
        );
      }

      if (heroLightContentRef.current) {
        tl.to(
          heroLightContentRef.current,
          {
            opacity: 0,
            y: -24,
            duration: 0.42,
            ease: "power2.out",
          },
          0.12
        );
      }

      if (darkLeftCopyRef.current) {
        tl.fromTo(
          darkLeftCopyRef.current,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" },
          0.48
        );
      }

      if (darkRightStageRef.current) {
        tl.fromTo(
          darkRightStageRef.current,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
          0.52
        );
      }

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  useEffect(() => {
    const nodes = PROJECTS.map((p) => document.getElementById(`case-${p.id}`)).filter(
      Boolean
    ) as HTMLElement[];
    if (nodes.length === 0) return;

    let rafId = 0;
    const syncActive = () => {
      rafId = 0;
      const threshold = window.innerHeight * 0.55;
      let current = 0;
      for (let i = 0; i < nodes.length; i++) {
        const rect = nodes[i].getBoundingClientRect();
        if (rect.top <= threshold) {
          current = i;
        }
      }
      setActiveProjectIndex((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncActive);
      }
    };

    syncActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const activeProject = PROJECTS[activeProjectIndex] ?? PROJECTS[0];

  return (
    <div id="top" className="relative w-full">
      {/* =====================================================================
          DESKTOP PINNED HERO (#cdcdcd) -> DARK STAGE (#131313) CROSSHAIR MORPH
         ===================================================================== */}
      <div
        ref={pinStageRef}
        data-testid="hero-pinned-stage"
        className="relative hidden h-screen w-full overflow-hidden bg-[#cdcdcd] md:block"
      >
        {/* LAYER A: LIGHT HERO STAGE (#cdcdcd) */}
        <div
          ref={gridVarsRef}
          className="absolute inset-0 grid h-full w-full"
          style={
            {
              "--col-r": "44.5",
              "--row-t": "59.76",
              gridTemplateColumns: "1fr 1px calc(var(--col-r) * 1vw)",
              gridTemplateRows: "calc(var(--row-t) * 1vh) 1px 1fr",
            } as React.CSSProperties
          }
        >
          {/* Top-Left Quadrant */}
          <div
            ref={heroLightContentRef}
            className="relative min-h-0 min-w-0"
            style={{ gridArea: "1 / 1" }}
          >
            <div className="absolute bottom-[26px] left-[26px] flex max-w-[497px] flex-col gap-5 pr-6">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={PERSON.cvPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="arrow"
                  className="bl-btn bl-btn-dark"
                >
                  <span className="bl-btn-layer bl-btn-base">
                    <span className="inline-flex items-center">
                      <span>View</span>
                      <span
                        ref={ctaCollapseRef}
                        className="inline-block overflow-hidden align-bottom whitespace-pre"
                        style={{ maxWidth: "46px" }}
                      >
                        {" Full"}
                      </span>
                      <span>{"\u00A0CV"}</span>
                    </span>
                    <ArrowUpRightIcon className="h-3 w-3" />
                  </span>
                  <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                    <span>View CV (PDF)</span>
                    <ArrowUpRightIcon className="h-3 w-3" />
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => openDrawer("message")}
                  data-cursor="grow"
                  className="bl-btn bl-btn-ghost-light"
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
              </div>

              <div className="flex flex-col gap-3.5 text-[15px] leading-[1.32] tracking-[-0.03em]">
                <p className="font-medium text-[#131313]/58">{HERO.introMuted}</p>
                <p className="font-medium text-[#131313]/58">
                  <strong className="font-bold text-[#131313]">
                    {HERO.introStrong}
                  </strong>{" "}
                  {HERO.introTail}
                </p>
              </div>
            </div>
          </div>

          {/* Top-Right Quadrant */}
          <div className="relative min-h-0 min-w-0" style={{ gridArea: "1 / 3" }}>
            <h1
              className="absolute right-[26px] bottom-[24px] left-[23px] font-bold tracking-[-0.03em] text-[#131313]/52"
              style={{
                fontSize: "calc(var(--u) * 53.5)",
                lineHeight: 0.95,
              }}
            >
              {HERO.headlineMuted}{" "}
              <span className="text-[#131313]">{HERO.headlineStrong}</span>
            </h1>
          </div>

          {/* Bottom-Left Quadrant */}
          <div className="relative min-h-0 min-w-0" style={{ gridArea: "3 / 1" }}>
            <dl className="absolute bottom-[26px] left-[26px] flex flex-wrap items-end gap-[clamp(32px,4.8vw,78px)] pr-6">
              {HERO.kpis.map((item) => (
                <div key={item.label} className="flex flex-col gap-1.5">
                  <dd
                    className="font-serif-editorial font-normal tracking-[-0.03em] text-[#131313] tabular-nums"
                    style={{ fontSize: "calc(var(--u) * 35)", lineHeight: 0.95 }}
                  >
                    {item.value}
                  </dd>
                  <dt className="text-[13px] font-semibold tracking-[-0.03em] text-[#131313]/85">
                    {item.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>

          {/* Bottom-Right Quadrant */}
          <div
            className="relative min-h-0 min-w-0 p-[22px]"
            style={{ gridArea: "3 / 3" }}
          >
            <button
              type="button"
              onClick={() => openDrawer("cv")}
              data-cursor-label="view"
              aria-label="Inspect full CV and profile"
              className="relative block h-full w-full overflow-hidden bg-[#131313] text-left"
            >
              <div className="kb-drift relative h-full w-full">
                <Image
                  src={HERO.photo.src}
                  alt={HERO.photo.alt}
                  fill
                  priority
                  sizes="45vw"
                  className="object-cover grayscale contrast-110"
                  style={{ objectPosition: HERO.photo.objectPosition }}
                />
              </div>
              <span className="pointer-events-none absolute right-3 bottom-3 bg-black/65 px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-white/85 uppercase">
                {HERO.photo.caption}
              </span>
            </button>
          </div>
        </div>

        {/* LAYER B: .hero-clip DARK STAGE WIPE (#131313 OVER #cdcdcd) */}
        <div
          ref={darkClipRef}
          data-testid="hero-clip"
          className="hero-clip absolute inset-0 z-10 grid h-full w-full bg-[#131313] text-white will-change-[clip-path]"
          style={
            {
              "--col-r": "44.5",
              "--row-t": "59.76",
              clipPath: "inset(100% 0% 0% 0%)",
              gridTemplateColumns: "1fr 1px calc(var(--col-r) * 1vw)",
              gridTemplateRows: "calc(var(--row-t) * 1vh) 1px 1fr",
            } as React.CSSProperties
          }
        >
          <div className="relative min-h-0 min-w-0" style={{ gridArea: "1 / 1" }}>
            <div className="absolute bottom-[16px] left-[26px] flex items-center gap-2.5">
              <a
                href={PERSON.cvPath}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="arrow"
                className="bl-btn bl-btn-light"
              >
                <span className="bl-btn-layer bl-btn-base">
                  <span>View CV</span>
                  <ArrowUpRightIcon className="h-3 w-3" />
                </span>
                <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                  <span>View CV</span>
                  <ArrowUpRightIcon className="h-3 w-3" />
                </span>
              </a>

              <button
                type="button"
                onClick={() => openDrawer("message")}
                data-cursor="grow"
                className="bl-btn bl-btn-ghost-dark"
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
            </div>
          </div>

          <div
            ref={darkLeftCopyRef}
            className="relative min-h-0 min-w-0 overflow-hidden px-[26px] pt-[28px]"
            style={{ gridArea: "3 / 1" }}
          >
            <p className="text-[clamp(15px,1.15vw,19px)] leading-[1.24] font-semibold tracking-[-0.03em] text-white">
              I’ve worked inside corporate HR teams, state civil service assessment centers, and independent digital operations.
            </p>
            <p className="mt-4 text-[clamp(14px,1.05vw,17px)] leading-[1.3] font-medium tracking-[-0.025em] text-white/62">
              Every organization depends on details that rarely make noise until they break. Payroll cut-offs, BPJS reconciliations, clean contracts, and fair candidate evaluation look effortless only when the system behind them is built with care.
            </p>
          </div>

          <div
            ref={darkRightStageRef}
            className="relative grid min-h-0 min-w-0 grid-cols-12 gap-6 px-[30px] pt-[28px] pb-[28px]"
            style={{ gridArea: "3 / 3" }}
          >
            <div className="col-span-5 flex flex-col justify-between">
              <h2
                className="font-bold tracking-[-0.035em] text-white/90"
                style={{ fontSize: "calc(var(--u) * 55)", lineHeight: 1.05 }}
              >
                Built for
                <br />
                operational clarity.
              </h2>

              <p className="max-w-[29ch] self-end text-[15px] leading-[1.35] font-medium tracking-[-0.025em] text-white/68">
                I bring behavioral insight from Industrial &amp; Organizational Psychology together with structured HRIS &amp; spreadsheet systems — so nothing slips through.
              </p>
            </div>

            <div className="col-span-7 flex flex-col justify-between">
              <div
                data-cursor-label="details"
                className="relative aspect-[16/10] w-full overflow-hidden border border-white/12 bg-black"
              >
                <div className="kb-drift-alt relative h-full w-full">
                  <Image
                    src="/images/write.webp"
                    alt="Management Assessment Center session backdrop at Badan Kepegawaian Negara"
                    fill
                    sizes="42vw"
                    className="object-cover grayscale contrast-110"
                    style={{ objectPosition: "center 38%" }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/12 pt-3 font-mono text-[11px] tracking-[0.05em] text-white/50 uppercase">
                <span>Selected Systems · Archive · Experience</span>
                <span>Scroll to inspect ↓</span>
              </div>
            </div>
          </div>
        </div>

        {/* LAYER C: LIVE CROSSHAIR HAIRLINES & CENTER '+' RETICLE */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 mix-blend-difference"
        >
          <div
            ref={vLineRef}
            data-testid="crosshair-v"
            className="absolute top-0 bottom-0 left-0 w-px bg-white/30 will-change-transform"
          />
          <div
            ref={hLineRef}
            data-testid="crosshair-h"
            className="absolute top-0 right-0 left-0 h-px bg-white/30 will-change-transform"
          />
          <div
            ref={crossTickRef}
            data-testid="crosshair-tick"
            className="absolute top-0 left-0 -mt-[9px] -ml-[9px] h-[19px] w-[19px] will-change-transform"
          >
            <svg viewBox="0 0 19 19" width="19" height="19" fill="none">
              <path d="M9.5 0V19M0 9.5H19" stroke="white" strokeWidth="1" />
            </svg>
          </div>
        </div>
      </div>

      {/* =====================================================================
          MOBILE HERO (#cdcdcd)
         ===================================================================== */}
      <section className="bg-[#cdcdcd] px-[16px] pt-[98px] pb-[44px] text-[#131313] md:hidden">
        <h1 className="max-w-[360px] text-[36px] leading-[0.95] font-bold tracking-[-0.035em] text-[#131313]/52">
          {HERO.headlineMuted}{" "}
          <span className="text-[#131313]">{HERO.headlineStrong}</span>
        </h1>

        <div className="mt-7 flex flex-col gap-3.5 text-[15px] leading-[1.38] tracking-[-0.025em]">
          <p className="font-medium text-[#131313]/62">{HERO.introMuted}</p>
          <p className="font-medium text-[#131313]/62">
            <strong className="font-bold text-[#131313]">{HERO.introStrong}</strong>{" "}
            {HERO.introTail}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-2.5">
          <a
            href={PERSON.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            className="bl-btn bl-btn-dark"
          >
            <span className="bl-btn-layer bl-btn-base">
              <span>View Full CV (PDF)</span>
              <ArrowUpRightIcon className="h-3 w-3" />
            </span>
          </a>
          <button
            type="button"
            onClick={() => openDrawer("message")}
            className="bl-btn bl-btn-ghost-light"
          >
            <span className="bl-btn-layer bl-btn-base">
              <span>Send a message</span>
              <ArrowUpRightIcon className="h-3 w-3" />
            </span>
          </button>
        </div>

        <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-black/14 pt-5">
          {HERO.kpis.map((item) => (
            <div key={item.label}>
              <dd className="font-serif-editorial text-[26px] leading-none text-[#131313] tabular-nums">
                {item.value}
              </dd>
              <dt className="mt-1.5 text-[11px] leading-tight font-semibold tracking-[-0.02em] text-[#131313]/75">
                {item.label}
              </dt>
            </div>
          ))}
        </dl>

        <div className="relative mt-7 aspect-[4/5] w-full overflow-hidden bg-[#131313]">
          <div className="kb-drift relative h-full w-full">
            <Image
              src={HERO.photo.src}
              alt={HERO.photo.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover grayscale contrast-110"
              style={{ objectPosition: HERO.photo.objectPosition }}
            />
          </div>
        </div>
      </section>

      {/* =====================================================================
          DARK STAGE CONTINUATION (#131313):
          Sticky 146px Solid Dark Crosshair Header Rail (Zero Nav Overlap — 1:1 with ref-desktop-15.png!)
          + 29.18% Sticky Left Spotlight + 70.82% Scrolling Cases (3) & Experience (6)
         ===================================================================== */}
      <section
        id="work"
        aria-label="Selected works and experience"
        className="relative z-[1] w-full bg-[#131313] text-white"
      >
        <div className="flex flex-col md:flex-row">
          {/* LEFT UNIFIED STICKY RAIL (29.18% x 100vh — top 146px CTA cell + crosshair + spotlight move together with zero clipping) */}
          <aside className="hidden border-r border-white/14 md:sticky md:top-0 md:z-30 md:flex md:h-screen md:w-[29.18%] md:shrink-0 md:flex-col">
            {/* Top 146px Crosshair Cell */}
            <div className="relative h-[146px] shrink-0 border-b border-white/14 bg-[#131313]">
              <div className="absolute bottom-[16px] left-[26px] flex items-center gap-2.5">
                <a
                  href={PERSON.cvPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="arrow"
                  className="bl-btn bl-btn-light"
                >
                  <span className="bl-btn-layer bl-btn-base">
                    <span>View CV</span>
                    <ArrowUpRightIcon className="h-3 w-3" />
                  </span>
                  <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                    <span>View CV</span>
                    <ArrowUpRightIcon className="h-3 w-3" />
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => openDrawer("message")}
                  data-cursor="grow"
                  className="bl-btn bl-btn-ghost-dark"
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
              </div>

              <svg
                aria-hidden="true"
                viewBox="0 0 19 19"
                width="19"
                height="19"
                fill="none"
                className="pointer-events-none absolute -right-[10px] -bottom-[10px] z-40"
              >
                <path
                  d="M9.5 0V19M0 9.5H19"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1"
                />
              </svg>
            </div>

            {/* Bottom Spotlight Body */}
            <div className="flex flex-1 flex-col justify-between p-[26px]">
              <div>
                <span className="font-mono text-[11px] tracking-[0.06em] text-white/40 uppercase">
                  01 / Selected Works
                </span>
                <p className="mt-4 text-[clamp(14px,1.02vw,17px)] leading-[1.32] font-medium tracking-[-0.025em] text-white/75">
                  {STATEMENT.leadMuted}
                </p>
              </div>

              <div className="border-t border-white/14 pt-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] text-white/40">
                      {activeProject.index}
                    </span>
                    <span className="text-[17px] font-semibold tracking-[-0.03em] text-white">
                      {activeProject.title}
                    </span>
                  </div>

                  {activeProject.actionLightbox ? (
                    <button
                      type="button"
                      onClick={openLightbox}
                      data-cursor="grow"
                      className="inline-flex items-center gap-1.5 bg-white/14 px-2.5 py-1 text-[12px] font-medium tracking-[-0.02em] text-white transition-colors hover:bg-white hover:text-black"
                    >
                      <span>{activeProject.actionLabel}</span>
                      <ArrowUpRightIcon className="h-2.5 w-2.5" />
                    </button>
                  ) : (
                    <a
                      href={activeProject.actionHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="arrow"
                      className="inline-flex items-center gap-1.5 bg-white/14 px-2.5 py-1 text-[12px] font-medium tracking-[-0.02em] text-white transition-colors hover:bg-white hover:text-black"
                    >
                      <span>{activeProject.actionLabel}</span>
                      <ArrowUpRightIcon className="h-2.5 w-2.5" />
                    </a>
                  )}
                </div>

                <p className="mt-3 text-[13.5px] leading-[1.45] tracking-[-0.015em] text-white/62">
                  {activeProject.summary}
                </p>

                <div className="mt-5 flex items-center gap-1.5">
                  {PROJECTS.map((p, i) => (
                    <a
                      key={p.id}
                      href={`#case-${p.id}`}
                      data-cursor="grow"
                      aria-label={`Jump to ${p.title}`}
                      className={`h-[2px] flex-1 transition-colors duration-300 ${
                        i === activeProjectIndex ? "bg-white" : "bg-white/18"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT STREAM (70.82% — Sticky 146px Top Header Mask + Exact 3 Existing Projects + Exact 6 Existing Experience Entries) */}
          <div className="w-full md:w-[70.82%]">
            <div
              aria-hidden="true"
              className="sticky top-0 z-20 hidden h-[146px] w-full border-b border-white/14 bg-[#131313] md:block"
            />

            <div className="px-[16px] pt-[48px] pb-[120px] md:px-[34px] md:pt-[48px] md:pb-[160px]">
              <div className="mb-12 md:hidden">
              <span className="font-mono text-[11px] tracking-[0.06em] text-white/45 uppercase">
                01 / Selected Works
              </span>
              <h2 className="mt-3 text-[34px] leading-[1.06] font-bold tracking-[-0.035em] text-white">
                Built for operational clarity.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.5] text-white/68">
                {STATEMENT.leadStrong}
              </p>
            </div>

            <div className="flex flex-col gap-[84px] md:gap-[120px]">
              {PROJECTS.map((project, idx) => {
                const cursorLabel = project.actionLightbox
                  ? "view"
                  : project.id === "km-archive"
                    ? "open"
                    : "details";

                return (
                  <article
                    key={project.id}
                    id={`case-${project.id}`}
                    data-testid={`work-row-${project.id}`}
                    className="scroll-mt-[168px] border-t border-white/12 pt-8"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-[12px] tracking-[0.05em] text-white/40 tabular-nums">
                          {project.index}
                        </span>
                        <h3 className="font-tight text-[clamp(1.75rem,3vw,2.85rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-white">
                          {project.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-3 font-geist text-[11px] tracking-[0.04em] text-white/55 uppercase">
                        <span className="font-mono">{project.year}</span>
                        <span className="border border-white/18 px-2.5 py-1 font-geist font-medium text-white/85">
                          {project.category}
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                      <div className="lg:col-span-8">
                        {project.actionLightbox ? (
                          <button
                            type="button"
                            onClick={openLightbox}
                            data-cursor-label="view"
                            data-testid="evidentia-lightbox-trigger"
                            aria-label="Inspect Evidentia full-plate poster"
                            className="group relative block aspect-[16/10] w-full overflow-hidden border border-white/14 bg-[#dcdcdc] text-left"
                          >
                            <div className="kb-drift relative h-full w-full">
                              <Image
                                src={project.preview.src}
                                alt={project.preview.alt}
                                fill
                                loading="eager"
                                sizes="(max-width: 768px) 100vw, 48vw"
                                className="object-contain p-3 grayscale contrast-105"
                              />
                            </div>
                          </button>
                        ) : (
                          <a
                            href={project.actionHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor-label={cursorLabel}
                            className="group relative block aspect-[16/10] w-full overflow-hidden border border-white/14 bg-black"
                          >
                            <div
                              className={`${
                                idx % 2 === 0 ? "kb-drift" : "kb-drift-alt"
                              } relative h-full w-full`}
                            >
                              <Image
                                src={project.preview.src}
                                alt={project.preview.alt}
                                fill
                                sizes="(max-width: 768px) 100vw, 48vw"
                                className="object-cover grayscale contrast-110"
                                style={
                                  project.preview.objectPosition
                                    ? { objectPosition: project.preview.objectPosition }
                                    : undefined
                                }
                              />
                            </div>
                          </a>
                        )}

                        <div className="mt-4 grid grid-cols-2 gap-4">
                          {project.gallery.map((plate) => (
                            <div
                              key={plate.src}
                              data-cursor="drag"
                              className="relative aspect-[16/10] w-full overflow-hidden border border-white/12 bg-black"
                            >
                              <Image
                                src={plate.src}
                                alt={plate.alt}
                                fill
                                sizes="(max-width: 768px) 50vw, 24vw"
                                className="object-cover grayscale contrast-110 transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] hover:scale-[1.04]"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col justify-between gap-6 lg:col-span-4">
                        <div>
                          <div className="font-mono text-[11px] tracking-[0.05em] text-white/45 uppercase">
                            The result
                          </div>
                          <dl className="mt-4 flex flex-col gap-5">
                            {project.metrics.map((metric) => (
                              <div
                                key={metric.label}
                                className="border-b border-white/12 pb-4 last:border-b-0 last:pb-0"
                              >
                                <dd className="text-[clamp(1.65rem,2.4vw,2.4rem)] leading-none font-bold tracking-[-0.04em] text-white tabular-nums">
                                  {metric.value}
                                </dd>
                                <dt className="mt-1.5 text-[12.5px] leading-[1.4] text-white/55">
                                  {metric.label}
                                </dt>
                              </div>
                            ))}
                          </dl>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-[3px] border border-white/24 px-2 py-0.5 text-[11.5px] font-medium tracking-[-0.02em] text-white/80"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-7 grid grid-cols-1 gap-6 border-t border-white/10 pt-6 md:grid-cols-12">
                      <div className="md:col-span-5">
                        <h4 className="font-mono text-[11px] tracking-[0.05em] text-white/45 uppercase">
                          {project.scopeLabel}
                        </h4>
                        <p className="mt-2 text-[14px] leading-[1.58] text-white/72">
                          {project.scopeText}
                        </p>
                      </div>
                      <div className="md:col-span-5">
                        <h4 className="font-mono text-[11px] tracking-[0.05em] text-white/45 uppercase">
                          {project.approachLabel}
                        </h4>
                        <p className="mt-2 text-[14px] leading-[1.58] text-white/72">
                          {project.approachText}
                        </p>
                      </div>
                      <div className="flex items-end md:col-span-2 md:justify-end">
                        {project.actionLightbox ? (
                          <button
                            type="button"
                            onClick={openLightbox}
                            data-cursor="grow"
                            className="bl-btn bl-btn-light"
                          >
                            <span className="bl-btn-layer bl-btn-base">
                              <span>{project.actionLabel}</span>
                              <ArrowUpRightIcon className="h-3 w-3" />
                            </span>
                            <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                              <span>{project.actionLabel}</span>
                              <ArrowUpRightIcon className="h-3 w-3" />
                            </span>
                          </button>
                        ) : (
                          <a
                            href={project.actionHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="arrow"
                            className="bl-btn bl-btn-light"
                          >
                            <span className="bl-btn-layer bl-btn-base">
                              <span>{project.actionLabel}</span>
                              <ArrowUpRightIcon className="h-3 w-3" />
                            </span>
                            <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                              <span>{project.actionLabel}</span>
                              <ArrowUpRightIcon className="h-3 w-3" />
                            </span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* EXPERIENCE & EDUCATION DARK LEDGER (ALL 6 ENTRIES) */}
            <div
              id="experience"
              className="mt-[120px] scroll-mt-[168px] border-t border-white/16 pt-12"
            >
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <span className="font-mono text-[11px] tracking-[0.06em] text-white/45 uppercase">
                    02 / Experience &amp; Education
                  </span>
                  <h2
                    className="mt-3 font-bold tracking-[-0.035em] text-white/90"
                    style={{
                      fontSize: "clamp(1.85rem, 3.3vw, 3.2rem)",
                      lineHeight: 1.06,
                    }}
                  >
                    Organizations &amp; track record.
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={PERSON.cvPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="arrow"
                    className="bl-btn bl-btn-light"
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
                      <span>Download PDF</span>
                      <DownloadIcon className="h-3.5 w-3.5" />
                    </span>
                    <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                      <span>Download PDF</span>
                      <DownloadIcon className="h-3.5 w-3.5" />
                    </span>
                  </a>
                </div>
              </div>

              <div className="mt-8 border-t border-white/14">
                {EXPERIENCES.map((exp) => {
                  const isOpen = openExpId === exp.id;
                  return (
                    <div
                      key={exp.id}
                      data-testid={`experience-row-${exp.id}`}
                      className="border-b border-white/12"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenExpId(isOpen ? null : exp.id)}
                        aria-expanded={isOpen}
                        aria-controls={`exp-body-${exp.id}`}
                        data-cursor="chevron"
                        className="group grid w-full grid-cols-1 items-center gap-2 py-5 text-left transition-colors hover:bg-white/[0.03] md:grid-cols-12 md:gap-4"
                      >
                        <div className="font-mono text-[12px] text-white/55 tabular-nums md:col-span-3">
                          <div>{exp.period}</div>
                          <div className="text-[11px] text-white/35">{exp.location}</div>
                        </div>

                        <div className="md:col-span-5">
                          <div className="text-[16px] font-semibold tracking-[-0.025em] text-white">
                            {exp.role}
                          </div>
                          <div className="text-[13.5px] text-white/55">{exp.entity}</div>
                        </div>

                        <div className="flex items-center justify-between gap-3 md:col-span-4 md:justify-end">
                          <span className="font-mono text-[11px] text-white/50 md:text-right">
                            {exp.scope}
                          </span>
                          <ChevronDownIcon
                            className={`h-3.5 w-3.5 shrink-0 text-white/60 transition-transform duration-300 ${
                              isOpen ? "rotate-180" : "rotate-0"
                            }`}
                          />
                        </div>
                      </button>

                      <div
                        id={`exp-body-${exp.id}`}
                        data-open={isOpen ? "true" : "false"}
                        className="accordion-grid"
                      >
                        <div className="accordion-inner">
                          <div className="grid grid-cols-1 gap-5 border-t border-white/10 bg-white/[0.025] px-4 py-5 md:grid-cols-12">
                            <div className="md:col-span-4">
                              <span className="font-mono text-[10px] tracking-[0.06em] text-white/40 uppercase">
                                Competencies
                              </span>
                              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                                {exp.competencies.map((comp) => (
                                  <li
                                    key={comp}
                                    className="border border-white/14 px-2 py-0.5 font-mono text-[10px] text-white/65"
                                  >
                                    {comp}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="md:col-span-8">
                              <ul className="flex flex-col gap-2.5">
                                {exp.bullets.map((bullet) => (
                                  <li
                                    key={bullet}
                                    className="flex items-start gap-2.5 text-[13.5px] leading-[1.6] text-white/80"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="mt-2 h-1 w-2 shrink-0 bg-white/45"
                                    />
                                    <span>{bullet}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            </div>
            <div aria-hidden="true" className="hidden h-screen w-full md:block" />
          </div>
        </div>
      </section>
    </div>
  );
}
