/* Khaerul Moenawar | Portofolio: smoother, lighter, more accessible */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const E = "cubic-bezier(0.19, 1, 0.22, 1)";
  // Contact form endpoint (unchanged from the original script)
  const FORM_ENDPOINT = "https://formsubmit.co/khaerulramdani29@gmail.com";

  /* ---------- theme ---------- */
  function paintBar() {
    const metas = $$('meta[name="theme-color"]');
    metas.forEach((m, i) => { if (i) m.remove(); });
    if (metas[0]) { metas[0].removeAttribute("media"); metas[0].content = getComputedStyle(document.body).backgroundColor; }
  }
  function initTheme() {
    const btn = $("#theme-toggle");
    if (!btn) return;
    const dark = () => root.getAttribute("data-theme") === "dark";
    const sync = () => { btn.setAttribute("aria-pressed", String(dark())); paintBar(); };
    sync();
    btn.addEventListener("click", () => {
      const next = !dark();
      const flip = () => {
        if (next) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
        try { localStorage.setItem("theme", next ? "dark" : "light"); } catch (e) {}
        sync();
      };
      if (!document.startViewTransition || REDUCE) return flip();
      const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.classList.add("theme-vt");
      const t = document.startViewTransition(flip);
      t.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
        { duration: 750, easing: E, pseudoElement: "::view-transition-new(root)" })).catch(() => {});
      t.finished.finally(() => root.classList.remove("theme-vt"));
    });
  }

  /* ---------- nav, progress bar, scroll spy ---------- */
  function initNav() {
    const nav = $("#navbar"), toggle = $("#mobile-menu"), menu = $("#nav-menu"), bar = $(".scroll-progress");
    const setOpen = (open) => {
      toggle.classList.toggle("active", open); menu.classList.toggle("active", open);
      document.body.classList.toggle("no-scroll", open);
      toggle.setAttribute("aria-expanded", String(open)); toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", () => setOpen(!menu.classList.contains("active")));
    $$("#nav-menu a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("active")) { setOpen(false); toggle.focus(); } });
    matchMedia("(min-width: 769px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });

    let busy = false;
    const update = () => {
      busy = false;
      const y = Math.max(0, scrollY), max = Math.max(1, root.scrollHeight - innerHeight);
      nav.classList.toggle("scrolled", y > 50);
      if (bar) bar.style.transform = `scaleX(${Math.min(1, y / max)})`;
    };
    addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(update); } }, { passive: true });
    update();

    const links = $$('#nav-menu a[href^="#"]');
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => { const on = l.getAttribute("href") === "#" + e.target.id; l.toggleAttribute("aria-current", on); if (on) l.setAttribute("aria-current", "true"); });
    }), { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    $$("main section[id]").forEach((s) => spy.observe(s));
  }

  /* ---------- anchors (safe for href="#") ---------- */
  function initAnchors() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      if (a.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
      const href = a.getAttribute("href");
      const top = href === "#" || href === "#home";
      const target = top ? null : document.getElementById(href.slice(1));
      if (!top && !target) return;
      e.preventDefault();
      const behavior = REDUCE ? "auto" : "smooth";
      if (top) scrollTo({ top: 0, behavior }); else target.scrollIntoView({ behavior, block: "start" });
      try { history.replaceState(null, "", top ? location.pathname + location.search : href); } catch (err) {}
    });
  }

  /* ---------- hero intro ---------- */
  function initHero() {
    $$(".hero-title .line").forEach((l) => {
      const t = l.textContent;
      l.textContent = "";
      const s = document.createElement("span"); s.className = "line-inner"; s.textContent = t; l.appendChild(s);
    });
    const done = () => root.classList.add("hero-ready");
    if (REDUCE) return done();
    $$(".hero-title .line-inner").forEach((el, i) => el.animate([{ transform: "translateY(112%)" }, { transform: "none" }], { duration: 1000, delay: 150 + i * 130, easing: E, fill: "backwards" }));
    const rise = (sel, delay, dur = 900, from = "translateY(28px)") => { const el = $(sel); if (el) el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: "none" }], { duration: dur, delay, easing: E, fill: "backwards" }); };
    rise(".hero-subtitle", 650); rise(".hero-buttons", 800);
    const img = $(".hero-image");
    if (img) img.animate([{ opacity: 0, transform: "scale(0.88)" }, { opacity: 1, transform: "none" }], { duration: 1200, delay: 350, easing: E, fill: "backwards" });
    done();
    const hero = $(".hero");
    if (hero && "IntersectionObserver" in window) new IntersectionObserver(([e]) => hero.classList.toggle("offscreen", !e.isIntersecting)).observe(hero);
  }
  setTimeout(() => root.classList.add("hero-ready"), 3500);   // never leave the hero hidden

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    const groups = [".section-header", ".about-image", ".about-text > *", ".skill", ".work-card", ".contact-item", ".social-links a", ".contact-form .form-group", ".contact-form button", ".footer-content > *"];
    const items = [];
    groups.forEach((sel) => $$(sel).forEach((el, i) => { if (el.classList.contains("reveal")) return; el.classList.add("reveal"); el.style.setProperty("--d", `${Math.min(i, 6) * 80}ms`); items.push(el); }));
    if (REDUCE || !("IntersectionObserver" in window)) { items.forEach((el) => { el.classList.add("in"); el.classList.remove("reveal"); }); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add("in"); io.unobserve(el);
      setTimeout(() => { el.classList.remove("reveal", "in"); el.style.removeProperty("--d"); }, 1500);
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    items.forEach((el) => io.observe(el));
    setTimeout(() => items.forEach((el) => { if (el.classList.contains("reveal") && !el.classList.contains("in")) el.classList.add("in"); }), 8000);
  }

  /* ---------- cursor + hero parallax (mouse only) ---------- */
  function initPointer() {
    if (!FINE) return;
    const c = $(".cursor"), f = $(".cursor-follower"), t = $(".cursor-text"), img = $(".hero-image");
    if (!c || !f) return;
    let mx = 0, my = 0, fx = 0, fy = 0, raf = 0, last = 0, txt = false;
    const loop = (now) => {
      const k = 1 - Math.exp(-Math.min(now - last, 50) / 80);
      last = now; fx += (mx - fx) * k; fy += (my - fy) * k;
      c.style.translate = `${mx}px ${my}px`; f.style.translate = `${fx}px ${fy}px`;
      if (txt && t) t.style.translate = `${mx}px ${my}px`;
      raf = Math.abs(mx - fx) > 0.1 || Math.abs(my - fy) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    document.addEventListener("mousemove", (e) => {
      if (!root.classList.contains("cursor-on")) { fx = e.clientX; fy = e.clientY; root.classList.add("cursor-on"); }
      mx = e.clientX; my = e.clientY;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
      if (img && !REDUCE) { const px = (mx / innerWidth - 0.5) * 2, py = (my / innerHeight - 0.5) * 2; img.style.translate = `${(px * 12).toFixed(1)}px ${(py * 12).toFixed(1)}px`; }
      const card = e.target.closest && e.target.closest(".work-card");
      if (card) { const r = card.getBoundingClientRect(); card.style.setProperty("--mx", `${e.clientX - r.left}px`); card.style.setProperty("--my", `${e.clientY - r.top}px`); }
    }, { passive: true });
    let hot = null;
    document.addEventListener("mouseover", (e) => {
      const h = e.target.closest && e.target.closest("[data-cursor-hover]");
      if (h === hot) return;
      hot = h;
      c.classList.toggle("active", !!h); f.classList.toggle("active", !!h);
      const label = h && h.getAttribute("data-cursor-text");
      txt = !!label;
      if (t) { t.textContent = label || ""; t.classList.toggle("active", txt); if (txt) t.style.translate = `${mx}px ${my}px`; }
    }, { passive: true });
  }

  /* ---------- contact form ---------- */
  function initForm() {
    const form = $("#contact-form"), status = $("#form-status");
    if (!form) return;
    const btn = $('button[type="submit"]', form);
    const say = (msg, cls) => { if (status) { status.textContent = msg; status.className = "form-status " + (cls || ""); } };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const original = btn.innerHTML;
      btn.disabled = true; btn.setAttribute("aria-busy", "true"); btn.textContent = "Sending...";
      say("");
      try {
        const res = await fetch(FORM_ENDPOINT, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error("bad response");
        form.reset();
        btn.textContent = "Message sent!";
        say("Thank you! Your message is on its way.", "ok");
      } catch (err) {
        btn.textContent = "Error sending";
        say("Sorry, that did not go through. Please email me directly instead.", "err");
      } finally {
        setTimeout(() => { btn.innerHTML = original; btn.disabled = false; btn.removeAttribute("aria-busy"); }, 3000);
      }
    });
  }

  /* ---------- go ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
  initTheme(); initNav(); initAnchors(); initHero(); initReveal(); initPointer(); initForm();
})();
