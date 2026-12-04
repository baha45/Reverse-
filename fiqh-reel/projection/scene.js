// Timeline for the prayer-rows stick-man projection. World units: x right, y toward the qibla (far).
(function () {
  window.__timelines = window.__timelines || {};
  var tl = gsap.timeline({ paused: true });
  // world -> screen: far (y=1.6) is small and high, near (y=-2.6) is big and low
  function P(x, y) { var t = (1.6 - y) / 4.2, s = 1.0 + 0.72 * t, sy = 425 + t * 620; return { x: 720 + x * 215 * s, y: sy, s: s }; }
  var pos = {}, IMAM_Y = 1.3, RIGHT = [0.8, 1.05], ROW1 = -0.45, ROW2 = -1.95;
  function q(id, sel) { return document.querySelector("#" + id + (sel ? " " + sel : "")); }
  function size(id) { return parseFloat(q(id).getAttribute("data-size")); }
  function place(id, x, y) { var p = P(x, y); pos[id] = [x, y]; gsap.set(q(id), { x: p.x, y: p.y, scale: p.s * size(id), svgOrigin: "0 0" }); gsap.set(q(id, ".pop"), { scale: 0, svgOrigin: "0 0" }); }
  function show(id, t) { tl.to(q(id, ".pop"), { scale: 1, duration: 0.35, ease: "back.out(2.2)" }, t); }
  function hide(id, t) { tl.to(q(id, ".pop"), { scale: 0, duration: 0.25, ease: "power2.in" }, t); }
  function walk(id, t0, t1, x, y, hop) {
    var p = P(x, y), d = t1 - t0, n = Math.max(2, Math.round(d / 0.22));
    tl.to(q(id), { x: p.x, y: p.y, scale: p.s * size(id), duration: d, ease: "sine.inOut" }, t0);
    tl.to(q(id, ".hop"), { y: -(hop || 9), duration: d / n / 2, ease: "sine.out", yoyo: true, repeat: n * 2 - 1 }, t0);
    if (q(id, ".lg.l")) {  // women glide: the dress has no separate legs
      tl.to(q(id, ".lg.l"), { rotation: 16, svgOrigin: "0 -62", duration: d / n, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
      tl.to(q(id, ".lg.r"), { rotation: -16, svgOrigin: "0 -62", duration: d / n, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
      tl.set([q(id, ".lg.l"), q(id, ".lg.r")], { rotation: 0 }, t1 + 0.01); }
    pos[id] = [x, y];
  }
  function hops(id, t0, t1, h, per) { var n = Math.max(1, Math.round((t1 - t0) / per)); tl.to(q(id, ".hop"), { y: -h, duration: per / 2, ease: "power1.out", yoyo: true, repeat: n * 2 - 1 }, t0); }
  function takbir(id, t0, t1) {
    [[".al", 115], [".ar", -115]].forEach(function (a) {
      tl.to(q(id, a[0]), { rotation: a[1], svgOrigin: "0 -118", duration: 0.35, ease: "power2.out" }, t0);
      tl.to(q(id, a[0]), { rotation: 0, duration: 0.35, ease: "power2.inOut" }, t1 - 0.35); });
  }
  function bow(id, t0, t1) {  // ruku' seen from behind: the torso foreshortens and the head drops
    tl.to(q(id, ".torso"), { scaleY: 0.45, svgOrigin: "0 -62", duration: 0.5, ease: "power2.inOut" }, t0); tl.to(q(id, ".head"), { y: 44, duration: 0.5, ease: "power2.inOut" }, t0);
    tl.to(q(id, ".torso"), { scaleY: 1, duration: 0.5, ease: "power2.inOut" }, t1 - 0.5); tl.to(q(id, ".head"), { y: 0, duration: 0.5, ease: "power2.inOut" }, t1 - 0.5); }
  function mark(id, x, y, tIn, tOut, lift) { var p = P(x, y), e = q(id); gsap.set(e, { x: p.x, y: p.y - (lift || 0) * p.s, scale: 0, svgOrigin: "0 0" });
    tl.to(e, { scale: p.s, duration: 0.3, ease: "back.out(2)" }, tIn); if (tOut) tl.to(e, { scale: 0, duration: 0.25, ease: "power2.in" }, tOut); }
  function pulse(id, t0, n) { tl.to(q(id), { opacity: 0.35, duration: 0.3, yoyo: true, repeat: n * 2 - 1, ease: "sine.inOut" }, t0); }

  [["imam", 0, IMAM_Y], ["man_a", -1.7, -1.7], ["man_b", -1.7, -2.2], ["man_c", 1.7, -2.2], ["woman_1", -0.5, ROW2], ["woman_2", 0.5, ROW2],
   ["man_d", -1.4, -1.8], ["wife", 1.4, -1.8], ["adult", -1.4, -1.8], ["boy", 1.4, -1.8]].forEach(function (f) { place(f[0], f[1], f[2]); });
  gsap.set(q("ball"), { scale: 0 });

  show("imam", 0.05);
  // 0-6.5  one person with you: where? on your right, a little behind
  show("man_a", 0.3); walk("man_a", 0.8, 1.9, -0.2, -1.2);
  mark("spot_left", -0.8, IMAM_Y, 2.0, 2.6); mark("spot_behind", 0, -0.45, 2.0, 2.6); mark("spot_right", 0.8, IMAM_Y, 2.0, 6.4); pulse("spot_right", 2.6, 2);
  walk("man_a", 2.6, 3.8, 0.8, IMAM_Y); walk("man_a", 4.4, 5.6, RIGHT[0], RIGHT[1]); hide("man_a", 6.5);
  // 7-11.5  two men behind you make a row; men's row, then women's row
  show("man_b", 7.0); show("man_c", 7.1); walk("man_b", 7.5, 8.8, -0.5, ROW1); walk("man_c", 7.6, 8.9, 0.5, ROW1); mark("row_men", 0, ROW1 - 0.12, 8.7, 11.5);
  show("woman_1", 10.2); show("woman_2", 10.4); mark("row_women", 0, ROW2 - 0.12, 10.7, 11.5);
  ["man_b", "man_c", "woman_1", "woman_2"].forEach(function (n) { hide(n, 11.5); });
  // 11.5-20.5  imam, one man, one woman: man on the right, woman behind, even if she is his wife
  show("man_d", 14.4); show("wife", 15.4); walk("man_d", 16.5, 17.5, RIGHT[0], RIGHT[1]); walk("wife", 17.5, 18.5, 0, -0.9);
  mark("heart", 0, -0.9, 18.7, 20.2, 235); hide("man_d", 20.5); hide("wife", 20.5);
  // 20.5-30  an adult and a boy: both behind you, if the boy understands
  show("adult", 22.0); show("boy", 23.0); walk("adult", 24.0, 25.0, -0.5, ROW1); walk("boy", 24.1, 25.1, 0.5, ROW1); mark("row_boy", 0, ROW1 - 0.12, 24.9, 39.6);
  mark("okmark", 0.5, ROW1, 25.6, 29.8, 150);
  takbir("imam", 26.0, 27.2); takbir("adult", 26.1, 27.3); takbir("boy", 26.3, 27.5); bow("imam", 28.0, 30.0); bow("adult", 28.1, 30.1); bow("boy", 28.3, 30.2);
  // 30.5-39.7  he may not be discerning: plays, climbs over this one and that one -> that one, no
  hops("boy", 30.7, 33.4, 34, 0.45);
  var b0 = P(1.1, -0.9), b1 = P(1.5, -1.7); gsap.set(q("ball"), { x: b0.x, y: b0.y - 20 }); tl.to(q("ball"), { scale: b0.s, duration: 0.3, ease: "back.out(2)" }, 32.0);
  tl.to(q("ball"), { x: b1.x, y: b1.y - 22, scale: b1.s, rotation: 300, duration: 1.1, ease: "power1.out" }, 32.3);
  takbir("imam", 34.0, 35.4); takbir("adult", 34.1, 35.5);
  [[35.6, -0.25, -0.5, 70], [36.5, -0.95, -0.1, 0], [37.0, -0.3, 0.8, 0], [37.5, 0.25, 1.15, 80], [37.9, 0.7, 0.4, 0], [38.4, 0.5, ROW1, 30]].forEach(function (k, i, a) {
    var p = P(k[1], k[2]), d = i ? k[0] - a[i - 1][0] : 0.5, t = k[0] - d + (i ? 0 : 0.5);
    tl.to(q("boy"), { x: p.x, y: p.y, scale: p.s * 0.6, duration: d, ease: "power1.inOut" }, i ? a[i - 1][0] : 35.6);
    tl.to(q("boy", ".hop"), { y: -k[3], duration: d, ease: "sine.inOut" }, i ? a[i - 1][0] : 35.6); });
  tl.to(q("boy", ".hop"), { y: 0, duration: 0.3 }, 38.5); tl.to(q("adult", ".hop"), { rotation: -7, svgOrigin: "0 0", duration: 0.15, yoyo: true, repeat: 3 }, 35.9);
  mark("nomark", 0.5, ROW1, 39.0, 40.6, 150);
  // 40-49.6  don't make a row with him: stand beside the imam; the boy can be a third and play as he likes
  walk("adult", 40.1, 41.5, RIGHT[0], RIGHT[1]); walk("boy", 42.6, 44.2, -0.8, 0.6, 16);
  takbir("imam", 44.6, 45.8); takbir("adult", 44.7, 45.9); bow("imam", 46.6, 49.4); bow("adult", 46.7, 49.5);
  walk("boy", 46.4, 47.6, 1.05, -1.5, 18); hops("boy", 47.7, 49.5, 36, 0.4);
  [[47.7, 1.6, -0.9, 90], [48.4, 1.2, -0.5, 0], [49.2, 0.6, -1.3, 0]].forEach(function (k, i, a) { var p = P(k[1], k[2]);
    tl.to(q("ball"), { x: p.x, y: p.y - 22 - k[3], scale: p.s, rotation: "+=200", duration: i ? k[0] - a[i - 1][0] : 0.6, ease: "sine.inOut" }, i ? a[i - 1][0] : 47.1); });
  tl.to({}, { duration: 0.01 }, 49.59);
  window.__timelines["main"] = tl; tl.seek(0);
})();
