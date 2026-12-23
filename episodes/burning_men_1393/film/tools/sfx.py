#!/usr/bin/env python3
"""Event-driven SFX stem.   VCSL_DIR=... VSCO2_DIR=... python3 tools/sfx.py [sfx_events.json] [--out assets/sfx/SFX_STEM.wav] [--dur 15] [--start 0]
Event: {"t": s, "kind": ..., optional "end": s (beds), "gain": dB on top of the kind's level, "pan": -1..1, "n": count, "len": s, "seed": k, "stop": s (cut dead there), "read": true}
Every event is set by its loudness AGAINST THE MUSIC in its own window, so the numbers below are what is heard, not fader positions.
Beds and quiet effects are then held at least 12 LU under the music in every 0.4 s window; only events marked "read" (a chain snap, a lock, a door)
may stand out for a moment. Real CC0 recordings (VCSL): iron, wood, skins, claps, cups. Synthesised: fire, cloth, flax. Never a synthesised voice:
"crowd_laugh" plays assets/sfx/crowd_laugh.wav if somebody puts a real recording there, and is skipped otherwise."""
import os, sys, json, glob, argparse
H = os.path.dirname(os.path.abspath(__file__)); F = os.path.normpath(os.path.join(H, "..")); sys.path.insert(0, os.path.normpath(os.path.join(F, "../music/hooks/source")))
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import bm_inst as B, kz2_inst as Z, samples as S, gw_inst as GW
from dsp import SR, butter, filt, pan as eqpan
A = argparse.ArgumentParser(); A.add_argument("events", nargs="?", default=F + "/sfx_events.json"); A.add_argument("--out", default=F + "/assets/sfx/SFX_STEM.wav"); A.add_argument("--music", default=F + "/../music/full/BURNING_MEN_V3_FULL_60S.wav"); A.add_argument("--dur", type=float, default=15.); A.add_argument("--start", type=float, default=0.); A.add_argument("--margin", type=float, default=12.); a = A.parse_args()
R = np.random.default_rng; nrm = B.norm; lin = lambda d: 10 ** (d / 20)
def T(n): return np.arange(n) / SR
def ex(y, tau): return y * np.exp(-T(len(y)) / tau)
def met(pat, i=0, semis=0., tau=.06, ln=.5): y = B._rs(B._metal(pat, i), semis)[:int(ln * SR)]; return nrm(ex(y, tau))
def put(o, y, t, g=1., p=0.):
    i = int(t * SR); y = eqpan(y, p) if y.ndim == 1 else y; j = max(-i, 0); i = max(i, 0); k = min(len(y) - j, len(o) - i)
    if k > 0: o[i:i + k] += y[j:j + k] * g
def noise(n, lo, hi, r): return butter(r.standard_normal(n), "band", [lo, hi], order=2)
# ------------------------------------------------------------------ makers: (stereo buffer, seconds before the event's own time)
def chain_taut(e, r):
    """Slack links run out, then the whole chain stops dead: iron on iron, a low thud through the body, a short shiver."""
    pre = .16; o = np.zeros((int(.95 * SR), 2)); t = 0.
    while t < pre - .006: put(o, B.chain(.25 + .6 * (t / pre) ** 2, idx=int(r.integers(1e6)), links=3, spread=.010, heavy=.25, decay=.6), t, .55, r.uniform(-.4, .4)); t += r.uniform(.010, .022) * (1.25 - .6 * t / pre)
    put(o, met("Anvil/Anvil_Hit[123]_v3*", 0, -5, .10), pre, .85, -.1); put(o, met("Brake Drum/BrakeDrum2_Hammer1_v*", 2, -3, .085), pre + .002, .8, .15); put(o, B.chain(1., idx=5, links=8, spread=.016, heavy=.7, decay=1.4), pre, .9); put(o, B.drum(1., f0=62, idx=3, length=.3, decay=.07), pre, .9)
    for k in range(9): put(o, B.chain(.55 * np.exp(-k / 3.), idx=40 + k, links=3, spread=.010, heavy=.2, decay=.7), pre + .055 + .047 * k + r.uniform(0, .012), .5, r.uniform(-.5, .5))
    return o, pre
def chain_rattle(e, r):
    L = e.get("len", .28); o = np.zeros((int((L + .3) * SR), 2)); t = 0.; k = 0
    while t < L: put(o, B.chain((1. if k == 0 else r.uniform(.3, .7) * (1 - .6 * t / L)), idx=int(r.integers(1e6)), links=5 if k == 0 else 3, spread=.018, heavy=.35, decay=.8), t, 1., r.uniform(-.4, .4)); t += r.uniform(.024, .055); k += 1
    return o, 0.
def chain_lock(e, r):
    """A shackle: the pin slides (two small ticks), then the bolt drops home."""
    o = np.zeros((int(.5 * SR), 2)); w = lambda i, s, tau: nrm(ex(S.trim_onset(S.load(sorted(glob.glob(S.VCSL + "/Idiophones/Struck Idiophones/Woodblock/wood_click_f_*.wav"))[i]).copy(), thresh_db=-22)[:int(.2 * SR)], tau))
    put(o, met("Anvil/Anvil_Hit[123]_v1*", 1, 14, .010), .000, .30, .2); put(o, met("Anvil/Anvil_Hit[123]_v1*", 2, 12, .012), .062, .38, .1)
    put(o, met("Anvil/Anvil_Hit[123]_v3*", 0, 5, .030), .110, .9); put(o, met("Brake Drum/BrakeDrum2_Hammer1_v*", 1, 7, .035), .111, .8, -.1); put(o, B._rs(w(0, 0, .02), -7), .110, .6); put(o, B.drum(.8, f0=120, idx=2, length=.15, decay=.03), .110, .35); put(o, B.chain(.6, idx=71, links=4, spread=.05, heavy=.3, decay=.7), .165, .35, -.2)
    return o, .110
def footstep(e, r):
    o = np.zeros((int(.3 * SR), 2)); k = int(r.integers(1000)); hl = butter(Z.stomp(.8, k, weight=.55), "low", 2600); put(o, nrm(hl), 0, .8, e.get("pan", 0)); sc = noise(int(.05 * SR), 900, 5200, r); put(o, nrm(sc) * np.hanning(len(sc)), .010, .16, e.get("pan", 0)); return o, 0.
def stomp(e, r): y = Z.stomps(1., idx=int(r.integers(1000)), n=e.get("n", 6)); return np.concatenate([y, np.zeros((4800, 2))]), 0.
def cloth(e, r):
    L = e.get("len", .45); n = int(L * SR); c = np.interp(np.arange(n), np.linspace(0, n, 9), r.uniform(.25, 1, 9)); fl = 1 + .5 * butter(r.standard_normal(n), "low", 26) * 18; y = noise(n, 500, 4200, r) * c * np.clip(fl, .15, 2.2) * np.sin(np.pi * np.linspace(0, 1, n) ** .7) ** 1.4; lo = noise(n, 140, 520, r) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    p = np.linspace(-.35, .35, n) * (1 if r.random() < .5 else -1) + e.get("pan", 0); y = nrm(filt(y, "highshelf", 5000, .7, -5)) + .5 * nrm(lo); q = (np.clip(p, -1, 1) + 1) * np.pi / 4; return np.stack([y * np.cos(q), y * np.sin(q)], 1), L * .42
def flax(e, r):
    """Dry fibres pressed and pulled: thousands of tiny ticks, soft, close to the ear."""
    L = e.get("len", .5); n = int(L * SR); o = np.zeros((n + 2400, 2)); en = lambda u: .25 + .75 * abs(np.sin(np.pi * u * e.get("n", 2)))
    for _ in range(int(L * 520)):
        t = r.uniform(0, L); k = int(r.uniform(.0015, .006) * SR); f = r.uniform(1800, 6500); y = r.standard_normal(k) * np.hanning(k) ; y = y * np.cos(2 * np.pi * f * T(k)); put(o, y, t, r.uniform(.2, 1) ** 2 * en(t / L), r.uniform(-.5, .5))
    return butter(butter(o, "high", 900), "low", 8000), 0.
def goblet(e, r):
    o = np.zeros((int(.7 * SR), 2)); fc = nrm(S.trim_onset(S.load(S.VCSL + "/Idiophones/Struck Idiophones/Finger Cymbals/Fing_Cymb.wav").copy(), thresh_db=-22)[:int(.6 * SR)])
    for d, s, g, p in ((0, -5, 1., -.2), (.021, -1.5, .7, .25)): put(o, ex(B._rs(fc, s), .09), d, g * .5, p); put(o, met("Cowbells/Cowbell2_Normal_v2*", 0, 13 + s, .022), d, g * .8, p)
    return butter(o, "low", 8500), 0.
def crowd_clap(e, r):
    n = e.get("n", 14); o = np.zeros((int(.35 * SR), 2))
    for k in range(n): put(o, S.hit("clap_solo", int(r.integers(99)), r.uniform(.5, 1), pitch=r.uniform(-3, 3)), .012 + abs(r.normal(0, .016)), 1., r.uniform(-.95, .95))
    return butter(o, "low", 7000), .014
def crowd_laugh(e, r):
    p = F + "/assets/sfx/crowd_laugh.wav"
    if not os.path.exists(p): return None, 0.
    y, sr = sf.read(p, always_2d=True); y = signal.resample_poly(y, SR, sr, axis=0) if sr != SR else y; L = int(e.get("len", 1.8) * SR); y = y[:L].copy(); k = min(int(.15 * SR), len(y)); y[-k:] *= np.linspace(1, 0, k)[:, None]; return (np.repeat(y, 2, 1) if y.shape[1] == 1 else y), 0.
def fire_whoosh(e, r):
    L = e.get("len", .7); n = int(L * SR); u = np.linspace(0, 1, n); out = []
    for c in range(2):
        x = r.standard_normal(n); y = sum(butter(x, "band", [f, f * 2.0], order=2) * np.exp(-((u - m) / w) ** 2) * g for f, m, w, g in ((90, .32, .34, 1.6), (200, .26, .26, 1.3), (450, .20, .19, 1.), (1000, .16, .14, .7), (2200, .13, .10, .42), (4400, .11, .07, .2))); out.append(y * (1 + .35 * butter(r.standard_normal(n), "low", 18) * 25).clip(.3, 2))
    return nrm(np.stack(out, 1)), .16 * L if e.get("attack") is None else e["attack"]
def fire_crackle(e, r):
    """A burning costume: a low fluttering roar, dry snaps in bursts, a few loud pops."""
    L = e["end"] - e["t"]; n = int(L * SR); o = np.zeros((n, 2)); t = T(n); fl = np.interp(t, np.arange(0, L + .2, .055), r.uniform(.45, 1.25, len(np.arange(0, L + .2, .055))))
    for c in range(2): o[:, c] += nrm(noise(n, 70, 480, r)) * fl * .55 + nrm(noise(n, 500, 2600, r)) * fl ** 2 * .16
    tt = 0.
    while tt < L:
        tt += r.exponential(.016 / e.get("dense", 1.)); big = r.random() < .07; k = int(r.uniform(.002, .009 if not big else .022) * SR); y = r.standard_normal(k) * np.exp(-T(k) / (k / SR / 4)); y = filt(y, "peak", r.uniform(1200, 5200), 1.5, 9); put(o, nrm(y), tt, (.95 if big else .5 * r.uniform(.15, 1) ** 1.6), r.uniform(-.8, .8))
    k = min(int(.04 * SR), n // 4); o[:k] *= np.linspace(0, 1, k)[:, None]; return butter(o, "low", 9000), 0.
def door(e, r):
    """Two oak leaves thrown open: the bar jumps, the wood booms, air rushes in."""
    o = np.zeros((int(1.1 * SR), 2)); slit = [S.trim_onset(S.load(f).copy(), thresh_db=-22) for f in sorted(glob.glob(S.VCSL + "/Idiophones/Struck Idiophones/Slit Drum/LogDrumLo*_v[23]_*.wav"))]
    put(o, met("Brake Drum/BrakeDrum2_Hammer1_v*", 0, -4, .05), .00, .55, .1); put(o, met("Anvil/Anvil_Hit[123]_v2*", 1, -2, .04), .012, .4, -.15)
    for d, g, p in ((.035, 1., -.35), (.075, .85, .35)): put(o, nrm(ex(B._rs(nrm(slit[0 if p < 0 else -1]), -9)[:int(.5 * SR)], .09)), d, g * .8, p); put(o, B.drum(1., f0=52, idx=4, length=.55, decay=.15), d, g, p * .4); put(o, nrm(butter(Z.stomp(1., 9, weight=1.1), "low", 1500)), d, g * .6, p)
    w, _ = fire_whoosh(dict(len=.8), r); put(o, butter(w, "low", 1800), .02, .35); return o, .035
def ember(e, r):
    o = np.zeros((int(.5 * SR), 2)); [put(o, nrm(r.standard_normal(int(.004 * SR)) * np.exp(-T(int(.004 * SR)) / .0009)), r.uniform(0, .4), r.uniform(.3, 1), r.uniform(-.7, .7)) for _ in range(e.get("n", 5))]; return butter(o, "band", [1500, 7500]), 0.
# loudness against the music (LU, K-weighted, over the event's own first 0.4 s; beds over their whole length)
LU = dict(chain_taut=-2., chain_rattle=-12., chain_lock=-4., footstep=-14., stomp=-12., cloth=-14., flax=-12.5, goblet=-13., crowd_clap=-13., crowd_laugh=-12., fire_whoosh=-9., fire_crackle=-12.5, door=-3., ember=-16.)
READ = {"chain_taut", "chain_lock", "door", "fire_whoosh"}
sos = [np.array(c) for c in ()]; Kf = pyln.Meter(SR)._filters
def kw(x):
    for f in Kf.values(): x = signal.lfilter(f.b, f.a, x, axis=0) * f.passband_gain
    return x
pw = lambda x: float(np.sum(np.mean(x ** 2, axis=0))) + 1e-14
def main():
    E = sorted(json.load(open(a.events)), key=lambda e: e["t"]); N = int(a.dur * SR); mus = sf.read(a.music, always_2d=True)[0]; i0 = int(a.start * SR); mus = np.roll(mus, -i0, axis=0)[:N]; mk = kw(mus); bed, rd = np.zeros((N, 2)), np.zeros((N, 2)); rep = []
    for j, e in enumerate(E):
        k = e["kind"]; y, pre = globals()[k](e, R(e.get("seed", 100 + 7 * j)))
        if y is None: rep.append(f"  {e['t']:6.3f} {k:13s} SKIPPED: no real recording in assets/sfx"); continue
        if e.get("stop") is not None: q = int((e["stop"] - e["t"] + pre) * SR); y = y[:max(q, 1)].copy(); f = min(int(.008 * SR), len(y)); y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None] ** 2
        w = len(y) if "end" in e else min(len(y), int(.4 * SR)); s = max(int((e["t"] - pre) * SR), 0); ref = pw(mk[s:s + w]) if s < N else 1e-3; g = np.sqrt(ref / pw(kw(y)[:w])) * lin(LU[k] + e.get("gain", 0)); read = e.get("read", k in READ); y = y * g
        if e.get("pan") and k not in ("footstep", "cloth"): p = (np.clip(e["pan"], -1, 1) + 1) * np.pi / 4; y = np.stack([y.mean(1) * np.cos(p), y.mean(1) * np.sin(p)], 1) * 1.2
        put(rd if read else bed, y, e["t"] - pre); rep.append(f"  {e['t']:6.3f} {k:13s} {LU[k] + e.get('gain', 0):+5.1f} LU{'  reads' if read else ''}")
    # the margin: in every 0.4 s window the quiet group stays `margin` LU under the music
    W = int(.4 * SR); m2 = uniform_filter1d(np.sum(mk ** 2, 1), W, mode="nearest"); g = np.ones(N)
    for _ in range(4): b2 = uniform_filter1d(np.sum(kw(bed * g[:, None]) ** 2, 1), W, mode="nearest"); need = np.minimum(1, np.sqrt(np.maximum(m2, 1e-9) * lin(-2 * a.margin) / np.maximum(b2, 1e-12))); h = int(.12 * SR); g = g * uniform_filter1d(minimum_filter1d(need, 2 * h + 1), h)
    bed *= g[:, None]; out = bed + rd; out = butter(out, "high", 45); pk = np.abs(out).max(1); lm = np.minimum(1, lin(-7.) / np.maximum(pk, 1e-9)); q = int(.002 * SR); out *= uniform_filter1d(minimum_filter1d(lm, 2 * q + 1), q)[:, None]; k = int(.02 * SR); out[-k:] *= np.linspace(1, 0, k)[:, None]
    os.makedirs(os.path.dirname(a.out), exist_ok=True); sf.write(a.out, out, SR, subtype="PCM_24"); print("\n".join(rep))
    d = lambda x: 10 * np.log10(uniform_filter1d(np.sum(kw(x) ** 2, 1), W, mode="nearest") + 1e-12) - 10 * np.log10(m2 + 1e-12); db_, dr = d(bed), d(rd); at = np.arange(W // 2, N - W // 2, int(.2 * SR)); print(f"quiet group vs music, worst 0.4 s window {db_[at].max():+.1f} LU at {at[db_[at].argmax()] / SR:.1f} s; reading events worst {dr[at].max():+.1f} LU at {at[dr[at].argmax()] / SR:.1f} s; margin limiter up to {20 * np.log10(g.min()):.1f} dB"); print(f"stem peak {20 * np.log10(np.abs(out).max()):.1f} dBFS -> {a.out}")
if __name__ == "__main__": main()
