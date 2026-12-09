"""Preview a scenes file with fixed 6 s beats: python3 build/test_page.py scenes/a001-010.json  -> comp/test/"""
import json, sys, os; sys.path.insert(0, os.path.dirname(__file__)); import page
sc = json.load(open(sys.argv[1])); ay = json.load(open(os.path.join(page.ROOT, "ayat.json"))); T = float(sys.argv[2]) if len(sys.argv) > 2 else 6
beats = []; phrases = []; t = 0
for d in sc:
    for b in d["beats"]:
        beats.append(dict(b, a=t, b=t + T)); phrases.append({"id": f"p{len(phrases)}", "a": t, "b": t + T, "text": " ".join(ay[str(d["ayah"])].split()[:9])}); t += T
print(page.write(os.path.join(page.ROOT, "comp", "test"), t, phrases, beats), "bytes", len(beats), "beats", t, "s")
