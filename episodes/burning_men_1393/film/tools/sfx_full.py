#!/usr/bin/env python3
"""Effects for the whole film: tools/sfx.py plus what the fire, the escape and the aftermath need.
VCSL_DIR=... VSCO2_DIR=... python3 tools/sfx_full.py    reads sfx_events.json (0-15 s, as approved) and sfx_events_full.json (15-60 s), writes assets/sfx/SFX_FULL.wav
Same rule: every event is set by its loudness against the music in its own window, quiet ones stay at least 12 LU under it. No voices are synthesised."""
import os, sys, json
H = os.path.dirname(os.path.abspath(__file__)); F = os.path.normpath(os.path.join(H, "..")); T1 = os.path.join(os.environ.get("TMPDIR", "/tmp"), "bm_sfx_all.json")
E = json.load(open(F + "/sfx_events.json")) + json.load(open(F + "/sfx_events_full.json")); json.dump(E, open(T1, "w"))
sys.argv = ["sfx.py", T1, "--out", F + "/assets/sfx/SFX_FULL.wav", "--dur", "60"]; sys.path.insert(0, H)
import numpy as np, sfx as X
from sfx import SR, R, B, Z, S, GW, nrm, lin, put, noise, butter, filt, met, ex, T, glob

def boot(e, r):
    """A hard leather heel on stone, then the sole."""
    o = np.zeros((int(.42 * SR), 2)); p = e.get("pan", 0); w = nrm(ex(S.trim_onset(S.load(sorted(glob.glob(S.VCSL + "/Idiophones/Struck Idiophones/Woodblock/wood_click_f_*.wav"))[int(r.integers(2))]).copy(), thresh_db=-22)[:int(.2 * SR)], .018))
    put(o, B._rs(w, -9 + r.uniform(-1, 1)), 0, .8, p); put(o, B.drum(.9, f0=78, idx=int(r.integers(9)), length=.22, decay=.045), 0, .8, p); put(o, nrm(butter(Z.stomp(.8, int(r.integers(99)), weight=.6), "low", 2200)), .035, .55, p); sc = noise(int(.06 * SR), 800, 4200, r); put(o, nrm(sc) * np.hanning(len(sc)), .045, .14, p); return o, 0.
def thud(e, r):
    """A body in straw meets the floor."""
    o = np.zeros((int(.6 * SR), 2)); put(o, B.drum(1., f0=54, idx=3, length=.45, decay=.10), 0, 1.); put(o, nrm(butter(Z.stomp(1., 5, weight=.9), "low", 1100)), .004, .7); fl = X.flax(dict(len=.30, n=1), r)[0]; put(o, nrm(fl), 0, .30); return o, 0.
def goblet_fall(e, r):
    """Gold on stone: a ringing hit, shorter and shorter bounces, a roll."""
    o = np.zeros((int(1.3 * SR), 2)); fc = nrm(S.trim_onset(S.load(S.VCSL + "/Idiophones/Struck Idiophones/Finger Cymbals/Fing_Cymb.wav").copy(), thresh_db=-22)[:int(.9 * SR)]); t, g = 0., 1.
    for k in range(6): put(o, ex(B._rs(fc, -9 + .7 * k), .20 * .82 ** k), t, .55 * g, .2 - .06 * k); put(o, met("Cowbells/Cowbell2_Normal_v2*", 0, 6 + k, .035), t, .75 * g, .1); put(o, met("Brake Drum/BrakeDrum2_Hammer1_v*", 0, 9, .02), t, .4 * g); t += .21 * .68 ** k; g *= .58
    for k in range(9): put(o, ex(B._rs(fc, -4), .03), t + .035 * k * (1 + .05 * k), .07 * (1 - k / 10), -.2); return_ = 0
    return butter(o, "low", 9000), 0.
def table_fall(e, r):
    """The trestle goes: a creak of boards, the board booms, plates and cups follow it down."""
    o = np.zeros((int(1.5 * SR), 2)); slit = [S.trim_onset(S.load(f).copy(), thresh_db=-22) for f in sorted(glob.glob(S.VCSL + "/Idiophones/Struck Idiophones/Slit Drum/LogDrumLo*_v[23]_*.wav"))]; pre = .30
    for k in range(7): put(o, nrm(butter(ex(B._rs(nrm(slit[k % len(slit)]), 3 - k)[:int(.2 * SR)], .03), "high", 300)), .02 + k * .036, .10 + .03 * k, r.uniform(-.3, .3))
    for d, g, p in ((0, 1., -.25), (.055, .75, .3), (.34, .5, .1)): put(o, nrm(ex(B._rs(nrm(slit[int(r.integers(len(slit)))]), -12)[:int(.6 * SR)], .11)), pre + d, .9 * g, p); put(o, B.drum(1., f0=48, idx=7, length=.6, decay=.16), pre + d, g, p * .5); put(o, nrm(butter(Z.stomp(1., 9, weight=1.), "low", 1600)), pre + d, .7 * g, p)
    for k in range(13): put(o, met("Cowbells/Cowbell2_Normal_v2*", 0, r.uniform(2, 17), r.uniform(.015, .05)), pre + .02 + r.uniform(0, .75) ** 1.3, r.uniform(.10, .34), r.uniform(-.8, .8))
    return butter(o, "low", 8500), pre
def chain_break(e, r):
    """The pin shears: one bright crack, links falling to the stone."""
    o = np.zeros((int(1.2 * SR), 2)); put(o, met("Anvil/Anvil_Hit[123]_v3*", 1, 1, .16), 0, .9, .1); put(o, met("Brake Drum/BrakeDrum2_Hammer1_v*", 2, 2, .06), .001, .7, -.1); put(o, nrm(noise(int(.03 * SR), 1500, 8000, r)) * np.exp(-T(int(.03 * SR)) / .006), 0, .5)
    for k in range(16): put(o, B.chain(.9 * np.exp(-k / 7), idx=60 + k, links=4, spread=.02, heavy=.4, decay=.8), .09 + .045 * k + r.uniform(0, .02), .6, r.uniform(-.6, .6))
    return o, 0.
def splash(e, r):
    """A man goes into a full tub: the slap, the hollow, the sheet that goes up, and the rain of it coming down."""
    L = e.get("len", 1.7); n = int(L * SR); t = T(n); o = np.zeros((n, 2)); put(o, B.drum(1., f0=58, idx=2, length=.5, decay=.13), 0, .9)
    for c in range(2):
        hiss = sum(nrm(noise(n, f, f * 2.2, r)) * g * (np.exp(-t / d) * (1 - np.exp(-t / a_))) for f, g, a_, d in ((160, 1.1, .004, .16), (420, 1., .006, .22), (1000, .8, .012, .30), (2300, .55, .03, .36), (4800, .30, .05, .40)))
        o[:, c] += hiss * 1.2
    for _ in range(int(150 * L)):
        u = r.beta(1.7, 3.2) * L; f = r.uniform(420, 2100); k = int(r.uniform(.012, .05) * SR); s = T(k); y = np.sin(2 * np.pi * f * (s + 4.5 * s ** 2 * r.uniform(.5, 2))) * np.exp(-s / r.uniform(.004, .014)); put(o, y, u, .16 * r.uniform(.2, 1) ** 2, r.uniform(-.8, .8))
    for k, f in enumerate((150, 210, 128)): s = T(int(.16 * SR)); put(o, np.sin(2 * np.pi * f * (s + 2.2 * s ** 2)) * np.exp(-s / .05) * np.hanning(2 * len(s))[:len(s)] ** .3, .10 + .09 * k, .45, .2 * (k - 1))
    return butter(o, "low", 10500), 0.
def steam(e, r):
    L = e.get("len", 1.4); n = int(L * SR); t = T(n); o = np.zeros((n, 2)); fl = 1 + .5 * butter(r.standard_normal(n), "low", 18) * 14
    for c in range(2): o[:, c] = (nrm(noise(n, 3200, 9000, r)) + .5 * nrm(noise(n, 1200, 3000, r))) * np.clip(fl, .2, 2) * (1 - np.exp(-t / .04)) * np.exp(-t / (L * .35))
    return butter(o, "low", 9500), 0.
def drips(e, r):
    L = e["end"] - e["t"]; o = np.zeros((int(L * SR), 2)); u = 0.
    while u < L - .1: f = r.uniform(700, 1900); s = T(int(.06 * SR)); put(o, np.sin(2 * np.pi * f * (s + 3.5 * s ** 2)) * np.exp(-s / .011), u, r.uniform(.3, 1), r.uniform(-.6, .6)); u += r.exponential(.10) + .02
    return o, 0.
def bow_drop(e, r):
    """The melody hand stops: a short dry scrape, a small stick on boards."""
    o = np.zeros((int(.8 * SR), 2)); n = int(.09 * SR); put(o, nrm(noise(n, 700, 3800, r)) * np.hanning(n), 0, .35, -.1); w = [nrm(ex(S.trim_onset(S.load(f).copy(), thresh_db=-22)[:int(.2 * SR)], .016)) for f in sorted(glob.glob(S.VCSL + "/Idiophones/Struck Idiophones/Woodblock/wood_click_f_*.wav"))[:2]]
    for k, (d, g) in enumerate(((.34, 1.), (.44, .55), (.51, .32), (.555, .2))): put(o, B._rs(w[k % 2], 4 + k), d, g * .6, .15)
    return o, 0.
def iron_lift(e, r):
    o = np.zeros((int(.7 * SR), 2)); [put(o, met("Anvil/Anvil_Hit[123]_v1*", k % 3, 7 + 2 * k, .025), .05 * k + r.uniform(0, .015), .3 + .1 * k, .2) for k in range(4)]; put(o, met("Anvil/Anvil_Hit[123]_v2*", 1, 4, .09), .24, .7, .2); return o, .24
def cold_air(e, r):
    L = e["end"] - e["t"]; n = int(L * SR); t = T(n); o = np.stack([nrm(noise(n, 180, 620, r)) + .35 * nrm(noise(n, 700, 1600, r)) for _ in range(2)], 1); m = .55 + .45 * np.interp(t, np.linspace(0, L, 7), r.uniform(0, 1, 7)); k = int(.35 * SR); o *= m[:, None]; o[:k] *= np.linspace(0, 1, k)[:, None]; o[-k:] *= np.linspace(1, 0, k)[:, None]; return o, 0.
for f in (boot, thud, goblet_fall, table_fall, chain_break, splash, steam, drips, bow_drop, iron_lift, cold_air): setattr(X, f.__name__, f)
X.LU.update(boot=-6., thud=-6., goblet_fall=-5., table_fall=-2.5, chain_break=-1.5, splash=.5, steam=-9., drips=-14., bow_drop=-8., iron_lift=-9., cold_air=-15.); X.READ |= {"boot", "thud", "goblet_fall", "table_fall", "chain_break", "splash", "steam", "bow_drop"}
if __name__ == "__main__": X.main()
