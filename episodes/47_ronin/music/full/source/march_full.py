"""THE MARCH OF 47, full 60 s. The approved V2 preview is bars 1-7 (same notes, same seeds, same sounds); everything after
is developed from its own material: the gallop, the anthem tune, the bachi runs, HA/HO, boots, taiko, steel.
FORM (138 BPM, bar 1.7391 s)
  1-8   OPENING      the approved preview; bar 8 is its unison, landing on bar 9 instead of ending
  9-14  DEVELOPMENT  the tune turned upside down, answered by the low shamisens; last bar a taiko break
  15-20 TENSION      tune in the bass, runs climbing a step per bar, chant from every 2nd step to every step, unison lift
  21-27 THE RAID     anthem in three octaves + runs + every drum, chant and steel on the steps
  28-32 THE GRAVE    the anthem's own notes at half speed on shamisen + shakuhachi over moving bass; the march never stops
  33-34 anthem, all  | 35 final hit at 59.130 s
"""
import numpy as np
import gw_inst as GW, instruments as I, kz2_inst as Z, ronin_inst as R, samples as SMP, pyloudnorm as pyln
from dsp import SR, db, limiter_gain
from kit import claps, phone_bass, PERC
from parts import Human
from kz_song import Song
BPM, SW, LEN = 138, .5, 60.0
KICK = dict(tune=52.0, start=240.0, p_tau=.024, hold=.050, decay=.16, click=.26, knock=.25, knock_hz=1700., drive=2.4, length=.40)
ACC = [1.1, .62, .7, 1.05, .62, .7, 1.05, .62, 1.0, .62, .7, 1.05, .62, .7, 1.0, .8]
A1, A2, A3, A4 = (74, 75, 79, 75), (74, 70, 69, None), (74, 75, 79, 81), (79, 75, 74, None)
RUN = [[74, 75, 79, 81, 79, 75, 74, 75, 79, 81, 82, 81, 79, 75, 79, 81], [82, 81, 79, 75, 74, 75, 74, 70, 69, 70, 74, 75, 79, 81, 82, 86]]
SC = [62, 63, 67, 69, 70, 74, 75, 79, 81, 82, 86, 87, 91]
up = lambda m, k: SC[SC.index(m) + k]
climb = lambda k: [up(m, k) for m in (70, 74, 75, 70, 74, 75, 70, 74, 75, 74, 70, 74, 75, 79, 75, 74)]
lo = lambda T: tuple(None if m is None else m - 36 for m in T)
# bar: tune, bass, groove (march/column/raid/grave), runs, extras
def B(tune=None, bass=None, g="march", runs=None, **k): return dict(tune=tune, bass=bass if bass else (lo(tune) if tune else None), g=g, runs=runs, **k)
BARS = {0: B(A1, thin=1), 1: B(A2, thin=1), 2: B(A3), 3: B(A4), 4: B(A1, g="column", runs=RUN[0]), 5: B((74, 70, 69, 69), g="column", runs=RUN[1]), 6: B(A3, high=1), 7: "unison",
        8: B((81, 82, 81, 79), (38, 39, 38, 43)), 9: B((75, 79, 81, None), (39, 43, 45, None)), 10: B((86, 82, 81, 79), (38, 34, 33, 31)), 11: B((75, 79, 74, None), (39, 43, 38, None), call=1),
        12: B((81, 82, 86, 82), (45, 46, 38, 34), runs_lo=RUN[0]), 13: B((81, 79, 75, 69), (33, 31, 39, 33), brk=1),
        14: B(A1, g="column", runs=climb(0), thin=1), 15: B(A1, g="column", runs=climb(1), thin=1), 16: B(A3, g="column", runs=climb(2)), 17: B(A3, g="column", runs=climb(3)),
        18: B((74, 74, 75, 75), (38, 38, 39, 39), g="column", runs=climb(4), riser=1), 19: "lift",
        20: B(A1, g="raid", high=1), 21: B((74, 70, 69, 69), (38, 34, 33, 33), g="raid", runs=RUN[1]), 22: B(A3, g="raid", high=1), 23: B((79, 75, 74, 81), (43, 39, 38, 45), g="raid", runs=climb(3)),
        24: B(A1, g="raid", runs=[up(m, 0) for m in RUN[0]], high=1), 25: B((86, 82, 81, 81), (38, 34, 33, 33), g="raid", runs=RUN[1]), 26: "unison",
        27: B(None, (38, 38, 43, 43), g="grave"), 28: B(None, (34, 34, 33, 33), g="grave"), 29: B(None, (31, 31, 39, 39), g="grave"), 30: B(None, (34, 34, 33, 33), g="grave"), 31: B(None, (39, 39, 33, 33), g="grave", lead_in=1),
        32: B(A3, g="raid", high=1), 33: "unison"}
# the grave: the anthem at half speed (D Eb G Eb | D Bb A | D Eb G A | Bb A G Eb | D .. A ->). (step, length, note)
SLOW = {27: [(0, 4, 74), (4, 4, 75), (8, 6, 79), (14, 2, 75)], 28: [(0, 4, 74), (4, 4, 70), (8, 8, 69)], 29: [(0, 4, 74), (4, 4, 75), (8, 4, 79), (12, 4, 81)], 30: [(0, 6, 82), (6, 2, 81), (8, 4, 79), (12, 4, 75)], 31: [(0, 8, 74), (8, 8, 81)]}
CHANT = {0: "4a8 12o8", 1: "4a8 12a 14o", 2: "4a8 12o8", 3: "4a8 12a 14a", 4: "0a 4o9 8a 12o9", 5: "0a 4o9 8a 11o8 14a", 6: "0a 4o8 8a9 12o9",
         8: "0a 4o7 12a8", 9: "4a8 12a 14o", 10: "4o8 12a8", 11: "4a8 12o 14a", 12: "4a8 8o7 12a9", 13: "0a 4o9", 14: "0a8 8o8", 15: "0a8 8o8", 16: "0a9 4o8 8a9 12o8", 17: "0a9 4o8 8a9 12o8", 18: "0a 4a 8a 12a",
         20: "0a 4o9 8a 12o9", 21: "0a 4o9 8a 11o8 14a", 22: "0a 4o9 8a 12o9", 23: "0a 4o9 8a 12a 14a", 24: "0a 4o9 8a 12o9", 25: "0a 4o9 8a 11o8 14a", 28: "12o5", 30: "12o5", 31: "8o6 12a8", 32: "0a 4o9 8a 12o9"}
STEEL = [(0, 0, 86, .8), (1, 12, 91, 1.), (1, 14, 86, .8), (3, 12, 93, 1.), (3, 14, 91, .85), (4, 0, 86, .9), (5, 14, 93, .8), (5, 15, 94, .8), (6, 0, 86, .9), (6, 12, 93, .8),
         (8, 0, 86, 1.), (8, 8, 93, .9), (9, 12, 91, .9), (9, 14, 93, .8), (11, 12, 93, 1.), (11, 14, 86, .8), (13, 0, 91, .8), (16, 0, 86, .7), (17, 0, 91, .75), (18, 0, 93, .8),
         (20, 0, 86, 1.), (20, 6, 93, .8), (20, 12, 91, .9), (21, 3, 94, .8), (21, 8, 86, .9), (21, 14, 93, .9), (22, 4, 91, .9), (22, 7, 93, .7), (22, 12, 86, 1.), (23, 0, 93, .9), (23, 8, 91, .8), (23, 11, 94, .8), (23, 14, 86, .9),
         (24, 0, 86, 1.), (24, 3, 91, .7), (24, 6, 93, .8), (24, 12, 94, .9), (25, 4, 86, .9), (25, 8, 93, .9), (25, 14, 91, .8), (25, 15, 94, .8), (32, 0, 86, 1.), (32, 12, 93, .8)]


def gallop(tune):
    o = []
    for q, m in enumerate(tune):
        if m is None: continue
        if q == 2 and tune[3] is None: o.append((8, 3, m, dict(v=1.1, bend=1.0, bend_t=.08, vib=26))); o.append((11, 1, m, dict(v=.7, art="sukui"))); continue
        o += [(q * 4, 2, m, dict(v=1.05, bend=-.4)), (q * 4 + 2, 1, m, dict(v=.78, art="sukui")), (q * 4 + 3, 1, m, dict(v=.88))]
    return o


def level(song, win, ref=-20.0, crest=None):
    """As kit.level, but a track heard in the approved 15 s keeps exactly the gain it had there."""
    M = pyln.Meter(SR); crest = crest or {}
    for k, x in song.tracks.items():
        L = M.integrated_loudness(x[:win]) if np.abs(x[:win]).max() > 1e-4 else -np.inf
        if not np.isfinite(L): L = M.integrated_loudness(x[:song.N])
        x = x * db(ref - L) if np.isfinite(L) else x
        song.tracks[k] = x * limiter_gain(x, ref + crest.get(k, 18.0 if k in PERC else 13.0), lookahead=.0015, release=.03)[:, None]


def build():
    s = Song("47_RONIN_MUSIC_FINAL", "THE 47 RONIN: THE MARCH OF 47", BPM, LEN, swing=SW, key="D miyako-bushi (D Eb G A Bb)")
    for b, n, d in ((0, "opening", "the approved preview: anthem, column, all 47"), (8, "development", "the tune inverted and answered"), (14, "tension", "tune in the bass, runs climb a step per bar"), (20, "raid", "strongest: three octaves, runs, every drum"),
                    (27, "grave", "the anthem at half speed, shakuhachi, moving bass, march continues"), (32, "all_47", "anthem, everybody"), (34, "final_hit", "D")): s.section(b, n, d)
    h = Human(138)
    def add_kick(t, i, v=1.0): s.add("kick", Z.kick_l(v, idx=i, frame=.35, **KICK), t); s.kicks.append(t)
    def tutti(t, root, tops, v, d, k, voice="ha"):
        s.add("bass", GW.bounce(root, d, v, drive0=5.5, drive1=2.4, lp=2600), t); s.note("bass", t, root, d, v)
        for j, m in enumerate(tops):
            for tr, sd, pn in (("lead", 1, -.1), ("lead2", 2, .3), ("low", 3, 0.)): s.add(tr, R.shamisen(m - 12 * (tr == "low"), d * 1.1, v, seed=700 + k * 10 + j + sd * 50), t - R.LEAD + .005 * j, pn)
            s.note("lead", t, m, d, v)
        s.add("odaiko", R.odaiko(v, f0=61, idx=k), t); s.cue(t, "TUTTI", voice, 3)
        R.shout(s, t, voice, v, seed=400 + k, men=20, pitch=116, dur=min(d, .2)); s.cue(t, "CHANT", {"ha": "HA!", "oh": "HO!"}[voice], 3)
    for b in range(34):
        C = BARS[b]; uni, lift = C == "unison", C == "lift"
        if isinstance(C, str): C = B()
        g = C["g"]; col = g in ("column", "raid"); raid, grave = g == "raid", g == "grave"; full = b >= 2; brk = C.get("brk")
        cut = lambda x: (uni and x >= 8) or (lift and x >= 12)
        for x in (0, 4, 8, 12):
            if cut(x): continue
            t = s.t(b, x); add_kick(t, b * 4 + x)
            s.add("boots", Z.stomps(1.0 if x % 8 == 0 else .85, idx=b * 4 + x, n=7, spread_ms=16, width=.9), t - .004); s.cue(t, "STEP", "L" if x % 8 == 0 else "R", 1)
        for x in (4, 12):
            if not cut(x) and not (brk and x == 12): claps(s, s.t(b, x) + h.ms(.7), .7 if grave else 1.0, b * 10 + x, tail=.10)
        for x in range(16):
            if cut(x): continue
            if x % 2 == 0: s.add("hat", I.hat((.5, .8)[x % 4 == 2] * h.v(.9, 1.05), idx=b * 8 + x), s.t(b, x) + h.ms(1), pan=-.25)
            if x % 4 in (2, 3) and not (grave and x % 8 == 3): s.add("ka", R.ka((.85, .7)[x % 4 - 2] * h.v(.9, 1.05), idx=x, tune=(0, 2)[x % 4 - 2]), s.t(b, x) + h.ms(1.2), pan=.42 if x % 8 < 4 else -.42)
        pat = [(0, 1., 1), (3, .7, 0), (6, .75, 0), (8, .95, 1), (11, .72, 0), (14, .8, 0)]
        if b % 2: pat = [(0, 1., 1), (3, .7, 0), (6, .75, 0), (8, .95, 1), (12, .8, 0), (13, .65, 0), (14, .9, 0), (15, .8, 0)]
        if col: pat = [(0, 1., 1), (2, .6, 0), (3, .75, 0), (4, .8, 1), (6, .7, 0), (7, .8, 0), (8, 1., 1), (10, .65, 0), (11, .8, 0), (12, .8, 1), (14, .8, 0), (15, .85, 0)]
        if raid and b % 2: pat = [(0, 1., 1), (2, .7, 0), (3, .8, 0), (4, .9, 1), (6, .8, 0), (7, .8, 0), (8, 1., 1), (9, .7, 0), (10, .8, 0), (11, .85, 0), (12, .9, 1), (13, .8, 0), (14, .9, 0), (15, .95, 0)]
        if grave: pat = [(0, .85, 1), (6, .6, 0), (8, .75, 1), (14, .65, 0)]
        if grave and C.get("lead_in"): pat = [(0, .85, 1), (6, .6, 0), (8, .9, 1), (10, .6, 0), (11, .7, 0), (12, .8, 0), (13, .8, 0), (14, .95, 0), (15, 1., 0)]
        if brk: pat = [(0, 1., 1), (3, .8, 0), (4, .7, 0), (6, .9, 0), (7, .7, 0), (8, 1., 1), (9, .7, 0), (10, .8, 0), (11, .95, 0), (12, .8, 0), (13, .85, 0), (14, 1., 0), (15, .95, 0)]
        for x, v, big in pat:
            if cut(x): continue
            f = R.odaiko if big else R.nagado
            s.add("odaiko" if big else "taiko", f(v * h.v(), idx=b * 7 + x, **(dict(f0=61, decay=.13) if big else dict(f0=(128, 108)[x % 2]))), s.t(b, x) + h.ms(1.), pan=0 if big else (.3 if x % 2 else -.3)); s.cue(s.t(b, x), "TAIKO", "big" if big else "small", 2 if big else 1)
        for x in (range(16) if col or brk else (1, 5, 9, 13) if full else ()):
            if not cut(x): s.add("shime", R.shime((.8 if x % 3 == 0 else .4) * h.v(.9, 1.05), idx=b * 3 + x, f0=390), s.t(b, x) + h.ms(1.2), pan=.2)
        if C["bass"]:
            for q, m in enumerate(C["bass"]):
                if m is None: continue
                held = q == 2 and C["bass"][3] is None
                for x, ln, v, u in ((.6, .9, .55, 0), (2, .95, 1., 0), (3, .85, .9, 12 if q % 2 else 0)):
                    if held and x == 2: ln = 1.0
                    if grave and x == 3 and q % 2 == 0: continue
                    mm = m + u if m + u <= 51 else m; t, d = s.t(b, q * 4 + x) + h.ms(.6), s.dur(b, q * 4 + x, ln * (1.7 if grave and x == 2 and q % 2 == 0 else 1)) * .88
                    s.add("bass", GW.bounce(mm, d, v, pop=bool(u), drive0=5.5, drive1=2.3, dtau=.06, lp=2600, glide_from=mm - 3 if x == 2 else None), t); s.note("bass", t, mm, d, v)
        if C["runs"]:
            rv = .82 if raid else 1.
            R.shami_phrase(s, "runs", [(k, 1, m, dict(v=ACC[k], art="bachi" if ACC[k] > .9 or k % 2 == 0 else "sukui")) for k, m in enumerate(C["runs"])], b, rv, pan=-.2, seed=6, layer="runs", hum=1.2)
            R.shami_phrase(s, "runs2", [(k, 1, m, dict(v=ACC[k], art="bachi" if k % 2 == 0 else "sukui")) for k, m in enumerate(C["runs"])], b, .8 * rv, pan=.35, seed=7, octave=-12, hum=2.2, late=.005)
        if C.get("runs_lo"): R.shami_phrase(s, "runs2", [(k, 1, m, dict(v=ACC[k], art="bachi" if k % 2 == 0 else "sukui")) for k, m in enumerate(C["runs_lo"])], b, .9, pan=.35, seed=8, octave=-12, hum=2., late=.004)
        if C["tune"]:
            gl = gallop(C["tune"])
            if g != "column":
                R.shami_phrase(s, "lead", gl, b, 1.0, pan=-.1, seed=1, layer="lead", hum=1.2)
                R.shami_phrase(s, "lead2", gl, b, .9, pan=.32, seed=2, late=.006, hum=2.2)
            ans = [(m[0], m[1], 74 if m[0] % 4 else m[2], m[3]) for m in gl] if C.get("call") else gl
            R.shami_phrase(s, "low", ans, b, 1.0, pan=0., seed=3, octave=-12, hum=1.6, bright=.85)
            if C.get("high"): R.shami_phrase(s, "high", gl, b, .9, pan=.15, seed=4, octave=12, real=.6)
        if grave:                                                     # half-speed anthem: rolled bachi strokes under one breath of bamboo
            N = SLOW[b]
            for x, l, m in N:
                R.shami_phrase(s, "lead", [(x, min(l, 3), m, dict(v=1.0, bend=-.5, vib=22)), *([(x + 3, 1, m, dict(v=.62, art="sukui"))] if l > 3 else []), *([(x + 4, 2, m, dict(v=.7)), (x + 6, 1, m, dict(v=.6, art="sukui")), (x + 7, 1, m, dict(v=.7))] if l == 8 else [])], b, .95, pan=-.1, seed=21 + x, layer="lead", hum=1.4)
            R.shami_phrase(s, "low", [(x, 1, m, dict(v=(.9, .6, .7, .6)[k % 4])) for k, (x, m) in enumerate((x, C["bass"][x // 4] + 36) for x in range(0, 16, 2))], b, .8, pan=.1, seed=23, octave=-12, bright=.8)
            R.shaku_phrase(s, "flute", [(x, l, m, dict(v=1.0 if l > 3 else .85, **(dict(grace=up(m, 1)) if x == 0 and b in (28, 30) else {}))) for x, l, m in N], b, .95, pan=.12, seed=5, layer="flute")
        for tok in CHANT.get(b, "").split():
            k = "ha" if "a" in tok else "oh"; x, v = tok.split("a" if k == "ha" else "o"); x = int(x); v = int(v or 10) / 10
            R.shout(s, s.t(b, x), k, v, seed=b * 16 + x, men=16, pitch=118 if k == "ha" else 104, dur=.17); s.cue(s.t(b, x), "CHANT", {"ha": "HA!", "oh": "HO!"}[k], 2)
        if uni:
            for x, r, tp, k in ((0, 43, (79,), "ha"), (2, 43, (79,), None), (3, 43, (79,), None), (4, 39, (75,), "oh"), (6, 39, (75,), None), (7, 39, (75,), None)):
                t = s.t(b, x)
                if k: tutti(t, r, tp + (tp[0] + 12,), 1., s.dur(b, x, 1.8), x + (b - 7), k)
                else:
                    s.add("bass", GW.bounce(r, s.dur(b, x, .85), .95, drive0=5.5, drive1=2.3, lp=2600), t); R.shami_phrase(s, "lead", [(x, 1, tp[0], dict(v=.85))], b, 1., pan=-.1, seed=9, layer="lead"); R.shami_phrase(s, "low", [(x, 1, tp[0], dict(v=.85))], b, 1., seed=10, octave=-12)
            for x, r, tp in ((8, 33, (69, 81)), (11, 34, (70, 82))): t = s.t(b, x); tutti(t, r, tp, 1., .17, 50 + x + (b - 7)); add_kick(t, x); claps(s, t, .9, x)
            for x, v in ((12, .5), (13, .65), (14, .8), (15, 1.)): s.add("taiko", R.nagado(v, f0=(108, 115, 122, 130)[x - 12], idx=x), s.t(b, x)); s.cue(s.t(b, x), "TAIKO", "fill", 1)
        if lift:                                                      # the gate: five blows climbing the scale, no gap longer than half a beat
            for x, r, tp, v in ((0, 38, (74, 86), "ha"), (3, 39, (75, 87), "oh"), (6, 43, (79, 91), "ha"), (8, 45, (81, 93), "oh"), (11, 46, (82, 94), "ha")): tutti(s.t(b, x), r, tp, 1., s.dur(b, x, 2), 80 + x, v)
            for x, v in ((1, .6), (2, .7), (4, .6), (5, .7), (7, .7), (9, .7), (10, .75), (12, .8), (12.5, .6), (13, .8), (13.5, .7), (14, .9), (14.5, .8), (15, 1.), (15.5, .9)): s.add("taiko", R.nagado(v, f0=108 + x * 1.6, idx=int(x * 2)), s.t(b, x), pan=.2 if int(x * 2) % 2 else -.2)
            s.add("katana", R.katana(.9, 93, idx=77, ring=.3, draw=True), s.t(b, 14)); s.cue(s.t(b, 14), "KATANA", "draw", 3)
        if C.get("riser"):
            for x in range(16): s.add("shime", R.shime(.5 + .03 * x, idx=x, f0=390 + 9 * x), s.t(b, x) + .5 * s.s16, pan=-.2)
    for b, x, m, v in STEEL: s.add("katana", R.katana(v, m, idx=b * 16 + x, ring=.26), s.t(b, x), pan=-.35 if x % 8 else .3); s.cue(s.t(b, x), "KATANA", "clash", 2)
    w = R.wind(s.t(32) - s.t(27) + .5, .8, seed=3); s.add("wind", w, s.t(27))
    s.add("rin", R.rin(74, .9, 3.2), s.t(27)); s.add("rin", R.rin(69, .8, 3.), s.t(29)); s.add("rin", R.rin(74, .8, 2.6), s.t(31))
    s.stop_marks = []; tf = s.final_t = s.t(34, 0)
    s.add("kick", Z.kick_l(1., idx=99, frame=.4, **KICK), tf); s.kicks.append(tf); tutti(tf, 38, (74, 81, 86), 1., .55, 99); s.add("boots", Z.stomps(1., idx=99, n=9, spread_ms=14, width=1.), tf)
    s.add("katana", R.katana(1., 86, idx=99, ring=.45), tf); s.cue(tf, "KATANA", "final", 3); s.add("crash", I.crash(.6, 1, length=.9), tf); s.add("rin", R.rin(74, 1., 2.6), tf)
    for b in (0, 4, 6, 8, 14, 20, 24, 32): s.add("crash", I.crash(.7, b, length=1.0), s.t(b, 0)); s.cue(s.t(b, 0), "CRASH", "", 3)
    phone_bass(s)
    level(s, int(s.t(8) * SR), crest=dict(kick=17, bass=12, clap=15, taiko=15, odaiko=14, boots=15, lead=13, vox=13))
    for name, a, b, g in RIDE:                                       # fader rides after bar 8: the tune stays on top of the raid
        x = s.tracks[name]; t = np.arange(len(x)) / SR; e = np.clip(np.minimum((t - s.t(a) + .05) / .05, (s.t(b) - .005 - t) / .05), 0, 1); s.tracks[name] = x * db(g * e)[:, None]
    return s


RIDE = [("lead", 20, 27, 2.8), ("high", 20, 27, 4.), ("runs", 20, 27, 4.), ("taiko", 20, 27, -2.), ("vox", 20, 27, -1.2), ("low", 20, 27, -1.), ("shime", 20, 27, -2.), ("ka", 20, 27, -2.),
        ("runs", 15, 19, 1.), ("low", 14, 19, 1.), ("taiko", 14, 19, -1.), ("lead", 32, 34, 1.5), ("high", 32, 34, 2.)]
MIX = {
    "kick": dict(g=0., hp=34, eq=((62, 1., 1.), (360, 1.2, -2.5))),
    "bassmid": dict(g=-9.5, sc=5., rel=.075), "bass": dict(g=.3, sc=4.5, rel=.075, eq=((800, 1.1, 2.5), (230, 1., -1.5))),
    "odaiko": dict(g=-2.0, room=-13, hp=92, sc=1.5, rel=.05, eq=((300, 1., -1.5),)), "taiko": dict(g=-3., room=-13, hp=75),
    "boots": dict(g=-7., room=-13, hp=90, lp=6500),
    "lead": dict(degrit=8, g=0., room=-16, plate=-21, hp=200, eq=((1300, .8, 1.5), (3600, .8, -3.))), "lead2": dict(degrit=7, g=-7., room=-14, hp=260), "low": dict(degrit=7, g=-3.5, room=-16, hp=140, eq=((900, .9, 1.5),)),
    "high": dict(degrit=6, g=-9., plate=-15, hp=500), "runs": dict(degrit=7, g=1.2, room=-15, plate=-19, hp=250, eq=((1500, .8, 1.),)), "runs2": dict(degrit=6, g=-6., room=-15, hp=200),
    "clap": dict(g=-5.5, room=-14, plate=-19, hp=220), "hat": dict(g=-15., hp=5000, lp=12500), "ka": dict(g=-12., room=-14, plate=-19, hp=400), "shime": dict(g=-12., room=-15, hp=250),
    "katana": dict(g=-9., plate=-16, dly=-22, hp=1100), "vox": dict(g=-2.3, plate=-15, hp=120, eq=((3200, .8, -3.), (220, 1., 1.5))), "crash": dict(g=-16., hall=-18, lp=10000),
    "flute": dict(g=1.5, plate=-13, hall=-20, hp=260), "rin": dict(g=-14., hall=-12, hp=300), "wind": dict(g=-19.),
}
DELAY = .75 * 60 / BPM
