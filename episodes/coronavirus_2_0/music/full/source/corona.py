"""The players of CORONAVIRUS 2.0, on top of the house band (band.py, tiny.py, syph.py, samp.py, studio.py). The lead of every demo is treated as a singer: it scoops into notes,
leans on the long ones, lets its vibrato wake up late, falls off the ends and breathes between the phrases. No voices anywhere, recorded or synthesised."""
import numpy as np
from syph import *
import samp as S, surge
from dsp import filt, svf_tv


def blow(seg, bank, idx=0, scoop=1.2, rise=.055, vib=.22, rate=5.3, wake=.20, fall=0., rel=.07, bite=None, bg=.5, start=.0, att=.004, zone=0., tie=.09, oct_=0, xf=.04, g=7.):
    """a wind player. seg = [(t, dur, midi, vel, flags)]; flags: 'sN' scoop from N semitones below, 'fN' falls N semitones at the end, 'S' slow smear over most of the scoop, 'n' tongued (no slide from the
    note before), 'v' wide vibrato, 'q' plain short note. Neighbouring notes are slurred: the pitch travels from one recording into the next -> [(mono wave, t)]"""
    o = []
    for i, (t, d, m, v, fl) in enumerate(seg):
        pr = seg[i - 1] if i and "n" not in fl and t - (seg[i - 1][0] + seg[i - 1][1]) < .035 else None; nx = i + 1 < len(seg) and "n" not in seg[i + 1][4] and seg[i + 1][0] - t - d < .035
        sc = next((float(f[1:]) for f in fl if f[0] == "s"), scoop if not pr else 0.); fa = next((float(f[1:]) for f in fl if f[0] == "f" and len(f) > 1), fall); T = d + (xf if nx else rel); q = np.arange(0, T + .012, .004); p = np.zeros(len(q)); r = rise * (2.4 if "S" in fl else 1.)
        if pr and not sc: u = np.clip((q + .012) / .045, 0, 1); p += np.clip(pr[2] - m, -7, 7) * (1 - u * u * (3 - 2 * u))
        elif sc: p -= sc * (1 - np.clip(q / r, 0, 1)) ** 1.6
        if d > wake + .08 and "q" not in fl: p += vib * (2. if "v" in fl else 1.) * np.clip((q - wake) / .16, 0, 1) * np.sin(TAU * rate * (q - wake))
        if fa: w = min(.16, d * .5); p -= fa * np.clip((q - (d - w)) / (w + rel * .7), 0, 1) ** 1.5
        y = play(bank, m + oct_, d, 1., idx + i, xf if nx else rel, list(zip(q, p)), start if not pr else start + .05, att if not pr else xf * .7, zone=zone, tilt=False); n = len(y); w = np.arange(n) / SR
        o.append((y * v * (.84 + .16 * np.sin(np.pi * np.clip(w / max(d, .1), 0, 1)) ** .7) * g, t))
        if bite and not pr: o.append((play(bite, m + oct_, min(d, .16), v, i + idx, .06, list(zip(q, p)), tilt=False) * g * bg, t))
    return o


def lay(D, bus, w, g=1., p=0., late=0.):
    for y, t in w: D.add(bus, y, t + late, g, p)


def track(D, w):
    """a line as one mono track (so that a pedal or an amplifier can act on all of it)"""
    x = np.zeros(D.n)
    for y, t in w: i = max(int(round(t * SR)), 0); k = min(len(y), D.n - i); x[i:i + k] += y[:k]
    return x


def plunger(D, x, seg, closed=520., open_=1650., up=.055, q=2.1, close=.10, dry=.30, talk=1.):
    """the hand and the rubber plunger in front of the bell: shut at the start of every syllable, open at once, half shut again at the end of the long ones. It only filters the recorded horn"""
    t = np.arange(len(x)) / SR; c = np.zeros(len(x))
    for a, d, m, v, fl in seg:
        i, j = int(max(a - .01, 0) * SR), min(int((a + d + .05) * SR), len(x)); u = t[i:j] - a; e = np.clip(u / up, 0, 1) ** .8 * (1 - .75 * np.clip((u - (d - close)) / close, 0, 1))
        if d > .34: e *= 1 - .45 * talk * (.5 - .5 * np.cos(TAU * np.clip((u - .16) / (d - .16), 0, 1) * max(1, round((d - .1) / .2))))
        c[i:j] = np.maximum(c[i:j], e * (.75 + .25 * v))
    c = lp(c, 35, 1); f = closed * (open_ / closed) ** np.clip(c, 0, 1); y = svf_tv(x, f, q, "bp") + .55 * svf_tv(x, np.minimum(f * 2.25, 6500), q * 1.3, "bp"); return y * 1.5 * (.45 + .55 * c) + dry * lp(x, 900, 1)


# the house de-grit, unchanged, from engine/audio/vampire_degrit/render.py
def degrit(x, att_db, f0=1800.0):
    """Remove bow/rosin scrape and inharmonic grit from a layer WITHOUT touching its notes.
    STFT median filtering: H = sustained partials (median along time), P = clean transients (median
    along frequency). Whatever is neither (the residual) is the scratchy friction noise; above f0 it is
    attenuated by att_db. Pitches, rhythm and the low/mid body are untouched."""
    from scipy.signal import stft, istft
    from scipy.ndimage import median_filter
    a = db(-att_db)
    y = np.zeros_like(x)
    for c in range(x.shape[1]):
        f, t, Z = stft(x[:, c], SR, nperseg=2048, noverlap=1536)
        M = np.abs(Z) + 1e-12
        H = median_filter(M, size=(1, 17))
        P = median_filter(M, size=(17, 1))
        K = np.minimum(np.maximum(H, P), M)
        R = M - K
        g = np.sqrt(K ** 2 + (a * R) ** 2) / M
        w = np.clip((f - f0 * 0.75) / (f0 * 0.5), 0, 1)[:, None]          # smooth band split
        g = 1 - w * (1 - g)
        _, yy = istft(Z * g, SR, nperseg=2048, noverlap=1536)
        y[:, c] = np.pad(yy, (0, max(0, len(x) - len(yy))))[:len(x)]
    return y


def amp(x, g=9., bias=.12, lo=130, hi=4300, pres=3.5, squeeze=(-30., 6., .003, .12)):
    """a small valve amplifier turned up: tight low end in, compression, two stages, a 12-inch speaker"""
    x = hp(floor_(x), lo); x = x / (np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)) + 1e-9) * .1; x = x * compressor_gain(np.abs(x), *squeeze) * 4.; x = filt(x, "peak", 720, .8, 4.); y = over(x, lambda u: np.tanh(g * u * .35 + bias) - np.tanh(bias)); y = hp(y, 90); y = over(y, lambda u: np.tanh(1.6 * u - .15)); y = hp(y, 95)
    y = lp(lp(y, hi, 2), hi * 1.25, 2); y = filt(filt(filt(y, "peak", 2300, 1.1, pres), "peak", 420, .9, -2.5), "peak", 1150, 1., 1.5); return y


def picked(seg, bank="gtr_l", idx=0, slide=.05, vib=.32, rate=5.6, wake=.16, rel=.05, oct_=0, zone=0.):
    """a lead guitar line: every note picked or hammered, bends up into the notes flagged sN, wide finger vibrato on the long ones"""
    o = []
    for i, (t, d, m, v, fl) in enumerate(seg):
        q = np.arange(0, d + rel + .012, .004); p = np.zeros(len(q)); sc = next((float(f[1:]) for f in fl if f[0] == "s"), 0.); fa = next((float(f[1:]) for f in fl if f[0] == "f" and len(f) > 1), 0.)
        if sc: p -= sc * (1 - np.clip((q - .015) / slide, 0, 1)) ** 1.3
        if d > wake + .1: p += vib * np.clip((q - wake) / .12, 0, 1) * np.sin(TAU * rate * (q - wake))
        if fa: p -= fa * np.clip((q - d * .7) / (d * .3 + rel), 0, 1) ** 1.4
        o.append((play(bank, m + oct_, d, v, idx + i, rel, list(zip(q, p)), zone=zone, tilt=False) * 7, t))
    return o


def harmony(seg, chordtones):
    """a second player a chord tone below (or above): chordtones(t) -> allowed pitch classes; picks the nearest one 3..5 semitones under the tune"""
    o = []
    for t, d, m, v, fl in seg: pcs = chordtones(t); c = [m - k for k in (3, 4, 5, 2, 6, 7) if (m - k) % 12 in pcs]; o.append((t, d, c[0] if c else m - 12, v, fl))
    return o


def reeds(D, bus, b, st, l, ms, v=1., g=1., wide=.5, bank="harm"):
    """the squeeze-box: a real chromatic harmonica, two ranks a few cents apart, one left, one right, cut off dead"""
    d = D.d(b, st, l); t = D.t(b, st)
    for i, m in enumerate(ms):
        for q, (dt, p) in enumerate(((0., -wide), (.09, wide))): y = play(bank, m + dt, d, v, 0, .025, start=.012, tilt=False) * 7; k = np.arange(len(y)) / SR; D.add(bus, y * (1 + .5 * np.exp(-k / .03)), t + .003 * q, g * .7 / len(ms) ** .5, p)


def chordline(tx):
    """'st len vel | ...' -> [(st, len, vel)]"""
    return [tuple(float(x) for x in q.split()) for q in tx.split("|") if q.split()]
