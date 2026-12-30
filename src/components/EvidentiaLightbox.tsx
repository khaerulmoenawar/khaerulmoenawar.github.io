"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { CloseIcon } from "./Icons";
import { useSiteOverlay } from "./SiteOverlayContext";

const EASE = [0.19, 1, 0.22, 1] as const;

export function EvidentiaLightbox() {
  const { lightboxOpen, closeLightbox } = useSiteOverlay();
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);
    return () => {
      window.clearTimeout(timer);
      prevFocus?.focus?.();
    };
  }, [lightboxOpen]);

  return (
    <AnimatePresence>
      {lightboxOpen ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Evidentia visual communication plate viewer"
          data-testid="evidentia-lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: EASE }}
          onClick={closeLightbox}
          className="fixed inset-0 z-[220] flex flex-col justify-between bg-[#101010] p-5 text-white md:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between border-b border-white/14 pb-4"
          >
            <div className="flex items-center gap-4">
              <span className="font-mono text-[11px] tracking-[0.06em] text-white/55 uppercase">
                03 / Evidentia Study
              </span>
              <span className="hidden text-[15px] font-medium tracking-[-0.02em] sm:inline">
                Critical Thinking: Watch Your Mouth — Editorial Collage Plate
              </span>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeLightbox}
              data-cursor="grow"
              data-cursor-magnetic="true"
              data-testid="evidentia-lightbox-close"
              aria-label="Close plate viewer"
              className="inline-flex items-center gap-2 border border-white/25 px-3 py-1.5 font-mono text-[11px] tracking-[0.05em] text-white uppercase transition-colors hover:bg-white hover:text-black"
            >
              <span>Close</span>
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative mx-auto my-5 flex h-[72vh] w-full max-w-4xl items-center justify-center border border-white/12 bg-[#e2e2e2]"
          >
            <Image
              src="/images/design.webp"
              alt="Editorial collage poster titled Critical Thinking: Watch Your Mouth by Khaerul Moenawar"
              fill
              loading="eager"
              priority
              sizes="(max-width: 768px) 94vw, 896px"
              className="object-contain p-4"
            />
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center justify-between gap-3 border-t border-white/14 pt-4 font-mono text-[11px] tracking-[0.04em] text-white/55 uppercase"
          >
            <span>Visual Communication &amp; Editorial Collage · Khaerul Moenawar</span>
            <span>Press ESC or Click Outside to Close</span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
