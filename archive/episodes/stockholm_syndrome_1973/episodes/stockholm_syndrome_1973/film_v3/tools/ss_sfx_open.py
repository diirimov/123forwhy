#!/usr/bin/env python3
"""STOCKHOLM SYNDROME — 1973, the opening (0-15 s): the synthesised SFX stem, placed on the picture's events.

House rules (CLAUDE.md §7.8, §9): synthesised, subtle, never voices (no screams, no murmur, no breaths), no grinding
or scraping, nothing harsh (low-passed at 8.5 kHz), high-passed at 70 Hz. Deterministic (seeded noise). The
soundtrack itself already carries the big hits (the impact and crash on the shot at 10.909, the phone rings, the
alarm on the drop at 14.546); this stem only adds the physical details the picture shows.

    python3 tools/ss_sfx_open.py --music FILM_MIX_NOSFX.wav --out sfx_open.wav [--margin 12]

The master gain is set by rule: every 0.4 s window of the stem sits at least --margin LU under the
(narration-mixed) music in the same window. The doors' bang inside the stop at 10.454 is exempt (the band drops out
there by design and the Syndrum fill plays; the bang is the stop's own sound).
"""
import argparse
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 15.0
ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--music', required=True, help='the music (+narration) mix the stem sits under')
ap.add_argument('--margin', type=float, default=12.0, help='minimum LU under the music in any 0.4 s window')
A = ap.parse_args()

N = int(DUR * SR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(1973)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype='bandpass', fs=SR, output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype='lowpass', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype='highpass', fs=SR, output='sos'), x)


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def fade(x, a=0.02, r=0.04):
    n = len(x); e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na) ** 2
    if nr: e[-nr:] = np.linspace(1, 0, nr) ** 2
    return x * e


def db(v):
    return 10 ** (v / 20)


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-12)


def decay(sec, tau):
    return np.exp(-tt(sec) / tau)


def place(x, t, g_db, pan=0.0):
    """add mono x at time t (s), gain g_db, pan -1..1 (equal power)"""
    i = int(round(t * SR)); x = x * db(g_db); j = min(N, i + len(x))
    if j <= i: return
    a = (pan + 1) * np.pi / 4
    L[i:j] += x[:j - i] * np.cos(a); R[i:j] += x[:j - i] * np.sin(a)


def pan_sweep(x, t, g_db, p0, p1, steps=8):
    n = len(x)
    for q, pn in enumerate(np.linspace(p0, p1, steps)):
        y = np.zeros(n); seg = slice(q * n // steps, (q + 1) * n // steps); y[seg] = x[seg]
        place(y, t, g_db, pn)


def thud(sec=0.18, f=90, tau=0.04):
    return norm(lp(noise(sec), 240) * decay(sec, tau) + 0.7 * np.sin(2 * np.pi * f * tt(sec)) * decay(sec, tau * 1.3))


def tick(lo=1500, hi=4500, sec=0.02, tau=0.004):
    return norm(bp(noise(sec), lo, hi) * decay(sec, tau))


def ping(freqs, sec=0.35, tau=0.08):
    x = sum(np.sin(2 * np.pi * f * tt(sec) + k) * np.exp(-tt(sec) / (tau / (1 + 0.4 * k))) for k, f in enumerate(freqs))
    return norm(x)


# ---- S01 (0.909): a thump overhead, the police on the roof; a little dust trickling after it
place(thud(0.3, 62, 0.07), 0.915, -24, 0.15)
place(fade(norm(bp(noise(0.35), 1800, 5000)) * np.linspace(1, 0, int(0.35 * SR)) ** 2, 0.01, 0.05), 0.96, -40, 0.3)

# ---- S04 Norrmalmstorg (5.455 - 7.273): the square's air, a car passing left to right (~6.25), another leaving left,
# the bus far off, heels on the pavement
air = bp(noise(1.818), 200, 2500)
place(fade(norm(air), 0.01, 0.03), 5.455, -40)
for t0, dur, p0, p1, g in [(5.84, 0.85, -0.8, 0.8, -32), (5.455, 0.55, 0.0, -0.9, -35)]:
    u = np.linspace(0, 1, int(dur * SR))
    pan_sweep(norm(bp(noise(dur), 180, 1800)) * np.sin(np.pi * u) ** 2, t0, g, p0, p1)
place(fade(norm(hp(lp(noise(1.8), 150), 60)), 0.05, 0.1), 5.455, -36, 0.6)
for k, tb in enumerate([5.455 + i * 0.4545 for i in range(4)]):
    place(tick(1200, 3800, 0.03, 0.006), tb + 0.02, -36, -0.5 + 0.25 * k)

# ---- S05 the hall (7.273 - 9.091): heels on the terrazzo (the woman crossing, one step per beat); the stamp at 8.64
for k in range(4):
    place(tick(1400, 4200, 0.03, 0.005) + 0.4 * thud(0.03, 140, 0.006), 7.273 + k * 0.4545 + 0.015, -33, -0.4 + 0.2 * k)
place(thud(0.08, 180, 0.012), 8.64, -36, 0.5)

# ---- S06a the notes (9.091 - 9.545): a note peeled and laid on the pile per 8th
for k in range(2):
    t0 = 9.0909 + k * 0.2273
    place(norm(bp(noise(0.06), 1500, 6000) * np.sin(np.linspace(0, np.pi, int(0.06 * SR)))), t0 + 0.04, -37, 0.2)
    place(norm(bp(noise(0.03), 700, 3000) * decay(0.03, 0.006)), t0 + 0.136, -34, 0.3)

# ---- S06b (9.545 - 10.454): the back office typing behind her (soft keys on the 16ths, a bell-less carriage)
for k in range(7):
    place(tick(900, 3200, 0.025, 0.004), 9.60 + k * 0.1136 + 0.01 * (k % 2), -41, 0.55)

# ---- S07 the doors (10.454): flung open; the bronze frames hit the stops and the glass shivers; the street air pours in
place(thud(0.32, 75, 0.06), 10.462, -22, -0.1)
place(norm(bp(noise(0.4), 1500, 5000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 26 * tt(0.4)))) * decay(0.4, 0.09)), 10.47, -34, 0.0)
u = np.linspace(0, 1, int(0.45 * SR))
place(fade(norm(bp(noise(0.45), 200, 2200)) * (1 - np.exp(-u * 6)), 0.01, 0.06), 10.462, -36)

# ---- S08a the burst (10.909, 10.966, 11.023): three muffled rounds (a crack, the room's boom, a short tail); then
# the plaster pattering down and the casings landing on the stone
for k, t0 in enumerate([10.9091, 10.9659, 11.0227]):
    crack = norm(bp(noise(0.05), 400, 5200) * decay(0.05, 0.007))
    boom = norm(lp(noise(0.25), 180) * decay(0.25, 0.05) + 0.8 * np.sin(2 * np.pi * 58 * tt(0.25)) * decay(0.25, 0.07))
    tail = norm(lp(noise(0.4), 1800) * decay(0.4, 0.11))
    place(crack, t0, -20 - 1.5 * k, 0.25); place(boom, t0, -20 - 1.5 * k, 0.2); place(tail, t0 + 0.005, -31, 0.1)
for k in range(26):
    t0 = 10.98 + rng.random() * 0.75
    place(tick(600, 3000, 0.02, 0.004 + rng.random() * 0.004), t0, -40 - rng.random() * 6, rng.uniform(-0.5, 0.6))
for k, t0 in enumerate([11.31, 11.37, 11.43]):
    place(ping([4180 + 90 * k, 6050 + 70 * k], 0.22, 0.05), t0, -38, 0.5)
    place(ping([3900 + 80 * k, 5600], 0.15, 0.035), t0 + 0.09, -42, 0.55)

# ---- S08b everyone down (11.364 -): clothes and knees hitting the floor in a wave; the papers sliding off the counter
for k, t0 in enumerate([11.40, 11.47, 11.56, 11.63, 11.71]):
    place(thud(0.12, 110 + 10 * k, 0.025), t0, -33 - k, -0.4 + 0.2 * k)
    place(norm(bp(noise(0.12), 500, 2500) * np.sin(np.linspace(0, np.pi, int(0.12 * SR)))), t0 - 0.04, -39, -0.4 + 0.2 * k)
fl = bp(noise(1.1), 1200, 4500) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * tt(1.1))) * np.sin(np.linspace(0, np.pi, int(1.1 * SR)))
place(norm(fl), 11.42, -40, 0.4)

# ---- S09a the cup (12.727 - 13.636): the desk knocked (12.74), the cup's short slide off the edge, the shatter on the
# clap (13.18): a porcelain burst with bright inharmonic pings and the shards skating out
place(thud(0.12, 150, 0.02), 12.742, -30, 0.1)
place(norm(bp(noise(0.06), 1800, 4500) * np.sin(np.linspace(0, np.pi, int(0.06 * SR)))), 12.745, -42, 0.1)
place(norm(bp(noise(0.08), 900, 6500) * decay(0.08, 0.012)), 13.1818, -24, 0.0)
place(ping([2630, 3890, 5170, 6720], 0.45, 0.09), 13.1818, -27, -0.05)
place(ping([3310, 4470, 6100], 0.3, 0.06), 13.196, -30, 0.2)
for k in range(9):
    t0 = 13.22 + k * 0.035 + rng.random() * 0.03
    place(ping([3000 + rng.random() * 3000, 5200 + rng.random() * 2000], 0.12, 0.025), t0, -36 - k * 0.8, rng.uniform(-0.6, 0.6))
place(norm(lp(noise(0.25), 900) * decay(0.25, 0.06)), 13.19, -36, 0.0)   # the coffee's splash

# ---- finish: HP 70 Hz, LP 8.5 kHz, gain by the margin rule
st = np.stack([L, R], 1)
st = hp(st.T, 70, 4).T
st = lp(st.T, 8500, 2).T
m, msr = sf.read(A.music, always_2d=True)
assert msr == SR
meter = pyln.Meter(SR, block_size=0.4)
worst = 99.0
for t0 in np.arange(0, DUR - 0.4, 0.2):
    if 10.3 <= t0 < 10.6: continue   # the doors' bang in the stop
    a, b = int(t0 * SR), int((t0 + 0.4) * SR)
    if np.sqrt(np.mean(st[a:b] ** 2)) < 1e-7: continue
    worst = min(worst, meter.integrated_loudness(m[a:b]) - meter.integrated_loudness(st[a:b]))
st *= db(worst - A.margin)
pk = np.max(np.abs(st))
print(f'SFX stem: gain {worst - A.margin:+.1f} dB (closest window was {worst:.1f} LU under), integrated {pyln.Meter(SR).integrated_loudness(st):.1f} LUFS, peak {20*np.log10(pk):.1f} dBFS')
sf.write(A.out, st.astype(np.float32), SR, subtype='FLOAT')
