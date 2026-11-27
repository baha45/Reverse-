/* Tafsir projection for Al-Hadid 57:20-21, scenes follow Tafsir al-Tabari.
   Flat cartoon style: thick ink outlines, flat fills, bouncy eases. No text, no sacred figures. */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var INK = "#1b1b1e";
  var P = {
    cream: "#f6e9c8", mustard: "#e9b44c", gold: "#d99a2b", teal: "#1f6f6b", deep: "#12343b",
    coral: "#e4572e", leaf: "#5fad56", leafD: "#3e8e5a", sky: "#bfe3e0", sand: "#f2d6a2",
    sandD: "#e3be7e", water: "#7cc6d6", brown: "#8a6b3f", white: "#fffdf5", night: "#0b2328",
  };
  // scene start times (seconds), matched to the recitation
  var T = { s1: 0, s2: 13.2, s3: 22.4, s4: 31.5, y: 36.0, h: 42.6, s7: 49.3, s8: 56.3, s9: 65.2, s10: 79.2, s11: 89.6, s12: 102.0, s13: 109.8, end: 117.9 };

  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function S(parent, tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }
  function G(parent, attrs) { return S(parent, "g", attrs || {}); }
  function rep(dur, cycle) { return Math.max(0, Math.ceil(dur / cycle) - 1); }
  var stage = document.getElementById("stage");
  function scene(id, bg) {
    var d = document.createElement("div"); d.className = "scene"; d.id = id; stage.appendChild(d);
    var svg = S(d, "svg", { viewBox: "0 0 1440 900", xmlns: NS });
    S(svg, "rect", { x: 0, y: 0, width: 1440, height: 900, fill: bg });
    return svg;
  }
  var gradN = 0;
  function glow(svg, cx, cy, r, color, op) {
    var id = "gl" + gradN++; var defs = S(svg, "defs", {}); var g = S(defs, "radialGradient", { id: id });
    S(g, "stop", { offset: "0", "stop-color": color, "stop-opacity": op == null ? 0.9 : op });
    S(g, "stop", { offset: "1", "stop-color": color, "stop-opacity": 0 });
    return S(svg, "circle", { cx: cx, cy: cy, r: r, fill: "url(#" + id + ")" });
  }
  function cloud(p, x, y, s, fill) {
    var g = G(p, { transform: "translate(" + x + " " + y + ") scale(" + s + ")" });
    S(g, "path", { class: "o", fill: fill || P.white, d: "M-110 30 a45 45 0 0 1 20 -85 a60 60 0 0 1 110 -20 a50 50 0 0 1 80 55 a35 35 0 0 1 -10 50 Z" });
    return g;
  }
  function sparkle(p, x, y, r, fill) {
    var o = G(p, { transform: "translate(" + x + " " + y + ")" }); var i = G(o);
    var q = r * 0.22;
    S(i, "path", { class: "o", "stroke-width": 4, fill: fill || P.white, d: "M0 " + -r + " L" + q + " " + -q + " L" + r + " 0 L" + q + " " + q + " L0 " + r + " L" + -q + " " + q + " L" + -r + " 0 L" + -q + " " + -q + " Z" });
    return i;
  }
  function tree(p, x, y, s, canopy) {
    var o = G(p, { transform: "translate(" + x + " " + y + ") scale(" + s + ")" }); var g = G(o);
    S(g, "rect", { class: "o", x: -13, y: -90, width: 26, height: 95, rx: 6, fill: P.brown });
    S(g, "circle", { class: "o", cx: -45, cy: -110, r: 42, fill: canopy || P.leafD });
    S(g, "circle", { class: "o", cx: 45, cy: -110, r: 42, fill: canopy || P.leafD });
    S(g, "circle", { class: "o", cx: 0, cy: -150, r: 62, fill: canopy || P.leafD });
    S(g, "circle", { class: "n", cx: -45, cy: -110, r: 38, fill: canopy || P.leafD });
    S(g, "circle", { class: "n", cx: 45, cy: -110, r: 38, fill: canopy || P.leafD });
    S(g, "circle", { class: "n", cx: -20, cy: -170, r: 16, fill: P.leaf });
    g._fruit = [];
    [[-48, -112], [38, -98], [6, -150], [-12, -108], [30, -160]].forEach(function (c) {
      g._fruit.push(S(g, "circle", { class: "o", "stroke-width": 4, cx: c[0], cy: c[1], r: 11, fill: P.coral }));
    });
    return g;
  }
  function person(p, x, y, s, color) {
    var g = G(G(p, { transform: "translate(" + x + " " + y + ") scale(" + s + ")" }));
    S(g, "path", { class: "o", fill: color, d: "M-30 0 Q-34 -62 0 -66 Q34 -62 30 0 Z" });
    S(g, "circle", { class: "o", cx: 0, cy: -92, r: 24, fill: P.cream });
    return g;
  }

  window.__timelines = window.__timelines || {};
  var tl = gsap.timeline({ paused: true });
  var order = [];
  function show(id, t) {
    order.push(id);
    tl.to("#" + id, { opacity: 1, duration: t === 0 ? 0.5 : 0.6, ease: "power2.inOut" }, t === 0 ? 0.1 : t - 0.3);
    if (order.length > 1) tl.set("#" + order[order.length - 2], { opacity: 0 }, t + 0.35);
  }

  /* ---------- 1. play and amusement ---------- */
  (function () {
    var s = scene("s1", P.sky), t0 = T.s1 + 0.2, D = T.s2 - T.s1;
    var sunO = G(s, { transform: "translate(1190 180)" }), sun = G(sunO), rays = G(sun);
    for (var i = 0; i < 12; i++) S(rays, "line", { class: "o", x1: 0, y1: -105, x2: 0, y2: -140, transform: "rotate(" + i * 30 + ")", stroke: INK });
    S(sun, "circle", { class: "o", r: 82, fill: P.mustard });
    var c1 = cloud(s, 250, 170, 1), c2 = cloud(s, 840, 110, 0.75);
    var hill1 = S(s, "path", { class: "o", fill: P.leaf, d: "M-10 650 Q360 520 760 630 T1450 600 V910 H-10 Z" });
    var hill2 = S(s, "path", { class: "o", fill: P.leafD, d: "M-10 740 Q400 660 800 740 T1450 720 V910 H-10 Z" });
    // kite
    var string = S(s, "path", { class: "o", "stroke-width": 4, fill: "none", d: "M500 380 Q380 560 250 760" });
    var kiteO = G(s, { transform: "translate(500 270)" }), kite = G(kiteO);
    S(kite, "path", { class: "o", "stroke-width": 5, fill: "none", d: "M0 110 q-30 40 0 80 q30 40 0 80" });
    S(kite, "path", { class: "o", fill: P.mustard, d: "M-22 150 l44 20 l-44 20 Z" });
    S(kite, "path", { class: "o", fill: P.cream, d: "M-22 230 l44 20 l-44 20 Z" });
    S(kite, "polygon", { class: "o", fill: P.coral, points: "0,-100 66,0 0,110 -66,0" });
    S(kite, "path", { class: "o", "stroke-width": 5, fill: "none", d: "M0 -100 V110 M-66 0 H66" });
    // pinwheel
    var pwO = G(s, { transform: "translate(770 740)" }), pw = G(pwO);
    S(pw, "line", { class: "o", "stroke-width": 12, x1: 0, y1: 0, x2: 0, y2: -190 });
    var blades = G(pw, { transform: "translate(0 -190)" }), bl = G(blades);
    [P.coral, P.mustard, P.teal, P.cream].forEach(function (c, i) { S(bl, "path", { class: "o", fill: c, d: "M0 0 L0 -95 L60 -50 Z", transform: "rotate(" + i * 90 + ")" }); });
    S(bl, "circle", { class: "o", r: 12, fill: P.white });
    // ball
    var shadow = S(s, "ellipse", { cx: 1080, cy: 792, rx: 70, ry: 14, fill: INK, opacity: 0.25 });
    var ballO = G(s, { transform: "translate(1080 730)" }), ball = G(ballO), spin = G(ball);
    S(spin, "circle", { class: "o", r: 60, fill: P.coral });
    S(spin, "path", { class: "o", fill: P.cream, d: "M-60 0 A60 60 0 0 1 60 0 A60 22 0 0 1 -60 0 Z" });
    S(spin, "circle", { class: "o", r: 60, fill: "none" });

    show("s1", 0);
    tl.from(hill1, { y: 260, duration: 0.9, ease: "power3.out" }, t0)
      .from(hill2, { y: 260, duration: 0.9, ease: "back.out(1.2)" }, t0 + 0.15)
      .from(sun, { scale: 0, duration: 0.8, ease: "back.out(1.8)" }, t0 + 0.3)
      .from([c1, c2], { opacity: 0, duration: 0.8, ease: "sine.out", stagger: 0.2 }, t0 + 0.4)
      .from(kiteO, { x: "-=520", y: "+=420", duration: 1.6, ease: "power2.out" }, t0 + 0.8)
      .from(string, { opacity: 0, duration: 0.6, ease: "power1.out" }, t0 + 2.0)
      .from(pw, { scale: 0, svgOrigin: "0 0", duration: 0.7, ease: "back.out(2)" }, t0 + 1.4)
      .from(ballO, { y: "-=900", duration: 1.2, ease: "bounce.out" }, t0 + 2.2)
      .from(shadow, { opacity: 0, duration: 0.4 }, t0 + 2.6);
    tl.to(rays, { rotation: 360, svgOrigin: "0 0", duration: D, ease: "none" }, 0);
    tl.to(c1, { x: "+=90", duration: D, ease: "none" }, 0).to(c2, { x: "-=70", duration: D, ease: "none" }, 0);
    tl.to(kite, { rotation: 9, y: -22, x: 18, svgOrigin: "0 0", duration: 1.5, ease: "sine.inOut", yoyo: true, repeat: rep(D - 2.5, 1.5) }, t0 + 2.4);
    tl.to(bl, { rotation: 360, svgOrigin: "0 0", duration: 1.1, ease: "none", repeat: rep(D - 2, 1.1) }, t0 + 2.0);
    tl.to(ball, { y: -250, duration: 0.55, ease: "power2.out", yoyo: true, repeat: rep(D - 3.6, 0.55) }, t0 + 3.5);
    tl.to(spin, { rotation: 360, svgOrigin: "0 0", duration: 2.2, ease: "none", repeat: rep(D - 3.6, 2.2) }, t0 + 3.5);
    tl.to(shadow, { scaleX: 0.55, opacity: 0.12, svgOrigin: "1080 792", duration: 0.55, ease: "power2.out", yoyo: true, repeat: rep(D - 3.6, 0.55) }, t0 + 3.5);
  })();

  /* ---------- 2. adornment and boasting ---------- */
  (function () {
    var s = scene("s2", P.deep), t0 = T.s2, D = T.s3 - T.s2;
    glow(s, 380, 420, 420, P.teal, 0.7);
    // necklace
    var neck = G(s);
    S(neck, "path", { class: "o", "stroke-width": 5, fill: "none", d: "M150 150 Q380 380 610 150" });
    var beads = [];
    for (var i = 0; i <= 10; i++) { var u = i / 10, x = 150 + 460 * u, y = 150 + 230 * 2 * u * (1 - u) * 1.0; y = (1 - u) * (1 - u) * 150 + 2 * u * (1 - u) * 380 + u * u * 150; beads.push(S(neck, "circle", { class: "o", "stroke-width": 5, cx: x, cy: y, r: i === 5 ? 0 : 17, fill: P.mustard })); }
    var pend = S(neck, "path", { class: "o", fill: P.coral, d: "M380 250 l34 44 l-34 60 l-34 -60 Z" });
    // gem
    var gemO = G(s, { transform: "translate(390 560)" }), gem = G(gemO);
    S(gem, "path", { class: "o", fill: P.water, d: "M-130 -50 L-80 -120 L80 -120 L130 -50 L0 120 Z" });
    S(gem, "path", { class: "o", "stroke-width": 5, fill: P.white, opacity: 0.55, d: "M-80 -120 L-40 -50 L0 -120 Z" });
    S(gem, "path", { class: "o", "stroke-width": 5, fill: "none", d: "M-130 -50 H130 M-40 -50 L0 120 L40 -50 L80 -120 M-40 -50 L-80 -120 M40 -50 L0 -120" });
    // ring
    var ringO = G(s, { transform: "translate(170 660)" }), ring = G(ringO);
    S(ring, "circle", { r: 62, fill: "none", stroke: INK, "stroke-width": 40 });
    S(ring, "circle", { r: 62, fill: "none", stroke: P.mustard, "stroke-width": 26 });
    S(ring, "path", { class: "o", fill: P.coral, d: "M-28 -82 L0 -118 L28 -82 L0 -58 Z" });
    var sp = [[250, 420, 30], [560, 470, 36], [470, 700, 26], [90, 520, 22], [620, 300, 24], [300, 250, 20]].map(function (a) { return sparkle(s, a[0], a[1], a[2], P.cream); });
    // towers that outgrow each other
    function tower(x, w, h, fill, flag) {
      var o = G(s, { transform: "translate(" + x + " 790)" }), g = G(o);
      S(g, "rect", { class: "o", x: -w / 2, y: -h, width: w, height: h + 40, fill: fill });
      for (var r = 0; r < Math.floor(h / 90); r++) for (var c = 0; c < 2; c++) S(g, "rect", { class: "o", "stroke-width": 5, x: -w / 2 + 28 + c * (w - 56 - 40), y: -h + 40 + r * 90, width: 40, height: 50, rx: 6, fill: P.mustard });
      S(g, "path", { class: "o", fill: fill, d: "M" + (-w / 2 - 14) + " " + -h + " H" + (w / 2 + 14) + " L0 " + (-h - 70) + " Z" });
      S(g, "line", { class: "o", x1: 0, y1: -h - 70, x2: 0, y2: -h - 150 });
      S(g, "path", { class: "o", fill: flag, d: "M0 " + (-h - 150) + " l60 22 l-60 22 Z" });
      return { g: g, h: h };
    }
    var A = tower(900, 190, 560, P.cream, P.coral), B = tower(1190, 190, 600, P.coral, P.mustard);
    S(s, "rect", { x: 0, y: 790, width: 1440, height: 110, fill: P.night });
    S(s, "line", { class: "o", x1: 0, y1: 790, x2: 1440, y2: 790 });

    show("s2", t0);
    gsap.set([A.g, B.g], { y: 760 });
    tl.from(neck, { y: -420, duration: 0.9, ease: "bounce.out" }, t0 + 0.2)
      .from(gem, { scale: 0, rotation: -40, svgOrigin: "0 0", duration: 0.8, ease: "back.out(1.7)" }, t0 + 0.7)
      .from(ring, { x: -360, rotation: -360, svgOrigin: "0 0", duration: 1.0, ease: "power3.out" }, t0 + 1.1)
      .from(sp, { scale: 0, svgOrigin: "0 0", duration: 0.5, ease: "back.out(3)", stagger: 0.15 }, t0 + 1.5);
    sp.forEach(function (e, i) { tl.to(e, { scale: 0.35, rotation: 45, svgOrigin: "0 0", duration: 0.5 + i * 0.07, ease: "sine.inOut", yoyo: true, repeat: rep(D - 2.6, 0.5 + i * 0.07) }, t0 + 2.6 + i * 0.1); });
    tl.to(gem, { y: -16, duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: rep(D - 1.6, 1.2) }, t0 + 1.6);
    tl.to(pend, { rotation: 10, svgOrigin: "380 250", duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: rep(D - 1.2, 0.9) }, t0 + 1.2);
    // boasting: each tower pushes above the other
    var steps = [[A, 0.62, 3.3], [B, 0.5, 4.0], [A, 0.36, 4.8], [B, 0.24, 5.6], [A, 0.1, 6.4], [B, 0, 7.2]];
    steps.forEach(function (st) { tl.to(st[0].g, { y: 760 * st[1], duration: 0.65, ease: "back.out(1.6)" }, t0 + st[2]); });
  })();

  /* ---------- 3. rivalry in wealth and children ---------- */
  (function () {
    var s = scene("s3", P.cream), t0 = T.s3, D = T.s4 - T.s3;
    glow(s, 520, 500, 520, P.mustard, 0.45);
    S(s, "rect", { x: 0, y: 770, width: 1440, height: 130, fill: P.sandD });
    S(s, "line", { class: "o", x1: 0, y1: 770, x2: 1440, y2: 770 });
    var coins = [], counts = [3, 5, 8, 11, 15], k = 0;
    counts.forEach(function (n, c) {
      var x = 140 + c * 160;
      for (var i = 0; i < n; i++) {
        var y = 750 - i * 30, g = G(G(s, { transform: "translate(" + x + " " + y + ")" }));
        S(g, "path", { class: "o", "stroke-width": 5, fill: P.gold, d: "M-62 0 V22 A62 20 0 0 0 62 22 V0 Z" });
        S(g, "ellipse", { class: "o", "stroke-width": 5, cx: 0, cy: 0, rx: 62, ry: 20, fill: P.mustard });
        S(g, "ellipse", { cx: 0, cy: 0, rx: 34, ry: 9, fill: "none", stroke: P.gold, "stroke-width": 4 });
        coins.push({ g: g, order: i * 5 + c }); k++;
      }
    });
    coins.sort(function (a, b) { return a.order - b.order; });
    var people = [], cols = [P.teal, P.coral, P.leafD];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) people.push(person(s, 1000 + c * 110 + (r % 2) * 30, 520 + r * 120, 0.95 + r * 0.12, cols[(r + c) % 3]));
    var sp = [[140, 600, 26], [460, 430, 30], [780, 250, 34], [620, 330, 22]].map(function (a) { return sparkle(s, a[0], a[1], a[2], P.white); });

    show("s3", t0);
    tl.from(coins.map(function (c) { return c.g; }), { y: -900, duration: 0.55, ease: "bounce.out", stagger: 0.1 }, t0 + 0.3);
    tl.from(people, { scale: 0, svgOrigin: "0 0", duration: 0.45, ease: "back.out(2.4)", stagger: 0.32 }, t0 + 3.4);
    tl.from(sp, { scale: 0, svgOrigin: "0 0", duration: 0.4, ease: "back.out(3)", stagger: 0.5 }, t0 + 2.0);
    sp.forEach(function (e, i) { tl.to(e, { scale: 0.4, rotation: 45, svgOrigin: "0 0", duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: rep(D - 4.2, 0.6) }, t0 + 4.0 + i * 0.12); });
    people.forEach(function (p, i) { tl.to(p, { y: -14, duration: 0.4, ease: "power1.out", yoyo: true, repeat: 1 }, t0 + 7.6 + (i % 4) * 0.12); });
  })();

  /* ---------- 4-6. rain and growth, then yellow, then broken stubble ---------- */
  (function () {
    var s = scene("s4", P.sky), t0 = T.s4, r = rng(7);
    var tint = S(s, "rect", { x: 0, y: 0, width: 1440, height: 900, fill: "#f0b040", opacity: 0 });
    var grey = S(s, "rect", { x: 0, y: 0, width: 1440, height: 900, fill: "#8d7f6d", opacity: 0 });
    var sunO = G(s, { transform: "translate(1180 190)" }), sun = G(sunO), rays = G(sun);
    for (var i = 0; i < 12; i++) S(rays, "line", { class: "o", x1: 0, y1: -120, x2: 0, y2: -165, transform: "rotate(" + i * 30 + ")" });
    S(sun, "circle", { class: "o", r: 96, fill: P.mustard });
    var rain = [];
    for (i = 0; i < 46; i++) rain.push(S(s, "line", { class: "o", "stroke-width": 6, stroke: "#3d8fa6", x1: 80 + r() * 1280, y1: 190, x2: 60 + r() * 1280, y2: 240, opacity: 0 }));
    rain.forEach(function (l) { l.setAttribute("x2", parseFloat(l.getAttribute("x1")) - 14); });
    var clouds = G(s);
    cloud(clouds, 300, 170, 1.5, "#9fb4bd"); cloud(clouds, 760, 130, 1.7, "#8aa3ad"); cloud(clouds, 1180, 180, 1.4, "#9fb4bd");
    S(s, "rect", { x: 0, y: 700, width: 1440, height: 200, fill: P.brown });
    S(s, "line", { class: "o", x1: 0, y1: 700, x2: 1440, y2: 700 });
    for (i = 0; i < 14; i++) S(s, "path", { class: "o", "stroke-width": 5, fill: "none", d: "M" + (40 + i * 104) + " " + (760 + (i % 3) * 36) + " q20 -14 40 0" });
    var plants = [], leaves = [], stems = [];
    for (i = 0; i < 9; i++) {
      var x = 130 + i * 148, h = 210 + r() * 110, o = G(s, { transform: "translate(" + x + " 704)" }), g = G(o), lean = (r() - 0.5) * 40;
      var d = "M0 0 Q" + lean + " " + -h / 2 + " 0 " + -h;
      S(g, "path", { fill: "none", stroke: INK, "stroke-width": 24, "stroke-linecap": "round", d: d });
      stems.push(S(g, "path", { fill: "none", stroke: P.leafD, "stroke-width": 11, "stroke-linecap": "round", d: d }));
      for (var j = 0; j < 4; j++) {
        var ly = -h * (0.28 + j * 0.2), side = j % 2 ? 1 : -1;
        leaves.push(S(g, "path", { class: "o", "stroke-width": 6, fill: P.leaf, d: "M0 0 Q" + side * 50 + " -46 " + side * 96 + " -18 Q" + side * 52 + " 14 0 0 Z", transform: "translate(" + lean * 0.3 + " " + ly + ")" }));
      }
      leaves.push(S(g, "path", { class: "o", "stroke-width": 6, fill: P.leaf, d: "M0 " + (-h + 10) + " q-34 -40 0 -86 q34 46 0 86 Z" }));
      plants.push({ g: g, dir: r() > 0.5 ? 1 : -1, amt: r() });
    }
    var straw = [];
    for (i = 0; i < 34; i++) { var sx = 80 + r() * 1200, sy = 600 + r() * 110, a = r() * 180; straw.push(S(s, "line", { class: "o", "stroke-width": 6, stroke: "#7a5c33", x1: sx, y1: sy, x2: sx + 34 * Math.cos(a), y2: sy + 34 * Math.sin(a), opacity: 0 })); }

    show("s4", t0);
    gsap.set(sunO, { y: -420 });
    // rain brings the plants up
    tl.from(clouds, { y: -340, duration: 0.8, ease: "power3.out" }, t0 + 0.1);
    rain.forEach(function (l, i) {
      var st = t0 + 0.5 + (i % 12) * 0.07, cyc = 0.5, n = Math.floor((T.y - 0.2 - st) / cyc);
      tl.fromTo(l, { y: 0, opacity: 0.95 }, { y: 470, opacity: 0.95, duration: cyc, ease: "none", repeat: Math.max(0, n - 1) }, st);
      tl.set(l, { opacity: 0 }, st + Math.max(1, n) * cyc);
    });
    tl.from(plants.map(function (p) { return p.g; }), { scale: 0, svgOrigin: "0 0", duration: 1.5, ease: "back.out(1.5)", stagger: 0.16 }, t0 + 0.9);
    plants.forEach(function (p, i) { tl.to(p.g, { rotation: 3 * p.dir, svgOrigin: "0 0", duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: 1 }, t0 + 2.8 + (i % 3) * 0.1); });
    // it dries and turns yellow
    tl.to(clouds, { y: -380, duration: 1.0, ease: "power2.in" }, T.y - 0.1);
    tl.to(sunO, { y: 0, duration: 1.2, ease: "back.out(1.3)" }, T.y + 0.3);
    tl.to(rays, { rotation: 180, svgOrigin: "0 0", duration: T.s7 - T.y, ease: "none" }, T.y);
    tl.to(tint, { opacity: 0.3, duration: 3, ease: "sine.inOut" }, T.y + 0.6);
    tl.to(leaves, { fill: "#e3c24a", duration: 3.2, ease: "power1.inOut", stagger: { each: 0.02, from: "random" } }, T.y + 1.0);
    tl.to(stems, { stroke: "#c9a53b", duration: 3.2, ease: "power1.inOut" }, T.y + 1.4);
    plants.forEach(function (p) { tl.to(p.g, { rotation: (9 + p.amt * 10) * p.dir, svgOrigin: "0 0", duration: 3.4, ease: "power2.inOut" }, T.y + 1.6); });
    // it becomes broken, crumbling stubble
    tl.to(leaves, { fill: "#8a6b3f", duration: 1.4, ease: "power1.in" }, T.h);
    tl.to(stems, { stroke: "#7a5c33", duration: 1.4, ease: "power1.in" }, T.h);
    tl.to(grey, { opacity: 0.32, duration: 2.5, ease: "sine.inOut" }, T.h + 0.2);
    plants.forEach(function (p, i) { tl.to(p.g, { rotation: (58 + p.amt * 28) * p.dir, scaleY: 0.42, svgOrigin: "0 0", duration: 0.9, ease: "bounce.out" }, T.h + 1.0 + i * 0.14); });
    straw.forEach(function (l, i) {
      var st = T.h + 1.8 + (i % 17) * 0.13;
      tl.set(l, { opacity: 1 }, st);
      tl.to(l, { x: 500 + (i % 5) * 120, y: -60 - (i % 4) * 50, rotation: 220, transformOrigin: "50% 50%", opacity: 0, duration: 2.6, ease: "power1.in" }, st + 0.5);
    });
  })();

  /* ---------- 7. severe punishment in the Hereafter ---------- */
  (function () {
    var s = scene("s7", "#2a0f12"), t0 = T.s7, D = T.s8 - T.s7, r = rng(21);
    var gl = glow(s, 720, 900, 900, P.coral, 0.75);
    var flames = [];
    function flame(x, sc, fill, inner) {
      var o = G(s, { transform: "translate(" + x + " 910) scale(" + sc + ")" }), g = G(o);
      S(g, "path", { class: "o", fill: fill, d: "M-150 0 C-210 -200 -60 -260 -70 -470 C40 -360 60 -300 50 -230 C110 -280 120 -340 110 -390 C210 -260 210 -120 150 0 Z" });
      S(g, "path", { class: "o", "stroke-width": 5, fill: inner, d: "M-80 0 C-110 -110 -20 -150 -20 -260 C50 -190 100 -110 70 0 Z" });
      flames.push(g); return g;
    }
    flame(120, 1.0, "#b8321a", P.coral); flame(480, 1.35, "#b8321a", P.coral); flame(900, 1.2, "#b8321a", P.coral); flame(1300, 1.1, "#b8321a", P.coral);
    flame(290, 1.05, P.coral, "#f08a3c"); flame(700, 1.5, P.coral, "#f08a3c"); flame(1110, 1.25, P.coral, "#f08a3c");
    flame(500, 0.8, "#f08a3c", P.mustard); flame(930, 0.9, "#f08a3c", P.mustard); flame(60, 0.7, "#f08a3c", P.mustard); flame(1400, 0.75, "#f08a3c", P.mustard);
    var embers = [];
    for (var i = 0; i < 34; i++) embers.push(S(s, "circle", { class: "o", "stroke-width": 3, cx: 60 + r() * 1320, cy: 860, r: 5 + r() * 7, fill: P.mustard, opacity: 0 }));
    S(s, "path", { class: "o", fill: "#160708", d: "M-10 910 V800 L120 740 L230 820 L380 770 L520 850 L700 800 L880 860 L1040 780 L1200 840 L1330 760 L1450 820 V910 Z" });

    show("s7", t0);
    tl.from(gl, { opacity: 0, duration: 1.0, ease: "power2.out" }, t0);
    tl.from(flames, { scaleY: 0, svgOrigin: "0 0", duration: 0.9, ease: "back.out(1.4)", stagger: 0.09 }, t0 + 0.15);
    flames.forEach(function (f, i) {
      var c = 0.34 + (i % 4) * 0.07;
      tl.to(f, { scaleY: 1.14 - (i % 3) * 0.03, skewX: (i % 2 ? 5 : -5), svgOrigin: "0 0", duration: c, ease: "sine.inOut", yoyo: true, repeat: rep(D - 1.4, c) }, t0 + 1.4 + (i % 5) * 0.06);
    });
    embers.forEach(function (e, i) {
      var st = t0 + 0.8 + (i % 11) * 0.28, c = 2.0 + (i % 4) * 0.4;
      tl.fromTo(e, { y: 0, x: 0, opacity: 1 }, { y: -760 - (i % 5) * 30, x: (i % 2 ? 60 : -60), opacity: 0, duration: c, ease: "power1.out", repeat: rep(T.s8 - st, c) }, st);
    });
    tl.to(gl, { scale: 1.12, svgOrigin: "720 900", duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: rep(D - 1, 0.7) }, t0 + 1);
  })();

  /* ---------- 8. forgiveness and good pleasure for the people of faith ---------- */
  (function () {
    var s = scene("s8", "#e6f4e1"), t0 = T.s8, D = T.s9 - T.s8;
    glow(s, 720, 650, 760, P.mustard, 0.6);
    var rays = G(s);
    for (var i = -5; i <= 5; i++) S(rays, "path", { fill: P.white, opacity: 0.6, d: "M720 650 L" + (720 + Math.tan(((i * 17 - 5.5) * Math.PI) / 180) * 1100) + " -450 L" + (720 + Math.tan(((i * 17 + 5.5) * Math.PI) / 180) * 1100) + " -450 Z" });
    var sunO = G(s, { transform: "translate(720 650)" }), sun = S(G(sunO), "circle", { class: "o", r: 150, fill: P.mustard });
    var cl = cloud(s, 470, 300, 1.7), cr = cloud(s, 990, 260, 1.9);
    var h1 = S(s, "path", { class: "o", fill: P.leaf, d: "M-10 650 Q300 560 640 640 T1450 620 V910 H-10 Z" });
    var h2 = S(s, "path", { class: "o", fill: P.leafD, d: "M-10 760 Q380 680 760 760 T1450 730 V910 H-10 Z" });
    var flowers = [], fr = rng(5);
    for (i = 0; i < 16; i++) {
      var g = G(G(s, { transform: "translate(" + (70 + i * 88 + fr() * 30) + " " + (690 + fr() * 170) + ")" }));
      S(g, "line", { class: "o", "stroke-width": 5, x1: 0, y1: 0, x2: 0, y2: 38 });
      for (var p = 0; p < 5; p++) S(g, "circle", { class: "o", "stroke-width": 4, cx: 15 * Math.cos(p * 1.2566), cy: 15 * Math.sin(p * 1.2566), r: 11, fill: i % 2 ? P.white : P.coral });
      S(g, "circle", { class: "o", "stroke-width": 4, r: 8, fill: P.mustard });
      flowers.push(g);
    }
    var birds = [[260, 200], [1150, 150], [820, 120]].map(function (b) { return S(G(s, { transform: "translate(" + b[0] + " " + b[1] + ")" }), "path", { class: "o", "stroke-width": 6, fill: "none", d: "M-34 0 q17 -22 34 0 q17 -22 34 0" }); });

    show("s8", t0);
    tl.from(sun, { y: 260, duration: 2.2, ease: "power2.out" }, t0 + 0.1)
      .from(rays, { opacity: 0, scale: 0.4, svgOrigin: "720 650", duration: 2.0, ease: "power3.out" }, t0 + 0.5)
      .to(cl, { x: "-=330", duration: 3.2, ease: "power2.inOut" }, t0 + 0.4)
      .to(cr, { x: "+=330", duration: 3.2, ease: "power2.inOut" }, t0 + 0.4)
      .from(h1, { y: 200, duration: 0.9, ease: "power3.out" }, t0)
      .from(h2, { y: 200, duration: 0.9, ease: "back.out(1.2)" }, t0 + 0.1)
      .from(flowers, { scale: 0, svgOrigin: "0 0", duration: 0.5, ease: "back.out(2.6)", stagger: { each: 0.16, from: "center" } }, t0 + 1.8)
      .from(birds, { opacity: 0, x: -200, duration: 1.4, ease: "sine.out", stagger: 0.4 }, t0 + 2.2);
    tl.to(rays, { rotation: 7, svgOrigin: "720 650", duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: rep(D - 2.6, 2.4) }, t0 + 2.6);
    birds.forEach(function (b, i) { tl.to(b, { x: 220, y: -40, duration: D - 3.6 - i * 0.4, ease: "none" }, t0 + 3.6 + i * 0.4); });
    flowers.forEach(function (f, i) { tl.to(f, { rotation: i % 2 ? 9 : -9, svgOrigin: "0 38", duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: rep(D - 5, 1.1) }, t0 + 5 + (i % 4) * 0.1); });
  })();

  /* ---------- 9. the life of this world is only the enjoyment of delusion ---------- */
  (function () {
    var s = scene("s9", P.cream), t0 = T.s9, D = T.s10 - T.s9, r = rng(11);
    var sun = S(s, "circle", { class: "o", cx: 1160, cy: 190, r: 80, fill: P.mustard });
    S(s, "path", { class: "o", fill: P.sand, d: "M-10 600 Q260 500 560 590 T1100 560 T1450 600 V910 H-10 Z" });
    S(s, "path", { class: "o", fill: P.sandD, d: "M-10 740 Q340 640 720 730 T1450 700 V910 H-10 Z" });
    var twig = S(s, "path", { class: "o", "stroke-width": 8, fill: "none", stroke: "#7a5c33", d: "M690 730 q14 -50 34 -86 M708 690 q26 -8 44 -30 M700 706 q-24 -10 -36 -32", opacity: 0 });
    var gl = glow(s, 720, 610, 420, P.mustard, 0.8);
    var treO = G(s, { transform: "translate(720 740)" }), tre = G(treO);
    var pile = [[-190, 0], [-70, 0], [50, 0], [170, 0], [-130, -34], [-10, -34], [110, -34], [-70, -68], [50, -68], [-10, -102]];
    pile.forEach(function (c) {
      S(tre, "path", { class: "o", "stroke-width": 5, fill: P.gold, d: "M" + (c[0] - 62) + " " + c[1] + " v22 a62 20 0 0 0 124 0 v-22 Z" });
      S(tre, "ellipse", { class: "o", "stroke-width": 5, cx: c[0], cy: c[1], rx: 62, ry: 20, fill: P.mustard });
    });
    S(tre, "path", { class: "o", fill: P.water, d: "M-70 -180 L-40 -222 L40 -222 L70 -180 L0 -112 Z" });
    S(tre, "path", { class: "o", "stroke-width": 5, fill: "none", d: "M-70 -180 H70 M-24 -180 L0 -112 L24 -180" });
    S(tre, "path", { class: "o", fill: P.mustard, d: "M186 -20 h44 v-50 h-44 Z M166 -12 h84 v14 h-84 Z" });
    S(tre, "path", { class: "o", fill: P.coral, d: "M146 -150 h124 q0 76 -62 84 q-62 -8 -62 -84 Z" });
    S(tre, "path", { class: "o", "stroke-width": 6, fill: "none", stroke: INK, d: "M-250 -40 q40 -110 110 -70" });
    for (var i = 0; i < 6; i++) S(tre, "circle", { class: "o", "stroke-width": 4, cx: -250 + i * 22, cy: -40 - Math.sin((i / 5) * 2.2) * 82, r: 12, fill: P.cream });
    var sp = [[520, 470, 34], [900, 500, 30], [730, 400, 40], [610, 620, 24], [860, 640, 22]].map(function (a) { return sparkle(s, a[0], a[1], a[2], P.white); });
    var dust = [];
    for (i = 0; i < 60; i++) dust.push(S(s, "circle", { cx: 520 + r() * 400, cy: 520 + r() * 220, r: 5 + r() * 9, fill: i % 3 ? P.mustard : P.sandD, stroke: INK, "stroke-width": 3, opacity: 0 }));
    var wind = [];
    for (i = 0; i < 5; i++) wind.push(S(s, "path", { class: "o", "stroke-width": 6, fill: "none", stroke: P.white, d: "M-420 " + (380 + i * 80) + " h260 q50 0 50 -34 q0 -30 -30 -30", opacity: 0 }));

    var vanish = t0 + 7.3;
    show("s9", t0);
    tl.from(tre, { y: 60, scale: 0.6, opacity: 0, svgOrigin: "0 0", duration: 1.0, ease: "back.out(1.6)" }, t0 + 0.2)
      .from(gl, { opacity: 0, duration: 1.2, ease: "sine.out" }, t0 + 0.3)
      .from(sp, { scale: 0, svgOrigin: "0 0", duration: 0.45, ease: "back.out(3)", stagger: 0.18 }, t0 + 0.9)
      .from(sun, { y: -300, duration: 1.0, ease: "power3.out" }, t0 + 0.1);
    sp.forEach(function (e, i) { tl.to(e, { scale: 0.3, rotation: 45, svgOrigin: "0 0", duration: 0.5 + i * 0.06, ease: "sine.inOut", yoyo: true, repeat: rep(vanish - t0 - 2.2, 0.5 + i * 0.06) }, t0 + 2.2); });
    tl.to(gl, { scale: 1.15, svgOrigin: "720 610", duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: rep(vanish - t0 - 1.6, 0.9) }, t0 + 1.6);
    // the mirage wavers, then it is gone
    tl.to(tre, { skewX: 5, svgOrigin: "0 0", duration: 0.22, ease: "sine.inOut", yoyo: true, repeat: 7 }, vanish - 1.8);
    tl.to(tre, { opacity: 0, scale: 0.88, svgOrigin: "0 0", duration: 1.6, ease: "power2.in" }, vanish);
    tl.to(sp, { opacity: 0, duration: 0.5 }, vanish + 0.2);
    tl.to(gl, { opacity: 0, duration: 1.6, ease: "power2.in" }, vanish);
    dust.forEach(function (d, i) {
      var st = vanish + (i % 20) * 0.07;
      tl.set(d, { opacity: 0.95 }, st);
      tl.to(d, { x: 420 + (i % 7) * 90, y: -90 - (i % 5) * 44, opacity: 0, duration: 2.4 + (i % 3) * 0.4, ease: "power1.in" }, st + 0.1);
    });
    tl.to(twig, { opacity: 1, duration: 0.8, ease: "sine.out" }, vanish + 1.4);
    wind.forEach(function (w, i) {
      var st = vanish + 1.0 + i * 0.5, c = 2.2;
      tl.fromTo(w, { x: 0, opacity: 0.9 }, { x: 2100, opacity: 0.9, duration: c, ease: "power1.inOut", repeat: rep(T.s10 - st, c) }, st);
    });
    tl.to(twig, { rotation: 8, svgOrigin: "690 730", duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: rep(T.s10 - vanish - 2.4, 0.5) }, vanish + 2.4);
  })();

  /* ---------- 10. race toward forgiveness from your Lord ---------- */
  (function () {
    var s = scene("s10", P.deep), t0 = T.s10, D = T.s11 - T.s10, r = rng(3);
    var stars = [];
    for (var i = 0; i < 40; i++) stars.push(S(s, "circle", { cx: r() * 1440, cy: r() * 520, r: 2 + r() * 3.5, fill: P.cream }));
    var g1 = glow(s, 1300, 600, 620, P.mustard, 0.95), g2 = glow(s, 1300, 600, 300, P.white, 0.9);
    S(s, "path", { class: "o", fill: "#17454b", d: "M-10 640 Q300 560 620 640 T1450 590 V910 H-10 Z" });
    S(s, "rect", { x: 0, y: 730, width: 1440, height: 170, fill: P.night });
    S(s, "line", { class: "o", x1: 0, y1: 730, x2: 1440, y2: 730 });
    var dashes = G(s);
    for (i = 0; i < 16; i++) S(dashes, "rect", { class: "o", "stroke-width": 4, x: i * 180, y: 800, width: 90, height: 16, rx: 8, fill: P.cream });
    function runner(color, sc) {
      var o = G(s), g = G(o, { transform: "translate(0 730) scale(" + sc + ")" }), bob = G(g);
      var legs = [0, 1].map(function () { return S(bob, "path", { class: "o", "stroke-width": 20, fill: "none", stroke: INK, d: "M0 -92 L0 -6" }); });
      var arms = [0, 1].map(function () { return S(bob, "path", { class: "o", "stroke-width": 16, fill: "none", stroke: INK, d: "M8 -170 L8 -112" }); });
      S(bob, "path", { class: "o", fill: color, d: "M-28 -86 Q-36 -180 6 -196 Q48 -184 32 -86 Z", transform: "rotate(12 0 -90)" });
      S(bob, "circle", { class: "o", cx: 34, cy: -228, r: 30, fill: P.cream });
      return { o: o, bob: bob, legs: legs, arms: arms };
    }
    var R = [runner(P.coral, 0.92), runner(P.cream, 1.0), runner(P.mustard, 1.08)];
    var lines = [];
    for (i = 0; i < 9; i++) lines.push(S(s, "line", { class: "o", "stroke-width": 6, stroke: P.cream, x1: -260, y1: 480 + i * 30, x2: -60, y2: 480 + i * 30, opacity: 0.7 }));

    show("s10", t0);
    tl.from([g1, g2], { opacity: 0, scale: 0.5, svgOrigin: "1300 600", duration: 1.4, ease: "power3.out", stagger: 0.2 }, t0 + 0.1);
    tl.to(g1, { scale: 1.18, svgOrigin: "1300 600", duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: rep(D - 1.8, 1.1) }, t0 + 1.8);
    stars.forEach(function (st, i) { tl.to(st, { opacity: 0.25, duration: 0.6 + (i % 5) * 0.15, ease: "sine.inOut", yoyo: true, repeat: rep(D, 0.6 + (i % 5) * 0.15) }, t0 + (i % 7) * 0.1); });
    tl.to(dashes, { x: -720, duration: D, ease: "none" }, t0);
    var starts = [-160, -380, -620], ends = [820, 1000, 700], lead = [0.3, 0.7, 1.1];
    R.forEach(function (ru, i) {
      gsap.set(ru.o, { x: starts[i] });
      tl.to(ru.o, { x: ends[i] - 280, duration: 3.4, ease: "power2.out" }, t0 + lead[i]);
      tl.to(ru.o, { x: ends[i], duration: D - 3.4 - lead[i], ease: "sine.inOut" }, t0 + lead[i] + 3.4);
      var c = 0.24 + i * 0.02, n = rep(D, c);
      tl.fromTo(ru.legs[0], { rotation: -38, svgOrigin: "0 -92" }, { rotation: 38, svgOrigin: "0 -92", duration: c, ease: "sine.inOut", yoyo: true, repeat: n }, t0);
      tl.fromTo(ru.legs[1], { rotation: 38, svgOrigin: "0 -92" }, { rotation: -38, svgOrigin: "0 -92", duration: c, ease: "sine.inOut", yoyo: true, repeat: n }, t0);
      tl.fromTo(ru.arms[0], { rotation: 50, svgOrigin: "8 -170" }, { rotation: -50, svgOrigin: "8 -170", duration: c, ease: "sine.inOut", yoyo: true, repeat: n }, t0);
      tl.fromTo(ru.arms[1], { rotation: -50, svgOrigin: "8 -170" }, { rotation: 50, svgOrigin: "8 -170", duration: c, ease: "sine.inOut", yoyo: true, repeat: n }, t0);
      tl.to(ru.bob, { y: -16, duration: c / 2, ease: "power1.out", yoyo: true, repeat: rep(D, c / 2) }, t0);
    });
    lines.forEach(function (l, i) {
      var st = t0 + 0.6 + i * 0.37, c = 1.1;
      tl.fromTo(l, { x: 1700 }, { x: -200, duration: c, ease: "none", repeat: rep(T.s11 - st, c) }, st);
    });
  })();

  /* ---------- shared garden ---------- */
  function garden(s, opts) {
    var w = G(s), r = rng(opts.seed || 1), i;
    S(w, "rect", { x: -1500, y: -1500, width: 4440, height: 3300, fill: P.sky });
    var sun = glow(w, 720, 250, 620, P.white, 0.9);
    var clouds = [cloud(w, 200, 140, 0.9), cloud(w, 1220, 110, 1.0), cloud(w, 700, 70, 0.7), cloud(w, -500, 60, 1.3), cloud(w, 1950, 90, 1.3)];
    S(w, "path", { class: "o", "stroke-width": 5, fill: "#a9d99a", d: "M-1500 520 Q-900 440 -300 500 T720 470 T1740 500 T2940 480 V1900 H-1500 Z" });
    S(w, "path", { class: "o", "stroke-width": 5, fill: "#86c97c", d: "M-1500 600 Q-800 520 -100 590 T900 560 T2000 600 T2940 570 V1900 H-1500 Z" });
    var far = [];
    for (i = 0; i < 44; i++) far.push(tree(w, -1380 + i * 98 + r() * 40, 560 + r() * 46, 0.3 + r() * 0.12, i % 3 ? P.leafD : "#4f9f63"));
    S(w, "path", { class: "o", fill: P.leaf, d: "M-1500 700 Q-700 610 0 690 T1000 660 T2100 700 T2940 670 V1900 H-1500 Z" });
    var river = S(w, "path", { class: "o", fill: P.water, d: "M714 574 Q800 640 650 705 Q450 800 540 1900 H1080 Q1010 810 810 705 Q750 650 732 574 Z" });
    var ripples = [];
    for (i = 0; i < 6; i++) ripples.push(S(w, "path", { class: "o", "stroke-width": 5, fill: "none", stroke: P.white, d: "M" + (690 + (i % 2) * 60) + " " + (720 + i * 34) + " q22 -12 44 0" }));
    var mid = [];
    [[-1250, 720], [-980, 760], [-720, 730], [-430, 770], [-160, 740], [110, 780], [330, 740], [1130, 750], [1340, 790], [1600, 740], [1880, 780], [2160, 740], [2440, 780], [2700, 745]].forEach(function (c, k) { mid.push(tree(w, c[0], c[1], 0.8 + r() * 0.25, k % 2 ? P.leafD : "#4f9f63")); });
    var near = [];
    [[170, 900, 1.5], [1290, 905, 1.6]].forEach(function (c) { near.push(tree(w, c[0], c[1], c[2], P.leafD)); });
    var flowers = [];
    for (i = 0; i < 40; i++) {
      var fx = -1300 + i * 100 + r() * 50; if (fx > 520 && fx < 1080) fx += 620;
      var f = G(G(w, { transform: "translate(" + fx + " " + (800 + r() * 80) + ")" }));
      for (var p = 0; p < 5; p++) S(f, "circle", { class: "o", "stroke-width": 3, cx: 11 * Math.cos(p * 1.2566), cy: 11 * Math.sin(p * 1.2566), r: 8, fill: i % 2 ? P.white : P.coral });
      S(f, "circle", { class: "o", "stroke-width": 3, r: 6, fill: P.mustard });
      flowers.push(f);
    }
    return { w: w, sun: sun, clouds: clouds, far: far, mid: mid, near: near, flowers: flowers, river: river, ripples: ripples };
  }
  function gardenLife(g, t0, D) {
    g.ripples.forEach(function (rp, i) { tl.fromTo(rp, { y: 0, opacity: 1 }, { y: 44, opacity: 0, duration: 1.4, ease: "none", repeat: rep(D, 1.4) }, t0 + (i % 3) * 0.3); });
    g.mid.concat(g.near).forEach(function (tr, i) { tl.to(tr, { rotation: i % 2 ? 2.5 : -2.5, svgOrigin: "0 0", duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: rep(D, 1.6) }, t0 + (i % 4) * 0.2); });
    g.clouds.forEach(function (c, i) { tl.to(c, { x: (i % 2 ? "-=" : "+=") + 80, duration: D, ease: "none" }, t0); });
  }

  /* ---------- 11. a Garden as wide as the heaven and the earth ---------- */
  (function () {
    var s = scene("s11", P.sky), t0 = T.s11, D = T.s12 - T.s11;
    var g = garden(s, { seed: 4 });
    show("s11", t0);
    // start close, then pull back and back: it keeps going, edge to edge
    tl.fromTo(g.w, { scale: 2.5, svgOrigin: "720 640" }, { scale: 1, svgOrigin: "720 640", duration: 6.2, ease: "power2.inOut" }, t0 - 0.3);
    tl.to(g.w, { scale: 0.5, svgOrigin: "720 620", duration: D - 6.2, ease: "power1.inOut" }, t0 + 5.9);
    tl.from(g.mid, { scale: 0, svgOrigin: "0 0", duration: 0.6, ease: "back.out(2)", stagger: { each: 0.12, from: "center" } }, t0 + 0.4);
    tl.from(g.flowers, { scale: 0, svgOrigin: "0 0", duration: 0.4, ease: "back.out(3)", stagger: { each: 0.05, from: "center" } }, t0 + 1.2);
    tl.from(g.far, { scale: 0, svgOrigin: "0 0", duration: 0.5, ease: "back.out(2)", stagger: { each: 0.05, from: "center" } }, t0 + 2.4);
    gardenLife(g, t0, D);
  })();

  /* ---------- 12. prepared for those who believe in Allah and His messengers ---------- */
  (function () {
    var s = scene("s12", "#eadcb4"), t0 = T.s12, D = T.s13 - T.s12;
    // view through the gate
    var defs = S(s, "defs", {}), cp = S(defs, "clipPath", { id: "arch" });
    S(cp, "path", { d: "M470 800 V430 A250 250 0 0 1 970 430 V800 Z" });
    var view = G(s, { "clip-path": "url(#arch)" });
    var inner = G(view, { transform: "translate(396 330) scale(0.45)" });
    var g = garden(inner, { seed: 9 });
    var light = glow(s, 720, 560, 620, P.white, 0.95);
    // wall
    S(s, "path", { class: "o", fill: "#e2cf9c", "fill-rule": "evenodd", d: "M-10 150 H1450 V910 H-10 Z M470 800 V430 A250 250 0 0 1 970 430 V800 Z" });
    for (var row = 0; row < 8; row++) for (var c = 0; c < 9; c++) {
      var bx = c * 170 + (row % 2) * 85 - 40, by = 190 + row * 86;
      if (bx > 380 && bx < 990 && by > 150) continue;
      S(s, "path", { class: "o", "stroke-width": 4, fill: "none", stroke: "#b89f63", d: "M" + bx + " " + by + " h70" });
    }
    S(s, "path", { class: "o", "stroke-width": 14, fill: "none", stroke: INK, d: "M470 800 V430 A250 250 0 0 1 970 430 V800" });
    S(s, "path", { class: "o", "stroke-width": 26, fill: "none", stroke: P.teal, d: "M440 800 V430 A280 280 0 0 1 1000 430 V800" });
    S(s, "path", { fill: "none", stroke: INK, "stroke-width": 6, d: "M426 800 V430 A294 294 0 0 1 1014 430 V800" });
    S(s, "path", { class: "o", fill: P.mustard, d: "M-10 150 H1450 V110 H-10 Z" });
    for (c = 0; c < 15; c++) S(s, "path", { class: "o", fill: "#e2cf9c", d: "M" + (c * 100 - 10) + " 110 v-56 h56 v56 Z" });
    // doors
    function door(side) {
      var hx = side < 0 ? 470 : 970, o = G(s), d = side < 0 ? "M470 800 V430 A250 250 0 0 1 720 180 V800 Z" : "M970 800 V430 A250 250 0 0 0 720 180 V800 Z";
      S(o, "path", { class: "o", fill: P.gold, d: d });
      S(o, "path", { class: "o", "stroke-width": 5, fill: "none", d: side < 0 ? "M510 760 V440 A210 210 0 0 1 690 236 V760 Z" : "M930 760 V440 A210 210 0 0 0 750 236 V760 Z" });
      for (var k = 0; k < 4; k++) S(o, "circle", { class: "o", "stroke-width": 4, cx: side < 0 ? 600 : 840, cy: 420 + k * 90, r: 13, fill: P.mustard });
      S(o, "circle", { class: "o", cx: side < 0 ? 680 : 760, cy: 560, r: 20, fill: "none", "stroke-width": 9 });
      return { o: o, hx: hx };
    }
    var dl = door(-1), dr = door(1);
    S(s, "rect", { x: 0, y: 800, width: 1440, height: 100, fill: P.sandD });
    S(s, "line", { class: "o", x1: 0, y1: 800, x2: 1440, y2: 800 });
    S(s, "path", { class: "o", fill: P.cream, d: "M470 800 H970 L1130 910 H310 Z" });
    var bushes = [[150, 810, 1.2], [330, 815, 0.9], [1110, 815, 0.9], [1300, 810, 1.25]].map(function (b) {
      var o = G(G(s, { transform: "translate(" + b[0] + " " + b[1] + ") scale(" + b[2] + ")" }));
      S(o, "path", { class: "o", fill: P.leafD, d: "M-90 0 a50 50 0 0 1 30 -70 a60 60 0 0 1 100 -10 a45 45 0 0 1 50 80 Z" });
      S(o, "circle", { class: "o", "stroke-width": 4, cx: -20, cy: -46, r: 10, fill: P.coral });
      S(o, "circle", { class: "o", "stroke-width": 4, cx: 40, cy: -30, r: 10, fill: P.white });
      return o;
    });
    var sp = [[380, 330, 28], [1060, 300, 32], [720, 120, 0], [300, 560, 22], [1140, 540, 24]].filter(function (a) { return a[2]; }).map(function (a) { return sparkle(s, a[0], a[1], a[2], P.white); });

    show("s12", t0);
    gsap.set(light, { opacity: 0 });
    tl.from(bushes, { scale: 0, svgOrigin: "0 0", duration: 0.6, ease: "back.out(2)", stagger: 0.12 }, t0 + 0.1);
    tl.to(dl.o, { scaleX: 0.1, svgOrigin: "470 500", duration: 2.6, ease: "power2.inOut" }, t0 + 0.9);
    tl.to(dr.o, { scaleX: 0.1, svgOrigin: "970 500", duration: 2.6, ease: "power2.inOut" }, t0 + 0.9);
    tl.to(light, { opacity: 0.85, duration: 1.6, ease: "power2.out" }, t0 + 1.1);
    tl.to(light, { opacity: 0.25, duration: 2.2, ease: "sine.inOut" }, t0 + 2.9);
    tl.from(sp, { scale: 0, svgOrigin: "0 0", duration: 0.5, ease: "back.out(3)", stagger: 0.2 }, t0 + 2.4);
    sp.forEach(function (e, i) { tl.to(e, { scale: 0.35, rotation: 45, svgOrigin: "0 0", duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: rep(D - 3.6, 0.6) }, t0 + 3.6 + i * 0.1); });
    gardenLife(g, t0, D);
  })();

  /* ---------- 13. that is the bounty of Allah, He gives it to whom He wills ---------- */
  (function () {
    var s = scene("s13", P.sky), t0 = T.s13, D = T.end - T.s13, r = rng(17);
    var g = garden(s, { seed: 13 });
    var fruit = [];
    g.mid.concat(g.near).forEach(function (tr) { fruit = fruit.concat(tr._fruit); });
    var drops = [];
    for (var i = 0; i < 54; i++) drops.push(sparkle(s, 40 + r() * 1360, -60, 12 + r() * 16, i % 3 ? P.mustard : P.white));
    show("s13", t0);
    tl.fromTo(g.w, { scale: 1.25, svgOrigin: "720 700" }, { scale: 1.0, svgOrigin: "720 700", duration: D, ease: "sine.out" }, t0 - 0.3);
    tl.from(fruit, { scale: 0, transformOrigin: "50% 50%", duration: 0.45, ease: "back.out(3)", stagger: { each: 0.05, from: "random" } }, t0 + 1.2);
    tl.fromTo(g.sun, { scale: 0.8, svgOrigin: "720 250" }, { scale: 1.2, svgOrigin: "720 250", duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: rep(D, 1.6) }, t0);
    drops.forEach(function (d, i) {
      var st = t0 + 0.4 + (i % 18) * 0.21, c = 2.6 + (i % 4) * 0.3, fall = 520 + (i % 6) * 60;
      tl.fromTo(d, { y: 0, rotation: 0, opacity: 1, svgOrigin: "0 0" }, { y: fall, rotation: 180, opacity: 0, svgOrigin: "0 0", duration: c, ease: "power1.in", repeat: rep(T.end - st, c) }, st);
    });
    gardenLife(g, t0, D);
    tl.to("#fade", { opacity: 1, duration: 0.7, ease: "power2.in" }, T.end - 0.75);
  })();

  window.__timelines["main"] = tl;
  tl.seek(0);
})();
