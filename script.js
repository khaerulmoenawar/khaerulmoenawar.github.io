(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4) || (connection && connection.saveData);
  if (lowPower || reducedMotion) root.classList.add('low-power');

  const themeButton = $('#theme-toggle');
  const applyTheme = theme => {
    if (theme === 'dark') root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    themeButton?.setAttribute('aria-pressed', String(theme === 'dark'));
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#171d19' : '#f3f0e8';
  };
  let storedTheme = '';
  try { storedTheme = localStorage.getItem('theme') || ''; } catch (_) {}
  applyTheme(storedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeButton?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (_) {}
  });

  const menu = $('#nav-menu');
  const menuButton = $('#mobile-menu');
  const closeMenu = () => {
    menu?.classList.remove('active');
    menuButton?.classList.remove('active');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
  };
  menuButton?.addEventListener('click', () => {
    const open = !menu?.classList.contains('active');
    menu?.classList.toggle('active', open);
    menuButton.classList.toggle('active', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $$('#nav-menu a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if (innerWidth > 680) closeMenu(); }, { passive: true });

  const progress = $('.progress');
  let scrollQueued = false;
  let maxScroll = 1;
  const measureScroll = () => { maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
  const updateProgress = () => {
    scrollQueued = false;
    if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / maxScroll))})`;
  };
  const onScroll = () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateProgress); }
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measureScroll(); onScroll(); }, { passive: true });
  measureScroll(); updateProgress();

  if ('IntersectionObserver' in window && !lowPower && !reducedMotion) {
    const revealTargets = $$('.about-title, .about-copy, .about-photo, .interest-item, .project, .contact-top');
    revealTargets.forEach(el => el.classList.add('reveal-ready'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
    revealTargets.forEach(el => observer.observe(el));
  }

  if (!reducedMotion && matchMedia('(hover:hover) and (pointer:fine)').matches && !lowPower) {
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
    document.addEventListener('mousemove', event => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
      cursor.style.opacity = '1';
    }, { passive: true });
    document.addEventListener('mouseover', event => {
      const target = event.target.closest('a,button');
      cursor.style.width = target ? '22px' : '7px';
      cursor.style.height = target ? '22px' : '7px';
    }, { passive: true });
    document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
  }

  const form = $('#contact-form');
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const button = $('button[type="submit"]', form);
    const status = $('#form-status');
    const original = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending…';
    if (status) { status.textContent = 'Sending your message…'; status.className = 'form-status'; }
    try {
      const response = await fetch(form.action, {
        method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error('Message could not be sent');
      form.reset();
      if (status) status.textContent = 'Thank you — your message has been sent.';
      button.textContent = 'Message sent ✓';
    } catch (_) {
      if (status) { status.textContent = 'Could not send right now. Please email me directly.'; status.className = 'form-status err'; }
      button.textContent = 'Try again';
    } finally {
      setTimeout(() => { button.disabled = false; button.textContent = original; }, 3000);
    }
  });

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
