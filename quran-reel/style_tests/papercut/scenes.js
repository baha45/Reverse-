(function () {
  var s = stageSvg(), r = rng(5), tl = gsap.timeline({ paused: true });
  window.__timelines = window.__timelines || {};
  var d = S(s, "defs", {});
  d.innerHTML = '<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#2a1c10" flood-opacity=".38"/></filter>' +
    '<filter id="sh2" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#2a1c10" flood-opacity=".36"/></filter>' +
    '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .27  0 0 0 0 .18  0 0 0 .55 -.12"/></filter>' +
    '<radialGradient id="vg" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1c10" stop-opacity=".45"/></radialGradient>';
  var sky = S(s, "rect", { width: W, height: H, fill: "#cfd8cf" });
  var world = G(s);
  var sunO = G(world, { transform: "translate(1130 240)" }), sun = G(sunO);
  var sunA = S(sun, "circle", { r: 150, fill: "#f1cf7a", filter: "url(#sh)" }), sunB = S(sun, "circle", { r: 104, fill: "#e6ac3c", filter: "url(#sh2)" });
  function cloud(x, y, k, f) { var o = G(world, { transform: "translate(" + x + " " + y + ") scale(" + k + ")" }), g = G(o); S(g, "path", { fill: f, filter: "url(#sh)", d: "M-170 50 a70 70 0 0 1 30 -130 a95 95 0 0 1 175 -34 a80 80 0 0 1 130 84 a56 56 0 0 1 -14 80 Z" }); return g; }
  var hill1 = S(world, "path", { fill: "#bcc4a2", filter: "url(#sh)", d: "M-80 640 Q260 500 560 610 T1120 560 T1520 620 V1100 H-80 Z" });
  var cBack = [cloud(560, 300, 0.9, "#c6d0cf")];
  var hill2 = S(world, "path", { fill: "#93a379", filter: "url(#sh)", d: "M-80 720 Q340 600 700 700 T1520 660 V1100 H-80 Z" });
  var hill3 = S(world, "path", { fill: "#6c825d", filter: "url(#sh)", d: "M-80 790 Q420 700 820 780 T1520 750 V1100 H-80 Z" });
  var clouds = [cloud(330, 230, 1.25, "#9fb0b4"), cloud(800, 170, 1.5, "#8799a0"), cloud(1210, 250, 1.2, "#aebcbe")];
  var fair = cloud(260, 170, 0.8, "#f3ead8");
  var rain = [];
  for (var i = 0; i < 70; i++) { var x = 60 + r() * 1320, y = 300 + r() * 120; rain.push(S(world, "rect", { x: x, y: y, width: 7, height: 34 + r() * 20, rx: 3, fill: "#5f8799", opacity: 0, transform: "rotate(12 " + x + " " + y + ")" })); }
  var soil1 = S(world, "path", { fill: "#8b6a49", filter: "url(#sh)", d: "M-80 900 Q200 880 420 898 T860 890 T1520 900 V1100 H-80 Z" });
  var plants = [], stems = [], leafA = [], leafB = [], leaves = [];
  for (i = 0; i < 8; i++) {
    var px = 140 + i * 166 + (r() - 0.5) * 40, h = 350 + r() * 150, dir = r() > 0.5 ? 1 : -1;
    var base = G(world, { transform: "translate(" + px + " 912)" }), grow = G(base), lean = G(grow);
    stems.push(S(lean, "path", { fill: "#4c7446", filter: "url(#sh2)", d: "M-11 0 L-9 -84 L-2 -64 L4 -92 L11 0 Z" }));
    var up = G(lean), upi = G(up);
    stems.push(S(upi, "path", { fill: "#4c7446", filter: "url(#sh2)", d: "M-10 -60 Q" + dir * 14 + " " + -h / 2 + " -3 " + -h + " L3 " + -h + " Q" + (dir * 14 + 18) + " " + -h / 2 + " 10 -60 Z" }));
    var pl = { grow: grow, lean: lean, up: upi, dir: dir, lv: [], amt: r(), h: h };
    for (var j = 0; j < 5; j++) {
      var ly = -h * (0.24 + j * 0.16), sd = j % 2 ? 1 : -1, L = 124 - j * 10;
      var lo = G(upi, { transform: "translate(" + dir * 6 + " " + ly + ")" }), lg = G(lo);
      var lp = S(lg, "path", { fill: j % 2 ? "#6f9a58" : "#547f49", filter: "url(#sh2)", d: "M0 0 Q" + sd * L * 0.5 + " -56 " + sd * L + " -30 Q" + sd * L * 0.5 + " 14 0 0 Z" });
      (j % 2 ? leafA : leafB).push(lp); pl.lv.push({ g: lg, sd: sd }); leaves.push(lg);
    }
    var bo = G(upi, { transform: "translate(0 " + (-h + 14) + ")" }), bg = G(bo);
    leafA.push(S(bg, "path", { fill: "#6f9a58", filter: "url(#sh2)", d: "M0 0 q-40 -56 0 -120 q40 64 0 120 Z" })); pl.bud = bg;
    plants.push(pl);
  }
  var bits = [];
  for (i = 0; i < 34; i++) { var bx = 60 + r() * 1100, by = 760 + r() * 150; var bo2 = G(world, { transform: "translate(" + bx + " " + by + ") scale(" + (0.6 + r() * 0.9) + ")" }); bits.push(S(G(bo2), "path", { fill: i % 2 ? "#8a6a44" : "#a58456", filter: "url(#sh2)", d: "M0 0 Q14 -14 34 -2 Q16 9 0 0 Z", opacity: 0 })); }
  var soil2 = S(world, "path", { fill: "#6f5238", filter: "url(#sh)", d: "M-80 980 Q300 950 640 976 T1520 968 V1100 H-80 Z" });
  var soil3 = S(world, "path", { fill: "#553e2a", filter: "url(#sh)", d: "M-80 1050 Q400 1020 800 1044 T1520 1040 V1100 H-80 Z" });
  S(s, "rect", { width: W, height: H, filter: "url(#grain)", opacity: 0.5, style: "mix-blend-mode:multiply" });
  S(s, "rect", { width: W, height: H, fill: "url(#vg)" });

  // camera: slow push in, layers drift at different speeds (parallax)
  tl.fromTo(world, { scale: 1.0, svgOrigin: "720 700" }, { scale: 1.07, svgOrigin: "720 700", duration: TEND, ease: "none" }, 0);
  tl.to(hill1, { x: -34, duration: TEND, ease: "none" }, 0).to(hill2, { x: -18, duration: TEND, ease: "none" }, 0).to(hill3, { x: 14, duration: TEND, ease: "none" }, 0);
  // rain and growth
  gsap.set(sun, { y: 620 }); gsap.set(fair, { x: -900 });
  clouds.concat(cBack).forEach(function (c, i) { tl.to(c, { x: 40 + i * 14, duration: TY, ease: "none" }, 0); });
  rain.forEach(function (e, i) { var st = 0.1 + (i % 14) * 0.045, c = 0.62, n = Math.floor((TY - 0.3 - st) / c); tl.fromTo(e, { y: 0, opacity: 0.9 }, { y: 520, opacity: 0.9, duration: c, ease: "none", repeat: Math.max(0, n - 1) }, st); tl.set(e, { opacity: 0 }, st + Math.max(1, n) * c); });
  plants.forEach(function (p, i) {
    var st = 0.25 + i * 0.16;
    tl.from(p.grow, { scaleY: 0, scaleX: 0.5, svgOrigin: "0 0", duration: 1.5, ease: "back.out(1.4)" }, st);
    p.lv.forEach(function (l, j) { tl.from(l.g, { scale: 0, rotation: l.sd * 60, svgOrigin: "0 0", duration: 0.6, ease: "back.out(2)" }, st + 0.7 + j * 0.14); });
    tl.from(p.bud, { scale: 0, svgOrigin: "0 0", duration: 0.5, ease: "back.out(2.4)" }, st + 1.5);
    tl.to(p.lean, { rotation: 3 * p.dir, svgOrigin: "0 0", duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: 1 }, 2.6 + (i % 3) * 0.12);
  });
  // it dries and turns yellow
  clouds.forEach(function (c, i) { tl.to(c, { x: (i === 0 ? -1400 : 1500), duration: 2.2, ease: "power2.in" }, TY - 0.3 + i * 0.1); });
  tl.to(cBack[0], { x: -1500, duration: 2.4, ease: "power2.in" }, TY - 0.2);
  tl.to(fair, { x: 0, duration: 3, ease: "power2.out" }, TY + 1);
  tl.to(sun, { y: 0, duration: 2.4, ease: "power3.out" }, TY + 0.2);
  tl.to(sky, { fill: "#ead9b4", duration: 3, ease: "sine.inOut" }, TY + 0.3);
  tl.to(hill1, { fill: "#cdbd8b", duration: 3 }, TY + 0.6).to(hill2, { fill: "#b09a62", duration: 3 }, TY + 0.6).to(hill3, { fill: "#8c7a48", duration: 3 }, TY + 0.6).to(soil1, { fill: "#9a7a55", duration: 3 }, TY + 0.6);
  tl.to(leafA, { fill: "#dcb850", duration: 3, ease: "power1.inOut", stagger: 0.03 }, TY + 1.0).to(leafB, { fill: "#c79f38", duration: 3, ease: "power1.inOut", stagger: 0.03 }, TY + 1.2).to(stems, { fill: "#b8973a", duration: 3 }, TY + 1.4);
  plants.forEach(function (p) {
    tl.to(p.lean, { rotation: (12 + p.amt * 12) * p.dir, svgOrigin: "0 0", duration: 3.6, ease: "power2.inOut" }, TY + 1.6);
    p.lv.forEach(function (l, j) { tl.to(l.g, { rotation: l.sd * (50 + j * 5), svgOrigin: "0 0", duration: 2.6, ease: "power2.inOut" }, TY + 1.9 + j * 0.12); });
    tl.to(p.bud, { rotation: p.dir * 38, svgOrigin: "0 0", duration: 2.4, ease: "power2.inOut" }, TY + 2.4);
  });
  // it becomes broken stubble
  tl.to(sky, { fill: "#cdbfa6", duration: 2.2 }, TH).to(sunA, { fill: "#dcc79b", duration: 2.2 }, TH).to(sunB, { fill: "#c9a968", duration: 2.2 }, TH);
  tl.to(hill1, { fill: "#b3a587", duration: 2.2 }, TH).to(hill2, { fill: "#948468", duration: 2.2 }, TH).to(hill3, { fill: "#766850", duration: 2.2 }, TH);
  tl.to(leafA, { fill: "#8a6a44", duration: 1.4 }, TH).to(leafB, { fill: "#735637", duration: 1.4 }, TH).to(stems, { fill: "#6f5335", duration: 1.4 }, TH);
  plants.forEach(function (p, i) {
    var st = TH + 1.0 + i * 0.17;
    tl.to(p.up, { rotation: p.dir * (96 + p.amt * 14), y: 38, svgOrigin: "0 -64", duration: 0.85, ease: "bounce.out" }, st);
    p.lv.forEach(function (l, j) { if (j % 2 === i % 2) tl.to(l.g, { x: p.dir * (60 + j * 40), y: 30 + j * 16, rotation: l.sd * 200, svgOrigin: "0 0", duration: 0.9, ease: "power2.out" }, st + 0.2); });
  });
  bits.forEach(function (b, i) { var st = TH + 1.6 + (i % 17) * 0.16; tl.set(b, { opacity: 0.95 }, st); tl.to(b, { x: 520 + (i % 5) * 130, y: -260 - (i % 6) * 60, rotation: 420, svgOrigin: "0 0", opacity: 0, duration: 2.8, ease: "power1.in" }, st + 0.3); });
  window.__timelines["main"] = tl; tl.seek(0);
})();
