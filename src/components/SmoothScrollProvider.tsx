"use client";

import { useEffect, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __kmLenis?: Lenis;
  }
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });

      window.__kmLenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);

      tick = (time: number) => {
        lenis?.raf(time * 1000);
      };

      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const handleRefresh = () => {
      ScrollTrigger.refresh();
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(handleRefresh);
    }

    window.addEventListener("load", handleRefresh);

    let resizeTimer: number | undefined;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(handleRefresh, 180);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    // Smooth anchor links through Lenis
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const link = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const dest = document.querySelector(hash);
      if (!dest) return;

      event.preventDefault();
      if (lenis) {
        lenis.scrollTo(dest as HTMLElement, { offset: 0, duration: 1.1 });
      } else {
        dest.scrollIntoView({ behavior: "auto" });
      }
    };

    document.addEventListener("click", handleAnchorClick);

    const initRefresh = window.setTimeout(handleRefresh, 300);

    return () => {
      window.clearTimeout(initRefresh);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("load", handleRefresh);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("click", handleAnchorClick);
      if (tick) {
        gsap.ticker.remove(tick);
      }
      if (lenis) {
        lenis.destroy();
        delete window.__kmLenis;
      }
    };
  }, []);

  return <>{children}</>;
}
