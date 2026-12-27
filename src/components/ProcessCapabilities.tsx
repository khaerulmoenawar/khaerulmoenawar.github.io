import Image from "next/image";
import { CAPABILITIES, CAPABILITIES_HEADING, DISCIPLINES } from "@/data/portfolio";

const STEP_2_TRIPTYCH = [
  {
    src: "/assets/km/NATURE2.webp",
    alt: "Misty forest road study representing structured operational pathways",
  },
  {
    src: "/assets/km/ARCH4.webp",
    alt: "Architectural elevation representing policy structure and consistency",
  },
  {
    src: "/assets/km/NATURE3.webp",
    alt: "Twilight atmosphere study representing deliberate pacing",
  },
] as const;

export function ProcessCapabilities() {
  const step1 = CAPABILITIES[0];
  const step2 = CAPABILITIES[1];
  const step3 = CAPABILITIES[2];

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="relative z-[2] w-full scroll-mt-24 bg-white px-[17px] pt-[72px] pb-[72px] text-[#131313] md:px-[26px] md:pt-[150px] md:pb-[120px]"
    >
      {/* Baseline Inter Tight Heading (53.5px / 56px) */}
      <div className="border-t border-black/10 pt-8">
        <span className="font-mono text-[11px] tracking-[0.06em] text-black/45 uppercase">
          04 / Core Capabilities
        </span>
        <h2
          id="capabilities-heading"
          className="mt-4 font-tight text-[33px] leading-none font-semibold tracking-[-0.03em] text-black md:text-[56px]"
        >
          {CAPABILITIES_HEADING}
        </h2>
      </div>

      {/* STEP 01 — Exact Baseline ref-desktop-50.png Layout:
          Left 8-col full media frame; Right 4-col with Title+Copy TOP & Pills+Ghost 01 BOTTOM */}
      <div className="mt-10 border-t border-black/10 pt-7 md:mt-14">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-stretch">
          <div className="md:col-span-8">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#131313]">
              <div className="kb-drift relative h-full w-full">
                <Image
                  src={step1.image}
                  alt={step1.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 66vw"
                  className="object-cover grayscale contrast-110"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-8 md:col-span-4 md:pl-2">
            <div>
              <h3 className="font-tight text-[24px] leading-[1.06] font-semibold tracking-[-0.03em] text-black md:text-[30px]">
                {step1.title}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.48] tracking-[-0.015em] text-black/48">
                {step1.description}
              </p>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {step1.pills.map((pill) => (
                  <span
                    key={pill}
                    className="rounded-[3px] border border-black/18 px-2.5 py-1 text-[12px] font-medium tracking-[-0.02em] text-black"
                  >
                    {pill}
                  </span>
                ))}
              </div>
              <span
                aria-hidden="true"
                className="font-tight text-[clamp(4.5rem,9.5vw,9rem)] leading-[0.76] font-medium tracking-[-0.05em] text-black/[0.08] select-none"
              >
                {step1.number}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* STEP 02 — Exact Baseline ref-desktop-50.png Layout:
          Left Title+Description above 3-Up Horizontal Photo Triptych */}
      <div className="mt-14 border-t border-black/10 pt-8 md:mt-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[46ch]">
            <h3 className="font-tight text-[24px] leading-[1.06] font-semibold tracking-[-0.03em] text-black md:text-[30px]">
              {step2.title}
            </h3>
            <p className="mt-2.5 text-[15px] leading-[1.48] tracking-[-0.015em] text-black/48">
              {step2.description}
            </p>
          </div>

          <div className="flex items-end gap-4">
            <div className="flex flex-wrap gap-1.5">
              {step2.pills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-[3px] border border-black/18 px-2.5 py-1 text-[12px] font-medium tracking-[-0.02em] text-black"
                >
                  {pill}
                </span>
              ))}
            </div>
            <span
              aria-hidden="true"
              className="font-tight text-[clamp(4.5rem,9.5vw,9rem)] leading-[0.76] font-medium tracking-[-0.05em] text-black/[0.08] select-none"
            >
              {step2.number}
            </span>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEP_2_TRIPTYCH.map((frame, i) => (
            <div
              key={frame.src}
              data-cursor="drag"
              className="relative aspect-[4/3] w-full overflow-hidden bg-[#131313]"
            >
              <div
                className={`${i % 2 === 0 ? "kb-drift" : "kb-drift-alt"} relative h-full w-full`}
              >
                <Image
                  src={frame.src}
                  alt={frame.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 32vw"
                  className="object-cover grayscale contrast-110"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* STEP 03 — Exact Baseline Asymmetric Media Left + Copy Top-Right / Pills+03 Bottom-Right */}
      <div className="mt-14 border-t border-black/10 pt-8 md:mt-20">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-stretch">
          <div className="md:col-span-8">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#131313]">
              <div className="kb-drift-alt relative h-full w-full">
                <Image
                  src={step3.image}
                  alt={step3.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 66vw"
                  className="object-cover grayscale contrast-110"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-8 md:col-span-4 md:pl-2">
            <div>
              <h3 className="font-tight text-[24px] leading-[1.06] font-semibold tracking-[-0.03em] text-black md:text-[30px]">
                {step3.title}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.48] tracking-[-0.015em] text-black/48">
                {step3.description}
              </p>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {step3.pills.map((pill) => (
                  <span
                    key={pill}
                    className="rounded-[3px] border border-black/18 px-2.5 py-1 text-[12px] font-medium tracking-[-0.02em] text-black"
                  >
                    {pill}
                  </span>
                ))}
              </div>
              <span
                aria-hidden="true"
                className="font-tight text-[clamp(4.5rem,9.5vw,9rem)] leading-[0.76] font-medium tracking-[-0.05em] text-black/[0.08] select-none"
              >
                {step3.number}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Discipline Sub-Ledger */}
      <div className="mt-16 grid grid-cols-1 border-y border-black/10 md:grid-cols-3">
        {DISCIPLINES.map((item, idx) => (
          <div
            key={item.title}
            className={`py-7 ${
              idx > 0
                ? "border-t border-black/10 md:border-t-0 md:border-l md:pl-7"
                : ""
            } ${idx < DISCIPLINES.length - 1 ? "md:pr-7" : ""}`}
          >
            <h3 className="font-mono text-[11px] font-medium tracking-[0.06em] text-black uppercase">
              {item.title}
            </h3>
            <p className="mt-2.5 text-[14.5px] leading-[1.58] text-black/58">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
