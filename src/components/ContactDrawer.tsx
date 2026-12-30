"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EXPERIENCES, PERSON, SOCIALS } from "@/data/portfolio";
import { copyToClipboard } from "@/lib/clipboard";
import {
  ArrowUpRightIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
} from "./Icons";
import { useSiteOverlay } from "./SiteOverlayContext";

const EASE = [0.19, 1, 0.22, 1] as const;

const TOPICS = [
  "HR Generalist / People Ops",
  "Recruitment & Assessment",
  "Freelance Ops & Systems",
  "Creative / Editorial",
] as const;

export function ContactDrawer() {
  const { drawerOpen, drawerTab, setDrawerTab, closeDrawer } = useSiteOverlay();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honey, setHoney] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => closeBtnRef.current?.focus(), 50);
    return () => {
      window.clearTimeout(timer);
      prevFocus?.focus?.();
    };
  }, [drawerOpen]);

  const clearFeedback = () => {
    if (status === "success" || status === "error") {
      setStatus("idle");
      setFeedback("");
    }
  };

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(PERSON.email);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (honey.trim().length > 0) return;

    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch(PERSON.formAjaxAction, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
          _subject: `Portfolio inquiry [${topic}] from ${name.trim()}`,
          _template: "table",
          _captcha: "false",
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("success");
      setFeedback("Message sent. I typically respond within one business day.");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback(`Direct delivery failed. Please email ${PERSON.email} directly.`);
    }
  };

  return (
    <AnimatePresence>
      {drawerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Contact and Full CV drawer"
          data-testid="contact-drawer"
          className="fixed inset-0 z-[200] flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/60"
          />

          <motion.aside
            data-lenis-prevent
            initial={{ x: "100%" }}
            animate={{ x: "0%" }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="relative z-10 flex h-full w-[min(774px,100vw)] flex-col overflow-y-auto bg-[#f4f4f4] text-[#131313]"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black/12 bg-[#f4f4f4] px-6 py-5 md:px-9">
              <div role="tablist" aria-label="Drawer sections" className="flex items-center gap-6">
                <button
                  type="button"
                  role="tab"
                  aria-selected={drawerTab === "message"}
                  onClick={() => setDrawerTab("message")}
                  data-cursor="grow"
                  className={`text-[15px] tracking-[-0.03em] transition-opacity ${
                    drawerTab === "message"
                      ? "font-semibold text-black"
                      : "font-medium text-black/45 hover:text-black"
                  }`}
                >
                  Send a message
                </button>
                <span aria-hidden="true" className="text-black/20">
                  /
                </span>
                <button
                  type="button"
                  role="tab"
                  aria-selected={drawerTab === "cv"}
                  onClick={() => setDrawerTab("cv")}
                  data-cursor="grow"
                  className={`text-[15px] tracking-[-0.03em] transition-opacity ${
                    drawerTab === "cv"
                      ? "font-semibold text-black"
                      : "font-medium text-black/45 hover:text-black"
                  }`}
                >
                  Full CV &amp; Credentials
                </button>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeDrawer}
                data-cursor="grow"
                data-cursor-magnetic="true"
                data-testid="contact-drawer-close"
                aria-label="Close drawer"
                className="inline-flex h-9 w-9 items-center justify-center border border-black/15 text-black transition-colors hover:bg-black hover:text-white"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            {drawerTab === "message" ? (
              <div
                role="tabpanel"
                aria-label="Send a message"
                className="flex flex-1 flex-col justify-between gap-8 px-6 py-8 md:px-9 md:py-10"
              >
                <div>
                  <h2 className="font-tight text-[clamp(2rem,3.4vw,3.1rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-black">
                    Let’s talk about the role or system you’re building.
                  </h2>
                  <p className="mt-3 max-w-[54ch] text-[15px] leading-[1.55] tracking-[-0.02em] text-black/62">
                    Direct inbox for HR Generalist, HR Operations, Payroll &amp; HRIS, Assessment, and freelance operations or editorial projects.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-black/12 py-4">
                    <div>
                      <div className="font-mono text-[11px] tracking-[0.04em] text-black/50 uppercase">
                        Direct Email
                      </div>
                      <a
                        href={`mailto:${PERSON.email}`}
                        data-cursor="grow"
                        className="text-[16px] font-semibold tracking-[-0.03em] text-black hover:opacity-65"
                      >
                        {PERSON.email}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      data-cursor="grow"
                      aria-live="polite"
                      className="inline-flex items-center gap-2 border border-black/20 px-3 py-1.5 font-mono text-[11px] tracking-[0.04em] uppercase transition-colors hover:bg-black hover:text-white"
                    >
                      {copied ? (
                        <>
                          <CheckIcon className="h-3.5 w-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <CopyIcon className="h-3.5 w-3.5" />
                          <span>Copy Email</span>
                        </>
                      )}
                    </button>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    action={PERSON.formAction}
                    method="POST"
                    className="mt-7 flex flex-col gap-5"
                  >
                    <input
                      type="text"
                      name="_honey"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honey}
                      onChange={(e) => setHoney(e.target.value)}
                      className="hidden"
                      aria-hidden="true"
                    />

                    <div>
                      <span className="block font-mono text-[11px] tracking-[0.04em] text-black/55 uppercase">
                        Subject Scope
                      </span>
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {TOPICS.map((item) => {
                          const active = topic === item;
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => {
                                setTopic(item);
                                clearFeedback();
                              }}
                              data-cursor="grow"
                              aria-pressed={active}
                              className={`border px-3 py-2 text-left font-mono text-[11px] tracking-[0.02em] uppercase transition-colors ${
                                active
                                  ? "border-black bg-black text-white"
                                  : "border-black/15 bg-transparent text-black/68 hover:border-black hover:text-black"
                              }`}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className="flex flex-col gap-1.5">
                        <span className="font-mono text-[11px] tracking-[0.04em] text-black/55 uppercase">
                          Name
                        </span>
                        <input
                          type="text"
                          name="name"
                          required
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            clearFeedback();
                          }}
                          placeholder="Your name or company"
                          className="border border-black/18 bg-white px-3.5 py-2.5 text-[14px] text-black placeholder:text-black/40 focus:border-black focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-mono text-[11px] tracking-[0.04em] text-black/55 uppercase">
                          Email
                        </span>
                        <input
                          type="email"
                          name="email"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearFeedback();
                          }}
                          placeholder="you@company.com"
                          className="border border-black/18 bg-white px-3.5 py-2.5 text-[14px] text-black placeholder:text-black/40 focus:border-black focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-[11px] tracking-[0.04em] text-black/55 uppercase">
                        Message
                      </span>
                      <textarea
                        name="message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          clearFeedback();
                        }}
                        placeholder="Share role scope, team context, or project details..."
                        className="resize-y border border-black/18 bg-white px-3.5 py-2.5 text-[14px] leading-[1.55] text-black placeholder:text-black/40 focus:border-black focus:outline-none"
                      />
                    </label>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={status === "submitting"}
                        data-cursor="grow"
                        className="bl-btn bl-btn-dark disabled:opacity-50"
                      >
                        <span className="bl-btn-layer bl-btn-base">
                          <span>
                            {status === "submitting"
                              ? "Sending..."
                              : status === "success"
                                ? "Delivered"
                                : "Send message"}
                          </span>
                          <ArrowUpRightIcon className="h-3 w-3" />
                        </span>
                        <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                          <span>
                            {status === "submitting"
                              ? "Sending..."
                              : status === "success"
                                ? "Delivered"
                                : "Send message"}
                          </span>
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
                        className="bl-btn bl-btn-ghost-light"
                      >
                        <span className="bl-btn-layer bl-btn-base">
                          <span>Download</span>
                          <DownloadIcon className="h-3.5 w-3.5" />
                        </span>
                        <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                          <span>Download</span>
                          <DownloadIcon className="h-3.5 w-3.5" />
                        </span>
                      </a>
                    </div>

                    {feedback ? (
                      <p role="status" className="font-mono text-[12px] text-black">
                        {feedback}
                      </p>
                    ) : null}
                  </form>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/12 pt-5 font-mono text-[11px] text-black/55">
                  <div className="flex flex-wrap gap-4">
                    {SOCIALS.map((s) => (
                      <a
                        key={s.href}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="arrow"
                        className="uppercase transition-colors hover:text-black"
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                  <span>{PERSON.phone}</span>
                </div>
              </div>
            ) : (
              <div
                role="tabpanel"
                aria-label="Full CV and Credentials"
                className="flex flex-1 flex-col justify-between gap-8 px-6 py-8 md:px-9 md:py-10"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/12 pb-6">
                    <div>
                      <div className="font-mono text-[11px] tracking-[0.05em] text-black/50 uppercase">
                        Curriculum Vitae · 2 Pages PDF
                      </div>
                      <h2 className="mt-1.5 font-tight text-[clamp(1.75rem,2.6vw,2.4rem)] leading-tight font-semibold tracking-[-0.04em] text-black">
                        {PERSON.fullName}
                      </h2>
                      <p className="mt-1 text-[14px] text-black/60">
                        HR Generalist &amp; IO Psychology (GPA 3.81) · {PERSON.location}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <a
                        href={PERSON.cvPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="arrow"
                        className="bl-btn bl-btn-dark"
                      >
                        <span className="bl-btn-layer bl-btn-base">
                          <span>View PDF</span>
                          <ArrowUpRightIcon className="h-3 w-3" />
                        </span>
                        <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                          <span>View PDF</span>
                          <ArrowUpRightIcon className="h-3 w-3" />
                        </span>
                      </a>
                      <a
                        href={PERSON.cvPath}
                        download={PERSON.cvDownloadName}
                        data-cursor="grow"
                        className="bl-btn bl-btn-ghost-light"
                      >
                        <span className="bl-btn-layer bl-btn-base">
                          <span>Download</span>
                          <DownloadIcon className="h-3.5 w-3.5" />
                        </span>
                        <span aria-hidden="true" className="bl-btn-layer bl-btn-hover">
                          <span>Download</span>
                          <DownloadIcon className="h-3.5 w-3.5" />
                        </span>
                      </a>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col divide-y divide-black/10">
                    {EXPERIENCES.map((exp) => (
                      <div key={exp.id} className="py-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-black">
                            {exp.role}
                          </h3>
                          <span className="font-mono text-[11px] text-black/50">
                            {exp.period}
                          </span>
                        </div>
                        <div className="text-[13px] text-black/60">
                          {exp.entity} · {exp.location}
                        </div>
                        <p className="mt-1.5 text-[13px] leading-[1.55] text-black/75">
                          {exp.bullets[0]}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-black/12 pt-5 font-mono text-[11px] text-black/55">
                  <span>{PERSON.cvDownloadName}</span>
                  <a
                    href={PERSON.cvPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="arrow"
                    className="font-semibold text-black uppercase hover:underline"
                  >
                    Open Full PDF
                  </a>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
