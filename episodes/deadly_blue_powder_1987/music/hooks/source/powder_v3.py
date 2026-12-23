"""GOIANIA V3 - CESIUM 137. 136 BPM, G sharp minor (harmonic), Brazilian bass, dark electro, drum-school toms.
THE IDEA  the isotope is the riff: scale degrees 1, 3, 7 (G#, B, F double sharp) struck on the 1st, 3rd and 7th sixteenth of the bar, and the
          bass answers below. The seventh always falls away; only on the very last hit does it climb home to G#.
THE FLOOR  the kick walks the baiao (0 3 6 | 8 11 14) from the first bar to the last; the drop comes early (bar 3), bar 5 belongs to the
          drums, bar 8 straightens into running eighths and throws you into the final hit.
THE ALARM  detector tones and clicks are played as percussion, the rolls between sections are the counter saturating."""
import samp, surge
from rig import *
BPM, SW, KEY = 136, .51, "G sharp minor"
KICK = {"w": "0 3 6 8 11 14", "u": "0 3 6 8 11", "f": "0 3 6 8 11 14", "g": "0 3 6 8 11 14", "s": "0 8 11 14", "e": "0 3 6 8 10 12 14"}
FORM = "wufgsfge"                                                       # 2 bars of question, 2 of drop, 1 of drums, 3 of bigger drop, the hit
LEAD = {0: "0 1.8 G#5 | 2 3.4 B5 | 6 1.7 G5 | 8 3 D#5", 1: "0 1.8 G#5 | 2 3.4 B5 | 6 1.7 D#6 | 8 2.2 C#6 | 11 1.6 A#5",
        2: "0 1.8 G#5 | 2 3.4 B5 | 6 1.7 G5 | 8 1.8 G#5 | 10 3.4 B5 | 14 1.8 D#6", 3: "0 1.8 G#5 | 2 3.4 B5 | 6 1.7 G5 | 8 1.8 C#6 | 10 3.4 D#6 | 14 1.8 B5",
        4: "0 1.8 G#5 | 2 2.2 B5", 5: "0 1.8 G#5 | 2 3.4 B5 | 6 1.7 G5 | 8 1.8 G#5 | 10 3.4 B5 | 14 1.8 D#6",
        6: "0 1.8 E6 | 2 3.4 D#6 | 6 1.7 B5 | 8 1.8 C#6 | 10 3.4 B5 | 14 1.8 A#5", 7: "0 1.8 G#5 | 2 3.4 B5 | 6 1.7 G5 | 8 1.8 G#5 | 10 1.8 B5 | 12 1.8 D#6 | 14 1.7 G6", 8: "0 8.4 G#6"}
BASS = {0: "0 1.2 G#1 | 2 2.6 G#1 | 6 1.5 D#2 | 8 1.9 D#2 | 11 1.5 D#2 | 13 .9 B1 | 14 1.9 A1 G#1", 1: "0 1.2 G#1 | 2 2.6 G#1 | 6 1.5 G#1 | 8 2.4 D#2 | 11 1.6 D#2",
        2: "0 1.2 G#1 | 2 .9 G#1 | 3 1.6 G#1 | 6 1.6 D#2 | 8 1.2 G#1 | 10 .9 G#1 | 11 1.6 G#1 | 13 .9 D#2 | 14 1.8 C#2 B1", 3: "0 1.2 G#1 | 2 .9 G#1 | 3 1.6 G#1 | 6 1.6 D#2 | 8 1.6 C#2 | 10 .9 G#1 | 11 1.6 G#1 | 13 .9 B1 | 14 1.8 B1 G#1",
        4: "0 1.6 G#1 | 8 1.8 G#1 | 10 2.4 B1 | 13 .9 D#2 | 14 1.9 G1", 5: "0 1.2 G#1 | 2 .9 G#1 | 3 1.6 G#1 | 6 1.6 D#2 | 8 1.2 G#1 | 10 .9 G#1 | 11 1.6 G#1 | 13 .9 D#2 | 14 1.8 C#2 B1",
        6: "0 1.2 E2 | 2 .9 E2 | 3 1.6 E2 | 6 1.6 B1 | 8 1.6 C#2 | 10 .9 G#1 | 11 1.6 G#1 | 13 .9 D#2 | 14 1.8 D#2", 7: "0 1.2 G#1 | 2 2.6 G#1 | 6 1.6 D#2 | 8 1.5 G#1 | 10 1.5 B1 | 12 1.5 D#2 | 14 1.6 G1", 8: "0 7 G#1"}
ELASTIC = dict(a_play_mode="Mono", a_portamento=30, a_osc_1_shape=0, a_osc_1_unison_voices="2 voices", a_osc_1_unison_detune=6, a_osc_1_retrigger=True, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_width_1=50, a_osc_2_mute=False, a_osc_2_volume=-2, a_osc_2_retrigger=True, a_filter_configuration="Serial 1", a_filter_1_type="LP OB-Xd 24 dB", a_filter_1_cutoff=240, a_filter_1_resonance=52, a_filter_1_feg_mod_amount=40,
               a_filter_eg_attack=14, a_filter_eg_decay=170, a_filter_eg_sustain=14, a_filter_eg_release=50, a_waveshaper_type="OJD", a_waveshaper_drive=6, a_amp_eg_attack=1, a_amp_eg_decay=420, a_amp_eg_sustain=60, a_amp_eg_release=24, a_velocity_vca_gain=-9)
STACK = dict(a_play_mode="Mono", a_portamento=14, a_osc_1_shape=0, a_osc_1_unison_voices="7 voices", a_osc_1_unison_detune=20, a_osc_2_type="Classic", a_osc_2_shape=0, a_osc_2_octave=-1., a_osc_2_unison_voices="3 voices", a_osc_2_unison_detune=10, a_osc_2_mute=False, a_osc_2_volume=-3, a_filter_configuration="Serial 1", a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=750, a_filter_1_resonance=24, a_filter_1_feg_mod_amount=37,
             a_filter_eg_decay=180, a_filter_eg_sustain=30, a_filter_eg_release=60, a_waveshaper_type="Medium", a_waveshaper_drive=7, a_amp_eg_attack=1, a_amp_eg_decay=360, a_amp_eg_sustain=58, a_amp_eg_release=45, a_velocity_vca_gain=-8)


def notes(D, b, s):
    for tok in s.split("|"): q = tok.split(); yield float(q[0]), float(q[1]), nn(q[2]), (nn(q[3]) if len(q) > 3 else None)


def beep(m, d=.055, v=1.):
    """the detector's alarm tone: a small piezo disc, nearly a sine, with its third harmonic"""
    t = tt(d + .01); f = float(hz(m)); y = np.sin(TAU * f * t) + .18 * np.sin(TAU * 3 * f * t) + .25 * np.sin(TAU * f * 1.004 * t); return fade(peak(y * np.where(t < d, 1, 0)), .0015, .010) * v


def zap(m, v=1.): t = tt(.10); f = float(hz(m)); y = np.sin(TAU * f * t + 5. * np.exp(-t / .010) * np.sin(TAU * f * 3.5 * t) + 1.2 * np.exp(-t / .03) * np.sin(TAU * f * 2 * t)) * np.exp(-t / .035); return fade(peak(y), .0004, .01) * v


def crack(v=1., seed=0):
    """the backbeat: snare circuit, a real rim shot, a clap, in a short gate"""
    a = snare(1., seed, 188, .075, 1., 1500, 1.); r = samp.drum("sn_rim", .98, idx=seed) / .1 * .20; c = clap(1., seed + 5, (0., .006, .012), .055, 1100, 9000, 1500); n = max(len(a), len(r), len(c)); y = np.zeros(n); y[:len(a)] += .9 * a; y[:len(r)] += .8 * r; y[:len(c)] += .6 * c; return fade(peak(drive(y, 1.6)), .0002, .015) * v


def tom(D, st, b, n, v, p, pitch=0.): x = samp.drum(n, v, pitch=pitch); D.add("toms", punch(x / .1 * .25 * v, 3.), D.t(b, st) + float(D.r.normal(0, .002)), p=p)


def drums(D):
    for b in range(8):
        f = FORM[b]; cut = {"u": 12}.get(f, 99); drop = f in "fge"
        for st in [float(s) for s in KICK[f].split()]: k = D.t(b, st); D.add("kick", kick(52, 280, .016, .050, .080, .30, 2.7, .75, .30) * (1. if st in (0, 4, 8, 12) else .90), k); D.kicks.append(k)
        for st in (4, 12):
            if st < cut: D.add("crack", crack(1., b * 2 + st), D.t(b, st))
        if f == "u": [D.add("crack", crack(.9, st), D.t(b, st)) for st in (8, 11)]
        L = {"w": "3 l 7 | 6 l 9 | 7 m 6 | 11 l 8 | 13 m 7 | 14 h 8 | 15 h 6", "x": "3 l 7 | 6 l 9 | 7 m 6 | 11 l 8 | 12.5 h 6 | 13 h 7 | 14 m 8 | 15 l 9", "f": "3 l 8 | 6 l 9 | 7 m 6 | 11 l 8 | 13 m 7 | 14 h 9 | 15 h 6", "g": "3 l 8 | 6 l 9 | 7 m 6 | 10 h 7 | 11 h 8 | 13 m 8 | 14 m 9 | 15 l 9", "e": "3 l 8 | 6 l 9 | 7 m 6 | 11 l 9 | 13 m 8 | 14 h 9 | 14.5 h 7 | 15 m 9 | 15.5 l 9",
             "u": "3 l 7 | 6 l 9 | 7 m 6 | 8 l 9 | 11 l 9", "s": "3 h 7 | 4 h 9 | 5 h 6 | 6 m 9 | 7 m 7 | 8 l 9 | 9 l 6 | 11 l 9 | 12 m 7 | 13 m 9 | 14 h 8 | 15 l 9"}[f]
        for q in L.split("|"): st, n, v = q.split(); tom(D, float(st), b, "tom_" + n, int(v) / 9, dict(l=-.1, m=.35, h=-.4)[n], dict(l=1.5, m=3., h=4.)[n])
        rep = {"w": "..5. 4.65 ..5. 4.66", "x": "..5. 4.65 ..5. 7777", "f": "..5. 4.65 ..5. 4.66", "g": "..5. 4.65 ..5. 4676", "e": "..5. 4.65 ..5. 6789", "u": "..5. 4.65 .... ....", "s": "7.8. 8.77 9.57 6789"}[f]; [D.add("rep", samp.drum("timb_h", min(v, .99), pitch=2.) / .1 * .2 * v, D.t(b, i) + float(D.r.normal(0, .002)), p=.45) for i, v in steps(rep)]
        [D.add("ghost", samp.drum("sn_g", v, idx=i + b) / .1 * .2 * v, D.t(b, i), p=.1) for i, v in steps({"u": "4546 .456 .... ....", "s": "4... 5.55 4546 5667"}.get(f, "4546 .456 4546 .456"))]
        [D.add("hat", hat(v, .022, i + b, 1.15, 8000), D.t(b, i), p=-.2) for i, v in steps({"u": "7.5. 7.5. .... ....", "s": "7.5. 7.55 7.55 7.55"}.get(f, "7.55 7.55 7.55 7.55" if drop else "7.5. 7.5. 7.5. 7.5."))]
        if drop: [D.add("ohat", hat(v, .070, i, .98, 7000, .02, .6), D.t(b, i), p=.15) for i, v in steps("..9. ...7 ..9. ...7")]
        bp_ = {"w": ((4, 92), (7, 92), (15, 87)), "x": ((4, 92), (7, 92)), "f": ((4, 92), (7, 92), (12, 92), (15, 87)), "g": ((4, 92), (7, 92), (12, 92)), "e": ((4, 92), (7, 92)), "u": ((4, 92),), "s": ((2, 92), (7, 92), (9, 87))}[f]; [D.add("beep", beep(m, .05, .9), D.t(b, st), p=(-1) ** j * .5) for j, (st, m) in enumerate(bp_)]
        [D.add("gm", geiger(v, b * 16 + i), D.t(b, i) + float(D.r.uniform(-.003, .003)), p=float(D.r.uniform(-.8, .8))) for i, v in steps({"u": ".5.6 .4.7 .... ....", "s": ".5.6 .4.7 .5.. ...."}.get(f, ".5.6 .4.7 .5.6 .3.7"))]


def bass(D):
    N, W, bend = [], [], [(0., 0.)]
    for b, s in BASS.items():
        for st, l, m, to in notes(D, b, s):
            t, d = D.t(b, st), D.d(b, st, l) * .95; D.note("bass", b, st, l, m); answer = l > 1.75; v = 1. if answer else .74
            W.append((t, d, m, to)); N.append((t, d, m, v)); g = 0. if to is None else to - m; T = np.arange(0, d, .004)
            amp = 3.2 if answer else 1.2; w = -amp * np.exp(-T / .045) * np.cos(TAU * 8.5 * T) + g * np.clip((T - .45 * d) / (.3 * d), 0, 1); bend += [(t - .001, 0.)] + [(t + float(u), float(x)) for u, x in zip(T, w)] + [(t + d, float(g)), (t + d + .004, 0.)]          # the rubber band: every note is pulled down, let go, and swings
    subline(D, W, depth=.62, hold=.018, rel=.045, bal=.55, g=1.5, dec=.8, punch_=14, harm=.25)
    bend.sort(key=lambda z: z[0]); D.add("ela", surge.perform("v3_elastic", ELASTIC, N, D.length, bend=bend, bend_range=12), 0.)


def lead(D):
    A, B, bend = [], [], [(0., 0.)]
    for b, s in LEAD.items():
        for st, l, m, _ in notes(D, b, s):
            t, d = D.t(b, st), D.d(b, st, l) * .92; v = 1. if st in (0, 6) else .9; A.append((t, d, m - 12, v)); B.append((t, d * .8, m, v * .9)); D.note("lead", b, st, l, m, v); D.add("zap", zap(m, v), t, p=.1)
            if l > 2.9: bend += [(t + .1, 0.)] + [(t + float(u), float(.25 * np.clip((u - .1) / .1, 0, 1) * np.sin(TAU * 6.5 * (u - .1)))) for u in np.arange(.1, d, .01)] + [(t + d, 0.)]
    D.add("lead", surge.perform("v3_stack", STACK, A, D.length, bend=bend, bend_range=2), 0.); D.add("leadlo", surge.perform("v3_stack_low", {**STACK, "a_osc_1_unison_detune": 13}, [(t, d, m - 12, v) for t, d, m, v in A], D.length, bend=bend, bend_range=2), 0.); D.add("lead8", surge.perform("v3_stack_high", {**STACK, "a_osc_1_unison_detune": 24, "a_osc_2_mute": True, "a_filter_1_cutoff": 1500}, [q for q in B if q[0] > D.t(2) - .01], D.length, bend=bend, bend_range=2), 0.)


def events(D):
    for b, s0, n in ((1, 12, 4.), (4, 12, 4.)):                                              # the counter saturates: clicks from a 16th to a buzz, a tone climbing with it
        t0, T = D.t(b, s0), D.d(b, s0, n); u = 0.; i = 0
        while u < T - .01: D.add("gm2", geiger(.5 + .5 * u / T, 700 + i + b, 1. + .6 * u / T), t0 + u, p=float(np.sin(i * 2.1) * .8)); u += .055 * (1 - .82 * u / T); i += 1
        for st, m in ((12, 80), (13, 80), (14, 83), (15, 83), (15.5, 86)): D.add("beep2", beep(m, .05 if st < 15 else .03), D.t(b, st), g=1. if b == 1 else .6)
    r = rng("v3 rise")
    for t1, d in ((D.t(2), .44), (D.t(5), .40), (D.t(8), .30)): n = int(d * SR); w = bp(r.standard_normal(n), 1200, 10000) * np.linspace(0, 1, n) ** 3; D.add("rise", np.stack([w, np.roll(w, 260)], 1), t1 - d - .006)
    for b in (0, 2, 5, 8): D.add("crash", samp.drum("crash", .9, idx=b), D.t(b), p=.1)
    D.mark(1, 8, "the band hits 8 and 11 together, then only the detector", 3); D.mark(2, 0, "DROP 1", 3); D.mark(4, 0, "the lead asks, the drums take over", 3); D.mark(5, 0, "DROP 2, bigger", 3); D.mark(7, 8, "running eighths, the seventh climbs", 3); D.mark(8, 0, "last hit: it finally resolves to G sharp", 3)
    k = D.t(8); D.add("kick", kick(52, 280, .016, .07, .13, .42, 2.7, .75, .30), k); D.kicks.append(k); D.add("crack", crack(1., 77), k); tom(D, 0, 8, "tom_l", 1., 0., 0.); [D.add("gm2", geiger(.8 - .055 * j, 790 + j, 1.5 - .05 * j), k + .10 + .006 * j * j + .015 * j, p=(-1) ** j * .7) for j in range(9)]


def shout(seed=0, n=4, up=0.):
    """a gang from two recorded men (CC0): each copy a little higher or lower, a little late, somewhere else in the room"""
    import soundfile as sf; r = rng("gang", seed); o = np.zeros((int(.5 * SR), 2))
    for i in range(n):
        x, sr = sf.read(f"{samp.SMP}/voices/{('hey2', 'hey1')[i % 2]}.wav"); x = x if x.ndim == 1 else x.mean(1); a = np.argmax(np.abs(x) > .15 * np.abs(x).max()); q = 2 ** ((up + float(r.uniform(-1.6, 1.6))) / 12) * sr / SR; y = np.interp(np.arange(int((len(x) - a) / q)) * q, np.arange(len(x) - a), x[a:]); y = hp(peak(y), 220); d = int(float(r.uniform(0, .016)) * SR) if i else 0; m = min(len(y), len(o) - d); p = (0, -.7, .7, -.35)[i % 4]; o[d:d + m] += pan(fade(y[:m]), p) * (1. if i < 2 else .7)
    return fade(punch(o / np.abs(o).max(), 2.), .001, .03)


def shouts(D):
    for j, (b, st, up, g) in enumerate(((1, 8, 0., 1.), (1, 11, 2., 1.), (2, 0, 0., .9), (3, 12, 0., .85), (4, 4, 0., 1.), (4, 12, 0., .8), (5, 0, 0., .95), (6, 12, 0., .85), (7, 12, 0., .85), (7, 14, 2., .95), (8, 0, 0., 1.))): D.add("gang", shout(j, up=up), D.t(b, st) - .008, g); D.note("shout", b, st, 2, 0, g)


def song(): D = Desk("v3_cesium_137", BPM, SW); samp.reset(); drums(D); events(D); bass(D); lead(D); shouts(D); return D


CH = dict(
    kick=dict(to="kick", g=0.5), crack=dict(to="drums", pk=-7.0, hp=130, punch=2., v=-16.), toms=dict(to="drums", pk=-8.0, hp=70, pump=.2, v=-15.), rep=dict(to="drums", pk=-12.5, hp=200, v=-14.), ghost=dict(to="drums", pk=-18., hp=300), hat=dict(to="drums", pk=-18., pump=.3), ohat=dict(to="drums", pk=-16.5, pump=.5),
    beep=dict(to="drums", pk=-19., v=-14., d=-12.), beep2=dict(to="drums", pk=-14., v=-12.), gm=dict(to="drums", pk=-15., hp=700, v=-20.), gm2=dict(to="drums", pk=-9., hp=600, v=-14.), crash=dict(to="drums", pk=-13.5, hp=500), rise=dict(to="space", pk=-13.),
    sub=dict(to="bass", pk=-8.0, pump=.68, hold=.018, rel=.045, lp=500), ela=dict(to="bass", lu=-17.2, hp=90, pump=.52, rel=.05, eq=[("peak", 900, .9, 2.5)], wide=.2, v=-22.),
    leadlo=dict(to="hook", lu=-20.5, hp=170, pump=.35, wide=.2, v=-18.), lead=dict(to="hook", lu=-14.6, hp=250, eq=[("peak", 2400, .8, 1.5)], pump=.2, v=-15., d=-14., wide=.35), lead8=dict(to="hook", lu=-23., hp=450, pump=.2, v=-14., d=-14., wide=.5), zap=dict(to="hook", lu=-26., hp=600, v=-16.), gang=dict(to="voice", lu=-17., hp=250, v=-13., d=-20.))
DESK = dict(ride=[(0, -.6), (2, -.1), (4, .2), (5, .6)], wet=(.75, .008, 1.05), delay=(.75, .30, 4500, 600))
LUFS, CEIL = -12.5, -3.0
TONE = lambda x: filt(filt(x, "highshelf", 1900, .7, 3.5), "lowshelf", 75, .7, -.5)
if __name__ == "__main__":
    D = song(); x = finish(D, CH, **DESK)[:D.N]; groove(x, BPM, SW, 8, "V3"); print({k: round(float(v), 1) for k, v in D.lev.items()})
