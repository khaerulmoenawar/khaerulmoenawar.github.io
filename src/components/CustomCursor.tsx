"use client";

import { useEffect, useRef } from "react";

const IDLE_SCALE = 8 / 42; // 0.19047619 -> crisp 8px dot inside 42x42px circle

type CursorMode = "idle" | "action" | "chevron" | "drag" | "label";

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

    let curX = -120;
    let curY = -120;
    let targetX = -120;
    let targetY = -120;
    let lastClientX = -120;
    let lastClientY = -120;
    let rafId = 0;
    let scrollSyncRaf = 0;
    let lastTs = 0;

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

      arrow.style.clipPath =
        nextMode === "action"
          ? "polygon(-1px -1px, calc(100% + 1px) -1px, calc(100% + 1px) calc(100% + 1px), -1px calc(100% + 1px))"
          : "polygon(-1px 50%, calc(100% + 1px) 50%, calc(100% + 1px) 50%, -1px 50%)";

      drag.style.opacity = nextMode === "drag" ? "1" : "0";

      chevron.style.opacity = nextMode === "chevron" ? "1" : "0";
      chevron.style.transform = nextChevronOpen ? "rotate(180deg)" : "rotate(0deg)";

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

    const syncUnderPointer = () => {
      scrollSyncRaf = 0;
      if (!active || !visible || lastClientX < 0 || lastClientY < 0) return;
      const under = document.elementFromPoint(lastClientX, lastClientY);
      const next = resolveTarget(under);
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

    const schedulePointerSync = () => {
      if (!active || !visible || scrollSyncRaf) return;
      scrollSyncRaf = window.requestAnimationFrame(syncUnderPointer);
    };

    const tickLerp = (ts: number) => {
      const outer = outerRef.current;
      if (!outer || !active) {
        rafId = 0;
        return;
      }

      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
      lastTs = ts;

      const alpha = 1 - Math.exp(-28 * dt);
      curX += (targetX - curX) * alpha;
      curY += (targetY - curY) * alpha;

      const dx = targetX - curX;
      const dy = targetY - curY;

      if (Math.hypot(dx, dy) < 0.15) {
        curX = targetX;
        curY = targetY;
        outer.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
        rafId = 0;
        lastTs = 0;
        return;
      }

      outer.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
      rafId = window.requestAnimationFrame(tickLerp);
    };

    const syncEnabled = () => {
      active = finePointer.matches && !reducedMotion.matches;
      document.documentElement.classList.toggle("has-custom-cursor", active);
      if (!active && outerRef.current) {
        outerRef.current.style.opacity = "0";
        visible = false;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    };

    syncEnabled();
    applyVisual("idle", "", false);

    const onPointerMove = (event: PointerEvent) => {
      if (!active || event.pointerType === "touch") return;
      const outer = outerRef.current;
      if (!outer) return;

      lastClientX = event.clientX;
      lastClientY = event.clientY;

      const next = resolveTarget(event.target);

      let px = event.clientX;
      let py = event.clientY;
      if (next.magneticEl) {
        const rect = next.magneticEl.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        px = cx + (event.clientX - cx) * 0.28;
        py = cy + (event.clientY - cy) * 0.28;
      }

      targetX = px;
      targetY = py;

      if (!visible) {
        visible = true;
        curX = px;
        curY = py;
        outer.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
        outer.style.opacity = "1";
      } else if (!rafId) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tickLerp);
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
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      const next = resolveTarget(event.target);
      mode = next.mode;
      labelText = next.label;
      chevronOpen = next.chevronOpen;
      applyVisual(mode, labelText, chevronOpen, false);
      schedulePointerSync();
    };

    const onLeave = () => {
      visible = false;
      mode = "idle";
      labelText = "";
      chevronOpen = false;
      if (outerRef.current) outerRef.current.style.opacity = "0";
      applyVisual("idle", "", false);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("scroll", schedulePointerSync, { passive: true });
    document.addEventListener("mouseleave", onLeave, { passive: true });
    window.addEventListener("blur", onLeave);
    finePointer.addEventListener("change", syncEnabled);
    reducedMotion.addEventListener("change", syncEnabled);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("scroll", schedulePointerSync);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      finePointer.removeEventListener("change", syncEnabled);
      reducedMotion.removeEventListener("change", syncEnabled);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (scrollSyncRaf) window.cancelAnimationFrame(scrollSyncRaf);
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
        transform: "translate3d(-120px, -120px, 0)",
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
