"""V3 - THE RIPPER'S DANCE. 138 BPM, F minor, straight. Eight bars and a last waltz bar.
THE IDEA  a Victorian waltz with its last beat cut off. Oom-pah-pah, oom-pah-pah, oom-pah - and the blade. 3 + 3 + 2 eighths = one bar of four-on-the-floor, so the ballroom
          limps and the club does not. Only the very last bar gives the missing beat back.
THE TUNE  a playground skip that stumbles upstairs by semitones:  C C Ab | B-B C Db | C -    G G E | F#-F# G Ab | (cut)    Eb Eb C | D-D Eb E | Eb -    Db Db Bb | G-G Bb Db | C -
THE CLUB  a driven kick, a street drummer's snare on the waltz (0, 6, 12) and a snarling bass that plays the OOMs. The blade falls already in bar 2, so the drop comes at 3.5 s;
          from there the strings run at double speed, and in bar 4 the bass and the trombones talk back."""
from ripper import *
BPM, SW, LUFS, CEIL, LOOP, UP = 138, .5, -12.5, -1.8, False, 0
NAME = "JACK_THE_RIPPER_V3_THE_RIPPERS_DANCE"; LENGTH = 15.
W = "0 1.5 {} 1. | 2 1.4 {} .8 | 4 1.5 {} .8 | 6 .9 {} 1. | 7 .8 {} .85 | 8 1.5 {} .85 | 10 1.6 {} .85 | 12 3.3 {} 1."
TUNE = {0: W.format(*"C6 C6 Ab5 B5 B5 C6 Db6 C6".split()), 1: W[:W.rindex(" |")].format(*"G5 G5 E5 F#5 F#5 G5 Ab5".split()).replace("E5 .8", "E5 1."), 3: "0 1.5 G5 1. | 2 1.4 G5 .85 | 4 1.5 E5 .95 | 12 .9 G5 .9 | 13 .9 Bb5 .9 | 14 .9 C6 .95 | 15 .9 D6 1.", 4: W.format(*"Eb6 Eb6 C6 D6 D6 Eb6 E6 Eb6".split()),
        5: W.format(*"Db6 Db6 Bb5 G5 G5 Bb5 Db6 C6".split()), 7: "0 1.5 E6 1. | 2 1.4 E6 .85 | 4 1.5 C6 .85 | 6 .9 Db6 1. | 7 .8 Db6 .85 | 8 1.5 C6 .9 | 10 1.6 Bb5 .9 | 12 1.2 C6 .95 | 13.333 1.2 E6 .95 | 14.667 1.2 G6 1.", 8: "0 1.6 F6 1. | 2 1.4 C6 .85 | 4 5. F6 1."}
TUNE |= {2: TUNE[0], 6: TUNE[0].replace("12 3.3 C6 1.", "12 1.7 C6 1. | 14 1.7 F6 1. g")}
FAST = {2: "C6 C6 C6 C6 Ab5 Ab5 B5 B5 C6 C6 Db6 Db6 C6 B5 C6 G5", 3: "G5 G5 G5 G5 E5 E5 . . . . . . G5 Bb5 C6 D6", 4: "Eb6 Eb6 Eb6 Eb6 C6 C6 D6 D6 Eb6 Eb6 E6 E6 Eb6 D6 Eb6 Bb5", 5: "Db6 Db6 Db6 Db6 Bb5 Bb5 G5 G5 Bb5 Bb5 Db6 Db6 C6 C6 G5 C6",
        6: "C6 C6 C6 C6 Ab5 Ab5 B5 B5 C6 C6 Db6 Db6 C6 C6 F6 F6", 7: "E6 E6 E6 E6 C6 C6 Db6 Db6 C6 C6 Bb5 Bb5 . . . ."}
ROOT = ("F1", "C2", "F1", "C2", "Ab1", "Bb1", "F1", "C2", "F1"); WAY = ("Db2", "", "Db2", "", "A1", "G1", "Db2", "")
FM, C7, AB, DI = "Ab3 C4 F4", "Bb3 C4 E4", "Ab3 C4 Eb4", "Bb3 Db4 G4"
PAH = (FM, C7, FM, C7, AB, DI, FM, C7)
BR = {"F": "F2 C3 Ab3 C4 F4", "B": "F2 B2 Ab3 B3 F4", "C": "C3 G3 Bb3 E4", "F#": "C3 F#3 A3 Eb4", "A": "Ab2 Eb3 C4 Eb4", "D": "Ab2 D3 B3 F4", "E": "Bb2 G3 Db4 E4", "G": "G2 E3 Bb3 Db4", "9": "C3 G3 Bb3 Db4"}
HITS = ((0, 0, 1.4, "F", 1.), (0, 6, .9, "B", .8), (1, 0, 1.4, "C", .9), (1, 6, .9, "F#", .95), (1, 8, 1.4, "C", .95), (1, 10, 1.4, "C", 1.), (2, 0, 1.6, "F", 1.), (2, 6, .9, "B", .9), (2, 12, 2.4, "F", 1.), (3, 0, 1.6, "C", 1.), (3, 12, .9, "C", .85), (3, 14, .9, "C", .95), (4, 0, 1.6, "A", 1.), (4, 6, .9, "D", .9), (4, 12, 1.4, "A", 1.),
        (5, 0, 1.6, "E", 1.), (5, 6, .9, "G", .9), (5, 12, 1.4, "C", .95), (5, 14, 1.4, "C", .9), (6, 0, 1.6, "F", 1.), (6, 6, .9, "B", .9), (6, 12, 1.5, "F", 1.), (6, 14, 1.5, "B", 1.), (7, 0, 1.6, "C", 1.), (7, 6, .9, "9", .95), (7, 12, 1.1, "C", .9), (7, 13.333, 1.1, "C", .95), (7, 14.667, 1.1, "C", 1.))
DROP = (2, 3, 4, 5, 6, 7); TRI = (12, 13.333, 14.667)


def hard(length=.36): return over(kick(48, 260, .018, .055, .060, length, 2.6, .5, .30, 1200.), lambda u: np.tanh(1.7 * u) / np.tanh(1.7))


def rhythm(D):
    for b in range(8):
        drop = b in DROP; stop = 12 if b == 1 else 16; c = lambda p: "".join(q if i < stop else "." for i, q in enumerate(p.replace(" ", "")))
        for s in (0, 4, 8, 12):
            if s < stop: t = D.t(b, s); D.add("kick", hard(), t, 1.); D.add("kick", flt(drum("kick_r", .95), 70, 6000) * 2, t, 1.); D.kicks.append(t); D.note("kick", b, s, 1, 36, 1.)
        backbeat(D, b, [s for s in (4, 12) if s < stop], "sn_rim", True, 1., .8)
        put(D, "ohat", "hh_o", b, c("..8. ..8. ..8. ..8."), 1., .15, length=.10)
        put(D, "hat", "hh_c", b, c("5.4. 5.4. 5.4. 5.44") if drop else c("5.3. 5.3. 5.3. 5.33"), 1., -.25)
        put(D, "march", "rope", b, c("9.24 ..9. 24.. 9.35") if not drop else ("9.3. ..96 ..3. 9.66" if b != 7 else "9.3. ..96 ..3. ...."), 1., .1, log="march")          # a street drummer follows the waltz: 0, 6, 12
        put(D, "tamb", "tamb", b, c("..6. 6... 6.6. ..6."), 1., .4)                                                             # the pahs
    for i in range(6): D.add("march", drum("rope", .7 + .05 * i) * 10, D.t(1, 13 + i / 2), .9, .1)
    for i, s in enumerate(TRI): D.add("snare", drum("sn", .9 + .05 * i) * 10, D.t(7, s), .9); D.add("march", drum("rope", .95) * 10, D.t(7, s), 1., .1)
    for b, v in ((0, .8), (2, 1.), (6, 1.), (8, 1.)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., -.15)
    for b, st, v in ((1, 12, 1.), (3, 11, .7), (5, 14, .8), (8, 4, 1.)): D.add("whip", drum("slap", .9) * 10, D.t(b, st), v, .25)
    for st in (0, 4): t = D.t(8, st); D.add("kick", hard(.5), t, 1.); D.kicks.append(t)
    for b in range(9):
        r = ROOT[b]; m0 = nn(r); S_ = []; n_ = nn
        if b == 8: L = [(0, 1.6, m0, 1., None), (4, 4.6, m0, 1., None)]
        elif b == 1: L = [(0, 2.95, m0, 1., None), (3, .8, m0, .7, None), (5, .8, m0, .75, None), (6, 1.7, m0, 1., None), (8, 1.7, n_("G1"), .95, None), (10, 1.6, m0, 1., None)]
        elif b == 3: L = [(0, 2.9, m0, 1., None), (4, .9, m0, .85, None), (6, .9, m0, 1., None), (7, .9, m0, .85, None), (9, .9, m0 + 1, 1., None), (10, 1.6, m0, .95, None), (12, .9, n_("Bb1"), 1., None), (13, .9, n_("Bb1"), .85, None), (14, 1.7, n_("G1"), 1., None)]          # the bass talks back
        else:
            L = [(0, 2.95, m0, 1., None), (3, .8, m0, .7, None), (5, .8, m0, .75, None), (6, 2.95, m0, 1., m0 - 5), (9, 1.6, m0, .75, None), (11, .8, m0, .75, None)]
            if b == 7: L += [(12, 1.2, m0, 1., None), (13.333, 1.2, m0, .95, None), (14.667, 1.2, n_("E1"), 1., None)]
            else: L += [(12, 1.6, m0 if b != 5 else n_("C2"), 1., None), (14, 1.6, n_(WAY[b]), .95, None)]
        for st, l, m, v, f in L:
            d = D.d(b, st, l); t = D.t(b, st); wb = [(0, 1.), (d * .35, 1.), (d * .55, .45), (d, .9)] if l > 2 else None; S_.append((t, d, m, v, f)); D.add("bass", growl(m, d, 260, 2300 if b in DROP else 1500, .16, .45, 3.2, v, .5, .12, .35, f, .05, wb), t); D.note("bass", b, st, l, m, v)
            if b not in DROP or b == 8: D.add("tuba", key("tuba", m + 12 if m < 36 else m, min(d, .3), v, D.k("tb")), t - .006, .8); D.add("tuba", key("cb_sp", m + 12 if m < 40 else m, .16, v, D.k("cb")), t - .008, .7)
            if b == 3 and 6 <= st < 12:                                        # ... where a phone can hear it
                [D.add("talk", y, t, .8) for y, _ in saws([(0, d, m + 24, v, [])], 1700, voices=5, det=.18, env=2.2, res=.25, seed=int(st), rel=.02)]; [D.add("talk", horn("tbn", m + q, d, v, D.k("tk"), .8, 0), t, 1., p) for q, p in ((12, -.3), (24, .3))]; D.note("talk", b, st, l, m + 12, v)
        sub_in_phase(D, S_, bal=.6, harm=.5)
    return D


def tune(D):
    sg = lines(D, TUNE); T2 = D.t(2) - .01; a = [z for z in sg if z[0] < T2]; z_ = [z for z in sg if z[0] >= T2]
    fiddle(D, "solo", [(t, d, m, v, (["u"] if d > .3 else []) + f) for t, d, m, v, f in sg], 1., 0., rel=.05)
    section_line(D, "vns", sg, v=1., body=.35, bite=1.2)
    for b in range(9):                                                        # the fairground organ, two ranks
        for st, l, m, v, fl in line(TUNE[b]):
            for q, g in ((m, .8), (m - 12, 1.)): y = play("organ", q, D.d(b, st, l) * .92, v, 0, .03, None, .05, .006, tilt=False) * 7; D.add("organ", y * (1 + .18 * np.sin(TAU * 6.4 * (np.arange(len(y)) / SR + D.t(b, st)))), D.t(b, st), g, -.15)
    for b, tx in FAST.items():                                                # the strings lose their minds: the same tune, sixteen to the bar, every second stroke an octave down
        for i, n in enumerate(tx.split()):
            if n == ".": continue
            m = nn(n) - (12 if i % 2 and not (b == 3 and i >= 12) else 0); v = (1., .7, .85, .7)[i % 4]; spic(D, "fast", b, i, m, v, "vn_sp", .10); D.add("fast", key("vsolo_sp", m, .10, v, i), D.t(b, i) - .010, .7, .3); spic(D, "fast", b, i, m - 12, v * .8, "va_sp", .10); D.note("fast", b, i, 1, m, v)
    for y, t in saws(z_, 5200, port=.03, voices=7, det=.18, env=1., seed=1, rel=.05): D.add("super", y, t, 1.)
    for y, t in saws([(t, d, m - 12, v, f) for t, d, m, v, f in z_], 4200, port=.03, voices=7, det=.16, env=1., seed=2, rel=.05): D.add("super", y, t, .9)
    for y, t in saws([(t, d, m - 12, v, f) for t, d, m, v, f in a], 2600, port=.03, voices=5, det=.14, env=1.4, seed=3, rel=.05): D.add("super", y, t, .7)
    for st, l, m, v, fl in line(TUNE[6]) + [(16 + s, *r) for s, *r in line(TUNE[7])]: b, s = 6 + int(st >= 16), st % 16; D.add("brass", horn("tpt", m - 12, D.d(b, s, l), v, D.k("tpt"), .3), D.t(b, s), .8, .2)          # trumpets take the tune for the last two bars
    s = D.t(1, 12); D.add("solo", play("violin", nn("C5"), D.beat, 1., 0, .02, [(0, 0), (D.beat * .9, 12)], .06, .01, tilt=False) * 7, s, 1.)     # one long slide up into the drop
    return D


def ballroom(D):
    for b in range(8):
        for st in (2, 4, 8, 10, 14):                                           # pah, pah
            if (b == 1 and st > 10) or (b == 3 and st in (8, 10)) or (b == 7 and st > 10): continue
            n = C({(5, 14): C7, (4, 14): "A3 C4 Eb4", (6, 14): "Ab3 B3 F4"}.get((b, st), PAH[b])); chops(D, "pah", b, (st,), n, 1. if st in (2, 8, 14) else .75, .10, "va_sp", "vn_sp", 60, log="pah")
            if b in DROP: [D.add("hoov", y, D.t(b, st), (1. if st in (2, 8, 14) else .75) / 3 ** .5) for y in [sum(saws([(0, .085, m, 1., [])], 1500, voices=5, det=.22, env=2.5, res=.2, seed=m, rel=.02)[0][0] for m in n)]]
    for b, st, l, q, v in HITS:
        brass(D, "brass", b, st, l, C(BR[q]), v, .4)
        if st == 0 or b == 1 or st > 12: D.add("timp", drum("timp", v, pitch={"F": 0, "C": -5, "F#": -5, "A": 3, "E": 5}.get(q, 0), length=.4) * 10, D.t(b, st), v)
    brass(D, "brass", 8, 0, 1.5, C("F2 C3 F3 Ab3 C4 F4"), 1.); brass(D, "brass", 8, 2, 1.2, C("C4 F4 Ab4"), .8); brass(D, "brass", 8, 4, 5., C("F2 F3 C4 Ab4 C5"), 1., .3); D.add("timp", drum("timp", 1.) * 10, D.t(8, 0), 1.); D.add("timp", drum("timp", 1.) * 10, D.t(8, 4), 1.)
    D.add("whistle", drum("whistle", .9, idx=1, length=.40) * 10, D.t(1, 12), 1., -.2); D.add("whistle", drum("whistle", .9, idx=1, length=.10) * 10, D.t(5, 12), .6, .3); D.add("whistle", drum("whistle", .9, idx=1, length=.16) * 10, D.t(5, 14), .6, .3)
    D.add("rise", riser(D.beat, 900, 9000), D.t(2) - D.beat, 1.)
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.2; D.echo = .75; rhythm(D)
    if only != "db": tune(D); ballroom(D)
    for b, st, w, k in ((0, 0, "the limping waltz over a hard kick, at once", 3), (1, 6, "three blows", 2), (1, 12, "the blade: whip, the constable's whistle, one slide up", 3), (2, 0, "DROP: strings at double speed", 3), (3, 6, "the bass and the trombones talk back", 3), (4, 0, "up a step", 2), (5, 12, "whistle, whip", 2), (6, 0, "trumpets take the tune", 3), (7, 12, "three blows in waltz time", 3), (8, 0, "oom", 3), (8, 2, "pah", 2), (8, 4, "PAH: the missing beat", 3)): D.mark(b, st, w, k)
    return D


TONE = tone(-3., 3., wide=4.)
PARTS = [("lead", "solo"), ("bass", "sub")]; LEADS = ["solo", "vns", "organ", "super", "fast"]
T = dict(kick=-10.8, sub=-16.5, bass=-15.2, tuba=-21, snare=-16.5, clap=-19.5, hat=-25, ohat=-19.5, march=-18.5, tamb=-26, crash=-25, whip=-23, solo=-19.5, vns=-22.5, organ=-25, fast=-20, super=-20, pah=-24, hoov=-24.5, talk=-17.5, brass=-20, timp=-25, whistle=-24, rise=-26)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=230, pump=.55, hold=.02, rel=.07), bass=dict(mono=1, hp=80, eq=[("peak", 125, .9, 3.)], squash=(-24, 4., .004, .08, .4, 4), pump=.45, hold=.02, rel=.07), tuba=dict(hp=110, room=.1), snare=dict(soft=-3, room=.16, punch=2), clap=dict(soft=-4, room=.2, hp=350), hat=dict(hp=5000, lp=12500, soft=-5), ohat=dict(hp=3500, lp=11500, soft=-6), march=dict(hp=250, soft=-5, room=.1), tamb=dict(hp=3500, soft=-6), crash=dict(hp=500, pump=.3), whip=dict(hp=300, room=.25, soft=-6),
          solo=dict(hp=220, room=.1, plate=.08, eq=[("peak", 2900, 1., -1.5)]), vns=dict(hp=250, room=.12, plate=.06, eq=[("peak", 3000, 1., -2.)]), organ=dict(hp=250, room=.10, soft=-6, eq=[("peak", 2500, 1., -2.)]), fast=dict(hp=300, room=.10, pump=.15), super=dict(hp=200, plate=.06, pump=.4, rel=.11), pah=dict(hp=200, room=.15), hoov=dict(hp=200, room=.08, pump=.2), talk=dict(hp=110, room=.08, pump=.15), brass=dict(hp=90, room=.15, eq=[("peak", 1500, .9, 2.)]), timp=dict(hp=50, soft=-3, room=.2), whistle=dict(hp=900, room=.25, lp=7000), rise=dict(hp=500))
