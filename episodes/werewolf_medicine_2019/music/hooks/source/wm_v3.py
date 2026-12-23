"""V3 - MALA MEDICINA. 128 BPM, D minor walking down to A (the Andalusian floor), swing .56. Dark Spanish disco.

THE TUNE is a singer's turn on a nylon guitar: lean on a note, flick over it, come back; then one step lower with a cry in the middle;
and the third time it does not come back:
    Dm D . . E F E D . | C C . . G' E D C . || Bb Bb . . C D F . . | A E - - -  [low strings answer: A Bb C# E]
THE FLOOR: a slow tresillo on a fretless bass against the four-square kick, cajon, flamenco palmas on the wrong side of the beat,
castanets, open hats and claps where disco wants them; in bars 7-8 the bass switches to galloping disco octaves.
Bars 5-6 are the tablao: guitar, palmas, cajon and kick alone, the room holding its breath; then everything slams back.
Bar 2, beat 4: the band stops; a rasgueado and a castanet roll throw the groove in. The last hit is A major with a B flat in it."""
from wm_play import *

BPM = 128; DELAY = 60 / BPM * .75
M1 = "0:2.7:D5:v=1.1 3:.9:E5:v=.85 4:.9:F5:v=1. 5:.9:E5:v=.85 6:1.7:D5 8:2.7:C5:v=1.05 11:.95:G5:v=1.18 12:.9:E5:v=.95 13:.9:D5:v=.88 14:1.7:C5"
M2 = "0:2.7:Bb4:v=1.05 3:.9:C5:v=.88 4:.9:D5:v=.95 5:2.7:F5:v=1.18 8:3.6:E5:v=1.12"
N1 = "0:2.7:G5:v=1.12 3:.9:A5:v=.88 4:.9:Bb5:v=1.05 5:.9:A5:v=.88 6:1.7:G5 8:2.7:E5:v=1.05 11:.95:Bb5:v=1.18 12:.9:G5:v=.95 13:.9:F5:v=.88 14:1.7:E5"
N2 = "0:2.7:F5:v=1.1 3:.9:G5:v=.88 4:.9:A5:v=.98 5:2.7:C6:v=1.2 8:.95:A5:v=1.1 9:.95:G5:v=.9 10:.95:E5:v=.95 11:.95:C#5:v=1."
ANS = "12:.95:A3:v=.95 13:.95:Bb3:v=.9 14:.95:C#4:v=.95 15:.95:E4:v=1.05"
RUN = "12:.5:A4:v=.85 12.5:.5:Bb4:v=.85 13:.5:C#5:v=.9 13.5:.5:E5:v=.92 14:.5:G5:v=.96 14.5:.5:A5:v=1. 15:.5:Bb5:v=1.04 15.5:.5:C#6:v=1.1"
CH = {"Dm": "D3 A3 D4 F4", "C": "C3 G3 C4 E4", "Bb": "Bb2 F3 Bb3 D4", "A": "A2 E3 G3 C#4", "Gm": "G2 G3 Bb3 D4", "F": "F2 F3 A3 C4"}
BS = {"Dm": ("D2", "A2", "D3", "D2"), "C": ("C2", "G2", "C3", "C2"), "Bb": ("Bb1", "F2", "Bb2", "Ab1"), "A": ("A1", "E2", "G2", "C#2"), "Gm": ("G1", "D2", "G2", "B1"), "F": ("F1", "C2", "F2", "A1")}
PLAN = [("Dm", "C"), ("Bb", "A"), ("Dm", "C"), ("Bb", "A"), ("Gm", "C"), ("F", "A"), ("Dm", "C"), ("Bb", "A")]
NAME = {"A": "A7b9"}


def build():
    s = Song("WEREWOLF_V3_MALA_MEDICINA", "MALA MEDICINA", BPM, swing=.56, key="D minor / A Phrygian dominant", length=16.6)
    for b in range(8):
        full = b >= 2; tab = b in (4, 5); big = b >= 6; end = 12 if b == 1 else 16; cut = lambda p: "".join(c if i < end else "." for i, c in enumerate(p)); a, z = PLAN[b]; s.chord(b, 0, NAME.get(a, a)); s.chord(b, 8, NAME.get(z, z))
        tune = {0: M1, 1: M2, 2: M1, 3: M2, 4: N1, 5: N2, 6: M1, 7: M2}[b]
        # --- the tune: nylon guitar alone under the voice; strings an octave up from the lift; trumpet joins for the payoff
        mel(s, b, tune, I.nylon, "lead", .98, pan=-.06, log="lead", hum=3.)
        if full: mel(s, b, tune, I.nylon, "lead_oc", .85, tr=12, pan=.16, hum=4., bright=.6); mel(s, b, tune, lambda m, d, v, idx=0, **k: I.softlead(m, d, v, idx, bright=.8), "lead_sy", .9, pan=.05, hum=2.)
        if big: mel(s, b, tune, lambda m, d, v, idx=0, **k: I.disco_str(m, d, v, idx, attack=.014), "lead_st", .95, tr=12, pan=-.15, hum=3.)
        if big: mel(s, b, tune, I.trumpet, "lead_tp", .95, pan=.12, hum=4., late=4.)
        if b in (3, 7): mel(s, b, ANS, I.nylon, "answer", 1., pan=.25, log="answer", hum=2.); s.move(b, 12, "LOW_STRINGS_ANSWER")
        if b == 5: mel(s, b, RUN, I.nylon, "answer", 1., pan=.10, log="answer", hum=1.5); s.move(b, 12, "SPROUT", strength=3)
        # --- tresillo bass
        for h, c in enumerate((a, z)):
            lo, fi, hi, ap = BS[c]
            if b == 1 and h == 1: R = ((0, 2.7, lo, .55), (3, .8, lo, 1.))
            elif tab: lo = {"Gm": "G2", "C": "C3", "F": "F2", "A": "A2"}[c]; R = ((0, 2.8, lo, .60), (3, 4.2, lo, .95))      # an octave up: this part must carry on a phone
            elif big: R = ((0, .8, lo, .36), (2, .95, hi, 1.), (3, .85, lo, .92), (4, .8, lo, .36), (6, .95, hi, 1.), (7, .85, ap, .95))
            else: R = ((0, 2.7, lo, .58), (3, 2.7, lo, 1.), (6, .95, hi, 1.), (7, .85, "A1" if b == 3 and h == 1 else ap, .92))
            for st, l, n, v in R: bass(s, b, f"{h * 8 + st}:{l}:{n}:v={v}", I.bass_tango, cut=.85 if not full else 1.)
        # --- the floor
        kicks(s, b, [x for x in (0, 4, 8, 12) if x < end], tail=55, bloom=.15, click=.24, knock=.22, sweep=138, length=.36, skin=.25)
        for st, v in grid(cut("....9.......9..." if not tab else "................")): t = s.t(b, st); s.add("clap", I.claps(v * (1. if full else .8), s.idx("clap"), n=6 if full else 4), t + .001); s.midi("clap", t, 39, .08, v)
        if not tab: hits(s, b, "hat", "hh_o", cut("..8...8...8...8."), 1. if full else .75, pan=-.12, length=.17, decay=.09, hum=1.5)
        hits(s, b, "cajon", "cj_lo", cut("8.....7...8....."), 1., pan=.10, late=3); hits(s, b, "cajon_h", "cj_hi", cut("...5.......5..6." if not tab else "..35..5.4.35.567"), 1., pan=.20, late=4)
        hits(s, b, "palmas", lambda v, i: I.palmas(v, i, sorda=not full), cut(("...7..8....7..8." if not b % 2 else "...7..8.6..7.886") if not tab else ("6..89.7.6..89.7." if b == 4 else "6..89.7.6.889999")), 1., late=2, hum=4.)
        if full and not tab: hits(s, b, "cast", lambda v, i: I.castanet(v, i, hi=i % 2 == 0), cut("7..6.67...6.6.7." if not b % 2 else "7..6.67....."), 1., pan=.46, hum=2.5)
        hits(s, b, "shk", "shk_d", cut("4657465746574657"), .8, pan=-.44, late=-1, hum=1.5)
        # --- rhythm guitar: chops on the '&', the hand resting on the strings in between
        for st, v in ((2, .9), (6, 1.), (10, .9), (14, 1.)):
            if st < end: c = a if st < 8 else z; ms = ch(CH[c])[1:]; d = s.dur(b, st, 1.); s.add("comp", I.rasg(ms, d, v * (1. if full else .75), s.idx("rg"), up=st % 8 == 6, mute=.35, spread=.006), s.t(b, st) + s.j(2.5) - .004, pan=-.38); [s.midi("comp", s.t(b, st), m, d, v) for m in ms]
        for st, c in (((0, a), (8, z)) if not tab else ()): d = s.dur(b, st, 8 if st + 8 <= end else 4) * .96; ms = [m + (12 if m < 52 else 0) for m in ch(CH[c])[1:]]; s.add("pad", I.warmpad(ms, d, .9 if full else .7, cutoff=700 if not big else 1000), s.t(b, st)); [s.midi("pad", s.t(b, st), m, d, .6) for m in ms]
        if full and not big: [(s.add("ghost", I.ghost(nn(m), s.dur(b, st, 8) * .97, .95, b * 2 + (st > 0), glide=nn(g), glide_t=.20), s.t(b, st) - .01), s.midi("ghost", s.t(b, st), nn(m), s.dur(b, st, 8), .7)) for st, m, g in ({2: ((0, "A6", "Bb6"), (8, "G6", "A6")), 3: ((0, "F6", "G6"), (8, "E6", "F6")), 4: ((0, "D6", "E6"), (8, "E6", "D6")), 5: ((0, "F6", "E6"), (8, "E6", "F6"))}[b])]
    # bar 2, beat 4: rasgueado + castanet roll
    t = s.t(1, 12); A = ch("A2 E3 A3 C#4 G4 Bb4"); s.add("rasg", I.rasg(A, s.beat * .95, 1., 5, strokes=6), t); [s.midi("rasg", t, m, s.beat * .9, 1.) for m in A]; [(s.add("cast", I.castanet(.45 + .07 * i, i), s.t(1, 12 + i * .5), pan=.40), s.midi("cast", s.t(1, 12 + i * .5), 75, .05, .6)) for i in range(8)]; s.move(1, 12, "STOP_RASGUEADO", strength=3); s.move(1, 12, "SPROUT", strength=2)
    t5 = s.t(5, 8); s.add("rasg", I.rasg(ch("A2 E3 A3 C#4 G4"), s.beat * 1.9, .85, 11, strokes=8), t5); [s.midi("rasg", t5, m, s.beat * 1.9, .8) for m in ch("A2 E3 A3 C#4 G4")]
    s.add("trem", I.disco_str(ch("A5 C#6"), s.dur(5, 8, 8) * .97, 1., 40, trem=True, attack=.35), s.t(5, 8)); [s.midi("trem", s.t(5, 8), m, s.dur(5, 8, 8), .7) for m in ch("A5 C#6")]
    for b0, st0, k in ((5, 14, 4), (7, 12, 8)): [(s.add("cast", I.castanet(.5 + .5 * i / k, 20 + i), s.t(b0, st0 + i * .5), pan=.40), s.midi("cast", s.t(b0, st0 + i * .5), 75, .05, .6)) for i in range(k)]
    s.add("rip", I.strings_rip(nn("A4"), nn("A5"), s.beat * .95, .9, seed=6), s.t(1, 12))
    ro = sum(np.pad(I.nylon(m, .6, .9, 3), (0, 48000))[:50000] for m in ch("A4 D5 F5")); swell(s, 6, 0, ro, s.beat * 1.4, "fx", .8)
    for b, v in ((2, 1.), (4, .6), (6, 1.)): s.add("boom", I.boom(v, 55, decay=.24), s.t(b)); s.add("crash", S.drum("crash2", .9, idx=b) * v, s.t(b)); s.cue(s.t(b), "IMPACT", {2: "MAIN GROOVE: castanets, second guitar, chops", 4: "tablao: guitar, palmas, kick", 6: "everything slams back; octave bass, trumpet, strings"}[b], 3 if b != 4 else 2)
    s.add("str", I.disco_str(ch("D5 A5 D6"), .30, 1.1, 60, stab=True, attack=.008), s.t(2), pan=-.15); s.midi("str", s.t(2), nn("D6"), .3, 1.)
    # the last hit: A major with B flat in it; then two dry claps in the dark
    t = s.final_t = s.t(8); kicks(s, 8, (0,), 1.05, tail=55, bloom=.24, skin=.3); bass(s, 8, "0:3.4:A1", I.bass_tango); s.add("boom", I.boom(1.05, 55), t); s.add("crash", S.drum("crash2", .9, idx=1), t); s.add("clap", I.claps(1., 99, n=8), t); s.chord(8, 0, "A(b9)")
    s.add("rasg", I.rasg(ch("A2 E3 A3 C#4 E4 A4"), .75, 1.25, 21, spread=.009), t); [s.midi("rasg", t, m, .7, 1.) for m in ch("A2 E3 A3 C#4 E4 A4")]; s.add("lead", I.nylon(nn("Bb4"), .8, 1., 9), t + .030); s.note("lead", t + .03, nn("Bb4"), .8, 1.); s.midi("lead", t + .03, nn("Bb4"), .8, 1.); s.add("str", I.disco_str(ch("A4 E5 A5"), .32, 1.1, 61, stab=True, attack=.008), t, pan=-.15); s.add("lead_tp", I.trumpet(nn("A4"), .30, .9, 5), t)
    hits(s, 8, "palmas", lambda v, i: I.palmas(v, i), "6:.8 8:1", 1.15, hum=1.); hits(s, 8, "cast", lambda v, i: I.castanet(v, i), "9:.5 9.5:.6 10:.8 10.5:.9 11:1", 1., pan=.3, hum=1.); s.move(8, 6, "TWO_CLAPS", strength=2)
    for b, n, d in ((0, "HOOK", "nylon guitar tune, tresillo bass, cajon, palmas; room for the narration"), (1, "STOP", "last beat: rasgueado and castanet roll"), (2, "MAIN GROOVE", "second guitar, castanets, chops"), (4, "TABLAO", "guitar, palmas, cajon and kick alone; a rasgueado and a tremolo grow into the next bar"), (6, "PAYOFF", "octave disco bass; trumpet and strings take the tune"), (8, "FINAL", "A major with a B flat in it, two dry claps")): s.section(b, n, d)
    return s


def TONE(x):
    from dsp import filt
    return filt(filt(filt(x, "peak", 290, .7, -2.), "peak", 2400, .8, .8), "highshelf", 11500, .7, -1.)


LEAD = ["lead"]
RIDE = [(2, -.3, 0.), (6, 0., .3)]
MIX = {
    "kick": dict(g=0), "boom": dict(g=0), "bass": dict(g=0, sc=4.5, rel=.055, eq=((250, 1., -2.),)), "lead": dict(g=0, hp=220, room=-14, plate=-15, dly=-19, sc=1, eq=((330, 1., -1.5), (2500, .9, 1.5))), "lead_oc": dict(g=0, hp=500, lp=8500, plate=-14, dly=-18), "lead_sy": dict(g=0, hp=250, lp=5000, chorus=.3, plate=-16, sc=1.5), "lead_st": dict(g=0, hp=300, lp=8500, chorus=.35, hall=-11, plate=-15, sc=2), "lead_tp": dict(g=0, hp=280, lp=8000, plate=-14, dly=-18, room=-15),
    "answer": dict(g=0, hp=150, room=-14, plate=-15), "comp": dict(g=0, hp=200, lp=7000, room=-15, sc=1.5), "pad": dict(g=0, hp=190, lp=3500, sc=6, rel=.18), "ghost": dict(g=0, hp=500, lp=7000, hall=-9, plate=-14, sc=3), "rasg": dict(g=0, hp=120, room=-13, plate=-15), "str": dict(g=0, hp=350, lp=8000, chorus=.4, hall=-11, sc=2), "rip": dict(g=0, hall=-12, chorus=.4), "trem": dict(g=0, hp=500, lp=8000, hall=-10),
    "clap": dict(g=0, hp=400, lp=9500, room=-14, plate=-17), "hat": dict(g=0, hp=4000, lp=12000, sc=2), "cajon": dict(g=0, hp=80, room=-15, sc=2), "cajon_h": dict(g=0, hp=180, room=-14), "palmas": dict(g=0, hp=350, room=-12), "cast": dict(g=0, hp=900, lp=9000, room=-13), "shk": dict(g=0, hp=3500, lp=11000), "fx": dict(g=0, hp=300), "crash": dict(g=0, hp=700, lp=10000, plate=-16),
}
T = dict(boom=-12, bass=1.5, lead=-4.4, lead_oc=-14, lead_sy=-13, lead_st=-9.5, lead_tp=-10.5, answer=-15, comp=-13, pad=-15.5, ghost=-20, rasg=-15, str=-19, rip=-17, trem=-18, clap=-9, hat=-15, cajon=-14, cajon_h=-17, palmas=-15, cast=-19, shk=-21, fx=-19, crash=-21)
