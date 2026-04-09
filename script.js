(function () {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  window.scrollTo(0, 0);

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  initSmoothAnchorLinks();
  initHeaderBehavior();
  initForms();
  initModal();
  initRevealAnimations();
  initFloatingVisual();
  initDotGrid();
  initHorizontalGallery();

  function initSmoothAnchorLinks() {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach((link) => {
      link.addEventListener("click", (event) => {
        const targetId = link.getAttribute("href");
        if (!targetId || targetId === "#") {
          return;
        }

        const target = document.querySelector(targetId);
        if (!target) {
          return;
        }

        event.preventDefault();
        const header = document.querySelector(".site-header");
        const headerOffset = header ? header.offsetHeight + 20 : 0;
        const targetTop =
          target.getBoundingClientRect().top + window.scrollY - headerOffset;

        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      });
    });
  }

  function initForms() {
    const forms = document.querySelectorAll("form[data-form-message]");

    forms.forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const messageId = form.getAttribute("data-form-message");
        const message = document.getElementById(messageId);
        if (!message) {
          return;
        }

        const isModal = form.classList.contains("modal-form");
        message.textContent = isModal
          ? "메시지가 접수되었습니다. 빠르게 답변드릴게요."
          : "등록이 완료되었습니다. 곧 안내드릴게요.";
        form.reset();

        if (isModal) {
          window.setTimeout(() => {
            closeModal(document.getElementById("contact-modal"));
          }, 900);
        }
      });
    });
  }

  function initHeaderBehavior() {
    const header = document.querySelector(".site-header");
    if (!header) {
      return;
    }

    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateHeader = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY;
      const shouldHide = currentScrollY > 160 && delta > 6;
      const shouldShow = delta < -6 || currentScrollY <= 24;

      if (shouldHide) {
        header.classList.add("is-hidden");
      } else if (shouldShow) {
        header.classList.remove("is-hidden");
      }

      lastScrollY = currentScrollY;
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateHeader);
        }
      },
      { passive: true }
    );
  }

  function initModal() {
    const modal = document.getElementById("contact-modal");
    if (!modal) {
      return;
    }

    const openers = document.querySelectorAll('[data-modal-open="contact-modal"]');
    const closers = modal.querySelectorAll("[data-modal-close]");

    openers.forEach((trigger) => {
      trigger.addEventListener("click", () => openModal(modal));
    });

    closers.forEach((trigger) => {
      trigger.addEventListener("click", () => closeModal(modal));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.getAttribute("aria-hidden") === "false") {
        closeModal(modal);
      }
    });
  }

  function openModal(modal) {
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    const firstField = modal.querySelector("input, textarea, button");
    if (firstField) {
      firstField.focus();
    }
  }

  function closeModal(modal) {
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function initRevealAnimations() {
    const elements = document.querySelectorAll(".reveal");
    if (!elements.length) {
      return;
    }

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );

    elements.forEach((element) => observer.observe(element));
  }

  function initFloatingVisual() {
    const visual = document.querySelector(".floating-visual");
    if (!visual || prefersReducedMotion) {
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const animate = (time) => {
      const offset = Math.sin((time - start) / 900) * 10;
      visual.style.transform = `translateY(${offset}px)`;
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    window.addEventListener("beforeunload", () => cancelAnimationFrame(rafId), {
      once: true,
    });
  }

  function initDotGrid() {
    const canvas = document.getElementById("dot-grid");
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");
    const section = canvas.parentElement;
    const config = {
      dotSize: 6,
      gap: 22,
      baseColor: "#e6e6e6",
      activeColor: "#91949d",
      proximity: 120,
      speedTrigger: 100,
      shockRadius: 250,
      shockStrength: 5,
      maxSpeed: 5000,
      resistance: 750,
      returnDuration: 1.5,
    };

    const state = {
      dots: [],
      pointer: { x: -9999, y: -9999, lastX: 0, lastY: 0, lastTime: 0, speed: 0 },
      width: 0,
      height: 0,
      rafId: 0,
    };

    const base = parseColor(config.baseColor);
    const active = parseColor(config.activeColor);

    function resize() {
      const rect = section.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      state.width = rect.width;
      state.height = rect.height;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createDots();
      draw();
    }

    function createDots() {
      state.dots = [];
      const cols = Math.ceil(state.width / config.gap);
      const rows = Math.ceil(state.height / config.gap);

      for (let row = 0; row <= rows; row += 1) {
        for (let col = 0; col <= cols; col += 1) {
          const x = col * config.gap + config.gap / 2;
          const y = row * config.gap + config.gap / 2;
          state.dots.push({ x, y, ox: x, oy: y, vx: 0, vy: 0, active: 0 });
        }
      }
    }

    function parseColor(hex) {
      const clean = hex.replace("#", "");
      return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16),
      };
    }

    function mixColor(amount) {
      const r = Math.round(base.r + (active.r - base.r) * amount);
      const g = Math.round(base.g + (active.g - base.g) * amount);
      const b = Math.round(base.b + (active.b - base.b) * amount);
      return `rgb(${r}, ${g}, ${b})`;
    }

    function updatePointer(clientX, clientY) {
      const rect = section.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const now = performance.now();
      const elapsed = Math.max(now - state.pointer.lastTime, 16);
      const dx = x - state.pointer.lastX;
      const dy = y - state.pointer.lastY;
      state.pointer.speed = Math.min(config.maxSpeed, (Math.hypot(dx, dy) / elapsed) * 1000);
      state.pointer.x = x;
      state.pointer.y = y;
      state.pointer.lastX = x;
      state.pointer.lastY = y;
      state.pointer.lastTime = now;
    }

    function draw() {
      ctx.clearRect(0, 0, state.width, state.height);
      ctx.globalAlpha = 0.88;

      state.dots.forEach((dot) => {
        const dx = state.pointer.x - dot.x;
        const dy = state.pointer.y - dot.y;
        const distance = Math.hypot(dx, dy);
        const proximityRatio = Math.max(0, 1 - distance / config.proximity);
        const shockRatio = Math.max(0, 1 - distance / config.shockRadius);
        const speedRatio =
          state.pointer.speed > config.speedTrigger
            ? Math.min(1, state.pointer.speed / config.maxSpeed)
            : 0;

        if (shockRatio > 0 && speedRatio > 0) {
          const force = shockRatio * speedRatio * config.shockStrength;
          dot.vx -= dx * force * 0.0025;
          dot.vy -= dy * force * 0.0025;
        }

        dot.vx += (dot.ox - dot.x) * (config.returnDuration * 0.02);
        dot.vy += (dot.oy - dot.y) * (config.returnDuration * 0.02);
        dot.vx *= 1 - 16 / config.resistance;
        dot.vy *= 1 - 16 / config.resistance;
        dot.x += dot.vx;
        dot.y += dot.vy;
        dot.active += (proximityRatio - dot.active) * 0.12;

        ctx.fillStyle = mixColor(dot.active);
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, config.dotSize / 2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function animate() {
      draw();
      if (!prefersReducedMotion) {
        state.rafId = requestAnimationFrame(animate);
      }
    }

    section.addEventListener("pointermove", (event) => {
      updatePointer(event.clientX, event.clientY);
    });

    section.addEventListener("pointerleave", () => {
      state.pointer.x = -9999;
      state.pointer.y = -9999;
      state.pointer.speed = 0;
    });

    resize();
    animate();
    window.addEventListener("resize", resize);
  }

  function initHorizontalGallery() {
    const wrapper = document.getElementById("gallery-wrapper");
    const sticky = wrapper ? wrapper.querySelector(".horiz-gallery-sticky") : null;
    const viewport = wrapper ? wrapper.querySelector(".gallery-viewport") : null;
    const strip = document.getElementById("gallery-strip");

    if (!wrapper || !sticky || !viewport || !strip) {
      return;
    }

    const state = {
      current: 0,
      target: 0,
      maxTranslate: 0,
      scrollDistance: 1,
      isAnimating: false,
      rafScheduled: false,
    };

    function animate() {
      state.current += (state.target - state.current) * 0.12;
      if (Math.abs(state.target - state.current) < 0.1) {
        state.current = state.target;
      }

      strip.style.transform = `translate3d(${-state.current}px, 0, 0)`;

      if (Math.abs(state.target - state.current) > 0.1) {
        requestAnimationFrame(animate);
      } else {
        state.isAnimating = false;
      }
    }

    function updateTarget() {
      const rect = wrapper.getBoundingClientRect();
      const traveled = Math.min(Math.max(-rect.top, 0), state.scrollDistance);
      const progress = state.maxTranslate === 0 ? 0 : traveled / state.scrollDistance;
      state.target = state.maxTranslate * progress;

      if (prefersReducedMotion) {
        state.current = state.target;
        strip.style.transform = `translate3d(${-state.current}px, 0, 0)`;
      } else if (!state.isAnimating) {
        state.isAnimating = true;
        requestAnimationFrame(animate);
      }

      state.rafScheduled = false;
    }

    function measure() {
      const stickyHeight = sticky.offsetHeight;
      state.maxTranslate = Math.max(0, strip.scrollWidth - viewport.clientWidth);
      state.scrollDistance = Math.max(1, state.maxTranslate + stickyHeight * 0.28);
      wrapper.style.height = `${stickyHeight + state.maxTranslate}px`;
      updateTarget();
    }

    function requestUpdate() {
      if (!state.rafScheduled) {
        state.rafScheduled = true;
        requestAnimationFrame(updateTarget);
      }
    }

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(viewport);
      resizeObserver.observe(strip);
    }

    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("load", measure);
  }
})();
