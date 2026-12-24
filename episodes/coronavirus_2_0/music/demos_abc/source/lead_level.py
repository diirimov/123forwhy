"""python3 lead_level.py a b c: is the singer in front? For every written note of the tune: energy of the lead stems minus energy of everything else, on a phone speaker (400-4000 Hz) and in the
whole midrange (250-5000 Hz), dB. Needs --stems first. Also the share of the tune's notes that stay the strongest pitch of the finished mix (constant-Q salience, B3-C#6; a song whose lead is doubled an octave below sets OCT = 12)."""
import sys, os, glob, json, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, librosa
from studio import bp, SR
TMP = os.environ.get("CORONA_TMP", "/tmp/corona")
for v in sys.argv[1:]:
    m = importlib.import_module("song_" + v); st = {os.path.basename(f)[:-4]: sf.read(f)[0] for f in glob.glob(f"{TMP}/stems/{m.NAME}/*.wav")}; L = sum(st[k] for k in m.LEADS); R = sum(x for k, x in st.items() if k not in m.LEADS and k != "space")
    N = json.load(open(f"{TMP}/cues/{m.NAME}_BEATS.json"))["notes"]["lead"]; e = lambda x, a, b: 10 * np.log10(np.mean(x[a:b] ** 2) + 1e-12); out = []
    P = {q: (bp(L, *q), bp(R, *q)) for q in ((400, 4000), (250, 5000))}
    for n in N: a, b = int(n["t"] * SR), int((n["t"] + n["dur"]) * SR); out.append([e(P[q][0], a, b) - e(P[q][1], a, b) for q in P] + [n["bar"]])
    o = np.array(out); y, _ = sf.read(f"{TMP}/{m.NAME}.wav"); y = y.mean(1); C = np.abs(librosa.cqt(y, sr=SR, fmin=librosa.midi_to_hz(53), n_bins=71, hop_length=1024, filter_scale=.7)); H = np.zeros((33, C.shape[1]))
    for k in range(33):
        for h, w in ((0, 1.), (12, .6), (19, .4), (24, .3)):
            if k + h < 71: H[k] += w * C[k + h]
    H[:6] = 0                                                              # below B3 the bass guitar's own harmonics win every time: not a rival tune
    top = lambda n: np.argsort(-H[:, int((n["t"] + .02) * SR / 1024): max(int((n["t"] + n["dur"]) * SR / 1024), int((n["t"] + .02) * SR / 1024) + 1)].mean(1)); low = getattr(m, "OCT", 0); r = [min(list(top(n)).index(n["midi"] - 53 - q) for q in {0, low} if n["midi"] - 53 - q >= 6) for n in N]
    print(v, "phone %.1f dB, mid %.1f dB | by bar" % tuple(np.median(o[:, :2], 0)), " ".join("%d:%.1f" % (b, np.median(o[o[:, 2] == b, 0])) for b in sorted(set(o[:, 2]))), "| strongest pitch %.0f%%, in top 3 %.0f%%" % (100 * np.mean(np.array(r) == 0), 100 * np.mean(np.array(r) < 3)))
