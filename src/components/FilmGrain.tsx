"use client";

import { useEffect, useRef } from "react";

/**
 * Matches Baseline.agency's exact 1024x1024 Canvas 2D film grain buffer (alpha = 5),
 * deferred via requestIdleCallback so initial paint is untouched, then cached into a
 * static dataURL background with CSS step-end jump (zero per-frame canvas redraws).
 */
export function FilmGrain() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    const generate = () => {
      const size = 1024;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const imageData = ctx.createImageData(size, size);
      const data = imageData.data;

      let seed = 133791;
      for (let i = 0; i < data.length; i += 4) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const v = (seed >>> 24) & 255;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 5;
      }

      ctx.putImageData(imageData, 0, 0);
      el.style.backgroundImage = `url(${canvas.toDataURL("image/png")})`;
    };

    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(generate, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = globalThis.setTimeout(generate, 120);
    return () => globalThis.clearTimeout(timer);
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      data-testid="film-grain"
      className="film-grain-layer"
    />
  );
}
