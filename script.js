(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  // ---------- Dot portrait: one green dot → 3D face → arrow on scroll ----------
  (function dotFace() {
    const cv = $("#dots"), stage = $("#faceStage"), hero = $(".hero");
    if (!cv || !window.FACE_POINTS) return;
    const ctx = cv.getContext("2d");
    const pts = window.FACE_POINTS.map((p) => ({ x: p[0], y: p[1], z: p[2], r: p[3], d: Math.random() }));

    // Down-arrow shape (shaft + chevron), in px relative to the arrow centre
    const arrow = [];
    for (let y = -56; y <= 30; y += 8) arrow.push([0, y]);
    for (let i = 1; i <= 5; i++) { arrow.push([-i * 7.5, 34 - i * 7.5]); arrow.push([i * 7.5, 34 - i * 7.5]); }
    const arrowSet = new Set(); // which particles become the arrow: pick ones near the face centre
    pts.map((p, i) => [Math.hypot(p.x, p.y + 0.1), i]).sort((a, b) => a[0] - b[0])
      .slice(0, arrow.length).forEach(([, i], k) => { arrowSet.add(i); pts[i].a = arrow[k]; });

    let W = 0, H = 0, dpr = 1, fx = 0, fy = 0, fs = 1, ax = 0, ay = 0;
    const resize = () => {
      const hr = hero.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      W = hr.width; H = hr.height; dpr = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fx = sr.left - hr.left + sr.width / 2; fy = sr.top - hr.top + sr.height / 2;
      fs = sr.width * 0.5;
      ax = W / 2; ay = H - (W < 720 ? 62 : 80);
      if (!running) draw(performance.now());
    };

    let mx = 0, my = 0, rx = 0, ry = 0;
    addEventListener("pointermove", (e) => { mx = (e.clientX / innerWidth - 0.5) * 2; my = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });

    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const t0 = performance.now();
    const INTRO = reduce ? 0 : 2200;

    function draw(now) {
      const t = now - t0;
      const sp = clamp(scrollY / (H * 0.5));            // 0 = face, 1 = arrow
      const e = ease(sp);
      if (!reduce) { rx += (mx * 0.45 + Math.sin(t / 2600) * 0.18 - rx) * 0.05; ry += (my * 0.22 - ry) * 0.05; }
      const cy = Math.cos(rx), sy = Math.sin(rx), cxr = Math.cos(ry), sxr = Math.sin(ry);
      const bounce = sp >= 1 && !reduce ? Math.sin(t / 380) * 5 : 0;
      ctx.clearRect(0, 0, W, H);

      // phase 1: a single dot appears; phase 2: it bursts into the face
      const seed = clamp(t / 450);
      if (t < 700 && INTRO) {
        ctx.fillStyle = "#0e7c5a";
        ctx.beginPath(); ctx.arc(fx, fy, 2 + 6 * ease(seed) * (1 - clamp((t - 450) / 250)), 0, 7); ctx.fill();
      }
      const front = new Path2D(), back = new Path2D(), arr = new Path2D();
      const faceAlpha = 1 - clamp(sp * 1.5);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const k = INTRO ? ease(clamp((t - 450 - p.d * 900) / 900)) : 1;
        if (k <= 0) continue;
        // 3D rotate (yaw, then pitch) + perspective
        const x1 = p.x * cy - p.z * sy, z1 = p.x * sy + p.z * cy;
        const y1 = p.y * cxr - z1 * sxr, z2 = p.y * sxr + z1 * cxr;
        const f = 2.4 / (2.4 - z2);
        let X = fx + x1 * fs * f * k, Y = fy + y1 * fs * f * k;
        let r = p.r * (fs / 230) * f;
        if (p.a) {
          X += (ax + p.a[0] - X) * e; Y += (ay + p.a[1] + bounce - Y) * e;
          r += (3.4 - r) * e;
          arr.moveTo(X + r, Y); arr.arc(X, Y, r, 0, 6.283);
        } else if (faceAlpha > 0) {
          Y += e * 70 * (0.5 + p.d);
          (z2 > 0.12 ? front : back).moveTo(X + r, Y);
          (z2 > 0.12 ? front : back).arc(X, Y, r, 0, 6.283);
        }
      }
      ctx.globalAlpha = faceAlpha;
      ctx.fillStyle = "#3f9c7b"; ctx.fill(back);
      ctx.fillStyle = "#0e7c5a"; ctx.fill(front);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#0e7c5a"; ctx.fill(arr);
    }

    // Animate only while the hero is on screen
    let running = false, visible = true;
    const loop = (now) => { draw(now); if (running) requestAnimationFrame(loop); };
    const start = () => { if (!running && visible && !reduce) { running = true; requestAnimationFrame(loop); } };
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (!visible) running = false; else start(); }).observe(hero);
    if (reduce) addEventListener("scroll", () => requestAnimationFrame(draw), { passive: true });
    addEventListener("resize", resize);
    resize(); start();
  })();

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
