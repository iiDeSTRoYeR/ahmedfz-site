/* ═══════════════════════════════════════════════════════════════
   ahmedfz.com — interactions, animations & Brotherhood secrets
   ═══════════════════════════════════════════════════════════════ */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── i18n ──────────────────────────────────────────────────── */
  const EN_ROLES = [
    "Engineering Team Lead",
    "Senior Full-Stack Engineer",
    "Cloud-Native Architect",
    "Master Assassin of Legacy Code",
    "Content Creator @ Arab Gaming Network"
  ];
  const EN_TITLE = document.title;
  let lang = localStorage.getItem("lang") === "ar" ? "ar" : "en";
  let roles = lang === "ar" ? window.AR_ROLES : EN_ROLES;
  const t = key => (lang === "ar" ? window.AR_TOASTS : window.EN_TOASTS)[key];

  const enCache = new Map();
  $$("[data-i18n]").forEach(el => enCache.set(el, el.innerHTML));

  const setYear = () => $$(".year").forEach(el => (el.textContent = new Date().getFullYear()));

  /* years of experience, counted from June 2019 — no yearly edits needed */
  const EXP_YEARS = Math.max(1, Math.floor((Date.now() - new Date(2019, 5, 1)) / (365.25 * 24 * 3600 * 1000)));
  const setExpYears = () => {
    $$(".exp-years").forEach(el => (el.textContent = EXP_YEARS));
    const stat = $(".stat-exp");
    if (stat) stat.dataset.count = EXP_YEARS;
  };

  let ri = 0, ci = 0, deleting = false; // typewriter state (reset on language switch)

  const applyLang = next => {
    lang = next;
    localStorage.setItem("lang", lang);
    const ar = lang === "ar";
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.body.classList.toggle("ar", ar);
    $$("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      el.innerHTML = ar && window.AR_I18N[key] !== undefined ? window.AR_I18N[key] : enCache.get(el);
    });
    document.title = ar ? window.AR_META.title : EN_TITLE;
    setYear();
    setExpYears();
    roles = ar ? window.AR_ROLES : EN_ROLES;
    ri = 0; ci = 0; deleting = false;
    const twEl = $("#typewriter");
    if (reducedMotion && twEl) twEl.textContent = roles[0];
    const langBtn = $("#lang-btn");
    langBtn.textContent = ar ? "EN" : "ع";
    langBtn.setAttribute("aria-label", ar ? "Switch to English" : "التبديل إلى العربية");
  };

  applyLang(lang);
  $("#lang-btn").addEventListener("click", () => applyLang(lang === "ar" ? "en" : "ar"));

  /* ── Animus boot screen ────────────────────────────────────── */
  const animus = $("#animus");
  const bootSeen = sessionStorage.getItem("animus-booted");
  if (bootSeen || reducedMotion) {
    animus.classList.add("done");
  } else {
    const fill = $("#animus-fill");
    const pct = $("#animus-pct");
    let p = 0;
    const tick = setInterval(() => {
      p = Math.min(100, p + Math.random() * 18);
      fill.style.width = p + "%";
      pct.textContent = Math.floor(p) + "%";
      if (p >= 100) {
        clearInterval(tick);
        setTimeout(() => animus.classList.add("done"), 350);
        sessionStorage.setItem("animus-booted", "1");
      }
    }, 130);
  }

  /* ── Sync (scroll) progress ────────────────────────────────── */
  const syncfill = $("#syncfill");
  const synclabel = $("#synclabel");
  const nav = $("#nav");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const r = max > 0 ? scrollY / max : 0;
    syncfill.style.width = r * 100 + "%";
    synclabel.textContent = "SYNC " + Math.round(r * 100) + "%";
    nav.classList.toggle("scrolled", scrollY > 40);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── Mobile menu ───────────────────────────────────────────── */
  $("#menu-btn").addEventListener("click", () => nav.classList.toggle("menu-open"));
  $$("#nav nav a").forEach(a => a.addEventListener("click", () => nav.classList.remove("menu-open")));

  /* ── Typewriter ────────────────────────────────────────────── */
  const tw = $("#typewriter");
  const type = () => {
    const word = roles[ri % roles.length];
    tw.textContent = word.slice(0, ci);
    let delay = deleting ? 32 : 68;
    if (!deleting && ci === word.length) { delay = 2100; deleting = true; }
    else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; delay = 420; }
    else ci += deleting ? -1 : 1;
    setTimeout(type, delay);
  };
  if (reducedMotion) tw.textContent = roles[0];
  else setTimeout(type, 900);

  /* ── Reveal on scroll ──────────────────────────────────────── */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
      if (e.target.classList.contains("skill-group")) syncSkills(e.target);
      if (e.target.classList.contains("stats")) runCounters(e.target);
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 70 + "ms";
    io.observe(el);
  });

  /* ── Skill bars ────────────────────────────────────────────── */
  function syncSkills(group) {
    $$(".skill", group).forEach((skill, i) => {
      const level = +skill.dataset.level;
      const bar = $(".skill-bar i", skill);
      const pctEl = $(".skill-pct", skill);
      setTimeout(() => {
        bar.style.width = level + "%";
        const t0 = performance.now();
        const step = now => {
          const k = Math.min(1, (now - t0) / 1400);
          pctEl.textContent = Math.round(level * (1 - Math.pow(1 - k, 3))) + "%";
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, i * 120);
    });
  }

  /* ── Stat counters ─────────────────────────────────────────── */
  function runCounters(container) {
    $$(".stat-num", container).forEach(el => {
      const target = parseFloat(el.dataset.count);
      const decimals = +(el.dataset.decimals || 0);
      const suffix = el.dataset.suffix || "";
      const t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / 1600);
        const v = target * (1 - Math.pow(1 - k, 3));
        el.textContent = v.toFixed(decimals) + suffix;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ── Card 3D tilt ──────────────────────────────────────────── */
  if (!reducedMotion && matchMedia("(hover: hover)").matches) {
    $$(".card").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => (card.style.transform = ""));
    });
  }

  /* ── Ember / dust particles ────────────────────────────────── */
  const canvas = $("#particles");
  const ctx = canvas.getContext("2d");
  let W, H, particles = [];
  const PCOUNT = () => Math.min(70, Math.floor(innerWidth / 22));
  const resize = () => {
    W = canvas.width = innerWidth * devicePixelRatio;
    H = canvas.height = innerHeight * devicePixelRatio;
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
  };
  const spawn = () => ({
    x: Math.random() * W,
    y: H + Math.random() * H * 0.2,
    r: (Math.random() * 1.6 + 0.5) * devicePixelRatio,
    vy: (Math.random() * 0.35 + 0.12) * devicePixelRatio,
    vx: (Math.random() - 0.5) * 0.18 * devicePixelRatio,
    a: Math.random() * 0.5 + 0.12,
    tw: Math.random() * Math.PI * 2
  });
  const initParticles = () => { particles = Array.from({ length: PCOUNT() }, () => { const p = spawn(); p.y = Math.random() * H; return p; }); };
  let goldMode = false;
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      p.y -= p.vy;
      p.x += p.vx + Math.sin(p.tw += 0.01) * 0.08;
      if (p.y < -10) Object.assign(p, spawn());
      const alpha = p.a * (0.7 + 0.3 * Math.sin(p.tw * 2));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = goldMode
        ? `rgba(255, 215, 94, ${alpha})`
        : `rgba(${Math.random() < 0.12 ? "200,16,46" : "232,227,216"}, ${alpha * 0.55})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  if (!reducedMotion) {
    resize();
    initParticles();
    addEventListener("resize", () => { resize(); initParticles(); });
    requestAnimationFrame(draw);
  }

  /* ── Toast ─────────────────────────────────────────────────── */
  let toastTimer;
  const toast = msg => {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3400);
  };

  /* ── Soundtrack — Ezio's Family (AC Rogue) ─────────────────── */
  const ost = $("#ost");
  const musicBtn = $("#music-btn");
  ost.volume = 0.35;
  let announced = false;
  const setMusicUI = playing => {
    musicBtn.classList.toggle("playing", playing);
    musicBtn.classList.toggle("active", playing);
    musicBtn.setAttribute("aria-pressed", playing);
  };
  const toggleMusic = async () => {
    if (!ost.paused) { ost.pause(); setMusicUI(false); return; }
    try {
      await ost.play();
      setMusicUI(true);
      if (!announced) { toast(t("music")); announced = true; }
    } catch {
      toast(t("nomusic"));
    }
  };
  ost.addEventListener("pause", () => setMusicUI(false));
  ost.addEventListener("play", () => setMusicUI(true));
  ost.addEventListener("error", () => {
    if (musicBtn.classList.contains("playing")) setMusicUI(false);
  });
  musicBtn.addEventListener("click", toggleMusic);

  /* ── Eagle Vision ──────────────────────────────────────────── */
  const eagleBtn = $("#eagle-btn");
  const toggleEagle = () => {
    const on = document.body.classList.toggle("eagle-vision");
    goldMode = on;
    eagleBtn.classList.toggle("active", on);
    eagleBtn.setAttribute("aria-pressed", on);
    toast(on ? t("eagleOn") : t("eagleOff"));
  };
  eagleBtn.addEventListener("click", toggleEagle);

  /* ── Keyboard secrets ──────────────────────────────────────── */
  // e.code = physical key, so it works with Arabic layout and Caps Lock too
  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","KeyB","KeyA"];
  let kIdx = 0;
  let ezioBuf = "";

  const leapOfFaith = () => {
    const leap = $("#leap");
    if (leap.classList.contains("active")) return;
    leap.classList.add("active");
    // feathers
    for (let i = 0; i < 24; i++) {
      const f = document.createElement("div");
      f.className = "feather";
      f.style.left = Math.random() * 100 + "vw";
      f.style.animationDuration = 2.6 + Math.random() * 2.4 + "s";
      f.style.animationDelay = Math.random() * 1.2 + "s";
      document.body.appendChild(f);
      setTimeout(() => f.remove(), 6500);
    }
    setTimeout(() => leap.classList.remove("active"), 3300);
  };

  addEventListener("keydown", e => {
    if (e.target instanceof Element && e.target.matches("input, textarea")) return;

    // Konami → Leap of Faith
    kIdx = e.code === KONAMI[kIdx] ? kIdx + 1 : (e.code === KONAMI[0] ? 1 : 0);
    if (kIdx === KONAMI.length) { kIdx = 0; leapOfFaith(); }

    // type "ezio" → soundtrack
    if (/^[a-z]$/i.test(e.key)) {
      ezioBuf = (ezioBuf + e.key.toLowerCase()).slice(-4);
      if (ezioBuf === "ezio") { ezioBuf = ""; toggleMusic(); }
    }

    // V → eagle vision
    if ((e.key === "v" || e.key === "V") && !e.metaKey && !e.ctrlKey && !e.altKey) toggleEagle();
  });

  /* ── Touch fallback: 5 quick taps on the emblem → Leap of Faith ── */
  let brandTaps = 0, brandTimer;
  $("#brand").addEventListener("click", () => {
    brandTaps++;
    clearTimeout(brandTimer);
    brandTimer = setTimeout(() => (brandTaps = 0), 1600);
    if (brandTaps >= 5) { brandTaps = 0; leapOfFaith(); }
  });

  /* ── Creed click: hidden blade flourish ────────────────────── */
  let creedClicks = 0;
  $("#creed").addEventListener("click", () => {
    if (++creedClicks === 3) {
      creedClicks = 0;
      toast(t("creed"));
    }
  });

  /* ── Console easter egg ────────────────────────────────────── */
  console.log(
    "%c\n        ▲\n       ▲ ▲\n      ▲   ▲\n     ▲▲   ▲▲\n        ‿\n",
    "color:#c8102e; font-weight:bold; font-size:14px;"
  );
  console.log(
    "%cNothing is true, everything is permitted.\n%cSecrets of this page: [↑↑↓↓←→←→BA] or tap the emblem 5× · type \"ezio\" · press V · click the creed thrice.",
    "color:#c9a227; font-size:13px; font-family:serif;",
    "color:#9a958a; font-size:11px;"
  );
})();
