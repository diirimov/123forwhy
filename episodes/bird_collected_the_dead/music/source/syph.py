"""The players of SYPHILIS - THE GREAT IMITATOR, on top of the house band (band.py, tiny.py, samp.py, studio.py).
Strings, harpsichords, cello, harp, drums and glass are real recordings. Synthesised: the kick body, the sub sine, the synth basses (Surge XT), the wine glass's
ring, the drop of mercury and the ribs of the fan. No voices anywhere."""
import numpy as np
from tiny import *
import samp as S, surge
from dsp import filt

_put = lambda y, x, o=0, g=1.: y.__setitem__(slice(o, min(o + len(x), len(y))), y[o:min(o + len(x), len(y))] + x[: max(min(o + len(x), len(y)) - o, 0)] * g)


# ------------------------------------------------------------------------------------------------ bowed
def vsec(m, d, v=1., idx=0, bank="vn", bend=None, body=1., solo=1., start=.0):
    """bowed violins. What makes them real (measured with a sound classifier, hear.py): short strokes of a whole bow that ring out by themselves instead of being cut,
    three kinds of players (leader's short arco, a chamber section, and a cellist up on the high strings who digs in), and the ballroom around them. stereo"""
    ring = float(np.clip(d + .06, .13, 9.)); n = int((ring + .20) * SR); o = np.zeros((n, 2)); hi = bank == "vn"
    def add(y, p, g, o0=0): w = pan(y, p); k = max(min(n - o0, len(w)), 0); o[o0:o0 + k] += g * w[:k]
    if hi: add(play("violin", m, ring - .02, v, idx, .13, bend, start, zone=(0, 3.2)[idx % 2] if m < 84 else 0, tilt=False), .05, .62 * solo * body); add(play("vsolo_sp", m, .26, v, idx, .12, bend, tilt=False), -.1, .42 * solo)
    if m <= 87: add(play("kc_st", m, .26, v, idx, .12, bend, tilt=False), -.45, .58); add(play("kc_st", m, .26, v, idx + 2, .12, bend, zone=-3, tilt=False), .5, .50, 96)
    sp = "vn_sp" if hi else "va_sp"; add(play(sp, m, .26, v, idx * 2, .12, bend, tilt=False), -.7, .40); add(play(sp, m, .26, v, idx * 2 + 1, .12, bend, zone=2.2, tilt=False), .7, .40, 168)
    if d > .22 and not hi: add(play("va_su", m, d, v, idx, .12, bend, .3, .035, tilt=False), .2, .5)
    if d > .22 and hi: add(play("vn_su", m, d, v, idx, .12, bend, .3, .035, tilt=False), -.5, .45); add(play("vn_su", m, d, v, idx + 1, .12, bend, .4, .035, zone=2.2, tilt=False), .5, .45)
    return o * 7 * (.75 if v >= .9 else .68)


def chug(ms, d, v=1., idx=0):
    """violas, cellos and the solo cellist digging in together: the teeth of the low strings. stereo"""
    n = int(.42 * SR); o = np.zeros((n, 2))
    for i, m in enumerate(ms):
        p = (-.4, .4)[i % 2]; y = np.zeros(n); _put(y, play("va_sp" if m >= 60 else "vc_sp", m, .24, v, idx + i, .12)); z = np.zeros(n); _put(z, play("kc_st", m, .24, v, idx + i, .12, tilt=False), 0, 1.1); o += pan(y, p) + pan(z, -p * .6)
    return o * 7 / len(ms) ** .5


def fiddle(seg, idx=0, zone=0., att=.5, rel=.16, start=.0, body="violin"):
    """one player, one bow arm, written stroke by stroke. seg = [(t, dur, midi, vel, flags)]. flags: '-' slurred to the note before (no new bow, the finger slides),
    'm' mordent (note, upper neighbour, note), 'M' lower mordent, 't' trill (semitone or tone, 't1' 't2'), 'gN' grace from N semitones away, 'u' slide up into it, 'f' falls off.
    Ornaments bend ONE recorded bow stroke, which is what the left hand does. -> [(wave, t)] mono"""
    out = []; i = 0
    while i < len(seg):
        j = i + 1
        while j < len(seg) and "-" in seg[j][4]: j += 1
        g = seg[i:j]; t0 = g[0][0]; end = g[-1][0] + g[-1][1]; T = end - t0; m0 = g[0][2]; bd = []
        for k, (t, d, m, v, fl) in enumerate(g):
            a = t - t0; q = m - m0; pre = (g[k - 1][2] - m0) if k else None
            if k: bd += [(a - .008, pre), (a + .010, q)]
            else:
                gr = [int(x[1:]) for x in fl if x[0] == "g"]
                bd += [(0, q + gr[0]), (.030, q + gr[0]), (.044, q)] if gr else [(0, q - 1.6), (.055, q)] if "u" in fl else [(0, q)]
            if "m" in fl or "M" in fl:
                s = (2 if (m % 12) in SCALE_TONE else 1) * (1 if "m" in fl else -1); b0 = a + .040; bd += [(b0, q), (b0 + .010, q + s), (b0 + .044, q + s), (b0 + .054, q)]
            for x in fl:
                if x[0] == "t":
                    s = int(x[1:] or 1); c = a + .05; up = True
                    while c < a + d - .05: bd += [(c, q if up else q + s), (c + .009, q + s if up else q)]; c += .052; up = not up
                    if not up: bd += [(c, q + s), (c + .009, q)]
            if "f" in fl: bd += [(a + d * .55, q), (a + d + .03, q - 3.)]
        bd.sort(key=lambda z: z[0]); n = int((T + rel + .02) * SR); y = np.zeros(n); v = g[0][3]
        _put(y, play("vsolo_sp", m0, min(T, .22), v, idx + i, .12, [b for b in bd if b[0] < .3] or None, zone=zone, tilt=False), 0, att)
        if T > .10: _put(y, play(body, m0, T, 1., idx + i, rel, bd, start, .0, zone=zone, tilt=False), 0, .95)
        amp = np.interp(np.arange(n) / SR, [w for z in g for w in (z[0] - t0 + .004, z[0] - t0 + z[1] * .9)], [w for z in g for w in (z[3] / v, z[3] / v * .92)]); out.append((y * amp * v * 7, t0)); i = j
    return out


SCALE_TONE = {9, 11, 0, 4, 2, 7}                                             # notes whose upper neighbour in A Hungarian minor is a whole tone or more (used for mordents)


def sing(seg, bank="violin", glide=.09, rel=.12, vib=.0, rate=5.4, xf=.05, start=.12, att=.03, idx=0, zone=0., bite=None, maxs=7):
    """a solo string voice: every note is its own recording, and the finger slides audibly from one to the next while the two overlap (a real portamento, not one sample
    bent across the phrase, which turned the cello into a horn). flags: 'n' new bow, 'S' long slide, 'f' sinks at the end -> [(wave, t)]"""
    out = []
    for i, (t, d, m, v, fl) in enumerate(seg):
        pr = seg[i - 1] if i and "n" not in fl and t - (seg[i - 1][0] + seg[i - 1][1]) < .05 else None; nx = seg[i + 1] if i + 1 < len(seg) and "n" not in seg[i + 1][4] and seg[i + 1][0] - t - d < .05 else None
        gl = glide * (1.9 if "S" in fl else 1.); T = d + (xf if nx else rel); q = np.arange(0, T + .01, .004); p = np.zeros(len(q))
        if pr: u = np.clip((q + gl * .35) / gl, 0, 1); p += np.clip(pr[2] - m, -maxs, maxs) * (1 - u * u * (3 - 2 * u))
        elif "S" in fl: p += -4 * (1 - np.clip(q / .2, 0, 1)) ** 2
        if "f" in fl: p += -2.2 * np.clip((q - .6 * d) / (.4 * d + rel), 0, 1) ** 1.6
        if vib: p += vib * np.clip((q - .18) / .25, 0, 1) * np.sin(TAU * rate * q)
        y = play(bank, m, d, 1., idx + i, xf if nx else rel, list(zip(q, p)), start if pr else .02, att if not pr else xf * .8, zone=zone, tilt=False); n = len(y); w = np.arange(n) / SR; out.append((y * v * (.86 + .14 * np.sin(np.pi * np.clip(w / d, 0, 1))) * 7, t))
        if bite and not pr: out.append((play(bite, m, .22, v, i + idx, .1, tilt=False) * 3.5, t))
    return out


# ------------------------------------------------------------------------------------------------ plucked
def hpsi(m, d, v=1., idx=0, four=.35, lute=0., bend=None, rel=.10, ring=.30):
    """two harpsichords (French and Flemish) with the 4-foot stop drawn: the note, the same note a hair away, its octave. The strings ring at least `ring` s: a harpsichord
    that is damped at once stops being one. stereo"""
    d = max(d, ring); n = int((d + rel + .02) * SR); L, R = np.zeros(n), np.zeros(n)
    a = play("hpsi", m, d, 1., 0, rel, bend, tilt=False); b = play("hpsi_f", m + .04, d, 1., 0, rel, bend, tilt=False); _put(L, a, 0, .75); _put(R, a, 0, .42); _put(R, b, 48, .80); _put(L, b, 48, .42)
    if four and m + 12 < 92: c = play("hpsi_u", m + 12, d, 1., 0, rel, bend, tilt=False); _put(L, c, 0, four * .55); _put(R, c, 0, four * .75)
    return np.stack([L, R], 1) * v * 7


def pizz(m, d=.3, v=1., idx=0, low=.0, solo=.35):
    """plucked strings: violas high on the string, violins, the leader's finger; low = a cello an octave below. They ring out by themselves. stereo"""
    d = max(d, .30); n = int((d + .22) * SR); o = np.zeros((n, 2))
    def add(bk, q, g, p, z=0., o0=0):
        y = pan(play(bk, q, d, v, idx, .20, zone=z), p); k = min(n - o0, len(y)); o[o0:o0 + k] += g * y[:k]
    if m >= 50: add("va_pz", m, .80, -.25); add("va_pz", m, .45, .5, 3.2, 120)
    if m >= 57: add("vn_pz", m, .45, .35, 0, 60)
    if m < 57: add("vc_pz", m, .7, .2)
    if solo and m >= 55: add("vsolo_pz", m, solo, 0.)
    if low: add("kc_pz", m - 12, low, .1)
    return o * 7


def cimbalom(m, d, v=1., idx=0):
    """the hammered zither of Hungarian taverns, made of an old upright's strings and two harpsichords struck together (no recording of a real one was free). stereo"""
    n = int((d + .09) * SR); L, R = np.zeros(n), np.zeros(n); a = play("kpno", m, d, 1., 0, .08, tilt=False); b = play("kpno", m + .10, d, 1., 0, .08, zone=2.2, tilt=False); c = play("hpsi_u", m, d, 1., 0, .08, tilt=False); e = play("hpsi_f", m + .06, d, 1., 0, .08, tilt=False)
    _put(L, a, 0, .55); _put(R, b, 90, .5); _put(L, c, 0, .4); _put(R, e, 60, .4); y = np.stack([L, R], 1); t = np.arange(n) / SR; return hp(y, 170) * (.55 + .45 * np.exp(-t / .12))[:, None] * v * 7


# ------------------------------------------------------------------------------------------------ small things
def crystal(m, v=1., idx=0, dec=.32):
    """two champagne glasses touching: the recorded knock, and the rim ringing on a chosen note"""
    t = tt(.9); f = float(hz(m)); y = sum(a * np.sin(TAU * f * r * t + i) * np.exp(-t / (dec * q)) for i, (r, a, q) in enumerate(((1., 1., 1.), (1.003, .6, .9), (2.32, .32, .5), (4.18, .12, .25)))); y *= np.minimum(t / .0008, 1); k = hp(S.drum("glass", 1., idx=idx) * 10, 1500)[: len(t)]; y = .30 * y; y[: len(k)] += .22 * k; return fade(lp(y, 11000, 1), .0005, .05) * v


def drip(m, v=1., up=5., dec=.055):
    """a drop of mercury: a round blip whose pitch curls upwards as the drop closes"""
    t = tt(.20); f = hz(m) * 2 ** (up / 12 * (1 - np.exp(-t / .045))); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / dec) * np.minimum(t / .002, 1); y += .25 * np.sin(2 * TAU * np.cumsum(f) / SR) * np.exp(-t / (dec * .5)); return fade(y, .001, .02) * v


def fan(n=11, d=.16, v=1., seed=0, up=True):
    """a folding fan flicked open: its ribs click past each other, faster and faster"""
    r = rng("fan", seed); y = np.zeros(int((d + .05) * SR)); u = np.linspace(0, 1, n) ** (.62 if up else 1.5)
    for i, a in enumerate(u):
        t = tt(.012); f = float(r.uniform(1500, 2500)) * (1 + .4 * a); c = (np.sin(TAU * f * t) * np.exp(-t / .0016) + .5 * bp(r.standard_normal(len(t)), 1800, 7500) * np.exp(-t / .0025)); _put(y, c, int(a * d * SR), (.45 + .55 * a) * float(r.uniform(.8, 1.1)))
    t = np.arange(len(y)) / SR; w = bp(r.standard_normal(len(y)), 900, 4500) * np.clip(t / d, 0, 1) ** 2 * np.exp(-np.maximum(t - d, 0) / .015); return fade(peak(y) * .8 + .25 * peak(w), .0005, .01) * v


def swell(d, seed=0, lo=900, hi=9000, curve=3.):
    r = rng("swell", seed); n = int(d * SR); a = bp(r.standard_normal((n, 2)), lo, hi); return fade(a / np.abs(a).max() * (np.linspace(0, 1, n) ** curve)[:, None], .002, .004)


# ------------------------------------------------------------------------------------------------ low end
def subnote(m, d, to=None, gt=.05, g=1.5, dec=.9, punch_=9., harm=.22, ph=0., gat=.45):
    """the sine under the bass, with a chosen starting phase; to = slides there from `gat` of its length"""
    t = tt(d + .02); p = np.full(len(t), float(m))
    if to is not None: s = np.clip((t - gat * d) / gt, 0, 1); p += (to - m) * s * s * (3 - 2 * s)
    q = TAU * np.cumsum(hz(p) + punch_ * np.exp(-t / .018)) / SR + ph; y = np.sin(q) + harm * (.5 * np.sin(2 * q) + .33 * np.sin(3 * q)) * np.exp(-t / .2); y = drive(y * np.exp(-t / dec), g, .1); return fade(y * np.where(t < d, 1, np.cos(np.clip((t - d) / .018, 0, 1) * np.pi / 2) ** 2), .003, .003)


def subline(D, L, bus="sub", bal=.6, **k):
    """L: [(t, dur, midi, slide-to or None, vel)]. A note as low as the drum's tail can cancel it: every note near a kick starts in the phase (of 12) that adds most to it"""
    kb = D.bus["kick"].mean(1) if "kick" in D.bus else np.zeros(D.n)
    for t, d, m, to, v in L:
        i = int(round(t * SR)); w = int(min(d, .24) * SR); near = any(-.01 < t - q < .20 for q in D.kicks); best, bp_ = 0., -1.
        if near:
            for ph in np.arange(12) * TAU / 12:
                y = subnote(m, d, to, ph=ph, **k)[:w]; z = lp(kb[i:i + len(y)] + bal * y, 160); e = float(np.mean(z ** 2))
                if e > bp_: best, bp_ = ph, e
        D.add(bus, subnote(m, d, to, ph=best, **k) * v, t)


def synthbass(D, name, patch, L, bus="synb", bend=None, br=12, vel=lambda v: v, **k): D.add(bus, surge.perform(name, patch, [(t, d, m, vel(v)) for t, d, m, to, v in L], D.length, bend=bend, bend_range=br, **k), 0.)


def bends(L, wob=0., rate=8.5, gat=.45, gt=.3, dip=0.):
    """pitch bends for a mono synth bass: written slides, plus the rubber band (`wob` semitones: pulled down, let go, swings)"""
    b = [(0., 0.)]
    for t, d, m, to, v in L:
        T = np.arange(0, d, .004); g = 0. if to is None else to - m; w = -wob * np.exp(-T / .045) * np.cos(TAU * rate * T) + g * np.clip((T - gat * d) / (gt * d), 0, 1) ** 1. ; b += [(t - .001, 0.)] + [(t + float(u), float(x)) for u, x in zip(T, w)] + [(t + d, float(g)), (t + d + .004, 0.)]
    return sorted(b, key=lambda z: z[0])


def basslines(D, bars, gate=.92, hum=.0012, log="bass"):
    """{bar: 'st len note vel [>note]'} -> [(t, dur, midi, slide-to, vel)]"""
    o = []
    for b, tx in bars.items():
        for q in tx.split("|"):
            f = q.split()
            if not f: continue
            to = [nn(x[1:]) for x in f if x[0] == ">"]; v = [float(x) for x in f[3:] if x[0] != ">"] or [1.]
            st, l = float(f[0]), float(f[1]); o.append((D.t(b, st) + (D.hum(hum) if st % 4 else 0), D.d(b, st, l) * gate, nn(f[2]), to[0] if to else None, v[0])); D.note(log, b, st, l, nn(f[2]), v[0])
    return sorted(o, key=lambda z: z[0])


# ------------------------------------------------------------------------------------------------ drums
def thump(D, bar, sts, gain=1., **k):
    """the kick of this episode: circuit body + recorded beater; k goes to studio.kick"""
    a = dict(f1=49, f0=230, tp=.020, hold=.055, dec=.095, length=.34, g=1.9, click=.40); a.update({x: y for x, y in k.items() if x != "real"}); real = k.get("real", .35)
    for st in sts:
        t = D.t(bar, st); q = kick(**a); r = flt(S.drum("kick_r", .95), 80, 6500) * real * 5; m = max(len(q), len(r)); y = np.zeros(m); y[:len(q)] += q; y[:len(r)] += r * .6; y = over(y * .95, lambda u: np.tanh(1.35 * u) / 1.35); D.add("kick", y, t, gain); D.kicks.append(t); D.note("kick", bar, st, 1, 36, gain)


def smack(D, bar, sts, g=1., snare_=.8, clap_=1., rim_=0., crowd=.6, synth=.45):
    """the backbeat: recorded snare, a gate-short clap circuit, and a small crowd of real hands around it"""
    for st in sts:
        t = D.t(bar, st)
        if snare_: D.add("snare", S.drum("sn_rim" if rim_ else "sn", .97) * 10, t, g * snare_); D.add("snare", S.drum("sn_o", .95) * 10, t, g * snare_ * .4)
        if clap_: D.add("clap", clap(1., bar * 3 + int(st)), t, g * clap_ * synth); D.add("clap", S.drum("clap_1", .99) * 10, t, g * clap_ * .5); [D.add("clap", S.drum("clap_g", .92) * 10, t + abs(D.hum(.004)) + .001, g * clap_ * crowd, q) for q in (-.6, .55)]
        D.note("snare", bar, st, 1, 38, g)


# ------------------------------------------------------------------------------------------------ the desk
def mixdown(D, T, FX, intro=None, ibars=2, rides=None):
    """T: loudness target of every bus (LUFS, gated). FX: hp lp eq punch soft squash mono wide pump(hold, rel) duck=(bus, dB) room plate echo. rides: bus -> [(bar, dB)]"""
    n = D.n; pm = lambda d, h=.03, r=.15: pump(n, D.kicks, d, h, r, 1.35)[:, None]; out = {}; rm = np.zeros((n, 2)); pl = np.zeros((n, 2)); ec = np.zeros((n, 2)); pre = {}
    for b, x in D.bus.items():
        f = FX.get(b, {}); y = floor_(x); 
        if f.get("hp"): y = hp(y, f["hp"], f.get("hpo", 2))
        if f.get("lp"): y = lp(y, f["lp"])
        for e in f.get("eq", []): y = filt(y, *e)
        if f.get("punch"): y = punch(y, f["punch"], f.get("sus", 0.))
        if f.get("squash"): y = squash(level(y, -18), *f["squash"])
        if f.get("mono"): y = np.repeat(y.mean(1, keepdims=True), 2, 1)
        if f.get("sat"): y = drive(level(y, -16), f["sat"], .08)
        if f.get("soft"): y = level(y, -18); c_ = db(f["soft"]); y = over(y, lambda u: c_ * np.tanh(u / c_))
        if f.get("wide"): m = y.mean(1); s = (y[:, 0] - y[:, 1]) / 2; h = hp(m, 450); s = s + f["wide"] * (np.roll(h, 13 * 48) - np.roll(h, 7 * 48)) * .5; y = np.stack([m + s, m - s], 1)
        pre[b] = level(y, T[b])
    for b, y in pre.items():
        f = FX.get(b, {})
        for (k, g) in ([(None, intro[b])] if intro and b in intro else []): i = int(D.t(ibars) * SR) - 240; r = np.full(n, 1.); r[:i] = db(g); r[i:i + 240] = np.linspace(db(g), 1, 240); y = y * r[:, None]
        if rides and b in rides:
            r = np.zeros(n); q = rides[b]
            for j, (br, g) in enumerate(q): a = max(int(D.t(br) * SR) - 120, 0); r[a:] = g
            y = y * db(np.convolve(np.pad(r, 240, "edge"), np.ones(240) / 240, "same")[240:-240])[:, None]
        if f.get("pump"): y = y * pm(f["pump"], f.get("hold", .03), f.get("rel", .15))
        if f.get("duck"): y = y * duck(pre[f["duck"][0]], f["duck"][1])
        rm += y * f.get("room", 0); pl += y * f.get("plate", 0); ec += y * f.get("echo", 0); out[b] = y
    d = D.beat * D.__dict__.get("echo", .75); out["space"] = verb(rm, .42, .004, 1.1, 5, .30) + verb(pl, D.__dict__.get("t60", 1.3), .016, .9, 9, None, 320, 7500) * pm(.45) + pingpong(ec, d, .32, 3600, 400) * pm(.35); return out
