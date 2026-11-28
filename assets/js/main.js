/* =====================================================================
   DeepRadha Tea — site script
   1. Builds the hero landscape (Himalayan peaks, hills, tea garden)
   2. Parallax on scroll + pointer
   3. Birds and floating motes
   4. Pauses all motion when the tab is hidden or the hero is off-screen
   5. Mobile menu, gallery lightbox, footer year
   No dependencies.
   ===================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var SVG_NS = "http://www.w3.org/2000/svg";

  /* ---------------------------------------------------------------
     Small seeded random generator, so the landscape looks the same
     on every visit (no jumping shapes between page loads).
     --------------------------------------------------------------- */
  function seeded(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }

  /* Midpoint displacement: returns [{x, y}] describing a ridge line.
     base = average height, amp = how tall peaks get, rough = 0..1 jaggedness */
  function ridgeLine(seed, base, amp, rough, width) {
    var rand = seeded(seed);
    var pts = [base + (rand() - 0.5) * amp, base + (rand() - 0.5) * amp];
    var disp = amp;
    for (var level = 0; level < 7; level++) {
      var next = [];
      for (var i = 0; i < pts.length - 1; i++) {
        next.push(pts[i], (pts[i] + pts[i + 1]) / 2 + (rand() - 0.5) * disp);
      }
      next.push(pts[pts.length - 1]);
      pts = next;
      disp *= rough;
    }
    var step = width / (pts.length - 1);
    return pts.map(function (y, i) { return { x: i * step, y: y }; });
  }

  function linePath(points) {
    return points.map(function (p, i) { return (i ? "L" : "M") + p.x.toFixed(1) + "," + p.y.toFixed(1); }).join("");
  }

  function closedPath(points, w, h) {
    return "M0," + h + linePath(points).replace(/^M/, "L") + "L" + w + "," + h + "Z";
  }

  /* Height of a ridge line at any x (linear interpolation) */
  function yAt(points, x) {
    var step = points[1].x;
    var i = Math.min(points.length - 2, Math.max(0, Math.floor(x / step)));
    var t = (x - points[i].x) / step;
    return points[i].y + (points[i + 1].y - points[i].y) * t;
  }

  /* A conifer silhouette (three stacked tiers), like Darjeeling's cryptomeria */
  function treePath(x, y, h) {
    var w = h * 0.34, d = "";
    for (var t = 0; t < 3; t++) {
      var top = y - h + t * h * 0.22;
      var bw = w * (0.55 + t * 0.25);
      var bot = top + h * 0.42;
      d += "M" + x + "," + top + "L" + (x + bw) + "," + bot + "L" + (x - bw) + "," + bot + "Z";
    }
    d += "M" + (x - h * 0.03) + "," + (y - h * 0.15) + "h" + h * 0.06 + "v" + h * 0.17 + "h" + -h * 0.06 + "Z";
    return d;
  }

  var W = 1600, H = 600;

  function el(name, attrs) {
    var n = document.createElementNS(SVG_NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function makeSvg() {
    return el("svg", { viewBox: "0 0 " + W + " " + H, preserveAspectRatio: "xMidYMax slice", focusable: "false" });
  }

  /* ---------------------------------------------------------------
     1. Landscape layers
     --------------------------------------------------------------- */
  var builders = {
    /* Far: snow-capped Himalayan range catching the sunrise (alpenglow) */
    far: function (svg) {
      var pts = ridgeLine(11, 300, 260, 0.56, W);
      var defs = el("defs", {});
      var grad = el("linearGradient", { id: "g-far", x1: "0", y1: "0", x2: "0", y2: "1" });
      grad.appendChild(el("stop", { offset: "0", "stop-color": "#d98f86" }));
      grad.appendChild(el("stop", { offset: "1", "stop-color": "#b4606a" }));
      var snow = el("linearGradient", { id: "g-snow", x1: "0", y1: "0", x2: "0", y2: "1" });
      snow.appendChild(el("stop", { offset: "0", "stop-color": "#fff3e6", "stop-opacity": "0.95" }));
      snow.appendChild(el("stop", { offset: "1", "stop-color": "#ffd9c4", "stop-opacity": "0" }));
      var clip = el("clipPath", { id: "c-far" });
      var d = closedPath(pts, W, H);
      clip.appendChild(el("path", { d: d }));
      defs.appendChild(grad); defs.appendChild(snow); defs.appendChild(clip);
      svg.appendChild(defs);
      svg.appendChild(el("path", { d: d, fill: "url(#g-far)" }));
      /* Snow caps: a fading band clipped to the mountain shape */
      var minY = Math.min.apply(null, pts.map(function (p) { return p.y; }));
      svg.appendChild(el("rect", { x: 0, y: minY, width: W, height: 120, fill: "url(#g-snow)", "clip-path": "url(#c-far)" }));
    },

    /* Mid: forested foothills, warm haze */
    mid: function (svg) {
      var pts = ridgeLine(23, 400, 140, 0.5, W);
      svg.appendChild(el("path", { d: closedPath(pts, W, H), fill: "#8e3444" }));
    },

    /* Near: darker hills with a fringe of small trees */
    near: function (svg) {
      var pts = ridgeLine(37, 460, 110, 0.48, W);
      var rand = seeded(5);
      var d = closedPath(pts, W, H);
      for (var x = 10; x < W; x += 14 + rand() * 26) {
        d += treePath(x, yAt(pts, x) + 4, 14 + rand() * 16);
      }
      svg.appendChild(el("path", { d: d, fill: "#5a1828" }));
    },

    /* Foreground: rolling tea garden with contour rows and shade trees */
    garden: function (svg) {
      var pts = ridgeLine(51, 520, 60, 0.42, W);
      var defs = el("defs", {});
      var grad = el("linearGradient", { id: "g-garden", x1: "0", y1: "0", x2: "0", y2: "1" });
      grad.appendChild(el("stop", { offset: "0", "stop-color": "#3f5a1e" }));
      grad.appendChild(el("stop", { offset: "1", "stop-color": "#1d2a0c" }));
      defs.appendChild(grad);
      svg.appendChild(defs);
      svg.appendChild(el("path", { d: closedPath(pts, W, H), fill: "url(#g-garden)" }));

      /* Tea bush rows follow the hill's contour; round dashes read as bushes */
      for (var r = 1; r <= 6; r++) {
        var off = r * 14 + r * r * 1.2;
        var row = pts.map(function (p) { return { x: p.x, y: p.y + off }; });
        svg.appendChild(el("path", {
          d: linePath(row), fill: "none",
          stroke: r % 2 ? "#6c8f34" : "#557a28",
          "stroke-width": 5 + r * 1.4,
          "stroke-linecap": "round",
          "stroke-dasharray": (10 + r * 2) + " " + (5 + r),
          opacity: 0.85
        }));
      }

      /* Tall shade trees and conifers on the ridge */
      var rand = seeded(77), trees = "";
      for (var x = 40; x < W; x += 110 + rand() * 180) {
        trees += treePath(x, yAt(pts, x) + 6, 46 + rand() * 50);
      }
      svg.appendChild(el("path", { d: trees, fill: "#16200a" }));
    }
  };

  document.querySelectorAll("[data-ridge]").forEach(function (layer) {
    var build = builders[layer.getAttribute("data-ridge")];
    if (!build) return;
    var svg = makeSvg();
    build(svg);
    layer.appendChild(svg);
  });

  /* ---------------------------------------------------------------
     2. Parallax (scroll + pointer). Transform only, eased with lerp.
     --------------------------------------------------------------- */
  var hero = document.querySelector(".hero");
  var layers = Array.prototype.slice.call(document.querySelectorAll(".scene .layer"));
  var depths = layers.map(function (l) { return parseFloat(l.getAttribute("data-depth")) || 0; });
  var pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
  var running = false, heroVisible = true, rafId = 0;

  function frame() {
    eased.x += (pointer.x - eased.x) * 0.06;
    eased.y += (pointer.y - eased.y) * 0.06;
    var scroll = Math.min(window.scrollY, hero.offsetHeight);
    for (var i = 0; i < layers.length; i++) {
      var d = depths[i];
      var tx = -eased.x * d * 60;
      var ty = scroll * d * 0.45 - eased.y * d * 20;
      layers[i].style.transform = "translate3d(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px,0)";
    }
    rafId = running ? requestAnimationFrame(frame) : 0;
  }

  function startParallax() {
    if (running || reduceMotion.matches) return;
    running = true;
    rafId = requestAnimationFrame(frame);
  }
  function stopParallax() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  /* Pointer only matters on devices with a fine pointer (mouse/trackpad) */
  if (window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / r.width - 0.5;
      pointer.y = (e.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener("pointerleave", function () { pointer.x = 0; pointer.y = 0; });
  }

  /* ---------------------------------------------------------------
     3. Birds and motes
     --------------------------------------------------------------- */
  var birdsBox = document.getElementById("birds");
  var motesBox = document.getElementById("motes");
  var birdTimer = 0;
  var BIRD_SVG = '<svg viewBox="0 0 22 10" aria-hidden="true"><path d="M1 3 Q6 0 11 7 Q16 0 21 3" fill="none" stroke="#3a0d16" stroke-width="1.6" stroke-linecap="round"/></svg>';

  function launchFlock() {
    var count = 3 + Math.floor(Math.random() * 3);
    var top = 14 + Math.random() * 22;          // % from top of hero
    var dur = 20 + Math.random() * 10;          // seconds to cross
    for (var i = 0; i < count; i++) {
      var b = document.createElement("span");
      b.className = "bird";
      b.innerHTML = BIRD_SVG;
      b.style.top = (top + (i % 2 ? 2.5 : 0) + i * 0.8) + "%";
      b.style.animationDuration = dur + "s";
      b.style.animationDelay = (i * 0.35) + "s";
      var scale = 0.6 + Math.random() * 0.6;
      b.firstChild.style.width = 22 * scale + "px";
      b.firstChild.style.height = 10 * scale + "px";
      b.firstChild.style.animationDelay = (-Math.random()) + "s";
      b.addEventListener("animationend", function (e) {
        if (e.target === this) this.remove();
      });
      birdsBox.appendChild(b);
    }
  }

  function scheduleBirds() {
    clearTimeout(birdTimer);
    birdTimer = setTimeout(function () {
      if (running) launchFlock();
      scheduleBirds();
    }, 7000 + Math.random() * 9000);
  }

  function buildMotes() {
    var n = window.innerWidth < 700 ? 12 : 24;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var m = document.createElement("span");
      m.className = "mote" + (i % 5 === 0 ? " leaf" : "");
      m.style.left = (Math.random() * 100).toFixed(1) + "%";
      m.style.animationDuration = (14 + Math.random() * 16).toFixed(1) + "s";
      m.style.animationDelay = (-Math.random() * 30).toFixed(1) + "s";
      m.style.setProperty("--dx", ((Math.random() - 0.5) * 160).toFixed(0) + "px");
      frag.appendChild(m);
    }
    motesBox.appendChild(frag);
  }

  /* ---------------------------------------------------------------
     4. Play / pause control
     --------------------------------------------------------------- */
  function updateMotion() {
    var shouldRun = heroVisible && !document.hidden && !reduceMotion.matches;
    document.getElementById("scene").classList.toggle("is-paused", !shouldRun);
    if (shouldRun) { startParallax(); scheduleBirds(); }
    else { stopParallax(); clearTimeout(birdTimer); }
  }

  if (!reduceMotion.matches) {
    buildMotes();
    launchFlock();
  }

  document.addEventListener("visibilitychange", updateMotion);
  if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", updateMotion);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      updateMotion();
    }, { threshold: 0 }).observe(hero);
  }
  updateMotion();

  /* ---------------------------------------------------------------
     4b. Reviews photo banner: pause its slow zoom when off-screen
     or when the tab is hidden.
     --------------------------------------------------------------- */
  var tgScene = document.getElementById("tg-scene");
  var tgVisible = true;

  function updateGarden() {
    if (tgScene) tgScene.classList.toggle("is-paused", !(tgVisible && !document.hidden));
  }
  if (tgScene && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      tgVisible = entries[0].isIntersecting;
      updateGarden();
    }, { threshold: 0 }).observe(tgScene);
  }
  document.addEventListener("visibilitychange", updateGarden);
  updateGarden();

  /* ---------------------------------------------------------------
     4c. Scroll story
     - reveal-on-scroll for headings, cards, photos, list items
     - stacked "pages": the section being covered sinks back
     - hero text drifts up and fades as you leave the banner
     - gold progress line in the header
     - menu highlights the section you're in
     --------------------------------------------------------------- */
  var motionOK = !reduceMotion.matches && "IntersectionObserver" in window;
  var progressBar = document.getElementById("scroll-progress");
  var pages = Array.prototype.slice.call(document.querySelectorAll(".page"));
  var pageWraps = pages.map(function (p) { return p.querySelector(".wrap"); });
  var heroContent = document.querySelector(".hero-content");

  /* [selector, direction, stagger siblings?] */
  var revealGroups = [
    [".trust-item", "up", true],
    [".section-head", "up", false],
    [".about-text", "left", false],
    [".about-card", "right", false],
    [".legacy-frame", "zoom", false],
    [".product", "up", true],
    [".brew-steps li", "up", true],
    [".sc-item", "zoom", true],
    [".t-card", "up", true],
    [".faq-list details", "up", true],
    [".contact-grid > div", "left", false],
    [".contact-list li", "right", true],
    [".pack-inner > *", "up", true],
    [".footer-inner > *", "up", true]
  ];

  if (motionOK) {
    root.classList.add("js-motion");
    revealGroups.forEach(function (g) {
      document.querySelectorAll(g[0]).forEach(function (node, i) {
        if (node.hasAttribute("data-reveal")) return;
        node.setAttribute("data-reveal", g[1]);
        if (g[2]) node.style.setProperty("--i", Math.min(i, 6));
      });
    });
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          revealIO.unobserve(e.target);   // reveal once, then leave it alone
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll("[data-reveal]").forEach(function (n) { revealIO.observe(n); });
  }

  var ticking = false;
  var lastP = pages.map(function () { return -1; });

  function updateScroll() {
    ticking = false;
    var vh = window.innerHeight;
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - vh;

    if (progressBar) {
      progressBar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ")";
    }
    if (!motionOK) return;

    /* Hero copy drifts up and fades while the banner scrolls away */
    var heroH = hero.offsetHeight;
    if (heroContent && y <= heroH) {
      heroContent.style.transform = "translate3d(0," + (y * 0.35).toFixed(1) + "px,0)";
      heroContent.style.opacity = Math.max(0, 1 - y / (heroH * 0.75)).toFixed(3);
    }

    /* Each page sinks back as the next page slides over it.
       p = 0 when the next page's top is at the bottom of the screen,
       p = 1 when it reaches the top. */
    for (var i = 0; i < pages.length - 1; i++) {
      var wrap = pageWraps[i];
      if (!wrap) continue;
      var top = pages[i + 1].getBoundingClientRect().top;
      var p = Math.min(1, Math.max(0, 1 - top / vh));
      p = Math.round(p * 200) / 200;
      if (p === lastP[i]) continue;
      lastP[i] = p;
      if (p === 0) {
        wrap.style.transform = "";
        wrap.style.opacity = "";
      } else {
        wrap.style.transform = "translate3d(0," + (p * 70).toFixed(1) + "px,0) scale(" + (1 - p * 0.07).toFixed(4) + ")";
        wrap.style.opacity = (1 - p * 0.55).toFixed(3);
      }
    }
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateScroll();

  /* Highlight the menu link for the section in the middle of the screen */
  if ("IntersectionObserver" in window) {
    var navLinks = {};
    document.querySelectorAll('.site-nav a[href^="#"]').forEach(function (a) {
      navLinks[a.getAttribute("href").slice(1)] = a;
    });
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        for (var k in navLinks) navLinks[k].classList.toggle("is-active", k === e.target.id);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) {
      if (navLinks[s.id]) navIO.observe(s);
    });
  }

  /* ---------------------------------------------------------------
     4d. Interaction layer
     --------------------------------------------------------------- */
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* Split headings into words so they can rise in one by one */
  if (motionOK) {
    document.querySelectorAll(".section-head h2, .about-text h2, .contact-grid h2").forEach(function (h2) {
      var words = h2.textContent.trim().split(/\s+/);
      h2.setAttribute("aria-label", h2.textContent.trim());
      h2.classList.add("split");
      h2.innerHTML = words.map(function (w, i) {
        return '<span class="w" aria-hidden="true"><span style="--wi:' + i + '">' + w + "</span></span>";
      }).join(" ");
    });
  }

  /* Ticker ribbons: JS-driven so speed and direction follow the scroll */
  var ribbons = Array.prototype.slice.call(document.querySelectorAll(".ribbon")).map(function (rb) {
    var track = rb.querySelector(".rb-track");
    var group = rb.querySelector(".rb-group");
    // repeat the group until the track is comfortably wider than the screen
    var copies = Math.max(2, Math.ceil((window.innerWidth * 2) / Math.max(1, group.offsetWidth)) + 1);
    for (var i = 1; i < copies; i++) track.appendChild(group.cloneNode(true));
    return { el: rb, track: track, w: group.offsetWidth, x: 0, base: parseFloat(rb.getAttribute("data-dir")) || 1, visible: false };
  });
  // re-measure once web fonts have loaded, so the loop wraps seamlessly
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      ribbons.forEach(function (r) { r.w = r.track.querySelector(".rb-group").offsetWidth; });
    });
  }
  var lastY = window.scrollY, boost = 0, scrollDir = 1, ribbonRaf = 0;

  function ribbonFrame() {
    var y = window.scrollY;
    var dy = y - lastY;
    lastY = y;
    if (dy !== 0) scrollDir = dy > 0 ? 1 : -1;
    boost = boost * 0.9 + Math.min(40, Math.abs(dy)) * 0.18;
    var any = false;
    ribbons.forEach(function (r) {
      if (!r.visible || !r.w) return;
      any = true;
      r.x -= (0.6 + boost) * r.base * scrollDir;
      if (r.x <= -r.w) r.x += r.w;
      if (r.x > 0) r.x -= r.w;
      r.track.style.transform = "translate3d(" + r.x.toFixed(2) + "px,0,0)";
    });
    ribbonRaf = any && !document.hidden ? requestAnimationFrame(ribbonFrame) : 0;
  }
  function kickRibbons() {
    if (!ribbonRaf && motionOK && !document.hidden) ribbonRaf = requestAnimationFrame(ribbonFrame);
  }
  if (motionOK && ribbons.length) {
    var rbIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        ribbons.forEach(function (r) { if (r.el === e.target) r.visible = e.isIntersecting; });
      });
      kickRibbons();
    });
    ribbons.forEach(function (r) { rbIO.observe(r.el); });
    document.addEventListener("visibilitychange", kickRibbons);
  }

  if (motionOK && finePointer) {
    /* 3D tilt + shine on cards */
    document.querySelectorAll(".product, .sc-item, .t-card, .about-card").forEach(function (card) {
      card.classList.add("tilt");
      var shine = document.createElement("span");
      shine.className = "tilt-shine";
      shine.setAttribute("aria-hidden", "true");
      card.appendChild(shine);
      var max = card.classList.contains("product") ? 5 : 8;   // degrees
      card.addEventListener("pointermove", function (e) {
        if (root.classList.contains("js-motion") && !card.classList.contains("is-in")) return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add("is-tilting");
        card.style.transition = "transform .15s ease-out, box-shadow .3s ease";
        card.style.transform = "perspective(900px) rotateX(" + (-py * max).toFixed(2) + "deg) rotateY(" + (px * max).toFixed(2) + "deg) translateZ(0)";
        shine.style.transform = "translate3d(" + (px * 50).toFixed(1) + "%," + (py * 50).toFixed(1) + "%,0)";
      });
      card.addEventListener("pointerleave", function () {
        card.classList.remove("is-tilting");
        card.style.transition = "transform .6s cubic-bezier(.2,.7,.2,1), box-shadow .3s ease";
        card.style.transform = "";
      });
    });

    /* Magnetic buttons */
    document.querySelectorAll(".btn").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        btn.classList.add("is-magnet");
        btn.style.transform = "translate3d(" + (dx * 0.22).toFixed(1) + "px," + (dy * 0.3).toFixed(1) + "px,0)";
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
        setTimeout(function () { btn.classList.remove("is-magnet"); }, 250);
      });
    });
  }

  /* ---------------------------------------------------------------
     4e. 30 Years banner: count up from 0 when it comes into view
     --------------------------------------------------------------- */
  document.querySelectorAll(".count[data-to]").forEach(function (el) {
    var to = parseInt(el.getAttribute("data-to"), 10) || 0;
    if (!motionOK) return;                       // reduced motion: keep the final number
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      var start = performance.now(), dur = 1800;
      el.textContent = "0";
      (function tick(now) {
        var t = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3);      // ease-out
        el.textContent = String(Math.round(eased * to));
        if (t < 1) requestAnimationFrame(tick);
      })(start);
    }, { threshold: 0.5 });
    io.observe(el);
  });

  /* ---------------------------------------------------------------
     5a. Mobile menu
     --------------------------------------------------------------- */
  var toggle = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
  });

  /* ---------------------------------------------------------------
     5b. Gallery lightbox (uses native <dialog>)
     --------------------------------------------------------------- */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lb-img");
  var lbCap = document.getElementById("lb-cap");

  document.querySelectorAll(".sc-media[data-full]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      lbImg.src = btn.getAttribute("data-full");
      lbImg.alt = btn.querySelector("img").alt;
      lbCap.textContent = btn.getAttribute("data-caption") || "";
      if (typeof lb.showModal === "function") lb.showModal();
      else window.open(lbImg.src, "_blank");
    });
  });
  document.getElementById("lb-close").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });

  /* 5b-2. Price list pop-up */
  var priceDlg = document.getElementById("price-dialog");
  var priceOpen = document.getElementById("price-open");
  if (priceDlg && priceOpen) {
    priceOpen.addEventListener("click", function () {
      if (typeof priceDlg.showModal === "function") priceDlg.showModal();
      else priceDlg.setAttribute("open", "");
    });
    document.getElementById("price-close").addEventListener("click", function () { priceDlg.close(); });
    priceDlg.addEventListener("click", function (e) { if (e.target === priceDlg) priceDlg.close(); }); // click outside
    priceDlg.addEventListener("close", function () { priceOpen.focus(); });
  }

  /* 5c. Gallery filters: All / Our Packs / Raw Tea */
  var filterBtns = document.querySelectorAll(".sc-filter");
  var scItems = document.querySelectorAll(".sc-item");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      scItems.forEach(function (it) {
        var show = f === "all" || it.getAttribute("data-cat") === f;
        it.hidden = !show;
        if (show) it.classList.add("is-in"); // re-shown items are always visible
      });
    });
  });

  /* 5d. Footer year */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
