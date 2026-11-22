(() => {
  'use strict';
  const root = document.documentElement;
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (connection && connection.saveData);
  if (lowPower) root.classList.add('low-power');
  const $ = (s, scope = document) => scope.querySelector(s);
  const $$ = (s, scope = document) => [...scope.querySelectorAll(s)];
  const themeButton = $('#theme-toggle');
  const setTheme = theme => {
    if (theme === 'dark') root.dataset.theme = 'dark'; else delete root.dataset.theme;
    themeButton?.setAttribute('aria-pressed', String(theme === 'dark'));
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#17191d' : '#f5f2eb';
  };
  let savedTheme = '';
  try { savedTheme = localStorage.getItem('theme') || ''; } catch (_) {}
  setTheme(savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeButton?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('theme', next); } catch (_) {}
  });

  const menu = $('#nav-menu'), menuButton = $('#mobile-menu');
  const closeMenu = () => {
    menu?.classList.remove('active'); menuButton?.classList.remove('active');
    menuButton?.setAttribute('aria-expanded', 'false'); menuButton?.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('no-scroll');
  };
  menuButton?.addEventListener('click', () => {
    const open = !menu.classList.contains('active');
    menu.classList.toggle('active', open); menuButton.classList.toggle('active', open);
    menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('#nav-menu a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if (innerWidth > 680) closeMenu(); }, { passive: true });

  const progress = $('.scroll-progress');
  let queued = false, maxScroll = 1;
  const measure = () => { maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
  const update = () => {
    queued = false;
    const y = scrollY || pageYOffset;
    if (progress) progress.style.transform = `scaleX(${Math.min(1, y / maxScroll)})`;
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); onScroll(); }, { passive: true });
  measure(); update();

  if ('IntersectionObserver' in window && !lowPower && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const targets = $$('.about-heading, .about-body, .about-image-strip, .practice-card, .work-card, .contact-main');
    targets.forEach(el => el.classList.add('perf-reveal'));
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('perf-visible'); observer.unobserve(entry.target); }
    }), { rootMargin: '0px 0px -45px 0px' });
    targets.forEach(el => observer.observe(el));
  }

  // A subtle custom cursor is enabled only on precise desktop pointers.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const cursor = document.createElement('span'); cursor.className = 'custom-cursor'; cursor.setAttribute('aria-hidden', 'true');
    Object.assign(cursor.style, { position: 'fixed', left: '0', top: '0', width: '9px', height: '9px', borderRadius: '50%', background: 'var(--acid)', pointerEvents: 'none', zIndex: '3000', opacity: '0', transform: 'translate(-50%,-50%)', transition: 'width .2s,height .2s,opacity .2s' });
    document.body.append(cursor);
    document.addEventListener('mousemove', e => { cursor.style.left = `${e.clientX}px`; cursor.style.top = `${e.clientY}px`; cursor.style.opacity = '1'; }, { passive: true });
    document.addEventListener('mouseover', e => { const target = e.target.closest('a,button'); cursor.style.width = target ? '25px' : '9px'; cursor.style.height = target ? '25px' : '9px'; cursor.style.opacity = '1'; }, { passive: true });
    document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
  }

  const form = $('#contact-form');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const button = $('button[type="submit"]', form), status = $('#form-status');
    const original = button.textContent;
    button.disabled = true; button.textContent = 'Sending…';
    if (status) { status.textContent = 'Sending your message…'; status.className = 'form-status'; }
    try {
      const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('Request failed');
      form.reset(); if (status) status.textContent = 'Thank you — your message has been sent.';
      button.textContent = 'Message sent ✓';
    } catch (_) {
      if (status) { status.textContent = 'Could not send right now. Please email me directly.'; status.className = 'form-status err'; }
      button.textContent = 'Try again';
    } finally { setTimeout(() => { button.disabled = false; button.textContent = original; }, 3000); }
  });
  const year = $('#year'); if (year) year.textContent = String(new Date().getFullYear());
})();
