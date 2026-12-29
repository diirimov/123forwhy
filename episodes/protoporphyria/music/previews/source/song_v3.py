"""V3 - BLOOD MOON. 130 BPM, F minor. Slow above, fast below.
TUNE  C - - - - - Db . C - - Ab - - Bb . | Ab - - G - - F - - - - - G . Ab .     one violin that leans on the neighbour note and sinks
      Bb - - - - - C . Db - - E - - Db . | C - - - ...  the augmented second (D flat - E) is the scent of the piece
FLOOR rubber bass in rolling sixteenths; a string figure of five notes that turns against the four of the drums (it comes round every five beats' worth, reset each two bars)
CHOIR sopranos and altos far away on open 'Aaah', two long notes per bar at most, never doubled by another held sound in their register."""
from studio import *
def song():
    D = Song("PROTOPORPHYRIA_V3_BLOOD_MOON", 130, 2, 12, .52)
    A = {0: "0 6 C6 1 | 6 2 Db6 .85 | 8 3 C6 .95 | 11 3 Ab5 .9 | 14 2 Bb5 .85", 1: "0 3 Ab5 1 | 3 3 G5 .85 | 6 5.5 F5 1 | 12 2 G5 .85 | 14 2 Ab5 .9",
         2: "0 6 Bb5 1 | 6 2 C6 .85 | 8 3 Db6 .98 | 11 3 E6 1 | 14 2 Db6 .9", 3: "0 6.5 C6 1 | 8 2 B5 .8 | 10 2 C6 .85 | 12 2 G5 .85 | 14 2 E5 .85",
         4: "0 6 F6 1.02 | 6 2 E6 .85 | 8 3 F6 .95 | 11 3 Db6 .9 | 14 2 C6 .85", 5: "0 3 Bb5 1 | 3 3 Ab5 .85 | 6 5.5 F5 1 | 12 2 Ab5 .85 | 14 2 C6 .9",
         6: "0 6 Bb5 1 | 6 2 Db6 .9 | 8 3 F6 1 | 11 3 Gb6 1.02 | 14 2 F6 .9", 7: "0 6.5 E6 1 | 8 2 Db6 .85 | 10 2 C6 .85 | 12 2 Bb5 .85 | 14 2 G5 .85",
         8: "0 3 Ab5 1 | 3 3 C6 .9 | 6 5 F6 1.02 | 11 3 Eb6 .9 | 14 2 Db6 .85", 9: "0 3 C6 1 | 3 3 Db6 .9 | 6 5 Ab5 1 | 11 3 Bb5 .9 | 14 2 C6 .85", 10: "0 3 Db6 1 | 3 3 C6 .9 | 6 5 Bb5 1 | 11 3 Gb5 .9 | 14 2 Bb5 .85", 11: "0 3 G5 1 | 3 3 Bb5 .9 | 6 5 Db6 1 | 11 3 C6 .9 | 14 2 E6 .9"}
    CH = dict(Fm=("F1", (65, 72, 68, 77, 72), "F3 C4 F4", ("C5", "F5")), Db=("Db2", (65, 73, 68, 77, 73), "Ab3 Db4 F4", ("Db5", "F5")), Bbm=("Bb1", (65, 70, 73, 77, 70), "Bb3 Db4 F4", ("Db5", "F5")), C=("C2", (64, 72, 67, 76, 70), "G3 C4 E4", ("C5", "E5")), Gb=("Gb1", (66, 73, 70, 78, 73), "Bb3 Db4 Gb4", ("Db5", "Gb5")), Ab=("Ab1", (63, 72, 68, 75, 72), "Ab3 C4 Eb4", ("C5", "Eb5")))
    PL = {-2: "Fm", -1: "C", 0: "Fm", 1: "Db", 2: "Bbm", 3: "C", 4: "Fm", 5: "Db", 6: "Gb", 7: "C", 8: "Fm", 9: "Ab", 10: "Gb", 11: "C"}; notes = lambda x: [nn(q) for q in x.split()]
    # under the narrator: the violin sings the tune at once, the string figure already turns, organ and women behind the moon
    legato(D, "i_violin", D.line(-2, A[0], "tune (violin)") + D.line(-1, "0 3 Ab5 1 | 3 3 G5 .85 | 6 4 E5 1 | 10 1.4 G5 .9", "tune (violin)"), vib=.18)
    def figure(bus, b, s0, s1, g=1.):
        f = CH[PL[b]][1]
        for s in range(s0, s1): k = ((b % 2) * 16 + s) % 5; m = f[k]; a = (1., .62, .72, .85, .6)[k] * (1.1 if s % 4 == 0 else 1.); D.add(bus, short([m], a, s + b, "sp", .12), D.t(b, s) - .008, g); D.add(bus, st(S.play("vn_pz" if m >= 67 else "va_pz", m, .12, 1., s, .07, tilt=False), (.5, -.5)[s % 2]), D.t(b, s) - .003, .6 * a * g)
    figure("i_figure", -2, 0, 16); figure("i_figure", -1, 0, 13)
    for b, ms, s1 in ((-2, "F2 C3 F3", 16), (-1, "C3 E3 G3", 12)): D.add("i_organ", organ(notes(ms), D.d(b, 0, s1 - .5), 1., att=.03), D.t(b))
    HI = {-2: "0 8 C5 .8 | 8 8 Db5 .9", -1: "0 8 E5 1 | 8 5 C5 .95", 0: "0 8 C5 | 8 4 Db5 | 12 4 C5", 1: "0 10 Db5 | 10 6 C5", 2: "0 8 Db5 | 8 8 F5", 3: "0 10 E5 | 10 6 C5", 4: "0 8 F5 | 8 4 G5 | 12 4 F5", 5: "0 10 F5 | 10 6 Eb5", 6: "0 8 Db5 | 8 8 Gb5", 7: "0 10 G5 | 10 6 E5", 8: "0 8 C5 | 8 4 Db5 | 12 4 C5", 9: "0 10 Eb5 | 10 6 C5", 10: "0 8 Db5 | 8 8 Bb4", 11: "0 10 C5 | 10 6 E5"}
    LO = {-2: "0 8 Ab4 .8 | 8 8 Bb4 .9", -1: "0 8 C5 1 | 8 5 G4 .95", 0: "0 8 Ab4 | 8 4 Bb4 | 12 4 Ab4", 1: "0 10 Ab4 | 10 6 Ab4", 2: "0 8 Bb4 | 8 8 Db5", 3: "0 10 C5 | 10 6 Bb4", 4: "0 8 C5 | 8 4 Db5 | 12 4 C5", 5: "0 10 Db5 | 10 6 C5", 6: "0 8 Bb4 | 8 8 Db5", 7: "0 10 E5 | 10 6 C5", 8: "0 8 Ab4 | 8 4 Bb4 | 12 4 Ab4", 9: "0 10 C5 | 10 6 Ab4", 10: "0 8 Bb4 | 8 8 Gb4", 11: "0 10 G4 | 10 6 C5"}
    def choir(bus, bars, g=1.):
        hi = [z for b in bars for z in D.line(b, HI[b], "choir (sopranos and altos)")]; lo = [z for b in bars for z in D.line(b, LO[b], "choir (altos)")]; women(D, bus, hi, "roys_f", -.45, g); women(D, bus, hi, "roya_f", .45, .8 * g); women(D, bus, lo, "roya_mf", 0., .7 * g)
    choir("i_choir", (-2, -1))
    for b in (-2, -1):
        for s, g in ((0, 1.), (3, .55), (8, .9), (11, .55)): D.add("i_heart", st(S.drum("gran", .95, idx=5, pitch=2, length=.4)), D.t(b, s), g)
        for s in range(2, 16 if b == -2 else 12, 4): D.add("i_perc", st(S.drum("wood", .7, pitch=-4), .4), D.t(b, s), .8); D.add("i_perc", st(S.drum("shaker_s", .7), -.4), D.t(b, s))
    for i, x in enumerate((1, 1, 1)): D.add("i_perc", st(S.drum("tom_l", .6 + .15 * i), .2 * (i - 1)), D.t(-1, 13 + i * .9), .9 + .3 * i)
    D.mark(-2, 0, "the violin tune, the turning string figure, organ and distant women, under the narrator"); D.mark(0, 0, "DROP: rolling bass, club kick")
    ROLL = ("1 .8 0 .7 .3 | 2 .9 0 1 1 | 3 .8 12 .85 .8 | 5 .8 0 .7 .3 | 6 .9 0 1 1 | 7 .8 7 .8 .6 | 9 .8 0 .7 .3 | 10 .9 0 1 1 | 11 .8 12 .85 .8 | 13 .8 0 .7 .3 | 14 .9 0 1 1 | 15 .8 10 .85 .8", "1 .8 0 .7 .3 | 2 .9 0 1 1 | 3 .8 7 .8 .6 | 5 .8 0 .7 .3 | 6 .9 12 .95 1 | 7 .8 0 .8 .5 | 9 .8 0 .7 .3 | 10 .9 0 1 1 | 11 .8 7 .8 .6 | 13 .8 12 .8 .7 | 14 .9 L 1 1 | 15 .8 L .9 .8")
    for b in range(D.nb):
        r = nn(CH[PL[b]][0]); nx = nn(CH[PL[(b + 1) % 12]][0])
        for s in (0, 4, 8, 12): D.kicks.append(D.t(b, s)); D.add("kick", kick(45., .034, .072, .28), D.t(b, s))
        for z in ROLL[b % 2].split(" | "):
            q, l, iv, v, br = z.split(); q, l, v, br = map(float, (q, l, v, br)); m = (nx + (1 if q == 15 else 2) if nx <= r else nx - (1 if q == 15 else 2)) if iv == "L" else r + int(iv); t, d = D.t(b, q), D.d(b, q, l); D.add("bass", bass_roll(m, d * .97, v, br), t); D.notes.append(dict(part="bass", bar=b, step=q, t=round(t, 4), dur=round(d, 4), midi=m, vel=v))
        for s in (4, 12): D.add("clap", clap(b * 2 + s // 12, 1., .6), D.t(b, s))
        for s in range(16):
            if s % 4 == 2: D.add("hats", st(hp(S.drum("hh_o", .85, length=.19), 3500), .15), D.t(b, s))
            else: D.add("hats", st(hp(S.drum("hh_c", (.7, .4, 0, .55)[s % 4]), 5500), -.3), D.t(b, s), (.4, .28, 0, .42)[s % 4])
            D.add("shake", st(S.drum("shaker_s", .8), .5), D.t(b, s) - .004, (.4, .35, .9, .5)[s % 4])
        for s, g in ((3, 1.), (6, .7), (10, .8), (13, .6)): D.add("perc", st(S.drum("wood", .75, pitch=-4 if s % 2 else -7), .45), D.t(b, s), g)
        for s, g in ((7, .7), (11, .6), (14, .9), (15, .7)): D.add("perc", st(S.drum("conga" if s != 14 else "tumba", .7), -.4), D.t(b, s), g)
        if b % 4 == 3: [D.add("perc", st(S.drum("frame_sm", .9), .3 * (-1) ** s), D.t(b, s), .9) for s in (12, 13, 15)]
    for b, g in ((0, 1.), (4, .55)): D.add("hit", st(S.drum("gran", .95, idx=5)), D.t(b), g); D.add("hit", st(hp(S.drum("piatti", .99), 500), -.1), D.t(b), .4 * g); D.add("hit", st(S.play("tube", 65, 2., 1., 0, .4, tilt=False), .2), D.t(b), .35 * g)
    T = [z for b in range(D.nb) for z in D.line(b, A[b], "tune (violin)")]; legato(D, "violin", T, vib=.22)
    for i, (t, d, m, v, q, _) in enumerate(T): D.add("section", violins(m, min(d, .45), v, i, leg=.8, solo=0., bite=.4, sec=.35), t - .008); D.add("section", harpsi(m - 12, .2, v, i, ring=.30, four=.65), t, .6)
    legato(D, "violin2", [z for b in range(4, D.nb) for z in D.line(b, A[b])], g=.5, p=.35, vib=.16, idx=3)
    for b in range(D.nb):
        figure("figure", b, 0, 16); o = notes(CH[PL[b]][2])
        for s in (2, 6, 10, 14): D.add("organ", organ(o, D.d(b, s, 1.25), 1. if s in (6, 14) else .8, True, rel=.05), D.t(b, s))
    choir("choir", range(D.nb))
    LV = dict(kick=-13.6, bass=-13.6, clap=-20.8, hats=-26.5, shake=-32., perc=-25.5, hit=-25., violin=-12.2, violin2=-24., section=-21.5, figure=-23.5, organ=-26., choir=-21.2,
              i_violin=-18.4, i_figure=-22.8, i_organ=-25., i_choir=-22.5, i_heart=-25., i_perc=-31.)
    KEY = [("choir", (900, 3200), 2.5)]
    FX = dict(kick=dict(mono=1), bass=dict(mono=1, dip=(.92, .055, .05)), clap=dict(room=1.), hats=dict(hp=4500, lp=13000), shake=dict(hp=3500, lp=12500), perc=dict(hp=180, room=.7), hit=dict(hp=40, room=.4, hall=.6),
              choir=dict(hp=280, eq=[("peak", 1100, .9, 2.), ("peak", 2900, .8, 2.), ("highshelf", 7000, .7, -1.)], hall=1.6, dip=(.25, .03, .16)), violin=dict(hp=260, degrit=8, eq=[("peak", 3000, .9, -2.), ("highshelf", 7000, .7, -3.)], hall=1.2, room=.3), violin2=dict(hp=350, degrit=8, hall=1.4), section=dict(hp=250, hall=.7, key=KEY), figure=dict(hp=380, eq=[("highshelf", 7000, .7, -2.)], hall=.5, dip=(.25, .02, .08), key=KEY), organ=dict(hp=150, lp=4500, hall=.9, dip=(.4, .03, .08), key=KEY),
              i_violin=dict(hp=250, degrit=8, eq=[("peak", 3000, .9, -1.)], hall=1.5), i_figure=dict(hp=300, hall=.7), i_organ=dict(hp=90, lp=3500, hall=.8), i_choir=dict(hp=280, eq=[("peak", 1100, .9, 2.), ("peak", 2900, .8, 2.)], hall=1.8), i_heart=dict(hp=45, lp=900), i_perc=dict(hp=120, room=.8))
    STEMS = dict(kick="kick", bass="bass", percussion="clap hats shake perc hit fx_room", violin="violin violin2 section", strings="figure", organ="organ", choir="choir", hall="fx_hall", opening="i_violin i_figure i_organ i_choir i_heart i_perc")
    return D, LV, FX, STEMS, dict(hall_t=1.8, hall_g=-13.5)
