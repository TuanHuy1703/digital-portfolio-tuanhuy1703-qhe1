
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

  const completionKey = 'digital-portfolio-topbar-tour-v7';
  const stepKey = 'digital-portfolio-topbar-tour-step-v7';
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
  card.setAttribute('aria-labelledby', 'topbar-tour-title');
  card.setAttribute('aria-describedby', 'topbar-tour-description');
  card.setAttribute('aria-live', 'polite');
  card.innerHTML = `
    <span class="theme-guide-eyebrow"></span>
    <strong class="theme-guide-title" id="topbar-tour-title"></strong>
    <p class="theme-guide-description" id="topbar-tour-description"></p>
    <div class="theme-guide-footer">
      <span class="theme-guide-count"></span>
      <div class="theme-guide-actions">
        <button class="theme-guide-next" type="button">Tiếp theo <span aria-hidden="true">→</span></button>
        <span class="theme-guide-required" hidden>Chuyển sang Light Mode để kết thúc</span>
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
    // There is intentionally no finish, skip or Escape action. The real theme
    // switch is the only action that completes the guide.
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
    if (event.key === 'Escape' && currentIndex === availableSteps.length - 1) {
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      advance();
    }
  }

  nextButton.addEventListener('click', advance);
  document.addEventListener('keydown', onKeydown);

  // The real theme button is the only completion action. Keep the guide open
  // until its Dark -> Light change has actually been applied.
  const themeToggle = topbar.querySelector('[data-theme-toggle]');
  if (themeToggle) themeToggle.addEventListener('click', () => {
    if (currentIndex !== availableSteps.length - 1) return;
    window.setTimeout(() => {
      if (!closed && document.documentElement.dataset.theme === 'light') closeGuide();
    }, 120);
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
  buttons.forEach((button) => {
    const category = button.dataset.filter;
    const count = category === "all" ? items.length : items.filter((item) => item.dataset.category === category).length;
    const badge = button.querySelector(".filter-count");
    if (badge) badge.textContent = String(count);
  });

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
  const reader = document.querySelector(".reader");
  const meter = document.querySelector(".index-reading-track i");
  const percent = document.querySelector(".index-reading-value");
  let current = -1;
  let queued = false;

  const update = () => {
    queued = false;
    const line = window.innerHeight * 0.35;
    let next = 0;
    chapters.forEach((chapter, i) => { if (chapter && chapter.getBoundingClientRect().top <= line) next = i; });
    if (reader && meter && percent) {
      const bounds = reader.getBoundingClientRect();
      const total = Math.max(1, bounds.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, (window.innerHeight * 0.35 - bounds.top) / total));
      meter.style.transform = `scaleY(${progress.toFixed(4)})`;
      percent.textContent = `${Math.round(progress * 100)}%`;
    }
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

/* ---------- Custom PDF reader powered by Mozilla PDF.js ---------- */
(() => {
  const dialog = document.getElementById("pdf-preview");
  const title = document.getElementById("pdf-preview-title");
  const meta = document.getElementById("pdf-preview-meta");
  const openLink = document.getElementById("pdf-preview-open");
  const downloadLink = document.getElementById("pdf-preview-download");
  const viewport = document.getElementById("pdf-reader-viewport");
  const loading = document.getElementById("pdf-reader-loading");
  const errorPanel = document.getElementById("pdf-reader-error");
  const errorMessage = document.getElementById("pdf-reader-error-message");
  const stage = document.getElementById("pdf-canvas-stage");
  const canvas = document.getElementById("pdf-reader-canvas");
  const pageInput = document.getElementById("pdf-page-number");
  const pageCount = document.getElementById("pdf-page-count");
  const pagePrev = document.getElementById("pdf-page-prev");
  const pageNext = document.getElementById("pdf-page-next");
  const zoomOut = document.getElementById("pdf-zoom-out");
  const zoomIn = document.getElementById("pdf-zoom-in");
  const zoomValue = document.getElementById("pdf-zoom-value");
  const fitWidth = document.getElementById("pdf-fit-width");
  const status = document.getElementById("pdf-reader-status");
  if (!dialog || !canvas || !dialog.showModal) return;

  const PDFJS_VERSION = "6.5.438";
  // Use independent CDNs so a blocked or unavailable host does not blank the reader.
  const PDFJS_SOURCES = [
    {
      name: "unpkg",
      module: `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/build/pdf.mjs`,
      worker: `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.mjs`
    },
    {
      name: "jsDelivr",
      module: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.mjs`,
      worker: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.mjs`
    },
    {
      name: "esm.sh",
      module: `https://esm.sh/pdfjs-dist@${PDFJS_VERSION}/build/pdf.mjs`,
      worker: `https://esm.sh/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.mjs`
    }
  ];
  let pdfJsPromise = null;
  let pdfJsSourceName = "";
  let lastOpenedPdf = null;
  let pdfDocument = null;
  let loadingTask = null;
  let renderTask = null;
  let pageNumber = 1;
  let scale = 1;
  let fitMode = true;
  let requestToken = 0;

  const setControlsEnabled = (enabled) => {
    [pageInput, pagePrev, pageNext, zoomOut, zoomIn, fitWidth].forEach((control) => {
      if (control) control.disabled = !enabled;
    });
  };

  const showLoading = (message = "Đang tải tài liệu") => {
    loading.hidden = false;
    loading.querySelector("strong").textContent = message;
    errorPanel.hidden = true;
    stage.hidden = true;
    status.textContent = message;
    setControlsEnabled(false);
  };

  const loadPdfJs = () => {
    if (!pdfJsPromise) {
      pdfJsPromise = (async () => {
        const failures = [];
        for (const source of PDFJS_SOURCES) {
          try {
            const pdfjs = await import(source.module);
            if (typeof pdfjs.getDocument !== "function" || !pdfjs.GlobalWorkerOptions) {
              throw new Error("CDN không trả về API PDF.js hợp lệ.");
            }
            pdfjs.GlobalWorkerOptions.workerSrc = source.worker;
            pdfJsSourceName = source.name;
            return pdfjs;
          } catch (error) {
            failures.push(`${source.name}: ${error?.message || error}`);
            console.warn(`PDF.js CDN ${source.name} failed; trying the next source.`, error);
          }
        }
        const error = new Error("Không tải được PDF.js từ các CDN dự phòng. Hãy kiểm tra kết nối Internet hoặc tiện ích chặn nội dung rồi thử lại.");
        error.details = failures.join(" | ");
        throw error;
      })().catch((error) => {
        pdfJsPromise = null;
        throw error;
      });
    }
    return pdfJsPromise;
  };

  // Let PDF.js request the same-origin PDF URL itself. This avoids an extra
  // browser fetch() step (which can be rejected after host redirects or when
  // the portfolio is embedded by another site) and enables PDF.js range handling.
  const normalizePdfUrl = (url) => {
    const parsed = new URL(url, document.baseURI);
    parsed.hash = "";
    return parsed.href;
  };

  const getDocumentTitle = (link) => {
    const libraryTitle = link.closest(".library > li")?.querySelector("b")?.textContent;
    const sectionTitle = link.closest("section")?.querySelector("h2, h3")?.textContent;
    const text = (libraryTitle || sectionTitle || link.textContent || "Tài liệu PDF")
      .replace(/\s+/g, " ").trim();
    return text || "Tài liệu PDF";
  };

  const renderPage = async (requestedPage = pageNumber) => {
    if (!pdfDocument) return;
    const token = requestToken;
    pageNumber = Math.max(1, Math.min(pdfDocument.numPages, Number(requestedPage) || 1));
    pageInput.value = String(pageNumber);
    if (renderTask) {
      try { renderTask.cancel(); } catch (_) {}
      renderTask = null;
    }
    showLoading("Đang dựng trang " + pageNumber);
    try {
      const page = await pdfDocument.getPage(pageNumber);
      if (token !== requestToken || !dialog.open) return;
      const baseViewport = page.getViewport({ scale: 1 });
      if (fitMode) {
        const availableWidth = Math.max(280, viewport.clientWidth - 72);
        scale = Math.max(0.45, Math.min(1.35, availableWidth / baseViewport.width));
      }
      const pageViewport = page.getViewport({ scale });
      const outputScale = Math.min(window.devicePixelRatio || 1, 2);
      const context = canvas.getContext("2d", { alpha: false });
      canvas.width = Math.ceil(pageViewport.width * outputScale);
      canvas.height = Math.ceil(pageViewport.height * outputScale);
      canvas.style.width = Math.ceil(pageViewport.width) + "px";
      canvas.style.height = Math.ceil(pageViewport.height) + "px";
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      stage.hidden = false;
      loading.hidden = true;
      errorPanel.hidden = true;
      renderTask = page.render({
        canvasContext: context,
        viewport: pageViewport,
        transform: outputScale === 1 ? null : [outputScale, 0, 0, outputScale, 0, 0]
      });
      await renderTask.promise;
      if (token !== requestToken || !dialog.open) return;
      renderTask = null;
      pageCount.textContent = String(pdfDocument.numPages);
      pageInput.max = String(pdfDocument.numPages);
      pagePrev.disabled = pageNumber <= 1;
      pageNext.disabled = pageNumber >= pdfDocument.numPages;
      zoomOut.disabled = scale <= 0.46;
      zoomIn.disabled = scale >= 2.49;
      fitWidth.disabled = false;
      pageInput.disabled = false;
      zoomValue.textContent = Math.round(scale * 100) + "%";
      status.textContent = `Đang xem trang ${pageNumber} / ${pdfDocument.numPages}`;
      meta.textContent = `${pdfDocument.numPages} trang · Tài liệu PDF`;
    } catch (error) {
      if (error?.name === "RenderingCancelledException") return;
      if (token !== requestToken || !dialog.open) return;
      loading.hidden = true;
      stage.hidden = true;
      errorPanel.hidden = false;
      errorMessage.textContent = "Không thể dựng trang PDF này. Hãy thử mở bản gốc hoặc tải tài liệu về máy.";
      status.textContent = "Có lỗi khi dựng trang PDF";
      console.error("PDF rendering failed:", error);
    }
  };

  const openPdf = async (url, documentTitle = "Tài liệu PDF") => {
    if (!url) return;
    lastOpenedPdf = { url, documentTitle };
    requestToken += 1;
    const token = requestToken;
    pageNumber = 1;
    scale = 1;
    fitMode = true;
    if (renderTask) {
      try { renderTask.cancel(); } catch (_) {}
      renderTask = null;
    }
    const previousLoadingTask = loadingTask;
    const previousDocument = pdfDocument;
    loadingTask = null;
    pdfDocument = null;
    if (previousLoadingTask) {
      try { await previousLoadingTask.destroy(); } catch (_) {}
    }
    if (previousDocument) {
      try { await previousDocument.destroy(); } catch (_) {}
    }
    title.textContent = documentTitle;
    meta.textContent = "Đang chuẩn bị tài liệu…";
    openLink.href = url;
    downloadLink.href = url;
    downloadLink.setAttribute("download", url.split("/").pop().split(/[?#]/)[0] || "document.pdf");
    pageInput.value = "1";
    pageCount.textContent = "—";
    zoomValue.textContent = "100%";
    showLoading("Đang tải thư viện đọc PDF");
    if (!dialog.open) dialog.showModal();

    try {
      const pdfjs = await loadPdfJs();
      if (token !== requestToken || !dialog.open) return;
      status.textContent = `Đang tải tài liệu · ${pdfJsSourceName}`;
      const pdfUrl = normalizePdfUrl(url);
      loadingTask = pdfjs.getDocument({
        url: pdfUrl,
        withCredentials: false,
        useSystemFonts: true,
        isEvalSupported: false,
        disableRange: true,
        disableStream: true
      });
      const loadedDocument = await loadingTask.promise;
      if (token !== requestToken || !dialog.open) {
        try { await loadedDocument.destroy(); } catch (_) {}
        return;
      }
      pdfDocument = loadedDocument;
      meta.textContent = `${pdfDocument.numPages} trang · Đang mở bằng PDF.js`;
      await renderPage(1);
    } catch (error) {
      if (token !== requestToken || !dialog.open) return;
      loading.hidden = true;
      stage.hidden = true;
      errorPanel.hidden = false;
      const reason = error?.message || "Lỗi không xác định.";
      const failedUrl = lastOpenedPdf?.url ? normalizePdfUrl(lastOpenedPdf.url) : "";
      const sameOrigin = failedUrl && new URL(failedUrl).origin === location.origin;
      const hint = location.protocol === "file:"
        ? " Bạn đang mở portfolio trực tiếp từ ổ đĩa (file://); trình duyệt chặn PDF.js đọc tệp local. Hãy mở liên kết PDF bằng trình xem mặc định, hoặc chạy website qua http://localhost / deploy lên Netlify để dùng trình đọc tích hợp."
        : sameOrigin
          ? " Hãy kiểm tra PDF đã được deploy đúng thư mục và mở URL bản gốc để xác nhận máy chủ đang trả về tệp PDF."
          : " Tài liệu nằm khác miền; máy chủ cần cho phép CORS (Access-Control-Allow-Origin).";
      errorMessage.textContent = `${reason}.${hint} Bạn vẫn có thể mở bản gốc trong tab mới hoặc tải PDF về máy.`;
      status.textContent = reason.startsWith("Không tải được PDF.js") ? "Không thể tải thư viện PDF.js" : "Không thể tải tài liệu PDF";
      meta.textContent = pdfJsSourceName ? `PDF.js · ${pdfJsSourceName}` : "Không kết nối được thư viện đọc PDF";
      console.error("PDF loading failed:", error, error?.details || "");
    }
  };

  const addTrigger = (link, host) => {
    // Browsers intentionally block PDF.js from fetching file:// URLs. When the
    // portfolio is opened by double-clicking index.html, keep the original PDF
    // anchors untouched so the browser's native PDF viewer handles them.
    if (location.protocol === "file:") return;
    if (!link || !host || !/\.pdf(?:$|[?#])/i.test(link.href) || host.querySelector(":scope > .pdf-preview-button")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pdf-preview-button";
    button.textContent = "Xem tài liệu";
    button.setAttribute("aria-label", `Xem tài liệu: ${getDocumentTitle(link)}`);
    button.addEventListener("click", () => openPdf(link.href, getDocumentTitle(link)));
    host.append(button);
  };

  document.querySelectorAll(".library > li").forEach((item) => addTrigger(item.querySelector("a[href]"), item));
  // The expanded project already has a primary "Mở báo cáo" action.
  // Do not inject a second "Xem tài liệu" button beside it.

  // Keep direct PDF links functional while opening them in the branded reader.
  document.addEventListener("click", (event) => {
    // Under file://, let target="_blank" PDF links open in the native viewer.
    // PDF.js fetch/XHR cannot reliably read local file URLs due browser security.
    if (location.protocol === "file:") return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.hasAttribute("download")) return;
    const url = new URL(link.href, location.href);
    if (!/\.pdf$/i.test(url.pathname) || url.origin !== location.origin) return;
    event.preventDefault();
    openPdf(url.href, getDocumentTitle(link));
  });

  pagePrev.addEventListener("click", () => renderPage(pageNumber - 1));
  pageNext.addEventListener("click", () => renderPage(pageNumber + 1));
  pageInput.addEventListener("change", () => renderPage(pageInput.value));
  pageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") { event.preventDefault(); renderPage(pageInput.value); pageInput.blur(); }
  });
  zoomOut.addEventListener("click", () => { fitMode = false; scale = Math.max(0.45, scale - 0.15); renderPage(pageNumber); });
  zoomIn.addEventListener("click", () => { fitMode = false; scale = Math.min(2.5, scale + 0.15); renderPage(pageNumber); });
  fitWidth.addEventListener("click", () => { fitMode = true; renderPage(pageNumber); });
  dialog.querySelector(".pdf-preview-close")?.addEventListener("click", () => dialog.close());
  dialog.querySelector("#pdf-reader-retry")?.addEventListener("click", () => {
    if (lastOpenedPdf) openPdf(lastOpenedPdf.url, lastOpenedPdf.documentTitle);
  });
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    requestToken += 1;
    if (renderTask) { try { renderTask.cancel(); } catch (_) {} renderTask = null; }
    const closingLoadingTask = loadingTask;
    const closingDocument = pdfDocument;
    loadingTask = null;
    pdfDocument = null;
    if (closingLoadingTask) closingLoadingTask.destroy().catch(() => {});
    if (closingDocument) closingDocument.destroy().catch(() => {});
    canvas.width = 0;
    canvas.height = 0;
    showLoading("Đang chuẩn bị tài liệu");
  });
  window.addEventListener("resize", () => {
    if (dialog.open && pdfDocument && fitMode) {
      window.clearTimeout(window.__pdfFitResize);
      window.__pdfFitResize = window.setTimeout(() => renderPage(pageNumber), 160);
    }
  }, { passive: true });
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

/* ---------- Material Liquid Glass: delegated, single-frame pointer highlight ----------
   One delegated pointer pipeline updates only the surface currently under the
   cursor. Coordinates are measured from the live viewport rect, so scrolling
   while moving the pointer cannot leave the specular highlight offset. */
(() => {
  if (reduceMotion.matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const surfaceSelector =
    ".hero-copy, .work-list a, .turn, .folder-front, .filters button, .chapter, .tree, .library a, .case .lesson, .reflect-lead-card, .turn-action-panel, .button, .theme-toggle, .topbar nav a, .index a, .back-top, .footer-links a, .profile > div, " +
    ".rubric-guide, .rubric-guide-intro, .rubric-map a, .proof-heading, .proof-grid article, .metric-row > div, .criteria-grid article, .prompt-case, .prompt-lab, .prompt-outcome, .prompt-layers > div, .challenge-grid article, .creation-flow article, .contribution-panel, .contribution-total, .contribution-breakdown > div, .principles-list li, .reflection-skill-grid article, .reflection-boundaries, .next dl>div";
  const newGlassSurfaces = ".rubric-guide, .rubric-guide-intro, .rubric-map a, .proof-heading, .proof-grid article, .metric-row > div, .criteria-grid article, .prompt-case, .prompt-lab, .prompt-outcome, .prompt-layers > div, .challenge-grid article, .creation-flow article, .contribution-panel, .contribution-total, .contribution-breakdown > div, .principles-list li, .reflection-skill-grid article, .reflection-boundaries, .next dl>div";
  document.querySelectorAll(newGlassSurfaces).forEach((surface) => surface.classList.add("pointer-glass"));

  let activeSurface = null;
  let frame = 0;
  let last = 0;
  let x = 50, y = 20, alpha = 0;
  let targetX = 50, targetY = 20, targetAlpha = 0;

  const findSurface = (target) => target instanceof Element ? target.closest(surfaceSelector) : null;
  const setPointer = (surface, event) => {
    if (!surface || event.pointerType === "touch") return;
    activeSurface = surface;
    const rect = surface.getBoundingClientRect();
    targetX = Math.max(0, Math.min(100, ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100));
    targetY = Math.max(0, Math.min(100, ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100));
    targetAlpha = 1;
    start();
  };
  const tick = (now) => {
    const dt = Math.min(now - last, 50);
    const positionEase = 1 - Math.exp(-dt / 75);
    const alphaEase = 1 - Math.exp(-dt / 95);
    last = now;
    x += (targetX - x) * positionEase;
    y += (targetY - y) * positionEase;
    alpha += (targetAlpha - alpha) * alphaEase;
    if (activeSurface?.isConnected) {
      activeSurface.style.setProperty("--liquid-x", `${x.toFixed(2)}%`);
      activeSurface.style.setProperty("--liquid-y", `${y.toFixed(2)}%`);
      activeSurface.style.setProperty("--liquid-alpha", alpha.toFixed(3));
    }
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.08 || Math.abs(targetAlpha - alpha) > 0.005) {
      frame = requestAnimationFrame(tick);
    } else {
      x = targetX; y = targetY; alpha = targetAlpha; frame = 0;
      if (alpha <= 0.005 && activeSurface) {
        activeSurface.style.setProperty("--liquid-alpha", "0");
        activeSurface = null;
      }
    }
  };
  function start() {
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }

  document.addEventListener("pointerover", (event) => {
    const surface = findSurface(event.target);
    if (surface && !surface.contains(event.relatedTarget)) setPointer(surface, event);
  }, { passive: true });
  document.addEventListener("pointermove", (event) => {
    const surface = findSurface(event.target);
    if (surface) setPointer(surface, event);
  }, { passive: true });
  document.addEventListener("pointerout", (event) => {
    const surface = findSurface(event.target);
    if (!surface || surface.contains(event.relatedTarget)) return;
    if (activeSurface === surface) {
      surface.style.setProperty("--liquid-alpha", "0");
      targetAlpha = 0;
      start();
    }
  }, { passive: true });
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

/* ---------- Native cross-page navigation + animated Liquid Glass pill ----------
   Cross-document links are never delayed: navigation starts immediately, while
   same-page anchors keep their smooth scroll and animated indicator behavior. */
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
    navLinks.forEach((item) => {
      const active = item === link;
      item.classList.toggle('is-pill-current', active);
      if (active) item.setAttribute('aria-current', item.href.includes('#library') ? 'location' : 'page');
      else item.removeAttribute('aria-current');
    });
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

  // The Tài liệu tab becomes the active topbar destination when its section
  // reaches the reading zone, then returns to Dự án when the reader leaves it.
  const librarySection = document.getElementById('library');
  const libraryLink = findLibraryLink();
  const projectLink = navLinks.find((link) => {
    try { const url = new URL(link.href, location.href); return isSamePage(url) && !url.hash; }
    catch (_) { return false; }
  });
  if (librarySection && libraryLink && projectLink && 'IntersectionObserver' in window) {
    const libraryObserver = new IntersectionObserver((entries) => {
      const visible = entries.some((entry) => entry.isIntersecting);
      const target = visible ? libraryLink : projectLink;
      markCurrent(target);
      movePill(target, true);
    }, { rootMargin: '-38% 0px -48% 0px', threshold: 0 });
    libraryObserver.observe(librarySection);
  }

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

    if (navigationPending || root.classList.contains('page-leaving')) {
      event.preventDefault();
      return;
    }

    // Same-document navigation (e.g. Projects -> Tài liệu) moves the pill and
    // scrolls without reloading the page or starting a cross-page transition.
    if (isSamePage(destination)) {
      event.preventDefault();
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

    // Cross-document navigation remains native: the browser can start the next
    // request immediately and use Cross-Document View Transitions where supported.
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
