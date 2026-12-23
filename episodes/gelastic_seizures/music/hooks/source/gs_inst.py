"""Instruments written for GELASTIC SEIZURES. Mono; deterministic. Real recordings are VCSL (CC0)."""
import glob
import os
import functools
import numpy as np
from dsp import SR, midi_hz, butter, filt, softclip, onepole_lp
from synthcore import osc_saw, osc_pulse, osc_sine, osc_tri, ladder, env_adsr, pitch_curve
from cp_inst import _ks, _taper, zones, _play, marimba
import samples as S

TAU = 2 * np.pi
_ID, _MB = "Idiophones/Struck Idiophones", "Membranophones/Struck Membranophones"
S.KITS.update({
    "slit_h": f"{_ID}/Slit Drum/LogDrumHi_*.wav", "slit_l": f"{_ID}/Slit Drum/LogDrumLo_*.wav",
    "cajon": f"{_ID}/Cajon/Cajon_hit3_f_*.wav", "frame_l": f"{_MB}/Frame Drum/HDrumL_Hit_*.wav",
    "frame_h": f"{_MB}/Frame Drum/HDrumS_Hit_*.wav", "darb_d": f"{_MB}/Darbuka/Darbuka_1_*.wav",
    "darb_t": f"{_MB}/Darbuka/Darbuka_3_*.wav", "tumba": f"{_MB}/Conga/Tumba_HitN_*.wav",
    "wood": f"{_ID}/Woodblock/wood_click*.wav",
})


def _r(seed):
    return np.random.default_rng(seed)


def _norm(y):
    return y / (np.max(np.abs(y)) + 1e-9)


def perc(vel=1.0, idx=0, kind="conga", length=.35, decay=.11, hp=90, lp=None, pitch=0.0):
    y = S.hit(kind, idx, 1.0, length=length, decay=decay, pitch=pitch)
    y = butter(y, "high", hp)
    if lp:
        y = butter(y, "low", lp)
    return _norm(y) * vel


# ------------------------------------------------------------------ V1
def pluck_grin(midi, dur, vel=1.0, glide=None, vib=0.0, seed=0):
    """V1 lead: a sly pluck. A plucked string (two courses, 5 cents apart) for the finger, a real marimba bar for
    the wood, and a hollow pulse with a fast filter for body; each note bends up a third of a semitone, a smirk."""
    n = int((dur + .16) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    r = _r(int(midi) * 3 + 1)
    ne = int(SR / midi_hz(midi) * .8)
    exc = onepole_lp(r.standard_normal(ne) * np.hanning(ne), 2600 + 2600 * vel)
    st = _norm(_ks(midi, n, exc, .42, .62) + .7 * _ks(midi + .05, n, exc[::-1].copy(), .42, .6))
    f = pitch_curve(midi, n, glide_from=glide, glide_t=.03, scoop=.35, scoop_t=.03, vib=vib, vib_delay=.12)
    body = ladder(.6 * osc_pulse(f, np.full(n, .33), .2) + .4 * osc_tri(f, .4),
                  650 + 3400 * vel * np.exp(-t / .06), .25, 1.3)
    body *= env_adsr(n, nd, a=.0015, d=.13, s=.32, r=.06)
    y = .5 * st * np.exp(-np.maximum(t - dur, 0) / .05) + .85 * body
    m = marimba(midi, dur, .8)[:n]
    y[: len(m)] += .5 * m
    return _taper(filt(y, "peak", 1300, .9, 2.0)) * vel


def whistle(midi, dur, vel=1.0, glide=None, vib=0.0, seed=0):
    """V1's high reply: a small wooden whistle that chirps up into every note, with a little breath."""
    n = int((dur + .08) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    f = pitch_curve(midi, n, scoop=1.6, scoop_t=.05, vib=vib, vib_delay=.08, vib_rate=6.2)
    y = osc_sine(f) + .16 * osc_sine(2 * f, .1) + .07 * osc_sine(3 * f, .3)
    air = butter(_r(int(midi) + seed).standard_normal(n), "band", [1500, 5000]) * (.05 + .16 * np.exp(-t / .015))
    return _taper((y + air) * env_adsr(n, nd, a=.007, d=.09, s=.7, r=.035)) * vel * .8


KAL_KENYA = "Idiophones/Plucked Idiophones/Kalimba, Kenya/*.wav"


# ------------------------------------------------------------------ V2
def tine(midi, vel=1.0, length=1.5, cents=0.0, wob=0.0, slump=0.0, seed=0):
    """A music-box tine: a clamped steel tongue (partials 1 : 6.27, the upper one gone in 60 ms) with a tiny
    plectrum tick. cents: the box is out of tune. slump: semitones it sinks as the spring winds down."""
    n = int(length * SR)
    t = np.arange(n) / SR
    c = cents + wob * np.sin(TAU * 1.1 * t + seed)
    f = midi_hz(midi + c / 100) * 2 ** (-slump * np.clip(t / .12, 0, 1) / 12)
    ph = TAU * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / .5) + .22 * np.sin(2.005 * ph) * np.exp(-t / .22) + .1 * np.sin(3.01 * ph) * np.exp(-t / .12)
    if midi_hz(midi) * 6.27 < 11000:
        y += .05 * np.sin(6.27 * ph) * np.exp(-t / .03)
    tick = butter(_r(int(midi) * 7 + seed).standard_normal(n), "band", [2500, 7000]) * np.exp(-t / .0025)
    y = y * np.minimum(t / .0008, 1) + .045 * _norm(tick)
    return _taper(y, 30) * vel * .75


def music_box(midi, dur, vel=1.0, glide=None, vib=0.0, seed=0, sour=9.0, slump=0.0):
    """Two tines per note, one flat and one sharp by `sour` cents, plus a real glockenspiel bar underneath."""
    L = max(.7, dur + .5)
    y = tine(midi, 1.0, L, 5 - sour, 3.0, slump, 1) + .6 * tine(midi, 1.0, L, 5 + sour * .8, 3.0, slump, 4)
    if not slump and midi >= 77:
        g = S.tuned("glock", midi, .38, length=L)
        y[: len(g)] += g[: len(y)]
    return _taper(y, 30) * vel * .7


def bell_sour(midi, dur, vel=1.0, seed=0, cents=17.0, **k):
    """The wrong note: a real vibraphone bar pitched 17 cents sharp."""
    y = S.tuned("vibes", midi + cents / 100, vel, length=max(dur, .3) + .25)
    return butter(y, "high", 220)


def bass_bounce(midi, dur, vel=1.0, glide=None, seed=0, drop=7.0):
    """V2 bass: a heavy rubber ball. FM body whose brightness and pitch both fall onto the note, over a clean
    sine; saturated so 44-60 Hz roots still speak on a phone."""
    n = int((dur + .035) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    f = pitch_curve(midi, n, glide_from=glide, glide_t=.03, drop=drop, drop_t=.014)
    ph = TAU * np.cumsum(f) / SR
    fm = np.sin(ph + (.5 + 2.9 * vel * np.exp(-t / .06)) * np.sin(ph) + .7 * np.exp(-t / .03) * np.sin(3 * ph))
    sub = np.sin(ph)
    y = softclip((.75 * fm + .8 * sub) * 1.35, 1.0)
    y = butter(y, "low", 3200, order=2)
    return _taper(y * env_adsr(n, nd, a=.002, d=.13, s=.62, r=.022)) * vel


# ------------------------------------------------------------------ V3
def lead_twitch(midi, dur, vel=1.0, glide=None, vib=0.0, seed=0, bright=1.0):
    """V3 lead: a tight dark stab. Three saws plus a square an octave below through a ladder that snaps shut in
    50 ms; every note is kicked down onto pitch, a muscle firing. Kept under 6 kHz."""
    n = int((dur + .1) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    f = pitch_curve(midi, n, glide_from=glide, glide_t=.025, drop=1.6, drop_t=.009, vib=vib, vib_delay=.1, vib_rate=6.5)
    y = .36 * osc_saw(f, .1) + .3 * osc_saw(f * 2 ** (9 / 1200), .45) + .3 * osc_saw(f * 2 ** (-8 / 1200), .8) \
        + .42 * osc_pulse(f * .5, np.full(n, .5), .3)
    y = ladder(y, 650 + 4700 * bright * vel * np.exp(-t / .055) + 700 * bright, .34, 1.7)
    y = filt(y, "peak", 950, 1.1, 3.0)
    return _taper(butter(y, "low", 5400) * env_adsr(n, nd, a=.0015, d=.09, s=.5, r=.045)) * vel


def bass_lurch(midi, dur, vel=1.0, glide=None, seed=0, talk=0.0):
    """V3 bass: a rolling saw/square mono bass with a firm sine. talk (0..1) opens a resonant mid for the notes
    that answer the lead, so the bass is heard as the second voice of the hook."""
    n = int((dur + .03) * SR)
    nd = int(dur * SR)
    t = np.arange(n) / SR
    f = pitch_curve(midi, n, glide_from=glide, glide_t=.045, drop=.6, drop_t=.01)
    x = .55 * osc_saw(f, .2) + .45 * osc_pulse(f * 1.002, np.full(n, .42), .6)
    y = ladder(x, 150 + (900 + 1700 * talk) * vel * np.exp(-t / (.04 + .04 * talk)) + 130 * talk, .32 + .16 * talk, 2.0)
    y = softclip((1.35 * y + .9 * osc_sine(f)) * env_adsr(n, nd, a=.002, d=.08, s=.68, r=.014) * 1.15, 1.0)
    return _taper(y) * vel
