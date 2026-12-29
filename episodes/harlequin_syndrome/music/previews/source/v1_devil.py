"""V1 THE DEVIL'S MASQUERADE: 134 BPM, B minor. A curtsy: two tapped notes, a quick turn, a step down, then a leap of a sixth that is held (F# F# GF# E D- F# B~).
Baroque sequence: every bar the same figure stands one step higher, the third time it breaks and the harpsichord runs back up. Bar 6 falls into C major, the wrong room of the palace.
Bass: a rubber ball, long-short, that throws the octave in front of the beat. Drums: tight club kick, claps, cajon and castanet cross-rhythm."""
from harl import *
NAME, BPM = "HARLEQUIN_V1_DEVILS_MASQUERADE", 134
C = Hall(BPM, 7 * 60 / BPM, 12, .53, 99); KICKS = C.kicks(); LUFS = -10.8
VN = {0: "0 2 F#5 1. | 2 2 F#5 .85 | 4 1 G5 .95 | 5 1 F#5 .8 | 6 2 E5 .9 | 8 3 D5 1. | 11 1 F#5 .85 | 12 4 B5 1.05 <A5", 1: "0 2 G5 1. | 2 2 G5 .85 | 4 1 A5 .95 | 5 1 G5 .8 | 6 2 F#5 .9 | 8 3 E5 1. | 11 1 G5 .85 | 12 4 C#6 1.05 <B5",
      2: "0 2 B5 1. | 2 2 B5 .85 | 4 1 C#6 .95 | 5 1 B5 .8 | 6 2 A5 .9 | 8 3 G5 1. | 11 1 B5 .85 | 12 4 E6 1.08 <D6", 3: "0 1 D6 1. | 1 1 C#6 .85 | 2 2 B5 .95 | 4 1 C#6 1. | 5 1 B5 .85 | 6 2 A#5 1. | 8 1.6 F#5 1.",
      4: "0 2 F#5 1. | 2 2 F#5 .85 | 4 1 G5 .95 | 5 1 F#5 .8 | 6 2 E5 .9 | 8 2 D5 1. | 10 1 F#5 .85 | 11 1 B5 .9 | 12 4 D6 1.08 <C#6", 5: "0 2 G5 1. | 2 2 G5 .85 | 4 1 A5 .95 | 5 1 G5 .8 | 6 2 F#5 .9 | 8 2 E5 1. | 10 1 G5 .85 | 11 1 B5 .9 | 12 4 E6 1.08 <D6",
      6: "0 2 E6 1.05 | 2 2 E6 .9 | 4 1 F6 1. | 5 1 E6 .85 | 6 2 D6 .95 | 8 3 C6 1. | 11 1 E6 .9 | 12 4 G6 1.08 <F6", 7: "0 1 F#6 1. | 1 1 E6 .8 | 2 1 C#6 .85 | 3 1 A#5 .8 | 4 1 E6 1. | 5 1 C#6 .8 | 6 1 A#5 .85 | 7 1 G5 .8 | 8 1 C#6 1. | 9 1 A#5 .8 | 10 1.6 F#5 .95",
      8: "0 3 E6 1.05 | 3 1 D6 .85 | 4 2 B5 .95 | 6 2 G5 .9 | 8 3 C#6 1. | 11 1 B5 .85 | 12 2 A5 .95 | 14 2 E5 .9", 9: "0 3 D6 1.05 | 3 1 C#6 .85 | 4 2 A5 .95 | 6 2 F#5 .9 | 8 3 B5 1. | 11 1 A5 .85 | 12 2 G5 .95 | 14 2 D5 .9", 10: "0 3 C#6 1.05 | 3 1 B5 .85 | 4 2 G5 .95 | 6 2 E5 .9 | 8 2 A#5 1. | 10 1 B5 .85 | 11 1 C#6 .9 | 12 4 E6 1.05"}
RUN = {3: "10 1 C#5 .8 | 11 1 E5 .85 | 12 1 F#5 .9 | 13 1 A#5 .9 | 14 1 C#6 .95 | 15 1 E6 1.", 7: "12 1 F#5 .9 | 13 1 A#5 .9 | 14 1 C#6 .95 | 15 1 E6 1.", 1: "13 1 F#5 .7 | 14 1 A#5 .8 | 15 1 C#6 .85", 5: "13 1 G5 .7 | 14 1 B5 .8 | 15 1 D6 .85"}
HARM = {0: "Bm Bm", 1: "Em F#", 2: "G Em", 3: "F# F#", 4: "Bm Bm", 5: "Em Em", 6: "C C", 7: "F# F#", 8: "Em A", 9: "D G", 10: "C#o F#"}; FORM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 3]
CH = {"Bm": "F#3 B3 D4", "Em": "G3 B3 E4", "F#": "F#3 A#3 C#4", "G": "G3 B3 D4", "C": "G3 C4 E4", "A": "A3 C#4 E4", "D": "F#3 A3 D4", "C#o": "G3 C#4 E4"}; RT = {"Bm": "B1", "Em": "E2", "F#": "F#1", "G": "G1", "C": "C2", "A": "A1", "D": "D2", "C#o": "C#2"}
tune = lambda: [dict(bar=b, step=e["s"], t=round(float(e["t"]), 4), dur=round(float(e["d"]), 4), midi=e["m"]) for b in range(C.bars) for e in line(C, b, VN[FORM[b]])]
def play():
    B = Bus(C.n); k = kick(49., 100, 330, .022, .0055, .062, .062, .34, 1.9, .36, .26, "q1")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; H = HARM[f].split(); full = b >= 4; nx = nn(RT[HARM[FORM[(b + 1) % C.bars]].split()[0]])
        for s, l, iv, v in ((2, 1.8, 0, 1.), (5, .8, 12, .72), (6, 1.8, 0, 1.), (9, .8, 7, .7), (10, 1.8, 0, 1.), (13, .8, 12, .8), (14, 1.8, "n", .95)):
            r = nn(RT[H[s // 8]]); m = r + iv if iv != "n" else (nx - 1 if nx - 1 >= 29 else nx + 11); m = m - 12 if m > 52 else m
            B.add("bass", bounce(m, C.d(b, s, l) * .92, None, m - 5 if iv == 12 else None, v, 2.0, .9), C.t(b, s)); B.add("wood", st(stand(m, C.d(b, s, l) * .8, v, s + b)), C.t(b, s) - .004)
            if iv == 12: B.add("bass", floor_(m - 12, C.d(b, s, l) * .9, .28), C.t(b, s))
        L = line(C, b, VN[f]); B.add("lead", bowed(L, b * 3, .6, .85, .1), L[0]["t"] - .010)
        for i, e in enumerate(L):
            B.add("harpsi", harpsi(e["m"], e["d"] * .8, e["v"], i), e["t"]); B.add("saw", saws(e["m"] - 12, e["d"] * .8, e["v"], e["frm"] and e["frm"] - 12, 420, 2300, .10, .2), e["t"])
            if full: B.add("viola", spic(e["m"] - 12, e["v"], b + i, ("va_sp", "vn_sp") if e["m"] - 12 >= 55 else ("va_sp",), 0.), e["t"] - .010)
        for i, e in enumerate(line(C, b, RUN.get(f, ""))): B.add("answer", harpsi(e["m"], e["d"], e["v"], i), e["t"]); B.add("answer", low([e["m"] - 24, e["m"] - 12], e["v"], i), e["t"] - .006, .6)
        for s, v in grid("..8.5.8...8.5.8." if not full else "..8.5.8..58.5.85"): h = ns(CH[H[s // 8]]); B.add("pizz", st(pizz(h[(s // 2 + b) % 3] + 12, v, s + b).mean(1), (-.55, .55)[(s // 2) % 2]), C.t(b, s) - .006); B.add("cont", mixin(*[(st(S.play("hpsi_i", x, .11, 1., s, .06, tilt=False), .4 * (j - 1)), .6, 30 * j) for j, x in enumerate(h)]) * v if s % 4 == 2 else st(np.zeros(8)), C.t(b, s))
        for s, v in grid("8.6.7.6.8.6.7.6." if not full else "8.678.678.678.67"): h = ns(CH[H[s // 8]]); B.add("gallop", low([h[0] - 12, h[(1, 2)[s % 4 // 2]] - 12], v, s + b), C.t(b, s) - .007)
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, 1., .9, .8, .15), C.t(b, s))
        for s in range(16):
            v = (.5, .3, 0., .42)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.2), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(1., s + b, True), .15), C.t(b, s))
            B.add("tamb", st(tam((.35, .3, 1., .45)[s % 4], s + b), .5), C.t(b, s) - .003)
        put(B, "perc", C, b, "...8..6....9..6." if b % 4 != 3 else "...8..6..7.8.899", lambda v, i: st(cajon(v, i, 1), -.25)); put(B, "perc", C, b, "7..7..7...7..7.7", lambda v, i: st(casta(v, i), .45), .6); put(B, "snare", C, b, ".......3..4....5" if b % 2 == 0 else ".......3..4.5678", lambda v, i: st(rope(v, i, 1), .1))
        if b % 4 == 0: B.add("hits", tutti(nn(RT[H[0]]), ns(CH[H[0]]), 1., b), C.t(b)); B.add("cym", cym(1., b), C.t(b))
        for s in {3: (0, 4, 8), 7: (0, 4, 8), 2: (12,), 6: (0, 12), 1: (12,)}.get(f, ()): B.add("hits", tutti(nn(RT[H[s // 8]]), ns(CH[H[s // 8]]), .8, b + s), C.t(b, s))
        if full: B.add("horn", _swell(b, H), C.t(b))
    B.add("impact", boom(49, .7), C.t(0)); opening(B); return B
def _swell(b, H):
    """cellos and violas, a long line under the second half: contrary motion to the tune"""
    y = [];
    for q in (0, 1): h = ns(CH[H[q]]); d = C.d(b, q * 8, 8); y += [(st(S.play("vc_su", h[1] - 12, d, 1., b, .08, start=.10, att=.04, tilt=False), -.5), 1., int((C.t(b, q * 8) - C.t(b)) * SR)), (st(S.play("va_su", h[2], d, 1., b, .08, start=.10, att=.04, tilt=False), .5), .8, int((C.t(b, q * 8) - C.t(b)) * SR))]
    return mixin(*y)
def opening(B):
    """he speaks while the dance is already going: harpsichord has the tune, strings tiptoe, a muffled kick behind the door; the last beat runs up into the drop"""
    A = line(C, -2, "4 1 G5 1. | 5 1 F#5 .85 | 6 2 E5 .9 | 8 3 D5 1. | 11 1 F#5 .85 | 12 4 B5 1.") + line(C, -1, "0 2 G5 1. | 2 2 G5 .85 | 4 1 A5 .95 | 5 1 G5 .8 | 6 2 F#5 .9 | 8 2 E5 1. | 10 1 C#5 .8 | 11 1 E5 .85 | 12 1 F#5 .9 | 13 1 A#5 .95 | 14 1 C#6 1. | 15 1 E6 1.05")
    for i, e in enumerate(A): B.add("i_harpsi", harpsi(e["m"], e["d"], e["v"], i, .42), e["t"]); B.add("i_pizz", pizz(e["m"], e["v"], i), e["t"] - .006)
    B.add("i_vn", bowed(A[-6:], 5), A[-6]["t"] - .010)
    for b, s0, H in ((-2, 4, ("Bm", "Bm")), (-1, 0, ("Em", "F#"))):
        for s in range(s0, 16):
            h = ns(CH[H[s // 8]]); r = nn(RT[H[s // 8]]); t = C.t(b, s)
            if s % 4 == 0: B.add("i_kick", st(far(kick(49., 70, 120, .024, .006, .05, .05, .3, 1.4, 0., 0., "f"), 190)), t); B.add("i_low", low([r + 12, r + 19], 1., s), t - .006)
            if s % 4 == 2: B.add("i_pah", spic(h[1] + 12, .8, s, ("vn_sp", "va_sp"), 0.), t - .010); B.add("i_bass", bounce(r, C.d(b, s, 1.8) * .9, None, None, .8, 1.6, .9), t); B.add("i_wood", st(stand(r, .16, 1., s)), t - .004)
            if s % 2 == 0: B.add("i_tamb", st(tam((.5, 1.)[s // 2 % 2], s), .4), t)
            if s in (4, 12): B.add("i_snap", clap(s, 1., .8, .2), t)
            if s in (3, 6, 11, 14): B.add("i_wd", st(casta(1., s), .4), t)
    for i, s in enumerate((12, 13, 14, 15)): B.add("i_drum", st(rope(.55 + .14 * i, i, 1)), C.t(-1, s))
    B.add("i_hit", tutti(nn("B1"), ns("F#3 B3 D4"), 1., 1, br=False), 0.)
V_ = (("peak", 3200, .7, -4.), ("highshelf", 6500, .7, -5.))
SPEC = {"_": dict(t60=1.25), "kick": dict(l=-10.8), "bass": dict(l=-10.6, hp=32, mono=1, dip=(.9, .03, .05)), "wood": dict(l=-21.5, hp=70, lp=2600, mono=1, dip=(.7, .02, .05)), "impact": dict(l=-26, hp=32), "clap": dict(l=-23.2, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-13), "hats": dict(l=-27.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "tamb": dict(l=-32.5, hp=3500), "perc": dict(l=-24.5, hp=160, room=-13), "snare": dict(l=-29, hp=180, room=-13), "cym": dict(l=-33, hp=500, hall=-14), "hits": dict(l=-22, hp=60, hall=-12, room=-14),
    "lead": dict(l=-12.4, soft=10, hp=250, lp=9000, eq=V_, dip=(.10, .02, .06), hall=-15, room=-14, echo=-26), "harpsi": dict(l=-19.5, hp=170, eq=(("peak", 3200, .9, -3.), ("highshelf", 6500, .7, -5.)), hall=-15), "answer": dict(l=-19., hp=150, eq=(("highshelf", 7500, .7, -3.),), hall=-13, echo=-20), "saw": dict(l=-23, hp=260, lp=5500, wide=2., dip=(.3, .02, .08)), "viola": dict(l=-21.5, hp=200, room=-14), "pizz": dict(l=-25, hp=230, hall=-13), "cont": dict(l=-28, hp=250, hall=-14), "gallop": dict(l=-25, hp=110, dip=(.5, .02, .06), room=-13), "horn": dict(l=-26, hp=110, hall=-11, dip=(.5, .03, .12)),
    "i_harpsi": dict(l=-16, hp=130, hall=-12), "i_pizz": dict(l=-20, hp=150, hall=-13), "i_vn": dict(l=-20, hp=250, hall=-13), "i_kick": dict(l=-19, hp=30, mono=1), "i_low": dict(l=-21.5, hp=100, room=-13), "i_pah": dict(l=-23, hp=250, hall=-13), "i_bass": dict(l=-19.5, hp=32, mono=1), "i_wood": dict(l=-23, hp=60, mono=1), "i_tamb": dict(l=-31, hp=3000), "i_snap": dict(l=-26, hp=300, hall=-13), "i_wd": dict(l=-30, hp=800, hall=-14), "i_drum": dict(l=-25, hp=160, hall=-14), "i_hit": dict(l=-25, hp=50, hall=-13)}
