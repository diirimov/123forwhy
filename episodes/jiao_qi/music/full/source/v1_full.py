"""JIAO QI, THE FORBIDDEN DYNASTY, the full song: 134 BPM, 134 beats = 60.000 s. Bars -3..7 are the approved V1, note for note (v1_dynasty.py); what follows grows out of the same tune, mode (B yu with the flat second C) and band.
  bar  8-11  19.70  FIELDS   the bamboo flute sings a long new melody, the guzheng rolls under it in sixteenths, the bass jumps octaves
  bar 12-14  26.87  SWELLING the hook turns downward and gets a low octave, bronze bells and the clay flute (xun) enter, the bass stretches; one beat of air
  bar 15-18  32.24  FINGERS  a plucked figure climbs the scale, one step every half bar, from B3 to B4; the bass crawls with it, the hook answers from far away
  bar 19-22  39.40  HEART    the hook turned upward, women above it, hammered strings (yangqin), a double drum like a heart that beats faster and faster
  bar 23-25  46.57  LAMP     a low flute alone over rolled strings; the groove goes on
  bar 26-30  51.94  DYNASTY  everything: hook with bells, women sing its long notes, flute above; one beat of air, the hit at 55.52; the last half bar leans back into the first bar of the song"""
from jq import *
import v1_dynasty as V
NAME = "JIAO_QI_FULL_V1"
C = Clock(134, 12, 31, .52); Z = 60 * SR; LUFS = V.LUFS
AIR = {(14, 12), (27, 12)}                                             # beats without a kick: the song holds its breath
KICKS = [C.t(b, s) for b in range(31) for s in (0, 4, 8, 12) if (b, s) not in AIR and C.t(b, s) < 59.99]
HARM = {8: "E1 E1", 9: "G1 A1", 10: "B1 B1", 11: "C2 F#1", 12: "B1 G1", 13: "C2 A1", 14: "B1 F#1", 15: "B1 C2", 16: "D2 E1", 17: "F#1 G1", 18: "A1 B1",
        19: "G1 G1", 20: "A1 A1", 21: "E1 B1", 22: "C2 F#1", 23: "E1 G1", 24: "B1 A1", 25: "C2 F#1", 26: "B1 B1", 27: "G1 A1", 28: "G1 A1", 29: "B1 E1", 30: "F#1 F#1", 31: "B1 B1"}
LEAD = {8: "14 2 B4 .6", 9: "", 10: "12 2 B4 .6 | 14 2 F#5 .7", 11: "",
        12: "0 2 B4 | 2 1 B4 .8 | 3 3 F#5 | 6 2 A5 .9 | 8 3 D5 1. | 11 1 E5 .8 | 12 2 D5 .95 | 14 2 B4 .85", 13: "0 3 C5 1. <B4 | 3 3 E5 .9 | 6 2 F#5 .9 | 8 3 A5 1. | 11 1 F#5 .8 | 12 4 E5 1. <F#5 ~", 14: "0 2 B4 | 2 1 B4 .8 | 3 3 F#5 | 6 2 A5 .9 | 8 4 B5 1. <A5 ~",
        15: "4 4 F#5 .7 <E5 ~ | 12 4 E5 .7 <D5 ~", 16: "8 2 B4 .75 | 10 1 B4 .65 | 11 3 F#5 .85 | 14 2 A5 .8", 17: "4 4 A5 .75 <F#5 ~ | 12 4 B5 .8 <A5 ~", 18: "0 3 A5 .9 | 3 3 B5 .9 | 6 2 D6 .95 | 8 3 E6 1. | 11 1 D6 .85 | 12 4 B5 1. ~",
        19: "0 2 B4 | 2 1 B4 .8 | 3 3 D5 | 6 2 E5 .9 | 8 3 D5 1. | 11 1 B4 .8 | 12 2 A4 .95 | 14 2 B4 .85", 20: "0 3 A4 | 3 3 B4 .9 | 6 2 D5 .9 | 8 3 E5 1. | 11 1 D5 .8 | 12 4 B4 1. ~", 21: "0 2 B4 | 2 1 B4 .8 | 3 3 D5 | 6 2 E5 .9 | 8 3 E5 1. | 11 1 D5 .8 | 12 2 B4 .95 | 14 2 A4 .85", 22: "0 3 E5 | 3 3 D5 .9 | 6 2 B4 .9 | 8 2 A4 1. | 10 2 B4 .9 | 12 2 C#5 1. | 14 2 E5 1.",
        26: V.LEAD[0], 27: "0 2 D5 | 2 1 E5 .85 | 3 3 D5 .9 | 6 2 B4 .85 | 8 4 E5 1. <D5 ~", 28: V.LEAD[4], 29: V.LEAD[6], 30: "0 2 C#6 1. | 2 1 B5 .85 | 3 2 A5 .95 | 5 3 B5 1. <A5"}
REPLY = {9: "15 1 F#5 .7", 11: "11 1 F#5 .7 | 12 1 A5 .8 | 13 1 B5 .85 | 14 1 D6 .9 | 15 1 E6 .95", 13: "9 1 E5 .6 | 10 1 F#5 .7", 20: "13 1 D6 .7 | 14 1 E6 .8 | 15 1 D6 .7", 27: "9 1 A5 .7 | 10 1 B5 .8 | 11 1 D6 .9"}
FLUTE = {8: "0 4 B5 1. g | 4 2 D6 .9 | 6 5 E6 1. | 11 1 D6 .8 | 12 4 B5 .95", 9: "0 3 A5 .9 | 3 3 B5 .95 | 6 2 D6 .9 | 8 6 A5 1. <B5 | 14 2 F#5 .85", 10: "0 4 F#5 1. g | 4 2 E5 .9 | 6 5 B5 1. | 11 1 D6 .85 | 12 4 E6 1. g", 11: "0 3 D6 .95 | 3 3 B5 .9 | 6 2 A5 .9 | 8 3 F#5 1.",
         26: "0 6 B5 .9 g | 6 2 D6 .9 | 8 7 E6 1.", 27: "0 4 D6 .9 | 4 4 B5 .9 | 8 4 A5 .9", 28: "0 6 D6 1. g | 6 2 E6 .9 | 8 7 F#6 1.", 29: "0 4 E6 .95 | 4 2 D6 .9 | 6 2 B5 .85 | 8 7 B5 .9 g", 30: "0 7 C#6 1."}
XIAO = {23: "0 5 E5 .9 | 5 1 F#5 .7 | 6 2 A5 .85 | 8 6 B5 1. | 14 2 A5 .8", 24: "0 4 F#5 .95 | 4 2 E5 .8 | 6 2 D5 .85 | 8 6 E5 1. | 14 2 D5 .8", 25: "0 4 B4 .9 | 4 2 D5 .85 | 6 2 E5 .9 | 8 4 F#5 1. | 12 2 A5 .95 | 14 2 C#6 1."}
XUN = {12: "10 6 D5 .9", 13: "0 6 E5 1. | 8 8 E5 .9 >C#5", 14: "0 7 F#5 1.", 15: "0 8 F#5 .8 | 8 8 E5 .8", 16: "0 8 D5 .8 | 8 6 E5 .85", 17: "0 8 F#5 .9 | 8 8 G5 .9", 18: "0 8 A5 .95 | 8 7 B5 1."}
LUN = {23: "0 8 B4 .9 | 8 8 D5 .9", 24: "0 8 B4 .9 | 8 8 A4 .9", 25: "0 8 G4 .9 | 8 7 A4 1."}
ROLL = {"E1": "E4 B4 D5 E5", "G1": "D4 B4 D5 G5", "A1": "E4 A4 D5 E5", "B1": "F#4 B4 D5 F#5", "C2": "E4 G4 B4 E5", "F#1": "F#4 A4 B4 E5"}
CLIMB = "B3 C4 D4 E4 F#4 G4 A4 B4".split(); SCALE = ns("A3 B3 C4 D4 E4 F#4 G4 A4 B4 C5 D5")
VOX = {12: ("F#4", "G4", "B4", "B4"), 13: ("G4", "E4", "C5", "A4"), 14: ("F#4", None, "B4", None), 15: ("F#4", "G4", "B4", "C5"), 16: ("F#4", "G4", "A4", "B4"), 17: ("A4", "B4", "C#5", "D5"), 18: ("A4", "B4", "E5", "F#5"),
       19: ("G4", "G4", "D5", "D5"), 20: ("A4", "A4", "E5", "E5"), 21: ("G4", "F#4", "B4", "D5"), 22: ("G4", "A4", "E5", "C#5"), 25: ("G4", "A4", "B4", "C#5")}   # altos, sopranos per half bar
SING = {26: "0 3 B4 1. n | 3 5 F#5 1. | 8 4 E5 1. | 12 4 D5 .95", 27: "0 6 D5 1. n | 6 2 B4 .9 | 8 4 E5 1.", 28: "0 8 D5 1.05 n | 8 4 E5 1. | 12 4 F#5 1.", 29: "0 8 F#5 1.05 n | 8 8 E5 1.", 30: "0 7.5 C#5 1.1 n"}
SING2 = {26: "0 8 F#4 1. n | 8 4 B4 1. | 12 4 B4 .95", 27: "0 8 G4 1. n | 8 4 A4 1.", 28: "0 8 B4 1. n | 8 8 A4 1.", 29: "0 8 B4 1. n | 8 8 G4 1.", 30: "0 7.5 A4 1. n"}
BELL = {12: "0 4 B4 1. | 6 2 F#5 .7 | 8 4 G4 .9 | 12 4 D5 .7", 13: "0 4 C5 1. | 6 2 E5 .7 | 8 4 A4 .9 | 12 4 E5 .7", 14: "0 4 B4 1. | 6 2 F#5 .8", 18: "0 4 A4 .6 | 8 4 B4 .7", 19: "0 4 G4 .8 | 8 4 D5 .7", 20: "0 4 A4 .8 | 8 4 E5 .7", 21: "0 4 E5 .8 | 8 4 F#5 .7", 22: "0 4 C5 .8 | 8 4 F#4 .9",
        26: "0 3 B4 1. | 3 3 F#5 1. | 6 2 A5 .8 | 8 4 E5 .9 | 12 4 A5 .9", 27: "0 3 D5 1. | 3 3 D5 .8 | 8 4 E5 1.", 28: "0 3 B5 1. | 3 3 A5 .9 | 8 4 D6 1. | 12 4 A5 .9", 29: "0 3 B5 1. | 3 3 A5 .9 | 8 4 D6 1. | 12 4 D6 .9", 30: "0 3 C#6 1. | 5 3 B5 1."}
TANG = {8: "7..4..7...4.5.7.", 9: "7..4..7...4.5.7.", 10: "7..4..7...4.5.7.", 11: "7..4..7..4.56789", 12: "9..5..7.8..5..7.", 13: "9..5..7.8..5..7.", 14: "9..5..7.8..7....", 15: "8.6.....8.6.....", 16: "8.6.....8.6...4.", 17: "8.6...5.8.6...5.", 18: "8.6.8.6.86868789",
        19: "9.7.....9.7...4.", 20: "9.7...5.9.7...5.", 21: "9.7.9.7.9.7.9.7.", 22: "9.7.9.7.97979899", 23: "7.......5.......", 24: "7.......5.....4.", 25: "7...5...5.5.5678", 26: "9..6..8.7.6.7.8.", 27: "9..6..8.8.6.....", 28: "9..6..8.7.6.7.8.", 29: "9..6..8.7.6.7689", 30: "9..6..89........"}


def bar_sec(b): return "field" if b < 12 else "swell" if b < 15 else "crawl" if b < 19 else "heart" if b < 23 else "lamp" if b < 26 else "all"
def bell(m, d, v, i):
    """a bronze chime bell of an old set (bianzhong): a tubular bell and a hand chime struck together, damped soon, dark"""
    n = min(max(m, 60), 88); a = S.play("tube", min(n, 79), .9, 1., i, .5, tilt=False) if n <= 79 else None; c = S.play("chime_h", n, .9, 1., i, .5, tilt=False); k = [(st(c, .15), .9, 0)] + ([(st(a, -.2), .8, 0)] if a is not None else []); y = mixin(*k); t = np.arange(len(y)) / SR; return lp(y, 5200, 1) * (np.exp(-t / .42))[:, None] * v
def yangqin(m, d, v, i, p):
    """hammered strings: a plucked psaltery and a dan tranh struck by two light bamboo hammers"""
    y = mixin((S.play("psal", max(m, 70), .22, 1., i, .12, tilt=False), .8, 0), (S.play("dt_ff", m, .2, 1., i, .1, tilt=False), .6, 30)); return st(y * v, p)


def part_a():
    """the approved eight bars, with the approved code"""
    c = Clock(134, 12, 8, .52); c.n = C.n; V.C = c; V.KICKS = [t for t in KICKS if t < c.t(8) - .01]; return V.play()


def part_rhythm():
    B = Bus(C.n); k = kick(47, 100, 330, .024, .006, .062, .060, .34, 1.8, .32, .25, "v1")
    for t in KICKS:
        if t > C.t(8) - .01: B.add("kick", k, t)
    for b in range(8, 31):
        z = bar_sec(b); r1, r2 = HARM[b].split(); a, c = nn(r1), nn(r2); nx = nn(HARM[b + 1].split()[0]); last = 8 if b == 30 else 12 if b in (14, 27) else 16
        if z == "field": P = [(2, 1, a, None, None, .95), (3, .9, a + 12, None, None, .8), (6, 1, a, None, None, 1.), (7, .9, a + 7, None, None, .7), (10, 1, c, None, None, .95), (11, .9, c + 12, None, None, .8), (13, .8, c + 7, None, None, .7), (14, 1.8, c, nx if nx != c else c + 12, None, 1.)]
        elif z == "swell": P = [(2, 2.8, a, a + 7, None, 1.), (6, 1.8, a + 12, a, None, .9), (10, 2.8, c, c + 7, None, 1.), (14, 1.8, c, nx if nx != c else c + 12, None, 1.)]
        elif z == "crawl": P = [(2, 1.6, a, None, a - 1, 1.), (5, .8, a, None, None, .7), (6, 1.8, a, c, None, .95), (10, 1.6, c, None, c - 1, 1.), (13, .8, c, None, None, .7), (14, 1.8, c, nx if nx != c else None, None, .95)]
        elif z == "heart": P = [(s + o, .9, x + 12 * o, None, None, (1., .75)[o]) for s, x in ((2, a), (6, a), (10, c)) for o in (0, 1)] + [(14, 1.8, c, nx if nx != c else c + 12, None, 1.)]
        elif z == "lamp": P = [(2, 1.8, a, None, None, .9), (6, 1.8, a, c if c != a else a + 12, None, .9), (10, 1.8, c, None, None, .9), (14, 1.8, c, nx if nx != c else c + 12, None, .95)]
        else: P = [(2, 1, a, None, None, 1.), (3, .9, a + 12, None, None, .8), (5, .8, a + 7, None, None, .75), (6, 1.8, a, None, a + 12, 1.), (9, .8, c + 12, None, None, .75), (10, 1, c, None, None, 1.), (11, .9, c + 12, None, None, .8), (13, .8, c + 7, None, None, .75), (14, 1.8, c, nx if nx != c else c + 12, None, 1.)]
        for s, l, m, to, frm, v in P:
            if s < last: B.add("bass", elastic(m, C.d(b, s, min(l, last - s)) * .86, to, frm, v), C.t(b, s))
        for s in (4, 12):
            if s < last: B.add("clap", clap(b * 2 + s // 12, {"crawl": .85, "lamp": .8}.get(z, 1.), bang=.45 if z == "crawl" else .22), C.t(b, s))
        if z == "all" and b != 27 and b != 30: B.add("clap", clap(b + 90, .32, bang=.5), C.t(b, 15))
        for s in range(last):
            v = (.55, .28, 0., .36)[s % 4] * {"crawl": .55, "lamp": .7, "heart": 1.1, "all": 1.15}.get(z, 1.)
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat({"lamp": .6, "crawl": .7}.get(z, .85), s + b, True), .2), C.t(b, s))
            B.add("shaker", st(shaker((.5, .3, .8, .4)[s % 4], s + b), .5), C.t(b, s) - .006)
        for s, v in grid(TANG[b]): B.add("tanggu", st(tanggu(v, s + b, (0, 0, 2, -2)[s % 4], .32), (-.3, .3)[s % 2]), C.t(b, s))
        if z in ("swell", "heart", "all"):
            for s, v in grid({"swell": "9.......7.......", "heart": "9...6...9...6...", "all": "9.....6.9......."}[z]):
                if s < last: B.add("dagu", st(tanggu(v, s + b, -7, .6), 0.), C.t(b, s))
        for s, v in grid({"lamp": "...........5....", "crawl": "...5...6...5..67", "all": "...4...5..5....6"}.get(z, ".......5..5....6")):
            if s < last: B.add("bangzi", st(bangzi(v, s + b), .45), C.t(b, s))
        if z in ("field", "heart", "all"):
            for s, v in grid({"field": "..3.....2.3.....", "heart": "..4...4...4...4.", "all": "..5...4...5...4."}[z]):
                if s < last: B.add("bo", st(bo(v, s + b, 4., .16), -.45), C.t(b, s))
    for b, v, w in ((8, .8, .3), (12, 1., .35), (15, .7, .2), (19, 1., .38), (23, .5, .15), (26, 1., .45), (28, 1., .45)): B.add("gong", st(xiaoluo(v, b), .15), C.t(b)); B.add("impact", crash(w), C.t(b))
    for b in (10, 20, 21, 29): B.add("gong", st(xiaoluo(.45, b + 1, 9, .5), -.4), C.t(b, 10))
    B.add("impact", st(daluo(.42)), C.t(26)); B.add("impact", boom(46.2, 1.), C.t(26)); B.add("impact", st(daluo(.38)), C.t(28)); B.add("impact", boom(49, 1.), C.t(28)); B.add("impact", st(daluo(.22)), C.t(19)); B.add("impact", boom(49, .8, .8), C.t(19)); B.add("impact", st(daluo(.2)), C.t(15)); return B


def part_strings():
    B = Bus(C.n)
    for b in range(8, 31):
        z = bar_sec(b); r = HARM[b].split(); last = 8 if b == 30 else 12 if b in (14, 27) else 16
        for i, e in enumerate(line(C, b, LEAD.get(b, ""))): B.add("lead", zheng(e["m"], e["d"], e["v"], b * 2 + i, e["frm"], e["to"], .32 if "~" in e["fl"] else 0., low=.55 if z == "swell" else .28 if z == "heart" or (z == "all" and e["m"] > 72) else 0.), e["t"])
        for i, e in enumerate(line(C, b, REPLY.get(b, ""))): B.add("reply", st(pipa(e["m"], e["d"], e["v"], i).mean(1), .35), e["t"])
        if z == "field":                                                # the rolling hand: eight strokes per half bar, accents 3 3 2
            for s in range(16): q = ns(ROLL[r[s // 8]])[(0, 2, 1, 3, 2, 1, 3, 2)[s % 8]]; v = 1. if s % 8 in (0, 3, 6) else .55; B.add("roll", st(mixin((S.play("gz", q, .16, v, s + b, .10, tilt=False), .7, 0), (S.play("dt", q, .16, v, s + b, .10, tilt=False), .5, 30)), (-.55, .55)[s % 2]), C.t(b, s))
        if z == "lamp":
            for s in range(0, 16, 2): q = ns(ROLL[r[s // 8]])[(0, 1, 3, 2)[s // 2 % 4]]; B.add("roll", st(S.play("dt", q, .4, .9 if s % 8 == 0 else .6, s + b, .2, tilt=False), (-.5, .5)[s // 2 % 2]), C.t(b, s))
        if z == "crawl":                                                # the climb: low plucked strings, left and right hand like fingers, one step of the scale every half bar
            for s in range(16):
                k = SCALE.index(nn(CLIMB[(b - 15) * 2 + s // 8])); o = (0, None, 1, 0, None, 0, 1, -1)[s % 8]
                if o is not None: q = SCALE[k + o]; v = (1., 0, .75, .95, 0, .7, 1., .6)[s % 8]; B.add("crawl", st(pipa(q, .13, v, s + b).mean(1), (-.6, .6)[s % 2]), C.t(b, s)); B.add("crawl", st(S.play("gz", q - 12 if q - 12 >= 45 else q, .11, v, s, .06, tilt=False), (.5, -.5)[s % 2]), C.t(b, s), .55)
        if z in ("swell", "heart", "all"):
            for s, v in grid(V.PIPA[b % 4]):
                if s < last:
                    for j, x in enumerate(V.DYAD.get(tuple(r)[s // 8], "B4 E5").split()): B.add("pipa", st(pipa(nn(x), .12, v, s + j).mean(1), (-.65, .65)[(s + j) % 2]), C.t(b, s) + .006 * j)
        if z in ("heart", "all"):                                       # hammers: a restless pattern on the two highest strings of the chord
            for s in range(last):
                if "x.xx.xx.x.xx.xxx"[s] == "x": q = ns(ROLL.get(r[s // 8], "D4 B4 D5 G5"))[(3, 2)[s % 2]] + (12 if z == "all" else 0); B.add("yangqin", yangqin(q, .1, (.95, .55, .75, .6)[s % 4], s + b, (-.5, .5)[s % 2]), C.t(b, s))
        for i, e in enumerate(line(C, b, LUN.get(b, ""))): y = lunzhi(e["m"], e["d"], e["v"], i + b); B.add("lun", st(y, -.35), e["t"]); y = lunzhi(e["m"] + 7 if e["m"] < 70 else e["m"] - 5, e["d"], e["v"] * .7, i + b + 1); B.add("lun", st(y, .4), e["t"] + .01)
        for i, e in enumerate(line(C, b, BELL.get(b, ""))): B.add("bell", bell(e["m"], e["d"], e["v"], i + b), e["t"])
    up = ns("B3 C#4 E4 F#4 A4 B4 C#5 E5 F#5 A5 B5 C#6 E6 F#6"); add = lambda y, t, g: B.add("sweep", y, t, g)
    sweep(add, up, C.t(7, 13), C.t(8) - .02); sweep(add, up, C.t(14, 12.4), C.t(15) - .02); sweep(add, up[2:], C.t(18, 12), C.t(19) - .02); sweep(add, up, C.t(25, 11), C.t(26) - .02); sweep(add, up, C.t(27, 12.2), C.t(28) - .02); sweep(add, ns("F#3 B3 C#4 E4 F#4 A4 B4 C#5 E5"), C.t(30, 5), 59.985, v0=.3, v1=.8); return B


def part_air():
    B = Bus(C.n)
    def seq(D, bars): return [e for b in bars for e in line(C, b, D.get(b, ""))]
    for D, bars, bus, g in ((FLUTE, range(8, 12), "dizi", 1.0), (FLUTE, range(26, 31), "dizi", 1.0)):
        for b in bars: q = line(C, b, D.get(b, "")); B.add(bus, dizi(q, b), q[0]["t"], g, .12)
    for b in XIAO: q = line(C, b, XIAO[b]); B.add("xiao", dizi(q, b, buzz=.12, breath=.09, vib=.28, grace=False), q[0]["t"], 1., -.05)
    for b in XUN:
        q = line(C, b, XUN[b])
        for e in q: e["m"] = max(e["m"], 69)
        y = _legato_x(q, b); B.add("xun", y, q[0]["t"], 1., -.25)
    def half(i): return [dict(s=0, l=8, m=nn(VOX[b][i * 2 + h]), v=1., frm=None, to=None, fl="n" if h == 0 and b in (12, 14, 15, 17, 19, 21, 25) else "", bar=b, t=C.t(b, 8 * h), d=C.d(b, 8 * h, 8)) for b in sorted(VOX) for h in (0, 1) if VOX[b][i * 2 + h]]
    add = lambda y, t, g: B.add("choir", y, t, g); women(add, half(0), "A", ((.9, .6, .004), (.9, -.6, .012))); women(add, half(1), "S", ((1., -.35, 0.), (1., .35, .009)))
    add = lambda y, t, g: B.add("sing", y, t, g); women(add, seq(SING2, range(26, 31)), "A", ((.8, .7, .004), (.8, -.7, .012))); women(add, seq(SING, range(26, 31)), "S", ((1., -.4, 0.), (1., .4, .009))); return B
from jq import _legato
def _legato_x(q, i): return _legato("xun", q, .12, .07, .12, .05, i, 5., .05, .16, 5.)


P0 = dict(V.SPEC); W = lambda a, b: (a, b)                              # w = bars on which the loudness of a new instrument is measured
SPEC = {**P0, "dagu": dict(l=-22.5, hp=40, room=-14, w=W(19, 23)), "bo": dict(l=-33, hp=900, room=-14, w=W(19, 23)), "roll": dict(l=-20.6, hp=260, eq=(("peak", 3200, .8, -2.),), hall=-15, room=-15, dip=(.25, .02, .08), w=W(8, 12)), "crawl": dict(l=-14.3, soft=11, hp=130, eq=(("peak", 700, .8, 1.5),), hall=-13, echo=-19, dip=(.15, .02, .06), w=W(15, 19)),
    "yangqin": dict(l=-23.5, hp=600, eq=(("highshelf", 6000, .7, -2.),), hall=-13, w=W(19, 23)), "lun": dict(l=-20.5, hp=220, hall=-9, w=W(23, 26)), "bell": dict(l=-20.5, soft=12, hp=200, hall=-10, w=W(12, 15)), "sweep": dict(l=-27, hp=260, hall=-11, w=W(7, 31)),
    "xiao": dict(l=-13.5, hp=300, eq=(("peak", 2600, .8, -2.),), hall=-9, echo=-15, dip=(.12, .02, .08), w=W(23, 26)), "xun": dict(l=-19.5, hp=280, hall=-8, echo=-16, w=W(12, 19)), "sing": dict(l=-15.5, hp=260, eq=(("peak", 420, .8, -2.), ("peak", 1200, .8, 2.), ("peak", 2900, .8, 3.5)), wide=2., hall=-8, dip=(.25, .03, .12), w=W(26, 31))}
# how a part breathes with the form: decibels per bar on the finished bus (bars not named: 0)
RIDE = {"dizi": {**{b: 5.2 for b in range(8, 12)}, **{b: 1.5 for b in range(26, 31)}}, "lead": {**{b: -1.3 for b in (12, 13, 14)}, **{b: -1.5 for b in (15, 16, 17)}, **{b: -.8 for b in range(18, 23)}, **{b: -.4 for b in range(26, 31)}}, "choir": {**{b: 1.5 for b in range(15, 23)}, 18: 2.5, 22: 2.5},
    "bass": {**{b: -.5 for b in (12, 13, 14)}, **{b: -1. for b in (23, 24, 25)}, **{b: -1. for b in range(26, 31)}}, "hats": {**{b: .8 for b in range(26, 31)}}, "tanggu": {**{b: .5 for b in range(19, 23)}, **{b: .3 for b in range(26, 31)}, 18: 0., 17: -1., 16: -1., 15: -1.}, "pipa": {b: .8 for b in range(26, 31)}, "impact": {b: -1.5 for b in (26, 28)}}
