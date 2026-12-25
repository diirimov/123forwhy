"""The players of THE FIRST FAVELA, on top of the house band (flock.py, scrof.py, lep.py, syph.py, tiny.py, band.py, samp.py, studio.py: frozen copies from earlier episodes).
No musical material lives here. Real recordings: button accordion, nylon guitar, ukulele and steel guitar (together the cavaquinho), clarinet, flute, trombone, saxophone, violins, violas, tuba, electric bass, a bass-baritone,
surdo, pandeiro, agogo, congas, shakers, snare drums, hands and boots. Synthesised: kick bodies, the sub sine, two basses, the cuica and the whistling soldiers."""
import numpy as np
from flock import *
from flock import _s
from scrof import _put, _pitch
import samp as S
from synthcore import osc_saw, osc_pulse, ladder


class Hill(Band):
    """the desk. bar 0 is the DROP; the bars under the narrator are negative. triple=True: the four steps of a beat are 0, 1/3, 2/3, 5/6 of it (a march in 12/8).
    A stroke that would begin in the last 14 ms before the cut at 15 s waits for the beat, so no sliver of it is left in the preview"""
    def __init__(s, name, bpm, sw, up, nb, triple=False): super().__init__(name, bpm, sw, (up / 4 + nb) * 240 / bpm, up); s.triple = triple
    def t(s, bar, st=0.):
        if not s.triple: return super().t(bar, st)
        g = bar * 16 + st; b = np.floor(g / 4 + 1e-9); return float((b + np.interp(g - 4 * b, (0, 1, 2, 3, 4), (0, 1 / 3, 2 / 3, 5 / 6, 1)) + s.up) * s.beat)
    def add(s, bus, x, t, g=1., p=0.): return super().add(bus, x, 15. if 14.986 < t < 15. else t, g, p)


def part(D, bars, log="lead", oct_=0, gate=1.):
    """{bar: 'st len note vel flags | ...'} -> [(t, dur, midi, vel, flags)], logged"""
    o = []
    for b, tx in bars.items():
        for st, l, m, v, fl in line(tx):
            o.append((D.t(b, st), D.d(b, st, l) * gate, m + oct_, v, fl))
            if log: D.note(log, b, st, l, m + oct_, v)
    return sorted(o, key=lambda z: z[0])


def up8(sg, k=12): return [(t, d, m + k, v, f) for t, d, m, v, f in sg]


# ------------------------------------------------------------------------------------------------ the squeezebox and the strings of the street
def sanfona(D, bus, sg, g=1., p=-.12, wet=.55, idx=0):
    """a button accordion (two reeds per key, an octave apart: the recording taken an octave under the written note sounds both). The bellows lean on the front of every note; a second rank a few cents sharp gives the tremble"""
    for i, (t, d, m, v, f) in enumerate(sg):
        n0 = d + .05
        for c, a, q in ((0., 1., p), (.09, wet, -p * 3)):
            gr = [(0, -1.), (.030, -1.), (.042, 0)] if "g" in f else None
            y = play("acc", m - 12 + c, d, 1., 0, .05, gr, .02, .006, tilt=False) * 7; w = np.arange(len(y)) / SR; e = .80 + .32 * np.exp(-w / .07) + (.10 * np.sin(np.pi * np.clip(w / d, 0, 1)) if d > .3 else 0.); D.add(bus, y * e * v, t - .006, g * a, q)


def violao(m, d, v=1., idx=0, thumb=False):
    """a nylon-string guitar, one note, left to ring. stereo"""
    d = max(d, .30); y = play("nyl", m, d, 1., 0, .16, tilt=False) * 7; z = play("nyl", m + .04, d, 1., 0, .16, zone=1.2, tilt=False) * 7; n = max(len(y), len(z)); o = np.zeros((n, 2)); _s(o, y, -.18, 1.); _s(o, z, .30, .35 if not thumb else .1, 150); return o * v


def cavaco(ms, d, v=1., up=False, idx=0, lag=.0045):
    """a cavaquinho: four short steel strings, strummed. A ukulele for the box, a steel guitar taken an octave below and played twice as fast for the wire. stereo"""
    d_ = max(d, .07); n = int((d_ + .07 + lag * len(ms)) * SR); o = np.zeros((n, 2)); q = ms[::-1] if up else ms
    for i, m in enumerate(q):
        a = int(i * lag * SR); p = .35 * (2 * i / max(len(q) - 1, 1) - 1); _s(o, play("uke", m, d_, 1., 0, .05, tilt=False), p, .75, a); _s(o, play("gtr", m, d_, 1., idx + i, .05, zone=-12, tilt=False), p * .6, .75, a)
    t = np.arange(n) / SR; return hp(o, 260) * 7 / len(ms) ** .5 * v * (.35 + .65 * np.exp(-t / .09))[:, None]


# ------------------------------------------------------------------------------------------------ the laughing drum
def cuica(notes, v=1., seed=0, rub=.8, form=(520., 1250.), rate=0.):
    """a cuica: a wet cloth rubs a stick fixed inside a drum, the thumb on the skin sets the pitch. It hoots, squeaks and laughs. The stick-slip is a rough pulse, the drum answers like a mouth. notes = [(start, dur, midi from, midi to, vel)] in seconds. mono"""
    T = max(a + d for a, d, *_ in notes) + .10; n = int(T * SR); y = np.zeros(n); r = rng("cuica", seed); w = r.standard_normal(n)
    for a, d, m0, m1, g in notes:
        i = int(a * SR); k = min(int((d + .04) * SR), n - i); q = np.arange(k) / SR; u = np.clip(q / d, 0, 1); p = m0 + (m1 - m0) * (1 - (1 - u) ** 1.8) + 1.1 * lp(w[i:i + k], 45, 1) * 3; f = hz(p); ph = np.cumsum(f) / SR
        saw = osc_saw(f, .2) * (1 + .55 * lp(r.standard_normal(k), 90, 1) * 9); fr = r.standard_normal(k) * (.5 + .5 * np.cos(TAU * ph)) ** 3 * rub; x = saw * .8 + fr * .7; o = .35 * lp(x, 900, 2)
        for c, b, z in ((form[0], 260, 1.), (form[1], 420, .55)): o += z * bp(x, c - b / 2, c + b / 2, 1)
        e = np.minimum(q / .007, 1) * np.where(q < d, 1, np.cos(np.clip((q - d) / .04, 0, 1) * np.pi / 2) ** 2) * (1. - .45 * u); y[i:i + k] += o * e * g
    return fade(hp(drive(y * .6, 1.5, .1), 170), .002, .02) * v


# ------------------------------------------------------------------------------------------------ the whistling soldiers
def whistle(D, bus, sg, g=1., men=((0., 0., 1., 0.),), glide=.062, vib=.34, breath=1.1, seed=0):
    """a man whistling: nearly one sine, a breath that is only heard close to the pitch, a chirp up into every new note, a slide between tied ones, vibrato that comes late. men = (cents/100, delay, gain, place). flags: 'f' falls off the end, 'u' slides up from below"""
    segs = breaths(sg, .035)
    for mi, (det, lag, a, pl) in enumerate(men):
        for q, s in enumerate(segs):
            t0 = s[0][0] - .02; T = s[-1][0] + s[-1][1] - t0 + .16; n = int(T * SR); t = np.arange(n) / SR; r = rng("wh", seed, mi, q); p = np.full(n, float(s[0][2])); am = np.zeros(n); dep = np.zeros(n); p -= (3.2 if "u" in s[0][4] else 1.1) * np.exp(-np.maximum(t - .02, 0) / (.055 if "u" in s[0][4] else .018))
            for i, (tt_, d, m, v, f) in enumerate(s):
                b0 = tt_ - t0; b1 = b0 + d
                if i: z = np.clip((t - (b0 - .4 * glide)) / glide, 0, 1); p += (m - s[i - 1][2]) * z * z * (3 - 2 * z)
                dip = 1 - .45 * np.exp(-((t - b0) / .016) ** 2) if i else 1.; am = np.maximum(am, v * np.clip((t - b0 + .004) / .026, 0, 1) * np.clip((b1 + .03 - t) / .07, 0, 1)) * dip; dep = np.maximum(dep, np.clip((t - b0 - .16) / .22, 0, 1) * (t < b1 + .1))
                if "f" in f: z = np.clip((t - (b1 - .13)) / .20, 0, 1); p -= 5.5 * z ** 1.6
            wob = lp(r.standard_normal(n), 5, 1) * 26; p = p + vib * lp(dep, 10, 1) * np.sin(TAU * (5.5 + .25 * mi) * t + mi * 1.9) + .045 * wob + det; f_ = hz(p); ph = TAU * np.cumsum(f_) / SR
            am = lp(am, 45, 1) * (1 + .10 * lp(dep, 10, 1) * np.sin(TAU * (5.5 + .25 * mi) * t + mi * 1.9 + 1.2)); nz = lp(r.standard_normal(n), 95, 2) * np.cos(ph) + lp(r.standard_normal(n), 95, 2) * np.sin(ph)                  # noise riding on the pitch: the lips' own breath
            y = np.sin(ph) + .030 * np.sin(2 * ph + .6) + .008 * np.sin(3 * ph) + breath * (.95 * nz + .055 * bp(r.standard_normal(n), 1200, 6500)); D.add(bus, fade(y * am, .002, .03) * .5, t0 + lag, g * a, pl)


# ------------------------------------------------------------------------------------------------ men, brass, boots
def men(D, bus, sg, g=1., crowd=((0., 0., 1., 0.), (.07, .012, .8, -.6), (-.08, .019, .8, .6)), short=.30, idx=0):
    """a platoon sings on an open vowel: one real bass-baritone, three different takes of him standing apart"""
    for i, (t, d, m, v, f) in enumerate(sg):
        for j, (c, lag, a, p) in enumerate(crowd):
            bk = "voc_s" if d > short else "voc"; fr = -.9 if j == 0 or "u" in f else -.5; D.add(bus, play(bk, m + c, d, 1., idx + i + 2 * j, .09, [(0, fr), (.07, 0)], .0 if d <= short else .04, .012, tilt=False) * 7 * v, t + lag - .012, g * a, p)


def bones(D, bus, sg, g=1., banks=(("tbn_s", "tbn", 0, 1., -.25), ("tbn_s", "tbn", .06, .7, .30)), glide=.075, bite=.7, idx=0):
    """trombones that really slide: a note tied to the one before is reached by the slide. flags: 'u' scooped from below, 'f' dropped at the end, 'S' long slide"""
    for bk, st, up, a, p in banks:
        s = [(t, d, m + up, v, f) for t, d, m, v, f in sg]
        for i, (t, d, m, v, f) in enumerate(s):
            pr = s[i - 1] if i and t - s[i - 1][0] - s[i - 1][1] < .03 and abs(s[i - 1][2] - m) <= 7 and "n" not in f else None; gl = glide * (2.2 if "S" in f else 1.); b = []
            if pr: b = [(0, pr[2] - m), (gl * .35, (pr[2] - m) * .75), (gl * .7, (pr[2] - m) * .2), (gl, 0)]
            elif "u" in f: b = [(0, -3.), (.05, -1.4), (.10, 0)]
            if "f" in f: b += [(max(d - .10, .11), 0), (d + .10, -5.)]
            y = play(bk, m, d, 1., idx + i, .10 if "f" in f else .055, b or None, .0 if not pr else .04, .008, tilt=False) * 7; D.add(bus, y * v, t - .010, g * a, p)
            if bite and not pr: D.add(bus, play(st, m, min(d, .24), 1., idx + i, .06, b[:4] or None, tilt=False) * 7 * v, t - .010, g * a * bite, p)


def blow(D, bus, sg, bank, st=None, g=1., p=0., glide=.04, bite=.5, idx=0, start=.06, maxs=5, rel=.07):
    """one wind player, one breath per phrase"""
    for y, t in sing(sg, bank, glide=glide, rel=rel, xf=.03, start=start, att=.012, idx=idx, maxs=maxs): D.add(bus, y, t - .008, g, p)
    if st: [D.add(bus, play(st, m, min(d, .22), 1., i, .07, tilt=False) * 7 * v, t - .008, g * bite, p) for i, (t, d, m, v, f) in enumerate(sg)]


def boots(D, b, sts, v=1., bus="boots", n=5, spread=.010):
    """a platoon puts its feet down: heels and soles, never quite together"""
    for st in sts:
        for i in range(n): D.add(bus, S.drum("stomp2" if i % 2 else "heel", .95, pitch=(-1.5, 0, -3, 1, -2)[i % 5]) * 10, D.t(b, st) + (abs(D.hum(spread)) if i else 0.), v / n ** .5, (0., -.6, .6, -.3, .35)[i % 5])
        D.note("boots", b, st, 1, 36, v)


def tamborim(D, bars, pat, bus="tbr", g=1., p=.35):
    """the small frame drum hit with a stick: a high skin, very short"""
    for b in bars:
        for i, v in steps(pat): D.add(bus, S.drum("bongo_h", v, pitch=8, length=.055) * 10, D.t(b, i) + D.hum(.0016), g, p); D.add(bus, S.drum("quinto", v, pitch=13, length=.035) * 10, D.t(b, i), g * .35, p)


def far(D, b, sts, g=1., hi=170, bus="heart"):
    """the kick, heard from down the hill"""
    for st in sts: y = kick(49, 150, .024, .05, .10, .34, 1.6, .15); D.add(bus, lp(y, hi, 2), D.t(b, st), g); D.note("heart", b, st, 1, 36, g)


def runup(D, bus, b, st, notes, step=.5, bank="vn_sp", v0=.45, v1=1., g=1., d=.13):
    """violins run up a scale into the next bar"""
    n = len(notes)
    for i, m in enumerate(notes): u = i / max(n - 1, 1); D.add(bus, vsec(nn(m), d, v0 + (v1 - v0) * u, i, "vn", solo=.4), D.t(b, st + i * step) - .010, g * (.5 + .5 * u), 0.); D.note("run", b, st + i * step, step, nn(m), v0)


# ------------------------------------------------------------------------------------------------ synthetic layers
def gsaw(m, d, frm=None, gl=.06, v=1., base=650., env=3600., dec=.12, rel=.05, spread=.14, res=.18, sub=.35, vib=0., drv=.17, late=0.):
    """saws in unison that really slide from the note before (frm) into this one; bright at the front. stereo"""
    n = int((d + rel) * SR); t = np.arange(n) / SR; p = np.full(n, float(m))
    if frm is not None: s = np.clip((t - late) / gl, 0, 1); p += (frm - m) * (1 - s * s * (3 - 2 * s))
    if vib: p += vib * np.clip((t - .16) / .2, 0, 1) * np.sin(TAU * 5.3 * t)
    e = np.clip(base + env * v * np.exp(-t / dec) + 500 * np.exp(-t / .5), 60, 9000); o = np.zeros((n, 2))
    for i, c in enumerate((-1., -.45, 0., .5, 1.)): o += pan(osc_saw(hz(p + c * spread), (.21 * i) % 1), (-.8, .5, 0., -.5, .8)[i]) * (1. if i == 2 else .75)
    if sub: o += (sub * osc_pulse(hz(p - 12), np.full(n, .5), .2))[:, None]
    o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * drv, e, res, 1.3) for c in (0, 1)], 1); a = np.minimum(t / .003, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / rel, 0, 1) * np.pi / 2) ** 2) * (.75 + .25 * np.exp(-t / .15)); return o * a[:, None] * v


def saws(D, bus, sg, g=1., maxs=12, **k):
    """a line for gsaw: a tied note slides out of the one before"""
    for i, (t, d, m, v, f) in enumerate(sg): pr = sg[i - 1] if i else None; tied = pr is not None and t - pr[0] - pr[1] < .06 and abs(pr[2] - m) <= maxs; D.add(bus, gsaw(m, d, pr[2] if tied else (m - 3 if "u" in f else None), .05, v, **k), t, g)


def upbass(m, d, v=1., idx=0):
    """a double bass and a bass guitar plucking the same note; the sine below comes from subline(). mono"""
    a = play("upright", m, d, 1., idx, .05, tilt=False) * 7; b = play("jb", m, d, 1., idx, .05, tilt=False) * 7; k = max(len(a), len(b)); y = np.zeros(k); y[: len(a)] += a; y[: len(b)] += .8 * b; return fade(drive(hp(y, 85), 1.5, .08), .001, .01) * v
