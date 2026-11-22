(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Theme preference: safely falls back to the system preference.
  const themeButton = $("#theme-toggle");
  const setTheme = (theme) => {
    if (theme === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    if (themeButton) themeButton.setAttribute("aria-pressed", String(theme === "dark"));
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#121212" : "#ffffff";
  };
  let savedTheme = "";
  try { savedTheme = localStorage.getItem("theme") || ""; } catch (_) {}
  setTheme(savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  if (themeButton) {
    themeButton.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
      try { localStorage.setItem("theme", next); } catch (_) {}
    });
  }

  // Mobile navigation, including Escape and resize handling.
  const nav = $("#navbar"), menu = $("#nav-menu"), menuButton = $("#mobile-menu");
  const closeMenu = () => {
    if (!menu || !menuButton) return;
    menu.classList.remove("active");
    menuButton.classList.remove("active");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("no-scroll");
  };
  if (menu && menuButton) {
    menuButton.addEventListener("click", () => {
      const open = !menu.classList.contains("active");
      menu.classList.toggle("active", open);
      menuButton.classList.toggle("active", open);
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("no-scroll", open);
    });
    $$("a", menu).forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menu.classList.contains("active")) {
        closeMenu();
        menuButton.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) closeMenu();
    }, { passive: true });
  }

  // Lightweight scroll effects: one passive listener and one animation frame.
  const progress = $(".scroll-progress");
  let scrollQueued = false, maxScroll = 1;
  const measureScroll = () => { maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); };
  const updateScroll = () => {
    scrollQueued = false;
    const y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("scrolled", y > 40);
    if (progress) progress.style.transform = `scaleX(${Math.min(1, y / maxScroll)})`;
  };
  const onScroll = () => {
    if (!scrollQueued) {
      scrollQueued = true;
      window.requestAnimationFrame(updateScroll);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { measureScroll(); onScroll(); }, { passive: true });
  measureScroll();
  updateScroll();

  // Native anchor behavior is fast, accessible and works without JavaScript.
  // Highlight the current section only where IntersectionObserver is supported.
  if ("IntersectionObserver" in window) {
    const links = $$('#nav-menu a[href^="#"]');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(link => {
          if (link.getAttribute("href") === `#${entry.target.id}`) link.setAttribute("aria-current", "page");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $$("main section[id]").forEach(section => observer.observe(section));
  }

  // Reveal content only on capable devices; content remains visible by default.
  if (!reducedMotion && "IntersectionObserver" in window) {
    const revealTargets = $$(".section-header, .about-image, .work-card");
    revealTargets.forEach(el => {
      el.classList.add("perf-reveal");
    });
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("perf-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -40px 0px" });
    revealTargets.forEach(el => revealObserver.observe(el));
  }

  // Optional desktop-only custom cursor. Native cursors remain on touch devices.
  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const dot = $(".cursor"), ring = $(".cursor-follower"), label = $(".cursor-text");
    if (dot && ring) {
      let x = 0, y = 0, rx = 0, ry = 0, frame = 0, previous = 0;
      const draw = now => {
        const ease = 1 - Math.exp(-Math.min(now - previous, 40) / 75);
        previous = now;
        rx += (x - rx) * ease;
        ry += (y - ry) * ease;
        dot.style.translate = `${x}px ${y}px`;
        ring.style.translate = `${rx}px ${ry}px`;
        if (label && label.classList.contains("active")) label.style.translate = `${x + 18}px ${y + 18}px`;
        frame = Math.abs(x - rx) + Math.abs(y - ry) > .2 ? requestAnimationFrame(draw) : 0;
      };
      document.addEventListener("mousemove", event => {
        x = event.clientX; y = event.clientY;
        root.classList.add("cursor-on");
        if (!frame) { previous = performance.now(); frame = requestAnimationFrame(draw); }
      }, { passive: true });
      document.addEventListener("mouseover", event => {
        const target = event.target.closest && event.target.closest("[data-cursor-hover]");
        dot.classList.toggle("active", !!target);
        ring.classList.toggle("active", !!target);
        const text = target && target.getAttribute("data-cursor-text");
        if (label) { label.textContent = text || ""; label.classList.toggle("active", !!text); }
      }, { passive: true });
      document.addEventListener("mouseleave", () => root.classList.remove("cursor-on"));
    }
  }

  // Contact form uses its own HTML action URL, avoiding mismatched endpoints.
  const form = $("#contact-form");
  if (form) {
    const submit = $('button[type="submit"]', form);
    const status = $("#form-status");
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const original = submit ? submit.textContent : "";
      if (submit) {
        submit.disabled = true;
        submit.setAttribute("aria-busy", "true");
        submit.textContent = "Sending…";
      }
      if (status) { status.textContent = "Sending your message…"; status.className = "form-status"; }
      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });
        if (!response.ok) throw new Error("Message service returned an error.");
        form.reset();
        if (status) { status.textContent = "Thank you! Your message has been sent."; status.className = "form-status ok"; }
        if (submit) submit.textContent = "Message sent";
      } catch (_) {
        if (status) {
          status.textContent = "Unable to send right now. Please email me directly instead.";
          status.className = "form-status err";
        }
        if (submit) submit.textContent = "Try again";
      } finally {
        window.setTimeout(() => {
          if (submit) {
            submit.disabled = false;
            submit.removeAttribute("aria-busy");
            submit.textContent = original;
          }
        }, 2500);
      }
    });
  }

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();