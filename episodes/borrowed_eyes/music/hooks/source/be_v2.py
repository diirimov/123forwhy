"""V2 SOMETHING IS WATCHING. 136 BPM, G minor with a flat second, straight 16ths.

Two pairs of eyes: a note struck twice, then the note half a step above it. The lower pair, then the upper pair:
   step  0  1  3     6   | 8  9  11    14
         G4 G4 Ab4~  G4  | C#5 C#5 D5~ ?
The upper pair copies the lower one exactly, a tritone away: the same face, not the same person.
Seven of the eight notes never move. The last one does. Every time you look back it has come one step closer:
   bar   1 G4    2 (gone)    3 Bb4    4 C5    5 Eb5    6 F5    7 F#5    8 (gone)    final hit G5: it has arrived.
The harmony moves under a phrase that insists nothing changed.
The voice: a real human "ah" on the left has the lower pair, a real cat on the right has the upper pair, at the same length.
Before the drop one call starts as the human and ends as the cat.
FORM  1-2 hook, kick, offbeat bass | 2 beat 4: the voice changes owner | 3-6 DROP, rolling bass | 7 peak | 8 stop | final hit
"""
import numpy as np
import be_kit as B
import instruments as I
import kz2_inst as Z
from dsp import SR
from kz_song import Song
from parts import Human

BPM, SW = 136, .5
#        last note, bass root, root of beat 4, chords, three-note bass walk into the next bar
BARS = [(67, 31, 31, "Gm", None), (67, 31, 31, "Gm", None), (70, 31, 31, "Gm", (43, 43, 41)), (72, 39, 38, "Eb D7", (38, 38, 37)),
        (75, 36, 36, "Cm9", (36, 48, 38)), (77, 39, 39, "Eb", (39, 39, 37)), (78, 38, 38, "Gm/D", (38, 50, 36)), (66, 32, 32, "Ab7", None)]
# the held notes (steps 3 and 11) get their own chord, so the half step rubs against the bass, not against the stab
UPPER = {"Gm/D": (60, 66, 69)}                                       # every other bar keeps Bb D G over whatever the bass does
PAD = [((55, 58), (55, 58))] * 3 + [((55, 58), (57, 66))] + [((55, 58), (55, 58))] * 2 + [((55, 58), (57, 66)), ((60, 63), (60, 63))]
KICK = dict(tune=49.0, start=265.0, p_tau=.021, hold=.045, decay=.135, click=.30, knock=.26, knock_hz=2100.0, drive=2.6, length=.40)


def voice(kind, midi, dur, vel=1.0, seed=0, **kw):
    """'human' or 'cat', cut to the same length, pitch and envelope."""
    hi = midi > 69                                                        # each note gets the clip that was sung nearest to it
    nm = {"human": ("ah_1", "ah_3")[seed % 2] if midi < 60 else ("ah_4", "ah_2")[seed % 2], "cat": ("five_4", "tuba_b", "five_3")[seed % 3] if hi else "low"}[kind]
    return B.sing(nm, midi, dur, vel, keep=.12, start=.02 if kind == "human" else ((.12, .10, .14) if hi else (.10, .24, .38))[seed % 3], att=.004, rel=.035, lead=False, **kw)[0]


def changeling(midi, dur, glide=None, at=.45, width=.30):
    """One call that begins as a person and ends as a cat: both sing the same pitch path, equal-power cross-fade."""
    g = glide or [(0, midi), (dur, midi)]
    h = B.sing("ah_3", midi, dur, 1.0, keep=.12, glide=g, att=.01, rel=.05, lead=False)[0]
    c = B.sing("low", midi, dur, 1.0, keep=.12, glide=g, att=.01, rel=.05, lead=False)[0]
    n = max(len(h), len(c))
    h, c = np.pad(h, (0, n - len(h))), np.pad(c, (0, n - len(c)))
    u = np.clip((np.arange(n) / SR / dur - at) / width + .5, 0, 1) * np.pi / 2
    a, b = h * np.cos(u), c * np.sin(u)
    return np.stack([a + .45 * b, b + .45 * a], 1) * .9


def breath(idx, dur, vel=1.0):
    """A real cat's breath (an unvoiced huff), slowed down, given a small room and reversed."""
    from dsp import convolve_st, make_ir
    x = B._src(B.CHUFF[idx % 2])[0]
    r = 2 ** (-7 / 12)
    x = np.interp(np.arange(int(len(x) / r)) * r, np.arange(len(x)), x)
    y = convolve_st(np.pad(x, (0, int(dur * SR))), make_ir(.7, predelay=.0, bright=.9, seed=5 + idx, er_time=.02))
    y = B.butter(B.butter(y, "high", 700), "low", 7000)
    return B.suck(y, dur, 1.4) * vel


def build():
    s = Song("BORROWED_EYES_V2_SOMETHING_IS_WATCHING", "SOMETHING IS WATCHING", BPM, 15.0, swing=SW, key="G minor (b2)")
    for b, bar in enumerate(BARS):
        s.chord(b, 0, bar[3].split()[0])
    s.chord(3, 12, "D7")
    s.chord(6, 8, "D7b9")
    s.chord(8, 0, "Gm")
    for b, n, d in ((0, "hook", "phrase, kick, offbeat bass"), (2, "drop", "rolling bass, claps, voices"), (4, "shift", "harmony moves, the phrase does not, the voices take it"),
                    (6, "peak", "octave lead, ride"), (7, "stop", "phrase alone, the voice changes owner"), (8, "final_hit", "G minor")):
        s.section(b, n, d)
    h = Human(23)
    out = lambda b, x: (b == 1 and x >= 12) or (b == 7 and x >= 8)
    for b, (last, root, root4, name, walk) in enumerate(BARS):
        drop, peak = b >= 2, b == 6
        # ------------------------------------------------ drums
        for x in (0, 4, 8, 12):
            if not out(b, x):
                t = s.t(b, x)
                s.add("kick", Z.kick_l(1.0, idx=b * 4 + x, frame=.16, **KICK), t)
                s.kicks.append(t)
        for x in (4, 12):
            if not out(b, x):
                t, v = s.t(b, x) + h.ms(.5), (1.0 if drop else .72) * h.v(.96, 1.02)
                s.add("clap", I.clap(v, idx=b * 10 + x, synth=.75, real=.8, tail=.085, tone=1500), t)
                s.add("clap", I.snare_layer(.35 * v, idx=b + x, length=.16, hp=260), t)
                s.add("clap", B.drum("clap_solo", .5 * v, b * 5 + x + 1), t + .009, pan=-.5)
                s.add("clap", B.drum("clap_solo", .5 * v, b * 5 + x + 3, pitch=.6), t + .014, pan=.5)
        for x in range(16):
            if out(b, x):
                continue
            if x % 4 != 0 or drop:
                s.add("hat", I.hat((.30, .55, .85, .60)[x % 4] * h.v(.9, 1.06), idx=b * 16 + x, length=.038), s.t(b, x) + h.ms(.7), pan=.22 if x % 2 else -.12)
            if x % 4 == 2 and drop:
                s.add("ohat", B.drum("ohat", .9 * h.v(), idx=b * 4 + x // 4, length=.16, decay=.055, hp=5000), s.t(b, x), pan=-.08)
                if peak:
                    s.add("ride", B.drum("ride", .8 * h.v(), idx=b + x // 4, length=.5, decay=.16, hp=2500), s.t(b, x), pan=.25)
            if drop:
                s.add("shaker", I.shaker((.35, .55, .4, .7)[x % 4] * h.v(.9, 1.06), idx=b * 16 + x), s.t(b, x) + h.ms(1.0), pan=.4)
        # wood answers metal: two materials, never on the same step
        for x, nm, v, p, pan in ((2, "log_hi", .7, 3, -.5), (5, "claves", .5, -7, -.35), (7, "log_lo", .85, 3, -.5), (10, "log_hi", .75, 3, -.5), (12.98, "claves", .45, -7, -.35), (15, "log_lo", .7, 5, -.5)):
            if not out(b, x):
                s.add("wood", B.drum(nm, v * h.v(), idx=b * 3 + int(x), pitch=p, length=.2, decay=.06, lp=6500), s.t(b, x) + h.ms(1.0), pan=pan)
        for x, nm, v, p, pan in ((4, "agogo_hi", .45, 1, .5), (6, "agogo_lo", .7, 1, .5), (9, "agogo_hi", .5, 1, .5), (14, "agogo_lo", .6, 1, .5)):
            if not out(b, x) and (drop or x in (6, 14)):
                s.add("metal", B.drum(nm, v * h.v(), idx=b + int(x), pitch=p, length=.22, decay=.05, lp=6000), s.t(b, x) + h.ms(1.0), pan=pan)
        if drop:                                             # a brake drum in the gaps of the phrase: something shifting its weight
            for x, nm, v in ((5, "brake", .35), (7, "brake_soft", .9), (13, "brake", .35), (15, "brake_soft", .9)):
                if not out(b, x):
                    s.add("metal", B.drum(nm, v * h.v(), idx=b + x, pitch=(0, -3)[x > 8], length=.24, decay=.06, lp=5500), s.t(b, x) + h.ms(1.2), pan=-.25)
        # ------------------------------------------------ bass
        if not drop:                                         # half open and light, so that the drop has somewhere to go
            line = [(2, 1.5, 0, 1.0, .35), (3.5, .4, 0, .5, .25), (6, 1.5, 0, 1.0, .38), (7.5, .4, 12, .6, .3), (10, 1.5, 0, 1.0, .40), (11.5, .4, 0, .5, .3), (14, 1.5, 0, 1.0, .42)]
        elif b % 2 == 0:
            line = [(1, .8, 0, .72, .35), (2, .85, 0, 1.0, .75), (3, .8, 12, .82, .9), (5, .8, 0, .72, .4), (6, .85, 0, 1.0, .95), (7, .8, 7, .82, .7),
                    (9, .8, 0, .72, .45), (10, .85, 0, 1.0, 1.0), (11, .8, 12, .85, 1.1)]
        else:                                                # every second bar the octave jumps to the other side of the beat
            line = [(1, .8, 12, .78, .8), (2, .85, 0, 1.0, .7), (3, .8, 0, .8, .5), (5, .8, 12, .82, 1.0), (6, 1.7, 0, 1.0, .9),
                    (9, .8, 12, .82, 1.1), (10, .85, 0, 1.0, .9), (11, .8, 0, .8, .6)]
        if walk:
            line += [(13 + k, .8, m - root4, (.82, .9, .95)[k], (.7, .9, 1.0)[k]) for k, m in enumerate(walk)]
        for x, ln, iv, v, cut in line:
            if out(b, x):
                continue
            r = root4 if x >= 12 else root
            sw = .82 + .28 * np.sin(2 * np.pi * (b * 16 + x) / 48)                     # a 3-bar filter breath against the 2-bar phrase
            t, d = s.t(b, x) + h.ms(.4), s.dur(b, x, ln)
            sub, mid = B.bass_stalk(r + iv, d, v, cut=cut * sw, seed=x)
            s.add("sub", sub * (1.0 if drop else .7), t)
            s.add("bass", mid, t)
            s.note("bass", t, r + iv, d, v)
        # ------------------------------------------------ the phrase
        for k, (x, ln, m) in enumerate([(0, .62, 67), (1, .62, 67), (3, 1.7, 68), (6, .9, 66 if b == 7 else 67), (8, .62, 73), (9, .62, 73), (11, 1.7, 74), (14, .9, last)]):
            if out(b, x):
                continue
            t, d, v = s.t(b, x), s.dur(b, x, ln), (.92, .80, 1.0, .88, .92, .80, 1.0, .90)[k]
            s.add("stare", B.stare(m, d, v, seed=k), t)
            s.add("piano", B.piano(m, d, v * .9), t, pan=.12)
            s.add("spic", B.spic(m, d, v, idx=b * 8 + k), t, pan=-.2)
            s.note("hook", t, m, d, v)
            if drop:
                s.add("stare_lo", B.stare(m - 12, d, v * .9, seed=k + 9, bright=.7), t + .002, pan=.0)
            if peak or b == 7:
                s.add("stare_hi", B.stare(m + 12, d, v * .9, seed=k + 5, bright=.8), t + .001, pan=.25 if k % 2 else -.25)
                s.add("glint", B.glockenspiel(m + 24 if m < 72 else m + 12, d, v * .8), t + .002, pan=.3 if k % 2 else -.3)
        # ------------------------------------------------ chords
        if drop:
            for x, ln, v, ch in ((3, 1.2, 1.0, (60, 63, 68)), (11, 1.2, .9, UPPER.get(name, (58, 62, 67)))):
                if not out(b, x):
                    s.add("stab", B.stab(ch, s.dur(b, x, ln), v, bright=.8, wide=16), s.t(b, x))
        cut = 12 if b == 3 else 8
        for x, ln, ch in ((0, cut, PAD[b][0]), (cut, {1: 12, 7: 8}.get(b, 15.8) - cut, PAD[b][1])):
            if ln > 0:
                s.add("gaze", B.gaze(ch, s.dur(b, x, ln), 1.0, cutoff=800, att=.03, rel=.05), s.t(b, x))
        # ------------------------------------------------ the voices: same note, same length, two species
        if 4 <= b < 7:                                       # the voices take the phrase: a person the lower eyes, a cat the upper
            for k, (x, ln, m) in enumerate([(0, .75, 55), (1, .75, 55), (3, 1.6, 56), (8, .75, 73), (9, .75, 73), (11, 1.6, 74)]):
                kind, d = ("human", "cat")[k // 3], s.dur(b, x, ln)
                s.add("vox" if k < 3 else "voxcat", voice(kind, m, d, (1.0, .85, 1.0)[k % 3], seed=b + k), s.t(b, x), pan=(-.35, .35)[k // 3])
                s.note("voice", s.t(b, x), m, d, 1.0)
            s.cue(s.t(b, 0), "VOICE", "human sings the lower pair, cat the upper", 1)
        elif drop and b < 7:
            pair = [(5, "human", -.55), (13, "cat", .55)] if b % 2 == 0 else [(5, "cat", .55), (13, "human", -.55)]
            for x, kind, p in pair:
                s.add("vox" if kind == "human" else "voxcat", voice(kind, 62, s.dur(b, x, .95), 1.0, seed=b), s.t(b, x), pan=p)
                s.note("voice", s.t(b, x), 62, s.dur(b, x, .95), 1.0)
                s.cue(s.t(b, x), "VOICE", kind, 1)
        # breath: in through the bar line, every second bar
        if b in (0, 3, 5):
            y = breath(b, s.dur(b, 12, 4), .8)
            s.add("breath", y if b % 2 else y[:, ::-1], s.t(b + 1, 0) - len(y) / SR)
    # ---------------------------------------------------- bar 2 beat 4: the voice changes owner, then the drop
    t2, d2 = s.t(1, 12), s.dur(1, 12, 3.7)
    s.add("voxlead", changeling(62, d2, glide=[(0, 62), (d2 * .55, 62), (d2, 67)]), t2)
    s.note("voice", t2, 62, d2, 1.0)
    y = breath(1, s.dur(1, 11, 5), 1.0)
    s.add("breath", y, s.t(2, 0) - len(y) / SR)
    for k, x in enumerate((12, 13, 14, 15)):
        s.add("clap", I.snare_layer((.35, .45, .6, .8)[k], idx=k, length=.12, hp=300), s.t(1, x))
    td = s.t(2, 0)
    s.add("boom", I.sub_boom(1.0, f0=120, f1=49, sweep=.16, decay=.20, length=.6), td)
    s.add("crash", I.crash(.9, 0, length=1.3), td)
    s.add("crash", I.crash(.6, 1, length=.9), s.t(4, 0))
    s.add("crash", I.crash(.7, 0, length=.9), s.t(6, 0))
    s.cue(td, "DROP", "rolling bass, claps, both voices", 3)
    # ---------------------------------------------------- bar 8: the phrase hangs, one long call, final hit
    t8, end = s.t(7, 8), s.t(8, 0)
    d8 = s.dur(7, 8, 7.6)
    s.add("voxlead", changeling(62, d8, glide=[(0, 62), (d8 * .60, 62), (d8 * .72, 63), (d8, 62)], at=.42, width=.20), t8)
    s.note("voice", t8, 62, d8, 1.0)
    y = breath(0, s.dur(7, 10, 6), 1.0)
    s.add("breath", y, end - len(y) / SR)
    s.cue(t8, "STOP", "human into cat, one breath", 3)
    s.add("kick", Z.kick_l(1.0, idx=99, frame=.16, **KICK), end)
    s.kicks.append(end)
    sub, mid = B.bass_stalk(31, .5, 1.0, cut=1.0)
    s.add("sub", sub, end); s.add("bass", mid, end)
    s.note("bass", end, 31, .5, 1.0)
    for m in (67, 74, 79):                                    # the last note has arrived
        s.add("stare", B.stare(m, .16, .9), end)
        s.add("piano", B.piano(m, .5, .9), end, pan=.12)
        s.note("hook", end, m, .16, .9)
    s.add("stab", B.stab((55, 58, 62), .2, 1.0, wide=16), end)
    s.add("clap", I.clap(1.0, idx=98, synth=.75, real=.8, tail=.1), end)
    s.add("crash", I.crash(.7, 1, length=.7), end)
    B.level(s, crest={"kick": 15, "clap": 15, "sub": 9, "bass": 11, "stare": 13, "piano": 13, "voxlead": 11, "vox": 12, "voxcat": 12, "metal": 16})
    return s


VOX = dict(hp=220, eq=((3000, .9, 1.5), (350, 1.0, -1.5)))
MIX = {
    "kick": dict(g=2.7, hp=30, eq=((60, 1.0, 1.0), (300, 1.1, -3.0), (4200, 1.0, 2.0))),
    "sub": dict(g=1.7, sc=8.0, rel=.055, hp=30, lp=170),
    "bass": dict(g=-3.3, sc=4.5, rel=.06, hp=90, eq=((900, 1.0, 1.5), (260, 1.0, -2.0)), chorus=.10),
    "stare": dict(g=-3.0, plate=-19, dly=-17, hp=260, lp=8500, chorus=.12, eq=((2400, .9, 1.5), (590, 1.0, -2.0))),
    "stare_lo": dict(g=-8.0, room=-16, hp=180, lp=6000, chorus=.35),
    "piano": dict(g=-6.5, room=-14, dly=-20, hp=240, lp=9000),
    "spic": dict(g=-9.5, room=-13, hp=260, lp=9000),
    "glint": dict(g=-14.0, plate=-14, dly=-16, hp=900, lp=9500),
    "vox": dict(g=-6.0, plate=-12, dly=-16, hp=200, eq=((1300, .7, 5.0), (2900, .8, 5.0), (320, .9, -3.0))),
    "voxcat": dict(g=-7.5, plate=-12, dly=-16, **VOX),
    "voxlead": dict(g=-3.5, plate=-10, dly=-18, **VOX),
    "breath": dict(g=-13.0, hall=-16, hp=600, lp=8000),
    "stab": dict(g=-10.0, plate=-16, hp=200, lp=6000, sc=4.0, rel=.10),
    "gaze": dict(g=-14.0, hp=180, lp=2600, sc=10.0, rel=.18),
    "clap": dict(g=-5.0, room=-16, plate=-19, hp=220),
    "hat": dict(g=-13.5, hp=6000, lp=12500),
    "ohat": dict(g=-12.5, hp=5000, lp=12000),
    "shaker": dict(g=-15.0, hp=3500, lp=11500),
    "wood": dict(g=-7.5, room=-14, dly=-24, hp=160),
    "metal": dict(g=-11.5, room=-14, dly=-20, hp=500, lp=7500),
    "stare_hi": dict(g=-11.0, plate=-16, dly=-18, hp=500, lp=9000),
    "ride": dict(g=-17.0, hp=3000, lp=11000),
    "crash": dict(g=-15.0, hall=-18, lp=10500),
    "boom": dict(g=-6.0),
}
DELAY = .75 * 60 / BPM
