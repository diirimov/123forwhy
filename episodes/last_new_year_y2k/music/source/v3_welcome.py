"""VERSION 3, WELCOME TO 2000: millennium trance / festive dance pop, 132 BPM, G major / E minor.
Identity: long rising supersaw phrases doubled by a grand piano, a rolling three-note bass between the kicks,
sparkling broken-chord arpeggios, winter bells and real sopranos."""
from y2k import *

NAME, VER = "Y2K_V3_WELCOME_TO_2000", "v3"
C = Clock(132)

CHORDS = ["C", "D", "Bm", "Em", "C", "D", "Em", "Am"]
VOICE = dict(C="E4 G4 B4 D5", D="D4 F#4 A4 E5", Bm="D4 F#4 A4 B4", Em="E4 G4 B4 D5", Am="E4 G4 A4 C5")
ROOT = dict(C="C2", D="D2", Bm="B1", Em="E2", Am="A1")
HOOK = [
    "0 3 E5|3 3 G5|6 2 B5|8 6 A5|14 2 G5",
    "0 3 F#5|3 3 A5|6 2 D6|8 8 A5",
    "0 3 F#5|3 3 B5|6 2 D6|8 4 E6|12 4 D6",
    "0 6 B5|6 2 G5|8 2 A5|10 6 B5",
    "0 3 G5|3 3 C6|6 2 E6|8 6 D6|14 2 C6",
    "0 3 A5|3 3 D6|6 2 F#6|8 8 E6",
    "0 3 G6|3 3 F#6|6 2 E6|8 4 B5|12 4 D6",
    "0 3 E6|3 3 C6|6 2 A5|8 4 D6|12 4 E5",
]
CHOIR = ["G5", "F#5", "F#5", "G5", "G5", "F#5", "G5", "E5"]


def notes(s):
    return [(float(a), float(b), nn(c)) for a, b, c in (x.split() for x in s.split("|"))]


def intro(S):
    t = lambda beat: beat * C.beat
    for b, (ch, root, arp) in enumerate((("E4 G4 B4 D5", "C2", "C4 G4 B4 E5 D5 B4 G4 B4"), ("D4 F#4 A4 E5", "D2", "D4 A4 D5 F#5 E5 D5 A4 D5"))):
        t0 = t(4 * b)
        S.add("i_pad", pad(ns(ch), 4 * C.beat, cut=1200 + 900 * b, a=.02 if b == 0 else .1, seed=b), t0)
        for k, m in enumerate(ns(arp)):          # the piano remembers
            S.add("i_piano", piano(m, C.beat * .9, .9 if k % 2 == 0 else .7, 3, rel=.2), t0 + t(k / 2), p=(k % 3 - 1) * .2)
        for m in (nn(root) + 12, nn(root) + 24):
            S.add("i_piano", piano(m, 4 * C.beat - .05, .7, 3, rel=.2), t0)
        for beat in range(4):
            S.add("i_pulse", lp(kick(52, 110, .1, .1, 1.6), 250), t0 + t(beat))
        for k in range(8):
            S.add("i_sleigh", sleigh(k % 3), t0 + t(k / 2), .4 if k % 2 == 0 else .9, p=.5 - (k % 2))
    for s, m in ((0, "E6"), (6, "B6"), (16, "F#6"), (22, "A6")):
        S.add("i_glock", glock(nn(m), .9), s * C.step + .001, p=.35)
    S.add("i_voice", aah(nn("B4"), 7 * C.beat, 1., "mf", att=.5, rel=.2), t(0), p=.1)
    for k, s in enumerate((8, 10, 12, 13, 14, 15)):
        S.add("i_fill", snare(k, 3 if k < 3 else 4), t(4) + s * C.step, .25 + .12 * k)
    S.add("i_rise", riser(4 * C.beat, "v3"), C.drop - 4 * C.beat)


def make():
    S = Song(C)
    intro(S)
    S.add("impact", impact(49.), C.drop, ev="impact")
    for bar in range(C.bars):
        i = bar % 8
        ch = CHORDS[i]
        T = lambda s: C.t(bar, s)
        root = nn(ROOT[ch])
        chord = ns(VOICE[ch])
        if bar % 4 == 0:
            S.add("crash", crash(), T(0), p=-.25)
        for b in range(4):
            S.kick(kick(50, 205, .11, .5, 2.4), T(4 * b))
            S.add("openhat", hat(b % 3, True), T(4 * b + 2), p=.25)
        if bar >= 4:
            for k in (2, 6, 10, 14):
                S.add("tamb", tamb(k // 4 % 2), T(k), p=-.55)
        for b in (4, 12):
            S.add("clap", clap(bar * 2 + b // 8), T(b), ev="clap")
            S.add("clap", snare(b // 4, 3), T(b), .3)
        for k in range(16):
            S.add("shaker", shaker(k % 4), T(k), (.35, .6, .9, .6)[k % 4], p=-.4)
        for k in (2, 6, 10, 14):
            S.add("sleigh", sleigh(k % 3), T(k), .9, p=.55, ev="sleigh")
        if i in (3, 7):
            for k, s in enumerate((12, 13, 14, 14.5, 15, 15.5)):
                S.add("fill", snare(k, 4), T(s), .25 + .12 * k)
        # deep rolling bass: three notes between the kicks, the last one reaches up
        for beat in range(4):
            for j in (1, 2, 3):
                m = root + (12 if j == 3 and beat in (1, 3) else 7 if j == 3 and beat == 2 else 0)
                S.add("bass", bass_roll(m, C.step * .9, (.85, 1., .9)[j - 1]), T(4 * beat + j), ev="bass", midi=m, dur=C.step * .9)
        # wide warm trance chords
        for j, m in enumerate(chord):
            S.add("saws", supersaw(m, C.bar * .97, 1., 4600, a=.01, dec=.6, sus=.8, seed=j), T(0), .45)
        S.add("pad", pad([chord[0] - 12] + chord, C.bar * .98, cut=2600, a=.05, rel=.08, seed=i), T(0))
        # sparkling arpeggio
        up = [chord[0] + 12, chord[2] + 12, chord[3] + 12, chord[1] + 24, chord[3] + 12, chord[2] + 12]
        for k in range(16):
            S.add("arp", pluck(up[k % 6], C.step * .7, (1., .6, .8, .6)[k % 4], 600, 3800, .05, .18, .3), T(k), p=.65 if k % 2 else -.65)
        # emotional piano chords
        for s, ln in ((0, 3), (3, 3), (6, 4), (10, 3), (14, 2)):
            for j, m in enumerate(chord[:3]):
                S.add("piano", piano(m, ln * C.step, .85, 3, bright=.4), T(s) + j * .004, p=(j - 1) * .35)
        for s in (0, 8):
            S.add("piano", piano(root + 24, C.beat * 1.8, .8, 3), T(s))
        # the ascending hook: supersaw, piano on top, a soft pluck below
        for s, ln, m in notes(HOOK[i]):
            d = ln * C.step * .95
            S.add("lead", supersaw(m, d, 1., 6000, a=.006, dec=.25, sus=.75, det=.16, seed=int(s)), T(s), ev="hook", midi=m, dur=d)
            S.add("lead_piano", piano(m, d, 1., 4, rel=.14, bright=.3), T(s))
            S.add("lead_low", pluck(m - 12, d, .8, 500, 2800, .09), T(s))
        S.add("voices", aah(nn(CHOIR[i]), C.bar - .06, 1., "mf", att=.14, rel=.2), T(0), p=-.35)
        S.add("voices", aah(chord[2] if chord[2] >= 62 else chord[2] + 12, C.bar - .06, .75, "mf", att=.18, rel=.2), T(0) + .015, p=.4)
        if i % 2 == 1:
            for k, m in enumerate((chord[1] + 24, chord[2] + 24, chord[3] + 24)):
                S.add("chime", glock(m, .7), T(12 + 1.5 * k), .9 - .15 * k, p=(-.5, 0, .5)[k])
        S.add("chime", bell(chord[0] + 24, .9, .6, .3), T(0), p=.45)
    return S


SPEC = dict(
    i_pad=dict(l=-22.5, hp=170, wide=3, hall=-10), i_piano=dict(l=-18.5, hp=80, hall=-10, eq=(("peak", 2500, .9, 2.0),)),
    i_pulse=dict(l=-24), i_sleigh=dict(l=-28, hp=2500, hall=-14), i_glock=dict(l=-27, hall=-8, echo=-10),
    i_voice=dict(l=-25, hp=300, hall=-6), i_fill=dict(l=-20, hall=-14), i_rise=dict(l=-23, hall=-12),
    impact=dict(l=-19), crash=dict(l=-23, hall=-13),
    kick=dict(l=-12.4, hp=30), clap=dict(l=-18, hp=250, hall=-12), shaker=dict(l=-29, hp=4500), openhat=dict(l=-25.5, hp=4500),
    tamb=dict(l=-28, hp=3500), sleigh=dict(l=-29, hp=2500, hall=-16), fill=dict(l=-19.5, hall=-13),
    bass=dict(l=-13.8, hp=36, dip=.55, eq=(("peak", 700, 1.0, 1.5),)),
    saws=dict(l=-20.5, hp=280, lp=7500, dip=.65, wide=3, hall=-11), pad=dict(l=-25, hp=200, dip=.6, hall=-12),
    arp=dict(l=-22.5, hp=600, dip=.3, echo=-10, hall=-16), piano=dict(l=-21.5, hp=200, dip=.3, hall=-13),
    lead=dict(l=-15.8, hp=400, lp=9000, dip=.22, wide=2, hall=-11, echo=-15), lead_piano=dict(l=-19, hp=300, dip=.15, hall=-12, eq=(("peak", 3000, .9, 2.0),)),
    lead_low=dict(l=-23, hp=220, dip=.3), voices=dict(l=-22.5, hp=320, dip=.3, wide=2, hall=-7), chime=dict(l=-26, hp=800, hall=-9, echo=-11),
)
