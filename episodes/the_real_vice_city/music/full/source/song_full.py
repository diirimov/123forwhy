"""THE REAL VICE CITY, the whole song. 138 BPM, 39 bars, 68.000 s. D minor (the last chorus in E minor).

It grows out of the approved demo C (song_c.py: the whistled tune, the gallop, Little Havana, the stand-off). Every new part is made of the same five notes:
  RACE      the tune upside down: it falls first, then climbs, F G A Bb, while the floor walks down against it; a Gretsch is picked like a surf guitar
  NIGHT     the only new melody, a tenor saxophone that always comes in after the beat; its riff returns inside the long notes of the last chorus
  THE BILL  the first four notes at half speed, a man whistling alone in an empty street
  THE NET   only the head of the tune, a step higher in every bar over a floor that does not move
  THE TRIAL the head on tiptoe, plucked; a snare roll holds its breath
  VERDICT   the tune in major. It lasts two bars
  THE FALL  the tune a tone higher with the night's riff answering underneath; then only its head, struck three times, each time a half step lower: E, E flat, D
  HOME      the whistler, the Gretsch, the horse, as at the beginning. This time it ends."""
import song_c as C
from vice import *
from song_c import R1, R2, R3, R4, R9, T1, T2, T3, T4, T9, gallop, tumbao
BPM, SW, UP, LUFS, CEIL, LOOP = 138, .5, 0, -12.5, -2.3, False
NAME = "THE_REAL_VICE_CITY_MUSIC"; LENGTH = 68.; FADE = .35
BARS = [16, 16, 8] + [16] * 4 + [8] + [16] * 16 + [8] + [16] * 6 + [8] + [16] * 9; DROP, END = 3, (40, 8)
A, SO, RACE, NIGHT, BILL, NET, BUST, TRIAL, MAJ, TURN, FALL, DOORS, HOME = 3, 7, 8, 12, 16, 20, 24, 25, 29, 31, 32, 36, 38


def tr(tx, k):
    """a written line, k semitones higher"""
    return " | ".join(" ".join([q.split()[0], q.split()[1], NM(nn(q.split()[2]) + k)] + q.split()[3:]) for q in tx.split("|"))


# ---- the tune and its children
P1 = "0 2.8 F5 1. | 3 .9 E5 .85 | 4 1.8 D5 .95 | 6 1.8 A4 .9 | 8 3.8 D5 1. | 12 1.8 E5 .95 | 14 1.8 F5 .95"; P2 = "0 2.8 G5 1. | 3 .9 F5 .85 | 4 1.8 E5 .95 | 6 1.8 C5 .9 | 8 3.8 E5 1. | 12 1.8 F5 .95 | 14 1.8 G5 .95"
P3 = "0 2.8 A5 1. | 3 .9 G5 .85 | 4 1.8 F5 .95 | 6 1.8 D5 .9 | 8 3.8 F5 1. | 12 1.8 G5 .95 | 14 1.8 A5 .95"; P4 = "0 3.8 Bb5 1. | 4 1.8 A5 .95 | 6 1.8 G5 .95 | 8 1.8 E5 1. | 10 1.8 C#5 .95 | 12 3.4 A4 1."
Q1 = "0 2.8 D5 | 3 .9 C5 | 4 1.8 A4 | 6 1.8 F4 | 8 3.8 A4 | 12 1.8 C5 | 14 1.8 D5"; Q2 = "0 2.8 E5 | 3 .9 D5 | 4 1.8 C5 | 6 1.8 G4 | 8 3.8 C5 | 12 1.8 D5 | 14 1.8 E5"; Q3 = "0 2.8 F5 | 3 .9 E5 | 4 1.8 D5 | 6 1.8 Bb4 | 8 3.8 D5 | 12 1.8 E5 | 14 1.8 F5"; Q4 = "0 3.8 G5 | 4 1.8 E5 | 6 1.8 E5 | 8 1.8 C#5 | 10 1.8 A4 | 12 3.4 E4"
N1 = "2 .8 D5 .9 | 3 1.7 F5 1. | 5 .8 D5 .9 | 6 2.7 Bb4 1. | 11 .8 G4 .85 | 12 1.6 Bb4 .95 | 14 1.6 C5 .95"; N2 = "0 2.7 E5 1. | 3 .8 D5 .9 | 4 1.6 Bb4 .95 | 6 2.7 D5 1. | 12 1.6 C5 .9 | 14 1.6 Bb4 .9"
N3 = "2 .8 C5 .9 | 3 1.7 E5 1. | 5 .8 C5 .9 | 6 2.7 A4 1. | 11 .8 F4 .85 | 12 1.6 G4 .95 | 14 1.6 A4 .95"; N4 = "0 2.7 C#5 1. | 3 .8 E5 .9 | 4 1.6 G5 .95 | 6 2.7 A5 1. | 10 .8 G5 .9 | 11 .8 E5 .9 | 12 3.4 C#5 1."
W1 = "0 5.6 D5 1. | 6 1.8 A4 .85 | 8 3.8 D5 .95 | 12 3.8 C5 .95"; W2 = "0 11.4 F5 1. | 12 1.8 D5 .9 | 14 1.8 C5 .85"; W3 = "0 5.6 D5 1. | 6 1.8 Bb4 .85 | 8 3.8 D5 .95 | 12 3.8 F5 .95"; W4 = "0 7.6 A5 1. | 8 3.8 G5 .95 | 12 3.6 E5 .95"
HEAD = "0 2.6 D5 1. | 3 .8 A4 .9 | 4 1.6 D5 1. | 6 1.4 C5 1."
S1 = "0 .9 D5 1. | 3 .9 D5 .85 | 4 .9 E5 .9 | 6 1.6 F5 1. | 10 .8 E5 .85 | 11 .8 D5 .85 | 12 1.6 A4 1."; S2 = "0 .9 C#5 1. | 3 .9 C#5 .85 | 4 .9 D5 .9 | 6 1.6 E5 1. | 10 .8 D5 .85 | 11 .8 C#5 .85 | 12 1.6 G4 1."
S3 = "0 .9 D5 1. | 3 .9 D5 .85 | 4 .9 F5 .9 | 6 1.6 G5 1. | 10 .8 Ab5 .9 | 11 1.7 G5 1. | 13 .8 F5 .85 | 14 1.7 D5 1."; S4 = "0 .9 C#5 1. | 3 .9 E5 .9 | 4 .9 G5 .95 | 6 1.6 A5 1."
M1 = "0 2.8 D5 1. | 3 .9 A4 .85 | 4 1.8 D5 .95 | 6 .9 C#5 .95 | 8 5.6 F#5 1. | 14 .9 D5 .9 | 15 .9 E5 .9"; M2 = "0 2.8 G5 1. | 3 .9 D5 .85 | 4 1.8 G5 .95 | 6 1.8 F#5 .95 | 8 3.8 A5 1. | 12 1.8 G5 .95 | 14 1.8 F#5 .95"
V1 = "0 2.8 A4 | 3 .9 F#4 | 4 1.8 A4 | 6 1.8 A4 | 8 5.6 D5 | 14 .9 A4 | 15 .9 A4"; V2 = "0 2.8 D5 | 3 .9 B4 | 4 1.8 D5 | 6 1.8 D5 | 8 3.8 E5 | 12 1.8 E5 | 14 1.8 D5"
X1 = "0 3.6 G4 | 4 3.6 E4 | 10 .8 E4 | 11 1.7 G4 | 13 .8 E4 | 14 1.8 B3"; X2 = "0 3.6 A4 | 4 3.6 E4 | 10 .8 C#4 | 11 1.7 E4 | 13 .8 C#4 | 14 1.8 A3"; X3 = "0 3.6 G4 | 4 3.6 E4 | 10 .8 E4 | 11 1.7 G4 | 13 .8 E4 | 14 1.8 C4"; X4 = "0 2.8 D#4 | 3 .9 F#4 | 4 1.8 A4 | 6 1.8 F#4 | 8 1.8 E4 | 10 1.8 D#4 | 12 3.4 F#4"
KNOCK = "0 2.6 D5 1. | 3 .8 A4 .95 | 4 1.9 D5 1."
LEADT = {0: R1, 1: R2, 3: R1, 4: R2, 5: R3, 6: R4, 8: P1, 9: P2, 10: P3, 11: P4, 12: N1, 13: N2, 14: N3, 15: N4, 16: W1, 17: W2, 18: W3, 19: W4, 20: HEAD, 21: tr(HEAD, 1), 22: tr(HEAD, 3), 23: "0 2.6 G5 1. | 3 .8 D5 .9 | 4 1.6 G5 1. | 6 1.4 F5 1.", 25: S1, 26: S2, 27: S3, 28: S4, 29: M1, 30: M2,
         32: tr(R1, 2), 33: tr(R2, 2), 34: tr(R3, 2), 35: tr(R4, 2), 36: tr(KNOCK, 2), 37: tr(KNOCK, 1), 38: R1, 39: R2, 40: R9}
THIRD = {3: T1, 4: T2, 5: T3, 6: T4, 8: Q1, 9: Q2, 10: Q3, 11: Q4, 29: V1, 30: V2, 32: tr(T1, 2), 33: tr(T2, 2), 34: tr(T3, 2), 35: tr(T4, 2), 40: T9}
TRUMPETS = (3, 4, 5, 6, 8, 10, 11, 29, 30, 32, 33, 34, 35, 40)
CH = {"Dm": "A3 D4 F4", "G7": "B3 D4 F4", "Bb": "Bb3 D4 F4", "A7": "A3 C#4 G4", "Eb": "Bb3 Eb4 G4", "C": "C4 E4 G4", "Gm": "Bb3 D4 F4", "C7": "Bb3 E4 G4", "Fj": "A3 C4 E4", "F": "A3 C4 F4", "Eb/D": "Bb3 Eb4 G4", "F/D": "A3 C4 F4", "G/D": "B3 D4 G4", "D": "A3 D4 F#4", "G": "B3 D4 G4", "Bbm": "Bb3 Db4 F4", "B7": "A3 D#4 F#4", "Em": "B3 E4 G4", "A/C#": "A3 C#4 G4", "Cj": "C4 E4 G4", "Gm6": "Bb3 D4 E4", "Ebm": "Bb3 Eb4 Gb4"}
PLAN = {0: "Dm", 1: "G7", 2: "A7", 3: "Dm", 4: "G7", 5: "Bb", 6: "A7 8:Dm 10:A7", 7: "Eb", 8: "Dm", 9: "C", 10: "Bb", 11: "A7", 12: "Gm", 13: "C7", 14: "Fj", 15: "A7", 16: "Dm", 17: "F", 18: "Bb", 19: "A7", 20: "Dm", 21: "Eb/D", 22: "F/D", 23: "G/D 8:A7", 24: "Eb",
        25: "Dm", 26: "A7", 27: "Gm6", 28: "A7", 29: "D 6:A7 7:D", 30: "G 6:D 8:A7 14:D", 31: "Bbm 4:B7", 32: "Em", 33: "A/C#", 34: "Cj", 35: "B7 8:Em 10:B7", 36: "Em", 37: "Ebm", 38: "Dm", 39: "G7", 40: "Bb 4:C 6:A7 8:Dm"}
PLAN = {b: [(int(q.split(":")[0]), q.split(":")[1]) if ":" in q else (0, q) for q in t.split()] for b, t in PLAN.items()}
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
chord = lambda b, st: [nn(x) for x in CH[at(b, st)].split()]


# ---- the floor
def club(r, up, f, g, h):
    """the night bass: long root, a pop, a push onto step 7, a walk into the next bar"""
    return f"0 2.4 {r} 1. | 3 .8 {up} .95 | 4 1.5 {r} .9 | 6 .8 {f} .9 | 7 2.4 {r} 1. | 10 .8 {up} .92 | 11 .8 {f} .9 | 12 1.5 {r} .95 | 14 .85 {g} .92 | 15 .85 {h} .95"


hoof = lambda r, f, x="": gallop((r, r, r), (f, f, f), (r, r, r), (x or r, x or r, x or r))
sw = lambda r, u, f, x="": gallop((r, r, u), (f, f, r), (r, r, u), (x or f, x or f, x or r))
BASS = {**{b: C.BASS[b] for b in range(8)}, 8: sw("D2", "D3", "A1", "C2"), 9: sw("C2", "C3", "G1", "C2"), 10: sw("Bb1", "Bb2", "F1", "Bb1"), 11: sw("A1", "A2", "E1", "A1"),
        12: club("G1", "G2", "D2", "F1", "G1"), 13: club("C2", "C3", "G1", "E1", "G1"), 14: club("F1", "F2", "C2", "F1", "G1"), 15: club("A1", "A2", "E1", "B1", "C#2"),
        16: "0 6.6 D2 .95 | 8 3.4 D2 .8 | 12 1.6 D2 .8 | 14 1.6 D2 .8", 17: "0 6.6 C2 .95 | 8 3.4 C2 .8 | 12 1.6 C2 .8 | 14 1.6 C2 .8", 18: "0 3.6 Bb1 .95 | 4 1.6 Bb1 .85 | 6 1.6 Bb1 .85 | 8 3.6 Bb1 .95 | 12 1.6 Bb1 .85 | 14 1.6 Bb1 .85", 19: gallop(("A1", "A1", "A1"), ("A1", "A1", "A1"), ("A1", "A1", "A1"), ("A1", "B1", "C#2")),
        20: hoof("D2", "D2"), 21: hoof("D2", "D2"), 22: hoof("D2", "D2"), 23: gallop(("D2", "D2", "D2"), ("D2", "D2", "D2"), ("A1", "A1", "A1"), ("A1", "B1", "C#2")), 24: "0 1.2 Eb2 1.",
        25: "0 1.4 D2 1. | 3 .8 D2 .85 | 4 1.4 A1 .95 | 6 1.4 D2 .9 | 8 1.4 D2 1. | 11 .8 D2 .85 | 12 1.4 A1 .95 | 14 1.4 F2 .9", 26: "0 1.4 E2 1. | 3 .8 E2 .85 | 4 1.4 A1 .95 | 6 1.4 E2 .9 | 8 1.4 A1 1. | 11 .8 A1 .85 | 12 1.4 E2 .95 | 14 1.4 A1 .9",
        27: "0 1.4 Bb1 1. | 3 .8 Bb1 .85 | 4 1.4 G1 .95 | 6 1.4 Bb1 .9 | 8 1.4 G1 1. | 11 .8 G1 .85 | 12 1.4 Bb1 .95 | 14 1.4 G1 .9", 28: "0 1.4 A1 1. | 3 .8 A1 .85 | 4 1.4 A1 .95 | 6 1.4 A1 .95",
        29: tumbao("D2", "D3", "A1", z="F#1"), 30: "0 1.6 G1 1. | 2 .75 G1 .85 | 3 .8 G2 .92 | 4 1.6 D2 1. | 6 .75 F#1 .85 | 7 1.7 A1 1. | 10 .75 A1 .85 | 11 .9 A2 1.", 31: "0 1.2 Bb1 1. | 5 .8 B1 .9 | 6 .9 B1 .95 | 7 .9 D#2 1.",
        32: tumbao("E2", "E3", "B1", z="D2"), 33: tumbao("C#2", "C#3", "A1", z="C#2"), 34: tumbao("C2", "C3", "G1", z="C2"), 35: tumbao("B1", "B2", "F#1", "E2", "B1", "A1").replace("10 .75 E2", "10 .75 B1"), 36: "0 2.6 E2 1. | 3 .8 B1 .95 | 4 1.6 E2 1.", 37: "0 2.6 Eb2 1. | 3 .8 Bb1 .95 | 4 1.6 Eb2 1. | 14 .75 A1 .85 | 15 .8 C#2 .92",
        38: C.BASS[0], 39: C.BASS[1], 40: C.BASS[9]}
HAV, RIDE, CLUB, FIESTA = (3, 4, 5, 6, 29, 30, 32, 33, 34, 35), (8, 9, 10, 11), (12, 13, 14, 15), (29, 30, 32, 33, 34, 35)
STOP = {7: 1, 24: 1, 28: 8, 30: 12, 31: 1, 36: 6, 37: 6, 40: 9}
SEC = lambda b: next(n for n, r in (("open", (0, 1, 2)), ("hav", HAV + (40,)), ("ride", RIDE), ("club", CLUB), ("bill", (16, 17, 18, 19)), ("net", (20, 21, 22, 23)), ("trial", (25, 26, 27, 28)), ("home", (38, 39)), ("stop", (7, 24, 31, 36, 37))) if b in r)


def rhythm(D):
    KK = dict(f1=52, f0=235, tp=.019, hold=.048, dec=.08, length=.30, g=2., click=.45, real=.45)
    for b in range(41):
        k = SEC(b); E = BARS[b]; stop = STOP.get(b, E); cut = lambda p: "".join(c if i < stop else "." for i, c in enumerate(p.replace(" ", ""))); four = [s for s in (0, 4, 8, 12) if s < stop]
        thump(D, b, {"stop": [s for s in ((0,) if b in (7, 24, 31) else (0, 3, 4))]}.get(k, four), .86 if k == "bill" and b < 18 else .92 if k == "trial" else 1., **KK)
        if b in (36, 37): thump(D, b, [8, 12], .8, **KK)
        full = k in ("hav", "ride", "club")
        if full: smack(D, b, [s for s in (4, 12) if s < stop], 1., .9, 1., rim_=1, crowd=.9 if k == "club" or b in FIESTA else .7, synth=.5 if k == "club" else .4)
        if k in ("open", "home") and b != 2:
            for st, p in ((4, -.3), (12, .3)): D.add("whip", S.drum("slap", .99) * 10, D.t(b, st) - .002, 1. if st == 12 else .6, p); D.add("clap", S.drum("clap_g", .9) * 10, D.t(b, st) + .002, .7, -p); D.note("whip", b, st, 1, 38, 1.)
        if k in ("open", "home", "hav", "ride"):
            hits(D, b, cut("7.45 7.45 7.45 7.45"), "wood", "hoof", 1.3 if k == "ride" else 1., -.3, -5); hits(D, b, cut("6.78 6.78 6.78 6.78"), "maraca", "shak", 1., .45, hum=.002); hits(D, b, cut("..8. ..8. ..8. ..8."), "tamb", "tamb", 1., .3)
        if k in ("hav", "ride"):
            hats(D, b, cut("7465 7465 7465 7465"), "hh_c", "hat", -.2); [D.add("ohat", S.drum("hh_h", v, length=.14) * 10, D.t(b, i), 1., -.2) for i, v in steps(cut("..9. ..9. ..9. ..9."))]
        if k == "hav": hits(D, b, cut("9..7 8.7. 9..7 8.77"), "cow", "cow", 1., .35, -1); hits(D, b, cut("7..6 ..78 7..6 .678"), "conga", "conga", 1., .45); hits(D, b, cut("..6. ..7. ..6. 7..."), "tumba", "conga", 1., -.4)
        if k == "ride": hits(D, b, cut("7.56 ..56 7.56 ..67"), "sn_g", "march", 1., .1); hits(D, b, cut("8.67 8.67 8.67 8.67"), "tom_l", "toms", .55, -.3, -3)
        if k == "club":
            hats(D, b, "8365 8365 8365 8356", "hh_c", "hat", -.25); [D.add("ohat", S.drum("hh_h", v, length=.16) * 10, D.t(b, i), 1., -.25) for i, v in steps("..9. ..9. ..9. ..9.")]; hits(D, b, "5387 5387 5387 5387", "egg", "shak", 1., .5, hum=.003); hits(D, b, "8... 7..6 8... 7.6.", "cow", "cow", 1., .3, 1); hits(D, b, "6.47 .57. 6.47 .576", "conga", "conga", 1., .45)
        if k == "bill":
            [D.add("tick", rim(.8 if s % 8 == 4 else .5, 1500, 460, .012), D.t(b, s), 1., .3) for s in ((4, 12) if b < 18 else (4, 10, 12))]; hits(D, b, "...4 ..5. ...4 ..5." if b < 18 else "..5. ..6. ..5. .567", "maraca", "shak", .8, .4)
            if b == 19: hats(D, b, "6.45 6.45 6.45 6.56", "hh_c", "hat", -.2)
        if k == "net":
            hats(D, b, "7465 7465 7465 7465", "hh_c", "hat", -.2); hits(D, b, "9.6. 8.6. 9.6. 8.6.", "wood", "clock", 1., .35, 4); hits(D, b, "..7. ..7. ..7. ..7.", "wood", "clock", .8, .35, -1)
            if b >= 21: smack(D, b, [4, 12], .85, .5, 1., rim_=0, crowd=.6)
            hits(D, b, {20: ".... .... ..45 6.67", 21: ".... .... ..45 6.67", 22: ".... .... ..56 7678", 23: "..4. .5.5 5656 6789"}[b], "sn", "roll", 1., .05)
        if k == "trial":
            [D.add("snap", S.drum("snap", .9) * 10, D.t(b, s) + D.hum(.003), 1., p) for s in (4, 12) if s < stop for p in (-.45, .45)]; hits(D, b, cut("...6 ..5. ...6 ..5."), "cross", "tick", 1., -.3); hits(D, b, cut("6.45 6.45 6.45 6.45"), "egg", "shak", .7, .45)
        if b == 28:
            for i in range(12): D.add("roll", S.drum("sn_g" if i < 5 else "sn", .30 + .042 * i) * 10, D.t(b, 8 + i * .5) + D.hum(.0015), .35 + .045 * i, .06 * (-1) ** i)
    T3 = ((3, "timb_h", .8, 3), (4, "timb_h", .9, 3), (5, "timb_h", .85, 3), (6, "timb_l", .95, 2), (6.5, "timb_h", .8, 3), (7, "timb_l", 1., 0), (7.5, "timb_l", .95, 0)); TA = ((13, "timb_h", .9, 3), (14, "timb_l", .95, 1), (15, "timb_l", 1., 0)); TB = ((6, "timb_h", .9, 3), (6.5, "timb_h", .85, 3), (7, "timb_l", 1., 1), (7.5, "timb_l", 1., 0)); TC = ((14, "timb_h", .8, 3), (15, "timb_h", .9, 3))
    TD = ((10, "timb_h", .8, 3), (11, "timb_h", .85, 3), (12, "timb_h", .9, 3), (12.5, "timb_l", .85, 1), (13, "timb_h", .9, 3), (14, "timb_l", .95, 1), (14.5, "timb_l", .9, 1), (15, "timb_l", 1., 0), (15.5, "timb_l", 1., 0))
    for b, F in ((2, T3), (4, TC), (6, TA), (7, TB), (9, TC), (11, TD), (13, TC), (15, TA), (23, TD), (31, TB), (33, TC), (35, TD), (37, ((14, "timb_h", .8, 3), (15, "timb_l", .95, 0))), (40, ((6, "timb_h", .9, 3), (7, "timb_l", 1., 0)))):
        for i, (st, n, v, q) in enumerate(F): D.add("timb", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., (-.3, .3)[i % 2])
    for b, st, v in ((3, 0, 1.), (5, 0, .6), (8, 0, 1.), (10, 0, .6), (12, 0, .9), (20, 0, .5), (29, 0, 1.), (32, 0, 1.), (34, 0, .7), (36, 0, .8), (37, 0, .8), (40, 8, 1.)): D.add("crash", S.drum("crash", .95) * 10, D.t(b, st), v, .12); D.add("timp", S.drum("timp", .95) * 10, D.t(b, st), v)
    for b, v in ((7, 1.2), (24, 1.2), (31, 1.2)): D.add("whip", S.drum("slap", .99) * 10, D.t(b, 0), v); D.note("whip", b, 0, 1, 38, 1.)
    D.add("whip", S.drum("slap", .99) * 10, D.t(40, 12), 1.3, .2); D.note("whip", 40, 12, 1, 38, 1.)
    for st, v in ((2.5, .6), (4, .8)): D.add("spur", S.drum("sleigh", .9) * 10, D.t(7, st), v, .4)
    # the handcuffs: a ratchet, twice; the cell doors: iron
    for st, v in ((3, .9), (3.5, .9), (4, 1.), (5, .9), (5.5, 1.)): D.add("cuffs", S.drum("claves", v, pitch=7) * 10, D.t(24, st), .7, .15); D.add("cuffs", hp(S.drum("tri_m", v, pitch=-5) * 10, 1500), D.t(24, st), .8, .15)
    D.note("cuffs", 24, 3, 2, 60, 1.); D.note("cuffs", 24, 5, 1, 60, 1.)
    for b in (36, 37):
        for st, v in ((6, 1.),): D.add("iron", S.drum("tom_l", 1., pitch=-7) * 10, D.t(b, st), v); D.add("iron", S.drum("timp", .99, pitch=-3) * 10, D.t(b, st), v * .8); D.add("iron", S.play("tube", nn("D4") - (0 if b == 36 else 1), .8, 1., 0, .4, tilt=False) * 4, D.t(b, st), .5); D.note("door", b, st, 4, 40, 1.)
    D.add("rise", swell(D.beat * 2, 5, 600, 7500, 2.6), D.t(20) - D.beat * 2 - .004, .8); D.add("rise", swell(D.beat * 2, 6, 600, 7500, 2.6), D.t(29) - D.beat * 2 - .004, .9); D.add("rise", swell(D.beat, 7, 700, 8000, 2.2), D.t(12) - D.beat - .004, .6)
    L = basslines(D, BASS, .9, .0008); subline(D, [(t, d, m if m < 45 else m - 12, to, v) for t, d, m, to, v in L], bal=.55, g=1.5, dec=1.6, punch_=7, harm=.15); synthbass(D, "full_moog", {**MOOG, "a_filter_1_cutoff": 200}, L, "synb")
    for t, d, m, to, v in L: D.add("bass", bass_note(dict(jbass=.7, finger=.5), m, d, v, D.k("pk"), sub=0., bright=1.2, pop=.7 if D.t(12) - .01 < t < D.t(16) - .01 and m >= 41 else .2), t)
    return D


MON = [(0, 1, 0), (2, 0, 1), (3, 2, 0), (5, 1, 1), (6, 0, 0), (8, 2, 1), (9, 1, 0), (11, 0, 1), (12, 2, 0), (14, 1, 1)]
GRETSCH = {0: "8 1. D3 | 9 1. F3 | 10 1.8 A3 | 12 1.9 G3", 1: "8 1. D3 | 9 1. F3 | 10 1.8 G3 | 12 1.9 F3", 2: "0 1. E3 | 1 1. G3 | 2 1.8 A3 | 4 3.6 A2", 3: "9 1. A2 | 10 1. D3 | 11 2.6 F3", 4: "9 1. B2 | 10 1. D3 | 11 2.6 G3", 5: "9 1. Bb2 | 10 1. D3 | 11 2.6 F3", 6: "8 1.8 F3 | 10 1.8 E3 | 12 3.4 A2", 9: "0 2.8 G3 | 3 .9 F3 | 4 1.8 E3 | 6 1.8 C3 | 8 3.8 E3 | 12 1.8 F3 | 14 1.8 G3",
           16: "6 1.8 A2 | 8 1. D3 | 9 1. F3 | 10 5.5 A3", 17: "2 1.8 A2 | 4 1.8 C3 | 6 9. F3", 18: "6 1.8 F2 | 8 1. Bb2 | 9 1. D3 | 10 5.5 F3", 19: "0 3.6 E3 | 4 3.6 G3 | 8 7.4 A2", 20: "8 1. D3 | 10 1. D3 | 11 1. D3 | 12 1. F3 | 14 1.8 A3", 21: "8 1. D3 | 10 1. D3 | 11 1. D3 | 12 1. G3 | 14 1.8 Bb3", 22: "8 1. D3 | 10 1. D3 | 11 1. D3 | 12 1. A3 | 14 1.8 C4", 23: "8 1. A2 | 10 1. A2 | 11 1. A2 | 12 1. A2 | 14 1. B2 | 15 1. C#3",
           25: "7 1.8 A2 | 14 1.8 A2", 26: "7 1.8 E3 | 14 1.8 A2", 27: "7 1.8 Bb2 | 14 1.8 Bb2", 29: "9 1. A2 | 10 1. D3 | 11 2.6 F#3", 30: "3 1. B2 | 4 1.8 D3", 35: "8 1.8 G3 | 10 1.8 F#3 | 12 3.4 B2", 38: "8 1. D3 | 9 1. F3 | 10 1.8 A3 | 12 1.9 G3", 39: "8 1. D3 | 9 1. F3 | 10 1.8 G3 | 12 1.9 F3", 40: "8 7 D3"}


def band(D):
    lead = lambda b: [(st, l, m, v, fl) for st, l, m, v, fl in line(LEADT[b])]
    for b in LEADT:
        for st, l, m, v, fl in lead(b): D.note("lead", b, st, l, m, v)
    # ---- the whistler: alone at both ends and in the empty street, an octave lower inside the last chorus
    for i, (bs, oc) in enumerate((((0,), ((12, 1.),)), ((1,), ((12, 1.),)), ((16, 17), ((12, .95),)), ((18,), ((12, .95),)), ((19,), ((0, .8), (12, .5))), ((32,), ((0, 1.), (12, .28))), ((33,), ((0, 1.), (12, .25))), ((34,), ((0, 1.),)), ((35,), ((0, 1.),)), ((38,), ((12, 1.),)), ((39,), ((12, .95),)), ((40,), ((0, .8), (12, .45))))):
        for o, g in oc: y, t = whistle([(D.t(b, st), D.d(b, st, l), m + o, v, fl) for b in bs for st, l, m, v, fl in lead(b)], i); D.add("whis", y, max(t - .006, 0), g, 0.)
    # ---- the Gretsch
    tw = lambda b, st, l, n, v=1., **k: (D.add("gtr", twang(nn(n), D.d(b, st, l), v, D.k("tw"), trem=.35 if l > 2 else 0., rate=BPM / 60 * 4, **k), D.t(b, st) - .003, 1., -.15), D.note("gretsch", b, st, l, nn(n), v))
    for b in (0, 1, 38, 39):
        for st, l, m, v, fl in lead(b):
            if st < 8: tw(b, st, l, NM(m - 24), .9)
    for b, tx in GRETSCH.items():
        for q in tx.split("|"): st, l, n = q.split(); tw(b, float(st), float(l), n, 1., frm=nn(n) - 1 if float(l) > 2.5 else None)
    D.add("gtr", twang(nn("Eb3"), 1.1, 1., 2, bend=[(0, 0), (.25, 0), (.95, -6)], trem=.3, rate=9.2), D.t(7, 0), 1.2, -.1); D.note("gretsch", 7, 0, 6, nn("Eb3"), 1.); D.add("gtr", twang(nn("Eb3"), .9, 1., 3, trem=.3, rate=9.2), D.t(24, 0), 1.1, -.1); D.add("gtr", twang(nn("Bb2"), .8, 1., 1, bend=[(0, 0), (.2, 0), (.7, 1)]), D.t(31, 0), 1.1, -.1)
    for b in (36, 37):
        for st, l, m, v, fl in lead(b): tw(b, st, l, NM(m - 24), 1.); tw(b, st, l, NM(m - 12), .7)
        tw(b, 8, 1., NM(nn("E3") - (b - 36)), .8); tw(b, 9, 1., NM(nn("G3") - (b - 36)), .8); tw(b, 10, 3.6, NM(nn("B3") - (b - 36)), .9)
    for st, l, m, v, fl in lead(9): D.add("solo", twang(m, D.d(9, st, l), v, D.k("so"), trem=.25 if l > 2 else 0., rate=BPM / 60 * 4), D.t(9, st) - .003, 1., 0.); D.add("solo", twang(m - 12, D.d(9, st, l), v, D.k("so")), D.t(9, st) - .001, .8, 0.)
    # the race: picked sixteenths, up on the strings of the melody's own chord
    for b in RIDE:
        for st in range(16):
            c = chord(b, st); m = [c[0], c[0], c[1], c[0], c[2], c[2], c[1], c[0]][st % 8]; D.add("surf", twang(m, .10, .95 if st % 4 == 0 else .7, D.k("sf"), bank="twang", ring=.16), D.t(b, st) + D.hum(.0015), 1., .4); D.add("surf", S.play("twang_st", m + 12, .06, .6, D.k("sg"), .04, tilt=False) * 7, D.t(b, st) + D.hum(.0015), .5, .4)
    # ---- trumpets in thirds, trombone underneath
    for b in TRUMPETS:
        for (st, l, m, v, fl), q in zip(lead(b), THIRD[b].split("|")):
            lo = nn(q.split()[2]); blow(D, "tpt", b, st, l, [m], ["tpt"], v, .5, 0., 0., vibr=True); blow(D, "tpt2", b, st, l, [lo], ["tpt"], v, .5, 0., 0., vibr=True); D.note("thirds", b, st, l, lo, v)
            D.add("tpt", horn("tpt", m, min(D.d(b, st, l), .3), v, D.k("tpt") + 1, .7), D.t(b, st) + .006, .5, .3)
            if b not in (32, 33, 34, 35): D.add("bone", horn("tbn" if l < 3 else "tbn_s", m - 12, D.d(b, st, l), v, D.k("tb"), .5), D.t(b, st) + .002, 1., -.3)
    for b, ns in ((2, ((4, "A4"), (5, "C#5"), (6, "E5"), (7, "G5"))), (7, ((6, "A4"), (7, "C#5"))), (31, ((6, "B4"), (7, "D#5")))):
        for st, n in ns: blow(D, "tpt", b, st, .85, [nn(n)], ["tpt"], .9, .5); D.note("lead", b, st, .85, nn(n), .9)
    # the net: the head of the tune, muted, then the whole section hammering one note
    for b in (20, 21, 22, 23):
        for st, l, m, v, fl in lead(b): blow(D, "head", b, st, l, [m - 12, m], ["tbn", "tpt"], v, .5, 0., .3); tenor(D, "head", b, st, l, m - 12, v, .5, .2, 0., .4)
    for st in (8, 10, 11, 12, 14, 15): blow(D, "head", 23, st, .8, [nn(x) for x in "C#4 G4 E5 A5".split()], ["tbn", "tbn", "tpt", "tpt"], .82 + .018 * (st - 6), .4, 0., .5); D.note("lead", 23, st, .8, nn("A5"), .9)
    # ---- the night: a tenor, a flute shadow on the held notes, brass that agrees with him
    for b in CLUB:
        for i, (st, l, m, v, fl) in enumerate(lead(b)):
            tenor(D, "sax", b, st, l, m - 12, v, 1., 0., 1.5 if l > 2.6 else 0., .8 if l > 1 else .4)
            if l > 2.6: fiddles(D, "strl", b, st, l, [m], .8, att=.05)
        for st, l in ((9, .8), (10, 1.2)): blow(D, "stab2", b, st, l, chord(b, st) + [chord(b, st)[1] + 12], ["tbn", "tbn", "tpt", "tpt"], .95, .6, 0., .5); D.note("answer", b, st, l, chord(b, st)[1] + 12, .95)
        w = np.zeros(int(D.d(b, 0, 16) * SR) + 9600)
        for st in range(16): x = gtr_chord(chord(b, st), D.d(b, st, .85), 1., st % 2 == 1, st, "hof", strum=.006) if st in (2, 5, 9, 10, 13) else S.drum("chuck", .8) * 7 * (.7 if st % 4 in (0, 3) else .45); C_put(w, x, int((D.t(b, st) - D.t(b, 0)) * SR))
        D.add("wah", wah(w, D.t(b, 0), BPM, 450, 2200, 2.6, 1., .1), D.t(b, 0), 1., .5)
        for m in chord(b, 0): D.add("rhodes", chorus(S.play("rhodes", m, D.d(b, 0, 6.5), .9, 0, .1, tilt=False) * 7, .9, .0012), D.t(b, 0) + .002, .6); D.add("rhodes", chorus(S.play("rhodes", m, D.d(b, 7, 6), .9, 0, .1, tilt=False) * 7, .9, .0012), D.t(b, 7) + .002, .6)
    run(D, "strl", 15, 12, [nn(x) for x in "A5 G5 E5 C#5".split()], 1., .9)
    # ---- piano: the montuno wherever people dance
    for b in HAV + (40,):                                                                                                     # it rests in the race and in the night: its return is an event
        for st, i, up in MON:
            if b == 40 and st >= 8 or b == 30 and st >= 12: continue
            m = chord(b, st)[i if (b, st) not in ((5, 11), (34, 11)) else 1] + 12; d = D.d(b, st, 1.1); v = 1. if up else .85
            for q in (m, m + 12): D.add("piano", piano([q], d, v), D.t(b, st) + D.hum(.0015), .7, .1 if q == m else .3)
            D.note("montuno", b, st, 1, m, v)
    # ---- strings
    for b in HAV + RIDE:
        for st in range(16):
            if st % 4 == 1 or b == 30 and st >= 12: continue
            c = chord(b, st); [D.add("spic", S.play("va_sp", m, .2, 1., D.k("sp"), .09, tilt=False) * 7, D.t(b, st) - .010 + D.hum(.002), .8 if st % 4 == 0 else .55, p) for m, p in ((c[0], -.4), (c[2], .4))]
    HI = ((3, 15.5, "A4 D5"), (4, 15.5, "B4 D5"), (5, 15.5, "Bb4 F5"), (6, 7.5, "C#5 E5"), (8, 15.5, "A4 D5"), (9, 15.5, "G4 C5"), (10, 15.5, "D4 D5"), (11, 15.5, "C#5 E5"), (12, 6.5, "Bb4 D5"), (14, 6.5, "A4 C5"), (17, 15.5, "A3 C4"), (18, 15.5, "Bb3 D4 F4"), (19, 15.5, "C#4 E4 A4"), (29, 15.5, "A3 A4"), (30, 5.5, "B4 D5"))
    for b, l, n in HI: fiddles(D, "strl", b, 0, l, [nn(x) for x in n.split()], .8 if b not in (17, 18, 19) else .9, att=.08 if b not in (17, 18, 19) else .35); D.note("strings", b, 0, l, nn(n.split()[-1]), .7)
    for b in (32, 33, 34, 35, 40):                                                                                            # the last chorus: strings with the trumpets, and above them
        for st, l, m, v, fl in lead(b): fiddles(D, "strl", b, st, l, [m], v, att=.02)
    for b, tx in ((32, X1), (33, X2), (34, X3), (35, X4)):                                                                    # ... and the mirror image underneath: tenor and trombones
        for q in tx.split("|"):
            st, l, n = q.split(); st, l, m = float(st), float(l), nn(n); tenor(D, "mirror", b, st, l, m, 1., 1., -.25, 0., .5); D.add("mirror", horn("tbn" if l < 3 else "tbn_s", m, D.d(b, st, l), 1., D.k("mb"), .4), D.t(b, st), .8, .3); D.note("mirror", b, st, l, m, 1.)
    for i, n in enumerate("B4 D#5 F#5 A5".split()): fiddles(D, "strl", 31, 4 + i, .9, [nn(n)], .8 + .06 * i, False)
    # the trial: plucked strings on tiptoe, one muted trumpet that knows something
    for b in (25, 26, 27, 28):
        for st, l, m, v, fl in lead(b):
            for bk, o, g, p in () if b == 27 and st > 7 else (("vn_pz", 0, 1., -.3), ("vn_pz", 12, .35, .3), ("va_pz", -12, .8, .2)): D.add("pizz", S.play(bk, m + o, .3, 1., D.k("pz"), .2, tilt=False) * 7 * v, D.t(b, st) - .004 + abs(D.hum(.003)), g, p)
            if b in (27, 28): D.add("mute", horn("tpt_h", m, max(D.d(b, st, l), .12), v, 0, .6 if b == 28 or st < 8 else 1.2, 1.5 if b == 27 and st == 14 else 0.), D.t(b, st), 1. if b == 28 or st < 8 else 1.9, .25)
        if b < 28:
            for st in (2, 8, 10) if b == 25 else (2, 8) if b == 26 else (2,): D.add("pizz", S.play("va_pz", chord(b, st)[1], .3, 1., D.k("pz"), .2, tilt=False) * 7, D.t(b, st), .45, .4)
    # ---- offbeat chords of the polysynth
    B = [(D.t(b, st), D.d(b, st, 1.2), m, .85 if SEC(b) != "open" and SEC(b) != "home" else .6) for b in range(40) if SEC(b) in ("open", "home", "hav", "ride", "club") and b != 2 for st in (2, 6, 10, 14) if not (b == 30 and st >= 12) for m in chord(b, st)]
    B += [(D.t(b, 0), .16, m, 1.) for b in (7, 24, 31) for m in chord(b, 0)] + [(D.t(b, st), D.d(b, st, l), m, 1.) for b in (36, 37) for st, l in ((0, 2.), (3, .8), (4, 1.6)) for m in chord(b, st)] + [(D.t(40, st), D.d(40, st, l), m, 1.) for st, l in ((0, 2.), (4, 2.), (8, 6.)) for m in chord(40, st)]
    B += [(D.t(b, st), D.d(b, st, .7), chord(b, st)[k], .6 + .02 * st) for b in (20, 21, 22, 23) for st, k in zip(range(16), (0, 1, 2, 1) * 4)]
    keys(D, "full_poly", POLY, "stab", B, ch=(.7, .0018, .006, .5)); [D.note("stab", b, 0, 1.2, m, 1.) for b in (7, 24, 31) for m in chord(b, 0)]
    P = [(D.t(b), D.d(b, 0, 15.6), m - (12 if b < 20 else 0), .7) for b in (16, 17, 18, 19, 20, 21, 22) for m in chord(b, 0)] + [(D.t(23), D.d(23, 0, 7.6), m, .75) for m in chord(23, 0)] + [(D.t(23, 8), D.d(23, 8, 7.6), m, .8) for m in chord(23, 8)]; keys(D, "full_juno", JUNO, "pad", P, ch=(.45, .0026, .008, .7))
    # ---- the big hits
    for b, st, l, c in ((7, 0, 1.1, "Eb3 Bb3 Eb4 G4 Bb4"), (24, 0, 1.1, "Eb3 Bb3 Eb4 G4 Bb4"), (31, 0, 1.6, "Bb2 F3 Db4 F4 Db5 F5"), (40, 8, 4.5, "D3 A3 F4 A4 D5")): blow(D, "hit", b, st, l, [nn(x) for x in c.split()], ["tbn", "tbn", "tpt", "tpt", "tpt", "tpt"], 1., .4, 0., .5, key="hit")
    for b, k in ((36, 2), (37, 1)):
        for st, l, m, v, fl in lead(b): blow(D, "hit", b, st, l, [m - 24, m - 12, m], ["tbn", "tbn", "tpt"], v, .4, 0., .5); fiddles(D, "strl", b, st, l, [m, m + 12 if m + 12 < 87 else m], v, l > 1.5, att=.01)
    for b, c in ((7, "G4 Eb5"), (24, "G4 Eb5"), (31, "Db5 F5")): fiddles(D, "strl", b, 0, 1.2, [nn(x) for x in c.split()], 1., False)
    [D.add("piano", piano([nn(x)], 1., 1.), D.t(40, 8), .7, .1) for x in "D2 D3 A3 D4 F4 A4 D5".split()]
    for b, st, n, l in ((0, 0, "D4", 2.4), (7, 0, "D#4", .62), (16, 0, "D4", 2.4), (18, 0, "D4", 1.3), (24, 0, "D#4", .62), (38, 0, "D4", 2.4), (40, 8, "D4", 1.0)): D.add("bell", S.play("tube", nn(n), l, 1., 0, .5 if l > .8 else .18, tilt=False) * 7, D.t(b, st), .7 if b in (0, 16, 18, 38) else 1., .2)
    return D


from vice import _put as C_put


def song(only=None):
    D = Stage(NAME, BPM, SW, LENGTH, BARS); D.t60 = 1.5; D.echo = .75; rhythm(D)
    if only != "db": band(D)
    song_marks(D, ((0, 0, "HOOK: whistle and gallop, the narrator", 3), (0, 12, "whip", 2), (1, 12, "whip", 2), (2, 3, "timbales, trumpets climb", 2), (3, 0, "DROP / TITLE", 3), (4, 0, "higher", 2), (5, 0, "highest", 3), (6, 8, "trumpets come down", 2), (7, 0, "STAND-OFF: whip, silence, spurs", 3), (8, 0, "THE RACE", 3), (9, 0, "race: the guitar alone takes the lead", 3), (10, 0, "race: side by side", 2), (11, 0, "race, highest, falls", 3), (11, 10, "timbales", 2),
                   (12, 0, "NIGHT: tenor saxophone", 3), (12, 9, "brass agrees", 1), (13, 0, "night 2", 2), (14, 0, "night 3", 2), (15, 0, "night 4", 2), (15, 12, "strings run down", 2), (16, 0, "THE BILL: bell, a man whistles alone", 3), (17, 0, "the long note", 2), (18, 0, "bell, strings come in", 3), (19, 0, "the highest note", 2), (20, 0, "THE NET", 3), (21, 0, "a step higher", 2), (22, 0, "a step higher", 2), (23, 0, "a step higher", 2), (23, 8, "hammering", 3),
                   (24, 0, "ARREST: whip, silence", 3), (24, 3, "handcuffs", 2), (24, 5, "handcuffs", 2), (25, 0, "THE TRIAL, on tiptoe", 3), (26, 0, "trial 2", 2), (27, 0, "trial 3, a muted trumpet", 2), (28, 0, "trial 4", 2), (27, 10, "the trumpet smirks", 2), (28, 8, "snare roll", 3), (28, 14, "silence", 3), (29, 0, "VERDICT: major", 3), (30, 0, "verdict 2", 2), (30, 12, "the band falls away, two notes hang", 3), (31, 0, "THE WRONG CHORD: whip, silence", 3), (31, 6, "trumpets climb", 2), (32, 0, "THE FALL: last chorus", 3), (33, 0, "fall 2", 2), (34, 0, "fall 3, highest note", 3), (35, 0, "fall 4", 2),
                   (36, 0, "BLOW 1", 3), (36, 6, "iron door", 3), (37, 0, "BLOW 2, a half step lower", 3), (37, 6, "iron door", 3), (38, 0, "HOME: the whistler again", 3), (38, 12, "whip", 2), (39, 0, "home 2", 2), (39, 12, "whip", 2), (40, 0, "last line", 2), (40, 8, "LAST CHORD", 3), (40, 12, "whip", 3))); return D


TONE = C.TONE; PARTS = [("whistle", "whis"), ("bass", "bass"), ("gretsch", "gtr")]; LEADS = ["solo", "whis", "tpt", "tpt2", "bone", "sax", "head", "pizz", "hit", "mute"]
INTRO = C.INTRO; IGAIN = -1.4
RIDES = dict(kick=[(0, 0), (16, -1.2), (20, 0), (25, -1.2), (29, 0), (38, -.8)], tpt=[(0, 0), (36, 1.)], hit=[(0, 0), (36, 2.)], gtr=[(0, 0), (3, -3.), (16, 1.), (20, -1.), (25, 0), (29, -3.), (36, 0)], whis=[(0, 0), (16, -.5), (32, -2.), (38, 0)], strl=[(0, 0), (17, 2.), (20, 0), (32, 1.)], stab=[(0, 0), (20, -2.), (24, 0)], sub=[(0, 0), (16, -1.), (20, 0)], shak=[(0, 0), (16, 2.), (20, 0)])
T = {**C.T, **dict(march=-26, toms=-25, tick=-27, clock=-25.5, roll=-22.5, snap=-23, cuffs=-20, iron=-18, rise=-28, surf=-21.5, solo=-16.5, head=-16., sax=-14.6, stab2=-20, wah=-25, rhodes=-23., pizz=-17.2, mute=-19.5, pad=-24, mirror=-18.8)}
FX = {**C.FX, **dict(march=dict(room=.15, hp=250), toms=dict(hp=55, soft=-3, room=.15), tick=dict(hp=300, room=.3, plate=.1), clock=dict(hp=350, lp=7500, room=.15, echo=.06), roll=dict(hp=150, room=.2, soft=-4), snap=dict(soft=-4, room=.4, hp=500, plate=.1), cuffs=dict(hp=900, lp=11000, room=.35), iron=dict(hp=30, room=.4, plate=.3, soft=-3), rise=dict(hp=500, lp=9000), solo=dict(hp=160, lp=7500, room=.18, plate=.2, echo=.14), surf=dict(hp=170, lp=7500, room=.15, plate=.14, echo=.06, soft=-5), head=dict(hp=110, lp=8000, room=.22, plate=.1, soft=-5, eq=[("peak", 3000, .8, -2.)]),
                    sax=dict(hp=170, room=.16, plate=.14, echo=.08, eq=[("peak", 1000, .8, 1.5), ("peak", 3200, .9, -2.), ("highshelf", 5000, .7, -3.)]), stab2=dict(hp=130, room=.22, plate=.1, soft=-5, eq=[("highshelf", 5000, .7, -2.)]), wah=dict(hp=220, room=.06, pump=.15), rhodes=dict(hp=150, lp=4000, pump=.2, plate=.1), pizz=dict(hp=180, room=.25, plate=.12, punch=1.5), mute=dict(hp=300, lp=7000, plate=.15, echo=.1), pad=dict(hp=180, lp=4500, wide=.5, pump=.35, plate=.15), mirror=dict(hp=120, lp=6500, room=.16, plate=.06, soft=-5))}
