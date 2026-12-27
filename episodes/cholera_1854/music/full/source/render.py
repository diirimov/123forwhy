"""python3 render.py [v1 v2 v3] [--tmp DIR] : plays a score to the end (14 bars after the drop, about 29 s), mixes it, puts the narrator on it and writes
  ../../../CHOLERA_Vx_....wav       the first 15.000 s, a plain cut: nothing is faded, stopped or resolved
  ../music_only/..., ../continuous/... , ../cues/..._BEATS.json. --stems writes every bus, --pack writes ../samples"""
import sys, os, json, importlib, functools
from concurrent.futures import ProcessPoolExecutor
import numpy as np, soundfile as sf
from ch import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); Z = 15 * SR; NAR = OUT + "/narration"; TOP = os.path.normpath(OUT + "/../..")
CARVE, CARVE_CH, WIDE = (9., 14., 14.), (5., 8., 8.), 3.5
MUSIC, VOICE = -16.6, -15.0                                 # loudness of the music under the narrator and of the narrator (one channel; 3 dB more in stereo)


def voice(C, n, GAP, VOICE=VOICE):
    v, _ = sf.read(f"{NAR}/narration_dry.wav"); J = json.load(open(f"{NAR}/narration.json")); t0 = C.drop - GAP - J["end"]; i = int(t0 * SR); q = np.zeros(n); q[i:i + len(v)] = v[: n - i]; q = q * db(VOICE - M.integrated_loudness(v)); q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .24 * np.tanh((np.abs(q) - .5) / .24)), q); s = np.stack([q, q], 1); return s, s + hall(s, .35, .010, 5, 250, 3600) * db(-21), t0 + J["start"], t0 + J["end"], [(w, round(a + t0, 2), round(b + t0, 2)) for w, a, b in J["words"]]
def make_way(O, V, C):
    """the band steps back only where and when he sounds: three bands that carry his consonants. It opens to the sides, he stays in the middle"""
    v = V.mean(1); w = slice(int(.12 * SR), int((C.drop - .2) * SR)); key = []
    for b in ((300, 900), (900, 2000), (2000, 4000)): e = env(bw(v, "band", b, 2, True), .008, .09); key.append((b, np.clip(e / (np.percentile(e[w], 75) + 1e-9), 0, 1)))
    full = env(v, .010, .16); full = np.clip(full / np.percentile(full[w], 60), 0, 1); P = {}
    for k, x in O.items():
        if not (k.startswith("i_") or k in ("hall", "echo", "room")): P[k] = x; continue
        most = CARVE_CH if k in ("hall",) else CARVE
        for (b, q), m in zip(key, most): p = bw(x, "band", b, 1, True); x = x - p * (1 - db(-m * q))[:, None]
        mid, sd = x.mean(1), (x[:, 0] - x[:, 1]) / 2; mid = mid * db(-WIDE * full); sd = sd * db(.8 * WIDE * full); P[k] = np.stack([mid + sd, mid - sd], 1)
    return P


def go(x, tmp=None):
    m = importlib.import_module({"v1": "v1_waltz", "v2": "v2_blackwater", "v3": "v3_lastdrink"}[x]); C = m.C; S.reset(); B = m.play(); busy = slice(int(C.drop * SR), Z); O = desk(B, C, m.SPEC, m.KICKS, busy); dry, V, a, z, W = voice(C, C.n, m.GAP, getattr(m, 'VOICE', VOICE)); intro = slice(0, int((C.drop - .02) * SR)); g = 1.
    for i in range(3):                                                 # the opening is levelled where it is heard: after the desk, the ducking and the master
        G = {k: v * (g if k.startswith("i_") else 1.) for k, v in O.items()}; P = make_way(G, dry, C); mus, info = master(sum(P.values()), C, getattr(m, "LUFS", -10.6), n=2 if i < 2 else 6); g *= db(MUSIC - M.integrated_loudness(mus[intro]))
    f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; full = mus + V; full = full * limiter_gain(full, ceiling_db=-2.3)[:, None]; end = int(C.end * SR); out = tmp or OUT; r = [np.random.default_rng(s).random(full.shape) for s in (7, 8)]; dith = lambda y: np.clip(y + (r[0] - r[1]) / 2 ** 23, -1, 1); [os.makedirs(f"{out}/{d}", exist_ok=True) for d in ("music_only", "continuous", "cues")]
    sf.write(f"{tmp or TOP}/{m.NAME}.wav", dith(full)[:Z], SR, subtype="PCM_24"); sf.write(f"{out}/music_only/{m.NAME}_MUSIC.wav", dith(mus)[:Z], SR, subtype="PCM_24"); sf.write(f"{out}/continuous/{m.NAME}_CONTINUOUS.wav", dith(full)[:end], SR, subtype="PCM_24")
    json.dump(dict(name=m.NAME, bpm=C.bpm, beat_s=C.beat, drop_s=round(C.drop, 4), swing=C.sw, narrator=[round(a, 3), round(z, 3)], words=W, beats=[round(i * C.beat, 4) for i in range(int(C.end / C.beat) + 1)], kicks=[round(t, 4) for t in m.KICKS]), open(f"{out}/cues/{m.NAME}_BEATS.json", "w"))
    if "--stems" in sys.argv:
        q = f"{out}/stems/{m.NAME}"; os.makedirs(q, exist_ok=True); [sf.write(f"{q}/{k}.flac", np.clip(v[:end] * db(info["gain_db"]) * .5, -1, 1), SR, subtype="PCM_24") for k, v in P.items()]; sf.write(f"{q}/narrator.flac", V[:end] * .5, SR, subtype="PCM_24")
    if tmp: np.savez(f"{tmp}/{x}.npz", V=V[:Z].astype(np.float32), mus=mus[:Z].astype(np.float32), gain=db(info["gain_db"]), **{"b_" + k: v[:Z].astype(np.float32) for k, v in P.items()})
    L = lambda y, s: M.integrated_loudness(y[s]); print("%s drop %.3f s | narrator %.2f-%.2f | whole %.1f LUFS, music under him %.1f, first half second %.1f, drop %.1f | %s" % (m.NAME, C.drop, a, z, L(full, slice(0, Z)), L(mus, intro), L(mus, slice(0, SR // 2)), L(mus, busy), info), flush=True); return S.USED, S.NEED


if __name__ == "__main__":
    a = sys.argv[1:]; tmp = a[a.index("--tmp") + 1] if "--tmp" in a else None; X = [q for q in a if q in ("v1", "v2", "v3")] or ["v1", "v2", "v3"]
    if len(X) == 1: go(X[0], tmp)
    else:
        with ProcessPoolExecutor(3) as p: R = list(p.map(functools.partial(go, tmp=tmp), X))
        if "--pack" in a:                                              # keep the recordings that were really played: a rebuild then needs no library
            U = {}
            for used, need in R:
                for k, v in used.items(): U.setdefault(k, set()).update(v)
                for k, v in need.items(): S.NEED[k] = max(S.NEED.get(k, 0), v)
            S.pack(U)
