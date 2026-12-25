"""The players of SCURVY, on top of the house band (syph.py, tiny.py, band.py, samp.py, studio.py).
Real recordings: classical guitar strung as a lute, a replica of medieval bagpipes, reed pipes, bowed and plucked psaltery, recorders, folk harp, Renaissance organ, bass tagelharpa,
rope-tension drum (tabor), frame drums, sleigh bells, tambourine, hands. Synthesised here: kick body, basses, bells, acid line, plucked synth. No voices anywhere."""
import numpy as np
from syph import *
import syph as _sy
import samp as S
from dsp import svf_tv
from synthcore import osc_saw, osc_pulse, ladder

HO = 9.                                                                     # samples are levelled to .1; this brings a player to about unity


def put(o, x, i=0, g=1.):
    k = max(min(len(o) - i, len(x)), 0); o[i:i + k] += x[:k] * g


# ------------------------------------------------------------------------------------------------ plucked
def lute(m, d, v=1., idx=0, oct_=.0, quill=.45, ring=.34, warm=0.):
    """a lute from a classical guitar: every note is a COURSE of two strings, 5 ms and 5 cents apart and taken from two different recordings, struck with a quill (the lute stop of a
    harpsichord gives the click of the plectrum). oct_ = the octave string of the low courses. stereo"""
    d = max(d, ring); n = int((d + .14) * SR); o = np.zeros((n, 2))
    a = play("nyl", m, d, 1., 0, .12, tilt=False); b = play("nyl", m + .05, d, 1., 0, .12, zone=1.6, tilt=False)
    put(o, pan(a, -.25), 0, .8); put(o, pan(b, .3), int(.0055 * SR), .68)
    if quill and m <= 88: put(o, pan(play("hpsi_l", m, min(d, .3), 1., 0, .10, tilt=False), .05), 0, quill)
    if oct_ and m + 12 <= 88: put(o, pan(play("nyl", m + 12 - .04, d, 1., 0, .12, tilt=False), .1), 96, oct_)
    t = np.arange(n) / SR; o = o * (.55 + .45 * np.exp(-t / .16))[:, None]; return hp(o, 150) * v * HO


def strum(ms, d, v=1., up=False, idx=0, gap=.009, mute=False):
    """a quill drawn across the courses"""
    q = ms[::-1] if up else ms; d = max(d, .10 if mute else .22); n = int((d + .3) * SR); o = np.zeros((n, 2))
    for i, m in enumerate(q): put(o, lute(m, d, 1. - .06 * i, idx, .25, .5, d), int(i * gap * SR))
    return o / len(ms) ** .5 * v * (np.exp(-np.arange(n) / SR / .055)[:, None] if mute else 1.)


def psalt(m, d, v=1., idx=0, harp=.5):
    """a plucked psaltery: metal strings over a small box, a folk harp an octave below for the wood. stereo"""
    d = max(d, .30); n = int((d + .4) * SR); o = np.zeros((n, 2))
    if m >= 66: put(o, pan(play("psp", m, d, 1., idx, .35, tilt=False), -.2), 0, .85); put(o, pan(play("psp", m + .06, d, 1., idx, .35, zone=2., tilt=False), .35), 200, .55)
    if harp: put(o, pan(play("fharp", m if m < 92 else m - 12, d, 1., idx, .3, tilt=False), .05), 0, harp)
    return hp(o, 250) * v * HO


def dulcimer(m, d, v=1., idx=0, hi=.38):
    """a hammered dulcimer put together from its relatives: steel strings (strumstick), a harpsichord for the hammer, a harp for the wood, the plucked psaltery for the ring; hi = its upper bridge. stereo"""
    d = max(d, .30); n = int((d + .4) * SR); o = np.zeros((n, 2))
    def one(q, g, a, b, c, e):
        if a: put(o, pan(play("stick", q, d, 1., idx, .35, tilt=False), -.25), 0, a * g); put(o, pan(play("stick", q + .07, d, 1., idx + 1, .35, zone=1.5, tilt=False), .3), 260, a * .7 * g)
        put(o, pan(play("hpsi", q, d, 1., 0, .3, tilt=False), .1), 0, b * g); put(o, pan(play("fharp", q, d, 1., idx, .3, tilt=False), -.05), 0, c * g)
        if e and 69 < q < 86: put(o, pan(play("psp", q, d, 1., idx, .35, tilt=False), .2), 0, e * g)
    one(m, 1., 1. if m <= 82 else .5, .4, .5, .4)
    if hi and m + 12 <= 90: one(m + 12, hi, .0, .5, 1., 0.)
    return hp(o, 220) * v * HO * .75


def davul(v=1., idx=None, pitch=0., big=.8, length=None):
    """the two-headed drum of the processions: a frame drum's skin and a low tom's body. mono"""
    a = S.drum("fr_l", v, pitch=pitch, idx=idx, length=length) * 10; b = S.drum("tom_l", v, pitch=pitch - 3, idx=idx, length=length or .4) * 10 * big; y = np.zeros(max(len(a), len(b))); y[:len(a)] += a; y[:len(b)] += b; return y


def davuls(D, bar, pat, bus="davul", g=1., p=0., pitch=0.):
    for i, v in steps(pat): D.add(bus, davul(v, D.k("dv"), pitch), D.t(bar, i) + D.hum(.0018), g, p)


def tagel(m, d, v=1., idx=0, nail=.5):
    """a bass tagelharpa, the bowed horsehair lyre of the north, plucked hard with the fingertip and the nail. mono"""
    n = int((d + .06) * SR); o = np.zeros(n); put(o, play("tagel", m, d, 1., idx, .05, tilt=False)); put(o, play("tagel_n", m, d, 1., idx, .05, tilt=False), 0, nail); return o * v * HO


# ------------------------------------------------------------------------------------------------ blown
def pipe(seg, idx=0, chant=1., bag=.55, rel=.045, bite=.5):
    """a piper: the reed chanter (recorded note by note) with the medieval bagpipe replica under it. The bag never stops blowing, so notes are joined and repeated notes are cut by a
    quick grace note. seg = [(t, dur, midi, vel, flags)]; 'g' grace from above, 'u' slide up into it, 'f' falls at the end. -> [(wave, t)] mono"""
    out = []
    for i, (t, d, m, v, fl) in enumerate(seg):
        pr = seg[i - 1] if i and t - (seg[i - 1][0] + seg[i - 1][1]) < .05 else None; bd = [(0, 0)]
        if "g" in fl or (pr and pr[2] == m): bd = [(0, 2.), (.018, 2.), (.026, 0)]
        elif "u" in fl: bd = [(0, -2.5), (.07, 0)]
        elif pr: bd = [(0, float(np.clip(pr[2] - m, -2, 2))), (.014, 0)]
        if "f" in fl: bd += [(d * .6, 0), (d + .02, -4.)]
        # only the first note of a phrase starts with the reed's own attack; after that the air is already moving
        n = int((d + rel + .01) * SR); y = np.zeros(n); new = pr is None; s0 = .012 if new else .32; at_ = .003 if new else .010
        put(y, play("reed", m, d, 1., 0, rel, bd, s0, at_, zone=(0, .8)[i % 2], tilt=False), 0, chant)
        if bite: put(y, play("reed_s", m, min(d, .3), 1., idx + i, .06, bd, tilt=False), 0, bite * (1. if new or "a" in fl else .3))
        if bag: put(y, play("bagp", m if m <= 78 else m - 12, d, 1., 0, rel, bd, .05 if new else .5, at_ * 1.5, tilt=False), 0, bag)
        out.append((y * v * HO * .8, t))
    return out


def drone(D, bus, t0, d, ms, g=1., gate=None):
    """the bag's drones, held; gate = [(time, length)] lets them speak only there"""
    for i, m in enumerate(ms):
        y = np.zeros(int((d + .3) * SR)); t = 0.; k = 0
        while t < d: q = min(4.6, d - t + .1); put(y, play("bagp", m + .03 * (-1) ** i, q, 1., 0, .25, None, .3 + .2 * (k % 3), .12, tilt=False), int(t * SR)); t += 4.4; k += 1
        if gate is not None:
            e = np.zeros(len(y))
            for a, l in gate: i0, i1 = int((a - t0) * SR), int((a + l - t0) * SR); e[max(i0, 0):max(i1, 0)] = 1.
            y = y * np.convolve(e, np.hanning(480) / np.hanning(480).sum(), "same")
        D.add(bus, y * HO * g, t0, 1., (-.45, .45, .1)[i % 3])


def recorder(seg, idx=0, bank="rec_s", st=.5, vib=.12, rel=.05):
    """a wooden recorder, tongued. -> [(wave, t)] mono"""
    out = []
    for i, (t, d, m, v, fl) in enumerate(seg):
        pr = seg[i - 1] if i and t - (seg[i - 1][0] + seg[i - 1][1]) < .03 else None; q = np.arange(0, d + rel + .01, .004); p = vib * np.clip((q - .16) / .2, 0, 1) * np.sin(TAU * 5.1 * q)
        if "g" in fl: p = p + 2. * (q < .028)
        elif "u" in fl: p = p - 3. * (1 - np.clip(q / .07, 0, 1)) ** 1.5
        elif pr and "-" in fl: p = p + np.clip(pr[2] - m, -3, 3) * (1 - np.clip(q / .022, 0, 1))
        n = int((d + rel + .02) * SR); y = np.zeros(n); put(y, play(bank, m, d, 1., 0, rel, list(zip(q, p)), .02, .006, tilt=False))
        if st and 72 <= m <= 94: put(y, play("rec_st", m, min(d, .25), 1., 0, .06, tilt=False), 0, st)
        out.append((y * v * HO, t))
    return out


def rorgan(ms, d, v=1., rel=.03):
    """a chord on a Renaissance organ. mono"""
    return sum(play("rorg", m, d, 1., 0, rel, start=.05, att=.003, tilt=False) for m in ms) * HO / len(ms) ** .5 * v


# ------------------------------------------------------------------------------------------------ bowed
def nyckel(seg, idx=0, psb=.7, oct_=0.):
    """a keyed fiddle of the north: solo violin bow strokes, a chamber section behind it and the bowed psaltery, whose metal strings keep ringing like the resonance strings of a nyckelharpa.
    -> [(stereo wave, t)]"""
    out = []
    for i, (t, d, m, v, fl) in enumerate(seg):
        pr = seg[i - 1] if i and t - (seg[i - 1][0] + seg[i - 1][1]) < .04 else None; bd = [(0, float(np.clip(pr[2] - m, -2, 2)) * .6), (.022, 0)] if pr else [(0, -.7), (.03, 0)]
        if "u" in fl: bd = [(0, -3.), (.085, 0)]
        if "g" in fl: bd = [(0, 2.), (.024, 2.), (.034, 0)]
        n = int((d + .42) * SR); o = np.zeros((n, 2)); w = vsec(m, d, 1., idx + i, bend=bd, body=1.15, solo=.9, start=.02); put(o, w / 7 * .95)
        if psb and m >= 66: put(o, pan(play("psb", m, d, 1., 0, .40, None, .10, .02, tilt=False), .2), 0, psb); put(o, pan(play("pss", m, .22, 1., idx + i, .2, tilt=False), -.3), 0, psb * .7)
        out.append((o * v * HO * .8, t))
    return out


def gurdy(D, bus, t0, d, notes, beats, g=1., f_dr=None, buzz=.5, dr=.45):
    """a hurdy-gurdy: a wheel rubs melody and drone strings without ever stopping; every jerk of the wrist makes the loose bridge ('the dog') rattle.
    notes = [(t, dur, midi, vel, flags)], beats = [(t, strength)] = the jerks"""
    n = int((d + .3) * SR); y = np.zeros(n); t = np.arange(n) / SR; e = np.zeros(n)
    for a, s in beats: i = int((a - t0) * SR); q = np.arange(max(n - i, 0)) / SR; e[i:] = np.maximum(e[i:], s * np.minimum(q / .006, 1) * np.exp(-q / .055))
    for i, (a, l, m, v, fl) in enumerate(notes):
        pr = notes[i - 1][2] if i else m; put(y, play("kc_su", m, l, 1., 0, .03, [(0, float(np.clip(pr - m, -2, 2))), (.012, 0)], .25, .008, tilt=False), int((a - t0) * SR), .8 * v); put(y, play("violin", m, l, 1., 0, .03, None, .35, .01, tilt=False), int((a - t0) * SR), .45 * v)
    z = np.zeros(n)
    for m in f_dr or ():
        for k in range(int(d / 2.4) + 1): put(z, play("kc_su", m, min(2.5, d - 2.4 * k + .1), 1., k, .25, None, .3, .12 if k else .02, tilt=False), int(k * 2.4 * SR)) if d - 2.4 * k > .02 else None
    f = float(hz((f_dr or [50])[0])) * 2; p = (np.sin(TAU * f * t) > .82).astype(float); r = bp(p + .25 * rng("dog").standard_normal(n) * p, 900, 4200); r = r / (np.abs(r).max() + 1e-9)
    D.add(bus, pan((y + dr * z) * (.80 + .45 * e) * HO, -.12) + pan(r * e * buzz * .5, .25), t0, g)


# ------------------------------------------------------------------------------------------------ bells
_BP = ((.5, .32, 1.9), (1., .75, 1.1), (1.189, .55, .9), (1.5, .24, .7), (2., 1., .62), (2.52, .28, .34), (3.01, .34, .28), (4.02, .20, .18), (5.35, .10, .10), (6.6, .06, .07))


def bell(m, v=1., dec=.55, idx=0, strike=.35):
    """a small tower bell cast to a note: hum, prime, the minor third every medieval bell has, quint, nominal; a wooden clapper. stereo"""
    t = tt(min(dec * 4.2, 3.2)); f = float(hz(m)); L = np.zeros(len(t)); R = np.zeros(len(t))
    for k, (r, a, q) in enumerate(_BP):
        if f * r > 14000: continue
        w = a * np.exp(-t / (dec * q)); L += w * np.sin(TAU * f * r * 1.0007 * t + k * 1.7); R += w * np.sin(TAU * f * r * .9993 * t + k * 1.7 + .5)
    y = np.stack([L, R], 1) * .30; c = S.drum("wood", .95, pitch=4, idx=idx) * 10; put(y, np.stack([c, c], 1), 0, strike * .35); y *= np.minimum(t / .0006, 1)[:, None]; return fade(lp(y, 11500, 1), .0004, .06) * v


# ------------------------------------------------------------------------------------------------ synths
def donk(m, d, v=1., idx=3.2, ratio=1., bonk=9., dec=.075, hold=.35):
    """the offbeat bass of the raves: two-operator FM with a wooden knock: the pitch drops into the note and the brightness closes at once. mono"""
    t = tt(d + .03); f = hz(m + bonk * np.exp(-t / .009)); ph = TAU * np.cumsum(f) / SR; I = idx * (hold + (1 - hold) * np.exp(-t / dec)) * np.exp(-t / .5); y = np.sin(ph + I * np.sin(ph * ratio + .4)) + .35 * np.sin(2 * ph + .6 * I * np.sin(3 * ph)); y = drive(y * .6, 1.6, .06)
    return fade(y * (.7 + .3 * np.exp(-t / .1)) * np.where(t < d, 1, np.cos(np.clip((t - d) / .022, 0, 1) * np.pi / 2) ** 2), .0012, .004) * v


def rave(m, d, v=1., fc=900., env=5200., dec=.10, det=.09, res=.18, width=1., oct_=.45):
    """a plucked synth: detuned saws through a ladder filter that snaps shut. The same phases every time, so every note is equally loud. stereo"""
    n = int((d + .10) * SR); t = np.arange(n) / SR; ph = (.11, .47, .83, .29, .65); L, R = np.zeros(n), np.zeros(n)
    for i, c in enumerate((-1., -.45, 0., .5, 1.)): w = osc_saw(np.full(n, float(hz(m + c * det))), ph[i]); p = .5 + .5 * c * width; L += w * (1 - p) ** .5; R += w * p ** .5
    if oct_: w = osc_saw(np.full(n, float(hz(m - 12))), .37) * oct_; L += w; R += w
    e = fc + env * np.exp(-t / dec); a = (.35 + .65 * np.exp(-t / (dec * 2.2))) * np.where(t < d, 1, np.exp(-(t - d) / .025)); return fade(np.stack([ladder(x * .22, e, res, 1.3) for x in (L, R)], 1) * a[:, None], .0015, .01) * v * 1.6


def frost(m, d, v=1., bright=2.4):
    """a plucked synth made of ice: two FM strings a few cents apart whose glassy edge melts in a tenth of a second. The same every time. stereo"""
    d = max(d, .12); t = tt(d + .16); o = []
    for c, k in ((-.05, 2.), (.05, 3.)): f = float(hz(m + c)); I = bright * np.exp(-t / .07) + .25; o.append(np.sin(TAU * f * t + I * np.sin(TAU * f * k * t + .3)) + .35 * np.sin(TAU * f * .5 * t))
    L = .75 * o[0] + .35 * o[1]; R = .35 * o[0] + .75 * o[1]; e = np.exp(-t / .22) * np.where(t < d, 1, np.exp(-(t - d) / .04)); return fade(np.stack([L, R], 1) * e[:, None], .0012, .02) * v * .6


def wall(ms, d, v=1., fc=2600., env=2400., dec=.2, det=.13):
    """a wall of seven detuned saws per note, the chord sound of the big rooms; it is meant to be pumped by the kick. stereo"""
    n = int((d + .05) * SR); t = np.arange(n) / SR; L, R = np.zeros(n), np.zeros(n)
    for j, m in enumerate(ms):
        for i, c in enumerate((-1., -.62, -.27, 0., .31, .66, 1.)): w = osc_saw(np.full(n, float(hz(m + c * det))), (.13 * i + .37 * j + .07) % 1.); p = .5 + .5 * c * (-1) ** j; L += w * (1 - p) ** .5; R += w * p ** .5
    e = fc + env * np.exp(-t / dec); o = np.stack([ladder(x * .10, e, .08, 1.1) for x in (L, R)], 1); return fade(o * np.where(t < d, 1, np.exp(-(t - d) / .012))[:, None], .003, .01) * v * 2.


def organstab(ms, d, v=1., fc=3800.):
    """the rave stab, sampled from a Renaissance organ: a chord grabbed whole, squeezed and cut. stereo"""
    y = rorgan(ms, d, 1., .02); n = len(y); t = np.arange(n) / SR; s = rave(ms[0] + 12, d, .5, 1500, 5000, .09, .16)[:n]; y = over(y * .9, lambda u: np.tanh(2.2 * u) / 1.6); y = hp(y, 180); L = ladder(y * .5, fc * (.35 + .65 * np.exp(-t / .12)), .1, 1.2) * 2; o = np.stack([L, np.roll(L, 9 * 48) * .9], 1); o[:len(s)] += s; return fade(o, .001, .015) * v


def acid(D, bus, L, fc=300., env=2600., res=.78, dec=.12, auto=None, g=1., dr=2.6):
    """the squelch: one saw, one ladder filter near howling, accents and slides. L = [(t, dur, midi, accent 0..1, slide)] in order; auto(t) multiplies the cutoff"""
    for i, (t0, d, m, a, sl) in enumerate(L):
        fr = L[i - 1][2] if i and L[i - 1][4] else None; n = int((d + .02) * SR); t = np.arange(n) / SR; p = np.full(n, float(m))
        if fr is not None: p += (fr - m) * np.exp(-t / .018)
        x = osc_saw(hz(p), .2); k = auto(t0) if auto else 1.; c = np.clip(fc * k + env * k * (.45 + .9 * a) * np.exp(-t / (dec * (1.2 - .5 * a))), 60, 9000); y = ladder(x * .5, c, res, 1.6); y = over(y, lambda u: np.tanh(dr * u) / np.tanh(dr) * .8); e = np.where(t < d, 1, np.exp(-(t - d) / .006)) * (.62 + .38 * a); D.add(bus, fade(hp(y, 120) * e, .002, .006) * g, t0)


def deepbass(m, d, v=1., fc=240., env=900., dec=.06, tri=.6):
    """a round club bass, a little finger on the front. mono"""
    n = int((d + .02) * SR); t = np.arange(n) / SR; f = np.full(n, float(hz(m))); x = .75 * osc_saw(f, .0) + .5 * osc_pulse(f * 1.003, np.full(n, .42), .3); y = ladder(x * .5, fc + env * np.exp(-t / dec), .22, 1.5) * 1.6 + tri * np.sin(TAU * np.cumsum(f) / SR); return fade(drive(y * .6, 1.5, .08) * np.where(t < d, 1, np.exp(-(t - d) / .006)), .002, .006) * v


# ------------------------------------------------------------------------------------------------ drums
def club(D, bar, sts, gain=1., f1=50, real=.25, **k):
    a = dict(tp=.021, hold=.060, dec=.100, click=.55, g=2.1); a.update(k); thump(D, bar, sts, gain, f1=f1, real=real, **a)


def bigclap(D, bar, sts, g=1., crowd=.75, snare_=.0): smack(D, bar, sts, g, snare_, 1., 0., crowd, .55)


def hat909(D, bar, pat, g=1., dec=.10, p=.1, bus="ohat", tone=1.):
    for i, v in steps(pat): D.add(bus, hat(v, dec, int(bar * 16 + i) % 5, tone, 6500), D.t(bar, i), g, p)


def tick909(D, bar, pat, g=1., p=-.2, bus="hat"):
    for i, v in steps(pat): D.add(bus, hat(v, .022, int(bar * 16 + i) % 7, 1.12, 7500), D.t(bar, i) + D.hum(.0012), g, p)


def tooth(m, v=1., idx=0, fall=5.):
    """a tooth lets go: a knock on wood and a plucked note that drops away. mono"""
    t = tt(.16); f = hz(m - fall * np.clip(t / .11, 0, 1) ** 1.3); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / .045) + .4 * np.sin(2.76 * TAU * np.cumsum(f) / SR) * np.exp(-t / .016); c = S.drum("wood", .95, idx=idx) * 10; y[:min(len(c), len(y))] += .5 * c[:len(y)]; return fade(y, .0005, .02) * v


# ------------------------------------------------------------------------------------------------ writing music
def W(tx, k=0, oct_=0, v=1.): return " | ".join(" ".join([q.split()[0], q.split()[1], NAME_(nn(q.split()[2]) + k + oct_ * 12)] + ([f"{float(q.split()[3]) * v:.2f}"] if len(q.split()) > 3 else [f"{v:.2f}"]) + q.split()[4:]) for q in tx.split("|") if q.split())


NAME_ = lambda m: "C C# D D# E F F# G G# A A# B".split()[int(m) % 12] + str(int(m) // 12 - 1)


def segs(D, bars, k=0, log="lead", gate=.95):
    """{bar: text} -> [(t, dur, midi, vel, flags)] on the desk's clock, and into the log"""
    o = []
    for b, tx in sorted(bars.items()):
        for st, l, m, v, fl in line(tx):
            o.append((D.t(b, st), D.d(b, st, l) * gate, m + k, v, fl))
            if log: D.note(log, b, st, l, m + k, v)
    return sorted(o, key=lambda z: z[0])


# ------------------------------------------------------------------------------------------------ the desk
def circular(x, N, pre=1.5):
    """the song is a loop: what rings on after the last sample belongs to the first ones. Returns the song with its own end in front and its own beginning behind, for the master"""
    y = x[:N].copy(); k = min(len(x) - N, N); y[:k] += x[N:N + k]; p = int(pre * SR); return np.concatenate([y[-p:], y, y[:p]]), p


def master_loop(x, N, lufs, ceiling, tone, glue=(-14., 2., .012, .12), knee=.55):
    """studio.master() over the loop: the bus compressor and the limiter arrive at sample 0 already working, so there is no seam"""
    import pyloudnorm as pyln
    from dsp import compressor_gain, limiter_gain
    z, p = circular(x, N); z = hp(floor_(z), 25); lo = lp(z, 110, 4); z = z - lo + lo.mean(1, keepdims=True); z = tone(z) if tone else z; M = pyln.Meter(SR); z = z * db(-15. - M.integrated_loudness(z[p:p + N]))
    g = compressor_gain(np.abs(z).max(1), *glue, knee=6.)[:, None]; pre = 1.; c = db(ceiling)
    def cl(u): a = np.abs(u); k = knee * c; r = .985 * c - k; return np.sign(u) * np.where(a <= k, a, k + r * np.tanh((a - k) / r))
    for _ in range(4): y = over(z * g * pre, cl); lim = limiter_gain(y, ceiling_db=ceiling - .1); out = y * lim[:, None]; pre *= db(lufs - M.integrated_loudness(out[p:p + N]))
    o = out[p:p + N]; return o, dict(lufs=round(float(M.integrated_loudness(o)), 2), glue_db=round(float(-20 * np.log10(g.min())), 1), limiter_db=round(float(-20 * np.log10(lim[p:p + N].min())), 2), clip_db=round(float(20 * np.log10(np.abs(z * g * pre).max() / c)), 1))
