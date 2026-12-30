"""PELLAGRA (American South, early 1900s): the instruments of the village band. The scores are v1_cornfields.py, v2_devils_barn.py, v3_fever.py.
Real recordings (all CC0): 6-string banjo, archtop guitar (acoustic and pickup microphone), Hohner Special 20 blues harp, solo violin and violin section, double bass,
boots on floorboards, stamping feet, hands, cajon, congas, log drum, toms, frame drum, woodblock, tambourine, shakers.
Built from those recordings: the slide guitar (one string of the archtop under a moving bottleneck, small amplifier, tin resonator).
Synthesised: the body of the kick, the basses, a part of the claps and hats."""
from scipy.signal import stft, istft
from scipy.ndimage import median_filter
from studio import *


def play(bank, m, d, i=0, rel=.05, att=0., start=0., frm=None, glide=.06, bend=None, zone=0.):
    return S.play(bank, m, d, 1., i, rel, bend, start=start, att=att, tilt=False, frm=frm, glide=glide, zone=zone)


def late(k, i, ms):
    """a hand is never a machine: a few milliseconds early or late, always the same for the same stroke"""
    return float(rng("late", k, i).normal(0, ms / 1000))


# ================================================================ banjo
def banjo(m, d, v=1., i=0, frm=None, glide=.035, snap=1.):
    """one picked note. No two strokes in a row use the same recording: the finger goes to another fret of the neighbourhood (recordings up to 5 semitones below are stretched)"""
    z = S.bank("banjo"); c = [q[0] for q in z if -5.2 < q[0] - m < 1.6] or [min((q[0] for q in z), key=lambda q: abs(q - m))]
    r = rng("bj", i, round(m)); w = np.array([np.exp(-abs(q - m) / 2.2) for q in c]); last = LAST.get("bj"); w = np.where(np.array([q == last for q in c]) & (len(c) > 1), 0, w); q = c[int(r.choice(len(c), p=w / w.sum()))]; LAST["bj"] = q
    y = S.play("banjo", m + float(r.normal(0, .025)), d, 1., 0, .05, None, tilt=False, frm=frm, glide=glide, zone=q - m)
    n = np.arange(len(y)) / SR; bright = hp(y, 2200, 1); y = y + (snap * (.55 + .5 * v) - .55) * bright * np.exp(-n / .05)          # harder stroke = brighter pick
    return rms1(y, .10) * v


LAST = {}


def bjo(B, bus, e, i=0, g=1., oct_=0, p=-.12, ring=.42):
    """a melody note: picked with the thumb (long ring), 'h' = hammered on from a semitone below, '<' slides"""
    m = e["m"] + oct_; frm = e["frm"] + oct_ if e["frm"] is not None else m - 1 if "h" in e["fl"] else None
    B.add(bus, banjo(m, max(e["d"], ring), e["v"], i, frm, .05 if e["frm"] is not None else .03), e["t"] - .002 + late("bj", i, 1.6), g, p)


def roll(B, bus, C, b, taken, notes, i=0, g=1., p=.12, vel=(.62, .50, .72, .55), steps=range(16)):
    """the fingers between the melody notes: a rolling pattern over the open strings on every sixteenth the melody leaves free"""
    ms = ns(notes)
    for s in steps:
        if s in taken: continue
        v = vel[s % 4] * float(rng("rollv", i, b, s).uniform(.86, 1.12)); B.add(bus, banjo(ms[s % len(ms)], .34, v, i + s + 16 * b, snap=.6), C.t(b, s) + late("roll", b * 16 + s + i, 2.6), g, p)


# ================================================================ fiddle
def fiddle(B, bus, e, i=0, g=1., oct_=0, p=-.18, stop=None):
    """one folk fiddler: the bow bites, long notes sing with a slide into them; 'g' = a quick grace note from above; stop = a second string (semitones) under it"""
    m, d, t, v = e["m"] + oct_, e["d"], e["t"] + late("fd", i, 2.2), e["v"]; frm = None if e["frm"] is None else e["frm"] + oct_
    if "g" in e["fl"]: B.add(bus, play("vsolo_sp", m + 2, .05, i + 1, .03), t - .048, .5 * v * g, p)
    long_ = d > .19; bend = None
    if "~" in e["fl"]: T = np.arange(0, d + .1, .01); bend = list(zip(T, .22 * np.clip((T - .10) / .12, 0, 1) * np.sin(TAU * 6.1 * T)))
    if e["to"] is not None: T = np.arange(0, d + .1, .01); q = np.clip((T - .45 * d) / (.45 * d), 0, 1); bend = list(zip(T, (e["to"] + oct_ - m) * q * q * (3 - 2 * q)))
    y = play("violin", m, d * (.96 if long_ else .90), i, .07 if long_ else .045, att=.006, start=.09, frm=frm, glide=.09 if frm is not None else .05, bend=bend)
    B.add(bus, y, t - .006, (1.0 if long_ else .85) * v * g, p)
    if frm is None: B.add(bus, play("vsolo_sp", m, min(d, .16), i, .08), t - .004, (.45 if long_ else .85) * v * g, p + .06)
    B.add(bus, play("vn_sp", m, min(d * 1.2, .24), i + 2, .10), t - .004, (.12 if frm is not None else .30) * v * g, p - .27)
    if stop: B.add(bus, play("violin", m + stop, d * .95, i + 1, .06, att=.008, start=.12), t - .004, .45 * v * g, p + .3)


def chop(B, bus, t, ms, d=.09, v=1., i=0, p=.35):
    """the fiddler's shuffle on two strings"""
    for j, m in enumerate(ns(ms)): B.add(bus, play("vsolo_sp", m, d, i + j, .05), t + late("ch", i, 2.), v * .7, p + .1 * j)


def degrit(x, cut=10., lo=1600.):
    """the rosin scrape of the bow turned down by `cut` dB above `lo`: the house cure for grinding strings"""
    out = np.empty_like(x)
    for c in range(2):
        f, t, Z = stft(x[:, c], SR, nperseg=2048, noverlap=1536); A = np.abs(Z); H = median_filter(A, (1, 17)); P = median_filter(A, (17, 1))
        keep = (H ** 2 + P ** 2 * .35) / (H ** 2 + P ** 2 + 1e-20); g = np.where(f[:, None] > lo, db(-cut) + (1 - db(-cut)) * keep, 1.)
        out[:, c] = istft(Z * g, SR, nperseg=2048, noverlap=1536)[1][: len(x)]
    return out


# ================================================================ guitars
def strum(B, bus, t, chord, v=1., i=0, up=False, ring=.12, p=.4):
    """a chop on a steel-string archtop: the plectrum crosses the strings, the left hand lets go at once"""
    ms = ns(chord); ms = ms[::-1] if up else ms; t = t + late("st", i, 2.)
    for j, m in enumerate(ms): B.add(bus, hp(play("ag" if v > .7 else "ag_m", m, ring, i + j, .05), 170), t + (.0045 if up else .0060) * j, v / len(ms) ** .5 * (1. - .05 * j), p - .06 * j)
    B.add(bus, rms1(S.drum("gmute", .9, idx=i), .05) * .55 * v, t, 1., p)


def amp(x, g=2.2, hi=4600):
    """a small valve amplifier with a ten-inch speaker"""
    y = drive(hp(x, 110) * 6, g, .22) / 6; y = lp(y, hi, 3); return eq(y, ("peak", 850, .8, 2.), ("peak", 2300, 1.1, 3.))


def slide(B, bus, seq, i=0, g=1., p=-.15, dirt=1.2, drone=.7, oct_=-12, open_=(42, 49)):
    """a bottleneck on one string: notes are approached from just below, '<X' = a long swoop from X, long notes shake; the thumb strikes an open low string with the heavy notes.
    Pickup and acoustic microphone of the same archtop, a touch of a small valve amplifier. Low register, where the Delta players lived (higher it was heard as a car horn)"""
    for j, e in enumerate(seq):
        d, m = e["d"], e["m"] + oct_; frm = m - .5 if e["frm"] is None else m + float(np.clip(e["frm"] + oct_ - m, -7, 7)); T = np.arange(0, d + .25, .005); b = np.zeros(len(T))
        if "~" in e["fl"] or d > .30: b += .24 * np.clip((T - .13) / .12, 0, 1) * np.sin(TAU * 6.0 * T)
        if e["to"] is not None: q = np.clip((T - .5 * d) / (.45 * d), 0, 1); b += (e["to"] - e["m"]) * q * q * (3 - 2 * q)
        k = dict(frm=frm, glide=.10 if e["frm"] is not None else .04, bend=list(zip(T, b))); x = play("eg", m, d, i + j, .12, **k); z = play("ag", m, d, i + j, .12, **k); y = x + .9 * z; y = .4 * y + .6 * amp(y, dirt)
        t = e["t"] - .004 + late("sl", i + j, 2.); B.add(bus, ends(y, .0008, .02), t, e["v"] * g, p)
        if drone and d > .2: B.add(bus, play("ag", open_[j % 2], .40, i + j, .10), t - .004, drone * e["v"] * g, p + .1)


# ================================================================ blues harp
def harp(B, bus, seq, i=0, g=1., p=.2, wah=.4, oct_=0, dirt=.18):
    """Special 20 in cupped hands: the hands open over the note, bends are drawn from below, long notes shake. Almost bare: every amplifier tried on it was heard as a car horn"""
    for j, e in enumerate(seq):
        d, m = e["d"], e["m"] + oct_; frm = None if e["frm"] is None else e["frm"] + oct_; T = np.arange(0, d + .12, .005); b = np.zeros(len(T)); long_ = d > .30
        if long_ or "~" in e["fl"]: b += .13 * np.clip((T - .16) / .12, 0, 1) * np.sin(TAU * 5.4 * T)
        if e["to"] is not None: q = np.clip((T - .4 * d) / (.5 * d), 0, 1); b += (e["to"] + oct_ - m) * q * q * (3 - 2 * q)
        y = play("bh_a", m, d * .96, i + j, .045, frm=frm, glide=.09, bend=list(zip(T, b))); n = np.arange(len(y)) / SR; o = 1 - wah * np.exp(-(n / min(.08, d * .4)) ** 2)
        if long_: o *= 1 - .5 * wah * (.5 - .5 * np.cos(TAU * 5.4 * np.clip(n - .16, 0, None)))
        y = lp(y, 1100) * (1 - o) + y * o; y = (1 - dirt) * y + dirt * drive(bp(y, 200, 5000) * 5, 1.4, .1) / 5
        B.add(bus, ends(y, .002, .01), e["t"] - .006 + late("bh", i + j, 2.2), e["v"] * g, p)


# ================================================================ feet, hands, wood
def boots(B, bus, t, v=1., i=0, people=6, spread=.009, low=1.):
    """a village that stamps together on a wooden floor: real boots, never quite together, and the floor itself (a short low thump)"""
    r = rng("boots", i)
    for q in range(people):
        x = S.drum(("boot_l", "boot_r", "stomp", "stomp2", "bheel")[(q + i) % 5], .95, pitch=float(r.uniform(-4, 0)), idx=i * 3 + q); x = lp(hp(x, 55), 4200)
        B.add(bus, rms1(x, .08), t + (0 if q == 0 else r.uniform(0, spread)), v / people ** .5, float(r.uniform(-.8, .8)) if q else 0.)
    n = tt(.16); B.add(bus, ends(np.sin(TAU * np.cumsum(88 + 70 * np.exp(-n / .012)) / SR) * np.exp(-n / .045), .001, .02) * .16 * low * v, t, 1., 0.)


def clap(i=0, v=1., people=6, spread=.013):
    """many real hands on the back beat, one tight synthetic core so that it snaps"""
    r = rng("clap", i); t = tt(.20); n = np.zeros(len(t))
    for j, b in enumerate((0., .009, .018)): q = np.maximum(t - b, 0); n += (t >= b) * r.standard_normal(len(t)) * np.exp(-q / (.040 if j == 2 else .004))
    parts = [(st(rms1(hp(bp(n, 900, 7000), 600)), 0.), .45, 0)]
    for q in range(people): x = S.drum(("clap_g", "clap_w0", "clap_1")[q % 3], .95, pitch=float(r.uniform(-2, 2)), idx=i + q); parts.append((st(rms1(hp(x, 450)), float(r.uniform(-.85, .85))), 1.6 / people ** .5, r.uniform(0, spread * SR)))
    y = mixin(*parts); k = .30; return over(y, lambda u: k * np.tanh(u / k)) * v


def hit(kind, v=1., i=0, pitch=0., length=None, lo=70): return hp(rms1(S.drum(kind, min(.99, .25 + .75 * v), pitch=pitch, idx=i, length=length), .07), lo) * v
def tamb(v=1., i=0, bank="tambf"): return hp(rms1(S.drum(bank, min(.99, .3 + .6 * v), idx=i), .05), 2500) * v


def drums(B, bus, C, b, tx, kind, p=0., pitch=0., i=0, length=None, lo=70, g=1.):
    for s, v in grid(tx): B.add(bus, st(hit(kind, v, s + 16 * b + i, pitch + float(rng("dp", b, s, i).normal(0, .12)), length, lo), p), C.t(b, s) - .003 + late(kind, 16 * b + s + i, 2.), g)


def low(B, bus, notes, t0, t1, v=1., bank="vc_su", seed=0):
    """the drone under the narrator: slow low bows, already sounding in the first frame"""
    for j, m in enumerate(ns(notes)):
        s, k = t0, 0
        while True:
            d = min(1.8, t1 - s); B.add(bus, play(bank, m, d, k + j + seed, .2, att=.02 if k == 0 else .16, start=.35), s, v, (-.4, .4, 0.)[j % 3]); k += 1
            if s + d >= t1 - .15: break
            s += d - .12


# ================================================================ the bass of the barn
def barnbass(m, d, to=None, v=1., i=0, body="roller", slap=.9):
    """a double bass slapped against its fingerboard (real recording, from 110 Hz up) over a synthesised body that carries the weight"""
    if body == "roller": y = roller(m, d, to, None, v, fc=240, env=1500, dec=.045, res=.26, g=1.9, sub=1.0)
    elif body == "elastic": y = elastic(m, d, to, None, v, idx=2.8, g=1.8, sub=1.0)
    else: y = donk(m, d, to, None, v, g=2., sub=1., bark=3.2)
    if slap:
        T = np.arange(0, d + .05, .005); q = np.clip((T - .45 * d) / (.45 * d), 0, 1); z = play("upright", m, d, i, .02, bend=list(zip(T, ((to or m) - m) * q * q * (3 - 2 * q)))); z = drive(hp(z, 110) * 4, 1.6, .1) / 4
        s = hit("gbox", .9, i, 3, .06, 700); n = min(len(y), len(z)); y = y.copy(); y[:n] += slap * 2.6 * z[:n] * v; k = min(n, len(s)); y[:k] += slap * .9 * s[:k] * v
    return y
