/* =========================================================
   AURORA AIR — Interactions
   ========================================================= */
(function () {
  "use strict";

  /* Respect reduced-motion preference in JS as well as CSS */
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const motionOK = () => !motionQuery.matches;

  /* ---------- Theme toggle (light / dark) ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const storedTheme = localStorage.getItem("aurora-theme");
  const systemLight = window.matchMedia("(prefers-color-scheme: light)");

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    const isLight = theme === "light";
    themeToggle.setAttribute("aria-pressed", String(isLight));
    themeToggle.setAttribute(
      "aria-label",
      isLight ? "Switch to dark theme" : "Switch to light theme"
    );
  };

  /* Initial: stored choice > system preference > default dark */
  let currentTheme = storedTheme || (systemLight.matches ? "light" : "dark");
  applyTheme(currentTheme);

  themeToggle.addEventListener("click", () => {
    currentTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    localStorage.setItem("aurora-theme", currentTheme);
    applyTheme(currentTheme);
  });

  /* Follow the OS only while the user hasn't made an explicit choice */
  systemLight.addEventListener("change", (e) => {
    if (!localStorage.getItem("aurora-theme")) {
      currentTheme = e.matches ? "light" : "dark";
      applyTheme(currentTheme);
    }
  });

  /* ---------- Navbar scroll state (rAF throttled) ---------- */
  const nav = document.getElementById("nav");
  let ticking = false;

  const syncNav = () => {
    if (window.scrollY > 48) {
      nav.classList.add("nav--scrolled");
    } else {
      nav.classList.remove("nav--scrolled");
    }
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      window.requestAnimationFrame(syncNav);
      ticking = true;
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  syncNav();

  /* ---------- Mobile overlay menu ---------- */
  const toggle = document.getElementById("menuToggle");
  const overlay = document.getElementById("menuOverlay");
  const closeBtn = document.getElementById("menuClose");

  const openMenu = () => {
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  };

  const closeMenu = () => {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  toggle.addEventListener("click", openMenu);
  closeBtn.addEventListener("click", closeMenu);
  overlay.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("open")) closeMenu();
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Cabin image crossfade (bails on reduced motion) ---------- */
  const cabinShots = document.querySelectorAll(".cabin__shot");

  if ("IntersectionObserver" in window && cabinShots.length && motionOK()) {
    const cabinIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
          } else {
            entry.target.style.opacity = "0.35";
            entry.target.style.transform = "translateY(24px)";
          }
        });
      },
      { threshold: 0.4 }
    );

    cabinShots.forEach((shot) => {
      shot.style.transition =
        "opacity 0.8s cubic-bezier(0.16,1,0.3,1), transform 0.8s cubic-bezier(0.16,1,0.3,1)";
      cabinIO.observe(shot);
    });
  }

  /* ---------- Magnetic buttons (fine pointers only) ---------- */
  if (finePointer && motionOK()) {
    const magnets = document.querySelectorAll("[data-magnetic]");
    magnets.forEach((btn) => {
      const strength = 0.3;
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "translate(0, 0)";
      });
    });
  }

  /* ---------- Booking submit (skeleton loading state) ---------- */
  const booking = document.getElementById("book");
  const submit = booking.querySelector(".booking__submit");

  booking.addEventListener("submit", (e) => {
    e.preventDefault();
    if (submit.classList.contains("is-loading")) return;

    submit.classList.add("is-loading");
    submit.setAttribute("aria-busy", "true");

    /* Simulated request — replace with real availability call */
    window.setTimeout(() => {
      submit.classList.remove("is-loading");
      submit.setAttribute("aria-busy", "false");
    }, 1800);
  });

  /* ---------- Sensible default dates for the demo ---------- */
  const depart = document.getElementById("depart");
  const ret = document.getElementById("return");

  if (depart && ret) {
    const today = new Date();
    const fmt = (d) => d.toISOString().split("T")[0];
    const d1 = new Date(today);
    d1.setDate(d1.getDate() + 14);
    const d2 = new Date(d1);
    d2.setDate(d2.getDate() + 10);

    depart.value = fmt(d1);
    ret.value = fmt(d2);
    depart.min = fmt(today);
  }
})();
