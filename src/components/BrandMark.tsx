interface BrandMarkProps {
  variant?: "header" | "footer";
}

/**
 * Architectural Baseline-style three-bar typographic lockup for Khaerul Moenawar.
 */
export function BrandMark({ variant = "header" }: BrandMarkProps) {
  if (variant === "footer") {
    return (
      <div
        aria-label="Khaerul Moenawar"
        className="flex w-full flex-col gap-[clamp(10px,1.5vw,22px)] text-white select-none"
      >
        <div className="flex w-full items-center gap-[clamp(10px,1.4vw,22px)]">
          <span className="shrink-0 text-[clamp(2.4rem,7.8vw,8.2rem)] leading-[0.78] font-semibold tracking-[-0.07em]">
            Khaerul
          </span>
          <span
            aria-hidden="true"
            className="h-[clamp(1.75rem,5.6vw,5.9rem)] flex-1 bg-white"
          />
        </div>
        <span
          aria-hidden="true"
          className="h-[clamp(1.75rem,5.6vw,5.9rem)] w-full bg-white"
        />
        <div className="flex w-full items-center gap-[clamp(10px,1.4vw,22px)]">
          <span className="shrink-0 text-[clamp(2.4rem,7.8vw,8.2rem)] leading-[0.78] font-semibold tracking-[-0.07em]">
            Moenawar
          </span>
          <span
            aria-hidden="true"
            className="h-[clamp(1.75rem,5.6vw,5.9rem)] flex-1 bg-white"
          />
        </div>
      </div>
    );
  }

  return (
    <span className="flex w-[112px] flex-col gap-[4.5px] text-left select-none">
      <span className="flex w-full items-center gap-[4.5px]">
        <span className="shrink-0 text-[14.8px] leading-[0.76] font-semibold tracking-[-0.07em]">
          Khaerul
        </span>
        <span aria-hidden="true" className="h-[10.4px] flex-1 bg-current" />
      </span>
      <span aria-hidden="true" className="h-[10.4px] w-full bg-current" />
      <span className="flex w-full items-center gap-[4.5px]">
        <span className="shrink-0 text-[14.8px] leading-[0.76] font-semibold tracking-[-0.07em]">
          Moenawar
        </span>
        <span aria-hidden="true" className="h-[10.4px] flex-1 bg-current" />
      </span>
    </span>
  );
}
