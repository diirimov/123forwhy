"""V5 - CLUB HOUSE. 128 BPM, A minor blues, 16th swing .57. Eight bars = exactly 15.000 s, so it loops without a seam.
The bass is the lead singer: two bars, "dum ... da-dum-dum WOOOW" / "dum ... da-dum-dum da-ga-da dum-dum"."""
from studio import *

BPM, SW = 128, .57
#       step len note kind       kinds: d = dum (round), k = knock (short, bright), w = wow (slides and opens like a mouth), g = ghost
A1 = "2 .9 A1 d | 3 .6 A1 g | 5 .7 A1 k | 6 .8 C2 k | 7 .9 D2 d | 9 2.7 E2 w A2 | 13 .6 A1 g"
A2 = "2 .9 A1 d | 3 .6 A1 g | 5 .7 A1 k | 6 .8 C2 k | 7 .9 D2 d | 9 .8 D#2 k | 10 .8 D2 k | 11 1.6 C2 w A1 | 15 .7 A2 k"
B1 = "2 .9 A1 d | 3 .6 A1 g | 5 .7 A1 k | 6 .8 C2 k | 7 .9 D2 d | 9 .8 E2 k | 10 .8 E2 k | 11 1.6 G2 w E2 | 13 .7 D2 k | 14 .7 D#2 k | 15 .8 E2 k"
B2 = "2 .9 F1 d | 3 .6 F1 g | 5 .7 F1 k | 6 .8 A1 k | 7 .9 C2 d | 9 .8 G1 d | 10 .6 G1 g | 11 1.6 G1 w G2 | 14 .8 B1 k | 15 .8 G#1 k"
LINE = [A1, A2, A1, B1, A1, B2, A1, A2]
#   ONE hook, stabs and voice on the same rhythm, leaning over the bar line: DAT . DAT-DAAA . da      (17 = step 1 of the next bar)
STAB = {"hook": "12 .7 Am | 14 .7 Am | 15 1.4 C | 17 .8 D", "answer": "13 .6 C | 14 .8 Am", "turn": "13 .6 G | 15 .8 E7"}
VOICING = {"Am": "A3 E4 G4 C5", "C": "C4 G4 B4 E5", "D": "D4 A4 C5 F5", "G": "G3 D4 F4 B4", "E7": "G#3 D4 E4 B4"}


def bass(m, d, kind, to=None, seed=0):
    """one pulse/saw voice through a resonant ladder; what changes from note to note is how the mouth opens"""
    n = int((d + .02) * SR); t = np.arange(n) / SR; p = np.full(n, float(m)) + 5 * np.exp(-t / .006)
    if to is not None: p += (to - m) * np.clip((t - .10 * d) / (.62 * d), 0, 1) ** 1.6
    f = hz(p); ph = TAU * np.cumsum(f) / SR; a = .6 * osc_saw(f, .0) + .5 * osc_pulse(f * 1.002, np.full(n, .36), .2)
    if kind == "w": o = np.sin(np.pi * np.clip(t / d, 0, 1)) ** .8; fc = 240 + 2300 * o; q = .62; amp = 1.05
    else: k = {"d": (150, 900, .055, .30, 1.), "k": (190, 2400, .040, .50, .95), "g": (120, 350, .03, .1, .50)}[kind]; fc = k[0] + k[1] * np.exp(-t / k[2]); q = k[3]; amp = k[4]
    y = ladder(a, np.clip(fc, 60, 9000), q, 2.2); y = drive(y * 1.4, 2.2, .1); s = np.sin(ph) * (1. if m < 43 else .8) + (.45 * np.sin(ph / 2) if m >= 43 else 0)
    e = np.minimum(t / .0025, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / .012, 0, 1) * np.pi / 2) ** 2) * (1 if kind == "w" else .55 + .45 * np.exp(-t / .10)); return fade((.95 * lp(s, 180) + .62 * hp(y, 110)) * e) * amp


def rhythm(D, bars=range(8)):
    for b in bars:
        for st in (0, 4, 8, 12):
            if (b, st) == (5, 12): continue                                      # one missing kick: the whole floor leans forward
            k = D.t(b, st); D.add("kick", kick(55, 235, .020, .050, .070, .26, 2.0, .42), k); D.kicks.append(k)
        for st in (4, 12): D.add("clap", clap(1., b * 2 + st), D.t(b, st)); D.add("snap", snare(.8, b, 208, .05, .9, 1800), D.t(b, st))
        for i, v in steps("..9. ..9. ..9. ..9."): D.add("oh", hat(v, .055, i + b, 1., 6800, .045), D.t(b, i), p=.08)
        for i, v in steps("6.3 5 5.3 6 6.4 5 5.3 6" .replace(" ", "")): D.add("ch", hat(v, .018, i * 3 + b, 1.22, 8200), D.t(b, i) + D.r.normal(0, .0012), p=-.22)
        for i, v in steps("3565 3565 3565 3565"): D.add("shk", shake(v, i + 16 * b, .020, .012), D.t(b, i) - .004 + D.r.normal(0, .002), p=.34)
        for i, v in steps("...7 ..5. .... ...6" if b % 2 == 0 else "...7 ..5. ...6 ..7."): D.add("rim", rim(v, seed=i), D.t(b, i), p=-.38)
        for j, tok in enumerate(LINE[b].split("|")):
            q = tok.split(); st, l, m, kd = float(q[0]), float(q[1]), nn(q[2]), q[3]; to = nn(q[4]) if len(q) > 4 else None; D.add("bass", bass(m, D.d(b, st, l), kd, to, j), D.t(b, st)); D.note("bass", b, st, l, m)
    return D


def mix(D, only=None):
    n = D.n; pk = pump(n, D.kicks, 1., .055, .085, 1.2)[:, None]; pm = pump(n, D.kicks, .75, .03, .20, 1.4)[:, None]; B = {k: v for k, v in D.bus.items()}; z = np.zeros((n, 2)); g = lambda k: B.get(k, z)
    drums = punch(g("clap") * db(-7.5) + g("snap") * db(-13.5), 3) + (g("oh") * db(-15.5) + g("ch") * db(-19) + g("shk") * db(-21.5)) * (.35 + .65 * pm) + g("rim") * db(-17)
    drums = drums + verb(g("clap") * db(-18) + g("rim") * db(-24), .5, .0, 1.1, 5, .22); drums = squash(drums, -20, 4, .004, .08, .4, 5)
    k = g("kick") * db(-1.0); ba = g("bass") * db(-1.2) * pk; ba = ba + .20 * hp(np.stack([ba[:, 0], -np.roll(ba[:, 0], 9 * 48)], 1), 900)
    return k + ba + drums


# ---------------------------------------------------------------------------------------------- the answers
def stab(ms, d, vel=1., seed=0, bright=1.):
    """a sampled-chord stab: saws for every note, one filter for all of them, one envelope, cut short"""
    n = int((d + .03) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); r = rng("stab", seed)
    for i, m in enumerate(ms):
        for c, dt in enumerate((-.09, .08)): p = m + dt - 1.2 * np.exp(-t / .012); o[:, c] += osc_saw(hz(p), float(r.random())) + .5 * osc_pulse(hz(p + .02), np.full(n, .3), float(r.random()))
    fc = np.clip(420 + 5200 * bright * np.exp(-t / .075), 100, 12000); e = np.minimum(t / .001, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / .02, 0, 1) * np.pi / 2) ** 2) * (.35 + .65 * np.exp(-t / .09)); y = np.stack([ladder(o[:, c] / len(ms), fc, .34, 2.0) for c in (0, 1)], 1); return drive(y * 1.3, 1.6) * e[:, None] * vel


def song():
    import voice as V
    D = Desk("v5_house", BPM, SW); rhythm(D)
    for b in range(8):
        w = {1: "answer", 7: "answer", 5: "turn"}.get(b) or ("hook" if b % 2 == 0 else None)
        for i, tok in enumerate(STAB[w].split("|") if w else []): q = tok.split(); c = [nn(x) for x in VOICING[q[2]].split()]; st, l = float(q[0]), float(q[1]); D.add("stab", stab(c, D.d(b, st, l), 1. - .2 * (st > 16), b * 4 + i, 1. + .25 * (i == 2)), D.t(b, st)); D.note("lead", b, st, l, c[-1])
    def say(b, st, x, g=1., p=0.): D.add("vox", x, D.t(b, st) - .010, g, p); D.note("voice", b, st, len(x) / SR / D.beat * 4, 0, g)
    ha = lambda m: V.cut(V.say("happy_f", m, .45, .6, 1.), .125, .015)
    for b in (0, 2, 6): say(b, 12, ha(57)); say(b, 14, ha(57), .9); say(b, 15, V.say("happy_f", 60, .46, .6, 1.), 1.1); D.mark(b, 12, "HA HA HAPPY", 3)
    for b in (4, 5, 6, 7): [D.add("ride", hat(v, .10, 90 + i, .82, 5200, .02, .8), D.t(b, i), p=.2) for i, v in steps("6...6...6...6...")]
    D.mark(5, 12, "THE KICK IS MISSING", 3); D.mark(4, 0, "ride in, second half", 2); return D


LOOP = True          # the tail of bar 8 is folded onto bar 1: the file loops without a seam
P = dict(kick=.5, bass=-2., drums=2., stab=-10., vox=1., ride=-22., wet=-7., bite=-11., air=2.5)
BOUND = dict(kick=(-4, 2), bass=(-5, 2), vox=(-7, -2), stab=(-13, -6), drums=(-3, 4), wet=(-16, -5), air=(-2, 4), ride=(-28, -18), bite=(-16, -4))


def finish(D, P=P, parts=False):
    n = D.n; z = np.zeros((n, 2)); g = lambda k: D.bus.get(k, z) * db(P.get(k, 0)); pm = pump(n, D.kicks, .7, .03, .20, 1.4)[:, None]; pk = pump(n, D.kicks, 1., .055, .085, 1.2)[:, None]
    dr = mix(D) - D.bus["kick"] * db(-1.); ba0 = D.bus["bass"] * db(-1.2) * pk; ba0 = ba0 + .20 * hp(np.stack([ba0[:, 0], -np.roll(ba0[:, 0], 9 * 48)], 1), 900); dr = (dr - ba0) * db(P["drums"])
    ba = g("bass") * pk; ba = ba + .22 * hp(np.stack([ba[:, 0], -np.roll(ba[:, 0], 9 * 48)], 1), 900) + db(P["bite"]) * over(hp(ba, 160), lambda u: np.tanh(2.5 * u)); s = g("stab"); v = g("vox"); e = D.beat * .75
    w = pingpong(s * .45 + v * .30, e, .36, 4500, 450) * db(P["wet"] + 4) + verb(s * .5 + v * .4, .8, .01, 1.1, 8) * db(P["wet"]); return desk_out(dict(kick=g("kick"), bass=ba * duck(v, 1.5), drums=dr + g("ride") * pm, hook=s * pm * duck(v, 3.), voice=v * (.6 + .4 * pm), space=w * pm), P["air"], parts)


LUFS, CEIL = -11.5, -3.2
