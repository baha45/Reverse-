# Adds a short, low-level room reverb to the enhanced recitation.
# Target: RT60 about 1.2 s at mid frequencies (inside the 0.9-1.4 s range reported for Quran recitation),
# shorter at high frequencies, 25 ms pre-delay, reverb 16 dB below the dry voice.
import sys, numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt
src, dst = sys.argv[1], sys.argv[2]
RT_MID, RT_HIGH, PRE, WET_DB = 1.2, 0.8, 0.025, -16.0
x, sr = sf.read(src, dtype="float64")
if x.ndim == 1: x = np.stack([x, x], 1)
n = int(sr * 1.8); t = np.arange(n) / sr
rng = np.random.default_rng(57)
def band(sig, lo, hi):
    return sosfilt(butter(4, [lo, hi], btype="band", fs=sr, output="sos"), sig, axis=0)
noise = rng.standard_normal((n, 2))
low = band(noise, 200, 2500) * np.exp(-6.908 * t / RT_MID)[:, None]      # 60 dB decay in RT_MID
high = band(noise, 2500, 9000) * np.exp(-6.908 * t / RT_HIGH)[:, None] * 0.7
ir = low + high
ir[: int(0.004 * sr)] *= np.linspace(0, 1, int(0.004 * sr))[:, None]
ir = np.vstack([np.zeros((int(PRE * sr), 2)), ir])
# measure the decay actually produced (Schroeder integration, T20 fit on the mid band)
e = np.cumsum((band(ir, 500, 2000)[:, 0] ** 2)[::-1])[::-1]; db = 10 * np.log10(e / e[0] + 1e-30)
i5, i25 = np.argmax(db <= -5), np.argmax(db <= -25); rt = 3 * (i25 - i5) / sr
wet = np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], 1)
wet *= np.sqrt(np.mean(x ** 2) / np.mean(wet ** 2)) * 10 ** (WET_DB / 20)
y = x + wet
sf.write(dst, y, sr, subtype="PCM_24")
print("measured RT60 (500-2000 Hz): %.2f s | wet %.0f dB below dry | peak %.2f" % (rt, -WET_DB, np.abs(y).max()))
