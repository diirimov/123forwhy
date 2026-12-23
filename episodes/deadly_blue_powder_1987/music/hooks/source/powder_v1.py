"""GOIANIA V1 - RADIOACTIVE FUNK. 132 BPM, A minor with the raised fourth (D sharp), an underground baile at night.
THE IDEA  the tune sings the beat: its six notes fall exactly on the six words of the tamborzao, TCHU tcha tcha TCHU TCHU tcha
          (steps 0 3 6 8 10 12), so whoever knows the beat already knows the melody: A, up to E, a squirm round it (F, D sharp, E), and an open G that the crowd answers. A woman answers: "azul" (blue), "brilha" (it shines).
THE LOW END  bounces between the kicks: the bass speaks on 0 3 6 8 10 14, only 0 8 10 belong to the drum.
THE COUNTER  a survey meter plays the ghost notes; in bar 4 it is the only thing left, and it speeds up."""
import samp, surge, chops as V
from rig import *
BPM, SW, KEY = 132, .53, "A minor"
K = {"a": "0 8 10", "b": "0 7 10", "c": "0 3 8 10 14", "h": "0 3", "z": "0 6 8 10"}
FORM = "abahcbcz"
ROOT = ["A1", "A1", "F1", "G#1", "A1", "A1", "F1", "G#1"]
BASS = {  # step len note [slide-to]; pedal note and one answer
    "a": "0 1.9 R | 3 1.5 R | 6 1.6 R | 8 1.5 R | 10 2.9 C2 R | 14 1.8 G1",
    "b": "0 1.9 R | 3 1.5 R | 6 1.0 R | 7 2.2 R | 10 2.6 Bb1 R | 13 .9 E1 | 14 1.8 G1",
    "f": "0 1.9 R | 3 1.5 R | 6 1.6 R | 8 1.5 R | 10 2.9 A1 R | 14 1.8 G1",
    "h": "0 1.9 R | 3 1.5 R | 6 1.4 B1 R",
    "d": "0 1.7 R | 3 1.5 R | 6 1.6 R | 8 1.5 R | 10 1.6 C2 R | 12 1.5 E2 R | 14 1.8 G1",
    "g": "0 1.9 R | 3 1.5 R | 6 1.6 R | 8 1.5 R | 10 1.7 B1 R | 12 .8 R",
}
BF = "abfhdbfg"


def tcha(v=1., seed=0, long=False):
    """the 'tcha': machine clap, a tight snare and two real hands"""
    a = clap(1., seed, (0., .007, .013), .062 if long else .040, 1000, 9000, 1250); b = snare(1., seed, 212, .045 if long else .032, .9, 2000, .9); h = samp.drum("clapb", .95, idx=seed) / .1 * .22; n = max(len(a), len(b), len(h)); y = np.zeros(n); y[:len(a)] += .7 * a; y[:len(b)] += .85 * b; y[:len(h)] += h[:n] * .8; return fade(peak(drive(y, 1.5)), .0002, .012) * v


def rhythm(D, bars=8):
    for b in range(bars):
        kb = FORM[b]
        for i, st in enumerate(float(s) for s in K[kb].split()): k = D.t(b, st); D.add("kick", kick(54, 250, .017, .045, .075, .27, 2.3, .55, .30) * (1. if st in (0, 8, 10) else .84), k); D.kicks.append(k)
        for i, (st, v) in enumerate({"h": [(3, .8)], "b": [(3, .8), (6, .85), (12, 1.), (15, .55)]}.get(kb, [(3, .8), (6, .85), (12, 1.)])): D.add("tcha", tcha(v, b * 5 + i, st == 12), D.t(b, st))
        for tok in BASS[BF[b]].split("|"):
            q = tok.split(); st, l = float(q[0]), float(q[1]); r = nn(ROOT[b]); m = r if q[2] == "R" else nn(q[2]); to = None if len(q) < 4 else (r if q[3] == "R" else nn(q[3])); D.note("bass", b, st, l, m); D.low = getattr(D, "low", []) + [(D.t(b, st), D.d(b, st, l) * .96, m, to)]
        full = kb != "h"
        for g, nm, bus, p, gg in ((".... 3... 3... ..5.", "ago_l", "ago", -.45, 1.), ("6.4. ..5. ..4. 4...", "ago_h", "ago", -.35, 1.)): full and put_kit(D, bus, nm, g, b, p, gg)
        full and put_kit(D, "skin", "quinto", ["..5. .7.. ..5. .73.", "..5. .7.4 ..5. .787"][b % 2], b, .35); full and put_kit(D, "skin", "tumba", ["6... ...7 ...5 ..6.", "6... ...7 ...5 6.7."][b % 2], b, .2)
        full and put_kit(D, "shk", "shk_d", "7.4. 8.4. 7.4. 8.4.", b, .25, human=.002); full and put_kit(D, "shk", "shk_u", ".4.5 .4.5 .4.5 .4.6", b, .25, human=.002)
        if full: [D.add("hat", hat(v, .018, i + b, 1.08, 7600), D.t(b, i), p=-.2) for i, v in steps("..7. ..8. ..7. ..8.")]
        if b >= 4: [D.add("ohat", hat(v, .075, i, 1.0, 6800, .02, .6), D.t(b, i), p=.1) for i, v in steps("..8. ..8. ..8. ..8.")]
        gc = "..4. 6.35 .4.6 .5.." if b % 2 == 0 else "..4. 6.35 .4.6 .466"
        if full: [D.add("gm", geiger(v, b * 16 + i), D.t(b, i) + float(D.r.uniform(-.004, .004)), p=float(D.r.uniform(-.7, .7))) for i, v in steps(gc)]
    return D



# ------------------------------------------------------------------------------------------------ the tune (steps 0 3 6 8 10 12) and its answers
TUNE = {0: "0 1.9 A4 | 3 1.9 E5 | 6 1.6 F5 | 8 1.6 D#5 | 10 1.6 E5 | 12 3.4 G5",
        2: "0 1.9 A4 | 3 1.9 E5 | 6 1.6 F5 | 8 1.6 D#5 | 10 1.6 E5 | 12 3.4 A4",
        3: "0 1.9 B4 | 3 1.9 C5 | 6 1.5 G#4",
        4: "0 1.9 A4 | 3 1.9 E5 | 6 1.6 F5 | 8 1.6 D#5 | 10 1.6 E5 | 12 1.5 G5",
        6: "0 1.9 A5 | 3 1.9 G5 | 6 1.6 F5 | 8 1.6 D#5 | 10 1.6 E5 | 12 1.5 C5",
        7: "0 1.9 E5 | 3 1.9 D5 | 6 1.6 B4 | 8 1.6 C5 | 10 1.6 G#4 | 12 1.7 B4", 8: "0 3.4 A4"}
LOW3 = {"A4": "E4", "E5": "C5", "F5": "D5", "D#5": "B4", "C5": "A4", "A5": "E5", "G5": "D5", "D5": "B4", "B4": "G#4", "G#4": "E4"}     # the second voice of the drop
REED = dict(a_play_mode="Mono", a_portamento=26, a_osc_1_shape=-55, a_osc_1_width_1=24, a_osc_1_unison_voices="2 voices", a_osc_1_unison_detune=7, a_osc_1_retrigger=True, a_osc_2_type="Classic", a_osc_2_octave=-1., a_osc_2_mute=False, a_osc_2_volume=-9, a_osc_2_retrigger=True,
            a_filter_configuration="Serial 1", a_filter_1_type="LP OB-Xd 24 dB", a_filter_1_cutoff=950, a_filter_1_resonance=34, a_filter_1_feg_mod_amount=27, a_filter_1_keytrack=45, a_filter_eg_decay=210, a_filter_eg_sustain=34, a_filter_eg_release=60, a_waveshaper_type="Medium", a_waveshaper_drive=5, a_amp_eg_attack=3, a_amp_eg_decay=420, a_amp_eg_sustain=62, a_amp_eg_release=45, a_velocity_vca_gain=-9)
BODY = {**REED, **dict(a_osc_1_shape=0, a_osc_1_width_1=50, a_osc_1_unison_voices="5 voices", a_osc_1_unison_detune=16, a_osc_2_shape=0, a_osc_2_volume=-4, a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=600, a_filter_1_resonance=26, a_filter_1_feg_mod_amount=30)}
RUBBER = dict(a_play_mode="Mono", a_portamento=18, a_osc_1_shape=0, a_osc_1_retrigger=True, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_width_1=50, a_osc_2_mute=False, a_osc_2_volume=-5, a_osc_2_retrigger=True, a_filter_configuration="Serial 1", a_filter_1_type="LP K35", a_filter_1_cutoff=190, a_filter_1_resonance=44, a_filter_1_feg_mod_amount=36, a_filter_eg_decay=130, a_filter_eg_sustain=6, a_filter_eg_release=40, a_waveshaper_type="OJD", a_waveshaper_drive=3, a_amp_eg_attack=1, a_amp_eg_decay=330, a_amp_eg_sustain=40, a_amp_eg_release=25, a_velocity_vca_gain=-8)
STAB = dict(a_osc_1_shape=0, a_osc_1_unison_voices="5 voices", a_osc_1_unison_detune=17, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_octave=-1., a_osc_2_mute=False, a_osc_2_volume=-8, a_filter_configuration="Serial 1", a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=420, a_filter_1_resonance=28, a_filter_1_feg_mod_amount=36, a_filter_eg_decay=150, a_filter_eg_sustain=0, a_amp_eg_attack=1, a_amp_eg_decay=260, a_amp_eg_sustain=0, a_amp_eg_release=60, a_highpass=170)


def clang(m, v=1., d=.5, seed=0):
    """the lead shell of the capsule being struck: free-bar partials over a tuned note"""
    t = tt(d); f = float(hz(m)); r = rng("clang", seed); y = sum(a * np.sin(TAU * f * q * t * float(r.uniform(.998, 1.002)) + float(r.uniform(0, 6))) * np.exp(-t / (d * .34 / q ** .55)) for q, a in ((1, 1.), (2.756, .62), (5.404, .40), (8.93, .20), (1.507, .25))); return fade(peak(drive(y, 1.4)), .0004, .03) * v


def notes(D, bar, s):
    for tok in s.split("|"): st, l, m = tok.split(); yield float(st), float(l), nn(m)


def vib(t0, d, depth=.22, rate=5.6, delay=.13): T = np.arange(0, d, .01); return [(t0 + float(u), float(depth * np.clip((u - delay) / .12, 0, 1) * np.sin(TAU * rate * (u - delay)) * (u > delay))) for u in T]


def tune(D):
    A, B, H, bend = [], [], [], [(0., 0.)]
    for b, s in TUNE.items():
        for st, l, m in notes(D, b, s):
            t, d = D.t(b, st), D.d(b, st, l) * .94; v = 1. if st in (0, 6, 12) else .84; A.append((t, d, m, v)); D.note("lead", b, st, l, m, v)
            if l > 3: bend += [(t - .001, 0.)] + vib(t, d) + [(t + d + .02, 0.)]
            if st == 0: bend += [(t - .012, 0.), (t - .01, -1.6), (t + .045, 0.)]
            if b >= 4: nm = s.split("|")[[q.split()[0] for q in s.split("|")].index("%g" % st)].split()[2]; B.append((t, d, nn({(7, "E5"): "B4", (7, "C5"): "E4"}.get((b, nm), LOW3[nm])), v * .9)); H.append((t, d * .8, m + 12, v * .8))
    bend.sort(); L = D.length; D.add("reed", surge.perform("v1_reed", REED, A, L, bend=bend), 0.); D.add("body", surge.perform("v1_body", BODY, [(t, d, m - 12, v) for t, d, m, v in A], L, bend=bend), 0.); D.add("reed2", surge.perform("v1_reed_low", {**REED, "a_filter_1_cutoff": 700, "a_osc_1_width_1": 36}, B, L, bend=bend), 0., p=.3); D.add("reed8", surge.perform("v1_reed_high", {**REED, "a_osc_1_width_1": 40, "a_osc_2_mute": True, "a_filter_1_cutoff": 1500}, H, L, bend=bend), 0., p=-.3)
    for t, d, m, v in A: D.add("tail", samp.play("fl", m + 12, min(d, .3), v, idx=int(m)), t - .004, p=-.15) if t > D.t(4) - .01 else None


def bassline(D):
    N, bend = [], [(0., 0.)]
    for (t, d, m, to), q in zip(D.low, D.log["bass"]):
        N.append((t, d * .96, m + 12, .95 if q["step"] in (0, 6, 10) else .8)); g = 0. if to is None else to - m; bend += [(t - .001, 0.), (t + .45 * d, 0.), (t + .45 * d + .055, g), (t + d, g), (t + d + .003, 0.)]
    bend.sort(key=lambda z: z[0]); D.add("rub", surge.perform("v1_rubber", RUBBER, N, D.length, bend=bend), 0.); subline(D, D.low, depth=.62, hold=.02, rel=.045, bal=.65, gt=.055, g=1.7, dec=.6, punch_=22, harm=.35)


CHORD = {"A1": ("E3", "A3", "C4"), "F1": ("F3", "A3", "C4"), "G#1": ("G#3", "B3", "E4")}


def stabs(D):
    N = []
    for b in range(4, 8):
        for st, v in ((3, .9), (6, .9), (12, 1.), (15, .6)): N += [(D.t(b, st), D.d(b, st, 1.), nn(c), v) for c in CHORD[ROOT[b]] if (b, st, c) != (4, 6, "E3")]
    D.add("stab", surge.perform("v1_stab", STAB, N, D.length), 0.)


WORD = {0: "lha", 3: "lha", 6: "bri", 8: "lha", 10: "bri", 12: "lha"}                       # on the beat of the drum she says: LHA lha BRI-LHA BRI-LHA


def sing(D):
    """the woman IS the lead: one syllable per word of the tamborzao, an octave under the synthesiser, close to her speaking pitch"""
    for b, s in TUNE.items():
        if b == 8: continue
        for st, l, m in notes(D, b, s):
            m = m - 12; hi = m > 66; m = m - 5 if hi else m                                 # above F#4 she takes the fourth below and the synthesiser keeps the top note
            d = D.d(b, st, l) * (.80 if st in (6, 8, 10) else .92); n = 3 if b >= 4 else 2; g = 1. if st in (0, 6, 12) else .88
            x, a = V.crowd(WORD[int(st)], m, n, seed=b * 16 + int(st), dur=min(d, .42), keep=.3, scoop=.7 if st in (3, 12) else 0.); D.add("sing", x, D.t(b, st) - a, g); D.note("voice", b, st, l, m, g)


def say(D, b, st, w, m, g=1., n=1, p=0., **k):
    x, a = V.crowd(w, m, n, seed=int(b * 16 + st), **k) if n > 1 else V.chop(w, m, **k); D.add("vox", x, D.t(b, st) - a, g, p); D.note("voice", b, st, 1.5, m, g)


def voices(D):
    say(D, 1, 3, "azul", 60, 1., 3); [say(D, 1, st, "zul", m, g, 3, **k) for st, m, g, k in ((6, 60, .95, dict(dur=.20)), (8, 59, .95, dict(dur=.20)), (12, 57, 1., dict(fall=1.5)))]; D.mark(1, 3, "a-ZUL ZUL ZUL ZUL (blue)")
    say(D, 2, 14.9, "a", 60, .6, p=-.4)
    say(D, 3, 8, "brilha", 59, 1.05, dur=.52); D.mark(3, 8, "everything stops: BRILHA (it shines), and the counter runs away", 3)
    say(D, 4, 0, "azul", 64, 1.1, 5); D.mark(4, 0, "DROP: a-ZUL", 3)
    [say(D, b, 14, "zul", 64, .95, 4, dur=.24) for b in (4, 6)]; D.mark(4, 14, "the crowd answers inside the bar: ZUL!")
    say(D, 5, 3, "azul", 64, 1., 3); [say(D, 5, st, "zul", m, 1., 3, dur=.18 if st < 12 else .34) for st, m in ((6, 64), (8, 63), (10, 60), (12, 57))]; D.mark(5, 3, "the voice takes the tune down")
    say(D, 7, 14, "a", 64, .8); say(D, 8, 0, "zul", 57, 1.1, 5, dur=.36); D.mark(8, 0, "last hit", 3)


def events(D):
    t0 = D.t(3, 8); i = 0; u = 0.; T = D.t(4) - t0                                       # the runaway counter: the gaps shrink like a rising count rate
    while u < T - .012: D.add("gm2", geiger(.55 + .45 * u / T, 900 + i, 1. + .5 * u / T), t0 + u, p=float(np.sin(i * 2.4) * .8)); u += .115 * (1 - .84 * (u / T) ** .8); i += 1
    for b, st, m, v, p in ((1, 10, 81, .8, .5), (3, 6, 80, 1., .3), (4, 0, 81, 1., -.3), (5, 14, 76, .8, .5), (5, 15, 81, .7, -.5), (7, 12, 80, .9, .4)): D.add("clang", clang(m, v, .55, int(m + b)), D.t(b, st), p=p)
    for b in (4, 8): D.add("crash", samp.drum("crash", .9, idx=b, length=None if b == 4 else .42), D.t(b), p=.15)
    r = rng("suck"); n = int(.45 * SR); w = bp(r.standard_normal(n), 900, 9000) * np.linspace(0, 1, n) ** 3; D.add("rise", np.stack([w, np.roll(w, 300)], 1), D.t(4) - .455)
    k = D.t(8); D.add("kick", kick(54, 250, .017, .06, .10, .34, 2.3, .55, .30), k); D.kicks.append(k); D.add("tcha", tcha(1., 99, True), k); D.low.append((k, .43, 33, None)); D.note("bass", 8, 0, 3.5, 33)
    for j in range(9): D.add("gm2", geiger(.8 - .07 * j, 990 + j, 1.4 - .04 * j), k + .06 + .0045 * j * j + .02 * j, p=(-1) ** j * .7)


def song():
    D = Desk("v1_radioactive_funk", BPM, SW); samp.reset(); rhythm(D); events(D); bassline(D); tune(D); sing(D); stabs(D); voices(D); return D


CH = dict(
    kick=dict(to="kick", g=0.3), tcha=dict(to="drums", pk=-5.0, punch=2., v=-17.),
    sub=dict(to="bass", pk=-4.8, pump=.66, hold=.02, rel=.045, lp=900),
    skin=dict(to="drums", pk=-11., hp=110, punch=2., v=-20.), ago=dict(to="drums", pk=-17., hp=600, v=-16.), shk=dict(to="drums", pk=-19., hp=4000, pump=.4),
    hat=dict(to="drums", pk=-17., pump=.4), ohat=dict(to="drums", pk=-17.5, pump=.6), gm=dict(to="drums", pk=-13., hp=700, v=-20.),
    gm2=dict(to="drums", pk=-10.5, hp=600, v=-14.), clang=dict(to="drums", pk=-16., hp=500, v=-9., d=-16.), crash=dict(to="drums", pk=-13., hp=500), rise=dict(to="space", pk=-12.),
    rub=dict(to="bass", lu=-21., hp=95, pump=.45, rel=.05), sing=dict(to="voice", lu=-14.5, hp=180, eq=[("peak", 1100, .9, 1.5)], pump=.12, v=-15., d=-17.), body=dict(to="hook", lu=-19.5, hp=200, pump=.3, wide=.3, v=-16., d=-18.),
    reed=dict(to="hook", lu=-23., hp=230, eq=[("peak", 1250, 1.1, 2.5), ("peak", 3200, .8, 2.)], pump=.25, v=-15., d=-15., duck=("vox", 2.)),
    reed2=dict(to="hook", lu=-24., hp=250, pump=.3, v=-14.), reed8=dict(to="hook", lu=-26., hp=500, pump=.3, v=-12., d=-14.), tail=dict(to="hook", lu=-26., hp=500, v=-12.), stab=dict(to="hook", lu=-24., hp=220, pump=.5, wide=.5, v=-15., duck=("vox", 2.)),
    vox=dict(to="voice", lu=-15.0, hp=170, pump=.15, v=-15., d=-14.))
LUFS, CEIL = -12.5, -3.0
TONE = lambda x: filt(filt(x, "highshelf", 1900, .7, 2.0), "lowshelf", 75, .7, -1.0)


if __name__ == "__main__":
    D = song(); x = finish(D, CH)[:D.N]; groove(x, BPM, SW, 8, "V1"); print({k: round(v, 1) for k, v in D.lev.items()})
