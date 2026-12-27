"use client";

import { useEffect, useRef, useState } from "react";

const CHARSET = " .:-=+*#%@0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ/[]";
const LEXICON =
  "IO PSYCHOLOGY · PAYROLL · HRIS · BPJS RECONCILIATION · ASSESSMENT · ELOQUENTIA · LUCENTIA · EVIDENTIA · KHAERUL MOENAWAR · ";

const VERT_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aQuad;
layout(location = 1) in vec4 aCell;     // col, row, maskVal, phase
layout(location = 2) in vec2 aGlyph;    // glyphIndex, alpha

uniform vec2 uGrid;
uniform float uAtlasCount;
uniform float uProgress;

out vec2 vUv;
out float vMask;
out float vAlpha;
out float vBlue;

void main() {
  vec2 cellSize = 2.0 / uGrid;
  vec2 center = vec2(
    -1.0 + (aCell.x + 0.5) * cellSize.x,
     1.0 - (aCell.y + 0.5) * cellSize.y
  );

  float lockWave = smoothstep(0.55, 0.92, uProgress);
  float scale = mix(0.84, 0.98, aCell.z * lockWave);
  vec2 pos = center + aQuad * cellSize * 0.5 * scale;

  gl_Position = vec4(pos, 0.0, 1.0);

  vec2 uvLocal = aQuad * 0.5 + 0.5;
  uvLocal.y = 1.0 - uvLocal.y;

  float u0 = aGlyph.x / uAtlasCount;
  float u1 = (aGlyph.x + 1.0) / uAtlasCount;
  vUv = vec2(mix(u0, u1, uvLocal.x), uvLocal.y);
  vMask = aCell.z;
  vAlpha = aGlyph.y;

  // Diagonal electric blue #1358e1 wave sweeping across wall into KM lock
  float diag = (aCell.x / uGrid.x) * 0.65 + (aCell.y / uGrid.y) * 0.35;
  vBlue = smoothstep(diag * 0.38 + 0.38, diag * 0.38 + 0.72, uProgress);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;

in vec2 vUv;
in float vMask;
in float vAlpha;
in float vBlue;

out vec4 outColor;

void main() {
  float glyphAlpha = texture(uAtlas, vUv).a;
  float finalAlpha = glyphAlpha * vAlpha;
  if (finalAlpha < 0.02) discard;

  vec3 inkDark = vec3(0.075, 0.075, 0.075);   // #131313
  vec3 electric = vec3(0.0745, 0.345, 0.882); // #1358e1

  vec3 col = mix(inkDark, electric, clamp(vBlue + vMask * 0.22 * vBlue, 0.0, 1.0));
  outColor = vec4(col * finalAlpha, finalAlpha);
}
`;

function buildKmMask(cols: number, rows: number): Float32Array {
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = 512;
  maskCanvas.height = 288;
  const ctx = maskCanvas.getContext("2d");
  const out = new Float32Array(cols * rows);
  if (!ctx) return out;

  ctx.clearRect(0, 0, 512, 288);
  ctx.fillStyle = "#ffffff";

  ctx.save();
  ctx.translate(48, 22);
  ctx.scale(6.5, 4.15);

  // Bold Swiss K
  ctx.beginPath();
  ctx.moveTo(6, 8);
  ctx.lineTo(13, 8);
  ctx.lineTo(13, 24);
  ctx.lineTo(24.5, 8);
  ctx.lineTo(32.5, 8);
  ctx.lineTo(19, 26.5);
  ctx.lineTo(33, 47);
  ctx.lineTo(24.5, 47);
  ctx.lineTo(13, 29.8);
  ctx.lineTo(13, 47);
  ctx.lineTo(6, 47);
  ctx.closePath();
  ctx.fill();

  // Bold Swiss M
  ctx.beginPath();
  ctx.moveTo(35.5, 8);
  ctx.lineTo(43.2, 8);
  ctx.lineTo(48.8, 28);
  ctx.lineTo(54.4, 8);
  ctx.lineTo(62, 8);
  ctx.lineTo(62, 47);
  ctx.lineTo(55.4, 47);
  ctx.lineTo(55.4, 21.5);
  ctx.lineTo(50.6, 38);
  ctx.lineTo(47, 38);
  ctx.lineTo(42.2, 21.5);
  ctx.lineTo(42.2, 47);
  ctx.lineTo(35.5, 47);
  ctx.closePath();
  ctx.fill();

  // Signature architectural baseline underline bar
  ctx.fillRect(6, 51, 56, 4.5);
  ctx.restore();

  const pixels = ctx.getImageData(0, 0, 512, 288).data;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let acc = 0;
      for (let sy = 0; sy < 2; sy++) {
        for (let sx = 0; sx < 2; sx++) {
          const px = Math.min(511, Math.floor(((c + (sx + 0.5) * 0.5) / cols) * 512));
          const py = Math.min(287, Math.floor(((r + (sy + 0.5) * 0.5) / rows) * 288));
          acc += pixels[(py * 512 + px) * 4 + 3] / 255;
        }
      }
      out[r * cols + c] = acc * 0.25;
    }
  }

  return out;
}

function buildGlyphAtlasCanvas(): HTMLCanvasElement {
  const tile = 48;
  const atlas = document.createElement("canvas");
  atlas.width = CHARSET.length * tile;
  atlas.height = tile;
  const ctx = atlas.getContext("2d");
  if (!ctx) return atlas;

  ctx.clearRect(0, 0, atlas.width, atlas.height);
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 32px "DM Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < CHARSET.length; i++) {
    ctx.fillText(CHARSET[i], i * tile + tile * 0.5, tile * 0.52);
  }
  return atlas;
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * 1:1 Baseline Standout Scramble Sequence adapted to KM:
 * Act 1 (0.00-0.22): Pure white stage with Baseline's centered electric-blue typographic prelude ("So let's build clarity.")
 * Act 2 (0.18-0.64): High-density WebGL2 instanced ASCII scramble wall + 160px soft white top-fade protecting Header legibility
 * Act 3 (0.60-1.00): #1358e1 electric blue sweep dissolving non-monogram cells into a crisp bold "KM" monogram
 */
export function ScrambleWallKM() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const preludeRef = useRef<HTMLDivElement>(null);
  const [rendererMode, setRendererMode] = useState<"webgl2" | "canvas2d">("webgl2");

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let isVisible = false;
    let rafId = 0;
    let cols = window.innerWidth < 768 ? 34 : 70;
    let rows = window.innerWidth < 768 ? 38 : 35;

    let mask = buildKmMask(cols, rows);
    let cellCount = cols * rows;
    let phases = new Float32Array(cellCount);
    let baseChars = new Uint8Array(cellCount);
    let glyphData = new Float32Array(cellCount * 2);

    const initCellArrays = () => {
      cols = window.innerWidth < 768 ? 34 : 70;
      rows = window.innerWidth < 768 ? 38 : 35;
      mask = buildKmMask(cols, rows);
      cellCount = cols * rows;
      phases = new Float32Array(cellCount);
      baseChars = new Uint8Array(cellCount);
      glyphData = new Float32Array(cellCount * 2);

      for (let i = 0; i < cellCount; i++) {
        phases[i] = (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1;
        const ch = LEXICON[i % LEXICON.length];
        const idx = CHARSET.indexOf(ch);
        baseChars[i] = idx >= 0 ? idx : 1;
      }
    };

    initCellArrays();

    const getProgress = () => {
      if (prefersReduced) return 0.92;
      const rect = section.getBoundingClientRect();
      const total = Math.max(1, section.offsetHeight - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / total));
    };

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });

    let useWebGL = false;
    let program: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let cellBuf: WebGLBuffer | null = null;
    let glyphBuf: WebGLBuffer | null = null;
    let uGridLoc: WebGLUniformLocation | null = null;
    let uAtlasCountLoc: WebGLUniformLocation | null = null;
    let uProgressLoc: WebGLUniformLocation | null = null;
    let tex: WebGLTexture | null = null;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (vs && fs) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            useWebGL = true;
          }
        }
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
    }

    const setupWebGLBuffers = () => {
      if (!gl || !program) return;
      if (vao) gl.deleteVertexArray(vao);
      if (cellBuf) gl.deleteBuffer(cellBuf);
      if (glyphBuf) gl.deleteBuffer(glyphBuf);

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      const quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      const staticCells = new Float32Array(cellCount * 4);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          staticCells[i * 4 + 0] = c;
          staticCells[i * 4 + 1] = r;
          staticCells[i * 4 + 2] = mask[i];
          staticCells[i * 4 + 3] = phases[i];
        }
      }

      cellBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, cellBuf);
      gl.bufferData(gl.ARRAY_BUFFER, staticCells, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(1, 1);

      glyphBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, glyphBuf);
      gl.bufferData(gl.ARRAY_BUFFER, glyphData, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(2, 1);

      gl.bindVertexArray(null);
    };

    if (useWebGL && gl && program) {
      const atlasCanvas = buildGlyphAtlasCanvas();
      tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);

      uGridLoc = gl.getUniformLocation(program, "uGrid");
      uAtlasCountLoc = gl.getUniformLocation(program, "uAtlasCount");
      uProgressLoc = gl.getUniformLocation(program, "uProgress");
      gl.useProgram(program);
      gl.uniform1i(gl.getUniformLocation(program, "uAtlas"), 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      setupWebGLBuffers();
    } else {
      window.setTimeout(() => setRendererMode("canvas2d"), 0);
    }

    const ctx2d = useWebGL ? null : canvas.getContext("2d");

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));

      const nextCols = window.innerWidth < 768 ? 34 : 70;
      if (nextCols !== cols) {
        initCellArrays();
        if (useWebGL) setupWebGLBuffers();
      }
      if (useWebGL && gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });

    const renderFrame = (nowMs: number) => {
      const progress = getProgress();
      const tStep = Math.floor(nowMs / 75);
      const len = CHARSET.length;

      // Act 1: Centered Baseline blue prelude fades smoothly as glyph field activates
      if (preludeRef.current) {
        const preludeOpacity = Math.max(0, 1 - Math.max(0, (progress - 0.14) / 0.14));
        preludeRef.current.style.opacity = preludeOpacity.toFixed(3);
      }

      // Glyph field enters gently after Act 1 prelude (0.14 -> 0.30)
      const wallFadeIn = Math.min(1, Math.max(0, (progress - 0.12) / 0.16));

      for (let i = 0; i < cellCount; i++) {
        const m = mask[i];
        const ph = phases[i];
        const dissolveThreshold = 0.44 + ph * 0.32;
        let alpha: number;
        let glyphIdx: number;

        if (m > 0.25) {
          alpha = wallFadeIn * (0.45 + progress * 0.55);
          if (progress > 0.74) {
            const lockedChars = m > 0.75 ? [8, 9, 30, 32] : [5, 6, 7, 10];
            glyphIdx = lockedChars[(i + Math.floor(nowMs / 420)) % lockedChars.length];
          } else if (progress > 0.24) {
            glyphIdx = ((baseChars[i] + tStep + Math.floor(ph * 29)) % (len - 1)) + 1;
          } else {
            glyphIdx = baseChars[i];
          }
        } else {
          const fadeOut = Math.max(
            0,
            1 - Math.max(0, (progress - dissolveThreshold) / 0.22)
          );
          alpha = wallFadeIn * fadeOut * 0.45;
          if (progress > 0.2 && fadeOut > 0.02) {
            glyphIdx = ((baseChars[i] + tStep + Math.floor(ph * 17)) % (len - 1)) + 1;
          } else {
            glyphIdx = baseChars[i];
          }
        }

        glyphData[i * 2 + 0] = glyphIdx;
        glyphData[i * 2 + 1] = alpha;
      }

      if (useWebGL && gl && program && vao && glyphBuf) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.uniform2f(uGridLoc, cols, rows);
        gl.uniform1f(uAtlasCountLoc, len);
        gl.uniform1f(uProgressLoc, progress);

        gl.bindBuffer(gl.ARRAY_BUFFER, glyphBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, glyphData);

        gl.bindVertexArray(vao);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, cellCount);
      } else if (ctx2d) {
        const w = canvas.width;
        const h = canvas.height;
        ctx2d.clearRect(0, 0, w, h);
        const cw = w / cols;
        const ch = h / rows;
        const fontPx = Math.max(10, Math.floor(Math.min(cw, ch) * 0.85));
        ctx2d.font = `700 ${fontPx}px "DM Mono", ui-monospace, monospace`;
        ctx2d.textAlign = "center";
        ctx2d.textBaseline = "middle";

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            const alpha = glyphData[i * 2 + 1];
            if (alpha < 0.02) continue;
            const gIdx = glyphData[i * 2 + 0];
            const m = mask[i];
            const blueMix = Math.min(1, Math.max(0, (progress - 0.35) * 1.9 + m * 0.2));
            const red = 19;
            const green = Math.round(19 + (88 - 19) * blueMix);
            const blue = Math.round(19 + (225 - 19) * blueMix);
            ctx2d.fillStyle = `rgba(${red},${green},${blue},${alpha.toFixed(3)})`;
            ctx2d.fillText(CHARSET[gIdx] || "#", (c + 0.5) * cw, (r + 0.5) * ch);
          }
        }
      }
    };

    const loop = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      renderFrame(now);
      rafId = window.requestAnimationFrame(loop);
    };

    const onScrollSync = () => {
      if (isVisible) renderFrame(performance.now());
    };
    window.addEventListener("scroll", onScrollSync, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        isVisible = visible;
        if (visible && !rafId) {
          renderFrame(performance.now());
          rafId = window.requestAnimationFrame(loop);
        } else if (!visible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: "120px 0px" }
    );

    observer.observe(section);
    renderFrame(performance.now());

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("scroll", onScrollSync);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (gl) {
        if (tex) gl.deleteTexture(tex);
        if (vao) gl.deleteVertexArray(vao);
        if (cellBuf) gl.deleteBuffer(cellBuf);
        if (glyphBuf) gl.deleteBuffer(glyphBuf);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="standout"
      data-testid="scramble-wall"
      data-renderer={rendererMode}
      aria-label="KM monogram scramble wall"
      className="relative z-[2] h-[270vh] w-full bg-white md:h-[360vh]"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-end overflow-hidden bg-white px-[17px] pb-[28px] md:px-[26px]">
        {/* Full-bleed WebGL2 / Canvas 2D Glyph Atlas Wall */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          data-testid="scramble-canvas"
          className="absolute inset-0 h-full w-full"
        />

        {/* Baseline Exact 160px Soft White Top-Fade Protecting Fixed mix-blend-difference Header */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 left-0 z-[5] h-[160px] bg-gradient-to-b from-white via-white/85 to-transparent"
        />

        {/* Act 1: Baseline's Iconic Centered Electric-Blue Prelude (ref-desktop-70.png) */}
        <div
          ref={preludeRef}
          className="pointer-events-none absolute inset-0 z-[6] flex items-center justify-center px-6 text-center"
        >
          <p className="text-[clamp(1.65rem,2.6vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.04em] text-[#131313]">
            <span className="text-[#1358e1]">So let’s build</span> lasting clarity.
          </p>
        </div>

        <div className="sr-only">
          Coherence across Industrial &amp; Organizational Psychology, HR Operations,
          and Visual Communication — Khaerul Moenawar (KM).
        </div>

        {/* Clean Bottom Architectural Caption */}
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 border-t border-black/10 bg-white/92 pt-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] tracking-[0.06em] text-[#1358e1] uppercase">
              06 / Coherence Signal · KM Monogram
            </span>
            <p className="font-tight text-[clamp(1.25rem,2.2vw,2rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-black">
              Not louder. Just unmistakable clarity.
            </p>
          </div>
          <span className="font-mono text-[11px] tracking-[0.05em] text-black/55 uppercase">
            People · Systems · Visual Form
          </span>
        </div>
      </div>
    </section>
  );
}
