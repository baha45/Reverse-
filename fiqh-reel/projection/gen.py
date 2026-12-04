"""Writes index.html: the 2D stick-man projection for the prayer-rows reel (1440x1094, 49.6 s).  python3 gen.py
World: qibla is +y (far), the imam's right is +x (screen right). Edit FIGS / the timeline in scene.js."""
INK, PAPER, GREEN, RED, GOLD = "#1c1b1a", "#f1e8d6", "#1f6b55", "#8f2f3a", "#d9902a"
def man(c=INK):
    return (f'<g class="legs"><line class="lg l" x1="0" y1="-62" x2="-13" y2="0"/><line class="lg r" x1="0" y1="-62" x2="13" y2="0"/></g>'
            f'<g class="up"><g class="torso"><line x1="0" y1="-62" x2="0" y2="-130"/><g class="arm al"><line x1="0" y1="-118" x2="-24" y2="-70"/></g><g class="arm ar"><line x1="0" y1="-118" x2="24" y2="-70"/></g></g>'
            f'<g class="head"><circle cx="0" cy="-154" r="23" fill="{PAPER}"/>__CAP__</g></g>')
def woman():
    return (f'<g class="legs"><path d="M0,-128 L36,0 L-36,0 Z" fill="{RED}" stroke-linejoin="round"/></g>'
            f'<g class="up"><g class="torso"><g class="arm al"><line x1="-6" y1="-112" x2="-30" y2="-66"/></g><g class="arm ar"><line x1="6" y1="-112" x2="30" y2="-66"/></g></g>'
            f'<g class="head"><path d="M-27,-150 a27,27 0 1 1 54,0 q0,22 -8,34 h-38 q-8,-12 -8,-34 Z" fill="{RED}"/></g></g>')
FIGS = [  # id, kind, colour, size  (DOM order = paint order: far first)
    ("imam", "imam", GREEN, 1.0), ("man_a", "man", INK, 1.0), ("man_d", "man", INK, 1.0), ("man_b", "man", INK, 1.0), ("man_c", "man", INK, 1.0),
    ("adult", "man", INK, 1.0), ("boy", "man", INK, 0.6), ("wife", "woman", RED, 1.0), ("woman_1", "woman", RED, 1.0), ("woman_2", "woman", RED, 1.0)]
def fig(i, kind, col, size):
    body = woman() if kind == "woman" else man().replace("__CAP__", f'<rect x="-17" y="-190" width="34" height="15" rx="5" fill="{GREEN}"/>' if kind == "imam" else "")
    return (f'<g id="{i}" class="fig" data-size="{size}" stroke="{col}"><g class="pop"><ellipse class="shadow" cx="0" cy="4" rx="34" ry="9" fill="#000" opacity="0.13" stroke="none"/><g class="hop">{body}</g></g></g>')
html = f'''<!doctype html>
<html lang="ar"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1440, height=1094"/>
<script src="gsap.min.js"></script>
<style>
*{{margin:0;padding:0;box-sizing:border-box}} html,body{{width:1440px;height:1094px;overflow:hidden;background:{PAPER}}}
#root{{position:relative;width:1440px;height:1094px;overflow:hidden;background:{PAPER}}}
#stage{{position:absolute;inset:0}} svg{{width:1440px;height:1094px;display:block}}
.fig{{stroke-width:10;stroke-linecap:round;fill:none}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="49.6" data-width="1440" data-height="1094">
<div id="stage" class="clip" data-start="0" data-duration="49.6" data-track-index="0">
<svg viewBox="0 0 1440 1094" xmlns="http://www.w3.org/2000/svg">
  <rect width="1440" height="1094" fill="{PAPER}"/>
  <path d="M250,300 H1190 V60 H250 Z" fill="#e7dcc4"/>
  <path d="M640,300 V170 a80,80 0 0 1 160,0 V300 Z" fill="#d8c9a8" stroke="{GOLD}" stroke-width="6"/>
  <path d="M720,60 V112" stroke="{INK}" stroke-width="4"/><circle cx="720" cy="126" r="14" fill="{GOLD}"/>
  <path d="M330,300 H1110 L1400,1094 H40 Z" fill="#c9d8c8"/>
  <g stroke="#b6c9b5" stroke-width="5" fill="none"><path d="M291,405 H1149"/><path d="M238,552 H1202"/><path d="M168,742 H1272"/><path d="M92,950 H1348"/></g>
  <path d="M330,300 H1110 L1400,1094 H40 Z" fill="none" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
  <g id="marks" fill="none" stroke-linecap="round">
    <ellipse id="spot_left" class="spot" rx="52" ry="17" stroke="{INK}" stroke-width="6" stroke-dasharray="14 12"/>
    <ellipse id="spot_behind" class="spot" rx="52" ry="17" stroke="{INK}" stroke-width="6" stroke-dasharray="14 12"/>
    <ellipse id="spot_right" class="spot" rx="52" ry="17" stroke="{GOLD}" stroke-width="8"/>
    <line id="row_men" class="row" x1="-190" x2="190" y1="0" y2="0" stroke="{GOLD}" stroke-width="12"/>
    <line id="row_women" class="row" x1="-190" x2="190" y1="0" y2="0" stroke="{GOLD}" stroke-width="12"/>
    <line id="row_boy" class="row" x1="-190" x2="190" y1="0" y2="0" stroke="{GOLD}" stroke-width="12"/>
  </g>
  <circle id="ball" r="20" fill="{GOLD}" stroke="{INK}" stroke-width="6"/>
  {"".join(fig(*f) for f in FIGS)}
  <g id="heart"><path d="M0,26 C-46,-8 -30,-44 0,-22 C30,-44 46,-8 0,26 Z" fill="#c8323f" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/></g>
  <g id="nomark" stroke="#c8323f" stroke-width="18" stroke-linecap="round"><line x1="-34" y1="-34" x2="34" y2="34"/><line x1="34" y1="-34" x2="-34" y2="34"/></g>
  <g id="okmark" stroke="{GREEN}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M-34,0 L-10,26 L36,-30"/></g>
</svg></div></div>
<script src="scene.js"></script></body></html>'''
open("index.html", "w").write(html); print("index.html", len(html))
