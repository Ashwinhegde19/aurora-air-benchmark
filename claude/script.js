/* =========================================================
   AURORA AIR — interaction layer
   Vanilla JS · no dependencies
   ========================================================= */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* -------------------------------------------------------
     1. NAVBAR — transparent → solid on scroll
     ------------------------------------------------------- */
  const nav = document.getElementById("nav");
  const SCROLL_TRIGGER = 60;

  let ticking = false;
  function updateNav() {
    if (window.scrollY > SCROLL_TRIGGER) {
      nav.classList.add("nav--solid");
    } else {
      nav.classList.remove("nav--solid");
    }
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        window.requestAnimationFrame(updateNav);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateNav();

  /* -------------------------------------------------------
     2. MOBILE OVERLAY MENU
     ------------------------------------------------------- */
  const burger = document.getElementById("burger");
  const menu = document.getElementById("menu");
  const menuClose = document.getElementById("menuClose");
  const menuLinks = menu.querySelectorAll(".menu__link");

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

  burger.addEventListener("click", openMenu);
  menuClose.addEventListener("click", closeMenu);
  menuLinks.forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("menu--open")) {
      closeMenu();
    }
  });

  /* -------------------------------------------------------
     3. SCROLL REVEAL — IntersectionObserver
     ------------------------------------------------------- */
  const reveals = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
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

    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* -------------------------------------------------------
     4. CABIN IMAGES — crossfade / snap into view
     ------------------------------------------------------- */
  const figures = document.querySelectorAll(".cabin__figure");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const cabinObserver = new IntersectionObserver(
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

    figures.forEach(function (fig) {
      cabinObserver.observe(fig);
    });
  } else {
    figures.forEach(function (fig) {
      fig.classList.add("in-view");
    });
  }

  /* -------------------------------------------------------
     5. MAGNETIC HOVER — buttons subtly follow the cursor
     ------------------------------------------------------- */
  const magnets = document.querySelectorAll("[data-magnetic]");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (canHover && !prefersReducedMotion) {
    const STRENGTH = 0.35;

    magnets.forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform =
          "translate(" + x * STRENGTH + "px, " + y * STRENGTH + "px)";
      });

      el.addEventListener("mouseleave", function () {
        el.style.transform = "translate(0, 0)";
      });
    });
  }

  /* -------------------------------------------------------
     6. BOOKING FORM — graceful non-submit feedback
     ------------------------------------------------------- */
  const booking = document.getElementById("booking");
  if (booking) {
    booking.addEventListener("submit", function (e) {
      e.preventDefault();
      const btn = booking.querySelector(".btn--pill span");
      if (!btn) return;
      const original = btn.textContent;
      btn.textContent = "Charting your route…";
      window.setTimeout(function () {
        btn.textContent = original;
      }, 2200);
    });
  }

  /* -------------------------------------------------------
     7. HERO PARALLAX — drift content up as you scroll.
     Applied to content + overlay so the Ken Burns animation
     on .hero__image is never overridden.
     ------------------------------------------------------- */
  const heroContent = document.querySelector(".hero__content");

  if (heroContent && !prefersReducedMotion) {
    let heroTicking = false;

    window.addEventListener(
      "scroll",
      function () {
        if (!heroTicking) {
          window.requestAnimationFrame(function () {
            const offset = window.scrollY;
            if (offset < window.innerHeight) {
              heroContent.style.transform =
                "translateY(" + offset * 0.14 + "px)";
              heroContent.style.opacity = String(
                Math.max(0, 1 - offset / (window.innerHeight * 0.7))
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
