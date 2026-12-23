"""V1 - LULLABY GONE WRONG. 124 BPM, C minor (harmonic, with a flat second), swing .54. Creepy pediatric disco.

THE TUNE is a cradle that rocks down, up, and then stops on the wrong note:
    Cm  G . . Eb . . G . C' . . B - - - -   |  Fm | G7   F . . Ab . . F . G - - -  [sprout]
B natural held over C minor is the nursery with the light left off. A music box plays it from the first sample.
THE SPROUT: at the end of every line a quick run grows out of the last note (4, 4, 8 notes). In bars 7-8 the hairs are everywhere: a toy
piano plucks short neighbours around every note of the tune, which box, synth and violins still play plainly.
THE FLOOR: octave disco bass, open hats on the '&', a baby's rattle for a shaker, patty-cake claps.
Bar 2, beat 4: everybody stops and somebody winds the box up."""
from wm_play import *

BPM = 124; DELAY = 60 / BPM * .75
A1 = "0:2.9:G5:v=1.05 3:2.9:Eb5:v=.9 6:1.9:G5 8:2.9:C6:v=1.12 11:4.6:B5:v=1.12"
A2 = "0:2.9:F5:v=1.02 3:2.9:Ab5:v=1.05 6:1.9:F5:v=.95 8:4:G5:v=1.12"
B1 = "0:2.9:Ab5:v=1.05 3:2.9:Eb5:v=.9 6:1.9:Ab5 8:2.9:Eb6:v=1.15 11:2.9:D6:v=1.05 14:1.9:C6:v=.95"
B2 = "0:2.9:Db6:v=1.12 3:2.9:Ab5:v=.9 6:1.9:Db6 8:2.9:D6:v=1.15 11:3.4:B5:v=1.05"
SPROUT = "12:.95:B5:v=.72 13:.95:D6:v=.80 14:.95:F6:v=.9 15:.95:F#6:v=1."
SPROUT8 = "12:.5:B5:v=.62 12.5:.5:C6:v=.66 13:.5:D6:v=.72 13.5:.5:Eb6:v=.76 14:.5:F6:v=.82 14.5:.5:F#6:v=.88 15:.5:G6:v=.94 15.5:.5:B6:v=1."
HAIR7 = "1:.6:F#5:v=.8 2:.6:G5:v=.7 9:.6:B5:v=.85 10:.6:C6:v=.72 12:.6:A#5:v=.8 13:.6:B5:v=.72 14:.6:D6:v=.9 15:.6:F#6:v=1."
HAIR8 = "1:.6:E5:v=.8 2:.6:F5:v=.7 9:.6:F#5:v=.85 10:.6:G5:v=.72 11:.6:B5:v=.8 12:.6:D6:v=.86 13:.6:F6:v=.92 14:.6:G6:v=.98 15:.6:B6:v=1.05"


def oct_(lo, hi, last=None):
    """half a bar of the plainest octave disco there is: low on the beat (under the kick), high on the '&', and a step into the next chord"""
    return [(0, 1.5, lo, .55), (2, 1.75, hi, 1.), (4, 1.5, lo, .55), (6, 1.75 if not last else .95, hi, 1.)] + ([(7, .85, last, .92)] if last else [])


LINES = {0: (("C2", "C3", None), ("C2", "C3", "G1")), 1: (("F1", "F2", "F#1"), ("G1", "G2", "B1")), 3: (("F1", "F2", "F#1"), ("G1", "G2", "G1")), 4: (("Ab1", "Ab2", None), ("Ab1", "Ab2", "C2")), 5: (("Db2", "Db3", "Ab1"), ("G1", "G2", "B1"))}
CH = {"Cm": "C4 Eb4 G4", "Ab": "Eb4 Ab4 C5", "G7": "F4 B4 D5", "Fm": "F4 Ab4 C5", "Db": "F4 Ab4 Db5"}
PAD = {"Cm": "G3 C4 Eb4", "Ab": "Ab3 C4 Eb4", "G7": "F3 B3 D4", "Fm": "Ab3 C4 F4", "Db": "Ab3 Db4 F4"}
STR = {"Cm": "Eb5 G5", "Ab": "C5 Ab5", "G7": "D5 F5", "Fm": "C5 F5", "Db": "F5 Ab5"}
PLAN = [("Cm", "Cm"), ("Fm", "G7"), ("Cm", "Cm"), ("Fm", "G7"), ("Ab", "Ab"), ("Db", "G7"), ("Cm", "Cm"), ("Fm", "G7")]
NAME = {"Cm": "Cm", "Ab": "Ab", "G7": "G7b9", "Fm": "Fm", "Db": "Db"}


def build():
    s = Song("WEREWOLF_V1_LULLABY_GONE_WRONG", "LULLABY GONE WRONG", BPM, swing=.54, key="C minor (harmonic, flat second)", length=17.0)
    for b in range(8):
        full = b >= 2; big = b >= 6; mid = b >= 4; end = 12 if b == 1 else 16; cut = lambda p: "".join(c if i < end else "." for i, c in enumerate(p)); key = b if b in (3, 4, 5) else b % 2
        a, z = PLAN[b]; s.chord(b, 0, NAME[a]); [s.chord(b, 8, NAME[z]) for _ in "x" if z != a]
        # --- the tune: the box carries it all the way; the synth hums an octave below from the title on
        tune = {0: A1, 1: A2, 2: A1, 3: A2, 4: B1, 5: B2, 6: A1, 7: A2}[b]; 
        mel(s, b, tune, I.musicbox, "lead", .95, pan=-.05, log="lead", hum=2.)
        if full: mel(s, b, tune, I.softlead, "lead_sy", .95, tr=-12, pan=.04, hum=2., log="tune"); mel(s, b, tune, lambda m, d, v, idx=0, **k: I.pizz(m, min(d, .18), v, idx), "lead_pz", .9, tr=-12, pan=-.22, hum=3.)
        if big: mel(s, b, tune, lambda m, d, v, idx=0, **k: I.disco_str(m, d, v, idx, attack=.02), "lead_st", .95, pan=.15, hum=3.)
        if big: h = {6: HAIR7, 7: HAIR8}[b]; mel(s, b, h, I.toypiano, "sprout", .95, pan=.34, log="sprout", hum=1.5); mel(s, b, h, lambda m, d, v, idx=0, **k: I.pizz(m, .09, v, idx), "sprout_pz", .9, pan=-.38, hum=1.5)
        if b == 3: mel(s, b, SPROUT, I.toypiano, "sprout", .95, pan=.30, log="sprout", hum=1.5)
        if b == 5: mel(s, b, SPROUT8, I.toypiano, "sprout", .95, pan=.30, log="sprout", hum=1.); mel(s, b, SPROUT8, lambda m, d, v, idx=0, **k: I.pizz(m, .09, v, idx), "sprout_pz", .9, pan=-.30, hum=1.)
        # --- the floor
        kicks(s, b, [x for x in (0, 4, 8, 12) if x < end], tail=49, bloom=.17, click=.20, knock=.18, sweep=135, length=.40)
        for h, (lo, hi, last) in enumerate(LINES[key]):
            for st, l, n, v in oct_(lo, hi, last):
                if h * 8 + st < end: bass(s, b, f"{h * 8 + st}:{l}:{n}:v={v}", I.bass_cradle, cut=.8 if not full else 1.)
        for st, v in grid(cut("....9.......9...")): t = s.t(b, st); s.add("clap", I.claps(v * (1 if full else .8), s.idx("clap"), n=6 if full else 4), t + .001); s.midi("clap", t, 39, .08, v)
        if full: hits(s, b, "snare", "snare", cut("....9.......9..."), .9, hum=1., length=.16)
        hits(s, b, "hat", "hh_o", cut("..8...8...8...8."), 1. if full else .75, pan=-.10, length=.17, decay=.09, hum=1.5)
        if full: hits(s, b, "hatc", "hh_c", cut("63.663.663.663.6"), .9, pan=.16, hum=1.5)
        for st, v in grid(cut("5.7657.76.7657.7" if not b % 2 else "5.7657.765765777")): hits(s, b, "rattle", I.rattle, f"{int(st)}:{v:.2f}", 1., pan=-.42 if int(st) % 4 < 2 else -.30, late=-2, hum=1.5)
        hits(s, b, "patty", lambda v, i: S.drum("clapw", v, idx=i, pitch=3.), cut("..........7.6..." if not b % 2 else "..........7.67.6")[:16], 1., pan=.40, hum=3.)                       # patty-cake: small hands
        # --- chords: short toy-organ stabs on every '&', warm pad
        for st, l, c in ((2, 1.1, a), (6, 1.1, a), (10, 1.1, z), (14, 1.1, z)):
            if st < end: v = .9 if full else .7; y = I.epstab(ch(CH[c]), s.dur(b, st, l), v, s.idx("ep")); s.add("comp", y, s.t(b, st) + s.j(2.5), pan=.34); [s.midi("comp", s.t(b, st), m, s.dur(b, st, l), v) for m in ch(CH[c])]
        for st, c in ((0, a), (8, z)): d = s.dur(b, st, 8 if st + 8 <= end else 4) * .96; ms = ch(PAD[c]); s.add("pad", I.warmpad(ms, d, .9 if full else .75, cutoff=760 if not mid else 1050), s.t(b, st)); [s.midi("pad", s.t(b, st), m, d, .6) for m in ms]
        if mid: [(s.add("str", I.disco_str(ch(STR[c]), s.dur(b, st, 8) * .95, .9, b * 2 + (st > 0), attack=.07), s.t(b, st), pan=-.18), [s.midi("str", s.t(b, st), m, s.dur(b, st, 8) * .95, .6) for m in ch(STR[c])]) for st, c in ((0, a), (8, z))]
        # --- the thing by the cot
        if full and not big: G = {2: ("G6", "F#6"), 3: ("Ab6", "G6"), 4: ("G6", "Ab6"), 5: ("Ab6", "F6")}[b]; [(s.add("ghost", I.ghost(nn(m), s.dur(b, st, 8) * .97, .95, b * 2 + (st > 0), glide=nn(g), glide_t=.18), s.t(b, st) - .01), s.midi("ghost", s.t(b, st), nn(m), s.dur(b, st, 8), .7)) for st, m, g in ((0, G[0], G[1]), (8, {2: "F#6", 3: "F6", 4: "Ab6", 5: "F6"}[b], G[0]))]
    # bar 2, beat 4: the band stops, the key turns, a sprout, and everything drops in
    t = s.t(1, 12); s.add("key", I.windkey(s.beat * .80, 1., 3, teeth=8), t); s.midi("key", t, 75, .3, .8); mel(s, 1, SPROUT, I.musicbox, "lead", .9, pan=-.05, log="lead", hum=1.); s.move(1, 12, "STOP_WIND_UP", strength=3); s.move(1, 12, "SPROUT", strength=2)
    ro = sum(np.pad(I.musicbox(m, .5, .9, 3), (0, 48000))[:52000] for m in ch("G5 C6 Eb6")); swell(s, 2, 0, ro, s.beat * .95, "fx", .9); swell(s, 6, 0, ro, s.beat * 1.4, "fx", .8)
    [s.add("fill", I.syndrum(.75 + .06 * i, f0=430 - 55 * i, f1=165 - 16 * i, seed=i), s.t(5, st), pan=-.4 + .27 * i) for i, st in enumerate((12, 13, 14, 15))]; [s.midi("fill", s.t(5, st), 47 - i, .1, .8) for i, st in enumerate((12, 13, 14, 15))]
    for b, k, st in ((3, "SPROUT", 12), (5, "SPROUT", 12), (6, "OVERGROWN", 0), (7, "OVERGROWN", 0)): s.move(b, st, k, strength=3 if b >= 5 else 2)
    for b, v in ((2, 1.), (4, .5), (6, .9)): s.add("boom", I.boom(v, 49, decay=.24), s.t(b)); s.add("crash", S.drum("crash2", .9, idx=b) * v, s.t(b)); s.cue(s.t(b), "IMPACT", {2: "MAIN GROOVE: synth, strings, full bass", 4: "tune climbs", 6: "the box is overgrown"}[b], 3 if b != 4 else 1)
    s.add("str", I.disco_str(ch("G5 C6 Eb6"), .30, 1.1, 60, stab=True, attack=.008), s.t(2), pan=-.18); s.add("rip", I.strings_rip(nn("G4"), nn("G5"), s.beat * .9, .8, seed=5), s.t(7, 12)); s.midi("str", s.t(2), nn("C6"), .3, 1.)
    # final hit, then the spring runs down: two notes left, and the last one is the wrong one
    t = s.final_t = s.t(8); kicks(s, 8, (0,), 1.05, tail=49, bloom=.24); bass(s, 8, "0:3.4:C2", I.bass_cradle); s.add("boom", I.boom(1.05, 49), t); s.add("crash", S.drum("crash2", .9, idx=1), t); s.add("clap", I.claps(1., 99, n=8), t); s.chord(8, 0, "Cm")
    for i, m in enumerate(ch("C5 Eb5 G5 C6")): s.add("lead", I.musicbox(m, .5, .85, 7), t + .003 * i); s.midi("lead", t, m, .5, .8)
    s.note("lead", t, nn("C6"), .5, 1.); s.add("str", I.disco_str(ch("G5 C6 Eb6"), .32, 1.1, 61, stab=True, attack=.008), t, pan=-.18); s.add("pad", I.warmpad(ch("C3 Eb3 G3"), .5, .9, cutoff=900), t); s.add("lead_sy", I.softlead(nn("C5"), .4, 1.), t)
    mel(s, 8, "5:2.5:G5:v=.9:dr=.12 9:3:B5:v=.95:dr=.75", I.musicbox, "lead", .95, log="lead"); s.move(8, 9, "SPRING_RUNS_DOWN", strength=2)
    for b, n, d in ((0, "HOOK", "music box tune with the disco floor; room for the narration"), (1, "WIND_UP", "last beat: the band stops, the key turns, a sprout"), (2, "MAIN GROOVE", "synth and pizzicato join the box, snare, hats"), (4, "LIFT", "the tune climbs over A flat (a false smile) and D flat; strings"), (6, "OVERGROWN", "a toy piano plucks hairs around every note; violins sing the plain tune"), (8, "FINAL", "hit, then two last notes as the spring runs down")): s.section(b, n, d)
    return s


def TONE(x):
    from dsp import filt
    return filt(filt(filt(x, "peak", 300, .7, -2.), "peak", 2600, .8, .8), "highshelf", 11500, .7, -1.)


LEAD = ["lead"]
RIDE = [(2, -.3, 0.), (6, 0., .3)]
MIX = {
    "kick": dict(g=0), "boom": dict(g=0), "bass": dict(g=0, sc=4.5, rel=.06, eq=((240, 1., -2.),)), "lead": dict(g=0, hp=300, room=-16, plate=-13, dly=-17, sc=1), "lead_sy": dict(g=0, hp=200, lp=6000, chorus=.35, plate=-15, dly=-19, sc=1.5), "lead_pz": dict(g=0, hp=220, lp=7000, room=-14), "lead_st": dict(g=0, hp=300, lp=8500, chorus=.3, hall=-12, sc=2),
    "sprout": dict(g=0, hp=350, lp=9000, plate=-13, dly=-15), "sprout_pz": dict(g=0, hp=350, lp=8000, plate=-14), "comp": dict(g=0, hp=240, lp=5500, room=-15, sc=2, chorus=.3), "pad": dict(g=0, hp=190, lp=3500, sc=5, rel=.18), "str": dict(g=0, hp=350, lp=8000, chorus=.4, hall=-11, sc=4, rel=.18), "ghost": dict(g=0, hp=500, lp=7000, hall=-9, plate=-14, sc=3),
    "clap": dict(g=0, hp=400, lp=9500, room=-14, plate=-17), "snare": dict(g=0, hp=180, lp=9000, plate=-17, room=-15), "hat": dict(g=0, hp=4000, lp=12000, sc=2), "hatc": dict(g=0, hp=5500, lp=12000), "rattle": dict(g=0, hp=1200, lp=10000, room=-18), "patty": dict(g=0, hp=700, lp=9000, room=-13),
    "key": dict(g=0, hp=500, lp=8000, room=-14, plate=-18), "fill": dict(g=0, hp=80, plate=-13), "fx": dict(g=0, hp=300), "rip": dict(g=0, hall=-12, chorus=.4), "crash": dict(g=0, hp=700, lp=10000, plate=-16),
}
T = dict(boom=-12, bass=1.4, lead=-5.2, lead_sy=-6., lead_pz=-12, lead_st=-10.5, sprout=-15.5, sprout_pz=-18.5, comp=-12.5, pad=-12.5, str=-14, ghost=-20, clap=-8.5, snare=-14.5, hat=-14, hatc=-21, rattle=-17, patty=-19, key=-20, fill=-21, fx=-18, rip=-17, crash=-21)
