"""THE WEREWOLF MEDICINE: instruments. Real CC0 recordings carry everything you recognise (nylon guitar, strings, horns, chimes,
glockenspiel, claps, cajon, hats, shakers); synthesis is used for the club low end, the soft synths and the small props of the story
(music-box comb, wind-up key, news ticker). Mono unless noted. Deterministic: fixed phases, seeded noise."""
import numpy as np
from dsp import SR, filt, svf_tv
from synthcore import osc_saw, osc_pulse, osc_tri, ladder, chorus
import wm_samp as S
from wm_samp import play, drum, flt, rng, tame, put
from dd_inst import hz, _env, _wood, pizz, ghost, claps, crowd, kick, boom, backwards     # shared house instruments
from ss_inst import strings as syn_strings, strings_rip, guitar_chord, syndrum, dial_click

TAU = 2 * np.pi


def _bend(n, bend):
    t = np.arange(n) / SR; return np.interp(t, [b[0] for b in bend], [b[1] for b in bend]) if bend else np.zeros(n)


def _sine(m, n, bend=None, ph=0.): return np.sin(TAU * np.cumsum(hz(m + _bend(n, bend))) / SR + ph)


# ------------------------------------------------------------------------------------------------ the nursery
def musicbox(midi, dur, vel=.9, idx=0, bend=None, bright=1., ring=.42, **k):
    """a wind-up music box: a steel comb tooth (clamped-bar partials 1 : 6.27, the upper one gone in 40 ms) let go by a pin, in a small
    wooden box; a real glockenspiel bar and a real hand chime on the same note give it air and imperfection"""
    d = max(dur, .20); n = int((d + ring) * SR); t = np.arange(n) / SR; m = midi + float(rng("mb", midi).uniform(-.03, .03)); f = float(hz(m))
    y = _sine(m, n, bend) * np.exp(-t / .55) * .115 + _sine(m + 12, n, bend, .4) * np.exp(-t / .16) * .030
    if 6.27 * f < 9000: y += np.sin(TAU * 6.27 * f * t + 1.) * np.exp(-t / .035) * .022 * bright
    pin = flt(rng("pin", midi, idx).standard_normal(int(.004 * SR)), 2200, 6500) * np.hanning(int(.004 * SR)); put(y, pin, 0, .030 * bright); y *= np.minimum(t / .0012, 1)
    put(y, flt(play("glock", m, d, 1., idx, rel=ring, bend=bend, tilt=False), 500, 6500), 0, .30 * bright); put(y, play("chime", m, d, 1., idx, rel=ring, bend=bend, tilt=False), 0, .45)
    y = filt(filt(y, "peak", 620, 1.1, 2.), "peak", 3400, .9, -3.); return y * np.where(t < d + ring - .1, 1, np.clip((d + ring - t) / .1, 0, 1)) * vel


def toypiano(midi, dur, vel=.9, idx=0, bend=None, **k):
    """a child's toy piano: a plastic hammer on a steel rod. Real xylophone knock, FM-piano body an octave up, a short clank"""
    d = max(dur, .12); n = int((d + .16) * SR); y = np.zeros(n); t = np.arange(n) / SR
    put(y, play("xylo", midi, d, 1., idx, rel=.1, bend=bend, tilt=False), 0, .85); put(y, play("fmp", midi, d, 1., idx, rel=.14, bend=bend, tilt=False), 0, .5); f = float(hz(midi))
    y += (np.sin(TAU * 2.76 * f * t) * np.exp(-t / .07) * .03 if 2.76 * f < 8000 else 0) + _sine(midi, n, bend) * np.exp(-t / .22) * .04 * np.minimum(t / .002, 1); return flt(y, 260, 8000, 1) * vel


def softlead(midi, dur, vel=.9, idx=0, glide=None, bend=None, vib=.10, bright=1., **k):
    """V1's soft synth: a round triangle and a breath of narrow pulse under a gentle filter, late vibrato: somebody humming the
    tune along with the box"""
    n = int((dur + .16) * SR); t = np.arange(n) / SR; m = midi + _bend(n, bend) + vib * np.clip((t - .20) / .25, 0, 1) * np.sin(TAU * 5.1 * t)
    if glide is not None: m = m + (glide - midi) * np.exp(-t / .018)
    f = hz(m); y = .75 * osc_tri(f, .25) + .30 * osc_pulse(f, np.full(n, .30), .1) + .16 * osc_saw(f * 2 ** (6 / 1200), .4); y = ladder(y, 700 + 1500 * bright * (.5 + .5 * np.exp(-t / .16)), .12, 1.1)
    return y * np.minimum(t / .008, 1) * np.where(t < dur, .82 + .18 * np.exp(-t / .12), .82 * np.exp(-(t - dur) / .045)) * np.clip((dur + .155 - t) / .02, 0, 1) * vel * .22


def _even(fn):
    """every key of the instrument speaks equally loud: measured once per pitch on a plain 0.3 s note"""
    memo = {}
    def g(midi, dur, vel=.9, idx=0, **k):
        q = round(float(midi), 1)
        if q not in memo: memo[q] = .09 / (S.loud(fn(q, .30, 1., 0), 0, .22) + 1e-9)
        return fn(midi, dur, vel, idx, **k) * memo[q]
    g.__name__ = fn.__name__; g.__doc__ = fn.__doc__; return g


def windkey(dur, vel=1., idx=0, teeth=7):
    """the key of the music box: a small brass ratchet, slowing down as the spring gets tight. Soft clicks, no scrape"""
    n = int((dur + .06) * SR); y = np.zeros(n); u = np.linspace(0, 1, teeth); T = dur * (u ** .82)
    for j, a in enumerate(T): c = dial_click(.55 + .45 * j / teeth, idx=idx * 31 + j, tone=1.05 + .05 * j); put(y, c, int(a * SR))
    return flt(y, 500, 6500, 1) * vel * .25


def rattle(vel=1., idx=0, tone=1.):
    """a baby's rattle: real egg-shaker beads in a hollow plastic ball (two short resonances)"""
    x = drum("egg", 1., idx=idx, pitch=2.0); y = flt(x, 2000, 9500); r = filt(filt(x, "peak", 1750 * tone, 9., 16.), "peak", 2950 * tone, 9., 12.); return tame(.7 * y + .30 * flt(r, 1200, 4500), .35) * vel


def pillbottle(vel=1., idx=0):
    """tablets in a plastic bottle: beads with a duller, hollow body and a click of the cap"""
    x = drum("shk_hi", 1., idx=idx, pitch=-3.0); r = filt(filt(x, "peak", 1050, 7., 17.), "peak", 2150, 7., 13.); y = .55 * flt(x, 1800, 8500) + .42 * flt(r, 700, 3800); put(y, dial_click(.25, idx=idx % 9, tone=.8), 0, .20); return tame(y, .35) * vel


# ------------------------------------------------------------------------------------------------ the newsroom
def ticker(vel=1., idx=0):
    """a teletype hammer: one dry key stroke"""
    return flt(dial_click(1., idx=idx % 11, tone=.9 + .12 * (idx % 3)), 700, 6500, 1) * vel * .25


def spic(midi, dur, vel=.9, idx=0, **k):
    """a string section attacking together, short and tense: real violins and violas (cellos below G3)"""
    d = max(dur, .10); n = int((d + .14) * SR); y = np.zeros(n)
    if midi >= 60: put(y, play("vn_sp", midi, d, 1., idx, rel=.10, tilt=False), 0, 1.); put(y, play("va_sp", midi, d, 1., idx + 1, rel=.10, tilt=False, zone=-1.5), 48 * 5, .6)
    else: put(y, play("va_sp" if midi >= 53 else "vc_spic", midi, d, 1., idx, rel=.10, tilt=False), 0, 1.); put(y, play("vc_spic", midi, d, 1., idx + 1, rel=.10, tilt=False), 48 * 5, .7)
    return flt(y, 170) * vel


def disco_str(midis, dur, vel=.9, idx=0, stab=False, glide=None, attack=.035, trem=False, **k):
    """the disco string section: the real violins (sustained or tremolo) with a synthetic ensemble behind them for sheen and unity"""
    ms = list(midis) if np.iterable(midis) else [midis]; n = int((dur + .40) * SR); y = np.zeros(n); real = "vn_tr" if trem else "vn_su"
    for i, m in enumerate(ms): put(y, play(real, m, dur, 1., idx + i, rel=.20, bend=[(0, glide - m), (.09, 0)] if glide is not None else None, start=.22, att=attack, tilt=False), 0, .8 / len(ms) ** .5)
    s = syn_strings(ms, dur, 1., attack=attack, release=.20, stab=stab, players=4, seed=int(sum(ms)) + idx, glide_from=glide, bright=.9); put(y, s, 0, .10); return flt(y, 180, 9000) * vel


def anlg(midi, dur, vel=.9, idx=0, glide=None, bright=1., bend=None, **k):
    """V2's nervous analog voice: hollow pulse and saw, a filter that snaps shut, very short glide"""
    n = int((dur + .08) * SR); t = np.arange(n) / SR; p = midi + _bend(n, bend) + (0 if glide is None else (glide - midi) * np.exp(-t / .014)); f = hz(p); y = .55 * osc_pulse(f, .32 + .06 * np.sin(TAU * .9 * t), .2) + .45 * osc_saw(f * 2 ** (5 / 1200), .6)
    y = ladder(y, 520 + 2700 * bright * np.exp(-t / .085) + 600 * bright, .28, 1.4); return y * np.minimum(t / .002, 1) * np.where(t < dur, .62 + .38 * np.exp(-t / .09), .62 * np.exp(-(t - dur) / .02)) * np.clip((dur + .078 - t) / .01, 0, 1) * vel * .20


def arp(midi, dur, vel=.9, idx=0, bright=1., **k):
    """a small glassy pulse for the worried 16ths"""
    n = int((dur + .10) * SR); t = np.arange(n) / SR; f = np.full(n, float(hz(midi))); y = .6 * osc_pulse(f, np.full(n, .25), .1) + .5 * osc_tri(f, .3); y = ladder(y, 420 + 3600 * bright * np.exp(-t / .040), .22, 1.1)
    return y * np.minimum(t / .0012, 1) * np.exp(-t / .10) * np.clip((dur + .095 - t) / .02, 0, 1) * vel * .22


def horns(midis, dur, vel=.9, idx=0, fall=0., **k):
    """a disco horn section: real trumpets on top, trombone underneath, one short breath together. stereo"""
    ms = sorted(midis); n = int((dur + .14) * SR); out = np.zeros((n, 2))
    for i, m in enumerate(ms):
        b = "tpt" if m >= 58 else "tbn"
        for v in range(2 if b == "tpt" else 1):
            y = play(b, m + (0, .05)[v], dur, 1., idx + i + v, rel=.07, scoop=.35, scoop_t=.05, fall=fall, zone=(0, 2.)[v], tilt=False); th = np.pi / 4 * (1 + (.55 if (i + v) % 2 else -.55) * (.3 + .7 * i / len(ms))); o = int((.0, .006)[v] * SR); g = (1, .7)[v] / len(ms) ** .5
            k_ = min(len(y), n - o); out[o:o + k_, 0] += g * np.cos(th) * y[:k_]; out[o:o + k_, 1] += g * np.sin(th) * y[:k_]
    return np.stack([filt(flt(out[:, c], 150, 7500), "peak", 3000, .9, -2.) for c in (0, 1)], 1) * vel


def trumpet(midi, dur, vel=.9, idx=0, glide=None, fall=0., **k):
    """one real trumpet, tongued attack into a vibrato tone"""
    d = max(dur, .1); n = int((d + .10) * SR); y = np.zeros(n)
    if dur < .20: put(y, play("tpt", midi, d, 1., idx, rel=.06, scoop=.2, fall=fall, tilt=False))
    else: put(y, play("tpt_s", midi, d, 1., idx, rel=.08, scoop=.25, fall=fall, bend=[(0, glide - midi), (.05, 0)] if glide is not None else None, tilt=False))
    return filt(flt(y, 220, 7000), "peak", 2900, .9, -2.) * vel


# ------------------------------------------------------------------------------------------------ Spain
def nylon(midi, dur, vel=.9, idx=0, mute=0., bend=None, glide=None, bright=1., **k):
    """Spanish classical guitar (real, FreePats). picado: the finger comes to rest on the next string, so notes are short and dry"""
    d = max(dur, .09); b = bend if glide is None else [(0, glide - midi), (.045, 0)]; y = play("gtr_n", midi, d, 1., idx, rel=.05, bend=b, tilt=False, zone=(0., .9, -.9)[idx % 3])
    n = len(y); t = np.arange(n) / SR; nail = flt(rng("nail", midi, idx).standard_normal(int(.005 * SR)), 1800, 6000) * np.hanning(int(.005 * SR)); put(y, nail, 0, .020 * bright)
    if mute: y = y * np.exp(-t / (.30 - .24 * mute)); y = .3 * y + .7 * flt(y, None, 3600 - 1800 * mute, 2)
    return filt(flt(y, 110), "highshelf", 2600, .7, 3. * bright) * vel


def rasg(midis, dur, vel=.9, idx=0, strokes=1, up=False, mute=0., spread=.010, **k):
    """strummed chord; strokes > 1 = rasgueado, the fingers thrown out one after the other, getting stronger"""
    n = int((dur + .12) * SR); out = np.zeros(n); gap = dur / strokes if strokes > 1 else dur
    for s in range(strokes):
        ms = list(midis)[::-1] if (up ^ (s % 2 == 1)) else list(midis); L = gap * (1.5 if strokes > 1 and s < strokes - 1 else 1.)
        for i, m in enumerate(ms): put(out, nylon(m, L, 1., idx + s + i, mute=mute, bright=.8), int((s * gap + i * spread * (.55 if strokes > 1 else 1)) * SR), (1 - .05 * i) * (.62 + .38 * (s + 1) / strokes) / len(ms) ** .5)
    return out[:n] * vel


def scratch(vel=1., idx=0):
    """the fretting hand resting on the strings: 'chk'"""
    y = np.zeros(int(.07 * SR))
    for i, m in enumerate((52, 57, 62, 67)): put(y, nylon(m, .03, 1., idx + i, mute=1., bright=.3) * np.exp(-np.arange(int(.09 * SR) if False else len(nylon(m, .03, 1., idx + i, mute=1., bright=.3))) / (.012 * SR)), int(i * .0022 * SR), .5)
    return flt(y, 300, 5200) * vel


def castanet(vel=1., idx=0, hi=True):
    """one pair of castanets: two small hard shells, the second a hair late (woodblock recordings raised and shortened)"""
    y = np.zeros(int(.075 * SR)); a = drum("castw", .95, idx=idx, pitch=5.5 if hi else 2.0, length=.05, decay=.018); put(y, a); put(y, drum("castw", .95, idx=idx + 2, pitch=7.0 if hi else 3.4, length=.05, decay=.016), int(.0045 * SR), .55); return flt(y, 900, 8500, 1) * vel


def palmas(vel=1., idx=0, sorda=False):
    """flamenco hand claps: two people; sorda = cupped palms (dull), otherwise claras (bright, finger on palm). stereo"""
    y = claps(1., idx, n=2 if sorda else 3, spread=.007, width=.8); return (np.stack([flt(filt(y[:, c], "peak", 750, .9, 4.), 250, 2300, 1) for c in (0, 1)], 1) if sorda else np.stack([flt(filt(y[:, c], "peak", 2300, 1., 3.), 700, 9000, 1) for c in (0, 1)], 1)) * vel


# ------------------------------------------------------------------------------------------------ low end: three different basses
def _sub(ph, midi, split, mix=.45): return (np.sin(ph) if midi < split else (1 - .38) * np.sin(ph) + mix * np.sin(ph / 2))


def bass_cradle(midi, dur, vel=1., idx=0, glide=None, cut=1., **k):
    """V1: deep and round. A sine floor, a soft triangle, a little filtered saw that says 'doo'. High octaves carry a sub an octave down"""
    n = int((dur + .03) * SR); t = np.arange(n) / SR; p = np.full(n, float(midi)) + 2.0 * np.exp(-t / .010) + (0 if glide is None else (glide - midi) * np.exp(-t / .024)); f = hz(p); ph = TAU * np.cumsum(f) / SR
    y = ladder(.6 * osc_saw(f, .1) + .4 * osc_pulse(f, np.full(n, .5), .4), 170 + 950 * cut * np.exp(-t / .070), .25, 1.2); x = .95 * _sub(ph, midi, 43) + .22 * np.sin(2 * ph) * np.exp(-t / .16) + .80 * flt(y, 80); x = np.tanh(1.1 * x) / 1.05 + 2.4 * _wood(midi, dur, idx, n)
    return x * _env(n, dur, .003, .020) * (.86 + .14 * np.exp(-t / .08)) * vel * .17


def bass_motor(midi, dur, vel=1., idx=0, cut=1., **k):
    """V2: the 1977 sequencer. A resonant saw that never sits down; `cut` is the hand on the filter"""
    n = int((dur + .012) * SR); t = np.arange(n) / SR; f = np.full(n, float(hz(midi))) * 2 ** (1.5 / 12 * np.exp(-t / .006)); ph = TAU * np.cumsum(f) / SR; a = .62 * osc_saw(f, .0) + .38 * osc_pulse(f * 1.003, np.full(n, .42), .3)
    y = ladder(a, np.clip(150 + 1750 * cut * np.exp(-t / .042) + 160 * cut, 60, 9000), .46, 1.7); x = .88 * _sub(ph, midi, 40, .50) + .95 * flt(y, 90); return np.tanh(1.2 * x) / 1.15 * _env(n, dur, .002, .010) * vel * .17


def bass_tango(midi, dur, vel=1., idx=0, glide=None, cut=1., **k):
    """V3: fingers on a fretless. Real double-bass string on the front, warm middle, slides"""
    n = int((dur + .03) * SR); t = np.arange(n) / SR; p = np.full(n, float(midi)) + 1.2 * np.exp(-t / .008) + (0 if glide is None else (glide - midi) * np.exp(-t / .032)); f = hz(p); ph = TAU * np.cumsum(f) / SR
    y = ladder(osc_saw(f, .2), 210 + 1250 * cut * np.exp(-t / .055) + 380 * np.exp(-((t - .05) / .05) ** 2), .38, 1.5); x = .90 * _sub(ph, midi, 43) + .85 * flt(y, 95) + .20 * np.sin(2 * ph) * np.exp(-t / .2); return (np.tanh(1.15 * x) / 1.1 + 4.6 * _wood(midi, dur, idx, n, hi=1900)) * _env(n, dur, .003, .018) * (.84 + .16 * np.exp(-t / .07)) * vel * .17


# ------------------------------------------------------------------------------------------------ pads and swells
def warmpad(midis, dur, vel=.9, idx=0, cutoff=900., attack=.09, rel=.22, **k):
    """soft chorused poly-synth. stereo"""
    n = int((dur + rel) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for i, m in enumerate(midis):
        for j, c in enumerate((-7, 6)): y += osc_saw(np.full(n, float(hz(m + c / 100))), (.17 * j + .29 * i) % 1.)
    y = ladder(y / (2 * len(midis)) ** .5 / 1.4, np.full(n, cutoff) * (1 + .12 * np.sin(TAU * .4 * t)), .08, 1.) * np.minimum(t / attack, 1) * np.where(t < dur, 1, np.cos(np.clip((t - dur) / rel, 0, 1) * np.pi / 2) ** 2); return chorus(flt(y, 170), mix=.55) * vel * .30


def epstab(midis, dur, vel=.9, idx=0, **k):
    """FM electric piano (real TX81Z recordings), a short chord"""
    n = int((dur + .16) * SR); y = np.zeros(n)
    for i, m in enumerate(midis): put(y, play("fmp", m, dur, 1., idx, rel=.12, tilt=False), int(i * .002 * SR), 1 / len(midis) ** .5)
    return flt(y, 180, 6500) * vel


def clav(midis, dur, vel=.9, idx=0, **k):
    ms = list(midis) if np.iterable(midis) else [midis]; n = int((dur + .06) * SR); y = np.zeros(n)
    for i, m in enumerate(ms): put(y, play("clavi", m, dur, 1., idx, rel=.03, tilt=False), int(i * .001 * SR), 1 / len(ms) ** .5)
    return flt(y, 200, 6500) * vel


musicbox, toypiano, softlead, spic, anlg, arp, trumpet, nylon = map(_even, (musicbox, toypiano, softlead, spic, anlg, arp, trumpet, nylon))


def _even_bass(fn):
    """every bass note carries the same energy above 35 Hz (measured once per pitch on a plain 0.18 s note)"""
    memo = {}
    def g(midi, dur, vel=1., idx=0, **k):
        q = round(float(midi), 1)
        if q not in memo: y = flt(fn(q, .18, 1., 0), 35); memo[q] = .062 / (float(np.sqrt(np.mean(y ** 2))) + 1e-9)
        return fn(midi, dur, vel, idx, **k) * memo[q]
    g.__name__ = fn.__name__; g.__doc__ = fn.__doc__; return g


bass_cradle, bass_motor, bass_tango = map(_even_bass, (bass_cradle, bass_motor, bass_tango))
