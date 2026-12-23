"""B - THE COUNTER. 122 BPM, B minor with C natural in it. The year is 1987: a grand piano on a dance floor, the FM bass of that year, a machine kit, an alto sax.

THE RIFF is chords moved as blocks under one rhythm (0 3 5 6 8 10 12): Bm Bm Bm A G Em - and then it lands on C MAJOR and stays there. The brightest chord in the bar is the wrong one,
and its top note spans a tritone from where the riff began. The riff never comes home until the very last hit.
    F# . . F# . F# E . D . G . C - - - | - - (the counter ticks: 2 . 1 1 ½ ½ ¼¼¼¼) sax: C - B - - - F# . B .
The clicks sit exactly in the holes of the riff (2 4 7 9 11): piano and counter together make one unbroken line of 16ths.
THE COUNTER is the drummer's partner: every hole the piano leaves is filled by clicks whose gaps halve and halve again. Under "radioactive" it plays alone.
Bars 5-6: the piano pumps on the off-beats and the sax sinks in two long lines, E D C# A# and D C# C B. Bar 7: the bass steals the riff. Bar 8: everybody has it."""
from band import *
from floor import *

NAME, TITLE, BPM, KEY = "THE_DEADLY_BLUE_GLOW_B", "THE COUNTER", 122, "B minor (with C major)"
LENGTH = 16.5; DLY = 60 / BPM * .75
CH = {"Bm": "F#4 B4 D5 F#5", "A": "E4 A4 C#5 E5", "G": "D4 G4 B4 D5", "C": "C4 E4 G4 C5", "Em": "G4 B4 E5 G5", "BmL": "F#3 B3 D4 F#4", "EmL": "G3 B3 D4 E4", "F#7": "F#3 A#3 C#4 E4", "CM": "G3 B3 C4 E4", "Bend": "F#4 B4 D5 F#5"}
A0 = "0:1.5:Bm 3:1.3:Bm:.95 5:.8:Bm:.9 6:1.5:A 8:1.5:G 10:1.5:Em "
RIFF = {0: A0 + "12:5.2:C:1.05", 2: A0 + "12:5.2:C:1.05", 7: A0 + "12:3.6:C:1.08"}
SAX = {1: None, 3: "6:1.7:C5:.95 8:3.4:B4:1.05:sc=1 12:1.4:F#4 14:1.5:B4:1.:fa=3", 4: "0:5.7:E5:1.05:sc=2 6:1.8:D5:.95 8:5.7:C#5:1.05 14:1.8:A#4:.9", 5: "0:5.7:D5:1.05:sc=1 6:1.8:C#5:.95 8:5.6:C5:1.1:sc=1 14:1.8:B4:.95"}
A_ = "0:1.7:B1:.95 2:.9:B2:.85 3:1.7:B1 5:.9:B1:.85 6:1.8:A1 8:1.7:G1:.9 10:.95:E1 11:.9:E2:.85 12:1.7:C2 14:.95:C2:.95 15:.95:G1:.95"
BASS = {0: A_, 1: "0:2.4:C2:.95 3:1.6:C2 5:.9:G1:.85 6:1.7:C2", 2: A_, 3: "0:2.4:C2:.95 3:1.6:C2 5:.9:G1:.85 6:1.7:C2 8:1.7:B1:.9 10:1.7:F#1 12:.95:A1:.85 13:.95:A#1:.9 14:1.8:B1",
        4: "0:1.7:E1:.9 2:.95:E2:.9 3:1.8:E1 5:.95:E2:.8 6:1.8:B1 8:1.7:F#1:.9 10:.95:F#2:.9 11:1.7:F#1 13:.95:C#2:.85 14:1.8:A#1", 5: "0:1.7:B1:.9 2:.95:B2:.9 3:1.8:B1 5:.95:B2:.8 6:1.8:F#1 8:1.7:C2:.9 10:.95:C3:.9 11:1.7:C2 13:.95:G1:.85 14:.95:C2 15:.95:A#1",
        6: "0:2.4:B1 3:1.7:B1 5:.9:B1:.9 6:1.8:A1 8:1.7:G1 10:1.8:E1 12:1.7:C2:1.05 14:.95:C2 15:.95:C3", 7: "0:1.7:B1:.95 2:.9:B2:.85 3:1.7:B1 5:.9:B1:.85 6:1.8:A1 8:1.7:G1:.9 10:.95:E1 11:.9:E2:.85 12:1.7:C2 14:.95:C2 15:.95:C2"}
PLAN = {0: "Bm A G Em C", 1: "C", 2: "Bm A G Em C", 3: "C Bm", 4: "Em9 F#7", 5: "Bm Cmaj7", 6: "Bm A G Em C", 7: "Bm A G Em C"}
ROLL = [(2, .75), (4, .8), (5, .85), (6, .85), (6.5, .85), (7, .9), (7.25, .9), (7.5, .95), (7.75, 1.)]                    # the gaps halve: 2 1 1 1/2 1/2 1/4 1/4 1/4 1/4
SOLO = [(8, .9), (10, .85), (11, .85), (12, .9), (12.5, .8), (13, .85), (13.5, .85)] + [(14 + .25 * i, .72 + .035 * i) for i in range(8)]


def score():
    D = Desk(NAME, BPM, (0, .265, .5, .77), LENGTH); K = beater(kick(53, 260, .019, .042, .075, .28, 2.0, .42))
    def tick(b, rows, g=1., f=2350., sway=.5):
        for i, (st, v) in enumerate(rows): t = D.t(b, st); D.add("tick", click(v, D.idx("tick"), f), t, g, sway * np.sin(i * 1.9)); D.hit("tick", t)
    for b in range(8):
        full = 2 <= b != 6; big = b == 7; end = 8 if b == 1 else 16; D.chords.append(dict(t=round(D.t(b), 4), name=PLAN[b]))
        # the riff: grand piano; from bar 3 on a clean guitar and short strings knock on the same door
        r = RIFF.get(b)
        if r: stabs(D, b, r, CH, piano, "piano", hum=1.5); [D.note("lead", b, st, l, m, 1.) for st, l, m in ((0, 1.5, 78), (3, 1.3, 78), (5, .8, 78), (6, 1.5, 76), (8, 1.5, 74), (10, 1.5, 79), (12, 5, 72))]
        if r and b >= 2: stabs(D, b, r, CH, lambda ms, d, v, idx=0: gline(ms[0], min(d, .22), v, idx, "gt_f"), "gtr", p=-.32, hum=2); stabs(D, b, "12:1.1:C", CH, lambda ms, d, v, idx=0: spic(ms + [ms[-1] + 12], .2, v, idx), "hitstr"); stabs(D, b, "12:1.1:C", CH, lambda ms, d, v, idx=0: brass([ms[0] - 12, ms[2] - 12, ms[0] + 12], d, v, idx), "brass")
        if big: mel(D, b, "0:1.5:F#4 3:1.3:F#4 5:.8:F#4 6:1.5:E4 8:1.5:D4 10:1.5:G4 12:3.4:C4:1.05", sax, "sax", tr=12, growl=.3); stabs(D, b, "0:1.1:Bm 6:1.1:A 8:1.1:G 10:1.1:Em", CH, lambda ms, d, v, idx=0: brass([ms[0] - 12, ms[2] - 12, ms[0] + 12], d, v, idx), "brass", vel=.85)
        if b in (4, 5): stabs(D, b, {4: "2:1:EmL 5:.8:EmL:.8 6:1.3:EmL 10:1:F#7 13:.8:F#7:.8 14:1.3:F#7", 5: "2:1:BmL 5:.8:BmL:.8 6:1.3:BmL 10:1:CM 13:.8:CM:.8 14:1.3:CM"}[b], {k: " ".join(x for x in v.split()) for k, v in CH.items()}, lambda ms, d, v, idx=0: piano([m + 12 for m in ms] + [ms[0]], d, v, idx), "piano2"); [D.add("pad", strings(ch(CH[c]), D.d(b, s, 8) * .95, .85, D.idx("pad"), att=.10), D.t(b, s) - .02) for s, c in ((0, "EmL" if b == 4 else "BmL"), (8, "F#7" if b == 4 else "CM"))]
        if SAX.get(b): mel(D, b, SAX[b], sax, "sax", log="lead" if b in (4, 5) else "answer", hum=3, late=4)
        # bass and drums
        bassline(D, b, BASS[b], fmbass); ks = [x for x in (0, 4, 8, 12) if x < end] if b != 6 else [0, 8, 12]; kicks(D, b, ks, K)
        if b in (3, 5, 7): kicks(D, b, [15], K, .6)
        sn = "....9.......9..5" if b % 2 else "....9.....4.9..."
        hits(D, b, "snare", lambda v, i: snare(v, i, 188, .085, 1., 1500), sn, 1. if full else .85, upto=end); hits(D, b, "snr", "sn_rim", sn, 1., upto=end, decay=.10); hits(D, b, "clap", lambda v, i: clap(v, i, tail=.10, tone=1050), "....9.......9..." if b != 6 else "....9..6....9.6.", 1., upto=end)
        if b != 6: hits(D, b, "hat", lambda v, i: hat(v, .020, i, 1.18, 8000), "8463846384638463" if full else "8.6.8.6.8.6.8.6.", p=-.2, upto=end, hum=1.5); hits(D, b, "oh", lambda v, i: hat(v, .06, i + 50, 1., 6600, .05), "..9...9...9...9.", p=.12, upto=end, hum=1)
        if b == 6: hits(D, b, "oh", lambda v, i: hat(v, .06, i + 50, 1., 6600, .05), "..9...9...9...9.", p=.12, hum=1)
        if full: hits(D, b, "conga", "quinto", "..5..7..6..5..7.", p=.40, late=4); hits(D, b, "conga", "tumba", "7.....68......6.", p=.30, late=4)
        if b in (4, 5): hits(D, b, "bellc", "cowbell", "9..6..8.6..8..6.", p=-.45, late=2)
        # the counter
        if b == 1: tick(b, ROLL + SOLO, 1.7)
        if b == 3: tick(b, ROLL)
        if b == 6: tick(b, [(2, .8), (4, .8), (7, .85), (9, .85), (11, .85)] + [(13, .9), (13.5, .9), (14, .9), (14.25, .9), (14.5, .95), (14.75, .95), (15, 1.), (15.25, 1.), (15.5, 1.), (15.75, 1.)], 1.1)
        if b in (0, 2, 7): tick(b, [(2, .8), (4, .75), (7, .85), (9, .75), (11, .9)], .8)
        if b in (4, 5): tick(b, [(st, .35 + .4 * float(D.r.random())) for st in range(16) if D.r.random() < .42], .55, 2650., .6)
    for b, st, n in ((6, 14, "tom_m"), (6, 15, "tom_l")): D.add("tom", S.drum(n, .85), D.t(b, st), 1., .3 - .15 * (st - 12))
    pr = piano(ch(CH["Bm"]), 1.2, 1., 4); D.add("fx", reverse(pr, D.beat * 1.5), D.t(2) - D.beat * 1.5); D.add("fx", reverse(S.drum("crash", .9, idx=2), D.beat * 1.5), D.t(4) - D.beat * 1.5, .5); D.add("fx", reverse(pr, D.beat), D.t(7) - D.beat)
    for b, v in ((2, 1.), (4, .8), (7, 1.)): D.add("crash", S.drum("crash", .9, idx=b), D.t(b), v, -.25); D.add("boom", boom(v, 52), D.t(b))
    # home at last, then the counter runs down
    t = D.final_t = D.t(8); kicks(D, 8, (0,), K); D.add("boom", boom(1., 52), t); D.add("crash", S.drum("crash", .9, idx=1), t, 1., -.25); D.add("snare", snare(1., 77, 188, .10, 1., 1500), t); D.add("clap", clap(1., 78), t); bassline(D, 8, "0:3:B1", fmbass); stabs(D, 8, "0:3.4:Bend", CH, piano, "piano"); D.add("brass", brass(ch("F#3 B3 F#4 B4"), .24, 1., 9), t); D.add("hitstr", spic(ch("F#4 B4 D5 B5"), .22, 1., 9), t); mel(D, 8, "0:2.6:B4:1.:fa=1", sax, "sax", growl=.3)
    D.note("lead", 8, 0, 3, 78, 1.); tick(8, [(3, .9), (4, .8), (5.5, .75), (7.5, .7)], 1.)
    D.sections = [(0, "HOOK + VOICE", "piano riff, FM bass, kit from the first sample"), (D.t(1, 8), "THE COUNTER ALONE", "band out; clicks double under 'radioactive'"), (D.t(2), "FULL GROOVE", "riff, clicks, sax answer"), (D.t(4), "SAX", "off-beat piano, one long chromatic slide"), (D.t(6), "THE BASS STEALS THE RIFF", "bass, claps and counter only"), (D.t(7), "EVERYBODY", "riff in piano, sax, horns, guitar"), (t, "FINAL", "B minor at last; the counter runs down")]
    return D


T = dict(bass=1.4, boom=-11, piano=-5.5, piano2=-7.5, gtr=-18, hitstr=-11, brass=-11, sax=-8, pad=-16, snare=-9.5, snr=-13, clap=-10.5, hat=-16.5, oh=-15.5, conga=-17, bellc=-15.5, tick=-10, tom=-12, crash=-17, fx=-14)
MIX = {"kick": {}, "boom": {}, "bass": dict(hp=34, sc=8, rel=.07, eq=((250, 1., -1.5), (1100, .9, 1.5))), "piano": dict(hp=210, eq=((420, 1., -2.5), (3200, .8, 2.5)), punch=2, plate=-19, room=-15, dly=-21), "piano2": dict(hp=230, eq=((420, 1., -2.), (3200, .8, 2.)), room=-15, plate=-18, sc=2), "gtr": dict(hp=160, lp=5500, room=-14), "hitstr": dict(hp=300, plate=-12, room=-12), "brass": dict(hp=180, lp=9000, plate=-13, room=-12),
       "sax": dict(hp=190, lp=9000, eq=((900, 1., 1.), (2800, 1.2, -1.)), plate=-13, dly=-14, room=-16, wide=.2), "pad": dict(hp=250, lp=6000, hall=-10, sc=4, rel=.2), "snare": dict(hp=140, plate=-13, room=-13), "snr": dict(hp=200, plate=-14, room=-12), "clap": dict(hp=450, room=-12, plate=-16), "hat": dict(hp=6000), "oh": dict(hp=4500, sc=2), "conga": dict(hp=140, room=-13), "bellc": dict(hp=400, room=-15), "tick": dict(hp=250, room=-10, dly=-17), "tom": dict(hp=60, room=-10, plate=-13), "crash": dict(hp=500, plate=-16), "fx": dict(hp=300, hall=-13)}
RIDES = [("*", 0, 0, 2, 0, -.6)]
LEAD = ["piano", "sax"]
