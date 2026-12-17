"""
MEDIEVAL LEPROSY -- shared clock, track buses, mixer and master for the three hook previews
(copied from the Lake Nyos hooks build; added the per-track soft clipper `clip`).

Every score module (score_a.py, score_b.py, score_c.py) builds a Song: it places rendered notes and hits on
named tracks, logs every melodic note and cue, and declares its mix (gain, pan, sends, sidechain class per
track). render.py mixes and masters them identically, so the three previews differ only in the music.

Deterministic: all randomness comes from seeded generators.
"""
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "engine"))
os.environ.setdefault("NUMBA_CACHE_DIR", os.path.expanduser("~/.cache/hms/numba"))
import numpy as np
import pyloudnorm as pyln
from scipy import signal

import hd_dsp as H
from hd_dsp import SR, db, butter, filt

_PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7,
       "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def n(s):
    """'D5' -> 74"""
    return 12 * (int(s[-1]) + 1) + _PC[s[:-1]]


class Song:
    def __init__(self, name, bpm, swing=0.5, dur=15.0, seed=1):
        self.name, self.bpm, self.swing, self.dur = name, bpm, swing, dur
        self.beat = 60.0 / bpm
        self.s16 = self.beat / 4
        self.bar = 4 * self.beat
        self.N = int(round(dur * SR))
        self.T = {}
        self.kicks = []          # sidechain triggers
        self.notes = []          # (t, track, midi, dur, vel)
        self.hits = []           # (t, track, label)
        self.cues = []           # (t, label, strength)
        self.sections = []       # (t, bar, name)
        self.rng = np.random.default_rng(seed)

    # ---------------------------------------------------------------- clock
    def t(self, bar, step=0.0):
        """seconds of (bar, 16th step); odd 16ths are pushed late by the swing"""
        g = bar * 16 + float(step)
        pair = np.floor(g / 2)
        r = g - 2 * pair
        frac = r * self.swing if r <= 1 else self.swing + (r - 1) * (1 - self.swing)
        return float((pair + frac) * 2 * self.s16)

    def hum(self, ms):
        return float(self.rng.normal(0, ms / 1000.0))

    def vr(self, spread=0.08):
        return float(self.rng.uniform(1 - spread, 1 + spread * 0.5))

    # ---------------------------------------------------------------- buses
    def add(self, trk, x, t, pan=0.0, gain=1.0):
        if trk not in self.T:
            self.T[trk] = np.zeros((self.N + 3 * SR, 2))
        if x.ndim == 1:
            x = H.pan(x, pan)
        i = int(round(t * SR))
        if i < 0:
            x = x[-i:]
            i = 0
        m = min(len(x), len(self.T[trk]) - i)
        if m > 0:
            self.T[trk][i:i + m] += x[:m] * gain

    def note(self, t, trk, midi, dur, vel=1.0):
        self.notes.append((round(t, 4), trk, int(round(midi)), round(dur, 4), round(vel, 3)))

    def hit(self, t, trk, label):
        self.hits.append((round(t, 4), trk, label))

    def cue(self, t, label, strength=2):
        self.cues.append((round(t, 4), label, strength))

    def section(self, bar, name):
        self.sections.append((round(self.t(bar), 4), bar + 1, name))


# ======================================================================== mixer
def delay_st(x, d, fb, lp=2600, hp=300, reps=4):
    n = len(x)
    out = np.zeros((n, 2))
    y = x.mean(1)
    g = 1.0
    for k in range(1, reps + 1):
        g *= fb
        y = butter(butter(y, "low", lp), "high", hp)
        dd = int(round(d * k * SR))
        ch = (k + 1) % 2
        if dd < n:
            out[dd:, ch] += y[: n - dd] * g
    return out


def mix(song, M):
    """M: dict track -> dict(g=gain dB, hall=dB|None, room=dB|None, dly=dB|None, duck='bass'|'inst'|'pad'|None,
    hp=Hz|None, lp=Hz|None, eq=[(kind,f,q,g)])"""
    n = song.N + 2 * SR
    hall = H.make_ir(M.get("_hall_t60", 1.5), predelay=0.02, bright=0.7, seed=31, width=1.0)
    room = H.make_ir(0.45, predelay=0.006, bright=0.85, seed=32, er_density=20, er_time=0.03, width=0.8)
    ducks = {
        "bass": H.sidechain_env(song.kicks, n, M.get("_duck_bass", 11.0), release=0.11, hold=0.015, attack=0.005),
        "inst": H.sidechain_env(song.kicks, n, 2.0, release=0.15),
        "pad": H.sidechain_env(song.kicks, n, 6.0, release=0.2),
    }
    duck_rev = H.sidechain_env(song.kicks, n, 4.0, release=0.2)
    dry, h_in, r_in, d_in = (np.zeros((n, 2)) for _ in range(4))
    stems = {}
    for k, x in song.T.items():
        cfg = M.get(k, {})
        y = x[:n] * db(cfg.get("g", 0.0))
        if cfg.get("hp"):
            y = butter(y, "high", cfg["hp"])
        if cfg.get("lp"):
            y = butter(y, "low", cfg["lp"])
        for kind, f, q, g in cfg.get("eq", []):
            y = filt(y, kind, f, q, g)
        if cfg.get("par_sat"):                      # parallel drive, band-passed: harmonics that phones can play
            drv, lo, hi, gdb = cfg["par_sat"]
            ps = np.tanh(drv * y / (np.max(np.abs(y)) + 1e-9))
            ps = butter(butter(ps, "high", lo, order=4), "low", hi, order=4)
            y = y + ps * (np.max(np.abs(y)) + 1e-9) * db(gdb)
        if cfg.get("clip"):                         # soft clipper (leprosy): rounds a track's transient peaks
            thr = cfg["clip"]
            y = thr * np.tanh(y / thr)
        d = cfg.get("duck")
        if d:
            y = y * ducks[d][:, None]
        stems[k] = y
        dry += y
        if cfg.get("hall") is not None:
            h_in += y * db(cfg["hall"])
        if cfg.get("room") is not None:
            r_in += y * db(cfg["room"])
        if cfg.get("dly") is not None:
            d_in += y * db(cfg["dly"])
    wet = H.convolve_st(h_in, hall) + H.convolve_st(r_in, room)
    wet += delay_st(d_in, M.get("_dly_t", 3 * song.s16), 0.38)
    wet = butter(wet, "high", 220)
    wet *= duck_rev[:, None]
    stems["fx_returns"] = wet
    m = dry + wet
    m = butter(m, "high", 30)
    for kind, f, q, g in M.get("_bus_eq", []):
        m = filt(m, kind, f, q, g)
    m = butter(m, "low", 16000, order=2)
    lo = butter(m, "low", 120, order=4)                     # mono below 120 Hz
    m = m + (lo.mean(axis=1, keepdims=True) - lo)
    return m, stems


def master(x, dur, target=-13.0, ceiling=-1.2, fade_end=0.3):
    """glue compressor + 4x-oversampled look-ahead limiter, iterated to the loudness target; TPDF dither."""
    n = int(round(dur * SR))
    x = x[:n]
    meter = pyln.Meter(SR)
    x = x * db(-16.0 - meter.integrated_loudness(x))
    det = np.max(np.abs(x), axis=1)
    glue = H.compressor_gain(det, -10.0, 1.6, 0.02, 0.2, knee=8.0)
    pre = 1.0
    for _ in range(8):
        y = x * glue[:, None] * pre
        lim = H.limiter_gain(y, ceiling_db=ceiling - 0.15)
        out = y * lim[:, None]
        L = meter.integrated_loudness(out)
        pre *= db(target - L)
        if abs(target - L) < 0.005:
            break
    tt = np.arange(n) / SR
    fi = np.minimum(np.arange(n) / (0.002 * SR), 1)
    fo = np.clip((dur - tt) / fade_end, 0, 1) ** 1.5
    out = out * (fi * fo)[:, None]
    r = np.random.default_rng(99)
    q = 1 / 2 ** 23
    out = out + (r.uniform(-0.5, 0.5, out.shape) + r.uniform(-0.5, 0.5, out.shape)) * q
    info = dict(glue_gr_max_db=round(-20 * np.log10(glue.min()), 2),
                lim_gr_max_db=round(-20 * np.log10(lim.min()), 2),
                lim_gr_p99_db=round(-20 * np.log10(np.percentile(lim, 1)), 2))
    return out, info


def true_peak(x):
    up = signal.resample_poly(x, 4, 1, axis=0)
    return float(20 * np.log10(np.max(np.abs(up))))


def cue_sheet(song, extra=None):
    d = dict(title=song.name, bpm=song.bpm, swing=song.swing, sr=SR, duration_s=song.dur,
             bar_s=round(song.bar, 6), beat_s=round(song.beat, 6),
             downbeats=[round(song.t(b), 4) for b in range(int(song.dur / song.bar) + 1)],
             sections=[dict(t=t, bar=b, name=nm) for t, b, nm in song.sections],
             cues=[dict(t=t, label=l, strength=s) for t, l, s in sorted(song.cues)],
             kicks=sorted(round(k, 4) for k in song.kicks),
             notes=[dict(t=t, track=tr, midi=m, dur=d_, vel=v) for t, tr, m, d_, v in sorted(song.notes)],
             hits=[dict(t=t, track=tr, label=l) for t, tr, l in sorted(song.hits)])
    if extra:
        d.update(extra)
    return d
