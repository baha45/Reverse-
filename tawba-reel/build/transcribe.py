"""Transcribes every segment with Whisper small (only used to find which words are recited when; never shown).  Resumable.  python3 build/transcribe.py"""
import sherpa_onnx, wave, json, os, numpy as np, time
M = "/home/user/models/sherpa-onnx-whisper-small/"
r = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M + "small-encoder.int8.onnx", decoder=M + "small-decoder.int8.onnx", tokens=M + "small-tokens.txt", language="ar", task="transcribe", num_threads=4)
segs = json.load(open("build/segments.json")); P = "build/transcript.json"; done = json.load(open(P)) if os.path.exists(P) else {}
w = wave.open("audio/tawba16k.wav"); t0 = time.time()
for s in segs:
    key = f'{s["a"]}-{s["b"]}'
    if key in done: continue
    w.setpos(int(max(0, s["a"] - 0.15) * 16000)); a = np.frombuffer(w.readframes(int((s["b"] - s["a"] + 0.3) * 16000)), dtype=np.int16).astype(np.float32) / 32768
    st = r.create_stream(); st.accept_waveform(16000, a); r.decode_stream(st); done[key] = st.result.text.strip()
    if len(done) % 10 == 0: json.dump(done, open(P, "w"), ensure_ascii=False); print(len(done), "/", len(segs), round(time.time() - t0), "s", flush=True)
json.dump(done, open(P, "w"), ensure_ascii=False); print("DONE", len(done), flush=True)
