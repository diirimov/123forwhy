"""
DON'T FALL ASLEEP (V2, "dark steppe rave") -- the Kazakh instruments, built from scratch for this version on
top of the shared engine (dsp.py, instruments.py, yf_inst.py, samples.py).

  dombra()      two-string dombra in TOKPE style (the western, Kurmangazy-school technique: the right hand
                strikes BOTH strings in a continuous chain of down/up strokes, the melody on the top string,
                the open bottom string as a drone).  Physical model: one digital waveguide per string for a
                whole phrase (dual polarisation, cubic-Lagrange fractional delay, frequency-dependent loss,
                pluck-position comb), so a re-struck string is really re-struck: the finger touches it, the
                old vibration is cut, a new one starts.  New for V2:
                  * the stroke itself is audible: the nail/fingertip brushing across two gut strings ('tsk'),
                    louder on accents and down-strokes -- tokpe is half percussion;
                  * 'chop' strokes (the right palm stops the strings) with a dull wooden knock;
                  * 'flick' events: the fast double/triple stroke (a kagys ornament) before an accent;
                  * a 'prima' body (the smaller, higher dombra of the Kazakh folk orchestra) for the lead.
  kobyz()       the qyl-qobyz: two horsehair strings, no fingerboard (the player touches the strings in the
                air), a skin-covered bowl.  Additive model -- NO bowed-string friction model, so there is no
                rosin grit or scrape at all: a harmonic series shaped by the skin-and-bowl formants, the
                kobyz's characteristic soft overtone 'whistle' (harmonics flicking in and out with the bow
                pressure), slow wide vibrato, scoops into notes, slides between them, and the second string
                as a quiet open drone.
  dauylpaz()    the Kazakh war/signal kettle drum: leather over a cauldron-shaped bowl, struck with a stick.
                Modal membrane over an air cavity (kettle-drum mode ratios), a pitch drop at the strike, a
                stick click and a little leather saturation.
  shankobyz()   the Kazakh jaw harp: a lamella buzzing at a fixed low D, the mouth cavity selecting single
                harmonics (3, 4, 6, 8 -> A, D, A, D: it can only ever sing the drone's own notes) -- used as
                a quiet rhythmic texture, never as a lead.
  wind(), boom()  steppe wind (gusting, band-passed noise) and a sub impact.
"""
import numpy as np
from numba import njit
from scipy.ndimage import uniform_filter1d
import dsp as D
from dsp import SR, mtof, lp, hp, bp, peq, hs, ls, noise, pink


# =========================================================================== waveguide core
@njit(cache=True)
def _string(n, period, exc, damp, g0, s, out):
    M = 8192
    buf = np.zeros(M)
    w = 0
    yl = 0.0
    for i in range(n):
        L = period[i] - s / (1.0 - s)
        if L < 4.0:
            L = 4.0
        rp = w - L
        while rp < 0:
            rp += M
        k = int(rp)
        f = rp - k
        x0 = buf[(k - 1) % M]; x1 = buf[k % M]; x2 = buf[(k + 1) % M]; x3 = buf[(k + 2) % M]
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


BODY_STD = ((205, 7.0, 0.9), (395, 6.0, 0.75), (610, 5.0, 0.45), (930, 4.5, 0.42),
            (1480, 4.0, 0.30), (2350, 3.5, 0.20), (3400, 3.0, 0.10))
BODY_PRIMA = ((290, 6.0, 0.7), (540, 6.0, 0.8), (880, 5.0, 0.55), (1320, 4.5, 0.45),
              (2050, 4.0, 0.32), (3100, 3.5, 0.2), (4300, 3.0, 0.1))


def _body(y, modes):
    out = y * 0.55
    for f, q, gn in modes:
        out = out + bp(y, f, q) * gn * 2.0
    out = hp(out, 85)
    out = lp(out, 7500)
    out = peq(out, 3100, -2.0, 1.2)
    return out


def _pluck_pulse(n_len, bright, rng):
    e = rng.standard_normal(n_len) * np.hanning(n_len)
    e = e + np.hanning(n_len) * 0.6
    e = D.onepole_lp(e, 1800 + 9000 * bright)
    return e


def _stroke_noise(n, events, rng, level):
    """the nail / fingertip brushing across the strings: a short band-limited noise 'tsk' per stroke;
    a palm chop adds a dull knock.  Mono."""
    out = np.zeros(n)
    for e in events:
        if e["dir"] == "h":
            continue
        i = int(e["t"] * SR)
        if i >= n:
            continue
        v = e["v"]
        L = int(rng.uniform(0.004, 0.007) * SR)
        env = np.exp(-np.arange(L) / (L / 3.0)) * np.minimum(1, np.arange(L) / (0.0006 * SR))
        z = rng.standard_normal(L) * env
        g = (1.0 if e["dir"] in ("d", "b") else 0.7) * v ** 1.6
        out[i:i + L] += z[:max(0, min(L, n - i))] * g
        if e.get("mute", 0) > 0.3:
            K = int(0.03 * SR)
            kn = rng.standard_normal(K) * np.exp(-np.arange(K) / (0.006 * SR))
            out[i:i + K] += lp(kn, 600)[:max(0, min(K, n - i))] * 1.4 * v * e["mute"]
    y = bp(out, 3600, 0.8) + lp(out, 900) * 0.6
    return y * level


def dombra(events, total, tuning=(50, 55), seed=0, spread_ms=6.0, pos=(0.12, 0.16), t60=(2.2, 1.5),
           bright=1.0, body="std", stroke=0.22):
    """events: list of dicts {t, top, bot, v, dir ('d'|'u'|'t'|'b'|'h'), mute (0..1), slide_ms}
         top/bot: midi of the top/bottom string (None = keep), dir: d = down-stroke (bottom string first),
         u = up-stroke (top first), t / b = one string only, h = hammer-on / pull-off (left hand only),
         mute: a palm 'chop' (0 = ringing), slide_ms > 0: the fret change glides.
    Returns stereo."""
    rng = np.random.default_rng(seed)
    n = int((total + 2.5) * SR)
    modes = BODY_PRIMA if body == "prima" else BODY_STD
    events = sorted(events, key=lambda q: q["t"])
    outs = []
    for si, sname in enumerate(("bot", "top")):
        open_m = tuning[si]
        mc = np.full(n, float(open_m))
        exc = np.zeros(n)
        damp = np.ones(n)
        cur = float(open_m)
        last_i = 0
        for e in events:
            m = e.get(sname)
            i = int(e["t"] * SR)
            if i >= n:
                continue
            plays = e["dir"] in ("d", "u") or (e["dir"] == "t" and sname == "top") or \
                (e["dir"] == "b" and sname == "bot")
            sp = spread_ms * (0.7 + 0.6 * rng.random()) / 1000.0
            if e["dir"] == "d":
                ti = e["t"] + (0.0 if sname == "bot" else sp)
            elif e["dir"] == "u":
                ti = e["t"] + (0.0 if sname == "top" else sp * 0.8)
            else:
                ti = e["t"]
            ti += rng.normal(0, 0.0010)
            i = max(0, int(ti * SR))
            if m is not None and m != cur:
                sl = e.get("slide_ms", 0.0)
                pre = int(0.005 * SR)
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
                last_i = i
            if e["dir"] == "h":
                if sname == "top":
                    L = int(SR / mtof(cur))
                    p = _pluck_pulse(max(8, L // 3), 0.35, rng) * 0.3 * e["v"]
                    exc[i:i + len(p)] += p[:max(0, n - i)]
                continue
            if not plays:
                continue
            v = e["v"] * rng.uniform(0.92, 1.04)
            dk = int(0.007 * SR)
            mute = e.get("mute", 0.0)
            damp[max(0, i - dk):i] = np.minimum(damp[max(0, i - dk):i], 0.982)
            if mute > 0:
                hold = int((0.03 + 0.05 * (1 - mute)) * SR)
                kill = int(0.09 * SR)
                damp[i + hold:i + hold + kill] = np.minimum(damp[i + hold:i + hold + kill], 1.0 - 0.03 * mute)
            f0 = mtof(cur)
            L = SR / f0
            br = np.clip(bright * (0.4 + 0.6 * v) * (0.85 if e["dir"] == "u" else 1.0) * (1 - 0.4 * mute), 0.05, 1.25)
            pl = _pluck_pulse(max(8, int(L * 0.5)), br, rng) * v
            P = max(1, int(L * rng.uniform(*pos)))
            pl = np.concatenate([pl, np.zeros(P)]) - np.concatenate([np.zeros(P), pl])
            j = min(n, i + len(pl))
            exc[i:j] += pl[:j - i]
        mc = uniform_filter1d(mc, int(0.003 * SR))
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
        outs.append(out)
    bot, top = outs
    yb = _body(bot, modes); yt = _body(top, modes)
    sn = _stroke_noise(n, events, rng, stroke * (np.abs(yt).max() + np.abs(yb).max()) * 0.5)
    st = np.stack([yb * 0.95 + yt * 0.6 + sn * 0.8, yb * 0.6 + yt * 0.95 + sn * 0.9], 1)
    return st


# =========================================================================== kobyz
def _kobyz_formant(f):
    """skin-covered bowl + open upper shell: a hollow, nasal response (gain, linear, per frequency)"""
    g = 0.25
    for fc, bw, a in ((480, 220, 1.0), (1150, 420, 0.65), (2450, 700, 0.45), (3600, 900, 0.18)):
        g = g + a / (1 + ((f - fc) / (bw / 2)) ** 2)
    g = g * (1 / (1 + (f / 5200) ** 4))           # no air above ~5 kHz: no edge, no grit
    g = g * (f / (f + 140.0))                     # small bowl: little real bass
    return g


def kobyz(notes, total, vel=1.0, seed=0, vib_cents=22, vib_rate=5.0, drone=None, whistle=1.0):
    """notes: list of (t, dur, midi, v, opts) with opts a dict:
         scoop (cents, default -70), glide (s: slide from the previous note, 0 = none), flip (0..1: the
         overtone 'whistle' -- energy pushed up to harmonics 2-4 for this note), accent (0..1: bow attack)
    Returns stereo; one continuous bow line (overlapping/adjacent notes are legato)."""
    rng = np.random.default_rng(seed)
    n = int((total + 1.0) * SR)
    tt = np.arange(n) / SR
    cents = np.zeros(n)
    base = np.full(n, float(notes[0][2]))
    amp = np.zeros(n)
    flip = np.zeros(n)
    acc = np.zeros(n)
    notes = sorted(notes, key=lambda q: q[0])
    prev = notes[0][2]
    for (t, d, m, v, o) in notes:
        a = int(t * SR); b = min(n, int((t + d) * SR))
        if a >= n:
            continue
        gl = o.get("glide", 0.0)
        if gl > 0:
            k = int(gl * SR)
            seg = prev + (m - prev) * (0.5 - 0.5 * np.cos(np.pi * np.clip(np.arange(k) / k, 0, 1)))
            base[a:a + k] = seg[:len(base[a:a + k])]
            base[a + k:] = m
        else:
            base[a:] = m
        sc = o.get("scoop", -70.0)
        if sc:
            k = int(0.11 * SR)
            cents[a:a + k] += (sc * np.exp(-np.arange(k) / (0.035 * SR)))[:len(cents[a:a + k])]
        L = b - a
        att = int((0.035 if o.get("accent", 0) > 0.5 else 0.07) * SR)
        rel = int(0.09 * SR)
        e = np.ones(L + rel)
        e[:att] = np.sin(np.linspace(0, np.pi / 2, att)) ** 2
        e[L:] *= np.cos(np.linspace(0, np.pi / 2, rel)) ** 2
        # bow: a slow swell through the note, slightly fading at the end of the stroke
        sw = 0.85 + 0.15 * np.sin(np.linspace(0, np.pi, L + rel))
        e *= sw * v
        j = min(n, a + len(e))
        amp[a:j] = np.maximum(amp[a:j], e[:j - a])
        f = o.get("flip", 0.0)
        if f:
            flip[a:j] = np.maximum(flip[a:j], f * np.minimum(1, np.arange(j - a) / (0.12 * SR)))
        ac = o.get("accent", 0.0)
        if ac:
            k = int(0.08 * SR)
            acc[a:a + k] = np.maximum(acc[a:a + k], (ac * np.exp(-np.arange(k) / (0.025 * SR)))[:len(acc[a:a + k])])
        prev = m
    # vibrato: delayed onset per note via amplitude-independent slow LFO with drifting rate
    rate = vib_rate * (1 + 0.08 * np.sin(2 * np.pi * 0.23 * tt + rng.uniform(0, 6)))
    vib = np.sin(2 * np.pi * np.cumsum(rate) / SR)
    # vibrato grows inside each held note
    grow = uniform_filter1d((amp > 0.02).astype(float), int(0.4 * SR))
    cents = cents + vib * vib_cents * np.clip(grow * 1.4 - 0.4, 0, 1)
    cents += uniform_filter1d(rng.standard_normal(n), int(0.05 * SR)) * 25   # the hand in the air: never quite still
    midi = base + cents / 100
    f0 = mtof(midi)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    y = np.zeros(n)
    fmed = float(np.median(f0[amp > 0.02])) if np.any(amp > 0.02) else 300.0
    nh = int(min(40, 5500 / max(80.0, fmed * 0.9)))
    for k in range(1, nh + 1):
        fk = f0 * k
        g = _kobyz_formant(fk) * k ** -0.85
        # overtone 'whistle': harmonics 2-4 rise, fundamental drops (the bow presses lighter near the bridge)
        if k == 1:
            g = g * (1 - 0.6 * flip)
        elif 2 <= k <= 4:
            g = g * (1 + 1.6 * flip * (1.0 if k == 3 else 0.6))
        # accent: a brighter bow bite in the first ~30 ms, harmonics 5-12
        if 5 <= k <= 12:
            g = g * (1 + 1.2 * acc)
        # bow-pressure shimmer: each harmonic breathes on its own (slow, smooth: never noisy)
        sh = 1 + 0.22 * uniform_filter1d(rng.standard_normal(n), int(0.09 * SR)) * 3.0 * min(1.0, k / 6) * whistle
        g = g * np.clip(sh, 0.3, 1.8)
        g = np.where(fk < 6500, g, 0.0)
        y += np.sin(k * ph + rng.uniform(0, 2 * np.pi)) * g
    # soft bow hair: breath noise riding the harmonic stack (very low, low-passed: air, not grit)
    bn = lp(hp(rng.standard_normal(n), 400), 2600) * 0.02
    y = y * amp + bn * amp
    if drone is not None:
        # the second string: an open drone, very quiet, only while bowing
        dph = 2 * np.pi * mtof(drone) * tt
        dr = sum(np.sin(k * dph) * _kobyz_formant(mtof(drone) * k) * k ** -1.1 for k in range(1, 14))
        y += dr * uniform_filter1d(amp, int(0.15 * SR)) * 0.18
    y = hp(y, 110)
    y = peq(y, 300, -2.0, 1.0)
    y = y / (np.abs(y).max() + 1e-9) * 0.7 * vel
    # a small, close stereo image (the bow moves): tiny decorrelation
    R = np.roll(y, int(0.0006 * SR))
    return np.stack([y, R * 0.97], 1)


# =========================================================================== dauylpaz (kettle drum)
_DAU = {}


def dauylpaz(vel=1.0, f0=118.0, stick=1.0, length=0.9, seed=0, edge=0.0):
    """a stick stroke on a leather head stretched over a cauldron-shaped bowl.
    edge > 0: struck nearer the rim (fewer low modes, more ring and crack)."""
    key = (round(vel, 2), round(f0, 1), round(stick, 2), round(edge, 2), seed % 4)
    if key in _DAU:
        return _DAU[key]
    r = np.random.default_rng(seed + 31)
    n = int(length * SR)
    t = np.arange(n) / SR
    drop = 1 + 0.07 * np.exp(-t / 0.035) * (0.6 + 0.4 * vel)
    y = np.zeros(n)
    # kettle-drum (air-loaded membrane) mode ratios and decays
    for ratio, dec, a in ((1.0, 0.42, 1.0), (1.50, 0.30, 0.55 + 0.4 * edge), (1.98, 0.22, 0.40 + 0.4 * edge),
                          (2.44, 0.16, 0.28 + 0.3 * edge), (2.94, 0.12, 0.18 + 0.2 * edge), (3.42, 0.09, 0.1)):
        y += np.sin(2 * np.pi * np.cumsum(f0 * ratio * drop) / SR + r.uniform(0, 6)) * np.exp(-t / dec) * a
    thump = lp(r.standard_normal(n), 220) * np.exp(-t / 0.03) * (1.2 - edge)
    y = y * (1 - np.exp(-t / 0.0015)) + thump
    click = bp(r.standard_normal(n), 2600, 0.9) * np.exp(-t / 0.004) * 0.9 * stick
    y = y + click
    y = np.tanh(y * 1.4) / np.tanh(1.4)                 # leather: a little compression of the strike
    y = peq(y, 300, -2.0, 1.0)
    y = y / (np.abs(y).max() + 1e-9) * vel
    _DAU[key] = y
    return y


# =========================================================================== shankobyz (jaw harp)
@njit(cache=True)
def _svf_bp(x, fc, q):
    n = len(x)
    y = np.zeros(n)
    lo = 0.0; bd = 0.0
    for i in range(n):
        f = 2.0 * np.sin(np.pi * min(fc[i], 12000.0) / 48000.0)
        hi = x[i] - lo - bd / q
        bd = bd + f * hi
        lo = lo + f * bd
        y[i] = bd
    return y


def shankobyz(plucks, total, f0_midi=38, vel=1.0, seed=0):
    """plucks: list of (t, harmonic, v[, glide_to_harmonic]) -- each pluck re-excites the lamella; the mouth
    (a resonant band-pass) picks one harmonic of the fixed low drone, optionally gliding to another."""
    r = np.random.default_rng(seed)
    n = int((total + 1.0) * SR)
    f0 = mtof(f0_midi)
    tt = np.arange(n) / SR
    ph = (f0 * tt) % 1.0
    # lamella waveform: an asymmetric 'flap' -- a sharp pulse per cycle: every harmonic present
    w = np.exp(-ph / 0.06) - 0.06 / 1.0
    w = w - w.mean()
    env = np.zeros(n)
    hc = np.full(n, 4.0)
    plucks = sorted(plucks, key=lambda q: q[0])
    for p in plucks:
        t, h, v = p[0], p[1], p[2]
        a = int(t * SR)
        if a >= n:
            continue
        L = n - a
        e = np.exp(-np.arange(L) / (0.32 * SR)) * np.minimum(1, np.arange(L) / (0.002 * SR)) * v
        env[a:] = np.maximum(env[a:] * 0.6, e)
        h2 = p[3] if len(p) > 3 else h
        k = int(0.18 * SR)
        seg = h + (h2 - h) * np.clip(np.arange(min(L, n - a)) / k, 0, 1)
        hc[a:a + len(seg)] = seg
    hc = uniform_filter1d(hc, int(0.012 * SR))
    src = w * env
    # the mouth: a sharp resonance on the chosen harmonic (twice, for a steeper skirt) -- the 'singing' tone
    mouth = _svf_bp(_svf_bp(src, hc * f0, 14.0), hc * f0, 14.0)
    mouth = mouth / (np.abs(mouth).max() + 1e-9)
    body = lp(src, 500)
    body = body / (np.abs(body).max() + 1e-9)
    y = mouth * 1.0 + body * 0.3
    y = hp(y, 60)
    y = lp(y, 5000)
    y = y / (np.abs(y).max() + 1e-9) * 0.6 * vel
    return np.stack([y, np.roll(y, int(0.0004 * SR))], 1)


# =========================================================================== atmosphere
def wind(dur, vel=1.0, seed=0, gust_hz=0.11):
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = pink(n)
    g = 0.55 + 0.45 * np.sin(2 * np.pi * gust_hz * t + r.uniform(0, 6)) * np.sin(2 * np.pi * gust_hz * 0.43 * t + 1)
    fc = 420 + 380 * (0.5 + 0.5 * np.sin(2 * np.pi * gust_hz * 0.8 * t + r.uniform(0, 6)))
    y = D.tv_lp(x, fc * 2.2, 0.9) - D.tv_lp(x, fc * 0.6, 0.7)
    y = lp(y, 2400) * g
    st = np.stack([y, np.roll(y, int(0.017 * SR)) * 0.95], 1)
    return st / (np.sqrt(np.mean(st ** 2)) + 1e-9) * 0.05 * vel


def boom(vel=1.0, length=1.6, seed=0):
    r = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 34 + 28 * np.exp(-t / 0.12)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45) * (1 - np.exp(-t / 0.004))
    y += lp(r.standard_normal(n), 300) * np.exp(-t / 0.05) * 0.5
    y = np.tanh(y * 1.3)
    y = lp(y, 700)
    return D.pan(y, 0.0) / (np.abs(y).max() + 1e-9) * vel
