/* =========================================================
   AURORA AIR — interaction layer
   Vanilla JS · no dependencies
   All scroll work is requestAnimationFrame-throttled.
   All motion bails when prefers-reduced-motion is set.
   ========================================================= */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* -------------------------------------------------------
     1. THEME TOGGLE — system preference + localStorage
     ------------------------------------------------------- */
  var html = document.documentElement;
  var toggle = document.getElementById("themeToggle");
  var STORAGE_KEY = "aurora-theme";

  function syncToggleState() {
    var isLight = html.getAttribute("data-theme") === "light";
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(isLight));
      toggle.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
      );
    }
  }

  syncToggleState();

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
      html.setAttribute("data-theme", next);

      // Listen for OS changes only while the user hasn't overridden.
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {
        /* storage may be unavailable (private mode) — non-fatal */
      }

      syncToggleState();
    });
  }

  // Follow the OS preference until the user makes an explicit choice.
  var systemQuery = window.matchMedia("(prefers-color-scheme: light)");
  var onSystemChange = function (e) {
    var stored;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      stored = null;
    }
    if (!stored) {
      html.setAttribute("data-theme", e.matches ? "light" : "dark");
      syncToggleState();
    }
  };
  if (systemQuery.addEventListener) {
    systemQuery.addEventListener("change", onSystemChange);
  } else if (systemQuery.addListener) {
    systemQuery.addListener(onSystemChange); // legacy Safari
  }

  /* -------------------------------------------------------
     2. NAVBAR — transparent → solid on scroll (rAF)
     ------------------------------------------------------- */
  var nav = document.getElementById("nav");
  var SCROLL_TRIGGER = 60;
  var navTicking = false;

  function updateNav() {
    if (window.scrollY > SCROLL_TRIGGER) {
      nav.classList.add("nav--solid");
    } else {
      nav.classList.remove("nav--solid");
    }
    navTicking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!navTicking) {
        window.requestAnimationFrame(updateNav);
        navTicking = true;
      }
    },
    { passive: true }
  );
  updateNav();

  /* -------------------------------------------------------
     3. MOBILE OVERLAY MENU
     ------------------------------------------------------- */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("menu");
  var menuClose = document.getElementById("menuClose");
  var menuLinks = menu ? menu.querySelectorAll(".menu__link") : [];

  function openMenu() {
    menu.classList.add("menu--open");
    menu.setAttribute("aria-hidden", "false");
    burger.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
  }

  function closeMenu() {
    menu.classList.remove("menu--open");
    menu.setAttribute("aria-hidden", "true");
    burger.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
  }

  if (burger && menu) {
    burger.addEventListener("click", openMenu);
    if (menuClose) menuClose.addEventListener("click", closeMenu);
    Array.prototype.forEach.call(menuLinks, function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("menu--open")) {
        closeMenu();
      }
    });
  }

  /* -------------------------------------------------------
     4. SCROLL REVEAL — IntersectionObserver
     ------------------------------------------------------- */
  var reveals = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    Array.prototype.forEach.call(reveals, function (el) {
      revealObserver.observe(el);
    });
  } else {
    Array.prototype.forEach.call(reveals, function (el) {
      el.classList.add("is-visible");
    });
  }

  /* -------------------------------------------------------
     5. CABIN IMAGES — crossfade into view (rAF-free observer)
     ------------------------------------------------------- */
  var figures = document.querySelectorAll(".cabin__figure");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var cabinObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          } else {
            entry.target.classList.remove("in-view");
          }
        });
      },
      { threshold: 0.4 }
    );
    Array.prototype.forEach.call(figures, function (fig) {
      cabinObserver.observe(fig);
    });
  } else {
    Array.prototype.forEach.call(figures, function (fig) {
      fig.classList.add("in-view");
    });
  }

  /* -------------------------------------------------------
     6. MAGNETIC HOVER — buttons follow the cursor (rAF)
     ------------------------------------------------------- */
  var magnets = document.querySelectorAll("[data-magnetic]");
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (canHover && !prefersReducedMotion) {
    var STRENGTH = 0.35;
    Array.prototype.forEach.call(magnets, function (el) {
      var frame = null;

      el.addEventListener("mousemove", function (e) {
        var rect = el.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;

        if (frame) window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(function () {
          el.style.transform =
            "translate(" + x * STRENGTH + "px, " + y * STRENGTH + "px)";
        });
      });

      el.addEventListener("mouseleave", function () {
        if (frame) window.cancelAnimationFrame(frame);
        el.style.transform = "translate(0, 0)";
      });
    });
  }

  /* -------------------------------------------------------
     7. BOOKING FORM — loading / skeleton state
     ------------------------------------------------------- */
  var booking = document.getElementById("booking");
  var submitBtn = document.getElementById("bookingSubmit");

  if (booking && submitBtn) {
    booking.addEventListener("submit", function (e) {
      e.preventDefault();

      if (submitBtn.classList.contains("is-loading")) return;

      var label = submitBtn.querySelector(".btn__label");
      var original = label ? label.textContent : "Search Flights";

      submitBtn.classList.add("is-loading");
      submitBtn.setAttribute("aria-busy", "true");
      submitBtn.disabled = true;

      window.setTimeout(function () {
        submitBtn.classList.remove("is-loading");
        submitBtn.removeAttribute("aria-busy");
        submitBtn.disabled = false;
        if (label) label.textContent = original;
      }, 2200);
    });
  }

  /* -------------------------------------------------------
     8. HERO PARALLAX — content drift on scroll (rAF)
     Applied to hero content only, so the Ken Burns transform
     on .hero__img is never overridden.
     ------------------------------------------------------- */
  var heroContent = document.querySelector(".hero__content");

  if (heroContent && !prefersReducedMotion) {
    var heroTicking = false;

    window.addEventListener(
      "scroll",
      function () {
        if (!heroTicking) {
          window.requestAnimationFrame(function () {
            var offset = window.scrollY;
            var vh = window.innerHeight;
            if (offset < vh) {
              heroContent.style.transform =
                "translateY(" + offset * 0.14 + "px)";
              heroContent.style.opacity = String(
                Math.max(0, 1 - offset / (vh * 0.7))
              );
            }
            heroTicking = false;
          });
          heroTicking = true;
        }
      },
      { passive: true }
    );
  }
})();
