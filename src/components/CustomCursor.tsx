"use client";

import { useEffect, useRef } from "react";

const IDLE_SCALE = 8 / 42; // 0.19047619 -> exact Baseline 8px dot inside 42px circle

type CursorMode = "idle" | "action" | "chevron" | "drag" | "label";

/**
 * Exact 1:1 Baseline.agency Custom Cursor (reverse-engineered from live DOM & bundle):
 * - Direct zero-lag position tracking via translate3d(x, y, 0) (no sluggish spring drag),
 *   with subtle 0.28 magnetic pull on [data-cursor-magnetic] controls.
 * - Mounted directly under <body> with mix-blend-mode: difference & pointer-events: none.
 * - 42x42px white circle transitioning at 400ms cubic-bezier(0.165, 0.84, 0.44, 1):
 *   1. Idle: scale(0.190476) (8px crisp dot)
 *   2. Action (buttons/links): 42x42px scale(1) + black arrow-right-up clip-path polygon wipe
 *   3. Accordion chevron: 42x42px scale(0.7) + down/up chevron rotating 180deg
 *   4. Gallery / drag: 56x42px scale(1) + dual < > chevrons
 *   5. Contextual label ("details" / "open" / "view"): 68x42px scale(1) + 12px black label
 * - Zero React state updates on mousemove; disabled automatically on coarse/touch pointers.
 */
export function CustomCursor() {
  const outerRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<HTMLDivElement>(null);
  const chevronRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let active = false;
    let visible = false;
    let mode: CursorMode = "idle";
    let labelText = "";
    let chevronOpen = false;

    const applyVisual = (
      nextMode: CursorMode,
      nextLabel: string,
      nextChevronOpen: boolean,
      pressed = false
    ) => {
      const circle = circleRef.current;
      const arrow = arrowRef.current;
      const drag = dragRef.current;
      const chevron = chevronRef.current;
      const labelEl = labelRef.current;
      if (!circle || !arrow || !drag || !chevron || !labelEl) return;

      const pressMul = pressed ? 0.86 : 1;

      if (nextMode === "label") {
        circle.style.width = "68px";
        circle.style.height = "42px";
        circle.style.transform = `translate(-50%, -50%) scale(${pressMul})`;
      } else if (nextMode === "drag") {
        circle.style.width = "56px";
        circle.style.height = "42px";
        circle.style.transform = `translate(-50%, -50%) scale(${pressMul})`;
      } else if (nextMode === "chevron") {
        // Baseline exact accordion scale(0.7)
        circle.style.width = "42px";
        circle.style.height = "42px";
        circle.style.transform = `translate(-50%, -50%) scale(${0.7 * pressMul})`;
      } else if (nextMode === "action") {
        circle.style.width = "42px";
        circle.style.height = "42px";
        circle.style.transform = `translate(-50%, -50%) scale(${pressMul})`;
      } else {
        circle.style.width = "42px";
        circle.style.height = "42px";
        circle.style.transform = `translate(-50%, -50%) scale(${IDLE_SCALE * pressMul})`;
      }

      // 1. Arrow-right-up clip-path polygon wipe (exact Baseline formula)
      arrow.style.clipPath =
        nextMode === "action"
          ? "polygon(-1px -1px, calc(100% + 1px) -1px, calc(100% + 1px) calc(100% + 1px), -1px calc(100% + 1px))"
          : "polygon(-1px 50%, calc(100% + 1px) 50%, calc(100% + 1px) 50%, -1px 50%)";

      // 2. Dual < > gallery/drag chevrons
      drag.style.opacity = nextMode === "drag" ? "1" : "0";

      // 3. Accordion down/up chevron
      chevron.style.opacity = nextMode === "chevron" ? "1" : "0";
      chevron.style.transform = nextChevronOpen ? "rotate(180deg)" : "rotate(0deg)";

      // 4. Contextual text label ("details" / "open" / "view")
      if (nextLabel && labelEl.textContent !== nextLabel) {
        labelEl.textContent = nextLabel;
      }
      labelEl.style.opacity = nextMode === "label" ? "1" : "0";
    };

    const resolveTarget = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      if (!el) {
        return {
          mode: "idle" as CursorMode,
          label: "",
          chevronOpen: false,
          magneticEl: null as HTMLElement | null,
        };
      }

      const magneticEl = el.closest("[data-cursor-magnetic]") as HTMLElement | null;

      const labelHost = el.closest("[data-cursor-label]") as HTMLElement | null;
      if (labelHost) {
        return {
          mode: "label" as CursorMode,
          label: labelHost.getAttribute("data-cursor-label") || "details",
          chevronOpen: false,
          magneticEl,
        };
      }

      const dragHost = el.closest('[data-cursor="drag"]') as HTMLElement | null;
      if (dragHost) {
        return { mode: "drag" as CursorMode, label: "", chevronOpen: false, magneticEl };
      }

      const chevronHost = el.closest('[data-cursor="chevron"]') as HTMLElement | null;
      if (chevronHost) {
        return {
          mode: "chevron" as CursorMode,
          label: "",
          chevronOpen: chevronHost.getAttribute("aria-expanded") === "true",
          magneticEl,
        };
      }

      const actionHost = el.closest(
        '[data-cursor="arrow"], [data-cursor="grow"], a, button, [role="button"]'
      );
      if (actionHost) {
        return { mode: "action" as CursorMode, label: "", chevronOpen: false, magneticEl };
      }

      return { mode: "idle" as CursorMode, label: "", chevronOpen: false, magneticEl };
    };

    const syncEnabled = () => {
      active = finePointer.matches && !reducedMotion.matches;
      document.documentElement.classList.toggle("has-custom-cursor", active);
      if (!active && outerRef.current) {
        outerRef.current.style.opacity = "0";
        visible = false;
      }
    };

    syncEnabled();
    applyVisual("idle", "", false);

    const onPointerMove = (event: PointerEvent) => {
      if (!active || event.pointerType === "touch") return;
      const outer = outerRef.current;
      if (!outer) return;

      const next = resolveTarget(event.target);

      // Exact Baseline zero-lag direct tracking + subtle 0.28 magnetic offset on magnetic buttons
      let px = event.clientX;
      let py = event.clientY;
      if (next.magneticEl) {
        const rect = next.magneticEl.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        px = cx + (event.clientX - cx) * 0.28;
        py = cy + (event.clientY - cy) * 0.28;
      }

      outer.style.transform = `translate(${px}px, ${py}px)`;

      if (!visible) {
        visible = true;
        outer.style.opacity = "1";
      }

      if (
        next.mode !== mode ||
        next.label !== labelText ||
        next.chevronOpen !== chevronOpen
      ) {
        mode = next.mode;
        labelText = next.label;
        chevronOpen = next.chevronOpen;
        applyVisual(mode, labelText, chevronOpen);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!active || event.pointerType === "touch") return;
      applyVisual(mode, labelText, chevronOpen, true);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!active || event.pointerType === "touch") return;
      const next = resolveTarget(event.target);
      mode = next.mode;
      labelText = next.label;
      chevronOpen = next.chevronOpen;
      applyVisual(mode, labelText, chevronOpen, false);
    };

    const onLeave = () => {
      visible = false;
      mode = "idle";
      if (outerRef.current) outerRef.current.style.opacity = "0";
      applyVisual("idle", "", false);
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
  }, []);

  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      data-testid="custom-cursor"
      style={{
        mixBlendMode: "difference",
        opacity: 0,
        willChange: "transform",
        transform: "translate(-120px, -120px)",
      }}
      className="pointer-events-none fixed top-0 left-0 z-[99999] hidden transition-opacity duration-200 md:block"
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
        {/* 1. Action Arrow-Right-Up (Exact Baseline Clip-Path Wipe) */}
        <div
          ref={arrowRef}
          data-testid="custom-cursor-arrow"
          style={{
            position: "absolute",
            clipPath:
              "polygon(-1px 50%, calc(100% + 1px) 50%, calc(100% + 1px) 50%, -1px 50%)",
            transition: "clip-path 0.45s cubic-bezier(0.19, 1, 0.22, 1)",
          }}
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 12 12"
            fill="none"
            stroke="#000000"
            strokeWidth="1.8"
            strokeLinecap="square"
          >
            <path d="M2.5 9.5L9.5 2.5" />
            <path d="M3.5 2.5H9.5V8.5" />
          </svg>
        </div>

        {/* 2. Dual < > Drag / Gallery Chevrons */}
        <div
          ref={dragRef}
          style={{
            position: "absolute",
            display: "flex",
            alignItems: "center",
            gap: "18px",
            opacity: 0,
            transition: "opacity 0.3s ease",
          }}
        >
          <svg width="7" height="11" viewBox="0 0 7 11" fill="none">
            <path
              d="M5.5 1L1 5.5L5.5 10"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <svg width="7" height="11" viewBox="0 0 7 11" fill="none">
            <path
              d="M1.5 1L6 5.5L1.5 10"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* 3. Accordion Down/Up Chevron (Baseline scale 0.7) */}
        <div
          ref={chevronRef}
          data-testid="custom-cursor-chevron"
          style={{
            position: "absolute",
            opacity: 0,
            transition:
              "opacity 0.3s, transform 0.35s cubic-bezier(0.165, 0.84, 0.44, 1)",
            transform: "rotate(0deg)",
          }}
        >
          <svg width="11" height="7" viewBox="0 0 11 7" fill="none">
            <path
              d="M1 1L5.5 6L10 1"
              stroke="black"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* 4. Contextual Text Label ("details" / "open" / "view") */}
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
    </div>
  );
}
