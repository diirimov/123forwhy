#!/usr/bin/env python3
"""Social Anxiety V2 opening (V3: the whole film): the heartbeat (the user's V2 review asked for "a brief heartbeat under the
beat"). Synthesised, never a voice: a muffled chest thump ("lub") on a kick and a softer "dub" 0.17 s later, the
same times the picture pulses on (src/sa2_shared.js SA_HEART). Deterministic (seeded noise).

Sound: a short downward sine sweep (70 -> 44 Hz lub, 84 -> 52 Hz dub) with a low-passed noise thud, softly saturated
so its 2nd/3rd harmonics (100-250 Hz) survive a phone speaker, low-passed at 420 Hz (nothing bright, no click),
high-passed at 28 Hz.

Level rule: under the band every 0.4 s window of the stem sits at least --margin LU under the narration-mixed music in
the same window (the music stays energetic and clearly audible); inside a STOP (SA_STOPS in the JS file: the band is
silent by design) each beat stands alone at --stop-peak dBFS. V3: under the classroom MUFFLE (the band goes underwater,
--muffle) the margin is --muffle-margin, so his heart sits closer to the muffled band.

    python3 tools/sfx_heart.py --music FILM_MIX_15S.wav --out assets/sfx_heart_15s.wav --mix FILM_MIX_V2_15S.wav
    python3 tools/sfx_heart.py --music FILM_MIX_NARR_FULL.wav --out assets/sfx_heart_full.wav --mix FILM_MIX_FULL.wav
"""
import argparse
import re
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, sosfilt

SR = 48000
ap = argparse.ArgumentParser()
ap.add_argument('--music', required=True)
ap.add_argument('--out', required=True)
ap.add_argument('--mix', required=True)
ap.add_argument('--margin', type=float, default=11.0)
ap.add_argument('--stop-peak', type=float, default=-17.0)
ap.add_argument('--muffle', default='27.8261,31.3043', help='a,b of the muffled bars')
ap.add_argument('--muffle-margin', type=float, default=7.0)
ap.add_argument('--times', default='src/sa2_shared.js', help='JS file holding SA_HEART and SA_HEART_DUB')
A = ap.parse_args()

js = open(A.times).read()
HEART = [(float(a), float(b)) for a, b in re.findall(r'\[\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\]', re.search(r'const SA_HEART\s*=\s*\[(.*?)\];', js, re.S).group(1))]
DUB = float(re.search(r'const SA_HEART_DUB\s*=\s*([0-9.]+)', js).group(1))
m = re.search(r'const SA_STOPS\s*=\s*\[(.*?)\];', js, re.S)
STOPS = [(float(a), float(b)) for a, b in re.findall(r'\[\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\]', m.group(1))] if m else [(3.0435, 3.4783)]
MUF = tuple(float(v) for v in A.muffle.split(','))


def in_stop(t):
    return any(a - 0.03 <= t < b - 0.03 for a, b in STOPS)

music, sr = sf.read(A.music, always_2d=True)
assert sr == SR
N = len(music)
rng = np.random.default_rng(1717)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype='lowpass', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype='highpass', fs=SR, output='sos'), x)


def thump(f0, f1, dur, decay, noise_k):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / (dur * 0.35))
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = (1 - np.exp(-t / 0.004)) * np.exp(-t / decay)
    x = np.sin(ph) * env
    nz = lp(rng.standard_normal(n), 160, 4) * (1 - np.exp(-t / 0.002)) * np.exp(-t / (decay * 0.45))
    x = x + noise_k * nz / (np.abs(nz).max() + 1e-9)
    x = np.tanh(2.4 * x) / np.tanh(2.4)
    x = lp(x, 420, 4)
    x[-int(0.006 * SR):] *= np.linspace(1, 0, int(0.006 * SR)) ** 2
    return x


LUB = thump(70, 44, 0.26, 0.075, 0.35)
DUBS = thump(84, 52, 0.2, 0.055, 0.25) * 0.62

stem = np.zeros(N)
events = []
for t0, k in HEART:
    for dt, snd, g in ((0.0, LUB, 1.0), (DUB, DUBS, 1.0)):
        i = int(round((t0 + dt) * SR))
        seg = snd[: max(0, min(len(snd), N - i))]
        stem[i:i + len(seg)] += g * seg
        events.append((t0 + dt, g))
stem = hp(stem, 28, 2)

# per-beat gain: under the band, the margin rule; in the stop, the stand-alone peak
meter = pyln.Meter(SR, block_size=0.4)


def lufs(x):
    try:
        return meter.integrated_loudness(x)
    except Exception:
        return -120.0


gain = np.ones(N)
out = np.zeros(N)
for t0, k in HEART:
    a = int(round((t0 - 0.02) * SR))
    b = min(N, a + int(0.42 * SR))
    seg = stem[a:b].copy()
    if in_stop(t0):
        g = 10 ** (A.stop_peak / 20) / (np.abs(seg).max() + 1e-12)
        note = 'stop: peak %.1f dBFS' % A.stop_peak
    else:
        mu = lufs(music[a:b])
        s1 = lufs(np.stack([seg, seg], 1))
        kmax = max(kk for tt, kk in HEART if not in_stop(tt))
        mg = A.muffle_margin if MUF[0] <= t0 < MUF[1] else A.margin
        g = (10 ** ((mu - mg - s1) / 20) if s1 > -100 else 1.0) * (k / kmax)
        note = 'music %.1f LUFS -> stem %.1f LUFS (margin %.0f)' % (mu, mu - mg + 20 * np.log10(k / kmax), mg)
    out[a:b] += seg * g
    if note.startswith('stop'):
        note += ', stem %.1f LUFS vs music %.1f LUFS in the stop' % (lufs(np.stack([seg * g, seg * g], 1)), lufs(music[a:b]))
    print('heart %.4f k=%.2f gain %.1f dB  %s' % (t0, k, 20 * np.log10(g + 1e-12), note))

st2 = np.stack([out, out], 1)
sf.write(A.out, st2.astype(np.float32), SR, subtype='PCM_24')
mix = music + st2
pk = np.abs(mix).max()
print('mix sample peak %.2f dBFS' % (20 * np.log10(pk)))
sf.write(A.mix, mix, SR, subtype='PCM_24')
print('integrated: music %.2f LUFS, mix %.2f LUFS' % (pyln.Meter(SR).integrated_loudness(music), pyln.Meter(SR).integrated_loudness(mix)))
