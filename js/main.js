/* ═══════════════════════════════════════════════════════════════
   ahmedfz.com — interactions, animations & Brotherhood secrets
   ═══════════════════════════════════════════════════════════════ */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  const roles = [
    "Engineering Team Lead",
    "Senior Full-Stack Engineer",
    "Cloud-Native Architect",
    "Master Assassin of Legacy Code",
    "Content Creator @ Arab Gaming Network"
  ];
  const tw = $("#typewriter");
  let ri = 0, ci = 0, deleting = false;
  const type = () => {
    const word = roles[ri];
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
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3400);
  };

  /* ── Soundtrack — Ezio's Family (AC Rogue) ─────────────────── */
  const ost = $("#ost");
  const musicBtn = $("#music-btn");
  ost.volume = 0.35;
  let audioAvailable = null; // unknown until first try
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
      if (audioAvailable === null) toast("♪ Ezio's Family — Assassin's Creed Rogue");
      audioAvailable = true;
    } catch {
      audioAvailable = false;
      toast("Soundtrack not found — add assets/audio/ezios-family.mp3 to enable it.");
    }
  };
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
    toast(on ? "Eagle Vision engaged — the truth glows gold." : "Eagle Vision disengaged.");
  };
  eagleBtn.addEventListener("click", toggleEagle);

  /* ── Keyboard secrets ──────────────────────────────────────── */
  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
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
    kIdx = e.key === KONAMI[kIdx] ? kIdx + 1 : (e.key === KONAMI[0] ? 1 : 0);
    if (kIdx === KONAMI.length) { kIdx = 0; leapOfFaith(); }

    // type "ezio" → soundtrack
    if (/^[a-z]$/i.test(e.key)) {
      ezioBuf = (ezioBuf + e.key.toLowerCase()).slice(-4);
      if (ezioBuf === "ezio") { ezioBuf = ""; toggleMusic(); }
    }

    // V → eagle vision
    if ((e.key === "v" || e.key === "V") && !e.metaKey && !e.ctrlKey && !e.altKey) toggleEagle();
  });

  /* ── Creed click: hidden blade flourish ────────────────────── */
  let creedClicks = 0;
  $("#creed").addEventListener("click", () => {
    if (++creedClicks === 3) {
      creedClicks = 0;
      toast("We work in the dark to serve the light. We are Assassins.");
    }
  });

  /* ── Footer year ───────────────────────────────────────────── */
  $("#year").textContent = new Date().getFullYear();

  /* ── Console easter egg ────────────────────────────────────── */
  console.log(
    "%c\n        ▲\n       ▲ ▲\n      ▲   ▲\n     ▲▲   ▲▲\n        ‿\n",
    "color:#c8102e; font-weight:bold; font-size:14px;"
  );
  console.log(
    "%cNothing is true, everything is permitted.\n%cSecrets of this page: [↑↑↓↓←→←→BA] · type \"ezio\" · press V · click the creed thrice.",
    "color:#c9a227; font-size:13px; font-family:serif;",
    "color:#9a958a; font-size:11px;"
  );
})();
