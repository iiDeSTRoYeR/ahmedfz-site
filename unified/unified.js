(() => {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const header = $("#site-header");
  const menuButton = $("#menu-button");
  const languageButton = $("#lang-button");
  const progress = $("#page-progress");

  const meta = {
    en: {
      title: "موحّد — Legal Operations, Unified | Ahmed Fayez",
      description: "موحّد is a bilingual legal-operations platform independently designed and engineered by Ahmed Fayez, unifying cases, clients, documents, deadlines, billing, and people operations."
    },
    ar: {
      title: "موحّد — منصة موحّدة للعمليات القانونية | أحمد فايز",
      description: "موحّد منصة ثنائية اللغة صممها وهندسها أحمد فايز بمفرده، وتجمع القضايا والعملاء والمستندات والمواعيد والفوترة وعمليات الموظفين."
    }
  };

  const applyLanguage = language => {
    const lang = language === "ar" ? "ar" : "en";
    const isArabic = lang === "ar";
    document.documentElement.lang = lang;
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
    document.title = meta[lang].title;
    $("meta[name='description']").setAttribute("content", meta[lang].description);
    languageButton.textContent = isArabic ? "EN" : "ع";
    languageButton.setAttribute("aria-label", isArabic ? "Switch to English" : "التبديل إلى العربية");
    const menuOpen = header.classList.contains("menu-open");
    menuButton.setAttribute("aria-label", isArabic
      ? (menuOpen ? "إغلاق التنقل" : "فتح التنقل")
      : (menuOpen ? "Close navigation" : "Open navigation"));
    localStorage.setItem("lang", lang);
  };

  let currentLanguage = localStorage.getItem("lang") === "ar" ? "ar" : "en";
  applyLanguage(currentLanguage);
  languageButton.addEventListener("click", () => {
    currentLanguage = currentLanguage === "ar" ? "en" : "ar";
    applyLanguage(currentLanguage);
  });

  menuButton.addEventListener("click", () => {
    const open = header.classList.toggle("menu-open");
    menuButton.setAttribute("aria-expanded", String(open));
    const isArabic = document.documentElement.lang === "ar";
    menuButton.setAttribute("aria-label", isArabic
      ? (open ? "إغلاق التنقل" : "فتح التنقل")
      : (open ? "Close navigation" : "Open navigation"));
  });

  $$("#page-nav a").forEach(link => link.addEventListener("click", () => {
    header.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded", "false");
  }));

  const updateScrollState = () => {
    header.classList.toggle("scrolled", scrollY > 24);
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${scrollable > 0 ? (scrollY / scrollable) * 100 : 0}%`;
  };
  addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  if (reducedMotion) {
    $$(".reveal").forEach(element => element.classList.add("in"));
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    $$(".reveal").forEach((element, index) => {
      element.style.transitionDelay = `${(index % 4) * 60}ms`;
      observer.observe(element);
    });
  }

  const activatePanel = panelId => {
    $$(".tour-tab").forEach(tab => {
      const active = tab.dataset.panel === panelId;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    $$(".tour-panel").forEach(panel => {
      const active = panel.id === panelId;
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    });
  };

  $$(".tour-tab").forEach(tab => tab.addEventListener("click", () => activatePanel(tab.dataset.panel)));
  $("#year").textContent = new Date().getFullYear();
})();
