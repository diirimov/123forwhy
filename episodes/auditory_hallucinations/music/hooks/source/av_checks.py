"""Extra checks: whisper audibility at the whisper hits, and melodic distance to earlier hooks (cue JSONs in DIR...)."""
import sys, json, glob, os
import numpy as np, soundfile as sf
from scipy import signal
from kz2_qa import distance, KURU
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
db = lambda v: 20 * np.log10(v + 1e-9)
LAY = {"1": "marimba", "2": "pluck", "3": "xylo"}

def fig(notes, s16, end):
    top = {}
    for n in notes:
        if n["t"] < end:
            q = round(n["t"] / s16); top[q] = max(top.get(q, 0), n["midi"])
    ks = sorted(top)
    return [(top[b] - top[a], b - a) for a, b in zip(ks, ks[1:])]

figs = {}
sos = signal.butter(4, [1500, 8000], "band", fs=48000, output="sos")
for k in "123":
    p = glob.glob(OUT + f"/cues/VOICES_MUSIC_V{k}_*.json")[0]
    m = json.load(open(p)); figs["V" + k] = fig(m["notes"][LAY[k]], m["beat_s"] / 4, 2 * m["bar_s"])
    d = os.path.join(sys.argv[1], m["file"][:-4])
    w, pm = (signal.sosfiltfilt(sos, sf.read(f"{d}/{n}.wav")[0], axis=0) for n in ("whisper", "premaster"))
    e = np.sqrt(np.convolve(np.max(w ** 2, axis=1), np.ones(1440) / 1440, "same"))
    pk, _ = signal.find_peaks(e, height=e.max() * .25, distance=3600)
    v = []
    for i in pk:                                            # in the ear it is panned to
        a, b = max(i - 960, 0), i + 960; ch = int(np.sum(w[a:b, 1] ** 2) > np.sum(w[a:b, 0] ** 2))
        v.append(db(np.sqrt(np.mean(w[a:b, ch] ** 2))) - db(np.sqrt(np.mean((pm - w)[a:b, ch] ** 2))))
    print("V" + k, "whisper vs band, near ear 1.5-8k dB: median %.1f  min %.1f max %.1f n=%d" % (np.median(v), min(v), max(v), len(v)))
figs["KURU"] = KURU
figs["TETANUS"] = [(0, 3), (0, 3), (7, 2), (-2, 4), (-2, 2), (-1, 2), (1, 2), (-1, 2), (-3, 2), (1, 2)]
for p in sys.argv[2:]:
    m = json.load(open(p))
    m.setdefault("beat_s", 60 / m["bpm"]); m.setdefault("bar_s", 4 * m["beat_s"])
    for l in ("fiddle", "lead", "trumpet", "clarinet", "marimba", "balafon", "gtr_lead", "piano", "tpt", "flute", "violin"):
        if l in (m.get("notes") or {}):
            figs[os.path.basename(p)[:28] + ":" + l] = fig(m["notes"][l], m["beat_s"] / 4, 2 * m["bar_s"]); break
for a in ("V1", "V2", "V3"):
    r = {b: tuple(distance(figs[a], f).values()) for b, f in figs.items() if b != a and len(f) > 3}
    print(a, "shared (interval+rhythm, interval) trigrams > 0:", {b: v for b, v in r.items() if max(v) > 0}, "of", len(r))
