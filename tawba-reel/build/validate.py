"""Checks a scenes file against SCENES.md.  python3 build/validate.py scenes/a001-010.json"""
import json, sys, re, os
BG = "desert town sacred camp mountain plain night garden fire void".split()
LOOK = "believer opposer hypocrite neutral woman elder child rich poor".split()
HOLD = "scroll banner shield staff bag lamp bowl book".split()
GDO = "enter_left enter_right exit_left exit_right walk turn turn_away raise_hands lower_hands pray bow prostrate sit kneel stand point give swear whisper shake_no nod laugh weep tremble fall rise hide_face hop lighten darken reveal appear disappear".split()
KIND = "scroll moons sun cloud masjid kaaba house tent palm tree mountain cave ruins wall gate grave fire garden river lamp light heart lock scale coins bag bowl camel banner shield well crops path chain mask book door bubble cross check arrow".split()
PDO = "appear disappear glow dim grow shrink shake pulse rise sink move tear fill tilt_left tilt_right level burn crack collapse open close lock spread".split()
SYM = "? ! x check dots heart coin fire".split()
def check(path):
    errs = []; E = errs.append
    try: data = json.load(open(path))
    except Exception as e: return [f"not valid JSON: {e}"]
    m = re.search(r"a(\d+)-(\d+)\.json$", path)
    if m:
        want = list(range(int(m.group(1)), int(m.group(2)) + 1)); got = [d.get("ayah") for d in data]
        if got != want: E(f"ayah list is {got}, expected {want}")
    for d in data:
        a = d.get("ayah"); p = f"ayah {a}"
        for k in ("tabari", "meaning", "beats"):
            if k not in d: E(f"{p}: missing {k}")
        if len(str(d.get("tabari", "")).split()) > 30: E(f"{p}: tabari quote longer than 25 words")
        if re.search(r"[A-Za-z]", str(d.get("tabari", ""))): E(f"{p}: tabari must be Arabic")
        bs = d.get("beats", [])
        if not 1 <= len(bs) <= 3: E(f"{p}: needs 1-3 beats")
        for bi, b in enumerate(bs):
            q = f"{p} beat {bi+1}"
            if bi == 0 and b.get("from", "") != "": E(f"{q}: first beat must have from \"\"")
            if bi > 0 and len(str(b.get("from", "")).split()) < 2: E(f"{q}: from needs the first 3-4 words of that part of the ayah")
            if b.get("bg") not in BG: E(f"{q}: bg {b.get('bg')!r} not allowed")
            if not b.get("idea"): E(f"{q}: missing idea")
            els = b.get("els", []); acts = b.get("acts", [])
            if not 1 <= len(els) <= 8: E(f"{q}: 1-8 elements")
            if not 1 <= len(acts) <= 10: E(f"{q}: 1-10 actions")
            ids = {}
            for e in els:
                i = e.get("id"); r = f"{q} element {i!r}"
                if not i or i in ids: E(f"{r}: id missing or repeated")
                ids[i] = e
                x = e.get("x")
                if not isinstance(x, (int, float)) or not 4 <= x <= 96: E(f"{r}: x must be 4-96")
                if e.get("type") == "group":
                    if e.get("look") not in LOOK: E(f"{r}: look {e.get('look')!r} not allowed")
                    if not isinstance(e.get("n"), int) or not 1 <= e["n"] <= 7: E(f"{r}: n must be 1-7")
                    if e.get("face") not in ("left", "right"): E(f"{r}: face must be left/right")
                    if "hold" in e and e["hold"] not in HOLD: E(f"{r}: hold {e['hold']!r} not allowed")
                elif e.get("type") == "prop":
                    if e.get("kind") not in KIND: E(f"{r}: kind {e.get('kind')!r} not allowed")
                    if e.get("y", "ground") not in ("ground", "mid", "sky"): E(f"{r}: y must be ground/mid/sky")
                    if e.get("size", "m") not in ("s", "m", "l"): E(f"{r}: size must be s/m/l")
                    if e.get("kind") == "moons" and not (isinstance(e.get("n"), int) and 1 <= e["n"] <= 12): E(f"{r}: moons need n 1-12")
                    if e.get("kind") == "bubble" and e.get("sym") not in SYM: E(f"{r}: bubble sym not allowed")
                else: E(f"{r}: type must be group or prop")
            for ai, c in enumerate(acts):
                r = f"{q} action {ai+1}"; w = ids.get(c.get("who"))
                if w is None: E(f"{r}: who {c.get('who')!r} is not an element id"); continue
                at = c.get("at")
                if not isinstance(at, (int, float)) or not 0 <= at <= 0.9: E(f"{r}: at must be 0-0.9")
                ok = GDO if w["type"] == "group" else PDO
                if c.get("do") not in ok: E(f"{r}: do {c.get('do')!r} not allowed for a {w['type']}")
                if c.get("do") in ("walk", "move") and not isinstance(c.get("to"), (int, float)): E(f"{r}: needs numeric to")
                if c.get("do") in ("give", "point") and c.get("do") == "give" and c.get("to") not in ids: E(f"{r}: give needs to = an element id")
                if c.get("do") == "fill" and not isinstance(c.get("k"), int): E(f"{r}: fill needs k")
    return errs
if __name__ == "__main__":
    bad = 0
    for p in sys.argv[1:]:
        e = check(p); bad += len(e)
        print(os.path.basename(p), "OK" if not e else "\n  " + "\n  ".join(e))
    sys.exit(1 if bad else 0)
