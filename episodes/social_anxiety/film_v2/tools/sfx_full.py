#!/usr/bin/env python3
"""COVID-19 full film (0-60 s): the synthesised SFX stem, placed on the picture's events (V4).

0-14.5 s is the approved opening's stem unchanged (tools/sfx_open.py); the rest follows the V4 shots.

House rules (CLAUDE.md §7.8, §9): synthesised, subtle, never voices (no coughs, no crowd murmur, no breaths), no
grinding or scraping, nothing harsh above ~9 kHz, high-passed at 70 Hz, about 16 LU under the music. Deterministic
(seeded noise). Tonal elements are pitched to the track's F minor (the siren is C5/F5, the store chime F5-C5).

    python3 tools/sfx_full.py --music FILM_MIX_NOSFX.wav --out sfx_full.wav [--margin 12]

The master gain is the opening's (every 0.4 s window of 0-16.4 s at least --margin LU under the narration-mixed music;
the shutter slam inside the 14.091 stop exempt), so the approved opening sounds as before; after that a slow local
limiter only ever turns a window DOWN until it, too, sits --margin LU under the music. Nothing sounds inside the two
later stops (25.0, 52.27): they are total silence by design. The music's own monitor blips (the thermometer 19.55,
the night kitchen 33.4-36.3, the call 45.12, the loop 58.86/59.77) are not doubled.
"""
import argparse
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 60.0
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

# ---- S16 the empty street (14.545 - 16.364): wind, the newspaper's flutter (twice)
n = int(1.82 * SR)
wd = lp(noise(1.82), 520) * (0.55 + 0.45 * np.sin(np.linspace(0.3, 3.6, n)))
place(fade(norm(wd), 0.08, 0.25), 14.545, -30, -0.1)
fl = bp(noise(0.5), 1200, 4000) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * np.arange(int(0.5 * SR)) / SR)) * np.sin(np.linspace(0, np.pi, int(0.5 * SR)))
place(norm(fl), 14.7, -38, -0.4)
place(norm(fl), 15.55, -40, 0.3)


def tone(f, sec, tau, h2=0.2):
    tt = np.arange(int(sec * SR)) / SR
    return (np.sin(2 * np.pi * f * tt) + h2 * np.sin(4 * np.pi * f * tt) * np.exp(-tt / (tau * 0.4))) * np.exp(-tt / tau) * (1 - np.exp(-tt / 0.002))


def clink(t0, g, pan=0.0, f=2650):   # a small ceramic/glass contact: a short noise tick and two inharmonic-free partials
    x = 0.6 * bp(noise(0.02), 1500, 5000) * decay(0.02, 0.003)
    y = np.zeros(int(0.25 * SR)); y[:len(x)] += x
    y += 0.5 * tone(f, 0.25, 0.05, 0.0) + 0.25 * tone(f * 2.0, 0.25, 0.03, 0.0)
    place(norm(lp(y, 7000)), t0, g, pan)


def thump(t0, g, pan=0.0, f=260, tau=0.02, sec=0.09):
    place(norm(lp(noise(sec), f) * decay(sec, tau)), t0, g, pan)


def birds(times, g, pan=0.5):
    for tb, f in times:
        n = int(0.07 * SR); tt = np.arange(n) / SR
        place(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.25 * tt / 0.07)) / SR) * np.sin(np.pi * tt / 0.07) ** 2, tb, g, pan)


def siren(t0, sec, g, lpf, pan0, pan1, tc=None, amp0=1.0, amp1=1.0):   # the hi-lo siren in key (C5 / F5), optional Doppler at tc
    n = int(sec * SR); tt = np.arange(n) / SR
    dop = 1.0 if tc is None else 1.035 - 0.07 * (1 / (1 + np.exp(-(tt - tc) / 0.06)))
    f0 = np.where(((tt + t0 + 0.1) // 0.34) % 2 == 0, 698.46, 523.25) * dop
    ph = 2 * np.pi * np.cumsum(f0) / SR
    s = (np.sin(ph) + 0.28 * np.sin(3 * ph) + 0.1 * np.sin(5 * ph)) * np.linspace(amp0, amp1, n)
    if tc is not None: s *= 0.35 + 0.65 * np.exp(-((tt - tc) / 0.22) ** 2)
    s = lp(s, lpf); s /= np.max(np.abs(s)) + 1e-12
    for q, pn in enumerate(np.linspace(pan0, pan1, 6)):
        y = np.zeros(n); seg = slice(q * n // 6, (q + 1) * n // 6); y[seg] = s[seg]
        place(fade(y, 0.0, 0.0), t0, g, pn)


# ---- S17 the window at night (16.364 - 18.182): the city's low hum, far off
place(fade(norm(lp(noise(1.82), 240)), 0.1, 0.2), 16.364, -34)
# ---- S18 the grey morning (18.182 - 19.545): light rain on the window
x = bp(noise(1.36), 1800, 6500) * (1 + 0.15 * np.sin(np.arange(int(1.36 * SR)) / SR * 2 * np.pi * 0.6))
place(fade(norm(x), 0.06, 0.08), 18.182, -32, 0.3)
# ---- S20 the kitchen table: Lily's spoon goes back into her bowl (22.80)
clink(22.80, -27, 0.4, 2350)
# ---- S21 the coffee: the mug leaves the table (23.30)
thump(23.30, -27, -0.1, 900, 0.008, 0.04)
# ---- S22 the drop (25.455): a dive into the body, falling from bright to low
n = int(0.62 * SR); tt = np.arange(n) / SR
dv = np.zeros(n); nz = noise(0.62)
for q in range(8):   # a stepped sweep down: 8 band slices from ~2 kHz to ~200 Hz
    lo = 2000 * (0.72 ** q); seg = slice(q * n // 8, (q + 1) * n // 8)
    dv[seg] = bp(nz, lo * 0.6, lo)[seg]
dv = lp(dv, 3000) * np.sin(np.pi * np.clip(tt / 0.62, 0, 1)) ** 1.5
place(fade(norm(dv), 0.01, 0.12), 25.47, -27)
# ---- S23 the air sacs (27.273): a softer whoosh; the virions binding: tiny plinks in key (F5, A-flat 5, C6, F6)
place(fade(norm(bp(noise(0.4), 300, 1400)) * np.sin(np.linspace(0, np.pi, int(0.4 * SR))), 0.02, 0.05), 27.28, -30)
for tb, f in [(27.62, 698.46), (27.96, 830.61), (28.30, 1046.5), (28.64, 1396.9)]:
    place(tone(f, 0.3, 0.06), tb, -33, 0.3)
# ---- S24 pneumonia (29.091): a muffled, slowly filling swell
n = int(1.8 * SR)
place(fade(norm(lp(noise(1.8), 380)) * np.linspace(0.3, 1.0, n), 0.2, 0.3), 29.1, -29)
# ---- S25 the oximeter (30.909 - 32.727): its pulse beep, the pitch falling with the saturation (in key)
for k, f in enumerate([1046.5, 932.33, 830.61, 783.99, 698.46]):
    place(tone(f, 0.12, 0.035, 0.0), 31.05 + k * 0.33, -32, -0.3)
# ---- S27 - S30 the ambulance: the siren far off from 35.4, nearer over the stretcher, through the glass, then past
siren(35.40, 0.96, -42, 1600, 0.6, 0.5, amp0=0.3, amp1=1.0)
siren(36.364, 1.818, -37, 2600, 0.4, 0.2, amp0=0.8, amp1=1.0)
place(fade(norm(lp(noise(1.6), 180)), 0.1, 0.2), 36.40, -36)          # the stretcher's wheels on the pavement
thump(37.72, -30, 0.2, 300, 0.03, 0.14)                                 # the ambulance door shuts on the snare
siren(38.182, 0.909, -36, 1100, 0.0, 0.0)                               # through Lily's window
siren(39.091, 0.905, -35, 3800, -0.7, 0.7, tc=0.42)                     # it goes past, Doppler, cut dead at 40.0
wh = bp(noise(0.6), 300, 2500) * np.exp(-((np.arange(int(0.6 * SR)) / SR - 0.42) / 0.12) ** 2)
place(norm(wh), 39.091, -37)
# ---- S31 the ward (40.0 - 41.818): the oxygen's soft hiss
v = bp(noise(1.8), 2500, 5500)
place(fade(norm(v), 0.15, 0.2), 40.0, -37, -0.4)
thump(41.04, -34, 0.2, 520, 0.012, 0.06)                                # V5: the glove settles on her shoulder
# ---- S32 the city at dusk (41.818 - 43.636): applause from the windows and balconies, far off, swelling
n = int(1.82 * SR); ap_ = np.zeros(n)
for k in range(260):
    i = int(rng.uniform(0.05, 1.75) * SR); c = bp(noise(0.03), rng.uniform(700, 1300), rng.uniform(2200, 3600)) * decay(0.03, rng.uniform(0.004, 0.008))
    ap_[i:i + len(c)] += c[:n - i] * rng.uniform(0.3, 1.0)
ap_ = lp(ap_, 4200) * np.sin(np.linspace(0.15, np.pi * 0.92, n)) ** 0.7
place(fade(norm(ap_), 0.1, 0.2), 41.818, -30, 0.1)
# ---- S33 / S34 the call: each palm meets the glass (43.70, 45.60)
for tb, pn in [(43.70, -0.3), (45.60, 0.2)]:
    thump(tb, -27, pn, 700, 0.01, 0.06)
# ---- S35 palm to palm: a warm shimmer rising into the white (46.4 - 47.05)
n = int(0.66 * SR)
place(fade(norm(bp(noise(0.66), 2500, 6500)) * np.linspace(0, 1, n) ** 2, 0.05, 0.02), 46.40, -33)
# ---- S36 weeks later: birds, Lily's crayon scribbling, the doorbell (ding on the snare 48.64, dong on the rim 48.86)
birds([(47.40, 3900), (47.62, 4400), (48.15, 3700)], -33, 0.6)
n = int(1.3 * SR); tt = np.arange(n) / SR
place(fade(norm(bp(noise(1.3), 1500, 4200)) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 5 * tt))), 0.05, 0.05), 47.33, -35, -0.3)
place(tone(1046.5, 1.0, 0.32, 0.12), 48.64, -27, 0.5)
place(tone(830.61, 1.2, 0.42, 0.12), 48.86, -27, 0.5)
thump(49.04, -29, -0.3, 1500, 0.006, 0.04)                              # the crayon hits the table
# ---- S37 the door: the latch, then the street's air and birds pouring in
place(norm(hp(noise(0.012), 1200)) * decay(0.012, 0.003), 49.12, -28, -0.4)
n = int(1.7 * SR)
place(fade(norm(bp(noise(1.7), 400, 3000)) * np.clip(np.linspace(-0.2, 1.4, n), 0, 1), 0.05, 0.25), 49.15, -33)
birds([(49.55, 4100), (49.78, 3600), (50.35, 4500)], -33, 0.0)
thump(50.43, -31, 0.3, 260, 0.03, 0.12)                                 # V5: her holdall drops to the floor
# ---- S38 Lily runs (V5: 51.59 - 52.27, on the 8ths, slowing into the stop): small soft footfalls
for k, (tb, g) in enumerate([(51.595, -26), (51.822, -26), (52.050, -27), (52.200, -30)]):
    thump(tb, g, -0.1 + 0.07 * k, 320, 0.018, 0.08)
# ---- S40 the embrace (52.73): the soft rush of cloth as they meet; birds outside
place(fade(norm(bp(noise(0.32), 700, 2600)) * np.sin(np.linspace(0, np.pi, int(0.32 * SR))), 0.02, 0.05), 52.745, -31)
birds([(53.3, 4200), (53.9, 3800)], -35, 0.5)
# ---- S41 the coffee again (V5: the shot starts at 55.455 with the mug already up): it goes back down on the table (56.33)
thump(56.33, -29, -0.1, 900, 0.008, 0.04)
# ---- S42 life returns: the shutter rolls up, the shop bell; the board flips back; the school gate swings
n = int(0.3 * SR); tt = np.arange(n) / SR
ru = lp(bp(noise(0.3), 700, 2400) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 26 * tt))) * np.linspace(1, 0.2, n), 2500)
place(fade(norm(ru), 0.01, 0.05), 56.37, -32)
place(tone(1046.5, 0.5, 0.15, 0.1), 56.62, -30, 0.3)
for k0 in [0.0, 0.07, 0.14, 0.21, 0.04, 0.11]:
    for q in range(6):
        c = hp(noise(0.006), 1500) * decay(0.006, 0.0015)
        place(norm(c), 56.818 + k0 + q * 0.013, -30, rng.uniform(-0.3, 0.3))
thump(57.30, -30, 0.2, 500, 0.02, 0.1)
for k in range(6):
    thump(57.42 + k * 0.15, -32, -0.2 + 0.08 * k, 340, 0.015, 0.06)
# ---- S43 the street alive (58.182 - 60.0): traffic, the bus, birds; the last half-second falls to the opening's night rain
place(fade(norm(lp(noise(1.82), 1100)), 0.03, 0.4), 58.182, -38)
place(fade(norm(hp(lp(noise(1.82), 160), 70)) * np.linspace(1, 0.5, int(1.82 * SR)), 0.03, 0.4), 58.182, -33, 0.5)
birds([(58.40, 3800), (58.66, 4300), (59.05, 3600)], -36, -0.4)
n = int(0.55 * SR)
x = bp(noise(0.55), 1800, 6500) * np.linspace(0, 1, n) ** 1.5
place(norm(x), 59.45, -34)

# ---- finish: HP 70 Hz, gentle LP at 9 kHz; the opening's gain rule, then a local limiter (down only) for the rest
st = np.stack([L, R], 1)
st = hp(st.T, 70, 4).T
st = lp(st.T, 9000, 2).T
m, msr = sf.read(A.music, always_2d=True)
assert msr == SR
meter = pyln.Meter(SR, block_size=0.4)
STOPS = [(14.0, 14.5), (24.97, 25.48), (52.24, 52.75)]   # the slam is the 14.091 stop's one sound; the others are silent
quiet = lambda t0: any(a <= t0 < b or a <= t0 + 0.4 < b for a, b in STOPS)
def margin(t0, x):
    a = int(round(t0 * SR)); b = a + int(0.4 * SR)
    if np.sqrt(np.mean(x[a:b] ** 2)) < 1e-7: return None
    return meter.integrated_loudness(m[a:b]) - meter.integrated_loudness(x[a:b])
worst = 99.0
for t0 in np.arange(0, 16.0, 0.2):
    if quiet(t0): continue
    w = margin(t0, st)
    if w is not None: worst = min(worst, w)
G = worst - A.margin
st *= db(G)
for a, b in STOPS[1:]:   # true silence inside the later stops
    st[int(a * SR):int(b * SR)] *= 0.0
# the local limiter: per 0.2 s hop, the cut (dB) that brings each 0.4 s window to the margin; max over the windows that
# cover a sample, then smoothed (attack/release ~0.1 s) so nothing pumps
hop = 0.2; ts = np.arange(16.0, DUR - 0.4, hop); cut = np.zeros(len(ts))
for i, t0 in enumerate(ts):
    if quiet(t0): continue
    w = margin(t0, st)
    if w is not None and w < A.margin: cut[i] = A.margin - w + 0.3
gcurve = np.zeros(N)
for i, t0 in enumerate(ts):
    if cut[i] > 0:
        a = int(round(t0 * SR)); b = min(N, a + int(0.4 * SR)); gcurve[a:b] = np.maximum(gcurve[a:b], cut[i])
k = int(0.1 * SR); ker = np.hanning(2 * k + 1); ker /= ker.sum()
gs = np.convolve(np.pad(gcurve, k, mode='edge'), ker, mode='valid')[:N]
gs = np.maximum(gs, gcurve * 0.0)
st *= db(-gs)[:, None]
# report: every window's margin
ms = [(t0, margin(t0, st)) for t0 in np.arange(0, DUR - 0.4, 0.2) if not quiet(t0)]
ms = [(t0, w) for t0, w in ms if w is not None]
lo = min(ms, key=lambda q: q[1])
pk = np.max(np.abs(st))
print(f'SFX stem: master gain {G:+.1f} dB (opening rule), local cuts in {int(np.sum(cut > 0))} windows (max {cut.max():.1f} dB); '
      f'closest window {lo[1]:.1f} LU under the music at {lo[0]:.1f} s; median {np.median([w for _, w in ms]):.1f} LU; '
      f'integrated {pyln.Meter(SR).integrated_loudness(st):.1f} LUFS, peak {20*np.log10(pk):.1f} dBFS')
sf.write(A.out, st.astype(np.float32), SR, subtype='FLOAT')
