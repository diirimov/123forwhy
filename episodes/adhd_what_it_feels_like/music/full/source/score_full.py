"""ADHD — BEAUTIFUL CHAOS, full soundtrack (62.000 s, 136 BPM, F# minor).

Bars 1-8 are the approved hook, note for note (hook_core.build, same RNG order, same stem gains).
34 bars of groove = exactly 60.000 s, final hit on bar 35, ring-out to 62.000 s.

 bars  time        section
 1-8    0.00-14.12  HOOK            X pluck / Y bell / Z chip interrupt each other, then reconnect
 9-14  14.12-24.71  THOUGHTS        new voice W (whistle) sings long notes; X keeps starting and losing its place
 15-20 24.71-35.29  THE ROOM        busier bounce; the desk and bathroom join the drums (clock, pen, keys, drips, phone)
 21-24 35.29-42.35  THE TUNE        X finally completes all four bars uninterrupted, doubled and harmonised
 25-28 42.35-49.41  WARM            relative major (D - E - C#m7 - F#m): X at half speed on a soft lead, pulse kept
 29-32 49.41-56.47  TOGETHER        X + W + Z + Y in one arrangement, each in its own register
 33-34 56.47-60.00  ENDING          the hook's fragment bar, run up
 35    60.00-62.00  HIT             F#m9; the bell echoes the first five notes of X (loops into bar 1)
"""
import numpy as np
import adhd_synth as Y_
import hook_core
from hook_core import CH, ROOT
from adhd_mix import Song, N, play, delay_st, chorus, verb, duck, HALL, PLATE, ROOM, balance, db
import pyloudnorm as pyln
from dsp import SR

CH = dict(CH)
CH.update({"Dmaj9": [54, 57, 61, 64], "E": [56, 59, 64, 66], "C#m7": [56, 59, 61, 64], "F#m7": [54, 57, 61, 64]})
ROOT = dict(ROOT); ROOT.update({"Dmaj9": 38, "E": 40, "C#m7": 37, "F#m7": 30})

BARS = (["F#m", "D", "Bb", "C#7", "F#m", "D", ("Bb", "G"), "C#7"]            # 0-7   hook
        + ["F#m", "D", "Bb", "C#7", "D", "C#7"]                                # 8-13  thoughts
        + ["F#m", "D", "Bb", "C#7", "Bb", "C#7"]                               # 14-19 the room
        + ["F#m", "D", "Bb", "C#7"]                                            # 20-23 the tune
        + ["Dmaj9", "E", "C#m7", ("F#m7", "C#7")]                              # 24-27 warm
        + ["F#m", "D", "Bb", "C#7"]                                            # 28-31 together
        + ["F#m", ("D", "C#7")])                                               # 32-33 ending
NB = len(BARS)                                                                 # 34

# the tune X, half bar by half bar, for every chord
XH1 = {"F#m": ["F#5", "C#5", "F#5", "A5", "G#5"], "D": ["F#5", "D5", "F#5", "A5", "B5"],
       "Bb": ["F5", "D5", "F5", "Bb5", "A5"], "C#7": ["G#5", "C#5", "G#5", "B5", "G#5"], "G": ["G5", "D5", "G5", "B5", "D6"]}
XH2 = {"F#m": ["F#5", "E5", "C#5", "E5", "F#5"], "D": ["A5", "F#5", "D5", "F#5", "A5"],
       "Bb": ["F5", "D5", "Bb4", "D5", "F5"], "C#7": ["B5", "G#5", "F5", "G#5", "C#6"]}
H1 = [(0, 2, 1.0), (2, 1, .8), (3, 2, .95), (5, 1, .9), (6, 2, 1.0)]
H2 = [(8, 2, .95), (10, 1, .8), (11, 1, .8), (12, 2, .9), (14, 2, .95)]


def chord_at(b, step=0):
    c = BARS[b]
    return c if isinstance(c, str) else c[0 if step < 8 else 1]


def xh1(b, ch=None, v=1.0, n=5):
    return [(b, s, nt, ln, vv * v) for (s, ln, vv), nt in list(zip(H1, XH1[ch or chord_at(b)]))[:n]]


def xh2(b, ch=None, v=1.0):
    return [(b, s, nt, ln, vv * v) for (s, ln, vv), nt in zip(H2, XH2[ch or chord_at(b, 8)])]


class Full(Song):
    """a Song that can swallow the hook's own final hit (bar 9) so the track carries on instead"""
    hook_phase = False

    def add(self, name, clip, bar, step, g=1.0, p=0.0, dt=0.0):
        if self.hook_phase and bar >= 8:
            return
        super().add(name, clip, bar, step, g, p, dt)

    def note(self, layer, bar, step, midi):
        if self.hook_phase and bar >= 8:
            return
        super().note(layer, bar, step, midi)


def fx_chain(S):
    st = S.stems
    d3, d2 = S.d(3), S.d(2)
    st["pluck"] = st["pluck"] + delay_st(st["pluck"], d3, d3, fb=.32, mix=.22) + verb(st["pluck"], PLATE, .10)
    st["bell"] = st["bell"] + delay_st(st["bell"], d2, d3, fb=.4, mix=.3, lp=6000) + verb(st["bell"], HALL, .22)
    st["chip"] = chorus(st["chip"], mix=.35)
    st["chip"] = st["chip"] + delay_st(st["chip"], d3, d2, fb=.3, mix=.16) + verb(st["chip"], PLATE, .14)
    st["stab"] = duck(chorus(st["stab"], mix=.3) + verb(st["stab"], PLATE, .16), S.kicks, 5)
    st["bass"] = duck(st["bass"], S.kicks, 7, release=0.12)
    st["clap"] = st["clap"] + verb(st["clap"], PLATE, .16, hp=600)
    st["perc"] = st["perc"] + verb(st["perc"], ROOM, .2)
    st["fx"] = st["fx"] + verb(st["fx"], HALL, .25)
    if "whistle" in st:
        st["whistle"] = st["whistle"] + delay_st(st["whistle"], d3, d3, fb=.3, mix=.2) + verb(st["whistle"], HALL, .3)
    if "lead" in st:
        st["lead"] = chorus(st["lead"], mix=.25)
        st["lead"] = st["lead"] + delay_st(st["lead"], d3, d2, fb=.3, mix=.16, lp=4000) + verb(st["lead"], HALL, .2)
    if "pad" in st:
        st["pad"] = duck(chorus(st["pad"], mix=.4) + verb(st["pad"], HALL, .22), S.kicks, 7, release=0.2)
    if "foley" in st:
        st["foley"] = st["foley"] + verb(st["foley"], ROOM, .28, hp=500)


HOOK_T = dict(kick=-15.0, bass=-17.0, pluck=-15.5, bell=-19.5, chip=-17.0, stab=-22.0, clap=-20.0, hats=-27.0,
              perc=-25.0, fx=-28.0)


def hook_gains():
    """the exact stem gains of the approved 15 s preview"""
    S = Song("hook", "", 136, "", swing=0.54, seed=136)
    hook_core.build(S); fx_chain(S)
    m = pyln.Meter(SR)
    return {k: db(HOOK_T[k] - m.integrated_loudness(v)) for k, v in S.stems.items()}


def build_full():
    S = Full("ADHD_BEAUTIFUL_CHAOS_FINAL", "Beautiful Chaos", 136, "F# minor", swing=0.54, seed=136, bars=NB, total=62.0)
    S.hook_phase = True
    hook_core.build(S)
    S.hook_phase = False
    t8 = S.t(8, 0) - 1e-6
    S.kicks = [k for k in S.kicks if k < t8]
    r = S.rng
    sc = dict(scoop=(-2.0, 0.07)); vb = dict(vib=(6.2, 0.22, 0.12)); wv = dict(vib=(5.4, 0.18, 0.2))

    # ------------------------------------------------------------------ helpers
    def bass(b, step, m, ln=0.8, v=0.85, gl=None):
        S.add("bass", Y_.bass_bounce(m, S.d(ln), v, r, glide=gl), b, step); S.note("bass", b, step, m)

    def bounce(b, busy=False, skip=(), light=False):
        for beat in range(4):
            st = beat * 4
            if beat in skip: continue
            rt = ROOT[chord_at(b, st)]
            nx = ROOT[chord_at(b + 1, 0)] if b + 1 < NB else 30
            if light:                                            # warm section: held root + soft off-beat octave
                if beat in (0, 2): bass(b, st, rt, 1.8, .9)
                bass(b, st + 2, rt + 12, 0.9, .8)
                if beat == 3: bass(b, 15, (nx - 1 if nx - 1 >= 28 else nx + 11) + 12, .9, .8, gl=(rt + 12, 0.03))
                continue
            bass(b, st + 1, rt, 0.8, 0.8)
            bass(b, st + 2, rt + 12, 0.9, 1.0)
            if beat == 3:
                ap = nx - 1 if nx - 1 >= 28 else nx + 11
                bass(b, 15, ap + 12, 0.9, .9, gl=(rt + 12, 0.03))
            elif busy and beat == 1:
                bass(b, st + 3, rt + 12 + 7, 0.8, 0.85, gl=(rt + 12, 0.03))   # octave -> fifth slide
            else:
                bass(b, st + 3, rt, 0.8, 0.75)
            if busy and beat in (0, 2):
                bass(b, st + 3.5, rt + 12, 0.4, 0.6)                          # 32nd ghost

    def drums(b, kicks=(0, 4, 8, 12), claps=(4, 12), hats=range(16), conga=True, rims=None, clapv=1.0, ghost=()):
        for st in kicks:
            S.kicks.append(S.t(b, st))
            S.add("kick", Y_.kick(1.0 if st % 4 == 0 else .8, r, tail=47, punch=1.0), b, st)
        for st in claps:
            S.add("clap", Y_.clap(clapv, r), b, st)
            S.add("clap", Y_.snare(.55 * clapv, r, tone=210), b, st)
        for st in ghost:
            S.add("clap", Y_.clap(.42, r), b, st)
        for st in hats:
            if st % 4 == 2:
                S.add("hats", Y_.hat(.85, r, open_=True, dec=0.07), b, st, p=0.25)
            elif st % 2 == 1:
                S.add("hats", Y_.hat(.5 if st % 4 == 1 else .62, r), b, st, p=0.3)
            S.add("hats", Y_.shaker(.5 if st % 2 else .3, r), b, st, p=-0.35, dt=r.uniform(0, 0.003))
        if conga:
            pat = ((3, 240, False), (7, 330, True), (10, 330, False), (14, 240, False)) if conga is True else conga
            for st, f, sl in pat:
                S.add("perc", Y_.conga(.8, r, f, sl), b, st, p=-0.3 if f < 300 else 0.35)
        for st in (rims if rims is not None else ((7, 10, 15) if b % 2 == 0 else (1, 10))):
            S.add("perc", Y_.rim(.7, r), b, st, p=0.4)

    def stabs(b, steps=((3, .8), (6, .92), (11, .8), (14, .88)), cut=5200, ln=1.4):
        for st, v in steps:
            S.add("stab", Y_.stab(CH[chord_at(b, st)], S.d(ln), v, r, cutoff=cut), b, st)

    def fill(b, toms=(104, 117, 139, 156), start=12, sw=True):
        n = 16 - start
        for i in range(n):
            S.add("clap", Y_.snare(.5 + .5 * i / n, r, tone=205 + 12 * i, tail=0.045), b, start + i, p=.1 - .05 * i)
            if toms: S.add("perc", Y_.tom(.8, r, toms[i % len(toms)]), b, start + i, p=-.4 + .8 * i / n)
        if sw: S.add("fx", Y_.swell(S.d(n), 1.0, r), b, start)

    def cascade(b, notes, v=0.9, start=8):
        return [(b, start + i, nt, 1.6, v * (1.0 if i in (0, 3, 6) else 0.72)) for i, nt in enumerate(notes)]

    def fol(kind, b, step, v=1.0, p=0.0):
        x = {"tick": lambda: Y_.tick(v, r), "tock": lambda: Y_.tick(v, r, tock=True), "pen": lambda: Y_.pen_click(v, r),
             "key": lambda: Y_.key(v, r), "space": lambda: Y_.key(v, r, space=True)}[kind]()
        S.add("foley", x, b, step, p=p)
        S.note({"tick": "clock", "tock": "clock", "pen": "pen", "key": "keyboard", "space": "keyboard"}[kind], b, step, 0)

    def drip(b, step, nt, v=.8, p=0.0):
        S.add("foley", Y_.blip(N(nt), v, r, dec=0.045, drop=-12.0), b, step, p=p); S.note("drip", b, step, N(nt))

    def ding(b, step, a="E6", c="A6", v=.8):
        play(S, "foley", Y_.bell, [(b, step, a, 1.2, v), (b, step + 1, c, 3, v * .9)], legato=1.0, ring=0.25)
        S.note("phone", b, step, N(a))

    def X(ev, layer="pluck", low=True, g=1.0, log="pluck_X"):
        play(S, layer, Y_.pluck, ev, g=g, log=log)
        if low: play(S, layer, Y_.pluck, ev, g=0.45 * g, transpose=-12, bright=0.6)

    def W(ev, g=1.0, lead=True):
        """the long-note voice: whistle an octave up, soft saw lead underneath"""
        play(S, "whistle", Y_.whistle, ev, transpose=12, legato=0.96, log="whistle_W", **wv)
        if lead: play(S, "lead", Y_.lead, ev, g=g, legato=0.96, det=0.04, drive=0.9, bright=0.8, **wv)

    # ================================================================== bars 9-14  THOUGHTS
    S.add("fx", Y_.splash(1.0, r), 8, 0)
    W([(8, 0, "C#6", 6, 1.0), (8, 6, "B5", 2, .9), (8, 8, "A5", 4, .95), (8, 12, "G#5", 2, .9), (8, 14, "A5", 2, .9),
       (9, 0, "F#5", 6, 1.0, dict(scoop=(-2, .09))), (9, 6, "A5", 2, .9), (9, 8, "B5", 4, .95), (9, 12, "A5", 4, .9)])
    X(xh1(8, n=3) + [(8, 8, "F#5", 2, .9), (8, 10, "C#5", 1, .75)] + xh1(9, n=3) + [(9, 11, "F#5", 1, .8), (9, 12, "D5", 1, .75)])
    play(S, "bell", Y_.bell, [(8, 15, "C#7", 1.5, .4), (9, 7, "A6", 1.5, .4), (9, 14, "F#6", 1.5, .45), (9, 15, "A6", 1.5, .45)], legato=1.0)
    # Z takes over, W keeps trying
    play(S, "chip", Y_.chip, [
        (10, 0, "D5", 3, .95, sc), (10, 3, "F5", 3, .9, dict(glide_from="D5")), (10, 6, "Bb5", 4, 1.0, dict(scoop=(-3, .08), **vb)),
        (10, 10, "A5", 2, .9), (10, 12, "F5", 1, .85), (10, 13, "D5", 1, .8), (10, 14, "F5", 2, .95, dict(fall=(3.0, 0.16))),
        (11, 0, "G#5", 3, .95, sc), (11, 3, "B5", 3, .9), (11, 6, "C#6", 2, 1.0, vb)], log="chip_Z")
    W([(10, 12, "D6", 4, .8), (11, 4, "B5", 4, .8)], lead=False)
    X(xh1(10, n=2, v=.8))
    play(S, "bell", Y_.bell, cascade(11, ["C#6", "G#5", "F5", "B5", "G#5", "F5", "C#6", "G#5"]), log="bell_Y", legato=1.0)
    S.add("fx", Y_.zap(.8, r, 3000, 300, 0.1), 11, 7.5)
    # hocket: a different voice every beat (D | C#7)
    X([(12, 0, "F#5", 2, 1.0), (12, 2, "D5", 1, .8), (12, 3, "F#5", 1, .9), (13, 0, "G#5", 2, 1.0), (13, 2, "C#5", 1, .8), (13, 3, "G#5", 1, .9)])
    play(S, "bell", Y_.bell, [(12, 4, "D6", 1, .95), (12, 5, "A5", 1, .8), (12, 6, "F#5", 1, .8), (12, 7, "B5", 1, .9),
                              (13, 4, "C#6", 1, .95), (13, 5, "G#5", 1, .8), (13, 6, "F5", 1, .8), (13, 7, "B5", 1, .9)], log="bell_Y", legato=1.0)
    play(S, "chip", Y_.chip, [(12, 8, "A5", 2, 1.0, sc), (12, 10, "B5", 1, .9), (12, 11, "D6", 1, .9),
                              (13, 8, "B5", 2, 1.0, sc), (13, 10, "C#6", 1, .9)], log="chip_Z")
    W([(12, 12, "F#6", 4, .9, dict(scoop=(-2, .08)))], lead=False)
    run = [(13, 12, "C#6", 1, .8), (13, 13, "D6", 1, .87), (13, 14, "F6", 1, .94), (13, 15, "G#6", 1, 1.0)]
    X(run, low=False); play(S, "chip", Y_.chip, run, g=.8)
    for b in range(8, 14):
        drums(b, kicks=(0, 4, 8, 12) + ((14,) if b in (9, 11) else ()), ghost=(15,) if b in (9, 11) else (),
              hats=range(16) if b != 13 else range(12))
        bounce(b, skip=(3,) if b == 13 else ())
        stabs(b, ((3, .8), (6, .92), (11, .8), (14, .88)) if b != 13 else ((3, .8), (6, .92), (10, .85)))
    for i, m in enumerate([37, 38, 41, 44]): bass(13, 12 + i, m, 0.85, 0.8 + 0.06 * i)
    fill(13)
    for b, st, nt in ((8, 9, "C#6"), (8, 13, "F#6"), (9, 4, "A6"), (10, 5, "F6"), (10, 11, "D6"), (12, 15, "A6")):
        S.add("perc", Y_.blip(N(nt), .7, r), b, st, p=r.uniform(-.5, .5))

    # ================================================================== bars 15-20  THE ROOM
    S.add("fx", Y_.splash(1.0, r), 14, 0)
    for b in range(14, 20):
        last = b == 19
        drums(b, kicks=(0, 4, 8, 12) + ((7,) if b in (15, 17) else ()) + ((14,) if b in (14, 16, 18) else ()),
              conga=((2, 330, False), (3, 240, False), (7, 330, True), (10, 330, False), (13, 240, False), (14, 330, True)),
              hats=range(16) if not last else range(12), ghost=(15,) if b % 2 else ())
        bounce(b, busy=True, skip=(3,) if last else ())
        stabs(b, ((3, .8), (6, .92), (8, .7), (11, .8), (14, .88)) if not last else ((3, .8), (6, .92), (10, .85)), cut=5400)
        # X calls (first half of the tune), the room answers
        X(xh1(b), g=.95)
        for st in (2, 6, 10, 14):
            if last and st > 10: break
            fol("tick" if st in (2, 10) else "tock", b, st, .9, -.25)
        if b % 2 == 0:
            for st in (8, 8.5, 9, 10, 10.5, 11.5):
                fol("key", b, st, r.uniform(.65, 1.0), r.uniform(.15, .55))
            fol("space", b, 12.5, 1.0, .35)
            drip(b, 13, ["C#6", "A5", "F6"][(b - 14) // 2], .8, -.4); drip(b, 15, ["F#6", "D6", "Bb6"][(b - 14) // 2], .7, .1)
        else:
            fol("pen", b, 9, 1.0, -.45); fol("pen", b, 13, .9, -.45) if not last else None
            drip(b, 8, ["A5", "G#5", "G#5"][(b - 15) // 2], .8, .3); drip(b, 11, ["D6", "C#6", "C#6"][(b - 15) // 2], .7, -.2)
    ding(15, 12, "A6", "D7"); ding(17, 4, "G#6", "C#7"); ding(18, 12, "F6", "Bb6")
    play(S, "chip", Y_.chip, [(16, 8, "D6", 2, .9, sc), (16, 10, "C6", 1, .8), (16, 11, "A5", 1, .8), (16, 12, "Bb5", 3, .9, vb),
                              (18, 8, "F5", 2, .9, sc), (18, 10, "Bb5", 2, .9), (18, 12, "D6", 3, 1.0, dict(scoop=(-3, .08), **vb))], log="chip_Z")
    play(S, "bell", Y_.bell, cascade(19, ["C#6", "G#5", "F5", "B5", "G#5", "F5", "G#5", "B5"])[:4], log="bell_Y", legato=1.0)
    run = [(19, 12, "C#5", 1, .7), (19, 13, "F5", 1, .8), (19, 14, "G#5", 1, .9), (19, 15, "B5", 1, 1.0)]
    X(run, low=False)
    for i, m in enumerate([37, 41, 44, 47]): bass(19, 12 + i, m, 0.85, 0.8 + 0.06 * i)
    fill(19, toms=(139, 104))

    # ================================================================== bars 21-24  THE TUNE (complete, at last)
    S.add("fx", Y_.splash(1.0, r), 20, 0)
    for b in range(20, 24):
        ev = xh1(b) + xh2(b)
        orn = {20: [(20, 7.5, "A5", .5, .7)], 21: [(21, 7.5, "C#6", .5, .7)], 22: [(22, 7.5, "G5", .5, .7)], 23: []}[b]
        X(ev + orn)
        play(S, "chip", Y_.chip, ev, g=.62)
        play(S, "bell", Y_.bell, xh2(b), transpose=12, g=.8, legato=1.0)
        harm = {"F#m": ["A5", "E5", "A5", "C#6", "B5"], "D": ["A5", "F#5", "A5", "D6", "D6"],
                "Bb": ["Bb5", "F5", "Bb5", "D6", "C6"], "C#7": ["B5", "F5", "B5", "C#6", "B5"]}[chord_at(b)]
        play(S, "whistle", Y_.whistle, [(b, st, nt, ln, v * .8) for (st, ln, v), nt in zip(H1, harm)], transpose=12)
        last = b == 23
        drums(b, kicks=(0, 4, 8, 12) + ((14,) if b in (20, 22) else ()), ghost=(7, 15) if not last else (7,),
              hats=range(16) if not last else range(12),
              conga=((3, 240, False), (6, 330, True), (7, 330, False), (10, 330, False), (13, 240, False), (14, 330, True)))
        bounce(b, busy=True, skip=(3,) if last else ())
        # stabs shout the tune's own rhythm
        stabs(b, ((0, .85), (3, .9), (6, .95), (11, .8), (14, .9)) if not last else ((0, .85), (3, .9), (6, .95)), cut=5800)
        for st, nt in ((9, CH[chord_at(b)][2] + 36), (13, CH[chord_at(b)][0] + 36)):
            if not (last and st > 11): S.add("perc", Y_.blip(nt, .6, r), b, st, p=r.uniform(-.5, .5))
    for i, m in enumerate([37, 38, 41, 44]): bass(23, 12 + i, m, 0.85, 0.8 + 0.06 * i)
    fill(23, toms=(156, 139, 117, 104))

    # ================================================================== bars 25-28  WARM (relative major)
    S.add("fx", Y_.splash(1.0, r, dec=0.7, length=1.6), 24, 0)
    warm = [(24, 0, "F#5", 4, 1.0, dict(scoop=(-2, .1))), (24, 4, "C#5", 2, .85), (24, 6, "F#5", 4, .95), (24, 10, "A5", 2, .9), (24, 12, "G#5", 4, 1.0),
            (25, 0, "F#5", 4, 1.0), (25, 4, "E5", 2, .85), (25, 6, "C#5", 2, .85), (25, 8, "E5", 4, .95), (25, 12, "F#5", 2, .9), (25, 14, "G#5", 2, .95),
            (26, 0, "G#5", 4, 1.0, dict(scoop=(-2, .1))), (26, 4, "E5", 2, .85), (26, 6, "G#5", 4, .95), (26, 10, "B5", 2, .9), (26, 12, "C#6", 4, 1.0),
            (27, 0, "A5", 4, 1.0), (27, 4, "G#5", 2, .9), (27, 6, "F#5", 2, .9), (27, 8, "F5", 2, .9), (27, 10, "G#5", 2, .95)]
    W(warm, g=1.0)
    X([e[:5] for e in warm], g=.5, low=False, log=None)                     # a soft pluck shadows the line
    run = [(27, 12, "B5", 1, .8), (27, 13, "C#6", 1, .87), (27, 14, "F6", 1, .94), (27, 15, "G#6", 1, 1.0)]
    X(run, low=False); play(S, "chip", Y_.chip, run, g=.8)
    for b in range(24, 28):
        for h in (0, 8):
            c = CH[chord_at(b, h)]
            S.add("pad", Y_.stab([m for m in c] + [c[0] + 12], S.d(8), .85, r, cutoff=2600, decay=0.9, sustain=.6, rel=0.15), b, h)
            arp = [c[0] + 24, c[2] + 24, c[1] + 24, c[3] + 24]                # twinkling bell 8ths
            play(S, "bell", Y_.bell, [(b, h + 1 + 2 * i, arp[i], 1.6, .5) for i in range(4)], legato=1.0)
        last = b == 27
        drums(b, clapv=.8, conga=False, rims=(), hats=range(16) if not last else range(12), ghost=(15,) if b == 25 else ())
        bounce(b, light=True, skip=(3,) if last else ())
        for st in (6, 14):
            if not (last and st > 11): S.add("perc", Y_.conga(.6, r, 330, False), b, st, p=.35)
    for i, m in enumerate([37, 41, 44, 47]): bass(27, 12 + i, m, 0.85, 0.8 + 0.06 * i)
    fill(27)

    # ================================================================== bars 29-32  TOGETHER
    S.add("fx", Y_.splash(1.0, r), 28, 0)
    W([(28, 0, "C#6", 6, 1.0), (28, 6, "B5", 2, .9), (28, 8, "A5", 8, .95),
       (29, 0, "A5", 6, 1.0), (29, 6, "B5", 2, .9), (29, 8, "D6", 8, .95),
       (30, 0, "D6", 6, 1.0), (30, 6, "C6", 2, .9), (30, 8, "Bb5", 4, .95), (30, 12, "D6", 4, .95),
       (31, 0, "C#6", 6, 1.0), (31, 6, "B5", 2, .9)], g=.75)
    X(xh1(28) + xh1(29) + xh1(30) + xh2(30) + xh1(31))
    play(S, "bell", Y_.bell, xh2(28), transpose=12, log="bell_Y", legato=1.0)                    # bell finishes X (as in bar 5)
    play(S, "chip", Y_.chip, [(28, 0, "C#6", 6, .5, vb),
                              (29, 8, "D6", 2, 1.0, sc), (29, 10, "C#6", 1, .9), (29, 11, "A5", 1, .85), (29, 12, "B5", 2, .95),
                              (29, 14, "A5", 2, .9, dict(fall=(-2.0, 0.12)))], log="chip_Z")
    play(S, "chip", Y_.chip, xh1(30) + xh2(30), g=.7)
    play(S, "bell", Y_.bell, cascade(30, ["D6", "Bb5", "F5", "C6", "A5", "F5", "Bb5", "F5"], v=.7), log="bell_Y", legato=1.0)
    play(S, "bell", Y_.bell, [(31, 8, "C#6", 1, .95), (31, 9, "G#5", 1, .8), (31, 10, "F5", 1, .8), (31, 11, "B5", 1, .9)], log="bell_Y", legato=1.0)
    run = [(31, 12, "C#6", 1, .8), (31, 13, "D6", 1, .87), (31, 14, "F6", 1, .94), (31, 15, "G#6", 1, 1.0)]
    X(run, low=False); play(S, "chip", Y_.chip, run, g=.8); play(S, "bell", Y_.bell, run, g=.7, legato=1.0)
    for b in range(28, 32):
        last = b == 31
        drums(b, kicks=(0, 4, 8, 12) + ((14,) if b in (29,) else ()), ghost=(7, 15) if not last else (7,),
              conga=((3, 240, False), (6, 330, True), (7, 330, False), (10, 330, False), (13, 240, False), (14, 330, True)))
        bounce(b, busy=True, skip=(3,) if last else ())
        stabs(b, ((3, .85), (6, .95), (11, .85), (14, .9)) if not last else ((3, .85), (6, .95), (10, .9)), cut=5800)
        S.add("pad", Y_.stab(CH[chord_at(b)], S.d(16), .7, r, cutoff=2200, decay=0.9, sustain=.6, rel=0.15), b, 0)
        for st in (2, 10): fol("tick", b, st, .8, -.25)
        for st in (6, 14): fol("tock", b, st, .8, -.25)
    for i, m in enumerate([37, 38, 41, 44]): bass(31, 12 + i, m, 0.85, 0.8 + 0.06 * i)
    S.kicks += [S.t(31, 14)]; S.add("kick", Y_.kick(.9, r, tail=47), 31, 14)
    fill(31, toms=(104, 117, 139, 156), sw=True)

    # ================================================================== bars 33-34  ENDING
    S.add("fx", Y_.splash(1.0, r), 32, 0)
    ev = xh1(32) + xh2(32)
    X(ev); play(S, "chip", Y_.chip, ev, g=.7); play(S, "bell", Y_.bell, ev, transpose=12, g=.7, legato=1.0)
    W([(32, 0, "C#6", 8, 1.0), (32, 8, "A5", 4, .9), (32, 12, "C#6", 4, .95)], g=.7)
    X(xh1(33, "D"))
    play(S, "bell", Y_.bell, [(33, 4, "D6", 1, .5), (33, 7, "F#6", 1, .5)], legato=1.0)
    play(S, "chip", Y_.chip, [(33, 8, "B5", 2, 1.0, sc), (33, 10, "C#6", 1, .9)], log="chip_Z")
    X([(33, 11, "F5", 1, .85)], low=False)
    run = [(33, 12, "C#6", 1, .8), (33, 13, "D6", 1, .87), (33, 14, "F6", 1, .94), (33, 15, "G#6", 1, 1.0)]
    X(run, low=False); play(S, "chip", Y_.chip, run, g=.85); play(S, "bell", Y_.bell, run, g=.75, legato=1.0)
    drums(32, kicks=(0, 4, 8, 12, 14), ghost=(7, 15), conga=((3, 240, False), (6, 330, True), (7, 330, False), (10, 330, False), (13, 240, False), (14, 330, True)))
    drums(33, kicks=(0, 4, 8, 12, 14), claps=(4,), hats=range(12), conga=((3, 240, False), (7, 330, True)), rims=(1, 10))
    bounce(32, busy=True); bounce(33, skip=(3,))
    stabs(32, ((0, .85), (3, .9), (6, .95), (11, .85), (14, .9)), cut=5800); stabs(33, ((3, .85), (6, .95), (10, .9)), cut=5800)
    for i, m in enumerate([37, 38, 41, 44]): bass(33, 12 + i, m, 0.85, 0.8 + 0.06 * i)
    fill(33, toms=(104, 117, 139, 156))

    # ================================================================== bar 35  HIT + the echo that loops to bar 1
    S.kicks.append(S.t(34, 0))
    S.add("kick", Y_.kick(1.0, r, tail=46, length=0.5, decay=0.22), 34, 0)
    S.add("clap", Y_.clap(.8, r, tail=0.12), 34, 0)
    S.add("fx", Y_.splash(1.0, r, dec=0.7, length=1.8), 34, 0)
    S.add("stab", Y_.stab(CH["F#m9"], S.d(7), 1.0, r, cutoff=6000, decay=0.6, sustain=0.35, rel=0.4), 34, 0)
    S.add("pad", Y_.stab(CH["F#m9"], S.d(14), .8, r, cutoff=2200, decay=1.5, sustain=.5, rel=0.5), 34, 0)
    bass(34, 0, 30, 9, 1.0)
    X([(34, 0, "F#5", 5, 1.0), (34, 0, "F#6", 5, .8)], low=False)
    play(S, "chip", Y_.chip, [(34, 0, "F#5", 3, .8)])
    play(S, "bell", Y_.bell, [(34, 0, "F#6", 2, .9), (34, 2, "C#6", 1, .55), (34, 3, "F#6", 2, .6), (34, 5, "A6", 1, .45),
                              (34, 6, "G#6", 4, .42), (34, 10, "F#6", 6, .3)], log="bell_tag", legato=1.0)
    fol("tock", 34, 8, .8, -.2); fol("tick", 34, 12, .6, -.2)

    # ------------------------------------------------------------------ cues (for the film's beat map)
    for b, st, c in ((0, 0, "HOOK: X pluck tune from sample 0"), (1, 8, "bell cascade interrupts X"), (2, 0, "chip lead Z over Bb"),
                     (3, 8, "one-beat hole + fill"), (4, 0, "reconnect: pluck asks, bell answers"), (5, 8, "Z answers X"),
                     (6, 0, "X + Z unison, Bb -> G"), (7, 0, "fragments, run up"),
                     (8, 0, "THOUGHTS: whistle voice W enters; X keeps restarting"), (10, 0, "Z takes over"),
                     (11, 8, "bell cascade"), (12, 0, "hocket: a new voice every beat"), (13, 12, "run up + fill"),
                     (14, 0, "THE ROOM: busier bounce; clock, keyboard, pen, drips join the drums"),
                     (15, 12, "phone ding"), (17, 4, "phone ding"), (18, 12, "phone ding"), (19, 12, "fill"),
                     (20, 0, "THE TUNE: X completes all four bars, doubled, harmonised"), (23, 12, "fill"),
                     (24, 0, "WARM: relative major, X at half speed on soft lead + whistle"), (26, 0, "second warm phrase, rising"),
                     (27, 8, "turn back to C#7, run up"),
                     (28, 0, "TOGETHER: X + W + Z + Y in one arrangement"), (30, 8, "bell cascade over Bb"), (31, 12, "run up"),
                     (32, 0, "ENDING: the whole tune in unison"), (33, 12, "last run up"),
                     (34, 0, "FINAL HIT F#m9; bell echoes X's first five notes (loops to bar 1)")):
        S.cue(b, st, c)
    return S
