"""C - CARNIVAL OF LIGHT. 130 BPM, B flat major. People in Goiania put the glowing powder on their skin like carnival glitter, so this is a carnival: samba-disco, horns, flute, a whistle.

THE TUNE throws a handful of light in the air and lets it fall: two quick notes, a long high one, two steps down.
    Bb6   D F Bb . . G . F . . . [flutes D F G F]  |  Cm9 F13   Eb G Bb . . A . G . . . [C Eb F D]
    Bb6   D F Bb . . G . F . . . [flutes]  |  Cm9 F13   Bb A G . . Eb . D . . . [C Eb F D]
    Bb6 | Gbmaj7   D F Bb . . C . Bb . . . Ab F . Db .  |  Cm7b5 F7b9  Eb Gb Bb . . Ab . Gb . . [stop]
In bar 5 the sunniest place in the tune turns into G flat major: same high B flat on top, no sun under it. THE LAST NOTE climbs A, B flat, C - everyone expects D, the major third - and gets D flat.
THE FLOOR: a disco kick with a samba school on top (surdo on 2 and 4, caixa, tamborim, agogo, pandeiro), played on samba's own uneven 16ths, and a bass guitar that leans on the last 16th of every beat.
Under "radioactive" the melody is gone and the samba just goes on, which is the story. Bar 7: the trumpets sing the tune over nothing but drums, the whistle answers."""
from band import *
from floor import *

NAME, TITLE, BPM, KEY = "THE_DEADLY_BLUE_GLOW_C", "CARNIVAL OF LIGHT", 130, "B flat major (with G flat major)"
LENGTH = 15.5; DLY = 60 / BPM * .75
TUNE = {0: "0:.9:D5 1:.9:F5 2:2.8:Bb5:1.08 5:1.8:G5 7:2.8:F5", 1: "0:.9:Eb5 1:.9:G5 2:2.8:Bb5:1.08 5:1.8:A5 7:1.2:G5", 2: "0:.9:D5 1:.9:F5 2:2.8:Bb5:1.08 5:1.8:G5 7:2.8:F5", 3: "0:.9:Bb5 1:.9:A5 2:2.8:G5:1.08 5:1.8:Eb5 7:2.8:D5",
        4: "0:.9:D5 1:.9:F5 2:2.8:Bb5:1.05 5:1.8:C6:1.08 7:3.6:Bb5 11:.9:Ab5 12:1.8:F5 14:1.7:Db5:.95", 5: "0:.9:Eb5 1:.9:Gb5 2:2.8:Bb5:1.08 5:1.8:Ab5 7:2.4:Gb5", 6: "0:.9:D5 1:.9:F5 2:2.8:Bb5:1.08 5:1.8:G5 7:2.8:F5", 7: "0:.9:D5 1:.9:F5 2:2.8:Bb5:1.08 5:1.8:G5 7:1.8:F5 9:.9:G5 10:1.8:A5 12:1.8:Bb5:1.05 14:1.8:C6:1.1"}
FLUTE = {0: "11:.9:D6 12:.9:F6 13:.9:G6 14:1.6:F6", 2: "11:.9:D6 12:.9:F6 13:.9:G6 14:1.6:F6", 3: "11:.9:C6 12:.9:Eb6 13:.9:F6 14:1.6:D6"}
CH = {"Bb": "D4 F4 G4 C5", "Cm": "Eb4 G4 Bb4 D5", "F13": "Eb4 G4 A4 D5", "Gb": "F4 Ab4 Bb4 Db5", "Cdim": "Eb4 Gb4 Bb4 C5", "F7": "Eb4 Gb4 A4 C5"}
BR = {"Bb": "F3 Bb3 D4 G4", "Cm": "G3 Bb3 Eb4 G4", "F13": "A3 Eb4 G4", "Gb": "Gb3 Bb3 F4", "F7": "A3 Eb4 Gb4", "END": "Gb3 Bb3 F4 Bb4 Db6"}
PLAN = [[(0, "Bb")], [(0, "Cm"), (8, "F13")], [(0, "Bb")], [(0, "Cm"), (8, "F13")], [(0, "Bb"), (8, "Gb")], [(0, "Cdim"), (8, "F7")], [(0, "Bb")], [(0, "Bb"), (8, "Cm"), (14, "F13")]]
NM = {"Bb": "Bb6/9", "Cm": "Cm9", "F13": "F13", "Gb": "Gbmaj7(#11)", "Cdim": "Cm7b5", "F7": "F7b9"}
B1 = "0:1.6:Bb1:.85 2:.95:Bb1 3:.95:F1 6:.95:Bb2 7:.95:F2 8:1.6:Bb1:.85 10:.95:Bb1 11:.95:F1 12:1.6:G1:.8 14:.95:A1 15:.95:B1"
B2 = "0:1.6:C2:.85 2:.95:C2 3:.95:G1 6:.95:C3 7:.95:G2 8:1.6:F1:.85 10:.95:F1 11:.95:C2 12:1.6:F1:.8 14:.95:G1 15:.95:A1"
BASS = {0: B1, 1: B2, 2: B1, 3: B2, 4: "0:1.6:Bb1:.85 2:.95:Bb1 3:.95:F1 6:.95:Bb2 7:.95:F2 8:1.6:Gb1:.9 10:.95:Gb1 11:.95:Db2 12:1.6:Gb1:.8 14:.95:Bb1 15:.95:B1",
        5: "0:1.6:C2:.85 2:.95:C2 3:.95:Gb1 6:.95:C3 7:.95:Gb2 8:1.5:F1 10:.9:F1 13:.9:F1", 6: "10:.95:Bb1 11:.95:Db2 12:.95:Eb2 13:.95:E2 14:.95:F2 15:.95:A1", 7: "0:1.6:Bb1:.85 2:.95:Bb1 3:.95:F1 6:.95:Bb2 7:.95:F2 8:1.6:C2:.9 10:.95:C2 11:.95:G1 12:1.6:F1:.85 14:.95:F1 15:.95:F1"}


def tamborim(v=1., i=0):
    """a six-inch frame drum hit with a nylon stick"""
    r = rng("tmb", i % 5); t = tt(.09); f = 760 * float(r.uniform(.99, 1.01)); y = np.sin(TAU * (f * t + 4 * (1 - np.exp(-t / .006)))) * np.exp(-t / .020) + .5 * np.sin(TAU * f * 1.59 * t) * np.exp(-t / .011) + .55 * bp(r.standard_normal(len(t)), 2200, 7500) * np.exp(-t / .004); return fade(peak(drive(y, 1.6)), .0002) * v


def score():
    D = Desk(NAME, BPM, (0, .252, .487, .732), LENGTH); K = beater(kick(56, 255, .019, .036, .066, .26, 2.0, .42))
    for b in range(8):
        full = b in (2, 3, 4, 5, 7); brk = b == 6; end = 16; tun = 8 if b == 1 else 16
        [D.chords.append(dict(t=round(D.t(b, st), 4), name=NM[c])) for st, c in PLAN[b]]
        # the tune: trumpets, with the alto an octave below; flutes throw the light back
        if b in TUNE:
            mel(D, b, TUNE[b], lambda m, d, v, idx=0: horn(m, d, v, idx, "tpt"), "tpt", log="lead", p=-.10); mel(D, b, TUNE[b], lambda m, d, v, idx=0: sax(m, d, v, idx, vib=.12), "sax", tr=-12, p=.14, hum=3)
            mel(D, b, TUNE[b], lambda m, d, v, idx=0: rhodes(m, min(d, .4), v, idx, True), "lead_rh", hum=1)
            if full: mel(D, b, TUNE[b], lambda m, d, v, idx=0: horn(m, d, v, idx, "tbn"), "tbn", tr=-12, p=.3, hum=4)
        if b in FLUTE: mel(D, b, FLUTE[b], flute, "flute", log="answer", p=.22); mel(D, b, FLUTE[b], lambda m, d, v, idx=0: vibes(m, min(d, .4), v, idx, True, .1), "flute_v", hum=1)
        # the horns' own answers
        BRS = {2: "10:.7:Bb:.9", 3: "10:.7:F13:.9", 5: "10:.8:F7:1. 13:.8:F7:1.05", 7: "8:.7:Cm:.9"}.get(b)
        if BRS: stabs(D, b, BRS, BR, lambda ms, d, v, idx=0: brass(ms, d, v, idx), "brass")
        if b == 5: D.add("fall", sum(np.pad(S.play("tbn_fall", m, .5, .9, i, rel=.1, tilt=False), (0, 9000))[:28000] for i, m in enumerate(ch("A3 Eb4"))), D.t(b, 14), 1., .3)
        # the rhythm guitar and the electric piano
        for st, v in grid({0: "..7..7..6..7..6.", 1: "7..7..6."}.get(b, "6..7..7...6..76.") if not brk else "................"):
            if st < tun: c = [q for s_, q in PLAN[b] if s_ <= st][-1]; D.add("gtr", chop(ch(CH[c]), .085, v, D.idx("gtr"), up=st % 2 == 1, bank="gt_st"), D.t(b, st) + D.j(2.5), 1., -.42)
        for st, l, v in ((0, 2.5, .9), (3, 2.6, .8), (6, 1.7, .85), (10, 1.6, .85), (13, 2.6, .85)):
            if not brk and st < tun and not (b == 5 and st > 9) and not (b == 7 and st == 13): c = [q for s_, q in PLAN[b] if s_ <= st + 1][-1]; D.add("ep", rhodes(ch(CH[c]), D.d(b, st, l) * .92, v, D.idx("ep")), D.t(b, st) + D.j(2))
        if full: [D.add("str", strings([m + 12 for m in ch(CH[c])[1:]], D.d(b, st, (8 if len(PLAN[b]) > 1 else 16)) * .9, .85, D.idx("str"), att=.12), D.t(b, st) - .02) for st, c in PLAN[b] if st in (0, 8)]
        # bass, kick, the samba school
        bassline(D, b, BASS[b], ebass, bankname="bl_f"); kicks(D, b, [0, 4, 8, 12] if not (b == 5 or brk) else ([0, 4, 8] if b == 5 else [0, 4, 8, 12]), K)
        if b == 1: pass
        hits(D, b, "surdo", "surdo", "....9.......9..." if b % 2 == 0 else "....9.......9.76", 1., hum=1); hits(D, b, "surdo", "surdo_m", "7.......7.......", .6, hum=1)
        hits(D, b, "caixa", "sn_tight", "7336337363373364" if not brk else "8337338373383478", 1. if full or brk or b == 1 else .8, p=.12, decay=.07)
        if b < 6 or b == 7: hits(D, b, "clap", lambda v, i: clap(v, i, tail=.08), "....9.......9..." if b != 5 else "....9...........", 1. if full else .85); hits(D, b, "clapr", "clapb", "....9.......9..." if b != 5 else "....9...........", 1., p=-.2)
        hits(D, b, "tamborim", tamborim, "8.7.87.8.7.8.87.", 1., p=.46, hum=1.5)
        if full or brk or b == 1: hits(D, b, "agogo", "ago_h", "9.7....8.7......", p=-.5); hits(D, b, "agogo", "ago_l", "....87.....8.87.", p=-.42)
        hits(D, b, "pand", "pand_d", "8...7...8...7...", p=.3, hum=1.5); hits(D, b, "pand", "pand_f", ".3.6.3.6.3.6.3.6", p=.3, hum=1.5); hits(D, b, "pand", "pand_u", "..5...5...5...5.", p=.3, hum=1.5)
        hits(D, b, "shk", "shk_d", "7.4.7.4.7.4.7.4.", p=-.3, late=-2); hits(D, b, "shk", "shk_u", ".3.6.3.6.3.6.3.6", p=-.3, late=-2)
        if not brk: hits(D, b, "hho", "hh_o", "..8...8...8...8.", 1. if full else .8, p=.1, length=.17, decay=.085)
    # the whistle, the fills, the drops
    D.add("apito", S.drum("apito", 1., idx=1, length=.10), D.t(1, 15))
    [D.add("apito", S.drum("apito", 1., idx=(st == 4), length=l), D.t(6, st)) for st, l in ((11, .09), (12, .09), (14, .22))]
    for i, (st, n) in enumerate(((13, "tom_h"), (14, "tom_m"), (15, "tom_l"))): D.add("tom", S.drum(n, .85 + .05 * i, idx=i), D.t(1, st), .9, -.3 + .3 * i); D.add("tom", S.drum(n, .9, idx=i + 1), D.t(6, st), 1., -.3 + .3 * i)
    gl = sum(np.pad(vibes(m, .5, .9, i), ((i * 1500, 60000), (0, 0)))[:60000] for i, m in enumerate(ch("F5 Bb5 D6 F6"))); D.add("fx", reverse(gl, D.beat), D.t(2) - D.beat); D.add("fx", reverse(S.drum("crash", .9, idx=2), D.beat * 1.2), D.t(7) - D.beat * 1.2, .6)
    for b, v in ((2, 1.), (4, .5), (7, 1.)): D.add("crash", S.drum("crash", .9, idx=b), D.t(b), v, .22); D.add("boom", boom(v, 54), D.t(b))
    t = D.final_t = D.t(8); kicks(D, 8, (0,), K); D.add("boom", boom(1., 54), t); D.add("crash", S.drum("crash", .9, idx=1), t, 1., .22); D.add("clap", clap(1., 9), t); D.add("surdo", S.drum("surdo", 1., idx=2), t); bassline(D, 8, "0:3:Gb1", ebass, bankname="bl_f"); D.add("brass", brass(ch(BR["END"]), .40, 1., 9), t); D.add("ep", rhodes(ch("Gb3 Bb3 Db4 F4 Ab4"), .7, .95, 4), t); mel(D, 8, "0:2.6:Db6:1.08", lambda m, d, v, idx=0: horn(m, d, v, idx, "tpt"), "tpt", log="lead", p=-.1); mel(D, 8, "0:2.6:Db5:1.", sax, "sax", p=.14); D.add("flute_v", vibes(nn("F6"), .7, .9, 0), t); D.add("agogo", S.drum("ago_h", 1.), D.t(8, 3), 1., -.5); D.add("agogo", S.drum("ago_l", 1.), D.t(8, 4), 1., -.42)
    D.sections = [(0, "HOOK + VOICE", "horn tune, bass, kick and samba drums from the first sample"), (D.t(1, 8), "THE TUNE VANISHES", "only bass and samba drums under 'radioactive'"), (D.t(2), "FULL GROOVE", "trombones, strings, claps"), (D.t(4, 8), "THE SUN GOES OUT", "G flat major under the same high note"), (D.t(6), "TRUMPETS AND DRUMS", "the tune over a bare samba school, the whistle answers"), (D.t(7), "EVERYBODY", "the tune climbs"), (t, "FINAL", "expected D, got D flat")]
    return D


T = dict(bass=1.5, boom=-12, tpt=-4.0, sax=-10, tbn=-15, lead_rh=-16.5, flute=-9, flute_v=-14, brass=-9, fall=-9, gtr=-17.5, ep=-14.5, str=-19, surdo=-10, caixa=-18, clap=-13.5, clapr=-15.5, tamborim=-17.5, agogo=-13.5, pand=-23, shk=-22, hho=-15, apito=-16, tom=-14, crash=-20, fx=-15)
MIX = {"kick": {}, "boom": {}, "bass": dict(hp=36, sc=9, rel=.06, eq=((240, 1., -1.5), (1000, .9, 2.5))), "tpt": dict(hp=280, lp=9500, eq=((1300, .9, 1.),), plate=-13, room=-13, dly=-20, wide=.2), "sax": dict(hp=180, lp=8000, plate=-15, room=-13), "tbn": dict(hp=160, lp=7000, room=-12), "lead_rh": dict(hp=350, plate=-15), "flute": dict(hp=450, plate=-11, dly=-14, wide=.25), "flute_v": dict(hp=500, plate=-11, dly=-14), "brass": dict(hp=170, lp=9000, plate=-13, room=-11), "fall": dict(hp=170, plate=-12),
       "gtr": dict(hp=280, lp=7500, room=-14, sc=1), "ep": dict(hp=220, lp=5000, sc=3, chorus=.3, room=-17), "str": dict(hp=350, lp=8000, hall=-11, sc=3, rel=.18), "surdo": dict(hp=42, lp=1400, room=-15), "caixa": dict(hp=220, room=-13, punch=2), "clap": dict(hp=450, plate=-16, room=-12), "clapr": dict(hp=400, room=-10), "tamborim": dict(hp=500, room=-12), "agogo": dict(hp=450, room=-13, plate=-19), "pand": dict(hp=1500, room=-16), "shk": dict(hp=3000), "hho": dict(hp=3500, room=-20), "apito": dict(hp=900, lp=7000, room=-12, plate=-14), "tom": dict(hp=60, room=-10, plate=-14), "crash": dict(hp=500, plate=-16), "fx": dict(hp=300, hall=-12)}
RIDES = [("*", 0, 0, 2, 0, -.6)]
LEAD = ["tpt"]
