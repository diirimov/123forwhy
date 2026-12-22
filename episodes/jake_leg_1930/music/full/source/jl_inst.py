"""JAKE LEG instruments. Everything pitched except the synth basses is a REAL recording (all CC0):
  VCSL (Versilian)          Hohner Special 20 harmonica, hand percussion, claps, hats, Knight upright piano
  VSCO-2 CE (Versilian)     straight/harmon-muted trumpet, staccato trumpet and trombone, trombone falls
  D. Smolken / Karoryfer    1958 Otto Rubner double bass (pizz), archtop guitar (Shinyguitar), Swirly Drums (brushes)
  itsclipping               6-string banjo (ganjo)
  ../../samples             footsteps and bottles (cut_samples.py)
Each zone's sounding pitch is MEASURED at load and retuned (labels are often off by cents or an octave), its onset is
trimmed to the grid and its loudness normalised, so no note jumps out.
"""
import os, re, glob, functools, zlib
import numpy as np
import soundfile as sf
from numba import njit
from scipy.signal import butter as _b, sosfilt, resample_poly
from dsp import SR
from synthcore import osc_saw, osc_pulse, ladder

HOME = os.path.expanduser("~/.cache/hms")
VCSL = os.environ.get("VCSL_DIR", f"{HOME}/VCSL")
VSCO = os.environ.get("VSCO2_DIR", f"{HOME}/VSCO2")
EXT = os.environ.get("JL_EXT_DIR", f"{HOME}/ext")
SMP = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../samples"))
PC = {"c": 0, "d": 2, "e": 4, "f": 5, "g": 7, "a": 9, "b": 11}


def rng(*k):
    return np.random.default_rng(zlib.crc32(repr(k).encode()))


def flt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(_b(o, lo, "high", fs=SR, output="sos"), x)
    if hi: x = sosfilt(_b(o, hi, "low", fs=SR, output="sos"), x)
    return x


def read(p):
    x, sr = sf.read(p, always_2d=True)
    x = x.mean(axis=1)
    if sr != SR:
        g = np.gcd(sr, SR)
        x = resample_poly(x, SR // g, sr // g)
    return x


def trim(x, thr=0.06, pre=0.0015, win=1.0):
    e = np.abs(x)
    pk = e[: int(win * SR)].max() + 1e-9
    i = int(np.argmax(e > thr * pk))
    y = x[max(0, i - int(pre * SR)):].copy()
    k = min(len(y), 48)
    y[:k] *= np.linspace(0, 1, k)
    return y


def loud(x, a=0.0, b=0.2):
    """max 40 ms RMS after a gentle presence weighting, in the note's first b seconds"""
    y = flt(x[int(a * SR): int(b * SR)], 90)
    y = y + 0.8 * flt(y, 1500)
    w = int(0.04 * SR)
    return float(np.sqrt(np.convolve(y ** 2, np.ones(w) / w, "valid").max())) if len(y) > w else float(np.sqrt(np.mean(y ** 2)))


def f0_near(x, m, a=0.05, b=0.45):
    """harmonic-sum pitch within +-0.9 semitone of midi m"""
    s = x[int(a * SR): int(b * SR)]
    if len(s) < 4000: s = x[: 12000]
    s = s * np.hanning(len(s))
    S = np.abs(np.fft.rfft(s, 1 << 18)); hz = SR / (1 << 18)
    c = np.arange(m - 0.9, m + 0.9, 0.01)
    f = 440 * 2 ** ((c - 69) / 12)
    sc = sum(np.interp(f * h, np.arange(len(S)) * hz, S) / h ** 0.6 for h in range(1, 7))
    return float(c[int(np.argmax(sc))]), float(sc.max())


@njit(cache=True)
def _interp(x, pos):
    n = len(x); out = np.zeros(len(pos))
    for i in range(len(pos)):
        p = pos[i]; k = int(p); f = p - k
        if k < 1 or k + 2 >= n:
            continue
        a, b, c, d = x[k - 1], x[k], x[k + 1], x[k + 2]
        out[i] = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
    return out


BANKS = {   # name: (glob, regex with note/acc/octave, octave shift of the labels, loudness window)
    "harp_acc": (f"{VCSL}/Aerophones/Free Aerophones/Harmonica-Hohner-Special20-F/Sustains/Accented/*.wav", r"_([A-G])(#?)(\d)\.", 0.3),
    "harp_stac": (f"{VCSL}/Aerophones/Free Aerophones/Harmonica-Hohner-Special20-F/Sustains/Stac/*.wav", r"_([A-G])(#?)(\d)_rr", 0.2),
    "harp_vib": (f"{VCSL}/Aerophones/Free Aerophones/Harmonica-Hohner-Special20-F/Sustains/HandVib/*.wav", r"_([A-G])(#?)(\d)\.", 0.4),
    "tpt_straight": (f"{VSCO}/Brass/Trumpet/straightM-sus/*_v3_*.wav", r"_([A-G])(#?)(\d)_v", 0.3),
    "tpt_harmon": (f"{VSCO}/Brass/Trumpet/harmonM-sus/*_v3_*.wav", r"_([A-G])(#?)(\d)_v", 0.3),
    "tpt_stac": (f"{VSCO}/Brass/Trumpet/stac/*_v3_*.wav", r"_([A-G])(#?)(\d)_v", 0.2),
    "tbn_short": (f"{VSCO}/Brass/OldTrombone/Short/*_v3_*.wav", r"_([A-G])(#?)(\d)_v", 0.2),
    "tbn_fall": (f"{VSCO}/Brass/OldTrombone/Fall/*.wav", r"_([A-G])(#?)(\d)_", 0.3),
    "upright": (f"{EXT}/dsmolken.double-bass/pizz/pizz_*_f*.wav", r"_([a-g])(b?)(\d)_f", 0.3),
    "gtr": (f"{EXT}/karoryfer.shinyguitar/Samples/electric/*_vl4_*.wav", r"/([a-g])(b?)(\d)_vl", 0.25),
    "gtr_soft": (f"{EXT}/karoryfer.shinyguitar/Samples/electric/*_vl2_*.wav", r"/([a-g])(b?)(\d)_vl", 0.25),
    "banjo": (f"{EXT}/ganjo/Common/*.wav", r"- ([A-G])(#?)(\d)", 0.2),
    "piano": (f"{VCSL}/Chordophones/Zithers/Upright Piano, Knight/Sustains/*.wav", r"_([A-G])(#?)(\d)", 0.25),
}


@functools.lru_cache(maxsize=None)
def bank(name):
    """[(measured midi, wave)] sorted; octave offset of the labels found by majority over the bank"""
    pat, rx, lw = BANKS[name]
    raw = []
    for p in sorted(glob.glob(pat)):
        m = re.search(rx, p)
        if not m or (name == "piano" and not re.search(r"_vl2_", p)): continue
        lab = 12 * (int(m.group(3)) + 1) + PC[m.group(1).lower()] + {"#": 1, "b": -1, "": 0}[m.group(2)]
        raw.append((lab, trim(read(p)), os.path.basename(p)))
    if not raw: raise RuntimeError("empty bank " + name)
    votes = {-12: 0.0, 0: 0.0, 12: 0.0}
    for lab, x, _ in raw[:: max(1, len(raw) // 14)]:
        S = np.abs(np.fft.rfft(x[2400:21600] * np.hanning(len(x[2400:21600])), 1 << 17)); hz = SR / (1 << 17)
        fr = np.arange(len(S)) * hz
        best = {}
        for o in votes:
            f = 440 * 2 ** ((lab + o - 69) / 12)
            w = lambda q: max(np.interp(q * r, fr, S) for r in (0.985, 0.99, 0.995, 1, 1.005, 1.01, 1.015))
            odd = sum(w(f * h) for h in (1, 3, 5)); half = sum(w(f * (h + .5)) for h in (0, 1, 2))
            best[o] = odd + 0.5 * w(2 * f) - 1.0 * half
        votes[max(best, key=best.get)] += 1
    off = max(votes, key=votes.get)
    out = []
    for lab, x, fn in raw:
        m, _ = f0_near(x, lab + off)
        out.append((m, x / (loud(x, 0, lw) + 1e-9) * 0.1, fn))
    out.sort(key=lambda z: (round(z[0]), z[2]))
    return off, out


def play(name, midi, dur, vel=0.9, idx=0, rel=0.05, scoop=0.0, scoop_t=0.06, fall=0.0, fall_t=0.12, vib=0.0,
         vib_hz=5.4, vib_t=0.14, start=0.0, tilt=True, bend=None):
    """bend: [(time_s, semitones)] breakpoints; scoop: starts that many semitones below; fall: drops at the end"""
    _, zs = bank(name)
    d = min(abs(z[0] - midi) for z in zs)
    c = [z for z in zs if abs(z[0] - midi) < d + 0.6]
    m0, x, _ = c[idx % len(c)]
    n = int((dur + rel) * SR); t = np.arange(n) / SR
    p = np.full(n, float(midi) - m0)
    if scoop: p -= scoop * np.exp(-t / (scoop_t / 2.5))
    if bend: p += np.interp(t, [b[0] for b in bend], [b[1] for b in bend])
    if vib: p += vib * np.clip((t - vib_t) / 0.12, 0, 1) * np.sin(2 * np.pi * vib_hz * (t - vib_t))
    if fall: p -= fall * np.clip((t - (dur - fall_t)) / (fall_t + rel), 0, 1) ** 1.5
    pos = 1 + start * SR + np.cumsum(2 ** (p / 12)) - 2 ** (p[0] / 12)
    y = _interp(x, pos)
    k = int(dur * SR)
    y[k:] *= np.cos(np.linspace(0, np.pi / 2, n - k)) ** 2
    if tilt and vel < 0.85:                       # softer notes are darker
        y = y * 0.5 + 0.5 * flt(y, hi=1200 + 6000 * vel, o=1)
    return y * vel


def hz(m):
    return 440 * 2 ** ((np.asarray(m, float) - 69) / 12)


# ------------------------------------------------------------------ melodic voices
def harp(midi, dur, vel=0.9, idx=0, kind="acc", scoop=0.0, fall=0.0, vib=0.0, wah=0.0, bend=None, rel=0.035):
    """blues harp. wah 0..1: cupped hands opening over the note (dark -> open), the real player's 'wah'."""
    y = play("harp_" + kind, midi + 0.09, dur, vel, idx, rel=rel, scoop=scoop, scoop_t=0.075, fall=fall, vib=vib, bend=bend)
    if wah:
        n = len(y); t = np.arange(n) / SR
        g = 1 - wah * np.exp(-(t / min(0.11, dur * 0.45)) ** 2)
        if dur > 0.4: g *= 1 - 0.35 * wah * (0.5 - 0.5 * np.cos(2 * np.pi * 4.33 * np.clip(t - 0.22, 0, None)))
        dark = flt(y, hi=850) * 1.25
        y = dark * (1 - g) + y * g
    b = flt(y, 180, 4200)
    return 0.8 * y + 0.35 * np.tanh(b * 6) / 6 * 1.3           # a bullet mic into a small tube amp, gently


def chord(name, midis, dur, vel=0.9, idx=0, spread=0.0, **kw):
    n = int((dur + kw.get("rel", 0.05)) * SR) + int(spread * len(midis) * SR) + 10
    y = np.zeros(n)
    for i, m in enumerate(midis):
        z = play(name, m, dur, vel, idx + i, **kw); o = int(i * spread * SR); y[o:o + len(z)] += z
    return y / len(midis) ** 0.5


def brass(midis, dur, vel=0.95, idx=0, fall=0.0, scoop=0.25):
    """short section stab: upper notes staccato trumpets, the lowest a trombone"""
    lo, hi = midis[0], midis[1:]
    y = play("tbn_short", lo, dur, vel, idx, rel=0.03, scoop=scoop, scoop_t=0.03, fall=fall)
    z = chord("tpt_stac", hi, dur, vel, idx, rel=0.03, scoop=scoop, scoop_t=0.03, fall=fall)
    n = max(len(y), len(z)); o = np.zeros(n); o[:len(y)] += 0.85 * y; o[:len(z)] += z
    return o


def amp(y, drive=2.0, lo=110, hi=4300):
    """small 1x10 combo: tube soft clip with even harmonics, speaker band-limit"""
    x = flt(y, lo) * 10 * drive
    x = (np.tanh(x + 0.18) - np.tanh(0.18))
    x = flt(x, 70, hi, 3)
    x += 0.35 * flt(x, 1600, 3200, 1)
    return x / (10 * drive ** 0.72)


def gtr(midi, dur, vel=0.95, idx=0, bend=None, scoop=0.0, vib=0.0, drive=2.0, hi=4300, kind="gtr", fall=0.0):
    y = play(kind, midi, dur, vel, idx, rel=0.04, scoop=scoop, scoop_t=0.07, vib=vib, bend=bend, fall=fall)
    return 0.72 * amp(y, drive, hi=hi) + 0.35 * y


# ------------------------------------------------------------------ basses
def _phase(p):
    return 2 * np.pi * np.cumsum(hz(p)) / SR


def _env(n, dur, a=0.003, r=0.012):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.where(t < dur, 1, np.cos(np.clip((t - dur) / r, 0, 1) * np.pi / 2) ** 2)


def bass_upright(midi, dur, vel=1.0, idx=0, sub=0.55, glide=None):
    """the real 1958 double bass + a sine that follows its note (club weight) + a saturated string band (phones)"""
    b = [(0, glide - midi), (0.05, 0)] if glide is not None else None
    y = play("upright", midi, dur, 1.0, idx, rel=0.03, bend=b, tilt=False)
    n = len(y); t = np.arange(n) / SR
    p = np.full(n, float(midi)) + (np.interp(t, [0, 0.05], [glide - midi, 0]) if glide is not None else 0)
    s = np.sin(_phase(p + 1.2 * np.exp(-t / 0.010))) * _env(n, dur, 0.004, 0.03) * np.exp(-t / 0.55)
    mid = np.tanh(flt(y, 130, 900) * 14) / 14
    return (flt(y, 70) * 1.0 + 0.9 * mid + 0.11 * sub * 2 * s) * vel


def bass_house(midi, dur, vel=1.0, glide=None, cut=1.0, growl=1.0, seed=0):
    """bass-house: clean sine sub + a two-saw/pulse body through a plucky ladder filter with an FM 'yoy' in the mids"""
    n = int((dur + 0.014) * SR); t = np.arange(n) / SR
    p = np.full(n, float(midi))
    if glide is not None: p += (glide - midi) * np.exp(-t / 0.022)
    f = hz(p)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR)
    a = osc_saw(f, 0.0) * 0.5 + osc_saw(f * 1.004, 0.31) * 0.35 + osc_pulse(f, np.full(n, 0.42), 0.12) * 0.35
    fc = (170 + 1750 * cut * np.exp(-t / 0.075) + 330 * growl)
    body = ladder(a, np.clip(fc, 60, 9000), 0.32, 1.5)
    fm = np.sin(2 * np.pi * np.cumsum(f * 2) / SR + (0.6 + 2.6 * np.exp(-t / 0.055)) * growl * np.sin(2 * np.pi * np.cumsum(f) / SR))
    x = 0.80 * sub + 0.95 * flt(body, 95) + 0.62 * flt(fm, 200, 2600)
    return np.tanh(1.1 * x) / 1.1 * _env(n, dur) * vel * 0.22


def bass_bounce(midi, dur, vel=1.0, snap=3.0, glide=None, idx=0, thump=1.0):
    """deep rubber bounce: a round sine/triangle with a downward snap, plus the wooden thump of the real upright"""
    n = int((dur + 0.016) * SR); t = np.arange(n) / SR
    p = np.full(n, float(midi)) + snap * np.exp(-t / 0.014)
    if glide is not None: p += (glide - midi) * np.exp(-t / 0.030)
    ph = _phase(p)
    x = np.sin(ph) + 0.30 * np.sin(2 * ph + 0.4) * np.exp(-t / 0.16) + 0.16 * np.sin(3 * ph) * np.exp(-t / 0.09)
    x = np.tanh(1.7 * x * (0.55 + 0.45 * np.exp(-t / 0.18))) * _env(n, dur, 0.003, 0.016)
    w = play("upright", midi, dur, 1.0, idx, rel=0.016, tilt=False)
    w = np.tanh(flt(w, 120, 1100) * 12) / 12
    m = min(len(w), n)
    x[:m] += thump * 6.5 * w[:m]
    x += 0.5 * flt(np.tanh(3.2 * np.sin(ph) + 0.9 * np.sin(2 * ph + 0.4)) * np.exp(-t / 0.13), 240, 1500) * _env(n, dur)      # audible on a phone
    return x * vel * 0.16


# ------------------------------------------------------------------ drums
def kick(vel=1.0, tail=49.0, bloom=0.20, click=0.22, knock=0.22, length=0.40):
    """TETANUS's kick curve (sweep into the tuned tail) with a real marching-drum beater on the attack"""
    n = int(length * SR); t = np.arange(n) / SR
    f = tail + 128 * np.exp(-t / 0.026) + 60 * np.exp(-t / 0.004)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / bloom) * np.minimum(t / 0.0012, 1)
    y *= np.where(t > length - 0.06, np.exp(-(t - (length - 0.06)) / 0.015), 1)
    y = np.tanh(1.5 * y + knock * np.sin(2 * np.pi * 182 * t) * np.exp(-t / 0.012)) / 1.1
    b = drum("marching_beater", 1.0)[:n]
    y[:len(b)] += click * flt(b, 900, 7000) * np.exp(-np.arange(len(b)) / (0.010 * SR))
    return y * vel * 0.8


D = f"{EXT}/karoryfer.swirly-drums/Samples"; I = f"{VCSL}/Idiophones/Struck Idiophones"; M = f"{VCSL}/Membranophones/Struck Membranophones"
DR = {   # name: (glob, max length)
    "marching_beater": (f"{D}/marching_kick/*vl8_*beater.wav", 0.2), "brush": (f"{D}/snare_main/*vl8_*top.wav", 0.35),
    "brush_soft": (f"{D}/snare_main/*vl4_*top.wav", 0.25), "stir": (f"{D}/snare_stir/*.wav", 0.4),
    "ride": (f"{D}/ride/*vl6_*.wav", 0.6), "hatc": (f"{D}/hat_closed/*vl7_*.wav", 0.12), "hato": (f"{D}/hat_open/*vl7_*.wav", 0.5),
    "hatf": (f"{D}/hat_foot/*.wav", 0.15), "djembe": (f"{D}/djembe/*vl8_*.wav", 0.5), "darbuka": (f"{D}/darbouka/*vl8_*.wav", 0.4),
    "cajon": (f"{D}/cajon_kick/*vl8_*front.wav", 0.4), "tomf": (f"{D}/tom_floor/*vl8*.wav", 0.6),
    "clapone": (f"{I}/Claps/SoloClap_vl*.wav", 0.25), "tamb": (f"{I}/Tambourine 1/Tamb1_Hit_v*_rr1_Mid.wav", 0.25),
    "shaker": (f"{I}/Shaker, Small/Mid_ShakerHighFaster_*_rr*.wav", 0.12), "claves": (f"{I}/Claves/Claves1_Hit_v*_rr1_Mid.wav", 0.15),
    "woodblock": (f"{I}/Woodblock/*.wav", 0.2), "snare": (f"{M}/Snare Drum, Modern 1/Snare2_HitSN_v*_rr*_Mid.wav", 0.3),
    "crash": (f"{I}/Clash Cymbals 1/cymbal_crash1_mf*.wav", 2.2),
    "conga": (f"{M}/Conga/Conga_HitN_v[23]_*.wav", 0.4), "conga_m": (f"{M}/Conga/Conga_HitFM_v2_*.wav", 0.2),
    "quinto": (f"{M}/Conga/Quinto_HitN_v[23]_*.wav", 0.35), "quinto_m": (f"{M}/Conga/Quinto_HitFM1_v2_*.wav", 0.2), "tumba": (f"{M}/Conga/Tumba_HitN_v[34]_*.wav", 0.5),
    "bongo": (f"{M}/Bongos/BongoH_Hit1_v[23]_*.wav", 0.25), "bongo_l": (f"{M}/Bongos/BongoL_Hit1_v[23]_*.wav", 0.3), "frame": (f"{M}/Frame Drum/HDrumL_Hit_*.wav", 0.5),
}


@functools.lru_cache(maxsize=None)
def takes(name):
    pat, L = DR[name]
    out = []
    for p in sorted(glob.glob(pat)):
        x = trim(read(p), thr=0.12, pre=0.001)[: int(L * SR)].copy()
        k = min(len(x) // 2, int(0.03 * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
        out.append(x / (loud(x, 0, 0.12) + 1e-9) * 0.1)
    if not out: raise RuntimeError("no takes for " + name + " " + pat)
    return out


_rr = {}


def reset():
    _rr.clear()


def drum(name, vel=1.0, idx=None, pitch=0.0, length=None):
    ts = takes(name)
    if idx is None:
        idx = _rr.get(name, 0); _rr[name] = idx + 1
    x = ts[(idx * 5 + idx // len(ts)) % len(ts)] if len(ts) % 5 else ts[(idx * 3 + idx // len(ts)) % len(ts)]
    if pitch: x = _interp(x, 1 + np.arange(int((len(x) - 4) / 2 ** (pitch / 12))) * 2 ** (pitch / 12))
    if length and length * SR < len(x):
        x = x[: int(length * SR)].copy(); k = int(min(0.02, length / 3) * SR); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    return x * vel


def clap(vel=1.0, idx=0, n=4, spread=0.009):
    """n real people: solo claps, tight enough for the backbeat"""
    r = rng("clap", idx); out = np.zeros(int(0.3 * SR))
    for k in range(n):
        x = drum("clapone", idx=idx * 3 + k * 7, pitch=float(r.uniform(-2, 1.5)))
        o = 0 if k == 0 else int(r.uniform(0.001, spread) * SR); m = min(len(x), len(out) - o)
        out[o:o + m] += x[:m] * (1.0 if k == 0 else 0.7)
    return tame(out / n ** 0.5, 0.33) * vel


def tame(x, c):
    """rounds the needle-sharp first millisecond (4x oversampled), so body and grain can be mixed loud"""
    u = resample_poly(x, 4, 1); u = c * np.tanh(u / c)
    return resample_poly(u, 1, 4)[: len(x)]


# ------------------------------------------------------------------ the signature: feet and bottles
@functools.lru_cache(maxsize=None)
def _cut(folder, pref):
    out = []
    for p in sorted(glob.glob(f"{SMP}/{folder}/cut/{pref}*.wav")):
        x = read(p); e = np.abs(x); out.append((x / (loud(x, 0, 0.15) + 1e-9) * 0.1, int(np.argmax(e > 0.55 * e.max()))))
    return out


def step(kind, foot="L", vel=1.0, idx=0, seed=0):
    """-> (wave, anchor sample). A new take every time, +-0.7 semitone and brightness drift; the right foot is the
    heavier one (a touch lower), so left and right are two different feet."""
    pool = _cut("footsteps", kind if kind == "scuff" else f"{kind}_{foot}_")
    x, a = pool[idx % len(pool)]
    r = rng("step", kind, foot, idx, seed)
    p = float(r.uniform(-0.7, 0.7)) + (-1.0 if foot == "R" else 0.6)
    q = 2 ** (p / 12)
    y = _interp(np.pad(x, (1, 4)), 1 + np.arange(int(len(x) / q)) * q)
    if vel < 0.8: y = 0.45 * y + 0.55 * flt(y, hi=900 + 4500 * vel, o=1)
    return tame(y, 0.33) * vel, int(a / q)


@functools.lru_cache(maxsize=None)
def _glass():
    out = []
    for x, _ in _cut("bottles", "impactGlass_light") + _cut("bottles", "impactGlass_medium"):
        S = np.abs(np.fft.rfft(x * np.exp(-np.arange(len(x)) / 6000), 1 << 17)); f = np.fft.rfftfreq(1 << 17, 1 / SR)
        b = (f > 700) & (f < 1700); f0 = f[b][np.argmax(S[b])]
        out.append((69 + 12 * np.log2(f0 / 440), x))
    return out


def bottle(midi, vel=1.0, idx=0, light=True):
    """a real struck bottle, tuned to the key"""
    g = _glass(); g = g[:5] if light else g[5:]
    c = sorted(g, key=lambda z: abs(z[0] - midi))[:3]
    m0, x = c[idx % len(c)]; q = 2 ** ((midi - m0) / 12)
    return _interp(np.pad(x, (1, 4)), 1 + np.arange(int(len(x) / q)) * q) * vel
