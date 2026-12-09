/* At-Tawba projection engine: turns window.DATA (phrases + beats in the scene language of SCENES.md)
   into SVG stick-figure scenes and one paused GSAP timeline.  Card viewBox is 820x800, ground at y=GY. */
(function () {
  const INK = "#1c1b1a", PAPER = "#f1e8d6", GREEN = "#1f6b55", RED = "#8f2f3a", GOLD = "#d9902a", GREY = "#7a736a",
    SAND = "#e4d3a8", BLUE = "#4f8fb0", FLAME = "#d9482b";
  const W = 820, H = 800, GY = 640, S = 0.8, NS = "http://www.w3.org/2000/svg";
  const X = x => 50 + (Math.max(4, Math.min(96, x)) / 100) * (W - 100);
  const svg = document.getElementById("sv");
  function el(html, parent) { const g = document.createElementNS(NS, "g"); g.innerHTML = html; (parent || svg).appendChild(g); return g; }
  const $ = (n, s) => n.querySelector(s), $$ = (n, s) => Array.from(n.querySelectorAll(s));

  /* ---------- figures (drawn facing right, feet at 0,0) ---------- */
  const LOOKS = {
    believer: { c: GREEN, h: PAPER }, opposer: { c: INK, h: INK }, hypocrite: { c: GREEN, h: PAPER, two: 1 }, neutral: { c: GREY, h: PAPER },
    woman: { c: RED, h: RED, w: 1 }, elder: { c: GREY, h: PAPER, old: 1 }, child: { c: GREY, h: PAPER, k: 0.62 }, rich: { c: "#5b4630", h: PAPER, rich: 1 },
    poor: { c: "#8b8478", h: PAPER, k: 0.92, poor: 1 }
  };
  const HELD = {
    scroll: `<rect x="14" y="-104" width="26" height="40" rx="4" fill="${PAPER}" stroke="${INK}" stroke-width="5"/><path d="M20,-92 h14 M20,-82 h14" stroke="${INK}" stroke-width="3"/>`,
    banner: `<path d="M28,-60 V-262" stroke="${INK}" stroke-width="7"/><path d="M28,-260 L92,-240 L28,-214 Z" fill="${GOLD}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
    shield: `<circle cx="30" cy="-92" r="27" fill="${SAND}" stroke="${INK}" stroke-width="6"/><circle cx="30" cy="-92" r="7" fill="${GOLD}" stroke="none"/>`,
    staff: `<path d="M34,0 V-168" stroke="#7b5a34" stroke-width="8"/>`,
    bag: `<path d="M12,-66 q14,-22 28,0 q10,30 -14,32 q-24,-2 -14,-32 Z" fill="${GOLD}" stroke="${INK}" stroke-width="5"/>`,
    lamp: `<circle cx="28" cy="-74" r="30" fill="${GOLD}" opacity="0.3" stroke="none"/><rect x="18" y="-88" width="20" height="28" rx="5" fill="${GOLD}" stroke="${INK}" stroke-width="5"/><path d="M22,-88 q6,-14 12,0" stroke="${INK}" stroke-width="4" fill="none"/>`,
    bowl: `<path d="M8,-74 h40 q-2,24 -20,24 q-18,0 -20,-24 Z" fill="${SAND}" stroke="${INK}" stroke-width="5"/>`,
    book: `<rect x="12" y="-98" width="32" height="40" rx="3" fill="${GREEN}" stroke="${INK}" stroke-width="5"/><path d="M20,-98 v40" stroke="${GOLD}" stroke-width="4"/>`
  };
  function figure(look, held) {
    const L = LOOKS[look] || LOOKS.neutral; let legs, torso, head;
    if (L.w) {
      legs = `<path d="M0,-128 L36,0 L-36,0 Z" fill="${L.c}" stroke-linejoin="round"/>`;
      torso = `<g class="arm al"><line x1="-6" y1="-112" x2="-30" y2="-66"/></g><g class="arm ar"><line x1="6" y1="-112" x2="30" y2="-66"/></g>`;
      head = `<path class="hd" d="M-27,-150 a27,27 0 1 1 54,0 q0,22 -8,34 h-38 q-8,-12 -8,-34 Z" fill="${L.h}"/><circle cx="4" cy="-152" r="13" fill="${PAPER}" stroke="none"/>`;
    } else {
      legs = `<line class="lg l" x1="0" y1="-62" x2="-13" y2="0"/><line class="lg r" x1="0" y1="-62" x2="13" y2="0"/>`;
      torso = `<line x1="0" y1="-62" x2="0" y2="-130"/><g class="arm al"><line x1="0" y1="-118" x2="-24" y2="-70"/></g><g class="arm ar"><line x1="0" y1="-118" x2="24" y2="-70"/></g>` +
        (L.rich ? `<circle cx="0" cy="-90" r="15" fill="${GOLD}" stroke="none"/>` : "") + (L.poor ? `<path d="M-9,-96 h16 v14 h-16 Z" fill="${SAND}" stroke-width="3"/>` : "") +
        `<path class="core" d="M0,-92 C-15,-103 -10,-115 0,-108 C10,-115 15,-103 0,-92 Z" fill="${INK}" stroke="none" opacity="0"/>`;
      head = `<circle class="hd" cx="0" cy="-154" r="23" fill="${L.h}"/>` + (L.two ? `<path class="half" d="M0,-177 a23,23 0 0 1 0,46 Z" fill="${INK}" stroke="none"/>` : "") +
        (L.old ? `<path d="M-12,-138 q12,30 24,0 Z" fill="#fff" stroke-width="3"/>` : "") + (L.rich ? `<rect x="-16" y="-190" width="32" height="14" rx="5" fill="${GOLD}"/>` : "");
    }
    return `<g class="fig"><g class="pop"><ellipse class="shadow" cx="0" cy="4" rx="30" ry="8" fill="#000" opacity="0.13" stroke="none"/><g class="flip" stroke="${L.c}" stroke-width="10" stroke-linecap="round" fill="none"><g class="body"><g class="legs">${legs}</g><g class="up"><g class="torso">${torso}</g><g class="head">${head}</g><g class="held">${held ? HELD[held] : ""}${L.old && !held ? HELD.staff : ""}</g></g></g></g></g></g>`;
  }

  /* ---------- props (ground props: bottom-centre at 0,0; floating props: centre at 0,0) ---------- */
  const st = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const SYMS = {
    "?": `<path d="M-10,-12 q0,-14 10,-14 q12,0 12,12 q0,8 -11,13 v7" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="1" cy="20" r="4" fill="${INK}"/>`,
    "!": `<path d="M0,-26 v30" stroke="${RED}" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="20" r="5" fill="${RED}"/>`,
    x: `<path d="M-14,-18 L14,14 M14,-18 L-14,14" stroke="${RED}" stroke-width="7" stroke-linecap="round"/>`,
    check: `<path d="M-16,-2 L-4,12 L18,-18" stroke="${GREEN}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    dots: `<circle cx="-16" cy="-2" r="5" fill="${INK}"/><circle cx="0" cy="-2" r="5" fill="${INK}"/><circle cx="16" cy="-2" r="5" fill="${INK}"/>`,
    heart: `<path d="M0,16 C-28,-6 -18,-28 0,-14 C18,-28 28,-6 0,16 Z" fill="#c8323f"/>`,
    coin: `<circle cx="0" cy="-2" r="17" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>`,
    fire: `<path d="M0,18 q-22,-10 -8,-32 q2,10 8,6 q-2,-14 8,-22 q0,16 10,24 q8,14 -18,24 Z" fill="${FLAME}"/>`
  };
  const PROPS = {
    scroll: () => `<g class="h1"><path d="M-62,-78 H0 V78 H-62 Z" fill="${PAPER}" ${st}/><path d="M-46,-46 h34 M-46,-18 h34 M-46,10 h34 M-46,38 h24" stroke="${GREY}" stroke-width="4"/></g><g class="h2"><path d="M0,-78 H62 V78 H0 Z" fill="${PAPER}" ${st}/><path d="M12,-46 h34 M12,-18 h34 M12,10 h34" stroke="${GREY}" stroke-width="4"/><circle cx="36" cy="46" r="11" fill="${RED}" stroke="none"/></g>`,
    moons: e => { const n = e.n || 4, r = n > 8 ? 15 : 19, g = n > 8 ? 40 : 52; let s = ""; for (let i = 0; i < n; i++) s += `<circle class="moon" cx="${(i - (n - 1) / 2) * g}" cy="0" r="${r}" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>`; return s; },
    sun: () => `<g stroke="${GOLD}" stroke-width="6" stroke-linecap="round"><path d="M0,-70 v-18 M0,70 v18 M-70,0 h-18 M70,0 h18 M-50,-50 l-12,-12 M50,-50 l12,-12 M-50,50 l-12,12 M50,50 l12,12"/></g><circle r="46" fill="${GOLD}" stroke="${INK}" stroke-width="5"/>`,
    cloud: () => `<path d="M-70,20 a28,28 0 0 1 10,-52 a38,38 0 0 1 70,-10 a30,30 0 0 1 50,26 a20,20 0 0 1 -6,36 Z" fill="#fbf7ee" ${st}/>`,
    masjid: () => `<rect x="-110" y="-110" width="220" height="110" fill="#e7dcc4" ${st}/><path d="M-52,-110 a52,52 0 0 1 104,0 Z" fill="${GREEN}" ${st}/><path d="M0,-162 v-22" ${st}/><path d="M-8,-196 a12,12 0 1 0 14,14 a10,10 0 0 1 -14,-14 Z" fill="${GOLD}" stroke="none"/><rect x="118" y="-210" width="30" height="210" fill="#e7dcc4" ${st}/><path d="M114,-210 h38 l-19,-34 Z" fill="${GREEN}" ${st}/><path class="leaf" d="M-22,0 v-52 a22,22 0 0 1 44,0 v52 Z" fill="#7b5a34" ${st}/><path d="M-84,-36 v-30 a10,10 0 0 1 20,0 v30 Z M64,-36 v-30 a10,10 0 0 1 20,0 v30 Z" fill="${INK}" stroke="none" opacity="0.55"/>`,
    kaaba: () => `<rect x="-62" y="-136" width="124" height="136" fill="${INK}" ${st}/><rect x="-62" y="-104" width="124" height="16" fill="${GOLD}" stroke="none"/><rect x="18" y="-58" width="26" height="58" fill="${GOLD}" stroke="none"/>`,
    house: () => `<rect x="-62" y="-96" width="124" height="96" fill="#e7dcc4" ${st}/><path d="M-72,-96 h144" ${st}/><rect x="-14" y="-52" width="28" height="52" fill="#7b5a34" ${st}/><rect x="26" y="-72" width="22" height="22" fill="${INK}" opacity="0.55" stroke="none"/>`,
    tent: () => `<path d="M-90,0 L0,-116 L90,0 Z" fill="${SAND}" ${st}/><path d="M0,-116 L-16,0 M0,-116 L16,0" ${st} fill="none"/><path d="M0,-116 v-22" ${st}/><path d="M0,-138 l22,8 l-22,8 Z" fill="${RED}" stroke="none"/>`,
    palm: () => `<path d="M-6,0 q14,-90 2,-180 h12 q10,90 4,180 Z" fill="#7b5a34" ${st}/><g fill="${GREEN}" ${st}><path d="M0,-180 q-60,-40 -96,6 q52,-14 96,-6 Z"/><path d="M0,-180 q60,-40 96,6 q-52,-14 -96,-6 Z"/><path d="M0,-180 q-34,-64 -84,-52 q48,6 84,52 Z"/><path d="M0,-180 q34,-64 84,-52 q-48,6 -84,52 Z"/><path d="M0,-180 q-4,-60 8,-84 q10,40 -8,84 Z"/></g>`,
    tree: () => `<path d="M-9,0 v-90 h18 v90 Z" fill="#7b5a34" ${st}/><path d="M0,-70 a52,52 0 1 1 1,0 Z" fill="${GREEN}" ${st}/><circle cx="-18" cy="-130" r="6" fill="${GOLD}" stroke="none"/><circle cx="20" cy="-110" r="6" fill="${GOLD}" stroke="none"/>`,
    mountain: () => `<path d="M-170,0 L-30,-230 L40,-120 L80,-170 L180,0 Z" fill="#b9ad98" ${st}/><path d="M-30,-230 L-62,-178 L-36,-186 L-18,-170 L2,-180 Z" fill="#fbf7ee" stroke="none"/>`,
    cave: () => `<path d="M-180,0 L-40,-240 L50,-130 L96,-180 L190,0 Z" fill="#b9ad98" ${st}/><path d="M-50,0 v-52 a44,44 0 0 1 88,0 v52 Z" fill="${INK}" ${st}/>`,
    ruins: () => `<g fill="#cfc4ad" ${st}><path d="M-90,0 v-120 l12,-10 l14,14 v116 Z"/><path d="M-26,0 v-70 l10,8 l8,-12 l10,10 v64 Z"/><path d="M44,0 v-150 l26,12 v138 Z"/><path d="M-110,0 h64 v-14 h-64 Z M10,0 q34,-30 96,0 Z"/></g>`,
    wall: () => `<rect x="-90" y="-140" width="180" height="140" fill="#cfc4ad" ${st}/><path d="M-90,-105 h180 M-90,-70 h180 M-90,-35 h180 M-45,-140 v35 M45,-140 v35 M0,-105 v35 M-45,-70 v35 M45,-70 v35 M0,-35 v35" stroke="${INK}" stroke-width="3" opacity="0.5"/>`,
    gate: () => `<path d="M-96,0 v-170 h34 v170 Z M62,0 v-170 h34 v170 Z" fill="#cfc4ad" ${st}/><path d="M-96,-170 a96,70 0 0 1 192,0 h-34 a62,44 0 0 0 -124,0 Z" fill="#cfc4ad" ${st}/><g class="leaf"><path d="M-62,0 v-150 h62 v150 Z" fill="#7b5a34" ${st}/></g><g class="leaf r"><path d="M0,0 v-150 h62 v150 Z" fill="#7b5a34" ${st}/></g>`,
    grave: () => `<path d="M-70,0 q70,-66 140,0 Z" fill="#b9ad98" ${st}/><path d="M-66,0 v-64 a14,14 0 0 1 28,0 v64 Z" fill="#cfc4ad" ${st}/>`,
    fire: () => `<g class="flame"><path d="M0,0 q-84,-30 -40,-120 q6,40 26,30 q-14,-70 30,-110 q-6,60 34,96 q36,60 -50,104 Z" fill="${FLAME}" stroke="none"/><path d="M0,0 q-46,-20 -22,-74 q6,22 16,16 q-4,-36 18,-56 q0,34 20,52 q18,36 -32,62 Z" fill="${GOLD}" stroke="none"/></g>`,
    garden: () => `<path d="M-150,0 q150,-70 300,0 Z" fill="#9cc49a" ${st}/><g transform="translate(-70,-22) scale(0.8)">${"__TREE__"}</g><g transform="translate(64,-26) scale(0.95)">${"__TREE__"}</g><g fill="${RED}" stroke="none"><circle cx="-10" cy="-30" r="7"/><circle cx="12" cy="-22" r="7"/><circle cx="-120" cy="-8" r="6"/><circle cx="126" cy="-8" r="6"/></g>`,
    river: () => `<path d="M-160,8 q40,-18 80,0 t80,0 t80,0 t80,0 v30 h-320 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4"/><path d="M-120,24 q20,-8 40,0 M10,26 q20,-8 40,0" stroke="#fff" stroke-width="4" fill="none" opacity="0.7"/>`,
    lamp: () => `<circle class="halo0" cx="0" cy="-70" r="80" fill="${GOLD}" opacity="0.28" stroke="none"/><path d="M-6,0 h12 v-36 h-12 Z" fill="#7b5a34" ${st}/><rect x="-24" y="-104" width="48" height="68" rx="10" fill="${GOLD}" ${st}/><path d="M-16,-104 q16,-34 32,0" fill="none" ${st}/><path d="M0,-52 q-12,-12 0,-34 q12,22 0,34 Z" fill="#fff6d8" stroke="none"/>`,
    light: () => `<path class="beam" d="M-46,${-GY} L46,${-GY} L130,0 L-130,0 Z" fill="${GOLD}" opacity="0.34" stroke="none"/><ellipse cx="0" cy="0" rx="130" ry="18" fill="${GOLD}" opacity="0.4" stroke="none"/>`,
    heart: () => `<path d="M0,44 C-78,-12 -52,-76 0,-38 C52,-76 78,-12 0,44 Z" fill="#c8323f" ${st}/>`,
    lock: () => `<path d="M-22,-8 v-22 a22,22 0 0 1 44,0 v22" fill="none" stroke="${INK}" stroke-width="9"/><rect x="-36" y="-10" width="72" height="56" rx="9" fill="${GOLD}" ${st}/><circle cx="0" cy="14" r="8" fill="${INK}" stroke="none"/>`,
    scale: () => `<path d="M-46,0 h92 M0,0 v-190" ${st} stroke-width="8"/><g class="beam"><path d="M-110,-190 H110" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><g class="pan pl"><path d="M-110,-190 l-30,70 h60 Z" fill="none" stroke="${INK}" stroke-width="4"/><path d="M-146,-120 h72 q-4,26 -36,26 q-32,0 -36,-26 Z" fill="${GOLD}" ${st}/></g><g class="pan pr"><path d="M110,-190 l-30,70 h60 Z" fill="none" stroke="${INK}" stroke-width="4"/><path d="M74,-120 h72 q-4,26 -36,26 q-32,0 -36,-26 Z" fill="${GOLD}" ${st}/></g></g><circle cx="0" cy="-190" r="9" fill="${INK}" stroke="none"/>`,
    coins: () => { let s = ""; [[-34, 0], [0, 0], [34, 0], [-17, -20], [17, -20], [0, -40]].forEach(p => s += `<ellipse cx="${p[0]}" cy="${p[1] - 12}" rx="22" ry="12" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>`); return s; },
    bag: () => `<path d="M-30,-70 q30,-30 60,0 q34,70 -30,70 q-64,0 -30,-70 Z" fill="${GOLD}" ${st}/><path d="M-26,-72 h52" ${st}/>`,
    bowl: () => `<path d="M-50,-44 h100 q-6,44 -50,44 q-44,0 -50,-44 Z" fill="${SAND}" ${st}/><path d="M-36,-46 q36,-30 72,0 Z" fill="${GOLD}" stroke="none"/>`,
    camel: () => `<g fill="${SAND}" ${st}><path d="M-70,-70 q10,-34 44,-30 q14,-40 40,-2 q30,-6 40,24 q4,30 -20,34 h-90 q-18,-6 -14,-26 Z"/><path d="M52,-78 q22,-10 26,-62 q22,-12 38,6 q-6,12 -22,10 q-2,50 -22,74 Z"/><path d="M-52,-46 v46 M-30,-44 v44 M22,-44 v44 M44,-46 v46" fill="none" stroke-width="8"/></g>`,
    banner: () => `<path d="M0,0 V-220" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M0,-218 L84,-192 L0,-160 Z" fill="${GOLD}" ${st}/>`,
    shield: () => `<circle cy="-60" r="56" fill="${SAND}" ${st}/><circle cy="-60" r="34" fill="none" stroke="${INK}" stroke-width="4"/><circle cy="-60" r="11" fill="${GOLD}" stroke="none"/>`,
    well: () => `<path d="M-52,0 v-52 h104 v52 Z" fill="#cfc4ad" ${st}/><path d="M-44,-52 v-70 M44,-52 v-70 M-58,-122 h116" ${st} fill="none"/><path d="M0,-122 v40" stroke="${INK}" stroke-width="3"/><path d="M-12,-82 h24 l-4,22 h-16 Z" fill="#7b5a34" ${st}/>`,
    crops: () => { let s = ""; for (let i = -3; i <= 3; i++) s += `<path d="M${i * 26},0 q${i % 2 ? 6 : -6},-50 0,-96" stroke="${GREEN}" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="${i * 26}" cy="-104" rx="8" ry="18" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`; return s; },
    path: () => `<path d="M-120,120 q60,-80 20,-150 q-30,-50 40,-110" fill="none" stroke="${GOLD}" stroke-width="16" stroke-linecap="round" stroke-dasharray="4 30"/>`,
    chain: () => { let s = ""; for (let i = -2; i <= 2; i++) s += `<ellipse cx="${i * 34}" cy="0" rx="22" ry="13" fill="none" stroke="${INK}" stroke-width="8"/>`; return s; },
    mask: () => `<path d="M-46,-50 q46,-24 92,0 q6,80 -46,104 q-52,-24 -46,-104 Z" fill="${PAPER}" ${st}/><path d="M0,-62 q46,-12 46,12 q6,80 -46,104 Z" fill="${INK}" stroke="none"/><path d="M-30,-18 q10,-10 20,0 M10,-18 q10,-10 20,0" stroke="${GREY}" stroke-width="5" fill="none"/><path d="M-22,22 q22,18 44,0" stroke="${GREY}" stroke-width="5" fill="none"/>`,
    book: () => `<path d="M-64,-36 q32,-16 64,0 q32,-16 64,0 v72 q-32,-16 -64,0 q-32,-16 -64,0 Z" fill="#fbf7ee" ${st}/><path d="M0,-36 v72" ${st}/><path d="M-50,-14 q18,-8 36,0 M-50,6 q18,-8 36,0 M14,-14 q18,-8 36,0 M14,6 q18,-8 36,0" stroke="${GREY}" stroke-width="3" fill="none"/>`,
    door: () => `<path d="M-52,0 v-170 h104 v170" fill="${INK}" ${st}/><g class="leaf"><path d="M-44,0 v-162 h88 v162 Z" fill="#7b5a34" ${st}/><circle cx="28" cy="-78" r="6" fill="${GOLD}" stroke="none"/></g>`,
    bubble: e => `<path d="M-52,-44 h104 a14,14 0 0 1 14,14 v52 a14,14 0 0 1 -14,14 h-58 l-26,28 v-28 h-20 a14,14 0 0 1 -14,-14 v-52 a14,14 0 0 1 14,-14 Z" fill="#fbf7ee" ${st}/><g transform="scale(1.25)">${SYMS[e.sym] || SYMS.dots}</g>`,
    cross: () => `<path d="M-40,-40 L40,40 M40,-40 L-40,40" stroke="#c8323f" stroke-width="20" stroke-linecap="round"/>`,
    check: () => `<path d="M-42,0 L-12,32 L44,-36" stroke="${GREEN}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    arrow: () => `<path d="M-70,0 H50 M24,-28 L60,0 L24,28" stroke="${GOLD}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
  };
  PROPS.garden = (f => () => f().split("__TREE__").join(PROPS.tree()))(PROPS.garden);
  const FLOAT = "scroll heart lock chain mask book bubble cross check arrow".split(" "), FRONT = "heart lock chain mask bubble cross check arrow coins bag bowl".split(" ");
  const SIZE = { s: 0.7, m: 1, l: 1.35 };

  /* ---------- backgrounds ---------- */
  function background(bg) {
    const sky = { night: "#9fb0c8", fire: "#efcfb4", garden: "#e3efd9", void: PAPER }[bg] || "#f1e8d6";
    const gr = { night: "#b8b4a6", fire: "#b98d6e", garden: "#b9d8a8", void: "#eadfc8", desert: SAND, camp: SAND, mountain: "#d6ccb6", sacred: "#e3d8bf", town: "#ddd2b9", plain: "#cfdcc0" }[bg];
    let s = `<rect width="${W}" height="${H}" fill="${sky}"/>`;
    const far = (inner, o) => `<g opacity="${o || 0.5}">${inner}</g>`;
    if (bg === "desert") s += far(`<path d="M0,${GY - 40} q200,-90 420,-20 q200,-70 400,-10 V${GY} H0 Z" fill="#d9c493"/><circle cx="690" cy="120" r="40" fill="${GOLD}"/>`, 0.6);
    if (bg === "town") s += far(`<path d="M30,${GY - 60} v-80 h90 v40 h60 v-70 h80 v50 h100 v-90 h70 v60 h90 v-50 h110 v70 h80 v70 Z" fill="#c9bda2"/>`);
    if (bg === "sacred") s += far(`<path d="M60,${GY - 50} v-90 h700 v90 Z" fill="#c9bda2"/><path d="M110,${GY - 50} v-50 a22,22 0 0 1 44,0 v50 Z M210,${GY - 50} v-50 a22,22 0 0 1 44,0 v50 Z M570,${GY - 50} v-50 a22,22 0 0 1 44,0 v50 Z M670,${GY - 50} v-50 a22,22 0 0 1 44,0 v50 Z" fill="${PAPER}"/><rect x="372" y="${GY - 168}" width="76" height="84" fill="${INK}"/><rect x="372" y="${GY - 148}" width="76" height="10" fill="${GOLD}"/><path d="M90,${GY - 140} v-110 h22 v110 Z M708,${GY - 140} v-110 h22 v110 Z" fill="#c9bda2"/>`, 0.62);
    if (bg === "camp") s += far(`<path d="M80,${GY - 40} l70,-80 l70,80 Z M330,${GY - 46} l56,-64 l56,64 Z M560,${GY - 40} l80,-90 l80,90 Z" fill="#cdb98a"/>`, 0.6);
    if (bg === "mountain") s += far(`<path d="M0,${GY - 30} L170,${GY - 300} L300,${GY - 150} L470,${GY - 380} L640,${GY - 170} L740,${GY - 260} L${W},${GY - 60} V${GY} H0 Z" fill="#b9ad98"/>`, 0.55);
    if (bg === "plain") s += far(`<path d="M0,${GY - 30} q410,-50 ${W},0 V${GY} H0 Z" fill="#b5c9a6"/>`, 0.6);
    if (bg === "night") { s += `<path d="M640,90 a46,46 0 1 0 50,62 a38,38 0 0 1 -50,-62 Z" fill="#fbf7ee"/>`; [[90, 80], [210, 150], [330, 70], [470, 130], [560, 60], [150, 250], [740, 230], [400, 220]].forEach(p => s += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#fbf7ee"/>`); }
    if (bg === "garden") s += far(`<path d="M0,${GY - 40} q200,-110 410,-30 q210,-90 410,-10 V${GY} H0 Z" fill="#8fbd8a"/><path d="M0,${GY + 70} q200,-30 410,0 t410,0 v40 H0 Z" fill="${BLUE}"/>`, 0.7);
    if (bg === "fire") { let f = ""; for (let i = 0; i < 9; i++) f += `<path d="M${40 + i * 92},${GY - 20} q-50,-40 -18,-110 q6,30 18,22 q-8,-56 22,-90 q0,50 26,80 q22,50 -48,98 Z" fill="${i % 2 ? FLAME : GOLD}"/>`; s += far(f, 0.55); }
    if (bg === "void") s += `<circle cx="${W / 2}" cy="${GY - 220}" r="330" fill="#fbf7ee" opacity="0.5"/>`;
    s += `<rect y="${GY - 22}" width="${W}" height="${H - GY + 22}" fill="${gr}"/><path d="M0,${GY - 22} H${W}" stroke="${INK}" stroke-width="3" opacity="0.35"/>`;
    return s;
  }

  /* ---------- build one beat ---------- */
  const tl = gsap.timeline({ paused: true });
  function buildBeat(b, bi) {
    const D = Math.max(1.2, b.b - b.a), t0 = b.a, root = el("", svg); root.setAttribute("class", "beat");
    const world = el(background(b.bg), root); const back = el("", world), mid = el("", world), front = el("", world);
    gsap.set(root, { autoAlpha: 0 });
    tl.set(root, { autoAlpha: 1 }, t0).fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.out" }, t0)
      .to(root, { opacity: 0, duration: 0.3, ease: "power1.in" }, t0 + D - 0.3).set(root, { autoAlpha: 0 }, t0 + D);
    tl.fromTo(world, { scale: 1 }, { scale: 1.045, duration: D, ease: "none", svgOrigin: `${W / 2} ${GY - 120}` }, t0);
    const E = {}; const first = {};
    (b.acts || []).forEach(a => { if (!(a.who in first) || a.at < first[a.who].at) first[a.who] = a; });
    (b.els || []).forEach((e, i) => {
      const f = first[e.id], hid = e.hidden || (f && /^(enter_left|enter_right|appear)$/.test(f.do));
      let o;
      if (e.type === "group") {
        const g = el("", mid), n = Math.max(1, Math.min(7, e.n || 1)), L = LOOKS[e.look] || LOOKS.neutral, k = S * (L.k || 1), dir = e.face === "left" ? -1 : 1;
        const order = []; for (let j = 0; j < n; j++) order.push(j); order.sort((p, q) => (q % 2) - (p % 2));
        const figs = [];
        order.forEach(j => {
          const fg = el(figure(e.look, (e.hold && (j === 0 || e.hold === "shield")) ? e.hold : null), g).firstChild, backRow = j % 2 === 1;
          gsap.set(fg, { x: (j - (n - 1) / 2) * (n > 5 ? 40 : 48), y: backRow ? -16 : 0 });
          gsap.set($(fg, ".flip"), { scaleX: dir * k * (backRow ? 0.94 : 1), scaleY: k * (backRow ? 0.94 : 1), svgOrigin: "0 0" });
          figs.push(fg);
        });
        o = { e, g, figs, x: X(e.x), dir, k, look: e.look, grp: 1 };
        gsap.set(g, { x: o.x, y: GY + 14 });
        const reps = Math.max(1, Math.floor(D / 2.6));
        figs.forEach((fg, j) => tl.to($(fg, ".up"), { y: -3, duration: 1.3, yoyo: true, repeat: reps * 2 - 1, ease: "sine.inOut" }, t0 + 0.2 + j * 0.17));
      } else {
        const fl = FLOAT.includes(e.kind), layer = e.kind === "light" || e.kind === "path" || e.kind === "river" ? back : FRONT.includes(e.kind) && fl ? front : (e.y && e.y !== "ground") ? back : mid;
        const g = el(`<g class="in">${(PROPS[e.kind] || PROPS.arrow)(e)}</g>`, layer), k = SIZE[e.size] || 1;
        let y = GY + (fl ? -250 : 6); if (e.y === "mid") y = GY - 330; if (e.y === "sky") y = 120; if (e.kind === "light") y = GY + 4; if (fl && (!e.y || e.y === "ground") && e.kind === "scroll") y = GY - 120;
        if ((e.y === "mid" || e.y === "sky") && !fl && !/moons|sun|cloud|light/.test(e.kind)) y += 60;
        o = { e, g, x: X(e.x), y, k, kind: e.kind, inn: g.firstChild };
        gsap.set(g, { x: o.x, y: y }); gsap.set(o.inn, { scale: k, svgOrigin: "0 0" });
      }
      E[e.id] = o;
      if (hid) gsap.set(o.g, { autoAlpha: 0 }); else if (!o.grp) tl.fromTo(o.inn, { scale: o.k * 0.6 }, { scale: o.k, duration: 0.5, ease: "back.out(1.6)", svgOrigin: "0 0" }, t0 + 0.05 + i * 0.06);
      o.hid = !!hid;
    });
    const acts = (b.acts || []).slice().sort((p, q) => p.at - q.at);
    acts.forEach((a, ai) => {
      const o = E[a.who]; if (!o) return; const t = t0 + Math.min(0.9, Math.max(0, a.at)) * D, left = Math.max(0.4, t0 + D - 0.35 - t), d = v => Math.min(v, left);
      try { (o.grp ? GROUP : PROP)(o, a, t, d, E, front); } catch (err) { console.warn("act", bi, a, err); }
    });
  }
  function walkLegs(o, t, dur) {
    const steps = Math.max(2, Math.round(dur / 0.28));
    o.figs.forEach((fg, j) => { const l = $(fg, ".lg.l"), r = $(fg, ".lg.r"); if (!l || !r) { tl.to($(fg, ".body"), { y: -5, duration: dur / steps, yoyo: true, repeat: steps - 1, ease: "sine.inOut" }, t); return; }
      tl.fromTo(l, { rotation: -22 }, { rotation: 22, duration: dur / steps, yoyo: true, repeat: steps - 1, ease: "sine.inOut", svgOrigin: "0 -62" }, t).fromTo(r, { rotation: 22 }, { rotation: -22, duration: dur / steps, yoyo: true, repeat: steps - 1, ease: "sine.inOut", svgOrigin: "0 -62" }, t)
        .set([l, r], { rotation: 0, svgOrigin: "0 -62" }, t + dur + 0.01); });
  }
  function face(o, dir, t) { if (dir === o.dir) return; o.dir = dir; o.figs.forEach(fg => { const f = $(fg, ".flip"), sy = gsap.getProperty(f, "scaleY"); tl.to(f, { scaleX: dir * sy, duration: 0.25, svgOrigin: "0 0" }, t); }); }
  function goTo(o, x, t, dur) { const dir = x >= o.x ? 1 : -1; face(o, dir, Math.max(0, t - 0.01)); tl.to(o.g, { x: x, duration: dur, ease: "none" }, t); walkLegs(o, t, dur); o.x = x; }
  const each = (o, sel) => o.figs.map(fg => $(fg, sel)).filter(Boolean);
  function arms(o, t, deg, dur, only) {
    o.figs.forEach((fg, j) => { const al = $(fg, ".al"), ar = $(fg, ".ar"), og = $(fg, "path.hd") ? "0 -112" : "0 -118";
      if (al && only !== "r") tl.to(al, { rotation: deg, duration: dur, ease: "back.out(1.5)", svgOrigin: og }, t + j * 0.05);
      if (ar && only !== "l") tl.to(ar, { rotation: -deg, duration: dur, ease: "back.out(1.5)", svgOrigin: og }, t + j * 0.05); });
  }
  function posture(o, t, p, dur) {
    const P = { stand: [1, 0, 0], bow: [1, 0, 78], prostrate: [0.4, 37, 112], sit: [0.36, 40, 0], kneel: [0.58, 26, 0] }[p];
    o.figs.forEach((fg, j) => { const legs = $(fg, ".legs"), up = $(fg, ".up"), w = !$(fg, ".lg");
      tl.to(legs, { scaleY: w ? Math.max(P[0], 0.55) : P[0], duration: dur, ease: "power2.inOut", svgOrigin: "0 0" }, t + j * 0.05)
        .to(up, { y: w ? P[1] * 0.75 : P[1], rotation: P[2], duration: dur, ease: "power2.inOut", svgOrigin: `0 ${-62}` }, t + j * 0.05); });
  }
  function recolor(o, t, c, h) {
    o.figs.forEach((fg, j) => { if ($(fg, "path.hd")) return; tl.to($(fg, ".flip"), { stroke: c, duration: 0.7 }, t + j * 0.08).to($(fg, ".hd"), { fill: h, duration: 0.7 }, t + j * 0.08);
      const half = $(fg, ".half"); if (half) tl.to(half, { opacity: h === INK ? 1 : 0, duration: 0.5 }, t + j * 0.08); });
  }
  function GROUP(o, a, t, d, E, front) {
    const k = a.do, all = o.g;
    switch (k) {
      case "enter_left": case "enter_right": { const from = k === "enter_left" ? -90 : W + 90, tx = o.x, dur = d(Math.max(1.1, Math.abs(tx - from) / 300));
        tl.set(all, { x: from, autoAlpha: 1 }, t); o.x = from; goTo(o, tx, t, dur); if (o.e.face) face(o, o.e.face === "left" ? -1 : 1, t + dur + 0.05); break; }
      case "exit_left": case "exit_right": { const to = k === "exit_left" ? -100 : W + 100, dur = d(Math.max(1.1, Math.abs(to - o.x) / 300)); goTo(o, to, t, dur); tl.set(all, { autoAlpha: 0 }, t + dur); break; }
      case "walk": { const tx = X(a.to), dur = d(Math.max(0.8, Math.abs(tx - o.x) / 240)); goTo(o, tx, t, dur); break; }
      case "turn": face(o, -o.dir, t); break;
      case "turn_away": { face(o, -o.dir, t); const nx = Math.max(60, Math.min(W - 60, o.x + o.dir * 34)); tl.to(all, { x: nx, duration: d(0.6) }, t + 0.25); o.x = nx; break; }
      case "raise_hands": arms(o, t, 118, d(0.6)); break;
      case "lower_hands": arms(o, t, 0, d(0.5)); break;
      case "swear": arms(o, t, 150, d(0.5), "r"); break;
      case "point": arms(o, t, 78, d(0.45), "r"); break;
      case "hide_face": arms(o, t, 152, d(0.5)); tl.to(each(o, ".head"), { y: 10, duration: d(0.5) }, t); break;
      case "pray": { const u = d(5) / 5; arms(o, t, 118, u * 0.5); arms(o, t + u * 0.8, 0, u * 0.4); posture(o, t + u * 1.3, "bow", u * 0.6); posture(o, t + u * 2.3, "stand", u * 0.5); posture(o, t + u * 3.0, "prostrate", u * 0.7); posture(o, t + u * 4.3, "sit", u * 0.6); break; }
      case "bow": case "prostrate": case "sit": case "kneel": case "stand": posture(o, t, k, d(0.7)); if (k === "stand") { arms(o, t, 0, d(0.5)); tl.to(each(o, ".body"), { rotation: 0, y: 0, duration: d(0.6), svgOrigin: "0 0" }, t).to(each(o, ".head"), { y: 0, x: 0, duration: 0.3 }, t); } break;
      case "give": { const q = E[a.to]; if (!q) break; const c = el(`<circle r="13" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>`, front), dur = d(0.9);
        gsap.set(c, { x: o.x, y: GY - 70, autoAlpha: 0 }); arms(o, t, 70, 0.3, "r");
        tl.set(c, { autoAlpha: 1 }, t + 0.2).to(c, { x: q.x, duration: dur, ease: "power1.inOut" }, t + 0.2).to(c, { y: GY - 190, duration: dur / 2, ease: "power1.out" }, t + 0.2).to(c, { y: q.grp ? GY - 70 : (q.y - 40), duration: dur / 2, ease: "power1.in" }, t + 0.2 + dur / 2).to(c, { autoAlpha: 0, duration: 0.25 }, t + 0.2 + dur); arms(o, t + 0.9, 0, 0.4, "r"); break; }
      case "whisper": o.figs.forEach((fg, j) => tl.to($(fg, ".up"), { rotation: (j % 2 ? -9 : 9), duration: d(0.5), yoyo: true, repeat: 3, svgOrigin: "0 -62" }, t)); break;
      case "shake_no": tl.to(each(o, ".head"), { x: 7, duration: 0.14, yoyo: true, repeat: 7, ease: "sine.inOut" }, t).set(each(o, ".head"), { x: 0 }, t + 1.2); break;
      case "nod": tl.to(each(o, ".head"), { y: 8, duration: 0.2, yoyo: true, repeat: 5, ease: "sine.inOut" }, t); break;
      case "laugh": tl.to(each(o, ".body"), { y: -10, duration: 0.17, yoyo: true, repeat: 9, ease: "sine.inOut" }, t); break;
      case "hop": tl.to(each(o, ".body"), { y: -26, duration: 0.25, yoyo: true, repeat: 3, ease: "power1.out" }, t); break;
      case "tremble": tl.to(each(o, ".body"), { x: 4, duration: 0.07, yoyo: true, repeat: 23, ease: "none" }, t).set(each(o, ".body"), { x: 0 }, t + 1.8); break;
      case "weep": { arms(o, t, 150, 0.5); tl.to(each(o, ".head"), { y: 10, duration: 0.5 }, t);
        o.figs.forEach((fg, j) => { for (let r = 0; r < 3; r++) { const dr = el(`<path d="M0,-8 q7,10 0,14 q-7,-4 0,-14 Z" fill="${BLUE}"/>`, front); gsap.set(dr, { x: o.x + gsap.getProperty(fg, "x") + (r % 2 ? 9 : -9), y: GY - 118 * (o.k / S), autoAlpha: 0 });
          tl.set(dr, { autoAlpha: 1 }, t + 0.5 + r * 0.45 + j * 0.1).to(dr, { y: "+=70", autoAlpha: 0, duration: 0.7, ease: "power1.in" }, t + 0.5 + r * 0.45 + j * 0.1); } }); break; }
      case "fall": o.figs.forEach((fg, j) => tl.to($(fg, ".body"), { rotation: (j % 2 ? -84 : 84), duration: d(0.6), ease: "power2.in", svgOrigin: "0 0" }, t + j * 0.07)); break;
      case "rise": tl.to(each(o, ".body"), { rotation: 0, duration: d(0.7), ease: "power2.out", svgOrigin: "0 0" }, t); posture(o, t, "stand", d(0.7)); break;
      case "lighten": recolor(o, t, GREEN, PAPER); break;
      case "darken": recolor(o, t, INK, INK); break;
      case "reveal": recolor(o, t, INK, INK); tl.to(each(o, ".core"), { opacity: 1, duration: 0.4 }, t); tl.to(each(o, ".body"), { x: 3, duration: 0.07, yoyo: true, repeat: 7 }, t); break;
      case "appear": tl.set(all, { autoAlpha: 1 }, t).fromTo(all, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t); break;
      case "disappear": tl.to(all, { opacity: 0, duration: 0.5 }, t).set(all, { autoAlpha: 0 }, t + 0.5); break;
    }
  }
  function overlay(o, html, dy) { const g = el(html, o.g); gsap.set(g, { y: dy || 0, autoAlpha: 0 }); return g; }
  function PROP(o, a, t, d) {
    const k = a.do, g = o.g, inn = o.inn, top = FLOAT.includes(o.kind) ? 0 : -110 * o.k;
    switch (k) {
      case "appear": tl.set(g, { autoAlpha: 1 }, t).fromTo(inn, { scale: 0.2 * o.k }, { scale: o.k, duration: 0.55, ease: "back.out(1.7)", svgOrigin: "0 0" }, t); break;
      case "disappear": tl.to(inn, { scale: 0.2 * o.k, duration: 0.4, ease: "power2.in", svgOrigin: "0 0" }, t).set(g, { autoAlpha: 0 }, t + 0.4); break;
      case "glow": { const h = overlay(o, `<circle r="${120 * o.k}" fill="${GOLD}" opacity="0.4"/>`, top); g.insertBefore(h, g.firstChild); tl.set(h, { autoAlpha: 1 }, t).fromTo(h, { scale: 0.3 }, { scale: 1, duration: 0.6, ease: "power2.out", svgOrigin: "0 0" }, t).to(h, { scale: 1.12, duration: 0.8, yoyo: true, repeat: 3, ease: "sine.inOut", svgOrigin: "0 0" }, t + 0.6); break; }
      case "dim": tl.to(inn, { opacity: 0.3, duration: 0.7 }, t); break;
      case "grow": tl.to(inn, { scale: o.k * 1.5, duration: d(0.8), ease: "power2.out", svgOrigin: "0 0" }, t); break;
      case "shrink": tl.to(inn, { scale: o.k * 0.5, duration: d(0.8), ease: "power2.inOut", svgOrigin: "0 0" }, t); break;
      case "shake": tl.to(g, { x: "+=7", duration: 0.07, yoyo: true, repeat: 15, ease: "none" }, t); break;
      case "pulse": tl.to(inn, { scale: o.k * 1.18, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut", svgOrigin: "0 0" }, t); break;
      case "rise": tl.to(g, { y: "-=130", duration: d(1.2), ease: "power2.out" }, t); break;
      case "sink": tl.to(g, { y: "+=90", duration: d(1.2), ease: "power2.in" }, t).to(inn, { opacity: 0.45, duration: d(1.2) }, t); break;
      case "move": tl.to(g, { x: X(a.to), duration: d(1.2), ease: "power2.inOut" }, t); o.x = X(a.to); break;
      case "tear": { const h1 = $(inn, ".h1"), h2 = $(inn, ".h2"); if (h1 && h2) { tl.to(h1, { rotation: -16, x: -22, y: 14, duration: 0.5, ease: "power2.out", svgOrigin: "0 78" }, t).to(h2, { rotation: 16, x: 22, y: 14, duration: 0.5, ease: "power2.out", svgOrigin: "0 78" }, t).to([h1, h2], { opacity: 0.55, duration: 0.4 }, t + 0.3); break; } }
      // falls through for props that cannot tear
      case "crack": { const c = overlay(o, `<path d="M-6,-150 l16,40 l-22,26 l20,34 l-14,50" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`, FLOAT.includes(o.kind) ? 75 : 0);
        tl.set(c, { autoAlpha: 1 }, t).fromTo(c, { scale: o.k * 0.2 }, { scale: o.k, duration: 0.35, svgOrigin: "0 -75" }, t).to(g, { x: "+=5", duration: 0.06, yoyo: true, repeat: 5 }, t); break; }
      case "fill": { const ms = $$(inn, ".moon"), n = Math.min(ms.length, a.k || ms.length), step = Math.min(0.5, d(3) / Math.max(1, n)); ms.slice(0, n).forEach((m, i) => tl.to(m, { fill: GOLD, duration: 0.3 }, t + i * step)); break; }
      case "tilt_left": case "tilt_right": case "level": { const bm = $(inn, ".beam"); if (!bm) break; const r = k === "level" ? 0 : k === "tilt_left" ? -13 : 13;
        tl.to(bm, { rotation: r, duration: d(0.9), ease: "elastic.out(1,0.6)", svgOrigin: "0 -190" }, t); const pl = $(inn, ".pl"), pr = $(inn, ".pr");
        if (pl) tl.to(pl, { rotation: -r, duration: d(0.9), ease: "elastic.out(1,0.6)", svgOrigin: "-110 -190" }, t); if (pr) tl.to(pr, { rotation: -r, duration: d(0.9), ease: "elastic.out(1,0.6)", svgOrigin: "110 -190" }, t); break; }
      case "burn": { const f = overlay(o, `<g transform="scale(${0.8 * o.k})">${PROPS.fire()}</g>`, FLOAT.includes(o.kind) ? 50 : 0); tl.set(f, { autoAlpha: 1 }, t).fromTo(f, { scaleY: 0.2 }, { scaleY: 1, duration: 0.5, svgOrigin: "0 0" }, t).to(f, { scaleY: 1.14, scaleX: 0.94, duration: 0.22, yoyo: true, repeat: Math.max(3, Math.round(d(4) / 0.22)), ease: "sine.inOut", svgOrigin: "0 0" }, t + 0.5); if (o.kind !== "fire") tl.to(inn, { opacity: 0.55, duration: 1 }, t + 0.3); break; }
      case "collapse": tl.to(inn, { rotation: 9, scaleY: o.k * 0.3, opacity: 0.6, duration: d(1.0), ease: "power2.in", svgOrigin: "0 0" }, t).to(g, { x: "+=6", duration: 0.06, yoyo: true, repeat: 7 }, t); break;
      case "open": case "close": { const ls = $$(inn, ".leaf"); ls.forEach(l => tl.to(l, { scaleX: k === "open" ? 0.12 : 1, duration: d(0.8), ease: "power2.inOut", svgOrigin: l.classList.contains("r") ? "62 0" : (o.kind === "gate" ? "-62 0" : o.kind === "door" ? "-44 0" : "-22 0") }, t)); break; }
      case "lock": { const l = overlay(o, `<g transform="scale(0.8)">${PROPS.lock()}</g>`, FLOAT.includes(o.kind) ? 6 : -80 * o.k); tl.set(l, { autoAlpha: 1 }, t).fromTo(l, { scale: 2.2 }, { scale: 1, duration: 0.45, ease: "back.out(2)", svgOrigin: "0 0" }, t); break; }
      case "spread": { const bm = $(inn, ".beam") || inn; tl.to(inn, { scaleX: o.k * 2.1, duration: d(1.4), ease: "power2.out", svgOrigin: "0 0" }, t).to(bm, { opacity: 0.55, duration: d(1.4) }, t); break; }
    }
  }

  /* ---------- phrases ---------- */
  const D = window.DATA;
  (D.beats || []).forEach(buildBeat);
  (D.phrases || []).forEach(p => { const n = document.getElementById(p.id); if (!n) return; gsap.set(n, { autoAlpha: 0 });
    tl.set(n, { autoAlpha: 1 }, p.a).fromTo(n, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, p.a).to(n, { opacity: 0, duration: 0.2 }, Math.max(p.a + 0.35, p.b - 0.2)).set(n, { autoAlpha: 0 }, p.b); });
  (D.labels || []).forEach(p => { const n = document.getElementById(p.id); if (!n) return; gsap.set(n, { autoAlpha: 0 }); tl.set(n, { autoAlpha: 1 }, p.a).set(n, { autoAlpha: 0 }, p.b); });
  tl.set({}, {}, D.dur);
  window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
})();
