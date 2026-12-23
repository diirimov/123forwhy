"""python3 sp_qa.py K STEMS_DIR. Targets are the KURU V3 / TETANUS / DANCING PLAGUE masters (see ../README.md)."""
import os, sys, json, glob
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from groove import measure
from qa import true_peak, phone, clicks
from kz2_qa import distance, KURU
import grit_check
np.set_printoptions(legacy="1.25")
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
db = lambda v: 20 * np.log10(np.maximum(v, 1e-9))
HOOK = {"1": ["lead", "dark"], "2": ["lead", "clar", "saw", "bsn"], "3": ["lead", "marimba"]}
HUM = ("breath", "rbreath", "vox_whisper", "vox_ha", "vox_ooh", "knock", "rewind")
def bp(y, lo, hi): return signal.sosfiltfilt(signal.butter(4, [lo, hi], "band", fs=48000, output="sos"), y, axis=0)
def rms(y): return np.sqrt(np.mean(y ** 2))
k, stems = sys.argv[1:3]
path = glob.glob(f"{OUT}/SLEEP_PARALYSIS_V{k}_*.wav")[0]; nm = os.path.basename(path)[:-4]
meta = json.load(open(f"{OUT}/cues/{nm}_BEATS.json"))
x, sr = sf.read(path, always_2d=True); M = pyln.Meter(sr); L = M.integrated_loudness(x); mono = x.mean(1); bar = meta["bar_s"]
inf = sf.info(path)
print(f"=== {nm} {inf.samplerate}/{inf.subtype}/{inf.channels}ch {len(x)/sr:.3f}s LUFS {L:.2f} TP {true_peak(x, sr):.2f} clip {(np.abs(x) >= .9999).sum()} first sound {np.argmax(np.abs(x).max(1) > .01)/48:.1f} ms")
print("mono", round(M.integrated_loudness(np.stack([mono] * 2, 1)) - L, 2), "phone drop", round(M.integrated_loudness(phone(x, sr)) - L, 2), "clicks", clicks(x, sr), "GR", meta["master"], "grit", np.round(np.median(grit_check.windows(mono, sr)), 1))
print("LUFS per bar", [round(M.integrated_loudness(x[int(b * bar * sr):int((b + 1) * bar * sr)]), 1) for b in range(8)])
m = measure(path, meta["bpm"], bar * (1 if k == "1" else 0), 2, meta["swing_16th"]); m2 = measure(path, meta["bpm"], bar * 4, 3, meta["swing_16th"])
for q in ("off_gap", "bass_gap", "kick_bloom_ms", "crest", "side_mid", "side_mid_lo", "bands", "sub16", "hi16"): print(" ", q, m[q], "|", m2[q])
S = {os.path.basename(f)[:-4]: sf.read(f, always_2d=True)[0] for f in glob.glob(f"{stems}/{nm}/*.wav")}; pm = S.pop("premaster"); P = rms(pm)
print("stems rel dB:", sorted(((n, round(float(db(rms(y)) - db(P)), 1)) for n, y in S.items()), key=lambda z: -z[1]))
hk = sum(S[n] for n in HOOK[k]); print("hook vs rest dB", {f"{a}-{b}": round(float(db(rms(bp(hk, a, b))) - db(rms(bp(pm - hk, a, b)))), 1) for a, b in ((400, 1200), (1200, 3500), (3500, 8000))})
for n in HUM:                                              # audibility of each human / signature hit in the ear it sits in
    if n not in S: continue
    y = bp(S[n], 700, 7000); r = bp(pm - S[n], 700, 7000)
    e = np.sqrt(np.convolve(np.max(y ** 2, 1), np.ones(1440) / 1440, "same")); pk, _ = signal.find_peaks(e, height=e.max() * .3, distance=5000); v = []
    for i in pk:
        a, b = max(i - 1200, 0), i + 1200; c = int(rms(y[a:b, 1]) > rms(y[a:b, 0])); v.append(float(db(rms(y[a:b, c])) - db(rms(r[a:b, c]))))
    print(f"  {n}: vs band 0.7-7k near ear, median {np.median(v):.1f} min {min(v):.1f} max {max(v):.1f} n={len(v)}")
for layer in ("lead", "bass", "clar", "answer"):
    if layer not in meta["notes"]: continue
    y = S["flute" if layer == "answer" else layer].mean(1); c = []
    for e in meta["notes"][layer]:
        a = int((e["t"] + .03) * sr); g = y[a:a + int(max(.06, min(.14, e["dur"])) * sr)]
        if len(g) < 2000 or np.abs(g).max() < 1e-4: continue
        sp = np.abs(np.fft.rfft(g * np.hanning(len(g)), 1 << 17)); fr = np.fft.rfftfreq(1 << 17, 1 / sr); f0 = 440 * 2 ** ((e["midi"] - 69) / 12)
        c.append(1200 * np.log2(fr[np.argmax(sp * ((fr > f0 * .955) & (fr < f0 * 1.047)))] / f0))
    print(f"  pitch {layer}: median {np.median(c):.0f} c, p90 {np.percentile(np.abs(c), 90):.0f} c, n={len(c)}")
# does the tune stand out of the FINISHED mix? score pitch vs the loudest spectral peak in 350-3000 Hz while it sounds
gap = []
for e in meta["notes"]["lead"]:
    a = int((e["t"] + .012) * sr); g = mono[a:a + int(.085 * sr)]
    if len(g) < 4000: continue
    sp = db(np.abs(np.fft.rfft(g * np.hanning(len(g)), 1 << 16))); fr = np.fft.rfftfreq(1 << 16, 1 / sr); w = (fr > 350) & (fr < 3000)
    q = max(sp[np.abs(fr / (440 * 2 ** ((e["midi"] + o - 69) / 12)) - 1) < .02].max() for o in (0, 12, -12) if 350 < 440 * 2 ** ((e["midi"] + o - 69) / 12) < 3000)
    gap.append(sp[w].max() - q)
gap = np.array(gap); print(f"  TUNE in the mix: strongest peak on {100 * np.mean(gap < 1):.0f} % of notes, within 6 dB on {100 * np.mean(gap < 6):.0f} %, worst {gap.max():.0f} dB down")
def fig(notes, s16, end):
    top = {}
    for n in notes:
        if n["t"] < end: q = round(n["t"] / s16); top[q] = max(top.get(q, 0), n["midi"])
    ks = sorted(top); return [(top[b] - top[a], b - a) for a, b in zip(ks, ks[1:])]
f = fig(meta["notes"]["lead"], meta["beat_s"] / 4, 2 * bar)
print("melodic overlap with KURU", distance(f, KURU), "TETANUS", distance(f, [(0, 3), (0, 3), (7, 2), (-2, 4), (-2, 2), (-1, 2), (1, 2), (-1, 2), (-3, 2), (1, 2)]))
