"""Builds the HyperFrames compositions: comp/c00, c01, ... (about 5 minutes each) from build/phrases.json + scenes/*.json.
python3 build/build.py            -> writes all chunks and build/plan.json
python3 build/build.py 120 150    -> writes comp/test covering only 120 s..150 s (for a quick look)"""
import json, sys, os, glob, re
sys.path.insert(0, os.path.dirname(__file__)); import page
os.chdir(page.ROOT)
TOTAL = 3289.36; FPS = 30; CHUNK = 300
P = json.load(open("build/phrases.json")); phr = P["phrases"]; words = P["words"]
scenes = {}
for f in sorted(glob.glob("scenes/a*.json")):
    for d in json.load(open(f)): scenes[d["ayah"]] = d
DIG = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
DIAC = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ]")
def norm(w):
    w = DIAC.sub("", w); w = re.sub("[أإآٱ]", "ا", w).replace("ة", "ه").replace("ى", "ي").replace("ؤ", "و").replace("ئ", "ي").replace("ء", "")
    return re.sub(r"[^ء-ي ]", "", w)
nw = [norm(w[1]).split()[0] if norm(w[1]).split() else "" for w in words]
def word_time(w):
    for p in phr:
        if p["w0"] <= w < p["w1"]:
            L = lambda x, y: sum(len(nw[k]) for k in range(x, y)) or 1
            t = p["a"] + (p["b"] - p["a"]) * (L(p["w0"], w) / L(p["w0"], p["w1"]) if w > p["w0"] else 0)
            return p["a"] if t - p["a"] < 0.7 else p["b"] if p["b"] - t < 0.7 else t
    return None
by = {}
for p in phr: by.setdefault(p["ayah"], []).append(p)
ay_start = {a: by[a][0]["a"] for a in by}; order = sorted(by)
beats = []; notes = []
for n, a in enumerate(order):
    A0 = 0.0 if n == 0 else ay_start[a]; A1 = ay_start[order[n + 1]] if n + 1 < len(order) else TOTAL
    w0 = by[a][0]["w0"]; w1 = by[a][-1]["w1"]; sc = scenes[a]["beats"]; ts = [A0]
    for bi, b in enumerate(sc[1:], 1):
        key = norm(b.get("from", "")).split(); t = None
        for take in (3, 2, 1):
            k = key[:take]
            if not k: continue
            hit = [w for w in range(w0 + 2, w1 - len(k) + 1) if nw[w:w + len(k)] == k]
            if hit: t = word_time(hit[0]); break
        if t is None: t = A0 + (A1 - A0) * bi / len(sc); notes.append(f"ayah {a} beat {bi+1}: marker not found, split evenly")
        ts.append(t)
    ts.append(A1); keep = []
    for bi, b in enumerate(sc):
        s, e = ts[bi], ts[bi + 1]
        if keep and (e - s < 3.0 or s < keep[-1]["a"] + 3.0): keep[-1]["b"] = max(keep[-1]["b"], e); notes.append(f"ayah {a} beat {bi+1}: too short ({e-s:.1f}s), merged"); continue
        keep.append(dict(b, a=s, b=e, ayah=a))
    beats += keep
for p in phr:
    p["shown"] = p["text"] + (" ۝" + str(p["ayah"]).translate(DIG) if p["end"] else "")
snap = lambda t: round(t * FPS) / FPS
def emit(dirname, c0, c1):
    ph = [{"id": p["id"], "a": round(max(0, p["a"] - c0), 3), "b": round(min(c1, p["b"]) - c0, 3), "text": p["shown"]} for p in phr if p["b"] > c0 and p["a"] < c1]
    bt = [dict(b, a=round(max(0, b["a"] - c0), 3), b=round(min(c1, b["b"]) - c0, 3)) for b in beats if b["b"] > c0 + 0.05 and b["a"] < c1 - 0.05]
    return page.write(os.path.join("comp", dirname), round(c1 - c0, 4), ph, bt)
if len(sys.argv) == 3:
    c0, c1 = float(sys.argv[1]), float(sys.argv[2]); print("test", emit("test", c0, c1), "bytes"); sys.exit()
cuts = [0.0]; starts = [snap(ay_start[a]) for a in order[1:]]
while TOTAL - cuts[-1] > CHUNK * 1.4:
    want = cuts[-1] + CHUNK; c = min(starts, key=lambda t: abs(t - want))
    if c <= cuts[-1] + 60: c = snap(want)
    cuts.append(c)
cuts.append(snap(TOTAL)); plan = []
for i in range(len(cuts) - 1):
    emit(f"c{i:02d}", cuts[i], cuts[i + 1]); plan.append({"dir": f"c{i:02d}", "a": cuts[i], "b": cuts[i + 1], "frames": round((cuts[i + 1] - cuts[i]) * FPS)})
json.dump({"chunks": plan, "beats": [{k: b[k] for k in ("ayah", "a", "b", "idea")} for b in beats], "notes": notes}, open("build/plan.json", "w"), ensure_ascii=False, indent=1)
d = [b["b"] - b["a"] for b in beats]
print(len(plan), "chunks;", len(beats), "beats, seconds min/median/max", round(min(d), 1), round(sorted(d)[len(d) // 2], 1), round(max(d), 1), "; frames", sum(c["frames"] for c in plan)); print("\n".join(notes))
