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

  buttons.forEach((button) => button.addEventListener("click", () => {
    applyTheme(readTheme() === "dark" ? "light" : "dark");
  }));

  // Keep already-open portfolio tabs in sync when the choice changes elsewhere.
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey && (event.newValue === "light" || event.newValue === "dark")) {
      applyTheme(event.newValue, false);
    }
  });
  syncScrollbarTheme();
  updateControls();
})();

/* The pages work without JavaScript; this file adds filtering, the image
   viewer and the "you are here" marker in the projects index. */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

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

  document.querySelectorAll("a[data-zoom]").forEach((link) => link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    dialog.showModal();
    dialog.querySelector(".lightbox-scroll").scrollTo(0, 0);
  }));
  // Anything except the image itself closes the viewer; Esc is built in.
  dialog.addEventListener("click", (event) => { if (event.target !== image) dialog.close(); });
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
      if (!touched && target.isConnected) target.scrollIntoView({ behavior: "auto", block: "start" });
    }));
  };

  if (document.readyState === "complete") settleTarget();
  else window.addEventListener("load", settleTarget, { once: true });
})();

/* ---------- Material Liquid Glass: pointer-driven specular highlight ----------
   The effect is purely decorative. Touch and reduced-motion users get the
   same glass surfaces without pointer tracking. */
(() => {
  if (reduceMotion.matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const surfaces = document.querySelectorAll(
    ".topbar nav a, .hero-copy, .work-list a, .turn, .folder-front, .filters button, .chapter, .tree, .figure a, .library a, .case .lesson, .reflect-lead-card, .turn-action-panel, .button, .theme-toggle, .index a, .back-top, .footer-links a, .profile > div"
  );
  surfaces.forEach((surface) => {
    let frame = 0;
    surface.addEventListener("pointermove", (event) => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = surface.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        surface.style.setProperty("--liquid-x", `${Math.max(0, Math.min(100, x))}%`);
        surface.style.setProperty("--liquid-y", `${Math.max(0, Math.min(100, y))}%`);
        frame = 0;
      });
    }, { passive: true });
    surface.addEventListener("pointerleave", () => {
      surface.style.removeProperty("--liquid-x");
      surface.style.removeProperty("--liquid-y");
    }, { passive: true });
  });
})();


/* ---------- Scroll-driven reveal and subtle page depth ----------
   Content enters once as it reaches the viewport. No layout dimensions change,
   so this does not cause jumps; reduced-motion users see everything immediately. */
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
    ".case", ".next", ".turn-action-panel", ".footer-links"
  ];
  const targets = [...document.querySelectorAll(selectors.join(","))]
    .filter((element) => !element.closest("[hidden]"));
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
      }, 1050);
    });
  }, { root: null, rootMargin: "0px 0px -7% 0px", threshold: 0.12 });

  targets.forEach((element) => {
    const siblings = element.parentElement ? [...element.parentElement.children] : [];
    const siblingIndex = Math.max(0, siblings.indexOf(element));
    const delay = Math.min((siblingIndex % 5) * 55, 220);
    element.style.setProperty("--scroll-in-delay", `${delay}ms`);
    element.classList.add("scroll-in");
    observer.observe(element);
  });
})();

/* A restrained scroll state gives the sticky glass header a little more depth
   after the reader starts moving down the page. */
(() => {
  const root = document.documentElement;
  let queued = false;
  const update = () => {
    queued = false;
    root.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  const requestUpdate = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", requestUpdate, { passive: true });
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
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let navigationPending = false;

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
      return url.hash === '#library' && url.pathname === location.pathname;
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
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      return;
    }
    let target;
    try { target = document.getElementById(decodeURIComponent(id)); }
    catch (_) { target = document.getElementById(id); }
    if (target) target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  };

  const isHtmlDocument = (url) => /\.html?$/i.test(url.pathname) || url.pathname.endsWith('/');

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
    if (destination.pathname === location.pathname && !isNavControl) return;
    if (destination.pathname === location.pathname && destination.hash === location.hash) return;

    event.preventDefault();
    if (navigationPending || root.classList.contains('page-leaving')) return;

    // Same-document navigation (e.g. Projects -> Tài liệu) moves the pill and
    // scrolls without reloading the page or starting a cross-page transition.
    if (destination.pathname === location.pathname) {
      if (isNavLink) { markCurrent(link); movePill(link, true); }
      else if (isBrand && navLinks.length) {
        const home = navLinks.find((item) => {
          try { return new URL(item.href, location.href).pathname.endsWith('/index.html'); }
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
        try { return new URL(item.href, location.href).pathname.endsWith('/index.html'); }
        catch (_) { return false; }
      });
      if (home) { markCurrent(home); movePill(home, true); }
    }

    root.classList.remove('page-entering');
    root.classList.add('page-leaving');
    const delay = reduceMotion.matches ? 0 : (isNavControl ? 430 : 340);
    window.setTimeout(() => window.location.assign(destination.href), delay);
  });
})();
