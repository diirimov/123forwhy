"""V2 - THE FORGOTTEN VILLAGE. 138 BPM, B minor with the flat second (C natural), straight 16ths. 138 beats = 34 1/2 bars = exactly 60 s.

THE TUNE IS A HOCKET, a game of the 13th century: one melody cut in two, two players, neither has the whole of it. Left: a lyre that keeps knocking on B.
Right: a psaltery with the notes that move.          left   B . . B . . . .        B . . B . . . .
                                                     right  . . F# . . E D .       . . F# . . D C .      together: B . F# B . E D . | B . F# B . D C .
Every half bar has holes on its 2nd, 5th and 8th step. The bass falls into the first, the kick into the second, the choir into the third: tune and drums are one machine.
THE VILLAGE. In bars 14-17 the left player is gone; his notes are missing and the bass has to knock in his place. Then he comes back.
THE BASS is a rubber string: it runs up right behind the kick, leans on the accent, is pulled up an octave and let go. The second bar always steps on C, a semitone above home."""
from lep import *
NAME, BPM, SW, LENGTH, NB, LUFS, CEIL = "LEPROSY_V2_THE_FORGOTTEN_VILLAGE", 138, .5, 60., 34, -12.2, -2.2
KEY = "B minor, phrygian (flat second C natural)"
LEFT = ["0 1.6 B4 1. | 3 1.6 B4 .85 | 8 1.6 B4 1. | 11 1.6 B4 .85", "0 1.6 B4 1. | 3 1.6 B4 .85 | 8 1.6 C5 1. | 11 1.6 C5 .85", "0 1.6 B4 1. | 3 1.6 B4 .85 | 8 1.6 B4 1. | 11 1.6 B4 .85", "0 1.6 C5 1. | 3 1.6 C5 .85 | 8 1.6 C5 1. | 11 1.6 C5 .85", "0 1.6 C5 1. | 3 1.6 C5 .85 | 8 1.6 C5 1. | 11 1.6 C5 .85", "0 1.6 C5 1. | 3 1.6 C5 .85 | 8 1.6 C5 1. | 11 1.6 C5 .85"]
RIGHT = ["2 1.6 F#5 1. | 5 .9 E5 .9 | 6 1.7 D5 1. | 10 1.6 F#5 1. | 13 .9 D5 .9 | 14 1.7 C5 1.", "2 1.6 F#5 1. | 5 .9 E5 .9 | 6 1.7 D5 1. | 10 1.6 D5 1. | 13 .9 B4 .9 | 14 1.7 A4 1.",
         "2 1.6 F#5 1. | 5 .9 G5 .95 | 6 1.7 F#5 1. | 10 1.6 F#5 1. | 13 .9 E5 .9 | 14 1.7 D5 1.", "2 1.6 G5 1. | 5 .9 E5 .9 | 6 1.7 D5 1. | 10 1.6 A5 1. | 13 .9 G5 .9 | 14 1.7 F#5 1.",
         "2 1.6 G5 1. | 5 .9 E5 .9 | 6 1.7 D5 1. | 10 1.6 D5 1. | 13 .9 B4 .9 | 14 1.7 A4 1.", "2 1.6 G5 1. | 5 .9 E5 .9 | 6 1.7 D5 1. | 10 1.6 E5 1. | 13 .9 D5 .9 | 14 1.7 C5 1."]                       # 3: open ending, 4: closed, 5: falls home
LAM = ["0 11.6 F#4 1. | 12 3.6 A4 .9", "0 7.6 F#4 1. | 8 7.6 E4 .95", "0 5.6 D4 .95 | 6 1.7 E4 .9 | 8 5.6 B4 1. | 14 1.7 A4 .9", "0 7.6 G4 1. | 8 5.6 C5 1. S | 14 1.7 A4 .95"]
END = ["0 7.6 B4 1. | 8 5.6 D5 1. | 14 1.7 C5 .9", "0 5.6 B4 1. | 6 1.7 D5 .9 | 8 7.6 E5 1.", "0 7.6 D5 1. | 8 5.6 B4 .95 | 14 1.7 D5 .9", "0 5.6 G5 1. | 6 1.7 D5 .9 | 8 5.6 C5 1. | 14 1.7 A4 .9", "0 7.6 E5 1. | 8 7.6 C5 1."]
CH = {"Bm": ("B1", "B2 F#3 B3", "D4 F#4 B4"), "Am": ("A1", "A2 E3 A3", "C4 E4 A4"), "G": ("G1", "G2 D3 G3", "B3 D4 G4"), "C": ("C2", "C3 G3 C4", "C4 E4 G4"), "Em": ("E1", "E3 B3 E4", "E4 G4 B4"), "Dm": ("D2", "D3 A3 D4", "D4 F4 A4"), "F": ("F1", "F3 C4 F4", "C4 F4 A4")}
HC = [[(0, "Bm")], [(0, "Bm"), (8, "C")], [(0, "Bm"), (8, "G")], [(0, "C"), (8, "Am")], [(0, "C"), (8, "Am")], [(0, "C")]]; LC = [[(0, "Em")], [(0, "Em"), (8, "F")], [(0, "Em"), (8, "C")], [(0, "F"), (8, "C")]]
# which bar of the four-bar tune every bar plays
FORM = {0: 0, 1: 1, 2: 2, 3: 0, 4: 1, 5: 2, 6: 3, 7: 0, 8: 1, 9: 0, 10: 1, 11: 2, 12: 4, 13: 0, 14: 1, 15: 2, 16: 3, 17: 0, 18: 1, 19: 2, 20: 3, 21: 0, 22: 1, 23: 2, 24: 4, 25: 0, 26: 1, 27: 2, 28: 3, 29: 0, 30: 1, 31: 2, 32: 4, 33: 5}
BED, ONE, SONG, GONE, TWO, LIFT, HOME = range(0, 3), range(3, 9), range(9, 13), range(13, 17), range(17, 25), range(25, 29), range(29, 34)
PLAN = {b: (LC if b in LIFT else HC)[i] for b, i in FORM.items()}; PLAN[2] = [(0, "Bm"), (8, "C")]; PLAN[34] = [(0, "Bm")]
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
BA = ["1 .7 B1 .6 | 2 .8 B1 .8 | 3 2.0 B1 1. | 6 1.8 B1 1. >B2 | 9 .7 B1 .6 | 10 .8 B1 .8 | 11 2.0 B1 1. | 14 1.8 D2 .95 >B1",
      "1 .7 B1 .6 | 2 .8 B1 .8 | 3 2.0 B1 1. | 6 1.8 B1 1. >B2 | 9 .7 C2 .6 | 10 .8 C2 .8 | 11 2.0 C2 1. | 14 1.8 C2 .95 >B1",
      "1 .7 B1 .6 | 2 .8 B1 .8 | 3 2.0 B1 1. | 6 1.8 B1 1. >B2 | 9 .7 G1 .6 | 10 .8 G1 .8 | 11 2.0 G1 1. | 14 1.8 G1 .95 >C2",
      "1 .7 C2 .6 | 2 .8 C2 .8 | 3 2.0 C2 1. | 6 1.8 C2 1. >C3 | 9 .7 A1 .6 | 10 .8 A1 .8 | 11 2.0 A1 1. | 14 1.8 A1 .95 >B1",
      "1 .7 C2 .6 | 2 .8 C2 .8 | 3 2.0 C2 1. | 6 1.8 C2 1. >C3 | 9 .7 A1 .6 | 10 .8 A1 .8 | 11 2.0 A1 1. | 14 1.8 A1 .95 >B1",
      "1 .7 C2 .6 | 2 .8 C2 .8 | 3 2.0 C2 1. | 6 1.8 C2 1. >C3 | 9 .7 C2 .6 | 10 .8 C2 .8 | 11 2.0 C2 1. | 14 1.8 C2 .95 >B1"]          # the bass runs up behind the kick (steps 2 3 4) and jumps an octave on the 7th
BB = ["1 .7 B1 .65 | 2 .8 B1 .85 | 3 1.8 B1 1. | 6 .9 B1 1. | 7 .8 B2 .85 | 9 .7 B1 .65 | 10 .8 B1 .85 | 11 1.8 B1 1. | 14 .9 D2 1. | 15 .9 B2 .85",
      "1 .7 B1 .65 | 2 .8 B1 .85 | 3 1.8 B1 1. | 6 .9 B1 1. | 7 .8 B2 .85 | 9 .7 C2 .65 | 10 .8 C2 .85 | 11 1.8 C2 1. | 14 .9 C2 1. | 15 .9 C3 .85",
      "1 .7 B1 .65 | 2 .8 B1 .85 | 3 1.8 B1 1. | 6 .9 B1 1. | 7 .8 B2 .85 | 9 .7 G1 .65 | 10 .8 G1 .85 | 11 1.8 G1 1. | 14 .9 G1 1. | 15 .9 G2 .85",
      "1 .7 C2 .65 | 2 .8 C2 .85 | 3 1.8 C2 1. | 6 .9 C2 1. | 7 .8 C3 .85 | 9 .7 A1 .65 | 10 .8 A1 .85 | 11 1.8 A1 1. | 14 .9 A1 1. | 15 .9 A2 .85",
      "1 .7 C2 .65 | 2 .8 C2 .85 | 3 1.8 C2 1. | 6 .9 C2 1. | 7 .8 C3 .85 | 9 .7 A1 .65 | 10 .8 A1 .85 | 11 1.8 A1 1. | 14 .9 A1 1. | 15 .9 A2 .85",
      "1 .7 C2 .65 | 2 .8 C2 .85 | 3 1.8 C2 1. | 6 .9 C2 1. | 7 .8 C3 .85 | 9 .7 C2 .65 | 10 .8 C2 .85 | 11 1.8 C2 1. | 14 .9 C2 1. | 15 .9 C3 .85"]
BL = ["1 .7 E1 .65 | 2 .8 E1 .85 | 3 1.8 E1 1. | 6 .9 E1 1. | 7 .8 E2 .85 | 9 .7 E1 .65 | 10 .8 E1 .85 | 11 1.8 E1 1. | 14 .9 G1 1. | 15 .9 E2 .85",
      "1 .7 E1 .65 | 2 .8 E1 .85 | 3 1.8 E1 1. | 6 .9 E1 1. | 7 .8 E2 .85 | 9 .7 F1 .65 | 10 .8 F1 .85 | 11 1.8 F1 1. | 14 .9 F1 1. | 15 .9 F2 .85",
      "1 .7 E1 .65 | 2 .8 E1 .85 | 3 1.8 E1 1. | 6 .9 E1 1. | 7 .8 E2 .85 | 9 .7 C2 .65 | 10 .8 C2 .85 | 11 1.8 C2 1. | 14 .9 C2 1. | 15 .9 C3 .85",
      "1 .7 F1 .65 | 2 .8 F1 .85 | 3 1.8 F1 1. | 6 .9 F1 1. | 7 .8 F2 .85 | 9 .7 C2 .65 | 10 .8 C2 .85 | 11 1.8 C2 1. | 14 .9 C2 1. | 15 .9 C3 .85"]
BG = ["0 1.7 B1 .95 | 3 1.7 B1 1. >B2 | 7 .8 B1 .8 | 8 1.7 B1 .95 | 11 1.7 B1 1. >D2 | 15 .8 D2 .8", "0 1.7 B1 .95 | 3 1.7 B1 1. >B2 | 7 .8 B1 .8 | 8 1.7 C2 .95 | 11 1.7 C2 1. >C3 | 15 .8 C2 .85",
      "0 1.7 B1 .95 | 3 1.7 B1 1. >B2 | 7 .8 B1 .8 | 8 1.7 G1 .95 | 11 1.7 G1 1. >G2 | 13 .8 G1 .7 | 15 .8 B1 .85", "0 1.7 C2 .95 | 3 1.7 C2 1. >C3 | 5 .8 C2 .7 | 7 .8 C2 .8 | 8 1.7 A1 .95 | 11 1.7 A1 1. >A2 | 13 .8 A1 .8 | 14 .8 A2 .75 | 15 .8 A1 .95"]


def rhythm(D):                                                                # the kick is tuned to F sharp, the fifth of the key
    for b in range(NB):
        bed = b in BED; full = b in ONE or b in TWO or b in LIFT or b in HOME; hot = b in TWO or b in LIFT or b in HOME
        thump(D, b, (0, 4, 8, 12), 1., f1=46.25, f0=265, tp=.017, hold=.050, dec=.085, length=.30, g=2.3, click=.50, real=.25)
        if b in (8, 12, 20, 28): thump(D, b, (15,), .72, f1=46.25, f0=265, tp=.017, hold=.03, dec=.05, length=.18, g=2.3, click=.4, real=.2)
        smack(D, b, (4, 12), 1., .35, 1., crowd=.25, synth=1.)
        hats(D, b, "..9. ..9. ..9. ..9.", "hh_o", "ohat", .15, .10 if not bed else .07)
        hats(D, b, "5.37 5.37 5.37 5.37" if not hot else "5637 5637 5637 5637", "hh_c", "hat", -.3)
        hits(D, b, "...6 .... ...6 ..5." if not hot else "...6 ..5. ...6 ..57", "cross", "stick", 1., .38)
        # skins: a village of frame drums in 3 + 3 + 2 against the kick
        hits(D, b, {0: "...8 ..7. ...8 ..7.", 1: "...8 ..7. ...8 .57."}[b % 2] if b not in GONE else "...8 ..76 ..68 .67.", "frame", "skin", 1., -.18)
        if not bed: hits(D, b, "..3. .4.3 ..3. .4.5", "frame_sm", "skin", .8, .4)
        if full: hits(D, b, "46.4 .46. 46.4 .464", "shaker_s", "shk", 1., .42)
        if hot: hits(D, b, "8.6. 8.6. 8.6. 8.6.", "ride", "ride", 1., -.42)
        if b in GONE: hits(D, b, "4343 5454 6565 7676" if b == 16 else "3.3. 3.34 3.3. 4.45", "rope", "ghosts", 1., .1)
        elif not bed: hits(D, b, "...3 .3.. ...3 .2.4", "rope", "ghosts", 1., .1)
    for b, n, k in ((2, 4, .7), (6, 4, .6), (12, 6, .8), (16, 14, 1.), (20, 4, .7), (24, 8, .9), (28, 8, .9), (32, 4, .8)): roll(D, "roll", "rope", b, 16 - n, n, n if n < 12 else (16 if b != 16 else 20), .35, .98, .1, 0., k)
    for b, st, n, v, q, p in ((8, 12, "tom_h", .8, 0, .3), (8, 13, "tom_h", .75, -2, .1), (8, 14, "tom_l", .95, 0, -.25), (24, 11, "tom_h", .8, 0, .3), (24, 13, "tom_h", .8, -2, .1), (24, 14, "tom_l", 1., 0, -.25), (12, 13, "tom_l", .9, 1, -.2), (12, 14, "tom_l", 1., -1, .2), (28, 12, "tom_h", .85, 1, .3), (28, 13, "tom_h", .8, -1, .1), (28, 14, "tom_l", 1., 0, -.25)): D.add("tom", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., p)
    for b, v in ((3, 1.), (9, .7), (13, .6), (17, 1.), (21, .5), (25, 1.), (29, .9), (34, 1.)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, .15); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), v)
    for b, d, g in ((3, 1.7, 1.), (17, 1.74, 1.), (25, .9, .7), (29, .9, .7)): D.add("rise", rise(d, b, 600, 9500), D.t(b) - d, g)
    for b in (3, 17, 25): D.add("boom", impact(b, 46.25) * .5, D.t(b), .8)
    T_ = {}
    for b, i in FORM.items(): T_[b] = (BG if b in GONE else BL if b in LIFT else BB if b in TWO or b in HOME else BA)[i]
    T_[2] = BA[1]; T_[34] = "0 5 B1 1."
    L = basslines(D, T_, gate=.94); subline(D, L, bal=.6, g=1.8, dec=1.0, punch_=12, harm=.35, gat=.35, gt=.06); play_bass(D, L, rubber, "synb"); play_bass(D, [(t, d, m + 12, None if to is None else to + 12, v) for t, d, m, to, v in L], rubber, "synh", fc=500., env=3600., dec=.055, res=.72, g=1.8, sub=0.)
    for t, d, m, to, v in L: D.add("tagel", tagel(m + 12, min(d, .25), v, D.k("tg")), t - .004, 1.)
    thump(D, 34, [0], 1.05, f1=46.25, dec=.18, length=.55); smack(D, 34, [0], 1., .6)
    return D


def hocket(D):
    for b, i in FORM.items():
        up = 5 if b in LIFT else 0; bed = b in BED; hot = b in TWO or b in LIFT or b in HOME
        L, R = lines(D, {b: LEFT[1] if b == 2 else "0 1.6 F5 1. | 3 1.6 F5 .85 | 8 1.6 C5 1. | 11 1.6 C5 .85" if b == 28 else tr(LEFT[i], up)}, "left") if b not in GONE else [], lines(D, {b: "2 1.6 F#5 1. | 5 .9 G5 .95 | 6 1.7 F#5 1. | 10 1.6 G5 1. | 13 .9 A5 .9 | 14 1.7 G5 1." if b == 2 else "2 1.6 C6 1. | 5 .9 A5 .9 | 6 1.7 G5 1. | 10 1.6 E5 1. | 13 .9 D5 .9 | 14 1.7 C5 1." if b == 28 else tr(RIGHT[i], up)}, "right")
        whole, line_r = sorted(L + R), R
        if b in range(21, 25):                                                # the players change places: the psaltery knocks high up, the lyre has the moving notes, deep; the synth and the bows keep the tune whole
            for q in ("left", "right"): D.log[q] = [z for z in D.log[q] if z["bar"] != b + 1]
            L, R = [(t, d, m - 12, v, fl) for t, d, m, v, fl in R], [(t, d, m + 12, v * .85, fl) for t, d, m, v, fl in L]
            for q, Z in (("tune", whole), ("left", L), ("right", R)): D.log.setdefault(q, []).extend(dict(t=round(t, 4), bar=b + 1, step=round((t - D.t(b)) / (D.beat / 4), 2), dur=round(d, 4), midi=m, vel=round(v, 2)) for t, d, m, v, fl in Z)
        for t, d, m, v, fl in L:
            k = D.k("l"); D.add("left", lyre(m, max(d, .30), v, k, body=.5, shine=.0, wide=.15), t, 1., -.72); D.add("left", play("fharp", m, max(d, .34), v, k, .14, tilt=False) * 7, t + .002, .7, -.6); D.add("left", play("hpsi_l", m - 12, max(d, .30), v, k, .1, tilt=False) * 7, t + .004, .5, -.5)
            if hot: D.add("bowl", chug([m, m - 12], d * .6, v, k), t - .008, .8, -.55)
        for t, d, m, v, fl in R:
            k = D.k("r"); D.add("right", tog(play("psal_p", m, max(d, .26), v, k, .14, tilt=False) * 7, .8 * lyre(m, d, v, k + 1, body=.0, shine=0., wide=.1), .5 * hpsi(m, d, 1., four=.6)), t, 1., .72)
            if hot and b not in range(21, 25): D.add("bowr", vsec(m, d * .7, v, k, body=.35, solo=.8), t - .010, .8, .5)
            if b in HOME: D.add("bowr", vsec(m + 12 if m + 12 <= 91 else m, d * .7, v, k + 1, body=.3, solo=.4), t - .010, .5, .3)
        if b in range(21, 25): [D.add("bowr", vsec(m, d * .7, v, D.k("r2"), body=.4, solo=.9), t - .010, 1., .2) for t, d, m, v, fl in line_r]
        # the synth under both of them: one short pluck per note, so that the tune is one line in the middle of the club
        if not bed:
            for t, d, m, v, fl in whole: D.add("synt", wire(m, d * .8, v * (1.35 if b in range(21, 25) else 1. if hot else .85)), t, 1.)


def wire(m, d, v=1.):
    """a dry synth pluck: two pulses and a saw through a snapping filter. stereo"""
    d = max(d, .09); n = int((d + .10) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); e = np.clip(420 + 4600 * v * np.exp(-t / .055), 60, 9000)
    for c, p, w in ((-.07, -.7, .35), (.08, .7, .4)): o += pan(osc_pulse(np.full(n, float(hz(m + c))), np.full(n, w), .2 + p / 4), p)
    o += BIG(osc_saw(np.full(n, float(hz(m - 12))), .4)) * .6; o = np.stack([ladder(o[:, c] * .3, e, .35, 1.4) for c in range(2)], 1); return o * (np.minimum(t / .0015, 1) * np.exp(-t / .16) * np.where(t < d, 1, np.cos(np.clip((t - d) / .09, 0, 1) * np.pi / 2) ** 2))[:, None] * v


def others(D):
    # the choir: short, in the holes of the tune
    AH = {4: (12, 15), 6: (12, 15), 8: (12, 15), 13: (4, 7), 14: (4, 12, 15), 15: (4, 7), 16: (4, 7, 12, 15), 18: (12, 15), 20: (4, 12, 15), 22: (12, 15), 24: (4, 12, 15), 26: (12, 15), 28: (4, 12, 15), 30: (12, 15), 32: (4, 12, 15), 33: (4, 7, 12, 15)}
    for b, S_ in AH.items():
        for st in S_:
            ms = low(b, st); ms = [m + 12 if m < 46 else m for m in ms]; ms = ms + [ms[-1] + 7, ms[-1] + 12]; D.add("choir", choir(ms, D.beat / 4 * (2.3 if st in (4, 12) else 1.2), 1. if st in (4, 12) else .85, "ah", .11, start=.02, idx=D.k("c"), bite=.25), D.t(b, st) - .020); D.note("choir", b, st, 1.2, ms[-1], 1.)
    y = choir((48, 55, 60, 67), D.beat * 1.9, 1., "oh", .06, start=.02); y *= np.linspace(.12, 1, len(y))[:, None] ** 1.5; D.add("choir", y, D.t(2, 8), 1.1); D.note("choir", 2, 8, 8, 67, 1.)               # one breath in, on C natural, and the drop
    # the lament of a vielle
    sg = lines(D, {9 + i: LAM[i] for i in range(4)} | {21 + i: LAM[i] for i in range(4)} | {29 + i: END[i] for i in range(5)} | {34: "0 4 B4 1."}, "vielle")
    bow = lambda L: [(t, d * .97, m, v, ["u"] if d > .6 else ["m"]) for t, d, m, v, fl in L]
    for y, t in fiddle(bow([z for z in sg if not D.t(20) < z[0] < D.t(25)])): D.add("vielle", y, t - .012, 1., -.05)
    for y, t in sing(sg, "kc_su", glide=.12, idx=1, vib=.16): D.add("vielle", y, t - .012, .22, .3)
    for y, t in fiddle(bow([(t, d, m + 12, v, f) for t, d, m, v, f in sg if D.t(20) < t < D.t(25)]), idx=2): D.add("vielle", y, t - .012, 1.1, .1)
    # low strings: a drone that breathes with the kick, and stabs on 3 + 3 + 2
    for b in range(3, NB):
        for st, l in ((0, 7.8), (8, 7.8)):
            for i, m in enumerate(low(b, st)[:2]):
                for bk, p in (("vc_su", -.5), ("va_su" if m >= 48 else "vc_su", .5)): D.add("drone", play(bk, m, D.d(b, st, l), 1., D.k("dr"), .06, None, .2, .03, zone=0 if p < 0 else 2.2, tilt=False) * 7, D.t(b, st), .5, p)
        if b in TWO or b in LIFT or b in HOME or b in GONE:
            for st, v in ((0, 1.), (3, .9), (6, 1.), (8, .95), (11, .9), (14, 1.)): D.add("bowl", chug(low(b, st)[:2], D.beat / 4 * .7, v, D.k("ch")), D.t(b, st) - .008, .7)
    # last chord: everybody, then the left player, alone
    D.add("choir", choir((47, 54, 59, 66, 71), .50, 1., "ah", .30, start=.02, bite=.25), D.t(34) - .014, 1.1); D.add("left", lyre(71, .5, 1., 3, body=.8, shine=.4), D.t(34), 1.2, -.2); D.add("bowr", vsec(78, .3, 1., 2), D.t(34) - .01); D.add("bowl", chug([47, 54], .3, 1., 2), D.t(34) - .008, 1.2); D.note("left", 34, 0, 4, 71, 1.)
    for st, m, v in ((3, 71, .8), (6, 71, .6)): D.add("left", lyre(m, .4, v, D.k("l"), body=.5, shine=0.), D.t(34, st), 1., -.72); D.note("left", 34, st, 1.6, m, v)


def post(P, D):
    """the rumble of a techno kick: its own echo in a cellar, only the lowest octave, pushed down by the next kick"""
    r = verb(P["kick"], .9, .03, .6, 9, None, 32, 105); r = level(np.repeat(r.mean(1, keepdims=True), 2, 1), -24.5) * pump(D.n, D.kicks, .9, .05, .16, 1.2)[:, None]; P["rumble"] = r; return P


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.7; D.echo = .75; rhythm(D)
    if only != "db": hocket(D); others(D)
    for b, st, w, k in ((0, 0, "the hocket, two muted players; kick, rubber bass, frame drums from the first sample (room for the narrator until 5.1 s)", 3), (2, 8, "the choir breathes in, on C natural", 2), (3, 0, "DROP (after 'your home'): both players open, full drums", 3), (4, 12, "choir: ah - ah", 2), (6, 12, "choir", 2), (8, 12, "choir", 2),
                        (9, 0, "a vielle sings over the hocket", 3), (13, 0, "ONE PLAYER IS GONE: the left notes are missing, the bass knocks instead, the choir calls", 3), (16, 2, "drum roll", 2), (17, 0, "DROP 2: he is back; bows, ride, busier bass", 3), (21, 0, "the two players change places; the vielle comes back an octave higher", 2), (25, 0, "LIFT: everything a fourth higher (E minor)", 3), (29, 0, "HOME: tune, bows, choir, and a new line of the vielle", 3), (33, 4, "choir in every hole", 2), (34, 0, "last chord", 3), (34, 3, "the left player alone, twice; bar 1 follows on the beat", 2)): D.mark(b, st, w, k)
    return D


TONE = house(-1.8, 1.6, -1.8)
PARTS = [("left", "left"), ("right", "right"), ("vielle", "vielle"), ("bass", "sub")]
LEADS, TUNES = ["left", "right", "synt", "bowr"], ["left", "right", "tune"]
INTRO, IBARS = dict(kick=-.8, sub=-.6, synb=-2.5, synh=-4., clap=-2., left=-1.5, right=-2.5, hat=-1.), 3
CHECK = [(0, 3, "voice bed"), (3, 9, "drop 1"), (9, 13, "vielle"), (13, 17, "one gone"), (17, 25, "drop 2"), (25, 29, "lift"), (29, 34, "home")]
T = dict(kick=-11.1, sub=-14.2, synb=-16.6, synh=-21.5, tagel=-25, snare=-25, clap=-19., hat=-27.5, ohat=-22.5, stick=-28, skin=-20.5, shk=-29, ride=-27.5, ghosts=-26.5, roll=-23, tom=-21.5, crash=-26, boom=-22, rise=-25,
         left=-17.8, right=-17.2, synt=-20.5, bowl=-24, bowr=-21.5, choir=-20., vielle=-17.8, drone=-25)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.7, hold=.03, rel=.06), synb=dict(hp=95, mono=1, pump=.45, hold=.02, rel=.06), synh=dict(hp=350, lp=8000, wide=.7, pump=.35), tagel=dict(hp=130, mono=1), snare=dict(soft=-3, room=.2), clap=dict(soft=-4, room=.34, hp=400), hat=dict(hp=5500, lp=13500, soft=-5), ohat=dict(hp=4200, lp=13000, soft=-6, pump=.35), stick=dict(hp=700, room=.2), skin=dict(hp=65, soft=-3, room=.22, pump=.3, punch=2), shk=dict(hp=3500, lp=12500), ride=dict(hp=3500, lp=12500), ghosts=dict(hp=250, room=.15), roll=dict(hp=200, room=.25), tom=dict(soft=-2, room=.3, punch=3), crash=dict(hp=400, lp=12000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=400, lp=11500),
          left=dict(hp=150, room=.12, plate=.10, soft=-3), right=dict(hp=260, room=.12, plate=.13, echo=.05, soft=-3), synt=dict(hp=170, lp=9000, pump=.25, plate=.05), bowl=dict(hp=110, soft=-3, punch=2, room=.12, pump=.3), bowr=dict(hp=280, room=.18, plate=.1, soft=-3), choir=dict(hp=120, room=.14, plate=.32, echo=.06, eq=[("peak", 2600, .9, 2.)]), vielle=dict(hp=130, room=.18, plate=.26, eq=[("peak", 2900, 1., -1.5)]), drone=dict(hp=100, pump=.75, hold=.04, rel=.2, room=.1))
