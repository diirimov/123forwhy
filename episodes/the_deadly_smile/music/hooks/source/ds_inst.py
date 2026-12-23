"""THE DEADLY SMILE: the disco band. Everything recognisable is a real recording (CC0); synthesis only carries the club low end
(kick tail, sub under the Jazz Bass). Mono unless noted. Deterministic."""
import numpy as np
from dsp import SR, filt
from synthcore import osc_saw, osc_pulse, ladder
import ds_samp as S
from ds_samp import play, drum, flt, rng, tame, put, loud
from dd_inst import claps, crowd, boom, backwards, men, guitar, chika, hz, _env      # shared, unchanged

TAU = 2 * np.pi


def _bend(midi, glide, t=.05): return [(0, glide - midi), (t, 0)] if glide is not None else None


def _st(l, r): n = max(len(l), len(r)); return np.stack([np.pad(l, (0, n - len(l))), np.pad(r, (0, n - len(r)))], 1)


# ------------------------------------------------------------------------------------------------- strings
def violins(midi, dur, vel=.9, idx=0, glide=None, glide_t=.07, pull=0., short=False, trem=False, bright=0., bend=None, **k):
    """a violin section. The bow bites (spiccato take), then the vibrato body carries on. Left and right halves of the section are
    different players (neighbouring recordings), so it is wide without chorus. glide = portamento from that note.
    pull = the held note is dragged up by that many semitones, slowly, like the corner of a mouth"""
    out = []; d = max(dur, .09)
    for side in (0, 1):
        z = (0., 2.1)[side]; b = bend or _bend(midi, glide, glide_t) or [(0, 0.)]
        if pull: b = b + [(max(glide_t + .01, d * .30), 0.), (d, pull)]
        n = int((d + .16) * SR); y = np.zeros(n)
        if trem: put(y, play("vn_tr", midi, d, 1., idx + side, rel=.12, zone=z, bend=b, start=.30, att=.03, tilt=False))
        else:
            put(y, play("vn_sp", midi, min(d, .28), 1., idx * 2 + side, rel=.07, zone=z, bend=b, tilt=False), 0, 1. if short else .85)
            if not short and d > .13: put(y, play("vn_sus", midi, d, 1., idx + side, rel=.12, zone=z, bend=b, start=.38 + .11 * side, att=.045, tilt=False), 0, .80)
        out.append(y)
    y = _st(*out) * .75
    if bright: y = filt(y, "highshelf", 3200, .7, 4. * bright)
    return flt(y, 170, 9500, 1) * vel


def low_strings(midi, dur, vel=.9, idx=0, glide=None, glide_t=.10, short=True, pull=0., **k):
    """violas and celli, bowed short or leaning"""
    d = max(dur, .10); b = _bend(midi, glide, glide_t) or [(0, 0.)]; b = b + [(max(glide_t + .01, d * .30), 0.), (d, pull)] if pull else b; y = np.zeros(int((d + .14) * SR)); a = "vc" if midi < 62 else "va"
    put(y, play(a + "_sp", midi, min(d, .3), 1., idx, rel=.07, bend=b, tilt=False))
    if not short: put(y, play(a + "_sus", midi, d, 1., idx, rel=.11, bend=b, start=.35, att=.05, tilt=False), 0, .85)
    return flt(y, 95) * vel


def fiddle(midi, dur, vel=.9, idx=0, glide=None, glide_t=.05, fall=0., **k):
    """one player, close"""
    d = max(dur, .08); b = _bend(midi, glide, glide_t); y = np.zeros(int((d + .12) * SR)); put(y, play("sv_sp", midi, min(d, .2), 1., idx, rel=.05, bend=b, tilt=False), 0, .9)
    if d > .14: put(y, play("sv_sus", midi, d, 1., idx, rel=.08, bend=b, fall=fall, start=.12, att=.04, tilt=False), 0, .8)
    return flt(y, 190, 9000, 1) * vel


# ------------------------------------------------------------------------------------------------- keys and plucked
def harpsi(midi, dur, vel=.9, idx=0, pull=0., glide=None, body=.3, **k):
    """two harpsichords (French + Italian) as one, with a round tone under the pluck so it sings on a phone"""
    d = max(dur, .10); b = [(0, 0.), (d * .3, 0.), (d, pull)] if pull else None; y = play("hpsi", midi, d, 1., idx, rel=.05, bend=b, tilt=False); z = play("hpsi_i", midi + .04, d, 1., idx, rel=.05, bend=b, tilt=False); y = .7 * y + .5 * z
    n = len(y); t = np.arange(n) / SR; p = np.full(n, float(midi)) + (np.interp(t, [q[0] for q in b], [q[1] for q in b]) if b else 0); y = y + body * .11 * np.sin(TAU * np.cumsum(hz(p)) / SR) * np.exp(-t / .28) * _env(n, d, .004, .05); return flt(y, 180, 8500, 1) * vel


def clav(midis, dur, vel=.9, idx=0, wah=1., **k):
    """clavinet chop through an envelope filter ('wah')"""
    ms = list(midis) if np.iterable(midis) else [midis]; d = max(dur, .05); y = np.zeros(int((d + .05) * SR))
    for i, m in enumerate(ms): put(y, play("clav", m, d, 1., idx + i, rel=.025, tilt=False), int(i * .0015 * SR))
    t = np.arange(len(y)) / SR; fc = 700 + 2600 * wah * vel * np.exp(-t / .07) * np.minimum(t / .008, 1); w = ladder(y * 3, fc, .38, 1.) / 3 * 1.6; return flt(.45 * y + w, 170, 7500, 1) / len(ms) ** .5 * vel


def rhodes(midis, dur, vel=.9, idx=0, **k):
    ms = list(midis) if np.iterable(midis) else [midis]; y = np.zeros(int((dur + .2) * SR))
    for i, m in enumerate(ms): put(y, play("rhodes", m, dur, 1., idx, rel=.12, tilt=False), int(i * .003 * SR))
    y = np.tanh(y * 3) / 3; return flt(y, 150, 6500, 1) / len(ms) ** .5 * vel


def mandolin(midi, dur, vel=.9, idx=0, trem=0., glide=None, **k):
    """double courses: two steel strings a few cents apart plus a strumstick; trem = strokes per second on held notes"""
    d = max(dur, .08); y = np.zeros(int((d + .10) * SR)); gap = 1 / trem if trem else 9.; t0 = 0.; j = 0
    while t0 < d - .02:
        L = min(gap, d - t0) if trem else d; g = 1. if j == 0 else (.62 if j % 2 else .74); r = rng("mand", midi, idx, j); a = play("gtr", midi - 12 if midi > 86 else midi, max(L, .06), 1., idx + j, rel=.045, tilt=False); b = play("gtr", midi + .07, max(L, .06), 1., idx + j + 1, rel=.045, zone=1.5, tilt=False); c = play("stick", midi + .02, max(L, .06), 1., idx + j, rel=.045, tilt=False)
        o = int((t0 + float(r.uniform(-.002, .002)) * (j > 0)) * SR); [put(y, x, o, g * w) for x, w in ((a, .6), (b, .5), (c, .55))]; t0 += gap; j += 1
    y = filt(y, "peak", 2600, .8, 3.); return flt(y, 200, 9000, 1) * vel


# ------------------------------------------------------------------------------------------------- reeds and brass
def sax(midi, dur, vel=.9, idx=0, scoop=0., scoop_t=.09, fall=0., glide=None, glide_t=.05, growl=0., **k):
    """tenor saxophone: tongued attack into the open tone. scoop = lips start that many semitones low"""
    d = max(dur, .07); b = _bend(midi, glide, glide_t); y = np.zeros(int((d + .11) * SR)); a = dict(scoop=scoop, scoop_t=scoop_t, bend=b, tilt=False)
    if glide is None: put(y, play("sax_st", midi, min(d, .16), 1., idx, rel=.05, **a), 0, .9)
    if d > .12: put(y, play("sax_vb" if d > .34 else "sax_nv", midi, d, 1., idx, rel=.07, start=.10, att=.03 if glide is None else .01, fall=fall, **a), 0, .9)
    if growl: t = np.arange(len(y)) / SR; y = y * (1 + .35 * growl * np.sin(TAU * 31 * t)); y = np.tanh(y * 6 * growl) / (6 * growl)
    y = filt(filt(y, "peak", 1400, .8, 2.5), "peak", 300, .9, -2.); return flt(y, 150, 8500, 1) * vel


def reeds(midi, dur, vel=.9, idx=0, glide=None, fall=0., bend=None, **k):
    """the launeddas idea (Sardinian triple pipe) on real reeds: oboe and clarinet locked in unison"""
    d = max(dur, .07); y = np.zeros(int((d + .10) * SR)); b = bend or _bend(midi, glide, .035)
    for nm, g, dt in (("ob", .75, .03), ("cl", .70, -.03)):
        if glide is None: put(y, play(nm + "_st", midi + dt, min(d, .15), 1., idx, rel=.045, bend=b, tilt=False), 0, g)
        if d > .13: put(y, play(nm + "_sus", midi + dt, d, 1., idx, rel=.06, bend=b, start=.18, att=.03 if glide is None else .008, fall=fall, tilt=False), 0, g)
    return flt(filt(y, "peak", 3000, 1., -2.), 190, 8500, 1) * vel


def bassoon(midi, dur, vel=.9, idx=0, **k):
    """dry chuckle: bassoon and cello string together"""
    d = max(dur, .07); y = play("bn_st", midi, d, 1., idx, rel=.05, tilt=False); y = filt(y, "peak", 700, .8, 3.); z = play("vc_sp", midi, min(d, .12), 1., idx, rel=.05, tilt=False); n = max(len(y), len(z)); return flt(np.pad(y, (0, n - len(y))) + .55 * np.pad(z, (0, n - len(z))), 90, 7000, 1) * vel


def brass(midis, dur, vel=.9, idx=0, fall=0., **k):
    """trumpets, tenor sax and trombone, tight. stereo"""
    ms = list(midis); n = int((dur + .14) * SR); out = np.zeros((n, 2))
    for i, m in enumerate(ms):
        src = ("tb_st", "tb_sus") if m < 60 else (("sax_st", "sax_nv") if i % 3 == 1 and m < 74 else ("tp_st", "tp_sus")); y = np.zeros(n); put(y, play(src[0], m, min(dur, .2), 1., idx + i, rel=.06, tilt=False))
        if dur > .15: put(y, play(src[1], m, dur, 1., idx + i, rel=.09, start=.12, att=.03, fall=fall, tilt=False), 0, .8)
        p = (-.45, .1, .5, -.15, .3)[i % 5]; th = (p + 1) * np.pi / 4; o = int((i * 2.3 % 5) * .001 * SR); y = np.concatenate([np.zeros(o), y])[:n]; out[:, 0] += y * np.cos(th); out[:, 1] += y * np.sin(th)
    return flt(out, 160, 8500, 1) / len(ms) ** .5 * vel


def hum(midis, dur, vel=.9, idx=0, n=6, **k):
    """the ward: men humming with the jaw locked shut. Real singer, many notes of his own, mouth closed"""
    y = men(midis, dur, 1., idx, n=n, vowel="ah", scoop=.35, detune=.07); y = np.stack([filt(filt(filt(y[:, c], "peak", 250, .8, 4.), "peak", 1050, 1.6, 5.), "highshelf", 1500, .7, -16.) for c in (0, 1)], 1); return y * vel


# ------------------------------------------------------------------------------------------------- low end
def kick(vel=1., tail=52., bloom=.17, click=.22, real=.62, sweep=120., length=.38, drive=1.5):
    """disco kick: a real felt beater on a real 1960s-size drum, over a tuned tail that blooms"""
    n = int(length * SR); t = np.arange(n) / SR; f = tail + sweep * np.exp(-t / .024) + 60 * np.exp(-t / .004); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / bloom) * np.minimum(t / .0012, 1); y *= np.where(t > length - .06, np.exp(-(t - (length - .06)) / .015), 1); y = np.tanh(drive * y) / 1.1
    k = flt(drum("k_real", .99, idx=0), 85, 6000)[:n]; put(y, tame(k, .35), 0, real); b = drum("beater", 1., idx=0)[:n]; y[:len(b)] += click * flt(b, 900, 7000) * np.exp(-np.arange(len(b)) / (.010 * SR)); return y * vel * .8


def jazz_bass(midi, dur, vel=1., idx=0, glide=None, stac=False, cut=1., sub=1., drive=1., synth=0., ph0=0., **k):
    """a real Jazz Bass through a warm amp on a clean sine floor. Notes above C2 keep an octave-down sub so the floor never
    drops out between kicks. synth = adds a 1978 sequencer bass on the same notes. ph0 = phase of the sine floor, so that it adds to the kick's tail
    instead of cancelling it when both sit on the same note"""
    n = int((dur + .02) * SR); t = np.arange(n) / SR; b = _bend(midi, glide, .045); y = np.zeros(n); x = play("jb_st" if stac else "jb", midi, dur, 1., idx, rel=.018, bend=b, tilt=False)[:n]; y[:len(x)] = x
    y = flt(y, 48, 1500 + 3200 * cut * vel, 1); y = np.tanh(y * 7 * drive) / (7 * drive) * 1.25
    p = np.full(n, float(midi)); p = p + (np.interp(t, [q[0] for q in b], [q[1] for q in b]) if b else 1.5 * np.exp(-t / .010)); ph = TAU * np.cumsum(hz(p)) / SR; s8 = .50 if midi >= 42 else 0.; s = (1 - .30 * (s8 > 0)) * np.sin(ph + ph0) + s8 * np.sin(ph / 2)
    if midi < 36: s = s + .30 * np.sin(2 * ph)
    s = np.tanh(1.2 * s) / 1.1; o = .48 * y + .135 * sub * s
    if synth: f = hz(p); a = .6 * osc_saw(f, .0) + .5 * osc_pulse(f * 1.003, np.full(n, .42), .2); o = o + .075 * synth * flt(ladder(a, np.clip(180 + 2300 * cut * vel * np.exp(-t / .055), 60, 9000), .42, 1.4), 90)
    return o * _env(n, dur, .0025, .014) * (.84 + .16 * np.exp(-t / .07)) * vel


_K = {}


def phase_to_kick(midi, offset, dur, **kk):
    """the start phase that makes a bass note's sine floor ADD to the kick tail still ringing under it (closed form: the angle of
    the tail's projection on sin/cos of the note). Without it two equal low notes can cancel by 6-12 dB right after the kick"""
    key = tuple(sorted(kk.items()))
    if key not in _K: _K[key] = filt(filt(kick(1., **kk), "lp", 130), "lp", 130)[::-1]; _K[key] = filt(filt(_K[key], "lp", 130), "lp", 130)[::-1]
    o = int(offset * SR); k = _K[key][o:o + int(dur * SR)]
    if len(k) < 960: return 0.
    t = np.arange(len(k)) / SR; ph = TAU * np.cumsum(hz(midi + 1.5 * np.exp(-t / .010))) / SR; return float(np.arctan2(np.sum(k * np.cos(ph)), np.sum(k * np.sin(ph))))


# ------------------------------------------------------------------------------------------------- drums made of drums
def snare(vel=1., idx=0):
    """close snare plus a little rimshot crack"""
    y = drum("sn_c", min(vel, .99), idx=idx, length=.22); put(y, drum("sn_rim", .9, idx=idx, length=.14), 0, .4); return tame(y, .32)


def syn_tom(vel=1., f0=300., f1=95., dec=.16, length=.34):
    n = int(length * SR); t = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-t / .055); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / dec) * np.minimum(t / .002, 1); k = int(.03 * SR); y[-k:] *= np.linspace(1, 0, k); return np.tanh(1.6 * y) * .2 * vel
