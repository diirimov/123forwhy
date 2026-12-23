"""THE BORROWED EYES: the new sounds. Everything else in this folder is the house engine, copied unchanged.

Real recordings (../../samples, CC0): cat() plays real cats in tune; vox() plays a real singer; morph() crosses the two.
Synthesised: purr() (a purr whose pulses ARE a subdivision of the beat), the three basses, the three leads.
"""
import functools
import glob
import json
import os
import re
import numpy as np
import pyloudnorm as pyln
import soundfile as sf
import cp_inst as C
import gw_inst as GW
import kz_inst as K
import samples as S
from dsp import SR, butter, db, filt, limiter_gain, midi_hz, softclip, svf_tv
from synthcore import env_adsr, ladder, osc_pulse, osc_saw, osc_sine, osc_tri

TAU = 2 * np.pi
SMP = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../samples"))
PITCH = json.load(open(os.path.join(SMP, "pitch.json")))
CHUFF = ("chuff_a", "chuff_b")


def _taper(y, ms=4.0):
    f = min(int(ms * .001 * SR), len(y))
    y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    return y


def _norm(y):
    return y / (np.max(np.abs(y)) + 1e-12)


def _rms(y):
    return np.sqrt(np.mean(y ** 2)) + 1e-12


# ==================================================================== real voices, played in tune
@functools.lru_cache(maxsize=None)
def _src(name):
    y, _ = sf.read(os.path.join(SMP, PITCH[name]["file"]))
    return y, np.array(PITCH[name]["f0"]) if PITCH[name]["f0"] else None


def sing(name, midi, dur, vel=1.0, keep=.25, start=0.0, scoop=0.0, scoop_t=.05, fall=0.0, fall_t=.12, glide=None, vib=0.0,
         att=.006, rel=.05, lead=True):
    """A real recording played at a target pitch by varying the playback speed (no vocoder, no synthesis): the measured
    pitch is flattened onto `midi`, keeping `keep` of the animal's own drift, so it is in tune and still alive.
    scoop / fall: semitones below at the start / dropped at the end. glide: [(t, midi)...] pitch path.
    Returns (y, lead_s): start the clip lead_s before the beat, so its loudest onset is what lands on the grid."""
    x, f0 = _src(name)
    n = int((dur + rel * 3) * SR)
    t = np.arange(n) / SR
    tgt = np.full(n, float(midi))
    if glide:
        tgt = np.interp(t, [g[0] for g in glide], [g[1] for g in glide])
    tgt = tgt - scoop * np.exp(-t / (scoop_t / 2.2)) - fall * np.clip((t - (dur - fall_t)) / fall_t, 0, 1.6) ** 1.5
    if vib:
        tgt = tgt + vib * np.clip((t - .12) / .15, 0, 1) * np.sin(TAU * 5.6 * t)
    med = np.median(f0)
    pos = np.empty(n)
    p, step = start * SR, 48
    grid = np.arange(len(f0)) * .005 * SR
    for i in range(0, n, step):                                    # 1 ms control rate
        f = np.interp(p, grid, f0)
        r = midi_hz(tgt[i]) / (f * (med / f) ** keep)
        k = min(step, n - i)
        pos[i:i + k] = p + r * np.arange(k)
        p += r * k
    ok = pos < len(x) - 1
    y = np.zeros(n)
    y[ok] = np.interp(pos[ok], np.arange(len(x)), x)
    end = min(dur, pos[ok].size / SR - .012)
    y *= np.minimum(t / att, 1) * np.where(t < end, 1, np.exp(-np.maximum(t - end, 0) / (rel / 2.5)))
    y = _taper(y[: int((end + rel * 3) * SR)], 6)
    e = np.sqrt(np.convolve(y ** 2, np.ones(480) / 480, "same"))
    ld = int(np.argmax(e > .55 * e.max())) / SR if lead else 0.0
    return y / (np.percentile(e, 90) + 1e-9) * .25 * vel, min(ld, .12)


def tilt(y, lo=0.0, hi=0.0):
    return filt(filt(y, "lowshelf", 500, .7, lo), "highshelf", 3500, .7, hi)


# ==================================================================== the purr
def purr(t0, t1, beat, root=47, vel=1.0, gate=None, per_beat=12, seed=0, bright=1.0, breath=4.0):
    """A purr that is part of the drum pattern. Real purring is the larynx opening 25-30 times per second; at 134 BPM three
    pulses per 16th note are 26.8 per second, so every pulse here sits on the beat grid. Each pulse is a soft throat
    burst (band-passed noise through resonances tuned to the root's harmonics). The breath turns over every `breath`
    beats: out = lower and louder, in = thinner and breathier, as in a real cat. gate(t) shapes the groove (0..1)."""
    n = int((t1 - t0) * SR)
    r = np.random.default_rng(700 + seed)
    f0 = midi_hz(root)
    L = int(.05 * SR)
    tt = np.arange(L) / SR
    out = np.zeros((n + L, 2))
    ks = np.arange(int(np.ceil(t0 / (beat / per_beat) - 1e-6)), int(t1 / (beat / per_beat)) + 1)
    for k in ks:
        tk = k * beat / per_beat - t0 + r.normal(0, .0008)
        if tk < 0 or tk >= t1 - t0:
            continue
        ph = ((k / per_beat) % (2 * breath)) / breath
        exhale = ph < 1
        a = np.sin(np.pi * np.clip((ph % 1) * 1.04, 0, 1)) ** .45 * (1.0 if exhale else .72) * r.uniform(.82, 1.12)
        if gate is not None:
            a *= gate(t0 + tk)
        if a < .02:
            continue
        nz = r.standard_normal(L)
        body = np.zeros(L)
        for h, g, d in ((2, 1.0, .017), (3, .75, .014), (5, .6, .010), (8, .42, .007)):
            f = f0 * h * (1 if exhale else 1.09)
            body += g * np.sin(TAU * f * tt + r.uniform(0, .5)) * np.exp(-tt / d)
        flesh = butter(nz, "band", [180, 900] if exhale else [320, 1500]) * np.exp(-tt / .009)
        air = butter(nz, "band", [1500, 5200]) * np.exp(-tt / .006)
        g = (.50 * body + .9 * flesh / _rms(flesh[:960]) * .35 + (.10 if exhale else .2) * bright * air / _rms(air[:960]) * .3) * np.minimum(tt / .0015, 1)
        i = int(tk * SR)
        w = .10 * r.uniform(-1, 1)
        out[i:i + L, 0] += g * a * (1 + w)
        out[i:i + L, 1] += g * a * (1 - w)
    return out[:n] * vel * .5


# ==================================================================== basses: (clean sub, coloured middle)
def _mm(midi, n, glide=None, glide_t=.04, drop=0.0, drop_t=.012, bend=None):
    t = np.arange(n) / SR
    m = np.full(n, float(midi))
    if glide is not None:
        m += (glide - midi) * np.exp(-t / (glide_t / 3))
    if drop:
        m += drop * np.exp(-t / drop_t)
    if bend:
        m += np.interp(t, [b[0] for b in bend], [b[1] for b in bend])
    return m


def _subwave(m, nd, sub_split=45):
    f = midi_hz(np.where(np.median(m) >= sub_split + 6, m - 12, m))
    n = len(m)
    a = env_adsr(n, nd, a=.004, d=.16, s=.80, r=.022)
    ph = TAU * np.cumsum(f) / SR
    return (np.sin(ph) + .06 * np.sin(2 * ph)) * a


def bass_paw(midi, dur, vel=1.0, glide=None, pop=False, seed=0):
    """V1: a soft paw on rubber. Waveshaped sine + square; the filter closes like a palm landing; octave pops are drier."""
    n, nd = int((dur + .04) * SR), int(dur * SR)
    t = np.arange(n) / SR
    m = _mm(midi, n, glide, .045, 5.0 if pop else 3.2, .011)
    f = midi_hz(m)
    ph = TAU * np.cumsum(f) / SR
    drv = 1.2 + (4.2 if pop else 3.0) * vel * np.exp(-t / .06)
    body = np.tanh(drv * np.sin(ph) + .25 * np.sin(2 * ph))
    sq = ladder(osc_pulse(f, np.full(n, .42), .2) * .6 + osc_saw(f * 1.003, .6) * .5, 210 + (2100 if pop else 1500) * vel * np.exp(-t / .045), .38, 1.9)
    mid = (.75 * body + .85 * sq) * env_adsr(n, nd, a=.0022, d=.10, s=.62, r=.016)
    return _taper(_subwave(m, nd) * vel), _taper(butter(mid, "high", 95) * vel * .55)


def bass_stalk(midi, dur, vel=1.0, glide=None, cut=1.0, growl=0.0, seed=0):
    """V2: the rolling bass. Two saws and a square through a hard ladder, driven; `cut` opens the filter note by note (the
    movement), `growl` adds a purr-rate tremble."""
    n, nd = int((dur + .03) * SR), int(dur * SR)
    t = np.arange(n) / SR
    m = _mm(midi, n, glide, .03, 2.0, .007)
    f = midi_hz(m)
    x = .55 * osc_saw(f * 1.0035, .11) + .55 * osc_saw(f / 1.0035, .53) + .35 * osc_pulse(f, np.full(n, .5), .31)
    y = ladder(x, 150 + 2500 * cut * vel * np.exp(-t / (.035 + .02 * cut)) + 160 * cut, .46, 2.6)
    y = softclip(y * 1.5, 1.0) * env_adsr(n, nd, a=.0016, d=.075, s=.66, r=.012)
    if growl:
        y *= 1 - growl * (.5 + .5 * np.sin(TAU * 27.2 * t))
    return _taper(_subwave(m, nd) * vel), _taper(butter(y, "high", 100) * vel * .55)


def bass_elastic(midi, dur, vel=1.0, glide=None, bend=None, wow=1.0, seed=0):
    """V3: a rubber band. A hollow pulse whose pitch snaps onto the note while a band-pass 'wow' opens and closes."""
    n, nd = int((dur + .045) * SR), int(dur * SR)
    t = np.arange(n) / SR
    m = _mm(midi, n, glide, .07, 6.0 if glide is None else 0.0, .013, bend)
    f = midi_hz(m)
    x = osc_pulse(f, .5 - .14 * np.exp(-t / .1), .15) * .8 + osc_tri(f) * .7
    u = np.clip(t / max(dur, .05), 0, 1)
    y = ladder(x, 200 + 1500 * wow * vel * np.sin(np.pi * np.clip(u * .9 + .12, 0, 1)) ** 1.6 + 700 * np.exp(-t / .02), .55, 1.8)
    y = softclip(y * 1.4, 1.0) * env_adsr(n, nd, a=.002, d=.14, s=.70, r=.022)
    return _taper(_subwave(m, nd) * vel), _taper(butter(y, "high", 95) * vel * .55)


# ==================================================================== leads
@functools.lru_cache(maxsize=None)
def _zither_zones():
    """The house zones, re-measured on harmonics 1-4 over 50-200 ms (a strong 2nd or 3rd partial fools a one-peak estimate by
    up to 20 cents), so the zither is in tune with the synth layer it doubles."""
    out = []
    for m, y, f in GW.lzones("Chordophones/Zithers/Dan Tranh/Normal/*_ff_1.wav", r"^([A-G]#?)(\d)_", 12, lo=36, hi=100):
        seg = y[int(.05 * SR):int(.2 * SR)]
        sp, fr = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 1 << 18)), np.fft.rfftfreq(1 << 18, 1 / SR)
        c = max(np.arange(-.6, .601, .01), key=lambda c: sum(np.interp(midi_hz(m + c) * h, fr, sp) / h ** .3 for h in (1, 2, 3, 4)))
        out.append((m + c, y, f))
    return tuple(out)


def zither(midi, dur, vel=1.0, bend=0.0, seed=0, rel=.09):
    """Dan Tranh (Vietnamese zither), VCSL takes, measured and levelled; `bend` semitones pressed at the attack."""
    zs = _zither_zones()
    m0, x, _ = min(zs, key=lambda z: abs(z[0] - midi))
    n = int((dur + rel * 4) * SR)
    t = np.arange(n) / SR
    pos = np.cumsum(2 ** ((midi - m0 + bend * np.exp(-t / .035)) / 12))
    ok = pos < len(x) - 1
    y = np.zeros(n)
    y[ok] = np.interp(pos[ok], np.arange(len(x)), x)
    y *= np.where(t < dur, 1, np.exp(-np.maximum(t - dur, 0) / rel))
    y = butter(y, "high", 160)
    return _taper(y / _rms(y[int(.004 * SR):int(.10 * SR)]) * .16 * vel)


def claw(midi, dur, vel=1.0, mew=0.0, scoop=0.0, seed=0, bright=1.0):
    """V1 hook body: a pulse/saw pluck. On the long note `mew` moves two vowel resonances i -> a -> u, so the instrument
    itself makes the shape of a miaow without any animal sound."""
    n, nd = int((dur + .16) * SR), int(dur * SR)
    t = np.arange(n) / SR
    m = _mm(midi, n) - scoop * np.exp(-t / .028) + .10 * mew * np.clip((t - .14) / .1, 0, 1) * np.sin(TAU * 5.7 * t)
    f = midi_hz(m)
    x = .5 * osc_pulse(f, .30 + .06 * np.sin(TAU * .9 * t + seed), .2) + .42 * osc_saw(f * 1.0035, .66) + .42 * osc_saw(f / 1.0035, .31) + .22 * osc_sine(f * .5, 0)
    y = ladder(x, 500 + 5200 * bright * vel * np.exp(-t / (.05 + .05 * mew)) + 700, .26, 1.5)
    if mew:
        u = np.clip(t / max(dur, .1), 0, 1.2)
        f1 = np.interp(u, [0, .22, .5, 1.0, 1.2], [420, 900, 1050, 560, 420])
        f2 = np.interp(u, [0, .22, .5, 1.0, 1.2], [2500, 2100, 1500, 980, 800])
        v = svf_tv(x, f1, 5.0, 1) + .8 * svf_tv(x, f2, 6.0, 1)
        y = (1 - .45 * mew) * y + mew * .55 * v / _rms(v) * _rms(y)
    return _taper(y * env_adsr(n, nd, a=.0018, d=.13 + .25 * mew, s=.34 + .3 * mew, r=.07) * vel * .5)


def stare(midi, dur, vel=1.0, seed=0, bright=1.0):
    """V2 hook body: a hard, dry, hollow staccato (square + FM knock). Every note is identical, like a stare."""
    n, nd = int((dur + .05) * SR), int(dur * SR)
    t = np.arange(n) / SR
    f = midi_hz(_mm(midi, n, None, 0, 1.0, .006))
    ph = TAU * np.cumsum(f) / SR
    x = .6 * osc_pulse(f, np.full(n, .5), .25) + .35 * osc_saw(f * 1.004, .1) + .35 * osc_saw(f / 1.004, .6)
    y = ladder(x, 420 + 5600 * bright * vel * np.exp(-t / .032) + 350, .34, 1.8)
    y += .35 * np.sin(ph + 2.2 * np.exp(-t / .018) * np.sin(3 * ph)) * np.exp(-t / .09)
    return _taper(y * env_adsr(n, nd, a=.0012, d=.06, s=.42, r=.022) * vel * .5)


def hollow(midi, dur, vel=1.0, glide=None, scoop=0.0, seed=0, bright=1.0):
    """V3 imitator body: a hollow square with a reed-like formant, sliding into its notes: it copies, not quite right."""
    n, nd = int((dur + .08) * SR), int(dur * SR)
    t = np.arange(n) / SR
    m = _mm(midi, n, glide, .05) - scoop * np.exp(-t / .03) + .12 * np.clip((t - .16) / .1, 0, 1) * np.sin(TAU * 5.1 * t)
    f = midi_hz(m)
    x = osc_pulse(f, .5 - .08 * np.sin(TAU * 1.3 * t + seed), .2)
    y = ladder(x, 380 + 2600 * bright * vel * np.exp(-t / .09) + 500, .3, 1.5)
    y = y + .5 * svf_tv(x, 1150 + 500 * np.exp(-t / .06), 4.5, 1)
    return _taper(y * env_adsr(n, nd, a=.004, d=.16, s=.6, r=.035) * vel * .45)


def vsc(pat, midi, dur, vel=1.0, idx=0, rel=.05, tail=None, hp=120, lo=0, hi=127, **kw):
    """Any VSCO-2 short-note set."""
    return butter(K.vplay(K.vset(K.V2, pat, lo=lo, hi=hi, **kw), midi, dur, vel, idx, release=rel, tail=tail), "high", hp) * .2


def pizz(midi, dur, vel=1.0, idx=0):
    return K.pizz_vln(midi, dur, vel, idx) * .2


def spic(midi, dur, vel=1.0, idx=0):
    pat = "Strings/Violin Section/Spic/*.wav" if midi >= 57 else "Strings/Cello Section/spic/*.wav"
    return vsc(pat, midi, min(dur, .15), vel, idx, tail=.28, hp=90)


def clar(midi, dur, vel=1.0, idx=0):
    return K.clarinet_s(midi, dur, vel, idx, release=.04) * .2


def piano(midi, dur, vel=1.0, kind="upright"):
    return C.piano(midi, dur, vel, kind=kind, release=.05, bright=0.0)


def glockenspiel(midi, dur, vel=1.0, cents=0.0):
    return butter(S.tuned("glock", midi + cents / 100.0, vel, length=max(dur, .3)), "low", 8500) * .5


def box(midi, dur, vel=1.0, seed=0, sour=7.0):
    """Music-box tine: clamped steel tongue (1 : 6.27), two tines `sour` cents apart, over a real glockenspiel bar."""
    n = int(min(dur + .9, 1.4) * SR)
    t = np.arange(n) / SR
    y = np.zeros((n, 2))
    for c, s in enumerate((-1, 1)):
        f = midi_hz(midi + s * sour / 100)
        y[:, c] = np.sin(TAU * f * t) * np.exp(-t / .34) + .20 * np.sin(TAU * 6.27 * f * t) * np.exp(-t / .022) + .12 * np.sin(TAU * 2 * f * t) * np.exp(-t / .12)
    y *= np.minimum(t / .0012, 1)[:, None]
    g = glockenspiel(midi, .8, 1.0)
    m = min(n, len(g))
    y[:m] += .55 * (_norm(g[:m]))[:, None]
    w = np.cos(np.linspace(0, np.pi / 2, 480)) ** 2
    y[-480:] *= w[:, None]
    return y * vel * .3


def stab(midis, dur, vel=1.0, bright=1.0, seed=0, wide=11.0):
    """House chord: organ partials + two detuned saws per note, left and right copies detuned apart. Stereo."""
    n, nd = int((dur + .12) * SR), int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for c, s in enumerate((-1, 1)):
        y = np.zeros(n)
        for k, m in enumerate(midis):
            f = midi_hz(m + s * wide / 200)
            y += .5 * sum(a * np.sin(TAU * h * f * t + .3 * h + c) for h, a in ((1, 1), (2, .5), (3, .3), (4, .18), (6, .07)))
            y += .5 * osc_saw(np.full(n, f * 2 ** (6 / 1200)), .2 + .17 * k + .3 * c)
        out[:, c] = ladder(y / len(midis), 420 + 3600 * bright * vel * np.exp(-t / .06), .2, 1.5)
    out *= env_adsr(n, nd, a=.002, d=.10, s=.35, r=.05)[:, None] * vel
    out[-240:] *= np.linspace(1, 0, 240)[:, None]
    return out


def gaze(midis, dur, vel=1.0, cutoff=900.0, att=.25, rel=.4, seed=0):
    """A barely moving pad, each side a few cents apart: presence, not atmosphere."""
    n, nd = int((dur + rel) * SR), int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for c, s in enumerate((-1, 1)):
        y = np.zeros(n)
        for k, m in enumerate(midis):
            for j, d in enumerate((-9, 0, 8)):
                y += osc_saw(np.full(n, midi_hz(m + (d + s * 4) / 100)), (.13 * j + .29 * k + .5 * c) % 1)
        out[:, c] = ladder(y / len(midis), np.full(n, cutoff) * (1 + .2 * np.sin(TAU * .4 * t + c)), .2, 1.0)
    return out * env_adsr(n, nd, a=att, d=.4, s=.9, r=rel / 2)[:, None] * vel * .3


# ==================================================================== drums
_ID = "Idiophones/Struck Idiophones"
EXTRA = {"brake": f"{_ID}/Brake Drum/BrakeDrum2_Hammer3_v*_Mid.wav", "brake_soft": f"{_ID}/Brake Drum/BrakeDrum1_YarnM_v*_Mid.wav",
         "ride": f"{_ID}/Suspended Cymbal 1/susCymb1_hit_stick_*.wav", "ohat": f"{_ID}/Hi-Hat Cymbal/HiHat_Hit[LO]*_Mid.wav"}


@functools.lru_cache(maxsize=None)
def _layers(name):
    """The takes of a percussion set grouped by recorded dynamic, softest first: {layer: [wave, ...]}."""
    pat = EXTRA.get(name) or GW.KIT.get(name) or S.KITS[name]
    out = {}
    for f in sorted(glob.glob(os.path.join(S.VCSL, pat))):
        m = re.search(r"_v(?:l)?(\d+)", os.path.basename(f))
        out.setdefault(int(m.group(1)) if m else 1, []).append(_norm(S.trim_onset(S.load(f).copy())))
    return [out[k] for k in sorted(out)]


def drum(name, vel=1.0, idx=0, pitch=0.0, length=.3, decay=None, lp=None, hp=None):
    """One hit of a real percussion set. The velocity picks the recorded dynamic (a soft stroke is a soft recording, not a
    quiet loud one), idx the take; sets with few takes also get a tiny pitch change, so no two hits in a row are identical."""
    L = _layers(name)
    takes = L[min(int(np.clip(vel, 0, .999) * len(L)), len(L) - 1)]
    y = takes[idx % len(takes)]
    r = 2 ** ((pitch + (0, .14, -.12, .22, -.2)[idx % 5]) / 12)
    n = int(min(len(y) / r, length * SR))
    y = np.interp(np.arange(n) * r, np.arange(len(y)), y)
    if decay:
        y = y * np.exp(-np.arange(n) / SR / decay)
    if hp:
        y = butter(y, "high", hp)
    if lp:
        y = butter(y, "low", lp)
    return _taper(_norm(y) * vel, 8)


def finger(vel=1.0, idx=0, pitch=0.0):
    """Finger cymbal: a tiny collar bell."""
    fs = sorted(glob.glob(os.path.join(S.VCSL, "Idiophones/Struck Idiophones/Finger Cymbals/*.wav")))
    y = S.trim_onset(S.load(fs[idx % len(fs)]).copy())
    r = 2 ** (pitch / 12)
    y = np.interp(np.arange(int(.5 * SR)) * r, np.arange(len(y)), y) * np.exp(-np.arange(int(.5 * SR)) / SR / .12)
    return _taper(_norm(butter(butter(y, "high", 1500), "low", 9500)) * vel, 20)


def suck(y, dur, power=1.6):
    """Any sound reversed and swelled into the next beat."""
    y = y[: int(dur * SR)]
    y = np.pad(y, ((0, max(0, int(dur * SR) - len(y))),) + ((0, 0),) * (y.ndim - 1))[::-1].copy()
    e = (np.arange(len(y)) / len(y)) ** power
    y = (y.T * e).T
    y[-96:] = (y[-96:].T * np.linspace(1, 0, 96)).T
    return y / (np.max(np.abs(y)) + 1e-9)


# ==================================================================== levels
PERC = ("hat", "ohat", "shaker", "cabasa", "rim", "tamb", "conga", "tom", "crash", "bell", "wood", "metal", "snap", "log", "bongo", "fx", "ride")


def level(song, ref=-20.0, crest=None, pocket=None):
    """Every track to `ref` LUFS (gated: sparse parts are measured while they play), so the MIX gains are real balances;
    then each track's own spikes are caught on the track (crest = peak allowed over ref, dB), so the master never ducks
    the groove for one loose transient. pocket = {track: [(t0, t1, dB)]} rides."""
    meter = pyln.Meter(SR)
    crest = crest or {}
    for k, x in song.tracks.items():
        L = meter.integrated_loudness(x[: song.N])
        if np.isfinite(L):
            x = x * db(ref - L)
        x = x * limiter_gain(x, ref + crest.get(k, 19.0 if k in PERC else 12.5), lookahead=.0015, release=.03)[:, None]
        for a, b, g in (pocket or {}).get(k, ()):
            t = np.arange(song.n) / SR
            w = np.clip((t - a) / .02 + .5, 0, 1) * np.clip((b - t) / .02 + .5, 0, 1)
            x = x * (10 ** (g * w / 20))[:, None]
        song.tracks[k] = x
