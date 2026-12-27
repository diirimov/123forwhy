"""python3 render.py [--tmp DIR] : the complete 60 s song. The mix is levelled on the same seconds as the approved preview, so its first 15 s come out the same; then the approved file itself is laid over them, sample for sample.
  ../../../LAFAYETTE_V2_FULL_60S.wav (with the narrator), ../LAFAYETTE_V2_FULL_60S_INSTRUMENTAL.wav, ../cues/*.json, stems in DIR/full.npz for the checks"""
import sys, os, json, importlib, functools
from concurrent.futures import ProcessPoolExecutor
import numpy as np, soundfile as sf
from laf import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); Z = 15 * SR; NAR = OUT + "/narration"
CARVE, CARVE_CH, WIDE = (10., 14., 14.), (4., 6., 6.), 3.
MUSIC, VOICE, GAP = -16.9, -15.7, .034                                 # loudness of the music under the narrator and of the narrator (one channel; 3 dB more in stereo); seconds between his last sound and the drop


def voice(C, n):
    v, _ = sf.read(f"{NAR}/narration_dry.wav"); J = json.load(open(f"{NAR}/narration.json")); t0 = C.drop - GAP - J["end"]; i = int(t0 * SR); q = np.zeros(n); q[i:i + len(v)] = v[: n - i]; q = q * db(VOICE - M.integrated_loudness(v)); q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .24 * np.tanh((np.abs(q) - .5) / .24)), q); s = np.stack([q, q], 1); return s, s + hall(s, .35, .010, 5, 250, 3600) * db(-21), t0 + J["start"], t0 + J["end"], [(w, round(a + t0, 2), round(b + t0, 2)) for w, a, b in J["words"]]
def make_way(O, V, C):
    """the band steps back only where and when he sounds: three bands that carry his consonants; the choir least, or its open vowel would close to a hum. It opens to the sides, he stays in the middle"""
    v = V.mean(1); w = slice(int(.12 * SR), int((C.drop - .2) * SR)); key = []
    for b in ((300, 900), (900, 2000), (2000, 4000)): e = env(bw(v, "band", b, 2, True), .008, .09); key.append((b, np.clip(e / (np.percentile(e[w], 75) + 1e-9), 0, 1)))
    full = env(v, .010, .16); full = np.clip(full / np.percentile(full[w], 60), 0, 1); P = {}
    for k, x in O.items():
        if not (k.startswith("i_") or k in ("hall", "echo", "room")): P[k] = x; continue
        most = CARVE_CH if k in ("i_choir", "hall") else CARVE
        for (b, q), m in zip(key, most): p = bw(x, "band", b, 1, True); x = x - p * (1 - db(-m * q))[:, None]
        mid, sd = x.mean(1), (x[:, 0] - x[:, 1]) / 2; mid = mid * db(-WIDE * full); sd = sd * db(.8 * WIDE * full); P[k] = np.stack([mid + sd, mid - sd], 1)
    return P


def go(tmp):
    import v2_full as m
    C = m.C; S.reset(); B = m.play(); busy = slice(int(C.drop * SR), Z); O = desk(B, C, m.SPEC, m.KICKS, busy); dry, V, a, z, W = voice(C, C.n); intro = slice(0, int((C.drop - .02) * SR)); g = 1.
    for i in range(3):
        G = {k: v * (g if k.startswith("i_") else 1.) for k, v in O.items()}; P = make_way(G, dry, C); mus, info = master(sum(P.values()), C, m.LUFS, n=2 if i < 2 else 6); g *= db(MUSIC - M.integrated_loudness(mus[intro]))
    N = int(m.END * SR); f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; full = mus + V; full = full * limiter_gain(full, ceiling_db=-2.3)[:, None]; r = [np.random.default_rng(s).random((N, 2)) for s in (7, 8)]; d = (r[0] - r[1]) / 2 ** 23; AP = os.path.normpath(HERE + "/../../approved"); out = tmp or OUT; TOP = tmp or os.path.normpath(HERE + "/../../.."); os.makedirs(out + "/cues", exist_ok=True)
    tail = np.zeros((N, 2)); q = mus[N:]; mus = mus[:N]; full = full[:N]                                  # what still rings after 60 s
    for y, name, path in ((full, "LAFAYETTE_V2_MAGICIANS_DANCE", f"{TOP}/{m.NAME}.wav"), (mus, "LAFAYETTE_V2_MAGICIANS_DANCE_INSTRUMENTAL", f"{out}/{m.NAME}_INSTRUMENTAL.wav")):
        y = np.clip(y + d, -1, 1); ap, _ = sf.read(f"{AP}/{name}.wav"); dif = 20 * np.log10(np.abs(y[: Z] - ap).max() + 1e-12); X = int(.02 * SR); w = np.linspace(0, 1, X)[:, None]; y[: Z - X] = ap[: Z - X]; y[Z - X: Z] = ap[Z - X:] * (1 - w) + y[Z - X: Z] * w; y[-96:] *= np.linspace(1, 0, 96)[:, None]
        sf.write(path, y, SR, subtype="PCM_24"); print("%-50s rebuilt first 15 s against the approved file: largest difference %.1f dB" % (os.path.basename(path), dif))
    ev = lambda T: {str(b): [[e["s"], e["m"] + m.TR[b], round(e["t"], 4), round(e["d"], 3), e["v"]] for e in line(C, b, T.get(m.FORM[b], ""))] for b in range(m.BARS)}
    json.dump(dict(name=m.NAME, bpm=C.bpm, beat_s=C.beat, drop_s=round(C.drop, 4), swing=C.sw, narrator=[round(a, 3), round(z, 3)], words=W, bars=[round(C.t(b), 4) for b in range(m.BARS)], beats=[round(i * C.beat, 4) for i in range(132)], kicks=[round(t, 4) for t in m.KICKS], claps=[round(C.t(b, s), 4) for b in range(30) for s in (4, 12)], piano=ev(m.CALL), horns=ev(m.REPLY), pluck=ev(m.PLUCK), bass=ev(m.BASS)), open(f"{out}/cues/{m.NAME}_BEATMAP.json", "w"))
    if tmp: np.savez(f"{tmp}/full.npz", mus=mus.astype(np.float32), gain=db(info["gain_db"]), **{"b_" + k: v[:N].astype(np.float32) for k, v in P.items()})
    L = lambda y, s: M.integrated_loudness(y[s]); print("whole %.1f LUFS | %s" % (L(full, slice(0, N)), info)); print("per 4 bars:", " ".join("%d:%.1f" % (b, L(mus, slice(int(C.t(b) * SR), int(min(C.t(b + 4), 60) * SR)))) for b in range(0, 28, 4)), flush=True); return S.USED, S.NEED


if __name__ == "__main__":
    a = sys.argv[1:]; u, n = go(a[a.index("--tmp") + 1] if "--tmp" in a else None)
    if "--pack" in a: S.pack(u)
