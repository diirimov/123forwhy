"""The players of THE BIRD THAT COLLECTED THE DEAD, on top of the house band (lep.py, scurvy.py, syph.py, band.py, samp.py, studio.py: frozen copies from the LEPROSY and SCURVY episodes).
New here: the call (a low wooden flute that hoots like an owl), the bill (the clatter of a great beak, wooden clappers in a roll), a wheel fiddle (hurdy-gurdy) whose wrist plays the rhythm,
a passing bell, a choir pushed through an amplifier, and a 12/8 grid."""
import numpy as np
import samp as S
from samp import VC, LIB, ZI, NOTE
S.BANKS.update({
    "bagp": (f"{LIB}/cowsynth/tuned/*.wav", rf"/{NOTE}(?:_fake)?\.wav", .4, .20, 6.0, (.1, .5)),
    "reed": (f"{LIB}/squidpipes/Samples/long_clean/*.wav", rf"/{NOTE}_long", .5, .20, 2.6, (.2, 1.0)), "reed_s": (f"{LIB}/squidpipes/Samples/short_clean/*.wav", rf"/{NOTE}_short", .14, .20, .5, (.05, .3)),
})
S.KIT.update({"fr_l": ([f"{S.MEM}/Frame Drum/HDrumL_Hit_v{i}*.wav" for i in (1, 2, 3)], .6, 40)})
from lep import *
import scurvy as scu
from scurvy import donk, deepbass, davul, wall, hat909, put

bars = lambda n, sec=67.: n * 240 / sec                                        # the tempo at which n whole bars last exactly 67 s


# ------------------------------------------------------------------------------------------------ the call and the bill
def call(seg, idx=0, low=.0, reed=.0, puff=.08, vib=.16):
    """a low wooden flute, hooting. A hoot leans up into its note and sinks when the air runs out. flags: 'h' hoot, 'f' falls off, '-' slides from the note before, 'c' a flick of the finger. mono parts [(wave, t, pan)]"""
    out = []
    for i, (t, d, m, v, fl) in enumerate(seg):
        q = [(0, 0)]
        if "h" in fl: q = [(0, -1.5), (.045, .12), (.09, 0), (max(d * .7, .10), 0), (d + .05, -.6)]
        if "-" in fl and i: q = [(0, float(np.clip(seg[i - 1][2] - m, -5, 5))), (.055, 0)]
        if "c" in fl: q = [(0, 3), (.024, 3), (.034, 0)]
        if "f" in fl: q += [(d * .55, 0), (d + .06, -3.2)]
        if vib and d > .3: w = np.arange(.18, d * (.55 if "f" in fl else 1.), .01); q = [z for z in q if z[0] < .18] + [(float(a), float(vib * min((a - .18) / .2, 1) * np.sin(TAU * 4.8 * a))) for a in w] + [z for z in q if z[0] >= .18 and "f" in fl and z[0] >= d * .55]
        for bk, g, p in (("rec_t", 1., .12), ("flute_v", .8, -.12)):
            out.append((play(bk, m, d, 1., idx + i, .06, sorted(q), .012, .007, tilt=False) * 7 * v * g, t - .010, p))
        if low and m - 12 >= 48: out.append((play("rec_t" if m - 12 >= 60 else "ren8", m - 12, d, 1., idx + i, .06, sorted(q), .02, .008, tilt=False) * 7 * v * low, t - .010, .25))
        if reed: out.append((play("reed", m, d, 1., 0, .05, sorted(q), .02, .006, tilt=False) * 7 * v * reed, t - .008, -.2))
        k = tt(.09); out.append((bp(rng("puff", idx, i).standard_normal(len(k)), 700, 3800) * np.exp(-k / .022) * np.minimum(k / .004, 1) * puff * v, t - .014, 0.))
    return out


def bill(D, b, st, n=5, l=2., v=1., bus="bill", p=.2, pitch=-6., accel=.0):
    """the great beak clatters: a roll of wooden boards, dry and close"""
    for i in range(n):
        u = i / max(n - 1, 1); x = u ** (1 - accel * .5) if accel else u; t = D.t(b, st + l * x * (n - 1) / n); w = v * (.65 + .35 * (1 if i in (0, n - 1) else .55 + .3 * u))
        D.add(bus, S.drum("wood", .95, pitch=pitch + (i % 2)) * 10, t, w, p); D.add(bus, S.drum("claves", .9, pitch=pitch - 2) * 10, t + .002, w * .55, p + .15); D.add(bus, S.drum("slap", .85, pitch=2) * 10, t + .001, w * .30, p - .1)
    D.note("bill", b, st, l, 76, v)


def clack(D, b, st, v=1., bus="bill", p=.2, pitch=-6.): bill(D, b, st, 1, 1., v, bus, p, pitch)


# ------------------------------------------------------------------------------------------------ the wheel
def wheel(D, bus, seg, jerks, drones=(), idx=0, g=1., dr=.30, buzz=.35, oct_=.0, reed=.35, dbus=None, bite=.50, swing_=.55, mix=(.75, .55, .30), s0_=(.25, .3, .3)):
    """a hurdy-gurdy: the wheel never stops, keys change the note, and the wrist gives the rhythm: at every jerk the loose bridge (the 'dog') barks. seg = [(t, dur, midi, vel, flags)], jerks = [(t, strength)]"""
    t0 = seg[0][0] - .02; T = seg[-1][0] + seg[-1][1] - t0 + .2; n = int(T * SR); y = np.zeros(n); t = np.arange(n) / SR; e = np.zeros(n)
    for a, s in jerks:
        i = int((a - t0) * SR)
        if 0 <= i < n: q = np.arange(n - i) / SR; e[i:] = np.maximum(e[i:], s * np.minimum(q / .004, 1) * np.exp(-q / .060))
    for i, (a, d, m, v, fl) in enumerate(seg):
        pr = seg[i - 1] if i and a - (seg[i - 1][0] + seg[i - 1][1]) < .05 else None; bd = [(0, float(np.clip(pr[2] - m, -2, 2)) * .8), (.012, 0)] if pr else [(0, -.6), (.02, 0)]
        if "m" in fl: bd += [(.045, 0), (.054, 1 if (m % 12) in (2, 6, 7) else 2), (.090, 1 if (m % 12) in (2, 6, 7) else 2), (.100, 0)]
        if "f" in fl: bd += [(d * .5, 0), (d + .02, -2.5)]
        o = int((a - t0) * SR)
        for bk, gn, z, s0 in (("kc_su", mix[0], 0, s0_[0]), ("violin", mix[1], 0, s0_[1]), ("psal_b", mix[2], 0, s0_[2])):
            if not gn or (bk == "psal_b" and m < 66): continue
            put(y, play(bk, m, d, 1., idx + i, .03, bd, s0, .005, zone=z, tilt=False), o, gn * v)
        put(y, play("kc_st", m, .2, 1., idx + i, .08, bd, tilt=False), o, bite * v)
        if reed: put(y, play("reed", m, d, 1., 0, .03, bd, .2, .005, tilt=False), o, reed * v)
        if oct_: put(y, play("kc_su", m - 12, d, 1., idx + i, .03, bd, .25, .006, tilt=False), o, oct_ * v)
    f = float(hz(seg[0][2] - 12)); p = (np.sin(TAU * f * t) > .80).astype(float); r = bp(p + .22 * rng("dog", idx).standard_normal(n) * p, 900, 3800); r = r / (np.abs(r).max() + 1e-9)
    D.add(bus, pan(y * (1.27 - swing_ + swing_ * e) * 7 / (1.27 - swing_ * .4), -.08) + pan(r * e * buzz * .5, .2), t0, g)
    if drones:
        z = np.zeros(n)
        for m in drones:
            k = 0
            while 2.3 * k < T - .05: put(z, play("kc_su", m, min(2.4, T - 2.3 * k), 1., k, .2, None, .3, .10 if k else .01, tilt=False), int(k * 2.3 * SR)); k += 1
        D.add(dbus or bus, z * (1. - swing_ + 1.2 * swing_ * e) * 7 * dr, t0, g, .3)


# ------------------------------------------------------------------------------------------------ the passing bell, the choir
def toll(m, v=1., ring=1.5, idx=0, strike=.6):
    """a church bell that announces a death: a real tubular bell an octave down, under a cast bell's hum, prime and minor third. stereo"""
    d = ring * 1.6; n = int((d + .4) * SR); o = np.zeros((n, 2)); y = play("tube", m, d, 1., idx, .4, zone=6, tilt=False) * 7; k = min(n, len(y)); e = np.exp(-np.arange(k) / SR / ring); o[:k] += pan(y[:k] * e, .1) * strike
    z = scu.bell(m, 1., ring * .7, idx, .25); k = min(n, len(z)); o[:k] += z[:k] * .9; return fade(lp(o, 7000, 1), .0005, .05) * v


def damned(ms, d, v=1., vow="ah", idx=0, g=2.4, rel=.10, start=.05, att=.008):
    """a choir of real singers (VocalSet, CC BY 4.0) through a hot amplifier: a wall of mouths. stereo"""
    y = choir(ms, d, 1., vow, rel, start, att, idx); w = drive(y * .55, g, .10); return (.55 * y + .8 * lp(hp(w, 140), 4200)) * v


# ------------------------------------------------------------------------------------------------ strings that fly
def flock(D, bus, b, st, notes, l=4., v=1., g=1., up=True, p=0.):
    """violins in 32nds: a flock goes up"""
    ms = [nn(x) for x in notes.split()]; k = len(ms)
    for i, m in enumerate(ms): u = i / max(k - 1, 1); D.add(bus, vsec(m, D.beat / 4 * l / k * .9, v * (.55 + .45 * (u if up else 1 - u)), D.k("fl"), body=.45, solo=.8), D.t(b, st + l * i / k) - .010, g, p + .3 * (2 * u - 1))


# ------------------------------------------------------------------------------------------------ 12/8
T3 = lambda q: q * 4 / 3


def tri(txt):
    """'t len note vel flags' counted in triplet eighths (12 to a bar) -> the desk's sixteenths"""
    o = []
    for q in txt.split("|"):
        f = q.split()
        if f: o.append(" ".join([repr(float(f[0]) * 4 / 3), repr(float(f[1]) * 4 / 3)] + f[2:]))
    return " | ".join(o)


def trip(D, b, pat, bank, bus, g=1., p=0., pitch=0., length=None, hum=.0018):
    for i, v in steps(pat): D.add(bus, S.drum(bank, v, pitch=pitch, length=length) * 10, D.t(b, T3(i)) + (D.hum(hum) if i % 3 else abs(D.hum(hum))), g, p)


def inbars(D, R): return lambda t: D.t(R[0]) - .01 <= t < D.t(R[-1] + 1) - .01
