"""B - AGAIN. Euro-disco that cannot stop. 140 BPM, straight 16ths, Em9 A13 Dmaj9 B7(b9): two, five, one, and then the chord that throws you straight back to the start.
THE TUNE sings "here we go" three times on the same three notes and gives "a-GAIN" a new answer every time: up, down, over the top. Then it slides down and lands on the note it began with:
    . . B . D E . . E . F#  |  . . B . D E . . D . C#  |  . . B . D E . . G . A - - - - | - - . F# . . E . D# . . B
It always comes in late, after the chord, like a singer who was thinking about something else. The strings answer "a-gain, a-gain" across the bar line."""
from corona import *
BPM, SW, UP, LUFS, CEIL, LOOP = 140, .5, 0, -12.5, -2.4, False
NAME = "CORONAVIRUS_2_0_B"; LENGTH = 15.; IBARS = 2; FINAL = (8, 0)
HERE = "2 1.8 B4 .95 s1.5 | 4 .9 D5 .9 | 5 2.6 E5 1. | "
L1 = HERE + "8 1.6 E5 .9 n | 10 3.9 F#5 1. s2 v"; L2 = HERE + "8 1.6 D5 .92 n | 10 3.9 C#5 1. s1 v"; L3 = HERE + "8 1.6 G5 .95 n | 10 8.4 A5 1. s2 v"; L4 = "3 2.8 F#5 1. | 6 1.8 E5 .95 | 8 2.8 D#5 1. | 11 4.2 B4 1. v"; END = "3 2.8 F#5 1. | 6 1.8 E5 .95 | 8 2.8 D#5 1. | 11 1.8 B4 1. | 13 .9 D#5 .92 | 14 1.8 F#5 1."
LEAD = {0: L1, 1: L2, 2: L1, 3: L2, 4: L3, 5: L4, 6: L3, 7: END, 8: "0 6 E5 1. v"}
AGAIN = {0: ("E5", "F#5"), 1: ("D5", "E5"), 2: ("E5", "F#5"), 3: ("D5", "C#5")}
CH = {"Em9": "G3 B3 D4 F#4", "A13": "G3 B3 C#4 F#4", "Dmaj9": "F#3 A3 C#4 E4", "B7b9": "F#3 A3 D#4 C4"}
PLAN = {b: [(0, c)] for b, c in enumerate("Em9 A13 Em9 A13 Dmaj9 B7b9 Dmaj9 B7b9 Em9".split())}; chord = lambda b, st: [nn(x) for x in CH[PLAN[b][0][1]].split()]
ROOT = {0: "E2", 1: "A1", 2: "E2", 3: "A1", 4: "D2", 5: "B1", 6: "D2", 7: "B1"}
WALK = {0: "14 .9 G#2", 1: None, 2: "14 .9 G#2", 3: "14 .9 C#2", 4: "14 .9 C#2", 5: "14 .9 C#2", 6: "14 .9 C#2", 7: "14 .9 D#2"}


def bassline(b):
    """the machine: root, octave, root between the kicks"""
    r = nn(ROOT[b]); N = "C C# D D# E F F# G G# A A# B".split(); nm = lambda m: N[m % 12] + str(m // 12 - 1); o = []
    for q in range(4):
        for k, (iv, v) in enumerate(((0, .8), (0, .92), (12, .95), (0, .9))):
            if q == 3 and k >= 2 and WALK[b]: continue
            if q == 2 and k == 3 and b in (3, 5, 7): o.append(f"11 .82 {nm(r - 5)} .95"); continue             # the fifth below, so that the machine breathes
            o.append(f"{q * 4 + k} .82 {nm(r + iv)} {v}")
    if WALK[b]: w = WALK[b].split(); o += [f"14 .82 {w[2]} .95", f"15 .82 {nm(nn(ROOT.get(b + 1, 'E2')) - 1)} .95"]
    return " | ".join(o)


ROLL = dict(a_play_mode="Mono", a_portamento=8, a_osc_1_shape=0, a_osc_1_retrigger=True, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_width_1=42, a_osc_2_mute=False, a_osc_2_volume=-3, a_osc_2_retrigger=True, a_filter_configuration="Serial 1", a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=330, a_filter_1_resonance=34, a_filter_1_feg_mod_amount=36, a_filter_eg_decay=95, a_filter_eg_sustain=10, a_filter_eg_release=30, a_waveshaper_type="Soft", a_waveshaper_drive=6, a_amp_eg_attack=1, a_amp_eg_decay=260, a_amp_eg_sustain=50, a_amp_eg_release=16, a_velocity_vca_gain=-9)
SING = dict(a_play_mode="Mono", a_portamento=10, a_osc_1_shape=0, a_osc_1_unison_voices="5 voices", a_osc_1_unison_detune=13, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_width_1=40, a_osc_2_octave=-1., a_osc_2_mute=False, a_osc_2_volume=-5, a_filter_configuration="Serial 1", a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=1150, a_filter_1_resonance=26, a_filter_1_feg_mod_amount=24, a_filter_1_keytrack=40, a_filter_eg_attack=6, a_filter_eg_decay=260, a_filter_eg_sustain=45, a_filter_eg_release=80, a_waveshaper_type="Medium", a_waveshaper_drive=6, a_amp_eg_attack=3, a_amp_eg_decay=500, a_amp_eg_sustain=72, a_amp_eg_release=70, a_velocity_vca_gain=-7)
SOLINA = dict(a_osc_1_shape=0, a_osc_1_unison_voices="4 voices", a_osc_1_unison_detune=11, a_osc_2_type="Classic", a_osc_2_shape=0, a_osc_2_octave=1., a_osc_2_mute=False, a_osc_2_volume=-9, a_filter_configuration="Serial 1", a_filter_1_type="LP 12 dB", a_filter_1_cutoff=2600, a_filter_1_keytrack=30, a_highpass=260, a_amp_eg_attack=30, a_amp_eg_decay=500, a_amp_eg_sustain=80, a_amp_eg_release=140)
STAB = dict(a_osc_1_shape=0, a_osc_1_unison_voices="5 voices", a_osc_1_unison_detune=15, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_mute=False, a_osc_2_volume=-6, a_filter_configuration="Serial 1", a_filter_1_type="LP OB-Xd 24 dB", a_filter_1_cutoff=620, a_filter_1_resonance=22, a_filter_1_feg_mod_amount=36, a_filter_eg_decay=170, a_filter_eg_sustain=8, a_highpass=170, a_amp_eg_attack=1, a_amp_eg_decay=300, a_amp_eg_sustain=10, a_amp_eg_release=80)


def curve(seg, vib=.28, rate=5.5, wake=.14):
    """pitch bends of a sung synth line: scoops, late vibrato"""
    b = [(0., 0.)]
    for t, d, m, v, fl in seg:
        T = np.arange(0, d, .004); sc = next((float(f[1:]) for f in fl if f[0] == "s"), 0.); y = -sc * (1 - np.clip(T / .06, 0, 1)) ** 1.6 + vib * np.clip((T - wake) / .15, 0, 1) * np.sin(TAU * rate * (T - wake)) * (T > wake); b += [(t - .001, -sc)] + [(t + float(u), float(x)) for u, x in zip(T, y)] + [(t + d, 0.)]
    return sorted(b, key=lambda z: z[0])


def rhythm(D):
    KK = dict(f1=51, f0=240, tp=.019, hold=.05, dec=.085, length=.30, g=2., click=.45, real=.25); stop = {1: 12, 7: 14}
    for b in range(8):
        full = b >= 2; on = lambda s: s < stop.get(b, 16); cut = lambda p: "".join(c if on(i) else "." for i, c in enumerate(p.replace(" ", "")))
        thump(D, b, [s for s in (0, 4, 8, 12) if on(s)], 1., **KK)
        for i, v in steps(cut("..9. ..9. ..9. ..9.")): D.add("ohat", hat(v, .055, b * 16 + i, hold=.03), D.t(b, i), 1. if full else .75, .1)
        for i, v in steps(cut("6.35 6.35 6.35 6.35" if full else "4... 4... 4... 4...")): D.add("hat", hat(v, .02, b * 16 + i + 5, tone=1.12), D.t(b, i), 1., -.25)
        if full: smack(D, b, [s for s in (4, 12) if on(s)], 1., .45, 1., crowd=.6, synth=.9); hits(D, b, cut("5363 5363 5363 5364"), "tamb", "tamb", 1., .42)
        else: [D.add("clap", clap(.8, b * 3 + s) , D.t(b, s), .6) for s in (4, 12) if on(s)]
        if b in (4, 5, 6, 7): hits(D, b, cut("..7. .7.. 7..7 ..7."), "cow", "cow", 1., -.4, 3)
        if full: hits(D, b, cut("..4. 6..4 ..4. 6.65"), "conga", "conga", 1., .3)
    for b, sts in ((1, (13, 14, 14.5, 15, 15.5)), (5, (14, 14.5, 15, 15.5)), (7, (14, 14.5, 15, 15.5))):
        for i, s in enumerate(sts): D.add("fill", drum("tom_h" if i % 2 == 0 else "tom_l", .7 + .05 * i, pitch=3 - i) * 10, D.t(b, s), .8 + .05 * i, -.5 + i / len(sts)); D.add("fill", snare(.5 + .08 * i, i), D.t(b, s), .3)
    for b, v in ((2, 1.), (4, .9), (6, .9), (8, 1.)): D.add("crash", drum("crash", min(v, .99)) * 10, D.t(b), 1., .1); D.add("boom", drum("gran", .8, idx=5) * 10, D.t(b), v)
    D.add("rise", swell(.84, 21, 600, 8000, 2.4), D.t(2) - .845); D.add("rise", swell(.84, 22, 600, 8000, 2.4), D.t(4) - .845, .7); D.add("rise", swell(.42, 23, 600, 8000, 2.4), D.t(8) - .425, .8)
    thump(D, 8, [0], 1.1, **{**KK, "dec": .17, "length": .5}); smack(D, 8, [0], 1., .5, 1.)
    L = basslines(D, {**{b: bassline(b) for b in range(8)}, 8: "0 6 E2 1."}, .95, hum=0.); L = [z for z in L if not (D.t(1, 11.9) < z[0] < D.t(1, 13.9))]
    subline(D, [(t, d, m if m < 46 else m - 12, to, v) for t, d, m, to, v in L], bal=.5, g=1.4, dec=.5, punch_=6, harm=.18); synthbass(D, "b_roll", ROLL, L, vel=lambda v: .3 + .7 * v)
    return D


def tune(D):
    sg = lines(D, LEAD); P = [(t, d * .97, m, v) for t, d, m, v, f in sg]
    D.add("syn", surge.perform("b_sing", SING, P, D.length, bend=curve(sg), bend_range=12), 0.)
    lay(D, "sax", blow(sg, "sax", vib=.24, wake=.16, rate=5.4), 1., -.08, -.014); lay(D, "sax", blow(sg, "sax_g", vib=.24, wake=.16, rate=5.4), .4, .2, -.010)
    # second voice, a third or so below, from the big leap on
    pcs = lambda t: {m % 12 for m in chord(min(int((t + 1e-3) / (4 * D.beat)), 8), 0)} - {0}; lo = harmony([z for z in sg if z[0] >= D.t(4, 9)], pcs); [D.note("second", int(t / (4 * D.beat) + 1e-6), round((t / D.beat * 4) % 16, 2), d / D.beat * 4, m, v) for t, d, m, v, f in lo]
    lay(D, "second", blow(lo, "sax", idx=2, vib=.2, wake=.18, rate=5.1), 1., .35, .002)
    # "a-gain": strings answer over the bar line
    for b, (x, y) in AGAIN.items():
        g = .75 if b < 2 else 1.
        for bb, st, l, n in ((b, 14, 1.8, x), (b + 1, 0, 1.6, y)):
            for o in (0, 12): D.add("vns", vsec(nn(n) + o, D.d(bb, st, l), 1., D.k("vs")), D.t(bb, st) - .010, g * (1. if o == 0 else .7))
            D.note("again", bb, st, l, nn(n), 1.)
    # chords: a stab that opens every bar and then stays out of the tune's holes; string machine behind
    N, Q = [], []
    for b in range(8):
        for st, l, v in ((0, 1.4, 1.), (7, .9, .75), (13, .9, .7)) if b != 1 else ((0, 1.4, 1.), (7, .9, .75)): N += [(D.t(b, st), D.d(b, st, l), m + 12 * (m < 57), v) for m in chord(b, st)]
        if b >= 2: Q += [(D.t(b), D.d(b, 0, 15.6), m + 12, .8) for m in chord(b, 0)[:3]]
    N += [(D.t(8), 1., m + 12 * (m < 57), 1.) for m in chord(8, 0)]; Q += [(D.t(8), .8, m + 12, .8) for m in chord(8, 0)[:3]]
    D.add("stab", surge.perform("b_stab", STAB, N, D.length), 0.); D.add("pad", surge.perform("b_solina", SOLINA, Q, D.length), 0.)
    for b in range(2, 8):                                                # the guitar that every disco record has
        for st, v, u in ((0, 0, 0), (1, .5, 1), (2, 1., 0), (3, .5, 1), (6, 1., 0), (7, .9, 1), (9, .5, 1), (10, 1., 0), (11, .6, 1), (14, 1., 0), (15, .8, 1)):
            if not v or b == 7 and st > 13: continue
            x = gtr_chord([m + 12 for m in chord(b, st)][:3], D.d(b, st, .75), v, bool(u), st, strum=.005) if v > .7 else drum("chuck", .7) * 6 * v; D.add("gtr", x, D.t(b, st) + abs(D.hum(.0015)), 1., -.55)
    for b, ms in ((2, "E3 B3 G4 B4"), (4, "D3 A3 F#4 A4"), (6, "D3 A3 F#4 A4")): section(D, "brass", ["tbn", "tbn", "tpt", "tpt"], b, 0, 1.6, [nn(x) for x in ms.split()], 1. if b > 2 else 1.25, .5, 1.5, "brass")
    section(D, "brass", ["tbn", "tpt", "tpt", "tpt"], 8, 0, 5., [nn(x) for x in "B3 E4 G4 B4".split()], 1., .5, 0., "brass")
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.2; D.echo = .75; rhythm(D)
    if only != "db": tune(D)
    for b, st, w, k in ((0, 0, "chord, and the singer comes in late", 2), (0, 10, "here we go a-GAIN (F#)", 2), (1, 10, "a-GAIN (C#)", 2), (1, 12, "the floor drops out, toms", 3), (2, 0, "FULL GROOVE / title", 3), (4, 10, "a-GAIN, up to A: second voice joins", 3), (5, 3, "the fall", 3), (6, 10, "up to A again", 3), (7, 3, "the fall", 2), (8, 0, "final hit", 3)): D.mark(b, st, w, k)
    return D


TONE = house(-3.5, 1.5); TUNED = [("sax", 0), ("syn", 0)]; PARTS = [("lead", "sax"), ("bass", "sub")]; LEADS = ["syn", "sax", "second"]
INTRO = dict(kick=-.8, sub=-1., synb=-1.5, stab=-2., sax=-1., syn=-1., vns=-2.)
T = dict(kick=-12.6, sub=-11.9, synb=-17.5, snare=-24, clap=-18.5, hat=-27.5, ohat=-23.5, tamb=-28, cow=-28, conga=-25, fill=-21, crash=-26.5, boom=-22, rise=-26,
         syn=-18.0, sax=-14.4, second=-21.5, vns=-22.5, stab=-23, pad=-26, gtr=-26, brass=-22)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.62, hold=.02, rel=.07), synb=dict(hp=95, mono=1, pump=.55, hold=.02, rel=.07, eq=[("peak", 900, .9, 2.)]), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.3, hp=380), hat=dict(hp=5500, lp=12000, soft=-5), ohat=dict(hp=4500, lp=11500, soft=-6), tamb=dict(hp=3500, lp=11500), cow=dict(hp=350, lp=7000, room=.15), conga=dict(hp=90, room=.12, punch=2), fill=dict(soft=-2, room=.25, punch=2), crash=dict(hp=350, lp=10000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=600, lp=9000),
          syn=dict(hp=170, wide=.4, plate=.14, echo=.12, pump=.12), sax=dict(hp=180, plate=.16, room=.10, echo=.10, eq=[("peak", 1300, .8, 1.5), ("peak", 3200, 1., -1.5)]), second=dict(hp=200, plate=.16, room=.1), vns=dict(hp=280, room=.2, plate=.2), stab=dict(hp=180, room=.12, plate=.08, pump=.25, wide=.3), pad=dict(hp=300, pump=.6, wide=.5), gtr=dict(hp=250, room=.06, eq=[("peak", 2600, .8, 3.)]), brass=dict(hp=130, room=.2, plate=.1, soft=-3))
