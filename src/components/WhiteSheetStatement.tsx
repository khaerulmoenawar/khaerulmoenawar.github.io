"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STATEMENT } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

interface StatementWord {
  text: string;
  strong?: boolean;
  offsetX: number;
}

const CONVERGENCE_LINES: StatementWord[][] = [
  [
    { text: "I’ve", strong: false, offsetX: -140 },
    { text: "coordinated", strong: false, offsetX: -55 },
    { text: "2,000+", strong: true, offsetX: 55 },
    { text: "applicants,", strong: true, offsetX: 140 },
  ],
  [
    { text: "reconciled", strong: false, offsetX: -135 },
    { text: "multi-entity", strong: true, offsetX: -45 },
    { text: "payroll", strong: true, offsetX: 45 },
    { text: "& BPJS", strong: true, offsetX: 135 },
  ],
  [
    { text: "systems,", strong: false, offsetX: -145 },
    { text: "and archived", strong: false, offsetX: -50 },
    { text: "27 plates", strong: true, offsetX: 50 },
    { text: "& 11 essays", strong: true, offsetX: 145 },
  ],
  [
    { text: "— bringing", strong: false, offsetX: -120 },
    { text: "clarity", strong: true, offsetX: -35 },
    { text: "to every", strong: false, offsetX: 35 },
    { text: "operation.", strong: true, offsetX: 120 },
  ],
];

const FLAT_WORDS = CONVERGENCE_LINES.flat();

export function WhiteSheetStatement() {
  const sheetRef = useRef<HTMLElement>(null);
  const wordsWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sheet = sheetRef.current;
    const wordsWrap = wordsWrapRef.current;
    if (!sheet || !wordsWrap) return;

    const wordEls = Array.from(
      wordsWrap.querySelectorAll<HTMLSpanElement>(".conv-word")
    );
    const mm = gsap.matchMedia();

    // Desktop: Expanding White Sheet (margin-top: -100vh, scale 0.5 -> 1, origin-top, scrub: 0.5)
    // + Horizontal Word Convergence (x -> 0, power4.inOut, stagger: 0.02)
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

      wordEls.forEach((el, idx) => {
        const offset = FLAT_WORDS[idx]?.offsetX ?? 0;
        gsap.set(el, { x: offset });
      });

      const wordTween = gsap.to(wordEls, {
        x: 0,
        ease: "power4.inOut",
        stagger: 0.02,
        scrollTrigger: {
          trigger: wordsWrap,
          start: "top bottom",
          end: () => `+=${Math.round(0.9 * window.innerHeight)}px`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        sheetTween.scrollTrigger?.kill();
        sheetTween.kill();
        wordTween.scrollTrigger?.kill();
        wordTween.kill();
      };
    });

    // Mobile: Smooth Word Opacity Scrub (0.14 -> 1, stagger: 0.04)
    mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.set(sheet, { scale: 1 });
      gsap.set(wordEls, { x: 0, opacity: 0.14 });

      const mobileTween = gsap.to(wordEls, {
        opacity: 1,
        ease: "none",
        stagger: 0.04,
        scrollTrigger: {
          trigger: wordsWrap,
          start: "top 85%",
          end: "bottom 45%",
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        mobileTween.scrollTrigger?.kill();
        mobileTween.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div id="about" className="relative w-full bg-[#131313]">
      {/* 100vh dark runway so the White Sheet overlays cleanly at margin-top: -100vh */}
      <div aria-hidden="true" className="hidden h-screen w-full bg-[#131313] md:block" />

      <section
        ref={sheetRef}
        data-testid="white-sheet"
        aria-label="Statement"
        className="relative z-[2] w-full origin-top bg-white text-[#131313] will-change-transform md:-mt-[100vh]"
      >
        <div className="mx-auto flex min-h-[82vh] w-full flex-col justify-between px-[17px] pt-[84px] pb-[64px] md:min-h-screen md:px-[26px] md:pt-[165px] md:pb-[96px]">
          <div className="flex items-center justify-between border-b border-black/10 pb-4 font-mono text-[11px] tracking-[0.06em] text-black/45 uppercase">
            <span>03 / Practice &amp; Scale</span>
            <span>IO Psychology · HR Operations · Archive</span>
          </div>

          {/* Horizontal Word Convergence Block */}
          <div className="my-auto overflow-x-clip py-[56px] md:py-[96px]">
            <div
              ref={wordsWrapRef}
              data-testid="convergence-statement"
              className="mx-auto flex max-w-[1260px] flex-col items-center gap-[0.12em] text-center font-tight text-[clamp(1.9rem,4.35vw,4.35rem)] leading-[1.08] font-semibold tracking-[-0.04em]"
            >
              {CONVERGENCE_LINES.map((line, lineIdx) => (
                <p key={lineIdx} className="flex flex-wrap justify-center gap-x-[0.26em]">
                  {line.map((word, wordIdx) => (
                    <span
                      key={`${lineIdx}-${wordIdx}-${word.text}`}
                      data-testid="conv-word"
                      className={`conv-word inline-block will-change-transform ${
                        word.strong ? "text-[#131313]" : "text-[#131313]/36"
                      }`}
                    >
                      {word.text}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </div>

          {/* Monochrome Institution Index Bar */}
          <div className="grid grid-cols-2 border-t border-l border-black/10 sm:grid-cols-4">
            {STATEMENT.orgs.map((org) => (
              <div
                key={org}
                className="border-r border-b border-black/10 px-3.5 py-3 font-mono text-[11px] tracking-[0.04em] text-black/55 uppercase"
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
