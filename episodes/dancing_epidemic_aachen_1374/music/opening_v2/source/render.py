"""python3 render.py [--tmp DIR] : mix and master of the opening with the short line.
  ../AACHEN_OPENING_V2_15S.wav               the 15 s opening (48 kHz / 24 bit), a plain cut of
  ../continuous/AACHEN_OPENING_V2_CONTINUOUS.wav   the piece that goes on (12 bars after the drop); ..._MUSIC_ONLY without the narrator
  ../stems/*.flac                            stems of the continuous piece; they add up to the mix before the last limiter
  ../cues/AACHEN_OPENING_V2_BEATMAP.json / .csv, ../narration/words_in_film.json
The desk, the master, the way the band makes room for the narrator and all levels are those of ../../previews/source/render.py. Levels and master are worked out on the same music as there (the first 9.63 s after the drop)."""
import sys, os, json, csv, shutil
import numpy as np, soundfile as sf
from aachen import *
import possession_opening as m

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); NAR = OUT + "/narration"
Z = 15 * SR
CARVE, CARVE_CH, WIDE = (9., 13., 13.), (4., 6., 6.), 3.
VOICE, GAP = -16.5, .080                        # the narrator (one channel; approved -15), seconds between his last sound and the drop
BAND, PICKUP, LIFT = db(2.1), db(8.8), 1.15     # the opening band under him (approved 3.7 dB); drums, run, bell and breath at the drop (approved 10.75 dB); the held voices and the drone rise only by LIFT and stop on the drop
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


def go(tmp=None):
    C = m.C; B = m.make(); N = int(round(C.end * SR)); W_ = int(15 * SR) - m.SHIFT
    print("notes that ran out of recording (bank, note, seconds):", [q for q in S.SHORT if q[2] > 0])
    busy = slice(int(C.drop * SR), W_); O = desk(B, C, m.SPEC, m.KICKS, busy)
    dry, V, na, nz, words = voice(C, C.n); intro = slice(0, int((C.drop - .02) * SR))
    # towards his last syllable the opening band comes forward, so that the fill runs into the drop without a hole
    q = np.arange(C.n) / SR - C.drop; ramp = np.clip((q + .60) / .45, 0, 1)[:, None]; stop = (np.cos(np.pi / 2 * np.clip((q + .012) / .05, 0, 1)) ** 2)[:, None]
    G = {k: x * (BAND * (1 + (LIFT - 1) * ramp) * stop if k in ("i_voice", "i_drone") else BAND + (PICKUP - BAND) * ramp if k.startswith("i_") else 1.) for k, x in O.items()}
    P = make_way(G, dry, C); mus, info = master(sum(P.values()), C, m.LUFS, n=8, z=W_ / SR)
    f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; V[:32] *= f
    full = mus + V; lim = limiter_gain(full, ceiling_db=-2.3)[:, None]; full = full * lim
    r = [np.random.default_rng(s).random((N, 2)) for s in (7, 8)]; dith = (r[0] - r[1]) / 2 ** 23
    full = np.clip(full[:N] + dith, -1, 1); mus = np.clip(mus[:N] + dith, -1, 1)
    name = m.NAME; base = "AACHEN_OPENING_V2"; out = tmp or OUT
    for d_ in ("continuous", "cues", "stems", "narration"): os.makedirs(f"{out}/{d_}", exist_ok=True)
    sf.write(f"{out}/{name}.wav", full[:Z], SR, subtype="PCM_24")
    sf.write(f"{out}/continuous/{base}_CONTINUOUS.wav", full, SR, subtype="PCM_24"); sf.write(f"{out}/continuous/{base}_CONTINUOUS_MUSIC_ONLY.wav", mus, SR, subtype="PCM_24")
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
    for f_ in os.listdir(f"{out}/stems"): os.remove(f"{out}/stems/{f_}")
    for k, x in sorted(S_.items()): sf.write(f"{out}/stems/{k}.flac", x * pad, SR, subtype="PCM_24")
    ev = {k: [(round(float(t), 4) if not isinstance(q, tuple) else dict(t=round(float(q[0]), 4), midi=int(q[1]), dur=round(float(q[2]), 4))) if True else None for q in z for t in [q if not isinstance(q, tuple) else q[0]]] for k, z in [(k, sorted(z)) for k, z in m.LOG.items()] + [("intro_" + k, sorted((max(q[0], 0),) + tuple(q[1:]) if isinstance(q, tuple) else q for q in z)) for k, z in m.INTRO.items()]}
    words = [(w, round(max(a_, na), 3), round(min(b_, nz), 3)) for w, a_, b_ in words]; T = lambda b, s=0: round(max(C.t(b, s), 0), 4)
    bm = dict(name=name, bpm=C.bpm, meter="4/4", swing=C.sw, beat_s=round(C.beat, 6), bar_s=round(4 * C.beat, 6), drop_s=round(C.drop, 4), preview_s=15.0, continuous_s=round(C.end, 3), sample_rate=SR,
              narrator=dict(start=round(na, 3), end=round(nz, 3), words=words),
              bars=[T(b) for b in range(-1, C.bars)], beats=[T(0, 4 * (i - C.up)) for i in range(C.up + 4 * C.bars)], first_beat_of_file=2, first_bar_index=-1, kicks=[round(float(t), 4) for t in m.KICKS], events=ev,
              shift_from_approved_s=round(m.SHIFT / SR, 6), stem_gain_db=round(float(20 * np.log10(pad)), 2), master=info)
    json.dump(bm, open(f"{out}/cues/{base}_BEATMAP.json", "w"))
    with open(f"{out}/cues/{base}_BEATMAP.csv", "w") as fh:
        w = csv.writer(fh); w.writerow(["time_s", "event", "midi", "dur_s"])
        rows = [(t, "beat", "", "") for t in bm["beats"]] + [(t, "kick", "", "") for t in bm["kicks"]] + [(a_, "word:" + q, "", round(b_ - a_, 3)) for q, a_, b_ in words] + [(C.drop, "DROP", "", "")]
        for k, z in ev.items(): rows += [(q["t"], k, q["midi"], q["dur"]) if isinstance(q, dict) else (q, k, "", "") for q in z]
        w.writerows(sorted(rows, key=lambda q: (float(q[0]), q[1])))
    L = lambda y, s: M.integrated_loudness(y[s])
    print("%s: %.2f s, drop %.3f, narrator %.3f-%.3f | preview %.1f LUFS, opening %.1f, drop %.1f, music under voice %.1f | %s" % (
        name, C.end, C.drop, na, nz, L(full, slice(0, Z)), L(full, intro), L(full, slice(int(C.drop * SR), Z)), L(mus, intro), info), flush=True)
    json.dump(dict(text=json.load(open(f"{NAR}/narration.json"))["text"], file=f"{name}.wav", start=round(na, 3), end=round(nz, 3), drop=round(C.drop, 4), words=[dict(word=w, start=a_, end=b_) for w, a_, b_ in words]), open(f"{out}/narration/words_in_film.json", "w"), indent=1)


if __name__ == "__main__":
    a = sys.argv[1:]; go(a[a.index("--tmp") + 1] if "--tmp" in a else None)
