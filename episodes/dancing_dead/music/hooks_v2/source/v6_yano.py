"""V6 - MODERN AFRO DANCE / AMAPIANO FUSION. 118 BPM, C minor. A log drum that talks, a shaker with a real drummer's hands, a woman
singing one short line. Warm, roomy, slow hips; nothing tribal."""
from studio import *
import json, os, glob, functools, soundfile as sf

BPM, SW = 118, .55
HERE = os.path.dirname(os.path.abspath(__file__)); HUMAN = json.load(open(f"{HERE}/../samples/human_grooves.json"))
#   log drum: step len note [slide-to]   the last note of every bar leans over like a drunk uncle
LOGS = {
    "c": ["2 .9 C2 | 3 1.4 C2 | 6 1.8 Eb2 C2 | 9 .8 C2 | 10 .8 C2 | 11 1.4 Bb1 | 14 1.9 G1 Bb1", "2 .9 C2 | 3 1.4 C2 | 6 .8 G2 | 7 .8 F2 | 9 .8 Eb2 | 10 .9 C2 | 12 3.6 C2 G1"],
    "e": ["2 .9 F2 | 3 1.4 F2 | 6 1.8 Ab2 F2 | 9 .8 F2 | 10 .8 F2 | 11 1.4 Eb2 | 14 1.9 C2", "2 .9 C2 | 3 1.4 C2 | 6 .8 G2 | 7 .8 F2 | 8 1.4 C2 | 10 .8 Eb2 | 11 .8 F2 | 12 .8 G2 | 14 1.9 G2 G1"],     # the log drum shows off
    "d": ["0 1.6 C2 | 3 1.4 C2 | 6 .8 G2 | 7 .8 Bb2 | 9 .8 G2 | 10 .9 C2 | 13 2.8 Eb2 C2", "0 1.6 Ab1 | 3 1.4 Ab1 | 6 .8 Eb2 | 7 .8 G2 | 9 .8 Eb2 | 10 .9 G1 | 13 2.8 Bb1 G1"],
}
LOG = os.environ.get("V6_LOG", "cceeddc"); Q = dict(drv=1.0, idx=6., bite=.08, kick="4", shk=1., rimv=1., **{}); Q.update(json.loads(os.environ.get("V6_Q", "{}")))


def logdrum(m, d, to=None, vel=1., seed=0):
    """the amapiano log drum: a sine hit by its own overtone, falling hard onto its note, driven until it sounds like wet wood; long notes
    keep ringing and slide"""
    long = d > .22; L = max(d, .12) + .03; n = int(L * SR); t = np.arange(n) / SR; p = np.full(n, float(m)) + 13 * np.exp(-t / .009)
    if to is not None: p += (to - m) * np.clip((t - .32 * d) / (.38 * d), 0, 1) ** 1.2
    f = hz(p); ph = TAU * np.cumsum(f) / SR; I = Q["idx"] * np.exp(-t / .020) + .15 * Q["idx"] * np.exp(-t / .16); y = np.sin(ph + I * np.sin(ph * 2.) + .8 * np.exp(-t / .008) * np.sin(ph * 5.)); y = y * (np.exp(-t / (.34 if long else .17))); y = drive(y, Q["drv"] * vel + .4, .22); y = y + .35 * np.sin(ph) * np.exp(-t / .3)
    k = bp(rng("log", seed).standard_normal(n), 900, 3600) * np.exp(-t / .0035); y = y + .16 * peak(k); return fade(y * np.where(t < L - .03, 1, np.cos(np.clip((t - L + .03) / .03, 0, 1) * np.pi / 2) ** 2), .0004, .003) * vel


@functools.lru_cache(maxsize=None)
def skin(kind, k):
    """real conga strokes (CC0), one take after another"""
    fs = sorted(glob.glob(f"{HERE}/../samples/skins/{kind}_*.flac")); p = fs[k % len(fs)]
    x, sr = sf.read(p, always_2d=True); x = x.mean(1); x = resample_poly(x, SR // np.gcd(sr, SR), sr // np.gcd(sr, SR)); i = int(np.argmax(np.abs(x) > .12 * np.abs(x).max())); x = x[max(i - 40, 0):][: int(.35 * SR)]; return fade(peak(x), .0004, .05)


def human(D, name, bus, fn, gain=1., tight=.85, push=0.):
    for s, dv, v in HUMAN[name]["hits"]:
        b, st = divmod(s, 16)
        if D.t(b, st) < 14.2: t0 = (b * 16 + st + dv * tight) * D.beat / 4; D.add(bus, fn(v / 127, s) * gain, max(t0 + push, 0))


def rhythm(D, bars=range(7)):
    solo = lambda b, st: LOG[b % len(LOG)] == "e" and b % 2 and st >= 8          # everybody else stops for half a bar
    for b in bars:
        for st in {"4": (0, 4, 8, 12), "3": (0, 4, 8), "3s": (0, 6, 12), "2": (0, 8)}[Q["kick"]]:
            if solo(b, st): continue
            k = D.t(b, st); D.add("kick", kick(49, 160, .026, .050, .095, .32, 1.5, .22, .05, 420) * (1. if st % 8 == 0 else .9), k); D.kicks.append(k)
        for st in (4, 12):
            if solo(b, st): continue
            D.add("clap", clap(.9, b * 2 + st, (0., .011, .021), .095, 800, 6500, 1050) + .0, D.t(b, st) + .004)
        for i, v in steps("...8 ..7. ..8. .7.." if b % 2 == 0 else "...8 ..7. ..8. .7.8"):
            if not solo(b, i): D.add("rim", rim(v, 1480, 430, .016, i), D.t(b, i) + D.r.normal(.003, .003), p=.28)
        for i, v in steps(".... ..78 .... ..67" if b % 2 == 0 else "..5. ..78 ...6 ..79"): solo(b, i) or D.add("skin", skin("open" if i % 2 else "low", b * 5 + i) * v, D.t(b, i) + D.r.normal(.006, .004), p=-.32)
        for i, v in steps("5... 4... 5... 4..." ): solo(b, i + 2) or D.add("skin", skin("mute", b * 3 + i) * v * .7, D.t(b, i + 2) + D.r.normal(.004, .003), p=-.38)
        for j, tok in enumerate(LOGS[LOG[b % len(LOG)]][b % 2].split("|")):
            q = tok.split(); st, l, m = float(q[0]), float(q[1]), nn(q[2]); D.add("log", logdrum(m, D.d(b, st, l) * .96, nn(q[3]) if len(q) > 3 else None, 1. if l > 1 else .86, j), D.t(b, st) + (.004 if st else 0)); D.note("bass", b, st, l, m)
    human(D, "samba116", "shk", lambda v, i: shake(v ** 1.3, i, .026, .014, 3800, 11000)); return D


def mix(D):
    n = D.n; z = np.zeros((n, 2)); g = lambda k: D.bus.get(k, z); pk = pump(n, D.kicks, .5, .02, .07, 1.2)[:, None]; pm = pump(n, D.kicks, .4, .02, .16, 1.3)[:, None]; lo = g("log") * db(-2.5) * pk; lo = lo + .5 * over(hp(lo, 150), lambda u: np.tanh(2.5 * u))
    dr = punch(g("clap") * db(-10), 2) + g("rim") * db(-14.5) + g("skin") * db(-12.5) + g("shk") * db(-15.5) * pm; dr = dr + verb(g("clap") * db(-19) + g("rim") * db(-20) + g("skin") * db(-24), .7, .006, .9, 6); return g("kick") * db(-2.5) + lo + squash(dr, -22, 3, .006, .1, .35, 5)


# ---------------------------------------------------------------------------------------------- warmth and the one hook
CHORDS = {"Cm9": "Eb4 G4 Bb4 D5", "Ab9": "Eb4 G4 Bb4 C5", "Fm9": "Eb4 G4 Ab4 C5", "Gm7": "D4 F4 Bb4 C5"}
PROG = ["Cm9", "Ab9", "Fm9", "Gm7", "Cm9", "Ab9", "Gm7"]
#   the line: "mu tafi" (Hausa, "let's go"), twice per bar, off the beat, then room for the log drum. step word note
SAY = {"A": "2 mu G3 | 3 tafi Bb3 | 6 mu G3 | 7 tafi C4", "B": "2 mu G3 | 3 tafi Bb3 | 6 mu F3 | 7 tafi G3", "C": "2 mu G3 | 3 tafi Bb3 | 6 mu Bb3 | 7 tafi D4", "X": "2 mu G3 | 3 tafi Bb3"}
FORM = "ABAXABC"


def organ(ms, d, vel=1., seed=0):
    """a dry club-organ stab: drawbars, a click, nothing that hangs around"""
    n = int((d + .02) * SR); t = np.arange(n) / SR; y = sum(sum(g * np.sin(TAU * hz(m) * h * t + i + h) for h, g in ((1, 1.), (2, .55), (3, .35), (4, .16), (6, .08))) for i, m in enumerate(ms)) / len(ms); k = hp(rng("org", seed).standard_normal(n), 2500) * np.exp(-t / .002); return fade(drive(y, 1.8) * (.55 + .45 * np.exp(-t / .05)) + .12 * k, .001, .012) * vel


def song():
    import voice as W
    D = Desk("v6_yano", BPM, SW); rhythm(D)
    for b in range(7):
        c = [nn(x) for x in CHORDS[PROG[b]].split()]
        for st, l, v in (((10, .8, .9), (13, .7, .7), (14, .8, .9)) if b != 3 else ()): D.add("keys", organ(c, D.d(b, st, l), v, b * 9 + st), D.t(b, st)); D.note("lead", b, st, l, c[-1], v)
        for tok in SAY[FORM[b]].split("|"):
            q = tok.split(); st, w, m = float(q[0]), q[1], nn(q[2]); D.add("vox", W.say("mu" if w == "mu" else "tafi_f", m, .155 if w == "mu" else .26, .6, 1.), D.t(b, st) - .006); D.note("voice", b, st, 1.4, m)
        if b == 3: D.add("vox", W.say("kai", 65, .22, .6, 0.), D.t(b, 15) - .006, .9); D.note("voice", b, 15, 1, 65); D.mark(b, 8, "LOG DRUM SOLO: everybody else stops", 3); D.mark(b, 15, "KAI!", 3)
        D.mark(b, 2, "MU TAFI")
    t = D.t(7, 0); D.add("kick", kick(49, 160, .026, .050, .13, .40, 1.5, .22, .05, 420), t); D.kicks.append(t); D.add("log", logdrum(nn("C2"), .62, None, 1.05), t); D.add("vox", W.say("mu", 55, .155, .6, 1.), D.t(6, 15) - .006); D.note("voice", 6, 15, 1.2, 55); D.note("voice", 7, 0, 2, 60); [D.add("vox", W.say(v, 60, .27 * k, .6, f), t - .006 + o, g, p) for v, f, o, g, p, k in (("tafi_f", 1., 0, 1., 0, 1.), ("tafi_3", 0., .009, .7, -.7, 1.04), ("tafi_4", 2., .014, .7, .7, .97))]; D.add("clap", clap(.9, 77), t); D.note("bass", 7, 0, 4.5, 36); D.mark(7, 0, "TAFI!", 3)
    return D


P = dict(kick=-6.5, log=1., drums=0., shk=7., clap=-9.5, rim=-15., skin=-8.5, keys=-9.5, vox=0., wet=-1., air=2.5)
BOUND = dict(kick=(-10, -3), vox=(-7, -3), wet=(-12, 0), shk=(-9, -1), log=(-4, 2), clap=(-13, -6), air=(2, 7))


def finish(D, P=P, parts=False):
    n = D.n; z = np.zeros((n, 2)); g = lambda k: D.bus.get(k, z) * db(P.get(k, 0)); pk = pump(n, D.kicks, .45, .02, .07, 1.2)[:, None]; pm = pump(n, D.kicks, .5, .02, .20, 1.4)[:, None]; lo = g("log") * pk; lo = lo + Q["bite"] * over(hp(lo, 150), lambda u: np.tanh(2.5 * u))
    dr = punch(g("clap"), 2) + g("rim") + g("skin") + g("shk") * (.4 + .6 * pm); dr = dr + verb(g("clap") * db(-9) + g("rim") * db(-7) + g("skin") * db(-11), .7, .006, .9, 6); dr = squash(dr, -22, 3, .006, .1, .35, 5) * db(P["drums"])
    k = g("keys"); k = k + .5 * np.stack([np.roll(k[:, 1], 13 * 48), -np.roll(k[:, 0], 19 * 48)], 1); k = lp(hp(k, 180), 6500) * pm; v = g("vox"); e = D.beat * .75; w = pingpong(g("vox") * .5, e, .34, 3800, 450) * db(P["wet"] + 3) + verb(v * .6 + k * .3, 1.5, .02, 1., 8) * db(P["wet"])
    return desk_out(dict(kick=g("kick"), bass=lo, drums=dr, hook=k * duck(v, 3.), voice=v * (.7 + .3 * pm), space=w * pm), P["air"], parts)


LUFS, CEIL = -11.5, -3.2
