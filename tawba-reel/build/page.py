"""Shared page writer: one HyperFrames composition (1080x1920) = header + timed ayah phrases + projection card."""
import json, base64, os, shutil, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
FONT = os.path.join(ROOT, "..", "quran-reel", "ae_package", "fonts", "AmiriQuran.ttf")
DIAC = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ]")
def bare(s): return DIAC.sub("", s)
def size(text):
    n = len(bare(text))
    return 80 if n <= 24 else 68 if n <= 44 else 58 if n <= 70 else 52 if n <= 96 else 46
def write(dirpath, dur, phrases, beats, labels=()):
    """phrases: [{id,a,b,text}], beats: [{a,b,bg,els,acts}], labels: [{id,a,b,text}] (small ayah counter)."""
    os.makedirs(dirpath, exist_ok=True)
    for f in ("engine.js", "gsap.min.js", "hyperframes.json", "package.json"):
        src = os.path.join(ROOT, "comp", f)
        if os.path.exists(src) and os.path.abspath(src) != os.path.abspath(os.path.join(dirpath, f)): shutil.copy(src, dirpath)
    b64 = base64.b64encode(open(FONT, "rb").read()).decode()
    ph = "\n".join(f'<div class="ph" id="{p["id"]}" style="font-size:{size(p["text"])}px">{p["text"]}</div>' for p in phrases)
    lb = "\n".join(f'<div class="lb" id="{p["id"]}">{p["text"]}</div>' for p in labels)
    data = {"dur": dur, "phrases": [{k: p[k] for k in ("id", "a", "b")} for p in phrases], "labels": [{k: p[k] for k in ("id", "a", "b")} for p in labels],
            "beats": [{k: b[k] for k in ("a", "b", "bg", "els", "acts")} for b in beats]}
    html = f'''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1080, height=1920"/>
<script src="gsap.min.js"></script>
<style>
@font-face{{font-family:"AQ";src:url(data:font/ttf;base64,{b64}) format("truetype")}}
*{{margin:0;padding:0;box-sizing:border-box}} html,body{{width:1080px;height:1920px;overflow:hidden;background:#14181c}}
#root{{position:relative;width:1080px;height:1920px;overflow:hidden;background:#14181c}} #stage{{position:absolute;inset:0}}
/* TikTok safe zone: nothing above y=268, below y=1430, or outside x=130..950 */
#hdr{{position:absolute;left:130px;width:820px;top:268px;height:56px;text-align:center;font:38px/56px "AQ";color:#d9902a}}
.lb{{position:absolute;left:130px;width:820px;top:1436px;height:0;visibility:hidden}}
#txt{{position:absolute;left:130px;width:820px;top:326px;height:300px}}
.ph{{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font-family:"AQ";color:#fbf7ee;line-height:1.72;direction:rtl;visibility:hidden;text-wrap:balance}}
#card{{position:absolute;left:130px;top:630px;width:820px;height:800px;border-radius:40px;overflow:hidden;border:4px solid #fbf7ee;background:#f1e8d6}}
#sv{{position:absolute;left:-4px;top:-4px;width:820px;height:800px;display:block}}
#cnt{{display:none}}
.lb2{{position:absolute;inset:0;visibility:hidden}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{dur}" data-width="1080" data-height="1920">
<div id="stage" class="clip" data-start="0" data-duration="{dur}" data-track-index="0">
<div id="hdr">سورة التوبة</div>
<div id="cnt">{lb.replace('class="lb"', 'class="lb2"')}</div>
<div id="txt">{ph}</div>
<div id="card"><svg id="sv" viewBox="0 0 820 800" xmlns="http://www.w3.org/2000/svg"></svg></div>
</div></div>
<script>window.DATA={json.dumps(data, ensure_ascii=False)};</script>
<script src="engine.js"></script></body></html>'''
    open(os.path.join(dirpath, "index.html"), "w").write(html)
    return len(html)
