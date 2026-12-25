"""python3 track.py [--tmp DIR] : renders the whole piece new and writes ../SCROFULA_V2_REBUILT_{NARRATED,INSTRUMENTAL,NO_CHOIR}.wav (15.000 s, sample-synchronous, one master), ../full_length/ and ../stems/"""
import sys, os, json, functools
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import fftconvolve
from concurrent.futures import ProcessPoolExecutor
import score as N, samp as S
from sound import *
from dsp import compressor_gain, limiter_gain
HERE = os.path.dirname(os.path.abspath(__file__)); Z = 15 * SR; LEN = int((N.END + 1.0) * SR); DROP = int(N.T(0) * SR); T = N.T; NARR = os.path.normpath(f"{HERE}/../../previews_v2/narration"); BARS = range(N.NB)
KICKS = [T(b, s) for b in BARS for s in (0, 4, 8, 12)]


class Bus(dict):
    def add(s, name, y, t, g=1.):
        x = s.setdefault(name, np.zeros((LEN, 2))); i = int(round(t * SR)); y = y if y.ndim == 2 else np.stack([y, y], 1)
        if i < 0: y = y[-i:]; i = 0
        k = min(len(y), LEN - i)
        if k > 0: x[i:i + k] += g * y[:k]


# ---------------------------------------------------------------- who plays when
def floor_part():
    B = Bus(); k = kick()
    for t in KICKS: B.add("kick", k, t)
    for b in BARS:
        for i, (t, d, m, v, _, s) in enumerate(N.line(b, N.bass(b))): B.add("bass", bass(m, d * .97, v), t); q = m + 12 if m < 40 else m; B.add("finger", finger(q, d, v, i), t - .003)
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12), T(b, s))
        for s in range(16):
            g = (.55, .30, 0., .34)[s % 4]
            if g: B.add("hats", st(hp(S.drum("hh_c", min(g + .3, .95)), 5000), -.3), T(b, s), g)
            if s % 4 == 2: B.add("hats", st(hp(S.drum("hh_o", .8, length=.17), 3500), .2), T(b, s), 1.)
            if b >= 2: B.add("tamb", st(S.drum("tamb2", (.9, .5, .8, .5)[s % 4]), .45), T(b, s), (.9, .35, .8, .4)[s % 4])
        for s, g in ((3, .4), (7, .55), (11, .4)) + (((14, .5), (15, .7)) if b % 2 == 0 else ()): B.add("ghosts", st(hp(S.drum("rope", .45), 300), .1), T(b, s), g)
        if N.ORDER[b] in N.HOME:
            for i, (s, g) in enumerate(((12, 1.), (14, .8), (15, 1.))): B.add("staff", staff(g, i), T(b, s))
    for b, g in ((0, 1.), (4, .8), (8, .9)): B.add("hit", st(S.drum("timp", .98, length=.5, pitch=0 if b != 4 else -4)), T(b), g); B.add("hit", st(hp(S.drum("piatti", .99), 500), -.1), T(b), .5 * g); B.add("hit", brass([50, 57, 62] if b != 4 else [46, 53, 58], .22, .5), T(b), g)
    return B


def lead_part():
    B = Bus()
    for b in BARS:
        o = N.ORDER[b]
        for i, (t, d, m, v, _, s) in enumerate(N.line(b, N.TUNE[o])):
            B.add("violins", violins(m, d, v, b * 3 + i), t - .010); B.add("harpsichord", harpsi(m, d * .9, v, i), t)
            if o >= 4 and m <= 81: B.add("violins", violins(m + 12, d * .8, v * .35, i + 1), t - .006)
        for s in (2, 6, 10, 14):
            if o in N.HOME and s == 14: continue
            B.add("stabs", stab([N.nn(x) for x in N.CHORD[N.PLAN[o][s // 8]][1].split()], 1. if s % 8 == 2 else .85, b + s), T(b, s))
        for s, g in ((0, 1.), (3, .8), (6, .9), (8, 1.), (11, .8)) + (((14, .9),) if o not in N.HOME else ()): q = {"Dm": "D3 A3", "Gm": "G2 D3", "A": "A2 E3", "Bb": "Bb2 F3", "F": "F3 C4"}[N.PLAN[o][s // 8]].split(); B.add("gallop", gallop([N.nn(x) for x in q], g, b + s), T(b, s) - .006)
        if o == 3:
            for i, n in enumerate("Bb4 C5 D5 E5".split()): B.add("harpsichord", harpsi(N.nn(n), .12, .8 + .05 * i, i), T(b, 12 + i))
    return B


def choir_part(which):
    B = Bus(); get = lambda P: [z for b in BARS for z in N.line(b, P[N.ORDER[b]])]; add = lambda y, t, g: B.add("choir_" + which, y, t, g)
    if which == "tenors": sing(add, "T", get(N.MEL), ((1., -.30, 0.), (.95, .30, .009)), dyn=("mf", "f"))                                                  # the tune of the choir, where a voice says 'Aaah' best
    if which == "altos": sing(add, "A", get(N.MEL), ((.75, .55, .004), (.7, -.55, .010)))
    if which == "sopranos": sing(add, "S", get(N.MEL), ((1., -.45, .002), (.85, .55, .011)), shift=12)
    if which == "middle": sing(add, "A", get(N.MID), ((.50, .80, .005), (.46, -.80, .012)))
    if which == "basses": sing(add, "B", get(N.LOW), ((.60, -.30, 0.), (.50, .30, .009)), dyn=("mf", "f"))
    return B


def intro_part():
    """under the narrator: one harpsichord, strings off the string, the light on the word 'king', the breath"""
    B = Bus()
    for b, tx in N.HINT.items():
        for i, (t, d, m, v, _, s) in enumerate(N.line(b, tx)): y = harpsi(m, d * .9, v, i, ring=.34); B.add("i_harpsi", y * .55 + .45 * lp(y, 1500 + 3000 * v, 1), t)
    for j, m in enumerate((38, 45, 50)): B.add("i_harpsi", st(pluck("hpsi", m, 1.2), .3 * (j - 1)), T(-3, 8) + .014 * j, .5)
    for j, m in enumerate((46, 53, 58, 62, 65)): B.add("i_king", st(pluck("hpsi", m, .9), .25 * (j - 2)), T(-1) + .012 * j, .42)
    n = 0
    for b, s0, s1, q in ((-2, 0, 16, 2), (-1, 0, 8, 2), (-1, 8, 12, 1)):
        for s in range(s0, s1, q): u = ((b + 2) * 16 + s) / 28; c = {-2: ("A3 D4", "Bb3 D4"), -1: ("Bb3 D4", "A3 C#4")}[b][s // 8].split(); m = N.nn(c[(s // q) % 2]); B.add("i_strings", st(S.play("va_sp", m, .2, 1., n, .1, tilt=False), .4 * (-1) ** n) + st(S.play("vc_sp", m, .2, 1., n, .1, tilt=False), -.25 * (-1) ** n), T(b, s) - .008, .35 + .85 * u ** 1.5); n += 1
    for b, s, g, p in ((-3, 8, .8, 0), (-2, 0, .55, 0), (-2, 8, .6, 0), (-1, 0, .9, -4), (-1, 8, .8, -5)): B.add("i_timp", st(S.drum("timp", .6, length=.5, pitch=p)), T(b, s), g)
    for i, x in enumerate(N.RUN.split()): B.add("i_run", harpsi(N.nn(x), .10, .55 + .06 * i, i, ring=.16), T(-1, 12) + i * N.BEAT / 8, 1.)
    for i, s in enumerate((14, 15, 15.5)): B.add("i_snare", st(S.drum("rope", .5 + .15 * i), .1), T(-1, s), .6 + .2 * i)
    d = N.BEAT * .92; B.add("i_breath", air(d), T(0) - d - .004)
    return B


def king_part():
    """the 'Aaaah' on the word king: the chord, the takes and the sound the user fell in love with"""
    B = Bus(); d = N.BEAT * 1.7; P = lambda m: [("chb_ah", -.35)] if m < 52 else [("chb_ah", -.45), ("cht_ah", .4)] if m < 61 else [("cht_ah", .5), ("cha_ah", -.5)]
    for m in (46, 53, 58, 62, 65):
        for bk, p in P(m): B.add("choir_king", st(S.play(bk, m, d, 1., 0, .25, start=.05, att=.05, tilt=False), p), T(-1) - .02, .8 / len(P(m)) ** .5)
    return B


JOBS = [(floor_part, ()), (lead_part, ()), (intro_part, ()), (king_part, ())] + [(choir_part, (w,)) for w in ("tenors", "altos", "sopranos", "middle", "basses")]
def play_all():
    with ProcessPoolExecutor(4) as p: R = [f.result() for f in [p.submit(fn, *a) for fn, a in JOBS]]
    out = {}
    for B in R:
        for k, y in B.items(): out[k] = out.get(k, 0) + y
    return out


# ---------------------------------------------------------------- the mix
M = pyln.Meter(SR)
def loud(y, target, a=DROP, z=Z): return y * db(target - M.integrated_loudness(y[a:z]))
def env(x, a=.004, r=.10):
    e = np.abs(x).max(1) if x.ndim == 2 else np.abs(x); k = 48; e = e[: len(e) // k * k].reshape(-1, k).max(1); o = np.empty(len(e)); c = 0.; ga, gr = np.exp(-.001 / a), np.exp(-.001 / r)
    for i, v in enumerate(e): c = v + (c - v) * (ga if v > c else gr); o[i] = c
    return np.interp(np.arange(len(x)), np.arange(len(o)) * k + k / 2, o)
def kickdip(depth, hold=.03, rel=.12):
    """what the kick does to the others: 0 on the beat, back to 1 in a smooth curve"""
    g = np.ones(LEN)
    for t in KICKS: i = int((t - .004) * SR); n = int((.004 + hold + rel) * SR); q = np.arange(n) / SR; u = np.clip((q - .004 - hold) / rel, 0, 1); w = 1 - depth * np.clip(q / .004, 0, 1) * (1 - u * u * (3 - 2 * u)); j = min(n, LEN - i); g[i:i + j] = np.minimum(g[i:i + j], w[:j])
    return g[:, None]
def make_room(x, band, key, f, most):
    """x steps back by at most `most` dB between f[0] and f[1] Hz while `key` sounds there. Zero phase: nothing is smeared"""
    k = env(bw(key, "band", f, 2, True), .006, .12); k = np.clip(k / (np.percentile(k[DROP:Z], 80) + 1e-9), 0, 1); part = bw(x, "band", band, 1, True); return x - part * (1 - db(-most * k))[:, None]
@functools.lru_cache(None)
def ir(t60, pre, seed, bright=6500):
    n = int(t60 * 1.25 * SR); t = np.arange(n) / SR; o = []
    for c in (0, 1): r = rng("ir", seed, c); w = r.standard_normal(n); a = lp(w, bright, 1) * np.exp(-6.9 * t / t60) * np.clip(t / .006, 0, 1); b = lp(w, 2200, 1) * np.exp(-6.9 * t / (t60 * 1.15)) * np.clip(t / .006, 0, 1); o.append(.75 * a + .25 * b)
    y = np.stack(o, 1); y /= np.sqrt((y ** 2).sum(0)); return np.pad(y, ((int(pre * SR), 0), (0, 0)))
def hall(x, t60, pre, seed, lo, hi, bright=6500): y = np.stack([fftconvolve(x[:, c], ir(t60, pre, seed, bright)[:, c])[: len(x)] for c in (0, 1)], 1); return lp(hp(y, lo), hi)
def eq(x, *bands):
    for b in bands: x = filt(x, *b)
    return x
def side(x, g, f=250): m = x.mean(1); s = (x[:, 0] - x[:, 1]) / 2; s = s + (db(g) - 1) * hp(s, f); return np.stack([m + s, m - s], 1)


LV = dict(kick=-14.2, bass=-14.4, finger=-25., clap=-20.5, hats=-26.5, tamb=-33.5, ghosts=-32, staff=-19.5, hit=-23, violins=-13.5, harpsichord=-14.3, stabs=-25.5, gallop=-25., choir=-12.9)          # loudness of every bus in the drop (LUFS)
IN = dict(i_harpsi=-22.7, i_strings=-25.5, i_timp=-26, i_run=-21.5, i_snare=-26.5, i_breath=-25, i_king=-20)
P_ = dict(vq=-2.5, hq=-1.5, cq=5.5, vroom=7., hroom=5., body=3., top=1400, f1=4.5)                                              # presence of violins, harpsichord, choir at 3 kHz; how far the tune steps back there while the choir sings
def mix(B, lv=LV, p=P_):
    """-> the finished buses, before the master; their sum is the mix"""
    O = {}; ch = sum(B["choir_" + k] for k in ("tenors", "altos", "sopranos", "middle", "basses"))
    # the choir: no rumble, a little chest, a clear vowel, air; the kick moves only its lower half, so that the 'Aaah' itself never closes
    ch = eq(hp(ch, 150), ("peak", 420, .8, -1.5), ("peak", 1150, .9, p["f1"]), ("peak", 2900, .8, p["cq"]), ("highshelf", 7000, .7, -1.)); ch = side(loud(ch, lv["choir"]), 1.5); low = bw(ch, "low", 480, 2, True); ch = low * kickdip(.50) + (ch - low) * kickdip(.20)
    O["choir"] = ch; O["choir_hall"] = (hall(ch, 1.9, .028, 1, 320, 7000) * db(-9.) + hall(ch, .55, .006, 6, 250, 8000, 7500) * db(-9.)) * kickdip(.45, .03, .16)                    # a cathedral behind them and its near walls around them
    # the tune stands in the middle, bright and short; where the vowel lives it steps back while the choir sings
    v = eq(hp(B["violins"], 330, 2), ("peak", 3000, .9, p["vq"]), ("highshelf", 7000, .7, -3.)); h = eq(hp(B["harpsichord"], 330, 2), ("peak", 3000, .9, p["hq"]), ("highshelf", 7000, .7, -4.)); s = eq(hp(B["stabs"], 450, 3), ("peak", 900, .8, -2.))
    for k, x, a in (("violins", v, p["vroom"]), ("harpsichord", h, p["hroom"]), ("stabs", s, 4.)): x = loud(x, lv[k]); x = make_room(x, (1700, 4300), ch, (1700, 4300), a); O[k] = make_room(x, (420, p["top"]), ch, (420, p["top"]), p["body"])
    O["gallop"] = make_room(loud(hp(B["gallop"], 130), lv["gallop"]), (250, 900), ch, (250, 900), 3.); O["kick"] = loud(B["kick"], lv["kick"]); b = B["bass"].mean(1); b = loud(np.stack([b, b], 1), lv["bass"]); O["bass"] = b * kickdip(.85, .02, .06); f = lp(hp(B["finger"].mean(1), 90), 900); O["finger"] = loud(np.stack([f, f], 1), lv["finger"]) * kickdip(.85, .02, .06)
    O["clap"] = loud(B["clap"], lv["clap"]); O["hats"] = loud(lp(hp(B["hats"], 4500), 13000), lv["hats"]); O["tamb"] = loud(lp(hp(B["tamb"], 3500), 12500), lv["tamb"]); O["ghosts"] = loud(hp(B["ghosts"], 350), lv["ghosts"]); O["staff"] = loud(hp(B["staff"], 50), lv["staff"]); O["hit"] = loud(hp(B["hit"], 60), lv["hit"])
    a0, z0 = int(.05 * SR), DROP; w = hp(B["i_king"] + B["choir_king"], 120); g = db(IN["i_king"] - M.integrated_loudness(w[a0:z0])); O["i_king"] = hp(B["i_king"], 120) * g; O["choir_king"] = lp(hp(B["choir_king"], 120), 7000, 1) * g                  # 'king': strings struck, and the 'Aaaah' the user fell in love with
    for k, t in IN.items():
        if k != "i_king": O[k] = loud(eq(hp(B[k], dict(i_timp=65, i_breath=400, i_run=350, i_strings=170).get(k, 120)), *((("peak", 300, .8, -2.), ("highshelf", 4200, .7, -5.)) if k == "i_harpsi" else ())), t, a0, z0)
    dry = O["clap"] * .9 + O["staff"] * .8 + O["ghosts"] + O["i_snare"] + O["i_timp"] * .6 + O["hit"] * .5; O["room"] = hall(dry, .42, .003, 2, 260, 9000, 7500) * db(-12)
    lead = O["violins"] + O["harpsichord"] * .7 + O["stabs"] * .6; O["lead_hall"] = hall(lead, .95, .018, 3, 900, 9000, 7500) * db(-15) * kickdip(.35)
    O["i_hall"] = hall(O["i_harpsi"] + O["i_run"] + O["i_strings"] * .7 + O["i_king"], 1.5, .02, 4, 300, 7000) * db(-13); O["choir_king_hall"] = hall(O["choir_king"], 1.5, .02, 4, 300, 7000) * db(-10.5)
    return O


def glue(x): return compressor_gain(np.abs(x).max(1), -12., 1.5, .025, .14, knee=6.)[:, None]
def tone(x): return eq(x, ("peak", 300, .8, -1.), ("highshelf", 6000, .7, -3.))
LUFS, CEIL = -11.0, -1.9
def master(full, others=()):
    """one master for all three files: the gain, the glue and the last limiter are worked out on the full song and laid over the others unchanged, so that the files can be compared and combined"""
    def pre(x): x = hp(x, 24); lo = lp(x, 120, 4); return tone(x - lo + lo.mean(1, keepdims=True))
    X = [pre(x) for x in (full, *others)]; g0 = db(-14. - M.integrated_loudness(X[0][DROP:Z])); g = glue(X[0] * g0); k = 1.; c = db(CEIL)
    def clip(u): a = np.abs(u); e = .80 * c; return np.sign(u) * np.where(a <= e, a, e + (.985 * c - e) * np.tanh((a - e) / (.985 * c - e)))
    for _ in range(6): y = over(X[0] * g * g0 * k, clip); lim = limiter_gain(y, ceiling_db=CEIL - .1)[:, None]; k *= db(LUFS - M.integrated_loudness((y * lim)[DROP:Z]))
    out = []
    for x in X: y = over(x * g * g0 * k, clip) * lim; out.append(y * limiter_gain(y, ceiling_db=CEIL - .1)[:, None])
    pk = np.abs(X[0] * g * g0 * k)[DROP:Z].max(); return out, dict(gain_db=round(float(20 * np.log10(g0 * k)), 2), glue_db=round(float(-20 * np.log10(g[DROP:Z].min())), 1), clip_db=round(float(20 * np.log10(pk / c)), 1), limiter_db=round(float(-20 * np.log10(lim[DROP:Z].min())), 2))


VOICE = .10
def narrate(x, duck=1.5, over_=-4.7, carve=6.):
    """the approved take, place and level of the narrator (../../previews_v2/narration); the band leaves him 700 to 4200 Hz"""
    v, _ = sf.read(f"{NARR}/narration_dry.wav"); J = json.load(open(f"{NARR}/narration.json")); n = len(x); t = np.arange(n) / SR; i = int(VOICE * SR); q = np.zeros(n); q[i:i + len(v)] = v; a, z = VOICE, VOICE + J["end"]; q *= db(-13. + over_ - M.integrated_loudness(v)); q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .22 * np.tanh((np.abs(q) - .5) / .22)), q)
    wet = hall(np.stack([q, q], 1), .35, .010, 5, 250, 3600) * db(-21); e = np.interp(t, [0, a, a + .06, z - .05, z + .12, 99], [1, 1, 1, 1, 0, 0]); e = e * e * (3 - 2 * e); mid = lp(hp(x, 700, 1), 4200, 1); y = (x - mid * (1 - db(-carve * e))[:, None]) * db(-duck * e)[:, None] + q[:, None] + wet; return y * limiter_gain(y, ceiling_db=CEIL + .2)[:, None], (a + J["start"], z)


def main(out=os.path.normpath(HERE + "/.."), keep=None):
    B = play_all(); O = mix(B); full = sum(O.values()); no = sum(v for k, v in O.items() if not k.startswith("choir")); (a, b), info = master(full, (no,)); f = np.linspace(0, 1, 48)[:, None]
    for y in (a, b): y[:48] *= f
    na, vo = narrate(a); nb, _ = narrate(b); end = int(N.END * SR); r = [np.random.default_rng(s).random(na.shape) for s in (7, 8)]; dith = lambda y: np.clip(y + (r[0] - r[1]) / 2 ** 23, -1, 1); [os.makedirs(f"{out}/{d}", exist_ok=True) for d in ("full_length", "stems")]
    for n, y in (("NARRATED", na), ("INSTRUMENTAL", a), ("NO_CHOIR", nb)): sf.write(f"{out}/SCROFULA_V2_REBUILT_{n}.wav", dith(y)[:Z], SR, subtype="PCM_24"); sf.write(f"{out}/full_length/SCROFULA_V2_REBUILT_{n}_CONTINUOUS.wav", dith(y)[:end], SR, subtype="PCM_24")
    for n, ks in dict(kick="kick", bass="bass finger", percussion="clap hats tamb ghosts staff hit room", violins="violins", harpsichord="harpsichord", strings="stabs gallop lead_hall", choir="choir choir_hall choir_king choir_king_hall", opening="i_harpsi i_strings i_timp i_run i_snare i_breath i_king i_hall").items(): sf.write(f"{out}/stems/{n}.flac", np.clip(sum(O[k] for k in ks.split())[:Z] * db(info["gain_db"]) * .7, -1, 1), SR, subtype="PCM_24")          # -3 dB, before the master
    if keep: np.savez(keep, gain=db(info["gain_db"]), **{k: v[:Z].astype(np.float32) for k, v in O.items()})
    print("drop %.4f s | narrator %.2f-%.2f s | whole %.1f, drop %.1f LUFS |" % ((T(0),) + vo + (M.integrated_loudness(na[:Z]), M.integrated_loudness(na[DROP:Z]))), info)


if __name__ == "__main__":
    a = sys.argv[1:]; main(a[a.index("--tmp") + 1], a[a.index("--tmp") + 1] + "/buses.npz") if "--tmp" in a else main()
