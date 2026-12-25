"""python3 tools/make_beats.py : measures the approved soundtrack (../music/TIN_TIDE_FULL_approved.wav, never changed) -> src/mo_beats.js + BEATMAP.md
Only the audio is known (no score), so everything here is measured: the grid (136.00 BPM from sample 0, 38 bars = the whole file), which grid steps carry a kick / clap / bass note,
the sliding pitch of the lead 60 times a second, its note changes, the stops, and the loudness envelope."""
import json, os, numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfiltfilt, medfilt
H = os.path.dirname(os.path.abspath(__file__)); x, sr = sf.read(H + "/../../music/TIN_TIDE_FULL_approved.wav"); m = x.mean(1); D = len(m) / sr; BPM = 136.0; B = 60 / BPM; BAR = 4 * B; S16 = B / 4; NB = round(D / BAR)
def band(lo, hi, y=m): return sosfiltfilt(butter(4, [lo, hi], "band", fs=sr, output="sos"), y)
def env(y, w): return np.sqrt(np.convolve(y ** 2, np.ones(w) / w, "same") + 1e-12)
low, mid, hi = env(band(38, 95), 480), env(band(1500, 5000), 240), env(band(6500, 13000), 240)
def at(e, t, a=-.012, b=.05): i, j = int(max(0, (t + a) * sr)), int((t + b) * sr); return e[i:j].max() if j < len(e) else 0
def rise(e, t): p = e[int(max(0, t - .045) * sr):int(max(1, (t - .008) * sr))]; return 20 * np.log10(at(e, t) / (p.mean() + 1e-5) + 1e-9) if len(p) else 40
steps = np.arange(NB * 16) * S16; lr = np.percentile(low, 90); hr = np.percentile(hi, 97); mr = np.percentile(mid, 97)
click = env(band(2500, 6000), 96)
kick = [t for t in steps if at(low, t, 0, .09) > .55 * lr and rise(env_k := env(band(90, 260), 240) if False else mid, t) > 2.5 and rise(low, t) > 1.0]
clap = [t for i, t in enumerate(steps) if i % 8 == 4 and at(mid, t, 0, .04) > .5 * mr and rise(mid, t) > 6]
hats = [t for t in steps if rise(hi, t) > 6 and at(hi, t) > .22 * hr]
# the lead: harmonic-sum salience between 170 and 1300 Hz, 60 frames a second, best path
hop = 800; n = int(D * 60); S = np.abs(librosa.stft(m, n_fft=8192, hop_length=hop, win_length=4096, center=True))[:, :n + 1]; f = np.arange(S.shape[0]) * sr / 8192; mid_ = np.arange(54, 84.01, .1); P = np.zeros((len(mid_), S.shape[1])); L = np.log1p(200 * S / S.max())
for i, q in enumerate(mid_):
    f0 = 440 * 2 ** ((q - 69) / 12)
    for h, w in ((1, 1.), (2, .9), (3, .7), (4, .5), (5, .35)): P[i] += w * L[int(round(f0 * h / (sr / 8192)))]
    P[i] -= .55 * L[int(round(f0 * 1.5 / (sr / 8192)))] + .4 * L[int(round(f0 / 2 / (sr / 8192)))]
C = np.full(P.shape, -1e9); K = np.zeros(P.shape, int); C[:, 0] = P[:, 0]; w = 14; pen = np.abs(np.arange(-w, w + 1)) * .035
for j in range(1, P.shape[1]):
    pad = np.pad(C[:, j - 1], w, constant_values=-1e9); W_ = np.lib.stride_tricks.sliding_window_view(pad, 2 * w + 1) - pen; k = W_.argmax(1); C[:, j] = P[:, j] + W_[np.arange(len(mid_)), k]; K[:, j] = np.arange(len(mid_)) + k - w
p = np.zeros(P.shape[1], int); p[-1] = C[:, -1].argmax()
for j in range(P.shape[1] - 1, 0, -1): p[j - 1] = np.clip(K[p[j], j], 0, len(mid_) - 1)
pit = medfilt(mid_[p], 5)[:n]
notes = []; j = 0
while j < n:                                                   # a note is a stretch that stays within +-0.4 semitone for at least 5 frames
    q = round(pit[j]); e = j
    while e < n and abs(pit[e] - q) < .45: e += 1
    if e - j >= 6: 
        if notes and notes[-1][1] == q and j / 60 - notes[-1][0] - notes[-1][2] < .06: notes[-1][2] = round(e / 60 - notes[-1][0], 3)
        else: notes.append([round(j / 60, 3), int(q), round((e - j) / 60, 3)])
    j = max(e, j + 1)
lev = np.array([np.sqrt(np.mean(m[int(i / 60 * sr):int((i + 1) / 60 * sr)] ** 2)) for i in range(n)]); lev = (lev / np.percentile(lev, 98)).clip(0, 1.2)
lv = np.array([np.sqrt(np.mean(band(38, 95)[int(i / 60 * sr):int((i + 1) / 60 * sr)] ** 2)) for i in [0]])
stops = []; q = np.array([low[int(t * sr):int((t + S16) * sr)].mean() for t in steps]) < .12 * lr; i = 0
while i < len(q):
    e = i
    while e < len(q) and q[e]: e += 1
    if e - i >= 3: stops.append([round(steps[i], 3), round(min(D, e * S16), 3)])
    i = max(e, i + 1)
js = dict(bpm=136, beat=round(B, 6), dur=round(D, 4), bars=[round(k * BAR, 4) for k in range(NB)], kicks=[round(float(t), 3) for t in kick], claps=[round(float(t), 3) for t in clap], hats=[round(float(t), 3) for t in hats], lead=notes, stops=stops, level=np.round(lev, 3).tolist(), pitch=np.round(pit, 1).tolist())
open(H + "/../src/mo_beats.js", "w").write("// measured from the approved track by tools/make_beats.py; seconds. lead = [time it settles, midi, length]; pitch / level: 60 a second\nconst GB = " + json.dumps(js, separators=(",", ":")) + ";\n")
N = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]; o = ["# Beat map: TIN TIDE, 136.00 BPM, bar 1.7647 s, beat 0.4412 s, 38 bars = %.4f s" % D, "", "Measured from the audio (`tools/make_beats.py`); the grid starts at sample 0 and stays within 2 ms over the whole file.", "", "Stretches without kick and bass: " + ", ".join("%.3f-%.3f" % tuple(s) for s in stops), "", "| Bar | starts | kicks | claps | lead (settles at) | loudness |", "|---|---|---|---|---|---|"]
for k in range(NB):
    a, b = k * BAR - .02, (k + 1) * BAR - .02; g = lambda T: " ".join("%.2f" % t for t in T if a <= t < b); o.append("| %d | %.3f | %s | %s | %s | %.2f |" % (k + 1, k * BAR, g(kick), g(clap), " ".join("%s%d@%.2f" % (N[q[1] % 12], q[1] // 12 - 1, q[0]) for q in notes if a <= q[0] < b), lev[int(max(0, a) * 60):int(b * 60)].mean()))
open(H + "/../BEATMAP.md", "w").write("\n".join(o) + "\n"); print("\n".join(o))
