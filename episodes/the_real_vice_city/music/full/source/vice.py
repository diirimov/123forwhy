"""The players of THE REAL VICE CITY, on top of the house band (band.py, tiny.py, samp.py, studio.py).
Real recordings: Gretsch and Hofner guitars, basses, alto sax, trumpets, trombones, strings, grand piano, Rhodes, TX81Z (the FM piano of 1987), drum kit, Latin percussion, claps, whip.
Synthesised here: the kick circuit, the sub sine, the analogue synths (Surge XT), electronic toms, the whistler. No voices anywhere."""
import numpy as np
from tiny import *
import samp as S, surge
from dsp import filt

_put = lambda y, x, o=0, g=1.: y.__setitem__(slice(o, min(o + len(x), len(y))), y[o:min(o + len(x), len(y))] + x[: max(min(o + len(x), len(y)) - o, 0)] * g)
NM = lambda m: "C C# D D# E F F# G G# A A# B".split()[int(m) % 12] + str(int(m) // 12 - 1)


class Stage(Band):
    """bars of different lengths: `bars` = length of every bar in 16ths (8 = a half bar)"""
    def __init__(s, name, bpm, swing, length, bars): super().__init__(name, bpm, swing, length, 0); s.lens = bars; s.starts = np.concatenate([[0], np.cumsum(bars)]).tolist()
    def t(s, bar, st=0.):
        g = s.starts[int(bar)] + st + (bar - int(bar)) * 16; e = np.floor(g / 2); r = g - 2 * e; s8 = s.beat / 2; return float(e * s8 + (r * s.swing if r <= 1 else s.swing + (r - 1) * (1 - s.swing)) * s8)


# ------------------------------------------------------------------------------------------------ space and movement
def chorus(x, rate=.6, depth=.0022, base=.007, mix=.5, seed=0):
    """the two-line ensemble of the 80s poly synths: left and right are delayed by the same slow wave turned upside down"""
    x = x if x.ndim == 2 else np.stack([x, x], 1); n = len(x); t = np.arange(n) / SR; y = np.zeros_like(x)
    for c, ph in ((0, 0.), (1, np.pi)):
        for r, g in ((rate, 1.), (rate * 1.62, .6)): dl = (base + depth * np.sin(TAU * r * t + ph + seed)) * SR; y[:, c] += g * S.interp(np.ascontiguousarray(x[:, c]), np.maximum(np.arange(n) - dl, 0.)) / 1.6
    return x * (1 - mix * .5) + y * mix


def gated(x, t60=1.6, gate=.20, wet=.9, lo=180, hi=8500):
    """the sound of 1984: a big room, slammed shut"""
    s = np.concatenate([x if x.ndim == 2 else np.stack([x, x], 1), np.zeros((int(.32 * SR), 2))]); r = verb(s, t60, .002, 1.15, 11, gate, lo, hi)[: len(s)]; r *= np.abs(s).max() / (np.abs(r).max() + 1e-9); return s + wet * r


# ------------------------------------------------------------------------------------------------ drums of the period
def etom(m, v=1., d=.34, bend=9., noise=.25):
    """electronic tom: a sine that falls onto its note, a breath of noise, the gate"""
    t = tt(d); f = hz(m + bend * np.exp(-t / .035)); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / .13) + .3 * np.sin(TAU * 1.5 * np.cumsum(f) / SR) * np.exp(-t / .05); y = drive(y, 1.8, .1) + noise * lp(hp(rng("et", int(m)).standard_normal(len(t)), 700), 6500) * np.exp(-t / .02); return gated(fade(peak(y), .0005, .03), 1.4, .17, .55, 90, 6000) * v


def bigsnare(v=1., seed=0, wet=.8, gate=.17):
    y = snare(1., seed, 188, .085, .9, 1100, .5); r = S.drum("sn", .97) * 6; n = max(len(y), len(r)); z = np.zeros(n); _put(z, y, 0, .8); _put(z, r, 0, .8); return gated(peak(z), 1.5, gate, wet, 220, 8000) * v


# ------------------------------------------------------------------------------------------------ guitars
def twang(m, d, v=1., idx=0, frm=None, glide=.05, bend=None, trem=0., rate=9., phase=0., bank="twang", ring=.34):
    """a real Gretsch, left alone: the note rings for at least `ring` s and nothing is driven (distortion and short stops turned it into a trombone). trem = the amplifier's tremolo"""
    d = max(d, ring); y = S.play(bank, m, d, 1., idx, .16, bend, frm=frm, glide=glide, tilt=False) * 7; t = np.arange(len(y)) / SR
    if trem: y = y * (1 - trem * np.clip((t - .05) / .1, 0, 1) * (.5 + .5 * np.sin(TAU * rate * t + phase)))
    return filt(y, "peak", 2400, .8, 3.) * v


def chop(ms, d=.07, v=1., idx=0, up=False, bank="hof_st", strum=.006):
    """a muted funk chord, one string after the other"""
    n = int((d + .10) * SR); y = np.zeros(n)
    for i, m in enumerate(ms[::-1] if up else ms): _put(y, S.play(bank, m, d, 1., idx + i, .05, tilt=False) * 7, int(i * strum * SR))
    return y / len(ms) ** .5 * v


# ------------------------------------------------------------------------------------------------ the whistler
def whistle(seg, seed=0, vib=.40, rate=6.1, port=.045, air=.08, h2=.010, nbw=60, hiss=.030, scoop=1.3):
    """a man whistling: almost a sine, a little breath around the note, slides between notes, vibrato that arrives late. seg = [(t, dur, midi, vel, flags)] -> (wave, t0)"""
    t0 = seg[0][0]; T = seg[-1][0] + seg[-1][1] - t0 + .14; n = int(T * SR); t = np.arange(n) / SR; p = np.full(n, float(seg[0][2])); a_ = np.zeros(n); w = np.zeros(n); r = rng("wh", seed); p += -scoop * np.exp(-t / .022)
    for i, (a, d, m, v, fl) in enumerate(seg):
        a -= t0; b = a + d
        if i: m0 = seg[i - 1][2]; s = np.clip((t - (a - .012)) / port, 0, 1); p += (m - m0) * s * s * (3 - 2 * s)
        if "f" in fl: p -= 2.5 * np.clip((t - (b - .14)) / .2, 0, 1) ** 1.5 * (t < b + .1)
        e = np.clip((t - a) / .020, 0, 1) * np.clip((b + .015 - t) / .040, 0, 1); a_ = np.maximum(a_, v * e * (.86 + .14 * np.sin(np.pi * np.clip((t - a) / d, 0, 1)))); w = np.maximum(w, np.clip((t - a - .16) / .2, 0, 1) * (t < b))
    p += vib * lp(w, 12, 1) * np.sin(TAU * rate * t + 1.) + .05 * lp(r.standard_normal(n), 6, 1) * 40; ph = TAU * np.cumsum(hz(p)) / SR; nb = lp(r.standard_normal(n), nbw, 2) * 16 * (130 / nbw) ** .5; nc = lp(r.standard_normal(n), nbw, 2) * 16 * (130 / nbw) ** .5
    y = np.sin(ph + h2 * np.sin(ph)) + h2 * np.sin(2 * ph + .5) + h2 / 3 * np.sin(3 * ph) + air * (nb * np.sin(ph) + nc * np.cos(ph)) + hiss * bp(r.standard_normal(n), 1800, 6500); return fade(y * lp(a_, 45, 1) * .5, .002, .03), t0


# ------------------------------------------------------------------------------------------------ strings
def fiddles(D, bus, b, st, l, ms, v=1., long=True, g=1., bend=None, att=.03):
    """a disco string section: sustained players, their short bows on the attack, the leader on top. The strokes ring out by themselves"""
    t, d = D.t(b, st), D.d(b, st, l); r = max(d, .13)
    for i, m in enumerate(ms):
        k = D.k("fd"); w = 1 / len(ms) ** .5 * v * g
        for p, z in ((-.6, 0), (.55, 2.6)):
            if long: D.add(bus, S.play("vn_su" if m >= 57 else "va_su", m, r, 1., k, .13, bend, .08, att, zone=z, tilt=False) * 7, t - .01 + abs(D.hum(.004)), .55 * w, p)
            if m <= 87: D.add(bus, S.play("kc_st", m, .26, 1., 2 * k + (p > 0), .12, zone=(-3 if p > 0 else 0), tilt=False) * 7, t - .008, (.30 if long else .5) * w, -p * .7)
            if m >= 55: D.add(bus, S.play("vn_sp", m, .24, 1., 2 * k + (p > 0), .12, zone=z, tilt=False) * 7, t - .012 + abs(D.hum(.003)), (.45 if long else .7) * w, p)
        if m >= 55 and long: D.add(bus, S.play("violin", m, r, 1., k, .13, bend, .05, att, tilt=False) * 7, t - .01, .42 * w, (-.15, .2)[i % 2])
        if m >= 55 and not long: D.add(bus, S.play("vsolo_sp", m, .22, 1., k, .12, tilt=False) * 7, t - .012, .4 * w, 0.)


def run(D, bus, b, st, ms, step=.5, v=1.):
    for i, m in enumerate(ms):
        t = D.t(b, st + i * step); d = D.d(b, st, step) * (1. if i < len(ms) - 1 else 2.5); u = v * (.72 + .28 * i / len(ms))
        for bk, g, p, z in (("vn_sp", .7, -.6, 0), ("vn_sp", .7, .55, 2.6), ("vsolo_sp", .5, 0., 0), ("violin", .5, .1, 0)): D.add(bus, S.play(bk, m, d, 1., i, .05, zone=z, tilt=False) * 7, t - .010, g * u, p)


# ------------------------------------------------------------------------------------------------ brass
def blow(D, bus, b, st, l, ms, banks, v=1., scoop=.5, fall=0., width=.45, g=1., att=0., key=None, vibr=False):
    """one player per note; short notes are real short notes, long ones real long ones"""
    d = D.d(b, st, l)
    for i, m in enumerate(ms):
        bk = banks[i % len(banks)]
        if bk in ("tpt", "tbn") and d > .24: D.add(bus, horn({"tpt": "tpt_s" if vibr else "tpt_f", "tbn": "tbn_s"}[bk], m, d, v, D.k(bk + "s"), scoop, fall, att), D.t(b, st) + abs(D.hum(.003)), .8 * g / len(ms) ** .5, width * (2 * i / max(len(ms) - 1, 1) - 1))
        D.add(bus, horn(bk, m, min(d, .34), v, D.k(bk), scoop, fall if d <= .24 else 0., att), D.t(b, st) + abs(D.hum(.003)), g / len(ms) ** .5 * (1. if d <= .24 else .65), width * (2 * i / max(len(ms) - 1, 1) - 1))
    if key: D.note(key, b, st, l, ms[-1], v)


def tenor(D, bus, b, st, l, m, v=1., g=1., p=0., fall=0., scoop=.5):
    """a real tenor saxophone in its own register: recorded staccato for the short notes, vibrato for the held ones (an alto pushed high was heard as a car horn)"""
    d = D.d(b, st, l); D.add(bus, horn("ts_v" if d > .2 else "ts_st", m, d, v, D.k("ten"), scoop, fall, 0, 0.), D.t(b, st) - .006, g, p)


# ------------------------------------------------------------------------------------------------ analogue synths (Surge XT)
_C = dict(a_filter_configuration="Serial 1", a_osc_2_type="Classic", a_osc_2_mute=False)
LEAD = {**_C, **dict(a_play_mode="Mono (Fingered Portamento)", a_portamento=38, a_osc_1_shape=0, a_osc_1_unison_voices="2 voices", a_osc_1_unison_detune=9, a_osc_2_shape=-100, a_osc_2_width_1=36, a_osc_2_volume=-3, a_osc_3_type="Classic", a_osc_3_mute=False, a_osc_3_octave=-1., a_osc_3_shape=0, a_osc_3_volume=-9, a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=1050, a_filter_1_resonance=20, a_filter_1_feg_mod_amount=22,
            a_filter_eg_attack=6, a_filter_eg_decay=420, a_filter_eg_sustain=45, a_filter_eg_release=160, a_waveshaper_type="Soft", a_waveshaper_drive=4, a_amp_eg_attack=5, a_amp_eg_decay=500, a_amp_eg_sustain=82, a_amp_eg_release=110, a_velocity_vca_gain=-8)}
POLY = {**_C, **dict(a_play_mode="Poly", a_osc_1_shape=0, a_osc_1_unison_voices="3 voices", a_osc_1_unison_detune=13, a_osc_2_shape=0, a_osc_2_unison_voices="2 voices", a_osc_2_unison_detune=20, a_osc_2_volume=-3, a_filter_1_type="LP OB-Xd 24 dB", a_filter_1_cutoff=520, a_filter_1_resonance=14, a_filter_1_feg_mod_amount=40, a_filter_eg_attack=9, a_filter_eg_decay=240, a_filter_eg_sustain=34, a_filter_eg_release=140,
            a_amp_eg_attack=3, a_amp_eg_decay=350, a_amp_eg_sustain=72, a_amp_eg_release=90, a_velocity_vca_gain=-8)}
JUNO = {**_C, **dict(a_play_mode="Poly", a_osc_1_shape=0, a_osc_1_unison_voices="2 voices", a_osc_1_unison_detune=10, a_osc_2_shape=-100, a_osc_2_width_1=42, a_osc_2_octave=-1., a_osc_2_volume=-6, a_filter_1_type="LP 12 dB", a_filter_1_cutoff=1350, a_filter_1_resonance=6, a_filter_1_feg_mod_amount=8, a_filter_eg_attack=60, a_filter_eg_decay=700, a_filter_eg_sustain=50, a_amp_eg_attack=28, a_amp_eg_decay=600, a_amp_eg_sustain=85, a_amp_eg_release=240, a_velocity_vca_gain=-10)}
ARP = {**_C, **dict(a_play_mode="Poly", a_osc_1_shape=0, a_osc_2_shape=-100, a_osc_2_width_1=28, a_osc_2_volume=-4, a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=420, a_filter_1_resonance=30, a_filter_1_feg_mod_amount=38, a_filter_eg_attack=0, a_filter_eg_decay=85, a_filter_eg_sustain=0, a_filter_eg_release=60, a_amp_eg_attack=1, a_amp_eg_decay=170, a_amp_eg_sustain=0, a_amp_eg_release=70, a_velocity_vca_gain=-12)}
MOOG = {**_C, **dict(a_play_mode="Mono", a_portamento=14, a_osc_1_shape=0, a_osc_1_retrigger=True, a_osc_2_shape=-100, a_osc_2_width_1=45, a_osc_2_volume=-3, a_osc_2_retrigger=True, a_filter_1_type="LP Vintage Ladder", a_filter_1_cutoff=230, a_filter_1_resonance=26, a_filter_1_feg_mod_amount=44, a_filter_eg_attack=0, a_filter_eg_decay=130, a_filter_eg_sustain=14, a_filter_eg_release=50, a_waveshaper_type="Medium", a_waveshaper_drive=5, a_amp_eg_attack=1, a_amp_eg_decay=350,
            a_amp_eg_sustain=66, a_amp_eg_release=22, a_velocity_vca_gain=-8)}


def swoop(L, amt=2., tm=.09, vib=.22, rate=5.4, late=.22):
    """pitch wheel of the lead: 'u' notes are bent up into, long notes get a vibrato that arrives late. L = [(t, dur, midi, vel, flags)]"""
    b = [(0., 0.)]
    for t, d, m, v, fl in L:
        T = np.arange(0, d, .006); w = vib * np.clip((T - late) / .2, 0, 1) * np.sin(TAU * rate * (T - late)) * (d > .35)
        if "u" in fl: w = w - amt * (1 - np.clip(T / tm, 0, 1)) ** 1.6
        if "f" in fl: w = w - 3 * np.clip((T - .6 * d) / (.4 * d), 0, 1) ** 1.6
        b += [(t - .001, 0.)] + [(t + float(u), float(x)) for u, x in zip(T, w)] + [(t + d, float(w[-1])), (t + d + .003, 0.)]
    return sorted(b, key=lambda z: z[0])


def keys(D, name, patch, bus, L, g=1., p=0., ch=None, **k):
    """L = [(t, dur, midi, vel)] played by one synth"""
    y = surge.perform(name, patch, sorted(L), D.length, **k); y = chorus(y, *ch) if ch else y; D.add(bus, y, 0., g, p)


# ------------------------------------------------------------------------------------------------ noise
def swell(d, seed=0, lo=900, hi=9000, curve=3.):
    r = rng("swell", seed); n = int(d * SR); a = bp(r.standard_normal((n, 2)), lo, hi); return fade(a / np.abs(a).max() * (np.linspace(0, 1, n) ** curve)[:, None], .002, .004)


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


def thump(D, bar, sts, gain=1., **k):
    """the kick of the songs: circuit body + recorded beater; k goes to studio.kick"""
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


def mixdown(D, T, FX, intro=None, ibars=2, rides=None, igain=0.):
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
        for (k, g) in [(None, (intro or {}).get(b, 0.) + igain)]: i = int(D.t(ibars) * SR) - 240; r = np.full(n, 1.); r[:i] = db(g); r[i:i + 240] = np.linspace(db(g), 1, 240); y = y * r[:, None]
        if rides and b in rides:
            r = np.zeros(n); q = rides[b]
            for j, (br, g) in enumerate(q): a = max(int(D.t(br) * SR) - 120, 0); r[a:] = g
            y = y * db(np.convolve(np.pad(r, 240, "edge"), np.ones(240) / 240, "same")[240:-240])[:, None]
        if f.get("pump"): y = y * pm(f["pump"], f.get("hold", .03), f.get("rel", .15))
        if f.get("duck"): y = y * duck(pre[f["duck"][0]], f["duck"][1])
        rm += y * f.get("room", 0); pl += y * f.get("plate", 0); ec += y * f.get("echo", 0); out[b] = y
    d = D.beat * D.__dict__.get("echo", .75); out["space"] = verb(rm, .42, .004, 1.1, 5, .30) + verb(pl, D.__dict__.get("t60", 1.3), .016, .9, 9, None, 320, 7500) * pm(.45) + pingpong(ec, d, .32, 3600, 400) * pm(.35); return out


def song_marks(D, M):
    for b, st, w, k in M: D.mark(b, st, w, k)
