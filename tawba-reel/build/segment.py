"""Cuts the recitation at breath dips (the recording has room echo, so there is no true silence).  python3 build/segment.py -> build/segments.json"""
import wave, json, numpy as np
w = wave.open("audio/tawba16k.wav"); sr = 16000; a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
hop = 320; e = np.sqrt((a[:len(a) // hop * hop].reshape(-1, hop) ** 2).mean(1)); db = 20 * np.log10(e + 1e-9); k = 5; db = np.convolve(db, np.ones(k) / k, "same")  # 20 ms frames, 100 ms smooth
T = len(db) * hop / sr; fps = sr / hop
def cut_between(i0, i1, depth_needed):
    """best cut frame in (i0,i1): the deepest dip, if it is deep enough relative to the local level"""
    seg = db[i0:i1]; j = int(np.argmin(seg)); lvl = np.percentile(seg, 70)
    return (i0 + j) if lvl - seg[j] >= depth_needed else None
def split(i0, i1, out):
    L = (i1 - i0) / fps
    if L <= 9.0: out.append((i0, i1)); return
    m = int(1.5 * fps); c = cut_between(i0 + m, i1 - m, 7.0 if L < 14 else 4.0 if L < 20 else 0.0)
    if c is None: out.append((i0, i1)); return
    split(i0, c, out); split(c, i1, out)
start = int(np.argmax(db > -40)); out = []; split(start, len(db), out)
segs = [dict(i=n, a=round(s / fps, 2), b=round(t / fps, 2)) for n, (s, t) in enumerate(out)]
json.dump(segs, open("build/segments.json", "w")); L = [s["b"] - s["a"] for s in segs]
print(len(segs), "segments; median", round(float(np.median(L)), 1), "max", round(max(L), 1), "min", round(min(L), 1), "total", round(T, 1))
