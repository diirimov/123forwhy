"""Mix the spoken hook over the approved soundtrack (soundtrack itself untouched apart from ducking)."""
import sys, os, json
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "the_cats_never_danced", "src"))
from dsp import hp, peq, lshelf, hshelf, compressor, tp_limiter, true_peak_db, make_ir, convolve_st, SR

VOICE_DIR = sys.argv[1] if len(sys.argv) > 1 else "/tmp/claude-0/s/113925298512/scratchpad/voices"
MUSIC = os.path.join(HERE, "..", "..", "the_cats_never_danced", "export", "THE_CATS_NEVER_DANCED_FINAL.wav")
OUT = os.path.join(HERE, "..", "assets")
LINES = [  # (file, start s, subtitle)
    ("line1.wav", 0.05, "Japan, 1956."),
    ("line2.wav", 2.20, "The cats started dancing."),
    ("line3.wav", 3.70, "Then the humans did too."),
]

music, sr = sf.read(MUSIC); music = music.T
assert sr == SR
voice = np.zeros(music.shape[1])
spans = []
for f, t0, txt in LINES:
    x, vsr = sf.read(os.path.join(VOICE_DIR, f))
    x = signal.resample_poly(x, 320, 147)          # 22.05k -> 48k
    a = np.abs(x); idx = np.where(a > 0.02 * a.max())[0]
    x = x[: idx[-1] + int(0.08 * SR)]
    s = int(t0 * SR)
    voice[s:s + len(x)] += x
    spans.append(dict(text=txt, start=t0, end=round(t0 + idx[-1] / SR, 3)))
# voice chain: clean low end, warmth, presence, compression
v = hp(hp(voice, 85), 85)
v = lshelf(v, 220, -1.5)
v = peq(v, 3200, 3.0, 1.0)
v = hshelf(v, 9000, 1.5)
vc, _ = compressor(v[None], thresh_db=-24, ratio=3.5, attack=0.004, release=0.08, makeup_db=4)
v = vc[0]
room = convolve_st(np.vstack([v, v]), make_ir(0.6, 0.5, 0.3, 0.8, 0.01, seed=11)) * 0.12
vst = np.vstack([v, v]) + room
# level: voice ~ -12 LUFS short-term while speaking
meter = pyln.Meter(SR)
seg = vst[:, :int(5.3 * SR)]
vst *= 10 ** ((-11.5 - meter.integrated_loudness(seg.T)) / 20)
# duck music under the voice (smooth, ~7 dB)
env = np.abs(v); k = int(0.03 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
env = env / (env.max() + 1e-9)
gate = np.clip(env * 8, 0, 1)
gate = np.convolve(gate, np.hanning(int(0.12 * SR)) / np.hanning(int(0.12 * SR)).sum(), mode="same")
duck = 10 ** (-7.0 * gate / 20)
mix = music * duck + vst
mix, g = tp_limiter(mix, ceiling_db=-1.1, release_ms=60)
os.makedirs(OUT, exist_ok=True)
sf.write(os.path.join(OUT, "audio_mix.wav"), mix.T, SR, subtype="PCM_24")
sf.write(os.path.join(OUT, "voice_hook.wav"), vst.T, SR, subtype="PCM_24")
json.dump(spans, open(os.path.join(OUT, "voice_spans.json"), "w"), indent=1)
print(spans, "LUFS", round(meter.integrated_loudness(mix.T), 2), "TP", round(true_peak_db(mix), 2),
      "voice-region LUFS mix", round(meter.integrated_loudness(mix[:, :int(5.3 * SR)].T), 2))
