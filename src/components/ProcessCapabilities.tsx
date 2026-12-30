"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import {
  CAPABILITIES,
  CAPABILITIES_HEADING_LINES,
  DISCIPLINES,
  type CapabilityStep,
} from "@/data/portfolio";

const STEP_2_COLUMNS = [
  {
    src: "/images/km/NATURE2.webp",
    alt: "Misty pine forest road at dusk",
    objectPosition: "50% 44%",
    aspectClass: "aspect-[4/5] md:aspect-[544/776]",
    copyWidth: "md:w-[361px] md:max-w-full",
    discipline: DISCIPLINES[0],
  },
  {
    src: "/images/km/ARCH5.webp",
    alt: "Rooftop domes beneath heavy clouds",
    objectPosition: "50% 46%",
    aspectClass: "aspect-[4/3] md:aspect-[544/398]",
    copyWidth: "md:w-[390px] md:max-w-full",
    discipline: DISCIPLINES[1],
  },
  {
    src: "/images/km/ARCH3.webp",
    alt: "Moonlit clouds above a glowing hillside cabin",
    objectPosition: "50% 52%",
    aspectClass: "aspect-[4/5] md:aspect-[544/557]",
    copyWidth: "md:w-[531px] md:max-w-full",
    discipline: DISCIPLINES[2],
  },
] as const;

const PARALLAX_INNER_STYLE: React.CSSProperties = {
  height: "126%",
  top: "-13%",
};

function StepPills({ pills, className = "" }: { pills: string[]; className?: string }) {
  return (
    <ul className={`relative z-10 flex flex-wrap items-center gap-[6px] gap-y-[10px] ${className}`}>
      {pills.map((pill) => (
        <li
          key={pill}
          className="rounded-[6px] border border-[#d2d2d2] bg-white/90 px-[8px] py-[6px] text-[14px] leading-[0.85] font-semibold tracking-[-0.03em] whitespace-nowrap text-black"
        >
          {pill}
        </li>
      ))}
    </ul>
  );
}

function StepAside({ step, className = "" }: { step: CapabilityStep; className?: string }) {
  return (
    <div className={`relative flex min-w-0 flex-col justify-between gap-[24px] ${className}`}>
      <div className="flex flex-col gap-[12px]">
        <p className="text-[22px] leading-[1.3] font-semibold tracking-[-0.04em] text-black md:hidden">
          {step.number}
        </p>
        <h3 className="font-tight text-[26px] leading-none font-semibold tracking-[-0.03em] whitespace-pre-line text-black md:text-[33px]">
          {step.title}
        </h3>
        <p className="text-[18px] leading-[1.38] font-medium tracking-[-0.03em] text-black/48">
          {step.description}
        </p>
      </div>

      <p
        aria-hidden="true"
        className="pointer-events-none absolute right-0 hidden leading-[1.3] font-semibold tracking-[-0.04em] whitespace-nowrap text-black/10 select-none md:block"
        style={{
          fontSize: "min(calc(var(--u) * 172.857), 10vw)",
          bottom: "-0.286em",
        }}
      >
        {step.number}
      </p>

      <StepPills pills={step.pills} />
    </div>
  );
}

export function ProcessCapabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRefs = useRef<Array<HTMLDivElement | null>>([]);
  const innerRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const setters = innerRefs.current.map((el) =>
      el ? gsap.quickSetter(el, "yPercent") : null
    );

    const updateParallax = () => {
      const vh = window.innerHeight;
      const updates: Array<[number, number]> = [];

      frameRefs.current.forEach((frame, idx) => {
        if (!frame || !setters[idx]) return;
        const rect = frame.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = ((vh - rect.top) / (vh + rect.height)) * 2 - 1;
        const yPct = 10 * gsap.utils.clamp(-1, 1, progress);
        updates.push([idx, yPct]);
      });

      updates.forEach(([idx, yPct]) => setters[idx]?.(yPct));
    };

    let running = false;
    const stop = () => {
      if (running) {
        running = false;
        gsap.ticker.remove(updateParallax);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          if (!running) {
            running = true;
            gsap.ticker.add(updateParallax);
            updateParallax();
          }
        } else {
          stop();
        }
      },
      { rootMargin: "300px 0px" }
    );

    observer.observe(section);
    return () => {
      observer.disconnect();
      stop();
    };
  }, []);

  const renderParallaxMedia = (
    slotIndex: number,
    src: string,
    alt: string,
    sizes: string,
    aspectClass: string,
    objectPosition = "50% 50%"
  ) => (
    <div
      ref={(el) => {
        frameRefs.current[slotIndex] = el;
      }}
      className={`relative w-full overflow-hidden bg-[#d9d9d9] ${aspectClass}`}
    >
      <div
        ref={(el) => {
          innerRefs.current[slotIndex] = el;
        }}
        className="absolute inset-x-0 will-change-transform"
        style={PARALLAX_INNER_STYLE}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover"
          style={{ objectPosition }}
        />
      </div>
    </div>
  );

  const step1 = CAPABILITIES[0];
  const step2 = CAPABILITIES[1];
  const step3 = CAPABILITIES[2];

  return (
    <section
      ref={sectionRef}
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="relative z-[2] w-full scroll-mt-24 bg-white px-[17px] pt-[72px] pb-[48px] text-[#131313] md:pt-[240px] md:pr-[30px] md:pb-[72px] md:pl-[26px]"
    >
      <h2
        id="capabilities-heading"
        className="font-tight text-[33px] leading-none font-semibold tracking-[-0.03em] text-black md:text-[56px]"
      >
        {CAPABILITIES_HEADING_LINES[0]}
        <br />
        {CAPABILITIES_HEADING_LINES[1]}
      </h2>

      <div className="mt-[19px] flex flex-col gap-[30px] md:mt-[17px]">
        <div
          data-testid="process-step-01"
          className="flex flex-col gap-[20px] md:flex-row md:gap-[24px]"
        >
          {renderParallaxMedia(
            0,
            step1.image,
            step1.imageAlt,
            "(max-width: 768px) 100vw, 70vw",
            "aspect-[912/513] md:w-auto md:min-w-0 md:flex-1",
            step1.objectPosition
          )}
          <StepAside step={step1} className="md:w-[27.21%] md:shrink-0" />
        </div>

        <div className="h-px w-full bg-black/10" />

        <div id="service-list" data-testid="process-step-02" className="relative flex flex-col">
          <div className="flex flex-col gap-[12px] md:w-[489px] md:max-w-full">
            <p className="text-[22px] leading-[1.3] font-semibold tracking-[-0.04em] text-black md:hidden">
              {step2.number}
            </p>
            <h3 className="font-tight text-[26px] leading-none font-semibold tracking-[-0.03em] text-black md:text-[33px]">
              {step2.title}
            </h3>
            <p className="text-[18px] leading-[1.38] font-medium tracking-[-0.03em] text-black/48 md:w-[428px] md:max-w-full">
              {step2.description}
            </p>
            <StepPills pills={step2.pills} className="mt-[12px] md:hidden" />
          </div>

          <div className="mt-[30px] grid grid-cols-1 items-start gap-[30px] md:mt-[54px] md:grid-cols-3 md:gap-[20px]">
            {STEP_2_COLUMNS.map((col, idx) => (
              <div key={col.discipline.title} className="flex flex-col gap-[16px]">
                {renderParallaxMedia(
                  2 + idx,
                  col.src,
                  col.alt,
                  "(max-width: 768px) 100vw, 32vw",
                  col.aspectClass,
                  col.objectPosition
                )}
                <div className={`flex flex-col gap-[12px] ${col.copyWidth}`}>
                  <h4 className="text-[22px] leading-[1.3] font-semibold tracking-[-0.04em] text-black">
                    {col.discipline.title}
                  </h4>
                  <p className="text-[18px] leading-[1.38] font-medium tracking-[-0.03em] text-black/48">
                    {col.discipline.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <StepPills pills={step2.pills} className="mt-[139px] hidden md:flex" />

          <p
            aria-hidden="true"
            className="pointer-events-none absolute right-0 hidden leading-[1.3] font-semibold tracking-[-0.04em] whitespace-nowrap text-black/10 select-none md:block"
            style={{
              fontSize: "min(calc(var(--u) * 172.857), 10vw)",
              bottom: "-0.286em",
            }}
          >
            {step2.number}
          </p>
        </div>

        <div className="h-px w-full bg-black/10" />

        <div
          data-testid="process-step-03"
          className="flex flex-col gap-[20px] md:flex-row md:gap-[24px]"
        >
          {renderParallaxMedia(
            1,
            step3.image,
            step3.imageAlt,
            "(max-width: 768px) 100vw, 70vw",
            "aspect-[912/513] md:w-auto md:min-w-0 md:flex-1",
            step3.objectPosition
          )}
          <StepAside step={step3} className="md:w-[27.21%] md:shrink-0" />
        </div>
      </div>
    </section>
  );
}
