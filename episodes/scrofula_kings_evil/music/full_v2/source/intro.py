"""python3 intro.py [--tmp DIR] : the new opening of ROYAL TOUCH, 0.000 to 4.478 s, set before the approved song. -> ../SCROFULA_ROYAL_TOUCH_V2_FULL.wav (with the narrator), ../SCROFULA_ROYAL_TOUCH_V2_INSTRUMENTAL.wav
From the drop on both files are the approved ones (../../full/), sample for sample. New is only what sounds under the narrator: the tune on the harpsichord at its full height, a choir on an open 'Aah' from the first frame, a pulse, and a build that runs into the drop.
Instruments, tuning, swing and the narrator's take are those of the approved song (../../full/source)."""
import os, sys, hashlib, pickle
HERE = os.path.dirname(os.path.abspath(__file__)); FULL = os.path.normpath(HERE + "/../../full"); sys.path.insert(0, FULL + "/source"); os.environ.setdefault("SCROF_PACK", os.path.normpath(HERE + "/../samples") if os.path.exists(HERE + "/../samples") else "/none")
import numpy as np, soundfile as sf, pyloudnorm as pyln
import score as N, samp as S, track as K
from sound import *
from dsp import limiter_gain
K.LEN = int(6.5 * SR)                                                               # only the opening is played here
T, L, nn, BEAT, DROP, Z = N.T, N.L, N.nn, N.BEAT, K.DROP, K.Z; M = pyln.Meter(SR); INTRO = [(-3, 8), (-2, 0), (-2, 8), (-1, 0), (-1, 8), (-1, 12)]
u_ = lambda b, s: ((b * 16 + s) + 40) / 40                                           # 0 at the first frame, 1 at the drop
GAP = .055                                                                            # the hall is empty for one blink before the drop

# ---------------------------------------------------------------- the notes (step length note strength), chords D minor | D minor, G minor | B flat, A as approved
TUNE = {-3: "9 2.8 D5 .8 | 12 1.8 A4 .8 | 14 1.8 D5 .85", -2: "0 1 D5 .95 | 1 1 C#5 .8 | 2 1.8 D5 .95 | 4 1.8 A5 1. | 6 2.4 F5 .85 | 9 1.8 Bb5 .95 | 11 1 A5 .8 | 12 1.8 G5 .95 | 14 1.8 E5 .85", -1: "0 1.8 F5 1. | 2 1.8 D5 .85 | 4 1.8 F5 .9 | 6 1.8 Bb5 1. | 8 1.8 A5 1. | 10 1.8 C#6 1."}
FIGC = {(-3, 8): "D4 F4 A4 D5", (-2, 0): "D4 F4 A4 D5", (-2, 8): "D4 G4 Bb4 D5", (-1, 0): "D4 F4 Bb4 D5", (-1, 8): "E4 A4 C#5 E5"}
VOX = {"S": [(-3, 8, 8, "D5"), (-2, 0, 8, "D5"), (-2, 8, 8, "D5"), (-1, 0, 8, "F5"), (-1, 8, 7.2, "E5")],                       # the top of the choir climbs: D, D, D, F, E, and the drop answers with D
       "A": [(-3, 8, 8, "A4"), (-2, 0, 8, "A4"), (-2, 8, 8, "Bb4"), (-1, 0, 8, "Bb4"), (-1, 8, 7.2, "C#5")],
       "A2": [(-3, 8, 8, "F4"), (-2, 0, 8, "F4"), (-2, 8, 8, "G4"), (-1, 0, 8, "F4"), (-1, 8, 7.2, "A4")],
       "T": [(-3, 8, 8, "D4"), (-2, 0, 8, "D4"), (-2, 8, 8, "D4"), (-1, 0, 8, "D4"), (-1, 8, 7.2, "E4")]}


def play():
    B = K.Bus(); n = 0
    # the harpsichord: a rolled chord on the first frame, then the tune at the height it has in the song, with its lower octave
    for j, x in enumerate("D2 A2 D3 A3 D4 F4 A4 D5".split()): B.add("harpsi", st(pluck("hpsi" if j % 2 else "hpsi_f", nn(x), 1.1, .2), (-.5, .5)[j % 2] * (j > 1)), .002 + .007 * j, .62)
    for b, tx in TUNE.items():
        for i, (t, d, m, v, _, s) in enumerate(N.line(b, tx)): B.add("harpsi", harpsi(m, d * .9, v, i, ring=.34), t); B.add("harpsi", harpsi(m - 12, d * .9, v, i, ring=.16), t + .004, .38)
    for (b, s0), c in list(FIGC.items())[1:]:                                         # chord struck at every change
        for j, x in enumerate(c.split()): B.add("harpsi", st(pluck("hpsi", nn(x) - 12, .7, .2), .3 * (j - 1.5)), T(b, s0) + .009 * j, .26)
    # a second harpsichord: broken chords left and right, eighths, then sixteenths, louder and louder
    for (b, s0), c in FIGC.items():
        c = [nn(x) + 12 for x in c.split()]
        for s in range(s0, s0 + 8):
            if (b, s0) in ((-3, 8), (-2, 0)) and s % 2: continue
            if (b, s0) == (-1, 8) and s >= 12: break
            B.add("figure", st(pluck(("hpsi", "hpsi_f")[s % 2], c[(0, 2, 1, 3, 2, 3, 1, 2)[s % 8]], .18, .10), (-.8, .8)[(s // (2 if b < -2 or (b, s0) == (-2, 0) else 1)) % 2]), T(b, s), (.45 + .75 * u_(b, s)) * (1. if s % 4 == 0 else .75))
    # the last beat: both hands run up the keyboard, in octaves, into the drop
    for i, x in enumerate(N.RUN.split()):
        for o, g in ((12, .9), (0, .6)): B.add("run", harpsi(nn(x) + o, .10, .65 + .06 * i, i, ring=.16), T(-1, 12) + i * BEAT / 8 * .93, g)
    # strings off the string: the pulse. Violins join in the second bar
    for b, s0, s1, q in ((-3, 8, 16, 2), (-2, 0, 16, 2), (-1, 0, 8, 2), (-1, 8, 15, 1)):
        for s in range(s0, s1, q):
            u = u_(b, s); c = [nn(x) for x in [v for k, v in FIGC.items() if k <= (b, s)][-1].split()]; m = c[(0, 2, 1, 2)[(s // q) % 4]]; e = 1. if s % 4 == 0 else .7
            B.add("strings", st(S.play("va_sp", m, .2, 1., n, .1, tilt=False), .5) + st(S.play("vc_sp", m - 12, .2, 1., n, .1, tilt=False), -.4), T(b, s) - .008, (.5 + .6 * u) * e)
            if b > -3: B.add("strings", st(S.play("vn_sp", m + 12, .2, 1., n, .1, tilt=False), -.7) + st(S.play("vn_sp", c[(1, 3, 2, 3)[(s // q) % 4]] + 12, .2, 1., n + 1, .1, tilt=False), .7), T(b, s) - .008, (.15 + .75 * u) * e)
            n += 1
    # violins tremble from 'king' on
    for b, s, l, ms, g0, g1 in ((-1, 0, 8, "Bb4 F5", .3, .6), (-1, 8, 7.3, "C#5 A5", .6, 1.2)):
        for j, x in enumerate(ms.split()): d = L(b, s, l); y = S.play("vn_tr", nn(x), d, 1., 0, .05, None, start=.1, att=.05, tilt=False); B.add("trem", st(y * np.linspace(g0, g1, len(y)), (-.6, .6)[j]), T(b, s) - .01)
    # drums: a hand on a frame drum and timpani far below the voice, a tambourine that wakes up, a roll. No kick, no bass: they belong to the drop
    for i in range(9): b, s = divmod(-40 + 4 * i, 16); u = u_(b, s); B.add("hand", st(S.drum("caj_l", .75, idx=i), 0.), T(b, s), .55 + .45 * u); B.add("hand", st(S.drum("caj_h", .7, idx=i), .2 * (-1) ** i), T(b, s + 2 if i % 2 else s + 3), .35 + .5 * u)
    for b, s, g, p in ((-3, 8, 1., 0), (-2, 0, .6, 0), (-2, 8, .75, -7), (-1, 0, 1., -4), (-1, 8, .9, -5), (-1, 12, .7, -5)): B.add("timp", st(S.drum("timp", .7, length=.5, pitch=p)), T(b, s), g)
    for k in range(38):
        b, s = divmod(-40 + k, 16); u = u_(b, s)
        if s % 4 == 2: B.add("shaker", st(S.drum("tamb2", .8), .45), T(b, s), .35 + .9 * u)
        if k >= 8: B.add("shaker", st(hp(S.drum("hh_c", min(.35 + .5 * u, .9)), 5000), -.4), T(b, s), (.55, .25, .45, .30)[s % 4] * (.3 + 1.2 * u))
    for i, s in enumerate(np.r_[np.arange(8, 12, 1.), np.arange(12, 15.3, .5)]): u = (s - 8) / 7.5; B.add("roll", st(hp(S.drum("rope", .40 + .55 * u), 180), .12 * (-1) ** i), T(-1, s), .30 + .9 * u ** 1.3)
    d = BEAT * 2 - GAP; B.add("breath", air(d), T(-1, 8), 1.)
    # the choir: open 'Aah' from the first frame (the recording is entered where the vowel already stands), every chord sung anew, growing
    for part, notes in VOX.items():
        for rec, (g, p, late) in enumerate({"S": ((.80, -.55, .000), (.72, .55, .009)), "A": ((1., .35, .003), (.9, -.35, .010)), "A2": ((.8, -.75, .005), (.75, .75, .012)), "T": ((.62, -.2, .000), (.58, .2, .009))}[part]):
            for i, (b, s, l, x) in enumerate(notes):
                d = L(b, s, l); u0, u1 = u_(b, s), u_(b, s + l); prev = nn(notes[i - 1][3]) if i else None; first = i == 0; o = dict(OPT, enter=.30 if first else .12, rel=.10 if b == -1 and s == 8 else .16, swell=.10)
                y, h = aah(part[0], nn(x), d, 1., rec, None, False, not first, "mf", late, o); w = np.arange(len(y)) / SR; y = y * (.62 + .85 * (u0 + (u1 - u0) * np.clip(w / d, 0, 1)) ** 1.3)
                if first: y = y * np.clip(w / .012, 0, 1)
                B.add("choir_" + part, st(y, p), T(b, s) - h + late if not first else max(0., T(b, s) + late * .5), g)
    kb_ = K.king_part(); B["choir_king"] = kb_["choir_king"]                            # the 'Aaaah' on 'king' the user fell in love with stays where it was
    return B


# ---------------------------------------------------------------- the mix of the opening
BRIGHT = 8.                                                                           # the light of the keys above 5 kHz, where the narrator is silent: it makes the band loud without covering him
LV = dict(harpsi=-18.6, figure=-25.5, run=-20.6, strings=-26.5, trem=-28.5, hand=-25., timp=-26.5, shaker=-30., roll=-27., breath=-29., choir=-15.0, choir_king=-24.)
def mix(B, lv=LV, seg=(0, DROP)):
    O = {}; a, z = seg; loud = lambda y, t: y * db(t - M.integrated_loudness(y[a:z]))
    ch = B["choir_S"] * .85 + B["choir_A"] + B["choir_A2"] * .85 + B["choir_T"] * .8; ch = eq(hp(ch, 220), ("peak", 420, .8, -3.), ("peak", 1150, .9, 4.5), ("peak", 2900, .8, 5.5), ("highshelf", 7000, .7, 1.)); O["choir"] = loud(K.side(ch, 1.5), lv["choir"]); kg = lp(hp(B["choir_king"], 160), 7000, 1); O["choir_king"] = loud(eq(kg, ("peak", 1150, .9, 3.), ("peak", 2900, .8, 3.)), lv["choir_king"])
    CUT = dict(harpsi=(270, ("peak", 400, .8, -7.), ("peak", 1500, .7, -2.5), ("highshelf", 5200, .7, BRIGHT)), figure=(700, ("peak", 1500, .7, -2.), ("highshelf", 5200, .7, BRIGHT)), run=(330, ("highshelf", 6000, .7, -1.)), strings=(200, ("peak", 330, .9, -3.), ("peak", 1500, .7, -2.), ("highshelf", 5200, .7, 4.)), trem=(450, ("highshelf", 7000, .7, -2.)), hand=(75, ("peak", 350, .9, -3.)), timp=(60,), shaker=(4500, ("highshelf", 11000, .7, -4.)), roll=(260,), breath=(500,))
    for k, (f, *e) in CUT.items(): O[k] = loud(eq(hp(B[k], f), *e), lv[k])
    O["hall_keys"] = K.hall(O["harpsi"] + O["run"] + O["figure"] * .8 + O["strings"] * .7 + O["trem"], 1.3, .018, 4, 350, 9000) * db(-13.); O["choir_hall"] = K.hall(O["choir"] + O["choir_king"], 1.9, .026, 1, 380, 8000) * db(-8.5); O["room"] = K.hall(O["hand"] + O["timp"] * .5 + O["roll"], .42, .003, 2, 260, 9000, 7500) * db(-11.)
    return O
eq = K.eq


CARVE, CARVE_CH, WIDE = (7., 10., 10.), (3., 4., 4.), 3.
VOICE_DB, VOICE_LIGHT = .4, 1.5                                                                        # the narrator against the approved level
def narrator():
    V = K.narrate(np.zeros((K.LEN, 2)) + 1e-9)[0]; return K.eq(V, ("peak", 2700, .8, VOICE_LIGHT)) * db(VOICE_DB)
def make_way(O, V, on=True):
    """the band leaves the narrator room only where and when he sounds: every layer steps back in the bands that carry his consonants; the choir hardly at all, or its open vowel would close to a hum"""
    if not on: return O
    P = {}; v = V.mean(1); bands = ((300, 900), (900, 2000), (2000, 4000)); key = [];
    for b in bands: e = K.env(bw(v, "band", b, 2, True), .008, .09); key.append(np.clip(e / (np.percentile(e[int(.12 * SR):int(4. * SR)], 75) + 1e-9), 0, 1))
    full = K.env(v, .010, .16); full = np.clip(full / np.percentile(full[int(.12 * SR):int(4. * SR)], 60), 0, 1)
    for k, x in O.items():
        most = CARVE_CH if k.startswith("choir") else CARVE if k in ("harpsi", "figure", "strings", "trem", "hall_keys", "run") else (3., 3., 3.)
        for b, q, m in zip(bands, key, most): p = bw(x, "band", b, 1, True); x = x - p * (1 - db(-m * q))[:, None]
        x = x * db(-(1.2 if k.startswith("choir") else .6) * full)[:, None]; mid, sd = x.mean(1), (x[:, 0] - x[:, 1]) / 2; mid = mid * db(-WIDE * full); sd = sd * db(.8 * WIDE * full); P[k] = np.stack([mid + sd, mid - sd], 1)    # and it opens to the sides, he stays in the middle
    return P


GAIN = -1.8                                                                            # the whole opening, dB
RISE = [(0., 0.), (.35, 0.), (.6, 1.8), (.9, .5), (T(-1), -.6), (T(-1, 8), .2), (T(-1, 11.5), 0.), (T(-1, 12.5), -1.6), (T(0) - GAP, -1.2)]                 # dB on top of what the score itself does; a little back at 'king could cure', the hardest words
def rise(): t = np.arange(K.LEN) / SR; return db(np.interp(t, [q[0] for q in RISE], [q[1] for q in RISE]))[:, None]
def thin(y):
    """the last beat climbs out of its own body: the lows and low mids leave, so that the drop can bring them back"""
    t = np.arange(len(y)) / SR; w = np.clip((t - T(-1, 11)) / (T(0) - GAP - T(-1, 11)), 0, 1)[:, None]; w = w * w * (3 - 2 * w); return y * (1 - w) + hp(y, 520, 2) * w
def finish(y): y = K.tone(thin(y)); y = y * db(GAIN); return y * limiter_gain(y, ceiling_db=K.CEIL + .1)[:, None]
def stop(y):
    """the blink before the drop: everything, also the halls, falls away in 25 ms"""
    y = y.copy(); a, z = int((T(0) - GAP - .025) * SR), int((T(0) - GAP) * SR); y[a:z] *= np.cos(np.linspace(0, np.pi / 2, z - a))[:, None] ** 2; y[z:] = 0; return y


APPROVED = {"FULL": "684d3fd4020c50b64509fe61380ba0e3"}
def join(y, name):
    """new opening + approved song. The seam lies in the blink, 14 to 11 ms before the drop; from there on the approved samples are copied, not computed"""
    p = f"{FULL}/SCROFULA_ROYAL_TOUCH_{name}.wav"
    if name in APPROVED: assert hashlib.md5(open(p, "rb").read()).hexdigest() == APPROVED[name], "not the approved song"
    old, _ = sf.read(p, dtype="int32"); n = len(old); i, j = int((T(0) - .014) * SR), int((T(0) - .011) * SR); r = [np.random.default_rng(s).random((n, 2)) for s in (7, 8)]; y = np.pad(y[:n], ((0, max(0, n - len(y))), (0, 0))); new = np.clip(y + (r[0] - r[1]) / 2 ** 23, -1, 1); new = np.round(new * 2 ** 23).astype(np.int64); out = old.astype(np.int64) >> 8; w = np.linspace(0, 1, j - i)[:, None] ** 2
    out[i:j] = np.round(new[i:j] * (1 - w) + out[i:j] * w); out[:i] = new[:i]; return (out << 8).astype(np.int32), j


def main(out=os.path.normpath(HERE + "/.."), keep=None, lv=LV, B=None):
    B = B or play(); O = {k: v * rise() for k, v in mix(B, lv).items()}; V = narrator(); W = make_way(O, V); mus = stop(finish(sum(W.values()))); ins = stop(finish(sum(O.values()))); f = V + mus; f = f * limiter_gain(f, ceiling_db=K.CEIL + .2)[:, None]; os.makedirs(out, exist_ok=True)
    for name, y in (("FULL", f), ("INSTRUMENTAL", ins)): z, j = join(y, name); sf.write(f"{out}/SCROFULA_ROYAL_TOUCH_V2_{name}.wav", z, SR, subtype="PCM_24")
    if keep: pickle.dump(dict(B), open(keep + ".parts", "wb")); np.savez(keep, V=V.astype(np.float32), mus=mus.astype(np.float32), ins=ins.astype(np.float32), **{"w_" + k: (v * db(GAIN)).astype(np.float32) for k, v in W.items()})
    return j


if __name__ == "__main__":
    a = sys.argv[1:]; d = a[a.index("--tmp") + 1] if "--tmp" in a else None; j = main(d or os.path.normpath(HERE + "/.."), d and d + "/intro.npz", B=pickle.load(open(d + "/intro.npz.parts", "rb")) if "--mix" in a else None); print("approved samples from %.4f s on (drop %.4f s)" % (j / SR, T(0)))
