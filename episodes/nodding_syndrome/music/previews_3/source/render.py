"""python3 render.py [v4 v5 v6] [--tmp DIR] [--pack] : plays each score to the end (14 bars after the drop), mixes it, puts the narrator on it and writes
  ../NODDING_Vx_....wav            the first 15.000 s, a plain cut: nothing is faded, stopped or resolved
  ../music_only/..., ../continuous/... , ../cues/..._BEATS.json. --pack writes the recordings in use to ../samples, so that a rebuild needs no library"""
import sys, os, json, importlib, functools
from concurrent.futures import ProcessPoolExecutor
import numpy as np, soundfile as sf
from desk import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); Z = 15 * SR; NAR = os.path.normpath(OUT + "/../previews/narration"); MOD = dict(v4="v4_funk", v5="v5_jungle", v6="v6_afrohouse")
CARVE, WIDE = (6., 11., 12.), 2.5                                      # dB the music steps back in three bands while he speaks
MUSIC, VOICE, GAP = -15.7, -15.3, .030                                 # loudness of the music under the narrator (a score may set its own UNDER); of the narrator (one channel; 3 dB more in stereo); seconds between his last sound and the drop
TRIM = 10 ** (-1. / 20)                                                # the finished file comes down 1 dB, so that it stays under full scale after the AAC of a phone app


def voice(C, n, take):
    v, _ = sf.read(f"{NAR}/narration_{take}_dry.wav"); J = json.load(open(f"{NAR}/narration_{take}.json")); t0 = C.drop - GAP - J["end"]; i = int(t0 * SR); q = np.zeros(n); w = v[max(-i, 0):]; i = max(i, 0); q[i:i + len(w)] = w[: n - i]; q = q * db(VOICE - M.integrated_loudness(v)); q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .24 * np.tanh((np.abs(q) - .5) / .24)), q)
    s = np.stack([q, q], 1); return s, s + hall(s, .35, .010, 5, 250, 3600) * db(-21), t0 + J["start"], t0 + J["end"], [(w, round(a + t0, 2), round(b + t0, 2)) for w, a, b in J["words"]]


def make_way(O, V, C):
    """the band steps back only where and when he sounds, in the three bands that carry his consonants, and opens to the sides; he stays in the middle"""
    v = V.mean(1); w = slice(int(.12 * SR), int((C.drop - .2) * SR)); key = []
    for b in ((300, 900), (900, 2000), (2000, 4000)): e = env(bw(v, "band", b, 2, True), .008, .09); key.append((b, np.clip(e / (np.percentile(e[w], 75) + 1e-9), 0, 1)))
    full = env(v, .010, .16); full = np.clip(full / np.percentile(full[w], 60), 0, 1); P = {}
    for k, x in O.items():
        if not (k.startswith("i_") or k in ("hall", "echo", "room")): P[k] = x; continue
        for (b, q), m in zip(key, CARVE): p = bw(x, "band", b, 1, True); x = x - p * (1 - db(-m * q))[:, None]
        mid, sd = x.mean(1), (x[:, 0] - x[:, 1]) / 2; mid = mid * db(-WIDE * full); sd = sd * db(.8 * WIDE * full); P[k] = np.stack([mid + sd, mid - sd], 1)
    return P


def go(x, tmp=None):
    m = importlib.import_module(MOD[x]); C = m.C; S.reset(); B = m.play(); busy = slice(int(C.drop * SR), Z); O = desk(B, C, m.SPEC, m.KICKS, busy); dry, V, a, z, W = voice(C, C.n, m.NARR); intro = slice(0, int((C.drop - .02) * SR)); g = 1.
    for i in range(3):                                                 # the opening is levelled where it is heard: after the desk, the ducking and the master
        G = {k: v * (g if k.startswith("i_") else 1.) for k, v in O.items()}; P = make_way(G, dry, C); mus, info = master(sum(P.values()), C, m.LUFS, n=2 if i < 2 else 6); g *= db(getattr(m, 'UNDER', MUSIC) - M.integrated_loudness(mus[intro]))
    q = int(.006 * SR); f = (.5 - .5 * np.cos(np.linspace(0, np.pi, q)))[:, None]; mus[:q] *= f; mus[:int(.15 * SR)] *= db(np.linspace(-4.5, 0, int(.15 * SR)))[:, None]; full = mus + V; full = full * limiter_gain(full, ceiling_db=-2.3)[:, None]; full, mus, V = full * TRIM, mus * TRIM, V * TRIM; end = int(C.end * SR); out = tmp or OUT; r = [np.random.default_rng(s).random(full.shape) for s in (7, 8)]; dith = lambda y: np.clip(y + (r[0] - r[1]) / 2 ** 23, -1, 1); [os.makedirs(f"{out}/{d}", exist_ok=True) for d in ("music_only", "groove_only", "continuous", "cues")]
    sf.write(f"{out}/{m.NAME}.wav", dith(full)[:Z], SR, subtype="PCM_24"); sf.write(f"{out}/music_only/{m.NAME}_MUSIC.wav", dith(mus)[:Z], SR, subtype="PCM_24"); sf.write(f"{out}/continuous/{m.NAME}_CONTINUOUS.wav", dith(full)[:end], SR, subtype="PCM_24")
    gr = sum(P[k] for k in m.GROOVE if k in P) * db(info["gain_db"]) * TRIM; gr = gr * limiter_gain(gr, ceiling_db=-2.5)[:, None]; i0 = int(C.drop * SR); sf.write(f"{out}/groove_only/{m.NAME}_GROOVE.wav", dith(gr)[i0:Z], SR, subtype="PCM_24")      # drums and bass alone, from the drop
    json.dump(dict(name=m.NAME, bpm=C.bpm, beat_s=C.beat, drop_s=round(C.drop, 4), swing=C.sw, narrator=[round(a, 3), round(z, 3)], words=W, beats=[round(i * C.beat, 4) for i in range(int(C.end / C.beat) + 1)], kicks=[round(t, 4) for t in m.KICKS], lead=[(round(e["t"], 4), e["m"]) for b in range(C.bars) for e in line(C, b, m.LEAD[m.FORM[b]])]), open(f"{out}/cues/{m.NAME}_BEATS.json", "w"))
    if tmp: np.savez(f"{tmp}/{x}.npz", V=V[:Z].astype(np.float32), mus=mus[:Z].astype(np.float32), gain=db(info["gain_db"]) * TRIM, **{"b_" + k: v[:Z].astype(np.float32) for k, v in P.items()})
    L = lambda y, s: M.integrated_loudness(y[s]); print("%s drop %.3f s | narrator %.2f-%.2f | whole %.1f LUFS, music under him %.1f, first second %.1f, drop %.1f | %s" % (m.NAME, C.drop, a, z, L(full, slice(0, Z)), L(mus, intro), L(mus, slice(0, SR)), L(mus, busy), info), flush=True); return S.USED, S.NEED


if __name__ == "__main__":
    a = sys.argv[1:]; tmp = a[a.index("--tmp") + 1] if "--tmp" in a else None; X = [q for q in a if q in MOD] or list(MOD)
    with ProcessPoolExecutor(3) as p: R = list(p.map(functools.partial(go, tmp=tmp), X))
    if "--pack" in a:
        U = {}
        for used, need in R:
            for k, v in used.items(): U.setdefault(k, set()).update(v)
            for k, v in need.items(): S.NEED[k] = max(S.NEED.get(k, 0), v)
        S.pack(U)
