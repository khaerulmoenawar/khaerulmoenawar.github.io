(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const reducedMotionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = reducedMotionQuery.matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lowPower = Boolean(
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    (connection && connection.saveData)
  );

  if (lowPower || reducedMotion) root.classList.add('low-power');

  /* Toast feedback --------------------------------------------------- */
  const toastEl = $('#toast');
  let toastTimer = 0;
  const showToast = message => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  };

  /* Copy to clipboard helper ----------------------------------------- */
  const copyText = async text => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;left:-9999px;opacity:0';
    document.body.append(area);
    area.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) {}
    area.remove();
    return copied;
  };

  /* Theme + Radial View Transition ----------------------------------- */
  const THEME_COLOR = { light: '#f7f4ec', dark: '#111814' };
  const themeButton = $('#theme-toggle');

  const applyTheme = theme => {
    const isDark = theme === 'dark';
    if (isDark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    themeButton?.setAttribute('aria-pressed', String(isDark));
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = isDark ? THEME_COLOR.dark : THEME_COLOR.light;
  };

  let storedTheme = '';
  try { storedTheme = localStorage.getItem('theme') || ''; } catch (_) {}
  applyTheme(storedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  const toggleTheme = originEvent => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const commit = () => {
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (_) {}
    };

    if (document.startViewTransition && !reducedMotion) {
      let x = innerWidth - 48;
      let y = 38;
      if (originEvent && typeof originEvent.clientX === 'number' && originEvent.clientX > 0) {
        x = originEvent.clientX;
        y = originEvent.clientY;
      } else if (themeButton) {
        const rect = themeButton.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }
      const endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const transition = document.startViewTransition(commit);
      transition.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
          { duration: 540, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    } else {
      commit();
    }
    showToast(next === 'dark' ? 'Dark study theme enabled' : 'Archival paper theme enabled');
  };

  themeButton?.addEventListener('click', event => toggleTheme(event));

  /* Live Bogor / Jakarta Local Clock (WIB / UTC+7) ------------------- */
  const clockNodes = $$('.js-local-clock');
  const updateClock = () => {
    if (!clockNodes.length) return;
    try {
      const formatted = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      clockNodes.forEach(node => { node.textContent = `${formatted} WIB`; });
    } catch (_) {
      clockNodes.forEach(node => { node.textContent = 'WIB (UTC+7)'; });
    }
  };
  updateClock();
  setInterval(updateClock, 15000);

  /* Platform shortcut label (⌘K vs Ctrl K) --------------------------- */
  const isApple = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  const shortcutText = isApple ? '⌘K' : 'Ctrl K';
  const cmdKbd = $('#cmd-kbd');
  const footerCmdTrigger = $('#footer-cmd-trigger');
  if (cmdKbd) cmdKbd.textContent = shortcutText;
  if (footerCmdTrigger) footerCmdTrigger.textContent = `Press ${shortcutText} for quick index`;

  /* Mobile navigation drawer ----------------------------------------- */
  const menu = $('#nav-menu');
  const menuButton = $('#mobile-menu');
  const isMenuOpen = () => Boolean(menu?.classList.contains('active'));

  const closeMenu = (returnFocus = false) => {
    if (!isMenuOpen()) return;
    menu?.classList.remove('active');
    menuButton?.classList.remove('active');
    document.body.classList.remove('menu-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
    if (returnFocus) menuButton?.focus();
  };

  menuButton?.addEventListener('click', () => {
    const open = !isMenuOpen();
    menu?.classList.toggle('active', open);
    menuButton.classList.toggle('active', open);
    document.body.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });

  $$('#nav-menu a').forEach(link => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('click', event => {
    if (isMenuOpen() && !event.target.closest('#nav-menu, #mobile-menu')) closeMenu();
  });
  addEventListener('resize', () => { if (innerWidth > 768) closeMenu(); }, { passive: true });

  /* Unified 60fps Scroll Choreography -------------------------------- */
  const progress = $('#reading-progress');
  const header = $('.header');
  const fab = $('#scroll-top-fab');
  const ringFill = $('#scroll-ring-fill');
  const manifestoMark = $('#manifesto-mark');
  const aboutImg = $('#about-parallax-img');
  const RING_CIRCUMFERENCE = 2 * Math.PI * 21;

  let scrollQueued = false;
  let maxScroll = 1;

  const measureScroll = () => {
    maxScroll = Math.max(1, root.scrollHeight - innerHeight);
  };

  const paintScroll = () => {
    scrollQueued = false;
    const y = scrollY;
    const ratio = Math.min(1, Math.max(0, y / maxScroll));

    header?.classList.toggle('scrolled', y > 10);
    if (progress) progress.style.transform = `scaleX(${ratio})`;

    if (fab) {
      fab.classList.toggle('is-visible', y > Math.max(360, innerHeight * 0.45));
      if (ringFill) {
        ringFill.style.strokeDashoffset = String((RING_CIRCUMFERENCE * (1 - ratio)).toFixed(2));
      }
    }

    if (!reducedMotion && !lowPower) {
      if (manifestoMark) {
        manifestoMark.style.transform = `rotate(${(y * 0.14).toFixed(1)}deg)`;
      }
      if (aboutImg) {
        const frame = aboutImg.parentElement;
        if (frame) {
          const rect = frame.getBoundingClientRect();
          if (rect.top < innerHeight && rect.bottom > 0) {
            const centerOffset = (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight;
            aboutImg.style.setProperty('--parallax-y', `${(centerOffset * -28).toFixed(1)}px`);
          }
        }
      }
    }
  };

  const onScroll = () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(paintScroll);
    }
  };

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measureScroll(); onScroll(); }, { passive: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { measureScroll(); onScroll(); }).observe(document.body);
  }
  measureScroll();
  paintScroll();

  fab?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  /* Active Navigation Scroll-Spy ------------------------------------- */
  if ('IntersectionObserver' in window) {
    const navLinks = $$('#nav-menu a[href^="#"]');
    const sections = $$('main section[id]').filter(s => navLinks.some(l => l.hash === `#${s.id}`));
    let current = '';
    const setCurrent = id => {
      if (id === current) return;
      current = id;
      navLinks.forEach(link => {
        if (link.hash === `#${id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) setCurrent(entry.target.id);
        else if (entry.target.id === current && entry.boundingClientRect.top > 0) setCurrent('');
      });
    }, { rootMargin: '-42% 0px -50% 0px', threshold: 0 });
    sections.forEach(section => spy.observe(section));
  }

  /* Progressive Scroll Reveals --------------------------------------- */
  if ('IntersectionObserver' in window && !lowPower && !reducedMotion) {
    const targets = $$('.about-title, .about-copy, .about-photo, .interest-item, .project, .contact-top, .contact-bottom');
    targets.forEach(el => el.classList.add('reveal-ready'));
    const revealObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('reveal-in');
        revealObs.unobserve(el);
        setTimeout(() => el.classList.remove('reveal-ready', 'reveal-in'), 950);
      });
    }, { rootMargin: '0px 0px -36px 0px', threshold: 0.06 });
    targets.forEach(el => revealObs.observe(el));
  }

  /* Interactive Curiosities Accordion -------------------------------- */
  const interestItems = $$('#interest-accordion .interest-item');
  interestItems.forEach(item => {
    const trigger = $('.interest-trigger', item);
    trigger?.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      interestItems.forEach(other => {
        const open = other === item ? willOpen : false;
        other.classList.toggle('is-open', open);
        $('.interest-trigger', other)?.setAttribute('aria-expanded', String(open));
      });
      setTimeout(measureScroll, 480);
    });
  });

  /* Selected Work Collection Filters --------------------------------- */
  const filterBtns = $$('.filter-btn');
  const projectsGrid = $('#projects-grid');
  const projectCards = $$('#projects-grid .project');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.filter || 'all';
      filterBtns.forEach(other => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', String(active));
      });
      projectsGrid?.classList.toggle('is-filtered', category !== 'all');
      projectCards.forEach(card => {
        const match = category === 'all' || card.dataset.category === category;
        card.classList.toggle('is-hidden', !match);
        if (match) card.classList.remove('reveal-ready', 'reveal-in');
      });
      measureScroll();
      paintScroll();
    });
  });

  /* Hero Multi-Plane 3D Collage Parallax & Optical Glare ------------- */
  if (!reducedMotion && !lowPower && finePointer) {
    const art = $('#hero-art');
    const frame = $('#portrait-frame');
    if (art && frame) {
      art.addEventListener('pointermove', event => {
        const r = art.getBoundingClientRect();
        const px = ((event.clientX - r.left) / r.width - 0.5) * 2;
        const py = ((event.clientY - r.top) / r.height - 0.5) * 2;
        art.style.setProperty('--px', px.toFixed(3));
        art.style.setProperty('--py', py.toFixed(3));

        const fr = frame.getBoundingClientRect();
        const gx = ((event.clientX - fr.left) / fr.width) * 100;
        const gy = ((event.clientY - fr.top) / fr.height) * 100;
        frame.style.setProperty('--glare-x', `${gx.toFixed(1)}%`);
        frame.style.setProperty('--glare-y', `${gy.toFixed(1)}%`);
      }, { passive: true });

      art.addEventListener('pointerleave', () => {
        art.style.setProperty('--px', '0');
        art.style.setProperty('--py', '0');
      });
    }
  }

  /* Subtle Magnetic Controls (Fine Pointers Only) -------------------- */
  if (!reducedMotion && !lowPower && finePointer) {
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', event => {
        const r = el.getBoundingClientRect();
        const dx = (event.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (event.clientY - (r.top + r.height / 2)) * 0.16;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* Context-Aware Editorial Cursor (Fine Pointers Only) -------------- */
  if (!reducedMotion && !lowPower && finePointer) {
    const cursor = document.createElement('div');
    cursor.className = 'editorial-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    const core = document.createElement('span');
    core.className = 'cursor-core';
    cursor.append(core);
    document.body.append(cursor);

    let targetX = -100, targetY = -100;
    let currentX = -100, currentY = -100;
    let visible = false;
    let rafId = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;
      cursor.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.hypot(targetX - currentX, targetY - currentY) > 0.25) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    document.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        visible = true;
        cursor.style.opacity = '1';
      }
      if (!rafId) rafId = requestAnimationFrame(tick);
    }, { passive: true });

    document.addEventListener('mouseover', event => {
      const labeled = event.target.closest?.('[data-cursor]');
      const interactive = event.target.closest?.('a, button, [role="button"], input, textarea');
      if (labeled) {
        cursor.classList.add('is-labeled');
        cursor.classList.remove('is-link');
        core.textContent = labeled.dataset.cursor || '';
      } else if (interactive) {
        cursor.classList.add('is-link');
        cursor.classList.remove('is-labeled');
        core.textContent = '';
      } else {
        cursor.classList.remove('is-link', 'is-labeled');
        core.textContent = '';
      }
    }, { passive: true });

    root.addEventListener('mouseleave', () => {
      visible = false;
      cursor.style.opacity = '0';
    });
  }

  /* Editorial Lightbox Modal (Evidentia Study) ----------------------- */
  const lightbox = $('#lightbox');
  const lightboxClose = $('#lightbox-close');
  const lightboxContactLink = $('#lightbox-contact-link');
  let lightboxOpener = null;

  const openLightbox = triggerEl => {
    if (!lightbox) return;
    lightboxOpener = triggerEl || document.activeElement;
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    document.body.classList.add('modal-open');
    setTimeout(() => lightboxClose?.focus(), 60);
  };

  const closeLightbox = (restoreFocus = true) => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    setTimeout(() => { lightbox.hidden = true; }, 280);
    if (restoreFocus && lightboxOpener instanceof HTMLElement) {
      lightboxOpener.focus();
    }
  };

  $$('.js-open-evidentia').forEach(el => {
    el.addEventListener('click', () => openLightbox(el));
    if (el.getAttribute('role') === 'button') {
      el.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openLightbox(el);
        }
      });
    }
  });

  lightboxClose?.addEventListener('click', () => closeLightbox());
  lightbox?.addEventListener('click', event => {
    if (event.target === lightbox) closeLightbox();
  });
  lightboxContactLink?.addEventListener('click', () => closeLightbox(false));

  /* Quick-Access Command Palette (⌘K / Ctrl+K) ----------------------- */
  const cmdPalette = $('#cmd-palette');
  const cmdInput = $('#cmd-input');
  const cmdList = $('#cmd-list');
  const cmdClose = $('#cmd-close');
  const cmdTriggers = $$('#cmd-trigger, #footer-cmd-trigger');

  let cmdOpener = null;
  let selectedIdx = 0;
  let filteredCommands = [];

  const EMAIL = 'khaerulramdanipsi@gmail.com';
  const COMMANDS = [
    { group: 'Navigate', title: 'Top / Introduction', sub: 'Curiosity is my starting point', tag: 'Section', run: () => { location.hash = '#top'; window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }); } },
    { group: 'Navigate', title: 'About Khaerul', sub: 'Psychology graduate & creative explorer', tag: '01', run: () => $('#about')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }) },
    { group: 'Navigate', title: 'Three Curiosities', sub: 'People, Writing, Visual Communication', tag: '02', run: () => $('#interests')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }) },
    { group: 'Navigate', title: 'Selected Work', sub: 'Eloquentia, Lucentia, Evidentia', tag: '03', run: () => $('#work')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }) },
    { group: 'Navigate', title: 'Contact & Message', sub: 'Start a conversation', tag: '04', run: () => $('#contact')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }) },

    { group: 'Archive & Profiles', title: 'Eloquentia — Writing Archive', sub: 'Articles, poetry & short stories', tag: 'External ↗', run: () => window.open('https://kmarchive.vercel.app/#eloquentia', '_blank', 'noopener,noreferrer') },
    { group: 'Archive & Profiles', title: 'Lucentia — Photography Gallery', sub: 'Travel, portraits & street scenes', tag: 'External ↗', run: () => window.open('https://kmarchive.vercel.app/#lucentia', '_blank', 'noopener,noreferrer') },
    { group: 'Archive & Profiles', title: 'Evidentia — Inspect Visual Study', sub: 'Critical Thinking poster collage', tag: 'Inspect', run: () => openLightbox() },
    { group: 'Archive & Profiles', title: 'View Résumé', sub: 'Google Drive PDF', tag: 'PDF ↗', run: () => window.open('https://drive.google.com/file/d/1iI91Kc-ivwHkX5Go4lwzOizNtzso19b7/view?usp=sharing', '_blank', 'noopener,noreferrer') },
    { group: 'Archive & Profiles', title: 'LinkedIn', sub: 'linkedin.com/in/khaerulmoenawar', tag: 'Profile ↗', run: () => window.open('https://linkedin.com/in/khaerulmoenawar', '_blank', 'noopener,noreferrer') },
    { group: 'Archive & Profiles', title: 'GitHub', sub: 'github.com/khaerulmoenawar', tag: 'Profile ↗', run: () => window.open('https://github.com/khaerulmoenawar', '_blank', 'noopener,noreferrer') },
    { group: 'Archive & Profiles', title: 'Medium', sub: 'medium.com/@khaerulmoenawar', tag: 'Profile ↗', run: () => window.open('https://medium.com/@khaerulmoenawar', '_blank', 'noopener,noreferrer') },
    { group: 'Archive & Profiles', title: 'Instagram', sub: 'instagram.com/khaerulmoenawar', tag: 'Profile ↗', run: () => window.open('https://instagram.com/khaerulmoenawar', '_blank', 'noopener,noreferrer') },

    { group: 'Quick Actions', title: 'Copy Email Address', sub: EMAIL, tag: 'Copy', run: async () => { const ok = await copyText(EMAIL); showToast(ok ? `Copied ${EMAIL}` : EMAIL); } },
    { group: 'Quick Actions', title: 'Toggle Light / Dark Theme', sub: 'Switch between Paper & Dark Study', tag: 'Theme', run: () => toggleTheme() }
  ];

  const renderCommands = (query = '') => {
    if (!cmdList) return;
    const q = query.trim().toLowerCase();
    filteredCommands = q
      ? COMMANDS.filter(item => `${item.title} ${item.sub} ${item.group} ${item.tag}`.toLowerCase().includes(q))
      : COMMANDS;
    selectedIdx = 0;

    if (!filteredCommands.length) {
      cmdList.innerHTML = '<div class="cmd-empty">No matching sections or actions found.</div>';
      return;
    }

    let html = '';
    let lastGroup = '';
    filteredCommands.forEach((item, index) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        html += `<div class="cmd-group-label">${item.group}</div>`;
      }
      html += `<button class="cmd-item${index === 0 ? ' is-selected' : ''}" type="button" role="option" aria-selected="${index === 0}" data-cmd-index="${index}"><span class="cmd-item-main"><span class="cmd-item-title">${item.title}</span><span class="cmd-item-sub">${item.sub}</span></span><span class="cmd-item-tag">${item.tag}</span></button>`;
    });
    cmdList.innerHTML = html;
  };

  const highlightCommand = index => {
    const items = $$('.cmd-item', cmdList);
    if (!items.length) return;
    selectedIdx = (index + items.length) % items.length;
    items.forEach((el, i) => {
      const active = i === selectedIdx;
      el.classList.toggle('is-selected', active);
      el.setAttribute('aria-selected', String(active));
      if (active) el.scrollIntoView({ block: 'nearest' });
    });
  };

  const executeCommand = index => {
    const cmd = filteredCommands[index];
    if (!cmd) return;
    closePalette(false);
    setTimeout(() => cmd.run(), 40);
  };

  const openPalette = opener => {
    if (!cmdPalette) return;
    closeMenu();
    closeLightbox(false);
    cmdOpener = opener || document.activeElement;
    if (cmdInput) cmdInput.value = '';
    renderCommands('');
    cmdPalette.hidden = false;
    requestAnimationFrame(() => cmdPalette.classList.add('is-open'));
    document.body.classList.add('modal-open');
    setTimeout(() => cmdInput?.focus(), 40);
  };

  const closePalette = (restoreFocus = true) => {
    if (!cmdPalette || cmdPalette.hidden) return;
    cmdPalette.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    setTimeout(() => { cmdPalette.hidden = true; }, 240);
    if (restoreFocus && cmdOpener instanceof HTMLElement) {
      cmdOpener.focus();
    }
  };

  cmdTriggers.forEach(btn => btn.addEventListener('click', () => openPalette(btn)));
  cmdClose?.addEventListener('click', () => closePalette());
  cmdPalette?.addEventListener('click', event => {
    if (event.target === cmdPalette) closePalette();
  });

  cmdInput?.addEventListener('input', () => renderCommands(cmdInput.value));
  cmdInput?.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') { event.preventDefault(); highlightCommand(selectedIdx + 1); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); highlightCommand(selectedIdx - 1); }
    else if (event.key === 'Enter') { event.preventDefault(); executeCommand(selectedIdx); }
  });

  cmdList?.addEventListener('click', event => {
    const btn = event.target.closest('.cmd-item');
    if (btn) executeCommand(Number(btn.dataset.cmdIndex));
  });

  cmdList?.addEventListener('mousemove', event => {
    const btn = event.target.closest('.cmd-item');
    if (!btn) return;
    const idx = Number(btn.dataset.cmdIndex);
    if (idx !== selectedIdx) highlightCommand(idx);
  });

  /* Global keyboard shortcuts ---------------------------------------- */
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (cmdPalette && !cmdPalette.hidden) closePalette();
      else openPalette();
      return;
    }
    if (event.key === 'Escape') {
      if (cmdPalette && !cmdPalette.hidden) closePalette();
      else if (lightbox && !lightbox.hidden) closeLightbox();
      else if (isMenuOpen()) closeMenu(true);
    }
  });

  /* One-click Email Copy --------------------------------------------- */
  const copyBtn = $('#copy-email-btn');
  let copyTimer = 0;
  copyBtn?.addEventListener('click', async () => {
    const email = copyBtn.dataset.email || EMAIL;
    const ok = await copyText(email);
    const label = $('span', copyBtn);
    if (ok) {
      copyBtn.classList.add('is-copied');
      if (label) label.textContent = 'Copied ✓';
      showToast(`Copied ${email}`);
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        if (label) label.textContent = 'Copy';
      }, 2400);
    } else {
      showToast(`Email: ${email}`);
    }
  });

  /* Contact Form: Topic Pills, Character Counter & AJAX Submit ------- */
  const form = $('#contact-form');
  const subjectInput = $('#form-subject');
  const topicPills = $$('.topic-pill');
  const messageInput = $('#contact-message');
  const messageCount = $('#message-count');

  topicPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const alreadyActive = pill.classList.contains('is-active');
      topicPills.forEach(p => p.classList.remove('is-active'));
      if (!alreadyActive) {
        pill.classList.add('is-active');
        if (subjectInput) subjectInput.value = `Portfolio inquiry — ${pill.dataset.topic}`;
      } else if (subjectInput) {
        subjectInput.value = 'New message from khaerulmoenawar portfolio';
      }
    });
  });

  messageInput?.addEventListener('input', () => {
    if (messageCount) messageCount.textContent = `${messageInput.value.length} / 1000`;
  });

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const button = $('#send-button', form) || $('button[type="submit"]', form);
    const status = $('#form-status');
    const originalHTML = button.innerHTML;

    const setStatus = (text, state = '') => {
      if (!status) return;
      status.textContent = text;
      status.className = `form-status ${state}`.trim();
    };

    button.disabled = true;
    button.textContent = 'Sending…';
    setStatus('Sending your message…');

    try {
      const endpoint = form.action.includes('/ajax/')
        ? form.action
        : form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false || result.success === 'false') {
        throw new Error('Message could not be sent');
      }

      form.reset();
      topicPills.forEach(p => p.classList.remove('is-active'));
      if (subjectInput) subjectInput.value = 'New message from khaerulmoenawar portfolio';
      if (messageCount) messageCount.textContent = '0 / 1000';

      button.textContent = 'Message sent ✓';
      setStatus('Thank you — your message has been sent.', 'ok');
      showToast('Message delivered — thank you!');
    } catch (_) {
      button.textContent = 'Try again';
      setStatus('Could not send right now. Please email me directly.', 'err');
      showToast('Could not send — try emailing directly');
    } finally {
      setTimeout(() => {
        button.innerHTML = originalHTML;
        button.disabled = false;
      }, 3200);
    }
  });

  /* Dynamic Copyright Year ------------------------------------------- */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
