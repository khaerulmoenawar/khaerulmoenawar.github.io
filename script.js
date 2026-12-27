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
     1024x1024 Canvas 2D Procedural Film Grain (Exact Baseline i9vEpq)
     ======================================================================== */
  const initFilmGrain = () => {
    const canvas = $('#grain-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const build = () => {
      canvas.width = 1024;
      canvas.height = 1024;
      const img = ctx.createImageData(1024, 1024);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
        d[i + 3] = 6;
      }
      ctx.putImageData(img, 0, 0);
    };
    if ('requestIdleCallback' in window) {
      requestIdleCallback(build, { timeout: 600 });
    } else {
      setTimeout(build, 60);
    }
  };
  initFilmGrain();

  /* ========================================================================
     Exact 1:1 Baseline 7-State Difference-Blend Custom Cursor
     (Idle 0.28 dot, 42px link arrow clip-path, 34px media grow, 62x26 details,
      29px rotating FAQ chevron, 58x28 carousel < >, magnetic close pull)
     ======================================================================== */
  const initDiffCursor = () => {
    if (reducedMotion || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const wrap = $('#diff-cursor');
    const shape = $('#diff-cursor-shape');
    const arrowEl = $('#diff-cursor-arrow');
    const chevEl = $('#diff-cursor-chevrons');
    const faqEl = $('#diff-cursor-faq');
    const detailsEl = $('#diff-cursor-details');
    if (!wrap || !shape) return;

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
    let lastMoveTime = 0;

    // State flags
    let isLink = false;
    let isGrow = false;
    let isDetails = false;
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
      } else if (isDetails) {
        shape.style.width = '62px';
        shape.style.height = '26px';
        shape.style.transform = 'translate(-50%, -50%) scale(1)';
        arrowEl.style.clipPath = CLIP_CLOSED;
        chevEl.style.opacity = '0';
        faqEl.style.opacity = '0';
        detailsEl.style.opacity = '1';
        wrap.dataset.state = 'details';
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

    const getUnshiftedCenter = el => {
      const r = el.getBoundingClientRect();
      let tx = 0;
      let ty = 0;
      if (el === magEl) {
        const tr = getComputedStyle(el).translate;
        if (tr && tr !== 'none') {
          const parts = tr.split(' ');
          tx = parseFloat(parts[0]) || 0;
          ty = parseFloat(parts[1]) || 0;
        }
      }
      return { x: r.left + r.width * 0.5 - tx, y: r.top + r.height * 0.5 - ty, w: r.width, h: r.height };
    };

    const hideCursor = () => {
      visible = false;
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
      const nextDetails = !nextCarousel && !nextFaq && !!target.closest('[data-cursor="details"]');
      const nextGrow = !nextCarousel && !nextFaq && !nextDetails && !!target.closest('[data-cursor-grow]');
      const nextLink = !!target.closest(INTERACTIVE_SEL);

      if (
        nextFaq !== faqDir ||
        nextCarousel !== isCarousel ||
        nextDetails !== isDetails ||
        nextGrow !== isGrow ||
        nextLink !== isLink
      ) {
        faqDir = nextFaq;
        isCarousel = nextCarousel;
        isDetails = nextDetails;
        isGrow = nextGrow;
        isLink = nextLink;
        applyVisualState();
      }
    };

    const tick = () => {
      if (visible) {
        // Magnetic detection for visible [data-cursor-close] targets (Drawer/Lightbox ×)
        let best = null;
        let bestDist = Infinity;
        let bestInfo = null;
        const magNodes = document.querySelectorAll('[data-cursor-close]');
        for (let i = 0; i < magNodes.length; i++) {
          const el = magNodes[i];
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          const info = getUnshiftedCenter(el);
          const dist = Math.hypot(mouseX - info.x, mouseY - info.y);
          const radius = Math.max(44, Math.max(info.w, info.h) * 1.15);
          if (dist < radius && dist < bestDist) {
            bestDist = dist;
            best = el;
            bestInfo = info;
            magRadius = radius;
          }
        }

        if (best && bestInfo) {
          if (magEl !== best) {
            if (magEl) magEl.style.translate = '';
            magEl = best;
            magCurX = 0;
            magCurY = 0;
          }
          magCenterX = bestInfo.x;
          magCenterY = bestInfo.y;
          magW = Math.round(bestInfo.w) + 6;
          magH = Math.round(bestInfo.h) + 6;
          magTargetX = (mouseX - bestInfo.x) * 0.28;
          magTargetY = (mouseY - bestInfo.y) * 0.28;
          targetX = bestInfo.x + magTargetX;
          targetY = bestInfo.y + magTargetY;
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

        if (magEl) {
          magCurX = lerp(magCurX, magTargetX, 0.28);
          magCurY = lerp(magCurY, magTargetY, 0.28);
          if ((!magHeld && Math.abs(magCurX) < 0.05 && Math.abs(magCurY) < 0.05) || !magEl.isConnected) {
            magEl.style.translate = '';
            magEl = null;
          } else {
            magEl.style.translate = `${magCurX.toFixed(2)}px ${magCurY.toFixed(2)}px`;
          }
        }

        const nx = lerp(curX, targetX, 0.28);
        const ny = lerp(curY, targetY, 0.28);
        if (Math.abs(nx - curX) > 0.01 || Math.abs(ny - curY) > 0.01) {
          curX = nx;
          curY = ny;
          wrap.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    window.addEventListener('mousemove', e => {
      const now = performance.now();
      const jumped = now - lastMoveTime > 100 && Math.hypot(e.clientX - mouseX, e.clientY - mouseY) > 40;
      lastMoveTime = now;
      mouseX = e.clientX;
      mouseY = e.clientY;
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

    // Relay clicks within magnetic hold radius + refresh FAQ chevron direction immediately on click
    window.addEventListener('click', e => {
      if (magHeld && magEl && !magEl.contains(e.target) && Math.hypot(e.clientX - magCenterX, e.clientY - magCenterY) < magRadius) {
        e.preventDefault();
        e.stopPropagation();
        magEl.click();
        return;
      }
      if (e.target instanceof Element && e.target.closest('.faq-q-btn')) {
        requestAnimationFrame(() => evaluateHover(e.target));
      }
    }, true);

    document.documentElement.addEventListener('mouseleave', hideCursor);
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
        `<div class="${heroCls}" data-img-reveal="${imgRevealInit}" data-cursor="details"${heroRole}>${renderMedia(cs.heroMedia, ' decoding="async"')}</div>` +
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

  const updateScrambleWall = () => {
    if (!scrambleStage || !scrambleRenderer) return;
    const rect = scrambleStage.getBoundingClientRect();
    if (rect.bottom < -220 || rect.top > innerHeight + 220) return;
    const scrollable = Math.max(1, scrambleStage.offsetHeight - innerHeight);
    const p = clamp(-rect.top / scrollable, 0, 1);
    const enterP = clamp((innerHeight * 0.90 - rect.top) / (innerHeight * 0.72), 0, 1);
    scrambleRenderer.render(p, enterP);
  };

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

  /* Unified 60fps Scroll Loop ---------------------------------------- */
  const siteHeader = $('#site-header');
  const heroMorphEl = $('#hero-morph');
  const heroCtaRow = $('#hero-cta-row');
  const heroDarkRailSlot = $('#hero-dark-rail-slot');
  const heroStreamTrack = $('#hero-stream-track');
  const darkStage = $('#experience');
  const whiteBridge = $('#credentials');
  const whiteSheet = $('#white-sheet');
  const closingCta = $('#contact');
  const caseCards = $$('.case-card');
  let lastZone = '';
  let morphProgress = 0;

  const onFrame = () => {
    rafQueued = false;
    const vh = Math.max(1, innerHeight);
    const desktop = innerWidth >= 768;

    // 1. Zone-Aware Header State (hero -> dark -> light -> closing)
    if (siteHeader) {
      const dr = darkStage?.getBoundingClientRect();
      const wr = whiteBridge?.getBoundingClientRect();
      const cr = closingCta?.getBoundingClientRect();
      let zone = 'hero';
      if (cr && cr.top < 220) zone = 'closing';
      else if (wr && wr.top < 110) zone = 'light';
      else if ((dr && dr.top < 110) || (desktop && morphProgress > 0.94)) zone = 'dark';
      if (zone !== lastZone) {
        siteHeader.dataset.zone = zone;
        lastZone = zone;
      }
    }

    // 2. Sticky Left Rail Sync with Case Studies on Desktop (>= 768px)
    if (caseContainer && desktop) {
      const workRect = caseContainer.getBoundingClientRect();
      if (workRect.top < vh * 0.62) {
        let bestIdx = 0;
        let bestPct = 0.2;
        caseCards.forEach((card, idx) => {
          const r = card.getBoundingClientRect();
          if (r.top <= vh * 0.55) {
            bestIdx = idx;
            const total = Math.max(1, r.height);
            bestPct = clamp((vh * 0.55 - r.top) / total, 0.12, 1);
          }
        });
        setRailContext('cases', bestIdx, bestPct);
      } else {
        setRailContext('intro');
      }
    }

    // 3. WebGL2 Scramble Wall -> Bold "KM" Monogram
    updateScrambleWall();

    // 4. Deterministic Active Nav Scroll-Spy (100% accurate across pinned Hero & all sections)
    if (desktopNav) {
      const navLinks = $$('a[href^="#"]', desktopNav);
      let activeId = '#top';
      if (desktop && morphProgress < 0.88 && window.scrollY < Math.max(400, morphPinDistance * 0.88)) {
        activeId = '#top';
      } else {
        const order = ['#experience', '#work', '#process', '#faq'];
        const threshold = vh * 0.44;
        for (let i = 0; i < order.length; i++) {
          const el = $(order[i]);
          if (el && el.getBoundingClientRect().top <= threshold) {
            activeId = order[i];
          }
        }
      }
      navLinks.forEach(l => {
        if (l.getAttribute('href') === activeId) l.setAttribute('aria-current', 'true');
        else l.removeAttribute('aria-current');
      });
    }
  };

  const scheduleFrame = () => {
    if (!rafQueued) {
      rafQueued = true;
      requestAnimationFrame(onFrame);
    }
  };

  /* ========================================================================
     GSAP + ScrollTrigger + Lenis Synchronized Choreography (Baseline 1:1)
     ======================================================================== */
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (!reducedMotion && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4
    });
    window.__lenis = lenis;

    lenis.on('scroll', () => {
      if (ScrollTrigger) ScrollTrigger.update();
      scheduleFrame();
    });

    if (gsap) {
      gsap.ticker.add(time => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      const rafLoop = time => {
        lenis.raf(time);
        requestAnimationFrame(rafLoop);
      };
      requestAnimationFrame(rafLoop);
    }
  }

  let morphPinDistance = 0;

  if (gsap && ScrollTrigger && !reducedMotion) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();

    /* DESKTOP (>= 768px — matches Baseline md:768px!): Unified Hero->Dark Morph + Scale Sheet + Word Convergence */
    mm.add('(min-width: 768px)', () => {
      document.documentElement.classList.add('has-morph');

      const collapseSpans = $$('#hero-cv-btn .cta-collapse');
      const naturalWidths = collapseSpans.map(s => {
        s.style.width = '';
        return s.getBoundingClientRect().width || 24;
      });
      let startCtaBottom = 212;
      const measureCtaStart = () => {
        if (!heroIntro) return;
        const h = heroIntro.offsetHeight;
        if (h > 40) startCtaBottom = h + 50; // 26px bottom pad + 24px gap above .hero-intro
      };
      measureCtaStart();

      const applyMorphFrame = p => {
        morphProgress = p;
        const vh = Math.max(1, window.innerHeight);
        const startRowT = 59.5;
        const endRowT = (152 / vh) * 100;

        // 1. Crosshair Glide: 55.5% -> 29.2% left width, crosshair bar rising 59.5vh -> 152px (0.00 -> 0.50)
        const gT = smoothstep(0.0, 0.50, p);
        const colR = lerp(44.5, 70.8, gT);
        const rowT = lerp(startRowT, endRowT, gT);
        if (heroMorphEl) {
          heroMorphEl.style.setProperty('--col-r', colR.toFixed(3));
          heroMorphEl.style.setProperty('--row-t', rowT.toFixed(3));
        }

        // 2. Smooth Unified Background & Rule Color Morph: #cdcdcd -> #6f6f6f -> #131313 (power3.in, 0.00 -> 0.48)
        const bgRaw = clamp(p / 0.48, 0, 1);
        const bgEase = bgRaw * bgRaw * bgRaw; // exact GSAP power3.in!
        const bgV = Math.round(lerp(205, 19, bgEase));
        const lineRgb = Math.round(lerp(0, 255, bgEase));
        const lineA = lerp(0.16, 0.14, bgEase).toFixed(3);
        const crossA = lerp(0.60, 0.78, bgEase).toFixed(3);
        if (heroMorphEl) {
          heroMorphEl.style.setProperty('--hero-bg', `rgb(${bgV}, ${bgV}, ${bgV})`);
          heroMorphEl.style.setProperty('--hero-line', `rgba(${lineRgb}, ${lineRgb}, ${lineRgb}, ${lineA})`);
          heroMorphEl.style.setProperty('--hero-cross', `rgba(${lineRgb}, ${lineRgb}, ${lineRgb}, ${crossA})`);
        }

        // 3. Single Pair of Hero Buttons smoothly invert contrast (ref-morph-y360 mid-tone!), glide to bottom: 18px & collapse "full "
        const btnT = smoothstep(0.24, 0.50, p);
        const pBg = Math.round(lerp(20, 255, btnT));
        const pFg = Math.round(lerp(255, 0, btnT));
        const gRgb = Math.round(lerp(0, 255, btnT));
        const gA = lerp(0.16, 0.20, btnT).toFixed(3);
        if (heroMorphEl) {
          heroMorphEl.style.setProperty('--hero-btn-bg', `rgb(${pBg}, ${pBg}, ${pBg})`);
          heroMorphEl.style.setProperty('--hero-btn-fg', `rgb(${pFg}, ${pFg}, ${pFg})`);
          heroMorphEl.style.setProperty('--hero-btn-rev-bg', `rgb(${pFg}, ${pFg}, ${pFg})`);
          heroMorphEl.style.setProperty('--hero-btn-rev-fg', `rgb(${pBg}, ${pBg}, ${pBg})`);
          heroMorphEl.style.setProperty('--hero-ghost-bg', `rgba(${gRgb}, ${gRgb}, ${gRgb}, ${gA})`);
          heroMorphEl.style.setProperty('--hero-ghost-fg', `rgb(${gRgb}, ${gRgb}, ${gRgb})`);
          heroMorphEl.style.setProperty('--hero-ghost-rev-bg', `rgb(${gRgb}, ${gRgb}, ${gRgb})`);
          heroMorphEl.style.setProperty('--hero-ghost-rev-fg', `rgb(${255 - gRgb}, ${255 - gRgb}, ${255 - gRgb})`);
        }

        // Anchor CTA row cleanly above the rising hairline: startCtaBottom -> exact 18px (matches .rail-top-bar 1:1, zero wordmark overlap!)
        const ctaDropT = smoothstep(0.02, 0.44, p);
        if (heroMorphEl) {
          heroMorphEl.style.setProperty('--cta-bottom', `${lerp(startCtaBottom, 18, ctaDropT).toFixed(1)}px`);
        }
        if (heroCtaRow) {
          const sc = lerp(1, 0.875, ctaDropT);
          heroCtaRow.style.transform = ctaDropT > 0.001 ? `scale(${sc.toFixed(4)})` : '';
        }

        // Inline CTA collapse: "View full CV" -> "View CV"
        const cEase = smoothstep(0.10, 0.40, p);
        collapseSpans.forEach((span, idx) => {
          if (cEase <= 0.001) {
            span.style.width = '';
            span.style.opacity = '';
          } else {
            span.style.width = `${(naturalWidths[idx] * (1 - cEase)).toFixed(2)}px`;
            span.style.opacity = (1 - cEase).toFixed(3);
          }
        });

        // 4. Live Nav Role Slot rides the vertical crosshair smoothly (823px -> 444px)
        if (siteHeader) {
          const morphing = p > 0.002 && p < 0.99;
          siteHeader.classList.toggle('is-morphing', morphing);
          if (p < 0.99) {
            siteHeader.style.setProperty('--nav-role-x', `calc(${(100 - colR).toFixed(3)}vw + 24px)`);
          } else {
            siteHeader.style.removeProperty('--nav-role-x');
          }
        }

        // 5. Fade out hero intro, hero headline, and bottom-left hero KPIs cleanly
        if (heroIntro) heroIntro.style.opacity = (1 - smoothstep(0.0, 0.14, p)).toFixed(3);
        if (heroHeadline) heroHeadline.style.opacity = (1 - smoothstep(0.02, 0.24, p)).toFixed(3);
        if (heroKpis) heroKpis.style.opacity = (1 - smoothstep(0.04, 0.26, p)).toFixed(3);

        // 6. Expand Hero Showcase Reel across growing 70.8vw right stage, then scroll up revealing Dark Lead!
        const startReelH = Math.max(240, vh * (1 - startRowT / 100) - 48);
        const expandedReelH = Math.max(360, (vh - 152 - 48) * 0.76);
        const reelH = lerp(startReelH, expandedReelH, gT);
        if (heroReel) {
          heroReel.style.setProperty('--reel-h', `${Math.round(reelH)}px`);
        }

        // Scroll .hero-stream-track upward from p = 0.46 -> 0.96 so reel glides off top and Dark Lead lands at exact y = 196px
        const trackT = smoothstep(0.46, 0.96, p);
        const scrollUpDist = expandedReelH + 24; // exact reel height + top padding so lead sits at 44px below 152px crosshair!
        if (heroStreamTrack) {
          const ty = -trackT * scrollUpDist;
          heroStreamTrack.style.transform = trackT > 0.001 ? `translate3d(0, ${ty.toFixed(1)}px, 0)` : '';
        }

        // Word-by-word Dark Lead Manifesto brightening (ref-morph-y560.png 1:1!)
        if (morphLeadWords.length) {
          const litProg = clamp((p - 0.50) / 0.36, 0, 1);
          const litCount = Math.floor(litProg * (morphLeadWords.length + 1));
          for (let i = 0; i < morphLeadWords.length; i++) {
            morphLeadWords[i].classList.toggle('is-lit', i < litCount);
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
          morphPinDistance = Math.round(window.innerHeight * 1.45);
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
            scheduleFrame();
          },
          onRefresh: self => {
            measureCtaStart();
            applyMorphFrame(self.progress);
          }
        });
      }

      // 2. Expanding White Sheet: margin-top:-100vh, scale(0.5 -> 1), scrub: 0.5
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
              end: 'top 18%',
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

      // 3. Statement Horizontal Word Convergence (monotonic center-outward spread -> x: 0, clamped for zero edge clipping)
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
          let offsets = calcOffsets();
          gsap.fromTo(
            words,
            { x: i => offsets[i] || 0 },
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
                  offsets = calcOffsets();
                }
              }
            }
          );
        }
      }

      return () => {
        document.documentElement.classList.remove('has-morph', 'bg-is-white');
        document.body.classList.remove('bg-is-white');
        morphProgress = 0;
        morphPinDistance = 0;
        if (siteHeader) {
          siteHeader.classList.remove('is-morphing');
          siteHeader.style.removeProperty('--nav-role-x');
        }
        if (heroMorphEl) {
          heroMorphEl.style.removeProperty('--cta-bottom');
        }
        if (heroMorphEl) {
          [
            '--col-r', '--row-t', '--hero-bg', '--hero-line', '--hero-cross',
            '--hero-btn-bg', '--hero-btn-fg', '--hero-btn-rev-bg', '--hero-btn-rev-fg',
            '--hero-ghost-bg', '--hero-ghost-fg', '--hero-ghost-rev-bg', '--hero-ghost-rev-fg'
          ].forEach(prop => heroMorphEl.style.removeProperty(prop));
          heroMorphEl.style.opacity = '';
          heroMorphEl.style.pointerEvents = '';
          heroMorphEl.style.visibility = '';
        }
        if (heroCtaRow) heroCtaRow.style.transform = '';
        if (heroIntro) heroIntro.style.opacity = '';
        if (heroHeadline) heroHeadline.style.opacity = '';
        if (heroKpis) heroKpis.style.opacity = '';
        if (heroReel) heroReel.style.removeProperty('--reel-h');
        if (heroStreamTrack) heroStreamTrack.style.transform = '';
        if (heroDarkRailSlot) { heroDarkRailSlot.style.opacity = ''; heroDarkRailSlot.style.transform = ''; }
        collapseSpans.forEach(s => { s.style.width = ''; s.style.opacity = ''; });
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

    // Refresh ScrollTrigger after fonts AND full window/image load!
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
    }, { once: true });
  }

  let resizeTimer = 0;
  addEventListener('scroll', scheduleFrame, { passive: true });
  addEventListener('resize', () => {
    scheduleFrame();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      scrambleRenderer?.resize();
      if (ScrollTrigger) ScrollTrigger.refresh();
    }, 140);
  }, { passive: true });
  onFrame();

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
    setTimeout(() => drawerClose?.focus(), 60);
  };

  const closeDrawer = (restoreFocus = true) => {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-open');
    drawerBackdrop?.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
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
    setTimeout(() => lightboxClose?.focus(), 60);
  }

  function closeLightbox(restoreFocus = true) {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    document.body.classList.remove('modal-open');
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
