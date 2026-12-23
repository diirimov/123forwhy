"""V2 - OBEY THE RHYTHM. 136 BPM, D minor with a flat second and a raised fourth.

THE MOTIF circles one note and then somebody knocks:   D . . C# D . F C# D . . . KNOCK . KNOCK .
The knock is the end of the sentence. By bar 4 the listener's own body supplies it, and that is when it is taken away.
Commands: bar 2 HEY! -> the band jerks | bar 4 JUMP! -> everything is in the air for one beat -> LAND on bar 5
          bar 6 HEY! -> two jerks | bar 7 the band plays three notes. AGAIN! -> it plays them. AGAIN! -> bar 8 faster, higher ...
          no knock. JUMP! -> final landing.
Low end: kick on the four, the bass only between the kicks (off-beat bounce, octave pops, slides), strings, wood, breath."""
from jf_play import *

DELAY = 60 / 136 * .75
A = ":v=1.12"
H = ["0:1.7:D5" + A + " 3:.9:C#5 4:1.4:D5 6:.9:F5" + A + " 7:.9:C#5 8:2.2:D5:v=1.08",
     "0:1.7:D5" + A + " 3:.9:C#5 4:1.4:D5 6:.9:F5" + A + " 7:.9:G#5 8:2.2:A5:v=1.15 14:1.4:Bb5:v=1.25",
     "0:1.7:Eb5" + A + " 3:.9:D5 4:1.4:Eb5 6:.9:G5" + A + " 7:.9:D5 8:2.2:Eb5:v=1.08",
     "0:1.7:E5" + A + " 3:.9:Eb5 4:1.4:E5 6:.9:G5" + A + " 7:.9:Bb5 8:1.5:A5:v=1.15 10:.9:G5 11:.9:E5",
     "0:1.7:D5" + A + " 3:.9:C#5 4:1.4:D5 6:.9:F5" + A + " 7:.9:C#5 8:1.4:D5 10:.9:A5:v=1.2 11:1.0:G#5:v=1.05",
     "0:1.7:Bb5" + A + " 3:.9:A5 4:1.4:Bb5 6:.9:G5" + A + " 7:.9:F#5 8:2.2:G5:v=1.08 14:.9:Bb5:v=1.25 15:.9:Bb5:v=1.25",
     "0:.9:F5:v=1.2 1:.9:C#5 2:1.5:D5:v=1.15 8:.9:F5:v=1.2 9:.9:C#5 10:1.5:D5:v=1.15",
     "0:.9:F5:v=1.2 1:.9:C#5 2:1.4:D5:v=1.15 4:.9:G5:v=1.2 5:.9:Eb5 6:1.4:E5:v=1.15 8:.9:Bb5:v=1.25 9:.9:G#5 10:1.4:A5:v=1.25"]
B = ["2:1.6:D2 5:.8:D2:v=.65 6:1.5:D3 9:.9:D2:v=.8 10:.9:F2:v=.9 11:.9:D2:v=.8 13:.8:A1:v=.8 14:1.6:D2:gl=A1",
     "2:1.6:D2 5:.8:D2:v=.65 6:1.5:D3 9:.9:D2:v=.8 10:1.4:Bb1 14:1.7:A1:v=1.1:gl=D2",
     "2:1.6:Eb2 5:.8:Eb2:v=.65 6:1.5:Eb3 9:.9:Eb2:v=.8 10:.9:G2:v=.9 11:.9:Eb2:v=.8 13:.8:Bb1:v=.8 14:1.6:Eb2:gl=Bb1",
     "2:1.6:A1 5:.8:A1:v=.65 6:1.5:A2 9:.9:A1:v=.8 10:.9:Bb1:v=.9 11:.8:C#2",
     "2:1.6:D2 5:.8:D2:v=.65 6:1.5:D3 9:.9:D2:v=.8 10:.9:F2:v=.9 11:.9:E2:v=.8 13:.8:D2:v=.8 14:1.6:C2:gl=D2",
     "2:1.6:Bb1 5:.8:Bb1:v=.65 6:1.5:Bb2 9:.9:Bb1:v=.8 10:1.4:G2 13:.8:G2:v=.7 14:.9:A1:v=1.1 15:.8:A1",
     "2:1.4:D2 5:.8:D2:v=.7 6:1.5:D3 10:1.4:D2 13:.8:D2:v=.7 14:1.5:D3",
     "2:1.4:D2 5:.8:C#2:v=.8 6:1.4:C2 9:.8:Bb1:v=.8 10:1.4:A1"]
CH = ["Dm", "Dm", "Eb", "A7", "Dm", "Gm7", "Dm", "A7"]
S_ = {"Dm": "A3 F4 A4 D5", "Eb": "Bb3 G4 Bb4 Eb5", "A7": "A3 E4 G4 C#5", "Gm7": "Bb3 F4 G4 D5"}


def build(shouts=True):
    s = Song("JUMPING_FRENCHMEN_V2_OBEY_THE_RHYTHM", "OBEY THE RHYTHM", 136, swing=.515, key="D minor")
    air = {3: 12, 7: 11.9}                                                        # the beat in the air: nothing but the men
    for b in range(8):
        full = b >= 4; end = air.get(b, 16); cut = lambda p: "".join(c if i < end else "." for i, c in enumerate(p)); s.chord(b, 0, CH[b])
        mel(s, b, H[b], lambda m, d, v, idx=0, **k: F.section([m], max(d, .12), v, idx, rel=.06), "vls", 1., log="lead", pan=-.22, gate=.85, hum=4)
        mel(s, b, H[b], lambda m, d, v, idx=0, **k: F.fiddle(m, min(d, .24), v, idx, bite=1.1), "solo", .9, pan=.05, gate=.8, hum=3)
        mel(s, b, H[b], F.low_strings, "low", 1., tr=-12, pan=.12, gate=.8, hum=5)
        mel(s, b, H[b], lambda m, d, v, idx=0, **k: F.play("marimba", m, max(d, .18), v, idx, rel=.08), "marimba", 1., tr=0 if not full else 12, pan=.38, hum=3)
        if full: mel(s, b, H[b], lambda m, d, v, idx=0, **k: F.pizz(m, max(d, .15), v, idx), "pizz", 1., pan=-.55, hum=4)
        bass(s, b, B[b], cut=1.15, growl=1.1); kicks(s, b, [x for x in (0, 4, 8, 12) if x < end], tail=55, bloom=.26, click=.22)
        # knocks finish the sentence (bars 1, 3, 5); from bar 7 on nobody knocks
        for st, v in grid({0: "12 14", 2: "12 14", 4: "12:.9 13:.8 14:1.05"}.get(b, "")): s.add("knock", F.knock(v, s.idx("knock"), pitch=0 if st == 12 else -2.5), s.t(b, st)); s.midi("knock", s.t(b, st), 76, .08, v); s.move(b, st, "KNOCK_TWITCH", strength=2)
        claps(s, b, "4 12" if b == 6 else "4" if b in (0, 2, 4) else cut("....9.......9..5"), 1., n=5)            # where somebody knocks, the knock IS the second backbeat
        hits(s, b, "snare", "snare", "....9..........." if b in (0, 2, 4) else cut("....9.......9..."), .8, pan=.04, length=.16)
        hits(s, b, "rim", lambda v, i, **k: F._w("light", i, 4, .09) * v, cut("...7..8....6..7." if b % 2 == 0 else "..6...8..7...8.6"), .9, pan=-.35)
        hits(s, b, "log", lambda v, i, **k: F._w("log", 0 if i % 3 else 1, 0, .2) * v, cut("9..7..8...8..7.."), .9, pan=.3)
        hits(s, b, "conga", "tumba", cut("..7....8..7....8" if b != 6 else "..7....8..7....."), .9, pan=-.2, late=4); hits(s, b, "conga", "quinto_m", cut("5..5.5..5..5.5.."), .8, pan=-.3, late=3)
        hits(s, b, "shaker", "shaker", cut("8496849684968496"), .8, pan=.36); hits(s, b, "ohat", "hato", cut("..8...8...8...8."), .8, pan=-.08, length=.09)
        if full: hits(s, b, "djembe", "djembe", cut("9..6..8..6.8..7."), .9, pan=-.34, late=4); hits(s, b, "darb", "darbuka", cut("..6.7..76..67.67"), .85, pan=.42, late=3)
        # the body: out ... out ... in
        for st, k, v in ((2, "puff%d", .9), (5, "puff%d", .55), (7, "min%d", .7), (10, "puff%d", .9), (13, "puff%d", .55), (15, "min%d", .7)):
            if st < end and not (b in (1, 5, 6) and st >= 12): i = s.idx("br" + k[0]); s.add("breath", F.breath(k % (i % (6 if k[0] == "p" else 2) + 1), v, .13 if k[0] == "p" else .10), max(s.t(b, st) - .012, 0), pan=-.25 if i % 2 else .25)
        c = S_[CH[b]]                                                              # string stabs, never where they are expected
        stab(s, b, {0: [(10, .9, c, .85), (11, 1., c, 1.)], 1: [(3, .8, c, .7), (14, 1.3, "A3 E4 Bb4 C#5", 1.2)], 2: [(10, .9, c, .85), (11, 1., c, 1.)], 3: [(3, .8, c, .8), (5, .8, c, .8), (9, .8, c, .9)],
                    4: [(0, 1., c, 1.), (5, .8, c, .8)], 5: [(3, .8, c, .8), (10, .9, c, .9), (14, .9, "A3 E4 Bb4 C#5", 1.2), (15, .9, "A3 E4 Bb4 C#5", 1.2)], 6: [(2, 1.2, c, 1.), (10, 1.2, c, 1.1)], 7: [(2, 1., "A3 D4 G4 D5", 1.), (6, 1., "Bb3 E4 G4 D5", 1.), (10, 1.2, "A3 E4 G4 C#5", 1.15)]}[b],
             F.section, "stab", 1., pan=0., log="stab")
        jb = {1: "14:1", 5: "14:.95 15:1", 6: "2:.8 10:.95", 7: "2:.8 6:.85 10:1"}.get(b, "")
        if b == 4: jb = "0:1.15"
        if jb: hits(s, b, "boots", F.boots, jb, 1., hum=2, n=7); [s.move(b, st, {1: "JERK", 4: "LAND", 5: "JERK", 6: "REPEAT", 7: "REPEAT"}[b], strength=3 if v >= 1 else 2) for st, v in grid(jb)]
    if shouts:
        shout(s, 1, 12, "hey", 1., n=8); shout(s, 3, 12, "jump", 1.1, n=9, dur=.40); shout(s, 5, 12, "hey", 1.05, n=9); shout(s, 6, 6, "again", 1., n=7, dur=.34); shout(s, 6, 14, "again", 1.1, n=9, dur=.34); shout(s, 7, 12, "jump", 1.2, n=10, dur=.42)
    s.move(3, 12, "JUMP_IN_THE_AIR", strength=3); s.move(7, 12, "JUMP_IN_THE_AIR", strength=3)
    s.slots = [dict(t=c["t"], word=c["word"], file=f"{c['word'].strip('!').lower()}_{i + 1}.wav", direction="one man out front, shouting across a clearing, no reverb; the vowel lands on t") for i, c in enumerate(s.commands)]
    s.add("breath", F.breath("gasp_m", 1.1, .30), s.t(3, 13.2)); s.add("crash", J.drum("crash", .9), s.t(4)); s.add("boom", F.boom(1.05, 55), s.t(4))
    if not shouts: return s                                                              # full_v2.py goes on from here
    t = s.t(8); s.final_t = t; kicks(s, 8, (0,), 1.05, tail=55, bloom=.30); bass(s, 8, "0:4:D2"); hits(s, 8, "boots", F.boots, "0:1.15", 1., hum=0, n=9); s.add("boom", F.boom(1.1, 55), t); s.add("crash", J.drum("crash", .9), t); claps(s, 8, "0", 1., n=6)
    mel(s, 8, "0:2.4:D5:v=1.2", lambda m, d, v, idx=0, **k: F.section([m], d, v, idx, rel=.12), "vls", 1., log="lead", pan=-.16); mel(s, 8, "0:2.4:D5:v=1.1", F.low_strings, "low", 1., tr=-12); stab(s, 8, [(0, 2., S_["Dm"], 1.2)], F.section, "stab", 1.); mel(s, 8, "0:2:D5", lambda m, d, v, idx=0, **k: F.play("marimba", m, d, v, idx, rel=.2), "marimba", 1., pan=.22)
    s.move(8, 0, "FINAL_LANDING", strength=3)
    for b, n, d in ((0, "HOOK", "motif + knock knock"), (1, "HEY!", "the band jerks on the off-beat"), (3, "JUMP!", "one beat in the air"), (4, "LAND", "everything, deeper"), (5, "HEY! HEY", "two jerks"), (6, "AGAIN!", "three notes, repeated on command"), (7, "FASTER", "no knock this time, JUMP!"), (8, "FINAL", "landing")): s.section(b, n, d)
    return s


MIX = {
    "kick": dict(g=0), "boom": dict(g=0), "bass": dict(g=0, sc=6, rel=.10), "vls": dict(g=0, hp=200, lp=9000, eq=((2900, .9, -1.5),), plate=-16, room=-16, sc=1.5, degrit=(6, 1800), ld=2.5), "solo": dict(g=0, hp=220, lp=9000, eq=((2900, .9, -2.),), room=-17, sc=1, degrit=(7, 1800), ld=2.5),
    "low": dict(g=0, hp=160, lp=5000, room=-17, sc=3, ld=3), "marimba": dict(g=0, hp=180, lp=8000, room=-17, dly=-20, sc=1, ld=2.5), "pizz": dict(g=0, hp=220, lp=8000, room=-16, ld=3), "stab": dict(g=0, hp=150, lp=8500, room=-15, plate=-16, sc=1, degrit=(5, 1800), ld=3),
    "knock": dict(g=0, hp=130, room=-14, dly=-21), "clap": dict(g=0, hp=400, lp=9500, room=-15, plate=-17), "snare": dict(g=0, hp=220, lp=9000, room=-16, ld=1.5), "rim": dict(g=0, hp=300, room=-17, ld=2), "log": dict(g=0, hp=120, room=-17, sc=2, ld=2), "conga": dict(g=0, hp=135, room=-17, sc=2, ld=2), "djembe": dict(g=0, hp=90, room=-17, sc=3, ld=2), "darb": dict(g=0, hp=250, room=-17, ld=2),
    "shaker": dict(g=0, hp=3200, lp=11000), "ohat": dict(g=0, hp=3500, lp=11000), "breath": dict(g=0, hp=500, lp=8500, room=-18, ld=3), "boots": dict(g=0, hp=70, room=-15), "crash": dict(g=0, hp=600, lp=10000, plate=-14),
    "vox": dict(g=0, hp=150, eq=((2600, .8, 2.), (300, 1., -1.5)), plate=-15, dly=-17),
}
T = dict(boom=-11, bass=-.5, vls=-5.5, solo=-8, low=-12.5, marimba=-11, pizz=-15, stab=-8.5, knock=-5, clap=-10, snare=-14, rim=-17, log=-16, conga=-15.5, djembe=-16, darb=-18, shaker=-23, ohat=-22, breath=-16, boots=-9, crash=-23, vox=-1.5)
