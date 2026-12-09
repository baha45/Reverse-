"""Aligns the Whisper transcript (rough, never shown) to the verified ayah text (ayat.json, from Tarteel) so every
audio segment gets an exact word range of the verified text.  Writes build/phrases.json.   python3 build/align.py"""
import json, re, sys, os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DIAC = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ]")
def norm(w):
    w = DIAC.sub("", w); w = re.sub("[أإآٱ]", "ا", w).replace("ة", "ه").replace("ى", "ي").replace("ؤ", "و").replace("ئ", "ي").replace("ء", "")
    return re.sub(r"[^ء-ي]", "", w)
def lev(a, b):
    if a == b: return 0
    p = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        q = [i]
        for j, cb in enumerate(b, 1): q.append(min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (ca != cb)))
        p = q
    return p[-1]
ay = json.load(open("ayat.json")); V = []          # verified words: [ayah, text, norm]
for a in range(1, 130):
    for tok in ay[str(a)].split():
        n = norm(tok)
        if not n and V and V[-1][0] == a: V[-1][1] += " " + tok     # waqf mark sticks to the word before it
        elif n: V.append([a, tok, n])
segs = json.load(open("build/segments.json")); tr = json.load(open("build/transcript.json")); T = []   # transcript words: [seg, norm]
for si, s in enumerate(segs):
    for w in tr.get(f'{s["a"]}-{s["b"]}', "").split():
        n = norm(w)
        if n: T.append([si, n])
nV, nT = len(V), len(T); BAND = 260; GAP = 0.55; INF = 1e9
print(nV, "verified words,", nT, "heard words,", len(segs), "segments")
# banded global alignment (rows = heard words, cols = verified words)
import array
cost = [None] * (nT + 1); back = [None] * (nT + 1); lo = [0] * (nT + 1)
def band(i): c = int(i * nV / max(1, nT)); return max(0, c - BAND), min(nV, c + BAND)
l0, h0 = band(0); cost[0] = [j * GAP for j in range(l0, h0 + 1)]; back[0] = bytearray(h0 - l0 + 1); lo[0] = l0
for i in range(1, nT + 1):
    l, h = band(i); pl = lo[i - 1]; pc = cost[i - 1]; row = []; bk = bytearray(h - l + 1); t = T[i - 1][1]
    for j in range(l, h + 1):
        best = INF; b = 0
        k = j - pl
        if 0 <= k < len(pc) and pc[k] + GAP < best: best = pc[k] + GAP; b = 1            # heard word matches nothing
        if j > l and row[-1] + GAP < best: best = row[-1] + GAP; b = 2                   # verified word not heard
        if j > 0 and 0 <= k - 1 < len(pc):
            v = V[j - 1][2]; c = pc[k - 1] + lev(t, v) / max(len(t), len(v))
            if c < best: best = c; b = 3
        row.append(best); bk[j - l] = b
    cost[i] = row; back[i] = bk; lo[i] = l
i, j = nT, nV; m = [-1] * nT; sim = [0.0] * nT
while i > 0 or j > 0:
    b = back[i][j - lo[i]] if i > 0 or j > 0 else 0
    if i > 0 and j > 0 and b == 3: m[i - 1] = j - 1; sim[i - 1] = 1 - lev(T[i - 1][1], V[j - 1][2]) / max(len(T[i - 1][1]), len(V[j - 1][2])); i -= 1; j -= 1
    elif i > 0 and (b == 1 or j == 0): i -= 1
    else: j -= 1
ok = [k for k in range(nT) if m[k] >= 0 and sim[k] >= 0.5]
print("matched", len(ok), "of", nT, "heard;", len(set(m[k] for k in ok)), "of", nV, "verified; mean similarity", round(sum(sim[k] for k in ok) / len(ok), 3))
# rough position of every segment from the straight-through pass (the reciter repeats phrases, so refine per segment below)
rough = [None] * len(segs)
for k in ok:
    if rough[T[k][0]] is None: rough[T[k][0]] = m[k]
last = 0
for s in range(len(segs)):
    if rough[s] is None: rough[s] = last
    last = rough[s]
heard = [[] for _ in segs]
for si, n in T: heard[si].append(n)
SUB = lambda t, v: lev(t, v) / max(len(t), len(v))
def spans(h, lo, hi):
    """best places for heard words h inside V[lo:hi]: list of (cost, start, end)"""
    W = [V[k][2] for k in range(lo, hi)]; n = len(W); m_ = len(h)
    c = [[0.0] * (n + 1)] + [[0.0] * (n + 1) for _ in h]; st = [list(range(n + 1))] + [[0] * (n + 1) for _ in h]
    for i in range(1, m_ + 1):
        c[i][0] = i * 0.7; st[i][0] = 0
        for j in range(1, n + 1):
            a = c[i - 1][j - 1] + SUB(h[i - 1], W[j - 1]); b = c[i - 1][j] + 0.7; d = c[i][j - 1] + 0.7
            if a <= b and a <= d: c[i][j] = a; st[i][j] = st[i - 1][j - 1]
            elif b <= d: c[i][j] = b; st[i][j] = st[i - 1][j]
            else: c[i][j] = d; st[i][j] = st[i][j - 1]
    seen = {}
    for j in range(n + 1):
        key = (st[m_][j] + lo, j + lo)
        if key[1] > key[0] and (key not in seen or c[m_][j] < seen[key]): seen[key] = c[m_][j]
    return sorted((v, k[0], k[1]) for k, v in seen.items())[:12]
cand = []
for s in range(len(segs)):
    h = heard[s]
    if not h: cand.append(None); continue
    cand.append(spans(h, max(0, rough[s] - 50), min(nV, rough[s] + len(h) + 28)))
def jump(e_prev, s_next):
    g = s_next - e_prev
    if g == 0: return 0.0
    if g > 0: return 0.9 * g                      # skipping text is very unlikely
    return 0.25 + 0.03 * (-g)                     # going back = a repeat
act = [s for s in range(len(segs)) if cand[s]]; best = []; ptr = []
for n, s in enumerate(act):
    row = []; pr = []
    for (c, a, b) in cand[s]:
        if n == 0: row.append(c + 0.9 * a); pr.append(-1); continue
        opts = [(best[n - 1][q] + jump(cand[act[n - 1]][q][2], a), q) for q in range(len(cand[act[n - 1]]))]
        v, q = min(opts); row.append(v + c); pr.append(q)
    best.append(row); ptr.append(pr)
q = min(range(len(best[-1])), key=lambda k: best[-1][k] + 0.9 * (nV - cand[act[-1]][k][2])); pick = {}
for n in range(len(act) - 1, -1, -1): pick[act[n]] = cand[act[n]][q]; q = ptr[n][q]
span = {}; bad = []
for s in act:
    c, a, b = pick[s]; span[s] = [a, b]
    if c / max(1, len(heard[s])) > 0.45: bad.append(s)
# unclear segments take whatever lies between their neighbours; small forward gaps are given to the next segment
badset = set(bad)
for s in bad: span[s] = None
n = 0
while n < len(act):
    if act[n] in badset:
        r = n
        while r < len(act) and act[r] in badset: r += 1
        pe = span[act[n - 1]][1] if n else 0; ns = span[act[r]][0] if r < len(act) else nV
        if ns > pe: span[act[n]] = [pe, ns]
        n = r
    else: n += 1
live = [s for s in act if span.get(s)]
for n, s in enumerate(live):
    pe = span[live[n - 1]][1] if n else 0
    if span[s][0] > pe: span[s][0] = pe
if live: span[live[-1]][1] = nV
cov = set()
for s in live: cov.update(range(span[s][0], span[s][1]))
print("segments placed", len(live), "of", len(segs), "| unclear", len(bad), "| repeats", sum(1 for n, s in enumerate(live) if n and span[s][0] < span[live[n - 1]][1]), "| verified words covered", len(cov), "of", nV)
phr = []
for n, s in enumerate(live):
    t1 = segs[live[n + 1]]["a"] if n + 1 < len(live) else segs[-1]["b"]
    gap_end = segs[s]["b"]
    for z in range(s + 1, live[n + 1] if n + 1 < len(live) else len(segs)): gap_end = segs[z]["b"] if segs[z]["b"] - segs[z]["a"] < 3 else gap_end
    phr.append({"a": segs[s]["a"], "b": min(t1, max(gap_end, segs[s]["b"])), "w0": span[s][0], "w1": span[s][1]})
for n in range(len(phr) - 1):                      # a one-word overlap is a word cut by the segment boundary, not a repeat
    if phr[n + 1]["w0"] == phr[n]["w1"] - 1 and phr[n]["w1"] - phr[n]["w0"] > 1: phr[n]["w1"] -= 1
# split at ayah boundaries and when too long (time shared by letter count)
def cut(p, at):
    L = lambda x, y: sum(len(V[k][2]) for k in range(x, y)) or 1
    t = p["a"] + (p["b"] - p["a"]) * L(p["w0"], at) / L(p["w0"], p["w1"])
    return {"a": p["a"], "b": round(t, 2), "w0": p["w0"], "w1": at}, {"a": round(t, 2), "b": p["b"], "w0": at, "w1": p["w1"]}
out = []; todo = phr[::-1]
while todo:
    p = todo.pop(); ws = range(p["w0"], p["w1"])
    b = next((k for k in ws if k > p["w0"] and V[k][0] != V[k - 1][0]), None)
    if b is None and len(ws) > 13:
        mid = p["w0"] + len(ws) // 2; cand = [k for k in range(p["w0"] + 4, p["w1"] - 3) if " " in V[k - 1][1]]   # prefer a waqf mark
        b = min(cand, key=lambda k: abs(k - mid)) if cand else mid
    if b is None: out.append(p); continue
    x, y = cut(p, b); todo.append(y); todo.append(x)
mer = []
for p in out:                                      # very short pieces join the phrase before them
    q = mer[-1] if mer else None
    if q and p["b"] - p["a"] < 0.9 and q["w1"] == p["w0"] and V[q["w0"]][0] == V[p["w1"] - 1][0] and p["w1"] - q["w0"] <= 13: q["b"] = p["b"]; q["w1"] = p["w1"]
    else: mer.append(p)
out = mer
res = []
for n, p in enumerate(out):
    a = V[p["w0"]][0]; last = p["w1"] == nV or V[p["w1"]][0] != a
    res.append({"id": f"p{n}", "a": round(p["a"], 2), "b": round(p["b"], 2), "ayah": a, "w0": p["w0"], "w1": p["w1"], "end": last, "text": " ".join(V[k][1] for k in range(p["w0"], p["w1"]))})
json.dump({"phrases": res, "words": [[v[0], v[1]] for v in V]}, open("build/phrases.json", "w"), ensure_ascii=False)
d = [p["b"] - p["a"] for p in res]; n = [p["w1"] - p["w0"] for p in res]
print(len(res), "phrases; seconds min/median/max", round(min(d), 2), round(sorted(d)[len(d) // 2], 2), round(max(d), 2), "; words max", max(n), "; covered words", sum(n), "of", nV)
print("words/sec outliers:", [(p["id"], p["ayah"], round((p["w1"] - p["w0"]) / max(0.1, p["b"] - p["a"]), 1)) for p in res if (p["w1"] - p["w0"]) / max(0.1, p["b"] - p["a"]) > 3.2 or (p["b"] - p["a"]) / (p["w1"] - p["w0"]) > 4][:40])
