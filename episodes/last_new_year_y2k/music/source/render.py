"""python3 render.py [v1 v2 v3] : mix and master.
  ../Y2K_V*.wav                 the 15.000 s narrated previews (48 kHz / 24 bit), a plain cut of
  ../continuous/*.wav           the piece that goes on (16 bars after the drop, never committed)
  ../music_only/*.wav           the same 15 s without the narrator
  ../stems/<name>/*.flac        15 s+ continuous stems; they add up to the mix before the master
  ../cues/<name>_BEATMAP.json / .csv"""
import csv, importlib, json, os, shutil, sys
import numpy as np, soundfile as sf
from concurrent.futures import ProcessPoolExecutor
from y2k import *

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(HERE + "/..")
MODS = dict(v1="v1_midnight", v2="v2_dance", v3="v3_welcome")
Z = 15 * SR
MUSIC_UNDER, VOICE, GAP = -17.8, -15.3, .025


def voice(C, n, v):
    y, _ = sf.read(f"{OUT}/narration/narration_{v}_dry.wav")
    t0 = max(C.drop - GAP - len(y) / SR, .02)
    q = np.zeros(n)
    i = int(round(t0 * SR))
    q[i:i + len(y)] = y[:n - i]
    q *= db(VOICE - M.integrated_loudness(y))
    q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .24 * np.tanh((np.abs(q) - .5) / .24)), q)
    s = np.stack([q, q], 1)
    return s, s + hall(s, .35, .010, 5, 250, 3600) * db(-23), t0, t0 + len(y) / SR


def make_way(O, V, C):
    """the opening band steps back where and when he sounds: three bands that carry his consonants"""
    v = V.mean(1)
    w = slice(int(.2 * SR), int((C.drop - .2) * SR))
    key = []
    for b in ((300, 900), (900, 2200), (2200, 5000)):
        e = env(bw(v, "band", b, 2, True), .008, .09)
        key.append((b, np.clip(e / (np.percentile(e[w], 75) + 1e-9), 0, 1)))
    P = {}
    for k, x in O.items():
        if not (k.startswith("i_") or k in ("hall", "echo")):
            P[k] = x
            continue
        for (b, q) in key:
            p = bw(x, "band", b, 1, True)
            x = x - p * (1 - db(-(10. if b[0] >= 900 else 7.) * q))[:, None]
        P[k] = x
    return P


def go(v):
    m = importlib.import_module(MODS[v])
    C = m.C
    S = m.make()
    O = desk(S, m.SPEC)
    N = int(round(C.end * SR))
    dry, V, na, nz = voice(C, C.n, v)
    t = np.arange(C.n) / SR
    intro = slice(0, int((C.drop - .03) * SR))
    # after his last word the opening band comes up into the drop (no hole), and it starts from the first frame
    lift = 1 + .25 * np.clip((t - (C.drop - .10)) / .08, 0, 1)
    last = 1 - .45 * np.clip((t - (nz - .75)) / .10, 0, 1) * np.clip((nz - t) / .05 + 1, 0, 1)          # 'New Year': about 5 dB more room
    soft = 1 - .32 * np.clip((.75 - t) / .35, 0, 1)          # the first half second never out-shouts the drop
    lift = lift * soft
    dry, V = dry * (1 - .12 * np.clip((.75 - t) / .35, 0, 1))[:, None], V * (1 - .12 * np.clip((.75 - t) / .35, 0, 1))[:, None]
    g = 1.
    for it in range(3):
        G = {k: x * ((g * lift * last)[:, None] if k.startswith("i_") else last[:, None] if k in ("hall", "echo") else 1.) for k, x in O.items()}
        P = make_way(G, dry, C)
        mus, info = master(sum(P.values()), C, target=-10.4)
        g *= db(MUSIC_UNDER - M.integrated_loudness(mus[intro]))
    full = mus + V
    lim = limiter_gain(full, ceiling_db=-1.8)[:, None]
    full = full * lim
    r = [np.random.default_rng(s).random((N, 2)) for s in (7, 8)]
    dith = (r[0] - r[1]) / 2 ** 23
    full, mus = np.clip(full[:N] + dith, -1, 1), np.clip(mus[:N] + dith, -1, 1)
    f = np.linspace(0, 1, 48)[:, None]
    full[:48] *= f
    mus[:48] *= f
    name = m.NAME
    for d in ("continuous", "cues", "music_only", f"stems/{name}"):
        os.makedirs(f"{OUT}/{d}", exist_ok=True)
    sf.write(f"{OUT}/{name}.wav", full[:Z], SR, subtype="PCM_24")
    sf.write(f"{OUT}/continuous/{name}_CONTINUOUS.wav", full, SR, subtype="PCM_24")
    sf.write(f"{OUT}/music_only/{name}_MUSIC_ONLY.wav", mus[:Z], SR, subtype="PCM_24")
    # stems (first 30 s of the continuous piece), with the master's gain; narrator apart
    gain = db(info["gain_db"])
    stems = {k: x[:N] * gain for k, x in P.items()}
    stems["narrator"] = V[:N]
    pad_ = min(1., .99 / max(np.abs(x).max() for x in stems.values()))
    shutil.rmtree(f"{OUT}/stems/{name}")
    os.makedirs(f"{OUT}/stems/{name}")
    for k, x in sorted(stems.items()):
        sf.write(f"{OUT}/stems/{name}/{k}.flac", (x * pad_)[:Z], SR, subtype="PCM_24")
    bm = dict(name=name, bpm=C.bpm, meter="4/4", key=m.__doc__.split(",")[-1].strip()[:40], beat_s=round(C.beat, 6), bar_s=round(C.bar, 6),
              drop_s=round(C.drop, 4), preview_s=15.0, continuous_s=round(C.end, 3), sample_rate=SR,
              narrator=dict(start=round(na, 3), end=round(nz, 3)),
              bars=[round(C.t(b), 4) for b in range(-2, C.bars)], beats=[round(i * C.beat, 4) for i in range(C.up + 4 * C.bars)],
              events=S.LOG, stem_gain_db=round(float(20 * np.log10(pad_)), 2), master=info)
    json.dump(bm, open(f"{OUT}/cues/{name}_BEATMAP.json", "w"))
    with open(f"{OUT}/cues/{name}_BEATMAP.csv", "w") as fh:
        w = csv.writer(fh)
        w.writerow(["time_s", "event", "midi", "dur_s"])
        rows = [(x, "beat", "", "") for x in bm["beats"]] + [(na, "narrator_start", "", ""), (nz, "narrator_end", "", ""), (bm["drop_s"], "DROP", "", "")]
        for k, z in S.LOG.items():
            rows += [(q["t"], k, q.get("midi", ""), q.get("dur", "")) for q in z]
        w.writerows(sorted(rows, key=lambda q: (float(q[0]), q[1])))
    L = lambda y, s: M.integrated_loudness(y[s])
    print("%s: drop %.3f, narrator %.3f-%.3f | preview %.1f LUFS, under voice %.1f, drop %.1f | %s" % (
        name, C.drop, na, nz, L(full, slice(0, Z)), L(mus, intro), L(full, slice(int(C.drop * SR), Z)), info), flush=True)


if __name__ == "__main__":
    vs = [x for x in sys.argv[1:] if x in MODS] or list(MODS)
    with ProcessPoolExecutor(len(vs)) as ex:
        list(ex.map(go, vs))
