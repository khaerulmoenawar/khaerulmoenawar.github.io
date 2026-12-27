/**
 * Original WebGL2 Instanced Glyph-Atlas Scramble Wall Renderer
 * (with graceful Canvas 2D fallback & prefers-reduced-motion support)
 *
 * 4-Phase Scroll Choreography:
 *   0.00 -> 0.22 : Center anchor sentence reveals & shifts into electric cobalt (#1358e1)
 *   0.18 -> 0.46 : 5 editorial philosophy columns materialize cleanly around the anchor
 *   0.46 -> 0.72 : Deterministic per-glyph ASCII scramble wavefront with cobalt sparks
 *   0.70 -> 1.00 : Full-bleed architectural ASCII halftone silhouette sampled from ARCH.webp
 */
(() => {
  'use strict';

  const ASCII_RAMP = ' .,:;-=+*#%@';
  const CELL_PX = 64;
  const ATLAS_COLS = 16;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function buildGlyphAtlas(chars, fontFamily) {
    const unique = [];
    const map = new Map();
    const add = ch => {
      if (!map.has(ch)) {
        map.set(ch, unique.length);
        unique.push(ch);
      }
    };
    for (const ch of ASCII_RAMP) add(ch);
    for (const ch of chars) {
      if (ch !== '\n' && ch !== '\r') add(ch);
    }

    const rows = Math.ceil(unique.length / ATLAS_COLS);
    const canvas = document.createElement('canvas');
    canvas.width = ATLAS_COLS * CELL_PX;
    canvas.height = rows * CELL_PX;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    unique.forEach((ch, idx) => {
      const col = idx % ATLAS_COLS;
      const row = Math.floor(idx / ATLAS_COLS);
      const isAscii = idx < ASCII_RAMP.length;
      ctx.font = isAscii
        ? `500 40px "DM Mono", monospace`
        : `500 42px ${fontFamily}`;
      ctx.fillText(ch, col * CELL_PX + CELL_PX * 0.5, row * CELL_PX + CELL_PX * 0.52);
    });

    return { canvas, map, glyphs: unique, cols: ATLAS_COLS, rows, count: unique.length };
  }

  function wrapLines(ctx, text, maxWidth) {
    const paragraphs = text.split('\n');
    const lines = [];
    paragraphs.forEach(para => {
      if (!para.trim()) {
        lines.push('');
        return;
      }
      const words = para.split(/\s+/);
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
    });
    return lines;
  }

  function hash2(a, b) {
    const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
    return h - Math.floor(h);
  }

  function buildSceneInstances(width, height, columns, anchorLine, glyphMap, fontFamily) {
    const desktop = width > 860;
    const edge = desktop ? clamp(14.5 + width * 0.00665, 17, 26) : 16;
    const topPad = desktop ? 156 : 86;
    const colCount = desktop ? columns.length : 2;
    const colGap = desktop ? 24 : 16;
    const colW = (width - edge * 2 - colGap * (colCount - 1)) / colCount;

    const measureCanvas = document.createElement('canvas');
    const mctx = measureCanvas.getContext('2d');

    const bodySize = desktop ? clamp(width * 0.0087, 11.5, 13.2) : 11.5;
    const lineH = bodySize * 1.54;
    const anchorSize = desktop ? clamp(width * 0.022, 24, 34) : clamp(width * 0.056, 20, 26);

    const anchorCenterY = height * 0.52;
    const haloTop = anchorCenterY - anchorSize * 1.6;
    const haloBot = anchorCenterY + anchorSize * 1.6;

    // Interleaved float buffer per instance (8 floats):
    // [x, y, size, glyphIdx, layer(0=halftone,1=colText,2=anchor), hash, frac, extra]
    const raw = [];
    const pushInst = (x, y, size, glyphIdx, layer, h, frac, extra) => {
      raw.push(x, y, size, glyphIdx, layer, h, frac, extra);
    };

    // 1. Layer 0: Full-bleed architectural halftone ASCII grid
    const cellW = desktop ? clamp(Math.round(width / 96), 13, 18) : 12;
    const cellH = Math.round(cellW * 1.28);
    const gridCols = Math.ceil(width / cellW);
    const gridRows = Math.ceil(height / cellH);
    for (let r = 0; r < gridRows; r++) {
      const cy = r * cellH + cellH * 0.5;
      for (let c = 0; c < gridCols; c++) {
        const cx = c * cellW + cellW * 0.5;
        const h = hash2(c + 3.1, r + 7.7);
        pushInst(cx, cy, cellH * 1.05, 0, 0, h, c / Math.max(1, gridCols - 1), r / Math.max(1, gridRows - 1));
      }
    }

    // 2. Layer 1: 5-column proportional editorial philosophy text
    mctx.font = `500 ${bodySize}px ${fontFamily}`;
    const bodyGlyphQuad = bodySize * 1.52;
    for (let ci = 0; ci < colCount; ci++) {
      const xStart = edge + ci * (colW + colGap);
      const lines = wrapLines(mctx, columns[ci] || '', colW);
      let y = topPad;
      for (let li = 0; li < lines.length; li++) {
        const line = lines[li];
        // Leave clean architectural breathing band around centered cobalt anchor sentence
        if (y + lineH > haloTop && y < haloBot) {
          y = haloBot + lineH * 0.45;
        }
        if (y > height - 24) break;
        let x = xStart;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          const adv = mctx.measureText(ch).width;
          if (ch !== ' ') {
            const gIdx = glyphMap.get(ch);
            if (gIdx !== undefined) {
              const h = hash2(ci * 97 + li * 13 + i, i * 19 + ci * 31);
              pushInst(x + adv * 0.5, y + bodySize * 0.5, bodyGlyphQuad, gIdx, 1, h, ci / Math.max(1, colCount - 1), 0);
            }
          }
          x += adv;
        }
        y += lineH;
      }
    }

    // 3. Layer 2: Centered anchor sentence ("So let's work with intention.")
    mctx.font = `600 ${anchorSize}px ${fontFamily}`;
    const totalAnchorW = mctx.measureText(anchorLine).width;
    let ax = (width - totalAnchorW) * 0.5;
    const anchorQuad = anchorSize * 1.52;
    const anchorChars = [...anchorLine];
    const anchorLen = Math.max(1, anchorChars.length - 1);
    anchorChars.forEach((ch, idx) => {
      const adv = mctx.measureText(ch).width;
      if (ch !== ' ') {
        const gIdx = glyphMap.get(ch);
        if (gIdx !== undefined) {
          const h = hash2(idx * 43 + 5, 991);
          pushInst(ax + adv * 0.5, anchorCenterY, anchorQuad, gIdx, 2, h, idx / anchorLen, 0);
        }
      }
      ax += adv;
    });

    return {
      data: new Float32Array(raw),
      count: raw.length / 8,
      cellW,
      cellH
    };
  }

  const VERT_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec2 a_quad;
layout(location = 1) in vec4 a_posSizeGlyph; // x, y, size, glyphIdx
layout(location = 2) in vec4 a_meta;         // layer, hash, frac, extra

uniform vec2 u_res;
uniform vec2 u_atlasGrid;
uniform float u_progress;
uniform float u_enter;
uniform float u_asciiCount;
uniform sampler2D u_photo;
uniform vec4 u_cover; // sx, sy, ox, oy for aspect-cover photo UV

out vec2 v_uv;
out vec4 v_color;
flat out float v_glyph;

const vec3 INK_BLACK = vec3(0.05, 0.05, 0.05);
const vec3 INK_SOFT  = vec3(0.10, 0.10, 0.10);
const vec3 INK_BLUE  = vec3(0.0745, 0.3451, 0.8824); // #1358e1

float sstep(float e0, float e1, float x) {
  float t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

void main() {
  vec2 center = a_posSizeGlyph.xy;
  float size = a_posSizeGlyph.z;
  float glyph = a_posSizeGlyph.w;
  float layer = a_meta.x;
  float hash = a_meta.y;
  float frac = a_meta.z;

  float alpha = 0.0;
  vec3 color = INK_BLACK;
  float outGlyph = glyph;

  if (layer > 1.5) {
    // Layer 2: Centered Anchor Sentence
    float rev = sstep(frac * 0.55, frac * 0.55 + 0.32, u_enter);
    float fadeOut = 1.0 - sstep(0.68, 0.86, u_progress);
    float blueMix = sstep(0.45, 0.85, u_enter);
    center.y += (1.0 - rev) * 14.0;
    alpha = rev * fadeOut;
    color = mix(INK_BLACK, INK_BLUE, blueMix);

    // Subtle scramble of anchor as halftone takes over
    float sc = sstep(0.58, 0.82, u_progress);
    if (sc > hash * 0.9 && sc > 0.05) {
      float idx = floor(mod(hash * 29.0 + floor(u_progress * 18.0), u_asciiCount - 1.0)) + 1.0;
      outGlyph = idx;
    }
  } else if (layer > 0.5) {
    // Layer 1: 5 Editorial Philosophy Columns
    float colIn = sstep(0.14 + frac * 0.08, 0.36 + frac * 0.08, u_progress);
    float colOut = 1.0 - sstep(0.64, 0.84, u_progress);
    alpha = colIn * colOut * 0.46;
    color = INK_SOFT;

    // Scramble wavefront (0.44 -> 0.72)
    float wave = sstep(0.42, 0.74, u_progress);
    if (wave > hash) {
      float spark = 1.0 - sstep(0.0, 0.14, abs(wave - hash));
      float stepSeed = floor(u_progress * 16.0);
      float aIdx = floor(mod(hash * 41.0 + stepSeed, u_asciiCount - 1.0)) + 1.0;
      outGlyph = aIdx;
      color = mix(INK_BLACK, INK_BLUE, spark * 0.92);
      alpha = colIn * colOut * (0.52 + spark * 0.36);
    }
  } else {
    // Layer 0: Full-bleed Architectural Halftone ASCII Silhouette (ARCH.webp)
    float reveal = sstep(0.54 + hash * 0.16, 0.78 + hash * 0.16, u_progress);
    if (reveal > 0.005) {
      vec2 screenUv = center / u_res;
      vec2 photoUv = screenUv * u_cover.xy + u_cover.zw;
      vec3 texel = texture(u_photo, clamp(photoUv, 0.001, 0.999)).rgb;

      float lum = dot(texel, vec3(0.299, 0.587, 0.114));
      float maxC = max(texel.r, max(texel.g, texel.b));
      float minC = min(texel.r, min(texel.g, texel.b));
      float chroma = maxC - minC;

      // Sculptural architectural tone mapping for nocturnal ARCH.webp on white paper:
      // Illuminated tower structure & windows carry strong ink + cobalt #1358e1;
      // deep night sky & edges fall back to airy delicate marks so the building stands out crisply.
      float towerSignal = smoothstep(0.09, 0.48, lum);
      float windowGlow  = smoothstep(0.07, 0.24, chroma) * smoothstep(0.10, 0.42, lum);
      float skyGrain    = (1.0 - towerSignal) * smoothstep(0.02, 0.11, lum) * 0.34;
      float density     = clamp(towerSignal * 0.88 + windowGlow * 0.35 + skyGrain, 0.0, 1.0);

      // Gentle radial + top header breathing fade so fixed desktop nav remains razor-legible
      float topFade = smoothstep(0.11, 0.22, screenUv.y);
      float edgeFade = smoothstep(0.0, 0.06, screenUv.x) * smoothstep(0.0, 0.06, 1.0 - screenUv.x);
      float spatialMask = mix(0.28, 1.0, topFade) * mix(0.45, 1.0, edgeFade);

      float rampIdx = floor(density * (u_asciiCount - 1.0) + 0.5);
      outGlyph = clamp(rampIdx, 0.0, u_asciiCount - 1.0);

      // Blend crisp obsidian architectural mass with electric cobalt (#1358e1) lit facades/windows
      float blueStrength = clamp(windowGlow * 1.25 + smoothstep(0.32, 0.62, lum) * 0.55, 0.0, 1.0);
      color = mix(INK_BLACK, INK_BLUE, blueStrength);

      float inkAlpha = (0.14 + density * 0.78) * spatialMask;
      alpha = reveal * clamp(inkAlpha, 0.0, 0.94);
    }
  }

  if (alpha <= 0.004 || outGlyph < 0.5 && layer < 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    v_uv = vec2(0.0);
    v_color = vec4(0.0);
    v_glyph = 0.0;
    return;
  }

  vec2 posPx = center + a_quad * size;
  vec2 clip = (posPx / u_res) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);

  vec2 cellUv = a_quad + 0.5;
  float gCol = mod(outGlyph, u_atlasGrid.x);
  float gRow = floor(outGlyph / u_atlasGrid.x);
  v_uv = (vec2(gCol, gRow) + cellUv) / u_atlasGrid;
  v_color = vec4(color, alpha);
  v_glyph = outGlyph;
}
`;

  const FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D u_atlas;

in vec2 v_uv;
in vec4 v_color;
flat in float v_glyph;

out vec4 fragColor;

void main() {
  float mask = texture(u_atlas, v_uv).a;
  float a = mask * v_color.a;
  if (a < 0.01) discard;
  fragColor = vec4(v_color.rgb, a);
}
`;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function computeCover(viewW, viewH, imgW, imgH) {
    if (!imgW || !imgH) return [1, 1, 0, 0];
    const viewRatio = viewW / viewH;
    const imgRatio = imgW / imgH;
    if (viewRatio > imgRatio) {
      const sy = imgRatio / viewRatio;
      return [1, sy, 0, (1 - sy) * 0.5];
    }
    const sx = viewRatio / imgRatio;
    return [sx, 1, (1 - sx) * 0.5, 0];
  }

  function createWebGLScramble(canvas, opts) {
    const { columns, anchorLine, photoSrc, reducedMotion } = opts;
    const fontFamily = '"Inter", ui-sans-serif, system-ui, sans-serif';
    const allChars = `${anchorLine}\n${columns.join('\n')}`;

    let atlas = null;
    let scene = null;
    let gl = null;
    let ctx2d = null;
    let mode = 'none';
    let prog = null;
    let vao = null;
    let instBuf = null;
    let atlasTex = null;
    let photoTex = null;
    let photoPixels = null;
    let photoW = 0;
    let photoH = 0;
    let uniforms = {};
    let viewW = 1;
    let viewH = 1;
    let dpr = 1;
    let lastProgress = -1;
    let lastEnter = -1;
    let disposed = false;

    const photoImg = new Image();
    photoImg.decoding = 'async';

    const initWebGL = () => {
      try {
        gl = canvas.getContext('webgl2', {
          alpha: false,
          antialias: true,
          depth: false,
          stencil: false,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: true
        });
      } catch (_) {
        gl = null;
      }
      if (!gl) return false;

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return false;

      prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

      uniforms = {
        res: gl.getUniformLocation(prog, 'u_res'),
        atlasGrid: gl.getUniformLocation(prog, 'u_atlasGrid'),
        progress: gl.getUniformLocation(prog, 'u_progress'),
        enter: gl.getUniformLocation(prog, 'u_enter'),
        asciiCount: gl.getUniformLocation(prog, 'u_asciiCount'),
        atlas: gl.getUniformLocation(prog, 'u_atlas'),
        photo: gl.getUniformLocation(prog, 'u_photo'),
        cover: gl.getUniformLocation(prog, 'u_cover')
      };

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      const quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5]),
        gl.STATIC_DRAW
      );
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      instBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0);
      gl.vertexAttribDivisor(1, 1);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
      gl.vertexAttribDivisor(2, 1);
      gl.bindVertexArray(null);

      // Upload glyph atlas texture
      atlasTex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);

      // Placeholder 1x1 dark texture until ARCH.webp finishes decoding
      photoTex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, photoTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE,
        new Uint8Array([36, 36, 40, 255])
      );

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      mode = 'webgl2';
      return true;
    };

    const uploadPhoto = () => {
      if (!photoImg.naturalWidth) return;
      photoW = photoImg.naturalWidth;
      photoH = photoImg.naturalHeight;

      if (mode === 'webgl2' && gl && photoTex) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, photoTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photoImg);
      }

      // Also build compact 160x100 pixel buffer for Canvas 2D fallback
      const sampleW = 160;
      const sampleH = Math.max(60, Math.round((photoH / photoW) * sampleW));
      const off = document.createElement('canvas');
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext('2d');
      octx.drawImage(photoImg, 0, 0, sampleW, sampleH);
      photoPixels = { data: octx.getImageData(0, 0, sampleW, sampleH).data, w: sampleW, h: sampleH };

      lastProgress = -1;
      render(Math.max(0, lastProgress), Math.max(0, lastEnter), true);
    };

    const rebuildLayout = () => {
      if (disposed) return;
      const rect = canvas.getBoundingClientRect();
      viewW = Math.max(320, Math.round(rect.width || window.innerWidth));
      viewH = Math.max(420, Math.round(rect.height || window.innerHeight));
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);

      scene = buildSceneInstances(viewW, viewH, columns, anchorLine, atlas.map, fontFamily);
      if (mode === 'webgl2' && gl && instBuf) {
        gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
        gl.bufferData(gl.ARRAY_BUFFER, scene.data, gl.STATIC_DRAW);
      }
      lastProgress = -1;
      render(reducedMotion ? 0.34 : Math.max(0, lastProgress), reducedMotion ? 1 : Math.max(0, lastEnter), true);
    };

    const render2D = (progress, enter) => {
      if (!ctx2d || !scene) return;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.fillStyle = '#ffffff';
      ctx2d.fillRect(0, 0, viewW, viewH);

      const d = scene.data;
      const n = scene.count;
      const asciiLen = ASCII_RAMP.length;
      const cov = computeCover(viewW, viewH, photoW || 160, photoH || 100);

      ctx2d.textAlign = 'center';
      ctx2d.textBaseline = 'middle';

      for (let i = 0; i < n; i++) {
        const o = i * 8;
        const cx = d[o];
        let cy = d[o + 1];
        const size = d[o + 2];
        const gIdx = d[o + 3];
        const layer = d[o + 4];
        const hash = d[o + 5];
        const frac = d[o + 6];

        let alpha = 0;
        let fill = '#0d0d0d';
        let outIdx = gIdx;

        if (layer === 2) {
          const rev = smoothstep(frac * 0.55, frac * 0.55 + 0.32, enter);
          const fadeOut = 1 - smoothstep(0.68, 0.86, progress);
          cy += (1 - rev) * 14;
          alpha = rev * fadeOut;
          fill = enter > 0.65 ? '#1358e1' : '#0d0d0d';
        } else if (layer === 1) {
          const colIn = smoothstep(0.14 + frac * 0.08, 0.36 + frac * 0.08, progress);
          const colOut = 1 - smoothstep(0.64, 0.84, progress);
          alpha = colIn * colOut * 0.46;
          const wave = smoothstep(0.42, 0.74, progress);
          if (wave > hash) {
            outIdx = Math.floor((hash * 41 + Math.floor(progress * 16)) % (asciiLen - 1)) + 1;
            fill = Math.abs(wave - hash) < 0.12 ? '#1358e1' : '#111111';
            alpha = colIn * colOut * 0.65;
          }
        } else if (photoPixels) {
          const reveal = smoothstep(0.54 + hash * 0.16, 0.78 + hash * 0.16, progress);
          if (reveal > 0.02) {
            const u = clamp((cx / viewW) * cov[0] + cov[2], 0, 0.999);
            const v = clamp((cy / viewH) * cov[1] + cov[3], 0, 0.999);
            const px = Math.floor(u * photoPixels.w);
            const py = Math.floor(v * photoPixels.h);
            const pi = (py * photoPixels.w + px) * 4;
            const r = photoPixels.data[pi] / 255;
            const g = photoPixels.data[pi + 1] / 255;
            const b = photoPixels.data[pi + 2] / 255;
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            const chroma = Math.max(r, g, b) - Math.min(r, g, b);
            const tower = smoothstep(0.09, 0.48, lum);
            const win = smoothstep(0.07, 0.24, chroma) * smoothstep(0.1, 0.42, lum);
            const sky = (1 - tower) * smoothstep(0.02, 0.11, lum) * 0.34;
            const density = clamp(tower * 0.88 + win * 0.35 + sky, 0, 1);
            outIdx = Math.round(density * (asciiLen - 1));
            if (outIdx < 1) continue;
            const topFade = smoothstep(0.11, 0.22, cy / viewH);
            fill = win > 0.22 || lum > 0.34 ? '#1358e1' : '#111111';
            alpha = reveal * clamp((0.14 + density * 0.78) * (0.28 + 0.72 * topFade), 0, 0.94);
          }
        }

        if (alpha <= 0.01) continue;
        const ch = atlas.glyphs[outIdx];
        if (!ch || ch === ' ') continue;
        ctx2d.globalAlpha = alpha;
        ctx2d.fillStyle = fill;
        ctx2d.font = layer === 2
          ? `600 ${Math.round(size * 0.66)}px ${fontFamily}`
          : layer === 0
            ? `500 ${Math.round(size * 0.72)}px "DM Mono", monospace`
            : `500 ${Math.round(size * 0.66)}px ${fontFamily}`;
        ctx2d.fillText(ch, cx, cy);
      }
      ctx2d.globalAlpha = 1;
    };

    const render = (progress, enter, force = false) => {
      if (disposed || !scene) return;
      const p = reducedMotion ? 0.34 : clamp(progress, 0, 1);
      const e = reducedMotion ? 1 : clamp(enter, 0, 1);
      if (!force && Math.abs(p - lastProgress) < 0.0008 && Math.abs(e - lastEnter) < 0.0008) return;
      lastProgress = p;
      lastEnter = e;

      if (mode === 'webgl2' && gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(1, 1, 1, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.uniform2f(uniforms.res, viewW, viewH);
        gl.uniform2f(uniforms.atlasGrid, atlas.cols, atlas.rows);
        gl.uniform1f(uniforms.progress, p);
        gl.uniform1f(uniforms.enter, e);
        gl.uniform1f(uniforms.asciiCount, ASCII_RAMP.length);
        gl.uniform1i(uniforms.atlas, 0);
        gl.uniform1i(uniforms.photo, 1);
        const cov = computeCover(viewW, viewH, photoW, photoH);
        gl.uniform4f(uniforms.cover, cov[0], cov[1], cov[2], cov[3]);

        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, scene.count);
        gl.bindVertexArray(null);
      } else if (mode === '2d') {
        render2D(p, e);
      }
    };

    // Bootstrap atlas + WebGL2 (or Canvas 2D fallback)
    atlas = buildGlyphAtlas(allChars, fontFamily);
    if (!initWebGL()) {
      ctx2d = canvas.getContext('2d');
      mode = ctx2d ? '2d' : 'none';
    }

    photoImg.onload = uploadPhoto;
    photoImg.src = photoSrc;
    if (photoImg.complete && photoImg.naturalWidth) uploadPhoto();

    rebuildLayout();

    // Rebuild crisp atlas once Inter / DM Mono finish loading
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        atlas = buildGlyphAtlas(allChars, fontFamily);
        if (mode === 'webgl2' && gl && atlasTex) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, atlasTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
        }
        rebuildLayout();
      });
    }

    canvas.dataset.renderer = mode;

    return {
      mode,
      render,
      resize: rebuildLayout,
      destroy: () => { disposed = true; }
    };
  }

  window.createWebGLScramble = createWebGLScramble;
})();
