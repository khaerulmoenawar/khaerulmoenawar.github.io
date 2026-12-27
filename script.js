(() => {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imgRevealInit = reducedMotion ? 'in' : 'pending';

  const esc = str => String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  /* ========================================================================
     Media Slot Renderer (Supports Static WebP Today & Drop-In MP4/WebM Later)
     ======================================================================== */
  const renderMedia = (media, extraAttrs = '') => {
    const pos = esc(media.pos || 'center');
    const videoSrc = media.video || (/\.(mp4|webm)(\?|$)/i.test(media.src || '') ? media.src : '');
    if (videoSrc) {
      const poster = media.poster || (media.video && media.src ? media.src : '');
      return (
        `<video src="${esc(videoSrc)}"${poster ? ` poster="${esc(poster)}"` : ''} ` +
        `autoplay loop muted playsinline preload="metadata" style="object-position:${pos}"${extraAttrs}></video>`
      );
    }
    return `<img src="${esc(media.src)}" alt="${esc(media.alt || '')}" style="object-position:${pos}"${extraAttrs}>`;
  };

  /* ========================================================================
     Static Tileable 256x256 PNG Film Grain (Rendered ONCE on Load -> Zero Per-Frame GPU)
     ======================================================================== */
  const initFilmGrain = () => {
    const overlay = $('#grain-overlay');
    if (!overlay) return;
    const build = () => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const img = ctx.createImageData(256, 256);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
        d[i + 3] = 14;
      }
      ctx.putImageData(img, 0, 0);
      try {
        overlay.style.backgroundImage = `url(${c.toDataURL('image/png')})`;
      } catch (_) {}
    };
    if ('requestIdleCallback' in window) {
      requestIdleCallback(build, { timeout: 700 });
    } else {
      setTimeout(build, 80);
    }
  };
  initFilmGrain();

  /* ========================================================================
     Exact 1:1 Baseline 7-State Difference-Blend Custom Cursor
     - Pure #ffffff dot directly under <body> with mix-blend-mode: difference
     - Hides OS cursor on fine desktop pointers only (@media hover:hover pointer:fine)
     - Single shared ticker (zero duplicate rAF loop), sleeps when settled,
       delta-time normalized lerp (identical feel at 60Hz, 120Hz, 200Hz),
       and caches magnetic close rects ONLY when a modal/drawer is open!
     ======================================================================== */
  let cursorTick = () => {};
  let refreshCursorMagCache = () => {};

  const initDiffCursor = () => {
    if (reducedMotion || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const wrap = $('#diff-cursor');
    const shape = $('#diff-cursor-shape');
    const arrowEl = $('#diff-cursor-arrow');
    const chevEl = $('#diff-cursor-chevrons');
    const faqEl = $('#diff-cursor-faq');
    const detailsEl = $('#diff-cursor-details');
    if (!wrap || !shape) return;

    document.documentElement.classList.add('has-custom-cursor');

    const IDLE_SCALE = 0.28;
    const CLIP_CLOSED = 'polygon(-1px 50%, calc(100% + 1px) 50%, calc(100% + 1px) 50%, -1px 50%)';
    const CLIP_OPEN = 'polygon(-1px -1px, calc(100% + 1px) -1px, calc(100% + 1px) calc(100% + 1px), -1px calc(100% + 1px))';
    const INTERACTIVE_SEL = 'a[href], button, [role="button"], [role="link"], input[type="submit"], input[type="button"], select, label[for]';

    let mouseX = -200;
    let mouseY = -200;
    let targetX = -200;
    let targetY = -200;
    let curX = -200;
    let curY = -200;
    let visible = false;
    let awake = false;
    let lastMoveTime = 0;

    // State flags
    let isLink = false;
    let isGrow = false;
    let pillLabel = ''; // 'details' | 'open' | ''
    let isCarousel = false;
    let faqDir = null; // 'down' | 'up' | null
    let magEl = null;
    let magHeld = false;
    let magCenterX = 0;
    let magCenterY = 0;
    let magRadius = 48;
    let magTargetX = 0;
    let magTargetY = 0;
    let magCurX = 0;
    let magCurY = 0;
    let magW = 42;
    let magH = 42;
    let cachedMagList = [];

    const rebuildMagCache = () => {
      cachedMagList = [];
      if (!document.body.classList.contains('drawer-open') && !document.body.classList.contains('modal-open')) {
        return;
      }
      const nodes = document.querySelectorAll('[data-cursor-close]');
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        cachedMagList.push({
          el,
          x: rect.left + rect.width * 0.5,
          y: rect.top + rect.height * 0.5,
          w: rect.width,
          h: rect.height,
          radius: Math.max(44, Math.max(rect.width, rect.height) * 1.15)
        });
      }
    };
    refreshCursorMagCache = rebuildMagCache;

    const applyVisualState = () => {
      if (magHeld) {
        shape.style.width = `${magW}px`;
        shape.style.height = `${magH}px`;
        shape.style.transform = 'translate(-50%, -50%) scale(1)';
        arrowEl.style.clipPath = CLIP_CLOSED;
        chevEl.style.opacity = '0';
        faqEl.style.opacity = '0';
        detailsEl.style.opacity = '0';
        wrap.dataset.state = 'magnetic';
      } else if (isCarousel) {
        shape.style.width = '58px';
        shape.style.height = '28px';
        shape.style.transform = 'translate(-50%, -50%) scale(1)';
        arrowEl.style.clipPath = CLIP_CLOSED;
        chevEl.style.opacity = '1';
        faqEl.style.opacity = '0';
        detailsEl.style.opacity = '0';
        wrap.dataset.state = 'carousel';
      } else if (faqDir) {
        shape.style.width = '42px';
        shape.style.height = '42px';
        shape.style.transform = 'translate(-50%, -50%) scale(0.7)';
        arrowEl.style.clipPath = CLIP_CLOSED;
        chevEl.style.opacity = '0';
        faqEl.style.opacity = '1';
        faqEl.style.transform = faqDir === 'up' ? 'rotate(180deg)' : 'rotate(0deg)';
        detailsEl.style.opacity = '0';
        wrap.dataset.state = `faq-${faqDir}`;
      } else if (pillLabel) {
        shape.style.width = '62px';
        shape.style.height = '26px';
        shape.style.transform = 'translate(-50%, -50%) scale(1)';
        arrowEl.style.clipPath = CLIP_CLOSED;
        chevEl.style.opacity = '0';
        faqEl.style.opacity = '0';
        if (detailsEl.textContent !== pillLabel) detailsEl.textContent = pillLabel;
        detailsEl.style.opacity = '1';
        wrap.dataset.state = pillLabel;
      } else if (isGrow) {
        shape.style.width = '34px';
        shape.style.height = '34px';
        shape.style.transform = 'translate(-50%, -50%) scale(1)';
        arrowEl.style.clipPath = CLIP_CLOSED;
        chevEl.style.opacity = '0';
        faqEl.style.opacity = '0';
        detailsEl.style.opacity = '0';
        wrap.dataset.state = 'grow';
      } else if (isLink) {
        shape.style.width = '42px';
        shape.style.height = '42px';
        shape.style.transform = 'translate(-50%, -50%) scale(1)';
        arrowEl.style.clipPath = CLIP_OPEN;
        chevEl.style.opacity = '0';
        faqEl.style.opacity = '0';
        detailsEl.style.opacity = '0';
        wrap.dataset.state = 'link';
      } else {
        shape.style.width = '42px';
        shape.style.height = '42px';
        shape.style.transform = `translate(-50%, -50%) scale(${IDLE_SCALE})`;
        arrowEl.style.clipPath = CLIP_CLOSED;
        chevEl.style.opacity = '0';
        faqEl.style.opacity = '0';
        detailsEl.style.opacity = '0';
        wrap.dataset.state = 'idle';
      }
    };

    const hideCursor = () => {
      visible = false;
      awake = false;
      wrap.style.opacity = '0';
    };

    const evaluateHover = target => {
      if (!(target instanceof Element)) return;
      if (target.tagName === 'IFRAME') {
        hideCursor();
        return;
      }
      const faqBtn = target.closest('.faq-q-btn');
      const nextFaq = faqBtn ? (faqBtn.getAttribute('aria-expanded') === 'true' ? 'up' : 'down') : null;
      const nextCarousel = !!target.closest('[data-cursor-carousel]');
      const pillTarget = !nextCarousel && !nextFaq ? target.closest('[data-cursor]') : null;
      const nextPill = pillTarget ? (pillTarget.getAttribute('data-cursor') || '') : '';
      const nextGrow = !nextCarousel && !nextFaq && !nextPill && !!target.closest('[data-cursor-grow]');
      const nextLink = !!target.closest(INTERACTIVE_SEL);

      if (
        nextFaq !== faqDir ||
        nextCarousel !== isCarousel ||
        nextPill !== pillLabel ||
        nextGrow !== isGrow ||
        nextLink !== isLink
      ) {
        faqDir = nextFaq;
        isCarousel = nextCarousel;
        pillLabel = nextPill;
        isGrow = nextGrow;
        isLink = nextLink;
        applyVisualState();
      }
    };

    cursorTick = dt => {
      if (!visible || !awake) return;

      // Delta-time normalized smoothing (0.22 at 60Hz -> identical feel on 120Hz/200Hz!)
      const alpha = 1 - Math.pow(1 - 0.22, clamp(dt, 0.002, 0.05) * 60);

      // Magnetic check ONLY when a modal/drawer is open (zero DOM layout reads during normal browsing!)
      if (cachedMagList.length) {
        let best = null;
        let bestDist = Infinity;
        for (let i = 0; i < cachedMagList.length; i++) {
          const item = cachedMagList[i];
          const dist = Math.hypot(mouseX - item.x, mouseY - item.y);
          if (dist < item.radius && dist < bestDist) {
            bestDist = dist;
            best = item;
          }
        }
        if (best) {
          if (magEl !== best.el) {
            if (magEl) magEl.style.translate = '';
            magEl = best.el;
            magCurX = 0;
            magCurY = 0;
          }
          magCenterX = best.x;
          magCenterY = best.y;
          magRadius = best.radius;
          magW = Math.round(best.w) + 6;
          magH = Math.round(best.h) + 6;
          magTargetX = (mouseX - best.x) * 0.28;
          magTargetY = (mouseY - best.y) * 0.28;
          targetX = best.x + magTargetX;
          targetY = best.y + magTargetY;
          if (!magHeld) {
            magHeld = true;
            document.documentElement.setAttribute('data-cursor-held', '');
            applyVisualState();
          }
        } else {
          if (magHeld) {
            magHeld = false;
            document.documentElement.removeAttribute('data-cursor-held');
            applyVisualState();
          }
          magTargetX = 0;
          magTargetY = 0;
          targetX = mouseX;
          targetY = mouseY;
        }
      } else {
        if (magHeld) {
          magHeld = false;
          document.documentElement.removeAttribute('data-cursor-held');
          applyVisualState();
        }
        magTargetX = 0;
        magTargetY = 0;
        targetX = mouseX;
        targetY = mouseY;
      }

      let moving = false;

      if (magEl) {
        magCurX = lerp(magCurX, magTargetX, alpha);
        magCurY = lerp(magCurY, magTargetY, alpha);
        if ((!magHeld && Math.abs(magCurX) < 0.06 && Math.abs(magCurY) < 0.06) || !magEl.isConnected) {
          magEl.style.translate = '';
          magEl = null;
        } else {
          magEl.style.translate = `${magCurX.toFixed(2)}px ${magCurY.toFixed(2)}px`;
          moving = true;
        }
      }

      const dx = targetX - curX;
      const dy = targetY - curY;
      if (Math.abs(dx) > 0.08 || Math.abs(dy) > 0.08) {
        curX += dx * alpha;
        curY += dy * alpha;
        wrap.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
        moving = true;
      } else if (curX !== targetX || curY !== targetY) {
        curX = targetX;
        curY = targetY;
        wrap.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
      }

      // Sleep cleanly when pointer settles -> 0.00ms idle CPU/GPU work!
      if (!moving && !magHeld) awake = false;
    };

    window.addEventListener('mousemove', e => {
      const now = performance.now();
      const jumped = now - lastMoveTime > 100 && Math.hypot(e.clientX - mouseX, e.clientY - mouseY) > 40;
      lastMoveTime = now;
      mouseX = e.clientX;
      mouseY = e.clientY;
      awake = true;
      if (!visible || jumped) {
        visible = true;
        curX = targetX = mouseX;
        curY = targetY = mouseY;
        wrap.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
        wrap.style.opacity = '1';
      }
      evaluateHover(e.target);
    }, { passive: true });

    window.addEventListener('mouseover', e => evaluateHover(e.target), { passive: true });

    window.addEventListener('click', e => {
      if (magHeld && magEl && !magEl.contains(e.target) && Math.hypot(e.clientX - magCenterX, e.clientY - magCenterY) < magRadius) {
        e.preventDefault();
        e.stopPropagation();
        magEl.click();
        return;
      }
      if (e.target instanceof Element && e.target.closest('.faq-q-btn')) {
        setTimeout(() => evaluateHover(e.target), 16);
      }
    }, true);

    document.documentElement.addEventListener('mouseleave', hideCursor);
    window.addEventListener('blur', hideCursor);
    applyVisualState();
  };
  initDiffCursor();

  /* ========================================================================
     Dual-Layer Center-Out Clip-Path Button System (+ Inline Collapsible Span)
     ======================================================================== */
  const btnIconSvg = icon => {
    if (icon === 'down') {
      return '<svg class="btn-arrow" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1.2v7.2M2 5.6 5 8.6l3-3"/></svg>';
    }
    if (icon === 'none') return '';
    return '<svg class="btn-arrow" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 8.5 8.5 1.5M2.5 1.5h6v6"/></svg>';
  };

  const formatBtnText = (label, collapsePart = '') => {
    if (collapsePart && label.includes(collapsePart)) {
      const idx = label.indexOf(collapsePart);
      const before = esc(label.slice(0, idx));
      const mid = esc(collapsePart);
      const after = esc(label.slice(idx + collapsePart.length));
      return `${before}<span class="cta-collapse">${mid}</span>${after}`;
    }
    return esc(label);
  };

  const buildButtonStack = (label, icon = 'diag', collapsePart = '') => {
    const svg = btnIconSvg(icon);
    const formatted = formatBtnText(label, collapsePart);
    return (
      `<span class="btn-stack">` +
      `<span class="btn-layer-base"><span class="btn-text">${formatted}</span>${svg}</span>` +
      `<span class="btn-layer-reveal" aria-hidden="true"><span class="btn-text">${formatted}</span>${svg}</span>` +
      `</span>`
    );
  };

  const upgradeButtons = (scope = document) => {
    $$('.btn[data-btn-label]', scope).forEach(btn => {
      if (btn.dataset.btnUpgraded === '1') return;
      btn.innerHTML = buildButtonStack(
        btn.dataset.btnLabel,
        btn.dataset.btnIcon || 'diag',
        btn.dataset.btnCollapse || ''
      );
      btn.dataset.btnUpgraded = '1';
    });
  };

  const setButtonLabel = (btn, label, icon) => {
    if (!btn) return;
    const useIcon = icon ?? btn.dataset.btnIcon ?? 'diag';
    btn.dataset.btnLabel = label;
    btn.dataset.btnIcon = useIcon;
    btn.innerHTML = buildButtonStack(label, useIcon, btn.dataset.btnCollapse || '');
    btn.dataset.btnUpgraded = '1';
  };

  /* Lenis Smooth Scroll Handle + Overlay Scroll Lock ----------------- */
  let lenis = null;
  let rafQueued = false;

  const syncScrollLock = () => {
    const locked =
      document.body.classList.contains('drawer-open') ||
      document.body.classList.contains('modal-open') ||
      document.body.classList.contains('menu-open');
    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    }
  };

  /* Toast & Clipboard ------------------------------------------------ */
  const toastEl = $('#toast');
  let toastTimer = 0;
  const showToast = msg => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  };

  const copyText = async text => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;opacity:0';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove();
    return ok;
  };

  /* 1. Hydrate Nav & Hero -------------------------------------------- */
  const desktopNav = $('#desktop-nav-links');
  const mobileNav = $('#mobile-menu-links');
  const footerNav = $('#footer-nav-links');
  const footerSocials = $('#footer-social-links');

  if (desktopNav) {
    desktopNav.innerHTML = DATA.nav.map((item, i) =>
      `<a href="${esc(item.href)}"${i === 0 ? ' aria-current="true"' : ''}>${esc(item.label)}</a>`
    ).join('');
  }
  if (mobileNav) {
    mobileNav.innerHTML = DATA.nav.map((item, i) =>
      `<a href="${esc(item.href)}">${esc(item.label)}<span>0${i + 1}</span></a>`
    ).join('');
  }
  if (footerNav) {
    footerNav.innerHTML = [
      `<a class="link-sweep" href="#top">Back at the top</a>`,
      ...DATA.nav.slice(1).map(i => `<a class="link-sweep" href="${esc(i.href)}">${esc(i.label)}</a>`)
    ].join('');
  }
  if (footerSocials) {
    footerSocials.innerHTML = DATA.socials.map(s =>
      `<a class="link-sweep" href="${esc(s.href)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`
    ).join('');
  }

  const heroHeadline = $('#hero-headline');
  if (heroHeadline) {
    heroHeadline.innerHTML = `<span class="hl-muted">${esc(DATA.hero.headlineMuted)}</span> <span class="hl-strong">${esc(DATA.hero.headlineStrong)}</span>`;
  }
  const heroIntro = $('#hero-intro');
  if (heroIntro) {
    heroIntro.innerHTML = `<p>${esc(DATA.hero.introMuted)}</p><p><strong>${esc(DATA.hero.introStrong)}</strong> ${esc(DATA.hero.introTail)}</p>`;
  }
  const heroKpis = $('#hero-kpis');
  if (heroKpis) {
    heroKpis.innerHTML = DATA.hero.kpis.map(k =>
      `<div><span class="kpi-value">${esc(k.value)}</span><span class="kpi-label">${esc(k.label)}</span></div>`
    ).join('');
  }

  /* Hero Showcase Media Reel (Ambient Ken Burns + Click-to-Advance) -- */
  const heroReel = $('#hero-reel');
  let reelIndex = 0;
  let reelTimer = 0;
  if (heroReel && DATA.hero.reel.length) {
    heroReel.innerHTML =
      DATA.hero.reel.map((slide, i) =>
        `<div class="hero-reel-slide${i === 0 ? ' is-active' : ''}" data-reel-idx="${i}">` +
        renderMedia(slide, i === 0 ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') +
        `</div>`
      ).join('') +
      `<div class="hero-reel-hud">` +
      `<span class="hero-reel-caption" id="hero-reel-caption">${esc(DATA.hero.reel[0].caption)}</span>` +
      `<div class="hero-reel-dots">${DATA.hero.reel.map((_, i) =>
        `<button class="hero-reel-dot${i === 0 ? ' is-active' : ''}" type="button" aria-label="Show slide ${i + 1}" data-dot="${i}"></button>`
      ).join('')}</div></div>`;

    const slides = $$('.hero-reel-slide', heroReel);
    const dots = $$('.hero-reel-dot', heroReel);
    const captionEl = $('#hero-reel-caption');

    const setReel = idx => {
      reelIndex = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === reelIndex));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === reelIndex));
      if (captionEl) captionEl.textContent = DATA.hero.reel[reelIndex].caption;
    };

    const restartReel = () => {
      clearInterval(reelTimer);
      if (!reducedMotion) reelTimer = setInterval(() => setReel(reelIndex + 1), 4200);
    };

    dots.forEach(dot => dot.addEventListener('click', e => {
      e.stopPropagation();
      setReel(Number(dot.dataset.dot));
      restartReel();
    }));

    heroReel.addEventListener('click', () => {
      setReel(reelIndex + 1);
      restartReel();
    });

    heroReel.addEventListener('mouseenter', () => clearInterval(reelTimer));
    heroReel.addEventListener('mouseleave', restartReel);
    restartReel();
  }

  /* 2. Hydrate Dark Obsidian Stage & Word-Brightening Morph Preview -- */
  const wrapLeadWords = text => text.split(/(\s+)/).map(tok =>
    /^\s+$/.test(tok) ? tok : `<span class="dl-word">${esc(tok)}</span>`
  ).join('');

  const morphRailPrev = $('#morph-rail-preview');
  const morphKpiPrev = $('#morph-kpi-preview');
  const morphLeadPrev = $('#morph-lead-preview');
  let morphLeadWords = [];

  if (morphRailPrev) {
    morphRailPrev.innerHTML =
      `<p class="rail-middle-title">${esc(DATA.darkSection.railIntroStrong)}</p>` +
      DATA.darkSection.railIntroBody.map(p => `<p>${esc(p)}</p>`).join('');
  }
  if (morphKpiPrev && DATA.darkSection.railKpis.length) {
    const k0 = DATA.darkSection.railKpis[0];
    morphKpiPrev.innerHTML =
      `<div class="rail-controls"><div class="rail-arrows"><span>←</span><span>→</span></div><span>1/${DATA.darkSection.railKpis.length}</span></div>` +
      `<div class="rail-kpi-row"><span class="rail-kpi-num">${esc(k0.value)}</span><p class="rail-kpi-desc">${esc(k0.label)}</p></div>` +
      `<div class="rail-progress-track"><div class="rail-progress-fill" style="transform:scaleX(0.35)"></div></div>`;
  }
  if (morphLeadPrev) {
    morphLeadPrev.innerHTML =
      `<p class="dark-lead-strong">${wrapLeadWords(DATA.darkSection.leadStrong)}</p>` +
      `<p class="dark-lead-muted">${esc(DATA.darkSection.leadMuted)}</p>`;
    morphLeadWords = $$('.dl-word', morphLeadPrev);
  }

  const darkLead = $('#dark-lead');
  if (darkLead) {
    darkLead.innerHTML =
      `<p class="dark-lead-strong">${esc(DATA.darkSection.leadStrong)}</p>` +
      `<p class="dark-lead-muted">${esc(DATA.darkSection.leadMuted)}</p>`;
  }

  const expHeading = $('#exp-heading');
  if (expHeading) expHeading.textContent = DATA.darkSection.experienceHeading;

  const expList = $('#exp-list');
  if (expList) {
    expList.innerHTML = DATA.darkSection.experiences.map((exp, idx) =>
      `<article class="exp-row${idx === 0 ? ' is-open' : ''}">` +
      `<button class="exp-trigger" type="button" aria-expanded="${idx === 0}" aria-controls="exp-panel-${idx}">` +
      `<span class="exp-org">${esc(exp.org)}</span>` +
      `<span class="exp-role-meta">${esc(exp.role)}</span>` +
      `<span class="exp-plus" aria-hidden="true">+</span>` +
      `</button>` +
      `<div class="exp-panel" id="exp-panel-${idx}"><div class="exp-panel-inner"><div class="exp-detail">` +
      `<p class="exp-detail-meta">${esc(exp.meta)}</p>` +
      `<div class="exp-tags">${exp.competencies.map(c => `<span class="pill-outline-dark">${esc(c)}</span>`).join('')}</div>` +
      `<ul class="exp-bullets">${exp.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` +
      `</div></div></div></article>`
    ).join('');

    const expRows = $$('.exp-row', expList);
    expRows.forEach(row => {
      $('.exp-trigger', row)?.addEventListener('click', () => {
        const willOpen = !row.classList.contains('is-open');
        expRows.forEach(other => {
          const open = other === row ? willOpen : false;
          other.classList.toggle('is-open', open);
          $('.exp-trigger', other)?.setAttribute('aria-expanded', String(open));
        });
        if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 460);
      });
    });
  }

  const darkTransition = $('#dark-transition');
  if (darkTransition) {
    const tp = DATA.darkSection.transitionPhoto;
    darkTransition.innerHTML =
      `<div class="dark-transition-copy">` +
      `<h2 class="dark-transition-title reveal">${esc(DATA.darkSection.transitionTitle)}</h2>` +
      `<p class="dark-transition-note reveal">${esc(DATA.darkSection.transitionNote)}</p>` +
      `</div>` +
      `<div class="dark-transition-photo reveal" data-img-reveal="${imgRevealInit}" data-cursor-grow>${renderMedia(tp, ' decoding="async"')}</div>`;
  }

  const caseContainer = $('#work');
  if (caseContainer) {
    caseContainer.innerHTML = DATA.darkSection.caseStudies.map((cs, idx) => {
      const actionAttr = cs.actionLightbox
        ? `class="btn btn-dark-ghost btn-sm js-open-lightbox" type="button" data-btn-label="${esc(cs.actionLabel)}" data-btn-icon="diag"`
        : `class="btn btn-dark-ghost btn-sm" href="${esc(cs.actionHref)}" target="_blank" rel="noopener noreferrer" data-btn-label="${esc(cs.actionLabel)}" data-btn-icon="diag"`;
      const actionTag = cs.actionLightbox ? 'button' : 'a';
      const heroCls = cs.heroMedia.contain ? 'case-hero-media is-contain js-open-lightbox' : 'case-hero-media';
      const heroRole = cs.heroMedia.contain ? ' role="button" tabindex="0" aria-label="Inspect full visual study"' : '';
      const midImg = cs.gallery[0];
      const botImg = cs.gallery[1];

      return (
        `<article class="case-card reveal" data-case-idx="${idx}" id="case-${esc(cs.id)}">` +
        `<div class="case-mobile-header">` +
        `<h3 class="rail-case-title">${esc(cs.name)}</h3>` +
        `<${actionTag} ${actionAttr}>${esc(cs.actionLabel)}</${actionTag}>` +
        `</div>` +
        `<div class="case-top-row">` +
        `<div class="${heroCls}" data-img-reveal="${imgRevealInit}" data-cursor="${cs.heroMedia.contain ? 'open' : 'details'}"${heroRole}>${renderMedia(cs.heroMedia, ' decoding="async"')}</div>` +
        `<div class="case-side-col">` +
        `<div class="case-tags">${cs.tags.map(t => `<span class="pill-outline-dark">${esc(t)}</span>`).join('')}</div>` +
        `<div class="case-copy-block">` +
        `<span class="case-copy-label">${esc(cs.challengeLabel)}</span>` +
        `<p class="case-copy-text">${esc(cs.challengeText)}</p>` +
        `</div></div></div>` +
        (midImg
          ? `<div class="case-mid-gallery" data-img-reveal="${imgRevealInit}" data-cursor="details">${renderMedia(midImg, ' decoding="async"')}</div>`
          : '') +
        `<div class="case-bottom-split">` +
        (botImg
          ? `<div class="case-bottom-photo" data-img-reveal="${imgRevealInit}" data-cursor="details">${renderMedia(botImg, ' decoding="async"')}</div>`
          : '') +
        `<div class="case-result-col">` +
        `<div class="case-copy-block"><span class="case-copy-label">${esc(cs.resultLabel)}</span><p class="case-copy-text">${esc(cs.resultText)}</p></div>` +
        `<div class="case-metrics">${cs.metrics.map(m =>
          `<div class="case-metric-item"><span class="case-metric-val">${esc(m.value)}</span><span class="case-metric-lbl">${esc(m.label)}</span></div>`
        ).join('')}</div></div></div></article>`
      );
    }).join('');
  }

  /* Upgrade all static & dynamically injected dual-layer buttons ------ */
  upgradeButtons(document);

  /* Auto-Progress Bar Restart Helper (6s linear Baseline cycle) ------- */
  const restartAutoBar = bar => {
    if (!bar) return;
    if (reducedMotion) {
      bar.style.animation = 'none';
      bar.style.transform = 'scaleX(1)';
      return;
    }
    bar.classList.remove('stat-auto-bar');
    void bar.offsetWidth;
    bar.classList.add('stat-auto-bar');
  };

  /* Left Sticky Rail State (6s Auto-KPI + Active Case Study Sync) ---- */
  const railMiddle = $('#rail-middle');
  const railKpiPanel = $('#rail-kpi-panel');
  const railCasePanel = $('#rail-case-panel');
  const railKpiNum = $('#rail-kpi-num');
  const railKpiDesc = $('#rail-kpi-desc');
  const railKpiCount = $('#rail-kpi-count');
  const railKpiProgress = $('#rail-kpi-progress');
  const railCaseTitle = $('#rail-case-title');
  const railCaseBtn = $('#rail-case-btn');
  const railCaseSummary = $('#rail-case-summary');
  const railCaseProgress = $('#rail-case-progress');

  let railKpiIdx = 0;
  let railMode = '';
  let activeCaseIdx = -1;

  const renderRailKpi = idx => {
    const list = DATA.darkSection.railKpis;
    railKpiIdx = (idx + list.length) % list.length;
    const item = list[railKpiIdx];
    if (railKpiNum) railKpiNum.textContent = item.value;
    if (railKpiDesc) railKpiDesc.textContent = item.label;
    if (railKpiCount) railKpiCount.textContent = `${railKpiIdx + 1}/${list.length}`;
    restartAutoBar(railKpiProgress);
  };
  renderRailKpi(0);

  $('#rail-kpi-prev')?.addEventListener('click', () => renderRailKpi(railKpiIdx - 1));
  $('#rail-kpi-next')?.addEventListener('click', () => renderRailKpi(railKpiIdx + 1));

  if (railKpiPanel && railKpiProgress) {
    const pauseRail = () => { railKpiPanel.dataset.paused = 'true'; };
    const resumeRail = () => { railKpiPanel.dataset.paused = 'false'; };
    railKpiPanel.addEventListener('mouseenter', pauseRail);
    railKpiPanel.addEventListener('mouseleave', resumeRail);
    railKpiPanel.addEventListener('focusin', pauseRail);
    railKpiPanel.addEventListener('focusout', resumeRail);
    railKpiProgress.addEventListener('animationend', () => {
      if (!reducedMotion && !railKpiPanel.classList.contains('is-hidden')) {
        renderRailKpi(railKpiIdx + 1);
      }
    });
  }

  const setRailContext = (mode, caseIdx = 0, casePct = 0.25) => {
    if (mode !== railMode) {
      railMode = mode;
      if (mode === 'cases') {
        if (railMiddle) railMiddle.innerHTML = `<p>${esc(DATA.darkSection.caseStudiesIntro)}</p>`;
        railKpiPanel?.classList.add('is-hidden');
        railCasePanel?.classList.remove('is-hidden');
      } else {
        if (railMiddle) {
          railMiddle.innerHTML =
            `<p class="rail-middle-title">${esc(DATA.darkSection.railIntroStrong)}</p>` +
            DATA.darkSection.railIntroBody.map(p => `<p>${esc(p)}</p>`).join('');
        }
        railKpiPanel?.classList.remove('is-hidden');
        railCasePanel?.classList.add('is-hidden');
        restartAutoBar(railKpiProgress);
      }
    }
    if (mode === 'cases') {
      if (caseIdx !== activeCaseIdx) {
        activeCaseIdx = caseIdx;
        const cs = DATA.darkSection.caseStudies[caseIdx];
        if (cs) {
          if (railCaseTitle) railCaseTitle.textContent = cs.name;
          if (railCaseSummary) railCaseSummary.textContent = cs.summary;
          if (railCaseBtn) {
            setButtonLabel(railCaseBtn, cs.actionLabel, 'diag');
            if (cs.actionLightbox) {
              railCaseBtn.setAttribute('href', '#evidentia-lightbox');
              railCaseBtn.removeAttribute('target');
              railCaseBtn.dataset.lightbox = 'true';
            } else {
              railCaseBtn.setAttribute('href', cs.actionHref);
              railCaseBtn.setAttribute('target', '_blank');
              railCaseBtn.setAttribute('rel', 'noopener noreferrer');
              delete railCaseBtn.dataset.lightbox;
            }
          }
        }
      }
      if (railCaseProgress) {
        railCaseProgress.style.transform = `scaleX(${clamp(casePct, 0.12, 1).toFixed(4)})`;
      }
    }
  };
  setRailContext('intro');

  railCaseBtn?.addEventListener('click', event => {
    if (railCaseBtn.dataset.lightbox === 'true') {
      event.preventDefault();
      openLightbox(railCaseBtn);
    }
  });

  /* 3. Hydrate Statement (Word-Wrapped for Horizontal Convergence) --- */
  const statementEl = $('#statement-text');
  if (statementEl) {
    const wordTokens = [];
    DATA.statementSection.segments.forEach(seg => {
      const parts = seg.text.split(/(\s+)/);
      parts.forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          wordTokens.push(' ');
        } else {
          wordTokens.push(`<span class="about-word${seg.bold ? ' is-strong' : ''}">${esc(part)}</span>`);
        }
      });
    });
    statementEl.innerHTML = `<span class="statement-spacer" aria-hidden="true"></span>${wordTokens.join('')}`;
  }

  const marqueeTrack = $('#org-marquee-track');
  if (marqueeTrack) {
    const groupHTML = `<div class="org-marquee-group">${DATA.statementSection.marqueeItems.map(
      name => `<span class="org-marquee-item">${esc(name)}</span>`
    ).join('')}</div>`;
    marqueeTrack.innerHTML = groupHTML + groupHTML;
  }

  const spotCard = $('#spotlight-card');
  const spotCopy = $('#spotlight-copy');
  const spotImg = $('#spotlight-img');
  const spotName = $('#spotlight-name');
  const spotRole = $('#spotlight-role');
  const spotCount = $('#spotlight-count');
  const spotProgress = $('#spotlight-progress');
  let spotIdx = 0;

  const renderSpotlight = idx => {
    const list = DATA.statementSection.spotlights;
    spotIdx = (idx + list.length) % list.length;
    const item = list[spotIdx];
    if (spotCopy) spotCopy.innerHTML = `<p>${item.quote}</p><p>${esc(item.secondary)}</p>`;
    if (spotImg) {
      spotImg.src = item.image;
      spotImg.style.objectPosition = item.imagePos || 'center';
      spotImg.alt = item.name;
    }
    if (spotName) spotName.textContent = item.name;
    if (spotRole) spotRole.textContent = item.role;
    if (spotCount) spotCount.textContent = `${spotIdx + 1}/${list.length}`;
    restartAutoBar(spotProgress);
  };
  renderSpotlight(0);

  $('#spotlight-prev')?.addEventListener('click', () => renderSpotlight(spotIdx - 1));
  $('#spotlight-next')?.addEventListener('click', () => renderSpotlight(spotIdx + 1));

  if (spotCard && spotProgress) {
    const pauseSpot = () => { spotCard.dataset.paused = 'true'; };
    const resumeSpot = () => { spotCard.dataset.paused = 'false'; };
    spotCard.addEventListener('mouseenter', pauseSpot);
    spotCard.addEventListener('mouseleave', resumeSpot);
    spotCard.addEventListener('focusin', pauseSpot);
    spotCard.addEventListener('focusout', resumeSpot);
    spotProgress.addEventListener('animationend', () => {
      if (!reducedMotion) renderSpotlight(spotIdx + 1);
    });
  }

  /* 4. Hydrate Three Pillars / Process Section ----------------------- */
  const processHeading = $('#process-heading');
  if (processHeading) processHeading.textContent = DATA.processSection.heading;

  const processSteps = $('#process-steps');
  if (processSteps) {
    processSteps.innerHTML = DATA.processSection.steps.map(step => {
      if (step.cards) {
        return (
          `<article class="step-block reveal">` +
          `<div class="step-two-head"><span class="step-mobile-num" aria-hidden="true">${esc(step.number)}</span><h3 class="step-title">${esc(step.title)}</h3><p class="step-desc">${esc(step.description)}</p></div>` +
          `<div class="step-cards-grid">${step.cards.map(c =>
            `<div class="step-card">` +
            `<div class="step-card-media aspect-${esc(c.aspect)}" data-img-reveal="${imgRevealInit}" data-cursor-grow>` +
            renderMedia({ src: c.image, alt: c.imageAlt, video: c.video, pos: c.imagePos }, ' decoding="async"') +
            `</div><h4>${esc(c.title)}</h4><p>${esc(c.description)}</p></div>`
          ).join('')}</div>` +
          `<div class="step-footer-row"><div class="step-pills">${step.pills.map(p => `<span class="pill-outline-light">${esc(p)}</span>`).join('')}</div><span class="step-ghost-num" aria-hidden="true">${esc(step.number)}</span></div>` +
          `</article>`
        );
      }
      return (
        `<article class="step-block reveal"><div class="step-split">` +
        `<div class="step-photo" data-img-reveal="${imgRevealInit}" data-cursor-grow>` +
        renderMedia({ src: step.image, alt: step.imageAlt, video: step.video, pos: step.imagePos }, ' decoding="async"') +
        `</div><div class="step-side">` +
        `<div><span class="step-mobile-num" aria-hidden="true">${esc(step.number)}</span><h3 class="step-title">${esc(step.title)}</h3><p class="step-desc">${esc(step.description)}</p></div>` +
        `<div class="step-footer-row"><div class="step-pills">${step.pills.map(p => `<span class="pill-outline-light">${esc(p)}</span>`).join('')}</div><span class="step-ghost-num" aria-hidden="true">${esc(step.number)}</span></div>` +
        `</div></div></article>`
      );
    }).join('');
  }

  /* 5. Hydrate FAQ Categories, Accordion & Sidebar Card -------------- */
  const faqHeading = $('#faq-heading');
  if (faqHeading) faqHeading.textContent = DATA.faqSection.heading;
  const faqPrompt = $('#faq-card-prompt');
  if (faqPrompt) faqPrompt.textContent = DATA.faqSection.cardPrompt;

  const faqCardCaption = $('#faq-card-caption');
  const faqCardCount = $('#faq-card-count');
  let faqCardIdx = 0;
  const renderFaqCard = idx => {
    const caps = DATA.faqSection.cardCaptions;
    faqCardIdx = (idx + caps.length) % caps.length;
    if (faqCardCaption) faqCardCaption.textContent = caps[faqCardIdx];
    if (faqCardCount) faqCardCount.textContent = `${faqCardIdx + 1}/${caps.length}`;
  };
  renderFaqCard(0);
  $('#faq-card-prev')?.addEventListener('click', () => renderFaqCard(faqCardIdx - 1));
  $('#faq-card-next')?.addEventListener('click', () => renderFaqCard(faqCardIdx + 1));

  const faqTabsEl = $('#faq-tabs');
  const faqListEl = $('#faq-list');
  let activeFaqCategory = DATA.faqSection.categories[0];

  const renderFaqItems = category => {
    activeFaqCategory = category;
    if (faqTabsEl) {
      $$('.faq-tab-btn', faqTabsEl).forEach(btn => {
        const active = btn.dataset.cat === category;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }
    const items = DATA.faqSection.items[category] || [];
    if (!faqListEl) return;
    faqListEl.innerHTML = items.map((item, i) =>
      `<article class="faq-item${i === 0 ? ' is-open' : ''}">` +
      `<button class="faq-q-btn" type="button" aria-expanded="${i === 0}" aria-controls="faq-a-${i}">` +
      `<span>${esc(item.q)}</span>` +
      `<svg class="faq-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6"/></svg>` +
      `</button>` +
      `<div class="faq-a-panel" id="faq-a-${i}"><div class="faq-a-inner"><p>${esc(item.a)}</p></div></div>` +
      `</article>`
    ).join('');

    const faqRows = $$('.faq-item', faqListEl);
    faqRows.forEach(row => {
      $('.faq-q-btn', row)?.addEventListener('click', () => {
        const willOpen = !row.classList.contains('is-open');
        faqRows.forEach(other => {
          const open = other === row ? willOpen : false;
          other.classList.toggle('is-open', open);
          $('.faq-q-btn', other)?.setAttribute('aria-expanded', String(open));
        });
      });
    });
  };

  if (faqTabsEl) {
    faqTabsEl.innerHTML = DATA.faqSection.categories.map((cat, idx) =>
      `${idx > 0 ? '<span class="faq-tab-sep" aria-hidden="true">/</span>' : ''}` +
      `<button class="faq-tab-btn${idx === 0 ? ' is-active' : ''}" type="button" role="tab" aria-selected="${idx === 0}" data-cat="${esc(cat)}">${esc(cat)}</button>`
    ).join('');
    $$('.faq-tab-btn', faqTabsEl).forEach(btn =>
      btn.addEventListener('click', () => renderFaqItems(btn.dataset.cat))
    );
  }
  renderFaqItems(activeFaqCategory);

  /* 6. Hydrate Original WebGL2 Scramble Wall -> Bold "KM" Monogram --- */
  const scrambleStage = $('#scramble-stage');
  const scrambleCanvas = $('#scramble-canvas');
  const scrambleSr = $('#scramble-sr');

  if (scrambleSr) {
    scrambleSr.innerHTML =
      `<h2>${esc(DATA.scrambleWall.anchorLine)}</h2>` +
      DATA.scrambleWall.columns.map(col => `<p>${esc(col)}</p>`).join('');
  }

  let scrambleRenderer = null;
  if (scrambleCanvas && typeof window.createWebGLScramble === 'function') {
    scrambleRenderer = window.createWebGLScramble(scrambleCanvas, {
      columns: DATA.scrambleWall.columns,
      anchorLine: DATA.scrambleWall.anchorLine,
      reducedMotion
    });
  }

  /* Scramble Wall scroll progress is fed cleanly from updateScrollState() via cached offsets */

  /* 7. Hydrate Closing CTA & Footer ---------------------------------- */
  const closingBg = $('#closing-bg');
  if (closingBg && DATA.closingCta.video) {
    closingBg.innerHTML = renderMedia({
      video: DATA.closingCta.video,
      src: DATA.closingCta.backgroundImage || 'assets/km/ARCH.webp',
      alt: ''
    });
  }
  const closingHeadline = $('#closing-headline');
  const closingFootTitle = $('#closing-foot-title');
  const closingFootText = $('#closing-foot-text');
  const closingStrip = $('#closing-strip');
  if (closingHeadline) closingHeadline.textContent = DATA.closingCta.headline;
  if (closingFootTitle) closingFootTitle.textContent = DATA.closingCta.footnoteTitle;
  if (closingFootText) closingFootText.textContent = DATA.closingCta.footnoteText;
  if (closingStrip) {
    closingStrip.innerHTML = DATA.closingCta.stripItems.map(item => `<span>${esc(item)}</span>`).join('');
  }
  const footerPhilTitle = $('#footer-phil-title');
  const footerPhilText = $('#footer-phil-text');
  if (footerPhilTitle) footerPhilTitle.textContent = DATA.footer.philosophyTitle;
  if (footerPhilText) footerPhilText.textContent = DATA.footer.philosophyText;

  /* Live Bogor / Jakarta Clock (WIB / UTC+7) ------------------------- */
  const closingClock = $('#closing-clock');
  const liveClockNodes = $$('.js-live-clock');
  const updateClocks = () => {
    const now = new Date();
    try {
      const timeStr = new Intl.DateTimeFormat('en-US', {
        timeZone: DATA.person.timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }).format(now);
      const dateStr = new Intl.DateTimeFormat('en-US', {
        timeZone: DATA.person.timezone,
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }).format(now);
      if (closingClock) {
        closingClock.innerHTML = `Bogor / Jakarta, Indonesia, ${esc(timeStr)}<br>${esc(dateStr)} (WIB +07)`;
      }
      liveClockNodes.forEach(n => { n.textContent = `${timeStr} WIB`; });
    } catch (_) {
      if (closingClock) closingClock.textContent = 'Bogor / Jakarta, Indonesia (WIB +07)';
    }
  };
  updateClocks();
  setInterval(updateClocks, 1000);

  /* Cached Scroll Layout Offsets (Zero getBoundingClientRect() During Scroll!) */
  const siteHeader = $('#site-header');
  const navRoleSlot = $('#nav-role-slot');
  const heroMorphEl = $('#hero-morph');
  const heroSectionEl = $('#top');
  const heroClipEl = $('#hero-clip');
  const heroTopMaskEl = $('#hero-top-mask');
  const heroVlineEl = $('#hero-vline');
  const heroHlineEl = $('#hero-hline');
  const heroCrosshairEl = $('#hero-crosshair');
  const heroCtaRow = $('#hero-cta-row');
  const heroCvBtn = $('#hero-cv-btn');
  const heroDarkRailSlot = $('#hero-dark-rail-slot');
  const heroStreamTrack = $('#hero-stream-track');
  const morphLeadEl = $('#morph-lead-preview');
  const darkStage = $('#experience');
  const whiteBridge = $('#credentials');
  const whiteSheet = $('#white-sheet');
  const processSection = $('#process');
  const faqSection = $('#faq');
  const closingCta = $('#contact');
  const caseCards = $$('.case-card');
  const desktopNavLinks = desktopNav ? $$('a[href^="#"]', desktopNav) : [];

  let lastZone = '';
  let lastActiveNav = '';
  let morphProgress = 0;
  let morphPinDistance = 0;

  const offsets = {
    darkTop: 0,
    workTop: 0,
    whiteTop: 0,
    processTop: 0,
    faqTop: 0,
    scrambleTop: 0,
    scrambleH: 0,
    closingTop: 0,
    cases: []
  };

  const recalcOffsets = () => {
    const sy = window.scrollY;
    const topOf = el => (el ? el.getBoundingClientRect().top + sy : Infinity);
    offsets.darkTop = topOf(darkStage);
    offsets.workTop = topOf(caseContainer);
    offsets.whiteTop = topOf(whiteBridge);
    offsets.processTop = topOf(processSection);
    offsets.faqTop = topOf(faqSection);
    offsets.scrambleTop = topOf(scrambleStage);
    offsets.scrambleH = scrambleStage ? scrambleStage.offsetHeight : 0;
    offsets.closingTop = topOf(closingCta);
    offsets.cases = caseCards.map(card => {
      const r = card.getBoundingClientRect();
      return { top: r.top + sy, height: Math.max(1, r.height) };
    });
  };

  const updateScrollState = () => {
    const sy = window.scrollY;
    const vh = Math.max(1, window.innerHeight);
    const desktop = window.innerWidth >= 768;

    // 1. Zone-Aware Header State (hero -> dark -> light -> closing) using cached offsets
    if (siteHeader) {
      let zone = 'hero';
      if (offsets.closingTop - sy < 220) zone = 'closing';
      else if (offsets.whiteTop - sy < 110) zone = 'light';
      else if (offsets.darkTop - sy < 110 || (desktop && morphProgress > 0.94)) zone = 'dark';
      if (zone !== lastZone) {
        siteHeader.dataset.zone = zone;
        lastZone = zone;
      }
    }

    // 2. Sticky Left Rail Sync with Case Studies on Desktop (>= 768px)
    if (caseContainer && desktop && offsets.cases.length) {
      if (offsets.workTop - sy < vh * 0.62) {
        let bestIdx = 0;
        let bestPct = 0.2;
        const triggerY = sy + vh * 0.55;
        for (let i = 0; i < offsets.cases.length; i++) {
          const c = offsets.cases[i];
          if (c.top <= triggerY) {
            bestIdx = i;
            bestPct = clamp((triggerY - c.top) / c.height, 0.12, 1);
          }
        }
        setRailContext('cases', bestIdx, bestPct);
      } else {
        setRailContext('intro');
      }
    }

    // 3. WebGL2 Scramble Wall -> Bold "KM" Monogram (pure numeric check; WebGL skips draw when offscreen via IO!)
    if (scrambleRenderer && scrambleStage && sy > offsets.scrambleTop - vh - 240 && sy < offsets.scrambleTop + offsets.scrambleH + 240) {
      const relTop = offsets.scrambleTop - sy;
      const scrollable = Math.max(1, offsets.scrambleH - vh);
      const p = clamp(-relTop / scrollable, 0, 1);
      const enterP = clamp((vh * 0.90 - relTop) / (vh * 0.72), 0, 1);
      scrambleRenderer.render(p, enterP);
    }

    // 4. Deterministic Active Nav Scroll-Spy (Zero DOM reads!)
    if (desktopNavLinks.length) {
      let activeId = '#top';
      if (!(desktop && morphProgress < 0.88 && sy < Math.max(400, morphPinDistance * 0.88))) {
        const thresh = sy + vh * 0.44;
        if (offsets.darkTop <= thresh) activeId = '#experience';
        if (offsets.workTop <= thresh) activeId = '#work';
        if (offsets.processTop <= thresh) activeId = '#process';
        if (offsets.faqTop <= thresh) activeId = '#faq';
      }
      if (activeId !== lastActiveNav) {
        lastActiveNav = activeId;
        desktopNavLinks.forEach(l => {
          if (l.getAttribute('href') === activeId) l.setAttribute('aria-current', 'true');
          else l.removeAttribute('aria-current');
        });
      }
    }
  };

  /* Viewport-Gated Ambient Ken Burns + Marquee Pause (0% Offscreen GPU Churn!) */
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const ambientNodes = [
      $('#hero-reel'),
      $('#closing-bg'),
      ...$$('.step-photo'),
      ...$$('.step-card-media')
    ].filter(Boolean);
    ambientNodes.forEach(n => n.classList.add('kb-slot'));
    const kbObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle('is-ambient-live', entry.isIntersecting);
      });
    }, { rootMargin: '60px 0px' });
    ambientNodes.forEach(n => kbObs.observe(n));

    const marqueeEl = $('.org-marquee');
    if (marqueeEl) {
      const mqObs = new IntersectionObserver(entries => {
        marqueeEl.classList.toggle('is-offscreen', !entries[0]?.isIntersecting);
      }, { rootMargin: '80px 0px' });
      mqObs.observe(marqueeEl);
    }
  }

  /* ========================================================================
     ONE SINGLE Unified Ticker: Lenis + GSAP ScrollTrigger + Custom Cursor
     ======================================================================== */
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (!reducedMotion && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.1,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2
    });
    window.__lenis = lenis;

    lenis.on('scroll', () => {
      if (ScrollTrigger) ScrollTrigger.update();
      updateScrollState();
    });
  }

  // Single unified 60-200Hz loop (Lenis + Delta-Time Cursor; zero duplicate rAF loops!)
  if (gsap) {
    gsap.ticker.add((time, deltaTime) => {
      if (lenis) lenis.raf(time * 1000);
      cursorTick(deltaTime * 0.001);
    });
    gsap.ticker.lagSmoothing(0);
  } else {
    let lastT = performance.now();
    const fallbackRaf = now => {
      const dt = (now - lastT) * 0.001;
      lastT = now;
      if (lenis) lenis.raf(now);
      cursorTick(dt);
      requestAnimationFrame(fallbackRaf);
    };
    requestAnimationFrame(fallbackRaf);
  }

  if (gsap && ScrollTrigger && !reducedMotion) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();

    /* DESKTOP (>= 768px — matches Baseline md:768px): 100% GPU-Composited Hero->Dark Morph + White Sheet + Word Convergence */
    mm.add('(min-width: 768px)', () => {
      document.documentElement.classList.add('has-morph');

      // Pre-measure hero geometry once on mount / resize (zero layout reads during scroll!)
      let vw = Math.max(768, window.innerWidth);
      let vh = Math.max(480, window.innerHeight);
      let darkRailFrac = vw <= 1080 ? 0.34 : 0.292;
      let startCtaY = 280;
      let startReelScale = 0.61;
      let startReelDy = 380;
      let expandedReelH = 480;
      let lastLitWords = -1;
      let lastDarkLines = false;
      let lastDarkCta = false;
      let lastCompact = false;
      let introCleared = false;

      const measureHeroMetrics = () => {
        vw = Math.max(768, window.innerWidth);
        vh = Math.max(480, window.innerHeight);
        darkRailFrac = vw <= 1080 ? 0.34 : 0.292;
        const introH = heroIntro ? heroIntro.offsetHeight : 156;
        const ctaH = heroCtaRow ? heroCtaRow.offsetHeight : 38;
        // Exact resting Y inside row 1 (59.5vh tall, 26px bottom pad + introH + 24px gap + ctaH)
        startCtaY = Math.max(108, Math.round(vh * 0.595 - 26 - introH - 24 - ctaH));

        const edge = clamp(14.5 + vw * 0.00665, 17, 26);
        const heroRightW = Math.max(240, vw * 0.445 - 24 - edge);
        const finalRightW = Math.max(320, vw * (1 - darkRailFrac) - 24 - edge);
        expandedReelH = heroReel ? heroReel.offsetHeight : Math.min(520, (vh - 180) * 0.74);
        const heroAvailH = Math.max(200, vh * 0.405 - 48);
        startReelScale = clamp(Math.min(heroRightW / finalRightW, heroAvailH / Math.max(1, expandedReelH)), 0.45, 0.78);
        startReelDy = Math.round(vh * 0.595 + 24 - 152);
      };
      measureHeroMetrics();

      const applyMorphFrame = p => {
        morphProgress = p;

        if (!introCleared && p > 0.002 && heroSectionEl) {
          heroSectionEl.classList.remove('hero-play');
          introCleared = true;
        }

        // 1. Crosshair Glide: pure GPU translate3d (55.5vw -> darkRailFrac, 59.5vh -> 152px)
        const gT = smoothstep(0.0, 0.50, p);
        const endColR = (1 - darkRailFrac) * 100;
        const colR = lerp(44.5, endColR, gT);
        const endRowT = (152 / vh) * 100;
        const rowT = lerp(59.5, endRowT, gT);
        const lineDx = -gT * ((0.555 - darkRailFrac) * vw);
        const lineDy = -gT * (vh * 0.595 - 152);

        if (heroCrosshairEl) {
          heroCrosshairEl.style.setProperty('--col-r', colR.toFixed(2));
          heroCrosshairEl.style.setProperty('--row-t', rowT.toFixed(2));
          heroCrosshairEl.style.transform = `translate3d(${lineDx.toFixed(1)}px, ${lineDy.toFixed(1)}px, 0)`;
        }
        if (heroVlineEl) heroVlineEl.style.transform = `translate3d(${lineDx.toFixed(1)}px, 0, 0)`;
        if (heroHlineEl) heroHlineEl.style.transform = `translate3d(0, ${lineDy.toFixed(1)}px, 0)`;

        // 2. Exact .hero-clip Obsidian Wipe (#cdcdcd -> #131313 via power3.in opacity — ZERO repaint!)
        const bgRaw = clamp(p / 0.48, 0, 1);
        const bgEase = bgRaw * bgRaw * bgRaw; // GSAP power3.in
        if (heroClipEl) heroClipEl.style.opacity = bgEase.toFixed(3);
        if (heroTopMaskEl) heroTopMaskEl.style.opacity = smoothstep(0.45, 0.50, p).toFixed(3);

        // Single-transition dark line / dark CTA / compact label toggles (ZERO per-frame CSS var cascade!)
        const darkLines = p >= 0.32;
        if (darkLines !== lastDarkLines && heroMorphEl) {
          lastDarkLines = darkLines;
          heroMorphEl.classList.toggle('is-dark-lines', darkLines);
        }
        const darkCta = p >= 0.35;
        if (darkCta !== lastDarkCta && heroMorphEl) {
          lastDarkCta = darkCta;
          heroMorphEl.classList.toggle('is-dark-cta', darkCta);
        }
        const compactCta = p >= 0.22;
        if (compactCta !== lastCompact && heroCvBtn) {
          lastCompact = compactCta;
          heroCvBtn.classList.toggle('is-compact', compactCta);
        }

        // 3. Single Unified CTA Row glides smoothly via pure GPU transform -> exact y = 102px (18px above 152px hairline!)
        const ctaT = smoothstep(0.02, 0.46, p);
        if (heroCtaRow) {
          const ctaY = lerp(startCtaY, 102, ctaT);
          const ctaSc = lerp(1, 0.875, ctaT);
          heroCtaRow.style.transform = `translate3d(0, ${ctaY.toFixed(1)}px, 0) scale(${ctaSc.toFixed(4)})`;
        }

        // 4. Nav Role Slot rides vertical crosshair purely via GPU transform (zero left: layout thrash!)
        if (siteHeader && navRoleSlot) {
          const morphing = p > 0.002 && p < 0.99;
          siteHeader.classList.toggle('is-morphing', morphing);
          if (p < 0.99) {
            navRoleSlot.style.transform = `translate3d(${lineDx.toFixed(1)}px, 0, 0)`;
          } else {
            navRoleSlot.style.transform = '';
          }
        }

        // 5. Fade out hero intro, headline, and bottom-left hero KPIs cleanly
        if (heroIntro) heroIntro.style.opacity = (1 - smoothstep(0.0, 0.14, p)).toFixed(3);
        if (heroHeadline) heroHeadline.style.opacity = (1 - smoothstep(0.02, 0.24, p)).toFixed(3);
        if (heroKpis) heroKpis.style.opacity = (1 - smoothstep(0.04, 0.26, p)).toFixed(3);

        // 6. Uniformly scale Hero Reel from bottom-right 44.5vw quadrant -> full 70.8vw dark stage (ZERO height resize!)
        if (heroReel) {
          const rSc = lerp(startReelScale, 1, gT);
          const rDy = lerp(startReelDy, 24, gT);
          heroReel.style.transform = `translate3d(0, ${rDy.toFixed(1)}px, 0) scale(${rSc.toFixed(4)})`;
        }

        // Reveal & scroll .hero-stream-track upward from p = 0.46 -> 0.96 so Dark Lead lands at exact y = 196px
        if (morphLeadEl) {
          morphLeadEl.style.opacity = smoothstep(0.40, 0.54, p).toFixed(3);
        }
        const trackT = smoothstep(0.46, 0.96, p);
        if (heroStreamTrack) {
          const ty = -trackT * (expandedReelH + 24);
          heroStreamTrack.style.transform = trackT > 0.001 ? `translate3d(0, ${ty.toFixed(1)}px, 0)` : '';
        }

        // Word-by-word Dark Lead Manifesto brightening (only touches DOM when count actually changes!)
        if (morphLeadWords.length) {
          const litProg = clamp((p - 0.50) / 0.36, 0, 1);
          const litCount = Math.floor(litProg * (morphLeadWords.length + 1));
          if (litCount !== lastLitWords) {
            lastLitWords = litCount;
            for (let i = 0; i < morphLeadWords.length; i++) {
              morphLeadWords[i].classList.toggle('is-lit', i < litCount);
            }
          }
        }

        // 7. Rise Dark Rail intro + 2,000+ KPI cleanly into bottom-left 29.2% rail (p = 0.56 -> 0.86)
        const railIn = smoothstep(0.56, 0.86, p);
        if (heroDarkRailSlot) {
          heroDarkRailSlot.style.opacity = railIn.toFixed(3);
          heroDarkRailSlot.style.transform = `translate3d(0, ${((1 - railIn) * 18).toFixed(1)}px, 0)`;
        }

        // 8. Zero-seam handoff onto live #experience at p >= 0.97
        if (heroMorphEl) {
          if (p >= 0.97) {
            const out = clamp(1 - (p - 0.97) / 0.03, 0, 1);
            heroMorphEl.style.opacity = out.toFixed(3);
            heroMorphEl.style.pointerEvents = p >= 0.99 ? 'none' : '';
            heroMorphEl.style.visibility = p >= 0.995 ? 'hidden' : '';
          } else {
            heroMorphEl.style.opacity = '1';
            heroMorphEl.style.pointerEvents = '';
            heroMorphEl.style.visibility = '';
          }
        }
      };

      if (heroMorphEl) {
        const calcDist = () => {
          morphPinDistance = Math.round(window.innerHeight * 1.4);
          return morphPinDistance;
        };
        ScrollTrigger.create({
          trigger: heroMorphEl,
          start: 'top top',
          end: () => `+=${calcDist()}`,
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: self => {
            applyMorphFrame(self.progress);
            updateScrollState();
          },
          onRefresh: self => {
            measureHeroMetrics();
            applyMorphFrame(self.progress);
          }
        });
      }

      // 2. Expanding White Sheet: margin-top:-100vh, scale(0.5 -> 1), origin-top, scrub: 0.5
      if (whiteBridge && whiteSheet) {
        gsap.fromTo(
          whiteSheet,
          { scale: 0.5 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: whiteBridge,
              start: 'top bottom',
              end: 'top 20%',
              scrub: 0.5,
              invalidateOnRefresh: true
            }
          }
        );

        ScrollTrigger.create({
          trigger: whiteBridge,
          start: 'top top',
          onEnter: () => {
            document.documentElement.classList.add('bg-is-white');
            document.body.classList.add('bg-is-white');
          },
          onLeaveBack: () => {
            document.documentElement.classList.remove('bg-is-white');
            document.body.classList.remove('bg-is-white');
          }
        });
      }

      // 3. Statement Horizontal Word Convergence (clamped outward spread -> x: 0, power4.inOut)
      if (statementEl && whiteBridge) {
        const words = $$('.about-word', statementEl);
        if (words.length) {
          const calcOffsets = () => {
            const halfW = Math.max(1, statementEl.clientWidth * 0.5);
            return words.map(w => {
              const mid = w.offsetLeft + w.offsetWidth * 0.5;
              const norm = (mid - halfW) / halfW;
              return Math.round(clamp(norm * 88, -76, 76));
            });
          };
          let wordOffsets = calcOffsets();
          gsap.fromTo(
            words,
            { x: i => wordOffsets[i] || 0 },
            {
              x: 0,
              stagger: 0.02,
              ease: 'power4.inOut',
              scrollTrigger: {
                trigger: whiteBridge,
                start: 'top bottom',
                end: () => `+=${Math.round(window.innerHeight * 0.88)}`,
                scrub: true,
                invalidateOnRefresh: true,
                onRefreshInit: () => {
                  gsap.set(words, { x: 0 });
                  wordOffsets = calcOffsets();
                }
              }
            }
          );
        }
      }

      // Apply exact resting frame immediately on mount
      applyMorphFrame(0);

      return () => {
        document.documentElement.classList.remove('has-morph', 'bg-is-white');
        document.body.classList.remove('bg-is-white');
        morphProgress = 0;
        morphPinDistance = 0;
        if (siteHeader) siteHeader.classList.remove('is-morphing');
        if (navRoleSlot) navRoleSlot.style.transform = '';
        if (heroMorphEl) {
          heroMorphEl.classList.remove('is-dark-lines', 'is-dark-cta');
          heroMorphEl.style.opacity = '';
          heroMorphEl.style.pointerEvents = '';
          heroMorphEl.style.visibility = '';
        }
        if (heroCvBtn) heroCvBtn.classList.remove('is-compact');
        if (heroClipEl) heroClipEl.style.opacity = '';
        if (heroTopMaskEl) heroTopMaskEl.style.opacity = '';
        if (heroVlineEl) heroVlineEl.style.transform = '';
        if (heroHlineEl) heroHlineEl.style.transform = '';
        if (heroCrosshairEl) heroCrosshairEl.style.transform = '';
        if (heroCtaRow) heroCtaRow.style.transform = '';
        if (heroIntro) heroIntro.style.opacity = '';
        if (heroHeadline) heroHeadline.style.opacity = '';
        if (heroKpis) heroKpis.style.opacity = '';
        if (heroReel) heroReel.style.transform = '';
        if (heroStreamTrack) heroStreamTrack.style.transform = '';
        if (morphLeadEl) morphLeadEl.style.opacity = '';
        if (heroDarkRailSlot) { heroDarkRailSlot.style.opacity = ''; heroDarkRailSlot.style.transform = ''; }
      };
    });

    /* MOBILE (<= 767px): Gentle White-Sheet Entry + Statement Word Opacity Scrub (0 -> 1, stagger 0.04) */
    mm.add('(max-width: 767px)', () => {
      if (whiteBridge && whiteSheet) {
        gsap.fromTo(
          whiteSheet,
          { scale: 0.92 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: whiteBridge,
              start: 'top bottom',
              end: 'top 35%',
              scrub: 0.5
            }
          }
        );
      }
      if (statementEl) {
        const words = $$('.about-word', statementEl);
        if (words.length) {
          gsap.fromTo(
            words,
            { opacity: 0.14 },
            {
              opacity: 1,
              stagger: 0.04,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: statementEl,
                start: 'top 90%',
                end: 'top 30%',
                scrub: true
              }
            }
          );
        }
      }
    });

    ScrollTrigger.addEventListener('refresh', () => {
      recalcOffsets();
      updateScrollState();
    });

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
    }, { once: true });
  }

  let resizeTimer = 0;
  if (!lenis) {
    addEventListener('scroll', updateScrollState, { passive: true });
  }
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      scrambleRenderer?.resize();
      refreshCursorMagCache();
      if (ScrollTrigger) ScrollTrigger.refresh();
      else {
        recalcOffsets();
        updateScrollState();
      }
    }, 140);
  }, { passive: true });
  recalcOffsets();
  updateScrollState();

  /* Smooth Internal Anchor Scrolling via Lenis ----------------------- */
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#' || href === '#evidentia-lightbox') return;
    const target = $(href);
    if (!target) return;
    event.preventDefault();
    closeMobileMenu();
    if (lenis) {
      let dest = target;
      let offset = innerWidth >= 768 ? -156 : -76;
      if (href === '#top') {
        dest = 0;
        offset = 0;
      } else if (href === '#experience' && document.documentElement.classList.contains('has-morph')) {
        dest = morphPinDistance || Math.round(window.innerHeight * 1.45);
        offset = 0;
      }
      lenis.scrollTo(dest, { offset, duration: 1.15 });
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  });

  /* Active Section Nav Scroll-Spy handled deterministically inside onFrame() */

  /* Progressive Text & Image Scale-Down Scroll Reveals --------------- */
  if ('IntersectionObserver' in window && !reducedMotion) {
    const reveals = $$('.reveal');
    const revObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revObs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 });
    reveals.forEach(el => revObs.observe(el));

    const imgReveals = $$('[data-img-reveal="pending"]');
    const imgObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.dataset.imgReveal = 'in';
        imgObs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -30px 0px', threshold: 0.08 });
    imgReveals.forEach(el => imgObs.observe(el));
  } else {
    $$('.reveal').forEach(el => el.classList.add('is-in'));
    $$('[data-img-reveal]').forEach(el => { el.dataset.imgReveal = 'in'; });
  }

  /* Mobile Fullscreen Menu ------------------------------------------- */
  const mobileBtn = $('#mobile-menu-btn');
  const mobileOverlay = $('#mobile-menu-overlay');
  function closeMobileMenu(focusBack = false) {
    if (!mobileOverlay || mobileOverlay.hidden) return;
    mobileOverlay.classList.remove('is-open');
    mobileBtn?.classList.remove('active');
    mobileBtn?.setAttribute('aria-expanded', 'false');
    mobileBtn?.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
    syncScrollLock();
    setTimeout(() => { mobileOverlay.hidden = true; }, 280);
    if (focusBack) mobileBtn?.focus();
  }

  mobileBtn?.addEventListener('click', () => {
    if (!mobileOverlay) return;
    if (mobileOverlay.hidden) {
      mobileOverlay.hidden = false;
      requestAnimationFrame(() => mobileOverlay.classList.add('is-open'));
      mobileBtn.classList.add('active');
      mobileBtn.setAttribute('aria-expanded', 'true');
      mobileBtn.setAttribute('aria-label', 'Close menu');
      document.body.classList.add('menu-open');
      syncScrollLock();
    } else {
      closeMobileMenu();
    }
  });
  $$('a', mobileOverlay).forEach(a => a.addEventListener('click', () => closeMobileMenu()));
  addEventListener('resize', () => { if (innerWidth >= 768) closeMobileMenu(); }, { passive: true });

  /* 774px Slide-Over Contact & Full CV Drawer ------------------------ */
  const drawer = $('#contact-drawer');
  const drawerBackdrop = $('#drawer-backdrop');
  const drawerClose = $('#drawer-close');
  let drawerOpener = null;

  const openDrawer = opener => {
    if (!drawer || !drawerBackdrop) return;
    closeMobileMenu();
    closeLightbox(false);
    drawerOpener = opener || document.activeElement;
    drawer.hidden = false;
    drawerBackdrop.hidden = false;
    requestAnimationFrame(() => {
      drawer.classList.add('is-open');
      drawerBackdrop.classList.add('is-open');
    });
    document.body.classList.add('drawer-open');
    syncScrollLock();
    setTimeout(() => {
      drawerClose?.focus();
      refreshCursorMagCache();
    }, 60);
    setTimeout(refreshCursorMagCache, 480);
  };

  const closeDrawer = (restoreFocus = true) => {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-open');
    drawerBackdrop?.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
    refreshCursorMagCache();
    syncScrollLock();
    setTimeout(() => {
      drawer.hidden = true;
      if (drawerBackdrop) drawerBackdrop.hidden = true;
    }, 340);
    if (restoreFocus && drawerOpener instanceof HTMLElement) drawerOpener.focus();
  };

  document.addEventListener('click', event => {
    const trigger = event.target.closest('.js-open-drawer');
    if (trigger) {
      event.preventDefault();
      openDrawer(trigger);
    }
  });
  drawerClose?.addEventListener('click', () => closeDrawer());
  drawerBackdrop?.addEventListener('click', () => closeDrawer());

  /* Evidentia Lightbox Modal ----------------------------------------- */
  const lightbox = $('#lightbox');
  const lightboxClose = $('#lightbox-close');
  let lightboxOpener = null;

  function openLightbox(opener) {
    if (!lightbox) return;
    lightboxOpener = opener || document.activeElement;
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    document.body.classList.add('modal-open');
    syncScrollLock();
    setTimeout(() => {
      lightboxClose?.focus();
      refreshCursorMagCache();
    }, 80);
  }

  function closeLightbox(restoreFocus = true) {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    refreshCursorMagCache();
    syncScrollLock();
    setTimeout(() => { lightbox.hidden = true; }, 260);
    if (restoreFocus && lightboxOpener instanceof HTMLElement) lightboxOpener.focus();
  }

  document.addEventListener('click', event => {
    const lb = event.target.closest('.js-open-lightbox');
    if (lb) {
      event.preventDefault();
      openLightbox(lb);
    }
  });
  document.addEventListener('keydown', event => {
    if ((event.key === 'Enter' || event.key === ' ') && document.activeElement?.classList.contains('js-open-lightbox')) {
      event.preventDefault();
      openLightbox(document.activeElement);
    } else if (event.key === 'Escape') {
      if (lightbox && !lightbox.hidden) closeLightbox();
      else if (drawer && !drawer.hidden) closeDrawer();
      else if (mobileOverlay && !mobileOverlay.hidden) closeMobileMenu(true);
    }
  });
  lightboxClose?.addEventListener('click', () => closeLightbox());
  lightbox?.addEventListener('click', event => {
    if (event.target === lightbox) closeLightbox();
  });

  /* Copy Email Buttons ----------------------------------------------- */
  document.addEventListener('click', async event => {
    const btn = event.target.closest('.js-copy-email');
    if (!btn) return;
    const ok = await copyText(DATA.person.email);
    showToast(ok ? `Copied ${DATA.person.email}` : DATA.person.email);
  });

  /* Contact Form (FormSubmit AJAX preserved) ------------------------- */
  const form = $('#contact-form');
  const subjectInput = $('#form-subject');
  const topicChips = $$('.topic-chip');

  topicChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const wasActive = chip.classList.contains('is-active');
      topicChips.forEach(c => c.classList.remove('is-active'));
      if (!wasActive) {
        chip.classList.add('is-active');
        if (subjectInput) subjectInput.value = `Portfolio inquiry — ${chip.dataset.topic}`;
      } else if (subjectInput) {
        subjectInput.value = 'New message from khaerulmoenawar portfolio';
      }
    });
  });

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const btn = $('#send-button', form);
    const status = $('#form-status');
    const origLabel = btn?.dataset.btnLabel || 'Send message';
    const origIcon = btn?.dataset.btnIcon || 'diag';

    const setStatus = (txt, cls = '') => {
      if (!status) return;
      status.textContent = txt;
      status.className = `form-status ${cls}`.trim();
    };

    if (btn) {
      btn.disabled = true;
      setButtonLabel(btn, 'Sending…', 'none');
    }
    setStatus('Sending your message…');

    try {
      const endpoint = form.action.includes('/ajax/')
        ? form.action
        : form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false || json.success === 'false') throw new Error('Send failed');

      form.reset();
      topicChips.forEach(c => c.classList.remove('is-active'));
      if (subjectInput) subjectInput.value = 'New message from khaerulmoenawar portfolio';
      if (btn) setButtonLabel(btn, 'Message sent ✓', 'none');
      setStatus('Thank you — your message has been delivered.', 'ok');
      showToast('Message delivered — thank you!');
    } catch (_) {
      if (btn) setButtonLabel(btn, 'Try again', 'diag');
      setStatus('Could not send right now. Please email khaerulramdanipsi@gmail.com directly.', 'err');
      showToast('Could not send — try emailing directly');
    } finally {
      setTimeout(() => {
        if (btn) {
          setButtonLabel(btn, origLabel, origIcon);
          btn.disabled = false;
        }
      }, 3200);
    }
  });

  /* Dynamic Copyright Year ------------------------------------------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
