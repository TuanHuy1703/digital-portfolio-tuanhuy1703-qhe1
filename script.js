
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Smooth scrolling (Lenis, with native fallback) ----------
   Lenis is loaded as a progressive enhancement. If the CDN is unavailable,
   native scrolling, anchors and all other interactions continue to work. */
(() => {
  if (reduceMotion.matches || typeof window.Lenis !== "function") return;
  const lenis = new window.Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.9,
    smoothWheel: true,
    syncTouch: false,
    allowNestedScroll: true,
    anchors: true,
  });
  window.portfolioLenis = lenis;
  document.documentElement.classList.add("lenis");

  let rafId = 0;
  const raf = (time) => {
    lenis.raf(time);
    rafId = requestAnimationFrame(raf);
  };
  const start = () => {
    if (!rafId && !document.hidden) rafId = requestAnimationFrame(raf);
  };
  const stop = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
  window.addEventListener("pagehide", stop, { once: true });
  start();
})();

/* ---------- Persistent light / dark appearance ---------- */
(() => {
  const root = document.documentElement;
  const buttons = [...document.querySelectorAll("[data-theme-toggle]")];
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const storageKey = "digital-portfolio-theme-v2";

  const readTheme = () => root.dataset.theme === "dark" ? "dark" : "light";
  const updateControls = () => {
    const dark = readTheme() === "dark";
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", String(dark));
      button.setAttribute("aria-label", dark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối");
      button.title = dark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối";
      button.dataset.mode = dark ? "dark" : "light";
    });
    if (metaTheme) metaTheme.setAttribute("content", dark ? "#081522" : "#eaf1fb");
  };

  const syncScrollbarTheme = () => {
    const dark = root.dataset.theme === "dark";
    const palette = dark
      ? { track: "#071522", thumb: "#344e68", hover: "#496986" }
      : { track: "rgba(228,239,250,.34)", thumb: "#8fb6d9", hover: "#6f9fc9" };
    root.style.colorScheme = dark ? "dark" : "light";
    root.style.setProperty("--dp-scrollbar-track", palette.track);
    root.style.setProperty("--dp-scrollbar-thumb", palette.thumb);
    root.style.setProperty("--dp-scrollbar-thumb-hover", palette.hover);
  };

  const applyTheme = (theme, persist = true) => {
    root.dataset.theme = theme === "dark" ? "dark" : "light";
    syncScrollbarTheme();
    if (persist) {
      try { localStorage.setItem(storageKey, root.dataset.theme); } catch (_) { /* Storage may be disabled. */ }
    }
    updateControls();
  };

  // The new theme spreads out from the switch itself. Browsers without View
  // Transitions, and reduced-motion users, get the plain instant change.
  let themeRun = 0;
  const revealTheme = (theme, button) => {
    if (!document.startViewTransition || reduceMotion.matches) { applyTheme(theme); return; }
    const run = ++themeRun;
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.style.setProperty("--reveal-x", `${x}px`);
    root.style.setProperty("--reveal-y", `${y}px`);
    root.style.setProperty("--reveal-r", `${Math.ceil(radius)}px`);
    root.classList.add("theme-switching");
    const done = () => { if (run === themeRun) root.classList.remove("theme-switching"); };
    const transition = document.startViewTransition(() => applyTheme(theme));
    transition.ready.catch(() => {}); // Skipped when the switch is pressed again.
    transition.finished.then(done, done);
  };

  buttons.forEach((button) => button.addEventListener("click", () => {
    revealTheme(readTheme() === "dark" ? "light" : "dark", button);
  }));

  // While the reveal plays, the browser hands every click to <html>. Pass on
  // those that land on the switch, so a quick second press still counts.
  document.addEventListener("click", (event) => {
    if (event.target !== root || !root.classList.contains("theme-switching")) return;
    const pressed = buttons.find((button) => {
      const rect = button.getBoundingClientRect();
      return event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
    });
    if (pressed) pressed.click();
  });

  // Keep already-open portfolio tabs in sync when the choice changes elsewhere.
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey && (event.newValue === "light" || event.newValue === "dark")) {
      applyTheme(event.newValue, false);
    }
  });
  syncScrollbarTheme();
  updateControls();
})();


/* ---------- First-visit guided tour for the complete topbar ----------
   Walks through the brand, each navigation destination and the theme switch.
   The existing theme button remains the real control: its click changes theme
   normally, then completes the tour. */
(() => {
  const topbar = document.querySelector('.topbar');
  if (!topbar) return;

  const completionKey = 'digital-portfolio-topbar-tour-v5';
  const stepKey = 'digital-portfolio-topbar-tour-step-v5';
  try {
    if (localStorage.getItem(completionKey) === 'completed') return;
  } catch (_) { /* The tour remains usable when storage is unavailable. */ }

  const steps = [
    {
      selector: '.topbar .brand',
      eyebrow: '01 / 06 · NHẬN DIỆN',
      title: 'Trang chủ & nhận diện',
      description: 'Logo và tên portfolio giúp bạn nhận diện website. Chọn khu vực này để quay về trang Giới thiệu.',
    },
    {
      selector: '.topbar nav a[href="index.html"]',
      eyebrow: '02 / 06 · GIỚI THIỆU',
      title: 'Giới thiệu',
      description: 'Tìm hiểu thông tin cá nhân, định hướng học tập và mục tiêu xây dựng portfolio.',
    },
    {
      selector: '.topbar nav a[href="projects.html"]',
      eyebrow: '03 / 06 · DỰ ÁN',
      title: 'Dự án thực hành',
      description: 'Khám phá các nhiệm vụ học phần, sản phẩm thực hành, quy trình và minh chứng.',
    },
    {
      selector: '.topbar nav a[href="reflection.html"]',
      eyebrow: '04 / 06 · TỔNG KẾT',
      title: 'Tổng kết & phản tư',
      description: 'Xem những điều đã học, kết quả đạt được và định hướng phát triển tiếp theo.',
    },
    {
      selector: '.topbar nav a[href="projects.html#library"]',
      eyebrow: '05 / 06 · TÀI LIỆU',
      title: 'Thư viện tài liệu',
      description: 'Truy cập các tài liệu, sản phẩm và tệp minh chứng được tổng hợp trong portfolio.',
    },
    {
      selector: '.topbar [data-theme-toggle]',
      eyebrow: '06 / 06 · GIAO DIỆN',
      title: 'Chuyển chế độ sáng / tối',
      description: 'Nhấn công tắc để chuyển từ Dark Mode sang Light Mode. Thao tác này cũng kết thúc phần giới thiệu.',
    },
  ];

  const availableSteps = steps.filter((step) => topbar.querySelector(step.selector));
  if (!availableSteps.length) return;

  let currentIndex = 0;
  try {
    const saved = Number.parseInt(localStorage.getItem(stepKey) || '0', 10);
    if (Number.isFinite(saved)) currentIndex = Math.max(0, Math.min(saved, availableSteps.length - 1));
  } catch (_) { /* Start from the first step. */ }

  const spotlight = document.createElement('div');
  spotlight.className = 'theme-guide-spotlight';
  spotlight.setAttribute('aria-hidden', 'true');

  const card = document.createElement('aside');
  card.className = 'theme-guide-card';
  card.id = 'topbar-tour-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'false');
  card.setAttribute('aria-live', 'polite');
  card.innerHTML = `
    <span class="theme-guide-eyebrow"></span>
    <strong class="theme-guide-title"></strong>
    <p class="theme-guide-description"></p>
    <div class="theme-guide-footer">
      <span class="theme-guide-count"></span>
      <div class="theme-guide-actions">
        <button class="theme-guide-next" type="button">Tiếp theo <span aria-hidden="true">→</span></button>
        <span class="theme-guide-required" hidden>Nhấn công tắc để kết thúc</span>
      </div>
    </div>
  `;
  document.body.append(spotlight, card);

  const eyebrow = card.querySelector('.theme-guide-eyebrow');
  const title = card.querySelector('.theme-guide-title');
  const description = card.querySelector('.theme-guide-description');
  const count = card.querySelector('.theme-guide-count');
  const nextButton = card.querySelector('.theme-guide-next');
  const requiredHint = card.querySelector('.theme-guide-required');

  let activeTarget = null;
  let previousDescription = null;
  let closed = false;
  let frame = 0;
  let showTimer = 0;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const restoreTarget = () => {
    if (!activeTarget) return;
    activeTarget.removeAttribute('data-theme-guide-active');
    if (previousDescription) activeTarget.setAttribute('aria-describedby', previousDescription);
    else activeTarget.removeAttribute('aria-describedby');
    activeTarget = null;
    previousDescription = null;
  };

  const positionGuide = () => {
    if (closed || !activeTarget) return;
    const rect = activeTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const pad = 8;
    spotlight.style.left = `${Math.round(rect.left - pad)}px`;
    spotlight.style.top = `${Math.round(rect.top - pad)}px`;
    spotlight.style.width = `${Math.round(rect.width + pad * 2)}px`;
    spotlight.style.height = `${Math.round(rect.height + pad * 2)}px`;
    const radius = getComputedStyle(activeTarget).borderRadius;
    spotlight.style.borderRadius = radius && radius !== '0px' ? radius : '12px';

    const cardWidth = Math.min(320, window.innerWidth - 32);
    card.style.width = `${cardWidth}px`;
    const cardHeight = card.getBoundingClientRect().height || 160;
    const targetCenter = rect.left + rect.width / 2;
    const left = clamp(targetCenter - cardWidth / 2, 16, window.innerWidth - cardWidth - 16);
    const below = rect.bottom + 18;
    const placeAbove = below + cardHeight > window.innerHeight - 12;
    const top = placeAbove
      ? clamp(rect.top - cardHeight - 18, 12, window.innerHeight - cardHeight - 12)
      : clamp(below, 12, window.innerHeight - cardHeight - 12);

    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
    card.classList.toggle('is-above', placeAbove);
    card.style.setProperty('--guide-arrow-right', `${clamp(targetCenter - left, 18, cardWidth - 18)}px`);
  };

  const schedulePosition = () => {
    if (closed || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      positionGuide();
    });
  };

  const setStep = (index) => {
    if (closed) return;
    const bounded = Math.max(0, Math.min(index, availableSteps.length - 1));
    const step = availableSteps[bounded];
    const target = topbar.querySelector(step.selector);
    if (!target) return;

    restoreTarget();
    currentIndex = bounded;
    activeTarget = target;
    previousDescription = target.getAttribute('aria-describedby');
    target.setAttribute('aria-describedby', card.id);
    target.setAttribute('data-theme-guide-active', 'true');

    eyebrow.textContent = step.eyebrow;
    title.textContent = step.title;
    description.textContent = step.description;
    count.textContent = `BƯỚC ${String(bounded + 1).padStart(2, '0')} / ${String(availableSteps.length).padStart(2, '0')}`;
    const isFinalStep = bounded === availableSteps.length - 1;
    // There is intentionally no finish or skip action. The real theme switch
    // is the only action that can complete the tour.
    nextButton.hidden = isFinalStep;
    requiredHint.hidden = !isFinalStep;
    try { localStorage.setItem(stepKey, String(bounded)); } catch (_) { /* In-memory progress still works. */ }
    positionGuide();
  };

  const closeGuide = () => {
    if (closed) return;
    closed = true;
    if (showTimer) window.clearTimeout(showTimer);
    if (frame) cancelAnimationFrame(frame);
    window.removeEventListener('resize', schedulePosition);
    window.removeEventListener('scroll', schedulePosition, true);
    document.removeEventListener('keydown', onKeydown);
    restoreTarget();
    try {
      localStorage.setItem(completionKey, 'completed');
      localStorage.removeItem(stepKey);
    } catch (_) { /* Current page remains closed until it is reloaded. */ }
    spotlight.classList.remove('is-visible');
    card.classList.remove('is-visible');
    window.setTimeout(() => { spotlight.remove(); card.remove(); }, 240);
  };

  const advance = () => {
    if (currentIndex < availableSteps.length - 1) setStep(currentIndex + 1);
  };

  function onKeydown(event) {
    if (closed) return;
    // Escape cannot bypass the required final theme-switch interaction.
    if (event.key === 'Escape' && currentIndex === availableSteps.length - 1) {
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      advance();
    }
  }

  nextButton.addEventListener('click', advance);
  document.addEventListener('keydown', onKeydown);

  // The switch keeps its original click handler. This listener runs after it,
  // so the real Light/Dark change happens before the tour closes. It only
  // completes the tour after the visitor reaches the final step.
  const themeToggle = topbar.querySelector('[data-theme-toggle]');
  if (themeToggle) themeToggle.addEventListener('click', () => {
    if (currentIndex === availableSteps.length - 1) closeGuide();
  });

  window.addEventListener('resize', schedulePosition, { passive: true });
  window.addEventListener('scroll', schedulePosition, { passive: true, capture: true });
  setStep(currentIndex);
  showTimer = window.setTimeout(() => {
    if (closed) return;
    positionGuide();
    requestAnimationFrame(() => {
      spotlight.classList.add('is-visible');
      card.classList.add('is-visible');
    });
  }, 520);
})();

/* The pages work without JavaScript; this file adds filtering, the image
   viewer and the "you are here" marker in the projects index. */

/* ---------- Project filter ---------- */
(() => {
  const grid = document.getElementById("projectGrid");
  if (!grid) return;
  const buttons = [...document.querySelectorAll("[data-filter]")];
  const items = [...grid.children];
  const status = document.getElementById("filterStatus");
  items.forEach((item, i) => { item.style.viewTransitionName = `folder-${i + 1}`; });

  const apply = (category) => {
    items.forEach((item) => { item.hidden = category !== "all" && item.dataset.category !== category; });
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === category)));
    status.textContent = `Đang hiển thị ${items.filter((item) => !item.hidden).length} bài tập`;
  };

  buttons.forEach((button) => button.addEventListener("click", () => {
    const run = () => apply(button.dataset.filter);
    if (document.startViewTransition && !reduceMotion.matches) document.startViewTransition(run);
    else run();
  }));
})();

/* ---------- Projects index: mark the chapter being read ---------- */
(() => {
  const list = document.querySelector(".index ol");
  if (!list) return;
  const links = [...list.querySelectorAll("a")];
  const chapters = links.map((link) => document.querySelector(link.hash));
  let current = -1;
  let queued = false;

  const update = () => {
    queued = false;
    const line = window.innerHeight * 0.35;
    let next = 0;
    chapters.forEach((chapter, i) => { if (chapter.getBoundingClientRect().top <= line) next = i; });
    if (next === current) return;
    current = next;
    links.forEach((link, i) => {
      if (i === next) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    // On phones the index is a horizontal strip: keep the active item in view.
    if (list.scrollWidth > list.clientWidth) {
      const link = links[next];
      list.scrollTo({
        left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2,
        behavior: reduceMotion.matches ? "auto" : "smooth",
      });
    }
  };
  const queue = () => {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();
})();

/* ---------- Image viewer ---------- */
(() => {
  const dialog = document.getElementById("lightbox");
  if (!dialog || !dialog.showModal) return;
  const image = dialog.querySelector("img");
  const scroller = dialog.querySelector(".lightbox-scroll");
  let thumb = null;
  let closing = false;

  // Transform that lays the large image exactly over its thumbnail.
  const overThumb = () => {
    const from = thumb.getBoundingClientRect();
    const to = image.getBoundingClientRect();
    if (!from.width || !to.width) return "scale(.96)";
    return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
  };
  const timing = (duration) => ({ duration, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" });
  const canAnimate = () => !reduceMotion.matches && typeof image.animate === "function";
  const reset = () => {
    [dialog, image].forEach((element) => {
      if (element.getAnimations) element.getAnimations().forEach((animation) => animation.cancel());
    });
    if (thumb) thumb.style.removeProperty("opacity");
    closing = false;
  };

  const open = (link) => {
    reset();
    thumb = link.querySelector("img");
    // Known dimensions let the viewer lay out before the file has decoded.
    image.width = thumb.getAttribute("width");
    image.height = thumb.getAttribute("height");
    image.src = link.href;
    image.alt = thumb.alt;
    dialog.showModal();
    scroller.scrollTo(0, 0);
    if (!canAnimate()) return;
    const start = overThumb();
    thumb.style.opacity = "0";
    image.animate([{ transform: start }, { transform: "none" }], timing(460));
    dialog.animate([{ backgroundColor: "rgba(10,15,19,0)" }, {}], timing(320));
  };

  const close = () => {
    if (closing || !dialog.open) return;
    if (!canAnimate()) { dialog.close(); return; }
    closing = true;
    // Measure the resting position, not one caught halfway through opening.
    image.getAnimations().forEach((animation) => animation.cancel());
    const end = overThumb();
    dialog.animate([{}, { backgroundColor: "rgba(10,15,19,0)" }], timing(320));
    const shrink = image.animate([{ transform: "none" }, { transform: end }], timing(340));
    shrink.finished.then(() => dialog.close(), () => {});
  };

  document.querySelectorAll("a[data-zoom]").forEach((link) => link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    open(link);
  }));
  // Anything except the image itself closes the viewer; so does Esc.
  dialog.addEventListener("click", (event) => { if (event.target !== image) close(); });
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); close(); });
  dialog.addEventListener("close", reset);
})();

/* ---------- Deep links such as projects.html#library ----------
   Wait until fonts and the initial document layout are ready before scrolling.
   This is especially useful when arriving from another portfolio page. */
(() => {
  if (!location.hash || location.hash.length < 2) return;
  let target;
  try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); }
  catch (_) { target = document.getElementById(location.hash.slice(1)); }
  if (!target) return;

  let touched = false;
  ["wheel", "touchstart", "pointerdown", "keydown"].forEach((type) =>
    window.addEventListener(type, () => { touched = true; }, { once: true, passive: true }));

  const settleTarget = async () => {
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (_) {}
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!touched && target.isConnected) {
        if (window.portfolioLenis) window.portfolioLenis.scrollTo(target, { immediate: true, offset: -88 });
        else target.scrollIntoView({ behavior: "auto", block: "start" });
      }
    }));
  };

  if (document.readyState === "complete") settleTarget();
  else window.addEventListener("load", settleTarget, { once: true });
})();

/* ---------- Material Liquid Glass: inertia-driven specular highlight ----------
   The specular light glides toward the pointer with frame-rate-independent
   smoothing and fades out organically on leave. Touch and reduced-motion users
   get the same glass surfaces without pointer tracking. */
(() => {
  if (reduceMotion.matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const surfaces = document.querySelectorAll(
    ".hero-copy, .work-list a, .turn, .folder-front, .filters button, .chapter, .tree, .figure a, .library a, .case .lesson, .reflect-lead-card, .turn-action-panel, .button, .theme-toggle, .topbar nav a, .index a, .back-top, .footer-links a, .profile > div, " +
    ".rubric-guide, .rubric-guide-intro, .rubric-map a, .proof-heading, .proof-grid article, .metric-row > div, .criteria-grid article, .prompt-case, .prompt-lab, .prompt-outcome, .prompt-layers > div, .challenge-grid article, .creation-flow article, .contribution-panel, .contribution-total, .contribution-breakdown > div, .principles-list li, .reflection-skill-grid article, .reflection-boundaries, .next dl>div"
  );
  const newGlassSurfaces = ".rubric-guide, .rubric-guide-intro, .rubric-map a, .proof-heading, .proof-grid article, .metric-row > div, .criteria-grid article, .prompt-case, .prompt-lab, .prompt-outcome, .prompt-layers > div, .challenge-grid article, .creation-flow article, .contribution-panel, .contribution-total, .contribution-breakdown > div, .principles-list li, .reflection-skill-grid article, .reflection-boundaries, .next dl>div";
  surfaces.forEach((surface) => {
    if (surface.matches(newGlassSurfaces)) surface.classList.add("pointer-glass");
    let box = null;
    let frame = 0;
    let last = 0;
    let x = 50, y = 20, alpha = 0;
    let targetX = 50, targetY = 20, targetAlpha = 0;

    const measure = () => {
      const rect = surface.getBoundingClientRect();
      box = { left: rect.left + window.scrollX, top: rect.top + window.scrollY, width: Math.max(1, rect.width), height: Math.max(1, rect.height) };
    };

    const tick = (now) => {
      const dt = Math.min(now - last, 50);
      const posEase = 1 - Math.exp(-dt / 75);
      const alphaEase = 1 - Math.exp(-dt / 95);
      last = now;
      x += (targetX - x) * posEase;
      y += (targetY - y) * posEase;
      alpha += (targetAlpha - alpha) * alphaEase;

      surface.style.setProperty("--liquid-x", `${x.toFixed(2)}%`);
      surface.style.setProperty("--liquid-y", `${y.toFixed(2)}%`);
      surface.style.setProperty("--liquid-alpha", alpha.toFixed(3));

      const posDelta = Math.abs(targetX - x) + Math.abs(targetY - y);
      const alphaDelta = Math.abs(targetAlpha - alpha);
      if (posDelta > 0.08 || alphaDelta > 0.005) {
        frame = requestAnimationFrame(tick);
        return;
      }
      x = targetX; y = targetY; alpha = targetAlpha;
      frame = 0;
      if (alpha <= 0.005) {
        surface.style.setProperty("--liquid-alpha", "0");
      }
    };

    const start = () => {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    surface.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      measure();
      const nx = Math.max(0, Math.min(100, ((event.pageX - box.left) / box.width) * 100));
      const ny = Math.max(0, Math.min(100, ((event.pageY - box.top) / box.height) * 100));
      if (alpha < 0.02) { x = nx; y = ny; }
      targetX = nx; targetY = ny; targetAlpha = 1;
      start();
    }, { passive: true });

    surface.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      if (!box) measure();
      targetX = Math.max(0, Math.min(100, ((event.pageX - box.left) / box.width) * 100));
      targetY = Math.max(0, Math.min(100, ((event.pageY - box.top) / box.height) * 100));
      targetAlpha = 1;
      start();
    }, { passive: true });

    surface.addEventListener("pointerleave", () => {
      box = null;
      targetAlpha = 0;
      start();
    }, { passive: true });
  });
})();


/* ---------- Scroll-driven reveal and subtle page depth ----------
   Below-the-fold content enters once as it reaches the viewport. Above-the-fold
   elements stay visible immediately so they never double-fade with page-entering. */
(() => {
  if (reduceMotion.matches || !("IntersectionObserver" in window)) return;

  const selectors = [
    ".hero-copy", ".about-text", ".profile > div", ".work-list > li > a",
    ".turn", ".folders > li", ".folder-big", ".works-intro", ".about > h2", ".page-head", ".filters",
    ".chapter > header", ".chapter > .lead", ".chapter > .split",
    ".chapter > .facts", ".chapter > .figure", ".chapter > .showcase",
    ".chapter > .tree", ".chapter > .naming", ".chapter > .note",
    ".chapter > .prompts", ".chapter > .abilities", ".chapter > .ops",
    ".chapter > .risks", ".chapter > .library", ".library > li",
    ".reflect-overline", ".reflect-intro-grid > *", ".reflect-note", ".case-table-head",
    ".case", ".next", ".turn-action-panel", ".footer-links",
    ".proof-heading", ".proof-grid > article", ".rubric-guide", ".rubric-guide-intro", ".rubric-map > a", ".metric-row > div",
    ".criteria-grid > article", ".prompt-case", ".prompt-lab", ".prompt-outcome", ".prompt-layers > div", ".challenge-grid > article",
    ".creation-flow > article", ".contribution-panel", ".contribution-total", ".contribution-breakdown > div",
    ".principles-list > li", ".research-takeaway", ".reflection-review-head",
    ".reflection-skill-grid > article", ".reflection-boundaries"
  ];
  const viewportCutoff = window.innerHeight * 0.88;
  const targets = [...document.querySelectorAll(selectors.join(","))]
    .filter((element) => !element.closest("[hidden]") && element.getBoundingClientRect().top >= viewportCutoff);
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      element.classList.add("scroll-in-visible");
      currentObserver.unobserve(element);
      // Remove animation-only classes after the motion so normal hover transforms
      // remain fully available once the entrance effect has completed.
      window.setTimeout(() => {
        element.classList.remove("scroll-in", "scroll-in-visible");
        element.style.removeProperty("--scroll-in-delay");
      }, 950);
    });
  }, { root: null, rootMargin: "0px 0px -6% 0px", threshold: 0.08 });

  targets.forEach((element) => {
    const siblings = element.parentElement ? [...element.parentElement.children] : [];
    const siblingIndex = Math.max(0, siblings.indexOf(element));
    const delay = Math.min((siblingIndex % 5) * 65, 280);
    element.style.setProperty("--scroll-in-delay", `${delay}ms`);
    element.classList.add("scroll-in");
    observer.observe(element);
  });
})();

/* A restrained scroll state gives the sticky glass header a little more depth
   after the reader starts moving down the page. */
(() => {
  const root = document.documentElement;
  const topbar = document.querySelector(".topbar");
  const progress = document.createElement("span");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  if (topbar) topbar.append(progress);
  let queued = false;
  const update = () => {
    queued = false;
    root.classList.toggle("is-scrolled", window.scrollY > 12);
    const range = Math.max(0, root.scrollHeight - window.innerHeight);
    const ratio = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
    // The element is the subtle track; its pseudo-element renders the fill.
    // Keeping the value in a CSS custom property avoids scaling the whole track.
    progress.style.setProperty("--scroll-progress", ratio.toFixed(4));
  };
  const requestUpdate = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  update();
})();

/* ---------- Sequential navigation + animated Liquid Glass pill ----------
   Avoid cross-document View Transition snapshots, which can leave the old page
   visible underneath the new one. The outgoing page fades first; only after it
   has cleared does the browser load the destination, which then fades in. */
(() => {
  const root = document.documentElement;
  const nav = document.querySelector('.topbar nav');
  const brand = document.querySelector('.topbar .brand[href]');
  const navLinks = nav ? [...nav.querySelectorAll(':scope > a[href]')] : [];
  let navigationPending = false;

  // Hosts may serve projects.html as /projects, so compare pages, not spellings.
  const pageOf = (url) => url.pathname.replace(/\/index(\.html?)?$/i, "/").replace(/\.html?$/i, "").replace(/(.)\/$/, "$1");
  const isSamePage = (url) => pageOf(url) === pageOf(location);

  let pill = null;
  if (nav && navLinks.length) {
    pill = document.createElement('span');
    pill.className = 'nav-pill-indicator';
    pill.setAttribute('aria-hidden', 'true');
    nav.prepend(pill);
  }

  const findLibraryLink = () => navLinks.find((link) => {
    try {
      const url = new URL(link.href, location.href);
      return url.hash === '#library' && isSamePage(url);
    } catch (_) { return false; }
  });

  const currentLink = () => {
    if (location.hash === '#library') {
      const library = findLibraryLink();
      if (library) return library;
    }
    return navLinks.find((link) => link.hasAttribute('aria-current')) || navLinks[0] || null;
  };

  const markCurrent = (link) => {
    navLinks.forEach((item) => item.classList.toggle('is-pill-current', item === link));
  };

  const movePill = (link, animate = true) => {
    if (!pill || !link || !link.isConnected) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const x = linkRect.left - navRect.left;
    const y = linkRect.top - navRect.top;

    if (!animate || reduceMotion.matches) pill.classList.remove('is-ready');
    pill.style.width = `${linkRect.width}px`;
    pill.style.height = `${linkRect.height}px`;
    pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    pill.classList.add('is-visible');
    if (!animate || reduceMotion.matches) {
      requestAnimationFrame(() => requestAnimationFrame(() => pill.classList.add('is-ready')));
    }
  };

  const initial = currentLink();
  if (initial) { markCurrent(initial); movePill(initial, false); }
  const refresh = () => movePill(currentLink(), false);
  window.addEventListener('resize', refresh, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh).catch(() => {});

  // The pill leans toward whichever tab is being pointed at, then returns home.
  if (nav && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    navLinks.forEach((link) => link.addEventListener('pointerenter', () => {
      if (!navigationPending) movePill(link, true);
    }));
    nav.addEventListener('pointerleave', () => {
      if (navigationPending) return;
      const link = currentLink();
      markCurrent(link);
      movePill(link, true);
    });
  }

  // Going Back can restore this page exactly as it was left: faded out.
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    navigationPending = false;
    root.classList.remove('page-leaving');
    const link = currentLink();
    if (link) { markCurrent(link); movePill(link, false); }
  });

  // Clear the first-load class once its entrance motion has completed.
  const main = document.querySelector('main');
  if (root.classList.contains('page-entering') && main) {
    main.addEventListener('animationend', (event) => {
      if (event.animationName === 'portfolio-page-enter') root.classList.remove('page-entering');
    });
    window.setTimeout(() => root.classList.remove('page-entering'), 900);
  }

  const scrollToSamePageTarget = (destination) => {
    const id = destination.hash ? destination.hash.slice(1) : '';
    if (destination.href !== location.href) history.pushState(null, '', destination.href);
    if (!id) {
      if (window.portfolioLenis) window.portfolioLenis.scrollTo(0, { duration: 1.15 });
      else window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      return;
    }
    let target;
    try { target = document.getElementById(decodeURIComponent(id)); }
    catch (_) { target = document.getElementById(id); }
    if (target) {
      if (window.portfolioLenis) window.portfolioLenis.scrollTo(target, { duration: 1.15, offset: -88 });
      else target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const isHtmlDocument = (url) => /\.html?$/i.test(url.pathname) || !/\.[^/]+$/.test(url.pathname);

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target && link.target.toLowerCase() !== '_self') return;
    if (link.hasAttribute('download') || link.hasAttribute('data-zoom') || link.closest('.lightbox')) return;

    let destination;
    try { destination = new URL(link.href, location.href); } catch (_) { return; }
    if (destination.origin !== location.origin || !isHtmlDocument(destination)) return;

    const isNavLink = !!(nav && nav.contains(link) && link.matches('a[href]'));
    const isBrand = !!(brand && link === brand);
    const isNavControl = isNavLink || isBrand;

    // Preserve native in-page anchors; only the header uses the animated pill.
    if (isSamePage(destination) && !isNavControl) return;
    if (isSamePage(destination) && destination.hash === location.hash) return;

    event.preventDefault();
    if (navigationPending || root.classList.contains('page-leaving')) return;

    // Same-document navigation (e.g. Projects -> Tài liệu) moves the pill and
    // scrolls without reloading the page or starting a cross-page transition.
    if (isSamePage(destination)) {
      if (isNavLink) { markCurrent(link); movePill(link, true); }
      else if (isBrand && navLinks.length) {
        const home = navLinks.find((item) => {
          try { return pageOf(new URL(item.href, location.href)) === pageOf(new URL(brand.href, location.href)); }
          catch (_) { return false; }
        });
        if (home) { markCurrent(home); movePill(home, true); }
      }
      scrollToSamePageTarget(destination);
      return;
    }

    navigationPending = true;
    if (isNavLink) {
      markCurrent(link);
      movePill(link, true);
    } else if (isBrand && navLinks.length) {
      const home = navLinks.find((item) => {
        try { return pageOf(new URL(item.href, location.href)) === pageOf(new URL(brand.href, location.href)); }
        catch (_) { return false; }
      });
      if (home) { markCurrent(home); movePill(home, true); }
    }

    root.classList.remove('page-entering');
    root.classList.add('page-leaving');
    const delay = reduceMotion.matches ? 0 : (isNavControl ? 300 : 270);
    window.setTimeout(() => window.location.assign(destination.href), delay);
  });
})();

/* ---------- Press ripple ----------
   Light spreads from the exact point pressed. Touch waits for the finger to
   lift, so scrolling past a card never triggers it. */
(() => {
  if (reduceMotion.matches) return;
  const pressable = ".button, .filters button, .work-list a, .library a, .folder-front, .rubric-map a";

  const ripple = (event) => {
    if (event.button !== 0 || !event.target.closest) return;
    const surface = event.target.closest(pressable);
    if (!surface) return;
    const rect = surface.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const size = 2 * Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
    const wave = document.createElement("span");
    wave.className = "press-ripple";
    wave.setAttribute("aria-hidden", "true");
    wave.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
    wave.addEventListener("animationend", () => wave.remove());
    surface.append(wave);
  };
  document.addEventListener("pointerdown", (event) => { if (event.pointerType === "mouse") ripple(event); }, { passive: true });
  document.addEventListener("pointerup", (event) => { if (event.pointerType !== "mouse") ripple(event); }, { passive: true });
})();

/* ---------- Pointer-following depth ----------
   Keep the portrait and all copy perfectly still. Only folder artwork and
   small controls respond, with restrained travel and a slow inertial return. */
(() => {
  if (reduceMotion.matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const follow = (area, render, clear) => {
    let box = null;
    let frame = 0;
    let last = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;

    const tick = (now) => {
      const ease = 1 - Math.exp(-Math.min(now - last, 50) / 150);
      last = now;
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002) {
        render(x, y);
        frame = requestAnimationFrame(tick);
        return;
      }
      x = targetX; y = targetY; frame = 0;
      if (box) render(x, y); else clear();
    };
    const start = () => {
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    };
    const measure = () => {
      const rect = area.getBoundingClientRect();
      box = { left: rect.left + window.scrollX, top: rect.top + window.scrollY, width: Math.max(1, rect.width), height: Math.max(1, rect.height) };
    };
    const clamp = (value) => Math.max(-1, Math.min(1, value));

    area.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      if (!box) measure();
      targetX = clamp(((event.pageX - box.left) / box.width) * 2 - 1);
      targetY = clamp(((event.pageY - box.top) / box.height) * 2 - 1);
      start();
    }, { passive: true });
    area.addEventListener("pointerleave", () => {
      box = null; targetX = 0; targetY = 0;
      start();
    }, { passive: true });
  };

  // Folder movement is intentionally smaller than the reference website.
  document.querySelectorAll(".folders > li").forEach((card) => follow(card,
    (x, y) => {
      card.style.setProperty("--tilt-x", `${(-y * 2.2).toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${(x * 2.8).toFixed(2)}deg`);
      card.classList.add("is-tilting");
    },
    () => card.classList.remove("is-tilting")));

  document.querySelectorAll(".button").forEach((button) => follow(button,
    (x, y) => { button.style.translate = `${(x * 1.6).toFixed(2)}px ${(y * 1.1).toFixed(2)}px`; },
    () => button.style.removeProperty("translate")));
})();

/* ---------- Hero ambient parallax + entrance sequence ----------
   A soft background glow follows the pointer; the avatar, title and copy never
   move. The intro reveals in a measured sequence instead of appearing at once. */
(() => {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  if (!reduceMotion.matches) {
    requestAnimationFrame(() => hero.classList.add("hero-motion-ready"));
  }

  if (reduceMotion.matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  let x = 0, y = 0, targetX = 0, targetY = 0, frame = 0, last = 0;
  const tick = (now) => {
    const ease = 1 - Math.exp(-Math.min(now - last, 50) / 250);
    last = now;
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    hero.style.setProperty("--hero-glow-x", `${x.toFixed(2)}px`);
    hero.style.setProperty("--hero-glow-y", `${y.toFixed(2)}px`);
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.08) {
      frame = requestAnimationFrame(tick);
    } else {
      x = targetX; y = targetY; frame = 0;
    }
  };
  const start = () => {
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  };
  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const rect = hero.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
    targetX = nx * 10;
    targetY = ny * 7;
    start();
  }, { passive: true });
  hero.addEventListener("pointerleave", () => {
    targetX = 0; targetY = 0; start();
  }, { passive: true });
})();

/* ---------- Pointer-led project journey ----------
   On desktop, moving the pointer over a project row drives the pinned
   progress panel. Touch devices retain scroll-based guidance because they
   do not have a hover pointer; keyboard focus also updates the same panel. */
(() => {
  const section = document.querySelector(".works");
  const intro = section && section.querySelector(".works-intro");
  const rows = section ? [...section.querySelectorAll(".work-list > li")] : [];
  const step = section && section.querySelector(".works-story-step");
  const current = section && section.querySelector(".works-story-current");
  const bar = section && section.querySelector(".works-story-track > span");
  if (!section || !intro || !rows.length || !step || !current || !bar) return;

  let active = -1;
  const setActive = (index) => {
    const safe = Math.max(0, Math.min(rows.length - 1, index));
    if (safe === active) return;
    active = safe;
    rows.forEach((row, i) => row.classList.toggle("is-story-active", i === safe));
    const title = rows[safe].querySelector("b");
    step.textContent = String(safe + 1).padStart(2, "0");
    current.textContent = title ? title.textContent.trim() : "";
    bar.style.transform = `scaleX(${(safe + 1) / rows.length})`;
  };

  const hasHoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (hasHoverPointer) {
    rows.forEach((row, index) => {
      row.addEventListener("pointerenter", () => setActive(index), { passive: true });
    });
  } else if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      const candidates = entries.filter((entry) => entry.isIntersecting);
      if (!candidates.length) return;
      const center = window.innerHeight * 0.43;
      candidates.sort((a, b) =>
        Math.abs(a.boundingClientRect.top + a.boundingClientRect.height / 2 - center) -
        Math.abs(b.boundingClientRect.top + b.boundingClientRect.height / 2 - center)
      );
      const index = rows.indexOf(candidates[0].target);
      if (index >= 0) setActive(index);
    }, { rootMargin: "-35% 0px -43% 0px", threshold: 0.01 });
    rows.forEach((row) => observer.observe(row));
  }
  rows.forEach((row, index) => row.addEventListener("focusin", () => setActive(index)));
  setActive(0);
})();
