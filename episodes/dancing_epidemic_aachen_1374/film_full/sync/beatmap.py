"""python3 beatmap.py : what the six exported seconds really contain, from the waveform. Kick, clap and percussion strokes, women's and bowed notes -> beatmap.json, BEATMAP.md (seconds and frames).
A stroke is timed at the first moment its band has risen to a fifth of its peak; the score only tells which stroke is looked for, never when it is."""
import os, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, hilbert
H = os.path.dirname(os.path.abspath(__file__)); y, sr = sf.read(H + "/../music/AACHEN_V2_DROP_6S.wav"); m = y.mean(1); B = 60 / 134
def env(lo, hi, ms):
    s = butter(4, [lo, hi], "band", fs=sr, output="sos"); e = np.abs(hilbert(sosfiltfilt(s, m))); k = np.ones(max(1, int(ms * sr / 1000))); return np.convolve(e, k / len(k), "same")
def rise(e, t, a=.045, b=.075, floor=None):
    i0, i1 = max(0, int((t - a) * sr)), min(len(e), int((t + b) * sr)); q = e[i0:i1]; p = q.argmax(); lo = q[:p + 1].min() if p else 0.; th = lo + .20 * (q[p] - lo); k = p
    while k > 0 and q[k] > th: k -= 1
    return (i0 + k) / sr, q[p], q[p] / (lo + 1e-9)
K, C, P = env(35, 110, 4), env(1400, 5200, 2), env(5000, 11000, 1.5); clk = env(1500, 6000, 1)
J = json.load(open(H + "/../../music/previews/cues/AACHEN_V2_DANCE_OF_POSSESSION_BEATMAP.json")); d = J["drop_s"]; ev = lambda k: sorted({round((e["t"] if isinstance(e, dict) else e) - d, 4) for e in J["events"][k] if -.01 <= (e["t"] if isinstance(e, dict) else e) - d < 5.99})
# the kick: the low band of the exported file laid against its own average stroke (so that voices and bows over it do not move the reading), the absolute moment read from that average; checked with the kick's own track of the same mix
def lagfind(sig, T, w0, w1, it=4):
    a, b = int(w0 * sr), int(w1 * sr); L = np.zeros(len(T), int); seg = lambda i: np.pad(sig, (4000, 8000))[4000 + int(round(T[i] * sr)) + L[i] - a:4000 + int(round(T[i] * sr)) + L[i] + b]
    for _ in range(it):
        tp = np.mean([seg(i) for i in range(len(T))], 0)
        for i in range(len(T)): q = np.pad(sig, (4000, 8000)); c = [np.dot(q[4000 + int(round(T[i] * sr)) + k - a:4000 + int(round(T[i] * sr)) + k + b], tp) for k in range(-900, 901, 6)]; L[i] = -900 + 6 * int(np.argmax(c))
    return L / sr, np.mean([seg(i) for i in range(len(T))], 0), a
lowb = sosfiltfilt(butter(3, [38, 160], "band", fs=sr, output="sos"), m); T = [k - d for k in J["kicks"] if -.01 <= k - d < 5.95]; lag, tp, a0 = lagfind(lowb, T, .03, .16); at = np.abs(hilbert(tp)); pk = at[a0 - 600:a0 + 5000].argmax() + a0 - 600; k = pk
while at[k] > .20 * at[pk]: k -= 1
body0 = (k - a0) / sr; import glob
st = sf.read(glob.glob(H + "/../../music/previews/stems/AACHEN_V2*/01_kick.flac")[0])[0]; st = st.mean(1) if st.ndim > 1 else st; se = np.convolve(np.abs(st), np.ones(24) / 24, "same"); on = []
for t in T: i = int((t + d) * sr); q = se[i - 1000:i + 2400]; on.append((np.argmax(q > .12 * q.max()) - 1000) / sr)
click = float(np.median(on)); kick = [dict(grid=round(t, 4), t=round(t + float(l) + click, 4), body=round(t + float(l) + body0, 4), frame=round((t + float(l) + click) * 60, 2)) for t, l in zip(T, lag)]
cb = sosfiltfilt(butter(3, [900, 4200], "band", fs=sr, output="sos"), m); cT = ev("claps"); cs = sf.read(glob.glob(H + "/../../music/previews/stems/AACHEN_V2*/03_claps.flac")[0])[0]; cs = cs.mean(1) if cs.ndim > 1 else cs; ce = np.convolve(np.abs(cs), np.ones(24) / 24, "same"); clap = []
for t in cT: i = int((t + d) * sr); q = ce[i - 1000:i + 2400]; o = (np.argmax(q > .25 * q.max()) - 1000) / sr; clap.append(dict(grid=t, t=round(t + o, 4), frame=round((t + o) * 60, 2)))
# every other stroke of the band: rises of the high percussion between the beats
E = np.convolve(P, np.ones(48) / 48, "same"); dE = np.maximum(0, E[480:] - E[:-480]); off = []
for n in range(int(6 / (B / 4))):
    if n % 4 == 0: continue
    t = n * B / 4; i = int(t * sr); w = dE[max(0, i - 1400):i + 1000]
    if len(w) and w.max() > .30 * np.percentile(dE, 99.7): off.append(dict(grid=round(t, 4), t=round((max(0, i - 1400) + w.argmax()) / sr, 4), beat=n / 4 + 1, strength=round(float(w.max() / np.percentile(dE, 99.7)), 2)))
D = dict(bpm=134, beat_s=B, kicks=kick, claps=clap, percussion=off, voice=ev("voice"), strings=ev("strings"), bass=ev("bass")); s = np.array([k["t"] - k["grid"] for k in kick]); D["kick_offset_s"] = round(float(np.median(s)), 4); D["kick_body_s"] = round(body0, 4); D["kick_peak_s"] = round((pk - a0) / sr, 4); json.dump(D, open(H + "/beatmap.json", "w"), indent=1)
print("kick: first sound %.1f ms after the grid (%.1f..%.1f), its low body is there after %.1f ms, loudest after %.1f ms" % (1000 * np.median(s), 1000 * s.min(), 1000 * s.max(), 1000 * body0, 1000 * (pk - a0) / sr)); print("claps after the grid (ms):", [round(1000 * (c["t"] - c["grid"]), 1) for c in clap]); print("percussion between beats:", [(o["beat"], o["strength"]) for o in off]); print("voice on counts", [round(t / B + 1, 2) for t in D["voice"]]); print("strings", [round(t / B + 1, 2) for t in D["strings"]])
b = np.polyfit(range(len(kick)), [k["t"] for k in kick], 1); print("tempo measured from the kicks: %.3f BPM, first at %.4f s" % (60 / b[0], b[1]))
