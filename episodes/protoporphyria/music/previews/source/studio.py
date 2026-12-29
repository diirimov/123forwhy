"""PROTOPORPHYRIA studio: players, basses, mixer, narrator, master. No musical material here (that is in song_v1/2/3.py).
House lessons built in: melodic bed under the narrator, a small gap, then kick + bass + tune at once; kick and bass take turns; the tune stands
in front of the band; the choir is recordings of real women, and no other instrument HOLDS a note in its register."""
import functools, json, os, zlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
import samp as S
from dsp import SR, filt, compressor_gain, limiter_gain
TAU = 2 * np.pi; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(HERE + "/.."); PREVIEW = 15.0
db = lambda x: 10 ** (np.asarray(x, float) / 20)
hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12)
def bw(x, k, f, o=2, zero=False): s = butter(o, f, k, fs=SR, output="sos"); return (sosfiltfilt if zero else sosfilt)(s, x, axis=0)
hp = lambda x, f, o=2: bw(x, "high", f, o)
lp = lambda x, f, o=2: bw(x, "low", f, o)
def tt(d): return np.arange(int(d * SR)) / SR
def rng(*k): return np.random.default_rng(zlib.crc32(repr(k).encode()))
def st(y, p=0.): a = (np.clip(p, -1, 1) + 1) * np.pi / 4; return np.stack([y * np.cos(a), y * np.sin(a)], 1) * 2 ** .5
def ends(y, a=.0005, r=.004):
    y = y.copy(); i, j = max(int(a * SR), 1), max(int(r * SR), 1); w = np.linspace(0, 1, i); z = np.cos(np.linspace(0, np.pi / 2, j)) ** 2
    y[:i] *= w if y.ndim == 1 else w[:, None]; y[-j:] *= z if y.ndim == 1 else z[:, None]; return y
def over(x, fn, k=4): return resample_poly(fn(resample_poly(x, k, 1, axis=0)), 1, k, axis=0)[: len(x)]
def mixin(*ys):
    n = max(len(y) + o for y, g, o in ys); z = np.zeros((n,) + ys[0][0].shape[1:])
    for y, g, o in ys: z[o:o + len(y)] += g * y
    return z
def nn(s): i = 2 if s[1] in "#b" else 1; return 12 * (int(s[i:]) + 1) + S.PC[s[0].lower()] + {"#": 1, "b": -1}.get(s[1], 0)


class Song:
    """bar 0 is the DROP; bars before it are negative. 16 steps per bar"""
    def __init__(s, name, bpm, up, nb, swing=.5):
        s.name, s.bpm, s.up, s.nb, s.swing = name, bpm, up, nb, swing; s.beat = 60 / bpm; s.len = int(((up + nb) * 4 * s.beat + 1.5) * SR); s.bus = {}; s.notes = []; s.kicks = []; s.marks = []; s.drop = s.t(0)
    def t(s, b, st_=0.):
        q = (b + s.up) * 4 + st_ / 4; e = q * 2; k = np.floor(e + 1e-9); f = e - k                     # swing moves the second 16th of every pair of 16ths
        f = f * 2 * s.swing if f <= .5 else s.swing + (f - .5) * 2 * (1 - s.swing); return float((k + f) / 2 * s.beat)
    def d(s, b, st_, l): return s.t(b, st_ + l) - s.t(b, st_)
    def add(s, name, y, t, g=1., p=None):
        x = s.bus.setdefault(name, np.zeros((s.len, 2))); y = y if y.ndim == 2 else st(y, p or 0.)
        if PREVIEW - .025 < t < PREVIEW: t = PREVIEW                                                        # nothing starts in the last instant before the cut
        i = int(round(t * SR))
        if i < 0: y = y[-i:]; i = 0
        k = min(len(y), s.len - i)
        if k > 0: x[i:i + k] += g * y[:k]
    def line(s, b, tx, who=None):
        """'step len note vel | ...' -> [(t, dur, midi, vel, step, index)]"""
        o = []
        for i, z in enumerate(q for q in tx.split("|") if q.strip()):
            a = z.split(); q, l, n = float(a[0]), float(a[1]), nn(a[2]); v = float(a[3]) if len(a) > 3 else 1.; o.append((s.t(b, q), s.d(b, q, l), n, v, q, i))
            if who: s.notes.append(dict(part=who, bar=b, step=q, t=round(o[-1][0], 4), dur=round(o[-1][1], 4), midi=n, note=a[2], vel=v))
        return o
    def mark(s, b, st_, what): s.marks.append(dict(bar=b, step=st_, t=round(s.t(b, st_), 4), what=what))


# ---------------------------------------------------------------- drums
@functools.lru_cache(None)
def kick(f1=47., dec=.045, hold=.085, knock=.22):
    t = tt(.34); f = f1 + 62 * np.exp(-t / .030) + 210 * np.exp(-t / .0065); y = np.sin(TAU * np.cumsum(f) / SR) * np.where(t < hold, 1, np.exp(-(t - hold) / dec)); y = over(y, lambda u: np.tanh(1.6 * u) / np.tanh(1.6))
    c = hp(rng("kick").standard_normal(len(t)) * np.exp(-t / .0022), 1800); b = hp(S.drum("kick_r", .98)[: len(t)], 700); b = np.pad(b, (0, len(t) - len(b))) / (np.abs(b).max() + 1e-9); return ends(y + .10 * c + knock * b * np.exp(-t / .02), .0002, .02)
def clap(i=0, v=1., snare=.75):
    a, b, c = (hp(S.drum(n, q), f) for n, q, f in (("clap_g", .92, 420), ("clap_1", .99, 500), ("sn", .97, 170))); d = hp(S.drum("clap_g", .95), 500); r = rng("clap", i); u = lambda y: y / (np.sqrt((y[:4000] ** 2).mean()) + 1e-9) * .1
    y = mixin((st(u(a), -.6), .8, int(r.uniform(0, 90))), (st(u(d), .6), .8, int(r.uniform(40, 160))), (st(u(b)), .8, 0), (st(u(c)), snare, 0)); return over(y, lambda q: .32 * np.tanh(q / .32)) * v


# ---------------------------------------------------------------- basses: three different animals
HARM = (1., .62, .42, .30, .20, .13, .08, .05)
def bass_round(m, d, v=1., top=520):
    """V1: sine by sine, plucked, no filter that opens and closes"""
    t = tt(d + .03); f0 = float(hz(m)); ph = TAU * np.cumsum(f0 * (1 + .35 * np.exp(-t / .007))) / SR; y = 0.
    for k, a in enumerate(HARM, 1):
        if f0 * k > top: break
        y = y + a * np.sin(k * ph) * (np.exp(-t / .55) if k == 1 else .25 * np.exp(-t / .35) + .75 * np.exp(-t / (.11 / k ** .35)))
    y *= np.clip(t / .003, 0, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / .026, 0, 1) * np.pi / 2) ** 2); return ends(y, .0005, .003) * v
def bass_growl(m, d, v=1., frm=None):
    """V2: a driven, detuned stack over a clean sub; it bites at the front of every note and gets out of the way"""
    t = tt(d + .03); p = np.full(len(t), float(m))
    if frm is not None: s = np.clip(t / .045, 0, 1); p += (frm - m) * (1 - s * s * (3 - 2 * s))
    f = hz(p); ph = TAU * np.cumsum(f) / SR; sub = np.sin(ph) * np.exp(-t / .6); y = np.zeros(len(t)); f0 = float(hz(m))
    for det in (-.10, .0, .11):
        q = ph * 2 ** (det / 12) + det * 9
        for k in range(1, 26):
            if f0 * k > 2400: break
            y += np.sin(k * q) / k ** .9 * np.exp(-t * (k * 1.05)) / 3
    y = over(y, lambda u: np.tanh(2.2 * u) / 1.6); y = hp(y, 95); w = np.clip(t / .003, 0, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / .026, 0, 1) * np.pi / 2) ** 2); return ends((.95 * sub + .62 * y) * w, .0005, .003) * v
def bass_roll(m, d, v=1., bright=1.):
    """V3: rubber sixteenths; the strong ones open, the weak ones stay dark"""
    t = tt(d + .03); f0 = float(hz(m)); ph = TAU * np.cumsum(f0 * (1 + .22 * np.exp(-t / .006))) / SR; y = 0.
    for k in range(1, 15):
        if f0 * k > 900: break
        y = y + k ** -.95 * np.sin(k * ph) * (np.exp(-t / .7) if k == 1 else (.3 + .7 * bright) * np.exp(-t / ((.05 + .09 * bright) / k ** .3)))
    y = over(y, lambda u: np.tanh(1.3 * u) / 1.1); y *= np.clip(t / .003, 0, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / .02, 0, 1) * np.pi / 2) ** 2); return ends(y, .0005, .003) * v
def finger(m, d, v=1., i=0): y = S.play("jbass_f", m, min(d, .16), 1., i, .05, None, tilt=False); return y * np.exp(-np.arange(len(y)) / SR / .16) * v


# ---------------------------------------------------------------- strings, keys, plucked, organ, choir
def pluck(bank, m, d, rel=.06, i=0): return S.play(bank, m, d, 1., i, rel, None, tilt=False)
def harpsi(m, d, v=1., i=0, ring=.30, four=.40):
    d = max(d, ring); y = [(st(pluck("hpsi", m, d, .09), -.45), .75, 0), (st(pluck("hpsi_f", m, d, .09), .45), .75, 48), (st(pluck("hpsi_i", m, d, .09)), .55, 0)]
    if m + 12 <= 93 and four: y.append((st(pluck("hpsi_u", m + 12, d, .09), .15), four, 0))
    return mixin(*y) * v
def violins(m, d, v=1., i=0, leg=.80, solo=1., bite=.6, sec=.5):
    """staccato: the soloist's own bow and bite in the middle, the section off the string left and right"""
    a = S.play("violin", m, max(d * leg, .09), 1., i, .06, None, start=.04, att=.006, tilt=False); y = [(st(a, -.05), solo, 0), (st(S.play("vsolo_sp", m, .24, 1., i, .12, tilt=False), .05), bite, 0)]
    if sec: c, e = (S.play("vn_sp" if m <= 87 else "vsolo_sp", m, .28, 1., 2 * i + k, .14, tilt=False) for k in (0, 1)); y += [(st(c, -.7), sec, 0), (st(e, .7), sec, 170)]
    return mixin(*y) * v
def legato(D, bus, L, g=1., p=0., vib=.20, idx=0, port=.05, over_=.05):
    """one singing violin: each note its own bow, sliding from the note before, vibrato that wakes up on long notes"""
    for i, (t, d, m, v, q, _) in enumerate(L):
        pr = L[i - 1] if i else None; tied = pr and t - pr[0] - pr[1] < .03; n = np.linspace(0, d + over_, 60)
        b = [(x, vib * np.clip((x - .16) / .2, 0, 1) * np.sin(TAU * 5.6 * x) if d > .3 else 0.) for x in np.linspace(0, d + over_, max(int((d + over_) * 90), 4))]
        y = S.play("violin", m, d + (over_ if i + 1 < len(L) else 0), 1., idx + i, .10, b, start=.14 if tied else .03, att=.022 if tied else .010, tilt=False, frm=float(np.clip(pr[2], m - 3, m + 3)) if tied else None, glide=port); w = np.arange(len(y)) / SR; y = y * (1 + .30 * np.exp(-w / .07) + .12 * np.sin(np.pi * np.clip(w / max(d, .1), 0, 1)))
        D.add(bus, st(y, p), t - .016, g * v); D.add(bus, st(S.play("vsolo_sp", m, .2, 1., i, .1, tilt=False), p), t - .010, .32 * g * v)
def lute(m, d, v=1., i=0, top=.30):
    """a lute in its own register: the tune is written at violin pitch and played an octave below on harp-like gut strings and two guitar courses a hair apart, with a soft octave string on top (bench3.py: heard as 'plucked string', 'ukulele', 'guitar'; at violin pitch the same strings were heard as a ringtone)"""
    n = m - 12 if m >= 62 else m; d = max(d, .16); r = rng("lute", i, m); y = [(st(S.play("fharp", n, d, 1., i, .09, tilt=False), -.12), 1., 0), (st(S.play("lute", n, d, 1., 0, .09, [(0, -.03)], tilt=False), -.45), .36, 30), (st(S.play("lute", n, d, 1., 1, .09, [(0, .04)], tilt=False), .45), .32, int(r.uniform(90, 240)))]
    if n != m: y.append((st(S.play("fharp", m, d * .8, 1., i + 1, .08, tilt=False), .25), top, 60))
    return mixin(*y) * v
def degrit(x, cut, f0=1800.):
    """house rule (Vampire Epidemic): what is neither a held partial nor a clean attack is bow scrape; above f0 it goes down by cut dB. Notes, rhythm and body stay"""
    from scipy.signal import stft, istft; from scipy.ndimage import median_filter
    o = []
    for c in (0, 1): f, t, Z = stft(x[:, c], SR, nperseg=2048, noverlap=1536); A = np.abs(Z) + 1e-12; K = np.minimum(np.maximum(median_filter(A, (1, 17)), median_filter(A, (17, 1))), A); g = np.sqrt(K ** 2 + (db(-cut) * (A - K)) ** 2) / A; g = 1 - np.clip((f - f0 * .75) / (f0 * .5), 0, 1)[:, None] * (1 - g); y = istft(Z * g, SR, nperseg=2048, noverlap=1536)[1]; o.append(np.pad(y, (0, max(0, len(x) - len(y))))[: len(x)])
    return np.stack(o, 1)
def short(ms, v=1., i=0, kind="pz", L=.16):
    """off-beat 'pah': plucked or bowed off the string, gone at once"""
    y = []
    for j, m in enumerate(ms):
        p = (-.65, .1, .65)[j % 3]; bk = {"pz": "vn_pz" if m >= 67 else "va_pz", "sp": "vn_sp" if m >= 72 else "va_sp" if m >= 52 else "vc_sp"}[kind]; y.append((st(S.play(bk, m, L, 1., i + j, .08, tilt=False), p), 1., 60 * j))
    return mixin(*y) * v / len(ms) ** .5
def gallop(ms, v=1., i=0):
    y = []
    for j, m in enumerate(ms): p = (-.45, .45)[j % 2]; y += [(st(S.play("vc_sp" if m < 60 else "va_sp", m, .16, 1., i + j, .06, tilt=False), p), .8, 0), (st(S.play("kc_st", m, .16, 1., i + j, .06, tilt=False), -p), .8, 48)]
    y = mixin(*y); return y * np.exp(-np.arange(len(y)) / SR / .07)[:, None] * v / len(ms) ** .5
def organ(ms, d, v=1., loud_=False, rel=.10, att=.012):
    """a real pipe organ (loud ranks) with the small Renaissance organ on top"""
    y = []
    for j, m in enumerate(ms):
        p = (-.5, .5, -.2, .2)[j % 4]; y.append((st(S.play("organ" if loud_ else "organ_q", m, d, 1., 0, rel, None, start=.02, att=att, tilt=False), p), .9, 0)); y.append((st(S.play("ren8", m, d, 1., 0, rel, None, start=.02, att=att, tilt=False), -p), .5, 80))
    return mixin(*y) * v / len(ms) ** .5
def women(D, bus, notes, bk="roys_f", p=0., g=1., att=.07, rel=.24, v0=1.):
    """distant women on an open 'Aaah': one real section (VocalSet) per call, a MOVING line, each note melting into the next with a slide of two semitones at most. Held chords were heard as an organ and medium-loud takes partly as humming (bench2.py), so: strong takes, lines that move, no recording doubled, no filter, no chopping"""
    pr = None
    for i, (t, d, m, v, q, _) in enumerate(notes):
        tied = pr is not None and t - pr[0] - pr[1] < .03; y = S.play(bk, m, d + .06, 1., 0, rel, None, start=.34, att=.05 if tied else att, tilt=False, frm=float(np.clip(pr[2], m - 2, m + 2)) if tied else None, glide=.06); w = np.arange(len(y)) / SR; y = y * (.85 + .15 * np.sin(np.pi * np.clip(w / d, 0, 1))) * (np.linspace(v0, 1, len(y)) if not tied else 1); D.add(bus, st(y, p), t - .03, g * v); pr = (t, d, m)


# ---------------------------------------------------------------- mixer
M = pyln.Meter(SR)
def lufs(x): return M.integrated_loudness(x)
def env(x, a=.004, r=.10):
    e = np.abs(x).max(1) if x.ndim == 2 else np.abs(x); k = 48; e = e[: len(e) // k * k].reshape(-1, k).max(1); o = np.empty(len(e)); c = 0.; ga, gr = np.exp(-.001 / a), np.exp(-.001 / r)
    for i, v in enumerate(e): c = v + (c - v) * (ga if v > c else gr); o[i] = c
    return np.interp(np.arange(len(x)), np.arange(len(o)) * k + k / 2, o)
def dip(D, depth, hold=.03, rel=.12):
    g = np.ones(D.len)
    for t in D.kicks:
        i = int((t - .004) * SR); n = int((.004 + hold + rel) * SR); q = np.arange(n) / SR; u = np.clip((q - .004 - hold) / rel, 0, 1); w = 1 - depth * np.clip(q / .004, 0, 1) * (1 - u * u * (3 - 2 * u)); j = min(n, D.len - i); g[i:i + j] = np.minimum(g[i:i + j], w[:j])
    return g[:, None]
def make_room(D, x, key, f, most):
    k = env(bw(key, "band", f, 2, True), .006, .12); a = int(D.drop * SR); k = np.clip(k / (np.percentile(k[a:a + 10 * SR], 85) + 1e-9), 0, 1); return x - bw(x, "band", f, 1, True) * (1 - db(-most * k))[:, None]
@functools.lru_cache(None)
def ir(t60, pre, seed, bright=6500):
    n = int(t60 * 1.25 * SR); t = np.arange(n) / SR; o = []
    for c in (0, 1): w = rng("ir", seed, c).standard_normal(n); q = np.clip(t / .006, 0, 1); o.append(.75 * lp(w, bright, 1) * np.exp(-6.9 * t / t60) * q + .25 * lp(w, 2200, 1) * np.exp(-6.9 * t / (t60 * 1.15)) * q)
    y = np.stack(o, 1); y /= np.sqrt((y ** 2).sum(0)); return np.pad(y, ((int(pre * SR), 0), (0, 0)))
def hall(x, t60, pre, seed, lo, hi, bright=6500): y = np.stack([fftconvolve(x[:, c], ir(t60, pre, seed, bright)[:, c])[: len(x)] for c in (0, 1)], 1); return lp(hp(y, lo), hi)
def mono(x): return np.repeat(x.mean(1, keepdims=True), 2, 1)


INTRO = 3.2                                                            # the bed under the narrator, all layers together
def mix(D, LV, FX, hall_t=1.1, hall_g=-13., room_g=-13., over_bars=None):
    """LV: bus -> loudness (LUFS) measured where the bus plays: under the narrator for i_*, else in the first ten seconds of the drop. FX: hp lp eq dip room hall mono key"""
    O = {}; a, z = int(D.drop * SR), int((D.drop + (over_bars or 8) * 4 * D.beat) * SR); room = np.zeros((D.len, 2)); big = np.zeros((D.len, 2))
    order = sorted(D.bus, key=lambda k: "key" in FX.get(k, {}))
    for k in order:
        f = FX.get(k, {}); x = D.bus[k]
        if "hp" in f: x = hp(x, f["hp"], 2)
        if "lp" in f: x = lp(x, f["lp"], 2)
        for b in f.get("eq", ()): x = filt(x, *b)
        if "degrit" in f: x = degrit(x, f["degrit"])
        if f.get("mono"): x = mono(x)
        w = x[:a - int(.05 * SR)] if k.startswith("i_") else x[a:z]; L = lufs(w)
        if not np.isfinite(L): L = lufs(x)
        x = x * db(LV[k] - L + (INTRO if k.startswith("i_") else 0))
        if "dip" in f: x = x * dip(D, *f["dip"])
        for src, band, most in f.get("key", ()): x = make_room(D, x, sum(O[q] for q in src.split("+")), band, most)
        O[k] = x; room += x * f.get("room", 0.); big += x * f.get("hall", 0.)
    O["fx_room"] = hall(room, .42, .003, 2, 260, 9000, 7500) * db(room_g); O["fx_hall"] = hall(big, hall_t, .020, 3, 420, 8000, 7000) * db(hall_g) * dip(D, .35, .03, .14)
    return O


def voice():
    """the approved chain of the channel's narrator (Kokoro bm_george, one take, never stretched)"""
    a, sr = sf.read(f"{ROOT}/narration/narration_raw_24k.wav"); e = np.where(np.abs(a) > .012)[0]; a = a[max(0, e[0] - int(.012 * sr)): e[-1] + int(.05 * sr)].copy(); n = int(.006 * sr); a[:n] *= np.linspace(0, 1, n); a[-3 * n:] *= np.linspace(1, 0, len(a[-3 * n:])); v = resample_poly(a, 2, 1)
    y = hp(v, 70); y = filt(filt(filt(y, "peak", 130, .8, 2.5), "peak", 380, 1., -2.), "peak", 3000, .9, 3.); q = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(q[q > .01], 60); y = y * np.clip((ref / q) ** .35, .5, 1.6)
    return np.tanh(y * db(-16 - lufs(y)) * 1.05) / 1.05


VSTART = .10
def narrate(D, x, level=-17., wide=2.5, carve=((300, 900, 4.5), (900, 2000, 6.), (2000, 4200, 6.5))):
    """the band steps back only while he sounds, band by band and only in the middle; the sides stay open"""
    v = voice(); q = np.zeros(len(x)); i = int(VSTART * SR); q[i:i + len(v)] = v * db(level - lufs(v)); q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .22 * np.tanh((np.abs(q) - .5) / .22)), q)
    k = env(q, .012, .16); k = np.clip(k / (np.percentile(k[i:i + len(v)], 60) + 1e-9), 0, 1); k *= np.arange(len(x)) < int((D.drop - .004) * SR); m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2; m0 = m
    for lo, hi, g in carve: m = m - bw(m0, "band", [lo, hi], 1, True) * (1 - db(-g * k))
    s = s * db(wide * .5 * k); wet = hall(st(q), .35, .010, 5, 250, 3600) * db(-21); y = np.stack([m + s, m - s], 1); pre = y.copy(); y = y + q[:, None] + wet; e = np.where(np.abs(v) > .012)[0]
    return y * limiter_gain(y, ceiling_db=-2.2)[:, None], (VSTART + e[0] / SR, VSTART + e[-1] / SR), pre, q


CEIL = -2.4
def master(D, x, LUFS=-11.4, tone=((("peak", 300, .8, -1.), ("highshelf", 6500, .7, -2.)))):
    x = hp(x, 26); lo = lp(x, 120, 4); x = x - lo + mono(lo)
    for b in tone: x = filt(x, *b)
    a, z = int(D.drop * SR), int((D.drop + 10) * SR); g0 = db(-14. - lufs(x[a:z])); g = compressor_gain(np.abs(x * g0).max(1), -12., 1.6, .025, .14, knee=6.)[:, None]; k = 1.; c = db(CEIL)
    def clip(u): w = np.abs(u); e = .78 * c; return np.sign(u) * np.where(w <= e, w, e + (.985 * c - e) * np.tanh((w - e) / (.985 * c - e)))
    for _ in range(5): y = over(x * g * g0 * k, clip); lim = limiter_gain(y, ceiling_db=CEIL - .1)[:, None]; k *= db(LUFS - lufs((y * lim)[a:z]))
    pk = np.abs(x * g * g0 * k)[a:z].max(); y = over(x * g * g0 * k, clip); lim = limiter_gain(y, ceiling_db=CEIL - .1)[:, None]
    return y * lim, dict(gain_db=round(float(20 * np.log10(g0 * k)), 2), glue_db=round(float(-20 * np.log10(g[a:z].min())), 1), clip_db=round(float(20 * np.log10(pk / c)), 1), limiter_db=round(float(-20 * np.log10(lim[a:z].min())), 2))


def deliver(D, O, stems, LUFS=-11.4, tmp=None):
    full = sum(O.values()); y, info = master(D, full, LUFS); na, vo, pre, q = narrate(D, y); r = np.random.default_rng(8); dith = lambda u: np.clip(u + (r.random(u.shape) - r.random(u.shape)) / 2 ** 23, -1, 1); n = int(PREVIEW * SR); end = int(((D.up + D.nb) * 4) * D.beat * SR)
    out = tmp or ROOT; [os.makedirs(f"{out}/{s}", exist_ok=True) for s in ("", "continuous", "instrumental", "stems/" + D.name, "cues")]
    for path, u, l in ((f"{out}/{D.name}.wav", na, n), (f"{out}/continuous/{D.name}_CONTINUOUS.wav", na, end), (f"{out}/instrumental/{D.name}_INSTRUMENTAL.wav", y, end)):
        w = u[:l].copy(); w[:24] *= np.linspace(0, 1, 24)[:, None]; w[-48:] *= np.linspace(1, 0, 48)[:, None]; sf.write(path, dith(w), SR, subtype="PCM_24")          # 1 ms against a click; not a fade
    used = [k for ks in stems.values() for k in ks.split()]; assert sorted(used) == sorted(O), set(O) ^ set(used)
    for s, ks in stems.items(): sf.write(f"{out}/stems/{D.name}/{s}.flac", np.clip(sum(O[k] for k in ks.split())[:end] * db(info["gain_db"] - 4.), -1, 1), SR, subtype="PCM_24")
    v = np.stack([q, q], 1)[:end]; sf.write(f"{out}/stems/{D.name}/narrator.flac", v, SR, subtype="PCM_24"); B = range(-D.up, D.nb)
    json.dump(dict(name=D.name, bpm=D.bpm, swing=D.swing, beat_s=D.beat, bar_s=4 * D.beat, drop_s=D.drop, preview_s=PREVIEW, narrator=[round(float(u), 3) for u in vo], bars=[dict(bar=b, t=round(D.t(b), 4)) for b in B], beats=[round(D.t(b, s), 4) for b in B for s in (0, 4, 8, 12)], kicks=[round(t, 4) for t in D.kicks], events=D.marks, notes=D.notes, stems_note="stems = mix before the master at -4 dB"), open(f"{out}/cues/{D.name}_BEATMAP.json", "w"), indent=0)
    i = int(D.drop * SR); print("%s | drop %.3f | narrator %.2f-%.2f | music under him %.1f, first 0.5 s %.1f, drop %.1f LUFS |" % (D.name, D.drop, *vo, lufs(pre[:i]), lufs(pre[: int(.5 * SR)]), lufs(na[i:n])), info)
    if tmp: np.savez(f"{tmp}/{D.name}_buses.npz", **{k: u[:end].astype(np.float32) for k, u in O.items()})
