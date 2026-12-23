"""THE DANCING DEAD: instruments. Real recordings carry everything you recognise; synthesis is limited to the club low
end (kick, bass) and a quiet body under some plucks. Mono unless noted. Deterministic."""
import functools
import numpy as np
from dsp import SR, filt, svf_tv
from synthcore import osc_saw, osc_pulse, osc_tri, ladder
import dd_samp as S
from dd_samp import play, drum, flt, rng, tame, put, interp, loud, bank

TAU = 2 * np.pi
hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12)


def _env(n, dur, a=.003, r=.012):
    t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.where(t < dur, 1, np.cos(np.clip((t - dur) / r, 0, 1) * np.pi / 2) ** 2)


# ---------------------------------------------------------------------------------------------------- melody: wood
def marimba(midi, dur, vel=.9, idx=0, bright=0., dead=False, body=.22, **k):
    """rosewood bar, struck by one player: the velocity crossfades three recorded strengths; a soft round tone carries the note on"""
    r = rng("mar", midi, idx); m = midi + float(r.uniform(-.03, .03)); d = max(dur, .13); rel = .05 if dead else .12
    a = play("mar_l", m, d, 1., idx, rel=rel, tilt=False); b = play("mar_m", m, d, 1., idx, rel=rel, tilt=False); w = float(np.clip((vel - .55) / .5, 0, 1)); y = w * a + (1 - w) * b
    if body: n = len(y); t = np.arange(n) / SR; y = y + body * .12 * np.sin(TAU * hz(m) * t) * np.exp(-t / .22) * np.minimum(t / .006, 1) * _env(n, d, .004, rel)
    if bright: y = filt(y, "peak", 2700, .8, 3.5 * bright)
    if dead: y = y * np.exp(-np.arange(len(y)) / (.055 * SR))
    return y * vel


def balafon(midi, dur, vel=.9, idx=0, soft=False, **k):
    """gourd-resonated xylophone"""
    r = rng("bal", midi, idx); m = midi + float(r.uniform(-.03, .03)); w = float(np.clip((vel - .5) / .45, 0, 1)); d = max(dur, .12)
    y = play("bal_s", m, d, 1., idx, rel=.08, tilt=False) if soft else w * play("bal_h", m, d, 1., idx, rel=.08, tilt=False) + (1 - w) * play("bal_m", m, d, 1., idx, rel=.08, tilt=False)
    return flt(y, 150) * vel


# ---------------------------------------------------------------------------------------------------- melody: tines, strings
def kalimba(midi, dur, vel=.9, idx=0, bend=None, buzz=1., **k):
    """thumb piano: two real instruments (Tanzania, Kenya) plucked as one, plus a round body tone"""
    r = rng("kal", midi, idx); m = midi + float(r.uniform(-.025, .025)); d = max(dur, .2); y = play("kal_t", m, d, 1., idx, rel=.16, bend=bend, tilt=False)
    z = play("kal_k", m + .03, d, 1., idx, rel=.16, bend=bend, tilt=False) if midi <= 85 else y * 0
    n = len(y); t = np.arange(n) / SR; p = np.full(n, m) + (np.interp(t, [b[0] for b in bend], [b[1] for b in bend]) if bend else 0); b = np.sin(TAU * np.cumsum(hz(p)) / SR) * np.exp(-t / .30) * np.minimum(t / .004, 1) * _env(n, d, .004, .16)
    y = .75 * y + .55 * z[:n] + .055 * b
    if buzz < 1: y = flt(y, None, 2500 + 6000 * buzz, 1)
    return flt(y, 170) * vel


def guitar(midi, dur, vel=.9, idx=0, mute=0., bend=None, soft=False, **k):
    """steel-string guitar; mute 0..1 = the palm resting on the bridge (the highlife 'plink')"""
    d = max(dur, .1); y = play("gtr_p" if soft else "gtr", midi, d, 1., idx, rel=.06, bend=bend, tilt=False)
    if mute: n = len(y); t = np.arange(n) / SR; y = y * np.exp(-t / (.45 - .37 * mute)); y = .35 * y + .65 * flt(y, None, 5200 - 3000 * mute, 2)
    return flt(y, 140) * vel


def chika(midis, vel=.8, idx=0, up=False, length=.075):
    """the off-beat skank of highlife rhythm guitar: a short damped strum"""
    ms = list(midis)[::-1] if up else list(midis); y = np.zeros(int(.2 * SR))
    for i, m in enumerate(ms): put(y, guitar(m, length, 1., idx + i, mute=.72, soft=True), int(i * .0045 * SR), 1 - .07 * i)
    return y / len(ms) ** .5 * vel


def steel(midi, dur, vel=.9, idx=0, bend=None, **k): return flt(play("steel", midi, max(dur, .2), vel, idx, rel=.15, bend=bend, tilt=False), 200, 7500, 1)
def pizz(midi, dur, vel=.9, idx=0, **k): return flt(play("pizz" if midi >= 64 else "pizz_v", midi, max(dur, .16), 1., idx, rel=.08, tilt=False), 160) * vel
def mbira(midi, dur, vel=.9, idx=0, **k): return flt(play("mbira" if midi <= 85 else "kal_t", midi, max(dur, .2), 1., idx, rel=.14, tilt=False), 160, 7000, 1) * vel
def nyunga(midi, dur, vel=.9, idx=0, **k): return flt(play("nyunga", midi, max(dur, .2), 1., idx, rel=.14, tilt=False), 150, 7000, 1) * vel
def vibe(midi, dur, vel=.9, idx=0, hard=False, **k): return play("vibe_h" if hard else "vibe", midi, dur, 1., idx, rel=.14, tilt=False) * vel


def ghost(midi, dur, vel=.9, idx=0, glide=None, glide_t=.10, **k):
    """the thing in the corner of the room: a bowed vibraphone bar and a rubbed wine glass on the same note. No attack; it is
    simply there. glide: slides in from that note"""
    n = int((dur + .25) * SR); y = np.zeros(n); b = [(0, glide - midi), (glide_t, 0)] if glide is not None else None
    put(y, play("vibe_b", midi, dur, 1., idx, rel=.24, bend=b, start=.9, att=.06, tilt=False)); put(y, play("wglass", midi, dur, 1., idx, rel=.24, bend=b, start=1.2, att=.08, tilt=False), 0, .55)
    t = np.arange(n) / SR; return y * (1 + .10 * np.sin(TAU * 5.1 * t) * np.clip(t / .3, 0, 1)) * vel


def flute(midi, dur, vel=.9, idx=0, scoop=0., fall=0., slur=None, **k):
    """breathy flute: a tongued attack into the sustained tone; slur = glide from that note without a new attack"""
    r = rng("fl", midi, idx); n = int((dur + .07) * SR); y = np.zeros(n); t = np.arange(n) / SR; b = [(0, slur - midi), (.035, 0)] if slur is not None else None
    if slur is None: put(y, play("flute", midi, min(dur, .12), 1., idx, rel=.06, scoop=scoop, tilt=False), 0, .9)
    if dur > .14 or slur is not None: put(y, play("flute_s", midi, dur, 1., idx, rel=.06, scoop=scoop, bend=b, fall=fall, start=.5, att=.05 if slur is None else .012, tilt=False), 0, .8)
    e = np.abs(y); e = np.convolve(e, np.ones(960) / 960, "same"); nz = flt(r.standard_normal(n), 1400, 5200) * .10 * e; y = y + nz; y = filt(y, "highshelf", 4200, .7, -3.); return flt(y, 200, 7800) * vel


# ---------------------------------------------------------------------------------------------------- the men
def men(midis, dur, vel=.9, idx=0, n=5, spread=.011, width=.75, vowel="ah", fall=0., scoop=.25, detune=.09, drive=0.):
    """a line of men singing one short 'ah' together. Every voice is the real recorded singer on ANOTHER of his own notes,
    moved to the target by ordinary tape speed, so throat size changes with it: a different man each time (never the same
    take twice in a chord). -> stereo. vowel: 'ah' open, 'oh' rounder, 'mm' lips almost closed"""
    ms = list(midis) if np.iterable(midis) else [midis]; N = int((dur + .16) * SR); out = np.zeros((N, 2)); zones = [0., 1.6, -1.7, 3., -3.2, 2.3, -2.4, 4., .8, -.9]; q = 0
    for mi, m in enumerate(ms):
        for v in range(n):
            r = rng("men", m, idx, v, mi); z = zones[(v + mi) % len(zones)]
            hi = m > 58; short_, long_ = ("voc_hi", "voc_s_hi") if hi else ("voc", "voc_s")                      # above his range: his own top notes raised with the throat size kept
            if hi: z = [0., -.9, .9, 0., -1.2, .6][v % 6]
            elif m + z > 58: z = min(58 - m, 0) - .8 * (v % 3)
            if m + z < 37: z = 37 - m + .8 * (v % 3)
            long = dur > .22; d = min(dur * float(r.uniform(.85, 1.)), .26) if not long else dur * float(r.uniform(.9, 1.)); pt = m + (0 if v == 0 else float(np.clip(r.normal(0, detune), -.2, .2)))
            y = play(short_, pt, min(d, .24), 1., idx * 3 + v + mi, rel=.05, zone=z, scoop=scoop * float(r.uniform(.4, 1.6)), scoop_t=.07, fall=fall if not long else 0, tilt=False)
            if long: w = np.zeros(int((d + .08) * SR)); put(w, y); s = play(long_, pt, d, 1., idx + v, rel=.08, zone=z, start=.35 + .13 * v, att=.10, fall=fall, bend=[(0, 0), (d, float(r.uniform(-.05, .05)))], tilt=False); put(w, s, int(.035 * SR), .75); y = w
            y = y / (loud(y, 0, .2) + 1e-9) * .1; y = flt(y, 110); o = 0 if v == 0 and mi == 0 else int(abs(r.normal(.004, spread)) * SR); g = (1. if v == 0 else .72) * float(r.uniform(.85, 1.)); pn = 0. if (n == 1 and len(ms) == 1) else width * (((q * 7) % 11) / 5. - 1); q += 1
            th = (pn + 1) * np.pi / 4; k = min(len(y), N - o); out[o:o + k, 0] += g * np.cos(th) * y[:k]; out[o:o + k, 1] += g * np.sin(th) * y[:k]
    out /= (n * len(ms)) ** .5
    for c in (0, 1):
        x = out[:, c]
        if vowel == "oh": x = filt(filt(filt(x, "peak", 1150, 1.1, -8.), "peak", 480, 1.2, 4.), "highshelf", 2400, .7, -5.)
        elif vowel == "mm": x = flt(filt(x, "peak", 260, .9, 3.), None, 620, 2)
        elif vowel == "eh": x = filt(filt(x, "peak", 1000, 1.2, -5.), "peak", 1850, 1.4, 6.)
        if drive: x = np.tanh(x * 6 * drive) / (6 * drive)
        out[:, c] = x
    return out * vel


# ---------------------------------------------------------------------------------------------------- hands and skins
def talk(p0, p1, dur=.28, vel=1., idx=0, t0=.012, t1=.13, body=.30):
    """talking drum: one stick stroke while the arm squeezes the strings, so the pitch slides p0 -> p1 (midi notes). A real quinto
    skin bent in pitch, held up so the slide is heard, with a faint tone under it"""
    n = int(dur * SR); t = np.arange(n) / SR; u = np.clip((t - t0) / max(t1 - t0, 1e-3), 0, 1); p = p0 + (p1 - p0) * (u * u * (3 - 2 * u)); lay = S.takes("quinto"); x = lay[min(int(vel * 3), 2)][idx % 2]
    y = interp(x, 1 + np.cumsum(2 ** ((p - 57.2) / 12)) - 2 ** ((p[0] - 57.2) / 12)) * np.minimum(np.exp(t / .11), 2.6)
    s = np.sin(TAU * np.cumsum(hz(p)) / SR); s = s + .22 * np.sin(TAU * 1.51 * np.cumsum(hz(p)) / SR) * np.exp(-t / .05); y = y + body * .22 * s * np.exp(-t / .13) * np.minimum(t / .002, 1)
    c = drum("clave", .7, idx=idx, pitch=-15, length=.05); put(y, c, 0, .30); k = int(min(.05, dur / 3) * SR); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; return flt(tame(y, .40), 90, 6500) * vel


def claps(vel=1., idx=0, n=5, spread=.010, width=.55):
    """real pairs of hands: solo claps from three libraries, close together. stereo"""
    r = rng("clap", idx); out = np.zeros((int(.26 * SR), 2)); src = ["clapb", "clap1", "clapw", "clapb", "clapw", "clap1", "clapb", "clapw"]
    for k in range(n):
        x = drum(src[k % len(src)], .95, idx=idx * 3 + k * 5, pitch=float(r.uniform(-1.8, 1.4))); o = 0 if k == 0 else int(r.uniform(.001, spread) * SR); g = 1. if k == 0 else float(r.uniform(.5, .8)); pn = 0. if k == 0 else width * (2 * (k - .5) / max(n - 1, 1) - 1); th = (pn + 1) * np.pi / 4
        m = min(len(x), len(out) - o); out[o:o + m, 0] += g * np.cos(th) * x[:m]; out[o:o + m, 1] += g * np.sin(th) * x[:m]
    return np.stack([tame(out[:, c] / n ** .5, .30) for c in (0, 1)], 1) * vel


def crowd(kind, vel=1., idx=0, n=5, spread=.012, width=.8, pitch=0.):
    """n people doing the same body move (snap, stomp, chest, thigh). stereo"""
    r = rng("crowd", kind, idx); out = np.zeros((int(.4 * SR), 2))
    for k in range(n):
        x = drum(kind, .95, idx=idx * 5 + k * 3, pitch=pitch + float(r.uniform(-1.6, 1.6))); o = 0 if k == 0 else int(r.uniform(.001, spread) * SR); g = 1. if k == 0 else float(r.uniform(.5, .85)); pn = 0. if k == 0 else width * float(r.uniform(-1, 1)); th = (pn + 1) * np.pi / 4
        m = min(len(x), len(out) - o); out[o:o + m, 0] += g * np.cos(th) * x[:m]; out[o:o + m, 1] += g * np.sin(th) * x[:m]
    return np.stack([tame(out[:, c] / n ** .5, .38) for c in (0, 1)], 1) * vel


# ---------------------------------------------------------------------------------------------------- low end
def kick(vel=1., tail=49., bloom=.19, click=.22, knock=.20, sweep=128., length=.40, drive=1.5, skin=0.):
    """tuned club kick: fast sweep into the tail, a real drum beater on the front, optional real frame-drum skin"""
    n = int(length * SR); t = np.arange(n) / SR; f = tail + sweep * np.exp(-t / .026) + 60 * np.exp(-t / .004); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / bloom) * np.minimum(t / .0012, 1)
    y *= np.where(t > length - .06, np.exp(-(t - (length - .06)) / .015), 1); y = np.tanh(drive * y + knock * np.sin(TAU * 182 * t) * np.exp(-t / .012)) / 1.1; b = drum("beater", 1., idx=0)[:n]; y[:len(b)] += click * flt(b, 900, 7000) * np.exp(-np.arange(len(b)) / (.010 * SR))
    if skin: put(y, flt(drum("frame", .9, idx=0, length=.22), 90, 2400), 0, skin)
    return y * vel * .8


def _wood(midi, dur, idx, n, lo=130, hi=1300, dr=12):
    w = play("upright", midi, dur, 1., idx, rel=.016, tilt=False); w = np.tanh(flt(w, lo, hi) * dr) / dr; out = np.zeros(n); put(out, w); return out


def bass_log(midi, dur, vel=1., idx=0, glide=None, snap=6., cut=1., growl=1., **k):
    """V1: a hollow log somebody tuned. Sine with a quick downward knock, two woody overtones that die fast, a real hand drum
    and a real double-bass string on the front"""
    n = int((dur + .02) * SR); t = np.arange(n) / SR; p = np.full(n, float(midi)) + snap * np.exp(-t / .010)
    if glide is not None: p += (glide - midi) * np.exp(-t / .028)
    ph = TAU * np.cumsum(hz(p)) / SR; x = np.sin(ph) + (.62 * np.sin(2 * ph + .3) * np.exp(-t / .15) + .34 * np.sin(3 * ph) * np.exp(-t / .085) + .20 * np.sin(5 * ph) * np.exp(-t / .035)) * growl
    if midi < 40: x = x + .25 * np.sin(2 * ph) * growl                                       # a low root keeps its octave audible on a phone
    if midi >= 42: x = .72 * x + .42 * np.sin(ph / 2)
    x = np.tanh(1.5 * x) * .72; d = drum("bob_bass", .8, idx=idx, pitch=float(np.clip(midi + 12 - 51.5, -7, 6)), length=.12); put(x, flt(d, 110, 1800), 0, 2.3 * cut); x += 3.6 * _wood(midi, dur, idx, n)
    return x * _env(n, dur, .0025, .016) * (.80 + .20 * np.exp(-t / .07)) * vel * .17


def bass_boing(midi, dur, vel=1., idx=0, glide=None, snap=3., cut=1., growl=1., **k):
    """V2: rubber band and grin. A pulse through a filter that opens and shuts like a mouth ('yow'), sine floor, string thump"""
    n = int((dur + .02) * SR); t = np.arange(n) / SR; p = np.full(n, float(midi)) + snap * np.exp(-t / .012)
    if glide is not None: p += (glide - midi) * np.exp(-t / .024)
    f = hz(p); ph = TAU * np.cumsum(f) / SR; a = osc_pulse(f, np.full(n, .38), .12) * .55 + osc_saw(f * 1.003, .31) * .45; fc = 190 + 1900 * cut * np.exp(-t / .060) + 520 * growl * np.exp(-((t - .035) / .045) ** 2); y = ladder(a, np.clip(fc, 60, 9000), .42, 1.4)
    s8 = .42 if midi >= 43 else 0.; sub = (1 - .35 * (s8 > 0)) * np.sin(ph) + s8 * np.sin(ph / 2); x = .86 * sub + .95 * growl * flt(y, 95); x = np.tanh(1.15 * x) / 1.1 + 3.4 * _wood(midi, dur, idx, n); return x * _env(n, dur, .003, .013) * (.84 + .16 * np.exp(-t / .06)) * vel * .17


def bass_roll(midi, dur, vel=1., idx=0, glide=None, snap=2., cut=1., growl=1., **k):
    """V3: a dark rolling engine. Two saws a hair apart, driven, under a filter that the accents push open, on a clean sine"""
    n = int((dur + .016) * SR); t = np.arange(n) / SR; p = np.full(n, float(midi)) + snap * np.exp(-t / .010)
    if glide is not None: p += (glide - midi) * np.exp(-t / .022)
    f = hz(p); ph = TAU * np.cumsum(f) / SR; a = osc_saw(f, .0) * .55 + osc_saw(f * 1.004, .43) * .40 + osc_pulse(f * .5, np.full(n, .5), .2) * .25; fc = 160 + 1500 * cut * np.exp(-t / .050) + 260 * growl; y = ladder(a, np.clip(fc, 60, 9000), .30, 1.8); y = np.tanh(2.4 * y) / 1.9
    s8 = .45 if midi >= 43 else 0.; sub = (1 - .35 * (s8 > 0)) * np.sin(ph) + s8 * np.sin(ph / 2); x = .88 * sub + .80 * growl * flt(y, 100) + 2.6 * _wood(midi, dur, idx, n); return np.tanh(1.1 * x) / 1.1 * _env(n, dur, .0025, .010) * vel * .17


def boom(vel=1., f1=43., decay=.32, length=.9, drop=55.):
    n = int(length * SR); t = np.arange(n) / SR; f = f1 + drop * np.exp(-t / .05); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / decay) * np.minimum(t / .003, 1); k = int(.05 * SR); y[-k:] *= np.linspace(1, 0, k); return np.tanh(1.4 * y) / 1.2 * vel * .5


def backwards(y, length, curve=2.2):
    """any sound turned around so that it swells INTO the next downbeat"""
    from dsp import make_ir, convolve_st
    x = y if y.ndim == 2 else np.stack([y, y], 1); w = convolve_st(np.pad(x, ((0, int(1.2 * SR)), (0, 0))), make_ir(1.1, predelay=0., bright=.9, seed=77)); w = w[: int(length * SR)][::-1]; return w * (np.linspace(0, 1, len(w)) ** curve)[:, None]
