#!/usr/bin/env python3
"""COVID-19 opening (0-15.4 s): the synthesised SFX stem, placed on the picture's events.

House rules (CLAUDE.md §7.8, §9): synthesised, subtle, never voices (no coughs, no crowd murmur, no breaths), no
grinding or scraping, nothing harsh above ~9 kHz, high-passed at 70 Hz, about 16 LU under the music. Deterministic
(seeded noise). Tonal elements are pitched to the track's F minor (the siren is C5/F5, the store chime F5-C5).

    python3 tools/sfx_open.py --music FILM_MIX_NOSFX.wav --out sfx_open.wav [--margin 12]

The master gain is set by rule, not by an integrated target: every 0.4 s window of the stem sits at least --margin LU
under the (narration-mixed) music in the same window. The shutter slam inside the 14.091 stop is exempt (the band is
silent there by design; the slam is the stop's one sound).
"""
import argparse
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 15.6
ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--music', required=True, help='the music (+narration) mix the stem sits under')
ap.add_argument('--margin', type=float, default=12.0, help='minimum LU under the music in any 0.4 s window')
A = ap.parse_args()

N = int(DUR * SR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(2020)


def bp(x, lo, hi, order=2):
    sos = butter(order, [lo, hi], btype='bandpass', fs=SR, output='sos')
    return sosfilt(sos, x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype='lowpass', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype='highpass', fs=SR, output='sos'), x)


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def fade(x, a=0.02, r=0.04):
    n = len(x)
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na) ** 2
    if nr: e[-nr:] = np.linspace(1, 0, nr) ** 2
    return x * e


def db(v):
    return 10 ** (v / 20)


def place(x, t, g_db, pan=0.0):
    """add mono x at time t (s), gain g_db, pan -1..1 (equal power)"""
    i = int(t * SR)
    x = x * db(g_db)
    j = min(N, i + len(x))
    if j <= i: return
    a = (pan + 1) * np.pi / 4
    L[i:j] += x[:j - i] * np.cos(a)
    R[i:j] += x[:j - i] * np.sin(a)


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-12)


def decay(sec, tau):
    t = np.arange(int(sec * SR)) / SR
    return np.exp(-t / tau)


# ---- S01 / S04 night rain (0 - 0.909, 2.5 - 3.182): soft hiss, a few drips
for t0, t1 in [(0.0, 0.909), (2.5, 3.182)]:
    x = bp(noise(t1 - t0), 1800, 6500) * (1 + 0.15 * np.sin(np.arange(int((t1 - t0) * SR)) / SR * 2 * np.pi * 0.7))
    place(fade(norm(x), 0.01 if t0 == 0 else 0.03, 0.02), t0, -34)
    for k in range(5):
        d = bp(noise(0.03), 2500, 5000) * decay(0.03, 0.006)
        place(norm(d), t0 + 0.08 + k * (t1 - t0) / 5.3 + rng.random() * 0.05, -36, rng.uniform(-0.7, 0.7))

# ---- S02 street (0.909 - 1.364): two cars passing, then (1.364) the city cuts out: a cold gust of wind
for t0, pan0, pan1 in [(0.93, -0.8, 0.6), (1.08, 0.7, -0.5)]:
    n = int(0.42 * SR); u = np.linspace(0, 1, n)
    x = bp(noise(0.42), 250, 2200) * np.sin(np.pi * u) ** 2
    for q, pn in enumerate(np.linspace(pan0, pan1, 4)):
        seg = slice(q * n // 4, (q + 1) * n // 4)
        y = np.zeros(n); y[seg] = x[seg]
        place(norm(x) * 0 + y / (np.max(np.abs(x)) + 1e-12), t0, -31, pn)
n = int(0.46 * SR)
w = lp(noise(0.46), 700) * (0.6 + 0.4 * np.sin(np.linspace(0, 3.0, n)))
place(fade(norm(w), 0.03, 0.06), 1.364, -31, -0.2)

# ---- S03 hospital (1.818 - 2.5): soft footfalls on the beats, a ventilator hiss
for tb in (1.818, 2.273):
    th = lp(noise(0.08), 260) * decay(0.08, 0.018)
    place(norm(th), tb + 0.005, -29)
v = bp(noise(0.68), 2500, 5500) * (0.5 + 0.5 * np.sin(np.linspace(0, np.pi, int(0.68 * SR))))
place(fade(norm(v), 0.05, 0.05), 1.818, -39)

# ---- S04 the ambulance (2.5 - 3.182): a hi-lo siren in key (C5 / F5) with Doppler and a road whoosh; cut dead on the stop
n = int(0.682 * SR); tt = np.arange(n) / SR; tc = 0.245   # it crosses the lens at ~2.745
dop = 1.035 - 0.07 * (1 / (1 + np.exp(-(tt - tc) / 0.05)))
f0 = np.where(((tt + 0.1) // 0.34) % 2 == 0, 698.46, 523.25) * dop
ph = 2 * np.pi * np.cumsum(f0) / SR
sir = np.sin(ph) + 0.28 * np.sin(3 * ph) + 0.1 * np.sin(5 * ph)
amp = 0.35 + 0.65 * np.exp(-((tt - tc) / 0.22) ** 2)
sir = lp(sir, 4200) * amp
sir[-int(0.006 * SR):] *= np.linspace(1, 0, int(0.006 * SR))
for q, pn in enumerate(np.linspace(-0.7, 0.7, 6)):
    y = np.zeros(n); seg = slice(q * n // 6, (q + 1) * n // 6); y[seg] = sir[seg]
    place(y / np.max(np.abs(sir)), 2.5, -39, pn)
wh = bp(noise(0.5), 300, 2500) * np.exp(-((np.arange(int(0.5 * SR)) / SR - 0.24) / 0.1) ** 2)
place(norm(wh), 2.5, -38)

# ---- S06 the morning street (5.909 - 6.818): light traffic, the bus pulling away (low rumble), three birds
tr = lp(noise(0.91), 1100)
place(fade(norm(tr), 0.02, 0.03), 5.909, -38)
rb = hp(lp(noise(0.91), 160), 70) * np.linspace(1, 0.6, int(0.91 * SR))
place(fade(norm(rb), 0.02, 0.03), 5.909, -33, -0.5)
for tb, f in [(6.04, 3800), (6.29, 4300), (6.61, 3600)]:
    n = int(0.07 * SR); tt = np.arange(n) / SR
    ch = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.25 * tt / 0.07)) / SR) * np.sin(np.pi * tt / 0.07) ** 2
    place(ch, tb, -36, 0.5)

# ---- S07 the café (6.818 - 7.727): room tone, the espresso steam, the paper cups' soft tap on the kick (7.273)
rt = bp(noise(0.91), 300, 2800)
place(fade(norm(rt), 0.02, 0.03), 6.818, -40)
st = bp(noise(0.35), 3500, 7500) * np.sin(np.linspace(0, np.pi, int(0.35 * SR)))
place(norm(st), 6.86, -40, -0.6)
tk = bp(noise(0.05), 700, 2400) * decay(0.05, 0.009)
place(norm(tk), 7.273, -27)

# ---- S08a the pan (7.727 - 9.091): the sizzle, the toss (whoosh), the landing (a soft slap + a sizzle burst)
n = int(1.364 * SR)
sz = bp(noise(1.364), 2500, 8000) * 0.5
cr = np.zeros(n)
idx = rng.integers(0, n, 340)
cr[idx] = rng.standard_normal(340)
cr = hp(cr, 2000)
sizz = sz / np.max(np.abs(sz)) + 0.8 * cr / (np.max(np.abs(cr)) + 1e-12)
env = np.ones(n); fl0, fl1 = int((8.182 - 7.727) * SR), int((8.636 - 7.727) * SR); env[fl0:fl1] = 0.45
place(fade(sizz * env, 0.02, 0.1), 7.727, -35, -0.3)
n = int(0.2 * SR); u = np.linspace(0, 1, n)
wsh = np.concatenate([bp(noise(0.1), 400, 900), bp(noise(0.1), 900, 1800)]) * np.sin(np.pi * u) ** 2
place(norm(wsh), 8.15, -31, -0.3)
sl = lp(noise(0.09), 650) * decay(0.09, 0.02)
place(norm(sl), 8.636, -27, -0.2)
place(norm(bp(noise(0.3), 3000, 8000)) * decay(0.3, 0.09), 8.64, -32, -0.2)

# ---- S08b the TV comes on (10.36): a click, then static fading into the news
place(norm(hp(noise(0.012), 1500)) * decay(0.012, 0.003), 10.36, -30, 0.6)
n = int(0.55 * SR)
place(fade(norm(bp(noise(0.55), 2000, 7000)) * np.linspace(1, 0.4, n), 0.01, 0.1), 10.37, -36, 0.6)

# ---- the montage
place(fade(norm(bp(noise(0.35), 300, 1800)) * np.sin(np.linspace(0, np.pi, int(0.35 * SR))), 0.02, 0.05), 11.80, -34)   # the globe: a whoosh in
for k in range(4):                                                                                                # the school gate's chain
    c = bp(noise(0.04), 1800, 4200) * decay(0.04, 0.007)
    place(norm(c), 12.30 + k * 0.055 + rng.random() * 0.02, -38 - 2 * k, 0.2)
for f, t0 in [(698.46, 12.74), (523.25, 12.95)]:                                                                  # the store's PA chime
    n = int(0.5 * SR); tt = np.arange(n) / SR
    place(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.18) + 0.2 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt / 0.08), t0, -34)
pl = bp(noise(0.03), 900, 3000) * decay(0.03, 0.006)                                                              # the mask's elastic
place(norm(pl), 13.38, -36, -0.4); place(norm(pl), 13.39, -36, 0.4)
for k0 in [0.0, 0.11, 0.23, 0.34, 0.06, 0.17]:                                                                    # the departures board flaps
    for q in range(6):
        c = hp(noise(0.006), 1500) * decay(0.006, 0.0015)
        place(norm(c), 13.636 + k0 + q * 0.013, -34, rng.uniform(-0.3, 0.3))
# the shutter slams on the stop (14.091; it lands ~14.16): a muted thud and a short rattle, then nothing
th = lp(noise(0.25), 220) * decay(0.25, 0.05) + 0.6 * np.sin(2 * np.pi * 74 * np.arange(int(0.25 * SR)) / SR) * decay(0.25, 0.06)
place(norm(th), 14.155, -25)
n = int(0.3 * SR); tt = np.arange(n) / SR
ra = lp(bp(noise(0.3), 900, 3200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * tt))) * np.exp(-tt / 0.07), 3500)
place(norm(ra), 14.16, -34)

# ---- S16 the empty street (14.545 - 15.4): wind, the newspaper's flutter
n = int(1.05 * SR)
wd = lp(noise(1.05), 520) * (0.55 + 0.45 * np.sin(np.linspace(0.3, 2.6, n)))
place(fade(norm(wd), 0.08, 0.2), 14.545, -30, -0.1)
fl = bp(noise(0.5), 1200, 4000) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * np.arange(int(0.5 * SR)) / SR)) * np.sin(np.linspace(0, np.pi, int(0.5 * SR)))
place(norm(fl), 14.7, -38, -0.4)

# ---- finish: HP 70 Hz, gentle LP at 9 kHz, loudness to target
st = np.stack([L, R], 1)
st = hp(st.T, 70, 4).T
st = lp(st.T, 9000, 2).T
m, msr = sf.read(A.music, always_2d=True)
assert msr == SR
meter = pyln.Meter(SR, block_size=0.4)
worst = 99.0
for t0 in np.arange(0, DUR - 0.4, 0.2):
    if 14.0 <= t0 < 14.5: continue   # the stop: the slam is the only sound
    a, b = int(t0 * SR), int((t0 + 0.4) * SR)
    if np.sqrt(np.mean(st[a:b] ** 2)) < 1e-7: continue
    worst = min(worst, meter.integrated_loudness(m[a:b]) - meter.integrated_loudness(st[a:b]))
st *= db(worst - A.margin)
pk = np.max(np.abs(st))
print(f'SFX stem: gain {worst - A.margin:+.1f} dB (closest window was {worst:.1f} LU under), integrated {pyln.Meter(SR).integrated_loudness(st):.1f} LUFS, peak {20*np.log10(pk):.1f} dBFS')
sf.write(A.out, st.astype(np.float32), SR, subtype='FLOAT')
