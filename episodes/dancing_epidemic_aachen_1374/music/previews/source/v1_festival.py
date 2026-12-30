"""V1 CURSED FESTIVAL: 136 BPM, D dorian that goes wrong (E flat, G sharp). A skipping fiddle figure (turning around its first note, then leaping) that the fiddle calls and the recorder answers;
the hurdy-gurdy turns underneath, the lute strums off the beat, the town claps on two and four and stamps on one and three, a rubber bass bounces between the kicks."""
from aachen import *

NAME, BPM = "AACHEN_V1_CURSED_FESTIVAL", 136
C = Clock(BPM, 12, 12, .545)
LUFS = -10.8
CALL = "0 1 D5 1. | 1 1 C#5 .8 | 2 1 D5 .8 | 3 2 F5 .95 g | 6 2 A5 1. | 8 1 D5 .6 | 9 1 G#5 .85 | 10 2 A5 1. | 12 1 D5 .6 | 13 1 F5 .8 | 14 2 E5 .9"
ANSW = "0 1 G5 1. | 1 1 F#5 .8 | 2 1 G5 .8 | 3 2 E5 .95 g | 6 2 C5 1. | 8 1 G5 .6 | 9 1 D5 .85 | 10 2 E5 1. | 12 1 G5 .6 | 13 1 F5 .8 | 14 2 D5 .9"
TURN = "0 1 Bb5 1. | 1 1 A5 .8 | 2 1 Bb5 .8 | 3 2 G5 .95 g | 6 2 Eb5 1. | 8 1 F5 .85 | 9 1 E5 .85 | 10 2 C#5 1. | 13 1 E5 .85 | 14 2 A5 1."
HIGH = "0 1 D5 1. | 1 1 C#5 .8 | 2 1 E5 .8 | 3 2 F5 .95 g | 5 1 G5 .8 | 6 2 A5 1. | 8 1 D5 .6 | 9 1 G#5 .85 | 10 2 A5 1. | 12 1 D6 .95 | 13 1 C6 .85 | 14 2 A5 .9"
HIGA = "0 1 C6 1. | 1 1 B5 .8 | 2 1 C6 .8 | 3 2 G5 .95 g | 5 1 A5 .8 | 6 2 E5 1. | 8 1 G5 .6 | 9 1 F5 .85 | 10 2 G5 1. | 12 1 A5 .9 | 13 1 G5 .8 | 14 2 E5 .9"
# bar: (who leads, tune, chord)
FORM = [("f", CALL, "Dm"), ("r", ANSW, "C"), ("f", CALL, "Dm"), ("r", TURN, "EbA"),
        ("f", HIGH, "Dm"), ("r", HIGA, "C"), ("f", HIGH, "Dm"), ("fr", TURN, "EbA"),
        ("fr", CALL, "Dm"), ("fr", ANSW, "C"), ("fr", HIGH, "Dm"), ("fr", TURN, "EbA")]
CH = dict(Dm=("D4 A4 D5 F5",) * 2, C=("C4 G4 C5 E5",) * 2, EbA=("Eb4 Bb4 Eb5 G5", "A3 E4 A4 C#5"))
BASS = dict(Dm="2 1.6 D2 1. | 6 .9 D2 .85 | 7 .9 D3 .7 | 10 1.6 A1 .95 | 14 .9 C2 .85 | 15 .9 C#2 .85",
            C="2 1.6 C2 1. | 6 .9 C2 .85 | 7 .9 C3 .7 | 10 1.6 G1 .95 | 14 .9 A1 .85 | 15 .9 C2 .85",
            EbA="2 1.6 Eb2 1. | 6 .9 Eb2 .85 | 7 .9 Eb3 .7 | 10 1.6 A1 1. | 13 .9 A2 .7 | 14 .9 A1 .9 | 15 .9 C#2 .9")
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
LOG = dict(lead=[], answer=[], bass=[], claps=[], stomps=[])


def tune(B, b, who, tx, i, lead_bus="fiddle", ans_bus="rec", g=1.):
    for k, e in enumerate(line(C, b, tx)):
        if "f" in who: fiddle(B, lead_bus, e, i + k, g); LOG["lead"].append((e["t"], e["m"], e["d"]))
        if "r" in who: recorder(B, ans_bus, e, i + k, g); LOG["answer"].append((e["t"], e["m"], e["d"]))


def play_():
    B = Bus(C.n); S.reset()
    for k in LOG: LOG[k] = []
    k = kick(55., 92, 310, .025, .006, .070, .072, .38, 1.8, .32, .28, "v1")
    for t in KICKS: B.add("kick", k, t)
    buzz = []
    for b, (who, tx, ch) in enumerate(FORM):
        tune(B, b, who, tx, b * 3)
        if who == "f":                                       # while the fiddle calls, the recorder throws in a short echo of the rhythm
            for s, m in ((12, "A5"), (15, "D6")) if ch != "C" else ((12, "G5"), (15, "C6")):
                e = dict(m=nn(m), d=C.d(b, s, 1), t=C.t(b, s), v=.55, frm=None, fl=""); recorder(B, "echo_w", e, s + b)
        c = CH[ch]
        for k_, e in enumerate(line(C, b, BASS[ch])):
            B.add("bass", elastic(e["m"], e["d"] * .93, None, None, e["v"], idx=2.3, tau=.080, floor=.50, sub=1.1), e["t"]); LOG["bass"].append((e["t"], e["m"], e["d"]))
        for s, v in grid("..8...7...8...79"): lute(B, "lute", C.t(b, s), c[s // 8], v, s + b, up=s == 15, ring=.22)
        for s, v in grid("9..6..7.9..6..78"): buzz.append((C.t(b, s), v))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 8, 1.), C.t(b, s)); LOG["claps"].append(C.t(b, s))
        for s in (0, 4, 8, 12): stomp(B, "stomp", C.t(b, s), 1. if s % 8 == 0 else .55, b * 4 + s // 4); LOG["stomps"].append(C.t(b, s))
        for s, v in grid("9..6..7.9..6.57." if b % 4 != 3 else "9..6..7.9.66.789"):
            B.add("frame", st(frame(v, s + b, "frame" if s % 8 == 0 else "frame_sm", 0 if s % 8 == 0 else 2, .35), -.3 if s % 8 == 0 else .3), C.t(b, s) - .004)
        for s in range(16):
            v = (.35, .16, .70, .24)[s % 4]
            B.add("shaker", st(shaker(v, s + b), .5), C.t(b, s) - .004)
            if s % 4 == 2: B.add("hats", st(hat(1., s + b, True), .2), C.t(b, s))
            if s % 4 == 2: B.add("tamb", st(tamb(1. if s % 8 == 6 else .75, s + b), -.45), C.t(b, s) - .004)
        if b % 4 == 0: B.add("cym", st(rms1(hp(S.drum("piatti", .9, idx=b), 700), .1) * np.exp(-tt(2.0)[: len(S.drum("piatti", .9, idx=b))] / .5), .1), C.t(b, 0))
    # the wheel holds D, but moves with the harmony in the turning bar (E flat, then A)
    at = C.t(0)
    for b in [b for b, f in enumerate(FORM) if f[2] == "EbA"] + [None]:
        end = C.t(b) if b is not None else C.end + .3
        B.add("hurdy", hurdy(ns("D3 A3 D4"), at, end, buzz), at)
        if b is not None:
            B.add("hurdy", hurdy(ns("Eb3 Bb3 Eb4"), C.t(b), C.t(b, 8), buzz), C.t(b)); B.add("hurdy", hurdy(ns("A2 E3 A3"), C.t(b, 8), C.t(b + 1), buzz), C.t(b, 8)); at = C.t(b + 1)
    B.add("impact", boom(55, .8), C.t(0)); stomp(B, "impact", C.t(0), 1.4, 99, 8, .01)
    intro(B)
    return B


def intro(B):
    """under the narrator: the recorder already plays the hiccup tune over the turning wheel, the fiddle answers, hands and feet gather; a drum run tips into the drop"""
    for b, who, tx in ((-3, "r", CALL), (-2, "f", ANSW), (-1, "r", "0 1 D5 1. | 1 1 C#5 .8 | 2 1 D5 .8 | 3 2 F5 .95 g | 6 2 A5 1. | 8 1 D5 .6 | 9 1 G#5 .85 | 10 2 A5 1.")):
        tune(B, b, who, tx, 40 + b, "i_fiddle", "i_rec")
    buzz = [(C.t(b, s), v) for b in (-3, -2, -1) for s, v in grid("9.....6.9.....7.")]
    B.add("i_hurdy", hurdy(ns("D3 A3 D4"), 0.0, C.drop, buzz), 0.0)
    for b in (-3, -2, -1):
        for s in (0, 4, 8, 12):
            B.add("i_kick", st(lp(kick(55., 70, 120, .024, .006, .05, .06, .3, 1.4, 0., 0., "i"), 220)), C.t(b, s))
        for s, v in grid("9..6..7.9..6..7." if b != -1 else "9..6..7.9.667899"):
            B.add("i_frame", st(frame(v, s + b + 9, "frame" if s % 8 == 0 else "frame_sm", 0 if s % 8 == 0 else 2, .35), -.3 if s % 8 == 0 else .3), max(C.t(b, s) - .004, 0))
        for s, v in grid("..7...8...7...8."): lute(B, "i_lute", C.t(b, s), "D4 A4 D5", v, s - b, ring=.25)
        for s in (4, 12) if b > -3 else (): B.add("i_clap", clap(s - b, .9, 4), C.t(b, s))
    for s in (12, 14, 15): stomp(B, "i_stomp", C.t(-1, s), .6 + .03 * s, 60 + s)
    for s in (13, 14, 15): B.add("i_clap", clap(s + 20, .6 + .12 * (s - 13), 5), C.t(-1, s))


def make(): return play_()


SPEC = {"_": dict(t60=1.1),
    "kick": dict(l=-11.8), "bass": dict(l=-13.6, hp=32, mono=1, dip=(.90, .03, .05), eq=(("peak", 200, .8, 1.5), ("highshelf", 1100, .7, -2.))), "impact": dict(l=-20, hp=34),
    "stomp": dict(l=-23.0, hp=55, room=-13, eq=(("peak", 160, .9, 2.),)), "clap": dict(l=-22.0, soft=13, hp=230, eq=(("highshelf", 7000, .7, -2.),), room=-12), "frame": dict(l=-24.5, hp=80, room=-13, dip=(.35, .02, .06)),
    "shaker": dict(l=-34, hp=4000), "hats": dict(l=-27.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "tamb": dict(l=-31, hp=3000), "cym": dict(l=-31, hp=600, hall=-14),
    "fiddle": dict(l=-11.0, hp=250, eq=(("peak", 420, .9, -1.5), ("peak", 1900, .8, 1.5), ("peak", 3300, 1.0, -2.)), dip=(.28, .02, .08), hall=-18, room=-13, at=(0, 1)),
    "rec": dict(l=-12.6, soft=10, hp=350, eq=(("peak", 2400, .9, -1.), ("highshelf", 7000, .7, -2.)), dip=(.28, .02, .08), hall=-17, room=-14, echo=-24, at=(1, 2)),
    "echo_w": dict(l=-22, hp=400, hall=-14, echo=-18, at=(0, 1)),
    "lute": dict(l=-22.5, soft=10, hp=200, wide=2., dip=(.35, .02, .06), room=-14),
    "hurdy": dict(l=-22.0, hp=130, eq=(("peak", 600, .8, -2.), ("highshelf", 6000, .7, -3.)), dip=(.55, .02, .10), room=-15),
    "i_fiddle": dict(l=-16.0, hp=220, eq=(("peak", 1100, .8, -5.), ("highshelf", 3500, .7, 2.)), hall=-13, at=(-2, -1)), "i_rec": dict(l=-16.0, hp=350, hall=-13, at=(-3, -2)),
    "i_hurdy": dict(l=-20.5, hp=110, hall=-16), "i_kick": dict(l=-19, hp=30, mono=1), "i_frame": dict(l=-23, hp=80, room=-12, hall=-18), "i_lute": dict(l=-25, hp=220, hall=-14),
    "i_clap": dict(l=-26, hp=350, room=-10), "i_stomp": dict(l=-22, hp=55, room=-12)}
