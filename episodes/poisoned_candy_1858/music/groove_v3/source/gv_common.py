"""THE POISONED CANDY, groove pass (V3 -> V3A / V3B / V3C).

What is kept from the approved track: 136 BPM, F minor, the 16th grid and swing, the drop on 3.5294 s, the form and
chords, the music-box tune and its clarinet answers, the sopranos' short "Ah!", the backwards bells, the kick on every
beat and the clap on 2 and 4 (the animation is cut to them), the opening under the narrator and the narration itself.

What the three versions replace: the whole rhythm section (bass, kick voice, percussion) and the instruments around
the tune. Rules taken from the KURU and TETANUS grooves, not their notes:
  - the kick owns the beat, the bass lives in the holes between, with octave pops and short pickups
  - short bass notes: the space after each note is what bounces
  - a new layer every two bars, and a fill that hands the floor to the next two
"""
from candy import *

BPM = 136
C = Clock(BPM, 14, 16, .55)
GAP = .385                    # the last word ends before the drop: the camera dives in that beat

BOX = {
    "a": "0 3 Ab5 | 3 1 C6 .85 | 4 4 F5 | 8 3 G5 | 11 1 Bb5 .9 | 12 4 E5 .95",
    "e": "0 3 Db6 | 3 1 F6 .85 | 4 4 Ab5 | 8 3 Bb5 | 11 1 Db6 .9 | 12 4 G5 .95",
}
ANSWER = {
    "b": "0 3 F5 | 3 1 Ab5 .85 | 4 4 Db5 | 8 3 E5 | 11 1 G5 .9 | 12 4 C5",
    "d": "0 3 Db5 | 3 1 F5 .85 | 4 4 Bb4 | 8 3 C5 | 11 1 E5 .9 | 12 4 F5",
    "f": "0 3 F6 | 3 1 Db6 .85 | 4 4 Bb5 | 8 1 E5 | 9 1 G5 .85 | 10 1 Bb5 .9 | 11 1 Db6 | 12 1 C6 .85 | 13 1 Bb5 .9 | 14 1 G5 .95 | 15 1 E5",
}
FORM = "a b a d a b e f a b a d e f".split()
HARM = {"a": "Fm Fm C7 C7", "b": "Db Db C7 C7", "d": "Bbm Bbm C7 Fm", "e": "Db Db Bbm C7", "f": "Bbm Bbm C7 C7"}
ROOT = {"Fm": 29, "C7": 36, "Db": 37, "Bbm": 34}
CHORD = {"Fm": "Ab3 C4 F4", "C7": "G3 Bb3 E4", "Db": "Ab3 Db4 F4", "Bbm": "Bb3 Db4 F4"}
# third, fifth, seventh above the root, all inside F harmonic/natural minor
DEG = {"Fm": (3, 7, 10), "C7": (4, 7, 10), "Db": (4, 7, 11), "Bbm": (3, 7, 10)}
# the sopranos, exactly where the approved track has them: bar type -> (step, length, notes)
CHOIR = {"a": ((14, 1.5, "E5 G5"),), "b": ((4, 2.2, "F5 Ab5"),), "d": ((12, 3.0, "C5 F5"),), "f": ((8, 1.6, "C5 E5"),)}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def chord(b, s):
    return HARM[FORM[b % len(FORM)]].split()[min(int(s) // 4, 3)]


def root(ch):
    r = ROOT[ch]
    return r + 12 if r < 34 else r


def next_root(b):
    return root(HARM[FORM[(b + 1) % len(FORM)]].split()[0])


def bass_note(b, s, code):
    """code: 'R' root, 'O' octave, '3' '5' '7' chord degrees, 'A' a semitone approach into the next bar's root"""
    ch = chord(b, s)
    r = root(ch)
    if code == "R":
        return r
    if code == "O":
        return r + 12
    if code == "A":
        q = next_root(b)
        return q + 1 if q <= r else q - 1
    third, fifth, sev = DEG[ch]
    return r + {"3": third, "5": fifth, "7": sev}[code]


def play_bass(B, b, riff, layers, gate=.88):
    """riff: (step, length in 16ths, code, velocity). layers: (bus, fn(midi, dur, vel) -> signal, octave shift, gain)"""
    for s, l, code, v in riff:
        m = bass_note(b, s, code)
        t = C.t(b, s)
        d = C.d(b, s, l) * gate
        for bus, fn, oct_, g in layers:
            B.add(bus, fn(m + oct_, d, v * g), t)
        B.note("bass", t, m, d, v)


def melody(B, b, box_inst, ans_inst, box_tx=None):
    """the tune: the box asks, the other voice answers. box_inst / ans_inst: fn(B, e, i, b)"""
    f = FORM[b]
    ask = f in BOX
    tx = box_tx.get(b) if box_tx else None
    tx = tx or (BOX[f] if ask else ANSWER[f])
    for i, e in enumerate(line(C, b, tx)):
        e = dict(e, t=e["t"] + float(rng("hum3", b, i).normal(0, .003)), v=e["v"] * float(rng("vel3", b, i).uniform(.93, 1.05)))
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
        (box_inst if ask else ans_inst)(B, e, i, b)


def choir(B, b):
    for s, l, ms in CHOIR.get(FORM[b], ()):
        B.add("choir", choir_ah([nn(x) for x in ms.split()], C.d(b, s, l), 1., b + s + 7), C.t(b, s) - .020)
        B.hit("choir", C.t(b, s))


def bells_and_drop(B):
    for bar, m in ((2, "G4"), (5, "G4"), (8, "G4"), (11, "G4")):
        L = C.beat * 1.5
        B.add("revbell", rev_bell(nn(m), L, 1., bar + 2), C.t(bar, 0) - L)
    B.add("impact", boom(44., .65, 1.), C.t(0))
    B.add("impact", crash(.32, 5, .36, 2), C.t(0))
    for j, x in enumerate(("F5", "Ab5", "C6")):
        B.add("psalt", psaltery(nn(x), 1., j, .5), C.t(0) + .012 * j)


def opening(B, pulse):
    """the approved opening, note for note (box, psaltery echo, clarinet answer, clock), plus each version's quiet pulse"""
    for e in line(C, -2, BOX["a"]):
        i = int(e["s"])
        B.add("i_mbox", musicbox(e["m"], e["v"], i + 4, .60), e["t"])
        B.add("i_mbox", musicbox(e["m"] - 12, e["v"] * .45, i + 6, .5, 1.4, 0.), e["t"] + .006)
        if i < 12:
            B.add("i_psalt", psaltery(e["m"] - 12, e["v"] * .7, i, .35), e["t"] + C.beat)
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    for i, e in enumerate(line(C, -1, ANSWER["b"])):
        B.add("i_clar", clarinet(e["m"], e["d"] * .8, e["v"], i), e["t"] - .006)
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    for bar, name, low in ((-2, "Fm", ("F2", "C3")), (-1, "Db", ("C#3", "C3"))):
        steps = range(0, 16, 2) if bar == -2 else (0, 2, 4, 6, 8, 10, 12, 13, 14, 15)
        for s in steps:
            B.add("i_tick", st(tick(1. if s % 4 == 0 else .7 + .03 * s, s % 4 == 0, s + 2), -.45 if s % 2 == 0 else .45), C.t(bar, s))
        for s, x in zip((0, 8), low):
            B.add("i_pizz", pizz(nn(x), 1., s, .0, 0.), C.t(bar, s))
        for s in (4, 12):
            for j, x in enumerate(CHORD[name if s == 4 else "C7"].split()):
                B.add("i_pizz", st(harp_pluck(nn(x), .6, s + j, .4).mean(1), (-.6, 0., .6)[j]), C.t(bar, s) + .006 * j)
    pulse(B)


# the faders every version shares (the opening, the tune's room, the bells)
BASE = {
    "_": dict(t60=1.2),
    "choir": dict(l=-18.0, hp=420, soft=10, wide=2.5, eq=(("peak", 2800, .9, 2.), ("highshelf", 8000, .7, -3.)), hall=-9, echo=-18),
    "revbell": dict(l=-23.0, hp=300, hall=-12),
    "impact": dict(l=-21.5, soft=8, hp=30),
    "i_mbox": dict(l=-19.5, hp=360, soft=10, eq=(("peak", 1800, .8, -3.), ("highshelf", 7500, .7, -2.)), hall=-11, echo=-19, room=-16),
    "i_psalt": dict(l=-23.0, hp=250, hall=-12),
    "i_clar": dict(l=-20.0, hp=220, soft=10, hall=-14, echo=-20),
    "i_pizz": dict(l=-21.0, hp=110, hall=-13, room=-15),
    "i_tick": dict(l=-27.0, hp=900, room=-16),
}
