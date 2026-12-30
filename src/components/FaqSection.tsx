"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  PERSON,
  type FaqCategory,
} from "@/data/portfolio";
import { ArrowUpRightIcon, ChevronDownIcon } from "./Icons";
import { useSiteOverlay } from "./SiteOverlayContext";

const EASE = [0.19, 1, 0.22, 1] as const;

export function FaqSection() {
  const { openDrawer } = useSiteOverlay();
  const [activeTab, setActiveTab] = useState<FaqCategory>("General");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const items = FAQ_ITEMS[activeTab];

  const handleSelectTab = (category: FaqCategory) => {
    setActiveTab(category);
    setOpenIndex(0);
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative z-[2] w-full scroll-mt-24 bg-white px-[17px] pt-[64px] pb-[96px] text-[#131313] md:px-[26px] md:pt-[150px] md:pb-[140px]"
    >
      <div className="grid grid-cols-1 gap-12 border-t border-black/10 pt-10 md:grid-cols-12 md:gap-8">
        <div className="flex flex-col justify-between gap-10 md:col-span-4 md:pr-6">
          <div>
            <span className="font-mono text-[11px] tracking-[0.06em] text-black/45 uppercase">
              05 / Questions
            </span>
            <h2
              id="faq-heading"
              className="mt-3 max-w-[290px] font-tight text-[30px] leading-[1.02] font-semibold tracking-[-0.035em] text-black md:text-[34px]"
            >
              The things worth asking before we work together.
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4">
            <div className="relative h-[148px] w-[148px] overflow-hidden border border-black/10 bg-[#131313]">
              <Image
                src={PERSON.portrait}
                alt={`Portrait of ${PERSON.fullName}`}
                fill
                sizes="148px"
                className="object-cover object-[50%_22%]"
              />
            </div>

            <p className="text-[20px] leading-[1.16] font-medium tracking-[-0.03em] text-black/52">
              Still not sure?
              <br />
              <span className="text-black">Let’s get it cleared up.</span>
            </p>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => openDrawer("message")}
                data-cursor="grow"
                className="bl-btn bl-btn-dark"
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
                className="bl-btn bl-btn-ghost-light"
              >
                <span className="bl-btn-layer bl-btn-base">
                  <span>Full CV</span>
                  <ArrowUpRightIcon className="h-3 w-3" />
                </span>
                <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                  <span>Full CV</span>
                  <ArrowUpRightIcon className="h-3 w-3" />
                </span>
              </a>
            </div>
          </div>
        </div>

        <div className="md:col-span-8">
          <div
            role="tablist"
            aria-label="FAQ categories"
            className="flex flex-wrap items-baseline gap-x-3 gap-y-2 pb-6"
          >
            {FAQ_CATEGORIES.map((category, idx) => {
              const isSelected = activeTab === category;
              const onTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
                event.preventDefault();
                const delta = event.key === "ArrowRight" ? 1 : -1;
                const nextIdx = (idx + delta + FAQ_CATEGORIES.length) % FAQ_CATEGORIES.length;
                const nextCat = FAQ_CATEGORIES[nextIdx];
                handleSelectTab(nextCat);
                const nextBtn = document.querySelector<HTMLButtonElement>(
                  `[data-testid="faq-tab-${nextCat}"]`
                );
                nextBtn?.focus();
              };

              return (
                <div key={category} className="inline-flex items-baseline gap-3">
                  <button
                    type="button"
                    role="tab"
                    tabIndex={isSelected ? 0 : -1}
                    aria-selected={isSelected}
                    data-cursor="grow"
                    data-testid={`faq-tab-${category}`}
                    onClick={() => handleSelectTab(category)}
                    onKeyDown={onTabKeyDown}
                    className={`relative pb-1.5 text-[clamp(1.35rem,2.2vw,1.95rem)] leading-none tracking-[-0.03em] transition-colors ${
                      isSelected
                        ? "font-serif-editorial text-black"
                        : "font-sans font-medium text-black/42 hover:text-black/75"
                    }`}
                  >
                    <span>{category}</span>
                    {isSelected ? (
                      <motion.span
                        layoutId="activeFaqTab"
                        transition={{ duration: 0.35, ease: EASE }}
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-black"
                      />
                    ) : null}
                  </button>
                  {idx < FAQ_CATEGORIES.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="text-[clamp(1.2rem,1.9vw,1.7rem)] text-black/22 select-none"
                    >
                      /
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div role="tabpanel" aria-label={activeTab} className="border-t border-black/10">
            {items.map((entry, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${activeTab.replace(/\s+/g, "-")}-${idx}`;

              return (
                <div
                  key={entry.q}
                  className={`border-b border-black/10 transition-colors duration-200 ${
                    isOpen ? "bg-[#f3f3f3]" : "bg-transparent hover:bg-[#f8f8f8]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    data-cursor="chevron"
                    className="flex w-full items-center justify-between gap-6 px-5 py-5 text-left"
                  >
                    <span className="text-[clamp(1.02rem,1.35vw,1.25rem)] leading-[1.3] font-semibold tracking-[-0.025em] text-black">
                      {entry.q}
                    </span>
                    <ChevronDownIcon
                      className={`h-3.5 w-3.5 shrink-0 text-black/65 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>

                  <div
                    id={panelId}
                    data-open={isOpen ? "true" : "false"}
                    className="accordion-grid"
                  >
                    <div className="accordion-inner">
                      <p className="max-w-[66ch] px-5 pb-6 text-[14.5px] leading-[1.64] text-black/68">
                        {entry.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
