"""
DON'T FALL ASLEEP -- the new instruments of this track (on top of the shared engine in dsp.py,
instruments.py, yf_inst.py and samples.py).

  dombra_phrase()   Kazakh dombra: a two-string, long-necked, fretless-feel lute with gut/nylon strings.
                    Physical model: one digital waveguide per string for the whole phrase (dual
                    polarisation, fractional delay with cubic Lagrange read, frequency-dependent loss,
                    pluck-position comb on the excitation, pitch-glide 'tension' at every stroke), so a
                    re-struck string really is re-struck (the old vibration is damped by the finger) and
                    fret changes slide.  Strokes ('kagys'): down = bottom string first, up = top first,
                    with the finger spread of a real strum.  A wooden pear-shaped body (resonator bank)
                    and a soft nail tick.
  music_box()       the lullaby: a steel-comb music box tine.  Modal synthesis (cantilever mode ratios
                    1 : 6.27 : 17.5 with fast decays on the upper modes), a hint of the 2nd harmonic from
                    the soundboard, a pin 'tick', a small wooden box, and a fixed per-tine detune (the
                    slightly-out-of-tune comb is what makes it sinister).  Never above ~7 kHz of real energy.
  clock_tick()      a mechanical escapement: 'tick' and 'tock' (lower) -- a soft metal click with its own
                    resonances in a wooden case.  Used as the hi-hat of the groove.
  wind()            cold steppe wind: slow, band-passed, never a drone (it gusts and is low in the mix).
  tine_rev()        a reversed music-box swell (dream section).
"""
import numpy as np
from numba import njit
from scipy import signal
from scipy.ndimage import uniform_filter1d
import dsp as D
from dsp import SR, mtof, lp, hp, bp, peq, hs, ls, noise, pink


# =========================================================================== waveguide core
@njit(cache=True)
def _string(n, period, exc, damp, g0, s, out):
    """one polarisation of a plucked string.
    period[i]: loop length in samples (time-varying), exc[i]: injected excitation,
    damp[i]: extra loss multiplier (finger contact at a re-stroke / palm mute), g0: loop gain per
    period at the fundamental, s: one-pole loss coefficient (brightness decay)."""
    M = 8192
    buf = np.zeros(M)
    w = 0
    yl = 0.0
    for i in range(n):
        L = period[i] - s / (1.0 - s)          # compensate the loss filter's phase delay
        if L < 4.0:
            L = 4.0
        rp = w - L
        while rp < 0:
            rp += M
        k = int(rp)
        f = rp - k
        x0 = buf[(k - 1) % M]; x1 = buf[k % M]; x2 = buf[(k + 1) % M]; x3 = buf[(k + 2) % M]
        # cubic Lagrange
        c0 = x1
        c1 = x2 - x0 / 3.0 - x1 / 2.0 - x3 / 6.0
        c2 = (x0 + x2) / 2.0 - x1
        c3 = (x3 - x0) / 6.0 + (x1 - x2) / 2.0
        v = ((c3 * f + c2) * f + c1) * f + c0
        yl = (1.0 - s) * v + s * yl
        y = yl * g0 * damp[i]
        buf[w] = y + exc[i]
        out[i] += y
        w = (w + 1) % M


def _body(y):
    """dombra body: pear-shaped wooden bowl, thin spruce/pine top -- a bank of resonances"""
    out = y * 0.55
    for f, q, gn in ((205, 7.0, 0.9), (395, 6.0, 0.75), (610, 5.0, 0.45), (930, 4.5, 0.42),
                     (1480, 4.0, 0.30), (2350, 3.5, 0.20), (3400, 3.0, 0.10)):
        out = out + bp(y, f, q) * gn * 2.0
    out = hp(out, 85)
    out = lp(out, 7200)
    out = peq(out, 3100, -2.0, 1.2)          # soften the nail edge
    return out


def _pluck_pulse(n_len, bright, rng):
    """excitation: a finger/nail pluck -- a short, shaped noise pulse (low-passed by velocity)"""
    t = np.arange(n_len)
    e = rng.standard_normal(n_len) * np.hanning(n_len)
    e = e + np.hanning(n_len) * 0.6                          # displacement 'shape' of the pluck
    e = D.onepole_lp(e, 1800 + 9000 * bright)
    return e


def dombra_phrase(events, total, tuning=(50, 57), seed=0, spread_ms=7.0, pos=(0.13, 0.17),
                  t60=(2.4, 1.6), bright=1.0):
    """events: list of dicts {t, top, bot, v, dir ('d'|'u'|'t'|'b'|'h'), mute (0..1), slide_ms}
         t: time (s), top/bot: midi of the top/bottom string (None = keep the previous fret),
         dir: 'd' down-stroke (bottom first), 'u' up-stroke (top first), 't' top string only,
              'b' bottom string only, 'h' hammer-on/pull-off on the top string (no new pluck),
         mute: palm/finger mute amount for a 'chop' (0 = ringing),
         slide_ms: if > 0, the fret change into this event glides (a slide).
    Returns stereo (bottom string a little left, top a little right)."""
    rng = np.random.default_rng(seed)
    n = int((total + 2.5) * SR)
    outs = []
    for si, sname in enumerate(("bot", "top")):
        open_m = tuning[si]
        mc = np.full(n, float(open_m))
        exc = np.zeros(n)
        damp = np.ones(n)
        cur = float(open_m)
        last_i = 0
        for e in sorted(events, key=lambda q: q["t"]):
            m = e.get(sname)
            i = int(e["t"] * SR)
            if i >= n:
                continue
            plays = e["dir"] in ("d", "u") or (e["dir"] == "t" and sname == "top") or \
                (e["dir"] == "b" and sname == "bot")
            if e["dir"] == "h" and sname == "top":
                plays = False
            # stroke time for this string
            sp = spread_ms * (0.7 + 0.6 * rng.random()) / 1000.0
            if e["dir"] == "d":
                ti = e["t"] + (0.0 if sname == "bot" else sp)
            elif e["dir"] == "u":
                ti = e["t"] + (0.0 if sname == "top" else sp * 0.8)
            else:
                ti = e["t"]
            ti += rng.normal(0, 0.0012)
            i = max(0, int(ti * SR))
            if m is not None and m != cur:
                sl = e.get("slide_ms", 0.0)
                pre = int(0.006 * SR)
                a = max(last_i, i - pre)
                if sl > 0:
                    k = int(sl / 1000 * SR)
                    a = max(last_i, i - k // 3)
                    seg = cur + (m - cur) * (1 - np.exp(-np.arange(k) / (k / 3.5)))
                    mc[a:a + k] = seg[:len(mc[a:a + k])]
                    mc[a + k:] = m
                else:
                    mc[a:] = m
                cur = float(m)
            if e["dir"] == "h" and sname == "top":
                # hammer-on / pull-off: a small re-excitation from the finger landing
                L = int(SR / mtof(cur))
                p = _pluck_pulse(max(8, L // 3), 0.3, rng) * 0.25 * e["v"]
                exc[i:i + len(p)] += p[:max(0, n - i)]
                continue
            if not plays:
                continue
            v = e["v"] * rng.uniform(0.9, 1.05)
            # finger contact: the previous vibration is stopped for a moment before the new pluck
            dk = int(0.008 * SR)
            mute = e.get("mute", 0.0)
            damp[max(0, i - dk):i] = np.minimum(damp[max(0, i - dk):i], 0.985)
            if mute > 0:
                # a 'chop': ring for a few ms, then the palm kills it
                hold = int((0.035 + 0.05 * (1 - mute)) * SR)
                kill = int(0.09 * SR)
                damp[i + hold:i + hold + kill] = np.minimum(damp[i + hold:i + hold + kill], 1.0 - 0.025 * mute)
            f0 = mtof(cur)
            L = SR / f0
            br = np.clip(bright * (0.45 + 0.55 * v) * (0.85 if e["dir"] == "u" else 1.0) * (1 - 0.4 * mute), 0.05, 1.2)
            pl = _pluck_pulse(max(8, int(L * 0.55)), br, rng) * v
            # pluck position comb (near the bridge -> bright, slightly nasal)
            P = max(1, int(L * rng.uniform(*pos)))
            pl = np.concatenate([pl, np.zeros(P)]) - np.concatenate([np.zeros(P), pl])
            j = min(n, i + len(pl))
            exc[i:j] += pl[:j - i]
        # pitch -> period, with a tension glide (sharper right after each pluck)
        mc = uniform_filter1d(mc, int(0.003 * SR))            # a finger moving to a fret is never instant
        period = SR / mtof(mc)
        out = np.zeros(n)
        f_mean = float(mtof(np.median(mc)))
        T60 = t60[si]
        for pol, (det, gmul, sm, lev) in enumerate(((0.0, 1.0, 0.09, 0.62), (0.9, 0.996, 0.15, 0.38))):
            g0 = 10 ** (-3.0 / (T60 * f_mean)) * gmul
            o = np.zeros(n)
            per = period / 2 ** (det / 1200)
            _string(n, per, exc * (1.0 if pol == 0 else 0.8), damp, g0, sm, o)
            out += o * lev
        # nail tick on each stroke (soft)
        outs.append(out)
    bot, top = outs
    yb = _body(bot); yt = _body(top)
    # small nail ticks
    st = np.stack([yb * 0.95 + yt * 0.6, yb * 0.6 + yt * 0.95], 1)
    return st


# =========================================================================== music box
_TINE_DETUNE = {}


def music_box(midi, vel=1.0, length=None, seed=None, wobble=0.0, wobble_hz=0.7, tick=1.0, bright=1.0):
    """one music-box tine.  wobble: cents of slow pitch drift (the dream / 'tape-wow' version)."""
    r = np.random.default_rng(seed if seed is not None else int(midi * 7 + vel * 100))
    mi = int(round(midi))
    if mi not in _TINE_DETUNE:
        _TINE_DETUNE[mi] = np.random.default_rng(mi * 13).normal(0, 4.0)   # the comb is a little out of tune
    f0 = mtof(midi) * 2 ** (_TINE_DETUNE[mi] / 1200)
    dec = float(np.clip(2.6 * (523.25 / f0) ** 0.55, 0.45, 3.2))            # higher tines ring shorter
    if length is None:
        length = dec * 1.6
    n = int(length * SR)
    t = np.arange(n) / SR
    pm = np.zeros(n)
    if wobble:
        pm = wobble * np.sin(2 * np.pi * wobble_hz * t + r.uniform(0, 6)) + \
            wobble * 0.4 * np.sin(2 * np.pi * wobble_hz * 2.7 * t + r.uniform(0, 6))
    ph = 2 * np.pi * np.cumsum(f0 * 2 ** (pm / 1200)) / SR
    y = np.sin(ph) * np.exp(-t / dec)
    y += 0.06 * np.sin(2 * ph + 0.3) * np.exp(-t / (dec * 0.35))                 # soundboard 2nd harmonic
    for ratio, amp, dd in ((6.27, 0.22 * bright, 0.09), (17.55, 0.05 * bright, 0.02)):
        if f0 * ratio < 9000:
            y += amp * np.sin(ratio * ph + r.uniform(0, 6)) * np.exp(-t / (dec * dd))
    # attack: the pin lifts the tine (2 ms) -- not a click of pure noise
    a = int(0.0015 * SR)
    y[:a] *= np.linspace(0, 1, a) ** 0.5
    if tick:
        k = int(0.02 * SR)
        tk = bp(r.standard_normal(k), 3200, 1.2) * np.exp(-np.arange(k) / (0.0025 * SR))
        tk += bp(r.standard_normal(k), 1100, 2.0) * np.exp(-np.arange(k) / (0.004 * SR)) * 0.6
        y[:k] += tk * 0.05 * tick
    # the small wooden box
    y = y + bp(y, 520, 3.0) * 0.5 + bp(y, 1250, 3.0) * 0.3
    y = lp(y, 7000)
    y = hp(y, 180)
    return y * vel * 0.32


def music_box_reverse(midi, vel=1.0, length=0.9):
    """a reversed tine: swells up into the beat"""
    x = music_box(midi, 1.0, length=length * 1.4, tick=0.0)
    x = x[:int(length * SR)][::-1].copy()
    k = int(0.02 * SR)
    x[-k:] *= np.linspace(1, 0, k)
    return x * vel


# =========================================================================== clock
def clock_tick(kind="tick", vel=1.0, seed=0, size=1.0):
    """mechanical escapement.  'tick' (higher) / 'tock' (lower) / 'pocket' (tiny watch) /
    'mantel' (big wooden case).  Soft metal click + its own resonances, inside a wooden case."""
    r = np.random.default_rng(seed)
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    imp = r.standard_normal(n) * np.exp(-t / 0.0007)
    base = {"tick": 1.0, "tock": 0.78, "pocket": 1.35, "mantel": 0.62}[kind] * r.uniform(0.985, 1.015)
    y = np.zeros(n)
    for f, q, gn in ((1650, 22, 1.0), (2480, 28, 0.7), (3720, 30, 0.35), (5100, 30, 0.12)):
        y += bp(imp, f * base, q) * gn
    wood = bp(imp, 620 * base * size ** -0.3, 6) * 0.9 + bp(imp, 1150 * base, 5) * 0.5
    y = y * 1.6 + wood
    y += bp(r.standard_normal(n), 2600 * base, 1.5) * np.exp(-t / 0.0012) * 0.25     # the click itself
    y *= np.exp(-t / 0.035)
    y = lp(y, 6000)
    y = hp(y, 300)
    # round the first millisecond (a tick, not a digital click): soft attack + gentle peak shaving
    a = int(0.0012 * SR)
    y[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    y = y / (np.abs(y).max() + 1e-9)
    y = np.tanh(2.2 * y) / np.tanh(2.2)
    return y * vel


# =========================================================================== wind
def wind(dur, vel=1.0, seed=0, gust_hz=0.11):
    """cold steppe wind: pink noise through a slowly moving band-pass; gusts; low-passed"""
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = pink(n)
    g = 0.55 + 0.45 * np.sin(2 * np.pi * gust_hz * t + r.uniform(0, 6)) * np.sin(2 * np.pi * gust_hz * 0.43 * t + 1)
    fc = 420 + 380 * (0.5 + 0.5 * np.sin(2 * np.pi * gust_hz * 0.8 * t + r.uniform(0, 6)))
    y = D.tv_lp(x, fc * 2.2, 0.9) - D.tv_lp(x, fc * 0.6, 0.7)
    y = lp(y, 2400) * g
    L = y; R = np.roll(y, int(0.017 * SR)) * 0.95
    st = np.stack([L, R], 1)
    return st / (np.sqrt(np.mean(st ** 2)) + 1e-9) * 0.05 * vel


# =========================================================================== sampled mallets (VCSL, CC0)
import samples as S
import yf_inst as Y
_P = {}


def _pitched(name):
    if name in _P:
        return _P[name]
    Q = "Idiophones/Struck Idiophones/"
    if name == "glock":        # VCSL glockenspiel names sound an octave above the label
        o = S.Pitched("dfa_glock", {"soft": Q + "Glockenspiel/glock_soft_*.wav",
                                    "med": Q + "Glockenspiel/glock_medium_*.wav"}, 300, 4500, octave_fix=12)
    elif name == "vibes":
        o = S.Pitched("dfa_vibes", {"soft": Q + "Vibraphone/Soft Mallets/*_v1_*.wav"}, 60, 2500, octave_fix=12)
    elif name == "chimes":
        o = S.Pitched("dfa_chimes", {"sus": Q + "Hand Chimes/sus_*.wav"}, 100, 2500, octave_fix=12)
    else:
        raise KeyError(name)
    _P[name] = o
    return o


def glock(midi, dur, vel=1.0, release=0.2):
    y = Y._play(_pitched("glock"), "soft", midi, dur, vel, release, level=0.25)
    return lp(y, 6500)


def vibes(midi, dur, vel=1.0, release=0.4, trem_hz=0.0, trem=0.0):
    y = Y._play(_pitched("vibes"), "soft", midi, dur, vel, release, level=0.3)
    if trem_hz:
        t = np.arange(len(y)) / SR
        y = y * (1 - trem * (0.5 + 0.5 * np.sin(2 * np.pi * trem_hz * t)))
    return y


def chime(midi, dur, vel=1.0, release=0.5):
    return Y._play(_pitched("chimes"), "sus", midi, dur, vel, release, level=0.25)


# =========================================================================== impact
def boom(vel=1.0, length=1.6, seed=0):
    """sub impact for the big downbeats: a round 62 -> 34 Hz drop with a soft felt-mallet knock (stereo)"""
    r = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 34 + 28 * np.exp(-t / 0.12)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45) * (1 - np.exp(-t / 0.004))
    y += lp(r.standard_normal(n), 300) * np.exp(-t / 0.05) * 0.5
    y = np.tanh(y * 1.3)
    y = lp(y, 700)
    return D.pan(y, 0.0) / (np.abs(y).max() + 1e-9) * vel
