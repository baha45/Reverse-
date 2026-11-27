(function () {
  var s = stageSvg(), r = rng(9), tl = gsap.timeline({ paused: true }), INK = "#3a2a1e", GOLD = "#c9a13b";
  window.__timelines = window.__timelines || {};
  var d = S(s, "defs", {});
  d.innerHTML = '<clipPath id="in"><rect x="96" y="96" width="1248" height="902" rx="6"/></clipPath><filter id="pg"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .34  0 0 0 0 .2  0 0 0 .4 -.1"/></filter>' +
    '<pattern id="dia" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="#22386e"/><path d="M28 4 L52 28 L28 52 L4 28 Z" fill="none" stroke="#c9a13b" stroke-width="3"/><circle cx="28" cy="28" r="6" fill="#c8452c"/><circle cx="0" cy="0" r="5" fill="#c9a13b"/><circle cx="56" cy="0" r="5" fill="#c9a13b"/><circle cx="0" cy="56" r="5" fill="#c9a13b"/><circle cx="56" cy="56" r="5" fill="#c9a13b"/></pattern>';
  S(s, "rect", { width: W, height: H, fill: "#efe1bd" });
  S(s, "rect", { x: 36, y: 36, width: 1368, height: 1022, fill: "url(#dia)", stroke: INK, "stroke-width": 3 });
  S(s, "rect", { x: 84, y: 84, width: 1272, height: 926, fill: GOLD, stroke: INK, "stroke-width": 3 });
  var g = G(s, { "clip-path": "url(#in)" });
  var sky = S(g, "rect", { x: 96, y: 96, width: 1248, height: 902, fill: "#2c4a8a" });
  var motes = []; for (var i = 0; i < 60; i++) { var mx = 120 + r() * 1200, my = 120 + r() * 520; motes.push(S(g, "path", { fill: "none", stroke: "#a9812a", "stroke-width": 2, d: "M" + mx + " " + my + " q8 -10 16 0 q-8 10 -16 0", opacity: 0 })); }
  var sunO = G(g, { transform: "translate(1120 260)" }), sun = G(sunO), rays = G(sun);
  for (i = 0; i < 24; i++) S(rays, "path", { fill: i % 2 ? "#c8452c" : "#f4d77a", stroke: INK, "stroke-width": 2, d: "M-10 -112 L0 -" + (i % 2 ? 168 : 150) + " L10 -112 Z", transform: "rotate(" + i * 15 + ")" });
  S(sun, "circle", { r: 108, fill: "#f0c94f", stroke: INK, "stroke-width": 3 }); S(sun, "circle", { r: 84, fill: "none", stroke: "#c8452c", "stroke-width": 3 });
  function mound(cx, by, w, h, f) {
    var n = 9, pts = [], dd; for (var k = 0; k <= n; k++) { var a = Math.PI * (1 - k / n); pts.push([cx + Math.cos(a) * w, by - Math.sin(a) * h]); }
    dd = "M" + pts[0][0] + " " + pts[0][1];
    for (k = 1; k <= n; k++) { var mxp = (pts[k - 1][0] + pts[k][0]) / 2, myp = (pts[k - 1][1] + pts[k][1]) / 2, nx = mxp - cx, ny = (myp - by) * (w / h), len = Math.sqrt(nx * nx + ny * ny) || 1; dd += " Q" + (mxp + (nx / len) * 34) + " " + (myp + (ny / len) * 34) + " " + pts[k][0] + " " + pts[k][1]; }
    var p = S(g, "path", { fill: f, stroke: INK, "stroke-width": 3, d: dd + " V1000 H" + (cx - w) + " Z" });
    for (k = 0; k < 9; k++) { var a2 = Math.PI * (0.15 + 0.7 * r()), q = 0.3 + r() * 0.5, x = cx + Math.cos(a2) * w * q, y = by - Math.sin(a2) * h * q; S(g, "path", { fill: "none", stroke: INK, "stroke-width": 2, d: "M" + (x - 12) + " " + y + " q6 -16 12 0 q6 -16 12 0" }); }
    return p;
  }
  var m1 = mound(330, 810, 430, 300, "#d9a79a"), m2 = mound(1120, 810, 420, 260, "#b9a6c8"), m3 = mound(720, 830, 520, 200, "#8fb39a");
  function cloud(x, y, k, f) { var o = G(g, { transform: "translate(" + x + " " + y + ") scale(" + k + ")" }), c = G(o);
    S(c, "path", { fill: f, stroke: INK, "stroke-width": 3 / k, d: "M-150 20 q-40 -10 -26 -40 q20 -34 60 -18 q10 -44 62 -40 q46 4 54 40 q44 -22 70 10 q22 34 -16 50 q30 22 2 44 q-30 16 -56 -6 q-22 30 -62 18 q-34 -12 -30 -40 q-40 18 -62 -6 q-12 -8 4 -12 Z" });
    S(c, "path", { fill: "none", stroke: INK, "stroke-width": 3 / k, d: "M-90 6 q20 -24 44 -4 q10 14 -6 22 M0 -30 q30 -16 46 10 q4 16 -12 20 M70 20 q24 -14 38 6" }); return c; }
  var rain = []; for (i = 0; i < 90; i++) { var rx = 130 + r() * 1180, ry = 300 + r() * 80; rain.push(S(g, "path", { stroke: "#f4efe2", "stroke-width": 3, "stroke-linecap": "round", d: "M" + rx + " " + ry + " l-6 30", opacity: 0 })); }
  var clouds = [cloud(380, 250, 1.5, "#f4efe2"), cloud(820, 200, 1.7, "#e7e2d3"), cloud(1150, 290, 1.3, "#f4efe2")];
  var ground = S(g, "rect", { x: 96, y: 800, width: 1248, height: 200, fill: "#3f8a6b", stroke: INK, "stroke-width": 3 });
  var tufts = []; for (i = 0; i < 70; i++) { var tx = 110 + r() * 1220, ty = 830 + r() * 150; tufts.push(S(g, "path", { fill: "none", stroke: "#1f5a44", "stroke-width": 2.5, "stroke-linecap": "round", d: "M" + tx + " " + ty + " q-6 -14 -12 -18 M" + tx + " " + ty + " q0 -16 2 -24 M" + tx + " " + ty + " q6 -12 14 -16" })); }
  var puddles = []; for (i = 0; i < 5; i++) { var pg2 = G(G(g, { transform: "translate(" + (180 + i * 250) + " " + (890 + (i % 2) * 50) + ")" })); S(pg2, "ellipse", { rx: 60, ry: 14, fill: "#7fb6c9", stroke: INK, "stroke-width": 2.5 }); S(pg2, "ellipse", { rx: 34, ry: 7, fill: "none", stroke: "#f4efe2", "stroke-width": 2 }); puddles.push(pg2); }
  var plants = [], stems = [], leafs = [];
  for (i = 0; i < 7; i++) {
    var px = 210 + i * 170, by = 846 + (i % 2) * 26, h = 340 + (i % 3) * 50, dir = i % 2 ? 1 : -1;
    var base = G(g, { transform: "translate(" + px + " " + by + ")" }), grow = G(base), lean = G(grow);
    stems.push(S(lean, "path", { fill: "#2f6b4f", stroke: INK, "stroke-width": 2.5, d: "M-7 0 L-5 -66 L1 -46 L6 -80 L7 0 Z" }));
    var up = G(lean);
    S(up, "path", { fill: "none", stroke: INK, "stroke-width": 13, "stroke-linecap": "round", d: "M0 -50 V" + -h });
    var st2 = S(up, "path", { fill: "none", stroke: "#2f6b4f", "stroke-width": 8, "stroke-linecap": "round", d: "M0 -50 V" + -h });
    var pl = { grow: grow, lean: lean, up: up, dir: dir, lv: [], petals: [], strokeStem: st2 };
    for (var j = 0; j < 5; j++) { var ly = -h * (0.2 + j * 0.17), L = 96 - j * 9; [-1, 1].forEach(function (sd) {
      var lg = G(G(up, { transform: "translate(0 " + ly + ")" })); leafs.push(S(lg, "path", { fill: "#58a67c", stroke: INK, "stroke-width": 2.5, d: "M0 0 Q" + sd * L * 0.5 + " -40 " + sd * L + " -22 Q" + sd * L * 0.45 + " 14 0 0 Z M0 0 L" + sd * L * 0.8 + " -16" })); pl.lv.push({ g: lg, sd: sd, j: j }); }); }
    var head = G(G(up, { transform: "translate(0 " + -h + ")" }));
    for (var p = 0; p < 8; p++) { var po = G(head, { transform: "rotate(" + p * 45 + ")" }); pl.petals.push(S(G(po), "ellipse", { cx: 0, cy: -30, rx: 13, ry: 30, fill: i % 2 ? "#c8452c" : "#f4efe2", stroke: INK, "stroke-width": 2.5 })); }
    pl.loose = []; for (var q = 0; q < 4; q++) pl.loose.push(S(grow, "ellipse", { cx: (q - 1.5) * 18, cy: -h, rx: 11, ry: 24, fill: i % 2 ? "#c8452c" : "#f4efe2", stroke: INK, "stroke-width": 2.5, opacity: 0 }));
    pl.eye = S(head, "circle", { r: 14, fill: GOLD, stroke: INK, "stroke-width": 2.5 }); pl.head = head;
    plants.push(pl);
  }
  var wind = []; for (i = 0; i < 8; i++) wind.push(S(g, "path", { fill: "none", stroke: "#f4efe2", "stroke-width": 3, "stroke-linecap": "round", d: "M" + (-300) + " " + (360 + (i % 4) * 90) + " h120 q34 0 34 -24 q0 -22 -22 -20 q-14 2 -12 14", opacity: 0 }));
  var bits = []; for (i = 0; i < 30; i++) { var bo = G(g, { transform: "translate(" + (140 + r() * 1100) + " " + (780 + r() * 170) + ")" }); bits.push(S(G(bo), "path", { fill: "#7a5c38", stroke: INK, "stroke-width": 2.5, d: "M0 0 Q30 -26 66 -4 Q32 16 0 0 Z", opacity: 0, transform: "rotate(" + r() * 360 + ")" })); }
  [[60, 60], [1380, 60], [60, 1034], [1380, 1034]].forEach(function (c) { S(s, "circle", { cx: c[0], cy: c[1], r: 22, fill: GOLD, stroke: INK, "stroke-width": 3 }); S(s, "path", { fill: "#c8452c", stroke: INK, "stroke-width": 2, d: "M" + c[0] + " " + (c[1] - 14) + " L" + (c[0] + 14) + " " + c[1] + " L" + c[0] + " " + (c[1] + 14) + " L" + (c[0] - 14) + " " + c[1] + " Z" }); });
  S(s, "rect", { x: 96, y: 96, width: 1248, height: 902, fill: "none", stroke: INK, "stroke-width": 4, rx: 6 });
  S(s, "rect", { width: W, height: H, filter: "url(#pg)", opacity: 0.55, style: "mix-blend-mode:multiply" });

  // rain and growth
  gsap.set(sun, { y: -520 });
  clouds.forEach(function (c, i) { tl.to(c, { x: (i % 2 ? -30 : 30), duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: rep(TY, 1.4) }, 0); });
  rain.forEach(function (e, i) { var st = 0.1 + (i % 15) * 0.04, c = 0.6, n = Math.floor((TY - 0.3 - st) / c); tl.fromTo(e, { y: 0, opacity: 1 }, { y: 520, opacity: 1, duration: c, ease: "none", repeat: Math.max(0, n - 1) }, st); tl.set(e, { opacity: 0 }, st + Math.max(1, n) * c); });
  tl.from(puddles, { scale: 0, svgOrigin: "0 0", duration: 0.6, ease: "back.out(2)", stagger: 0.25 }, 0.6);
  plants.forEach(function (p, i) {
    var st = 0.25 + i * 0.18;
    tl.from(p.grow, { scaleY: 0, svgOrigin: "0 0", duration: 1.4, ease: "power3.out" }, st);
    p.lv.forEach(function (l) { tl.from(l.g, { scale: 0, svgOrigin: "0 0", duration: 0.5, ease: "back.out(2.2)" }, st + 0.6 + l.j * 0.14); });
    tl.from(p.petals, { scale: 0, svgOrigin: "0 0", duration: 0.5, ease: "back.out(2.6)", stagger: 0.04 }, st + 1.5);
    tl.from(p.eye, { scale: 0, svgOrigin: "0 0", duration: 0.4, ease: "back.out(3)" }, st + 1.4);
    tl.to(p.head, { rotation: 20, svgOrigin: "0 0", duration: 2.2, ease: "sine.inOut" }, st + 2.0);
  });
  // it dries and turns yellow
  clouds.forEach(function (c, i) { tl.to(c, { y: -520, duration: 1.6, ease: "power2.in" }, TY - 0.3 + i * 0.12); });
  tl.to(puddles, { scale: 0, svgOrigin: "0 0", duration: 1.2, ease: "power2.in", stagger: 0.1 }, TY);
  tl.to(sun, { y: 0, duration: 1.8, ease: "back.out(1.2)" }, TY + 0.4);
  tl.to(rays, { rotation: 120, svgOrigin: "0 0", duration: TEND - TY, ease: "none" }, TY);
  tl.to(sky, { fill: "#c9a13b", duration: 2.6, ease: "sine.inOut" }, TY + 0.4);
  tl.to(motes, { opacity: 1, duration: 1.5, stagger: 0.02 }, TY + 1.6);
  tl.to(m1, { fill: "#dcb98c", duration: 3 }, TY + 0.8).to(m2, { fill: "#cfa98c", duration: 3 }, TY + 0.8).to(m3, { fill: "#b7a66c", duration: 3 }, TY + 0.8).to(ground, { fill: "#b99a4a", duration: 3 }, TY + 0.8).to(tufts, { stroke: INK, duration: 3 }, TY + 0.8);
  tl.to(leafs, { fill: "#e2b93f", duration: 2.8, ease: "power1.inOut", stagger: 0.02 }, TY + 1.0);
  plants.forEach(function (p, i) {
    tl.to([p.strokeStem], { stroke: "#8c6d24", duration: 2.8 }, TY + 1.2); tl.to(stems[i], { fill: "#8c6d24", duration: 2.8 }, TY + 1.2);
    tl.to(p.petals, { scale: 0.15, opacity: 0, svgOrigin: "0 0", duration: 0.9, ease: "power2.in", stagger: 0.08 }, TY + 1.4 + i * 0.05);
    p.loose.forEach(function (pt, k) { var st = TY + 1.6 + k * 0.22 + i * 0.05; tl.set(pt, { opacity: 1 }, st); tl.to(pt, { y: 330 + (i % 3) * 50 + k * 8, x: (k % 2 ? 70 : -70) + k * 10, rotation: (k % 2 ? 260 : -220), transformOrigin: "50% 50%", duration: 1.9, ease: "sine.in" }, st); tl.to(pt, { fill: "#8c6d24", duration: 1.5 }, st + 1.9); tl.to(pt, { opacity: 0, duration: 1 }, TH + 0.5); });
    tl.to(p.lean, { rotation: 16 * p.dir, svgOrigin: "0 0", duration: 3.2, ease: "power2.inOut" }, TY + 1.8);
    p.lv.forEach(function (l) { tl.to(l.g, { rotation: l.sd * 44, svgOrigin: "0 0", duration: 2.4, ease: "power2.inOut" }, TY + 2.0 + l.j * 0.1); });
    tl.to(p.eye, { fill: "#8c6d24", scale: 0.8, svgOrigin: "0 0", duration: 2 }, TY + 2.2);
  });
  // it becomes broken stubble
  tl.to(sky, { fill: "#a9a08a", duration: 2.2 }, TH).to(motes, { opacity: 0, duration: 1 }, TH);
  tl.to(m1, { fill: "#b7a596", duration: 2.2 }, TH).to(m2, { fill: "#a79c98", duration: 2.2 }, TH).to(m3, { fill: "#96937c", duration: 2.2 }, TH).to(ground, { fill: "#8c7758", duration: 2.2 }, TH);
  tl.to(leafs, { fill: "#7a5c38", duration: 1.4 }, TH);
  plants.forEach(function (p, i) {
    tl.to([p.strokeStem], { stroke: "#5a4127", duration: 1.4 }, TH); tl.to(stems[i], { fill: "#5a4127", duration: 1.4 }, TH);
    var st = TH + 1.0 + i * 0.18;
    tl.to(p.up, { rotation: p.dir * 100, y: 44, svgOrigin: "0 -52", duration: 0.8, ease: "bounce.out" }, st);
    p.lv.forEach(function (l) { if ((l.j + i) % 2) tl.to(l.g, { x: p.dir * (40 + l.j * 36), y: 20 + l.j * 14, rotation: l.sd * 190, svgOrigin: "0 0", duration: 0.9, ease: "power2.out" }, st + 0.2); });
  });
  wind.forEach(function (w, i) { var st = TH + 1.4 + i * 0.35, c = 2.4; tl.fromTo(w, { x: 0, opacity: 0.95 }, { x: 1900, opacity: 0.95, duration: c, ease: "power1.inOut", repeat: rep(TEND - st, c) }, st); });
  bits.forEach(function (b, i) { var st = TH + 1.8 + (i % 15) * 0.17; tl.set(b, { opacity: 1 }, st); tl.to(b, { x: 460 + (i % 5) * 120, y: -200 - (i % 6) * 50, rotation: 380, svgOrigin: "0 0", opacity: 0, duration: 2.6, ease: "power1.in" }, st + 0.4); });
  window.__timelines["main"] = tl; tl.seek(0);
})();
