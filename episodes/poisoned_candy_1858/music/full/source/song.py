"""THE POISONED CANDY, the whole song (60.000 s = 34 bars at 136 BPM, F minor). Approved: V3A BOUNCY DARK CARNIVAL.

Bars -2..-1 opening, 0..7 exactly the approved preview (its code is called unchanged), then the story:
  8-9    17.65  candlelight: the clarinet asks low, the box laughs back in the gaps
  10-12  21.18  the morning after: Gb darkens the key, cellos walk with the kick, the box sings the tune at half speed
  13-15  26.47  the outbreak: short violins run the tune as a fever, rolling pickups in the bass, 3+3+2 bows
  16-18  31.76  the storeroom: a chromatic bass creeps F E Eb D Db C, clock, harpsichord and pizzicato, the drums close and dry
  19     37.06  "it was arsenic": everything at once
  20-23  38.82  second peak: tune in octaves (violins and box), bass leaps, the deepest groove of the piece
  24-27  45.88  midnight: tower bell and hand bells inside the beat, running snare, tune against its own answer
  28-29  52.94  rain: box alone over kick, bass, shaker and one held cello line. The floor never stops
  30-31  56.47  the stall opens again: the first dance with the whole fair; the last C7 falls into bar -2 (loop)
"""
import gv_common as G
from gv_common import *
import va_carnival as V

NAME = "POISONED_CANDY_V3A_FULL"
C = G.C = V.C = Clock(BPM, 32, 16, .55)
KICKS = G.KICKS = V.KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
GAP, LUFS, CEILING, MUSIC = V.GAP, V.LUFS, V.CEILING, V.MUSIC

# ---------------------------------------------------------------- harmony of bars 8..31 (one chord per beat)
HX = {8: "Fm Fm C7 C7", 9: "Db Db C7 C7", 10: "Fm Fm Gb Gb", 11: "Bbm Bbm C7 C7", 12: "Db Db Gh C7",
      13: "Fm Fm Gb Gb", 14: "Bbm Bbm C7 C7", 15: "Db Db Do C7",
      16: "Fm Fm CE CE", 17: "CmEb CmEb Dh Dh", 18: "Db Db C7 C7", 19: "Fm Fm Gb C7",
      20: "Fm Fm C7 C7", 21: "Db Db Bbm C7", 22: "Fm Fm Gb Gb", 23: "Bbm Do C7 C7",
      24: "Fm Fm C7 C7", 25: "Db Db C7 C7", 26: "Bbm Bbm Fm Fm", 27: "Gb Gb C7 C7",
      28: "Fm Fm Db Db", 29: "Bbm Bbm C7 C7", 30: "Fm Fm C7 C7", 31: "Db Db C7 C7"}
RX = dict(Fm=41, C7=36, Db=37, Bbm=34, Gb=42, Gh=43, Do=38, CE=40, CmEb=39, Dh=38)
CX = dict(Fm="Ab3 C4 F4", C7="G3 Bb3 E4", Db="Ab3 Db4 F4", Bbm="Bb3 Db4 F4", Gb="Bb3 Db4 Gb4", Gh="Bb3 Db4 F4", Do="Ab3 B3 F4",
          CE="G3 C4 E4", CmEb="G3 C4 Eb4", Dh="Ab3 C4 F4")
DX = dict(Fm=(3, 7, 10), C7=(4, 7, 10), Db=(4, 7, 11), Bbm=(3, 7, 10), Gb=(4, 7, 11), Gh=(3, 6, 10), Do=(3, 6, 9), CE=(3, 8, 12), CmEb=(4, 9, 12), Dh=(3, 6, 10))
ch = lambda b, s: HX[b].split()[min(int(s) // 4, 3)]
nxt = lambda b: RX[HX[b + 1].split()[0]] if b < 31 else 41


def bnote(b, s, code):
    k = ch(b, s)
    r = RX[k]
    if code == "A":
        q = nxt(b)
        return q + 1 if q <= r else q - 1
    return r + {"R": 0, "O": 12, "3": DX[k][0], "5": DX[k][1], "7": DX[k][2]}[code]


def bass(B, b, riff, gate=.88):
    for s, l, code, v in riff:
        m, t, d = bnote(b, s, code), C.t(b, s), C.d(b, s, l) * gate
        for bus, fn, o, g in V.LAYERS:
            B.add(bus, fn(m + o, d, v * g), t)
        B.note("bass", t, m, d, v)


# ---------------------------------------------------------------- basses, one idea per scene
WARM1 = ((2, 1.25, "R", 1.), (3, .8, "O", .7), (6, 1.0, "5", .85), (7, .8, "3", .66), (9, .6, "R", .5), (10, 1.25, "R", 1.), (13, .8, "O", .76), (14, 1.1, "7", .84), (15, .8, "A", .76))
WARM2 = ((2, 1.0, "R", 1.), (3, .8, "3", .72), (5, .8, "5", .74), (6, 1.0, "O", .9), (10, 1.25, "R", 1.), (11, .8, "O", .72), (13, .8, "5", .7), (14, 1.1, "3", .84), (15, .8, "A", .8))
COLD1 = ((2, 1.5, "R", 1.), (5, .7, "R", .62), (6, 1.5, "R", .92), (10, 1.5, "R", 1.), (11.5, .6, "R", .5), (14, 1.2, "O", .84), (15, .8, "A", .82))
COLD2 = ((2, 1.5, "R", 1.), (3, .8, "O", .7), (6, 1.5, "5", .9), (9, .7, "R", .55), (10, 1.5, "R", 1.), (13, .8, "3", .74), (14, 1.0, "5", .84), (15, .8, "A", .84))
FEVER1 = ((1, .8, "R", .6), (2, 1., "R", 1.), (3, .8, "O", .8), (5, .8, "R", .6), (6, 1., "R", .96), (7, .8, "5", .76), (9, .8, "R", .6), (10, 1., "R", 1.), (11, .8, "O", .8), (13, .8, "5", .74), (14, 1., "O", .92), (15, .8, "A", .86))
FEVER2 = ((1, .8, "R", .6), (2, 1., "R", 1.), (3, .8, "3", .78), (5, .8, "5", .74), (6, 1., "O", .94), (7, .8, "7", .76), (9, .8, "R", .62), (10, 1., "R", 1.), (11, .8, "3", .78), (13, .8, "5", .8), (14, 1., "7", .92), (15, .8, "A", .9))
CREEP = ((2, .8, "R", 1.), (3, .7, "R", .66), (6, .8, "O", .84), (10, .8, "R", 1.), (11, .7, "R", .66), (14, .8, "O", .84), (15, .7, "A", .8))
PEAK1 = ((1, .6, "R", .5), (2, 1.15, "R", 1.), (3, .8, "O", .8), (6, 1., "O", .9), (7, .8, "7", .74), (9, .6, "R", .54), (10, 1.15, "R", 1.), (11, .8, "O", .8), (12.5, .6, "5", .55), (13, .8, "7", .78), (14, 1., "O", .92), (15, .8, "A", .86))
PEAK2 = ((2, 1.15, "R", 1.), (3, .8, "5", .78), (5, .8, "O", .84), (6, 1., "R", .88), (7, .8, "O", .74), (9, .8, "3", .72), (10, 1.15, "R", 1.), (11, .8, "5", .78), (13, .8, "O", .86), (14, 1., "7", .88), (15, .8, "A", .9))
RUN1 = ((1, .7, "R", .58), (2, 1., "R", 1.), (3, .8, "O", .84), (5, .7, "5", .66), (6, 1., "R", .96), (7, .8, "O", .8), (9, .7, "R", .58), (10, 1., "R", 1.), (11, .8, "O", .84), (13, .8, "3", .8), (14, 1., "5", .92), (15, .8, "A", .9))
RAIN1 = ((2, 1.3, "R", 1.), (3, .8, "O", .66), (6, 1.3, "R", .92), (10, 1.3, "R", 1.), (11, .8, "O", .66), (14, 1.2, "5", .84), (15, .8, "A", .74))
BASS = {8: WARM1, 9: WARM2, 10: COLD1, 11: COLD2, 12: COLD2, 13: FEVER1, 14: FEVER2, 15: FEVER1, 16: CREEP, 17: CREEP, 18: CREEP, 19: PEAK2,
        20: PEAK1, 21: PEAK2, 22: PEAK1, 23: PEAK2, 24: RUN1, 25: PEAK2, 26: RUN1, 27: PEAK1, 28: RAIN1, 29: RAIN1, 30: V.A3, 31: V.A4}

# ---------------------------------------------------------------- the tune, always the same skip, never the same bar twice
T = {
    8: ("low", "0 3 Ab4 | 3 1 C5 .85 | 4 4 F4 | 8 3 G4 | 11 1 Bb4 .9 | 12 4 E4 .95"),
    9: ("box", "0 2 F5 | 2 1 Ab5 .8 | 3 1 F5 .85 | 4 4 Db5 | 8 2 E5 | 10 1 G5 .8 | 11 1 E5 .85 | 12 4 C5"),
    10: ("half", "0 6 Ab5 | 6 2 C6 .85 | 8 8 Gb5"),
    11: ("half", "0 6 F5 | 6 2 Db5 .85 | 8 6 E5 | 14 2 G5 .85"),
    12: ("dusk", "0 3 Db6 | 3 1 F6 .85 | 4 4 Ab5 | 8 3 Bb5 | 11 1 Db6 .9 | 12 4 C6"),
    13: ("vln", "0 2 Ab5 | 2 1 C6 .85 | 3 1 Ab5 .85 | 4 2 F5 | 6 2 C6 .9 | 8 2 Bb5 | 10 1 Db6 .85 | 11 1 Bb5 .85 | 12 2 Gb5 | 14 2 Db6 .9"),
    14: ("vln", "0 2 Db6 | 2 1 F6 .85 | 3 1 Db6 .85 | 4 2 Bb5 | 6 2 F5 .9 | 8 2 E5 | 10 1 G5 .85 | 11 1 Bb5 .85 | 12 2 Db6 | 14 2 C6 .9"),
    15: ("vln", "0 2 F6 | 2 1 Db6 .85 | 3 1 F6 .85 | 4 2 Ab5 | 6 2 Db6 .9 | 8 2 D6 | 10 1 B5 .85 | 11 1 Ab5 .85 | 12 1 G5 | 13 1 Bb5 .9 | 14 1 C6 .95 | 15 1 E6"),
    16: ("creep", "0 3 Ab4 | 3 1 C5 .85 | 4 4 F4 | 8 3 G4 | 11 1 C5 .9 | 12 4 E4"),
    17: ("creep", "0 3 G4 | 3 1 C5 .85 | 4 4 Eb4 | 8 3 F4 | 11 1 Ab4 .9 | 12 4 D4"),
    18: ("creep", "0 3 F4 | 3 1 Ab4 .85 | 4 4 Db4 | 8 2 E4 | 10 2 G4 .9 | 12 2 Bb4 .95 | 14 2 C5"),
    19: ("tutti", "0 6 F5 | 6 2 C6 .9 | 8 4 Db6 | 12 2 C6 .95 | 14 2 Bb5 .9"),
    20: ("oct", "0 3 Ab5 | 3 1 C6 .85 | 4 4 F5 | 8 3 G5 | 11 1 Bb5 .9 | 12 4 E5 .95"),
    21: ("oct", "0 3 Db6 | 3 1 F6 .85 | 4 4 Ab5 | 8 2 F5 | 10 1 Bb5 .85 | 11 1 Db6 .9 | 12 4 G5"),
    22: ("oct", "0 3 Ab5 | 3 1 C6 .85 | 4 2 F5 | 6 2 C6 .85 | 8 3 Db6 | 11 1 Bb5 .9 | 12 4 Gb5"),
    23: ("oct", "0 2 F6 | 2 2 Db6 .9 | 4 2 D6 | 6 2 B5 .9 | 8 1 E5 | 9 1 G5 .85 | 10 1 Bb5 .9 | 11 1 Db6 | 12 1 C6 .85 | 13 1 Bb5 .9 | 14 1 G5 .95 | 15 1 E5"),
    24: ("night", "0 3 Ab5 | 3 1 C6 .85 | 4 3 F5 | 7 1 C6 .8 | 8 3 G5 | 11 1 Bb5 .9 | 12 4 E5"),
    25: ("night", "0 3 F6 | 3 1 Ab5 .85 | 4 3 Db6 | 7 1 F5 .8 | 8 3 E6 | 11 1 G5 .9 | 12 4 C6"),
    26: ("night", "0 3 Db6 | 3 1 F6 .85 | 4 3 Bb5 | 7 1 F6 .8 | 8 3 Ab5 | 11 1 C6 .9 | 12 4 F5"),
    27: ("night", "0 3 Bb5 | 3 1 Db6 .85 | 4 4 Gb5 | 8 1 C6 | 9 1 Bb5 .85 | 10 1 G5 .9 | 11 1 E5 | 12 1 G5 .85 | 13 1 Bb5 .9 | 14 1 Db6 .95 | 15 1 E6"),
    28: ("alone", "0 3 Ab5 | 3 1 C6 .8 | 4 4 F5 | 8 6 Ab5 | 14 2 Db5 .85"),
    29: ("alone", "0 3 F5 | 3 1 Bb5 .8 | 4 4 Db5 | 8 3 E5 | 11 1 G5 .85 | 12 4 C5"),
    30: ("box", BOX["a"]), 31: ("ans", ANSWER["b"])}
# what answers it in the gaps: bar -> (voice, line)
R_ = {8: ("box", "6 1 C6 .8 | 7 1 Ab5 .7 | 14 1 Bb5 .8 | 15 1 G5 .7"), 9: ("low", "6 1 F4 .8 | 7 1 Ab4 .8 | 14 1 G4 .8 | 15 1 Bb4 .8"),
      13: ("low", "5 1 F4 .8 | 7 1 Ab4 .8 | 13 1 Bb4 .8 | 15 1 Gb4 .8"), 14: ("low", "5 1 F4 .8 | 7 1 Bb4 .8 | 13 1 G4 .8 | 15 1 E4 .8"),
      16: ("glint", "6 1 F5 .7 | 7 1 E5 .6 | 14 1 C6 .7 | 15 1 B5 .6"), 17: ("glint", "6 1 Eb5 .7 | 7 1 D5 .6 | 14 1 Ab5 .7 | 15 1 G5 .6"),
      20: ("low", "5 1 F4 .85 | 6 1 Ab4 .85 | 7 1 C5 .85 | 13 1 E4 .85 | 14 1 G4 .85 | 15 1 Bb4 .85"), 21: ("low", "5 1 Ab4 .85 | 6 1 Db5 .85 | 7 1 F4 .85 | 13 1 G4 .85 | 14 1 Bb4 .85 | 15 1 E4 .85"),
      22: ("low", "5 1 C5 .85 | 7 1 Ab4 .85 | 13 1 Bb4 .85 | 15 1 Db5 .85"),
      24: ("low", "4 2 C5 .8 | 6 1 Ab4 .8 | 12 2 Bb4 .8 | 14 1 G4 .8"), 25: ("low", "4 2 Ab4 .8 | 6 1 F4 .8 | 12 2 G4 .8 | 14 1 E4 .8"), 26: ("low", "4 2 Db5 .8 | 6 1 Bb4 .8 | 12 2 C5 .8 | 14 1 Ab4 .8")}


def sing(B, b, voice, tx, answer=False):
    for i, e in enumerate(line(C, b, tx)):
        e = dict(e, t=e["t"] + float(rng("hum3", b, i, answer).normal(0, .003)), v=e["v"] * float(rng("vel3", b, i, answer).uniform(.93, 1.05)))
        if not answer:
            B.note("melody", e["t"], e["m"], e["d"], e["v"])
        m, d, v, t, q = e["m"], e["d"], e["v"], e["t"], b * 7 + i
        gate = d * (.78 if e["l"] <= 2 else .7)
        if voice == "box":
            (V.box_inst if not answer else lambda B, e, i, b: B.add("glint", musicbox(e["m"], e["v"], q, .3), e["t"]))(B, e, i, b)
        elif voice == "ans":
            V.ans_inst(B, e, i, b)
        elif voice == "low":                                    # clarinet in its dark register
            bus = "low_ans" if answer else "low"
            B.add(bus, clarinet(m, gate, v, q), t - .006)
            if not answer:
                B.add("low", pluck_lead(m, gate, v * .55, q), t)
                B.add("lead_box", musicbox(m + 24, v * .5, q, .22), t + .004)
        elif voice == "half":                                   # the tune asleep: box high, psaltery under it, a violin that barely breathes
            B.add("mbox", musicbox(m, v, q, .75), t)
            B.add("mbox", musicbox(m - 12, v * .6, q + 2, .6, 1.2, 0.), t + .006)
            B.add("psalt", psaltery(m - 12, v, i, .5), t + .003)
            B.add("sigh", violin_sing(m - 12, d * .92, v * .8, q, None, 1., .5, .10), t)
        elif voice == "dusk":
            B.add("mbox", musicbox(m, v, q, .5), t)
            B.add("vln", violins_short(m - 12, max(min(d * .85, .5), .12), v * .9, q), t - .008)
            B.add("pluck_q", pluck_lead(m - 12, gate, v * .7, q), t)
        elif voice == "vln":                                    # fever: short bows on top, harpsichord under them
            B.add("vln", violins_short(m, max(min(d * .8, .3), .11), v, q), t - .008)
            B.add("vln", violins_short(m - 12, max(min(d * .8, .3), .11), v * .7, q + 3), t - .006)
            B.add("harpsi_lead", harpsi(m - 12, gate, v, q, .3), t + .002)
            B.add("lead_box", musicbox(m, v * .7, q, .22), t + .004)
        elif voice == "creep":                                  # the storeroom: harpsichord and pizzicato, close and dry
            B.add("harpsi_lead", harpsi(m, gate, v, q, .15), t + .002)
            B.add("pz", pizz(m, v, q, 0., .5, .2), t)
            B.add("low", clarinet(m, gate, v * .7, q), t - .006)
        elif voice == "glint":
            B.add("glint", musicbox(m, v, q, .35), t)
        elif voice in ("tutti", "oct", "night"):                # the big voice: violins and box in octaves, clarinet and synth body
            B.add("vln", violins_short(m, max(min(d * .85, .5), .12), v, q), t - .008)
            B.add("mbox", musicbox(m, v, q, .46), t)
            B.add("mbox", musicbox(m - 12, v * .5, q + 2, .4, 1.4, 0.), t + .006)
            B.add("pluck_q", pluck_lead(m - 12, gate, v * .95, q), t)
            if voice != "oct" or i % 2 == 0:
                B.add("harpsi_lead", harpsi(m - 12, gate, v * .9, q, .25), t + .002)
        elif voice == "alone":
            B.add("mbox", musicbox(m, v, q, .7), t)
            B.add("mbox", musicbox(m - 12, v * .6, q + 2, .5, 1.4, 0.), t + .006)
            B.add("psalt", psaltery(m - 12, v, i, .5), t + .003)


CHOIRX = {9: (4, 2.2, "F5 Ab5"), 12: (12, 3., "C5 E5"), 15: (12, 3.6, "C5 G5"), 19: (0, 3., "C5 F5"), 21: (12, 3., "Bb4 E5"), 23: (4, 2.2, "D5 F5"),
          25: (4, 2.2, "F5 Ab5"), 27: (8, 1.6, "C5 E5"), 31: (4, 2.2, "F5 Ab5")}


def later(B, k, k_dry):
    for b in range(8, 32):
        warm, cold, fever, store, reveal = b in (8, 9), 10 <= b <= 12, 13 <= b <= 15, 16 <= b <= 18, b == 19
        peak, night, rain, home = 20 <= b <= 23, 24 <= b <= 27, b in (28, 29), b >= 30
        big = peak or night or reveal or home
        bass(B, b, BASS[b], .74 if store else .88)
        # ---- the floor: kick on every beat, clap on 2 and 4, always
        for s in (0, 4, 8, 12):
            B.add("kick", k_dry if store else k, C.t(b, s))
            B.hit("kick", C.t(b, s))
        for s in (4, 12):
            B.add("clap", clap(b * 2 + s // 12 + 60, real=.7, snare=.8 if (fever or big) else .55), C.t(b, s))
            B.add("snap", st(kit("snap", .9, b * 2 + s, 0, 700), .3), C.t(b, s) - .006)
            B.add("snare", st(kit("sn", .95 if big or fever else .72, b * 2 + s // 4, 0, 200, .07), -.1), C.t(b, s))
            B.hit("clap", C.t(b, s))
        # ---- hats and small percussion: their own pattern in every scene
        pat = (.40, .22, 0., .34) if warm else (.30, .16, .22, .24) if cold else (.46, .34, .30, .44) if fever else (.36, 0., .26, .20) if store else (.30, .18, .24, .28) if rain else (.48, .32, .20, .44)
        for s in range(16):
            if pat[s % 4]:
                B.add("hats", st(hat(pat[s % 4], s + b + 5, tone=1.08 if not cold else .98), -.35 if s % 2 else .25), C.t(b, s))
            if s % 4 == 2 and not store:
                B.add("ohat", st(hat({True: 1.}.get(big, .82) if not rain else .6, s + b, True, 1.06 if not cold else .98), .24), C.t(b, s))
            late = .010 if s % 2 else 0.
            if not store:
                B.add("shaker", st(shaker((.40, .62, .34, .80)[(s + (2 if fever else 0)) % 4], s + b + 3), .6), C.t(b, s) + late - .004)
        wood = {0: "...6..5....6....", 1: "...6..5....6..45"}[b % 2] if (warm or big) else "9..5..7...9..5.." if store else "...5.....5...6.." if (cold or rain) else "..6..6..6..6.66."
        for s, v in grid(wood):
            B.add("wood", st(kit("wood", v, s + b, 4 if not store else -2), (-.5, .5)[s % 2]), C.t(b, s))
        if warm or big or fever:
            for s in (2, 6, 10, 14):
                B.add("tamb", st(kit("tamb", .72, b + s), .45), C.t(b, s))
            for s in ((1, 5, 9, 13) if big else (7, 15)):
                B.add("tamb", st(kit("tamb", .42, b + s + 2), .45), C.t(b, s))
        if store:                                               # the clock on the pharmacy wall keeps the eighths; a cross-stick skips against it
            for s in range(0, 16, 2):
                B.add("tick", st(tick(1. if s % 4 == 0 else .72, s % 4 == 0, s + b), -.5 if s % 4 == 0 else .5), C.t(b, s))
            for s, v in grid("..5..7....5..7.5"):
                B.add("rim", st(kit("cross", v, s + b, 1), -.25), C.t(b, s))
        # ---- harmony in rhythm
        if warm or home:                                        # the barrel organ's "pah"
            for s in (2, 6, 10, 14) if home else (6, 14):
                for j, x in enumerate(CX[ch(b, s)].split()):
                    B.add("organ", carousel(nn(x), C.d(b, s, 1.1), .9, j + b, .08, .28), C.t(b, s))
        if warm:                                                # candlelight: harp in soft skips
            for s in (0, 3, 6, 10, 13):
                x = CX[ch(b, s)].split()[(s // 3) % 3]
                B.add("harp", st(harp_pluck(nn(x) + 12, .7, s + b, .35).mean(1), (-.5, 0., .5)[(s // 3) % 3]), C.t(b, s))
        if cold or fever or big or rain:                        # cellos and violas: held in the cold and in the rain
            if cold or rain:
                for s in (0, 8):
                    for j, x in enumerate(CX[ch(b, s)].split()[:2]):
                        B.add("dark", strings_long(nn(x) - 12, C.d(b, s, 7.7), .85, b + j + s, att=.05, rel=.14), C.t(b, s))
        if cold:                                                # short low bows start walking with the kick
            for s in (0, 3, 6, 8, 11, 14):
                r = RX[ch(b, s)]
                B.add("strings", strings_short(r + 12, .95 if s in (0, 8) else .72, b + s, .11), C.t(b, s) - .006)
        if fever or peak or night or reveal:                    # 3+3+2 bows, root and fifth, violas above them at the peak
            for s in (0, 3, 6, 8, 11, 14):
                r, k3 = RX[ch(b, s)], ch(b, s)
                a = 1. if s in (0, 8) else .82
                B.add("strings", strings_short(r + 12, a, b + s, .11), C.t(b, s) - .006)
                B.add("strings", strings_short(r + 12 + DX[k3][1], a * .8, b + s + 1, .11), C.t(b, s) - .006)
                if peak or night:
                    B.add("strings", strings_short(r + 24, a * .6, b + s + 2, .11), C.t(b, s) - .005)
        if fever:                                               # held breath above the fever: one violin a half step off its note, sliding home
            for s in (0, 8):
                m = nn(CX[ch(b, s)].split()[2]) + 12
                B.add("sigh", violin_sing(m, C.d(b, s, 6.5), .8, b + s, m + 1, 1., .6, .16), C.t(b, s))
        if big and not reveal or fever:                         # harpsichord 3+3+2
            for s in (0, 3, 6, 8, 11, 14) if not fever else (2, 6, 10, 14):
                for j, x in enumerate(CX[ch(b, s)].split()[1:]):
                    B.add("harpsi", harpsi(nn(x) + 12, C.d(b, s, .9), .8 if s in (0, 8) else 1., b + s + j, .2), C.t(b, s) + .004 * j)
        if store:                                               # pizzicato basses double the creeping bass; harp harmonics in the dust
            for s in (0, 8):
                B.add("pz", pizz(RX[ch(b, s)] + 12, 1., b + s, .5, 0., .3), C.t(b, s))
                B.add("harp", st(harp_pluck(nn(CX[ch(b, s)].split()[2]) + 12, .8, s + b, .6).mean(1), .4), C.t(b, s + 5))
        if peak and b % 2 == 1:                                 # an answer that falls: psaltery sixteenths
            x = [nn(y) for y in CX[ch(b, 12)].split()]
            for j, s in enumerate((13, 14, 15)):
                B.add("harp_fill", psaltery((x + [x[0] + 12])[j + 1] + 12, .75, j + b, .25), C.t(b, s))
        # ---- midnight: the tower and the bell ringers play the beat
        if night:
            for s, m, v in ((0, "F4", 1.), (6, "C4", .7), (12, "Db4" if b == 25 else "E4" if b in (24, 27) else "F4", .8)):
                B.add("toll", church_bell(nn(m), v, b + s, 1.4), C.t(b, s))
                B.hit("bell", C.t(b, s))
            for s, v in grid("..9...9...9...96" if b % 2 == 0 else "..9..79...9..796"):
                B.add("handbell", tingle(nn(("C6", "F6", "Ab5")[s % 3]), v, s + b), C.t(b, s))
                B.hit("handbell", C.t(b, s))
            for s, v in grid(".4.5.4.6.4.5.468"):              # running feet: a tight snare in sixteenths
                B.add("march", st(kit("sn", v, s + b * 3, 1, 260, .06), .15), C.t(b, s))
        if rain:
            B.add("toll", church_bell(nn("F3" if b == 28 else "C4"), .8, b, 2.6), C.t(b, 0))
            B.hit("bell", C.t(b, 0))
        if home:
            for j, x in enumerate(V.SLY[ch(b, 14)]):
                B.add("sly", carousel(nn(x), C.d(b, 13 + j, .9), .9, j + b * 3, .45, .30), C.t(b, 13 + j))
        # ---- fills that hand the floor over (no gap, the kick goes on)
        if b in (9, 12, 15, 18, 21, 23, 25, 27, 29):
            steps = ((8, .5, 6), (10, .6, 4), (12, .7, 3), (13, .75, 2), (14, .85, 0), (15, .98, -3)) if b in (18, 23, 27) else ((13, .60, 5), (14, .72, 2), (15, .9, -1))
            for s, v, p in steps:
                B.add("fill", st(kit("tom_l", v, s + b, p), (-.3, .3)[s % 2]), C.t(b, s))
                B.add("fill", st(kit("sn", v * .7, s + b + 4, 0, 220, .08), .2), C.t(b, s + .5))
        if b in (13, 16, 19, 20, 24, 28, 30):                   # each scene opens on a stroke
            B.add("impact", boom(44., .65, 1. if b != 19 else 1.5), C.t(b, 0))
            B.add("impact", crash(.32 if b != 19 else .6, b, .36 if b != 19 else .8, 2), C.t(b, 0))
        if b == 19:                                             # the revelation: timpani F, tower bell, bass strings, all on the first beat
            B.add("fill", st(kit("timp", 1., 3, -6, 0, None, .6), 0.), C.t(19, 0))
            B.add("toll", church_bell(nn("F3"), 1.3, 5, 3.0), C.t(19, 0))
            for x in ("F2", "C3", "Ab3"):
                B.add("strings", strings_short(nn(x), 1.4, 9, .4), C.t(19, 0) - .006)
        sing(B, b, *T[b])
        if b in R_:
            sing(B, b, R_[b][0], R_[b][1], True)
        if b in CHOIRX:
            s, l, ms = CHOIRX[b]
            B.add("choir", choir_ah([nn(x) for x in ms.split()], C.d(b, s, l), 1., b + s + 7), C.t(b, s) - .020)
            B.hit("choir", C.t(b, s))
    for bar, m in ((10, "Gb4"), (16, "C4"), (19, "F4"), (24, "F4"), (28, "C4"), (32, "C5")):     # bells running backwards into the turns
        L = C.beat * (1.5 if bar != 32 else 1.)
        B.add("revbell", rev_bell(nn(m), L, 1. if bar != 19 else 1.3, bar + 2), C.t(bar, 0) - L)


def play():
    """bars -2..7 are the approved preview itself: V.play() with a clock of eight bars"""
    n_bars = C.bars
    C.bars = 8
    forms = V.C.bars
    kicks, V.KICKS = V.KICKS, KICKS[: 8 * 4]
    old = G.bells_and_drop

    def bells(B):
        for bar, m in ((2, "G4"), (5, "G4")):
            L = C.beat * 1.5
            B.add("revbell", rev_bell(nn(m), L, 1., bar + 2), C.t(bar, 0) - L)
        B.add("revbell", rev_bell(nn("G4"), C.beat * 1.5, 1., 10), C.t(8, 0) - C.beat * 1.5)
        B.add("impact", boom(44., .65, 1.), C.t(0))
        B.add("impact", crash(.32, 5, .36, 2), C.t(0))
        for j, x in enumerate(("F5", "Ab5", "C6")):
            B.add("psalt", psaltery(nn(x), 1., j, .5), C.t(0) + .012 * j)

    V.bells_and_drop = bells
    B = V.play()
    V.bells_and_drop, V.KICKS, C.bars = old, kicks, n_bars
    k = kick(51, 92, 320, .022, .006, .052, .070, .32, 2.2, .44, .22, "gvA")
    k_dry = kick(51, 92, 340, .020, .006, .045, .055, .27, 2.3, .50, .26, "gvA")
    later(B, k, k_dry)
    return B


FORM = []
SPEC = dict(V.SPEC)
SPEC.update({
    "low": dict(l=-14.5, hp=160, soft=10, wide=2., eq=(("peak", 1400, .9, 1.5), ("highshelf", 6000, .7, -3.)), dip=(.2, .02, .08), hall=-15, echo=-20),
    "low_ans": dict(l=-21.0, hp=200, soft=10, wide=3., hall=-14, echo=-18),
    "glint": dict(l=-22.5, hp=500, hall=-12, echo=-16, eq=(("highshelf", 7500, .7, -3.),)),
    "sigh": dict(l=-23.5, hp=300, soft=10, degrit=14, wide=2., eq=(("highshelf", 6000, .7, -3.),), hall=-10),
    "vln": dict(l=-15.0, hp=280, soft=10, wide=2., degrit=14, eq=(("peak", 450, .8, -1.), ("peak", 3000, .9, -2.), ("highshelf", 7000, .7, -3.)), hall=-14, echo=-20, dip=(.18, .02, .08)),
    "harpsi_lead": dict(l=-18.5, hp=240, soft=10, wide=1.5, eq=(("peak", 2500, .9, -1.5), ("highshelf", 7000, .7, -3.)), dip=(.2, .02, .07), hall=-17, echo=-21),
    "strings": dict(l=-20.5, hp=150, soft=10, wide=2., degrit=10, eq=(("peak", 350, .8, -1.), ("highshelf", 6000, .7, -3.)), room=-14, dip=(.35, .02, .09)),
    "dark": dict(l=-24.0, hp=130, lp=2600, wide=2., degrit=10, hall=-11, dip=(.5, .02, .14)),
    "pz": dict(l=-19.5, hp=110, soft=10, room=-12, hall=-17),
    "harp": dict(l=-25.0, hp=230, wide=2., hall=-14, room=-14, dip=(.25, .02, .08)),
    "harp_fill": dict(l=-24.0, hp=350, hall=-11, echo=-18),
    "tick": dict(l=-28.5, hp=900, eq=(("highshelf", 8000, .7, -3.),), room=-14),
    "rim": dict(l=-28, soft=10, hp=300, room=-11, echo=-18),
    "march": dict(l=-26, soft=10, hp=240, room=-15),
    "toll": dict(l=-20.5, hp=150, soft=10, hall=-13, dip=(.25, .02, .10), eq=(("highshelf", 5000, .7, -3.),)),
    "handbell": dict(l=-26.5, hp=700, hall=-14, eq=(("highshelf", 9000, .7, -3.),)),
})
