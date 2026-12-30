"""AACHEN 1374, DANCE OF POSSESSION, the full minute: 134 BPM, straight, 134 beats = 60.000 s. Beat 7 is the drop; bar n after it begins at 3.1343 + 1.791 n s.
Bars 0-6 and the opening under the narrator are the approved score itself (possession_opening.make(), cut off after bar 6). Everything after it is new and grows out of one figure,
the turn around a note and the leap away from it (E F E | B D E, 3+3+4+2+2+2 sixteenths):
  bars  7-10  the figure upside down (E D E, G F G, A G A) climbing over a falling bass (A G F E); altos, a low pipe and bows answer every call; lute, tambourine, a heart under bars 7-8
  bars 11-14  the figure starts low (B4) and climbs a step with every bar up to A5, over a rocking E and F; a field drum joins; the kick holds its breath for the last beat
  bars 15-18  second peak: the figure as full parallel chords (four parts of women, the old tune in the middle, a new one on top), a wave of held voices behind; beat 81 cuts it dead
  bars 18.5-19  bare, dry groove: feet, hands, strings, no voice and no church around it
  bars 20-23  the church: the figure in the mirror (E D E G F E) in the lowest voices, a fifth above it and far sopranos, a small organ goes with them; B flat against E in bar 23; the dance goes on under it
  bars 24-25  a stroke, one beat of drums, then on beat 104 the whole town in F and G
  bars 26-29  the hook comes home, now in two parts with the drums of the peak
  beats 127-133  night: one low voice, heartbeat, fingertips and a heel; on beat 133 the dance is back and runs into beat 0"""
import possession_opening as OP, aachen
from aachen import *

NAME, BPM, LUFS, NB = "AACHEN_FULL_SOUNDTRACK_V2", 134, OP.LUFS, 32
C = Clock(BPM, 7, NB, .5); C.drop = OP.C.drop; C.end = 60.; C.n = int(62 * SR)
OP.C.n = C.n; OP.FORM = OP.FORM[:7]; OP.KICKS = OP.KICKS[:28]
beat = lambda k: C.t(0, 4 * (k - 7))
SECTIONS = [("hook, narrator", 0, 7), ("first drop", 7, 35), ("development A: calls and answers", 35, 51), ("development B: the climb", 51, 67), ("second peak: sea of blood", 67, 81), ("bare dry groove", 81, 87),
            ("church chant", 87, 103), ("lift: Cologne", 103, 111), ("the motif returns", 111, 127), ("night", 127, 133), ("final stroke, into beat 0", 133, 134)]
# beat, strength (1 = the drop), what: the strongest single strokes, for cuts of the picture
ACCENTS = [(7, 1., "the drop"), (35, .5, "development begins: the women call, pipe and bows answer"), (51, .4, "the climb begins, low voices"), (55, .75, "a low fall: boom and feet"), (67, 1., "second peak: all voices, clap, cymbal"), (75, .6, "peak, second half"), (81, 1., "the choir is cut dead: one stroke, then dry stones"),
           (87, .8, "church: low chant, organ, bell"), (95, .5, "chant again"), (103, .5, "one stroke, then a beat of drums"), (104, 1., "lift: the whole town, F major"), (111, .9, "the hook comes home"), (127, .4, "night: bell, one voice"), (133, 1., "the dance is back")]
NOKICK = {(14, 12)}
KICKS = OP.KICKS + [C.t(b, s) for b in range(7, 30) for s in (0, 4, 8, 12) if (b, s) not in NOKICK] + [beat(133)]
NIGHT = [beat(k) for k in range(127, 133)]
LOG = {k: [] for k in ("voice", "voice_parts", "strings", "answer", "lute", "bass", "claps", "stomps", "drums", "toms", "bells", "breaths", "organ", "taps")}

# ---------------------------------------------------------------- harmony: bass root, its third, fifth and seventh (the bass bounces around them); the held bows; the lute's hand; the low answer
CH = dict(Em=((40, 43, 35, 38), "E3 B3 E4", "E3 B3 E4 G4", "E3 F3 E3 D3"), F=((41, 45, 36, 40), "F3 C4 F4", "F3 C4 F4 A4", "F3 G3 F3 E3"), Am=((33, 36, 40, 43), "A3 C4 E4", "E3 A3 C4 E4", "A3 B3 A3 G3"),
          G=((31, 35, 38, 41), "G3 B3 D4", "D3 G3 B3 D4", "G3 A3 G3 F3"), C=((36, 40, 31, 35), "C3 G3 E4", "E3 G3 C4 E4", "C3 D3 C3 B2"), Dm=((38, 41, 33, 36), "D3 A3 F4", "D3 A3 D4 F4", "D3 F3 E3 D3"),
          Bb=((34, 38, 41, 36), "Bb3 D4 F4", "D3 Bb3 D4 F4", "Bb3 C4 Bb3 A3"))
FORM = {7: "Am", 8: "G", 9: "F", 10: "Em", 11: "Em", 12: "F", 13: "Em", 14: "F", 15: "Em", 16: "Am", 17: "C", 18: "F", 19: "Em", 20: "Em", 21: "F", 22: "Em", 23: "Bb", 24: "F", 25: "G", 26: "Em", 27: "F", 28: "Em", 29: "Dm", 30: "Em"}

# ---------------------------------------------------------------- the tunes
CALL = {7: ("0 3 E5 1. | 3 3 D5 .95 | 6 2 E5 1.", "0 3 C5 1. | 3 3 B4 .95 | 6 2 C5 1."), 8: ("0 3 G5 1. | 3 3 F5 .95 | 6 2 G5 1.", "0 3 D5 1. | 3 3 A4 .95 | 6 2 B4 1."),
        9: ("0 3 A5 1. | 3 3 G5 .95 | 6 2 A5 1.", "0 3 C5 1. | 3 3 C5 .95 | 6 2 C5 1."), 10: ("0 3 G5 1. | 3 3 F5 1. | 6 4 E5 .95 | 10 2 D5 .9", "0 3 B4 1. | 3 3 A4 1. | 6 4 B4 .95 | 10 2 A4 .9")}
ANSWER = {7: "8 1 C5 .9 | 9 1 B4 .75 | 10 2 A4 .9 | 12 1 B4 .75 | 13 1 C5 .8 | 14 2 D5 1.", 8: "8 1 D5 .9 | 9 1 C5 .75 | 10 2 B4 .9 | 12 1 C5 .75 | 13 1 D5 .8 | 14 2 E5 1.",
          9: "8 1 F5 .9 | 9 1 E5 .75 | 10 2 C5 .9 | 12 1 D5 .75 | 13 1 E5 .8 | 14 2 F5 1.", 10: "12 1 G4 .8 | 13 1 A4 .8 | 14 1 B4 .9 | 15 1 D5 1."}
REPLY = {7: "8 3 A4 .95 | 11 3 B4 .95 | 14 2 D5 1.", 8: "8 3 B4 .95 | 11 3 C5 .95 | 14 2 E5 1.", 9: "8 3 C5 .95 | 11 3 D5 .95 | 14 2 F5 1."}
RISE = {11: ("0 3 B4 .95 | 3 3 C5 .95 | 6 2 B4 .9 | 10 2 G4 .9 | 12 2 A4 .9 | 14 2 B4 .95", "0 3 E4 .95 | 3 3 F4 .95 | 6 2 E4 .9 | 10 2 D4 .9 | 12 2 D4 .9 | 14 2 E4 .95"),
        12: ("0 3 C5 .97 | 3 3 D5 .97 | 6 2 C5 .92 | 10 2 A4 .92 | 12 2 C5 .95 | 14 2 D5 1.", "0 3 F4 .97 | 3 3 A4 .97 | 6 2 F4 .92 | 10 2 F4 .92 | 12 2 F4 .95 | 14 2 A4 1."),
        13: ("0 3 E5 1. | 3 3 F5 1. | 6 2 E5 .95 | 10 2 D5 .95 | 12 2 E5 1. | 14 2 G5 1.", "0 3 B4 1. | 3 3 C5 1. | 6 2 B4 .95 | 10 2 A4 .95 | 12 2 B4 1. | 14 2 D5 1."),
        14: ("0 3 A5 1. | 3 3 G5 1. | 6 2 F5 1. | 8 2 G5 1. | 10 2 A5 1. | 12 2 G5 1. | 14 1.1 F5 1.", "0 3 F5 1. | 3 3 E5 1. | 6 2 C5 1. | 8 2 E5 1. | 10 2 F5 1. | 12 2 D5 1. | 14 1.1 D5 1.")}
# second peak: top, middle (the old tune), low, and a floor an octave under the middle
PEAK = {15: ("0 3 G5 1. | 3 3 A5 1. | 6 4 G5 .95 | 10 2 E5 .95 | 12 2 F5 .95 | 14 2 G5 1.", "0 3 E5 1. | 3 3 F5 1. | 6 4 E5 .95 | 10 2 B4 .95 | 12 2 D5 .95 | 14 2 E5 1.", "0 3 B4 1. | 3 3 C5 1. | 6 4 B4 .95 | 10 2 G4 .95 | 12 2 A4 .95 | 14 2 B4 1.", "0 3 E4 1. | 3 3 F4 1. | 6 4 E4 .95 | 10 2 B3 .95 | 12 2 D4 .95 | 14 2 E4 1."),
        16: ("0 3 A5 1. | 3 3 G5 1. | 6 4 E5 .95 | 10 2 C5 .95 | 12 2 D5 .95 | 14 2 E5 1.", "0 3 E5 1. | 3 3 E5 1. | 6 4 C5 .95 | 10 2 A4 .95 | 12 2 B4 .95 | 14 2 C5 1.", "0 3 C5 1. | 3 3 B4 1. | 6 4 A4 .95 | 10 2 E4 .95 | 12 2 G4 .95 | 14 2 A4 1.", "0 3 E4 1. | 3 3 E4 1. | 6 4 E4 .95 | 10 2 C4 .95 | 12 2 D4 .95 | 14 2 E4 1."),
        17: ("0 3 G5 1. | 3 3 A5 1. | 6 4 G5 .95 | 10 2 E5 .95 | 12 2 F5 .95 | 14 2 G5 1.", "0 3 E5 1. | 3 3 F5 1. | 6 4 E5 .95 | 10 2 C5 .95 | 12 2 D5 .95 | 14 2 E5 1.", "0 3 C5 1. | 3 3 C5 1. | 6 4 C5 .95 | 10 2 G4 .95 | 12 2 A4 .95 | 14 2 C5 1.", "0 3 E4 1. | 3 3 F4 1. | 6 4 E4 .95 | 10 2 C4 .95 | 12 2 D4 .95 | 14 2 E4 1."),
        18: ("0 3 A5 1. | 3 3 G5 1. | 6 2 A5 1. | 8 1.3 G5 1.15", "0 3 F5 1. | 3 3 E5 1. | 6 2 F5 1. | 8 1.3 E5 1.2", "0 3 C5 1. | 3 3 C5 1. | 6 2 C5 1. | 8 1.3 B4 1.1", "0 3 F4 1. | 3 3 E4 1. | 6 2 F4 1. | 8 1.3 E4 1.1")}
WAVE = {15: "G4 D5", 16: "E4 A4", 17: "G4 D5", 18: "A4 C5"}          # chosen so that no voice of the chords rubs against them by a semitone
PAD = {15: "E3 B3 G4", 17: "C3 G3 G4"}
# the church: low chant, a fifth or fourth above it, a far high voice
CHANT = {20: ("0 3 E4 1. | 3 3 D4 1. | 6 2 E4 .95 | 10 2 G4 .95 | 12 2 F4 .95 | 14 2 E4 1.", "0 3 B4 1. | 3 3 A4 1. | 6 2 B4 .95 | 10 2 D5 .95 | 12 2 C5 .95 | 14 2 B4 1.", "0 3 E5 1. | 3 3 D5 1. | 6 2 E5 .95 | 10 2 G5 .95 | 12 2 F5 .95 | 14 2 E5 1."),
         21: ("0 3 F4 1. | 3 3 E4 1. | 6 2 F4 .95 | 10 2 A4 .95 | 12 2 G4 .95 | 14 2 F4 1.", "0 3 C5 1. | 3 3 C5 1. | 6 2 C5 .95 | 10 2 D5 .95 | 12 2 C5 .95 | 14 2 C5 1.", "0 3 F5 1. | 3 3 E5 1. | 6 2 F5 .95 | 10 2 A5 .95 | 12 2 G5 .95 | 14 2 F5 1."),
         22: ("0 3 E4 1. | 3 3 D4 1. | 6 2 E4 .95 | 8 2 B3 1. | 10 2 D4 .95 | 12 2 E4 .95 | 14 2 G4 1.", "0 3 B4 1. | 3 3 A4 1. | 6 2 B4 .95 | 8 2 G4 1. | 10 2 A4 .95 | 12 2 B4 .95 | 14 2 D5 1.", "0 3 E5 1. | 3 3 D5 1. | 6 2 E5 .95 | 8 2 B4 1. | 10 2 D5 .95 | 12 2 E5 .95 | 14 2 G5 1."),
         23: ("0 3 F4 1. | 3 3 E4 1. | 6 2 D4 .95 | 10 2 F4 1. | 12 2 G4 1. | 14 2 A4 1.05", "0 3 Bb4 1. | 3 3 Bb4 1. | 6 2 Bb4 .95 | 10 2 D5 1. | 12 2 D5 1. | 14 2 F5 1.05", "0 3 D5 1. | 3 3 E5 1. | 6 2 F5 .95 | 10 2 F5 1. | 12 2 G5 1. | 14 2 A5 1.05")}
LIFT = {24: ("0 2.2 F5 1. | 4 3 A5 1.1 | 7 3 G5 1. | 10 2 A5 1. | 12 2 G5 .95 | 14 2 F5 1.", "0 2.2 D5 1. | 4 3 F5 1.1 | 7 3 E5 1. | 10 2 F5 1. | 12 2 E5 .95 | 14 2 C5 1.", "0 2.2 A4 1. | 4 3 C5 1.1 | 7 3 C5 1. | 10 2 C5 1. | 12 2 C5 .95 | 14 2 A4 1.", "0 2.2 D4 1. | 4 3 F4 1.1 | 7 3 F4 1. | 10 2 F4 1. | 12 2 F4 .95 | 14 2 C4 1."),
        25: ("0 3 G5 1. | 3 3 A5 1. | 6 4 G5 1. | 10 2 D5 .95 | 12 2 E5 1. | 14 2 G5 1.05", "0 3 D5 1. | 3 3 E5 1. | 6 4 D5 1. | 10 2 B4 .95 | 12 2 C5 1. | 14 2 D5 1.05", "0 3 B4 1. | 3 3 C5 1. | 6 4 B4 1. | 10 2 G4 .95 | 12 2 G4 1. | 14 2 B4 1.05", "0 3 G4 1. | 3 3 E4 1. | 6 4 D4 1. | 10 2 D4 .95 | 12 2 E4 1. | 14 2 D4 1.")}
HOME = {26: (OP.HOOK, "0 3 B4 1. | 3 3 C5 1. | 6 2 B4 .9 | 10 2 G4 .85 | 12 2 A4 .9 | 14 2 B4 1."), 27: (OP.HOO2, "0 3 C5 1. | 3 3 C5 1. | 6 2 C5 .9 | 10 2 A4 .85 | 12 2 A4 .9 | 14 2 G4 .95"),
        28: ("0 3 E5 1. | 3 3 F5 1. | 6 2 E5 .9 | 8 2 G5 .95 | 10 2 F5 .9 | 12 2 D5 .9 | 14 2 E5 1.", "0 3 B4 1. | 3 3 C5 1. | 6 2 B4 .9 | 8 2 D5 .95 | 10 2 A4 .9 | 12 2 A4 .9 | 14 2 B4 1."), 29: (OP.HOO3, "0 3 F5 1. | 3 3 E5 1. | 6 2 D5 .9 | 10 2 A4 .85 | 12 2 D5 .9 | 14 2 B4 1.")}
ECHO = {27: "8 1 A4 .85 | 9 1 C5 .9", 29: "8 1 D5 .85 | 9 1 E5 .9"}          # the altos drop two notes into the gap of the hook
ALONE = {30: "0 3 E4 1. | 3 3 F4 1. | 6 4 E4 .95 | 10 2 B3 .95 | 12 2 D4 .95 | 14 2 E4 1.", 31: "0 3 D4 1. | 3 5 F4 1.05"}

# ---------------------------------------------------------------- drums: (drum, toms, tambourine, field drum)
P1, P2, FILL = "9.5...8..6..7.5.", "9..6..8.5.6..7.5", "9.5...8..6778899"
DRUMS = {7: (P2, "...7..8....7..86", "..7...7...7...7.", ""), 8: (P2, "...7..8....7..86", "..7...7...7...79", ""), 9: (P2, "...7..8...67..86", "..7.4.7.4.7.4.7.", ""), 10: ("9..6..8.6.677889", "...7..8..7..8.88", "..7.4.7.4.7.4.79", ""),
         11: (P1, "...7..8....7..86", "4.7.4.7.4.7.4.7.", "..5..7..5..7..55"), 12: (P2, "...7..8...67..86", "4.7.4.7.4.7.4.7.", "..5..7..5..7.555"), 13: (P1, "...7..8....7..86", "447.447.447.447.", "5.55.7.55.57.555"), 14: ("9.5...8..6..899.", "...7..8...7.889.", "447.447.447.457.", "5.5557.55557789."),
         15: (P1, "6..7..8.6..7..86", "557.557.557.5579", "5..5..7.5..5..75"), 16: (P2, "6..7..8.6..7..88", "557.557.557.5579", "5..5..7.5..5..75"), 17: (P1, "6..7..8.6..7..86", "557.557.557.5579", "5..5..7.5..5..75"), 18: ("9.5.6.8.9..6..7.", "6..7..8.........", "557.557.", "5..5..7."),
         19: ("9..6..7.9.6.789.", "...........7.78.", "", ""), 20: ("9..7..5.8..6..7.", "8..6..8.7..6..8.", "", ""), 21: ("9..7..5.8..6..75", "8..6..8.7..6.88.", "", ""), 22: ("9..7..5.8..6..7.", "8..6..8.7..6..8.", "..5...5...5...5.", ""), 23: ("9..7..5.8..6.789", "8..6..8.7..68.88", "..5...6...6...78", "..........5.5577"),
         24: ("98999.5...8..6.7", "8999...7..8..7.8", "4579..7.447.447.", "68999..5..7.5..7"), 25: ("9..6..8.5.6.7889", "6..7..8.6..7..88", "557.557.557.5579", "5..5..7.5..5..75"),
         26: (P1, "...7..8....7..86", "4.7.4.7.4.7.4.7.", "..5..7..5..7..55"), 27: (P2, "...7..8...67..86", "4.7.4.7.4.7.4.7.", "..5..7..5..7.555"), 28: (P1, "...7..8....7..86", "557.557.557.5579", "5..5..7.5..5..75"), 29: (FILL, "...7..8....7..88", "557.557.557.5579", "5..5..7.5..5.577")}


def ah(part, m, d, v=1., vowel="", dyn="f", att=.018, rel=.07, swell=.08, enter=.34, frm=None):
    """studio.aah for any of the recorded sets: '' = 'ah', 'o' = 'oh'; f / mf"""
    bk = f"roy{part.lower()}{vowel}_{dyn}"; z = min((q[0] for q in S.bank(bk)), key=lambda q: abs(q - m)); y = S.play(bk, m, d, 1., 0, rel, None, start=enter, att=0., zone=z - m, tilt=False, frm=frm, glide=.06)
    w = np.arange(len(y)) / SR; u = np.clip(w / max(d, .05), 0, 1); return y * np.sin(np.pi / 2 * np.clip(w / att, 0, 1)) * (1 - swell + swell * np.sin(np.pi * np.clip(u * .85 + .1, 0, 1))) * v


def sing(B, bus, b, tx, places, art=.90, log="voice_parts", **k):
    """places: (part, gain, pan, seconds late, 'f' / 'mf'): two groups of different women never enter quite together"""
    for i, e in enumerate(line(C, b, tx)):
        for j, (part, g, p, late, dyn) in enumerate(places):
            kk = dict(k); kk["enter"] = k.get("enter", .34) + .03 * j + .02 * (i % 3); B.add(bus, st(ah(part, e["m"], e["d"] * art, e["v"], dyn=dyn, **kk), p), e["t"] + late, g)
        LOG[log].append((e["t"], e["m"], e["d"]))


def bows(B, b, tx, g=1., i=0):
    """the bows bite with every syllable, an octave under the women (as in the first drop)"""
    for j, e in enumerate(line(C, b, tx)):
        B.add("bite", st(play("va_sp", e["m"] - 12, .22, j + b + i, .10), -.45), e["t"] - .004, g * e["v"]); B.add("bite", st(play("vsolo_sp", e["m"], .14, j + b + i, .06), .45), e["t"] - .004, .55 * g * e["v"])


def low(B, b, ch, steps=((7, .8), (8, .9), (9, .85), (11, .78)), g=1.):
    for j, ((s, v), m) in enumerate(zip(steps, ns(CH[ch][3]))):
        for bank, q, p in (("vc_sp", 1., -.2), ("va_sp", .8, .25), ("cb_sp", .7, 0.)): B.add("low", st(play(bank, m - (12 if bank == "cb_sp" else 0), .24, j + b, .10), p), C.t(b, s) - .004, q * v * g)
        LOG["strings"].append((C.t(b, s), m, C.beat / 4))


def bass(B, b, ch, kind="bounce", g=1., steps=range(16)):
    r, th, fi, se = CH[ch][0]; up = r + 12
    P = dict(bounce=((1, r, .7), (2, up, .9), (3, r, .72), (5, r, .7), (6, up, .95), (7, th, .8), (9, r, .7), (10, up, .9), (11, r, .72), (13, fi, .75), (14, se, 1.), (15, r, .85)),
             roll=((1, r, .6), (2, r, 1.), (3, r, .75), (5, r, .6), (6, r, 1.), (7, th, .8), (9, r, .6), (10, r, 1.), (11, r, .75), (13, fi, .7), (14, se, 1.), (15, r, .85)),
             big=((1, r, .8), (2, r, 1.), (2, up, .75), (3, r, .85), (5, r, .8), (6, r, 1.), (6, up, .8), (7, th, .9), (9, r, .8), (10, r, 1.), (10, up, .75), (11, r, .85), (13, fi, .85), (14, se, 1.), (14, se + 12, .7), (15, r, .95)),
             bare=((1, r, .6), (2, r, 1.), (3, up, .7), (5, r, .6), (6, r, 1.), (7, th, .85), (9, r, .7), (10, up, .85), (11, r, .75), (13, fi, .8), (14, se, 1.), (15, r, .9)),
             climb=((1, r, .7), (2, up, .9), (3, r, .72), (5, r, .7), (6, up, .95), (7, th, .8), (9, r, .7), (10, up, .9), (11, r, .72), (12, 35, .9), (13, 36, .95), (14, 38, 1.)),
             night=((2, r, .8), (6, r, 1.), (7, th, .8), (10, r, .9), (14, se, 1.), (15, r, .8)))[kind]
    for s, m, v in P:
        if s in steps: B.add("bass", roller(m, C.d(b, s, .9) * .80, None, None, v, fc=210., env=1250., dec=.042, res=.28, g=2.0, sub=.95), C.t(b, s), g); LOG["bass"].append((C.t(b, s), m, C.d(b, s, .9)))


def drums(B, b, g=1.):
    d, t, tm, rp = DRUMS[b]
    for s, v in grid(d):
        lw = s in (0, 8); B.add("drum", st(frame(v, s + b, "frame" if lw else "frame_s" if s % 2 == 0 else "frame_sm", -2 if lw else 0, .4), -.25 if lw else .3), C.t(b, s) - .004, g); LOG["drums"].append(C.t(b, s))
    for s, v in grid(t): B.add("toms", st(hp(S.drum("tom_l" if s < 8 else "tom_h", .9, pitch=-2 if s % 2 else 0, idx=s + b, length=.3), 75) * v, -.45 if s < 8 else .45), C.t(b, s), g); LOG["toms"].append(C.t(b, s))
    for s, v in grid(tm): B.add("tamb", st(tamb(v, s + b, "tambf"), -.5 if s % 4 == 2 else -.3), C.t(b, s) - .003)
    for s, v in grid(rp): B.add("rope", st(hp(rms1(S.drum("rope", min(.95, .2 + .75 * v), idx=s + b), .06), 180) * v, .35), C.t(b, s) - .003)


def feet(B, b, claps=(4, 12), stomps=(0, 8), g=1., people=6):
    for s in claps: B.add("clap", clap(b + (40 if s == 4 else 0), (1. if s != 4 else .8) * g, people, .014), C.t(b, s)); LOG["claps"].append(C.t(b, s))
    for s in stomps: stomp(B, "stomp", C.t(b, s), (.8 if s % 8 == 0 else .4) * g, b * 2 + s // 8, 4); LOG["stomps"].append(C.t(b, s))


def tops(B, b, hats=1., shk=1., steps=range(16)):
    for s in steps:
        if s % 4 == 2 and hats: B.add("hats", st(hat(1., s + b, True), .25), C.t(b, s), hats)
        if shk: B.add("shaker", st(shaker((.5, .2, .7, .45)[s % 4], s + b), -.5), C.t(b, s) - .004, shk)


def breaths(B, b, g=1., steps=((2, True, 1.7), (6, True, 1.7), (10, True, 1.3), (12, False, 3.6))):
    for s, out, d in steps: B.add("breath", st(breath(C.d(b, s, d), out, 1. if s != 10 else .7, b * 7 + s), (-.55, .55)[(s // 4) % 2]), C.t(b, s), g); LOG["breaths"].append(C.t(b, s))


def answer(B, b, tx, g=1.):
    """a tenor recorder in its low octave and short bows answer the women"""
    for i, e in enumerate(line(C, b, tx)):
        recorder(B, "rec", e, i + b, g, -12 if e["m"] >= 72 else 0); LOG["answer"].append((e["t"], e["m"] - (12 if e["m"] >= 72 else 0), e["d"]))
        for bank, o, q, p in (("va_sp", 0, 1., -.35), ("vc_sp", 12, .9, .2), ("vsolo_sp", 0, .4, .4)): B.add("reply", st(play(bank, e["m"] - o, .20, i + b, .10), p), e["t"] - .004, q * e["v"] * g)


def strums(B, b, ch, g=1.):
    for s, v in grid("..8...7...8...79"): lute(B, "lute", C.t(b, s), CH[ch][2], v * g, s + b, up=s == 15, ring=.22); LOG["lute"].append(C.t(b, s))


def held(B, b, ch, g=1.):
    for j, m in enumerate(ns(PAD.get(b, CH[ch][1]))): B.add("pad", st(play("va_tr" if m >= 55 else "vc_su", m, C.beat * 4, j + b % 3, .25, att=.25, start=.3), (-.6, .6, 0.)[j]), C.t(b, 0), g)


def bell(B, b, s, tx, v, i, p=-.3): tube(B, "bell", C.t(b, s), nn(tx), v, i, p); LOG["bells"].append(C.t(b, s))


def stroke(B, t, v=1., f=41.2, i=0, people=8, cym=0.):
    """one great step of the whole town"""
    B.add("impact", boom(f, 1.0), t, v); stomp(B, "impact", t, 1.3 * v, 98 + i, people, .01)
    if cym: x = S.drum("piatti", .9, idx=i); B.add("cym", st(rms1(hp(x, 700), .1) * np.exp(-np.arange(len(x)) / SR / .42), .15), t, cym)


def make():
    B = OP.make()
    for k in LOG: LOG[k] = list(OP.LOG.get(k, []))
    # the recording of the breath has a crack at each of its joints; in the new bars it is taken out (the approved bars keep theirs)
    a = aachen._AIR[0].copy(); hole = np.convolve((np.abs(a) > .6).astype(float), np.ones(1200), "same") > 0; w = np.convolve(1. - hole, np.hanning(960) / np.hanning(960).sum(), "same"); aachen._AIR[0] = a * np.where(hole, 0, w)
    kk = kick(49., 100, 300, .028, .006, .085, .085, .42, 2.0, .30, .22, "v2")
    for t in KICKS[28:]: B.add("kick", kk, t)
    two = (("S", 1., -.30, 0., "f"), ("S", .85, .32, .010, "mf"), ("A", .45, 0., .004, "f")); full = (("S", 1., -.35, 0., "f"), ("S", .9, .35, .010, "mf"), ("A", .5, 0., .004, "f"))
    inner = (("A", 1., .5, .006, "f"), ("A", .7, -.55, .014, "mf"))
    flr = (("A", 1., -.15, .003, "f"), ("A", .8, .2, .012, "mf"))
    wide = (("S", 1., -.75, .004, "f"), ("S", .9, .75, .013, "mf"))

    # ------------------------------------------------------------ development A
    for b in range(7, 11):
        ch = FORM[b]; top, alt = CALL[b]; sing(B, "voice", b, top, two, log="voice"); sing(B, "voice2", b, alt, inner); bows(B, b, top, .6)
        answer(B, b, ANSWER[b]); (sing(B, "voice2", b, REPLY[b], inner) if b in REPLY else None)
        low(B, b, ch); held(B, b, ch); bass(B, b, ch, "bounce" if b != 10 else "roll"); drums(B, b); feet(B, b); tops(B, b); breaths(B, b, 1. if b < 8 else 1.5 if b == 8 else 1.25)
        for s, v in grid("..8...7...8...79"): lute(B, "lute", C.t(b, s), CH[ch][2], v, s + b, up=s == 15, ring=.22); LOG["lute"].append(C.t(b, s))
        if b < 9:                                                       # a heart: lub on the beat, dub half a beat later
            for s, v in grid("9.6.9.6.9.6.9.6."): B.add("heart", st(lp(frame(v, s, "frame", -6 if s % 4 == 0 else -4, .32), 420), 0.), C.t(b, s))
        bell(B, b, 0, dict(Am="E4", G="D4", F="F4", Em="E4")[ch], 1. if b % 2 else .7, b)
    stroke(B, C.t(7), .75, 55., 7, 6, .6)

    # ------------------------------------------------------------ development B
    for b in range(11, 15):
        ch = FORM[b]; top, alt = RISE[b]; sing(B, "voice", b, top, full, log="voice"); sing(B, "voice2", b, alt, inner)
        strums(B, b, ch)
        low(B, b, ch); held(B, b, ch); bass(B, b, ch, "climb" if b == 14 else "bounce"); drums(B, b); feet(B, b, (4, 12, 15) if b == 12 else (4, 12)); tops(B, b, steps=range(15) if b == 14 else range(16)); breaths(B, b)
        bell(B, b, 0, dict(Em="E4", Am="E4", C="E4", Dm="D4", F="F4", G="D4")[ch], 1., b)
        if b == 12: bell(B, b, 14, "B4", .5, b + 3, .4)
    stroke(B, C.t(11), .6, 55., 11, 6, .4); stroke(B, C.t(12), .9, 41.2, 12, 8)                          # bar 12: a fall

    # ------------------------------------------------------------ second peak
    for b in range(15, 19):
        ch = FORM[b]; T, M_, L, F_ = PEAK[b]; e8 = b == 18; al = dict(rel=.05) if e8 else {}
        sing(B, "voice", b, T, full, log="voice", **al); sing(B, "voice3", b, M_, wide, **al); sing(B, "voice2", b, L, inner, **al); sing(B, "floor", b, F_, flr, vowel="o", **al); bows(B, b, T, 1.1); bows(B, b, M_, .8, 3)
        n = 8 if e8 else 16
        for j, m in enumerate(ns(WAVE[b])):                             # held voices that swell and fall once in a bar, far left and right
            for q, (dyn, p) in enumerate((("mf", -.85), ("f", .85))): B.add("wave", st(ah("S" if j else "A", m, C.d(b, 0, n) - .02, .9, dyn=dyn, att=.45, rel=.06 if e8 else .35, swell=.35, enter=.30 + .05 * q), p * (1 if j else -1)), C.t(b, 0) + .012 * q)
        bass(B, b, ch, "big", 1.12, range(8) if e8 else range(16)); drums(B, b, 1.1); feet(B, b, (4,) if e8 else (4, 12), (0, 4) if e8 else (0, 4, 8, 12), 1.15, 9); tops(B, b, 1.2, 1.2, range(8) if e8 else range(16)); breaths(B, b, 1., ((2, True, 1.7), (6, True, 1.7)) if e8 else ((2, True, 1.7), (6, True, 1.7), (10, True, 1.3), (12, False, 3.6)))
        held(B, b, ch, 1.2) if not e8 else [B.add("pad", st(play("va_tr" if m >= 55 else "vc_su", m, C.beat * 2 - .05, j, .05, att=.1, start=.3), (-.6, .6, 0.)[j]), C.t(b), 1.2) for j, m in enumerate(ns(CH[ch][1]))]
        for s, v in grid("8.68.68.8.68.689"[:n]): lute(B, "lute", C.t(b, s), CH[ch][2], v, s + b, up=s % 4 == 2, ring=.20); LOG["lute"].append(C.t(b, s))
        if not e8: low(B, b, ch, g=1.1)
        bell(B, b, 0, dict(Em="E4", Am="E4", C="E4", F="F4")[ch], 1.2, b); bell(B, b, 8, "B4" if not e8 else "E4", .8 if not e8 else 1.2, b + 3, .4)
    stroke(B, C.t(15), 1.35, 41.2, 15, 12, 1.2); B.add("clap", clap(67, 1.25, 12, .010), C.t(15)); LOG["claps"].append(C.t(15)); stroke(B, C.t(16), .6, 55., 16, 6); stroke(B, C.t(17), 1.1, 49., 17, 9, .8); stroke(B, C.t(18, 8), 1.25, 41.2, 18, 12); B.add("clap", clap(77, 1.35, 12, .008), C.t(18, 8)); LOG["claps"].append(C.t(18, 8))

    # ------------------------------------------------------------ dry stones: nobody sings
    bass(B, 18, "Em", "bare", 1.12, range(9, 16)); bass(B, 19, "Em", "bare", 1.12, range(15)); feet(B, 18, (12, 15), (12,), 1.35, 8); feet(B, 19, (4, 12), (0, 4, 8, 12), 1.35, 8); tops(B, 18, 1.2, 1.3, range(8, 16)); tops(B, 19, 1.2, 1.3, range(15)); breaths(B, 18, 2., ((10, True, 1.6), (14, True, 1.6))); breaths(B, 19, 2., ((2, True, 1.6), (6, True, 1.6), (12, False, 3.6))); drums(B, 19, 1.3)
    for j, e in enumerate(line(C, 19, "0 3 E3 1. | 3 3 D3 .95 | 6 2 E3 1. | 8 3 G3 1. | 11 3 F3 .95 | 14 2 E3 1.")):          # the figure upside down in the low bows
        for bank, q, p in (("vc_sp", 1., -.2), ("va_sp", .8, .25), ("cb_sp", .8, 0.)): B.add("low", st(play(bank, e["m"] - (12 if bank == "cb_sp" else 0), .26, j, .10), p), e["t"] - .004, 1.35 * q * e["v"])
        for bank, q, p in (("va_sp", 1., -.4), ("vn_sp", .6, .4)): B.add("bite", st(play(bank, e["m"] + 12, .20, j, .10), p), e["t"] - .004, 1.5 * q * e["v"])          # an octave higher too, or a telephone would lose the bar
        LOG["strings"].append((e["t"], e["m"], e["d"]))
    for b, tx, tm in ((18, "..........9..799", "........6.8.6.89"), (19, "..9..7.7..9..79.", "6.8.6.8.6.8.688.")):
        for s, v in grid(tx): lute(B, "lute", C.t(b, s), CH["Em"][2], 1.7 * v, s + b, up=s % 2 == 1, ring=.16); LOG["lute"].append(C.t(b, s))
        for s, v in grid(tm): B.add("tamb", st(tamb(v, s + b, "tambf"), -.4), C.t(b, s) - .003, .9)

    # ------------------------------------------------------------ the church
    chl = (("A", 1., -.25, 0., "f"), ("A", .85, .28, .012, "mf")); chf = (("A", 1., .55, .008, "f"), ("A", .8, -.55, .016, "mf")); far = (("S", 1., -.6, .010, "mf"), ("S", .8, .6, .022, "f"))
    for b in range(20, 24):
        ch = FORM[b]; a, f5, hi = CHANT[b]; k_ = dict(art=.92, rel=.09, att=.022, swell=.10)
        sing(B, "chant", b, a, chl, vowel="o", log="voice", **k_); sing(B, "chant", b, a, (("S", .55, 0., .006, "f"),), **k_); sing(B, "chant2", b, f5, chf, vowel="o", **k_); sing(B, "far", b, hi, far, **k_)
        for tx, o, g, p in ((a, 12, 1., -.3), (f5, 12, .85, .3), (a, 24, .8, 0.), (f5, 0, .45, .15)):          # the organ goes with the voices: parallel fifths, as the old singers had it
            for e in line(C, b, tx): B.add("organ", st(play("ren8", e["m"] - o, e["d"] * .97, 0, .06, att=.012, start=.05), p), e["t"], g * e["v"]); (LOG["organ"].append((e["t"], e["m"] - o, e["d"])) if o == 24 else None)
        low(B, b, ch, g=1.15); bass(B, b, ch, "roll" if b % 2 == 0 else "bounce", 1.12); drums(B, b, 1.12); feet(B, b, stomps=(0, 4, 8, 12), g=1.1); tops(B, b, .8, 1.2); breaths(B, b, 1.2)
        for j, (s, m) in enumerate(((0, 1), (3, 2), (6, 3), (8, 1), (11, 3), (14, 2))): B.add("lute", st(play("strum", ns(CH[ch][2])[m], .30, j + b, .12), -.4), C.t(b, s) - .002, .9); LOG["lute"].append(C.t(b, s))
        bell(B, b, 0, dict(Bb="F4", Em="E4", F="F4", Dm="D4")[ch], 1.3, b); bell(B, b, 8, dict(Bb="D4", Em="B4", F="F4", Dm="D4")[ch], .8, b + 5, .4)
    stroke(B, C.t(20), 1.25, 55., 20, 8, .8); B.add("clap", clap(77, 1.1, 10, .010), C.t(20)); LOG["claps"].append(C.t(20)); stroke(B, C.t(22), .55, 55., 22, 6)

    # ------------------------------------------------------------ beat 104: Cologne; then home
    for b in (24, 25):
        ch = FORM[b]; T, M_, L, F_ = LIFT[b]; sing(B, "voice", b, T, full, log="voice"); sing(B, "voice3", b, M_, wide); sing(B, "voice2", b, L, inner); sing(B, "floor", b, F_, flr, vowel="o"); bows(B, b, T, 1.1)
        drums(B, b, 1.15); feet(B, b, (4, 12), (0, 4, 8, 12), 1.15, 9); tops(B, b, 1.2, 1.2, range(4 if b == 24 else 0, 16)); breaths(B, b, 1., ((6, True, 1.7), (10, True, 1.3), (12, False, 3.6)))
        bass(B, b, ch, "big", 1.1, range(5 if b == 24 else 0, 16)); held(B, b, ch, 1.1); low(B, b, ch)
        for s, v in grid("....9.68.68.8.68" if b == 24 else "8.68.68.8.68.689"): lute(B, "lute", C.t(b, s), CH[ch][2], v, s + b, up=s % 4 == 2, ring=.20); LOG["lute"].append(C.t(b, s))
    for s, m in ((0, "A2"), (1, "C3"), (2, "D3"), (3, "E3")):           # one beat of drums and a run of the bows that tips into beat 104
        for bank, q, p in (("vc_sp", 1., -.3), ("va_sp", .9, .3)): B.add("low", st(play(bank, nn(m) + (0 if bank == "vc_sp" else 12), .2, s, .08), p), C.t(24, s) - .004, q * (1.2 + .15 * s))
        LOG["strings"].append((C.t(24, s), nn(m), C.beat / 4))
    stomp(B, "impact", C.t(24), 1.1, 60, 8, .01); stroke(B, C.t(24, 4), 1.15, 43.65, 24, 12, 1.); B.add("clap", clap(81, 1.1, 12, .012), C.t(24, 4)); LOG["claps"].append(C.t(24, 4)); bell(B, 24, 4, "F4", 1.3, 24); bell(B, 25, 0, "D4", 1., 25)

    # ------------------------------------------------------------ the hook comes home
    for b in range(26, 30):
        ch = FORM[b]; T, L = HOME[b]; sing(B, "voice", b, T, full, log="voice"); sing(B, "voice2", b, L, inner); bows(B, b, T); low(B, b, ch); held(B, b, ch); bass(B, b, ch, "roll" if b % 2 == 0 else "bounce", 1.06); drums(B, b, 1.05); feet(B, b, stomps=(0, 4, 8, 12), g=1.08, people=7); tops(B, b, 1.1, 1.1); breaths(B, b)
        strums(B, b, ch, g=.8); (sing(B, "voice2", b, ECHO[b], inner) if b in ECHO else None)
        bell(B, b, 0, dict(Em="E4", F="F4", Dm="D4")[ch], 1. if b % 2 == 0 else .7, b); (bell(B, b, 14, "B4", .5, b + 3, .4) if b % 2 else None)
    stroke(B, C.t(26), 1.05, 41.2, 26, 10, .8)

    # ------------------------------------------------------------ night: one voice, a heart, fingertips and a heel
    nk = lp(kick(49., 85, 200, .026, .006, .075, .080, .40, 1.7, .10, .10, "night"), 1500)
    for t in NIGHT: B.add("n_kick", nk, t)
    for b, tx in ALONE.items():
        sing(B, "alone", b, tx, (("A", 1., -.12, 0., "mf"), ("A", .7, .15, .008, "f")), log="voice", art=.95, rel=.14, att=.03, swell=.12); bass(B, b, "Em", "night" if b == 30 else "roll", .80, range(16) if b == 30 else range(8))
    for b, n in ((30, 16), (31, 8)):
        for s, v in grid("9.6.8.6.9.6.8.67"[:n]): B.add("heart", st(lp(frame(v, s, "frame", -6 if s % 4 == 0 else -4, .32), 420), 0.), C.t(b, s))
        for s, v in grid(("9...9...9..79.7." if b == 30 else "9..79.89")): B.add("tap", st(hp(rms1(S.drum("frame_sm", .3, pitch=5, idx=s, length=.10), .03), 500) * v, .25), C.t(b, s)); LOG["taps"].append(C.t(b, s))
        for s, v in grid("........9...9..." if b == 30 else "9...9..."): B.add("tap", st(rms1(hp(S.drum("heel", .9, idx=s + b), 120), .05) * v, -.25), C.t(b, s), 1.2)
        tops(B, b, 0., 1.1, range(n)); breaths(B, b, 1.1, ((2, True, 1.7), (6, True, 1.7), (10, True, 1.3), (12, False, 3.6)) if b == 30 else ((2, True, 1.7), (4, False, 3.6)))
    for j, m in enumerate(ns("E3 B3 E4")): B.add("pad", st(play("va_tr" if m >= 55 else "vc_su", m, C.beat * 3, j, .3, att=.2, start=.3), (-.6, .6, 0.)[j]), C.t(30), .9); B.add("pad", st(play("va_tr" if m >= 55 else "vc_su", (50, 57, 65)[j], C.beat * 3, j, .05, att=.2, start=.3), (-.6, .6, 0.)[j]), C.t(30, 12), .9)
    for s, v in grid(".....789"): B.add("drum", st(frame(v, s, "frame_s" if s % 2 == 0 else "frame_sm", 0, .4), .3), C.t(31, s) - .004, .8)
    bell(B, 30, 0, "E4", .8, 30)

    # ------------------------------------------------------------ beat 133: the dance is back, and beat 0 follows
    b, s = 31, 8; stroke(B, C.t(b, s), 1., 41.2, 31, 10); B.add("clap", clap(90, 1.1, 10, .010), C.t(b, s)); LOG["claps"].append(C.t(b, s)); LOG["stomps"].append(C.t(b, s)); bell(B, b, s, "E4", 1.3, 13)
    sing(B, "voice", b, "8 2.6 E5 1.05", full, log="voice", rel=.10); sing(B, "voice3", b, "8 2.6 G5 1.", wide, rel=.10); sing(B, "voice2", b, "8 2.6 B4 1.", inner, rel=.10); sing(B, "floor", b, "8 2.6 E4 1.", flr, vowel="o", rel=.10); bows(B, b, "8 1 E5 1.1")
    for q, m, v in ((9, 40, .7), (10, 40, .9), (11, 38, .8)): B.add("bass", roller(m, C.d(b, q, .9) * .8, None, None, v, fc=210., env=1250., dec=.042, res=.28, g=2., sub=.95), C.t(b, q)); LOG["bass"].append((C.t(b, q), m, C.d(b, q, .9)))
    for q, v in ((8, 1.), (9, .67), (10, .8), (11, .95)): B.add("drum", st(frame(v, q, "frame" if q == 8 else "frame_sm", -2 if q == 8 else 0, .4), -.25 if q == 8 else .3), C.t(b, q) - .004); LOG["drums"].append(C.t(b, q))
    tops(B, b, 1., 1., range(8, 12)); B.add("breath", st(breath(C.d(b, 9, 2.9), False, 1.2, 9), .5), C.t(b, 9))
    return B


SPEC = dict(OP.SPEC)
V_EQ = (("peak", 420, .9, -2.), ("peak", 2800, .8, 2.), ("highshelf", 8000, .7, -1.5))
SPEC.update({
    "voice2": dict(l=-16.6, soft=12, hp=220, eq=V_EQ, dip=(.10, .02, .06), hall=-14, room=-15, at=(15, 18)), "voice3": dict(l=-13.0, soft=12, hp=260, eq=V_EQ, dip=(.10, .02, .06), hall=-14, room=-15, echo=-22, at=(15, 18)),
    "floor": dict(l=-18.5, soft=12, hp=130, eq=(("peak", 350, .9, -2.),), dip=(.25, .02, .08), hall=-14, room=-15, at=(15, 18)), "wave": dict(l=-17.0, hp=220, wide=2.5, dip=(.40, .02, .14), hall=-10, at=(15, 18)),
    "chant": dict(l=-11.6, soft=12, hp=150, eq=(("peak", 380, .9, -2.), ("peak", 2600, .8, 2.5)), dip=(.12, .02, .07), hall=-11, room=-15, at=(20, 24)), "chant2": dict(l=-15.5, soft=12, hp=130, eq=(("peak", 380, .9, -2.),), dip=(.20, .02, .07), hall=-11, room=-15, at=(20, 24)),
    "far": dict(l=-18.5, hp=350, wide=2., hall=-6, dip=(.15, .02, .08), at=(20, 24)), "alone": dict(l=-12.5, soft=12, hp=130, eq=(("peak", 2600, .8, 2.),), hall=-10, room=-14, at=(30, 31.5)),
    "rec": dict(l=-15.5, soft=10, hp=350, eq=(("peak", 2400, .9, -1.), ("highshelf", 7000, .7, -2.)), dip=(.25, .02, .08), hall=-16, room=-14, at=(7, 10)),
    "lute": dict(l=-20.0, soft=10, hp=200, wide=2., dip=(.35, .02, .06), room=-14, at=(7, 10)), "reply": dict(l=-18.5, soft=10, hp=170, eq=(("peak", 900, .9, 1.5), ("highshelf", 5000, .7, -3.)), dip=(.25, .02, .06), room=-13, hall=-19, at=(7, 10)),
    "organ": dict(l=-25.0, hp=90, lp=5000, dip=(.50, .02, .12), hall=-12, at=(20, 24)), "heart": dict(l=-22.0, hp=40, mono=1, at=(7, 9)), "tamb": dict(l=-27.0, hp=3000, eq=(("highshelf", 10000, .7, -3.),), room=-16, at=(15, 18)), "rope": dict(l=-25.0, hp=150, eq=(("highshelf", 7000, .7, -3.),), room=-12, dip=(.25, .02, .06), at=(15, 18)),
    "cym": dict(fix=-6., hp=600, eq=(("highshelf", 9000, .7, -4.),), hall=-14), "n_kick": dict(l=-13.5, at=(30, 31.5)), "tap": dict(l=-26.0, hp=120, room=-12, at=(30, 31.5))})

# how the finished band rides through the minute, dB (first beat of the stretch: value); kick, bass and the great strokes stay where they are
RIDE = {0: 0., 35: -.3, 51: -.9, 67: -1.3, 81: 1.2, 87: -.7, 103: -1.0, 111: -.6, 127: 1.0, 133: -.5}
STEADY = {"kick", "bass", "impact", "heart"}
