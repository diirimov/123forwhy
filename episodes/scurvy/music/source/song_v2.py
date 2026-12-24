"""V2 - ROTTEN KINGDOM. 140 BPM, F with a flat second and the tritone B ("the devil in music"), straight 16ths, 140 beats = exactly 60 s, a closed loop.

THE RIFF (bagpipes). Two knocks on F and a wound; the wound opens wider every time, and two bells answer.
    F F - Gb - F [ding ding]  F F - Ab - F [ding ding]  |  F F - B - - C - B - Ab Gb - F - -      then up to D flat (left open), E flat, and at last the octave F
THE BELLS (bars 9-12). Five bells, two rows of a ringer's change (neighbours swap places), over a groove that turns from the feet to the hips: 3 + 3 + 2. That groove returns in the second drop, where the riff's
own accents turn out to have been written on it.
THE WEDGE (bars 21-24). The riff's wound opens by a semitone every half bar, from G flat to D flat: the build-up is made of notes, not of effects.
Clock: the desk's bar 0 is the DROP (beat 10 = 4.29 s, after the narrator's 3.9 s). Before it: two bars of riff and three strokes of a bell."""
from scurvy import *
NAME, BPM, SW, UP, LENGTH = "SCURVY_V2_ROTTEN_KINGDOM", 140, .5, 10, 60.
KN = "0 1 F4 1. | 1 2 F4 .85 | 3 2 Gb4 1. | 5 1 F4 .85 | 8 1 F4 1. | 9 2 F4 .85 | 11 2 Ab4 1. | 13 1 F4 .85"
def RUN(ns, last="13 2.6 F4 .95 f"): return "0 1 F4 1. | 1 2 F4 .85 | " + " | ".join(f"{s} {l} {n} {v}" for (s, l), n, v in zip(((3, 3), (6, 2), (8, 2), (10, 1), (11, 2)), ns.split(), (1., .9, .95, .85, .95))) + " | " + last
KW = KN.replace("11 2 Ab4 1. | 13 1 F4 .85", "11 2 B4 1. | 13 1 C5 .9")
R = [KN, RUN("B4 C5 B4 Ab4 Gb4"), KN, RUN("Db5 C5 B4 C5 Ab4", "13 3 Gb4 .95"), KW, RUN("Eb5 Db5 C5 Ab4 Gb4"), KN, RUN("F5 C5 B4 Ab4 Gb4", "13 1 F4 .9 | 14 1 Gb4 .9 | 15 1 E4 .95")]
RB = ["1 .8 F1 .75 | 2 .8 F1 1. | 3 .8 F1 .9 | 5 .8 F1 .75 | 6 .8 F1 1. | 7 .8 F1 .9 | 9 .8 F1 .75 | 10 .8 F1 1. | 11 1.7 Ab1 .95 | 13 .8 F1 .75 | 14 .8 F1 1. | 15 .8 F2 .85",
      "1 .8 F1 .75 | 2 .8 F1 .9 | 3 .9 B1 1. | 5 .8 B1 .8 | 6 .8 C2 1. | 7 .8 C2 .85 | 9 .8 B1 .85 | 10 .8 Ab1 .95 | 11 .9 Gb1 1. | 13 .8 F1 .85 | 14 .8 F1 1. | 15 .8 F2 .85"]
P = ["0 3 C5 1. | 3 3 Db5 .95 | 6 6 Ab4 1. | 12 4 C5 .9", "0 3 Bb4 1. | 3 3 C5 .95 | 6 6 Gb4 1. | 12 4 Bb4 .9", "0 3 Ab4 1. | 3 3 Bb4 .95 | 6 2 F4 .9 | 8 4 Ab4 1. | 12 4 Gb4 .95", "0 3 Ab4 1. | 3 5 Gb4 .95 | 8 7 F4 1."]
ROOT = {16: "F1", 17: "Gb1", 18: "Db2", 19: "Gb1"}
gal = lambda r, R_, q=None, Q=None: f"2 .9 {r} 1. | 3 .9 {r} .8 | 6 .9 {r} .95 | 7 .9 {R_} .85 | 10 .9 {q or r} 1. | 11 .9 {q or r} .8 | 14 .9 {q or r} .95 | 15 .9 {Q or R_} .85"
DEM = {8: "0 2.7 F1 1. | 3 2.7 F1 .95 | 6 1.7 Gb1 1. | 8 2.7 F1 1. | 11 2.7 F1 .95 | 14 1.7 Ab1 1.", 9: "0 2.7 Gb1 1. | 3 2.7 Gb1 .95 | 6 1.7 F1 1. | 8 2.7 Gb1 1. | 11 2.7 Gb1 .95 | 14 1.7 Bb1 1."}
DEM[10] = DEM[8]; DEM[11] = "0 2.7 Gb1 1. | 3 2.7 Gb1 .95 | 6 1.7 Gb1 1. | 8 2.7 C2 1. | 11 2.7 C2 .95 | 14 1.7 C2 1. >Bb1"
HUNT = {8: "C6 Bb5 Ab5 Gb5 F5", 9: "Bb5 C6 Gb5 Ab5 F5", 10: "C6 Bb5 Ab5 Gb5 F5", 11: "Bb5 C6 Gb5 Ab5 F5"}; ROW = (0, 3, 6, 8, 11)
WEDGE = "Gb4 G4 Ab4 A4 Bb4 B4 C5 Db5".split()
KIND = {-2.5: "in", -1.5: "in", -.5: "toll", **{b: "A1" for b in range(4)}, **{b: "A2" for b in range(4, 8)}, **{b: "bells" for b in range(8, 12)}, **{b: "iv" for b in range(12, 16)}, **{b: "P" for b in range(16, 20)}, **{b: "wedge" for b in range(20, 24)}, **{b: "C1" for b in range(24, 28)}, **{b: "C2" for b in range(28, 32)}, 32: "end"}
CH = {"F5": "F3 C4 F4", "Gb": "Gb3 Db4 Gb4", "Db": "Ab3 Db4 F4", "Bb5": "F3 Bb3 F4"}
PLAN = {b: [(0, "F5")] for b in range(-3, 33)}; PLAN.update({b: [(0, "Bb5")] for b in range(12, 16)}); PLAN.update({9: [(0, "Gb")], 11: [(0, "Gb"), (8, "F5")], 17: [(0, "Gb")], 18: [(0, "Db"), (12, "Gb")], 19: [(0, "Gb"), (8, "F5")]})
BASS = {-2.5: RB[0], -1.5: RB[1], -.5: "0 2.7 F1 1. | 3 2.7 F1 1. | 6 1.7 Gb1 1.", 32: "0 2.6 F1 1. | 3 .8 F1 .8 | 5 .8 F1 .8 | 6 .8 F1 1. | 7 .8 E2 .85", **DEM}
for b in (0, 1, 2, 3, 4, 5, 6, 7, 24, 25, 26, 27, 28, 29, 30, 31): BASS[b] = RB[b % 2]
_v = {3: "B1:Db2", 7: "B1:F2", 5: "B1:Eb2"}
for b in (3, 27): BASS[b] = "1 .8 F1 .75 | 2 .8 F1 .9 | 3 .9 Db2 1. | 5 .8 Db2 .8 | 6 .8 C2 1. | 7 .8 C2 .85 | 9 .8 B1 .85 | 10 .8 C2 .95 | 11 .9 Ab1 1. | 13 .8 Gb1 1. | 14 .8 Gb1 .9 | 15 .8 Gb1 .85"
for b in (5, 29): BASS[b] = "1 .8 F1 .75 | 2 .8 F1 .9 | 3 .9 Eb2 1. | 5 .8 Eb2 .8 | 6 .8 Db2 1. | 7 .8 Db2 .85 | 9 .8 C2 .85 | 10 .8 Ab1 .95 | 11 .9 Gb1 1. | 13 .8 F1 .85 | 14 .8 F1 1. | 15 .8 F2 .85"
for b in (7, 31): BASS[b] = "1 .8 F1 .75 | 2 .8 F1 .9 | 3 .9 F2 1. | 5 .8 F2 .8 | 6 .8 C2 1. | 7 .8 C2 .85 | 9 .8 B1 .85 | 10 .8 Ab1 .95 | 11 .9 Gb1 1. | 13 .8 F1 1. | 14 .8 Gb1 1. | 15 .8 E1 1."
for b in (4, 28): BASS[b] = RB[0].replace("11 1.7 Ab1 .95 | 13 .8 F1 .75", "11 1.7 B1 .95 | 13 .8 C2 .85")
for b in range(12, 16): BASS[b] = W((RB[0] if b % 2 == 0 else BASS[1 if b == 13 else 3]), 5)
for b in (16, 17, 18): r = ROOT[b]; BASS[b] = gal(r, NAME_(nn(r) + 12) if False else r[:-1] + str(int(r[-1]) + 1))
BASS[18] = BASS[18].replace("14 .9 Db2 .95 | 15 .9 Db3 .85", "14 .9 Gb1 .95 | 15 .9 Gb2 .85"); BASS[19] = gal("Gb1", "Gb2", "F1", "F2")
for b in range(20, 24): BASS[b] = " | ".join(f"{s} .8 F1 {v}" for s, v in ((1, .75), (2, 1.), (3, .9), (5, .75), (6, 1.), (7, .9), (9, .75), (10, 1.), (11, .9), (13, .75), (14, 1.), (15, .9)) if not (b == 23 and s in (2, 6, 10, 13, 14, 15)) and not (b == 22 and s == 14))
ROT = dict(a_play_mode="Mono", a_portamento=10, a_osc_1_shape=0, a_osc_1_unison_voices="3 voices", a_osc_1_unison_detune=12, a_osc_1_retrigger=True, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_width_1=30, a_osc_2_mute=False, a_osc_2_volume=-2, a_osc_2_retrigger=True, a_filter_configuration="Serial 1", a_filter_1_type="LP OB-Xd 24 dB", a_filter_1_cutoff=330, a_filter_1_resonance=46, a_filter_1_feg_mod_amount=50,
           a_filter_eg_attack=2, a_filter_eg_decay=95, a_filter_eg_sustain=18, a_filter_eg_release=40, a_waveshaper_type="OJD", a_waveshaper_drive=13, a_amp_eg_attack=1, a_amp_eg_decay=260, a_amp_eg_sustain=72, a_amp_eg_release=12, a_velocity_vca_gain=-8)


def rhythm(D):
    for b, k in KIND.items():
        end = {-.5: 8, 32: 8, 23: 12}.get(b, 16); hot = b >= 0; cut = lambda p: "".join(c if i < end else "." for i, c in enumerate(p.replace(" ", "")))
        ks = {-.5: (0,), 23: (0, 2, 4, 6, 8, 10), 22: (0, 4, 8, 12, 14)}.get(b, tuple(range(0, end, 4))); club(D, b, ks, 1., 47, dec=.09, g=2.5, click=.65)
        if k == "bells":                                                          # the groove turns: hips instead of feet, the kick stays
            for st, v in ((3, .8), (6, 1.), (11, .8), (14, 1.)): smack(D, b, [st], v, .8, .55, 0., .4, .45); D.add("davul", davul(.95, D.k("dv"), 3., .6), D.t(b, st), v * .8, -.2)
            davuls(D, b, "9..8 ..8. 9..8 ..8.", "davul", 1., .1); hits(D, b, "5364 5364 5364 5365", "sleigh" if False else "maraca", "shk", 1., -.4); hits(D, b, "..6. .6.. ..6. .6.7", "dar_t", "dar", 1., .35)
        else:
            if k in ("C1", "C2"):                                                 # the hips again: the riff's wounds (3, 11) and the bells' answers (6, 14) are hit
                for st, v in ((3, .95), (6, 1.), (11, .95), (14, 1.)):
                    D.add("davul", davul(.95, D.k("dv"), 3., .6), D.t(b, st), v * (.6 if k == "C1" else .8), -.2)
                    if k == "C1" or st in (6, 14): smack(D, b, [st], v * (1. if k == "C1" else .75), .40, .75, 0., .7, .5)
                if k == "C2": bigclap(D, b, (4, 12), 1., .8, .6)                    # the last four bars have both grooves at once
            elif k != "toll" and b != 23: bigclap(D, b, [s for s in (4, 12) if s < end], 1., .8, .75 if hot else .4)
            if b == 23: [smack(D, b, [s], .8, .8, .7) for s in (4, 8, 10)]
            davuls(D, b, cut("9... ..7. ..8. .7.." if int(b) % 2 == 0 else "9... ..7. ..8. 7.86"), "davul", 1., -.15)                       # the big two-headed drum
            hits(D, b, cut("..7. .5.8 ..7. .5.6" if int(b) % 2 == 0 else "..7. .5.8 .57. 8.77"), "dar_t", "dar", 1., .35); hits(D, b, cut("...5 ..6. ...5 ..6."), "dar_k", "dar", .9, .2)
            hits(D, b, cut("7464 7465 7464 7466" if hot else "6353 6353 6353 6353"), "tabor", "tabor", 1., .1, hum=.002); hits(D, b, cut("..8. ..8. ..8. ..8."), "tamb2", "tamb", 1., .45)
        hat909(D, b, cut("..9. ..9. ..9. ..9."), 1. if hot else .7, .06, -.1); tick909(D, b, cut("5.35 5.35 5.35 5.35"), 1. if hot else .8)
        if k in ("C1", "C2"): hits(D, b, "7.5. 7.5. 7.5. 7.5.", "ride", "ride", 1., -.35)
    for b, v in ((0, 1.), (4, .5), (8, .8), (12, .7), (16, .9), (20, .5), (24, 1.), (28, .7), (32, .9)): D.add("crash", S.drum("crash", .95) * 10, D.t(b), v, -.1); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), v)
    for b, st0, n in ((-.5, 2, 12), (7, 12, 8), (15, 12, 8), (19, 12, 8)):
        for i in range(n): D.add("roll", S.drum("tabor", .45 + .5 * i / n) * 10, D.t(b, st0 + i * .5) + D.hum(.0012), .6 + .6 * i / n, .1)
    for b, L in ((3, ((13, .9, 3), (14, .8, 1), (15, .9, 0))), (11, ((12, .8, 4), (13, .8, 2), (15, .9, 0))), (27, ((13, .9, 3), (14, .8, 1), (15, .9, 0)))):
        for st, v, q in L: D.add("davul", davul(v, D.k("dv"), q + 1.), D.t(b, st), 1., .3 if q else -.2)
    for b, d, v in ((0, .40, .7),): D.add("rise", swell(d, int(b) + 3), D.t(b) - d - .004, v)
    L = basslines(D, BASS); subline(D, L, bal=.55, g=1.7, dec=1.1, punch_=9, harm=.25); synthbass(D, "v2_rot", ROT, L, bend=bends(L), vel=lambda v: .5 + .5 * v)
    return D


def answer(D, b, st, a="Db6", z="C6", v=1.):
    for i, (s, n) in enumerate(((st, a), (st + 1, z))): D.add("bell", bell(nn(n), v * (1., .92)[i], .30 if i == 0 else .48, D.k("be")), D.t(b, s), 1., (-.35, .35)[i]); D.note("bell", b, s, 1 if i == 0 else 2, nn(n), v)


def song():
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60, D.echo = 1.35, .75; rhythm(D); lead = {}
    for b, k in KIND.items():
        if k in ("in", "A1", "A2", "iv", "C1", "C2"):
            i = {"in": int(b + 2.5), "A1": b, "A2": b, "iv": b - 12, "C1": b - 24, "C2": b - 24}[k]; u = 5 if k == "iv" else 0; lead[b] = W(R[i], u)
            if i % 2 == 0: [answer(D, b, st, NAME_(85 + u), NAME_(84 + u), v) for st, v in ((6, 1.), (14, .9))]
    # the wedge: the wound opens a semitone every half bar, the bells repeat what it says
    for i, x in enumerate(WEDGE): b, st = 20 + i // 2, 8 * (i % 2); lead[b] = lead.get(b, "") + (" | " if b in lead else "") + f"{st} 1 F4 1. | {st + 1} 2 F4 .85 | {st + 3} 2 {x} 1. | {st + 5} 1 F4 .85"; answer(D, b, st + 6, NAME_(nn(x) + 12), NAME_(nn(x) + 12), .8 + .04 * i)
    q = segs(D, lead, 0, "lead", 1.); p = segs(D, {b: P[b - 16] for b in range(16, 20)}, 0, "lead", 1.); drop = D.t(0) - .01; at_ = lambda t, a, z: D.t(a) - .01 <= t < D.t(z) - .01
    for y, t in pipe(q + p, bag=.75, bite=.6): D.add("pipe", y, t - .005, 1. if t > drop else .9, -.15)
    for y, t in pipe([(t, d, m + 12, v, f) for t, d, m, v, f in q + p if t > drop and not at_(t, 20, 22)], idx=1, bag=.35): D.add("pipehi", y, t - .003, 1., .25)
    for y, t in pipe([(t, d, m - 5, v, f) for t, d, m, v, f in q + p if at_(t, 12, 16) or at_(t, 18, 20)], idx=2, bag=.5): D.add("pipe2", y, t, 1., .4)       # parallel fourths below
    # the hurdy-gurdy: a wheel that never stops, a bridge that barks on the accents. It plays the riff with the pipes, two octaves at once, and holds chords in the bells' section
    for b in range(32):
        for i, (st, ch) in enumerate(PLAN[b]):                                    # one turn of the wheel per chord
            en = PLAN[b][i + 1][0] if i + 1 < len(PLAN[b]) else 16; t0, t1 = D.t(b, st), D.t(b, en); g = [z for z in q + p if t0 - .02 <= z[0] < t1 - .02]; c = [nn(x) for x in CH[ch].split()]
            g = [(t, (g[k + 1][0] if k + 1 < len(g) else t1) - t, m, v, f) for k, (t, d, m, v, f) in enumerate(g)]
            for u in (0, -12): gurdy(D, "gurdy", t0, (t1 - t0) * .995, [(t, d, m + u, v, f) for t, d, m, v, f in g] or [(t0, (t1 - t0) * .99, c[1] + 12 + u, .8, [])], [(t, 1. if v > .95 else .6) for t, d, m, v, f in g] or [(D.t(b, k), 1.) for k in (2, 5, 7, 10, 13, 15) if st <= k < en], f_dr=c[:2] if u == 0 else None, buzz=.6 if u == 0 else .3, dr=.25)
    for a, z, u in ((0, 9, 0), (10, 11, 0), (12, 16, 5), (16, 17, 0), (19.5, 23.75, 0), (24, 32.4, 0)): drone(D, "drone", D.t(a), D.t(z) - D.t(a) - .03, [nn("F3") + u, nn("C4") + u], .7)
    # change ringing: one bell every three 16ths
    for b, row in HUNT.items():
        for i, n in enumerate(row.split()): D.add("bell", bell(nn(n), 1.15 if i == 0 else 1., .50, D.k("be")), D.t(b, ROW[i]), 1., (-.5, .5, -.2, .3, 0.)[i]); D.add("bell", bell(nn(n) - 12, .5 if b < 10 else .8, .5, 1, 0.), D.t(b, ROW[i])); D.note("bell", b, ROW[i], 2, nn(n), 1.); D.add("harp", dulcimer(nn(n) - (12 if b > 9 else 0), .25, 1., i), D.t(b, ROW[i]), 1., .2)
    for i, (st, n) in enumerate(((0, "F5"), (3, "F5"), (6, "Gb5"))): D.add("bell", bell(nn(n), 1.2, .6, i), D.t(-.5, st), 1., 0.); D.add("bell", bell(nn(n) - 12, .8, .7, i, 0.), D.t(-.5, st)); D.note("bell", -.5, st, 3, nn(n), 1.)
    # in the last eight bars the bells know the tune too; in the procession they walk with it
    for b in range(24, 32):
        for st, l, m, v, fl in line(lead[b]):
            if b % 2 and st in (3, 6, 8) or st in (3, 11): D.add("bell", bell(m + 12, .5, .30, D.k("be")), D.t(b, st), 1., .2)
    for b in range(16, 20):
        for st, l, m, v, fl in line(P[b - 16]):
            if l >= 3 and st in (0, 6, 12, 8): D.add("bell", bell(m + 12, .8, .6, D.k("be")), D.t(b, st), 1., -.2)
    low = segs(D, {24: "0 8 C4 | 8 8 Ab3", 26: "0 8 C4 | 8 8 Ab3", 28: "0 8 C4 | 8 8 Ab3", 30: "0 8 C4 | 8 8 Ab3", **{b: " | ".join(x for x in W(R[b - 24], -12).split(" | ")[2:]) for b in (25, 27, 29, 31)}}, 0, "low", .95)
    for bk, g, pn, i in (("tbn_s", 1., -.35, 0), ("tbn", .8, .35, 1), ("kc_su", .7, 0., 2)):
        for y, t in sing(low, bk, glide=.05, idx=i, bite="kc_st" if bk == "kc_su" else None): D.add("brass", y, t - .008, g, pn)
    for y, t in pipe([(D.t(32), .42, nn("F4"), 1., [])]) + pipe([(D.t(32), .42, nn("F5"), .8, [])]): D.add("pipe", y, t, 1.)
    D.note("lead", 32, 0, 4, nn("F4"), 1.); answer(D, 32, 6)
    D.add("bell", bell(nn("F5"), 1.2, .6, 3), D.t(32)); D.add("bell", bell(nn("F4"), .8, .7, 3, 0.), D.t(32))
    for b, st, w, kk in ((-2.5, 0, "HOOK: bagpipe riff, bells answer, lean band for the narrator", 3), (-1.5, 3, "the wound opens to the tritone", 2), (-.5, 0, "three strokes of a bell", 3), (0, 0, "DROP: rolling bass, the whole riff", 3), (3, 3, "wider: D flat", 2), (5, 3, "wider: E flat", 2), (7, 3, "the octave", 2), (8, 0, "FIVE BELLS, the groove turns", 3), (12, 0, "the riff on B flat, in parallel fourths", 3), (16, 0, "PROCESSION: a second tune for the pipes", 3), (20, 0, "THE WEDGE: a semitone wider every half bar", 3), (23, 12, "everything stops, two bells", 3), (24, 0, "SECOND DROP: the riff on the turned groove, bells play along", 3), (28, 0, "again, up to the octave", 2), (32, 0, "all on F, two bells, back to the start", 3)): D.mark(b, st, w, kk)
    return D


INTRO = dict(kick=-1., sub=-1.5, synb=-3.5, pipe=-3., bell=-2., hat=-1.5, ohat=-1.5, clap=-1.5, davul=-2., dar=-2., tabor=-1.5)
T = dict(kick=-11.7, sub=-14.6, synb=-16.4, clap=-17.8, snare=-22.5, davul=-21., dar=-25., tabor=-25., shk=-28., tamb=-28., roll=-23.5, ohat=-24.5, hat=-28.5, ride=-28., crash=-26., boom=-23., rise=-26.,
         pipe=-16.2, pipehi=-22.5, pipe2=-22.5, gurdy=-18.5, drone=-22.5, bell=-18.8, harp=-24., brass=-21.)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=300, pump=.8, hold=.03, rel=.06), synb=dict(hp=95, mono=1, pump=.6, hold=.02, rel=.05, eq=[("peak", 900, .9, 2.)], lp=6000), clap=dict(soft=-4, room=.26, hp=380), snare=dict(soft=-3, room=.22), davul=dict(hp=60, soft=-3, punch=3, room=.22, pump=.3), dar=dict(hp=200, room=.15), tabor=dict(hp=200, room=.1), shk=dict(hp=2500, lp=11000), tamb=dict(hp=3500, lp=11000), roll=dict(hp=170, room=.18), ohat=dict(hp=4200, lp=11500, soft=-6, pump=.25), hat=dict(hp=5500, lp=12000, soft=-5), ride=dict(hp=2500, lp=10500), crash=dict(hp=350, lp=10000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=700, lp=9000),
          pipe=dict(hp=220, room=.22, plate=.16, soft=-4, eq=[("peak", 3200, 1., -2.5), ("peak", 800, .8, 1.5)]), pipehi=dict(hp=450, lp=9000, room=.2, plate=.2, eq=[("peak", 3200, 1., -3.)]), pipe2=dict(hp=220, room=.2, plate=.18, eq=[("peak", 3200, 1., -2.5)]), gurdy=dict(hp=170, lp=7000, pump=.35, room=.10, soft=-4, eq=[("peak", 1400, .9, 2.)]), drone=dict(hp=150, lp=4500, pump=.6, room=.1), bell=dict(hp=350, lp=10500, soft=-4, room=.12, plate=.16, echo=.10), harp=dict(hp=400, plate=.15), brass=dict(hp=120, room=.2, plate=.12, pump=.3, eq=[("peak", 1500, .9, 2.)]))
TONE = house(-3., 1.5); LUFS, CEIL = -12.5, -2.0
RIDES = dict(pipe=[(16, 1.), (20, .5), (24, 1.)], brass=[(24, -2.)], drone=[(24, -1.5)])                                                  # the tune stays the loudest thing when the others join
LEADS = ["pipe", "pipehi", "pipe2", "gurdy", "bell"]
