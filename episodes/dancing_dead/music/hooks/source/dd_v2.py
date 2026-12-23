"""V2 - THE DEAD ARE DANCING. 132 BPM, A major that is not quite well, swing .53. Afro-house with a fixed smile.

THE SMILE (thumb piano + highlife guitar) is the taunt every child on earth can sing, sol mi la sol MI, bent onto a clave
(steps 0 3 6 8 10), and its last note comes out wrong:
    E . . C# . . F# . E . C~ . | EH! . EH! .          mi is C sharp. They sing C.
Everybody knows how the phrase ends, so everybody feels it slip. The band agrees with the wrong note: the floor drops from
A major to F7 under it, then D major to Bb7. Only major chords, everybody smiling.
THE BASS climbs the stairs and tiptoes back down, never on a kick: A A C# E | F F E Eb | D D F# A | Bb Bb A G# |
Bars 7-8: the smile sticks. The five notes loop, unchanged, every THREE beats while the floor keeps moving under them
(A, F, F#m, F, E7), and the final hit is the wrong note."""
import os
from dd_play import *

BPM = 132; DELAY = 60 / BPM * .75
HOOKS = {
    "a": ("0:2:E5:v=1.05 2:1:F#5:v=.9 3:3:A5:v=1.05 6:2.9:C#6:v=1.2 9:2.8:C6:v=1.1", "0:2:A4:v=1.05 2:1:B4:v=.9 3:3:D5:v=1.05 6:2.9:F#5:v=1.2 9:2.8:F5:v=1.1"),
    "b": ("0:3:E5:v=1.1 3:3:C#5:v=.95 6:2:F#5:v=1.15 8:2:E5:v=1. 10:2.8:C5:v=1.1", "0:3:A5:v=1.1 3:3:F#5:v=.95 6:2:B5:v=1.15 8:2:A5:v=1. 10:2.8:F5:v=1.1"),
    "c": ("0:1:C#5:v=1. 1:2:E5:v=1.05 3:3:A5:v=1.1 6:3:G#5:v=1.1 9:2.8:F5:v=1.15", "0:1:F#4:v=1. 1:2:A4:v=1.05 3:3:D5:v=1.1 6:3:C#5:v=1.1 9:2.8:Bb4:v=1.15"),
}
Q, R = HOOKS[os.environ.get("DD_HOOK2", "b")]
BA = "2:.95:A1 3:1:A1:v=.88 5:.9:C#2:v=.9 6:1.75:E2 10:.95:F2 11:.95:F2:v=.88 13:.9:E2:v=.88 14:1.7:Eb2"
BD = "2:.95:D2 3:1:D2:v=.88 5:.9:F#2:v=.9 6:1.75:A2 10:.95:Bb2 11:.95:Bb2:v=.88 13:.9:A2:v=.88 14:1.7:G#2"; BDX = BD.replace("14:1.7:G#2", "14:.9:G#2 15:.8:G#1:v=.9")
CHA = ["C#4 E4 A4", "C4 Eb4 A4"]; CHD = ["D4 F#4 A4", "D4 F4 G#4"]
VA = "F3 A3 C4"; VD = "F3 Bb3 D4"


def droop(spec, on=True):
    """the slipped note keeps sinking a little while it rings"""
    return spec + (":dr=.35" if on else "")


def lead(s, b, spec, vel=1., off=0, both=True, log="lead", sag=True):
    if off: spec = " ".join(":".join([f"{float(p[0]) + off:g}"] + p[1:]) for p in (t.split(":") for t in spec.split()))
    mel(s, b, droop(spec, sag), I.kalimba, "lead", .95 * vel, pan=-.06, log=log, hum=2.5)
    mel(s, b, droop(spec, sag), lambda m, d, v, idx=0, **k: I.guitar(m, min(d, .24), v, idx, mute=.35, **{a: x for a, x in k.items() if a == "bend"}), "lead_gt", .9 * vel, pan=.12, hum=3)
    spark(s, b, droop(spec, sag))
    if both: mel(s, b, spec, lambda m, d, v, idx=0, **k: I.pizz(m, min(d, .2), v, idx), "lead_pz", .9 * vel, pan=-.30, hum=4)


def spark(s, b, spec):
    """the same tine an octave up, very light: the glint in the eye"""
    mel(s, b, spec, lambda m, d, v, idx=0, **k: I.kalimba(m, min(d, .3), v, idx, bend=k.get("bend")), "lead_oct", .85, tr=12, pan=.20, hum=3)


def build():
    s = Song("DANCING_DEAD_V2_THE_DEAD_ARE_DANCING", "THE DEAD ARE DANCING", BPM, swing=.53, key="A major / A minor")
    al = lambda b, st, l, c, v, i, tk="vox_eh", **k: (s.add(tk, I.men(ch(c), s.dur(b, st, l) * .92, v, i, **k), s.t(b, st) - .006), [s.midi(tk, s.t(b, st), m, s.dur(b, st, l), v) for m in ch(c)], s.note("crowd", s.t(b, st), ch(c)[-1], s.dur(b, st, l), v))
    for b in range(8):
        odd = b % 2; stuck = b >= 6; full = b >= 2; big = b >= 4; end = {1: 12, 5: 14}.get(b, 16); cut = lambda p, e=end: "".join(x if i < e else "." for i, x in enumerate(p))
        ca, cb = (CHD if odd else CHA); 
        if not stuck: s.chord(b, 0, "D" if odd else "A"); s.chord(b, 10, "Bb7" if odd else "F7")
        # --- the smile
        if not stuck:
            hush = b == 5; cutn = lambda z: " ".join(z.split()[:-1]) if hush else z                       # bar 6: the band leaves the last note out ...
            lead(s, b, cutn(R if odd else Q), sag=not hush)
            if hush: al(5, 10, 1.8, "F3", 1.75, 44, n=8, vowel="eh", fall=.35); al(5, 10, 1.8, "Bb2", .6, 45, n=3, vowel="eh", fall=.35); s.move(5, 10, "CROWD_SINGS_WRONG_NOTE", strength=3)      # ... and the people sing it. The wrong one
            if big: mel(s, b, cutn({0: "0:3:C#5 3:3:A4 6:2:C#5 8:2:C#5 10:2.8:A4", 1: "0:3:F#5 3:3:D5 6:2:F#5 8:2:F#5 10:2.8:D5"}[odd]), I.kalimba, "lead_th", .85, pan=.42, hum=4)      # everybody smiles in thirds
        # --- the bass
        if not stuck:
            z = (BDX if b in (3, 5) else BD) if odd else BA; e = 12 if b == 1 else 16; bass(s, b, " ".join(t for t in z.split() if float(t.split(":")[0]) < e), I.bass_boing, cut=.8 if not full else 1.)
        # --- floor
        kicks(s, b, [x for x in (0, 4, 8, 12) if x < end], tail=55, bloom=.13, click=.26, knock=.24, sweep=140, length=.34, skin=.2)
        for st, v in grid(cut("....9.......9..." if b != 5 else "....9.......9.7.")): t = s.t(b, st); s.add("clap", I.claps(v, s.idx("clap"), n=4 if not big else 7), t + .001); s.midi("clap", t, 39, .08, v); [(s.add("snap", I.crowd("snap", v, s.idx("snap"), n=5), t), s.midi("snap", t, 39, .05, v)) for _ in "x" if st == 4]
        # --- hands: conga tumbao, two bobobo drums in question and answer, a slit log that doubles the smile's rhythm
        if full: hits(s, b, "conga", "tumba", cut("......7.......89" if not odd else "...6..7......8.9"), 1., pan=-.26, late=6); hits(s, b, "conga", "quinto", cut("..5....6..5....."), .8, pan=-.32, late=5)
        hits(s, b, "bob", "bob_hi", cut("..7..7.....8..7." if not odd else "..7..7...8.8...."), 1., pan=.34, late=5)
        if full and not stuck: hits(s, b, "log", "log_lo", cut("9..7..8.7.8....."), 1., pan=.16, late=2, pitch=.0 if not odd else -5.); hits(s, b, "log", "log_hi", cut(".............7.6"), .9, pan=-.16, late=2, pitch=-1.)
        for st, v in grid(cut("6386538663865386" if not full else "6396539663965396")): hits(s, b, "shk", "egg" if st % 4 != 2 else "shekere", f"{int(st)}:{v * (.8 if st % 4 == 2 else 1):.2f}", 1., pan=.40, late=-2, hum=1.5)
        if full: hits(s, b, "hat", "hat_o", cut("..8...8...8...8."), 1., pan=-.12, length=.075, hum=1.5)
        if big: hits(s, b, "body", lambda v, i: I.crowd("thigh", v, i, n=3), cut(".6.6..6..6.6..6." if not odd else ".6.6..6..66.666."), 1.); hits(s, b, "clave", "clave", cut("9..9..9...9.9..."), .9, pan=-.55, pitch=-2)
        # --- the highlife skank, all smiles
        if full and not stuck: [(s.add("comp", I.chika(ch(c), v, s.idx("chika"), up=st % 8 == 6), s.t(b, st) + s.j(3), pan=-.44), [s.midi("comp", s.t(b, st), m, .07, v) for m in ch(c)]) for st, c, v in ((2, ca, .9), (4.98, ca, .5), (6, ca, .8), (10, cb, .9), (14, cb, .85)) if st < end and not (b == 5 and st == 10)]
        # --- they answer: EH! EH!
        if not stuck and b != 1: al(b, 12, 1.4, VD if odd else VA, .95, b * 2, n=4, vowel="eh", fall=.8); al(b, 14, 1.6, VD if odd else VA, 1.05, b * 2 + 1, n=5, vowel="eh", fall=1.6)
        # --- the other melody: a semitone creeping up and down behind everybody's back
        if full and not stuck: [(s.add("ghost", I.ghost(nn(m), s.dur(b, st, L) * .96, v, b * 2 + (st > 0), glide=nn(g), glide_t=.16), s.t(b, st) - .01, pan=.0), s.midi("ghost", s.t(b, st), nn(m), s.dur(b, st, L), v), s.note("ghost", s.t(b, st), nn(m), s.dur(b, st, L), v)) for st, L, m, g, v in (((0, 10, "E6", "F6", .9), (10, 6, "F6", "E6", 1.)) if not odd else ((0, 10, "F#6", "F6", .9), (10, 6, "F6", "F#6", 1.)))]
    # bar 2, last beat: the band freezes; only the people go on, then everything drops in on the title
    al(1, 12, 1.4, VD, 1., 21, n=6, vowel="eh", fall=.6); al(1, 14, 1.7, VD, 1.15, 22, n=7, vowel="eh", fall=1.8); [s.add("clap", I.claps(v, 50 + i, n=7), s.t(1, st)) for i, (st, v) in enumerate(((12, .9), (13, .5), (14, 1.)))]; s.add("snap", I.crowd("snap", .9, 60, n=6), s.t(1, 15)); bass(s, 1, "15:.9:G#2:v=1.05:gl=D3", I.bass_boing)
    # bars 7-8: the smile is stuck. The same five notes every three beats; only the floor moves
    lead(s, 6, "0:3:E5:v=1.1 3:3:C#5:v=.95 6:2:F#5:v=1.15 8:2:E5:v=1. 10:1.9:C5:v=1.15", 1.05); lead(s, 6, "0:3:E5:v=1.12 3:3:C#5:v=.95 6:2:F#5:v=1.15 8:2:E5:v=1. 10:1.9:C5:v=1.18", 1.05, 12); lead(s, 6, "0:3:E5:v=1.15 3:3:C#5:v=1. 6:1.9:F#5:v=1.25", 1.05, 24)
    mel(s, 6, "0:3:C#5 3:3:A4 6:2:C#5 8:2:C#5 10:1.9:A4 12:3:C#5 15:3:A4 18:2:C#5 20:2:C#5 22:1.9:A4 24:3:B4 27:3:G#4 30:1.9:D5", I.kalimba, "lead_th", .85, pan=.42, hum=4)
    bass(s, 6, "2:.95:A1 3:1:A1:v=.88 5:.9:C#2:v=.9 6:1.75:E2 10:.95:F2 11:.95:F2:v=.88 14:.95:F#2 15:.95:F#2:v=.88 17:.9:A2:v=.9 18:1.75:C#3 22:.95:F2 23:.95:F2:v=.88 26:.95:E2 27:.95:E2:v=.9 29:.9:G#2 30:.9:B2 31:.8:E3:v=.9", I.bass_boing)
    for st, c in ((0, "A"), (10, "F7"), (12, "F#m"), (22, "F7"), (24, "E7")): s.chord(6, st, c)
    for st, m, L, g in ((0, "E6", 10, "F6"), (10, "F6", 2, "E6"), (12, "F#6", 10, "F6"), (22, "F6", 2, "F#6"), (24, "G#6", 8, "F6")): s.add("ghost", I.ghost(nn(m), s.dur(6, st, L) * .97, 1.05, 70 + st, glide=nn(g), glide_t=.14), s.t(6, st) - .01); s.midi("ghost", s.t(6, st), nn(m), s.dur(6, st, L), .8); s.note("ghost", s.t(6, st), nn(m), s.dur(6, st, L), .8)
    for st, c in ((2, "C#4 E4 A4"), (6, "C#4 E4 A4"), (10, "C4 Eb4 A4"), (14, "C#4 F#4 A4"), (18, "C#4 F#4 A4"), (22, "C4 Eb4 A4"), (26, "E4 G#4 D5"), (30, "E4 G#4 D5")): s.add("comp", I.chika(ch(c), .9, s.idx("chika")), s.t(6, st) + s.j(3), pan=-.44); [s.midi("comp", s.t(6, st), m, .07, .9) for m in ch(c)]
    for st in (10, 22): al(6, st, 1.8, "A3 C4", 1.4, 30 + st, n=6, vowel="eh", fall=1.2); s.move(6, st, "WRONG_NOTE_EH", strength=3)
    for st in (0, 3, 6, 8, 10, 12, 15, 18, 20, 22, 24, 27, 30): s.add("log", S.drum("log_lo", .95 if st % 12 == 0 else .75, idx=s.idx("log3")), s.t(6, st) + .002, pan=.16); s.midi("log", s.t(6, st), 77, .08, .8)
    for st in (0, 12, 24): s.move(6, st, "STUCK_LOOP", strength=2)
    # impacts
    s.add("stomp", I.crowd("stomp", 1., 11, n=7), 0.); s.add("clap", I.claps(.40, 98, n=6), 0.); s.add("boom", I.boom(.55, 55, decay=.16), 0.)
    ro = lambda c: sum(np.pad(I.kalimba(m, .5, .9, 3), (0, 40000))[:52000] for m in ch(c)); swell(s, 2, 0, ro("E5 A5 C#6"), s.beat * 1.05, "fx", .9); swell(s, 6, 0, ro("E5 A5 C6"), s.beat * 1.5, "fx", .8)
    for b, v in ((2, 1.), (4, .65), (6, .85)): s.add("boom", I.boom(v, 55, decay=.24), s.t(b)); s.add("crash", S.drum("crash", .9, idx=b) * v, s.t(b)); s.add("stomp", I.crowd("stomp", 1. * v, b, n=7), s.t(b)); s.cue(s.t(b), "IMPACT", {2: "TITLE: THE DANCING DEAD", 4: "smiles in thirds", 6: "the smile sticks"}[b], 3 if b == 2 else 2)
    hits(s, 5, "body", lambda v, i: I.crowd("thigh", v, i, n=4), "14:.7 14.5:.8 15:.9 15.5:1", 1.)
    # final hit: on the wrong note
    t = s.final_t = s.t(8); kicks(s, 8, (0,), 1.05, tail=55, bloom=.24, skin=.3); bass(s, 8, "0:4:A1", I.bass_boing); s.add("boom", I.boom(1.1, 55), t); s.add("crash", S.drum("crash", .9, idx=1), t); s.add("clap", I.claps(1., 99, n=8), t); s.add("stomp", I.crowd("stomp", 1.1, 99, n=8), t)
    for i, m in enumerate(ch("A4 E5 C5 C6")): s.add("lead", I.kalimba(m, .6, {72: 1.2, 84: 1.0}.get(m, .8), 7, bend=[(0, 0), (.18, 0), (.5, -.35)] if m in (72, 84) else None), t + .004 * i); s.midi("lead", t, m, .5, .9)
    s.add("lead_gt", I.guitar(nn("C5"), .5, 1.1, 9, bend=[(0, 0), (.18, 0), (.5, -.35)]), t); s.add("lead_gt", I.guitar(nn("C6"), .5, .9, 9, bend=[(0, 0), (.18, 0), (.5, -.35)]), t); s.note("lead", t, nn("C5"), .5, 1.2); s.chord(8, 0, "Am"); al(8, 0, 3, "A2 E3 C4", 1.1, 90, n=5, vowel="eh", fall=2.); s.add("ghost", I.ghost(nn("C6"), .45, 1., 90, glide=nn("C#6"), glide_t=.25), t)
    for b, n, d in ((0, "HOOK", "the smile, bass on the stairs, snaps"), (1, "FREEZE", "last beat: only the people, EH! EH!"), (2, "TITLE", "everything drops in; skank guitar, log, the creeping semitone"), (4, "DANCE", "thirds, thigh slaps, clave; in bar 6 the crowd sings the wrong note for the band"), (6, "STUCK", "three-beat loop on a four-beat floor"), (8, "FINAL", "the hit lands on the wrong note")): s.section(b, n, d)
    for b in range(6): s.move(b, 10, "SMILE_SLIPS", strength=2); s.move(b, 12, "EH", strength=2); s.move(b, 14, "EH", strength=2)
    return s


def TONE(x):
    from dsp import filt
    return filt(filt(filt(x, "peak", 310, .7, -2.2), "peak", 1700, .7, 1.), "highshelf", 11500, .7, -1.)


LEAD = ["lead", "lead_gt"]
RIDE = [(6, 0., .5)]          # (bar, dB before, dB after)
MIX = {
    "kick": dict(g=0), "boom": dict(g=0), "bass": dict(g=0, sc=5, rel=.075), "lead": dict(g=0, hp=240, lp=10500, eq=((2600, .9, 1.), (520, 1., -1.5)), room=-15, plate=-16, dly=-18, sc=1, ld=1.5), "lead_gt": dict(g=0, hp=220, lp=9000, room=-15, plate=-18, sc=1, ld=1.5), "lead_oct": dict(g=0, hp=900, lp=11000, plate=-15, dly=-18, ld=1), "lead_pz": dict(g=0, hp=260, lp=8000, room=-15), "lead_th": dict(g=0, hp=280, lp=9000, plate=-14, sc=1),
    "comp": dict(g=0, hp=240, lp=7500, room=-15, sc=1.5, ld=2), "ghost": dict(g=0, hp=500, lp=8000, hall=-9, plate=-14, sc=3), "clap": dict(g=0, hp=420, lp=9500, room=-14, plate=-18), "snap": dict(g=0, hp=700, lp=10000, room=-13, plate=-18), "conga": dict(g=0, hp=120, room=-16, sc=1.5), "bob": dict(g=0, hp=150, room=-15, sc=1), "log": dict(g=0, hp=130, room=-16, sc=1.5), "body": dict(g=0, hp=350, lp=8500, room=-15), "clave": dict(g=0, hp=700, lp=9000, room=-14, dly=-20),
    "shk": dict(g=0, hp=3000, lp=11000), "hat": dict(g=0, hp=3800, lp=10500), "stomp": dict(g=0, hp=75, room=-14), "fx": dict(g=0, hp=250), "crash": dict(g=0, hp=600, lp=9500, plate=-15), "vox_eh": dict(g=0, hp=140, eq=((250, 1., -2.5), (2400, .8, 2.5)), plate=-14, dly=-19),
}
T = dict(boom=-12, bass=-.6, lead=-4.4, lead_gt=-8.5, lead_oct=-14, lead_pz=-13, lead_th=-13, comp=-12.5, ghost=-18.5, clap=-9, snap=-14, conga=-12.5, bob=-13, log=-14, body=-18.5, clave=-23, shk=-19.5, hat=-18.5, stomp=-15, fx=-18, crash=-22, vox_eh=-8)
