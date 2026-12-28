"""python3 render.py [v1 v2 v3] [--tmp DIR] : plays a score to the end (15 bars after the drop), mixes it, puts the narrator on it and writes
  ../ITALIAN_HALL_Vx_....wav         the first 25.000 s, a plain cut: nothing is faded, stopped or resolved
  ../instrumental/..., ../continuous/... , ../cues/..._BEATS.json. --pack writes ../samples"""
import sys, os, json, importlib, functools
from concurrent.futures import ProcessPoolExecutor
import numpy as np, soundfile as sf
from hall_inst import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); Z = 25 * SR; NAR = OUT + "/narration"
VOWEL = 0.085                                                           # seconds of 'f' before the vowel (shout.py)
CARVE, CARVE_CH, WIDE = (10., 14., 14.), (4., 6., 6.), 3.
MUSIC, VOICE, START = -16.4, -15.7, .14                                 # loudness of the music under the narrator and of the narrator (one channel; 3 dB more in stereo); the second at which he begins


def voice(C, n):
    v, _ = sf.read(f"{NAR}/narration_dry.wav"); J = json.load(open(f"{NAR}/narration.json")); t0 = START - J["start"]; i = int(t0 * SR); q = np.zeros(n); q[i:i + len(v)] = v[: n - i]; q = q * db(VOICE - M.integrated_loudness(v)); q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .24 * np.tanh((np.abs(q) - .5) / .24)), q); s = np.stack([q, q], 1); return s, s + hall(s, .35, .010, 5, 250, 3600) * db(-21), t0 + J["start"], t0 + J["end"], [(w, round(a + t0, 2), round(b + t0, 2)) for w, a, b in J["words"]]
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


HOLE, SHOUT = .215, -14.2                                                # seconds the band stops for at the shout (the kick goes on); loudness of the shout (one channel)
def shout(O, C, m, n):
    """the only shout: its vowel opens on the beat FIRE; the band is cut for .215 s and comes back on the half beat; afterwards it only steps aside in the middle where his voice lies"""
    t = float(C.t(*m.FIRE)); v, _ = sf.read(f"{NAR}/shout.wav"); a = VOWEL; i = int((t - a) * SR); q = np.zeros(n); q[i:i + len(v)] = v; w = slice(i, i + len(v)); q *= db(SHOUT - M.integrated_loudness(q[w])); s = np.stack([q, q], 1); wet = hall(s, 1.0, .018, 9, 250, 6000) * db(-13) + hall(s, .35, .008, 5, 250, 5000) * db(-14)
    g = np.ones(n); a0, b0 = int((t - .004) * SR), int((t - .004 + HOLE) * SR); k = int(.006 * SR); g[a0:b0] = 0; g[a0 - k:a0] = np.linspace(1, 0, k); g[b0:b0 + k] = np.linspace(0, 1, k); full = np.clip(env(q, .006, .10) / (np.percentile(np.abs(q[w]), 90) + 1e-9), 0, 1); P = {}
    for z, x in O.items():
        if z != "kick": x = x * g[:, None]
        if z not in ("kick", "bass"): c = bw(x, "band", (700, 4500), 1, True); x = x - c * (1 - db(-9. * full))[:, None]
        P[z] = x
    return P, s * .92 + wet, t


def go(x, tmp=None):
    m = importlib.import_module({"v1": "v1_cursed", "v2": "v2_lastdance", "v3": "v3_musicbox"}[x]); C = m.C; S.reset(); B = m.play(); busy = slice(int(C.drop * SR), Z); O = desk(B, C, m.SPEC, m.KICKS, busy); O, Y, tf = shout(O, C, m, C.n); dry, V, a, z, W = voice(C, C.n); V = V + Y; intro = slice(0, int((C.drop - .02) * SR)); g = 1.
    for i in range(3):                                                 # the opening is levelled where it is heard: after the desk, the ducking and the master
        G = {k: v * (g if k.startswith("i_") else 1.) for k, v in O.items()}; P = make_way(G, dry, C); mus, info = master(sum(P.values()), C, getattr(m, "LUFS", -10.6), n=2 if i < 2 else 6, z=25.); g *= db(MUSIC - M.integrated_loudness(mus[intro]))
    f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; full = mus + V; full = full * limiter_gain(full, ceiling_db=-2.3)[:, None]; end = int(C.end * SR); out = tmp or OUT; r = [np.random.default_rng(s).random(full.shape) for s in (7, 8)]; dith = lambda y: np.clip(y + (r[0] - r[1]) / 2 ** 23, -1, 1); [os.makedirs(f"{out}/{d}", exist_ok=True) for d in ("instrumental", "continuous", "cues")]
    sf.write(f"{out}/{m.NAME}.wav", dith(full)[:Z], SR, subtype="PCM_24"); sf.write(f"{out}/instrumental/{m.NAME}_INSTRUMENTAL.wav", dith(mus)[:Z], SR, subtype="PCM_24"); sf.write(f"{out}/continuous/{m.NAME}_CONTINUOUS.wav", dith(full)[:end], SR, subtype="PCM_24")
    json.dump(dict(name=m.NAME, bpm=C.bpm, beat_s=C.beat, drop_s=round(C.drop, 4), swing=C.sw, narrator=[round(a, 3), round(z, 3)], words=W, fire=round(tf, 4), dark_drop=round(float(C.t(7)), 4), beats=[round(C.drop + i * C.beat, 4) for i in range(-int(C.drop / C.beat), int((C.end - C.drop) / C.beat) + 1)], kicks=[round(t, 4) for t in m.KICKS]), open(f"{out}/cues/{m.NAME}_BEATS.json", "w"))
    if tmp: np.savez(f"{tmp}/{x}.npz", V=V[:Z].astype(np.float32), mus=mus[:Z].astype(np.float32), gain=db(info["gain_db"]), **{"b_" + k: v[:Z].astype(np.float32) for k, v in P.items()})
    L = lambda y, s: M.integrated_loudness(y[s]); D = float(C.t(7)); print("  fire %.3f, dark drop %.3f | first drop %.1f LUFS, dark %.1f, shout second %.1f" % (tf, D, L(mus, slice(int(C.drop * SR), int((tf - .1) * SR))), L(mus, slice(int(D * SR), Z)), L(full, slice(int((tf - .1) * SR), int((tf + .7) * SR))))); print("%s drop %.3f s | narrator %.2f-%.2f | whole %.1f LUFS, music under him %.1f, first half second %.1f, drop %.1f | %s" % (m.NAME, C.drop, a, z, L(full, slice(0, Z)), L(mus, intro), L(mus, slice(0, SR // 2)), L(mus, busy), info), flush=True); return S.USED, S.NEED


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
