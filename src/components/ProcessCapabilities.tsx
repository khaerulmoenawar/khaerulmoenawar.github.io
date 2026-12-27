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
      className="relative z-[2] w-full bg-white px-[17px] pt-[72px] pb-[72px] text-[#131313] md:px-[26px] md:pt-[140px] md:pb-[120px]"
    >
      {/* Baseline Inter Tight Heading */}
      <div className="border-t border-black/10 pt-8">
        <span className="font-mono text-[11px] tracking-[0.06em] text-black/45 uppercase">
          04 / Core Capabilities
        </span>
        <h2
          id="capabilities-heading"
          className="mt-4 font-tight text-[34px] leading-[0.98] font-semibold tracking-[-0.035em] text-black md:text-[56px]"
        >
          {CAPABILITIES_HEADING}
        </h2>
      </div>

      {/* STEP 01 — Baseline Asymmetric Wide Visual + Right Meta & Giant Ghost 01 */}
      <div className="mt-12 border-t border-black/10 pt-8 md:mt-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <div className="mb-5 max-w-[54ch]">
              <h3 className="font-tight text-[24px] leading-[1.08] font-semibold tracking-[-0.03em] text-black md:text-[32px]">
                {step1.title}
              </h3>
              <p className="mt-2.5 text-[15px] leading-[1.52] tracking-[-0.015em] text-black/52">
                {step1.description}
              </p>
            </div>
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#131313]">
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

          <div className="flex items-end justify-between gap-4 md:col-span-4">
            <div className="flex flex-wrap gap-2">
              {step1.pills.map((pill) => (
                <span
                  key={pill}
                  className="border border-black/15 px-2.5 py-1 text-[12px] font-medium tracking-[-0.02em] text-black"
                >
                  {pill}
                </span>
              ))}
            </div>
            <span
              aria-hidden="true"
              className="font-tight text-[clamp(4.5rem,10vw,9.5rem)] leading-[0.78] font-medium tracking-[-0.05em] text-black/[0.08] select-none"
            >
              {step1.number}
            </span>
          </div>
        </div>
      </div>

      {/* STEP 02 — Baseline Signature 3-Up Horizontal Photo Triptych */}
      <div className="mt-14 border-t border-black/10 pt-8 md:mt-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[54ch]">
            <h3 className="font-tight text-[24px] leading-[1.08] font-semibold tracking-[-0.03em] text-black md:text-[32px]">
              {step2.title}
            </h3>
            <p className="mt-2.5 text-[15px] leading-[1.52] tracking-[-0.015em] text-black/52">
              {step2.description}
            </p>
          </div>

          <div className="flex items-end gap-5">
            <div className="flex flex-wrap gap-2">
              {step2.pills.map((pill) => (
                <span
                  key={pill}
                  className="border border-black/15 px-2.5 py-1 text-[12px] font-medium tracking-[-0.02em] text-black"
                >
                  {pill}
                </span>
              ))}
            </div>
            <span
              aria-hidden="true"
              className="font-tight text-[clamp(4.5rem,10vw,9.5rem)] leading-[0.78] font-medium tracking-[-0.05em] text-black/[0.08] select-none"
            >
              {step2.number}
            </span>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEP_2_TRIPTYCH.map((frame, i) => (
            <div
              key={frame.src}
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

      {/* STEP 03 — Wide Frame + Right Meta & Ghost 03 */}
      <div className="mt-14 border-t border-black/10 pt-8 md:mt-20">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <div className="mb-5 max-w-[54ch]">
              <h3 className="font-tight text-[24px] leading-[1.08] font-semibold tracking-[-0.03em] text-black md:text-[32px]">
                {step3.title}
              </h3>
              <p className="mt-2.5 text-[15px] leading-[1.52] tracking-[-0.015em] text-black/52">
                {step3.description}
              </p>
            </div>
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#131313]">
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

          <div className="flex items-end justify-between gap-4 md:col-span-4">
            <div className="flex flex-wrap gap-2">
              {step3.pills.map((pill) => (
                <span
                  key={pill}
                  className="border border-black/15 px-2.5 py-1 text-[12px] font-medium tracking-[-0.02em] text-black"
                >
                  {pill}
                </span>
              ))}
            </div>
            <span
              aria-hidden="true"
              className="font-tight text-[clamp(4.5rem,10vw,9.5rem)] leading-[0.78] font-medium tracking-[-0.05em] text-black/[0.08] select-none"
            >
              {step3.number}
            </span>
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
