"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STATEMENT } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

interface StatementSegment {
  text: string;
  strong?: boolean;
}

const DESKTOP_SEGMENTS: StatementSegment[] = [
  { text: "I’ve coordinated" },
  { text: "2,000+ applicants,", strong: true },
  { text: "reconciled" },
  { text: "multi-entity payroll & BPJS", strong: true },
  { text: "across corporate HR teams and civil service assessment centers, and archived" },
  { text: "27 plates & 11 essays", strong: true },
  { text: "—" },
  { text: "keeping every cycle on schedule.", strong: true },
];

const MOBILE_PARAGRAPHS: StatementSegment[][] = [
  [
    { text: "I’ve coordinated" },
    { text: "2,000+ applicants,", strong: true },
    { text: "reconciled" },
    { text: "multi-entity payroll & BPJS", strong: true },
    { text: "across corporate HR teams and assessment centers." },
  ],
  [
    { text: "Outside HR, I’ve archived" },
    { text: "27 plates & 11 essays", strong: true },
    { text: "— bringing the same focus to" },
    { text: "keeping every cycle on schedule.", strong: true },
  ],
];

function splitWords(segments: StatementSegment[]) {
  const words: Array<{ word: string; strong: boolean }> = [];
  for (const seg of segments) {
    const parts = seg.text.trim().split(/\s+/).filter(Boolean);
    for (const part of parts) {
      words.push({ word: part, strong: Boolean(seg.strong) });
    }
  }
  return words;
}

const DESKTOP_WORDS = splitWords(DESKTOP_SEGMENTS);
const MOBILE_WORD_GROUPS = MOBILE_PARAGRAPHS.map(splitWords);

export function WhiteSheetStatement() {
  const sheetRef = useRef<HTMLElement>(null);
  const desktopTriggerRef = useRef<HTMLDivElement>(null);
  const desktopParagraphRef = useRef<HTMLParagraphElement>(null);
  const mobileWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.set(sheet, {
        scale: 0.5,
        transformOrigin: "top center",
      });

      const sheetTween = gsap.fromTo(
        sheet,
        { scale: 0.5 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: sheet,
            start: "top bottom",
            end: "top 20%",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        }
      );

      let wordTween: gsap.core.Tween | null = null;
      const desktopP = desktopParagraphRef.current;
      const triggerEl = desktopTriggerRef.current;
      if (desktopP && triggerEl) {
        const wordEls = Array.from(desktopP.querySelectorAll<HTMLSpanElement>(".about-word"));
        gsap.set(wordEls, { x: () => window.innerWidth });

        wordTween = gsap.to(wordEls, {
          x: 0,
          stagger: 0.02,
          ease: "power4.inOut",
          scrollTrigger: {
            trigger: triggerEl,
            start: "top bottom",
            end: () => `+=${Math.round(0.9 * window.innerHeight)}px`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      }

      return () => {
        sheetTween.scrollTrigger?.kill();
        sheetTween.kill();
        wordTween?.scrollTrigger?.kill();
        wordTween?.kill();
      };
    });

    mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.set(sheet, { scale: 1 });
      const wrap = mobileWrapRef.current;
      if (!wrap) return;

      const paragraphs = Array.from(wrap.querySelectorAll<HTMLParagraphElement>("[data-mobile-p]"));
      const tweens: gsap.core.Tween[] = [];

      paragraphs.forEach((pEl) => {
        const words = Array.from(pEl.querySelectorAll<HTMLSpanElement>(".m-word"));
        gsap.set(words, { opacity: 0 });
        tweens.push(
          gsap.to(words, {
            opacity: 1,
            stagger: 0.04,
            ease: "power2.out",
            scrollTrigger: {
              trigger: pEl,
              start: "top 90%",
              end: "top 30%",
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
        );
      });

      return () => {
        tweens.forEach((t) => {
          t.scrollTrigger?.kill();
          t.kill();
        });
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div id="about" className="relative z-[10] w-full">
      <section
        ref={sheetRef}
        data-testid="white-sheet"
        aria-label="Statement"
        className="relative z-[10] w-full origin-top bg-white text-[#131313] will-change-transform md:-mt-[100vh]"
      >
        <div className="mx-auto flex w-full flex-col justify-between px-[17px] pt-[72px] pb-[48px] md:min-h-screen md:px-[26px] md:pt-[180px] md:pb-[72px]">
          <div className="flex items-center justify-between border-b border-black/10 pb-4 font-mono text-[11px] tracking-[0.06em] text-black/50 uppercase">
            <span>03 / Practice &amp; Scale</span>
            <span>IO Psychology · HR Operations · Archive</span>
          </div>

          <div
            ref={desktopTriggerRef}
            data-testid="convergence-statement"
            className="my-auto overflow-x-clip py-[48px] md:py-[92px]"
          >
            <p
              ref={desktopParagraphRef}
              className="hidden w-full font-bold leading-[1.2] tracking-[-0.03em] text-black/30 md:block"
              style={{
                fontSize: "clamp(34px, calc((100vw - 56px) / 1672 * 62), 76px)",
              }}
            >
              <span
                aria-hidden="true"
                data-spacer="true"
                className="float-left h-[1em] w-[39.65%]"
              />
              {DESKTOP_WORDS.map((item, idx) => (
                <span key={`${idx}-${item.word}`}>
                  <span
                    data-testid="conv-word"
                    className={`about-word relative inline-block will-change-transform ${
                      item.strong ? "text-black" : ""
                    }`}
                  >
                    {item.word}
                  </span>
                  {idx < DESKTOP_WORDS.length - 1 ? " " : ""}
                </span>
              ))}
            </p>

            <div ref={mobileWrapRef} className="block md:hidden">
              {MOBILE_WORD_GROUPS.map((group, pIdx) => (
                <p
                  key={pIdx}
                  data-mobile-p="true"
                  className={`indent-[1.863em] text-[26px] leading-[1.2] font-bold tracking-[-0.03em] text-black/30 ${
                    pIdx > 0 ? "mt-[1.2em]" : ""
                  }`}
                >
                  {group.map((item, wIdx) => (
                    <span key={`${pIdx}-${wIdx}-${item.word}`}>
                      <span
                        className={`m-word inline ${item.strong ? "text-black" : ""}`}
                      >
                        {item.word}
                      </span>
                      {wIdx < group.length - 1 ? " " : ""}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 border-t border-l border-black/10 sm:grid-cols-4">
            {STATEMENT.orgs.map((org) => (
              <div
                key={org}
                className="border-r border-b border-black/10 px-3.5 py-3 font-mono text-[11px] tracking-[0.04em] text-black/60 uppercase"
              >
                {org}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
