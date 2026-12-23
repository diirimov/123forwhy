"""GOIANIA V2 - BLUE TEMPTATION. 128 BPM, C minor (dorian light in bar 2), Latin house and dark disco with samba hands. Exactly 8 bars: it loops.
THE IDEA  you cannot leave it alone: every bar the tune makes the same reach (G up to E flat), swings C, F, D, and lands a sixteenth pair
          early over the bar line (steps 0 3 7 10 14), while the floor under it goes down by the smallest steps: C, A, A flat, G.
THE LOW END  rolls: 0 2-3 6-7 10 13-14, the short sixteenths are soft pick-ups. The cavaquinho plays where the tune is silent (2 5 6 9 12 15).
THE SOUND  struck and bowed glass over a warm analogue voice; a woman's vowel moves G, A, A flat, G inside the chords."""
import samp, surge, chops as V
from rig import *
BPM, SW, KEY = 128, .55, "C minor"
TUNE = ["0 2.7 G4 | 3 3.6 Eb5 | 7 2.7 C5 | 10 3.6 F5 | 14 1.8 D5", "0 2.7 G4 | 3 3.6 Eb5 | 7 2.7 C5 | 10 3.6 Eb5 | 14 1.8 C5",
        "0 2.7 G4 | 3 3.6 Eb5 | 7 2.7 C5 | 10 5.6 G5", "0 2.7 F5 | 3 3.6 D5 | 7 2.7 B4 | 10 1.8 Ab4 | 12 2.6 G4",
        "0 2.7 G4 | 3 3.6 Eb5 | 7 2.7 C5 | 10 3.6 F5 | 14 1.8 D5", "0 2.7 G4 | 3 3.6 Eb5 | 7 2.7 C5 | 10 3.6 Eb5 | 14 1.8 F5",
        "0 2.7 G5 | 3 3.6 Eb5 | 7 2.7 C5 | 10 3.6 Eb5 | 14 1.8 G5", "0 2.7 F5 | 3 3.6 D5 | 7 2.7 Ab4 | 10 1.8 B4 | 12 3.4 C5"]
ROLLS = [("C2", "G1", "C3", "Bb1"), ("A1", "C2", "Eb2", "A1"), ("Ab1", "C2", "Eb2", "Ab1")]                      # root, lower answer, upper answer, way out
BASS = ["0 1.3 {0} | 2 .8 {0} | 3 2.5 {0} | 6 .9 {1} | 7 2.4 {0} | 10 1.8 {2} | 13 .8 {0} | 14 1.6 {3}".format(*r) for r in ROLLS] + ["0 1.3 G1 | 2 .8 G1 | 3 2.5 G1 | 6 .9 D2 | 7 2.4 G1 | 10 1.6 B1 | 12 .9 D2"] + \
       ["0 1.3 {0} | 2 .8 {0} | 3 2.5 {0} | 6 .9 {1} | 7 2.4 {0} | 10 .9 {2} | 11 1.6 C2 | 13 .8 {0} | 14 1.6 {3}".format(*r) for r in ROLLS] + ["0 1.3 G1 | 2 .8 G1 | 3 2.5 G1 | 6 .9 D2 | 7 2.4 G1 | 10 1.7 B1 | 12 3 C2"]
CAV = [("G4", "Bb4", "Eb5", "G5"), ("A4", "C5", "Eb5", "G5"), ("Ab4", "C5", "Eb5", "G5"), ("Ab4", "B4", "D5", "F5")] * 2
PAD = [("Eb3", "G3", "Bb3", "C4"), ("Eb3", "G3", "A3", "C4"), ("Eb3", "Ab3", "C4", "Eb4"), ("D3", "F3", "Ab3", "B3")] * 2
HALO = [67, 69, 68, 65] * 2

WARM = dict(a_play_mode="Mono", a_portamento=22, a_osc_1_type="Classic", a_osc_1_shape=-30, a_osc_1_width_1=50, a_osc_1_unison_voices="3 voices", a_osc_1_unison_detune=8, a_osc_1_retrigger=True, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_width_1=50, a_osc_2_octave=-1., a_osc_2_mute=False, a_osc_2_volume=-12, a_osc_2_retrigger=True,
            a_filter_configuration="Serial 1", a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=1050, a_filter_1_resonance=16, a_filter_1_feg_mod_amount=20, a_filter_1_keytrack=40, a_filter_eg_attack=2, a_filter_eg_decay=260, a_filter_eg_sustain=40, a_amp_eg_attack=5, a_amp_eg_decay=600, a_amp_eg_sustain=66, a_amp_eg_release=90, a_velocity_vca_gain=-7)
ROLL = dict(a_play_mode="Mono", a_portamento=12, a_osc_1_shape=0, a_osc_1_retrigger=True, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_width_1=42, a_osc_2_mute=False, a_osc_2_volume=-3, a_osc_2_retrigger=True, a_filter_configuration="Serial 1", a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=230, a_filter_1_resonance=30, a_filter_1_feg_mod_amount=30, a_filter_eg_decay=145, a_filter_eg_sustain=12, a_filter_eg_release=40, a_waveshaper_type="Soft", a_waveshaper_drive=4, a_amp_eg_attack=1, a_amp_eg_decay=380, a_amp_eg_sustain=58, a_amp_eg_release=22, a_velocity_vca_gain=-9)
SOLINA = dict(a_osc_1_shape=0, a_osc_1_unison_voices="4 voices", a_osc_1_unison_detune=11, a_osc_2_type="Classic", a_osc_2_shape=0, a_osc_2_octave=1., a_osc_2_mute=False, a_osc_2_volume=-7, a_filter_configuration="Serial 1", a_filter_1_type="LP 12 dB", a_filter_1_cutoff=3400, a_filter_1_keytrack=30, a_highpass=260, a_amp_eg_attack=45, a_amp_eg_decay=500, a_amp_eg_sustain=80, a_amp_eg_release=170)
CHORDS = dict(a_osc_1_shape=0, a_osc_1_unison_voices="3 voices", a_osc_1_unison_detune=13, a_osc_2_type="Classic", a_osc_2_shape=-100, a_osc_2_mute=False, a_osc_2_volume=-6, a_filter_configuration="Serial 1", a_filter_1_type="LP OB-Xd 24 dB", a_filter_1_cutoff=520, a_filter_1_resonance=20, a_filter_1_feg_mod_amount=24, a_filter_eg_decay=300, a_filter_eg_sustain=25, a_highpass=160, a_amp_eg_attack=4, a_amp_eg_decay=700, a_amp_eg_sustain=60, a_amp_eg_release=120)


def notes(D, b, s):
    for tok in s.split("|"): st, l, m = tok.split(); yield float(st), float(l), nn(m)


def glass(m, d, v=1., seed=0, bow=.0):
    """a tuned wine glass: a fingertip tap (the glass's own quadratic modes, gone in 80 ms) and the singing rim, two almost equal modes that beat"""
    t = tt(d + .9); f = float(hz(m)); r = rng("glass", seed); a = lambda x, tau: x * np.exp(-t / tau); beat = 1.3 + .5 * float(r.random()); y = a(np.sin(TAU * f * t) + .5 * np.sin(TAU * (f + beat) * t + 1.1), .42) + .34 * a(np.sin(TAU * 2 * f * t + .4), .22) + .15 * a(np.sin(TAU * 3 * f * t), .12)
    y += .30 * a(np.sin(TAU * f * 2.32 * t), .045) + .20 * a(np.sin(TAU * f * 4.25 * t), .028) + .10 * a(np.sin(TAU * f * 6.63 * t), .014); y *= np.clip(t / .0012, 0, 1)
    if bow: g = np.clip(t / .16, 0, 1) ** 1.5 * np.where(t < d, 1, np.exp(-(t - d) / .12)); vb = np.cumsum(f * (1 + .0035 * np.sin(TAU * 5.3 * t) * np.clip((t - .15) / .2, 0, 1))) / SR; y += bow * g * (np.sin(TAU * vb) + .22 * np.sin(TAU * 2 * vb + .5) + .10 * np.sin(TAU * 3 * vb) + .04 * bp(r.standard_normal(len(t)), 1800, 6500))
    y *= np.where(t < d, 1, np.exp(-(t - d) / .16)); return fade(y, .0003, .05) * v


def cavaco(m, v=1., d=.16, idx=0): return samp.play("gt_st", m, d, v, idx=idx, rel=.05, zone=-5)            # a steel-string recorded 5 semitones lower and played up: a smaller body


def drums(D):
    for b in range(8):
        late = b >= 4; stop = b == 3
        for st in (0, 4, 8, 12):
            if stop and st == 12: continue
            k = D.t(b, st); D.add("kick", kick(51, 200, .020, .055, .095, .34, 1.9, .34, .16), k); D.kicks.append(k)
        for st in (4, 12):
            if stop and st == 12: continue
            D.add("clap", clap(1., b * 2 + st, (0., .008, .016), .085, 950, 8500, 1200) * .8, D.t(b, st)); D.add("clap", samp.drum("clapb", .95, idx=b + st) / .1 * .16, D.t(b, st) + .003, p=.3); D.add("clap", samp.drum("snap", .9, idx=b + st) / .1 * .10, D.t(b, st) + .001, p=-.35)
        put_kit(D, "surdo", "surdo", ".... 7... .... " + ("...." if stop else "8.5."), b, 0., human=.003); put_kit(D, "surdo", "surdo_m", "5... ..4. 5... ....", b, 0., human=.003)
        put_kit(D, "pand", "pand_f", ["8354 7354 8354 7364", "8354 7354 8354 7678"][b % 2] if not stop else "8354 7354 8354 ....", b, -.35, human=.003)
        put_kit(D, "egg", "egg", "6385 6385 6385 6385" if not stop else "6385 6385 6385 ....", b, .4, human=.002)
        put_kit(D, "conga", "conga_m", "5.3. ..34 5.3. ..3.", b, .22); put_kit(D, "conga", "quinto", ".... 8... .... 5...", b, .3); put_kit(D, "conga", "conga", [".... .... ..5. 7.8.", "...6 ..7. ..5. 7.8."][b % 2] if not stop else ".... ..7. ..8. ....", b, .22); put_kit(D, "conga", "tumba", [".... .... .... ....", ".... ...7 .... ...."][b % 2], b, .12)
        if b or True: [D.add("tamb", samp.drum("bongo_h", min(v, .95), idx=i, pitch=7, length=.07) / .1 * .2 * v, D.t(b, i) + float(D.r.normal(0, .003)), p=-.5) for i, v in steps("8.6.76.6.7.67.6." if not stop else "8.6.76.6.7..")]
        if late: [D.add("ohat", hat(v, .085, i, .96, 6500, .03, .7), D.t(b, i), p=.12) for i, v in steps("..8. ..8. ..8. ..8.")]
        else: [D.add("ohat", samp.drum("hh_o", .7, idx=i, length=.14) / .1 * .2 * v, D.t(b, i), p=.12) for i, v in steps("..6. ..6. ..6. ..6." if not stop else "..6. ..6. ..6. ....")]
        [D.add("hat", hat(v, .014, i + b, 1.12, 8200), D.t(b, i), p=.2) for i, v in steps("...3 ...4 ...3 ...4" if not stop else "...3 ...4 ...3 ....")]
    for b, g in ((3, ((13, "timb_h", .7), (14, "timb_h", .85), (14.5, "timb_h", .75), (15, "timb_l", .95))), (7, ((14, "timb_h", .7), (15, "timb_l", .85), (15.5, "timb_l", .7)))): [D.add("timb", samp.drum(n, v) / .1 * .22 * v, D.t(b, st), p=.35) for st, n, v in g]
    for b in (0, 4): D.add("crash", samp.drum("crash", .8, idx=b), D.t(b), p=-.15)


def low(D):
    N, W = [], []
    for b, s in enumerate(BASS):
        for st, l, m in notes(D, b, s): t, d = D.t(b, st), D.d(b, st, l); D.note("bass", b, st, l, m); N.append((t, d * .92, m, 1. if st in (0, 6, 10) else .62 if st in (2, 13) else .74 if st == 7 else .9)); W.append((t, d * .95, m - 12 if m > 46 else m, None))
    subline(D, W, depth=.55, hold=.02, rel=.05, bal=.6, g=1.35, dec=.8, punch_=6, harm=.12)
    D.add("roll", surge.perform("v2_roll", ROLL, N, D.length), 0.)


def melody(D):
    A = []; bend = [(0., 0.)]; r = rng("v2 glass")
    for b, s in enumerate(TUNE):
        for i, (st, l, m) in enumerate(notes(D, b, s)):
            t, d = D.t(b, st), D.d(b, st, l); v = {0: .86, 3: 1., 7: .84, 10: .97, 12: .92, 14: .84}[st]; A.append((t, d * .95, m, v)); D.note("lead", b, st, l, m, v)
            D.add("glass", glass(m + 12, d * .9, v, b * 8 + i, .35 if l > 3 else .12), t + float(r.normal(0, .0025)), p=(-.25, .25, 0, -.2, .2)[i]); D.add("glass", .8 * glass(m, d * .9, v, b * 8 + i + 99, .5 if l > 3 else .2), t)
            if l > 3: bend += [(t, 0.)] + [(t + float(u), float(.16 * np.clip((u - .14) / .15, 0, 1) * np.sin(TAU * 5.2 * (u - .14)))) for u in np.arange(.14, d, .01)] + [(t + d, 0.)]
            if st == 3: bend += [(t - .001, 0.), (t, -.9), (t + .05, 0.)]                                  # the reach: it leans into the high note
            if b >= 4: D.add("vib", samp.play("vibe", m + 12, min(d, .6), v * .9, idx=i), t, p=.3)
    bend.sort(key=lambda z: z[0]); D.add("warm", surge.perform("v2_warm", WARM, A, D.length, bend=bend), 0.)


def harmony(D):
    P, S = [], []
    for b in range(8):
        P += [(D.t(b), D.d(b, 0, 11.6 if b in (3, 7) else 15.4), nn(c), .8) for c in PAD[b]] + ([(D.t(7, 12), D.d(7, 12, 3.6), nn(c), .85) for c in PAD[0]] if b == 7 else [])
        for j, (st, v) in enumerate(((2, .9), (5, .95), (6, .6), (9, .95), (12, .7), (15, .8))):
            if b == 3 and st >= 12: continue
            up = j % 2; ch = CAV[0] if b == 7 and st >= 12 else CAV[b]; ch = ch[::-1] if up else ch; [D.add("cav", cavaco(nn(c), v * (1 - .06 * i), .15 if v > .8 else .08, idx=b * 6 + j + i), D.t(b, st) + i * (.007 if up else .009) + float(D.r.normal(0, .002)), p=-.42) for i, c in enumerate(ch)]
    for b, top in zip(range(4, 8), (("G5", "C6"), ("A5", "C6"), ("C6", "Eb6"), ("D6", "C6"))):
        w = 12 if b == 7 else 10; S += [(D.t(b, 0), D.d(b, 0, w - .5), nn(top[0]), .85), (D.t(b, w), D.d(b, w, 15.4 - w), nn(top[1]), .9)]
        for st, l, c in ((0, w - .5, top[0]), (w, 15.4 - w, top[1])): D.add("vln", samp.play("vn_su", nn(c), D.d(b, st, l), .85, idx=b, rel=.12, att=.05, start=.12), D.t(b, st) - .03, p=.25)
    run_ = ("G4", "A4", "B4", "C5", "D5", "Eb5", "F5", "G5"); [D.add("vln", samp.play("vn_sp", nn(c) + o, .11, .7 + .04 * i, idx=i, rel=.05), D.t(3, 12) + i * D.beat / 8, p=.25 - .5 * (o > 0), g=1. if o == 0 else .7) for i, c in enumerate(run_) for o in (0, 12)]
    D.add("pad", surge.perform("v2_chords", CHORDS, P, D.length), 0.); D.add("sol", surge.perform("v2_solina", SOLINA, S, D.length), 0.)


def woman(D):
    for b in range(8):
        d = D.d(b, 8, 3. if b == 7 else 7.); D.add("halo", V.halo("a" if b % 2 == 0 else "u", HALO[b], d, 5, b, .22, .30), D.t(b, 7), g=1. if b % 2 == 0 else .9)
        if b >= 4: D.add("halo", V.halo("a", HALO[b] + (3, 3, 4, 9)[b - 4], d, 4, b + 20, .22, .30), D.t(b, 7), g=.7)
    for b, st, m, g in ((3, 12, 62, 1.), (7, 12, 60, .9)): x, a = V.chop("azul", m, dur=.40, fall=1.); D.add("vox", x, D.t(b, st) - a, g); D.note("voice", b, st, 3, m); D.mark(b, st, "azul (blue), almost whispered", 2)


def song():
    D = Desk("v2_blue_temptation", BPM, SW); samp.reset(); drums(D); low(D); harmony(D); melody(D); woman(D); D.mark(0, 0, "full groove and the tune", 3); D.mark(3, 12, "one kick missing, violins run up", 3); D.mark(4, 0, "chorus: strings, vibraphone, second voice", 3); return D


CH = dict(
    kick=dict(to="kick", g=0.2), clap=dict(to="drums", pk=-9.5, hp=300, punch=1.5, v=-15.), surdo=dict(to="drums", pk=-12., hp=75, pump=.3), pand=dict(to="drums", pk=-15.5, hp=1200, pump=.25), egg=dict(to="drums", pk=-20., hp=3000, pump=.35),
    conga=dict(to="drums", pk=-10.5, hp=130, punch=2., v=-18.), tamb=dict(to="drums", pk=-16., hp=500, v=-17.), ohat=dict(to="drums", pk=-17., hp=4000, pump=.3), hat=dict(to="drums", pk=-21.), timb=dict(to="drums", pk=-10., hp=160, v=-12.), crash=dict(to="drums", pk=-15., hp=600),
    sub=dict(to="bass", pk=-3.4, pump=.48, hold=.02, rel=.05, lp=300), roll=dict(to="bass", lu=-18.2, hp=85, pump=.40, hold=.02, rel=.05, eq=[("peak", 800, .8, 2.5)]),
    cav=dict(to="hook", lu=-24., hp=350, eq=[("peak", 2600, .8, 3.)], v=-15., d=-20.), pad=dict(to="hook", lu=-27., hp=200, pump=.75, hold=.03, rel=.17, wide=.5, v=-14.), sol=dict(to="hook", lu=-26., hp=400, pump=.45, rel=.14, wide=.7, v=-10.), vln=dict(to="hook", lu=-25., hp=350, pump=.3, v=-9.),
    glass=dict(to="hook", lu=-15.8, hp=300, pump=.2, v=-10., d=-13.), warm=dict(to="hook", lu=-18.0, hp=230, eq=[("peak", 1500, .9, 2.)], pump=.25, v=-14., d=-16., wide=.25), vib=dict(to="hook", lu=-28., hp=500, v=-9.),
    halo=dict(to="voice", lu=-26., hp=350, pump=.55, rel=.15, v=-7.), vox=dict(to="voice", lu=-19., hp=200, v=-7., d=-7.))
DESK = dict(ride=[(0, -.5), (4, .5)], wet=(1.3, .018, 1.), delay=(.75, .38, 4800, 500)); LOOP = True
LUFS, CEIL = -12.5, -3.0
TONE = lambda x: filt(filt(x, "highshelf", 1700, .7, 4.0), "lowshelf", 75, .7, -1.0)
if __name__ == "__main__":
    D = song(); x = finish(D, CH, **DESK)[:D.N]; groove(x, BPM, SW, 8, "V2"); print({k: round(float(v), 1) for k, v in D.lev.items()})
