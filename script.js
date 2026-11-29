(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Hero entrance
  requestAnimationFrame(() => setTimeout(() => document.body.classList.add("loaded"), 80));
  $("#year").textContent = new Date().getFullYear();

  // ---------- Tech marquee ----------
  const D = "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/";
  const techs = [
    ["C++", "cplusplus/cplusplus-original"], ["JavaScript", "javascript/javascript-original"],
    ["TypeScript", "typescript/typescript-original"], ["Python", "python/python-original"],
    ["Java", "java/java-original"], ["React", "react/react-original"], ["Node.js", "nodejs/nodejs-original"],
    ["Express", "express/express-original"], ["MongoDB", "mongodb/mongodb-original"],
    ["Vue.js", "vuejs/vuejs-original"], ["Django", "django/django-plain"], ["Flask", "flask/flask-original"],
    ["Spring Boot", "spring/spring-original"], ["Three.js", "threejs/threejs-original"],
    ["Socket.io", "socketio/socketio-original"], ["AWS", "amazonwebservices/amazonwebservices-plain-wordmark"],
    ["Docker", "docker/docker-original"], ["Kubernetes", "kubernetes/kubernetes-original"],
    ["Tailwind", "tailwindcss/tailwindcss-original"], ["Git", "git/git-original"],
  ];
  const items = techs.map(([n, p]) =>
    `<span class="tech"><img src="${D}${p}.svg" alt="" loading="lazy" width="22" height="22">${n}</span>`).join("");
  $(".track").innerHTML = items + items.replace(/class="tech"/g, 'class="tech" aria-hidden="true"');

  // ---------- Reveal on scroll (with stagger per parent) ----------
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const sibs = $$(":scope > .reveal", el.parentElement);
      el.style.setProperty("--d", `${Math.max(0, sibs.indexOf(el)) * 0.08}s`);
      el.classList.add("in");
      $$(".stroke", el).forEach((s) => s.classList.add("in"));
      if (el.querySelector("[data-count]") || el.matches("[data-count]")) count(el);
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  // ---------- Counters ----------
  function count(root) {
    $$("[data-count]", root.parentElement).forEach((el) => {
      if (el.dataset.done) return;
      el.dataset.done = 1;
      const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || "";
      if (reduce) { el.textContent = end.toFixed(dec) + suf; return; }
      const t0 = performance.now(), dur = 1600;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 4);
        el.textContent = (end * k).toFixed(dec) + suf;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  // ---------- Scroll: progress bar, nav hide/show, active link, timeline fill ----------
  const bar = $(".progress"), nav = $(".nav"), tl = $(".timeline");
  const links = $$(".nav-links a");
  const sections = links.map((a) => $(a.getAttribute("href")));
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    nav.classList.toggle("hide", y > lastY && y > 400 && !$(".mobile-menu").offsetParent);
    lastY = y;
    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
    links.forEach((a, i) => a.classList.toggle("active", i === current));
    if (tl) {
      const r = tl.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      tl.style.setProperty("--fill", f);
    }
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  // ---------- Mobile menu ----------
  const mbtn = $(".menu-btn"), menu = $(".mobile-menu");
  mbtn.addEventListener("click", () => {
    const open = mbtn.getAttribute("aria-expanded") === "true";
    mbtn.setAttribute("aria-expanded", String(!open));
    menu.hidden = open;
  });
  $$("a", menu).forEach((a) => a.addEventListener("click", () => { menu.hidden = true; mbtn.setAttribute("aria-expanded", "false"); }));

  // ---------- Liquid fill: start the fill where the cursor enters ----------
  $$(".liquid").forEach((b) => {
    const set = (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--x", `${e.clientX - r.left}px`);
      b.style.setProperty("--y", `${e.clientY - r.top}px`);
      b.style.setProperty("--s", Math.ceil((Math.hypot(r.width, r.height) * 2.2) / 10));
    };
    b.addEventListener("pointerenter", set);
    b.addEventListener("pointerleave", set);
  });

  if (finePointer && !reduce) {
    // ---------- Magnetic buttons ----------
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25, y = (e.clientY - r.top - r.height / 2) * 0.35;
        b.style.transform = `translate(${x}px, ${y}px)`;
      });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });

    // ---------- Subtle 3D tilt ----------
    $$(".tilt").forEach((card) => {
      const max = card.classList.contains("portrait") ? 8 : 4;
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${-py * max}deg) rotateY(${px * max}deg) translateY(-6px)`;
      });
      card.addEventListener("pointerleave", () => (card.style.transform = ""));
    });
  }

  // ---------- Tabs with sliding glass indicator ----------
  const tabs = $$(".tabs button"), ind = $(".tab-indicator");
  const moveInd = (btn) => { ind.style.width = `${btn.offsetWidth}px`; ind.style.transform = `translateX(${btn.offsetLeft}px)`; };
  const select = (btn) => {
    tabs.forEach((t) => t.setAttribute("aria-selected", String(t === btn)));
    $$(".panel").forEach((p) => {
      const on = p.dataset.panel === btn.dataset.tab;
      p.classList.toggle("active", on);
      if (on) $$(".chip", p).forEach((c, i) => { c.style.animation = "none"; c.offsetWidth; c.style.animation = ""; c.style.animationDelay = `${i * 0.05}s`; });
    });
    moveInd(btn);
  };
  tabs.forEach((t) => t.addEventListener("click", () => select(t)));
  $(".tabs").addEventListener("keydown", (e) => {
    const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      n.focus(); select(n);
    }
  });
  const initInd = () => moveInd(tabs.find((t) => t.getAttribute("aria-selected") === "true"));
  addEventListener("resize", initInd);
  document.fonts ? document.fonts.ready.then(initInd) : initInd();
  select(tabs[0]);

  // ---------- Copy email ----------
  const toast = $(".toast");
  $(".copy-email").addEventListener("click", async (e) => {
    const email = e.currentTarget.dataset.email;
    try { await navigator.clipboard.writeText(email); toast.textContent = "Email copied ✓"; }
    catch { toast.textContent = email; }
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
  });
})();
