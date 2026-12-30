"""python3 final_check.py : the loop (end + start played in a row), the peak after AAC, loudness on a phone speaker (400 Hz to 7 kHz, mono), closed vowels in the new parts of the women, the beat map against the sound"""
import os, json, subprocess, tempfile, warnings, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly, stft
warnings.filterwarnings("ignore"); D = os.path.dirname(os.path.abspath(__file__)) + "/.."; SR = 48000; F = D + "/AACHEN_FULL_SOUNDTRACK_V2.wav"; y = sf.read(F)[0]; J = json.load(open(D + "/cues/AACHEN_FULL_BEATMAP.json")); db = lambda v: 20 * np.log10(np.maximum(v, 1e-9)); r = lambda x: np.sqrt((x ** 2).mean()); M = pyln.Meter(SR); T = J["beats"]
bp = lambda x, a, b: sosfiltfilt(butter(4, [a, b], "band", fs=SR, output="sos"), x, axis=0)
# 1 loop: a click is a burst over 6 kHz that is stronger than what the drums do on every beat
l = np.concatenate([y[-4 * SR:], y[:4 * SR]]); h = np.abs(sosfiltfilt(butter(4, 6000, "high", fs=SR, output="sos"), l.mean(1))); s = 4 * SR; pk = lambda i: h[i - 96:i + 96].max(); on = [int(round((t + 4 - 60) * SR)) for t in T if t > 56.9] + [int(round((t + 4) * SR)) for t in T if 0 < t < 3.9]
print("1. loop: burst over 6 kHz within 2 ms of the seam %.4f; on the beats around it median %.4f, highest %.4f; dc step %.5f" % (pk(s), np.median([pk(i) for i in on]), max(pk(i) for i in on), np.abs(l[s] - l[s - 1]).max()))
print("   level in 50 ms steps across the seam:", " ".join("%.0f" % db(r(l[s + k * 2400:s + (k + 1) * 2400])) for k in range(-9, 9)), "(the seam is after the ninth)")
g = np.diff(on); print("   beats across the seam: %s ms apart" % " ".join("%.1f" % (v / 48) for v in np.diff(sorted(on + [s]))[4:10]))
# 2 AAC
with tempfile.TemporaryDirectory() as t:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", F, "-c:a", "aac", "-b:a", "320k", t + "/a.m4a"], check=True); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", t + "/a.m4a", "-c:a", "pcm_f32le", t + "/a.wav"], check=True); a = sf.read(t + "/a.wav")[0]; print("2. after AAC 320k: true peak %.2f dB, %.2f LUFS (WAV: %.2f dB, %.2f LUFS)" % (db(np.abs(resample_poly(a, 4, 1, axis=0)).max()), M.integrated_loudness(a), db(np.abs(resample_poly(y, 4, 1, axis=0)).max()), M.integrated_loudness(y)))
# 3 phone
p = bp(y.mean(1), 400, 7000); L = {q["name"]: M.integrated_loudness(p[int(q["start"] * SR):int(q["end"] * SR)]) for q in J["sections"] if q["end"] - q["start"] > .5}; print("3. phone speaker, against the first drop:", " | ".join("%s %+.1f" % (k, v - L["first drop"]) for k, v in L.items()))
print("   5 s windows on the phone, 15 to 50 s:", " ".join("%g:%+.1f" % (t, M.integrated_loudness(p[int(t * SR):int((t + 5) * SR)]) - L["first drop"]) for t in np.arange(15, 50.1, 2.5)))
print("   mono fold-down costs %.1f LU in all, %.1f in the second peak" % (M.integrated_loudness(y) - M.integrated_loudness(np.stack([y.mean(1)] * 2, 1)), M.integrated_loudness(y[30 * SR:36 * SR]) - M.integrated_loudness(np.stack([y[30 * SR:36 * SR].mean(1)] * 2, 1))))
# 4 vowels
for k in ("07_women_lead", "07_women_parts", "07_women_chant"):
    x = sf.read(f"{D}/stems/{k}.flac")[0].mean(1); lo, hi = bp(x, 150, 1900), bp(x, 1900, 4500); w = 2400; n = len(x) // w; a, b = (10 * np.log10((q[:n * w].reshape(n, w) ** 2).mean(1) + 1e-12) for q in (lo, hi)); k_ = a > a.max() - 18; print("4. %-15s ring of the vowel median %.1f dB, weakest twentieth %.1f, closed (under -30): %d of %d" % (k, np.median((b - a)[k_]), np.percentile((b - a)[k_], 5), ((b - a)[k_] < -30).sum(), k_.sum()))
# 5 beat map: the kick stem begins where the map says
x = sosfiltfilt(butter(4, 2500, "high", fs=SR, output="sos"), sf.read(f"{D}/stems/01_kick.flac")[0].mean(1)); e = []          # the beater of the kick; the heart drum in the same stem has nothing up there
for t in J["kicks"]: i = int(round(t * SR)); q = np.abs(x[i - 960:i + 960]); e.append((np.argmax(q > .25 * q.max()) - 960) / 48)
e = np.array(e); print("5. kicks: %d in the map; begin %.2f ms after their time on average, worst %.2f ms" % (len(e), e.mean(), np.abs(e).max())); print("   longest stretch without a kick: %.2f s" % np.diff(sorted(J["kicks"] + J["soft_kicks"])).max())
