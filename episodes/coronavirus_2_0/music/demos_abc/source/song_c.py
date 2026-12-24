"""C - THE HEADLINE. Strutting brass funk, four on the floor. 132 BPM, F minor, 16ths swung .57.
THE TUNE IS THE SENTENCE. A trumpet and a trombone with a rubber plunger in front of the bell read the news out loud, one note per syllable, in the rhythm in which it is spoken:
    CHI - na  just  DROPPED . . . . co- | RO . na VI . rus . TWO . POINT . OH
     F    Eb   F    F(an octave down)   Ab | Bb  Bb  B    C     Eb    C     F
On "dropped" the line drops an octave, with the bass. "Corona" creeps up by semitones. "TWO POINT OH" is three hits by the entire band. Form: A A B A, two bars each."""
from corona import *
BPM, SW, UP, LUFS, CEIL, LOOP = 132, .57, 0, -12.5, -2.4, False
NAME = "CORONAVIRUS_2_0_C"; LENGTH = 15.; IBARS = 2; FINAL = (7, 12)
A1 = "0 1.6 F5 1. s1 n | 2 1.5 Eb5 .88 n | 4 1.5 F5 .95 n | 6 4.6 F4 1. s-12 S v n | 14 1.7 Ab4 .85 n"; A2 = "0 2.6 Bb4 1. n | 3 .85 Bb4 .85 n | 4 1.6 B4 .92 n | 6 1.5 C5 .95 n | 8 1.4 Eb5 1. n s1 | 10 1.4 C5 .95 n | 12 2.6 F5 1. n s2 v"
B1 = "0 1.6 Ab5 1. s1 n | 2 1.5 F5 .88 n | 4 1.5 Ab5 .95 n | 6 4.6 Ab4 1. s-12 S v n | 14 1.7 Bb4 .85 n"; B2 = "0 2.6 C5 1. n | 3 .85 C5 .85 n | 4 1.6 Db5 .92 n | 6 1.5 D5 .95 n | 8 1.4 E5 1. n s1 | 10 1.4 C5 .95 n | 12 2.6 G5 1. n s2 v"
LEAD = {0: A1, 1: A2, 2: A1, 3: A2, 4: B1, 5: B2, 6: A1, 7: A2.replace("12 2.6 F5", "12 5. F5")}
CH = {"Fm9": "Ab3 C4 Eb4 G4", "Bb13": "Ab3 C4 D4 G4", "Eb9": "G3 Bb3 Db4 F4", "C7": "G3 Bb3 E4", "Db9": "F3 B3 Eb4 Ab4", "C7#9": "E3 Bb3 Eb4 G4"}
PLAN = {0: [(0, "Fm9")], 1: [(0, "Bb13"), (8, "Eb9"), (10, "C7"), (12, "Fm9")], 4: [(0, "Db9")], 5: [(0, "C7#9"), (8, "C7")]}; PLAN[2] = PLAN[6] = PLAN[0]; PLAN[3] = PLAN[7] = PLAN[1]
chord = lambda b, st: [nn(x) for x in CH[[c for s, c in PLAN[b] if s <= st][-1]].split()]
F_ = "0 1.6 F1 1. | 2 .9 F1 .85 | 3 .9 F2 1. | 4 .9 F1 .9 | 5 .8 Eb2 .9 | 6 3. F2 1. >F1 | 10 .9 Ab1 .92 | 11 1.4 Bb1 1. | 13 .8 B1 .92 | 14 1.7 C2 1."; G_ = "0 1.6 Bb1 1. | 2 .9 Bb1 .85 | 3 .9 Bb2 1. | 4 1.6 B1 .95 | 6 1.6 C2 .95 | 8 1.3 Eb2 1. | 10 1.3 C2 1. | 12 1.7 F1 1."
BASS = {0: F_, 1: G_, 2: F_, 3: G_ + " | 14 .9 Ab1 .95 | 15 .9 C2 .95", 4: "0 1.6 Db2 1. | 2 .9 Db2 .85 | 3 .9 Db3 1. | 4 .9 Db2 .9 | 5 .8 B1 .9 | 6 3. Ab2 1. >Ab1 | 10 .9 B1 .92 | 11 1.4 Db2 1. | 13 .8 Db2 .92 | 14 1.7 Bb1 1.",
        5: "0 1.6 C2 1. | 2 .9 C2 .85 | 3 .9 C3 1. | 4 1.6 Db2 .95 | 6 1.6 D2 .95 | 8 1.3 E2 1. | 10 1.3 C2 1. | 12 1.4 G1 1. | 14 .9 C2 .95 | 15 .9 E2 .95", 6: F_, 7: G_.replace("12 1.7 F1 1.", "12 5. F1 1.")}


def rhythm(D):
    KK = dict(f1=47, f0=205, tp=.023, hold=.055, dec=.095, length=.34, g=1.8, click=.32, real=.55)
    for b in range(8):
        full = b >= 2; tag = b % 2 == 1; end = 13 if b == 7 else 16; cut = lambda p: "".join(c if i < end else "." for i, c in enumerate(p.replace(" ", "")))
        thump(D, b, (0, 4, 8, 12), 1., **KK)
        if tag: thump(D, b, (10,), .85, **KK)
        if full: smack(D, b, (4, 12), 1., .9, .9, crowd=.6, synth=.3); hits(D, b, cut("..3. .4.5 ..3. .4.4" if not tag else "..3. .4.. .... ...."), "sn_g", "ghosts", 1., .05)
        else: smack(D, b, (4, 12), .55, .7, .5, crowd=.8, synth=.2)
        if tag:                                                          # TWO, POINT, OH: hands and boots
            for st in (8, 10, 12):
                for p in (-.6, -.2, .25, .6): D.add("tag", drum("clap_g", .95) * 10, D.t(b, st) + abs(D.hum(.005)), .8 if full or st == 12 else .28, p)
                D.add("tag", drum("stomp2", .95) * 10, D.t(b, st), .9 if full or st == 12 else .3, 0.)
        hats(D, b, cut("8374 8364 8374 8364" if full else "6.4. 6.4. 6.4. 6.4."), "hh_c", "hat", -.25, hum=.0022)
        if full: hats(D, b, cut(".... ..9. .... ..9." if not tag else ".... ..9. .... ...."), "hh_o", "ohat", -.2, .14)
        hits(D, b, cut("5.75 5.75 5.75 5.75"), "egg", "egg", 1. if full else .7, .45, hum=.0025)
        if full: hits(D, b, cut("..5. .7.. 5..7 .87." if not tag else "..5. .7.. ...."), "conga", "conga", 1., -.4); hits(D, b, cut(".4.. 4.4. .4.. 4..4"), "conga_m", "conga", .7, -.4)
    for b in (1, 3, 5):
        for i, (s, n, q) in enumerate(((13, "sn", 0), (14, "tom_h", 1), (15, "tom_l", 0), (15.5, "tom_l", -2))): D.add("fill", drum(n, .8 + .05 * i, pitch=q) * 10, D.t(b, s), .8 if b > 1 else .7, (-.2, -.4, .2, .4)[i])
    for b, v in ((2, .95), (6, .95)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., .1); D.add("boom", drum("gran", .8, idx=5) * 10, D.t(b), v)
    D.add("crash", drum("crash", .95) * 10, D.t(7, 12), 1., -.1); D.add("boom", drum("gran", .8, idx=5) * 10, D.t(7, 12), 1.)
    for b in (0, 2, 4, 6): D.add("dive", sub808(41 if b != 4 else 44, .5, glide=29 if b != 4 else 32, gt=.12, g=1.9, dec=.4, harm=.5), D.t(b, 6), 1.)        # "dropped"
    D.add("rise", swell(.42, 31, 700, 7500, 2.4), D.t(2) - .425); D.add("rise", swell(.42, 32, 700, 7500, 2.4), D.t(6) - .425)
    L = basslines(D, BASS, .92); subline(D, L, bal=.55, g=1.5, dec=.75, punch_=9, harm=.25)
    for i, (t, d, m, to, v) in enumerate(L): bd = [(0, 0), (.4 * d, 0), (.75 * d, to - m)] if to else None; D.add("bass", bass_note(dict(jbass=.9, pick=.4), m, d, v, i, sub=0., bright=1.2, pop=.8 if m >= 45 else .3) if not to else drive(hp(play("jbass", m, d + .02, v, i, .05, bd, tilt=False) * 9, 80), 1.5, .08) * .6, t)
    return D


def tune(D):
    sg = lines(D, LEAD); dn = [(t, d, m - 12, v, f) for t, d, m, v, f in sg]
    x = 1. * track(D, blow(sg, "tpt_f", bite="tpt", bg=.5, scoop=.8, vib=.2, rate=5.6, wake=.14)) + .8 * track(D, blow([z for z in dn if z[0] >= D.t(2) - .01], "tbn_s", bite="tbn", bg=.5, scoop=.8, vib=.3, rate=5.6, wake=.14)); D.add("talk", degrit(ST(plunger(D, x, sg)), 14.), 0.)
    late = [z for z in sg if z[0] >= D.t(2) - .01]; ld = [(t, d, m - 12, v, f) for t, d, m, v, f in late]                       # from bar 3 the open horns stand behind the reader
    lay(D, "open", blow(late, "tpt_f", idx=1, bite="tpt", scoop=.6, vib=.2), 1., -.35, .004); lay(D, "open", blow(ld, "sax", idx=1, scoop=1., vib=.2), .9, .3, .002); lay(D, "open", blow(ld, "tbn_s", idx=1, bite="tbn", scoop=.6, vib=.2), .8, .1, .006)
    for b in (1, 3, 5, 7):                                                # the three hits, harmonised
        for st, l in ((8, 1.3), (10, 1.3), (12, 1.5 if b != 7 else 4.6)): section(D, "brass", ["tbn", "tbn", "tpt", "tpt"], b, st, l, [nn(x) for x in "Ab3 C4 F4 C5".split()] if (b, st) == (7, 12) else chord(b, st), 1. if b > 1 or st == 12 else .4, .5, 1.5 if b != 7 else 0., "brass")
    for b in range(8):                                                    # the wah guitar answers in the hole after "dropped", then keeps time
        w = np.zeros(int(D.d(b, 0, 16) * SR) + 9600); hit = {2: .7, 3: .8, 8: 1., 9: .8, 11: 1., 13: .9} if b % 2 == 0 else {2: .8, 3: .7, 5: .9}
        for st in range(16 if b % 2 == 0 else 7):
            y = gtr_chord([m + 12 for m in chord(b, st)][:3], D.d(b, st, .8), hit[st], st % 2 == 1, st, strum=.006) if st in hit else drum("chuck", .8) * 7 * .55
            i = int((D.t(b, st) - D.t(b, 0) + max(D.hum(.002), 0)) * SR); w[i:i + len(y)] += y[: len(w) - i]
        D.add("wah", wah(w, D.t(b, 0), BPM, 480, 2300, 2.6, 1., .1), D.t(b, 0), 1. if b > 1 else .7, -.5)
        for st in ((0, 3, 9, 11, 13) if b % 2 == 0 else (0, 3, 6)): D.add("clavi", sum(key("clavi", m, D.d(b, st, .8), .95, 0) for m in chord(b, st)[:3]) / 1.7, D.t(b, st), 1. if b > 1 else .7, .5)
    for b in (4, 5):                                                      # B part: strings climb behind the news
        strings(D, "str", b, 0, 15 if b == 4 else 7.5, [nn(x) for x in ("Eb5 Ab5" if b == 4 else "Bb4 G5").split()], .9, att=.05, swell=.3)
    for i, m in enumerate("C5 D5 E5 F5 G5 Ab5".split()): D.add("vns", vsec(nn(m), .12, .8 + .03 * i, i), D.t(6) - (6 - i) * .072, 1.)
    for b in (6, 7): [spic(D, "vns", b, st, m, v, "vn_sp", .17) for st, l, m, v, f in line(LEAD[b])]
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = .9; D.echo = .75; rhythm(D)
    if only != "db": tune(D)
    for b, st, w, k in ((0, 0, "CHI-na just", 2), (0, 6, "DROPPED: everything falls an octave", 3), (1, 8, "TWO", 2), (1, 10, "POINT", 2), (1, 12, "OH", 3), (2, 0, "FULL BAND reads the headline / title", 3), (2, 6, "DROPPED", 3), (3, 8, "TWO POINT OH", 3), (4, 0, "breaking news: a third higher", 3), (4, 6, "DROPPED", 2), (5, 8, "TWO POINT ... OH?", 3), (6, 0, "headline again, everybody", 3), (7, 8, "TWO POINT", 3), (7, 12, "OH: final hit", 3)): D.mark(b, st, w, k)
    return D


TONE = house(-3., 1.5); OCT = 12; TUNED = [("talk", 0), ("open", 0)]; PARTS = [("lead", "talk"), ("bass", "sub")]; LEADS = ["talk", "open"]
INTRO = dict(kick=-.8, sub=-1., bass=-1., talk=-1., wah=-1.5, clavi=-2., brass=-1.)
T = dict(kick=-12.7, sub=-13.5, bass=-17.2, dive=-19, snare=-19.5, clap=-21.5, tag=-20.5, ghosts=-27.5, hat=-27, ohat=-26.5, egg=-29, conga=-24.5, fill=-21, crash=-27, boom=-22, rise=-27,
         talk=-13.0, open=-17.8, brass=-22, wah=-24.5, clavi=-26.5, str=-24.5, vns=-24)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.5, hold=.02, rel=.07), dive=dict(mono=1, lp=600, pump=.3), bass=dict(hp=88, lp=5200, mono=1, pump=.3, hold=.015, rel=.06, squash=(-24, 4., .004, .08, .5, 5), eq=[("peak", 900, .9, 3.)]), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.25, hp=380), tag=dict(soft=-3, room=.3, hp=70), ghosts=dict(hp=250, room=.12), hat=dict(hp=5000, lp=11500, soft=-5), ohat=dict(hp=3800, lp=11000, soft=-6), egg=dict(hp=3500, lp=11500), conga=dict(hp=90, room=.12, punch=2), fill=dict(soft=-2, room=.22, punch=2), crash=dict(hp=350, lp=9500, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=700, lp=8000),
          talk=dict(hp=180, room=.16, plate=.08, echo=.04, eq=[("peak", 1400, .8, 1.5), ("highshelf", 4500, .7, -5.)]), open=dict(hp=130, room=.18, plate=.08, soft=-3), brass=dict(hp=120, room=.18, plate=.08, soft=-3), wah=dict(hp=250, room=.08), clavi=dict(hp=200, room=.08, eq=[("peak", 1800, .8, 2.)]), str=dict(hp=300, plate=.2, pump=.3), vns=dict(hp=300, room=.2, plate=.15))
