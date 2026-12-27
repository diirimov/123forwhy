"""python3 render.py [--tmp DIR] [--pack] : plays the whole song (31 bars and three beats after the drop), mixes it, puts the narrator on it, lays the approved first 15 seconds (and two more, up to 17 s, the same bars of the same score) over the start sample for sample
  ../SPANISH_FLU_FULL_SOUNDTRACK.wav   60.000 s, 48 kHz / 24 bit   ../SPANISH_FLU_FULL_MUSIC_ONLY.wav   without the narrator   ../cues/..._BEATS.json. --pack writes ../samples. Needs ../../previews_v1_1"""
import sys, os, json, importlib
import numpy as np, soundfile as sf
from flu import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); Z = 15 * SR; NAR = OUT + "/narration"
CARVE, CARVE_CH, WIDE = (10., 14., 14.), (4., 6., 6.), 3.
MUSIC, VOICE, GAP = -18.1, -15.8, .034                                 # loudness of the music under the narrator and of the narrator (one channel; 3 dB more in stereo); seconds between his last sound and the drop


CEIL = -1.8                                                            # V1 stood at -2.4: the front of the kick gets the 0.6 dB


def voice(C, n):
    v, _ = sf.read(f"{NAR}/narration_dry.wav"); J = json.load(open(f"{NAR}/narration.json")); t0 = C.drop - GAP - J["end"]; i = int(t0 * SR); q = np.zeros(n); q[i:i + len(v)] = v[: n - i]; q = q * db(VOICE - M.integrated_loudness(v)); q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .24 * np.tanh((np.abs(q) - .5) / .24)), q); s = np.stack([q, q], 1); return s, s + hall(s, .35, .010, 5, 250, 3600) * db(-21), t0 + J["start"], t0 + J["end"], [(w, round(a + t0, 2), round(b + t0, 2)) for w, a, b in J["words"]]
def make_way(O, V, C):
    """the band steps back only where and when he sounds: three bands that carry his consonants; the hall least. The band opens to the sides, he stays in the middle"""
    v = V.mean(1); w = slice(int(.12 * SR), int((C.drop - .2) * SR)); key = []
    for b in ((300, 900), (900, 2000), (2000, 4000)): e = env(bw(v, "band", b, 2, True), .008, .09); key.append((b, np.clip(e / (np.percentile(e[w], 75) + 1e-9), 0, 1)))
    full = env(v, .010, .16); full = np.clip(full / np.percentile(full[w], 60), 0, 1); P = {}
    for k, x in O.items():
        if not (k.startswith("i_") or k in ("hall", "echo", "room")): P[k] = x; continue
        most = CARVE_CH if k in ("hall",) else CARVE
        for (b, q), m in zip(key, most): p = bw(x, "band", b, 1, True); x = x - p * (1 - db(-m * q))[:, None]
        mid, sd = x.mean(1), (x[:, 0] - x[:, 1]) / 2; mid = mid * db(-WIDE * full); sd = sd * db(.8 * WIDE * full); P[k] = np.stack([mid + sd, mid - sd], 1)
    return P


def keep_approved(y, name):
    """V1.1 as approved, sample for sample up to 17 s; there both files play the same bar of the same score, and in 20 ms the new recording takes over"""
    o, _ = sf.read(f"{OUT}/../previews_v1_1/{name}.wav"); i = 17 * SR; n = 960; u = np.linspace(0, 1, n)[:, None]; k = min(len(o), i + n); g = float((o[i - SR:i] * y[i - SR:i]).sum() / (y[i - SR:i] ** 2).sum()); print("the new recording against the approved one, second before the join: gain %.4f, difference %.1f dB" % (g, 10 * np.log10(((o[i - SR:i] - g * y[i - SR:i]) ** 2).mean() / (o[i - SR:i] ** 2).mean()))); y = y.copy(); y[i:i + n] = o[i:i + n] * (1 - u) + g * y[i:i + n] * u; y[i + n:] *= g; y[:i] = o[:i]; return y


def go(x, tmp=None):
    m = importlib.import_module("full_swing"); C = m.C; S.reset(); B = m.play(); busy = slice(int(C.drop * SR), Z); O = desk(B, C, m.SPEC, m.KICKS, busy); dry, V, a, z, W = voice(C, C.n); intro = slice(0, int((C.drop - .02) * SR)); g = 1.
    for i in range(3):                                                 # the opening is levelled where it is heard: after the desk, the ducking and the master
        G = {k: v * (g if k.startswith("i_") else 1.) for k, v in O.items()}; P = make_way(G, dry, C); mus, info = master(sum(P.values()), C, getattr(m, "LUFS", -10.6), CEIL, n=2 if i < 2 else 6); g *= db(MUSIC - M.integrated_loudness(mus[intro]))
    f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; full = mus + V; full = full * limiter_gain(full, ceiling_db=CEIL + .1)[:, None]
    end = int(C.end * SR); out = tmp or OUT; r = [np.random.default_rng(s).random(full.shape) for s in (7, 8)]; dith = lambda y: np.clip(y + (r[0] - r[1]) / 2 ** 23, -1, 1); [os.makedirs(f"{out}/{d}", exist_ok=True) for d in ("music_only", "continuous", "cues")]
    N = 60 * SR; Y, Q = dith(full), dith(mus); Y = keep_approved(Y, "continuous/SPANISH_FLU_V1_1_DEADLY_SWING_CONTINUOUS")[:N]; o, _ = sf.read(f"{OUT}/../previews_v1_1/SPANISH_FLU_V1_1_DEADLY_SWING.wav"); assert np.abs(Y[: len(o)] - o).max() == 0; h = np.linspace(1, 0, 192)[:, None]; Y[-192:] *= h; i = int(17.02 * SR); Q[i:N] = Y[i:N]; p, _ = sf.read(f"{OUT}/../previews_v1_1/music_only/SPANISH_FLU_V1_1_DEADLY_SWING_MUSIC.wav"); Q[: len(p)] = p; w = int(4.2 * SR); Q[w:i] = Y[w:i]; Q = Q[:N]
    sf.write(f"{out}/{m.NAME}.wav", Y, SR, subtype="PCM_24"); sf.write(f"{out}/SPANISH_FLU_FULL_MUSIC_ONLY.wav", Q, SR, subtype="PCM_24")
    json.dump(dict(name=m.NAME, bpm=C.bpm, beat_s=C.beat, drop_s=round(C.drop, 4), swing=C.sw, narrator=[round(a, 3), round(z, 3)], words=W, beats=[round(i * C.beat, 4) for i in range(int(C.end / C.beat) + 1)], kicks=[round(t, 4) for t in m.KICKS]), open(f"{out}/cues/{m.NAME}_BEATS.json", "w"))
    if tmp: np.savez(f"{tmp}/{x}.npz", V=V[:Z].astype(np.float32), mus=mus[:60 * SR].astype(np.float32), gain=db(info["gain_db"]), **{"b_" + k: v[:60 * SR].astype(np.float32) for k, v in P.items()})
    L = lambda y, s: M.integrated_loudness(y[s]); print("%s drop %.3f s | narrator %.2f-%.2f | whole %.1f LUFS, music under him %.1f, first half second %.1f, drop %.1f | %s" % (m.NAME, C.drop, a, z, L(full, slice(0, Z)), L(mus, intro), L(mus, slice(0, SR // 2)), L(mus, busy), info), flush=True); return S.USED, S.NEED


if __name__ == "__main__":
    a = sys.argv[1:]; used, need = go("v1", a[a.index("--tmp") + 1] if "--tmp" in a else None)
    if "--pack" in a: S.pack(used)                                     # keep the recordings that were really played: a rebuild then needs no library
