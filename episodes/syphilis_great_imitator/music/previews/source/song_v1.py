"""V1 - THE INFECTED BALLROOM. 134 BPM, G minor, straight 16ths. 33.5 beats = exactly 15 s.

THE TUNE. Violins knock in pairs; the pair creeps a semitone up and back, as if something had touched it, then throws a curtsey upwards.
    D D . Eb Eb . D D | C# . D . G . Bb .      A A . Bb Bb . A A | G . F# . G . D .
Every third 16th is empty, and exactly there the harpsichord and a champagne glass answer (steps 2 and 5): together they are one machine.
THE INFECTION. In the drop the answer ends on A flat, a semitone too high for this key, and from then on that note keeps coming back.
THE BALLROOM. Bars 5-6: a real waltz rises through the floor. The dancers count three, the kick keeps counting four (3 + 3 + 2 beats)."""
from syph import *
BPM, SW, UP, LUFS, CEIL, LOOP = 134, .5, .5, -12.5, -2.0, False
NAME = "SYPHILIS_V1_INFECTED_BALLROOM"; LENGTH = 15.
CALL = "0 .9 D5 1. | 1 .9 D5 .8 | 3 .9 Eb5 1. | 4 .9 Eb5 .8 | 6 .9 D5 .95 | 7 .9 D5 .8 | 8 1.7 C#5 1. | 10 1.7 D5 .9 | 12 1.7 G5 1. | 14 1.8 Bb5 1."
ANSW = "0 .9 A5 1. | 1 .9 A5 .8 | 3 .9 Bb5 1. | 4 .9 Bb5 .8 | 6 .9 A5 .95 | 7 .9 A5 .8 | 8 1.7 G5 1. | 10 1.7 F#5 .95 | 12 1.7 G5 1. | 14 1.5 D5 .9"
SICK = ANSW.replace("12 1.7 G5 1. | 14 1.5 D5 .9", "12 1.7 Ab5 1. | 14 1.8 G5 .95")
LAST = "0 .9 A5 1. | 1 .9 A5 .85 | 3 .9 Bb5 1. | 4 .9 Bb5 .85 | 6 .9 C6 1. | 7 .9 C6 .85 | 8 1.7 D6 1. | 10 1.7 C6 .95 | 12 1.7 Ab5 1. | 14 1.8 F#5 1."
LEAD = {0: CALL, 1: ANSW, 2: CALL, 3: SICK, 6: CALL, 7: LAST}
WALTZ = {4: "0 7.8 D6 1. | 8 3.8 Bb5 .9 | 12 7.8 C6 1.", 5: "4 3.8 Ab5 .95 | 8 1.8 F#5 .9 | 10 1.8 A5 .92 | 12 1.8 C6 .96 | 14 1.8 Eb6 1."}
CH = {"Gm": (43, "G3 D4 G4", "Bb4 D5 G5"), "D7": (38, "A3 D4 F#4", "A4 C5 F#5"), "Ab": (44, "Ab3 Eb4 Ab4", "Ab4 C5 Eb5"), "Cm": (36, "G3 C4 Eb4", "G4 C5 Eb5")}
PLAN = {0: [(0, "Gm")], 1: [(0, "D7"), (12, "Gm")], 2: [(0, "Gm")], 3: [(0, "D7"), (12, "Ab"), (14, "Gm")], 4: [(0, "Gm"), (12, "Ab")], 5: [(0, "Ab"), (8, "D7")], 6: [(0, "Gm")], 7: [(0, "D7"), (6, "Cm"), (8, "D7"), (12, "Ab"), (14, "D7")]}
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
BASS = {0: "2 1.6 G1 .9 | 6 .9 G1 .8 | 7 .9 G2 .85 | 10 1.6 G1 .9 | 14 .9 G1 .8 | 15 .9 C#2 .85", 1: "2 1.6 D2 .9 | 6 .9 D2 .8 | 7 .9 D3 .85 | 10 1.6 F#1 .9",
        2: "0 1.4 G1 .8 | 2 .9 G1 1. | 3 .9 G2 .9 | 6 .9 G1 1. | 7 .9 G2 .9 | 9 .9 G1 .75 | 10 .9 G1 1. | 11 .9 G2 .9 | 13 .9 Bb1 .85 | 14 1.8 C2 1. >C#2", 3: "0 1.4 D2 .8 | 2 .9 D2 1. | 3 .9 D3 .9 | 6 .9 D2 1. | 7 .9 D3 .9 | 9 .9 D2 .75 | 10 .9 F#1 1. | 11 .9 F#2 .9 | 12 1.7 Ab1 1. | 14 1.8 G1 1. >F#1",
        4: "0 1.4 G1 .8 | 2 .9 G1 1. | 3 .9 G2 .9 | 6 .9 G1 1. | 7 .9 G2 .9 | 9 .9 G1 .75 | 10 .9 D2 1. | 11 .9 G2 .9 | 12 1.5 Ab1 1. | 14 .9 Ab1 1. | 15 .9 Ab2 .9", 5: "0 1.4 Ab1 .8 | 2 .9 Ab1 1. | 3 .9 Ab2 .9 | 5 .9 Eb2 .8 | 6 .9 Ab1 1. | 7 .9 Ab2 .9 | 8 1.4 D2 .9 | 10 .9 D2 1. | 11 .9 D3 .9 | 13 .9 D2 .85 | 14 1.8 D2 1. >F#2",
        6: "0 1.4 G1 .8 | 2 .9 G1 1. | 3 .9 G2 .9 | 5 .9 G1 .8 | 6 .9 G1 1. | 7 .9 G2 .9 | 9 .9 G1 .75 | 10 .9 G1 1. | 11 .9 G2 .9 | 13 .9 Bb1 .85 | 14 1.8 C2 1. >C#2", 7: "0 1.4 D2 .8 | 2 .9 D2 1. | 3 .9 D3 .9 | 6 .9 C2 1. | 7 .9 C3 .9 | 9 .9 D2 .8 | 10 .9 D2 1. | 11 .9 D3 .9 | 12 1.7 Ab1 1. | 14 1.8 D2 1. >F#1", 8: "0 2.6 G1 1."}
FULL = (2, 3, 4, 5, 6, 7); TUNE = (2, 3, 6, 7)
GROWL = dict(a_play_mode="Mono", a_portamento=12, a_osc_1_shape=0, a_osc_1_unison_voices="3 voices", a_osc_1_unison_detune=9, a_osc_1_retrigger=True, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_width_1=42, a_osc_2_mute=False, a_osc_2_volume=-3, a_osc_2_retrigger=True, a_filter_configuration="Serial 1", a_filter_1_type="LP OB-Xd 24 dB", a_filter_1_cutoff=260, a_filter_1_resonance=38, a_filter_1_feg_mod_amount=44,
             a_filter_eg_attack=2, a_filter_eg_decay=130, a_filter_eg_sustain=12, a_filter_eg_release=40, a_waveshaper_type="OJD", a_waveshaper_drive=9, a_amp_eg_attack=1, a_amp_eg_decay=300, a_amp_eg_sustain=70, a_amp_eg_release=16, a_velocity_vca_gain=-9)
STACK = dict(a_play_mode="Mono", a_portamento=8, a_osc_1_shape=0, a_osc_1_unison_voices="7 voices", a_osc_1_unison_detune=16, a_osc_2_type="Classic", a_osc_2_shape=0, a_osc_2_octave=-1., a_osc_2_unison_voices="3 voices", a_osc_2_unison_detune=9, a_osc_2_mute=False, a_osc_2_volume=-2, a_filter_configuration="Serial 1", a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=620, a_filter_1_resonance=20, a_filter_1_feg_mod_amount=38,
             a_filter_eg_decay=110, a_filter_eg_sustain=16, a_filter_eg_release=40, a_waveshaper_type="Medium", a_waveshaper_drive=6, a_amp_eg_attack=1, a_amp_eg_decay=220, a_amp_eg_sustain=45, a_amp_eg_release=30, a_velocity_vca_gain=-8)


def rhythm(D):
    for b in range(8):
        full = b in FULL; stop = 13 if b == 1 else 16; cut = lambda p: "".join(c if i < stop else "." for i, c in enumerate(p.replace(" ", "")))
        thump(D, b, [s for s in (0, 4, 8, 12) if s < stop], 1., f1=49)
        smack(D, b, [s for s in (4, 12) if s < stop], 1., .85 if full else 0, 1. if full else .75)
        # the parade drum: 19th-century ghost notes, the engine of the groove
        hits(D, b, cut("..42 .342 ..42 .345" if not full else ("..52 .4.6 .352 .465" if b % 2 == 0 else "..52 .4.6 .352 6.67")), "sn_g", "ghosts", 1., .06)
        # heels on parquet
        hits(D, b, cut("...6 ...7 ..6. ...7" if not full else "...7 ..67 ..7. .6.7"), "wood", "heels", 1., -.38, pitch=-3)
        hats(D, b, cut("..5. ..5. ..5. ..5." if not full else "6.74 6.74 6.74 6.75"), "hh_c", "hat", -.25)
        if full: hats(D, b, cut("..9. ..9. ..9. ..9."), "hh_o", "ohat", .18, .12); hits(D, b, cut("5377 5377 5377 5377"), "tamb2", "tamb", 1., .42)
        if b in (4, 5): [D.add("tri", S.drum("tri_m", .9) * 10, D.t(4, s), 1., .5) for s in ((4, 8, 16, 20, 28) if b == 4 else ())]
    for b, v in ((2, 1.), (4, .6), (6, .9), (8, 1.)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.1); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), v, 0.)
    # bar 2, last beat: the band stops; a fan snaps open, hands clap the rhythm of the tune
    D.add("fan", fan(13, .19, 1., 1), D.t(1, 12), 1., .3); D.add("fan", fan(16, .20, 1.1, 2), D.t(1, 14) - .015, 1., -.35)
    for st, v in ((12, .9), (13, .75), (15, 1.)): [D.add("clap", S.drum("clap_g", .95) * 10, D.t(1, st) + abs(D.hum(.003)), v * .8, q) for q in (-.5, .5)]; D.add("ghosts", S.drum("sn", v) * 10, D.t(1, st), .8, .06)
    for b, st, n, v, q in ((3, 14, "tom_h", .8, 2), (3, 15, "tom_l", .9, 0), (5, 10, "tom_h", .75, 3), (5, 12, "tom_h", .85, 1), (5, 13, "tom_h", .7, 1), (5, 14, "tom_l", .95, 0), (5, 15, "tom_l", 1., -2)): D.add("tom", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., .25 if n == "tom_h" else -.25)
    for i in range(8): D.add("ghosts", S.drum("sn", .45 + .07 * i) * 10, D.t(7, 12 + i * .5) + D.hum(.0015), .8 + .12 * i, .06)       # the parade drum rolls them home
    D.add("rise", swell(.42, 3), D.t(2) - .425); D.add("rise", swell(.40, 4), D.t(6) - .405, .8)
    L = basslines(D, BASS); subline(D, L, bal=.55, g=1.6, dec=1.1, punch_=10, harm=.25); synthbass(D, "v1_growl", GROWL, L, bend=bends(L), vel=lambda v: .55 + .45 * v)
    thump(D, 8, [0], 1.05, f1=49, dec=.16, length=.5); smack(D, 8, [0], 1.)
    return D


def violins(D):
    for b, tx in LEAD.items():
        big = b in TUNE; climax = b in (6, 7)
        for st, l, m, v, fl in line(tx):
            d = D.d(b, st, l) * (.62 if l < 1 else .74); t = D.t(b, st) + D.hum(.0015) - .010; a = v if st in (0, 3, 6, 8, 12, 14) else v * .86; k = D.k("vs")
            D.add("vns", vsec(m, d, a, k, body=.7), t); D.note("lead", b, st, l, m, v)
            if big: D.add("vas", vsec(m - 12, d, a, k, "va", solo=0.), t + .002)
            if climax: D.add("top", vsec(m + 12, d, a, k + 1, body=.5, solo=.7), t)
            if big: D.add("hpl", hpsi(m, d, a, four=.5), t + .010, 1., .1)
        if big: surge_l.extend([(D.t(b, st), D.d(b, st, l) * .72, m, None, v) for st, l, m, v, fl in line(tx)])
    synthbass(D, "v1_stack", STACK, sorted(surge_l), "stack", br=2)
    # the pick-up: a run that starts the record
    for i, m in enumerate(("G4", "A4", "Bb4", "C#5")): t = D.t(0, -2 + i * .5); d = D.beat / 8 * 1.2; D.add("vns", vsec(nn(m), d, .85 + .05 * i, i, body=0.), t - (.0 if i == 0 else .008)); D.add("hpl", hpsi(nn(m), d, .9, four=.6), t); D.note("lead", 0, -2 + i * .5, .5, nn(m), .9)
    # bar 2, last beat, and the run into bar 7
    for b, st0, ms, step in ((1, 12, "D5 G5 A5 C6 D6 F#6 A6 C7", .5), (5, 14, "F#5 A5 C6 Eb6", .5)):
        for i, m in enumerate(ms.split()): D.add("hpr", hpsi(nn(m), D.beat / 8 * 1.3, .7 + .04 * i, four=0. if nn(m) > 84 else .3), D.t(b, st0 + i * step), 1., -.3 + .08 * i)
    # low strings knock with the tune: root and fifth
    for b in FULL:
        for st, v in ((0, 1.), (1, .7), (3, 1.), (4, .7), (6, .95), (7, .7)) + (((8, .9), (10, .8), (12, 1.), (14, .9)) if b in TUNE else ((8, .9), (9, .7), (11, .95), (12, .7), (14, .95), (15, .7))):
            ms = [nn(x) for x in CH[at(b, st)][1].split()[:2]]; D.add("chug", chug(ms, D.d(b, st, .8) * .8, v, D.k("ch")), D.t(b, st) - .008)
    # final chord
    for q, bk, bus in (("G4", "va", "vas"), ("D5", "vn", "vns"), ("G5", "vn", "vns"), ("G6", "vn", "top")): D.add(bus, vsec(nn(q), .26, 1., 3, bk, body=.8), D.t(8) - .010)
    D.add("chug", chug([43, 50], .22, 1., 3), D.t(8) - .008); D.note("lead", 8, 0, 2, nn("G5"), 1.)


def salon(D):
    # the gaps belong to the harpsichord and the glasses
    for b in range(8):
        for st in (2, 5): c = [nn(x) for x in CH[at(b, st)][2].split()]; [D.add("hpg", hpsi(m, D.d(b, st, 1.4), (1., .85)[st == 5], four=.5), D.t(b, st) + .006 * i, .8, .35 if st == 2 else -.35) for i, m in enumerate(c)]; D.add("glass", crystal(c[1 if st == 2 else 2] + 12, 1., D.k("gl")), D.t(b, st), 1., .55 if st == 2 else -.55); D.note("glass", b, st, 1, c[1] + 12, 1.)
        if b in (0, 2, 6):
            for st in (9, 11, 13, 15): c = [nn(x) for x in CH[at(b, st)][2].split()]; D.add("hpg", hpsi(c[{9: 0, 11: 2, 13: 0, 15: 1}[st]], D.d(b, st, .9), .75, four=.4), D.t(b, st), .8, .2)
        if b in (6, 7):                                                        # climax: the harpsichord runs in 16ths under everything
            for st in range(16):
                c = [nn(x) for x in CH[at(b, st)][2].split()]; q = c + [c[0] + 12]; D.add("hpr", hpsi(q[(0, 2, 1, 3)[st % 4]], D.d(b, st, .9), (.95, .7, .8, .7)[st % 4], four=.3), D.t(b, st) + D.hum(.002), 1., -.3)
    # the waltz: strings sing in three, the kick stays in four
    sg = lines(D, WALTZ); sg = [(t, d * .99, m, v, f) for t, d, m, v, f in sg]
    for y, t in sing(sg, "violin", glide=.10): D.add("sing", y, t - .014, 1., -.15)
    for y, t in sing(sg, "violin", glide=.13, idx=1, zone=3.): D.add("sing", y, t - .006, .75, .45)
    for y, t in sing(sg, "vn_su", glide=.12, idx=2): D.add("sing", y, t, .30, -.6)
    for y, t in sing([(t, d, m - 12, v, f) for t, d, m, v, f in sg], "kc_su", glide=.12, vib=.15): D.add("sing", y, t - .01, .32, .1)
    for st0 in (0, 12, 24):                                                   # oom ...
        c = CH[at(4 + st0 // 16, st0 % 16)]; D.add("oom", chug([c[0] if c[0] > 40 else c[0] + 12], .30, 1., st0) + 0, D.t(4, st0) - .008); D.add("oom", 1.3 * pan(play("cb_pz", c[0] - 12 if c[0] >= 40 else c[0], .5, 1., 0, .1) * 7, 0.), D.t(4, st0))
    for st in (4, 8, 16, 20, 28):                                             # ... pah pah
        c = [nn(x) for x in CH[at(4 + st // 16, st % 16)][2].split()]
        for i, m in enumerate(c): D.add("pah", pizz(m, .22, 1., st + i), D.t(4, st) + .003 * i, .7); D.add("hpg", hpsi(m, D.d(4, st, 2.4), 1., four=.5), D.t(4, st) + .008 * i, .8, .3)
        D.add("glass", crystal(c[2] + 12, .9, D.k("gl")), D.t(4, st), .8, (-1) ** (st // 4) * .55)
    for b in (4, 5):                                                          # the knocking never stops: second desks, very quiet
        for st, v in ((0, 1.), (1, .75), (3, 1.), (4, .75), (6, .95), (7, .75), (8, .95), (9, .75), (11, 1.), (12, .75), (14, .95), (15, .75)): c = [nn(x) for x in CH[at(b, st)][2].split()]; D.add("knock", vsec(c[1] + 1 if st % 8 in (3, 4) and at(b, st) == "Gm" else c[1], D.d(b, st, .8) * .7, v, D.k("kn"), body=0., solo=.3), D.t(b, st) - .008)
    # brass: two horns lean on the big chords
    for b, st, l, a in ((2, 0, 2.6, "G3 D4"), (3, 0, 2.6, "A3 D4"), (3, 12, 1.7, "Ab3 Eb4"), (3, 14, 1.8, "G3 D4"), (6, 0, 2.6, "G3 D4 G4"), (7, 0, 2.6, "A3 D4 F#4"), (7, 8, 1.7, "A3 D4 F#4"), (7, 12, 1.7, "Ab3 Eb4 Ab4"), (7, 14, 1.8, "A3 D4 F#4"), (8, 0, 2.4, "G3 D4 G4")): section(D, "brass", ["tbn", "horn_st", "tbn"] if l < 2 else ["tbn_s", "tbn", "tbn_s"], b, st, l, [nn(x) for x in a.split()], 1., .5, 0, "brass", .5)
    # last word: one glass
    D.add("glass", crystal(nn("G6"), 1.2, 2, .5), D.t(8, 1.5), 1.2, .3); D.add("glass", crystal(nn("Ab6"), .9, 3, .5), D.t(8, 2.5), 1., -.4)
    [D.add("hpg", hpsi(nn(m), .45, 1., four=.5), D.t(8) + .007 * i, .8) for i, m in enumerate(("G3", "D4", "G4", "Bb4", "D5", "G5"))]


surge_l = []


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.25; D.echo = .75; surge_l.clear(); rhythm(D)
    if only != "db": violins(D); salon(D)
    for b, st, w, k in ((0, 0, "HOOK: violins knock, harpsichord and glass answer", 2), (1, 12, "stop: a fan snaps open, hands clap the tune", 3), (2, 0, "DROP / title", 3), (3, 12, "the infected note: A flat", 3), (4, 0, "a waltz rises through the floor: 3 against 4", 3), (5, 8, "it is pulled back", 2), (6, 0, "HOOK in three octaves", 3), (7, 12, "A flat again", 3), (8, 0, "final hit; two glasses", 3)): D.mark(b, st, w, k)
    return D


TONE = house(-4., 1.5)
PARTS = [("lead", "vns"), ("bass", "sub")]
LEADS = ["vns", "vas", "top", "hpl", "stack", "sing"]
INTRO = dict(kick=-.8, sub=-1., synb=-2., vns=-1.6, hpg=-1.5, glass=-1, clap=-1)
T = dict(kick=-13.2, sub=-15., synb=-17.6, snare=-19., clap=-18.5, ghosts=-25.5, heels=-27, hat=-28, ohat=-23.5, tamb=-27, tri=-31, crash=-26, boom=-22, fan=-22, tom=-22, rise=-26,
         vns=-15.9, vas=-21.5, top=-22, hpl=-23.5, stack=-23, chug=-22.5, hpg=-23.5, hpr=-25.5, glass=-27, sing=-17.8, oom=-23, pah=-24, knock=-22.5, brass=-23)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.75, hold=.03, rel=.07), synb=dict(hp=95, mono=1, pump=.55, hold=.02, rel=.07, eq=[("peak", 900, .9, 2.)]), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.28, hp=380), ghosts=dict(hp=250, room=.12), heels=dict(hp=350, room=.15), hat=dict(hp=5000, lp=11500, soft=-5), ohat=dict(hp=3800, lp=11000, soft=-6, pump=.4), tamb=dict(hp=3500, lp=11500), tri=dict(hp=2500, lp=11000), crash=dict(hp=350, lp=10000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), fan=dict(hp=900, lp=9000, room=.1), tom=dict(soft=-2, room=.25, punch=3), rise=dict(hp=700, lp=9000),
          vns=dict(hp=230, soft=-3, punch=2., room=.26, plate=.16, eq=[("peak", 2900, 1., -1.5), ("peak", 700, .9, 1.5)]), vas=dict(hp=160, room=.22, plate=.08, soft=-4, punch=2), top=dict(hp=500, lp=10000, room=.2, plate=.18, soft=-4), hpl=dict(hp=350, lp=9500, room=.1), stack=dict(hp=180, lp=5000, pump=.35, room=.06, wide=.4), chug=dict(hp=110, soft=-3, punch=2, room=.12, pump=.3), hpg=dict(hp=300, lp=10000, room=.12, plate=.10, soft=-5), hpr=dict(hp=350, lp=9500, plate=.10, pump=.3), glass=dict(hp=1200, lp=11000, plate=.16, echo=.12), sing=dict(hp=170, room=.24, plate=.30, echo=.06, eq=[("peak", 2900, 1., -2.)]), oom=dict(hp=60, pump=.4, room=.1), pah=dict(hp=250, room=.15, plate=.1), knock=dict(hp=350, room=.1, pump=.3), brass=dict(hp=100, room=.18, pump=.25, eq=[("peak", 1500, .9, 2.)]))
