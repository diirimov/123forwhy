"""V3 - THE GREAT IMITATOR. 136 BPM, A minor with a raised fourth and seventh (the Hungarian scale), straight 16ths. 34 beats = exactly 15 s.

Doctors called syphilis the great imitator, because it copies every other disease. So the tune is a game of copying.
    fiddle   E A - . G# F E D# .        an elastic bass copies it, two octaves down, bending every note
    fiddle   E C - . B G# - A -         copied again
Each time the copy hides in another body: bass, cimbalom, clarinet, glass. In bar 5 the copy speaks first, in the wrong key. In bars 7-8 the copy no longer waits for its
turn: call and answer sound together (they were written to fit in thirds), until nobody can say who was first. The bass has the last word.
The dance is a csardas friss: root and fifth in the bass, chords on the offbeat, heels, and hands on boots."""
from syph import *
BPM, SW, UP, LUFS, CEIL, LOOP = 136, .5, .75, -12.5, -2.0, False
NAME = "SYPHILIS_V3_GREAT_IMITATOR"; LENGTH = 15.
C1 = "0 .9 E5 1. | 1 1.9 A5 1. m | 3 .9 G#5 .9 | 4 .9 F5 1. | 5 .9 E5 .85 | 6 1.7 D#5 1."
C2 = "0 .9 E5 1. | 1 1.9 C6 1. m | 3 .9 B5 .9 | 4 1.7 G#5 1. | 6 1.7 A5 1."
W1 = "0 .9 G#5 1. | 1 1.9 C6 1. m | 3 .9 B5 .9 | 4 .9 G#5 1. | 5 .9 F5 .85 | 6 1.7 C5 1."            # the copy, in F minor
W2 = "0 .9 D5 1. | 1 1.9 B5 1. m | 3 .9 G#5 .9 | 4 1.7 E5 1. | 6 1.7 F5 1."            # the copy, on a diminished chord
RUN = "8 .9 C6 1. | 9 .9 B5 .85 | 10 .9 A5 .95 | 11 .9 G#5 .85 | 12 .9 F5 1. | 13 .9 E5 .85 | 14 .9 D5 1. | 15 .9 B4 .95"


def sh(tx, by): return " | ".join(" ".join([str(float(q.split()[0]) + by)] + q.split()[1:]) for q in tx.split("|"))


CALL = {0: C1, 1: C2, 2: C1, 3: C2, 4: sh(C1, 8), 5: C2, 6: C1 + " | " + sh(C2, 8), 7: C1 + " | " + RUN}
COPY = {0: ("bass", sh(C1, 8)), 1: ("bass", sh(C2, 8)), 2: ("bass", sh(C1, 8)), 3: ("bass", sh(C2, 8)), 4: ("cimb", W1), 5: ("clar", sh(W2, 8)), 6: ("all", sh(C1, 8)), 7: ("all", C2)}
CH = {"Am": "C4 E4 A4", "Fm": "C4 F4 G#4", "F": "C4 F4 A4", "E7": "B3 E4 G#4", "E7b9": "D4 F4 G#4", "D#d": "C4 F#4 A4"}
PLAN = {0: [(0, "Am"), (6, "D#d"), (8, "Am"), (14, "D#d")], 1: [(0, "Am")], 2: [(0, "Am"), (6, "D#d"), (8, "Am"), (14, "D#d")], 3: [(0, "Am")], 4: [(0, "Fm"), (8, "Am"), (14, "D#d")], 5: [(0, "Am"), (8, "E7b9")], 6: [(0, "Am"), (6, "D#d"), (8, "Am"), (14, "D#d")], 7: [(0, "Am"), (6, "D#d"), (8, "F"), (12, "E7b9")]}
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
chord = lambda b, st: [nn(x) for x in CH[at(b, st)].split()]
PUMP = {2: "0 1.4 A1 1. | 2 1.7 A1 1. | 6 1.7 F#1 1.", 3: "0 1.4 A1 1. | 2 1.7 A1 1. | 6 1.7 A1 1. >E1", 4: "0 1.4 F1 1. | 2 1.7 F1 1. | 6 1.7 C2 1. | 10 1.7 A1 1. | 14 .9 F#1 1. | 15 .9 F#2 .85", 5: "0 1.4 A1 .9 | 2 1.7 A1 1. | 6 1.7 E1 1. | 8 1.4 E1 .9 | 10 1.7 E1 1.", 6: "0 1.4 A1 1. | 2 1.7 A1 1. >A2 | 6 1.7 F#1 1. >F#2 | 10 1.7 A1 1. >A2 | 14 1.7 F#1 1. >F#2", 7: "8 1.7 F1 1. | 10 1.7 F2 .95 | 12 1.7 E1 1. | 14 1.7 E2 1. >E1", 8: "0 1.4 A1 1."}
low = lambda tx, o=-36: " | ".join(f"{s} {l} {m + o} {v} {' '.join(fl)}" for s, l, m, v, fl in line(tx))
FULL = (2, 3, 4, 5, 6, 7)
ELASTIC = dict(a_play_mode="Mono", a_portamento=34, a_osc_1_shape=0, a_osc_1_unison_voices="2 voices", a_osc_1_unison_detune=7, a_osc_1_retrigger=True, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_width_1=48, a_osc_2_mute=False, a_osc_2_volume=-1, a_osc_2_retrigger=True, a_filter_configuration="Serial 1", a_filter_1_type="LP OB-Xd 24 dB", a_filter_1_cutoff=280, a_filter_1_resonance=56, a_filter_1_feg_mod_amount=46,
               a_filter_eg_attack=16, a_filter_eg_decay=180, a_filter_eg_sustain=18, a_filter_eg_release=60, a_waveshaper_type="OJD", a_waveshaper_drive=7, a_amp_eg_attack=1, a_amp_eg_decay=420, a_amp_eg_sustain=65, a_amp_eg_release=24, a_velocity_vca_gain=-8)
STACK = dict(a_play_mode="Mono", a_portamento=12, a_osc_1_shape=0, a_osc_1_unison_voices="7 voices", a_osc_1_unison_detune=18, a_osc_2_type="Classic", a_osc_2_shape=0, a_osc_2_octave=-1., a_osc_2_unison_voices="3 voices", a_osc_2_unison_detune=10, a_osc_2_mute=False, a_osc_2_volume=-2, a_filter_configuration="Serial 1", a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=700, a_filter_1_resonance=22, a_filter_1_feg_mod_amount=38,
             a_filter_eg_decay=140, a_filter_eg_sustain=22, a_filter_eg_release=50, a_waveshaper_type="Medium", a_waveshaper_drive=6, a_amp_eg_attack=1, a_amp_eg_decay=300, a_amp_eg_sustain=52, a_amp_eg_release=35, a_velocity_vca_gain=-8)


def rhythm(D):
    KK = dict(f1=54, f0=260, tp=.018, hold=.05, dec=.085, length=.32, g=2.2, click=.55, body=.15, real=.4)
    for b in range(8):
        full = b in FULL; stop = {1: 14, 5: 13}.get(b, 16); cut = lambda p: "".join(c if i < stop else "." for i, c in enumerate(p.replace(" ", "")))
        thump(D, b, [s for s in (0, 4, 8, 12) if s < stop], 1., **KK)
        smack(D, b, [s for s in (4, 12) if s < stop], 1., .85 if full else 0, 1. if full else .8, rim_=1)
        # boots: heel on the beat, hands on leather between
        hits(D, b, cut("8... ..7. 8... ..7."), "stomp2", "boots", 1., 0.); hits(D, b, cut("..67 ..8. .67. ..86" if b % 2 == 0 else "..67 ..8. .67. 6787") if full else cut("..6. ..7. ..6. ..77"), "boot", "slaps", 1., -.35); hits(D, b, cut(".4.. .5.. .4.. .5..") if full else "", "heel", "slaps", .8, .35)
        if full: hats(D, b, cut("7475 7475 7475 7475"), "hh_c", "hat", -.2); hats(D, b, cut("..9. ..9. ..9. ..9."), "hh_o", "ohat", .2, .11); hits(D, b, cut("..8. ..8. ..8. ..87"), "tamb", "tamb", 1., .45); hits(D, b, cut("...4 .44. ...4 .445"), "sn_g", "ghosts", 1., .08)
        else: hats(D, b, cut("..6. ..6. ..6. ..6."), "hh_c", "hat", -.2)
        if b in (4, 5, 6, 7): hits(D, b, cut("7..6 ..7. 7..6 ..7."), "dar_d", "dar", 1., -.15); hits(D, b, cut(".45. 5..5 .45. 5.55"), "dar_k", "dar", .7, .3)
    thump(D, 6, [15], .8, **KK); thump(D, 7, [14], .9, **KK)
    for b, v in ((2, 1.), (4, .6), (6, .9), (8, 1.)): D.add("crash", S.drum("crash" if b % 4 else "piatti", .99) * 10, D.t(b), v, .1); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), v)
    for i, (b, st, n, v, q) in enumerate(((1, 14, "tom_h", .9, 2), (1, 14.5, "tom_h", .8, 2), (1, 15, "tom_l", 1., 0), (1, 15.5, "tom_l", .9, -1), (5, 13, "tom_h", .8, 3), (5, 14, "tom_h", .9, 1), (5, 15, "tom_l", 1., -1), (7, 13, "tom_h", .8, 2), (7, 14, "tom_l", 1., 0), (7, 15, "tom_l", .9, -2))): D.add("tom", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., .3 if n == "tom_h" else -.3)
    for st, v in ((12.99, .5), (14, .8), (15, 1.)): D.add("snare", S.drum("sn_rim", v) * 10, D.t(5, st), v * .8)
    D.add("rise", swell(.36, 23), D.t(2) - .365); D.add("rise", swell(.40, 24), D.t(6) - .405, .8)
    hits(D, 0, "", "boot", "slaps"); [D.add("slaps", S.drum(n, .99) * 10, D.t(0, st), g, p) for n, st, g, p in (("stomp2", -3, 1.4, 0.), ("boot", -2, .9, -.4), ("boot", -1, 1., .4), ("clap_1", -1, .7, 0.))]       # heel, hand, hand
    # the bass: root and fifth between the kicks, and when it is its turn, the copy
    B = {b: PUMP.get(b, "") for b in range(9)}; M = {}
    for b, (who, tx) in COPY.items():
        if who == "bass": M[b] = " | ".join("%g %g %s %g" % (s, l, NM(m - 36), v) for s, l, m, v, fl in line(tx))
    M[7] = " | ".join("%g %g %s %g" % (s, l, NM(m - 36), v) for s, l, m, v, fl in line(C1))
    L1 = basslines(D, B); L2 = basslines(D, M, .97, 0., "copybass"); LAST = [(D.t(8, st), D.d(8, st, l), nn(m), None, 1.) for st, l, m in ((2, .9, "E2"), (3, 1.1, "A1"))]; L2 += LAST; [D.note("copybass", 8, st, l, nn(m), 1.) for st, l, m in ((2, .9, "E2"), (3, 1.1, "A1"))]       # the copy has the last word
    deep = [(t, d, m - 12 if D.t(2) - .01 < t < D.t(4) - .01 else m, to, v) for t, d, m, to, v in L2]                       # in the drop its floor is an octave deeper than its voice
    L = sorted(L1 + deep, key=lambda z: z[0]); subline(D, L, bal=.55, g=1.6, dec=1., punch_=12, harm=.28)
    wob = sorted(bends(L1, wob=2.4, rate=8.) + [q for q in bends(L2, wob=1.3, rate=10.) if q[0] > 0], key=lambda z: z[0]); synthbass(D, "v3_elastic", ELASTIC, L1, "synb", bend=bends(L1, wob=2.4, rate=8.)); synthbass(D, "v3_copy", {**ELASTIC, "a_filter_1_cutoff": 420, "a_filter_1_feg_mod_amount": 50}, L2, "copy", bend=bends(L2, wob=1.3, rate=10.)); synthbass(D, "v3_copy8", {**STACK, "a_portamento": 30}, [(t, d, m + 12, to, v) for t, d, m, to, v in L2], "copy8", bend=bends(L2, wob=1.3, rate=10.))
    thump(D, 8, [0], 1.05, **{**KK, "dec": .16, "length": .5}); smack(D, 8, [0], 1., rim_=1); hits(D, 8, "9", "stomp2", "boots", 1.)
    return D


NM = lambda m: "C C# D D# E F F# G G# A A# B".split()[m % 12] + str(m // 12 - 1)


def dance(D):
    P = []
    for b, tx in CALL.items():
        big = b in FULL; sg = [(D.t(b, st) + D.hum(.0012), D.d(b, st, l), m, v, fl) for st, l, m, v, fl in line(tx)]
        for st, l, m, v, fl in line(tx): D.note("lead", b, st, l, m, v)
        for y, t in fiddle(sg, b * 7): D.add("fid", y, t - .012, 1., .05)
        for y, t in fiddle([(t, d, m, v, [f for f in fl if f != "m"]) for t, d, m, v, fl in sg], b * 7 + 3, zone=3.): D.add("fid", y, t - .004, .55, -.45)
        if big:
            for t, d, m, v, fl in sg: D.add("vns", vsec(m, d * .72, v, D.k("vs")), t - .008); D.add("vas", vsec(m - 12, d * .72, v, D.k("va"), "va", solo=0.), t - .006)
            P += [(t, d * .9, m, None, v) for t, d, m, v, fl in sg]
        if b in (6, 7):
            for t, d, m, v, fl in sg: D.add("top", vsec(m + 12, d * .7, v, D.k("tp"), body=.8), t - .008)
    synthbass(D, "v3_stack", STACK, sorted(P), "stack", br=2)
    # the pick-up: four notes of the scale, and we are in Hungary
    for i, m in enumerate(("A4", "B4", "C5", "D#5")): t = D.t(0, -3 + i * .75); D.add("fid", fiddle([(t, D.beat / 4 * .75, nn(m), .9 + .03 * i, [])], i)[0][0], t - (.0 if i == 0 else .01), 1., .05); D.add("cimb", cimbalom(nn(m), .2, .9), t, 1., -.2); D.add("vns", vsec(nn(m), .1, .9, i), t - .008 * (i > 0)); D.note("lead", 0, -3 + i * .75, .75, nn(m), .9)
    for i, m in enumerate("G#5 A5 B5 C6 D#6".split()): D.add("fid", fiddle([(D.t(1, 14) + i * .040, .05, nn(m), .85 + .04 * i, [])], i + 40)[0][0], D.t(1, 14.2) + i * D.beat / 4 * .36, 1., .05)
    # the copies in disguise
    def disguise(b, tx, who, g=1.):
        for i, (st, l, m, v, fl) in enumerate(line(tx)):
            t, d = D.t(b, st), D.d(b, st, l); D.note("copy_" + who, b, st, l, m, v)
            if who in ("cimb", "all"):
                D.add("cimb", cimbalom(m, max(d, .22), v, i), t, g, -.25); D.add("cimb", cimbalom(m + 12, max(d, .2), v * .6, i), t + .003, g * .7, -.35)
                if "m" in fl: [D.add("cimb", cimbalom(m + (0, 2)[j % 2], .09, .75, i), t + .055 * (j + 1), g * .7, -.25) for j in range(3)]
            if who == "cimb": D.add("glass", crystal(m + 12, v, i, .22), t, 1., .4)
            if who in ("clar", "all"):
                sink = [(0, 0), (d * .45, 0), (d + .1, -2.5)] if b == 5 and i == 4 else None
                for q, dt, p, w in ((m - 12, 0, .3, 1.), (m - 12, .06, -.15, .5)): D.add("clar", play("clar_st", q + dt, max(d, .14), 1., i + (dt > 0), .12, sink, zone=0 if not dt else 3, tilt=False) * 7 * v, t - .01 + dt * .1, g * w, p)     # low clarinets, where they sound like nobody else
                if l > 1.5: D.add("clar", play("clar", m - 12, d, 1., i, .10, sink, .06, .03, tilt=False) * 7 * v, t - .01, g * .5, .3)
                if who == "clar": D.add("clar", play("bsn_st", m - 12, max(d, .14), v, i, .10, tilt=False) * 7, t - .008, .35, -.3); D.add("pz", pizz(m, .3, v, i), t, 1.)
            if who == "all": D.add("pz", pizz(m, .3, v, i), t, .8)
    disguise(4, COPY[4][1], "cimb"); disguise(5, COPY[5][1], "clar"); disguise(6, COPY[6][1], "all"); disguise(7, COPY[7][1], "all")
    # the kontra: chords on every offbeat, violas digging, cimbalom above
    for b in range(8):
        for st in (2, 6, 10, 14):
            if b == 1 and st == 14 or b == 5 and st == 14: continue
            c = chord(b, st)
            if b in FULL:
                D.add("kontra", chug([c[0], c[2]], .18, 1., D.k("ko")), D.t(b, st) - .008); [D.add("cimc", cimbalom(m, .16, .9), D.t(b, st) + .004 * i, .7, .3) for i, m in enumerate(c)]
                if b != 7 or st < 8: [D.add("cimc", cimbalom(c[(st // 2 + i) % 3] + 12, .12, .55), D.t(b, st + 1), .6, .35) for i in (0,)]
            else: [D.add("pz", pizz(m, .25, .7, st + i, solo=0.), D.t(b, st) + .004 * i, .55, (-.4, 0, .4)[i]) for i, m in enumerate(c)]
    for b, st, l, a in ((2, 0, 1.6, "A2 E3 A3"), (3, 14, 1.6, "E3 A3"), (4, 0, 2.2, "F2 C3 G#3"), (5, 8, 2.2, "E2 D3 G#3"), (6, 0, 1.6, "A2 E3 A3"), (7, 8, 1.6, "F2 C3 A3"), (7, 12, 1.6, "E2 D3 G#3"), (8, 0, 2., "A2 E3 A3")): section(D, "brass", ["tbn", "horn_st", "tbn"], b, st, l, [nn(x) for x in a.split()], 1., .5, 0, "brass", .5)
    # last chord, and the copy has the last word
    for q, bk in (("A5", "vn"), ("E5", "vn"), ("A4", "va")): D.add("vns" if bk == "vn" else "vas", vsec(nn(q), .3, 1., 3, bk), D.t(8) - .008)
    D.add("top", vsec(nn("A6"), .3, 1., 2), D.t(8) - .008); [D.add("cimb", cimbalom(nn(q), .5, 1.), D.t(8) + .008 * i, .8, -.2) for i, q in enumerate(("A3", "E4", "A4", "C5", "E5", "A5"))]; D.note("lead", 8, 0, 2, nn("A5"), 1.); D.add("kontra", chug([45, 52], .2, 1., 3), D.t(8) - .008)
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.2; D.echo = .75; rhythm(D)
    if only != "db": dance(D)
    for b, st, w, k in ((0, 0, "CALL: fiddle", 2), (0, 8, "COPY: elastic bass", 3), (1, 8, "COPY again", 2), (1, 14, "fiddle runs up", 2), (2, 0, "DROP / title", 3), (2, 8, "the bass copies, full size", 3), (4, 0, "the copy speaks first: a cimbalom, in the wrong key", 3), (4, 8, "the fiddle insists", 2), (5, 8, "the copy hides in a clarinet; it sinks", 3), (6, 8, "call and copy at the same time", 3), (7, 8, "everyone runs down", 2), (8, 0, "final hit", 3), (8, 2, "the bass copies the last two notes", 2)): D.mark(b, st, w, k)
    return D


TONE = house(-5., 1.5)
PARTS = [("lead", "fid"), ("copybass", "copy")]
LEADS = ["fid", "vns", "vas", "top", "stack"]
INTRO = dict(kick=-1.2, sub=-1.5, fid=-2., copy=-2., copy8=-2., clap=-2., slaps=-1., pz=-2., cimb=-2.)
RIDES = dict(cimb=[(0, 0), (4, 2.5), (6, 0)], clar=[(0, 0), (5, 2.5), (6, -1.)], pz=[(0, 0), (4, 2.), (6, 0)], glass=[(0, 0), (4, 2.), (6, 0)], dar=[(0, 0), (4, 1.5), (6, 0)], fid=[(0, 0), (6, 1.)], stack=[(0, 1.5), (4, 0)], vns=[(0, 1.), (4, 0)], kontra=[(0, 1.), (4, 0)])
T = dict(kick=-13., sub=-14.2, synb=-17.4, copy=-16.8, copy8=-23, snare=-19.5, clap=-19, ghosts=-28, boots=-25.5, slaps=-21.8, hat=-27.5, ohat=-24, tamb=-26, dar=-23, crash=-26, boom=-22, tom=-22, rise=-27,
         fid=-16.6, vns=-18.2, vas=-22.5, top=-22.5, stack=-21.5, cimb=-19.5, clar=-19.5, glass=-25, pz=-23, kontra=-22, cimc=-24, brass=-23)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.65, hold=.02, rel=.06), synb=dict(hp=95, mono=1, pump=.5, hold=.02, rel=.06, eq=[("peak", 900, .9, 2.5)]), copy=dict(hp=90, wide=.2, pump=.3, hold=.015, rel=.05, eq=[("peak", 1000, .8, 3.)], plate=.03), copy8=dict(hp=200, lp=6000, wide=.5, pump=.2, plate=.08), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.28, hp=380), ghosts=dict(hp=250, room=.12), boots=dict(hp=60, room=.12, pump=.2), slaps=dict(hp=200, room=.18, punch=2), hat=dict(hp=5000, lp=11500, soft=-5), ohat=dict(hp=3800, lp=11000, soft=-6, pump=.4), tamb=dict(hp=3000, lp=11500), dar=dict(hp=80, room=.12, punch=2), crash=dict(hp=350, lp=10000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), tom=dict(soft=-2, room=.25, punch=3), rise=dict(hp=700, lp=9000),
          fid=dict(hp=230, room=.30, plate=.20, echo=.04, eq=[("peak", 3300, .8, -3.)]), vns=dict(hp=230, soft=-3, punch=2., room=.24, plate=.14, eq=[("peak", 3300, .8, -3.)]), vas=dict(hp=160, room=.2, plate=.06), top=dict(hp=500, lp=10000, room=.2, plate=.16), stack=dict(hp=180, lp=6000, pump=.3, wide=.5, plate=.06), cimb=dict(hp=200, room=.16, plate=.12, soft=-5, punch=1.5), clar=dict(hp=130, room=.18, plate=.14), glass=dict(hp=1000, lp=11000, plate=.18, echo=.14), pz=dict(hp=200, room=.2, plate=.06), kontra=dict(hp=130, room=.16, pump=.25, punch=2), cimc=dict(hp=300, room=.14, pump=.2), brass=dict(hp=90, room=.18, pump=.25, eq=[("peak", 1500, .9, 2.)]))
