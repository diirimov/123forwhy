"""python3 render.py [--tmp DIR] : mix and master of the full minute.
  ../AACHEN_FULL_SOUNDTRACK_V2.wav (narrator in the hook) and ..._MUSIC_ONLY.wav, 48 kHz / 24 bit, exactly 2 880 000 samples
  ../stems/*.flac                          they add up to the mix before the master
  ../cues/AACHEN_FULL_BEATMAP.json / .csv
Desk, master, the narrator and the way the band makes room for him are those of the approved opening (../../opening_v2/source/render.py); levels and master gain are worked out on the same 9.63 s after the drop
and then hold for the whole minute. The first 15 s of the finished files are the samples of the approved opening."""
import sys, os, json, csv
import numpy as np, soundfile as sf
from aachen import *
import possession_full as m
from possession_opening import SHIFT, INTRO

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); NAR = OUT + "/narration"; APPROVED = HERE + "/../../opening_v2/AACHEN_OPENING_V2_15S"
N = 60 * SR
CARVE, CARVE_CH, WIDE = (9., 13., 13.), (4., 6., 6.), 3.
VOICE, GAP = -16.5, .080                        # the narrator (one channel; approved -15), seconds between his last sound and the drop
BAND, PICKUP, LIFT = db(2.1), db(8.8), 1.15     # the opening band under him (approved 3.7 dB); drums, run, bell and breath at the drop (approved 10.75 dB); the held voices and the drone rise only by LIFT and stop on the drop
SEAM = int(.008 * SR)                           # the last 8 ms close softly, so that the file can follow itself without a click
GROUPS = dict(kick="01_kick", n_kick="01_kick", heart="01_kick", bass="02_bass", clap="03_claps", stomp="04_stomps", impact="04_stomps", drum="05_drums", toms="05_drums", rope="05_drums",
              shaker="06_percussion", tamb="06_percussion", hats="06_percussion", cym="06_percussion", tap="06_percussion", voice="07_women_lead", voice3="07_women_parts", voice2="07_women_parts", floor="07_women_parts", wave="07_women_parts",
              chant="07_women_chant", chant2="07_women_chant", far="07_women_chant", alone="07_women_lead", rec="08_answers", reply="08_answers", bite="09_bowed_answer", low="09_low_strings",
              pad="10_string_pad", organ="10_organ", lute="11_lute", bell="12_bells", breath="13_breathing", hall="14_reverb", room="14_reverb", echo="14_reverb",
              i_voice="07_women_lead", i_drone="10_drone", i_bell="12_bells", i_drum="05_drums", i_kick="01_kick", i_breath="13_breathing", i_run="09_low_strings")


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


def master_long(x, C, target, z, ceil=-2.4, n=8, tone=(("peak", 300, .8, -1.8), ("highshelf", 4200, .7, -2.2))):
    """studio.master, with the gain worked out on the first drop only (up to z seconds) and then held to the end"""
    x = hp(x, 26); lo = lp(x, 120, 4); x = eq(x - lo + lo.mean(1, keepdims=True), *tone); w = slice(int(C.drop * SR), int(z * SR)); g0 = db(-14. - M.integrated_loudness(x[w])); g = compressor_gain(np.abs(x * g0).max(1), -12., 1.6, .025, .13, knee=6.)[:, None]; c = db(ceil); k = 1.
    def clip(u): a = np.abs(u); e = .74 * c; return np.sign(u) * np.where(a <= e, a, e + (.985 * c - e) * np.tanh((a - e) / (.985 * c - e)))
    h = slice(0, int((z + 1.5) * SR))
    for _ in range(n): y = over(x[h] * g[h] * g0 * k, clip); lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]; k *= db(target - M.integrated_loudness((y * lim)[w]))
    u = x * g * g0 * k; y = over(u, clip); lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]; bars = [slice(int(C.t(b) * SR), int(C.t(b + 1) * SR)) for b in range(31)]; dbs = lambda v: float(20 * np.log10(v))
    return y * lim, dict(gain_db=round(dbs(g0 * k), 2), glue_db=[round(-dbs(g[b].min()), 1) for b in bars], clip_db=[round(dbs(np.abs(u[b]).max() / c), 1) for b in bars], limiter_db=[round(-dbs(lim[b].min()), 2) for b in bars])


def ride(O, C):
    """the levels of the sections, and beat 81: the space of the vision is gone in a moment: hall and echo are shut 60 ms after the stroke and open again with the chant"""
    q = np.arange(C.n) / SR; a, b = C.t(18, 9), C.t(20) - .02; shut = 1 - np.clip((q - a) / .07, 0, 1) * (1 - np.clip((q - b) / .02, 0, 1))
    k_ = sorted(m.RIDE); t = np.ravel([(m.beat(k) - .012, m.beat(k) - .002) for k in k_[1:]]); v = np.ravel([(m.RIDE[p], m.RIDE[k]) for p, k in zip(k_, k_[1:])]); g = db(np.interp(np.arange(C.n) / SR, t, v))[:, None]
    for k in O: O[k] = O[k] if k in m.STEADY or k.startswith("i_") else O[k] * g
    for k in ("hall", "echo"): O[k] = O[k] * (db(-22) + (1 - db(-22)) * shut)[:, None]
    return O


def go(tmp=None):
    C = m.C; B = m.make(); z = 15 - SHIFT / SR
    print("notes that ran out of recording (bank, note, seconds):", [q for q in S.SHORT if q[2] > 0])
    busy = slice(int(C.drop * SR), int(15 * SR) - SHIFT); O = ride(desk(B, C, m.SPEC, m.KICKS + m.NIGHT, busy), C); dry, V, na, nz, words = voice(C, C.n)
    q = np.arange(C.n) / SR - C.drop; ramp = np.clip((q + .60) / .45, 0, 1)[:, None]; stop = (np.cos(np.pi / 2 * np.clip((q + .012) / .05, 0, 1)) ** 2)[:, None]
    for k in [k for k in O if k.startswith("i_")]: O[k] = O[k] * (BAND * (1 + (LIFT - 1) * ramp) * stop if k in ("i_voice", "i_drone") else BAND + (PICKUP - BAND) * ramp)
    P = make_way(O, dry, C); mus, info = master_long(sum(P.values()), C, m.LUFS, z)
    f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; V[:32] *= f
    full = mus + V; full = full * limiter_gain(full, ceiling_db=-2.3)[:, None]
    out = tmp or OUT; [os.makedirs(f"{out}/{d_}", exist_ok=True) for d_ in ("cues", "stems")]; r = [np.random.default_rng(s).random((N, 2)) for s in (7, 8)]; dith = (r[0] - r[1]) / 2 ** 23; e = np.ones(N); e[-SEAM:] = np.cos(np.linspace(0, np.pi / 2, SEAM)) ** 2
    for y, tail in ((full, ""), (mus, "_MUSIC_ONLY")):
        y = np.clip(y[:N] * e[:, None] + dith, -1, 1); a = sf.read(APPROVED + tail + ".wav")[0]; x0, x1 = int(14.6 * SR), int(14.95 * SR); w = np.zeros(len(a)); w[:x0] = 1; w[x0:x1] = np.linspace(1, 0, x1 - x0)
        d = y[: x1] - a[: x1]; print("new render against the approved opening%s, up to 14.95 s: largest difference %.1e" % (tail, np.abs(d).max())); y[: len(a)] = a * w[:, None] + y[: len(a)] * (1 - w[:, None]); sf.write(f"{out}/{m.NAME}{tail}.wav", y, SR, subtype="PCM_24")
    gain = db(info["gain_db"]); S_ = {}
    for k, x in P.items(): S_[GROUPS[k]] = S_.get(GROUPS[k], 0) + x[:N] * gain
    S_["00_narrator"] = V[:N]; pad = min(1., .99 / max(np.abs(x).max() for x in S_.values()))
    for f_ in os.listdir(f"{out}/stems"): os.remove(f"{out}/stems/{f_}")
    for k, x in sorted(S_.items()): sf.write(f"{out}/stems/{k}.flac", x * pad, SR, subtype="PCM_24")
    if "--buses" in sys.argv: [np.save(f"{out}/bus_{k}.npy", (x[:N] * gain).astype(np.float32)) for k, x in P.items()]
    beatmap(out, C, info, pad, na, nz, words); print(info, flush=True)
    if "--buses" in sys.argv: json.dump(FADER, open(f"{out}/faders.json", "w"))


def beatmap(out, C, info, pad, na, nz, words):
    r4 = lambda t: round(float(max(t, 0)), 4); note = lambda q: dict(t=r4(q[0]), midi=int(q[1]), dur=round(float(q[2]), 4)) if isinstance(q, tuple) else r4(q); T = lambda k: r4(m.beat(k))
    ev = {k: [note(q) for q in sorted(z)] for k, z in list(m.LOG.items()) + [("intro_" + k, z) for k, z in INTRO.items()]}
    acc = [dict(t=T(k), beat=k, strength=s, what=w) for k, s, w in m.ACCENTS]
    bm = dict(name=m.NAME, bpm=C.bpm, meter="4/4", swing=C.sw, beat_s=round(C.beat, 6), bar_s=round(4 * C.beat, 6), drop_s=round(C.drop, 4), duration_s=60.0, sample_rate=SR, narrator=dict(start=round(na, 3), end=round(nz, 3), words=[(w, round(max(a, na), 3), round(min(b, nz), 3)) for w, a, b in words]),
              bars=[r4(C.t(b)) for b in range(-1, 32)], beats=[T(k) for k in range(134)], first_beat_of_file=2, first_bar_index=-1, sections=[dict(name=n, start=T(a), end=round(T(b), 4) if b < 134 else 60.0, first_beat=a, bar=(a - 7) / 4) for n, a, b in m.SECTIONS],
              accents=acc, kicks=[r4(t) for t in sorted(m.KICKS)], soft_kicks=[r4(t) for t in m.NIGHT], events=ev, stem_gain_db=round(float(20 * np.log10(pad)), 2), master=info)
    json.dump(bm, open(f"{out}/cues/AACHEN_FULL_BEATMAP.json", "w"))
    with open(f"{out}/cues/AACHEN_FULL_BEATMAP.csv", "w") as fh:
        w = csv.writer(fh); w.writerow(["time_s", "event", "midi", "dur_s"]); rows = [(t, "beat", "", "") for t in bm["beats"]] + [(t, "kick", "", "") for t in bm["kicks"]] + [(t, "soft_kick", "", "") for t in bm["soft_kicks"]] + [(a, "word:" + q, "", round(b - a, 3)) for q, a, b in bm["narrator"]["words"]] + [(C.drop, "DROP", "", "")]
        rows += [(s["start"], "SECTION:" + s["name"], "", "") for s in bm["sections"]] + [(a["t"], "ACCENT:%s" % a["what"], "", "") for a in acc]
        for k, z in ev.items(): rows += [(q["t"], k, q["midi"], q["dur"]) if isinstance(q, dict) else (q, k, "", "") for q in z]
        w.writerows(sorted(rows, key=lambda q: (float(q[0]), q[1])))


if __name__ == "__main__":
    a = sys.argv[1:]; go(a[a.index("--tmp") + 1] if "--tmp" in a else None)
    if "--pack" in a: S.pack(HERE + "/../../previews/samples")          # only with LAF_PACK=/none LAF_XTRA=/none and the full libraries in ~/.cache/hms
