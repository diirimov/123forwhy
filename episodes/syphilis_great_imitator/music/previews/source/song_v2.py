"""V2 - FORBIDDEN DESIRE. 132 BPM, B minor, swung 16ths. 33 beats = exactly 15 s.

THE FLOOR. The habanera, the scandal of 19th-century ballrooms (long, short, long, long: steps 0 3 4 6), is the grandmother of every reggaeton beat. Here it is given back its
hips: four kicks, rims on 3 6 11 14, and a bass that bounces between them and slides into every bar from below.
THE TUNE. Plucked strings beckon with one finger:   B . . F# . . G F# . . D . C# - - -    and the second time it goes wrong by a semitone:   B . . F# . . G F# . . D C . . A# .  (B)
C sharp the first time, C natural the second: the same smile, one shade paler.
THE HAND. In every gap a cello, deep on its string, slides up a sixth. In bars 5-6 it steps forward and sings, and a cello answers: two people, very close. Drops of mercury (the only medicine of the century) fall between the beats."""
from syph import *
BPM, SW, UP, LUFS, CEIL, LOOP = 132, .57, .5, -12.5, -2.0, False
NAME = "SYPHILIS_V2_FORBIDDEN_DESIRE"; LENGTH = 15.
ASK = "0 1.6 B4 1. | 3 1.4 F#5 1. | 6 .9 G5 .95 | 7 1.6 F#5 .95 | 10 1.6 D5 .92 | 12 3 C#5 1."
PALE = "0 1.6 B4 1. | 3 1.4 F#5 1. | 6 .9 G5 .95 | 7 1.6 F#5 .95 | 10 .9 D5 .92 | 11 1.8 C5 1. | 14 1.6 A#4 .95"
LASTLY = "0 1.6 B4 1. | 3 1.4 F#5 1. | 6 .9 B5 1. | 7 1.6 G5 .95 | 10 .9 D5 .92 | 11 1.8 C5 1. | 14 1.6 B4 .95"
LEAD = {0: ASK, 1: PALE, 2: ASK, 3: PALE, 6: ASK, 7: LASTLY}
SING = {4: "0 4.9 F#4 1. n S | 5 1 E4 .85 | 6 1.9 F#4 .9 | 8 3.9 B4 1. S | 12 1.9 A4 .92 | 14 1.9 G4 .9", 5: "0 4.9 F#4 1. | 5 2.9 E4 .9 | 8 2.9 G4 1. n | 11 2.9 E4 .95 | 14 1.9 C4 .95 f"}
REACH = "12 .9 F#3 .85 n | 13 1.9 D4 1. S | 15 1. C#4 .92"
HAND = {0: REACH, 1: "0 1.8 B3 .85 f", 2: REACH, 3: "0 1.8 B3 .85 f | 11 1.9 E4 .9 n S | 13 .9 G4 .95 | 14 1.8 F#4 1.", 6: REACH, 7: "0 1.8 B3 .85 f"}
CH = {"Bm": "F#4 B4 D5", "Bm9": "D4 F#4 C#5", "G": "D4 G4 B4", "Gm7": "F#4 B4 D5", "Em": "E4 G4 B4", "C": "E4 G4 C5", "F#": "E4 A#4 C#5"}
PLAN = {0: [(0, "Bm")], 1: [(0, "Bm"), (6, "G"), (11, "C"), (14, "F#")], 2: [(0, "Bm"), (11, "Bm9")], 3: [(0, "Bm"), (6, "G"), (11, "C"), (14, "F#")], 4: [(0, "Bm"), (8, "Gm7"), (14, "G")], 5: [(0, "Em"), (8, "C"), (14, "F#")], 6: [(0, "Bm"), (11, "Bm9")], 7: [(0, "Bm"), (6, "G"), (11, "C"), (14, "Bm")]}
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
chord = lambda b, st: [nn(x) for x in CH[at(b, st)].split()]
BASS = {0: "-2 .9 A1 .8 | -1 .9 A#1 .9 | 0 1.9 B1 1. | 3 1.5 B2 .95 | 6 1.7 F#2 .95 | 10 .8 B1 .8 | 11 1.5 D2 .95 | 14 .9 A1 .85 | 15 .9 A#1 .95", 1: "0 1.9 B1 1. | 3 1.5 B2 .95 | 6 1.7 G1 1. | 10 .8 G1 .8 | 11 1.2 C2 1.",
        2: "0 1.9 B1 1. | 3 1.5 B2 1. | 5 .8 B1 .7 | 6 1.6 F#2 1. >E2 | 9 .8 B1 .7 | 10 .8 B1 .95 | 11 1.6 D2 1. >B1 | 14 .9 A1 .9 | 15 .9 A#1 1.", 3: "0 1.9 B1 1. | 3 1.5 B2 1. | 5 .8 B1 .7 | 6 1.6 G1 1. | 9 .8 G1 .7 | 10 .8 G2 .9 | 11 2.2 C2 1. | 14 1.8 F#1 1. >A#1",
        4: "0 1.9 B1 1. | 3 1.5 B2 1. | 5 .8 F#2 .75 | 6 1.6 B1 1. | 9 .8 G1 .85 | 10 .8 G2 .9 | 11 1.6 G1 1. | 13 .8 G2 .8 | 14 1.8 G1 1. >F#1", 5: "0 1.9 E2 1. | 3 .8 E3 .85 | 5 .8 E2 .7 | 6 1.6 B1 1. | 9 .8 C2 .85 | 10 .8 C3 .9 | 11 1.6 C2 1. | 14 .9 F#1 1. | 15 .9 A#1 1.",
        6: "0 1.9 B1 1. | 2 .8 B1 .7 | 3 1.5 B2 1. | 5 .8 B1 .75 | 6 1.6 F#2 1. >E2 | 8.99 .8 B1 .8 | 10 .8 B2 .95 | 11 1.6 D2 1. >B1 | 13 .8 D3 .8 | 14 .9 A1 .95 | 15 .9 A#1 1.", 7: "0 1.9 B1 1. | 2 .8 B1 .7 | 3 1.5 B2 1. | 5 .8 B1 .75 | 6 1.6 G1 1. | 8.99 .8 G1 .8 | 10 .8 G2 .95 | 11 1.6 C2 1. | 14 2.4 B1 1."}
FULL = (2, 3, 4, 5, 6, 7); TUNE = (2, 3, 6, 7)
RUBBER = dict(a_play_mode="Mono", a_portamento=18, a_osc_1_shape=-100, a_osc_1_width_1=50, a_osc_1_retrigger=True, a_osc_2_type="Classic", a_osc_2_shape=0, a_osc_2_mute=False, a_osc_2_volume=-7, a_osc_2_retrigger=True, a_filter_configuration="Serial 1", a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=190, a_filter_1_resonance=48, a_filter_1_feg_mod_amount=36,
              a_filter_eg_attack=3, a_filter_eg_decay=150, a_filter_eg_sustain=8, a_filter_eg_release=60, a_waveshaper_type="Soft", a_waveshaper_drive=6, a_amp_eg_attack=1, a_amp_eg_decay=360, a_amp_eg_sustain=45, a_amp_eg_release=30, a_velocity_vca_gain=-9)
PLUCK = dict(a_play_mode="Poly", a_osc_1_shape=0, a_osc_1_unison_voices="3 voices", a_osc_1_unison_detune=8, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_width_1=50, a_osc_2_octave=-1., a_osc_2_mute=False, a_osc_2_volume=-2, a_filter_configuration="Serial 1", a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=420, a_filter_1_resonance=26, a_filter_1_feg_mod_amount=40,
             a_filter_eg_decay=95, a_filter_eg_sustain=0, a_filter_eg_release=60, a_amp_eg_attack=1, a_amp_eg_decay=210, a_amp_eg_sustain=0, a_amp_eg_release=60, a_velocity_vca_gain=-8)


def rhythm(D):
    KK = dict(f1=46.5, f0=190, tp=.024, hold=.06, dec=.11, length=.36, g=1.7, click=.24, real=.45)
    for b in range(8):
        full = b in FULL; stop = {1: 12, 7: 12}.get(b, 16); cut = lambda p: "".join(c if i < stop else "." for i, c in enumerate(p.replace(" ", "")))
        thump(D, b, [s for s in (0, 4, 8, 12) if s < stop], 1., **KK)
        # the habanera in wood and skin
        hits(D, b, cut("...7 ..9. ...7 ..9." if not full else "...8 ..94 ...8 ..95"), "cross", "rims", 1., .12)
        if full: hits(D, b, cut("...7 ..9. ...7 ..9."), "caj_h", "skin", 1., -.1); hits(D, b, cut("..3. .3.. ..3. .3.4"), "sn_g", "ghosts", 1., .05)
        for st, v in ((4, .8), (12, 1.)):
            if st < stop: hits(D, b, "." * st + str(int(v * 9)), "snap", "snap", 1., -.3); hits(D, b, "." * st + str(int(v * 9)), "snap", "snap", .8, .35, pitch=-1.5, late=.004)
        if full: smack(D, b, [s for s in (4, 12) if s < stop], 1., .45, 1., crowd=.75, synth=.35)
        # congas talk to the bass; the shaker carries the swing
        hits(D, b, cut("..5. 8..5 ..5. 6.98" if b % 2 == 0 else "..5. 8..5 .67. 6.98") if full else cut(".... 6... .... ..76"), "conga", "conga", 1., -.42)
        hits(D, b, cut("4.35 ..43 4.35 ..4.") if full else cut("..3. ..3. ..3. ..3."), "conga_m", "conga", .7, -.42)
        if full: hits(D, b, cut(".... ..77 .... ...." if b % 2 == 0 else ".... .... ...7 ...."), "tumba", "conga", .9, -.25)
        hits(D, b, cut("4274 4274 4274 4275"), "egg", "shaker", 1. if full else .7, .42, hum=.0025)
        if full: hats(D, b, cut("..7. ..7. ..7. ..7."), "hh_o", "ohat", .18, .10)
        if b in (3, 6, 7): hits(D, b, cut("...5 .... .5.. ...."), "bongo_h", "conga", .7, .3)
    # the band holds its breath: only fingers
    for b, sts in ((1, ((12, .9), (13, .5), (15, 1.))), (7, ((12, 1.), (13, .7)))): [hits(D, b, "." * int(s) + str(int(v * 9)), "snap", "snap", 1.1, (-.4, .4)[i % 2]) for i, (s, v) in enumerate(sts)]
    for i, (st, n, v, q) in enumerate(((12, "bongo_h", .7, 0), (13, "bongo_h", .8, 0), (14, "conga", .9, 0), (15, "tumba", 1., 0))): D.add("conga", S.drum(n, v, pitch=q) * 10, D.t(5, st), 1.1, (.4, .2, -.2, -.4)[i])
    for b, v in ((2, .8), (4, .5), (6, .9)): D.add("crash", S.drum("crash", .7) * 10, D.t(b), v, .1); D.add("boom", S.drum("gran", .8, idx=5) * 10, D.t(b), v)
    D.add("rise", swell(.50, 13, 700, 7000), D.t(2) - .505); D.add("rise", swell(.42, 14, 700, 7000), D.t(6) - .425, .8)
    L = basslines(D, BASS, .90); subline(D, L, bal=.55, g=1.45, dec=.8, punch_=12, harm=.22); synthbass(D, "v2_rubber", RUBBER, L, bend=bends(L, wob=1.7, rate=9.), vel=lambda v: .5 + .5 * v)
    for i, (t, d, m, to, v) in enumerate(L): D.add("upr", play("upright", m, d + .03, v, i, .10, [(0, 0), (.45 * d, 0), (.8 * d, (to or m) - m)] if to else None, tilt=False) * 7 * v, t)
    # the last step of the dance
    thump(D, 7, [14], 1.05, f1=46.5, dec=.16, length=.5, real=.45); smack(D, 7, [14], 1., .5, 1.); hits(D, 7, "." * 14 + "9", "cross", "rims", 1.)
    return D


def plucks(D):
    P = []
    for b, tx in LEAD.items():
        for st, l, m, v, fl in line(tx):
            t = D.t(b, st) + D.hum(.0018) - .006; d = max(D.d(b, st, l), .30); k = D.k("pz"); D.note("lead", b, st, l, m, v)
            D.add("pizz", pizz(m, d, v, k, low=.22), t); D.add("low8", ST(play("kc_pz", m - 12, d, v, k, .2) * 7) + 0, t, 1., -.1); D.add("lute", ST(play("hpsi_l", m, d, v, 0, .1, tilt=False) * 7), t + .002, 1., .25)
            if b in TUNE: P.append((D.t(b, st), D.d(b, st, l) * .9, m, None, v))
            if b in (6, 7): D.add("pizz8", pizz(m + 12, d, v, k + 1, solo=1.), t, 1., -.1)
            if st == 3: D.add("pizz", pizz(m - 12, d, .8, k, solo=0.), t - .028, .5, -.2)                                       # a grace note: the finger curls
    synthbass(D, "v2_pluck", PLUCK, P, "syn", vel=lambda v: v * .9)
    # the comping of bars 5-6: chords on the habanera
    for b in (4, 5):
        for st in (3, 6, 7, 11, 14):
            if b == 5 and st > 11: continue
            for i, m in enumerate(chord(b, st)): D.add("comp", pizz(m, .28, (1., 1., .7, 1., 1.)[(3, 6, 7, 11, 14).index(st)], st + i, solo=.3), D.t(b, st) + .004 * i, .7, (-.4, 0, .4)[i]); D.add("comp", ST(play("hpsi_l", m, .3, 1., 0, .08, tilt=False) * 7), D.t(b, st) + .004 * i, .5, .3)
    for b in (2, 3, 6, 7):                                                   # and, under the tune, only its two strongest corners
        for st in (6, 14) if b % 2 == 0 else (6, 11):
            for i, m in enumerate(chord(b, st)[:2]): D.add("comp", pizz(m, .25, .85, st + i, solo=.2), D.t(b, st) + .004 * i, .7, (-.5, .5)[i])
    return D


def desire(D):
    hd = lines(D, HAND, "hand")                                              # the hand: cellos in unison, one bow deeper than the others, violas an octave up as the shadow
    for bk, g, p, k, gl, o in (("vc_su", 1., -.1, 0, .12, 0), ("vc_su", .7, .4, 1, .15, 0), ("kc_su", .35, .1, 2, .13, 0), ("violin", .30, -.4, 0, .14, 12)):
        for y, t in sing([(a, d, m + o, v, f) for a, d, m, v, f in hd], bk, glide=gl, idx=k, bite="kc_st" if k == 0 and not o else None): D.add("hand", y, t - .012, g, p)
    vl, vc = lines(D, {4: SING[4]}, "lead"), lines(D, {5: SING[5]}, "lead")
    for y, t in sing(vl, "violin", glide=.11): D.add("song", y, t - .012, 1., -.12)                                            # he
    for y, t in sing(vl, "kc_su", glide=.13, idx=2, vib=.18): D.add("song", y, t - .002, .28, .25)
    vc = [(a, d, m - 12, v, f) for a, d, m, v, f in vc]
    for y, t in sing(vc, "kc_su", glide=.12, vib=.2, bite="kc_st"): D.add("song", y, t - .012, 1.15, .12)                      # she
    for y, t in sing(vc, "vc_su", glide=.13, idx=1): D.add("song", y, t - .004, .75, -.2)
    for y, t in sing([(a, d, m + 24, v, f) for a, d, m, v, f in vc], "violin", glide=.12, idx=1): D.add("halo", y, t, 1., -.45)   # and he, very quietly, agrees
    # mercury
    for b, sts in ((0, ((9, "F#5"),)), (2, ((5, "B5"), (9, "F#5"))), (3, ((5, "D6"), (9, "B5"), (13, "E6"))), (4, ((4.99, "F#5"), (13, "D6"))), (5, ((5, "B5"), (9, "G5"))), (6, ((5, "B5"), (9, "D6"), (15, "F#6"))), (7, ((5, "D6"), (9, "B5"), (10, "G5"), (13, "C6")))):
        for i, (st, m) in enumerate(sts): D.add("drip", drip(nn(m), 1., 5. if i % 2 == 0 else 7.), D.t(b, st), 1., (-1) ** (i + b) * .6); D.note("mercury", b, st, .5, nn(m), 1.)
    # orchestra: muted horns breathe in, low strings lean on the corners
    for b, st, l, a in ((1, 11, 1.4, "E3 G3 C4"), (3, 11, 2.4, "E3 G3 C4"), (3, 14, 1.5, "E3 A#3 C#4"), (5, 11, 1.0, "E3 G3 C4"), (7, 11, 1.3, "E3 G3 C4"), (7, 14, 1.6, "D3 F#3 B3")): section(D, "horns", ["horn_mu", "tbn", "horn_mu"], b, st, l, [nn(x) for x in a.split()], 1., .8, 0, "horns", .5)
    for b in (2, 3, 6, 7):
        for st in (0, 6) + ((11,) if b % 2 else ()): r = {"Bm": (47, 54), "G": (43, 50), "C": (48, 55), "Bm9": (47, 54)}[at(b, st)]; D.add("chug", chug(r, .2, .95, D.k("cg")), D.t(b, st) - .008)
    for b, ms in ((2, "F#5 B5 C#6 D6"), (6, "F#5 B5 C#6 D6")):                          # a harp glance upwards at the end of the question
        for i, m in enumerate(ms.split()): D.add("harp", ST(play("harp", nn(m), .5, .9, 0, .2, tilt=False) * 7), D.t(b, 13 + i * .75), 1., .5 - .2 * i)
    for i, m in enumerate("F#4 A#4 C#5 E5 F#5 A#5 C#6 E6".split()): D.add("harp", ST(play("harp", nn(m), .5, .7 + .04 * i, 0, .2, tilt=False) * 7), D.t(1, 14) + i * .028, 1., -.4 + .1 * i); D.add("harp", ST(play("harp", nn(m) - (nn(m) % 12 == 1), .5, .7 + .04 * i, 0, .2, tilt=False) * 7), D.t(5, 14) + i * .028, 1., .4 - .1 * i)
    for q in ("B3", "F#4", "B4", "D5"): D.add("pizz", pizz(nn(q), .5, 1., 3), D.t(7, 14) - .004, .6)
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.3; D.echo = .75; rhythm(D)
    if only != "db": plucks(D); desire(D)
    for b, st, w, k in ((0, 0, "HOOK: the beckoning finger, C sharp", 2), (0, 13, "the cello slides up a sixth", 2), (1, 11, "C natural: a shade paler", 3), (1, 12, "breath: fingers only", 3), (2, 0, "DROP / title", 3), (4, 0, "the violin steps forward and sings; the cello answers in the next bar", 3), (6, 0, "HOOK in two octaves with everything", 3), (7, 12, "breath", 2), (7, 14, "the last step", 3)): D.mark(b, st, w, k)
    return D


TONE = house(-4., 1.5)
PARTS = [("lead", "pizz"), ("bass", "sub"), ("hand", "hand")]
LEADS = ["pizz", "pizz8", "low8", "lute", "syn", "song", "hand"]
INTRO = dict(kick=-.8, sub=-1., synb=-2., pizz=-.5)
T = dict(kick=-13.6, sub=-13.6, synb=-19., upr=-20., rims=-22, skin=-23, snap=-22, snare=-24, clap=-20.5, ghosts=-28, conga=-21.5, shaker=-27, ohat=-26, crash=-28, boom=-23, rise=-27,
         pizz=-17.0, lute=-24, low8=-22, pizz8=-23, syn=-22.5, comp=-21.5, hand=-20.5, song=-17.0, halo=-25, drip=-25, horns=-23, chug=-24.5, harp=-25)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.45, hold=.02, rel=.07), synb=dict(hp=95, mono=1, pump=.4, hold=.02, rel=.07, eq=[("peak", 800, .9, 2.)]), upr=dict(hp=80, mono=1, soft=-4, pump=.35, hold=.015, rel=.06, eq=[("peak", 900, .8, 3.)]), rims=dict(hp=300, room=.15, soft=-5), skin=dict(hp=150, room=.12, punch=2), snap=dict(hp=500, room=.22, plate=.06), snare=dict(soft=-3, room=.2), clap=dict(soft=-4, room=.28, hp=380), ghosts=dict(hp=250, room=.12), conga=dict(hp=90, room=.14, punch=2), shaker=dict(hp=3500, lp=11500), ohat=dict(hp=3800, lp=11000, soft=-6, pump=.4), crash=dict(hp=350, lp=9500, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=600, lp=8000),
          pizz=dict(hp=180, soft=-4, punch=2., room=.24, plate=.12, echo=.05, eq=[("peak", 1300, .8, 1.5)]), lute=dict(hp=250, room=.15), low8=dict(hp=110, room=.15, soft=-4), pizz8=dict(hp=500, room=.22, plate=.15), syn=dict(hp=150, lp=5000, pump=.2, wide=.4, plate=.08), comp=dict(hp=220, room=.22, plate=.08, pump=.2), hand=dict(hp=80, plate=.24, room=.24, echo=.08, eq=[("peak", 1400, .8, 2.), ("peak", 160, .8, -1.)]), song=dict(hp=110, plate=.26, room=.24, echo=.06, eq=[("peak", 1300, .8, 2.), ("peak", 320, .9, -1.5)]), halo=dict(hp=400, lp=9000, plate=.3, pump=.2), drip=dict(hp=300, plate=.18, echo=.22), horns=dict(hp=100, room=.2, plate=.12), chug=dict(hp=80, room=.14, pump=.3), harp=dict(hp=300, plate=.2, room=.1))
