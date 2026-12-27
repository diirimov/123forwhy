"""The band of round 3: recorded African instruments (kalimbas from Tanzania and Kenya, mbira, nyunga nyunga, balafon, marimba, hand drums of Ghana, djembe, congas, slit drum, gourd, bells, a wooden flute) on a club bottom end (produced kicks and claps, a hollow gliding "log drum" bass, a Surge XT bass for the bite)."""
from band import *
import nod as N
from nod import kalimba, balafon, marimba, thumb, talk, Hands, nail, kora
FB = "patches_factory/Basses/"


# ---------------------------------------------------------------- melody
def flute(m, d, v=1., i=0, frm=None, fl="", breath=1.):
    """wooden flute, West African way: hard airy tongue, notes scooped from below, quick flips from above (fl g), falling ends (fl f), a shake only on long notes; a slurred note (frm) has no tongue"""
    short = d < .15 and frm is None; n = d + .06; t = np.arange(0, n, .01); b = np.zeros(len(t)); r = rng("fl", m, i)
    if "g" in fl: b += np.interp(t, [0, .030, .048, 9], [2.2, 2.2, 0, 0])
    elif frm is None and not short: b += np.interp(t, [0, .055, 9], [-.8 if "s" in fl else -.35, 0, 0])
    if "f" in fl: b -= 2.5 * np.clip((t - d * .62) / (d * .4), 0, 1) ** 2
    if d > .30: b += .28 * np.clip((t - .16) / .12, 0, 1) * np.sin(TAU * 6.1 * t + r.uniform(0, 1))
    P = lambda k, z, det: S.play(k, m + det, d, 1., i, .045, list(zip(t, b)), tilt=False, frm=frm, glide=.040, start=.20 if frm is not None else 0., att=.016 if frm is not None else 0., zone=z)
    a = P("bam_t" if short else "bam", 0., 0.); c = P("bam_t" if short else "bam", 2.1, .06); k = min(len(a), len(c)); u = np.arange(k) / SR; e = np.minimum(u / .006, 1) * np.clip((d + .03 - u) / .03, 0, 1)
    w = r.standard_normal(k); air = bp(w, 2100, 6200) * e * (.45 + 2.2 * np.exp(-u / .022) * (frm is None)); f = float(hz(m)); chiff = (bp(w, .92 * 2 * f, 1.08 * 2 * f) * 3 + bp(w, .9 * f, 1.1 * f) * 3) * np.exp(-u / .018) * (frm is None)
    return (st(lp(a[:k], 7500, 1)) * .8 + st(c[:k], .55) * .28 + st((air * .030 + chiff * .030) * breath)) * v


def lowflute(m, d, v=1., i=0, frm=None, fl=""):
    """the tune sung low and full of air, the high flute only as a glint above it"""
    q = None if frm is None else frm - 12; return mixin((flute(m - 12, d, v, i, q, fl, 1.7), 1., 0), (flute(m, d, v * .30, i + 3, frm, fl), 1., 40))


def thumbs(m, d, v=1., i=0):
    """kalimba lead: the low one carries the weight, the high one the sparkle"""
    return mixin((kalimba(m - 12, d, v, i), 1., 0), (kalimba(m, d, v * .62, i + 2, low=0.), 1., 90))


# ---------------------------------------------------------------- bass
def donk(m, d, to=None, frm=None, v=1.): return N.logbass(m, d, to, frm, v, knock=1.15, g=2.3)
def bassline(B, C, tab, form, preset, bite=-5., first=0, bus="bass", gate=.94):
    """the hollow bass with a synthesizer on top for the bite; notes that slide are left to the hollow bass alone"""
    ev = evs(C, tab, form, first); y = np.zeros((C.n, 2))
    for e in ev:
        q = donk(e["m"], e["d"] * gate, e["to"], e["frm"], e["v"]); i = int(max(e["t"], .001) * SR); y[i:i + len(q)] += st(q)[: C.n - i]
    y *= db(-20 - loudness(y)); B.add(bus, y + hp(stack([(preset, 0, 0)], [e for e in ev if e["to"] is None], C, C.bpm), 90) * db(bite), 0)


# ---------------------------------------------------------------- drums
def back(i, v=1., snare=.6, bite=.5, wood=.5):
    """the backbeat: hands, snare, an open slap of the djembe and a cajon inside"""
    return mixin((clap(i, 1., snare, bite), 1., 0), (st(rms1(hp(S.drum("djembe", .97, pitch=3, idx=i, length=.16), 350)), .15), wood, 0), (st(rms1(S.drum("caj_h", .97, idx=i, length=.16)), -.15), wood * .8, 0)) * v
def tom(k, v, p, i=0): return hp(S.drum(k, v, pitch=p, idx=i), 60)
def fill(B, C, bar, pat, bus="fill"):
    """pat: 'step kit pitch strength pan' | ..."""
    for j, q in enumerate(pat.split("|")): s, k, p, v, a = q.split(); y = rms1(tom(k, float(v), float(p), j), .06); B.add(bus, y, C.t(bar, float(s)), float(v) ** 1.3, float(a))
def roll(B, C, bar, a, b, kit="sn", v0=.35, v1=1., step=1., bus="fill", pitch=0., pan=0., g=.55):
    s = a; j = 0
    while s < b - .01: v = v0 + (v1 - v0) * (s - a) / max(b - a - step, .01); B.add(bus, rms1(S.drum(kit, min(v, .98), pitch=pitch, idx=j), .05), C.t(bar, s), g * v, pan); s += step; j += 1


def web(B, C, bar, ch, pat, bus="web", oct=0, v=1., wide=.7):
    """thumb pianos that weave the chord: digits are the notes of ch from low to high"""
    c = ns(ch)
    for s, x in enumerate(pat):
        if x != ".": q = int(x); B.add(bus, nail(st(thumb(c[q % len(c)] + 12 * (q // len(c)) + 12 * oct, .2, v * (1. if s % 4 == 0 else .75), s + bar), (-wide, wide)[s % 2])) if False else st(thumb(c[q % len(c)] + 12 * (q // len(c)) + 12 * oct, .2, v * (1. if s % 4 == 0 else .75), s + bar), (-wide, wide)[s % 2]), C.t(bar, s) + .004)


def mallet2(B, bus, e, i, inst=balafon, second=None, pan=.2, d=.14):
    """a struck note and, if asked, the parallel voice of a second player"""
    B.add(bus, st(inst(e["m"], d, e["v"], i), pan), e["t"])
    if second: B.add(bus, st(inst(e["m"] + second, d, e["v"] * .6, i + 1), -pan), e["t"] + .005)
