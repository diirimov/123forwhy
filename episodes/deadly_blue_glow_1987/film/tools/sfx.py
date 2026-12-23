#!/usr/bin/env python3
"""python3 tools/sfx.py [--out assets/SFX.wav]: the quiet sound-effects stem of the film, synthesised here (no samples, no voices).
Every event is placed on the music's grid and set by its loudness against the music in its own window (LU column), so the music always leads."""
import sys, json, os
import numpy as np, soundfile as sf
from scipy import signal
H = os.path.dirname(os.path.abspath(__file__)); EP = os.path.normpath(H + "/../.."); SR = 48000; BT = 60 / 122; DUR = 65.0; N = int(DUR * SR); bt = lambda b: b * BT
a = sys.argv[1:]; OUT = a[a.index("--out") + 1] if "--out" in a else H + "/../assets/SFX.wav"
MUS = sf.read(EP + "/music/full/THE_DEADLY_BLUE_GLOW_MUSIC.wav")[0]; BM = json.load(open(EP + "/music/full/BEATMAP.json")); EV = BM["events"]
T = lambda n: np.arange(n) / SR; nrm = lambda x: x / (np.abs(x).max() + 1e-12)
def filt(x, kind, f, o=2): return signal.sosfilt(signal.butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
def noise(r, n, lo, hi): return nrm(filt(r.standard_normal(n), "band", [lo, min(hi, 20000)]))
def modal(fs, ds, gs, n, r=None): t = T(n); return sum(g * np.exp(-t / d) * np.sin(2 * np.pi * f * t + (0 if r is None else r.uniform(0, 6))) for f, d, g in zip(fs, ds, gs))
def put(o, x, t, g=1., p=0.):
    i = int(t * SR); x = x[:max(0, len(o) - i)]; l, q = np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4); o[i:i + len(x), 0] += x * g * l * 1.414; o[i:i + len(x), 1] += x * g * q * 1.414
def new(L): return np.zeros((int(L * SR), 2))
# ---------------------------------------------------------------- the sounds
def grains(r, L=1., dens=160, f=(2600, 9000)):
    o = new(L)
    for _ in range(int(dens * L)): u = r.uniform(0, L - .03); n = int(.012 * SR); fr = r.uniform(*f); put(o, np.sin(2 * np.pi * fr * T(n)) * np.exp(-T(n) / r.uniform(.0008, .003)), u, r.uniform(.1, 1) ** 2, r.uniform(-.6, .6))
    return o
def step(r, dirt=1): o = new(.35); n = int(.2 * SR); put(o, filt(r.standard_normal(n), "low", 170) * np.exp(-T(n) / .035), 0, 6); put(o, noise(r, n, 500, 3200) * np.exp(-T(n) / .045) * (.5 + .5 * np.abs(filt(r.standard_normal(n), "low", 60)) * 8), .008, .5 * dirt); return o
def clank(r, f0=310, d=.35, br=1.): n = int((d * 5) * SR); k = np.array([1, 1.47, 2.09, 2.76, 3.42, 4.31, 5.6]) * f0 * r.uniform(.98, 1.02, 7); x = modal(k, d * np.array([1, .8, .6, .5, .35, .25, .15]), np.array([1, .8, .7, .5, .45, .3, .25]) * br ** np.arange(7), n, r); c = noise(r, int(.012 * SR), 900, 7000) * np.exp(-T(int(.012 * SR)) / .003); x[:len(c)] += c * 1.4; o = new(n / SR + .01); put(o, nrm(x), 0); return o
def thud(r, f=62, d=.14): n = int(.7 * SR); t = T(n); x = np.sin(2 * np.pi * (f * t + 16 * (1 - np.exp(-t / .03)) * .4)) * np.exp(-t / d) + .5 * filt(r.standard_normal(n), "low", 420) * 4 * np.exp(-t / .05); o = new(.75); put(o, nrm(x), 0); return o
def creak(r, L=.5, f0=420, up=1.5):
    n = int(L * SR); u = np.linspace(0, 1, n); rate = 38 + 50 * np.sin(np.pi * u) + 8 * np.cumsum(r.standard_normal(n)) / np.sqrt(n); ph = np.cumsum(rate) / SR; imp = np.diff(np.floor(ph), prepend=0) * r.uniform(.5, 1, n); y = sum(g * signal.sosfilt(signal.butter(2, [f0 * k * .97, f0 * k * 1.03], "band", fs=SR, output="sos"), imp) for k, g in ((1, 1), (1.62 * up / 1.5, .7), (2.9, .5), (4.1, .25))); o = new(L); put(o, nrm(y) * np.sin(np.pi * u) ** .5, 0); return o
def rattle(r, L=.22): o = new(L + .3); [put(o, clank(r, r.uniform(500, 1100), .03, .8)[:, 0], abs(r.normal(0, L * .3)), r.uniform(.2, 1), r.uniform(-.5, .5)) for _ in range(6)]; put(o, thud(r, 90, .05)[:, 0], 0, .8); return o
def scrape(r, L=.25, f=(1200, 6000), q=26): n = int(L * SR); u = np.linspace(0, 1, n); m = .5 + .5 * np.sin(2 * np.pi * np.cumsum(q * (1 + .5 * u)) / SR + 2 * np.cumsum(r.standard_normal(n)) / np.sqrt(n)); o = new(L); put(o, noise(r, n, *f) * m * np.sin(np.pi * u) ** .7, 0); return o
def crickets(r, L):
    n = int(L * SR); t = T(n); o = new(L)
    for f, rp, dt, p, g in ((4150, 2.6, 34, -.6, 1), (4480, 2.15, 31, .55, .8), (3820, 3.1, 38, .1, .45)): y = np.sin(2 * np.pi * f * t) * np.clip(np.sin(2 * np.pi * dt * t), 0, 1) ** 1.5 * (signal.sawtooth(2 * np.pi * (rp * t + r.uniform())) < -.35); put(o, filt(y, "band", [3000, 6000]), 0, g, p)
    k = int(.25 * SR); o[:k] *= np.linspace(0, 1, k)[:, None]; o[-k:] *= np.linspace(1, 0, k)[:, None]; return o
def birds(r, L, dens=2.2):
    o = new(L)
    for _ in range(int(dens * L)):
        t0, p, g, f0 = r.uniform(0, max(.05, L - .5)), r.uniform(-.8, .8), r.uniform(.3, 1), r.uniform(2300, 3900)
        for k in range(int(r.integers(2, 5))): n = int(r.uniform(.05, .11) * SR); u = np.linspace(0, 1, n); f = f0 * (1 + r.uniform(-.2, .25) * np.sin(np.pi * u) + r.uniform(-.1, .1) * u); put(o, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u) ** 1.3, t0 + k * r.uniform(.08, .13), g, p)
    return o
def cloth(r, L=.4): n = int(L * SR); u = np.linspace(0, 1, n); o = new(L); put(o, noise(r, n, 700, 5200) * np.sin(np.pi * u ** .6) * (.4 + np.abs(filt(r.standard_normal(n), "low", 25)) * 12), 0); return o
def switch(r): o = new(.12); [put(o, noise(r, int(.006 * SR), 1800, 7500) * np.exp(-T(int(.006 * SR)) / .0014), d, g) for d, g in ((0, 1), (.011, .55))]; put(o, modal([2100, 3300], [.008, .006], [.5, .3], int(.05 * SR)), 0, .6); return o
def china(r, f=2100, d=.12): o = new(d * 6); put(o, nrm(modal(np.array([1, 2.32, 3.9, 5.1]) * f, [d, d * .7, d * .4, d * .3], [1, .6, .4, .2], int(d * 5 * SR), r)), 0); return o
def smash(r):
    o = new(1.2); put(o, thud(r, 120, .04)[:, 0], 0, .7); put(o, noise(r, int(.05 * SR), 1500, 11000) * np.exp(-T(int(.05 * SR)) / .012), 0, .9)
    for _ in range(22): put(o, china(r, r.uniform(1900, 5200), r.uniform(.012, .05))[:, 0], r.beta(1, 4) * .8, r.uniform(.1, .7), r.uniform(-.7, .7))
    return o
def drip(r): n = int(.09 * SR); t = T(n); o = new(.12); put(o, np.sin(2 * np.pi * (780 * t + 4200 * t ** 2)) * np.exp(-t / .016), 0); return o
def fan(r, L): n = int(L * SR); t = T(n); o = new(L); y = noise(r, n, 160, 1100) * (.35 + .65 * np.clip(np.sin(2 * np.pi * 3.05 * t), 0, 1) ** 2); [put(o, creak(r, .12, 900)[:, 0], k / 1.02, .10, .3) for k in range(int(L))]; put(o, y, 0, .8); return fade(o)
def fade(o, k=.12): k = int(k * SR); o[:k] *= np.linspace(0, 1, k)[:, None]; o[-k:] *= np.linspace(1, 0, k)[:, None]; return o
def bus(r, L):
    n = int(L * SR); t = T(n); f = 41 + 5 * np.sin(np.pi * t / L); ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(g * np.sin(k * ph + .3 * k * np.sin(ph / 3)) for k, g in ((1, .5), (2, 1), (3, .8), (4, .6), (6, .45), (8, .3), (11, .2))) * (1 + .25 * filt(r.standard_normal(n), "low", 14) * 20); o = new(L); put(o, nrm(filt(y, "high", 70)), 0); put(o, noise(r, n, 220, 900), 0, .25); [put(o, rattle(r, .1)[:, 0], u, .25, .4) for u in np.arange(.2, L - .4, .49)]; return fade(o)
def rubble(r, L=1.9):
    o = new(L + .6); n = int(L * SR); t = T(n); put(o, thud(r, 44, .3)[:, 0], 0, 1.); put(o, filt(noise(r, n, 60, 2600), "low", 1800) * np.exp(-t / .5) * (1 - np.exp(-t / .01)), 0, 1.)
    for _ in range(70): put(o, thud(r, r.uniform(90, 330), r.uniform(.012, .05))[:, 0], r.beta(1.2, 3.4) * L, r.uniform(.08, .5), r.uniform(-.8, .8))
    return o
def wind(r, L, f=(180, 700)): n = int(L * SR); o = np.stack([noise(r, n, *f) for _ in range(2)], 1) * (.55 + .45 * np.sin(np.linspace(0, 5, n)))[:, None]; return fade(o, .3)
def needle(r): o = new(.4); put(o, clank(r, 1500, .02, .7)[:, 0], 0, 1.); put(o, thud(r, 150, .02)[:, 0], 0, .8); [put(o, clank(r, 1500, .012, .7)[:, 0], .045 * k, .4 * .6 ** k) for k in range(1, 5)]; return o
# ---------------------------------------------------------------- the list: (time, sound, LU against the music, pan)
def events():
    r = np.random.default_rng(1987); L = []; e = lambda t, x, lu, p=0.: L.append((t, x, lu, p)); tk = lambda t0, t1: [q for q in EV["tick"] if t0 - 1e-3 <= q < t1 - 1e-3]
    e(0., fade(grains(r, 1.25), .05), -17); e(bt(8), birds(r, 1.9), -17); [e(bt(b), step(r), -15, .3) for b in (8, 9, 10, 11)]; e(bt(9.5), creak(r, .35, 700), -18, .3)
    e(bt(12.2), creak(r, .55, 300), -13, -.2); [e(q, rattle(r, .03), -17, .2) for q in tk(bt(12), bt(16))[::3]]; e(bt(14.4), creak(r, .6, 240), -12, .2); e(bt(16), clank(r, 190, .30), -11); e(bt(16), thud(r, 50, .2), -12); e(bt(16) + .16, clank(r, 210, .12), -15)
    [e(bt(b), rattle(r), -13, .1) for b in (16.5, 17.5, 18.5, 19.5)]; e(bt(17), creak(r, .3, 820), -18, -.3); e(bt(18.8), creak(r, .3, 860), -18, -.3)
    [e(bt(b), scrape(r, .28, (1500, 7000)), -14, .15) for b in (20.5, 21.5, 22.5)]; [e(bt(b), china(r, 3100, .02), -17, .15) for b in (22.8, 23, 23.3)]
    e(bt(24), crickets(r, bt(8)), -17); [e(bt(b), step(r), -9, -.1) for b in (24, 25, 26, 27, 27.75)]; e(bt(27.9), rattle(r, .1), -15, .2)
    e(bt(31.9), cloth(r, .5), -12); [e(bt(b), creak(r, .22, 520), -17, p) for b, p in ((33.2, -.5), (34.6, .5))]
    [e(q, scrape(r, .10, (2200, 9000), 60), -15, .1) for q in tk(bt(36), bt(40))[::2]]; [e(q, china(r, 2500, .05), -18, .1) for q in tk(bt(36), bt(40))[::4]]
    e(bt(40), creak(r, .5, 380), -15, .4); e(bt(41.5), scrape(r, .13, (900, 5000), 90), -14); e(bt(43), scrape(r, .13, (900, 5000), 90), -14); e(bt(44), crickets(r, bt(4)), -18)
    [e(bt(b), step(r, .6), -15, p) for b, p in zip(range(52, 56), (-.3, .3, -.2, .2))]; e(bt(56.3), fade(grains(r, 1.3, 90), .1), -16); e(bt(62), switch(r), -6, .3)
    e(bt(64), birds(r, 1.9, 2.6), -15); e(bt(65), china(r, 1900, .09), -13, -.2); [e(bt(b), drip(r), -14, .4) for b in (64.5, 66, 67.4)]
    e(bt(74) + .13, clank(r, 840, .05, .8), -7, -.1); e(bt(74) + .27, clank(r, 900, .035, .8), -12, -.1); e(bt(74) + .16, cloth(r, .5), -14); [e(bt(b), scrape(r, .42, (1800, 8000), 70), -14, .1) for b in (76.35, 77.75)]; [e(bt(b), drip(r), -15, .5) for b in (77.2, 79.1)]
    e(bt(84), fan(r, bt(4)), -11, .1); e(bt(90), cloth(r, .5), -10); e(bt(92), bus(r, bt(3.2)), -10); e(bt(95.5), thud(r, 70, .10), -10); e(bt(95.52), cloth(r, .4), -11)
    e(bt(96), needle(r), -11); [e(bt(b), thud(r, 260, .02), -12, .1) for b in (97, 97.5)]; [e(bt(b), step(r), -13, p) for b, p in ((100.5, -.6), (101, .5), (101.5, -.3), (102, .6), (102.5, -.5), (103, .3))]; e(bt(100), creak(r, .3, 400), -15, -.4)
    e(bt(104), wind(r, bt(4), (240, 1300)), -15); e(bt(108.35), rubble(r), -9)
    e(bt(112), crickets(r, bt(8)), -14); [e(q, switch(r), -13, p) for q, p in zip((57.0492, 57.541, 58.0328, 58.5246), (-.5, .4, -.2, .5))]; e(bt(124), wind(r, bt(4), (120, 520)), -13); e(bt(126), clank(r, 120, .5), -13); e(bt(129.5), fade(grains(r, 1.0), .1), -14); return L
def lufs(x): b1, a1 = signal.butter(2, 60 / (SR / 2), "high"); y = signal.lfilter(b1, a1, x, axis=0); return 10 * np.log10(np.mean(np.sum(y ** 2, 1)) + 1e-12)
def main():
    o = np.zeros((N, 2)); rows = []
    for t, x, lu, p in events():
        i = int(t * SR); x = x[:N - i].copy(); l, q = np.cos((p + 1) * np.pi / 4) * 1.414, np.sin((p + 1) * np.pi / 4) * 1.414; x[:, 0] *= l; x[:, 1] *= q; e = np.cumsum((x ** 2).sum(1)); n = max(int(.06 * SR), int(np.searchsorted(e, .9 * e[-1]))); w = slice(max(0, i - int(.05 * SR)), min(N, i + max(n, int(.25 * SR)))); g = 10 ** ((lufs(MUS[w]) + lu - lufs(x[:n])) / 20); g = min(g, 10 ** (-9 / 20) / (np.abs(x).max() + 1e-9)); x = filt(x * g, "high", 45); x = filt(x, "low", 11000); o[i:i + len(x)] += x; rows.append((round(t, 3), lu))
    os.makedirs(os.path.dirname(OUT), exist_ok=True); sf.write(OUT, o, SR, subtype="PCM_24"); print(OUT, len(rows), "events; stem", round(lufs(o), 1), "against music", round(lufs(MUS), 1), "; peak", round(20 * np.log10(np.abs(o).max()), 1), "dBFS")
if __name__ == "__main__": main()
