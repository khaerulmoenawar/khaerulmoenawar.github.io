(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowPower = Boolean(
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    (connection && connection.saveData)
  );
  if (lowPower || reducedMotion) root.classList.add('low-power');

  /* Theme ------------------------------------------------------------ */
  const THEME_COLOR = { light: '#f7f5ef', dark: '#141c18' };
  const themeButton = $('#theme-toggle');
  const applyTheme = theme => {
    if (theme === 'dark') root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    themeButton?.setAttribute('aria-pressed', String(theme === 'dark'));
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? THEME_COLOR.dark : THEME_COLOR.light;
  };
  let storedTheme = '';
  try { storedTheme = localStorage.getItem('theme') || ''; } catch (_) {}
  applyTheme(storedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeButton?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const change = () => {
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (_) {}
    };
    if (document.startViewTransition && !reducedMotion) document.startViewTransition(change);
    else change();
  });

  /* Mobile menu ------------------------------------------------------ */
  const menu = $('#nav-menu');
  const menuButton = $('#mobile-menu');
  const isMenuOpen = () => Boolean(menu?.classList.contains('active'));
  const closeMenu = (returnFocus = false) => {
    menu?.classList.remove('active');
    menuButton?.classList.remove('active');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
    if (returnFocus) menuButton?.focus();
  };
  menuButton?.addEventListener('click', () => {
    const open = !isMenuOpen();
    menu?.classList.toggle('active', open);
    menuButton.classList.toggle('active', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $$('#nav-menu a').forEach(link => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isMenuOpen()) closeMenu(true);
  });
  document.addEventListener('click', event => {
    if (isMenuOpen() && !event.target.closest('#nav-menu, #mobile-menu')) closeMenu();
  });
  window.addEventListener('resize', () => { if (innerWidth > 680) closeMenu(); }, { passive: true });

  /* Reading progress ------------------------------------------------- */
  const progress = $('.progress');
  const header = $('.header');
  let scrollQueued = false;
  let maxScroll = 1;
  const measureScroll = () => { maxScroll = Math.max(1, root.scrollHeight - innerHeight); };
  const updateProgress = () => {
    scrollQueued = false;
    header?.classList.toggle('scrolled', scrollY > 8);
    if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / maxScroll))})`;
  };
  const onScroll = () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateProgress); }
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measureScroll(); onScroll(); }, { passive: true });
  // Lazy images change the page height after load, so re-measure when the layout settles.
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { measureScroll(); onScroll(); }).observe(document.body);
  }
  measureScroll(); updateProgress();

  /* Active section in the navigation --------------------------------- */
  if ('IntersectionObserver' in window) {
    const navLinks = $$('#nav-menu a[href^="#"]');
    const sections = $$('main section[id]').filter(section => navLinks.some(link => link.hash === `#${section.id}`));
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
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(section => spy.observe(section));
  }

  /* Scroll reveal ---------------------------------------------------- */
  if ('IntersectionObserver' in window && !lowPower && !reducedMotion) {
    const revealTargets = $$('.about-title, .about-copy, .about-photo, .interest-item, .project, .contact-top');
    revealTargets.forEach(el => el.classList.add('reveal-ready'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('reveal-in');
        observer.unobserve(el);
        // Hand the element back to its own hover transitions once the entrance has finished.
        setTimeout(() => el.classList.remove('reveal-ready', 'reveal-in'), 900);
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
    revealTargets.forEach(el => observer.observe(el));
  }

  /* Cursor dot (fine pointers only) ---------------------------------- */
  if (!reducedMotion && !lowPower && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cursor = document.createElement('span');
    cursor.className = 'cursor-dot';
    cursor.setAttribute('aria-hidden', 'true');
    Object.assign(cursor.style, {
      position: 'fixed', left: '0', top: '0', width: '7px', height: '7px',
      borderRadius: '50%', background: 'var(--orange)', pointerEvents: 'none',
      zIndex: '500', opacity: '0', transform: 'translate(-50%,-50%)',
      transition: 'width .18s,height .18s,opacity .18s'
    });
    document.body.append(cursor);
    let x = 0, y = 0, frame = 0;
    const paint = () => { frame = 0; cursor.style.translate = `${x}px ${y}px`; };
    document.addEventListener('mousemove', event => {
      x = event.clientX; y = event.clientY;
      cursor.style.opacity = '1';
      if (!frame) frame = requestAnimationFrame(paint);
    }, { passive: true });
    document.addEventListener('mouseover', event => {
      const size = event.target.closest?.('a,button') ? '22px' : '7px';
      cursor.style.width = size;
      cursor.style.height = size;
    }, { passive: true });
    root.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
  }

  /* Gentle portrait tilt (fine pointers only) ------------------------ */
  if (!reducedMotion && !lowPower && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const art = $('.hero-art');
    const frame = $('.portrait-frame');
    if (art && frame) {
      art.addEventListener('pointermove', event => {
        const r = art.getBoundingClientRect();
        const px = (event.clientX - r.left) / r.width - 0.5;
        const py = (event.clientY - r.top) / r.height - 0.5;
        frame.style.setProperty('--ty', `${(px * 7).toFixed(2)}deg`);
        frame.style.setProperty('--tx', `${(-py * 7).toFixed(2)}deg`);
      }, { passive: true });
      art.addEventListener('pointerleave', () => {
        frame.style.setProperty('--ty', '0deg');
        frame.style.setProperty('--tx', '0deg');
      });
    }
  }

  /* Contact form ----------------------------------------------------- */
  const form = $('#contact-form');
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const button = $('button[type="submit"]', form);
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
      // FormSubmit's AJAX endpoint returns JSON, which a normal form endpoint does not.
      const endpoint = form.action.includes('/ajax/') ? form.action : form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false || result.success === 'false') throw new Error('Message could not be sent');
      form.reset();
      button.textContent = 'Message sent ✓';
      setStatus('Thank you — your message has been sent.', 'ok');
    } catch (_) {
      button.textContent = 'Try again';
      setStatus('Could not send right now. Please email me directly.', 'err');
    } finally {
      setTimeout(() => { button.innerHTML = originalHTML; button.disabled = false; }, 3000);
    }
  });

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
