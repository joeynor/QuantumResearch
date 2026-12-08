/* ==========================================================================
   Quantum Notes — interactions
   No dependencies. Progressive enhancement only.
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header + mobile navigation ---------- */
  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const siteNav = document.getElementById("site-nav");

  function setHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

  function closeNav() {
    if (!header || !navToggle) return;
    header.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("nav-open");
  }

  function openNav() {
    if (!header || !navToggle) return;
    header.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Close menu");
    document.body.classList.add("nav-open");
  }

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      if (header.classList.contains("is-open")) closeNav();
      else openNav();
    });
  }

  if (siteNav) {
    siteNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeNav();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) closeNav();
  });

  /* ---------- Active nav link ---------- */
  const page = document.body.dataset.page;
  if (page) {
    document.querySelectorAll("[data-nav]").forEach((link) => {
      if (link.dataset.nav === page) link.setAttribute("aria-current", "page");
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-current-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Hero canvas: orbital field ---------- */
  const canvas = document.getElementById("quantum-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      let width = 0;
      let height = 0;
      let dpr = 1;
      let rafId = null;
      let lastFrame = 0;
      let stars = [];
      let motes = [];

      const motionQuery = window.matchMedia("(min-width: 820px)");

      const orbits = [
        { rx: 0.44, ry: 0.155, rot: -0.42, speed: 0.00022, phase: 0.4, size: 2.6, color: "56, 232, 255" },
        { rx: 0.34, ry: 0.12, rot: 0.7, speed: -0.0003, phase: 2.1, size: 2.1, color: "139, 92, 246" },
        { rx: 0.5, ry: 0.19, rot: 1.85, speed: 0.00016, phase: 4.4, size: 1.9, color: "110, 168, 255" },
        { rx: 0.27, ry: 0.09, rot: -1.2, speed: 0.00042, phase: 1.2, size: 1.7, color: "94, 234, 212" },
      ];

      function seededRandom(seed) {
        let value = seed;
        return function () {
          value = (value * 16807) % 2147483647;
          return (value - 1) / 2147483646;
        };
      }

      function buildScene() {
        const random = seededRandom(42);
        const count = Math.round((width * height) / 22000);
        stars = Array.from({ length: Math.min(Math.max(count, 40), 120) }, () => ({
          x: random() * width,
          y: random() * height,
          r: random() * 1.3 + 0.3,
          alpha: random() * 0.5 + 0.15,
          drift: random() * 0.15 + 0.03,
          phase: random() * Math.PI * 2,
        }));

        motes = Array.from({ length: 16 }, () => ({
          x: random() * width,
          y: random() * height,
          r: random() * 1.8 + 0.7,
          speed: random() * 0.18 + 0.05,
          alpha: random() * 0.4 + 0.1,
          hue: random() > 0.5 ? "56, 232, 255" : "139, 92, 246",
        }));
      }

      function resize() {
        const rect = canvas.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = Math.max(rect.width, 1);
        height = Math.max(rect.height, 1);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildScene();
        if (!motionQuery.matches) draw(0);
      }

      function draw(time) {
        ctx.clearRect(0, 0, width, height);

        const isNarrow = width < 780;
        const cx = isNarrow ? width * 0.5 : width * 0.76;
        const cy = isNarrow ? height * 0.36 : height * 0.47;
        const scale = Math.min(width, height) * (isNarrow ? 0.85 : 0.72);

        // Background stars
        stars.forEach((star) => {
          const twinkle = 0.55 + 0.45 * Math.sin(time * 0.0006 + star.phase);
          ctx.beginPath();
          ctx.fillStyle = `rgba(190, 220, 255, ${star.alpha * twinkle})`;
          ctx.arc(star.x, star.y + Math.sin(time * 0.0002 * star.drift + star.phase) * 6, star.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Central glow
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 0.52);
        glow.addColorStop(0, "rgba(56, 232, 255, 0.22)");
        glow.addColorStop(0.35, "rgba(139, 92, 246, 0.12)");
        glow.addColorStop(1, "rgba(139, 92, 246, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, scale * 0.52, 0, Math.PI * 2);
        ctx.fill();

        // Nucleus
        const nucleus = ctx.createRadialGradient(cx - 8, cy - 10, 1, cx, cy, 34);
        nucleus.addColorStop(0, "rgba(235, 253, 255, 0.95)");
        nucleus.addColorStop(0.35, "rgba(56, 232, 255, 0.9)");
        nucleus.addColorStop(1, "rgba(56, 232, 255, 0)");
        ctx.fillStyle = nucleus;
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = "rgba(240, 253, 255, 0.9)";
        ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
        ctx.fill();

        // Orbits + electrons
        orbits.forEach((orbit) => {
          const rx = scale * orbit.rx;
          const ry = scale * orbit.ry;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(orbit.rot);

          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${orbit.color}, 0.24)`;
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 1.15, Math.PI * 1.75);
          ctx.strokeStyle = `rgba(${orbit.color}, 0.55)`;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          const theta = orbit.phase + time * orbit.speed;
          const ex = Math.cos(theta) * rx;
          const ey = Math.sin(theta) * ry;

          const electronGlow = ctx.createRadialGradient(ex, ey, 0, ex, ey, orbit.size * 6);
          electronGlow.addColorStop(0, `rgba(${orbit.color}, 0.95)`);
          electronGlow.addColorStop(0.4, `rgba(${orbit.color}, 0.35)`);
          electronGlow.addColorStop(1, `rgba(${orbit.color}, 0)`);
          ctx.fillStyle = electronGlow;
          ctx.beginPath();
          ctx.arc(ex, ey, orbit.size * 6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(255, 255, 255, 0.95)`;
          ctx.beginPath();
          ctx.arc(ex, ey, orbit.size, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        });

        // Drifting motes
        motes.forEach((mote) => {
          const y = ((mote.y - time * 0.01 * mote.speed) % (height + 40) + height + 40) % (height + 40) - 20;
          ctx.beginPath();
          ctx.fillStyle = `rgba(${mote.hue}, ${mote.alpha})`;
          ctx.arc(mote.x, y, mote.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      function loop(time) {
        // Cap the animation near 30fps; the orbital motion does not need more.
        if (time - lastFrame >= 33) {
          draw(time);
          lastFrame = time;
        }
        rafId = window.requestAnimationFrame(loop);
      }

      function start() {
        if (!motionQuery.matches) {
          stop();
          draw(0);
          return;
        }
        if (rafId === null) rafId = window.requestAnimationFrame(loop);
      }

      function stop() {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }

      resize();
      start();

      let resizeTimer = null;
      window.addEventListener(
        "resize",
        () => {
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(resize, 150);
        },
        { passive: true }
      );

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) stop();
        else start();
      });

      motionQuery.addEventListener("change", () => {
        if (motionQuery.matches) start();
        else {
          stop();
          draw(0);
        }
      });

      const hero = canvas.closest(".hero");
      if (hero && "IntersectionObserver" in window) {
        const heroObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) start();
              else stop();
            });
          },
          { threshold: 0 }
        );
        heroObserver.observe(hero);
      }
    }
  }

  /* ---------- Notes: search + tag filtering ---------- */
  const notesGrid = document.querySelector("[data-notes-grid]");
  if (notesGrid) {
    const noteCards = Array.from(notesGrid.querySelectorAll("[data-note]"));
    const filterChips = Array.from(document.querySelectorAll("[data-filter]"));
    const searchInput = document.querySelector("[data-note-search]");
    const resultsNote = document.querySelector("[data-results-note]");
    const emptyState = document.querySelector("[data-empty-state]");
    let activeFilter = "all";

    function filterNotes() {
      const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
      let visible = 0;

      noteCards.forEach((card) => {
        const tags = (card.dataset.tags || "").split(/\s+/);
        const matchesFilter = activeFilter === "all" || tags.includes(activeFilter);
        const haystack = (card.dataset.search || card.textContent || "").toLowerCase();
        const matchesQuery = query === "" || haystack.includes(query);
        const show = matchesFilter && matchesQuery;
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (resultsNote) {
        resultsNote.textContent = visible === 1 ? "1 note" : `${visible} notes`;
      }

      if (emptyState) {
        emptyState.classList.toggle("is-visible", visible === 0);
      }
    }

    filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        activeFilter = chip.dataset.filter;
        filterChips.forEach((other) => other.setAttribute("aria-pressed", String(other === chip)));
        filterNotes();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", filterNotes);
      searchInput.addEventListener("search", filterNotes);
    }

    filterNotes();
  }

  /* ---------- Publications: topic + year filters ---------- */
  const pubList = document.querySelector("[data-pub-list]");
  if (pubList) {
    const pubEntries = Array.from(pubList.querySelectorAll("[data-pub]"));
    const yearChips = Array.from(document.querySelectorAll("[data-pub-filter]"));
    const topicChips = Array.from(document.querySelectorAll("[data-pub-topic]"));
    const pubResults = document.querySelector("[data-pub-results]");
    const pubEmpty = document.querySelector("[data-pub-empty]");
    let activeYear = "all";
    let activeTopic = "all";

    function applyPubFilters() {
      let visible = 0;

      pubEntries.forEach((entry) => {
        const entryYear = Number(entry.dataset.year);
        const yearMatch =
          activeYear === "all" ||
          (activeYear === "earlier" ? entryYear <= 2021 : entry.dataset.year === activeYear);
        const topicMatch = activeTopic === "all" || entry.dataset.topic === activeTopic;
        const show = yearMatch && topicMatch;
        entry.hidden = !show;
        if (show) visible += 1;
      });

      if (pubResults) {
        pubResults.textContent = visible === 1 ? "1 entry" : `${visible} entries`;
      }
      if (pubEmpty) pubEmpty.classList.toggle("is-visible", visible === 0);
    }

    yearChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        activeYear = chip.dataset.pubFilter;
        yearChips.forEach((other) => other.setAttribute("aria-pressed", String(other === chip)));
        applyPubFilters();
      });
    });

    topicChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        activeTopic = chip.dataset.pubTopic;
        topicChips.forEach((other) => other.setAttribute("aria-pressed", String(other === chip)));
        applyPubFilters();
      });
    });

    applyPubFilters();
  }

  /* ---------- Provider directory filter ---------- */
  const providerGrid = document.querySelector("[data-providers]");
  if (providerGrid) {
    const providerCards = Array.from(providerGrid.querySelectorAll("[data-provider]"));
    const providerChips = Array.from(document.querySelectorAll("[data-provider-filter]"));
    const providerResults = document.querySelector("[data-provider-results]");
    const providerEmpty = document.querySelector("[data-provider-empty]");

    function applyProviderFilter(topic) {
      let visible = 0;
      providerCards.forEach((card) => {
        const show = topic === "all" || card.dataset.topic === topic;
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (providerResults) {
        providerResults.textContent = visible === 1 ? "1 provider" : `${visible} providers`;
      }
      if (providerEmpty) providerEmpty.classList.toggle("is-visible", visible === 0);
    }

    providerChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const topic = chip.dataset.providerFilter;
        providerChips.forEach((other) => other.setAttribute("aria-pressed", String(other === chip)));
        applyProviderFilter(topic);
      });
    });
  }

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  document.querySelectorAll("[data-copy-bib]").forEach((button) => {
    button.addEventListener("click", async () => {
      const pub = button.closest("[data-pub]");
      const source = pub ? pub.querySelector(".bibtex") : null;
      const status = pub ? pub.querySelector(".copy-status") : null;
      if (!source) return;

      const text = source.textContent.trim();
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (error) {
          copied = false;
        }
      }
      if (!copied) copied = fallbackCopy(text);

      if (status) {
        status.textContent = copied ? "Copied to clipboard" : "Copy failed — select manually";
        status.classList.add("is-visible");
        window.setTimeout(() => status.classList.remove("is-visible"), 2400);
      }
    });
  });

  /* ---------- Generic copy buttons ---------- */
  document.querySelectorAll("[data-copy-value]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copyValue;
      if (!value) return;
      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(value);
          copied = true;
        } catch (error) {
          copied = false;
        }
      }
      if (!copied) copied = fallbackCopy(value);

      const original = button.textContent;
      button.textContent = copied ? "Copied" : "Select manually";
      window.setTimeout(() => {
        button.textContent = original;
      }, 1800);
    });
  });

  /* ---------- Article reading progress ---------- */
  const progressBar = document.querySelector("[data-progress]");
  const articleBody = document.querySelector("[data-article-body]");
  if (progressBar && articleBody) {
    const updateProgress = () => {
      const start = articleBody.offsetTop;
      const total = articleBody.offsetHeight - window.innerHeight * 0.4;
      const current = window.scrollY - start + window.innerHeight * 0.2;
      const ratio = total > 0 ? Math.min(Math.max(current / total, 0), 1) : 0;
      progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
  }
})();
