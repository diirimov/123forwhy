#!/usr/bin/env python3
"""PTSD V4 sound design: FILM_MIX_NOSFX.wav (+ the V3 muffle 10.55-11.35 s) + a new synthesised SFX stem.

  python3 tools/pv4_sfx.py            # run in film_v4/ -> FILM_MIX_V4.wav, SFX_V4_STEM.wav, SFX_V4_report.json

Rules kept (CLAUDE.md 0, 4, 5, 9): the approved soundtrack is locked; nothing here is a voice, a breath or a
laugh; nothing grinds; every effect is numpy noise/sine, high-passed at 90 Hz, short and quiet.
  FILM_MIX_V4 = muffle( NOSFX - extra 2.5 dB music dip for 147 ms at the pop ) + SFX stem
so FILM_MIX_V4 - stem is sample-identical to FILM_MIX_NOSFX outside 0-4.9 s (narration window) and 10.55-11.35 s
(the V3 "muffled hearing" crossfade, reproduced from tools/pv3_muffle.py). Asserted below on the written files.
Deterministic: every cue has its own fixed numpy seed. Inputs are only read.
"""
import json, os, subprocess, sys, numpy as np, soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
P = lambda f: os.path.join(ROOT, f)
MUSIC = P('../music/full_v3/PTSD_V3_FINAL.wav')
SR = 48000
db = lambda x: 10 ** (x / 20.0)
dB = lambda x: 20 * np.log10(np.maximum(np.abs(x), 1e-12))
T_POP = 1.8462
BEAT = 60 / 130.0

# ---------------------------------------------------------------- helpers
def sos(kind, f, order=2): return signal.butter(order, f, kind, fs=SR, output='sos')
def bp(x, lo, hi, order=2): return signal.sosfilt(sos('bp', [lo, hi], order), x, axis=0)
def lp(x, f, order=2): return signal.sosfilt(sos('low', f, order), x, axis=0)
def hp(x, f, order=2): return signal.sosfilt(sos('high', f, order), x, axis=0)
def tt(dur): return np.arange(int(round(dur * SR))) / SR
def ad(t, a, tau): return np.minimum(1, t / a) * np.exp(-np.maximum(t - a, 0) / tau)       # attack / exp decay
def fade_out(x, dur):
    n = int(dur * SR); x = x.copy(); x[-n:] *= (0.5 + 0.5 * np.cos(np.pi * np.arange(n) / n))[(...,) + (None,) * (x.ndim - 1)]
    return x
def stereo(x, pan=0.0):                                    # pan -1..1, constant-ish power, gentle (max 2.5 dB)
    return np.stack([x * (1 - 0.25 * max(pan, 0)), x * (1 + 0.25 * min(pan, 0))], 1)

_KB1 = [1.53512485958697, -2.69169618940638, 1.19839281085285]; _KA1 = [1, -1.69065929318241, 0.73248077421585]
_KB2 = [1, -2, 1]; _KA2 = [1, -1.99004745483398, 0.99007225036621]
def kpow(x): k = signal.lfilter(_KB2, _KA2, signal.lfilter(_KB1, _KA1, x, axis=0), axis=0); return (k ** 2).sum(1)
def momentary(x, win=0.4):                                 # BS.1770 momentary loudness curve (LUFS), sliding 400 ms
    p = kpow(np.concatenate([x, np.zeros((int(win * SR), x.shape[1]))])); w = int(win * SR)
    c = np.concatenate([[0], np.cumsum(p)]); return -0.691 + 10 * np.log10(np.maximum((c[w:] - c[:-w]) / w, 1e-14))
def true_peak(x): return float(dB(signal.resample_poly(x, 4, 1, axis=0)).max())
def integrated(x):
    import pyloudnorm as pyln
    return float(pyln.Meter(SR).integrated_loudness(x))

def grains(rng, dur, rate_fn, tau_rng, band, amp_fn, lpf=None, pan_w=0.8):
    """Sparse seeded noise grains (debris, crackle, paper): Poisson times with rate_fn(t)/s, each a tiny band-passed burst."""
    n = int(dur * SR); out = np.zeros((n, 2)); t = 0.0
    rmax = max(rate_fn(u) for u in np.linspace(0, dur, 200))
    while True:
        t += rng.exponential(1 / rmax)
        if t >= dur - 0.03: break
        keep = rng.random() < rate_fn(t) / rmax; tau = rng.uniform(*tau_rng); a = amp_fn(t) * rng.lognormal(0, 0.45)
        pan = rng.uniform(-pan_w, pan_w)                    # all draws happen for every candidate: stable sequence
        m = int(min(8 * tau + 0.002, 0.03) * SR); g = rng.standard_normal(m)
        if not keep: continue
        tg = np.arange(m) / SR; g = g * ad(tg, 0.0004, tau); i = int(t * SR)
        out[i:i + m] += stereo(g * a, pan)[:n - i]
    out = bp(out, band[0], band[1])
    return lp(out, lpf, 4) if lpf else out

# ---------------------------------------------------------------- the cues (mono or stereo arrays, unscaled)
def cue_pop():
    """Balloon pop: N-wave crack (< 2 ms) + 1.2-7.5 kHz noise crack (tau 2.5 ms) + 350-4200 Hz body (tau 15 ms)
    + 210->150 Hz skin thump (tau 20 ms). 120 ms window, faded to zero: dry, no tail, no resonator."""
    rng = np.random.default_rng(4101); t = tt(0.12)
    s = 0.00018; c = 0.0006; nwave = -(t - c) / s * np.exp(-0.5 * ((t - c) / s) ** 2)
    crack = bp(rng.standard_normal(len(t)) * ad(t, 0.0002, 0.0025), 1200, 7500)
    body = bp(rng.standard_normal(len(t)) * ad(t, 0.0008, 0.015), 350, 4200)
    thump = np.sin(2 * np.pi * (210 * t - 300 * t * t)) * ad(t, 0.002, 0.020)
    nz = lambda v: v / np.abs(v).max()
    p = 0.5 * nz(nwave) + 1.0 * nz(crack) + 1.1 * nz(body) + 0.45 * nz(thump)
    p = lp(p, 9000, 4)                                      # nothing harsh above 10 kHz
    return stereo(fade_out(p, 0.03), 0.6)                   # the balloon is screen right (as in V3)

def cue_flutter():
    """Rubber scraps: five tiny soft flaps (600-2600 Hz, 16-22 ms each), irregular, dying away over 0.28 s."""
    rng = np.random.default_rng(4102); n = int(0.32 * SR); out = np.zeros(n)
    for k, (t0, a) in enumerate(zip([0.0, 0.052, 0.098, 0.165, 0.24], [1, 0.8, 0.6, 0.42, 0.28])):
        m = int(0.05 * SR); tg = np.arange(m) / SR
        g = rng.standard_normal(m) * ad(tg, 0.003, 0.005 + 0.001 * k); i = int(t0 * SR); out[i:i + m] += (a * g)[:n - i]
    return stereo(lp(bp(out, 600, 2600), 3500, 2), 0.6)

def cue_far_boom():
    """Distant boom: low-passed (180 Hz) noise bloom + a 100->85 Hz sine, slow 40 ms attack: far away, no click."""
    rng = np.random.default_rng(4103); t = tt(1.3)
    x = lp(rng.standard_normal(len(t)), 180, 4) * ad(t, 0.04, 0.30) * 3 + 0.8 * np.sin(2 * np.pi * (100 * t - 6 * t * t)) * ad(t, 0.04, 0.25)
    return stereo(fade_out(x, 0.3))

def cue_blast():
    """Blast: deep soft thump (135->92 Hz, 8 ms attack, tau 0.14) + low-passed dust bloom (350 Hz, tau 0.22). No crack."""
    rng = np.random.default_rng(4104); t = tt(1.0)
    th = np.sin(2 * np.pi * (135 * t - 45 * t * t + 15 * t ** 3)) * ad(t, 0.008, 0.14)
    bl = lp(rng.standard_normal(len(t)), 350, 4) * ad(t, 0.03, 0.22) * 2.2
    return stereo(fade_out(th + 0.6 * bl, 0.25))

HITS = [9.5769, 9.9231, 10.1538, 10.5]
def cue_debris():
    """Dusty debris patter 9.30-10.50: sparse 700-3200 Hz grains, density and level decaying; dips 6 dB around the
    music's own accent hits so it supports them instead of smearing them."""
    rng = np.random.default_rng(4105); T0 = 9.30; dur = 1.20
    def near(t): return min(abs(T0 + t - h) for h in HITS) < 0.035
    x = grains(rng, dur, lambda t: 46 * np.exp(-t / 0.55) + 5, (0.002, 0.007), (700, 3200),
               lambda t: np.exp(-t / 0.50) * (0.5 if near(t) else 1.0), lpf=4500)
    return fade_out(x, 0.12)

def cue_thud():
    """Body/cloth thud: 120->95 Hz soft thump (tau 45 ms) + 150-900 Hz cloth burst (tau 50 ms)."""
    rng = np.random.default_rng(4106); t = tt(0.4)
    x = np.sin(2 * np.pi * (120 * t - 30 * t * t)) * ad(t, 0.005, 0.045) + 0.9 * bp(rng.standard_normal(len(t)) * ad(t, 0.006, 0.05), 150, 900)
    return stereo(fade_out(x, 0.1))

def cue_snap():
    """Chocolate snap: 1.2 ms click (1.8-6.5 kHz) + a 1.1 kHz tick damped in 4 ms. 30 ms window, dry."""
    rng = np.random.default_rng(4107); t = tt(0.03)
    x = bp(rng.standard_normal(len(t)) * ad(t, 0.0002, 0.0012), 1800, 6500)
    x = x / np.abs(x).max() + 0.55 * np.sin(2 * np.pi * 1100 * t) * ad(t, 0.0003, 0.004)
    return stereo(fade_out(lp(x, 8000, 4), 0.01))

def cue_whoosh():
    """Candle flames: soft 150-800 Hz air swell (rise 90 ms, tau 0.22) with a decaying 11 Hz flutter. No hiss."""
    rng = np.random.default_rng(4108); t = tt(0.9)
    e = ad(t, 0.09, 0.22) * (1 - 0.4 * np.exp(-t / 0.4) * (0.5 - 0.5 * np.cos(2 * np.pi * 11 * t)))
    L = bp(rng.standard_normal(len(t)), 150, 800) * e; R = bp(rng.standard_normal(len(t)), 150, 800) * e
    return fade_out(np.stack([0.75 * L + 0.25 * R, 0.25 * L + 0.75 * R], 1), 0.2)

def cue_crackle(seed, dur):
    """Distant fire: low-passed (2.2 kHz) crackle grains ~26/s over a faint 120-450 Hz flame rumble. No continuous
    noise above 1 kHz (no hiss). 80 ms fades."""
    rng = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    g = grains(rng, dur, lambda u: 26, (0.0015, 0.005), (300, 2200), lambda u: 1.0, lpf=2200, pan_w=0.6)
    am = 0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * t + 1.0)
    r = bp(rng.standard_normal(n), 120, 450) * am * 0.05
    x = g / np.abs(g).max() + np.stack([r, r], 1)
    w = np.minimum(1, np.minimum(t, dur - t) / 0.08); w = 0.5 - 0.5 * np.cos(np.pi * np.clip(w, 0, 1))
    return x * w[:, None]

def cue_touch():
    """Small hand on his fist: 250-1800 Hz cloth brush (20 ms attack, tau 70 ms) + a very soft 150 Hz pad."""
    rng = np.random.default_rng(4111); t = tt(0.4)
    x = bp(rng.standard_normal(len(t)) * ad(t, 0.02, 0.07), 250, 1800) + 0.9 * np.sin(2 * np.pi * 150 * t) * ad(t, 0.006, 0.025)
    return stereo(fade_out(x, 0.1))

def cue_rustle():
    """Paper crown 57.6-58.4: three gestures of paper crinkle grains (1.2-6.5 kHz, 0.6-2.5 ms) over a faint
    800-4000 Hz paper friction; low-passed at 7 kHz."""
    rng = np.random.default_rng(4112); dur = 0.8; n = int(dur * SR); t = np.arange(n) / SR
    gest = lambda u: sum(a * np.exp(-0.5 * ((u - c) / w) ** 2) for c, w, a in [(0.10, 0.06, 1.0), (0.36, 0.07, 0.75), (0.62, 0.06, 0.55)])
    g = grains(rng, dur, lambda u: 6 + 120 * gest(u), (0.0006, 0.0025), (1200, 6500), lambda u: 0.25 + gest(u), lpf=7000, pan_w=0.4)
    f = bp(rng.standard_normal(n), 800, 4000) * gest(t) * 0.035
    return fade_out(g / np.abs(g).max() + np.stack([f, f], 1), 0.08)

def cue_ribbon():
    """Ribbon pulled round his wrist 61.3-62.2: broad 450-2600 Hz friction (no resonance = no squeak), slow swell,
    fibre texture from a 30 Hz random amplitude wobble."""
    rng = np.random.default_rng(4113); dur = 0.9; n = int(dur * SR); t = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(t / dur, 0, 1) ** 0.75) ** 1.6
    wob = lp(rng.standard_normal(n), 30, 2); wob = 1 + 0.35 * wob / np.abs(wob).max()
    x = bp(rng.standard_normal(n), 450, 2600) * e * wob
    return stereo(lp(x, 3500, 2), -0.2)

# name, start, builder, level rule, why.  Level rule: ('peak', dBFS) or ('under', LU under the local music momentary
# loudness, peak cap dBFS).  'under' sets the cue's own maximum momentary loudness.
CUES = [
 ('balloon pop',          T_POP,   cue_pop,      ('peak', -6.0),        'the balloon bursts on bar 2: the trigger'),
 ('rubber-scrap flutter', 1.905,   cue_flutter,  ('under', 17, -26),    'the torn balloon falls (kept under the narration)'),
 ('distant low boom',     4.615,   cue_far_boom, ('under', 13, -22),    'far-off war under the cut to the street'),
 ('chocolate snap',       6.461,   cue_snap,     ('peak', -23.0),       'the friends snap the chocolate bar'),
 ('blast thump + bloom',  9.2308,  cue_blast,    ('under', 8, -13),     'the explosion: weight under the music\'s accent 1'),
 ('debris patter',        9.30,    cue_debris,   ('under', 17, -16),    'dust and grit raining down until hit 5'),
 ('body/cloth thud',      10.65,   cue_thud,     ('under', 13, -20),    'he lands (inside the muffled window)'),
 ('candle-flame whoosh',  25.846,  cue_whoosh,   ('under', 18, -18),    'cut to the cake candles'),
 ('fire crackle A',       26.77,   lambda: cue_crackle(4109, 0.92), ('under', 20, -15), 'flames match-cut to distant fires'),
 ('fire crackle B',       31.85,   lambda: cue_crackle(4110, 0.45), ('under', 20, -15), 'his face lit by firelight in the intercut'),
 ('cloth/hand touch',     44.50,   cue_touch,    ('under', 17, -18),    'her hand lands on his fist'),
 ('cheek touch',          50.36,   cue_touch,    ('under', 19, -20),    'her hand settles on his cheek'),
 ('paper-crown lift',     56.85,   cue_rustle,   ('under', 19, -15),    'she grips the crown and lifts it off her hair'),
 ('paper-crown set',      57.72,   cue_rustle,   ('under', 20, -16),    'she sets it on his head and nudges it straight'),
 ('shirt clutch',         59.52,   cue_touch,    ('under', 19, -20),    'her hand lands on his chest and gathers the shirt'),
 ('ribbon/fabric pull',   61.30,   cue_ribbon,   ('under', 18, -18),    'the red ribbon tied round his wrist'),
]
# Deliberately NOT built: party room tone, any breath/exhale, heartbeat, laughter, chimes, and the optional felt-mallet
# double thump 15.2-21.0 (the kick/tapan/bass already fill 60-200 Hz there at about -14 LUFS; it would only add mud).

def muffle(x, T0=10.55, TD=10.66, TO=11.08, T1=11.35):      # identical maths to tools/pv3_muffle.py
    lpx = signal.sosfiltfilt(signal.butter(2, 380, 'low', fs=SR, output='sos'), x, axis=0) * 10 ** (-3 / 20)
    t = np.arange(len(x)) / SR; w = np.zeros_like(t)
    a = (t >= T0) & (t < TD); w[a] = np.sin(0.5 * np.pi * (t[a] - T0) / (TD - T0)) ** 2
    w[(t >= TD) & (t < TO)] = 1
    b = (t >= TO) & (t < T1); w[b] = np.cos(0.5 * np.pi * (t[b] - TO) / (T1 - TO)) ** 2
    return x * (1 - w[:, None]) + lpx * w[:, None]

def band_db(x, lo, hi):
    f, pxx = signal.periodogram(x.mean(1) if x.ndim > 1 else x, SR); m = (f >= lo) & (f < hi)
    return 10 * np.log10(pxx[m].sum() / pxx.sum() + 1e-20)

def describe(x):
    """Objective shape of a cue: length to -20/-40 dB (smoothed 2 ms envelope), crest, centroid, band shares."""
    m = np.abs(x).max(1); k = int(0.002 * SR); env = np.sqrt(signal.convolve(m ** 2, np.ones(k) / k, 'same'))
    ip = int(env.argmax()); e = dB(env / env.max())
    def last_above(th): a = np.nonzero(e > th)[0]; return round((a[-1] - ip) / SR * 1000, 1)
    mono = x.mean(1); f, pxx = signal.periodogram(mono, SR)
    return dict(dur_ms=round(len(x) / SR * 1000), attack_ms=round(ip / SR * 1000, 2), to_m20dB_ms=last_above(-20), to_m40dB_ms=last_above(-40),
                crest_dB=round(float(dB(np.abs(x).max()) - dB(np.sqrt((x ** 2).mean()))), 1),
                centroid_Hz=int((f * pxx).sum() / pxx.sum()), below_90Hz_dB=round(band_db(x, 0, 90), 1),
                b90_500_dB=round(band_db(x, 90, 500), 1), b500_4k_dB=round(band_db(x, 500, 4000), 1),
                b4k_10k_dB=round(band_db(x, 4000, 10000), 1), above_10k_dB=round(band_db(x, 10000, 24000), 1))

def ffmpeg_ebur(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr.split('Summary:')[-1]
    g = lambda key: float(r.split(key)[1].split()[0])
    return dict(I=g('I:'), LRA=g('LRA:'), TP=g('Peak:'))

def main():
    nos, sr = sf.read(P('FILM_MIX_NOSFX.wav'), always_2d=True); assert sr == SR
    mus, sr2 = sf.read(MUSIC, always_2d=True); assert sr2 == SR and len(mus) == len(nos)
    old, _ = sf.read(P('FILM_MIX.wav'), always_2d=True); info = sf.info(P('FILM_MIX.wav'))
    N = len(nos); t = np.arange(N) / SR
    rep = dict(seed='per cue 4101-4113', cues=[])

    # --- narration under the pop (voice only = NOSFX - ducked music; the duck is flat -6 dB from 0.12 to 4.487 s)
    DK = db(-6.0); voice = nos - mus * DK
    chk = slice(int(2.55 * SR), int(2.78 * SR))             # a pause between words: the residual must vanish
    assert np.abs(voice[chk]).max() < 2e-4, 'duck reconstruction is off'
    fr = int(0.025 * SR); vl = []
    for a in np.arange(1.70, 2.05, 0.025):
        i = int(round(a * SR)); vl.append((round(float(a), 3), round(float(dB(np.sqrt((voice[i:i + fr, 0] ** 2).mean()))), 1)))
    rep['voice_rms_25ms_dBFS'] = vl

    # --- the only music change: 2.5 dB more dip for 147 ms at the pop (inside the narration window)
    A, H, R = 0.012, 0.090, 0.045; g = np.ones(N); u = t - (T_POP - A)
    m = (u >= 0) & (u < A); g[m] = 1 - (1 - db(-2.5)) * (0.5 - 0.5 * np.cos(np.pi * u[m] / A))
    g[(u >= A) & (u < A + H)] = db(-2.5)
    m = (u >= A + H) & (u < A + H + R); g[m] = db(-2.5) + (1 - db(-2.5)) * (0.5 - 0.5 * np.cos(np.pi * (u[m] - A - H) / R))
    base = nos - mus * DK * (1 - g)[:, None]
    rep['pop_music_dip'] = dict(dB=-2.5, start=round(T_POP - A, 4), end=round(T_POP + H + R, 4), total_ms=round((A + H + R) * 1000))
    base = muffle(base)
    i0, i1 = int(10.55 * SR), int(np.ceil(11.35 * SR))
    assert np.abs(muffle(nos)[i0:i1] - old[i0:i1]).max() < 2e-7, 'muffle differs from the V3 mix'

    # --- build and level the stem
    mom_base = momentary(base); stem = np.zeros((N, 2)); parts = {}
    for name, t0, fn, rule, why in CUES:
        x = fn(); x = x if x.ndim == 2 else stereo(x)
        x = hp(np.concatenate([x, np.zeros((int(0.05 * SR), 2))]), 90)          # house rule: SFX high-passed at 90 Hz
        x = fade_out(x, 0.04); i = int(round(t0 * SR)); dur = len(x) / SR
        mloc = float(mom_base[max(0, i - int(0.2 * SR)):i + max(1, len(x) - int(0.2 * SR))].mean())   # music around the cue
        if rule[0] == 'peak': x = x / np.abs(x).max() * db(rule[1])
        else:
            x = x * db((mloc - rule[1]) - momentary(x).max())
            if dB(np.abs(x).max()) > rule[2]: x = x * db(rule[2] - dB(np.abs(x).max()))
        parts[name] = (i, x, mloc, why, t0)
    def assemble():
        s = np.zeros((N, 2))
        for i, x, *_ in parts.values(): s[i:i + len(x)] += x[:N - i]
        return s
    # true-peak guard: if a cue lands on a music peak, pull that cue down in 1 dB steps (never touch the music)
    for _ in range(40):
        stem = assemble(); mix = base + stem; up = np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max(1)
        if dB(up.max()) <= -1.25: break
        tp_t = up.argmax() / 4 / SR; hit = [k for k, (i, x, *_r) in parts.items() if i / SR <= tp_t <= (i + len(x)) / SR]
        assert hit, f'the base mix itself peaks at {tp_t:.3f} s: {dB(up.max()):.2f} dBTP'
        for k in hit: i, x, *r = parts[k]; parts[k] = (i, x * db(-1.0), *r); print('true-peak guard: -1 dB on', k, 'at', round(tp_t, 3))
    stem = assemble(); mix = base + stem

    # --- write, then verify the written files
    sf.write(P('SFX_V4_STEM.wav'), stem, SR, subtype='PCM_24'); sf.write(P('FILM_MIX_V4.wav'), mix, SR, subtype='PCM_24')
    mixw, _ = sf.read(P('FILM_MIX_V4.wav'), always_2d=True); stemw, _ = sf.read(P('SFX_V4_STEM.wav'), always_2d=True)
    i2 = sf.info(P('FILM_MIX_V4.wav'))
    assert (i2.samplerate, i2.channels, i2.subtype, i2.frames) == (info.samplerate, info.channels, info.subtype, info.frames) == (48000, 2, 'PCM_24', N)
    d = np.abs(mixw - stemw - nos).max(1); out = (t >= 4.9) & ~((t >= 10.55) & (t <= 11.35))
    rep['music_identity_max_abs_diff_outside_windows'] = float(d[out].max()); assert d[out].max() < 1e-4
    rep['max_diff_inside_0_4.9'] = float(d[t < 4.9].max()); rep['max_diff_inside_muffle'] = float(d[(t >= 10.55) & (t <= 11.35)].max())
    dd = np.abs(mixw - stemw - nos).max(1); ch = np.nonzero(dd[: int(4.9 * SR)] > 1e-6)[0]
    rep['music_changed_span_in_narration_window_s'] = [round(ch[0] / SR, 4), round(ch[-1] / SR, 4)]

    L_old, L_new, L_nos = integrated(old), integrated(mixw), integrated(nos)
    tp_old, tp_new = true_peak(old), true_peak(mixw)
    nopb = stemw.copy()
    for k in ('balloon pop', 'blast thump + bloom'): i, x, *_ = parts[k]; nopb[i:i + len(x)] -= x
    L_stem, L_stem_nopb = integrated(stemw), integrated(nopb)
    rep.update(mix_lufs_v3=round(L_old, 2), mix_lufs_v4=round(L_new, 2), nosfx_lufs=round(L_nos, 2), true_peak_v3=round(tp_old, 2),
               true_peak_v4=round(tp_new, 2), stem_lufs=round(L_stem, 2), stem_lufs_without_pop_and_blast=round(L_stem_nopb, 2),
               stem_peak_dBFS=round(float(dB(np.abs(stemw).max())), 2), stem_below_90Hz_dB=round(band_db(stemw, 0, 90), 1),
               stem_above_10k_dB=round(band_db(stemw, 10000, 24000), 1),
               ffmpeg_v3=ffmpeg_ebur(P('FILM_MIX.wav')), ffmpeg_v4=ffmpeg_ebur(P('FILM_MIX_V4.wav')))
    assert abs(L_new - L_old) <= 0.3, (L_new, L_old)
    assert tp_new <= -1.2 and rep['ffmpeg_v4']['TP'] <= -1.2, tp_new
    assert L_stem_nopb <= L_nos - 12, L_stem_nopb

    mom_mix = momentary(mixw)
    for name, (i, x, mloc, why, t0) in parts.items():
        ms = float(momentary(x).max()); seg = slice(i, i + len(x))
        rep['cues'].append(dict(name=name, t=t0, end=round(t0 + len(x) / SR, 3), peak_dBFS=round(float(dB(np.abs(x).max())), 1),
                                mom_LUFS=round(ms, 1), music_mom_LUFS=round(mloc, 1), under_music_LU=round(mloc - ms, 1),
                                mix_tp_local=round(true_peak(mixw[max(0, i - 480):i + len(x) + 480]), 2),
                                mix_mom_rise_LU=round(float((mom_mix[seg] - mom_base[seg]).max()), 2), why=why, **describe(x)))

    # --- the pop against the old pop and against the voice
    ip, xp = parts['balloon pop'][:2]
    exec_old = {}                                           # rebuild the V3 pop exactly as tools/pt_sfx.py does (for comparison only)
    rng = np.random.default_rng(7); n = int(0.22 * SR); to = np.arange(n) / SR
    no = signal.sosfilt(signal.butter(2, [500, 3800], 'bp', fs=SR, output='sos'), rng.standard_normal(n) * np.exp(-to / 0.012))
    po = 0.8 * no / np.abs(no).max() + 0.6 * np.sin(2 * np.pi * (150 * to - 180 * to * to)) * np.exp(-to / 0.045); po *= np.minimum(1, to / 0.0015)
    po = po / np.abs(po).max() * db(-15); po = np.stack([po * 0.85, po], 1)
    assert np.abs(nos[ip:ip + n] + po - old[ip:ip + n]).max() < 2e-7, 'V3 pop reconstruction'
    e5 = lambda v, a, b: float(10 * np.log10((v[int(a * SR):int(b * SR)] ** 2).sum() + 1e-20))
    rep['pop'] = dict(v4=describe(xp), v3=describe(po), v4_peak_dBFS=round(float(dB(np.abs(xp).max())), 1), v3_peak_dBFS=-15.0,
                      v4_mom_LUFS=round(float(momentary(xp).max()), 1), v3_mom_LUFS=round(float(momentary(po).max()), 1),
                      v4_energy_first5ms_dB=round(e5(xp, 0, .005), 1), v3_energy_first5ms_dB=round(e5(po, 0, .005), 1),
                      v4_share_of_energy_in_first5ms=round(10 ** ((e5(xp, 0, .005) - e5(xp, 0, 1)) / 10), 3),
                      v4_thump_150_250Hz_dB=round(band_db(xp, 150, 250), 1))
    pv = []
    for a in np.arange(-0.02, 0.14, 0.02):                   # pop vs voice, 20 ms frames, right channel (the louder one)
        j = ip + int(round(a * SR)); w = int(0.02 * SR); seg = np.zeros(w); s0 = j - ip
        if s0 < len(xp) and s0 + w > 0: q = xp[max(s0, 0):s0 + w, 1]; seg[:len(q)] = q
        pv.append((int(round(a * 1000)), round(float(dB(np.sqrt((seg ** 2).mean()))), 1), round(float(dB(np.sqrt((voice[j:j + w, 1] ** 2).mean()))), 1),
                   round(float(dB(np.sqrt(((mus[j:j + w, 1] * DK * g[j:j + w]) ** 2).mean()))), 1)))
    rep['pop_vs_voice_20ms_frames__ms_pop_voice_music'] = pv

    # --- grit
    gc = os.path.join(ROOT, '../../../engine/audio/grit_check.py'); rep['grit'] = {}
    for f in ('FILM_MIX.wav', 'FILM_MIX_V4.wav'):
        o = subprocess.run([sys.executable, gc, P(f)], capture_output=True, text=True); rep['grit'][f] = (o.stdout + o.stderr).strip().splitlines()
    json.dump(rep, open(P('SFX_V4_report.json'), 'w'), indent=1)
    print(json.dumps(rep, indent=1))

if __name__ == '__main__':
    main()
