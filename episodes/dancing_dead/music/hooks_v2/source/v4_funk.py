"""V4 - BRAZILIAN FUNK / MONTAGEM. 130 BPM, G minor with a flat second, almost straight 16ths.
HOOK: three notes on 0, 3 and 6 (D, E flat, D falling to B flat), then the men shout "vem, vem" (come, come) where the notes stop, and a
woman says "olha!" (look!). After the silence in bar 4 the voice takes the hook itself: VEM VEM VEM, vem vem.
The beat is the one every baile knows by mouth:  TCHU . . tcha . . tcha . TCHU . TCHU . tcha . . .   (3+3+2 | 2+2+4)
The low end is a tuned 808 that speaks only on the TCHUs and slides; everything else gets out of its way."""
import os
from studio import *

BPM, SW = 130, .53
# per bar: kicks, 'tcha', low notes "step len note [slide-to]"
BEATS = {
    "a": [("0 8 10", "3 6 12", "0 2.6 G1 | 8 1.7 G1 | 10 4.5 Bb1 G1"), ("0 8 10", "3 6 12 15", "0 2.6 G1 | 8 1.7 G1 | 10 2.7 Ab1 G1")],
    "b": [("0 6 8 10", "3 12", "0 2.6 G1 | 6 1.5 G1 | 8 1.7 G1 | 10 4.5 Bb1 G1"), ("0 6 8 10 14", "3 12", "0 2.6 G1 | 6 1.5 G1 | 8 1.7 G1 | 10 2.4 Ab1 G1 | 14 1.7 D2 G1")],
    "c": [("0 5 8 10", "3 6 12", "0 2.6 G1 | 5 .9 G2 | 8 1.7 G1 | 10 2 Bb1 | 13 2.6 F1 G1"), ("0 5 8 10 14", "3 6 12", "0 2.6 G1 | 5 .9 G2 | 8 1.7 G1 | 10 2.2 Ab1 G1 | 14 1.7 G2 G1")],
}

BEAT = os.environ.get("V4_BEAT", "aacaccca")          # "a" is the beat, "c" adds the jump of an octave on step 5; never four on the floor


def tum(m, vel=1., dec=.085, bend=9., seed=0):
    """the skin of the tamborzao: a tuned drum that falls onto its note"""
    t = tt(.32); f = hz(m + bend * np.exp(-t / .013)); r = rng("tum", seed); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / dec) + .28 * np.sin(TAU * np.cumsum(f * 1.59) / SR) * np.exp(-t / .035) + .30 * bp(r.standard_normal(len(t)), 700, 3800) * np.exp(-t / .006); return fade(peak(drive(y, 1.8)), .0002, .01) * vel


def tcha(vel=1., seed=0, long=False):
    """hand clap + snare wire + a slap, one short bright word"""
    a = clap(1., seed, (0., .006, .012), .060 if long else .038, 1100, 9500, 1500); b = snare(1., seed, 228, .042 if long else .03, 1., 2200, 1.); n = max(len(a), len(b)); y = np.zeros(n); y[:len(a)] += .8 * a; y[:len(b)] += .9 * b; return fade(peak(drive(y, 1.6)), .0002, .01) * vel


def tuin(m, vel=1., d=.12): t = tt(d); f = hz(m) * (1 + 1.6 * np.exp(-t / .020)); y = np.sin(TAU * np.cumsum(f) / SR + 2.4 * np.exp(-t / .03) * np.sin(TAU * np.cumsum(f * 1.41) / SR)) * np.exp(-t / .035); return fade(peak(y), .0005) * vel


def rhythm(D, bars=range(8), hole=()):
    """hole: [(bar, first silent step)]: from there to the end of the bar NOTHING of the band plays"""
    nums = lambda s: [float(x) for x in s.split()]; gone = lambda b, st: any(b == q and st >= w for q, w in hole)
    for b in bars:
        ks, ts, low = BEATS[BEAT[b % len(BEAT)]][b % 2]
        for st in nums(ks):
            if gone(b, st): continue
            k = D.t(b, st); D.add("kick", kick(49, 260, .017, .035, .055, .22, 2.6, .55, .34) * (1. if st in (0, 8) else .92), k); D.kicks.append(k)
        for i, st in enumerate(nums(ts)):
            if gone(b, st): continue
            D.add("tcha", tcha(1. if st == 12 else .82, b * 4 + i, st == 12), D.t(b, st))
        for tok in low.split("|"):
            q = tok.split(); st, l, m = float(q[0]), float(q[1]), nn(q[2]); to = nn(q[3]) if len(q) > 3 else None
            if gone(b, st): continue
            D.add("low", sub808(m, D.d(b, st, l) * .97, to, .06, 2.8, .45, 60, .85), D.t(b, st)); D.note("bass", b, st, l, m)
        for i, v in steps(".... 4.5. .... ..6." if b % 2 == 0 else ".... 4.5. .... .67."): gone(b, i) or D.add("tum", tum({4: 43, 6: 46, 13: 43, 14: 50 if b % 2 == 0 else 46}.get(i, 43), v, .10, seed=i), D.t(b, i) + .004, p=.25)
        for i, v in steps("5.8. 5.8. 5.8. 5.8."): gone(b, i) or D.add("hat", hat(v, .016, i + b, 1.1, 7800), D.t(b, i), p=-.15)
        for i, v in steps(".3.4 .3.4 .3.4 .3.4"): gone(b, i) or D.add("shk", shake(v, i + 16 * b, .014, .006, 6000, 13000), D.t(b, i) + .002, p=.3)
        if b % 2 and not gone(b, 14): D.add("tuin", tuin(86, .8), D.t(b, 14), p=-.3)
    return D


def mix(D, lead=None):
    n = D.n; z = np.zeros((n, 2)); g = lambda k: D.bus.get(k, z); pk = pump(n, D.kicks, .55, .018, .050, 1.)[:, None]; pm = pump(n, D.kicks, .5, .02, .11, 1.3)[:, None]
    low = g("low") * db(-1.5) * pk; low = low + .30 * over(hp(low, 120), lambda u: np.tanh(3 * u))
    dr = punch(g("tcha") * db(-5.5), 3.5) + g("tum") * db(-13.5) + (g("hat") * db(-21) + g("shk") * db(-24.5)) * pm + g("tuin") * db(-17); dr = dr + verb(g("tcha") * db(-19), .35, .0, 1.1, 9, .14) + verb(g("tuin") * db(-18), .8, .02, .9, 4); dr = squash(dr, -20, 4, .003, .07, .35, 5)
    return g("kick") * db(-.5) + low + dr


# ---------------------------------------------------------------------------------------------- the hook: three notes and a silence
CALL = {"a": "0 2.4 D5 | 3 2.4 Eb5 | 6 1.7 D5 Bb4", "b": "0 2.4 C5 | 3 2.4 D5 | 6 1.7 Bb4 G4", "c": "0 2.4 D5 | 3 2.4 Eb5 | 6 1.9 F#5 G5", "d": "0 2.4 C5 | 3 2.4 Bb4 | 6 1.8 G4"}


def saws(m, d, to=None, prev=None, vel=1., bite=1., k=5, spread=.16, dec=.11, sus=.25, seed=0):
    """the automotivo lead: a tight stack of saws, hard front, short body -> stereo"""
    n = int((d + .02) * SR); t = np.arange(n) / SR; r = rng("saws", seed, m); p = np.full(n, float(m)) + ((prev - m) * np.exp(-t / .010) if prev is not None else 7 * np.exp(-t / .006))
    if to is not None: p += (to - m) * np.clip((t - .25 * d) / (.4 * d), 0, 1)
    L = np.zeros(n); R = np.zeros(n)
    for i in range(k): o = (i - (k - 1) / 2) / max((k - 1) / 2, 1); y = osc_saw(hz(p + spread * o), float(r.random())); L += y * (1 - .5 * max(o, 0)); R += y * (1 + .5 * min(o, 0))
    fc = np.clip(500 + 5200 * bite * np.exp(-t / dec) + 2 * hz(p), 100, 12000); e = np.minimum(t / .0015, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / .015, 0, 1) * np.pi / 2) ** 2) * (sus + (1 - sus) * np.exp(-t / dec)); return np.stack([ladder(L / k ** .5, fc, .22, 1.6), ladder(R / k ** .5, fc, .22, 1.6)], 1) * e[:, None] * vel


def donk(m, d, to=None, prev=None, vel=1., idx=2.6):
    """a hollow FM pipe hit with a rubber hammer: pitched, percussive, a little rude"""
    n = int((d + .03) * SR); t = np.arange(n) / SR; p = np.full(n, float(m)) + 12 * np.exp(-t / .005)
    if to is not None: p += (to - m) * np.clip((t - .2 * d) / (.5 * d), 0, 1)
    ph = TAU * np.cumsum(hz(p)) / SR; y = np.sin(ph + idx * np.exp(-t / .045) * np.sin(ph * 2.0 + .4) + .8 * np.exp(-t / .012) * np.sin(ph * 5.03)); y = drive(y, 1.8, .1); return fade(y * np.exp(-t / .13) * np.where(t < d, 1, 0) if d > .3 else y * np.exp(-t / .13), .0005, .01) * vel


def hook(D, b, which, g=1., octave=False):
    """rubber hammer on the front, saws as the body, one octave apart; notes slide into each other"""
    prev = None
    for tok in CALL[which].split("|"):
        q = tok.split(); st, l, m = float(q[0]), float(q[1]), nn(q[2]); to = nn(q[3]) if len(q) > 3 else None; d = D.d(b, st, l) * .9; T = D.t(b, st); o = lambda k: (to + k if to else None, prev + k if prev else None)
        D.add("reed", saws(m - 12, d, *o(-12), g * .95, .85, 5, .13, .13, .45), T); D.add("reed", .55 * saws(m, d, *o(0), g, .8, 3, .10, .10, .2), T); D.add("reed", .95 * donk(m, d, to, prev, g), T); D.note("lead", b, st, l, m)
        if octave: D.add("reed", .5 * donk(m + 12, d, to + 12 if to else None, None, g), T)
        prev = to or m


def song():
    import voice as V
    D = Desk("v4_funk", BPM, SW); rhythm(D, hole=[(3, 8), (7, 12)])
    def say(b, st, x, g=1., p=0.): D.add("vox", x, D.t(b, st) - .006, g, p); D.note("voice", b, st, len(x) / SR / D.beat * 4, 0, g)
    he = lambda m, until=9.: V.cut(V.say("vem_m", m, .30, .8, 0.), until, .02); him = lambda m, until=9.: V.cut(V.say("vem_m3", m, .30, .8, 1.), until, .02); she = lambda d=.36: V.say("olha_f", None, d, 1., 0.); s2 = D.beat / 2
    for b, w in enumerate("abacabad"): hook(D, b, w, .8 if b in (4, 6) else 1., b >= 4)
    for b in (0, 2): say(b, 8, he(50, s2)); say(b, 10, him(53)); D.mark(b, 8, "VEM VEM")                                                    # come, come
    for b in (1, 5): say(b, 9, she()); D.mark(b, 9, "OLHA")                                                                                # look!
    say(3, 9, she(.44), 1.15); D.mark(3, 8, "SILENCE: only the voice", 3); say(3, 14, V.cut(he(50), .07, .006), .9); say(3, 15, V.cut(he(50), .07, .006), 1.); D.mark(4, 0, "DROP: the voice chants the hook", 3)
    for b in (4, 6):                                                                                                                        # the hook becomes a chant: VEM VEM VEM, vem vem (tcha)
        for i, (st, m) in enumerate(((0, 50), (3, 51), (6, 50), (8, 50), (10, 53))): say(b, st, (him if i in (1, 4) else he)(m, D.d(b, st, 3 if st < 6 else 2)), 1.1 if st < 8 else 1.)
        D.mark(b, 0, "CHANT: VEM VEM VEM", 3)
    [D.add("tum", tum(m, v, .11, 7), D.t(6, st), p=-.2) for st, m, v in ((13, 38, .85), (14, 41, .95), (15, 43, 1.))]
    say(7, 8, he(50, s2)); say(7, 10, him(53), 1.1); D.mark(7, 12, "SILENCE, then it starts again", 3)
    return D


P = dict(kick=-.5, low=0., bite=-11., tcha=-2., tum=-13., hat=-21., tuin=-18., reed=-11., vox=-4., wet=-6., air=1.5)
BOUND = dict(kick=(-4, 2), low=(-6, 1), vox=(-7, -2), reed=(-13, -6), wet=(-16, -4), air=(-2, 3), hat=(-24, -15), tcha=(-9, -3), bite=(-16, -5))


def finish(D, P=P, parts=False):
    n = D.n; z = np.zeros((n, 2)); g = lambda k: D.bus.get(k, z) * db(P.get(k, 0)); pk = pump(n, D.kicks, .80, .028, .050, 1.1)[:, None]; pm = pump(n, D.kicks, .45, .015, .10, 1.2)[:, None]
    lo = g("low") * pk; lo = lo + db(P["bite"]) * over(hp(D.bus["low"] * pk, 110), lambda u: np.tanh(4 * u))
    tc = lp(g("tcha"), 9500); dr = punch(tc, 3.) + g("tum") + (g("hat") + D.bus["shk"] * db(P["hat"] - 3.5)) * pm + g("tuin"); dr = dr + verb(tc * db(-13.5), .35, .0, 1.1, 9, .14) + verb(g("tuin") * db(-1), .8, .02, .9, 4); dr = squash(dr, -20, 4, .003, .07, .35, 5)
    r = lp(g("reed"), 9000); r = r + .30 * np.stack([np.roll(r[:, 0], 11 * 48), -np.roll(r[:, 0], 17 * 48)], 1); v = g("vox"); wet = pingpong(r * .35 + v * .28, D.beat * .75, .32, 4200, 500) * db(P["wet"] + 3) + verb(r * .4 + v * .35, .9, .012, 1., 8) * db(P["wet"])
    return desk_out(dict(kick=g("kick"), bass=lo, drums=dr, hook=r * pm * duck(v, 3.), voice=v * (.6 + .4 * pm), space=wet * pm), P["air"], parts)


LUFS, CEIL = -11.5, -3.2
