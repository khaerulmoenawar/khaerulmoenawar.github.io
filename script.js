(() => {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const root = document.documentElement;
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const esc = str => String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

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
      `<a href="#top">Back at the top</a>`,
      ...DATA.nav.slice(1).map(i => `<a href="${esc(i.href)}">${esc(i.label)}</a>`)
    ].join('');
  }
  if (footerSocials) {
    footerSocials.innerHTML = DATA.socials.map(s =>
      `<a href="${esc(s.href)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`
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

  /* Hero Showcase Media Reel ----------------------------------------- */
  const heroReel = $('#hero-reel');
  let reelIndex = 0;
  let reelTimer = 0;
  if (heroReel && DATA.hero.reel.length) {
    heroReel.innerHTML =
      DATA.hero.reel.map((slide, i) =>
        `<div class="hero-reel-slide${i === 0 ? ' is-active' : ''}" data-reel-idx="${i}">` +
        `<img src="${esc(slide.src)}" alt="${esc(slide.alt)}" style="object-position:${esc(slide.pos || 'center')}"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>` +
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

    dots.forEach(dot => dot.addEventListener('click', () => {
      setReel(Number(dot.dataset.dot));
      restartReel();
    }));

    const restartReel = () => {
      clearInterval(reelTimer);
      if (!reducedMotion) reelTimer = setInterval(() => setReel(reelIndex + 1), 3600);
    };
    heroReel.addEventListener('mouseenter', () => clearInterval(reelTimer));
    heroReel.addEventListener('mouseleave', restartReel);
    restartReel();
  }

  /* 2. Hydrate Dark Obsidian Stage ----------------------------------- */
  const darkLead = $('#dark-lead');
  if (darkLead) {
    darkLead.innerHTML =
      `<p class="dark-lead-strong reveal">${esc(DATA.darkSection.leadStrong)}</p>` +
      `<p class="dark-lead-muted reveal">${esc(DATA.darkSection.leadMuted)}</p>`;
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
      `<div class="dark-transition-photo reveal"><img src="${esc(tp.src)}" alt="${esc(tp.alt)}" style="object-position:${esc(tp.pos)}" decoding="async"></div>`;
  }

  const caseContainer = $('#work');
  if (caseContainer) {
    caseContainer.innerHTML = DATA.darkSection.caseStudies.map((cs, idx) => {
      const actionAttr = cs.actionLightbox
        ? `class="btn btn-dark-ghost btn-sm js-open-lightbox" type="button"`
        : `class="btn btn-dark-ghost btn-sm" href="${esc(cs.actionHref)}" target="_blank" rel="noopener noreferrer"`;
      const actionTag = cs.actionLightbox ? 'button' : 'a';
      const heroCls = cs.heroMedia.contain ? 'case-hero-media is-contain js-open-lightbox' : 'case-hero-media';
      const heroRole = cs.heroMedia.contain ? ' role="button" tabindex="0" aria-label="Inspect full visual study"' : '';

      return `<article class="case-card reveal" data-case-idx="${idx}" id="case-${esc(cs.id)}">` +
        `<div class="case-mobile-header">` +
        `<h3 class="rail-case-title">${esc(cs.name)}</h3>` +
        `<${actionTag} ${actionAttr}>${esc(cs.actionLabel)} <span class="arrow-diag" aria-hidden="true">↗</span></${actionTag}>` +
        `</div>` +
        `<div class="case-top-row">` +
        `<div class="${heroCls}"${heroRole}><img src="${esc(cs.heroMedia.src)}" alt="${esc(cs.heroMedia.alt)}" style="object-position:${esc(cs.heroMedia.pos || 'center')}" decoding="async"></div>` +
        `<div class="case-side-col">` +
        `<div class="case-tags">${cs.tags.map(t => `<span class="pill-outline-dark">${esc(t)}</span>`).join('')}</div>` +
        `<div class="case-copy-block">` +
        `<span class="case-copy-label">${esc(cs.challengeLabel)}</span>` +
        `<p class="case-copy-text">${esc(cs.challengeText)}</p>` +
        `</div></div></div>` +
        `<div class="case-gallery-row">${cs.gallery.map(img =>
          `<div class="case-gallery-frame"><img src="${esc(img.src)}" alt="${esc(img.alt)}" style="object-position:${esc(img.pos || 'center')}" decoding="async"></div>`
        ).join('')}</div>` +
        `<div class="case-bottom-row">` +
        `<div class="case-copy-block"><span class="case-copy-label">${esc(cs.resultLabel)}</span><p class="case-copy-text">${esc(cs.resultText)}</p></div>` +
        `<div class="case-metrics">${cs.metrics.map(m =>
          `<div><span class="case-metric-val">${esc(m.value)}</span><span class="case-metric-lbl">${esc(m.label)}</span></div>`
        ).join('')}</div></div></article>`;
    }).join('');
  }

  /* Left Sticky Rail State (KPI Switcher + Active Case Study Sync) --- */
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
  const renderRailKpi = idx => {
    const list = DATA.darkSection.railKpis;
    railKpiIdx = (idx + list.length) % list.length;
    const item = list[railKpiIdx];
    if (railKpiNum) railKpiNum.textContent = item.value;
    if (railKpiDesc) railKpiDesc.textContent = item.label;
    if (railKpiCount) railKpiCount.textContent = `${railKpiIdx + 1}/${list.length}`;
    if (railKpiProgress) railKpiProgress.style.width = `${((railKpiIdx + 1) / list.length) * 100}%`;
  };
  renderRailKpi(0);
  $('#rail-kpi-prev')?.addEventListener('click', () => renderRailKpi(railKpiIdx - 1));
  $('#rail-kpi-next')?.addEventListener('click', () => renderRailKpi(railKpiIdx + 1));

  let railMode = '';
  let activeCaseIdx = -1;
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
            const labelSpan = $('span', railCaseBtn);
            if (labelSpan) labelSpan.textContent = cs.actionLabel;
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
        railCaseProgress.style.width = `${Math.max(12, Math.min(100, Math.round(casePct * 100)))}%`;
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

  /* 3. Hydrate Statement, Marquee & Spotlight Carousel --------------- */
  const statementEl = $('#statement-text');
  if (statementEl) {
    statementEl.innerHTML = DATA.statementSection.segments.map(seg =>
      seg.bold ? `<strong>${esc(seg.text)}</strong>` : esc(seg.text)
    ).join('');
  }

  const marqueeTrack = $('#org-marquee-track');
  if (marqueeTrack) {
    const groupHTML = `<div class="org-marquee-group">${DATA.statementSection.marqueeItems.map(
      name => `<span class="org-marquee-item">${esc(name)}</span>`
    ).join('')}</div>`;
    marqueeTrack.innerHTML = groupHTML + groupHTML;
  }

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
    if (spotProgress) spotProgress.style.width = `${((spotIdx + 1) / list.length) * 100}%`;
  };
  renderSpotlight(0);
  $('#spotlight-prev')?.addEventListener('click', () => renderSpotlight(spotIdx - 1));
  $('#spotlight-next')?.addEventListener('click', () => renderSpotlight(spotIdx + 1));

  /* 4. Hydrate Three Pillars / Process Section ----------------------- */
  const processHeading = $('#process-heading');
  if (processHeading) processHeading.textContent = DATA.processSection.heading;

  const processSteps = $('#process-steps');
  if (processSteps) {
    processSteps.innerHTML = DATA.processSection.steps.map(step => {
      if (step.cards) {
        return `<article class="step-block reveal">` +
          `<div class="step-two-head"><h3 class="step-title">${esc(step.title)}</h3><p class="step-desc">${esc(step.description)}</p></div>` +
          `<div class="step-cards-grid">${step.cards.map(c =>
            `<div class="step-card">` +
            `<div class="step-card-media aspect-${esc(c.aspect)}"><img src="${esc(c.image)}" alt="${esc(c.imageAlt)}" decoding="async"></div>` +
            `<h4>${esc(c.title)}</h4><p>${esc(c.description)}</p></div>`
          ).join('')}</div>` +
          `<div class="step-footer-row"><div class="step-pills">${step.pills.map(p => `<span class="pill-outline-light">${esc(p)}</span>`).join('')}</div><span class="step-ghost-num" aria-hidden="true">${esc(step.number)}</span></div>` +
          `</article>`;
      }
      return `<article class="step-block reveal"><div class="step-split">` +
        `<div class="step-photo"><img src="${esc(step.image)}" alt="${esc(step.imageAlt)}" style="object-position:${esc(step.imagePos || 'center')}" decoding="async"></div>` +
        `<div class="step-side">` +
        `<div><h3 class="step-title">${esc(step.title)}</h3><p class="step-desc">${esc(step.description)}</p></div>` +
        `<div class="step-footer-row"><div class="step-pills">${step.pills.map(p => `<span class="pill-outline-light">${esc(p)}</span>`).join('')}</div><span class="step-ghost-num" aria-hidden="true">${esc(step.number)}</span></div>` +
        `</div></div></article>`;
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

  /* 6. Hydrate & Scrub Typographic Scramble Wall --------------------- */
  const scrambleStage = $('#scramble-stage');
  const scrambleColumnsEl = $('#scramble-columns');
  const scrambleAnchor = $('#scramble-anchor');
  const ASCII_GLYPHS = '@#%*=+:;.,-';
  const colSources = DATA.scrambleWall.columns;
  let colNodes = [];
  let colThresholds = [];

  if (scrambleAnchor) scrambleAnchor.textContent = DATA.scrambleWall.anchorLine;
  if (scrambleColumnsEl) {
    scrambleColumnsEl.innerHTML = colSources.map(text => `<div class="scramble-col">${esc(text)}</div>`).join('');
    colNodes = $$('.scramble-col', scrambleColumnsEl);
    // Deterministic per-character scramble thresholds so scrolling up/down is silky smooth
    colThresholds = colSources.map((txt, ci) =>
      [...txt].map((ch, idx) => {
        const hash = Math.abs(Math.sin((ci + 1) * 127.1 + (idx + 1) * 311.7) * 43758.5453) % 1;
        return { ch, t: hash, glyph: ASCII_GLYPHS[(idx + ci * 3) % ASCII_GLYPHS.length] };
      })
    );
    if (reducedMotion) {
      scrambleColumnsEl.style.opacity = '0.35';
    }
  }

  let lastScrambleBucket = -1;
  const updateScrambleWall = () => {
    if (!scrambleStage || !scrambleColumnsEl || reducedMotion) return;
    const rect = scrambleStage.getBoundingClientRect();
    const scrollable = Math.max(1, scrambleStage.offsetHeight - innerHeight);
    const p = Math.min(1, Math.max(0, -rect.top / scrollable));

    // Phase 1 (0 -> 0.2): clean blue anchor; Phase 2 (0.18 -> 0.55): fade in text columns; Phase 3 (0.55 -> 1): ASCII scramble
    const colOpacity = p < 0.16 ? 0 : Math.min(0.82, ((p - 0.16) / 0.34) * 0.82);
    scrambleColumnsEl.style.opacity = colOpacity.toFixed(3);
    if (scrambleAnchor) {
      scrambleAnchor.style.opacity = p > 0.78 ? String(Math.max(0, 1 - (p - 0.78) / 0.18).toFixed(2)) : '1';
    }

    const intensity = p <= 0.5 ? 0 : Math.min(1, (p - 0.5) / 0.45);
    const bucket = Math.round(intensity * 24);
    if (bucket === lastScrambleBucket) return;
    lastScrambleBucket = bucket;

    const frac = bucket / 24;
    colNodes.forEach((node, ci) => {
      node.classList.toggle('is-ascii', frac > 0.55);
      if (frac === 0) {
        node.textContent = colSources[ci];
      } else {
        let out = '';
        const arr = colThresholds[ci];
        for (let i = 0; i < arr.length; i++) {
          const item = arr[i];
          if (item.ch === '\n' || item.ch === ' ') out += item.ch;
          else out += item.t < frac ? item.glyph : item.ch;
        }
        node.textContent = out;
      }
    });
  };

  /* 7. Hydrate Closing CTA & Footer ---------------------------------- */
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
  const whiteSheet = $('#white-sheet');
  const closingCta = $('#contact');
  const caseCards = $$('.case-card');
  let rafQueued = false;

  const onFrame = () => {
    rafQueued = false;
    const y = scrollY;

    // 1. Header role -> status swap & closing deduplication
    siteHeader?.classList.toggle('is-scrolled', y > 260);
    if (closingCta) {
      const cr = closingCta.getBoundingClientRect();
      siteHeader?.classList.toggle('in-closing', cr.top < 220);
    }

    // 2. Sticky Left Rail sync with Case Studies on desktop
    if (caseContainer && innerWidth > 860) {
      const workRect = caseContainer.getBoundingClientRect();
      if (workRect.top < innerHeight * 0.62) {
        let bestIdx = 0;
        let bestPct = 0.2;
        caseCards.forEach((card, idx) => {
          const r = card.getBoundingClientRect();
          if (r.top <= innerHeight * 0.55) {
            bestIdx = idx;
            const total = Math.max(1, r.height);
            bestPct = Math.min(1, Math.max(0.1, (innerHeight * 0.55 - r.top) / total));
          }
        });
        setRailContext('cases', bestIdx, bestPct);
      } else {
        setRailContext('intro');
      }
    }

    // 3. Expanding White Sheet transition (matches ref_desktop_08 -> 09)
    if (whiteSheet && !reducedMotion && innerWidth > 860) {
      const wr = whiteSheet.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (innerHeight - wr.top) / (innerHeight * 0.55)));
      const scale = 0.88 + progress * 0.12;
      whiteSheet.style.setProperty('--sheet-scale', scale.toFixed(4));
    }

    // 4. Scramble Wall
    updateScrambleWall();
  };

  const scheduleFrame = () => {
    if (!rafQueued) {
      rafQueued = true;
      requestAnimationFrame(onFrame);
    }
  };
  addEventListener('scroll', scheduleFrame, { passive: true });
  addEventListener('resize', scheduleFrame, { passive: true });
  onFrame();

  /* Active Section Nav Scroll-Spy ------------------------------------ */
  if ('IntersectionObserver' in window && desktopNav) {
    const navLinks = $$('a[href^="#"]', desktopNav);
    const tracked = navLinks
      .map(link => ({ link, target: $(link.getAttribute('href')) }))
      .filter(pair => pair.target);

    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach(l => {
          if (l.getAttribute('href') === id) l.setAttribute('aria-current', 'true');
          else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    tracked.forEach(pair => spy.observe(pair.target));
  }

  /* Progressive Scroll Reveals --------------------------------------- */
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
  } else {
    $$('.reveal').forEach(el => el.classList.add('is-in'));
  }

  /* Mobile Fullscreen Menu ------------------------------------------- */
  const mobileBtn = $('#mobile-menu-btn');
  const mobileOverlay = $('#mobile-menu-overlay');
  const closeMobileMenu = (focusBack = false) => {
    if (!mobileOverlay || mobileOverlay.hidden) return;
    mobileOverlay.classList.remove('is-open');
    mobileBtn?.classList.remove('active');
    mobileBtn?.setAttribute('aria-expanded', 'false');
    mobileBtn?.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
    setTimeout(() => { mobileOverlay.hidden = true; }, 280);
    if (focusBack) mobileBtn?.focus();
  };

  mobileBtn?.addEventListener('click', () => {
    if (!mobileOverlay) return;
    if (mobileOverlay.hidden) {
      mobileOverlay.hidden = false;
      requestAnimationFrame(() => mobileOverlay.classList.add('is-open'));
      mobileBtn.classList.add('active');
      mobileBtn.setAttribute('aria-expanded', 'true');
      mobileBtn.setAttribute('aria-label', 'Close menu');
      document.body.classList.add('menu-open');
    } else {
      closeMobileMenu();
    }
  });
  $$('a', mobileOverlay).forEach(a => a.addEventListener('click', () => closeMobileMenu()));
  addEventListener('resize', () => { if (innerWidth > 860) closeMobileMenu(); }, { passive: true });

  /* 520px Slide-Over Contact & Full CV Drawer ------------------------ */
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
    setTimeout(() => drawerClose?.focus(), 60);
  };

  const closeDrawer = (restoreFocus = true) => {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-open');
    drawerBackdrop?.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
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
    setTimeout(() => lightboxClose?.focus(), 60);
  }

  function closeLightbox(restoreFocus = true) {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    document.body.classList.remove('modal-open');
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
    const originalHTML = btn.innerHTML;

    const setStatus = (txt, cls = '') => {
      if (!status) return;
      status.textContent = txt;
      status.className = `form-status ${cls}`.trim();
    };

    btn.disabled = true;
    btn.textContent = 'Sending…';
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
      btn.textContent = 'Message sent ✓';
      setStatus('Thank you — your message has been delivered.', 'ok');
      showToast('Message delivered — thank you!');
    } catch (_) {
      btn.textContent = 'Try again';
      setStatus('Could not send right now. Please email khaerulramdanipsi@gmail.com directly.', 'err');
      showToast('Could not send — try emailing directly');
    } finally {
      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.disabled = false;
      }, 3200);
    }
  });

  /* Dynamic Copyright Year ------------------------------------------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
