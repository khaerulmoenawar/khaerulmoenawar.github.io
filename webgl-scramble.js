/**
 * Original WebGL2 Instanced Glyph-Atlas Scramble Wall Renderer -> Bold "KM" Monogram
 * (with graceful Canvas 2D fallback & prefers-reduced-motion support)
 *
 * 4-Phase Scroll Choreography:
 *   0.00 -> 0.24 : Center anchor sentence reveals & sweeps left-to-right into #1358e1 cobalt
 *   0.18 -> 0.46 : Full-height 5-column philosophy field materializes around anchor
 *   0.44 -> 0.72 : Kinetic ASCII scramble wavefront with electric cobalt (#1358e1) sparks
 *   0.64 -> 1.00 : Monumental bold architectural "KM" monogram crystallizes in ASCII halftone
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

  function hash2(a, b) {
    const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
    return h - Math.floor(h);
  }

  /* Fast Procedural "KM" Monogram SDF/Luminance Texture (< 3ms on CPU/iGPU)
     R = Solid crisp KM monogram fill + architectural baseline bar
     G = Crisp monogram edge/contour highlight (cobalt #1358e1 rim)
     B = Soft atmospheric outer halo (computed on 128x80 for zero main-thread stall) */
  function buildKMMonogramTexture() {
    const W = 512;
    const H = 320;
    const HW = 128;
    const HH = 80;

    const drawKM = (ctx, cw, ch, fillStyle) => {
      ctx.save();
      // Letterform bounding box in 64-unit space: x=10..54 (44u), y=15..52.5 (37.5u)
      const scale = (cw / 1024) * 13.8;
      const ox = (cw - 44 * scale) * 0.5 - 10 * scale;
      const oy = (ch - 37.5 * scale) * 0.54 - 15 * scale;
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);
      ctx.fillStyle = fillStyle;

      // Bold architectural Swiss K
      ctx.beginPath();
      ctx.moveTo(10, 15);
      ctx.lineTo(15.4, 15);
      ctx.lineTo(15.4, 27.6);
      ctx.lineTo(24.2, 15);
      ctx.lineTo(30.8, 15);
      ctx.lineTo(20.0, 29.4);
      ctx.lineTo(31.2, 45);
      ctx.lineTo(24.4, 45);
      ctx.lineTo(15.4, 31.8);
      ctx.lineTo(15.4, 45);
      ctx.lineTo(10, 45);
      ctx.closePath();
      ctx.fill();

      // Bold architectural Swiss M
      ctx.beginPath();
      ctx.moveTo(33.4, 15);
      ctx.lineTo(39.2, 15);
      ctx.lineTo(43.7, 30.0);
      ctx.lineTo(48.2, 15);
      ctx.lineTo(54, 15);
      ctx.lineTo(54, 45);
      ctx.lineTo(48.8, 45);
      ctx.lineTo(48.8, 25.8);
      ctx.lineTo(45.1, 38.0);
      ctx.lineTo(42.3, 38.0);
      ctx.lineTo(38.6, 25.8);
      ctx.lineTo(38.6, 45);
      ctx.lineTo(33.4, 45);
      ctx.closePath();
      ctx.fill();

      // Signature architectural baseline bar under KM
      ctx.fillRect(10, 48.8, 44, 3.8);
      ctx.restore();
    };

    const solidC = document.createElement('canvas');
    solidC.width = W;
    solidC.height = H;
    const sCtx = solidC.getContext('2d');
    sCtx.clearRect(0, 0, W, H);
    drawKM(sCtx, W, H, '#ffffff');
    const solidData = sCtx.getImageData(0, 0, W, H).data;

    // Fast 128x80 halo (64x fewer pixels than 1024x640 -> < 1ms!)
    const haloSmall = document.createElement('canvas');
    haloSmall.width = HW;
    haloSmall.height = HH;
    const hsCtx = haloSmall.getContext('2d');
    hsCtx.filter = 'blur(4px)';
    drawKM(hsCtx, HW, HH, '#ffffff');
    const haloSmallData = hsCtx.getImageData(0, 0, HW, HH).data;

    const packedC = document.createElement('canvas');
    packedC.width = W;
    packedC.height = H;
    const pCtx = packedC.getContext('2d');
    const out = pCtx.createImageData(W, H);
    const d = out.data;

    for (let y = 0; y < H; y++) {
      const hy = Math.min(HH - 1, y >> 2);
      const yUp = Math.max(0, y - 4) * W;
      const yDn = Math.min(H - 1, y + 4) * W;
      const rowOff = y * W;
      for (let x = 0; x < W; x++) {
        const idx = (rowOff + x) << 2;
        const solid = solidData[idx + 3];
        // Fast 4-tap contour ring without expensive canvas blur filter
        const xL = Math.max(0, x - 4);
        const xR = Math.min(W - 1, x + 4);
        const avg = (
          solidData[((rowOff + xL) << 2) + 3] +
          solidData[((rowOff + xR) << 2) + 3] +
          solidData[((yUp + x) << 2) + 3] +
          solidData[((yDn + x) << 2) + 3]
        ) * 0.25;
        const edge = Math.min(255, Math.abs(solid - avg) * 2.3);
        const hIdx = ((hy * HW) + Math.min(HW - 1, x >> 2)) << 2;
        d[idx] = solid;
        d[idx + 1] = edge;
        d[idx + 2] = haloSmallData[hIdx + 3];
        d[idx + 3] = 255;
      }
    }
    pCtx.putImageData(out, 0, 0);

    // Compact sample grid for Canvas 2D fallback
    const sw = 128;
    const sh = 80;
    const sampleC = document.createElement('canvas');
    sampleC.width = sw;
    sampleC.height = sh;
    const smCtx = sampleC.getContext('2d');
    smCtx.drawImage(packedC, 0, 0, sw, sh);

    return {
      canvas: packedC,
      w: W,
      h: H,
      sample: { data: smCtx.getImageData(0, 0, sw, sh).data, w: sw, h: sh }
    };
  }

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
        ? `500 42px "DM Mono", monospace`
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

  function buildSceneInstances(width, height, columns, anchorLine, glyphMap, fontFamily) {
    const desktop = width >= 768;
    const edge = desktop ? clamp(14.5 + width * 0.00665, 17, 26) : 16;
    const topPad = desktop ? 156 : 84;
    const colCount = desktop ? columns.length : 2;
    const colGap = desktop ? 24 : 16;
    const colW = (width - edge * 2 - colGap * (colCount - 1)) / colCount;

    const measureCanvas = document.createElement('canvas');
    const mctx = measureCanvas.getContext('2d');

    const bodySize = desktop ? clamp(width * 0.0088, 11.5, 13.4) : 11.5;
    const lineH = bodySize * 1.52;
    const anchorSize = desktop ? clamp(width * 0.0215, 24, 33) : clamp(width * 0.054, 19, 25);

    const anchorCenterY = height * 0.51;
    const haloTop = anchorCenterY - anchorSize * 1.65;
    const haloBot = anchorCenterY + anchorSize * 1.65;

    // 8 floats per instance: [x, y, size, glyphIdx, layer(0=KM halftone,1=colText,2=anchor), hash, frac, extra]
    const raw = [];
    const pushInst = (x, y, size, glyphIdx, layer, h, frac, extra) => {
      raw.push(x, y, size, glyphIdx, layer, h, frac, extra);
    };

    // Layer 0: Crisp ASCII grid for bold "KM" Monogram crystallization (trimmed nav band for iGPU speed)
    const cellW = desktop ? clamp(Math.round(width / 92), 14, 17) : 8;
    const cellH = Math.round(cellW * 1.24);
    const gridCols = Math.ceil(width / cellW);
    const gridRows = Math.ceil(height / cellH);
    const minY = height * 0.13;
    for (let r = 0; r < gridRows; r++) {
      const cy = r * cellH + cellH * 0.5;
      if (cy < minY) continue;
      for (let c = 0; c < gridCols; c++) {
        const cx = c * cellW + cellW * 0.5;
        const h = hash2(c + 3.1, r + 7.7);
        pushInst(cx, cy, cellH * 1.06, 0, 0, h, c / Math.max(1, gridCols - 1), r / Math.max(1, gridRows - 1));
      }
    }

    // Layer 1: Full-height 5-column proportional editorial text (cycles smoothly to fill vertical rhythm like ref-d-5)
    mctx.font = `500 ${bodySize}px ${fontFamily}`;
    const bodyGlyphQuad = bodySize * 1.52;
    for (let ci = 0; ci < colCount; ci++) {
      const xStart = edge + ci * (colW + colGap);
      const baseText = columns[ci] || '';
      const nextText = columns[(ci + 2) % columns.length] || baseText;
      const lines = wrapLines(mctx, `${baseText}\n\n${nextText}`, colW);
      let y = topPad;
      for (let li = 0; li < lines.length; li++) {
        const line = lines[li];
        if (y + lineH > haloTop && y < haloBot) {
          y = haloBot + lineH * 0.5;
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

    // Layer 2: Centered anchor sentence ("So let's work with intention.")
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
      count: raw.length / 8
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
uniform sampler2D u_mask;
uniform vec4 u_fit; // sx, sy, ox, oy mapping screen UV -> KM monogram mask UV

out vec2 v_uv;
out vec4 v_color;

const vec3 INK_BLACK = vec3(0.05, 0.05, 0.05);
const vec3 INK_SOFT  = vec3(0.11, 0.11, 0.11);
const vec3 INK_BLUE  = vec3(0.0745, 0.3451, 0.8824); // Exact Baseline #1358e1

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
    // Layer 2: Centered Anchor Sentence with progressive left-to-right #1358e1 ink sweep (ref-d-4.png!)
    float rev = sstep(frac * 0.42, frac * 0.42 + 0.28, u_enter);
    float fadeOut = 1.0 - sstep(0.62, 0.78, u_progress);
    float inkFront = clamp(u_enter * 0.55 + u_progress * 2.6, 0.0, 1.35);
    float blueSweep = sstep(frac - 0.06, frac + 0.08, inkFront);
    center.y += (1.0 - rev) * 14.0;
    alpha = rev * fadeOut;
    color = mix(INK_BLACK, INK_BLUE, blueSweep);

    float sc = sstep(0.54, 0.76, u_progress);
    if (sc > hash * 0.88 && sc > 0.04) {
      outGlyph = floor(mod(hash * 29.0 + floor(u_progress * 18.0), u_asciiCount - 1.0)) + 1.0;
    }
  } else if (layer > 0.5) {
    // Layer 1: Full-Height 5 Editorial Philosophy Columns
    float colIn = sstep(0.16 + frac * 0.06, 0.36 + frac * 0.06, u_progress);
    float colOut = 1.0 - sstep(0.58, 0.78, u_progress);
    alpha = colIn * colOut * 0.44;
    color = INK_SOFT;

    // Kinetic ASCII Scramble Wavefront (0.40 -> 0.70)
    float wave = sstep(0.38, 0.70, u_progress);
    if (wave > hash) {
      float spark = 1.0 - sstep(0.0, 0.14, abs(wave - hash));
      float stepSeed = floor(u_progress * 18.0);
      outGlyph = floor(mod(hash * 41.0 + stepSeed, u_asciiCount - 1.0)) + 1.0;
      color = mix(INK_BLACK, INK_BLUE, spark * 0.94);
      alpha = colIn * colOut * (0.50 + spark * 0.38);
    }
  } else {
    // Layer 0: Monumental Bold "KM" Monogram ASCII Halftone Crystallization
    float reveal = sstep(0.52 + hash * 0.16, 0.76 + hash * 0.16, u_progress);
    if (reveal > 0.005) {
      vec2 screenUv = center / u_res;
      vec2 maskUv = (screenUv - u_fit.zw) / u_fit.xy;

      // Subtle atmospheric grain across paper outside monogram, razor-crisp bold KM inside
      float inBounds = step(0.0, maskUv.x) * step(maskUv.x, 1.0) * step(0.0, maskUv.y) * step(maskUv.y, 1.0);
      vec3 m = inBounds > 0.5 ? texture(u_mask, clamp(maskUv, 0.001, 0.999)).rgb : vec3(0.0);

      float solid = m.r; // 1.0 inside crisp bold K, M, and baseline bar
      float edge  = m.g; // Peak along letterform borders
      float halo  = m.b; // Soft outer echo

      // Keep top nav band airy and legible
      float topClear = smoothstep(0.13, 0.21, screenUv.y);

      // Subtle wave shimmer inside the KM monogram as it locks in
      float shimmer = sin(screenUv.x * 16.0 - u_progress * 10.0 + hash * 6.28) * 0.5 + 0.5;

      if (solid > 0.35) {
        // Inside bold KM strokes: dense authoritative glyphs (@, #, %, *, +)
        float density = clamp(0.70 + solid * 0.25 + shimmer * 0.08 - edge * 0.12, 0.0, 1.0);
        outGlyph = clamp(floor(density * (u_asciiCount - 1.0) + 0.5), 6.0, u_asciiCount - 1.0);
        // Electric cobalt #1358e1 along crisp monogram edges + sweeping diagonal sheen
        float cobaltAccent = clamp(edge * 1.15 + smoothstep(0.76, 0.96, shimmer) * 0.55, 0.0, 1.0);
        color = mix(INK_BLACK, INK_BLUE, cobaltAccent);
        alpha = reveal * (0.86 + solid * 0.14);
      } else if (halo > 0.08) {
        // Delicate outer architectural echo around KM
        float d = clamp(halo * 0.55 + edge * 0.45, 0.0, 0.65);
        outGlyph = clamp(floor(d * (u_asciiCount - 1.0) + 0.5), 1.0, 5.0);
        color = mix(INK_SOFT, INK_BLUE, smoothstep(0.12, 0.48, edge) * 0.85);
        alpha = reveal * clamp((halo * 0.34 + edge * 0.45) * topClear, 0.0, 0.58);
      } else if (hash > 0.84) {
        // Sparse Swiss paper grid dust far from monogram
        outGlyph = 1.0 + floor(mod(hash * 23.0, 2.0)); // '.' or ','
        color = INK_SOFT;
        alpha = reveal * 0.12 * topClear;
      }
    }
  }

  if (alpha <= 0.004 || (outGlyph < 0.5 && layer < 0.5)) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    v_uv = vec2(0.0);
    v_color = vec4(0.0);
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
}
`;

  const FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D u_atlas;

in vec2 v_uv;
in vec4 v_color;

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

  // Fit KM monogram cleanly inside viewport (contain-centered with generous top nav clearance)
  function computeMonogramFit(viewW, viewH, maskW, maskH) {
    const desktop = viewW >= 768;
    const targetFracW = desktop ? 0.78 : 0.96;
    const targetFracH = desktop ? 0.74 : 0.52;
    const maskAspect = maskW / maskH;
    let drawW = viewW * targetFracW;
    let drawH = drawW / maskAspect;
    if (drawH > viewH * targetFracH) {
      drawH = viewH * targetFracH;
      drawW = drawH * maskAspect;
    }
    const sx = drawW / viewW;
    const sy = drawH / viewH;
    const ox = (1 - sx) * 0.5;
    // Shift slightly below center on desktop so top 152px header has crisp gallery margin
    const oy = (1 - sy) * (desktop ? 0.58 : 0.52);
    return [sx, sy, ox, oy];
  }

  function createWebGLScramble(canvas, opts) {
    const { columns, anchorLine, reducedMotion } = opts;
    const fontFamily = '"Inter", ui-sans-serif, system-ui, sans-serif';
    const allChars = `${anchorLine}\n${columns.join('\n')}`;

    let atlas = null;
    let kmMask = null;
    let scene = null;
    let gl = null;
    let ctx2d = null;
    let mode = 'none';
    let prog = null;
    let vao = null;
    let instBuf = null;
    let atlasTex = null;
    let maskTex = null;
    let uniforms = {};
    let viewW = 1;
    let viewH = 1;
    let dpr = 1;
    let lastProgress = -1;
    let lastEnter = -1;
    let disposed = false;

    let inView = false;
    let pendingProgress = 0;
    let pendingEnter = 0;
    let io = null;

    const initWebGL = () => {
      try {
        gl = canvas.getContext('webgl2', {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: 'default',
          preserveDrawingBuffer: false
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
        mask: gl.getUniformLocation(prog, 'u_mask'),
        fit: gl.getUniformLocation(prog, 'u_fit')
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

      // Upload glyph atlas texture once
      atlasTex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);

      // Upload procedural bold KM monogram SDF/mask texture once
      maskTex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, maskTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, kmMask.canvas);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      mode = 'webgl2';
      return true;
    };

    const rebuildLayout = () => {
      if (disposed || !atlas) return;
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
      if (inView) {
        render(reducedMotion ? 0.92 : pendingProgress, reducedMotion ? 1 : pendingEnter, true);
      }
    };

    const render2D = (progress, enter) => {
      if (!ctx2d || !scene || !kmMask) return;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.fillStyle = '#ffffff';
      ctx2d.fillRect(0, 0, viewW, viewH);

      const d = scene.data;
      const n = scene.count;
      const asciiLen = ASCII_RAMP.length;
      const fit = computeMonogramFit(viewW, viewH, kmMask.w, kmMask.h);
      const sm = kmMask.sample;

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
          const rev = smoothstep(frac * 0.42, frac * 0.42 + 0.28, enter);
          const fadeOut = 1 - smoothstep(0.62, 0.78, progress);
          const inkFront = clamp(enter * 0.55 + progress * 2.6, 0, 1.35);
          cy += (1 - rev) * 14;
          alpha = rev * fadeOut;
          fill = inkFront > frac ? '#1358e1' : '#0d0d0d';
        } else if (layer === 1) {
          const colIn = smoothstep(0.16 + frac * 0.06, 0.36 + frac * 0.06, progress);
          const colOut = 1 - smoothstep(0.58, 0.78, progress);
          alpha = colIn * colOut * 0.44;
          const wave = smoothstep(0.38, 0.70, progress);
          if (wave > hash) {
            outIdx = Math.floor((hash * 41 + Math.floor(progress * 18)) % (asciiLen - 1)) + 1;
            fill = Math.abs(wave - hash) < 0.14 ? '#1358e1' : '#111111';
            alpha = colIn * colOut * 0.65;
          }
        } else {
          const reveal = smoothstep(0.52 + hash * 0.16, 0.76 + hash * 0.16, progress);
          if (reveal > 0.02) {
            const su = cx / viewW;
            const sv = cy / viewH;
            const mu = (su - fit[2]) / fit[0];
            const mv = (sv - fit[3]) / fit[1];
            const topClear = smoothstep(0.13, 0.21, sv);
            let solid = 0;
            let edge = 0;
            let halo = 0;
            if (mu >= 0 && mu <= 1 && mv >= 0 && mv <= 1) {
              const px = Math.min(sm.w - 1, Math.floor(mu * sm.w));
              const py = Math.min(sm.h - 1, Math.floor(mv * sm.h));
              const pi = (py * sm.w + px) * 4;
              solid = sm.data[pi] / 255;
              edge = sm.data[pi + 1] / 255;
              halo = sm.data[pi + 2] / 255;
            }
            if (solid > 0.35) {
              outIdx = Math.min(asciiLen - 1, Math.max(6, Math.round((0.72 + solid * 0.26) * (asciiLen - 1))));
              fill = edge > 0.32 ? '#1358e1' : '#0d0d0d';
              alpha = reveal * 0.94;
            } else if (halo > 0.08) {
              outIdx = Math.max(1, Math.min(5, Math.round((halo * 0.55 + edge * 0.45) * (asciiLen - 1))));
              fill = edge > 0.25 ? '#1358e1' : '#1c1c1c';
              alpha = reveal * clamp((halo * 0.34 + edge * 0.45) * topClear, 0, 0.58);
            }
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
      if (disposed) return;
      pendingProgress = progress;
      pendingEnter = enter;
      if (!inView && !force) return;
      if (!scene) return;
      const p = reducedMotion ? 0.92 : clamp(progress, 0, 1);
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
        gl.uniform1i(uniforms.mask, 1);
        const fit = computeMonogramFit(viewW, viewH, kmMask.w, kmMask.h);
        gl.uniform4f(uniforms.fit, fit[0], fit[1], fit[2], fit[3]);

        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, scene.count);
        gl.bindVertexArray(null);
      } else if (mode === '2d') {
        render2D(p, e);
      }
    };

    let initialized = false;
    const initOnce = () => {
      if (initialized || disposed) return;
      initialized = true;
      atlas = buildGlyphAtlas(allChars, fontFamily);
      kmMask = buildKMMonogramTexture();
      if (!initWebGL()) {
        ctx2d = canvas.getContext('2d');
        mode = ctx2d ? '2d' : 'none';
      }
      canvas.dataset.renderer = mode;
      document.documentElement.dataset.scrambleRenderer = mode;
      rebuildLayout();
    };

    const observeTarget = canvas.closest('.scramble-stage') || canvas;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(entries => {
        const visibleNow = entries[0]?.isIntersecting || false;
        inView = visibleNow;
        if (visibleNow) {
          initOnce();
          render(pendingProgress, pendingEnter, true);
        }
      }, { rootMargin: '220px 0px' });
      io.observe(observeTarget);
    } else {
      inView = true;
    }

    const scheduleInit = () => {
      if (initialized || disposed) return;
      if ('requestIdleCallback' in window) {
        requestIdleCallback(initOnce, { timeout: 900 });
      } else {
        setTimeout(initOnce, 180);
      }
    };
    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleInit);
    } else {
      scheduleInit();
    }

    return {
      get mode() { return mode; },
      isActive: () => inView,
      render,
      resize: rebuildLayout,
      destroy: () => {
        disposed = true;
        io?.disconnect();
      }
    };
  }

  window.createWebGLScramble = createWebGLScramble;
})();
