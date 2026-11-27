/* Tafsir projection for Al-Hadid 57:20-21 in the "Neon Baha" look:
   deep teal haze, one warm gold key light, flat stepped shading, angular shapes, huge architecture and landscape.
   One scene per recited phrase, each grounded in Tafsir al-Tabari. No text. People only as tiny distant silhouettes.
   Paradise and punishment stay symbolic (light, glow). */
(function () {
  var NS = "http://www.w3.org/2000/svg", W = 1440, H = 1094;
  var C = { k0: "#0d1010", k1: "#0f1a19", t0: "#0d2d2a", t1: "#335240", t2: "#587d6b", t3: "#6d9f87", w0: "#220b09", w1: "#39241c", w2: "#5f3e2a", o1: "#ba6647", o2: "#d57d3e", g: "#f4c158", cr: "#b3352b" };
  var T = { s1: 0, s2: 13.2, s3: 22.4, s4: 31.5, y: 36.0, h: 42.6, s7: 49.3, s8: 56.3, s9: 65.2, s10: 79.2, s11: 89.6, s12: 102.0, s13: 109.8, end: 117.9 };
  function rng(s) { return function () { s |= 0; s = (s + 0x6d2b79f5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function S(p, t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  function G(p, a) { return S(p, "g", a || {}); }
  function P(p, pts, fill, op) { var a = { points: pts.join(" "), fill: fill }; if (op != null) a.opacity = op; return S(p, "polygon", a); }
  function R(p, x, y, w, h, fill, op) { var a = { x: x, y: y, width: w, height: h, fill: fill }; if (op != null) a.opacity = op; return S(p, "rect", a); }
  function pre(t) { return Math.max(0, t - 0.5); }
  function rep(d, c) { return Math.max(0, Math.ceil(d / c) - 1); }
  var stage = document.getElementById("stage"), gid = 0;
  window.__timelines = window.__timelines || {};
  var tl = gsap.timeline({ paused: true }), order = [];

  function glow(p, cx, cy, r, color, op) { var id = "g" + gid++, d = S(p, "defs", {}), g = S(d, "radialGradient", { id: id }); S(g, "stop", { offset: 0, "stop-color": color, "stop-opacity": op }); S(g, "stop", { offset: 0.55, "stop-color": color, "stop-opacity": op * 0.35 }); S(g, "stop", { offset: 1, "stop-color": color, "stop-opacity": 0 }); return S(p, "circle", { cx: cx, cy: cy, r: r, fill: "url(#" + id + ")" }); }
  // stepped light shaft: three nested flat polygons, screen-blended
  function shaft(p, x1, x2, y1, x3, x4, y2, color, op) {
    var g = G(p, { style: "mix-blend-mode:screen" }), i = G(g), m1 = (x1 + x2) / 2, m2 = (x3 + x4) / 2;
    [1, 0.62, 0.3].forEach(function (k, n) { P(i, [m1 - (m1 - x1) * k, y1, m1 + (x2 - m1) * k, y1, m2 + (x4 - m2) * k, y2, m2 - (m2 - x3) * k, y2], color, op * (0.5 + n * 0.35)); });
    return i;
  }
  // angular mountain / cliff range with a lit facet and a shade facet per peak
  function range(p, baseY, n, hMin, hMax, seed, lit, shade, x0, x1) {
    var r = rng(seed), g = G(p), w = (x1 - x0) / n;
    R(g, x0 - 200, baseY - 2, x1 - x0 + 400, H - baseY + 300, shade);
    for (var i = 0; i < n; i++) { var cx = x0 + w * (i + 0.5) + (r() - 0.5) * w * 0.5, h = hMin + r() * (hMax - hMin), half = w * (0.75 + r() * 0.5), ax = cx + (r() - 0.5) * half * 0.4, ay = baseY - h, sp = ax + half * 0.22;
      P(g, [cx - half, baseY, ax, ay, sp, baseY], shade); P(g, [ax, ay, cx + half, baseY, sp, baseY], lit);
      P(g, [ax, ay, ax + half * 0.36, ay + h * 0.42, sp + half * 0.1, baseY, sp, baseY], lit, 0.55); }
    return g;
  }
  function pillar(p, x, top, bot, w, lit, shade) { var g = G(p); R(g, x - w / 2, top, w, bot - top, shade); R(g, x - w / 2, top, w * 0.42, bot - top, lit); R(g, x - w * 0.72, top, w * 1.44, w * 0.32, shade); R(g, x - w * 0.72, top, w * 0.6, w * 0.32, lit); R(g, x - w * 0.86, top - w * 0.22, w * 1.72, w * 0.24, shade); R(g, x - w * 0.8, bot - w * 0.3, w * 1.6, w * 0.3, shade); return g; }
  function fig(p, x, y, h, fill) { var g = G(p); P(g, [x - 0.2 * h, y, x - 0.13 * h, y - 0.64 * h, x + 0.13 * h, y - 0.64 * h, x + 0.2 * h, y], fill || C.k0); P(g, [x - 0.1 * h, y - 0.7 * h, x - 0.05 * h, y - 0.92 * h, x + 0.05 * h, y - 0.92 * h, x + 0.1 * h, y - 0.7 * h], fill || C.k0); return g; }
  function lantern(p, x, len, s) { var o = G(p), g = G(o); s = s || 1;
    S(g, "line", { x1: x, y1: -20, x2: x, y2: len, stroke: C.k0, "stroke-width": 3 * s });
    glow(g, x, len + 34 * s, 150 * s, C.o2, 0.55);
    P(g, [x - 22 * s, len + 12 * s, x, len, x + 22 * s, len + 12 * s, x + 26 * s, len + 58 * s, x, len + 74 * s, x - 26 * s, len + 58 * s], C.k0);
    P(g, [x - 14 * s, len + 18 * s, x + 14 * s, len + 18 * s, x + 17 * s, len + 54 * s, x - 17 * s, len + 54 * s], C.g);
    P(g, [x - 14 * s, len + 18 * s, x, len + 18 * s, x, len + 54 * s, x - 17 * s, len + 54 * s], C.o2);
    g._x = x; return g; }
  function swing(l, t0, D, amt, cyc) { tl.fromTo(l, { rotation: -amt, svgOrigin: l._x + " -20" }, { rotation: amt, svgOrigin: l._x + " -20", duration: cyc, ease: "sine.inOut", yoyo: true, repeat: rep(D + 1, cyc) }, pre(t0)); }
  function dust(p, n, x0, x1, y0, y1, seed, color, t0, D, dx, dy) { var r = rng(seed), g = G(p, { style: "mix-blend-mode:screen" });
    for (var i = 0; i < n; i++) { var c = S(g, "circle", { cx: x0 + r() * (x1 - x0), cy: y0 + r() * (y1 - y0), r: 1.5 + r() * 3.5, fill: color, opacity: 0 }), cyc = 3 + r() * 3, st = pre(t0) + r() * 2;
      tl.fromTo(c, { x: 0, y: 0, opacity: 0 }, { keyframes: { opacity: [0, 0.75, 0.75, 0], x: [0, dx * 0.4 * (0.5 + r()), dx * 0.8, dx], y: [0, dy * 0.3, dy * 0.7, dy] }, duration: cyc, ease: "none", repeat: rep(D + 0.5 - (st - t0), cyc) }, st); }
    return g; }
  function stars(p, n, seed, cx, cy, t0, D, deg) { var r = rng(seed), g = G(p);
    for (var i = 0; i < n; i++) { var a = r() * 6.283, d = 80 + r() * 1500, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, s = 1.4 + r() * 2.6; P(g, [x, y - s * 1.6, x + s, y, x, y + s * 1.6, x - s, y], i % 5 ? "#cfe6dc" : C.g, 0.35 + r() * 0.6); }
    tl.fromTo(g, { rotation: 0, svgOrigin: cx + " " + cy }, { rotation: deg, svgOrigin: cx + " " + cy, duration: D + 1, ease: "none" }, pre(t0)); return g; }
  function par(g, t0, D, dx, dy) { tl.fromTo(g, { x: -dx / 2, y: -(dy || 0) / 2 }, { x: dx / 2, y: (dy || 0) / 2, duration: D + 1, ease: "none" }, pre(t0)); }
  function cam(g, t0, D, from, to, origin) { tl.fromTo(g, { scale: from, svgOrigin: origin }, { scale: to, svgOrigin: origin, duration: D + 1, ease: "sine.inOut" }, pre(t0)); }
  function haze(p, color, op, y) { return R(p, -300, y || -100, W + 600, H + 300, color, op); }

  function scene(id, t0, t1, bg, build) {
    var d = document.createElement("div"); d.className = "scene"; d.id = id; stage.appendChild(d);
    var svg = S(d, "svg", { viewBox: "0 0 1440 1094", xmlns: NS });
    R(svg, 0, 0, W, H, bg);
    var world = G(svg); build(world, t0, t1 - t0, svg);
    var df = S(svg, "defs", {}); df.innerHTML = '<filter id="gr' + id + '"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .05  0 0 0 0 .1  0 0 0 0 .09  0 0 0 .5 -.1"/></filter><radialGradient id="vg' + id + '" cx=".5" cy=".5" r=".75"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#050808" stop-opacity=".7"/></radialGradient>';
    R(svg, 0, 0, W, H, "url(#vg" + id + ")"); S(svg, "rect", { width: W, height: H, filter: "url(#gr" + id + ")", opacity: 0.45, style: "mix-blend-mode:multiply" });
    order.push(id);
    tl.to("#" + id, { opacity: 1, duration: t0 === 0 ? 0.8 : 1.0, ease: "sine.inOut" }, t0 === 0 ? 0.05 : pre(t0));
    if (order.length > 1) tl.set("#" + order[order.length - 2], { opacity: 0 }, t0 + 0.55);
  }

  /* 1. play and amusement: kites over a vast courtyard */
  scene("s1", T.s1, T.s2, C.t0, function (w, t0, D) {
    var far = G(w), mid = G(w), near = G(w);
    stars(far, 60, 3, 720, -300, t0, D, 5);
    glow(far, 1080, 160, 720, C.o2, 0.5);
    range(far, 640, 7, 120, 300, 11, C.t1, C.t0, -100, 1540); haze(far, C.t1, 0.28);
    // colossal walls with stepped tops
    var wl = G(mid); R(wl, -60, 250, 330, 900, C.k1); R(wl, 270, 250, 40, 900, C.t0); R(wl, -60, 250, 370, 26, C.t1); R(wl, 40, 190, 150, 60, C.k1); R(wl, 40, 190, 150, 12, C.t1);
    var wr = G(mid); R(wr, 1140, 330, 360, 800, C.w1); R(wr, 1140, 330, 46, 800, C.o1); R(wr, 1140, 330, 360, 22, C.o2); R(wr, 1250, 270, 140, 60, C.w1); R(wr, 1250, 270, 140, 12, C.o2);
    for (var i = 0; i < 4; i++) { P(wr, [1230 + i * 56, 520, 1250 + i * 56, 480, 1270 + i * 56, 520, 1270 + i * 56, 600, 1230 + i * 56, 600], C.g, 0.9); }
    // floor with the lit patch where the light lands
    P(mid, [-100, 800, 1540, 760, 1540, 1200, -100, 1200], C.w1); P(mid, [360, 830, 1100, 800, 1300, 1100, 200, 1100], C.w2); P(mid, [520, 850, 980, 832, 1100, 1040, 420, 1050], C.o1, 0.75); P(mid, [640, 880, 900, 868, 960, 1000, 600, 1008], C.o2, 0.6);
    var sh = shaft(mid, 900, 1240, -40, 420, 1100, 1060, C.g, 0.2);
    // kites with strings, held by tiny distant figures
    var kd = [[430, 330, C.o2, 560, 900, 1.0], [700, 210, C.g, 760, 880, 1.25], [930, 400, C.cr, 900, 905, 0.9], [300, 520, C.t3, 470, 915, 0.8]];
    kd.forEach(function (k, n) { var kx = k[0], ky = k[1], s = k[5];
      var str = S(mid, "line", { x1: k[3], y1: k[4] - 30, x2: kx, y2: ky + 40 * s, stroke: C.k0, "stroke-width": 1.6, opacity: 0.8 });
      fig(mid, k[3], k[4], 34);
      var ko = G(mid), kg = G(ko);
      P(kg, [kx, ky - 46 * s, kx + 30 * s, ky, kx, ky + 40 * s, kx - 30 * s, ky], k[2]); P(kg, [kx, ky - 46 * s, kx + 30 * s, ky, kx, ky + 40 * s], "#fff", 0.22);
      P(kg, [kx - 4, ky + 40 * s, kx + 8, ky + 70 * s, kx - 6, ky + 96 * s, kx + 4, ky + 124 * s, kx - 2, ky + 96 * s, kx + 4, ky + 70 * s], k[2], 0.9);
      var cyc = 2.2 + n * 0.5, dx = 26 + n * 6, dy = 20 + n * 4;
      tl.fromTo(kg, { x: -dx, y: dy, rotation: -7, svgOrigin: kx + " " + ky }, { x: dx, y: -dy, rotation: 8, svgOrigin: kx + " " + ky, duration: cyc, ease: "sine.inOut", yoyo: true, repeat: rep(D + 1, cyc) }, pre(t0));
      tl.fromTo(str, { attr: { x2: kx - dx, y2: ky + 40 * s + dy } }, { attr: { x2: kx + dx, y2: ky + 40 * s - dy }, duration: cyc, ease: "sine.inOut", yoyo: true, repeat: rep(D + 1, cyc) }, pre(t0));
      tl.from(ko, { y: 500, opacity: 0, duration: 2.4, ease: "power2.out" }, t0 + 0.3 + n * 0.35); });
    // two children and a ball
    fig(mid, 1010, 935, 30); fig(mid, 1150, 925, 30);
    var ball = P(G(mid), [1010, 890, 1020, 898, 1010, 906, 1000, 898], C.g);
    tl.to(ball, { keyframes: { x: [0, 70, 140, 70, 0], y: [0, -90, 0, -90, 0] }, duration: 2.4, ease: "none", repeat: rep(D + 1, 2.4) }, t0);
    // foreground arch frame and lanterns
    P(near, [-100, -100, 240, -100, 150, 300, 90, 1200, -100, 1200], C.k0); P(near, [1540, -100, 1260, -100, 1330, 260, 1380, 1200, 1540, 1200], C.k0); P(near, [-100, -100, 1540, -100, 1540, 20, 720, 70, -100, 20], C.k0);
    var l1 = lantern(near, 300, 210, 1.2), l2 = lantern(near, 1190, 150, 0.9); swing(l1, t0, D, 4, 2.6); swing(l2, t0, D, 5, 2.1);
    dust(mid, 60, 500, 1200, 100, 1000, 21, C.g, t0, D, -60, 90);
    par(far, t0, D, 30); par(mid, t0, D, -24); par(near, t0, D, -70); cam(w, t0, D, 1.0, 1.07, "720 620");
    tl.fromTo(sh, { opacity: 0.75 }, { opacity: 1, duration: 3, ease: "sine.inOut", yoyo: true, repeat: rep(D, 3) }, t0);
  });

  /* 2. adornment and boasting: jewels in a hall, towers outgrowing each other in the great window */
  scene("s2", T.s2, T.s3, C.k1, function (w, t0, D, svg) {
    var back = G(w), mid = G(w), near = G(w);
    var cp = S(S(svg, "defs", {}), "clipPath", { id: "win2" }); P(cp, [470, 860, 470, 300, 720, 60, 970, 300, 970, 860], "#000");
    var win = G(back, { "clip-path": "url(#win2)" });
    R(win, 300, 0, 900, 900, C.t1); glow(win, 900, 200, 560, C.g, 0.75); stars(win, 30, 8, 720, 0, t0, D, 6);
    range(win, 700, 5, 60, 160, 5, C.t2, C.t1, 380, 1060);
    // towers that take turns rising above each other (boasting over what they own)
    var steps = [[540, 0.62, 3.2, C.t3, C.t1], [860, 0.5, 3.9, C.o2, C.w2], [650, 0.36, 4.7, C.t3, C.t1], [770, 0.22, 5.5, C.o2, C.w2], [600, 0.1, 6.3, C.t3, C.t1], [820, 0, 7.1, C.g, C.o1]];
    var tw = {};
    steps.forEach(function (s) { if (tw[s[0]]) return; var g = G(win); tw[s[0]] = g; var x = s[0];
      R(g, x - 44, 160, 88, 800, s[4]); R(g, x - 44, 160, 34, 800, s[3]); P(g, [x - 52, 160, x, 90, x + 52, 160], s[4]); P(g, [x - 52, 160, x, 90, x, 160], s[3]);
      for (var k = 0; k < 9; k++) { R(g, x - 30, 200 + k * 64, 10, 22, C.g); R(g, x + 16, 220 + k * 64, 10, 22, C.g, 0.8); }
      gsap.set(g, { y: 700 }); });
    steps.forEach(function (s) { tl.to(tw[s[0]], { y: 700 * s[1], duration: 0.9, ease: "power3.out" }, t0 + s[2]); });
    haze(win, C.t2, 0.16);
    // hall walls, window frame, floor
    P(back, [-100, -100, 1540, -100, 1540, 1200, -100, 1200, -100, -100, 470, 860, 970, 860, 970, 300, 720, 60, 470, 300, 470, 860], C.k1).setAttribute("fill-rule", "evenodd");
    S(back, "polyline", { points: "440,880 440,286 720,22 1000,286 1000,880", fill: "none", stroke: C.w2, "stroke-width": 18 }); S(back, "polyline", { points: "458,880 458,294 720,44 982,294 982,880", fill: "none", stroke: C.o1, "stroke-width": 5 });
    pillar(back, 250, 120, 900, 90, C.t0, C.k0); pillar(back, 1190, 120, 900, 90, C.w1, C.k0);
    P(mid, [-100, 880, 1540, 880, 1540, 1200, -100, 1200], C.w0); P(mid, [470, 880, 970, 880, 1240, 1100, 200, 1100], C.w1); P(mid, [560, 880, 880, 880, 1040, 1100, 400, 1100], C.w2, 0.9); P(mid, [640, 880, 800, 880, 880, 1100, 560, 1100], C.o1, 0.55);
    var sh = shaft(mid, 520, 920, 300, 300, 1140, 1100, C.g, 0.16);
    // pedestal with a faceted jewel, necklace and ring catching the light
    R(mid, 620, 880, 200, 150, C.w1); R(mid, 620, 880, 80, 150, C.w2); R(mid, 596, 860, 248, 26, C.w2); R(mid, 596, 860, 100, 26, C.o1);
    var gem = G(mid), gx = 720, gy = 770;
    P(gem, [gx - 90, gy - 20, gx - 50, gy - 74, gx + 50, gy - 74, gx + 90, gy - 20, gx, gy + 86], C.t2);
    P(gem, [gx - 90, gy - 20, gx - 50, gy - 74, gx - 20, gy - 20], C.t3); P(gem, [gx - 50, gy - 74, gx + 50, gy - 74, gx + 20, gy - 20, gx - 20, gy - 20], "#bfe6d6"); P(gem, [gx + 50, gy - 74, gx + 90, gy - 20, gx + 20, gy - 20], C.g);
    P(gem, [gx - 20, gy - 20, gx + 20, gy - 20, gx, gy + 86], C.t3); P(gem, [gx + 20, gy - 20, gx + 90, gy - 20, gx, gy + 86], C.o2, 0.8);
    var glint = P(G(mid, { style: "mix-blend-mode:screen" }), [gx - 60, gy + 40, gx - 30, gy + 40, gx + 60, gy - 90, gx + 30, gy - 90], "#fff", 0.7);
    tl.fromTo(glint, { x: -120, opacity: 0 }, { keyframes: { x: [-120, 0, 120], opacity: [0, 0.8, 0] }, duration: 1.4, ease: "none", repeat: rep(D, 2.6), repeatDelay: 1.2 }, t0 + 0.8);
    tl.fromTo(gem, { y: 6 }, { y: -10, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: rep(D + 1, 1.8) }, pre(t0));
    var sp = []; [[610, 700], [840, 690], [720, 640], [560, 800], [880, 810]].forEach(function (c, i) { var s = 10 + (i % 3) * 5; sp.push(P(G(mid, { style: "mix-blend-mode:screen" }), [c[0], c[1] - s * 2, c[0] + s * 0.4, c[1] - s * 0.4, c[0] + s * 2, c[1], c[0] + s * 0.4, c[1] + s * 0.4, c[0], c[1] + s * 2, c[0] - s * 0.4, c[1] + s * 0.4, c[0] - s * 2, c[1], c[0] - s * 0.4, c[1] - s * 0.4], C.g)); });
    sp.forEach(function (e, i) { tl.fromTo(e, { opacity: 0.1, scale: 0.5, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1.1, transformOrigin: "50% 50%", duration: 0.7 + i * 0.13, ease: "sine.inOut", yoyo: true, repeat: rep(D + 1, 0.7 + i * 0.13) }, pre(t0)); });
    // hanging jewelled lamps
    var ls = [lantern(near, 150, 260, 1.5), lantern(near, 1290, 220, 1.4), lantern(near, 400, 90, 0.8), lantern(near, 1040, 70, 0.8)];
    ls.forEach(function (l, i) { swing(l, t0, D, 3 + i, 2.2 + i * 0.4); });
    dust(mid, 50, 380, 1060, 200, 1050, 31, C.g, t0, D, 40, 80);
    par(back, t0, D, 16); par(near, t0, D, -50); cam(w, t0, D, 1.08, 1.0, "720 520");
    tl.fromTo(sh, { opacity: 0.7 }, { opacity: 1, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: rep(D, 2.6) }, t0);
  });

  /* 3. rivalry in wealth and children: a treasury of rising gold, a gallery filling with figures */
  scene("s3", T.s3, T.s4, C.k0, function (w, t0, D) {
    var back = G(w), mid = G(w), near = G(w);
    R(back, -100, -100, 1640, 1300, C.k1); glow(back, 720, -80, 760, C.o2, 0.6);
    // far gallery: a row of angular arches where small figures appear one after another
    R(back, -100, 300, 1640, 230, C.t0); R(back, -100, 290, 1640, 16, C.t1); R(back, -100, 520, 1640, 22, C.t1);
    var figs = [];
    for (var i = 0; i < 13; i++) { var ax = 60 + i * 110; P(back, [ax - 38, 520, ax - 38, 380, ax, 330, ax + 38, 380, ax + 38, 520], C.w1); P(back, [ax - 38, 520, ax - 38, 380, ax, 330, ax, 520], C.w2, 0.8);
      var f = G(back); fig(f, ax - 12, 520, 60); if (i % 2) fig(f, ax + 16, 520, 40); else fig(f, ax + 14, 520, 28); figs.push(f); }
    haze(back, C.t1, 0.2, 280);
    tl.from(figs, { opacity: 0, y: 26, duration: 0.5, ease: "power2.out", stagger: { each: 0.36, from: "center" } }, t0 + 2.6);
    // floor and stepped gold stacks rising block by block
    P(mid, [-100, 820, 1540, 820, 1540, 1200, -100, 1200], C.w0); P(mid, [300, 820, 1140, 820, 1360, 1100, 80, 1100], C.w1); P(mid, [520, 820, 920, 820, 1040, 1100, 400, 1100], C.w2, 0.85);
    var sh = shaft(mid, 610, 830, -60, 260, 1180, 1100, C.g, 0.17);
    var cols = [[250, 4], [420, 6], [590, 9], [760, 12], [930, 8], [1100, 5], [1250, 3]], blocks = [];
    cols.forEach(function (c, ci) { for (var k = 0; k < c[1]; k++) { var x = c[0], y = 900 - k * 46, g = G(mid);
      R(g, x - 62, y - 40, 124, 44, C.o2); R(g, x - 62, y - 40, 46, 44, C.o1); P(g, [x - 62, y - 40, x - 44, y - 56, x + 80, y - 56, x + 62, y - 40], C.g); P(g, [x + 62, y - 40, x + 80, y - 56, x + 80, y - 12, x + 62, y + 4], C.w2);
      R(g, x - 30, y - 28, 60, 5, C.g, 0.7); blocks.push({ g: g, o: k * 7 + ci }); } });
    blocks.sort(function (a, b) { return a.o - b.o; });
    tl.from(blocks.map(function (b) { return b.g; }), { y: -1100, duration: 0.6, ease: "bounce.out", stagger: 0.11 }, t0 + 0.2);
    var glint = P(G(mid, { style: "mix-blend-mode:screen" }), [0, -100, 90, -100, -260, 1100, -350, 1100], "#fff", 0.28);
    tl.fromTo(glint, { x: 100 }, { x: 1700, duration: 1.6, ease: "power1.inOut", repeat: 1, repeatDelay: 2.2 }, t0 + 5.2);
    // foreground: huge dark coffers and pillars framing the vault
    pillar(near, 60, -60, 1100, 150, C.t0, C.k0); pillar(near, 1380, -60, 1100, 150, C.w1, C.k0);
    P(near, [-100, 1000, 360, 960, 420, 1200, -100, 1200], C.k0); P(near, [1540, 1000, 1080, 960, 1020, 1200, 1540, 1200], C.k0);
    var l1 = lantern(near, 250, 120, 1.0), l2 = lantern(near, 1190, 150, 1.0); swing(l1, t0, D, 4, 2.4); swing(l2, t0, D, 4, 2.9);
    dust(mid, 60, 300, 1140, 0, 900, 41, C.g, t0, D, 30, 110);
    par(back, t0, D, 26); par(near, t0, D, -60); cam(w, t0, D, 1.0, 1.08, "720 700");
    tl.fromTo(sh, { opacity: 0.7 }, { opacity: 1, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: rep(D, 2.8) }, t0);
  });

  /* 4-6. the parable: rain and growth, then yellow, then broken stubble */
  scene("s4", T.s4, T.s7, C.t0, function (w, t0, D) {
    var far = G(w), mid = G(w), near = G(w), r = rng(7);
    var warm = R(far, -300, -100, 2040, 1400, C.w1, 0), gl = glow(far, 1080, 60, 900, C.g, 0.9);
    var r1 = range(far, 600, 6, 200, 420, 17, C.t1, C.t0, -200, 1640); haze(far, C.t1, 0.25);
    var r2 = range(far, 700, 5, 100, 240, 23, C.t2, C.t1, -200, 1640); haze(far, C.t2, 0.14);
    var dim = R(far, -300, -100, 2040, 1400, C.k0, 0);
    // storm slabs
    var clouds = G(mid); [[-80, 40, 620, 150], [420, -30, 700, 190], [1000, 30, 560, 160]].forEach(function (c, i) { var g = G(clouds); P(g, [c[0], c[1] + c[3], c[0] + 60, c[1] + 30, c[0] + c[2] * 0.4, c[1], c[0] + c[2] - 70, c[1] + 20, c[0] + c[2], c[1] + c[3]], C.k1); P(g, [c[0] + 30, c[1] + c[3], c[0] + 90, c[1] + c[3] - 40, c[0] + c[2] - 40, c[1] + c[3] - 30, c[0] + c[2], c[1] + c[3]], C.t1, 0.8); tl.fromTo(g, { x: -20 }, { x: 30, duration: T.y - t0 + 1, ease: "none" }, pre(t0)); });
    var rain = []; for (var i = 0; i < 80; i++) { var x = r() * 1500, y = 170 + r() * 80; rain.push(S(mid, "line", { x1: x, y1: y, x2: x - 14, y2: y + 46, stroke: C.t3, "stroke-width": 2.4, opacity: 0 })); }
    rain.forEach(function (e, i) { var st = t0 - 0.4 + (i % 16) * 0.04, c = 0.55, n = Math.floor((T.y - 0.2 - st) / c); tl.fromTo(e, { x: 0, y: 0, opacity: 0.7 }, { x: -200, y: 720, opacity: 0.7, duration: c, ease: "none", repeat: Math.max(0, n - 1) }, st); tl.set(e, { opacity: 0 }, st + Math.max(1, n) * c); });
    var sh = shaft(mid, 900, 1300, -60, 200, 1240, 1100, C.g, 0.2); gsap.set(sh, { opacity: 0 }); gsap.set(gl, { opacity: 0 });
    // terraced ground
    var soil = P(mid, [-200, 800, 1640, 780, 1640, 1300, -200, 1300], C.w1), terr = [];
    for (i = 0; i < 4; i++) terr.push(P(mid, [-200, 842 + i * 62, 1640, 826 + i * 62, 1640, 840 + i * 62, -200, 858 + i * 62], C.w2, 0.8));
    // plants in three depth rows
    var plants = [], lit = [], shade = [], stems = [];
    [[0.55, 800, 13, 0.75], [0.78, 868, 10, 0.9], [1.05, 960, 8, 1]].forEach(function (row, ri) { var holder = G(mid, { opacity: row[3] });
      for (var k = 0; k < row[2]; k++) { var s = row[0], x = 40 + (k + 0.5) * (1360 / row[2]) + (r() - 0.5) * 50, h = (300 + r() * 120) * s, dir = r() > 0.5 ? 1 : -1;
        var base = G(holder, { transform: "translate(" + x + " " + row[1] + ")" }), grow = G(base), lean = G(grow);
        stems.push(P(lean, [-7 * s, 0, -5 * s, -70 * s, 0, -54 * s, 5 * s, -78 * s, 7 * s, 0], C.t1));
        var up = G(lean); stems.push(P(up, [-6 * s, -50 * s, -2 * s, -h, 2 * s, -h, 6 * s, -50 * s], C.t1));
        var pl = { grow: grow, lean: lean, up: up, dir: dir, lv: [], amt: r(), s: s, ri: ri };
        for (var j = 0; j < 4; j++) { var ly = -h * (0.26 + j * 0.19), sd = j % 2 ? 1 : -1, L = (110 - j * 12) * s, lg = G(G(up, { transform: "translate(0 " + ly + ")" }));
          lit.push(P(lg, [0, 0, sd * L * 0.45, -40 * s, sd * L, -26 * s], C.t3)); shade.push(P(lg, [0, 0, sd * L, -26 * s, sd * L * 0.5, 8 * s], C.t2)); pl.lv.push({ g: lg, sd: sd, j: j }); }
        var bg = G(G(up, { transform: "translate(0 " + -h + ")" })); lit.push(P(bg, [0, 6, -22 * s, -44 * s, 0, -96 * s], C.t3)); shade.push(P(bg, [0, 6, 22 * s, -44 * s, 0, -96 * s], C.t2)); pl.bud = bg;
        plants.push(pl); } });
    var bits = []; for (i = 0; i < 44; i++) { var bx = r() * 1300, by = 700 + r() * 260, bs = 6 + r() * 10; bits.push(P(G(G(mid, { transform: "translate(" + bx + " " + by + ")" })), [0, 0, bs * 2, -bs * 0.6, bs * 1.2, bs * 0.5], i % 2 ? C.w2 : C.o1, 0)); }
    P(near, [-200, 1010, 500, 1040, 900, 1020, 1640, 1050, 1640, 1300, -200, 1300], C.k0); P(near, [-200, 1010, 500, 1040, 900, 1020, 1640, 1050, 1640, 1062, 900, 1034, 500, 1054, -200, 1024], C.w1);
    // growth
    plants.forEach(function (p, i) { var st = t0 + 0.2 + (i % 10) * 0.13 + p.ri * 0.1;
      tl.from(p.grow, { scaleY: 0, svgOrigin: "0 0", duration: 1.5, ease: "back.out(1.3)" }, st);
      p.lv.forEach(function (l) { tl.from(l.g, { scale: 0, svgOrigin: "0 0", duration: 0.6, ease: "back.out(2)" }, st + 0.7 + l.j * 0.15); });
      tl.from(p.bud, { scale: 0, svgOrigin: "0 0", duration: 0.5, ease: "back.out(2)" }, st + 1.5);
      tl.to(p.lean, { rotation: 2.5 * p.dir, svgOrigin: "0 0", duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: 1 }, t0 + 2.7 + (i % 4) * 0.1); });
    // it dries: the storm leaves, one harsh light takes over, green turns to yellow
    tl.to(clouds, { y: -420, duration: 2.2, ease: "power2.in" }, T.y - 0.3);
    tl.to(gl, { opacity: 1, duration: 2.5, ease: "sine.out" }, T.y + 0.2).to(sh, { opacity: 1, duration: 2.5, ease: "sine.out" }, T.y + 0.4).to(warm, { opacity: 0.5, duration: 3 }, T.y + 0.4);
    tl.fromTo(sh, { x: 160 }, { x: -120, duration: T.s7 - T.y, ease: "none" }, T.y);
    tl.to(lit, { fill: C.g, duration: 3, ease: "power1.inOut", stagger: 0.012 }, T.y + 1.0).to(shade, { fill: C.o2, duration: 3, ease: "power1.inOut", stagger: 0.012 }, T.y + 1.2).to(stems, { fill: C.o1, duration: 3 }, T.y + 1.4);
    tl.to(soil, { fill: C.w2, duration: 3 }, T.y + 1).to(terr, { fill: C.o1, duration: 3 }, T.y + 1);
    plants.forEach(function (p) { tl.to(p.lean, { rotation: (10 + p.amt * 12) * p.dir, svgOrigin: "0 0", duration: 3.6, ease: "power2.inOut" }, T.y + 1.6);
      p.lv.forEach(function (l) { tl.to(l.g, { rotation: l.sd * (46 + l.j * 5), svgOrigin: "0 0", duration: 2.6, ease: "power2.inOut" }, T.y + 1.9 + l.j * 0.12); });
      tl.to(p.bud, { rotation: p.dir * 40, svgOrigin: "0 0", duration: 2.4, ease: "power2.inOut" }, T.y + 2.4); });
    // it becomes broken stubble: the light withdraws, stalks snap, dust blows
    tl.to(sh, { opacity: 0.25, duration: 2.5 }, T.h).to(gl, { opacity: 0.3, duration: 2.5 }, T.h).to(dim, { opacity: 0.35, duration: 2.5 }, T.h);
    tl.to(lit, { fill: C.w2, duration: 1.5 }, T.h).to(shade, { fill: C.w1, duration: 1.5 }, T.h).to(stems, { fill: C.w0, duration: 1.5 }, T.h).to(soil, { fill: C.w1, duration: 2 }, T.h).to(terr, { fill: C.w2, duration: 2 }, T.h);
    plants.forEach(function (p, i) { var st = T.h + 0.9 + (i % 12) * 0.13;
      tl.to(p.up, { rotation: p.dir * (94 + p.amt * 16), y: 30 * p.s, svgOrigin: "0 " + -56 * p.s, duration: 0.85, ease: "bounce.out" }, st);
      p.lv.forEach(function (l) { if ((l.j + i) % 2) tl.to(l.g, { x: p.dir * (50 + l.j * 36) * p.s, y: (24 + l.j * 14) * p.s, rotation: l.sd * 190, svgOrigin: "0 0", duration: 0.9, ease: "power2.out" }, st + 0.2); }); });
    bits.forEach(function (b, i) { var st = T.h + 1.6 + (i % 20) * 0.14; tl.set(b, { opacity: 0.9 }, st); tl.to(b, { x: 560 + (i % 5) * 130, y: -240 - (i % 6) * 60, rotation: 420, svgOrigin: "0 0", opacity: 0, duration: 2.8, ease: "power1.in" }, st + 0.2); });
    dust(mid, 40, 200, 1300, 200, 900, 51, C.g, T.y + 1, T.s7 - T.y - 1, 160, -60);
    par(far, t0, D, 40); par(near, t0, D, -80); cam(w, t0, D, 1.0, 1.08, "720 760");
  });

  /* 7. severe punishment in the Hereafter: symbolic, a chasm lit from below */
  scene("s7", T.s7, T.s8, C.w0, function (w, t0, D) {
    var back = G(w), mid = G(w), near = G(w);
    var g1 = glow(back, 720, 1180, 1100, C.cr, 0.95), g2 = glow(back, 720, 1150, 620, C.o2, 0.8);
    tl.fromTo(g1, { scale: 0.92, svgOrigin: "720 1180" }, { scale: 1.08, svgOrigin: "720 1180", duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: rep(D + 1, 1.4) }, pre(t0));
    tl.fromTo(g2, { opacity: 0.6 }, { opacity: 1, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: rep(D + 1, 0.9) }, pre(t0));
    function wall(p, side, depth, lit, shade) { var g = G(p), r = rng(60 + depth * 7 + (side > 0 ? 3 : 0)), edge = 720 + side * (130 + depth * 150), pts = [side > 0 ? 1700 : -260, -200, edge + side * 80, -200];
      for (var y = -200; y <= 1300; y += 110) pts.push(edge + side * r() * 130, y);
      pts.push(side > 0 ? 1700 : -260, 1300); P(g, pts, shade);
      for (y = -100; y < 1200; y += 190) { var x = edge + side * (70 + r() * 90), ww = 60 + r() * 120; P(g, [x, y, x + side * ww, y + 30, x + side * ww * 0.8, y + 150, x + side * 10, y + 120], lit, 0.75); }
      return g; }
    var b1 = wall(back, -1, 0, C.cr, C.w1), b2 = wall(back, 1, 0, C.cr, C.w1); haze(back, C.w0, 0.35);
    var m1 = wall(mid, -1, 1, C.o1, C.w0), m2 = wall(mid, 1, 1, C.o1, C.w0);
    var n1 = wall(near, -1, 2.4, C.w2, C.k0), n2 = wall(near, 1, 2.4, C.w2, C.k0);
    // a broken span over the depth
    P(mid, [-100, 610, 470, 640, 520, 668, 470, 700, -100, 690], C.k0); P(mid, [1540, 610, 990, 640, 930, 664, 990, 700, 1540, 690], C.k0); P(mid, [-100, 610, 470, 640, 470, 650, -100, 622], C.o1); P(mid, [1540, 610, 990, 640, 990, 650, 1540, 622], C.o1);
    var r = rng(77), emb = G(mid, { style: "mix-blend-mode:screen" });
    for (var i = 0; i < 70; i++) { var x = 380 + r() * 680, s = 3 + r() * 6, e = P(emb, [x, 1120 - s * 2, x + s, 1120, x, 1120 + s * 2, x - s, 1120], i % 3 ? C.o2 : C.g, 0), cyc = 2.6 + r() * 2.4, st = pre(t0) + r() * 2.5;
      tl.fromTo(e, { y: 0, x: 0, opacity: 0 }, { keyframes: { opacity: [0, 1, 0.8, 0], y: [0, -400, -800, -1150], x: [0, (r() - 0.5) * 120, (r() - 0.5) * 220, (r() - 0.5) * 300] }, duration: cyc, ease: "none", repeat: rep(D + 0.5 - (st - t0), cyc) }, st); }
    var sm = []; for (i = 0; i < 6; i++) sm.push(P(mid, [-300, 200 + i * 150, 1740, 150 + i * 150, 1740, 250 + i * 150, -300, 300 + i * 150], C.w0, 0.28));
    sm.forEach(function (e, i) { tl.fromTo(e, { x: i % 2 ? -120 : 120, y: 60 }, { x: i % 2 ? 120 : -120, y: -80, duration: D + 1, ease: "none" }, pre(t0)); });
    par(back, t0, D, 0, -40); par(mid, t0, D, 0, -90); par(near, t0, D, 0, -200); cam(w, t0, D, 1.0, 1.1, "720 900");
  });

  /* 8. forgiveness and good pleasure: symbolic, warm light pouring through an immense doorway */
  scene("s8", T.s8, T.s9, C.k1, function (w, t0, D) {
    var back = G(w), mid = G(w), near = G(w);
    R(back, -200, -200, 1840, 1500, C.t0);
    var door = G(back); P(door, [560, 900, 560, 330, 720, 150, 880, 330, 880, 900], C.g); P(door, [600, 900, 600, 350, 720, 210, 840, 350, 840, 900], "#fff3cf");
    var gl = glow(back, 720, 520, 900, C.g, 0.85);
    S(back, "polyline", { points: "536,900 536,320 720,116 904,320 904,900", fill: "none", stroke: C.w2, "stroke-width": 26 }); S(back, "polyline", { points: "518,900 518,312 720,90 922,312 922,900", fill: "none", stroke: C.o2, "stroke-width": 5 });
    // receding rows of colossal pillars
    [[330, 150, 86], [160, 80, 110], [1110, 150, 86], [1280, 80, 110]].forEach(function (p, i) { pillar(back, p[0], p[1], 900, p[2], i < 2 ? C.t2 : C.o1, C.t0); });
    haze(back, C.t1, 0.2);
    P(mid, [-200, 900, 1640, 900, 1640, 1300, -200, 1300], C.t0); P(mid, [560, 900, 880, 900, 1280, 1100, 160, 1100], C.w2); P(mid, [620, 900, 820, 900, 1040, 1100, 400, 1100], C.o2, 0.8); P(mid, [680, 900, 760, 900, 860, 1100, 580, 1100], C.g, 0.75);
    for (var i = 0; i < 5; i++) R(mid, -200, 934 + i * 34, 1840, 3, C.k0, 0.35);
    var fan = G(mid), shs = [];
    [[-1, 0.14], [0, 0.2], [1, 0.14]].forEach(function (f) { shs.push(shaft(fan, 600, 840, 330, 320 + f[0] * 380, 1120 + f[0] * 380, 1100, C.g, f[1])); });
    shs.forEach(function (s, i) { tl.fromTo(s, { opacity: 0.55 }, { opacity: 1, duration: 2.4 + i * 0.5, ease: "sine.inOut", yoyo: true, repeat: rep(D + 1, 2.4 + i * 0.5) }, pre(t0)); });
    tl.fromTo(fan, { rotation: -3, svgOrigin: "720 330" }, { rotation: 3, svgOrigin: "720 330", duration: D + 1, ease: "sine.inOut" }, pre(t0));
    tl.fromTo(gl, { opacity: 0.6, scale: 0.9, svgOrigin: "720 520" }, { opacity: 1, scale: 1.1, svgOrigin: "720 520", duration: D + 1, ease: "sine.out" }, pre(t0));
    pillar(near, -10, -80, 1140, 190, C.t1, C.k0); pillar(near, 1450, -80, 1140, 190, C.w2, C.k0);
    var l1 = lantern(near, 250, 60, 0.9), l2 = lantern(near, 1190, 60, 0.9); swing(l1, t0, D, 3, 3.0); swing(l2, t0, D, 3, 3.4);
    dust(mid, 90, 360, 1080, 200, 1060, 81, C.g, t0, D, 30, -160);
    par(back, t0, D, 14); par(near, t0, D, -56); cam(w, t0, D, 1.0, 1.12, "720 560");
  });

  /* 9. the enjoyment of delusion: a golden city on the horizon that turns out to be nothing */
  scene("s9", T.s9, T.s10, C.t0, function (w, t0, D) {
    var far = G(w), mid = G(w), near = G(w), vanish = t0 + 7.3, r = rng(9);
    stars(far, 90, 19, 720, -500, t0, D, 9);
    var gl = glow(far, 720, 640, 620, C.g, 0.85);
    range(far, 690, 6, 30, 110, 91, C.t1, C.t0, -200, 1640);
    var city = G(far), ci = G(city);
    [[520, 150, 46], [580, 230, 56], [650, 320, 70], [735, 420, 84], [820, 300, 66], [890, 210, 54], [950, 130, 44], [470, 90, 40], [1000, 80, 38]].forEach(function (t) { var x = t[0], h = t[1], ww = t[2];
      R(ci, x - ww / 2, 690 - h, ww, h, C.o2); R(ci, x - ww / 2, 690 - h, ww * 0.42, h, C.g); P(ci, [x - ww / 2 - 6, 690 - h, x, 690 - h - ww * 0.9, x + ww / 2 + 6, 690 - h], C.o2); P(ci, [x - ww / 2 - 6, 690 - h, x, 690 - h - ww * 0.9, x, 690 - h], C.g);
      for (var k = 0; k < Math.floor(h / 60); k++) R(ci, x - 5, 690 - h + 26 + k * 56, 10, 20, "#fff3cf"); });
    var refl = P(far, [440, 692, 1030, 692, 960, 760, 510, 760], C.g, 0.35);
    // dunes
    P(mid, [-200, 700, 300, 660, 620, 720, 1000, 680, 1640, 730, 1640, 1300, -200, 1300], C.w1); P(mid, [300, 660, 620, 720, 520, 760, 180, 720], C.o1, 0.6); P(mid, [1000, 680, 1640, 730, 1640, 770, 900, 730], C.o1, 0.5);
    P(mid, [-200, 830, 420, 770, 900, 850, 1640, 800, 1640, 1300, -200, 1300], C.w0); P(mid, [420, 770, 900, 850, 760, 890, 300, 820], C.w2, 0.7);
    var steps = []; for (var i = 0; i < 11; i++) steps.push(P(mid, [1260 - i * 46, 1060 - i * 22, 1276 - i * 46, 1054 - i * 22, 1282 - i * 46, 1064 - i * 22, 1266 - i * 46, 1070 - i * 22], C.k0, 0));
    tl.to(steps, { opacity: 0.8, duration: 0.25, stagger: 0.42 }, t0 + 1.4);
    var trav = fig(mid, 760, 842, 44);
    // shimmer, then it is gone
    tl.fromTo(ci, { skewX: -1.2, svgOrigin: "720 690" }, { skewX: 1.2, svgOrigin: "720 690", duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: rep(vanish - t0 - 1.2, 0.5) }, pre(t0));
    tl.fromTo(gl, { scale: 0.92, svgOrigin: "720 640" }, { scale: 1.08, svgOrigin: "720 640", duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: rep(vanish - t0, 1.3) }, pre(t0));
    tl.to(ci, { skewX: 7, svgOrigin: "720 690", duration: 0.2, ease: "sine.inOut", yoyo: true, repeat: 7 }, vanish - 1.6);
    tl.to(city, { opacity: 0, duration: 2.0, ease: "power2.in" }, vanish).to(refl, { opacity: 0, duration: 1.6 }, vanish).to(gl, { opacity: 0.12, duration: 2.4 }, vanish);
    var dg = G(far, { style: "mix-blend-mode:screen" });
    for (i = 0; i < 80; i++) { var x = 460 + r() * 540, y = 300 + r() * 380, s = 3 + r() * 6, e = P(dg, [x, y - s, x + s, y, x, y + s, x - s, y], i % 2 ? C.g : C.o2, 0), st = vanish + (i % 24) * 0.06; tl.set(e, { opacity: 0.9 }, st); tl.to(e, { x: 380 + (i % 7) * 90, y: -140 - (i % 5) * 50, opacity: 0, duration: 2.6 + (i % 3) * 0.5, ease: "power1.in" }, st + 0.1); }
    var wind = []; for (i = 0; i < 6; i++) wind.push(P(mid, [-500, 560 + i * 60, -200, 556 + i * 60, -180, 560 + i * 60, -500, 564 + i * 60], C.t3, 0));
    wind.forEach(function (e, i) { var st = vanish + 1 + i * 0.45, c = 2.0; tl.fromTo(e, { x: 0, opacity: 0.5 }, { x: 2300, opacity: 0.5, duration: c, ease: "power1.inOut", repeat: rep(T.s10 - st, c) }, st); });
    P(near, [-200, 1010, 400, 960, 760, 1040, 1640, 990, 1640, 1300, -200, 1300], C.k0); P(near, [-200, 1010, 400, 960, 760, 1040, 620, 1050, 380, 980, -200, 1026], C.w1);
    par(far, t0, D, 30); par(near, t0, D, -70); cam(w, t0, D, 1.12, 1.0, "720 680");
  });

  /* 10. race toward forgiveness: distant figures hastening up a colossal stair toward a gate of light */
  scene("s10", T.s10, T.s11, C.t0, function (w, t0, D) {
    var far = G(w), mid = G(w), near = G(w);
    stars(far, 80, 29, 1200, -200, t0, D, 7);
    var gl = glow(far, 1180, 250, 760, C.g, 0.9);
    range(far, 760, 6, 200, 460, 101, C.t1, C.t0, -200, 1640); haze(far, C.t1, 0.3);
    range(far, 880, 5, 80, 240, 103, C.t2, C.t1, -300, 1100); haze(far, C.t2, 0.12);
    // the gate at the top
    P(mid, [1080, 330, 1080, 150, 1180, 60, 1280, 150, 1280, 330], C.w1); P(mid, [1112, 330, 1112, 168, 1180, 104, 1248, 168, 1248, 330], C.g); P(mid, [1134, 330, 1134, 180, 1180, 136, 1226, 180, 1226, 330], "#fff3cf");
    var sh = shaft(mid, 1112, 1248, 330, 380, 1100, 1100, C.g, 0.15);
    tl.fromTo(sh, { opacity: 0.6 }, { opacity: 1, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: rep(D + 1, 2.2) }, pre(t0));
    // the stair: lit treads, dark risers
    var n = 26, x0 = 60, y0 = 1060, x1 = 1120, y1 = 330, dx = (x1 - x0) / n, dy = (y1 - y0) / n;
    P(mid, [x0 - 300, y0 + 60, x0, y0, x1, y1, x1 + 200, y1, x1 + 420, 1300, x0 - 300, 1300], C.w0);
    for (var i = 0; i < n; i++) { var sx = x0 + i * dx, sy = y0 + i * dy; R(mid, sx, sy + dy, dx + 190, -dy, C.w1); R(mid, sx, sy + dy, dx + 190, 9, i > n - 9 ? C.g : C.o1); R(mid, sx, sy + dy + 9, dx * 0.9, -dy - 9, C.w2, 0.7); }
    // the ones racing: small silhouettes climbing at different speeds, some overtaking
    var runners = [[0.02, 0.62, 34], [0.0, 0.78, 30], [0.1, 0.55, 28], [0.16, 0.9, 26], [0.24, 0.7, 24], [0.3, 0.97, 22], [0.4, 0.84, 20], [0.05, 0.46, 32]];
    runners.forEach(function (rn, k) { var g = G(mid), f = fig(g, 0, 0, rn[2] * 1.5), ax = x0 + 120 + rn[0] * (x1 - x0), ay = y0 + rn[0] * (y1 - y0), bx = x0 + 60 + rn[1] * (x1 - x0), by2 = y0 + rn[1] * (y1 - y0);
      tl.fromTo(g, { x: ax, y: ay, scale: 1 }, { x: bx, y: by2, scale: 0.6, duration: D + 1, ease: k % 2 ? "power1.out" : "sine.inOut" }, pre(t0));
      tl.fromTo(f, { y: 0 }, { y: -7, duration: 0.2 + k * 0.012, ease: "power1.out", yoyo: true, repeat: rep(D + 1, 0.2 + k * 0.012) }, pre(t0)); });
    pillar(near, 40, -100, 1140, 170, C.t1, C.k0); P(near, [1540, 1300, 1540, 700, 1380, 760, 1300, 1300], C.k0);
    var l1 = lantern(near, 290, 150, 1.1); swing(l1, t0, D, 4, 2.5);
    dust(mid, 60, 300, 1300, 100, 900, 111, C.g, t0, D, -40, 80);
    par(far, t0, D, 50, 20); par(near, t0, D, -90, -30); cam(w, t0, D, 1.14, 1.0, "1100 400");
  });

  /* 11. a Garden as wide as the heaven and the earth: symbolic, light along the whole horizon; the view keeps widening */
  scene("s11", T.s11, T.s12, C.t0, function (w, t0, D) {
    var far = G(w), mid = G(w);
    R(far, -3000, -2000, 7440, 4000, C.t0);
    stars(far, 260, 39, 720, 200, t0, D, 10);
    var band = G(far); R(band, -3000, 560, 7440, 150, C.o2, 0.5); R(band, -3000, 600, 7440, 90, C.g, 0.8); R(band, -3000, 630, 7440, 40, "#fff3cf", 0.95);
    for (var i = -6; i <= 6; i++) glow(far, 720 + i * 520, 650, 560, C.g, 0.6);
    tl.fromTo(band, { opacity: 0.75 }, { opacity: 1, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: rep(D + 1, 2.4) }, pre(t0));
    // the earth: a plain reflecting the light
    R(mid, -3000, 690, 7440, 2400, C.k1); for (i = -14; i <= 14; i++) P(mid, [720 + i * 46, 690, 720 + i * 46 + 18, 690, 720 + i * 330 + 150, 2200, 720 + i * 330, 2200], C.o1, 0.22);
    R(mid, -3000, 690, 7440, 16, C.g, 0.7);
    // an endless colonnade to both sides
    for (i = -9; i <= 9; i++) { var x = 720 + i * 380 + (i >= 0 ? 190 : 190); var g = G(mid); R(g, x - 54, -700, 108, 1400, C.k0); R(g, x - 54, -700, 16, 1400, C.o2, 0.9); R(g, x + 38, -700, 16, 1400, C.o2, 0.5); R(g, x - 80, 660, 160, 44, C.k0); R(g, x - 80, 660, 160, 8, C.o2, 0.8);
      for (var k = 0; k < 3; k++) fig(mid, x - 190 + k * 26, 706, 20 + (k % 2) * 6, C.k0); }
    var shs = G(mid); for (i = -9; i <= 9; i++) shaft(shs, 720 + i * 380 - 110, 720 + i * 380 + 110, 640, 720 + i * 620 - 340, 720 + i * 620 + 340, 2200, C.g, 0.07);
    dust(mid, 80, 0, 1440, 300, 1000, 121, C.g, t0, D, 0, -120);
    // start close; pull back and back, and it is still wider than the frame
    tl.fromTo(w, { scale: 2.6, svgOrigin: "720 660" }, { scale: 0.42, svgOrigin: "720 660", duration: D + 1, ease: "power1.inOut" }, pre(t0));
  });

  /* 12. prepared for those who believe in Allah and His messengers: great doors opening */
  scene("s12", T.s12, T.s13, C.k1, function (w, t0, D, svg) {
    var back = G(w), mid = G(w), near = G(w);
    R(back, -200, -200, 1840, 1500, C.k1);
    var cp = S(S(svg, "defs", {}), "clipPath", { id: "dr12" }); P(cp, [460, 900, 460, 300, 720, 40, 980, 300, 980, 900], "#000");
    var inner = G(back, { "clip-path": "url(#dr12)" }); R(inner, 400, 0, 640, 920, "#fff3cf"); var ig = glow(inner, 720, 500, 520, C.g, 0.9); R(inner, 400, 640, 640, 260, C.g, 0.7);
    var gl = glow(back, 720, 520, 980, C.g, 0.8); gsap.set(gl, { opacity: 0.1 });
    // wall
    P(back, [-200, -200, 1640, -200, 1640, 1300, -200, 1300, -200, -200, 460, 900, 980, 900, 980, 300, 720, 40, 460, 300, 460, 900], C.t0).setAttribute("fill-rule", "evenodd");
    for (var i = 0; i < 9; i++) for (var j = 0; j < 7; j++) { var bx = -80 + j * 240 + (i % 2) * 120, by = 60 + i * 110; if (bx > 330 && bx < 1010) continue; R(back, bx, by, 190, 4, C.t1, 0.6); }
    S(back, "polyline", { points: "430,900 430,288 720,0 1010,288 1010,900", fill: "none", stroke: C.w2, "stroke-width": 30 }); S(back, "polyline", { points: "410,900 410,280 720,-28 1030,280 1030,900", fill: "none", stroke: C.o2, "stroke-width": 5 });
    // the two leaves of the door
    function leaf(side) { var g = G(back), hx = side < 0 ? 460 : 980, pts = side < 0 ? [460, 900, 460, 300, 720, 40, 720, 900] : [980, 900, 980, 300, 720, 40, 720, 900];
      P(g, pts, C.w1); P(g, side < 0 ? [500, 860, 500, 320, 690, 130, 690, 860] : [940, 860, 940, 320, 750, 130, 750, 860], C.w2);
      for (var k = 0; k < 5; k++) { var y = 360 + k * 100; R(g, side < 0 ? 520 : 770, y, 150, 6, C.o2, 0.9); P(g, [(side < 0 ? 595 : 845), y + 30, (side < 0 ? 615 : 865), y + 50, (side < 0 ? 595 : 845), y + 70, (side < 0 ? 575 : 825), y + 50], C.g); }
      tl.to(g, { scaleX: 0.07, svgOrigin: hx + " 500", duration: 4.2, ease: "power2.inOut" }, t0 + 0.6); return g; }
    leaf(-1); leaf(1);
    tl.to(gl, { opacity: 1, duration: 4.4, ease: "power2.inOut" }, t0 + 0.8);
    tl.fromTo(ig, { scale: 0.9, svgOrigin: "720 500" }, { scale: 1.15, svgOrigin: "720 500", duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: rep(D, 1.6) }, t0);
    // steps, spilling light, and a few small figures at the threshold
    P(mid, [-200, 900, 1640, 900, 1640, 1300, -200, 1300], C.t0);
    for (i = 0; i < 5; i++) { R(mid, 380 - i * 70, 900 + i * 36, 680 + i * 140, 36, i % 2 ? C.w1 : C.w0); R(mid, 380 - i * 70, 900 + i * 36, 680 + i * 140, 6, C.o1, 0.8); }
    var spill = G(mid), sp = shaft(spill, 470, 970, 900, 140, 1300, 1100, C.g, 0.2); gsap.set(spill, { opacity: 0 });
    tl.to(spill, { opacity: 1, duration: 4, ease: "power2.inOut" }, t0 + 1.0);
    var up = shaft(mid, 480, 960, 300, 60, 1380, -200, C.g, 0.07); gsap.set(up, { opacity: 0 }); tl.to(up, { opacity: 1, duration: 4, ease: "power2.inOut" }, t0 + 1.6);
    [[560, 936, 40], [640, 972, 48], [800, 972, 46], [880, 936, 38], [720, 1008, 54]].forEach(function (f, k) { var g = fig(mid, f[0], f[1], f[2]); tl.from(g, { opacity: 0, y: 30, duration: 0.8, ease: "power2.out" }, t0 + 0.4 + k * 0.25); });
    pillar(near, 120, -100, 1140, 150, C.t1, C.k0); pillar(near, 1320, -100, 1140, 150, C.w2, C.k0);
    var l1 = lantern(near, 300, 200, 1.1), l2 = lantern(near, 1140, 200, 1.1); swing(l1, t0, D, 4, 2.7); swing(l2, t0, D, 4, 3.1);
    dust(mid, 70, 420, 1020, 300, 1050, 131, C.g, t0 + 2, D - 2, 0, 130);
    par(near, t0, D, -40); cam(w, t0, D, 1.0, 1.1, "720 560");
  });

  /* 13. that is the bounty of Allah, He gives it to whom He wills: light descending over a wide land */
  scene("s13", T.s13, T.end, C.t0, function (w, t0, D) {
    var far = G(w), mid = G(w), near = G(w);
    stars(far, 70, 49, 720, -400, t0, D, 6);
    glow(far, 720, -60, 900, C.g, 0.8);
    range(far, 600, 6, 160, 380, 141, C.t1, C.t0, -200, 1640); haze(far, C.t1, 0.28);
    range(far, 720, 5, 100, 260, 143, C.t2, C.t1, -200, 1640); haze(far, C.t2, 0.14);
    range(mid, 860, 4, 60, 180, 147, C.t3, C.t1, -200, 1640);
    // a river catching the light
    P(mid, [704, 700, 740, 700, 830, 790, 720, 880, 900, 1010, 800, 1300, 420, 1300, 640, 1010, 540, 880, 690, 790], C.o2, 0.85); P(mid, [714, 700, 732, 700, 800, 790, 690, 880, 850, 1010, 720, 1300, 500, 1300, 680, 1010, 580, 880, 712, 790], C.g, 0.9);
    // homes with lit windows: provision spread out in this life
    [[220, 900, 1], [330, 930, 0.8], [1120, 890, 1], [1240, 925, 0.85], [470, 960, 0.7], [1010, 955, 0.7]].forEach(function (h2) { var x = h2[0], y = h2[1], s = h2[2]; R(mid, x - 40 * s, y - 60 * s, 80 * s, 60 * s, C.k0); P(mid, [x - 50 * s, y - 60 * s, x, y - 100 * s, x + 50 * s, y - 60 * s], C.k0); R(mid, x - 10 * s, y - 42 * s, 20 * s, 24 * s, C.g); });
    var shs = []; [[200, 0.13, 260], [520, 0.18, 220], [860, 0.2, 260], [1180, 0.13, 240]].forEach(function (s, i) { var g = G(mid); shs.push(g); shaft(g, s[0] - 30, s[0] + s[2] * 0.5, -80, s[0] - s[2], s[0] + s[2], 1100, C.g, s[1]); });
    shs.forEach(function (g, i) { tl.fromTo(g, { x: i % 2 ? 70 : -70, opacity: 0.5 }, { x: i % 2 ? -70 : 70, opacity: 1, duration: D + 1, ease: "sine.inOut" }, pre(t0)); });
    var r = rng(13), mg = G(mid, { style: "mix-blend-mode:screen" });
    for (var i = 0; i < 90; i++) { var x = r() * 1440, s = 2.5 + r() * 5, e = P(mg, [x, -40 - s * 2, x + s, -40, x, -40 + s * 2, x - s, -40], i % 3 ? C.g : "#fff3cf", 0), cyc = 3.2 + r() * 2.4, st = pre(t0) + r() * 3;
      tl.fromTo(e, { y: 0, opacity: 0 }, { keyframes: { opacity: [0, 0.95, 0.95, 0], y: [0, 300, 640, 940] }, duration: cyc, ease: "none", repeat: rep(D + 0.5 - (st - t0), cyc) }, st); }
    P(near, [-200, 1020, 380, 980, 800, 1050, 1640, 1000, 1640, 1300, -200, 1300], C.k0);
    par(far, t0, D, 30); par(near, t0, D, -60); cam(w, t0, D, 1.1, 1.0, "720 640");
    tl.to("#fade", { opacity: 1, duration: 0.8, ease: "power2.in" }, T.end - 0.85);
  });

  window.__timelines["main"] = tl; tl.seek(0);
})();
