"use client";

import { useEffect, useRef } from "react";

/**
 * Generates a 1024x1024 procedural Canvas 2D monochrome film grain buffer ONCE
 * on mount (alpha 6) and binds it as a static PNG dataURL background so zero
 * per-frame canvas redraws happen on integrated GPUs.
 */
export function FilmGrain() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    // Fast deterministic LCG noise for crisp subtle film grain (alpha = 6)
    let seed = 133791;
    for (let i = 0; i < data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const v = (seed >>> 24) & 255;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 6;
    }

    ctx.putImageData(imageData, 0, 0);
    const url = canvas.toDataURL("image/png");
    el.style.backgroundImage = `url(${url})`;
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
