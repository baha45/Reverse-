/* shared helpers for the style tests (plant parable, 57:20). Local time 0 = 31.5 s of the recitation. */
var NS = "http://www.w3.org/2000/svg", W = 1440, H = 1094;
var TY = 4.5, TH = 11.1, TEND = 17.5; // turns yellow, becomes stubble, end
function S(p, t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
function G(p, a) { return S(p, "g", a || {}); }
function rng(s) { return function () { s |= 0; s = (s + 0x6d2b79f5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function rep(d, c) { return Math.max(0, Math.ceil(d / c) - 1); }
function stageSvg() {
  var d = document.createElement("div"); d.className = "scene"; d.style.opacity = 1; document.getElementById("stage").appendChild(d);
  return S(d, "svg", { viewBox: "0 0 1440 1094", xmlns: NS });
}
