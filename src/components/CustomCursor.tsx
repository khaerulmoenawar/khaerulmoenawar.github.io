"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

const POSITION_SPRING = {
  stiffness: 520,
  damping: 42,
  mass: 0.2,
} as const;

const IDLE_SCALE = 8 / 42; // 0.19047619 -> crisp 8px dot scaled down from 42px circle

type CursorMode = "idle" | "grow" | "arrow" | "chevron" | "label";

/**
 * 1:1 Baseline.agency Custom Cursor:
 * - Mounted directly under <body> with mix-blend-mode: difference & pointer-events: none.
 * - 42x42px white circle scaling from 0.190476 (8px idle dot) to 1.0 (42px) or 68x42px label pill.
 * - Contextual modes: "details" / "open" / "view" label, clip-path external arrow, rotating chevron.
 * - Zero React state updates on mousemove (uses useMotionValue + useSpring + direct DOM refs).
 * - Automatically disabled on coarse/touch pointers.
 */
export function CustomCursor() {
  const activeRef = useRef(false);
  const visibleRef = useRef(false);
  const modeRef = useRef<CursorMode>("idle");
  const labelTextRef = useRef("");
  const chevronOpenRef = useRef(false);

  const outerRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const chevronRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);
  const x = useSpring(rawX, POSITION_SPRING);
  const y = useSpring(rawY, POSITION_SPRING);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const applyVisualState = (
      mode: CursorMode,
      label: string,
      chevronOpen: boolean,
      pressed = false
    ) => {
      const circle = circleRef.current;
      const arrow = arrowRef.current;
      const chevron = chevronRef.current;
      const labelEl = labelRef.current;
      if (!circle || !arrow || !chevron || !labelEl) return;

      const pressMul = pressed ? 0.88 : 1;

      if (mode === "label") {
        circle.style.width = "68px";
        circle.style.height = "42px";
        circle.style.transform = `translate(-50%, -50%) scale(${pressMul})`;
      } else if (mode === "grow" || mode === "arrow" || mode === "chevron") {
        circle.style.width = "42px";
        circle.style.height = "42px";
        circle.style.transform = `translate(-50%, -50%) scale(${pressMul})`;
      } else {
        circle.style.width = "42px";
        circle.style.height = "42px";
        circle.style.transform = `translate(-50%, -50%) scale(${IDLE_SCALE * pressMul})`;
      }

      // External arrow clip-path reveal (exact Baseline polygon wipe)
      arrow.style.clipPath =
        mode === "arrow"
          ? "polygon(-1px -1px, calc(100% + 1px) -1px, calc(100% + 1px) calc(100% + 1px), -1px calc(100% + 1px))"
          : "polygon(-1px 50%, calc(100% + 1px) 50%, calc(100% + 1px) 50%, -1px 50%)";

      // Chevron indicator
      chevron.style.opacity = mode === "chevron" ? "1" : "0";
      chevron.style.transform = chevronOpen ? "rotate(180deg)" : "rotate(0deg)";

      // Contextual text label ("details" / "open" / "view")
      if (label && labelEl.textContent !== label) {
        labelEl.textContent = label;
      }
      labelEl.style.opacity = mode === "label" ? "1" : "0";
    };

    const resolveTargetState = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      if (!el) return { mode: "idle" as CursorMode, label: "", chevronOpen: false };

      const labelHost = el.closest("[data-cursor-label]") as HTMLElement | null;
      if (labelHost) {
        const text = labelHost.getAttribute("data-cursor-label") || "details";
        return { mode: "label" as CursorMode, label: text, chevronOpen: false };
      }

      const chevronHost = el.closest('[data-cursor="chevron"]') as HTMLElement | null;
      if (chevronHost) {
        const open = chevronHost.getAttribute("aria-expanded") === "true";
        return { mode: "chevron" as CursorMode, label: "", chevronOpen: open };
      }

      const arrowHost = el.closest(
        '[data-cursor="arrow"], a[target="_blank"]'
      ) as HTMLElement | null;
      if (arrowHost) {
        return { mode: "arrow" as CursorMode, label: "", chevronOpen: false };
      }

      const growHost = el.closest(
        '[data-cursor="grow"], [data-cursor="expand"], a, button, [role="button"], input, textarea'
      );
      if (growHost) {
        return { mode: "grow" as CursorMode, label: "", chevronOpen: false };
      }

      return { mode: "idle" as CursorMode, label: "", chevronOpen: false };
    };

    const syncEnabled = () => {
      const eligible = finePointer.matches && !reducedMotion.matches;
      activeRef.current = eligible;
      document.documentElement.classList.toggle("has-custom-cursor", eligible);
      if (!eligible && outerRef.current) {
        outerRef.current.style.opacity = "0";
        visibleRef.current = false;
      }
    };

    syncEnabled();
    applyVisualState("idle", "", false);

    const onPointerMove = (event: PointerEvent) => {
      if (!activeRef.current || event.pointerType === "touch") return;

      rawX.set(event.clientX);
      rawY.set(event.clientY);

      if (!visibleRef.current && outerRef.current) {
        visibleRef.current = true;
        outerRef.current.style.opacity = "1";
      }

      const next = resolveTargetState(event.target);
      if (
        next.mode !== modeRef.current ||
        next.label !== labelTextRef.current ||
        next.chevronOpen !== chevronOpenRef.current
      ) {
        modeRef.current = next.mode;
        labelTextRef.current = next.label;
        chevronOpenRef.current = next.chevronOpen;
        applyVisualState(next.mode, next.label, next.chevronOpen);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!activeRef.current || event.pointerType === "touch") return;
      applyVisualState(modeRef.current, labelTextRef.current, chevronOpenRef.current, true);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!activeRef.current || event.pointerType === "touch") return;
      const next = resolveTargetState(event.target);
      modeRef.current = next.mode;
      labelTextRef.current = next.label;
      chevronOpenRef.current = next.chevronOpen;
      applyVisualState(next.mode, next.label, next.chevronOpen, false);
    };

    const onLeave = () => {
      visibleRef.current = false;
      modeRef.current = "idle";
      if (outerRef.current) {
        outerRef.current.style.opacity = "0";
      }
      applyVisualState("idle", "", false);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onLeave, { passive: true });
    window.addEventListener("blur", onLeave);
    finePointer.addEventListener("change", syncEnabled);
    reducedMotion.addEventListener("change", syncEnabled);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      finePointer.removeEventListener("change", syncEnabled);
      reducedMotion.removeEventListener("change", syncEnabled);
    };
  }, [rawX, rawY]);

  return (
    <motion.div
      ref={outerRef}
      aria-hidden="true"
      data-testid="custom-cursor"
      style={{
        x,
        y,
        mixBlendMode: "difference",
        opacity: 0,
      }}
      className="pointer-events-none fixed top-0 left-0 z-[99999] hidden transition-opacity duration-200 md:block will-change-transform"
    >
      <div
        ref={circleRef}
        data-testid="custom-cursor-circle"
        style={{
          position: "absolute",
          width: "42px",
          height: "42px",
          borderRadius: "9999px",
          backgroundColor: "#ffffff",
          transform: `translate(-50%, -50%) scale(${IDLE_SCALE})`,
          transition:
            "transform 400ms cubic-bezier(0.165, 0.84, 0.44, 1), width 400ms cubic-bezier(0.165, 0.84, 0.44, 1), height 400ms cubic-bezier(0.165, 0.84, 0.44, 1)",
          willChange: "transform",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* 1. External Link Arrow (Clip-Path Wipe) */}
        <div
          ref={arrowRef}
          style={{
            position: "absolute",
            clipPath:
              "polygon(-1px 50%, calc(100% + 1px) 50%, calc(100% + 1px) 50%, -1px 50%)",
            transition: "clip-path 0.45s cubic-bezier(0.19, 1, 0.22, 1)",
          }}
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 12 12"
            fill="none"
            stroke="#000000"
            strokeWidth="1.75"
            strokeLinecap="square"
          >
            <path d="M2.5 9.5L9.5 2.5" />
            <path d="M3.5 2.5H9.5V8.5" />
          </svg>
        </div>

        {/* 2. Accordion / Row Expand Chevron */}
        <div
          ref={chevronRef}
          style={{
            position: "absolute",
            opacity: 0,
            transition:
              "opacity 0.28s ease, transform 0.35s cubic-bezier(0.165, 0.84, 0.44, 1)",
            transform: "rotate(0deg)",
          }}
        >
          <svg
            width="11"
            height="7"
            viewBox="0 0 11 7"
            fill="none"
            stroke="#000000"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M1 1L5.5 6L10 1" />
          </svg>
        </div>

        {/* 3. Contextual Label ("details" / "open" / "view") */}
        <div
          ref={labelRef}
          data-testid="custom-cursor-label"
          style={{
            position: "absolute",
            opacity: 0,
            transition: "opacity 0.25s ease",
            fontSize: "12px",
            fontWeight: 400,
            color: "#000000",
            letterSpacing: "-0.03em",
            whiteSpace: "nowrap",
            userSelect: "none",
          }}
        >
          details
        </div>
      </div>
    </motion.div>
  );
}
