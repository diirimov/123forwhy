"""47 RONIN instrument kit: the Japanese ensemble. Every pitched note is rendered as a performed gesture.

shamisen   - hybrid: the REAL recorded bachi (plectrum) attack from a sampled shamisen, crossfaded into a waveguide
             string with time-varying length (so slides, bends and hajiki are true string gestures), an amplitude-
             dependent bridge (sawari buzz), a plectrum-position comb, the skin slap and a dog/cat-skin body response.
koto       - recorded Dan Tranh (VCSL, CC0: the Vietnamese sister of the koto), per-note press-bends.
shaku      - shakuhachi: harmonic tone + pitch-tracked turbulence, real recorded chiff, kubifuri (head-shake) vibrato.
odaiko / nagado / shime / tsuzumi / ka - taiko family: recorded drums + modal membranes, played dynamics.
crowd      - HA / HO shouts: layered REAL male recordings (see build_voices.py). Never synthesised.
katana     - blade clash and draw: tuned free-bar modes + recorded anvil / brake-drum contact.
"""
import os, glob, json, functools, re
import numpy as np
import soundfile as sf
from numba import njit
from scipy import signal
import gw_inst as GW
import samples as S
from dsp import SR, butter, filt, svf_tv, midi_hz, db, body_ir

TAU = 2 * np.pi
HERE = os.path.dirname(os.path.abspath(__file__))
SMP = os.path.join(HERE, "../../hooks/samples")
rng = np.random.default_rng


def norm(y): return y / (np.max(np.abs(y)) + 1e-12)
def taper(y, ms=4.0):
    k = min(int(ms * SR / 1000), len(y)); y = y.copy(); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; return y
def _t(d): return np.arange(int(d * SR)) / SR
def bp(x, a, b, o=2): return butter(x, "band", [a, b], order=o)


@functools.lru_cache(None)
def jp(name):
    y, sr = sf.read(os.path.join(SMP, "jp", name), always_2d=True); y = y.mean(1)
    return signal.resample_poly(y, SR, sr) if sr != SR else y


# ================================================================================================ shamisen
@njit(cache=True)
def _string(exc, delay, loss, damp, saw, gate):
    """Waveguide string. delay: per-sample loop length; damp: 0..1 one-zero brightness; saw: bridge grazing depth in
    samples (the string shortens as it wraps on the bridge = sawari); gate: extra per-sample loss (the hand)."""
    M = 4096; buf = np.zeros(M); n = len(delay); y = np.zeros(n); p1 = 0.0; dc = 0.0
    for i in range(n):
        g = y[i - 1] if i else 0.0
        d = delay[i] - 0.5 * (1 - damp) - saw * (g if g > 0 else 0.0)
        if d < 4: d = 4.0
        k = int(d); f = d - k
        a, b, c, e = buf[(i - k + 1) % M], buf[(i - k) % M], buf[(i - k - 1) % M], buf[(i - k - 2) % M]
        # 4-point Lagrange: keeps the top end that linear interpolation would eat
        v = (-f * (f - 1) * (f - 2) / 6) * a + ((f + 1) * (f - 1) * (f - 2) / 2) * b + (-(f + 1) * f * (f - 2) / 2) * c + ((f + 1) * f * (f - 1) / 6) * e
        w = 0.5 * (1 + damp) * v + 0.5 * (1 - damp) * p1
        p1 = v
        w *= loss[i] * gate[i]
        dc += 0.0008 * (w - dc)
        o = w - dc + (exc[i] if i < len(exc) else 0.0)
        buf[i % M] = o; y[i] = o
    return y


_SKIN = None
def _skin():
    global _SKIN
    if _SKIN is None:                                   # taut skin on a small box: strong 0.5-1.7 kHz, no low end
        _SKIN = body_ir(47, [(330, .020, .10), (560, .016, .16), (820, .012, .20), (1180, .009, .20), (1650, .007, .17),
                             (2400, .005, .12), (3300, .004, .09)], n_rand=36, fmin=400, fmax=6500, decay=(.002, .009), length=.05)
    return _SKIN


_SHZ = [(48.19, "shami_Shamisen_C4_48.wav"), (54.08, "shami_Shamisen_F#4_54.wav"), (60.08, "shami_Shamisen_C5_60.wav"),
        (66.0, "shami_Shamisen_F#5_66.wav"), (72.04, "shami_Shamisen_C6_72.wav"), (78.0, "shami_Shamisen_F#6_78.wav")]
LEAD = 0.011            # the bachi touches the skin ~11 ms before the string speaks; players place the STRING on the beat


@functools.lru_cache(None)
def _sh_pitch(name, m):                                 # measured pitch of each recorded attack
    y = jp(name); w = y[int(.03 * SR):int(.13 * SR)]; Y = np.abs(np.fft.rfft(w * np.hanning(len(w)), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / SR)
    c = np.arange(m - .6, m + .6, .01)
    return float(c[np.argmax([sum(np.interp(k * midi_hz(x), f, Y) for k in range(1, 7)) for x in c])])


def shamisen(midi, dur, vel=1.0, art="bachi", bend=0.0, bend_t=0.07, to=None, to_at=.5, vib=0.0, seed=0, ring=1.0, bright=1.0, real=1.0):
    """art: bachi (down, skin slap) | sukui (up-stroke, light, bright) | hajiki (left-hand pluck, soft).
    bend: starts `bend` semitones off and slides in (suri); to: slides to `to` at fraction `to_at` of the note."""
    r = rng(seed * 7919 + int(midi * 10)); n = int((dur + .16) * SR); t = np.arange(n) / SR
    m = np.full(n, midi + r.normal(0, .025))
    if bend: m += bend * np.exp(-np.maximum(t - .012, 0) / (bend_t / 2.2))
    if to is not None: m += (to - midi) / (1 + np.exp(-(t - dur * to_at) / .009))
    m += .22 * vel * np.exp(-t / .018)                                 # tension pitch rise of a hard pluck
    if vib: m += vib / 100 * np.sin(TAU * 6.1 * t + r.uniform(0, 1)) * np.clip((t - .07) / .08, 0, 1)
    f = midi_hz(m); D = SR / f
    # excitation: a wedge released by a hard plectrum near the bridge
    L = int(D[0]); w = max(3, int(L * (.16 if art == "bachi" else .11 if art == "sukui" else .3)))
    ex = np.concatenate([np.linspace(0, 1, w), np.linspace(1, 0, max(3, w // 3))]); ex = np.diff(ex, prepend=0)
    ex = np.pad(ex, (0, L)); ex[:len(ex)] += r.normal(0, .035, len(ex)) * np.exp(-np.arange(len(ex)) / (L * .4))
    c = max(1, int(L * r.uniform(.085, .115))); e2 = ex.copy(); e2[c:] -= .8 * ex[:-c]           # plectrum position comb
    e2 = butter(e2, "low", {"bachi": 7200, "sukui": 9000, "hajiki": 4200}[art] * bright * (.65 + .35 * vel))
    e2 = norm(e2)
    t60 = (1.7 if midi < 66 else 1.5 if midi < 76 else 1.35) * ring
    loss = 10 ** (-3 * D / SR / t60)
    gate = np.where(t < dur, 1.0, np.exp(-(D / SR) / .022))
    y = _string(e2, D, loss, float(np.clip(.60 + (midi - 57) * .0105, .5, .93)) * (1 if art != "hajiki" else .8), (1.1 if midi < 70 else .55), gate)
    y = butter(np.convolve(y, _skin())[:n], "high", min(230, .8 * f[0]), order=1)
    y = norm(y) * (1 - .38 * (1 - np.exp(-t / .030)))                   # skin instruments drop ~4 dB at once
    # the real recorded stroke: 0-90 ms, follows the same pitch gesture, hands over to the string
    if real and art != "hajiki":
        mz, fn = min(_SHZ, key=lambda z: abs(z[0] - midi)); mz = _sh_pitch(fn, mz); src = jp(fn)
        i0 = max(0, int(np.argmax(np.abs(src[:int(.05 * SR)])) - .016 * SR)); src = src[i0:]
        pos = np.cumsum(2 ** ((m - mz) / 12)); ok = pos < len(src) - 1; q = np.zeros(n); q[ok] = np.interp(pos[ok], np.arange(len(src)), src)
        q = norm(q) * np.where(t < .055, 1, np.exp(-(t - .055) / .035)); g = np.where(t < .05, .45, 1 - .55 * np.exp(-(t - .05) / .04))
        q = np.concatenate([q]); lead = int(LEAD * SR); y = np.concatenate([np.zeros(lead), y * g])[:n + lead]; y[:n] += .85 * real * q
    else:
        y = np.concatenate([np.zeros(int(LEAD * SR)), y])
    # bachi on skin: dry slap + click, part of every down-stroke
    tt = np.arange(len(y)) / SR
    if art == "bachi":
        s = bp(r.standard_normal(len(y)), 700, 2100) * np.exp(-tt / .009); k = bp(r.standard_normal(len(y)), 2800, 6500) * np.exp(-np.abs(tt - .006) / .0035)
        th = np.sin(TAU * np.cumsum(255 + 130 * np.exp(-tt / .006)) / SR) * np.exp(-tt / .017)
        y = norm(y) + vel * (.20 * norm(s) + .17 * norm(k) + .26 * th)
    elif art == "sukui":
        k = bp(r.standard_normal(len(y)), 3000, 8000) * np.exp(-np.abs(tt - .007) / .003); y = norm(y) + .14 * vel * norm(k)
    y = butter(y, "low", 11000)
    lv = dict(bachi=1.0, sukui=.80, hajiki=.62)[art]
    e = np.sqrt(np.mean(y[int(.011 * SR):int(.10 * SR)] ** 2)) + 1e-9
    return taper(y / e * .16 * lv * vel ** 1.25)


def shami_phrase(song, track, notes, bar, vel=1.0, pan=0.0, seed=0, octave=0, layer=None, hum=1.6, late=0.0, **kw):
    """notes: (step, len, midi[, dict]) ; dict: v, art, bend, to, vib, grace (a hajiki/quick note before the beat)."""
    r = rng(seed + bar * 101)
    for k, nt in enumerate(notes):
        s, l, m = nt[:3]; o = dict(nt[3]) if len(nt) > 3 else {}
        v = vel * o.pop("v", 1.0) * r.uniform(.94, 1.04); gr = o.pop("grace", None); gate = o.pop("gate", .94)
        t = song.t(bar, s) + r.normal(0, hum / 1000) + late; d = song.dur(bar, s, l) * gate
        a = {**kw, **o}
        if gr is not None:
            y = shamisen(gr + octave, .045, v * .75, "sukui", seed=seed + k + 900); song.add(track, y, t - .052 - LEAD, pan)
        song.add(track, shamisen(m + octave, d, v, seed=seed * 31 + bar * 17 + k, **a), t - LEAD, pan)
        if layer: song.note(layer, max(song.t(bar, s), 0), m + octave, d, v)


# ================================================================================================ koto
def koto(midi, dur, vel=1.0, bend=0.0, seed=0, rel=.10):
    zs = GW.lzones("Chordophones/Zithers/Dan Tranh/Normal/*_ff_1.wav", r"^([A-G]#?)(\d)_", 12, lo=36, hi=100)
    m0, x, _ = min(zs, key=lambda z: abs(z[0] - midi)); n = int((dur + rel * 4) * SR); t = np.arange(n) / SR
    m = midi - m0 + bend * np.exp(-t / .03) + .1 * np.exp(-t / .01)
    pos = np.cumsum(2 ** (m / 12)); ok = pos < len(x) - 1; y = np.zeros(n); y[ok] = np.interp(pos[ok], np.arange(len(x)), x)
    y *= np.where(t < dur, 1, np.exp(-(t - dur) / rel)); y = butter(y, "high", 150)
    e = np.sqrt(np.mean(y[int(.004 * SR):int(.10 * SR)] ** 2)) + 1e-9
    return taper(y / e * .14 * vel)


# ================================================================================================ shakuhachi
def shaku(midi, dur, vel=1.0, prev=None, bend=-1.2, bend_t=.06, vib=None, fall=0.0, burst=.6, breath=1.0, seed=0, swell=.12, vib_at=.22, grace=None):
    """prev=None: tongued/blown attack with `bend` (starts low: meri->kari) and a breath burst (muraiki);
    prev=midi: slurred. vib: cents, grows and quickens (kubifuri). fall: breath drop at the end."""
    r = rng(seed + 5000); rel = .05; n = int((dur + rel + .02) * SR); t = np.arange(n) / SR
    m = np.full(n, float(midi))
    if prev is not None: m += (prev - midi) * (1 - 1 / (1 + np.exp(-(t - .018) / .006)))
    elif bend: m += bend * np.exp(-t / (bend_t / 2))
    if grace is not None: m += (grace - midi) * (1 / (1 + np.exp((t - .055) / .004)))
    V = (34 if dur > .3 else 0) if vib is None else vib
    grow = np.clip((t - vib_at) / .35, 0, 1) ** 1.2
    rate = 4.6 + 1.3 * np.clip((t - vib_at) / .7, 0, 1); lfo = np.sin(TAU * np.cumsum(rate) / SR + r.uniform(-.5, .5))
    m += V / 100 * grow * lfo + .035 * np.sin(TAU * .8 * t + r.uniform(0, 6))
    sm = np.cumsum(r.standard_normal(n)); sm = butter(sm - sm.mean(), "band", [3, 24]); m += .035 * norm(sm)
    if fall: m -= fall * np.clip((t - (dur - .11)) / .13, 0, 1) ** 1.8
    f = midi_hz(m); ph = TAU * np.cumsum(f) / SR
    env = (np.minimum(t / (.022 if prev is None else .006), 1)) ** .8 * (1 - swell + swell * np.sin(np.pi * np.clip(t / dur, 0, 1)) * 2)
    env *= 1 + .16 * (V / 34 if V else 0) * grow * lfo
    env *= np.where(t < dur, 1, np.exp(-(t - dur) / (rel / 3.2)))
    press = vel * env                                                       # louder breath = brighter tone
    hi = .55 + .75 * press
    amp = [1, .17 * hi, .26 * hi ** 1.3, .07 * hi ** 1.6, .055 * hi ** 2, .022 * hi ** 2, .014]
    y = sum(a * np.sin(k * ph + p) for k, a, p in zip(range(1, 8), amp, r.uniform(0, 6, 7))) * env
    # turbulence: noise resonating in the tube (tracks the pitch) + edge hiss
    nz = r.standard_normal(n); q = 9.0
    tube = sum(g * svf_tv(nz, np.minimum(f * k, 15000), q, 1) for k, g in ((1, .5), (2, .6), (3, .8), (4, .4), (5, .35)))
    hiss = bp(nz, 2200, 7500)
    att = burst * np.exp(-t / .035) * (prev is None)
    y = y + breath * (.10 * env + .5 * att) * tube / (np.std(tube) + 1e-9) * .5 + breath * (.022 * env + .11 * att) * hiss / np.std(hiss)
    if prev is None and burst > .3:                                         # the recorded chiff of a real shakuhachi
        src = jp("shaku_shakhchi_c6_72.wav")[:int(.11 * SR)]; pos = np.cumsum(2 ** ((m - 72) / 12)); ok = pos < len(src) - 1
        c = np.zeros(n); c[ok] = np.interp(pos[ok], np.arange(len(src)), src); y += .5 * burst * norm(c) * np.exp(-t / .035)
    y = filt(filt(y, "peak", 1700, .8, 2.0), "highshelf", 8000, .7, -4)
    y = butter(y, "high", 220)
    k = int(.002 * SR); y[:k] *= np.linspace(0, 1, k)
    return taper(y * vel * .26)


def shaku_phrase(song, track, notes, bar, vel=1.0, pan=0.0, seed=0, layer=None, octave=0, **kw):
    """notes: (step, len, midi[, dict]); a note slurs from the previous one if they touch, unless tongue=True."""
    pe, pm = None, None
    for k, nt in enumerate(notes):
        s, l, m = nt[:3]; m += octave; o = dict(nt[3]) if len(nt) > 3 else {}
        slur = pe is not None and abs(pe - s) < 1e-6 and not o.pop("tongue", False); o.pop("tongue", None)
        v = vel * o.pop("v", 1.0); nx = k + 1 < len(notes) and abs(notes[k + 1][0] - (s + l)) < 1e-6
        d = song.dur(bar, s, l) * (1.0 if nx else .93); a = {**kw, **o}
        if "grace" in a and a["grace"] is not None: a["grace"] += octave
        t = song.t(bar, s) - (.018 if slur else .004)
        song.add(track, shaku(m, d + (.012 if nx else 0), v, prev=pm if slur else None, seed=seed + bar * 37 + k, **a), max(t, 0), pan)
        if layer: song.note(layer, song.t(bar, s), m, d, v)
        pe, pm = s + l, m


# ================================================================================================ taiko family
def _file(pat, idx, thresh=-30):
    fs = sorted(glob.glob(os.path.join(S.VCSL, pat)))
    if not fs: raise FileNotFoundError(pat)
    return norm(_trim(fs[idx % len(fs)], thresh))
@functools.lru_cache(None)
def _trim(f, th): return S.trim_onset(S.load(f).copy(), thresh_db=th)
def _rs(y, semis): r = 2 ** (semis / 12); return np.interp(np.arange(int(len(y) / r)) * r, np.arange(len(y)), y)
def _mix(n, *parts):
    y = np.zeros(n)
    for g, p in parts: k = min(n, len(p)); y[:k] += g * p[:k]
    return y


def _membrane(f0, n, r, decay, glide=.35, modes=((1, 1, 1), (1.59, .5, .55), (2.14, .32, .4), (2.65, .2, .3), (3.16, .12, .25))):
    t = np.arange(n) / SR; f = f0 * (1 + glide * np.exp(-t / .022)); ph = TAU * np.cumsum(f) / SR
    return norm(sum(g * np.sin(k * ph + r.uniform(0, .6)) * np.exp(-t / (decay * d)) for k, g, d in modes) * np.minimum(t / .001, 1))


def odaiko(vel=1.0, f0=66.0, idx=0, length=.75, decay=.17):
    """The big drum: 66 Hz skin, recorded concert bass drum + the sampled taiko, wooden bachi crack. Harder = brighter."""
    r = rng(100 + idx); n = int(length * SR); t = np.arange(n) / SR
    real = _rs(norm(jp("taiko_Taiko_Drum_60.wav")), r.uniform(-.4, .4)); bd = _file("Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v[57]*", idx)
    crack = bp(r.standard_normal(n), 900, 4200) * np.exp(-t / .006); wood = np.sin(TAU * 410 * t) * np.exp(-t / .014)
    y = _mix(n, (.8, _membrane(f0 * r.uniform(.99, 1.01), n, r, decay)), (.6, real), (.35, bd), (.30 * vel, norm(crack)), (.16 * vel, wood))
    y = np.tanh(1.5 * norm(y)) * np.exp(-np.maximum(t - .12, 0) / (decay * 1.7)); return taper(norm(butter(y, "low", 3500 + 6500 * vel)) * vel, 20)


def nagado(vel=1.0, f0=122.0, idx=0, length=.42):
    r = rng(200 + idx); n = int(length * SR); t = np.arange(n) / SR
    real = _rs(norm(jp("taiko_Taiko_Drum_60.wav")), 7 + r.uniform(-.3, .3)); tm = _rs(_file("Membranophones/Struck Membranophones/Legacy Toms/tenor_lower/tenor_ff*", idx), -2)
    crack = bp(r.standard_normal(n), 1300, 5200) * np.exp(-t / .005)
    y = _mix(n, (.7, _membrane(f0 * r.uniform(.985, 1.015), n, r, .085)), (.55, real), (.45, tm), (.32 * vel, norm(crack)))
    return taper(norm(butter(y, "low", 3500 + 7500 * vel)) * np.exp(-t / .16) * vel, 15)


def shime(vel=1.0, idx=0, f0=415.0):
    """High, rope-tightened drum: the 'ten-teke' voice."""
    r = rng(300 + idx); n = int(.2 * SR); t = np.arange(n) / SR
    bg = _rs(_file("Membranophones/Struck Membranophones/Bongos/BongoH_Hit1_v*", idx), 3.0)
    st = bp(r.standard_normal(n), 2200, 7000) * np.exp(-t / .005)
    y = _mix(n, (.6, _membrane(f0 * r.uniform(.99, 1.01), n, r, .035, .06)), (.6, bg), (.35 * vel, norm(st)))
    return taper(norm(butter(y, "high", 220)) * np.exp(-t / .055) * vel)


def tsuzumi(vel=1.0, midi=62, idx=0, rise=4.0):
    """Kotsuzumi 'pon': squeezed cords make the pitch bloom upward."""
    y = GW.talking(midi - rise, midi, 1.0, bend=.11, delay=.02, idx=idx, length=.36); t = np.arange(len(y)) / SR
    f = midi_hz(midi - rise * np.exp(-t / .03)); y = norm(y) + .5 * np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / .09) * np.minimum(t / .001, 1)
    return taper(norm(butter(y, "high", 120)) * vel)


def ka(vel=1.0, idx=0, tune=0.0, length=.12):
    """Rim / hyoshigi: hard cherry-wood clack (recorded claves + wood block)."""
    a = _rs(_file("Idiophones/Struck Idiophones/Claves/Claves1_Hit_v[23]*", idx), -5 + tune); b = _rs(_file("Idiophones/Struck Idiophones/Woodblock/wood_click_f*", idx), -2 + tune)
    n = int(length * SR); t = np.arange(n) / SR; return taper(norm(butter(_mix(n, (.7, a), (.6, b)), "low", 8500)) * np.exp(-t / .035) * vel)


def mokugyo(vel=1.0, idx=0, tune=0.0):
    n = int(.22 * SR); t = np.arange(n) / SR; f = midi_hz(67 + tune) * (1 + .1 * np.exp(-t / .006))
    y = _mix(n, (.7, np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / .035)), (.45, GW.perc("log_hi", 1.0, idx, pitch=tune)))
    return taper(norm(y) * np.exp(-t / .07) * vel)


def kane(vel=1.0, idx=0, open_=False):
    """Atarigane: the small hand gong of matsuri music ('chan-chiki')."""
    y = GW.perc("agogo_hi", 1.0, idx, pitch=7.0, length=.5); t = np.arange(len(y)) / SR
    return taper(norm(butter(y, "high", 900)) * np.exp(-t / (.16 if open_ else .03)) * vel)


def suzu(vel=1.0, idx=0, length=.22):
    y = _file("Idiophones/Struck Idiophones/Sleigh Bells/Sleighbells_Hit*", idx, -24); n = min(len(y), int(length * SR)); t = np.arange(n) / SR
    return taper(norm(butter(y[:n], "high", 2500)) * np.exp(-t / (length * .5)) * vel)


def rin(midi, vel=1.0, length=2.4, seed=0):
    """Temple bowl bell: slightly split partials, so it shimmers."""
    r = rng(seed + 60); t = _t(length); f = midi_hz(midi); y = np.zeros(len(t))
    for k, g, d in ((1, 1, 1.0), (2.71, .42, .55), (5.12, .22, .28), (8.1, .10, .14)):
        for s in (-1, 1): y += g * np.sin(TAU * f * k * (1 + s * .0009) * t + r.uniform(0, 6)) * np.exp(-t / (length * .36 * d))
    return taper(norm(y * np.minimum(t / .0015, 1)) * vel, 30)


# ================================================================================================ steel
def katana(vel=1.0, midi=88, idx=0, ring=.30, draw=False):
    """Two blades meeting: a hard contact (recorded anvil + brake drum) and the blade's own free-bar modes, whose
    fundamental sits on a note of the scale. draw=True: 'shhhing', the blade leaving the scabbard."""
    r = rng(700 + idx); n = int((ring * 2.6 + .1) * SR); t = np.arange(n) / SR; f = midi_hz(midi); y = np.zeros(n)
    for b, (g, dt) in enumerate(((1, 0), (.75, .007))):                     # second blade answers 7 ms later, a hair apart
        u = np.maximum(t - dt, 0); on = t >= dt
        for k, a, d in ((1, .8, 1), (2.76 / 2, .3, .7), (2.76, .75, .55), (5.40 / 2, .4, .5), (5.40, .45, .3), (6.3, .22, .22)):
            ff = f * k * (1 + b * .004 + r.normal(0, .001))
            if ff < 15000: y += on * g * a * np.sin(TAU * ff * u + r.uniform(0, 6)) * np.exp(-u / (ring * d))
    y = norm(y)
    if draw:
        s = r.standard_normal(n); fc = 2600 + 6200 * np.clip(t / .13, 0, 1) ** 1.4
        s = svf_tv(s, fc, 3.5, 1); e = np.sin(np.pi * np.clip(t / .16, 0, 1)) ** 1.2; y = .75 * y * np.clip(t / .13, 0, 1) ** 2 + .5 * norm(s * e)
    else:
        a = _rs(_file("Idiophones/Struck Idiophones/Anvil/Anvil_Hit[12]_v3*", idx, -20), 5); b = _rs(_file("Idiophones/Struck Idiophones/Brake Drum/BrakeDrum2_Hammer3_v3*", idx, -20), 9)
        c = bp(r.standard_normal(n), 3500, 9500) * np.exp(-t / .004)
        w = np.exp(-t / (ring * .6)); y = _mix(n, (.62, y), (.5, a * np.exp(-np.arange(len(a)) / SR / (ring * .5))), (.3, b * np.exp(-np.arange(len(b)) / SR / .06)), (.45, norm(c)))
    y = butter(butter(y, "high", 1100), "low", 11500)
    return taper(norm(y) * vel, 20)


# ================================================================================================ the men
@functools.lru_cache(None)
def _voices(kind):
    M = json.load(open(os.path.join(SMP, "voices/voices.json"))); o = []
    for fn, v in sorted(M.items()):
        if not fn.startswith(kind) or v["len"] < .165 or v["tilt"] > 14: continue
        o.append((sf.read(os.path.join(SMP, "voices", fn))[0], v["f0"], v["lead"]))
    return o


def _shout(kind, k, target, r, dur, effort):
    """One man: his own recording, brought to a deep chest pitch, pushed (compression + presence), pitch falling off."""
    x, f0, lead = _voices(kind)[k % len(_voices(kind))]
    semis = np.clip(12 * np.log2(target / f0), -5.0, 2.0); n = int((dur + .09) * SR); t = np.arange(n) / SR
    c = semis + 1.1 * np.exp(-t / .03) - 1.8 * np.clip((t - .10) / .16, 0, 1)
    pos = np.cumsum(2 ** (c / 12)); ok = pos < len(x) - 1; y = np.zeros(n); y[ok] = np.interp(pos[ok], np.arange(len(x)), x)
    ld = int(np.searchsorted(pos, lead * SR))
    e = np.sqrt(np.convolve(y ** 2, np.ones(384) / 384, "same")) + 1e-4
    y = y / (e ** (.62 * effort)); y = np.tanh(1.4 * norm(y))                       # vocal effort: dense, forward
    y = filt(filt(y, "peak", 1250, .8, 4 * effort), "peak", 2700, .9, 5 * effort); y = butter(butter(y, "high", 110), "low", 7800)
    y *= np.where(t < dur, 1, np.exp(-(t - dur) / .022)); return taper(norm(y), 8), ld


def crowd(kind="ha", vel=1.0, men=10, seed=0, pitch=122.0, dur=.20, spread=.011, width=.9, effort=1.0):
    """HA / HO from `men` different real men, spread across the stereo field. Returns (stereo, lead): the vowel lands
    `lead` seconds into the clip, so callers place t - lead on the beat. HO = a real breathed 'h' + the vowel of 'go'."""
    r = rng(8000 + seed); N = int((dur + .30) * SR); out = np.zeros((N, 2)); L = int(.085 * SR)
    order = r.permutation(len(_voices(kind)))
    for j in range(men):
        y, ld = _shout(kind, order[j % len(order)], pitch * 2 ** (r.normal(0, 1.6) / 12), r, dur * r.uniform(.88, 1.1), effort)
        if kind == "oh":                                                            # borrow a real 'h' from a 'ha' take
            hx, _, hl = _voices("ha")[r.integers(len(_voices("ha")))]; h = hx[:max(int(hl * SR) - 200, 400)]; h = butter(butter(h, "low", 3200), "high", 250)
            h = norm(h) * np.linspace(.2, 1, len(h)) * .30; y = np.concatenate([h, y]); ld = len(h)
        i0 = max(L - ld + int(r.normal(0, spread) * SR * (j > 0)), 0); k = min(len(y), N - i0)
        p = width * (2 * (j + .5) / men - 1) * (1 if j % 2 else -1); a = (p + 1) * np.pi / 4; g = r.uniform(.75, 1.0)
        out[i0:i0 + k, 0] += y[:k] * np.cos(a) * g; out[i0:i0 + k, 1] += y[:k] * np.sin(a) * g
    return out / np.max(np.abs(out)) * vel, L / SR


def shout(song, t, kind="ha", vel=1.0, track="vox", **kw):
    y, ld = crowd(kind, vel, **kw); song.add(track, y, t - ld - .014)       # the ear times a shout by its attack, not its peak


def monks(midis, dur, vel=1.0, men=9, seed=0, att=.25, rel=.35):
    """Distant sustained 'oh': overlapping grains of the real recorded vowels, each man at his own pitch and vibrato."""
    r = rng(seed + 9100); n = int((dur + rel) * SR); out = np.zeros((n + 4800, 2)); V = _voices("oh"); G = int(.075 * SR); win = np.hanning(G)
    for j in range(men):
        x, f0, _ = V[j % len(V)]; m = midis[j % len(midis)]; ps = 2 ** ((m + r.normal(0, .07)) / 12) * 8.1758 / f0
        while ps > 1.5: ps /= 2
        while ps < .67: ps *= 2
        a, b = int(.05 * SR), max(int(.05 * SR) + 2400, int(len(x) * .62) - int(G * ps)); y = np.zeros(n + 4800); i = 0; T = SR / (f0 * ps)
        while i < n - 1:
            c = a + r.random() * max(b - a, 1); vv = 1 + .006 * np.sin(TAU * 5 * i / SR + j); q = c + np.arange(G) * ps * vv
            g = np.interp(q, np.arange(len(x)), x, right=0) * win; y[i:i + G] += g[:len(y[i:i + G])]; i += int(round(G / 4 / T) * T) if T < G / 2 else G // 4
        a_ = (r.uniform(-.9, .9) + 1) * np.pi / 4; y = norm(y); out[:, 0] += y * np.cos(a_); out[:, 1] += y * np.sin(a_)
    t = np.arange(len(out)) / SR; e = np.clip(t / att, 0, 1) ** 1.3 * np.where(t < dur, 1, np.exp(-(t - dur) / (rel / 3)))
    out = butter(butter(out, "low", 2600), "high", 130); return out / np.max(np.abs(out)) * e[:, None] * vel


def wind(dur, vel=1.0, seed=0):
    """Winter wind: slow gusts through a moving resonance, wide, dark (nothing above 2.5 kHz)."""
    r = rng(seed + 40); n = int(dur * SR); t = np.arange(n) / SR; o = []
    for c in range(2):
        g = .5 + .5 * np.sin(TAU * (.19 + .04 * c) * t + r.uniform(0, 6)) * np.sin(TAU * .083 * t + r.uniform(0, 6)); fc = 380 + 520 * g
        o.append(butter(svf_tv(r.standard_normal(n), fc, 3.2, 1), "low", 2500) * (.35 + .65 * g))
    y = np.stack(o, 1); f = np.minimum(np.minimum(t / .05, (dur - t) / .1), 1); return y / np.max(np.abs(y)) * np.clip(f, 0, 1)[:, None] * vel
