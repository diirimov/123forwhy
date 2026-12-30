"""python3 render.py [v1 v2 v3] [--tmp DIR] [--pack] : mix and master each piece.
  ../AACHEN_*.wav              the 15 s previews (48 kHz / 24 bit), a plain cut of
  ../continuous/*_CONTINUOUS.wav  the piece that goes on (12 bars after the drop), _MUSIC_ONLY without the narrator
  ../stems/<name>/*.flac       stems of the continuous piece; they add up to the mix before the last limiter
  ../cues/<name>_BEATMAP.json / .csv"""
import sys, os, json, importlib, csv, shutil
import numpy as np, soundfile as sf
from concurrent.futures import ProcessPoolExecutor
from aachen import *

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); NAR = OUT + "/narration"
MODS = dict(v1="v1_festival", v2="v2_possession", v3="v3_endless")
Z = 15 * SR
CARVE, CARVE_CH, WIDE = (9., 13., 13.), (4., 6., 6.), 3.
MUSIC, VOICE, GAP = -16.8, -15.0, .030          # music under the narrator, the narrator (one channel), seconds between his last sound and the drop
GROUPS = dict(kick="01_kick", bass="02_bass", clap="03_claps", stomp="04_stomps", impact="04_stomps",
              frame="05_drums", gallop="05_drums", rope="05_drums", drum="05_drums", toms="05_drums", shaker="06_percussion", tamb="06_percussion", hats="06_percussion", cym="06_percussion",
              fiddle="07_fiddle", voice="07_women", rec="08_recorder", echo_w="08_recorder", pipe="08_reed_pipe", bite="09_bowed_answer", low="09_low_strings",
              hurdy="10_hurdy_gurdy", pad="10_string_pad", lute="11_lute", pluck="11_psaltery_lyre", bell="12_bells", breath="13_breathing", hall="14_reverb", room="14_reverb", echo="14_reverb")


def voice(C, n):
    v, _ = sf.read(f"{NAR}/narration_dry.wav"); J = json.load(open(f"{NAR}/narration.json")); t0 = C.drop - GAP - J["end"]; i = int(round(t0 * SR)); q = np.zeros(n); q[i:i + len(v)] = v[: n - i]
    q = q * db(VOICE - M.integrated_loudness(v)); q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .24 * np.tanh((np.abs(q) - .5) / .24)), q); s = np.stack([q, q], 1)
    return s, s + hall(s, .35, .010, 5, 250, 3600) * db(-21), t0 + J["start"], t0 + J["end"], [(w, round(a + t0, 3), round(b + t0, 3)) for w, a, b in J["words"]]


def make_way(O, V, C):
    """the band steps back only where and when he sounds: three bands that carry his consonants; the women least, or their open vowel would close. The band opens to the sides, he stays in the middle"""
    v = V.mean(1); w = slice(int(.3 * SR), int((C.drop - .2) * SR)); key = []
    for b in ((300, 900), (900, 2000), (2000, 4000)):
        e = env(bw(v, "band", b, 2, True), .008, .09); key.append((b, np.clip(e / (np.percentile(e[w], 75) + 1e-9), 0, 1)))
    full = env(v, .010, .16); full = np.clip(full / np.percentile(full[w], 60), 0, 1); P = {}
    for k, x in O.items():
        if not (k.startswith("i_") or k in ("hall", "echo", "room")): P[k] = x; continue
        most = CARVE_CH if k in ("i_voice", "hall") else CARVE
        for (b, q), m in zip(key, most): p = bw(x, "band", b, 1, True); x = x - p * (1 - db(-m * q))[:, None]
        mid, sd = x.mean(1), (x[:, 0] - x[:, 1]) / 2; mid = mid * db(-WIDE * full); sd = sd * db(.8 * WIDE * full); P[k] = np.stack([mid + sd, mid - sd], 1)
    return P


def go(a):
    v, tmp = a
    m = importlib.import_module(MODS[v]); C = m.C; B = m.make()
    for k in ("fiddle", "i_fiddle"):
        if k in B: B[k] = degrit(B[k])
    N = int(round(C.end * SR)); W_ = int(15 * SR)
    busy = slice(int(C.drop * SR), W_); O = desk(B, C, m.SPEC, m.KICKS, busy)
    dry, V, na, nz, words = voice(C, C.n); intro = slice(0, int((C.drop - .02) * SR)); g = 1.
    for i in range(3):
        # once he has finished, the opening band comes forward (up to 7 dB over the last three sixteenths), so that the fill runs into the drop without a hole
        up = 1 + 1.25 * np.clip((np.arange(C.n) / SR - (C.drop - .60)) / .45, 0, 1)[:, None]
        G = {k: x * (g * up if k.startswith("i_") else 1.) for k, x in O.items()}; P = make_way(G, dry, C)
        mus, info = master(sum(P.values()), C, m.LUFS, n=2 if i < 2 else 6); g *= db(MUSIC - M.integrated_loudness(mus[intro]))
    f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; V[:32] *= f
    full = mus + V; lim = limiter_gain(full, ceiling_db=-2.3)[:, None]; full = full * lim
    r = [np.random.default_rng(s).random((N, 2)) for s in (7, 8)]; dith = (r[0] - r[1]) / 2 ** 23
    full = np.clip(full[:N] + dith, -1, 1); mus = np.clip(mus[:N] + dith, -1, 1)
    name = m.NAME; out = tmp or OUT
    for d_ in ("continuous", "cues", f"stems/{name}"): os.makedirs(f"{out}/{d_}", exist_ok=True)
    sf.write(f"{out}/{name}.wav", full[:Z], SR, subtype="PCM_24")
    sf.write(f"{out}/continuous/{name}_CONTINUOUS.wav", full, SR, subtype="PCM_24")
    sf.write(f"{out}/{name}_MUSIC_ONLY.wav", mus[:Z], SR, subtype="PCM_24")
    # stems: the finished buses with the master's gain; narrator apart. Their sum is the mix before the soft clipper and limiter.
    gain = db(info["gain_db"]); S_ = {}
    for k, x in P.items():
        key = GROUPS.get(k, GROUPS.get(k[2:], "15_other") if k.startswith("i_") else "15_other")
        if k.startswith("i_") and k[2:] not in GROUPS: key = dict(i_fiddle="07_fiddle", i_rec="08_recorder", i_voice="07_women", i_hurdy="10_hurdy_gurdy", i_frame="05_drums", i_lute="11_lute", i_drone="10_drone", i_bell="12_bells",
                                                              i_drum="05_drums", i_kick="01_kick", i_breath="13_breathing", i_run="09_low_strings", i_pluck="11_psaltery_lyre", i_gallop="05_drums", i_clap="03_claps", i_stomp="04_stomps")[k]
        S_[key] = S_.get(key, 0) + x[:N] * gain
    S_["00_narrator"] = V[:N]
    peak = max(np.abs(x).max() for x in S_.values()); pad = min(1., .99 / peak)
    shutil.rmtree(f"{out}/stems/{name}"); os.makedirs(f"{out}/stems/{name}")
    for k, x in sorted(S_.items()): sf.write(f"{out}/stems/{name}/{k}.flac", x * pad, SR, subtype="PCM_24")
    ev = {k: [(round(float(t), 4) if not isinstance(q, tuple) else dict(t=round(float(q[0]), 4), midi=int(q[1]), dur=round(float(q[2]), 4))) if True else None for q in z for t in [q if not isinstance(q, tuple) else q[0]]] for k, z in m.LOG.items()}
    bm = dict(name=name, bpm=C.bpm, meter="4/4", swing=C.sw, beat_s=round(C.beat, 6), bar_s=round(4 * C.beat, 6), drop_s=round(C.drop, 4), preview_s=15.0, continuous_s=round(C.end, 3), sample_rate=SR,
              narrator=dict(start=round(na, 3), end=round(nz, 3), words=words),
              bars=[round(C.t(b), 4) for b in range(-3, C.bars)], beats=[round(i * C.beat, 4) for i in range(C.up + 4 * C.bars)], kicks=[round(float(t), 4) for t in m.KICKS], events=ev,
              stem_gain_db=round(float(20 * np.log10(pad)), 2), master=info)
    json.dump(bm, open(f"{out}/cues/{name}_BEATMAP.json", "w"))
    with open(f"{out}/cues/{name}_BEATMAP.csv", "w") as fh:
        w = csv.writer(fh); w.writerow(["time_s", "event", "midi", "dur_s"])
        rows = [(t, "beat", "", "") for t in bm["beats"]] + [(t, "kick", "", "") for t in bm["kicks"]] + [(a_, "word:" + q, "", round(b_ - a_, 3)) for q, a_, b_ in words] + [(C.drop, "DROP", "", "")]
        for k, z in ev.items(): rows += [(q["t"], k, q["midi"], q["dur"]) if isinstance(q, dict) else (q, k, "", "") for q in z]
        w.writerows(sorted(rows, key=lambda q: (float(q[0]), q[1])))
    L = lambda y, s: M.integrated_loudness(y[s])
    print("%s: %.2f s, drop %.3f, narrator %.3f-%.3f | preview %.1f LUFS, opening %.1f, drop %.1f, music under voice %.1f | %s" % (
        name, C.end, C.drop, na, nz, L(full, slice(0, Z)), L(full, intro), L(full, slice(int(C.drop * SR), Z)), L(mus, intro), info), flush=True)
    return S.USED, S.NEED


if __name__ == "__main__":
    a = sys.argv[1:]; tmp = a[a.index("--tmp") + 1] if "--tmp" in a else None; vs = [x for x in a if x in MODS] or list(MODS)
    used, need = {}, {}
    with ProcessPoolExecutor(len(vs), max_tasks_per_child=1) as ex:
        for u, n in ex.map(go, [(v, tmp) for v in vs]):
            for k, z in u.items(): used.setdefault(k, set()).update(z)
            for k, z in n.items(): need[k] = max(need.get(k, 0), z)
    if "--pack" in a: S.NEED.update(need); S.pack(used)
