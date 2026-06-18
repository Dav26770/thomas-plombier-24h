/* =========================================================================
   THOMAS PLOMBIER 24h/24h — main.js (vanilla, sans dependance)
   Personnalite : artisan chaleureux humain — reveals doux et lents,
   parallax tendre, soulignements manuscrits, rien d agressif.
   ========================================================================= */
(function () {
  "use strict";

  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----- MENU MOBILE ---------------------------------------------------- */
  function initMobileNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("mobile-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
      document.body.style.overflow = open ? "hidden" : "";
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ----- HEADER STICKY + BARRE D APPEL MOBILE --------------------------- */
  function initScrollChrome() {
    var header = document.querySelector(".site-header");
    var sticky = document.querySelector(".sticky-call");
    var lastY = window.scrollY;
    var ticking = false;

    function update() {
      var y = window.scrollY;
      if (header) header.classList.toggle("is-stuck", y > 8);
      if (sticky) {
        // apparait apres avoir depasse le hero, se cache tout en haut
        sticky.classList.toggle("show", y > 480);
      }
      lastY = y;
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* ----- SCROLL REVEAL (IntersectionObserver) --------------------------- */
  function initReveal() {
    var nodes = document.querySelectorAll(".reveal, .reveal-zoom, .reveal-left, .reveal-right, .underline-hand, [data-reveal]");
    if (!nodes.length) return;

    if (REDUCED || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("in-view", "is-drawn", "visible"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.classList.add("in-view", "visible");
          if (el.classList.contains("underline-hand")) el.classList.add("is-drawn");
          io.unobserve(el);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.15 });

    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ----- PARALLAX TENDRE SUR LE HERO ------------------------------------ */
  function initHeroParallax() {
    var media = document.querySelector(".hero__media");
    if (!media || REDUCED) return;
    var hero = media.closest(".hero");
    var ticking = false;

    function render() {
      var rect = hero.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        var offset = rect.top * -0.14; // doux
        media.style.transform = "translate3d(0," + offset.toFixed(1) + "px,0)";
      }
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(render); ticking = true; }
    }, { passive: true });
    render();
  }

  /* ----- COMPTEURS ANIMES (stats) --------------------------------------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var prefix = el.getAttribute("data-prefix") || "";
    var decimals = (String(target).split(".")[1] || "").length;
    var duration = 1700;
    var start = null;

    function ease(t) { return 1 - Math.pow(1 - t, 3); }

    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var val = target * ease(p);
      el.textContent = prefix + val.toFixed(decimals).replace(".", ",") + suffix;
      if (p < 1) window.requestAnimationFrame(frame);
      else el.textContent = prefix + target.toFixed(decimals).replace(".", ",") + suffix;
    }
    window.requestAnimationFrame(frame);
  }

  function initCounters() {
    var counters = document.querySelectorAll("[data-count]");
    if (!counters.length) return;

    if (REDUCED || !("IntersectionObserver" in window)) {
      counters.forEach(function (el) {
        var t = parseFloat(el.getAttribute("data-count"));
        var d = (String(t).split(".")[1] || "").length;
        el.textContent = (el.getAttribute("data-prefix") || "") + t.toFixed(d).replace(".", ",") + (el.getAttribute("data-suffix") || "");
      });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* ----- MICRO-INTERACTION : "tilt" tendre sur les cartes --------------- */
  function initSoftTilt() {
    if (REDUCED || window.matchMedia("(hover: none)").matches) return;
    var cards = document.querySelectorAll("[data-tilt]");
    cards.forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "translateY(-6px) rotateX(" + (py * -3).toFixed(2) + "deg) rotateY(" + (px * 4).toFixed(2) + "deg)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* ----- EFFET SIGNATURE : soulignements manuscrits sequences ----------- */
  /* Quand un titre [data-sign] entre en vue, ses .underline-hand se
     dessinent l un apres l autre, comme tracees a la main, sans brusquerie. */
  function initSignature() {
    var groups = document.querySelectorAll("[data-sign]");
    if (!groups.length) return;

    function draw(group) {
      var marks = group.querySelectorAll(".underline-hand");
      marks.forEach(function (m, i) {
        if (REDUCED) { m.classList.add("is-drawn"); return; }
        setTimeout(function () { m.classList.add("is-drawn"); }, 220 + i * 260);
      });
    }

    if (REDUCED || !("IntersectionObserver" in window)) {
      groups.forEach(draw);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { draw(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    groups.forEach(function (g) { io.observe(g); });
  }

  /* ----- ANNEE DYNAMIQUE (si placeholder present) ----------------------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = "2026";
    });
  }

  /* ----- INIT ----------------------------------------------------------- */
  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }
  ready(function () {
    initMobileNav();
    initScrollChrome();
    initReveal();
    initHeroParallax();
    initCounters();
    initSoftTilt();
    initSignature();
    initYear();
  });
})();
