"""THE OLD MAGIC (PTSD V3, direction A) -- band, mixer and master.

A thin layer over engines copied (unchanged except module names) from the benchmark soundtracks:
  tet_dsp / tet_inst : Tetanus (fiddle additive + violin body, hammered dulcimer KS, pizz, long-bloom kick)
  dsp / samples / kinst / wind : Kuru V1/V2 (VCSL recorder "bamboo flute", balafon, bounce bass, congas, clap)
  dp_engine : Dancing Plague (riq, drone, tabor, frame drum, pipe)
Everything is deterministic (seeded RNGs). 48 kHz float64, stereo (n, 2).
"""
import os
os.environ.setdefault("NUMBA_CACHE_DIR", "/tmp/claude-0/s/281592273194/scratchpad/numba")
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

import dsp as D
from dsp import SR
import kinst as K
import tet_inst as TI
import tet_dsp as TD
import dp_engine as DP
import wind as W

NAMES = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7,
         "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def nm(s):
    """'Eb5' -> MIDI"""
    return 12 * (int(s[-1]) + 1) + NAMES[s[:-1]]


def mel(bar, items):
    """items: [(pos16, len16, 'Eb5', extra-dict?)] -> note dicts with absolute 16th index"""
    out = []
    for it in items:
        p, l, name = it[:3]
        d = dict(s=bar * 16 + p, l=l, m=nm(name) if isinstance(name, str) else name)
        if len(it) > 3:
            d.update(it[3])
        out.append(d)
    return out


class Song:
    def __init__(self, bpm, swing, dur, seed=7, kick_hz=49.0):
        self.bpm, self.swing, self.dur = bpm, swing, dur
        self.beat = 60.0 / bpm
        self.s16 = self.beat / 4
        self.bar = self.beat * 4
        self.n = int(round(dur * SR))
        self.tr = {}
        self.pan = {}
        self.kicks = []
        self.rng = np.random.default_rng(seed)
        self.seed = seed
        self.kick_hz = kick_hz
        DP.reseed(seed + 11)
        K.reseed(seed + 21)

    # ------------------------------------------------------------------ clock
    def ts(self, gs):
        """global 16th index (float ok) -> seconds; the 2nd 16th of each 8th is pushed late (swing)"""
        gs = float(gs)
        pair = np.floor(gs / 2)
        r = gs - 2 * pair
        frac = r * self.swing if r <= 1 else self.swing + (r - 1) * (1 - self.swing)
        return (pair + frac) * 2 * self.s16

    def T(self, bar, pos=0.0):
        return self.ts(bar * 16 + pos)

    def jit(self, ms):
        return float(np.clip(self.rng.normal(0, ms / 1000.0), -2.5 * ms / 1000, 2.5 * ms / 1000))

    # ------------------------------------------------------------------ buses
    def add(self, name, x, t, pan=0.0, gain=1.0):
        if name not in self.tr:
            self.tr[name] = np.zeros((self.n + SR, 2))
        if x.ndim == 1:
            x = D.pan(x, pan)
        i = int(round(t * SR))
        if i < 0:
            x = x[-i:]
            i = 0
        m = min(len(x), len(self.tr[name]) - i)
        if m > 0:
            self.tr[name][i:i + m] += x[:m] * gain

    # ------------------------------------------------------------------ melodic voices
    def recorder(self, notes, vel=1.0, pan=0.0, name="recorder", octave=0, seed=1, **kw):
        nn = [dict(nt, m=nt["m"] + 12 * octave) for nt in notes]
        for t, y in W.phrase(nn, 0.0, self.ts, inst="flute", vel=vel, seed=seed, **kw):
            self.add(name, y, max(0.0, t + self.jit(3)), pan)

    def ocarina(self, notes, vel=1.0, pan=0.0, name="ocarina", octave=0, seed=2, **kw):
        nn = [dict(nt, m=nt["m"] + 12 * octave) for nt in notes]
        for t, y in W.phrase(nn, 0.0, self.ts, inst="oca", vel=vel, seed=seed, **kw):
            self.add(name, y, max(0.0, t + self.jit(3)), pan)

    def fiddle(self, notes, vel=0.85, pan=0.0, name="fiddle", octave=0, seed=3, vib=1.0, bright=1.0):
        ev = []
        prev = None
        for k, nt in enumerate(notes):
            m = nt["m"] + 12 * octave
            t0, t1 = self.ts(nt["s"]), self.ts(nt["s"] + nt["l"])
            art = nt.get("fart")
            if art is None:
                if nt["l"] <= 1:
                    art = "marcato"
                elif nt.get("acc"):
                    art = "accent"
                elif nt["l"] >= 4:
                    art = "detache"
                else:
                    art = "detache"
            slur = nt.get("slur", False) and prev is not None
            if slur:
                art = "legato"
            gate = {"marcato": 0.7, "accent": 0.95, "detache": 0.92, "legato": 1.0, "spiccato": 0.5,
                    "tremolo": 1.0}[art]
            ev.append(dict(t=t0 + self.jit(4), dur=(t1 - t0) * gate, midi=m, vel=vel * nt.get("v", 1.0),
                           art=art, glide=prev if slur else None))
            prev = m
        y = TI.render_fiddle(ev, self.n, seed=seed, vib=vib, bright=bright)
        self.add(name, y, 0.0, pan)

    def dulcimer(self, notes, vel=0.7, pan=0.25, name="dulcimer", octave=0, ring=1.0, seed=5):
        ev = [dict(t=self.ts(nt["s"]) + self.jit(3), midi=nt["m"] + 12 * octave, vel=vel * nt.get("v", 1.0),
                   ring=nt.get("ring", ring)) for nt in notes]
        self.add(name, TI.render_dulcimer(ev, self.n, seed=seed, ring=ring), 0.0, pan)

    def balafon(self, notes, vel=0.8, pan=0.2, name="balafon", octave=0, ring=0.3):
        for nt in notes:
            t0, t1 = self.ts(nt["s"]), self.ts(nt["s"] + nt["l"])
            y = K.sampled("bal", nt["m"] + 12 * octave, max(0.08, (t1 - t0) * 0.9), vel * nt.get("v", 1.0),
                          ring=ring)
            self.add(name, y, t0 + self.jit(3), pan)

    def pizz(self, items, vel=0.5, pan=-0.3, name="pizz", seed=7, body="violin"):
        """items: [(gs, [midis], vel)]"""
        ev = []
        for gs, ms, v in items:
            for k, m in enumerate(ms):
                ev.append(dict(t=self.ts(gs) + k * 0.006 + self.jit(3), midi=m, vel=vel * v))
        self.add(name, TI.render_pizz(ev, self.n, seed=seed, body=body), 0.0, pan)

    def drone(self, gs0, gs1, midis, levels=None, name="drone", pan=0.0, gain=1.0):
        t0, t1 = self.ts(gs0), self.ts(gs1)
        y = DP.drone(t1 - t0, midis, levels)
        self.add(name, y, t0, pan, gain)

    # ------------------------------------------------------------------ bass + drums
    def bass(self, items, name="bass"):
        """items: [(gs, len16, midi, vel, pop)]  rubber bounce bass (Kuru)"""
        for gs, l, m, v, pop in items:
            t0, t1 = self.ts(gs), self.ts(gs + l)
            y = K.bounce_bass([(0.0, m)], t1 - t0, v, pop=pop)
            self.add(name, y, t0 + self.jit(2), 0.0)

    kick_model = "tetanus"

    def kick(self, gs, vel=1.0, length=0.42):
        t = self.ts(gs)
        self.kicks.append(t)
        if self.kick_model == "dp":
            # Dancing Plague club kick (47 Hz tail, tau 0.26 s) with a faded end (the original cuts at 0.5 s)
            y = DP.club_kick(vel, long=False)
            k = int(0.08 * SR)
            y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
        else:
            y = TI.kick(vel, self.rng, tail_hz=self.kick_hz, length=length)
        self.add("kick", y, t, 0.0)

    def clap(self, gs, vel=1.0):
        self.add("clap", K.clap(vel), self.ts(gs) + self.jit(2), 0.0)

    def kit(self, gs, kit, layer, vel=1.0, pan=0.0, name=None, pitch=0.0, damp=None, ms=3):
        y = K.play_kit(kit, layer, vel, pitch=pitch, damp=damp)
        self.add(name or kit, y, self.ts(gs) + self.jit(ms), pan)

    def riq(self, gs, vel=1.0, long=False, pan=0.35, body_hz=622.0):
        y = D.hs(DP.riq(vel, body_hz=body_hz, long=long), 6500, -6.0)    # darker jingles (Tetanus-level top)
        self.add("riq", y, self.ts(gs) + self.jit(3), pan)

    def frame(self, gs, vel=1.0, pitch=95, open_=True, pan=-0.15):
        self.add("frame", DP.frame(vel, pitch, open_), self.ts(gs) + self.jit(3), pan)

    def tabor(self, gs, vel=1.0, pan=0.05):
        self.add("tabor", DP.tabor(vel), self.ts(gs) + self.jit(2), pan)

    def boom(self, gs, vel=1.0):
        y = K.sub_boom(vel, f0=58, f1=self.kick_hz * 0.75 if self.kick_hz > 45 else self.kick_hz, L=2.0)
        k = int(0.25 * SR)
        y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2      # no hard cut at the end of the tail
        self.add("boom", y, self.ts(gs), 0.0)


# ====================================================================== mix
NO_DUCK = {"kick", "boom", "clap", "frame", "tabor", "cajon", "conga", "darbuka"}


def mixdown(song, gains, sends, bass_duck=8.0, inst_duck=2.0, stems_out=None, levels=None):
    """levels: {stem: target integrated LUFS of the raw stem} (auto-gain for continuous layers);
    gains: {stem: dB} fixed gains for the rest (applied on top of levels when both are given)."""
    n = song.n + SR
    hall = D.make_ir(1.5, 0.02, 5200, 220, size=1.2, seed=31)
    room = D.make_ir(0.45, 0.005, 7000, 160, size=0.5, seed=32)
    duck_bass = TD.sidechain_env(song.kicks, n, bass_duck, release=0.12, hold=0.012)
    duck_inst = TD.sidechain_env(song.kicks, n, inst_duck, release=0.16)
    duck_rev = TD.sidechain_env(song.kicks, n, 4.0, release=0.2)
    dry = np.zeros((n, 2))
    hall_in = np.zeros((n, 2))
    room_in = np.zeros((n, 2))
    stems = {}
    meter0 = pyln.Meter(SR)
    for k, x in song.tr.items():
        g = D.db(gains.get(k, 0.0))
        if levels and k in levels:
            raw = meter0.integrated_loudness(x[:song.n])
            if np.isfinite(raw):
                g *= D.db(levels[k] - raw)
        y = x * g
        if k == "bass":
            y = y * duck_bass[:, None]
        elif k not in NO_DUCK:
            y = y * duck_inst[:, None]
        dry += y
        h, r = sends.get(k, (None, None))
        if h is not None:
            hall_in += y * D.db(h)
        if r is not None:
            room_in += y * D.db(r)
        stems[k] = y
    wet = D.convolve_st(hall_in, hall) + D.convolve_st(room_in, room)
    wet = D.hp(wet, 230)
    wet *= duck_rev[:, None]
    mix = dry + wet
    # bus tone: tight lows, de-mud, keep the top dark (nothing harsh above ~11 kHz)
    mix = D.hp(mix, 27)
    mix = D.peq(mix, 320, -1.5, 0.9)
    mix = D.hs(mix, 9500, -2.5)
    mix = D.lp(mix, 15500)
    # low end mono below 120 Hz
    lo = D.lp4(mix, 120)
    mix = mix - lo + lo.mean(axis=1, keepdims=True)
    song.stem_lufs = {}
    meter = pyln.Meter(SR)
    for k, y in stems.items():
        try:
            song.stem_lufs[k] = round(float(meter.integrated_loudness(y[:song.n])), 1)
        except Exception:
            song.stem_lufs[k] = None
    if stems_out:
        os.makedirs(stems_out, exist_ok=True)
        for k, y in stems.items():
            sf.write(os.path.join(stems_out, k + ".wav"), y[:song.n].astype(np.float32), SR, subtype="FLOAT")
    return mix[:song.n]


# ====================================================================== master
def true_peak_db(x, os_=4):
    y = signal.resample_poly(x, os_, 1, axis=0)
    return 20 * np.log10(np.max(np.abs(y)) + 1e-12)


def master(mix, target=-13.0, ceiling=-1.45, fade_out=0.25, seed=99):
    meter = pyln.Meter(SR)
    n = len(mix)
    x = mix * D.db(-16.0 - meter.integrated_loudness(mix))
    det = np.max(np.abs(x), axis=1)
    glue = TD.compressor_gain(det, -10.0, 1.7, 0.012, 0.16, knee=8.0)
    t = np.arange(n) / SR
    fades = np.minimum(t / 0.004, 1) * np.clip((t[-1] - t) / fade_out, 0, 1) ** 1.0
    pre = 1.0
    for _ in range(6):
        y = x * glue[:, None] * pre
        lim = TD.limiter_gain(y, ceiling_db=ceiling, lookahead=0.004, release=0.07)
        out = y * (lim * fades)[:, None]
        L = meter.integrated_loudness(out)
        pre *= D.db(target - L)
    y = x * glue[:, None] * pre
    lim = TD.limiter_gain(y, ceiling_db=ceiling, lookahead=0.004, release=0.07)
    out = y * (lim * fades)[:, None]
    # TPDF dither at 24 bit
    r = np.random.default_rng(seed)
    lsb = 1.0 / (2 ** 23)
    out = out + (r.uniform(-0.5, 0.5, out.shape) + r.uniform(-0.5, 0.5, out.shape)) * lsb
    info = dict(glue_gr_max=round(float(-20 * np.log10(glue.min())), 2),
                lim_gr_max=round(float(-20 * np.log10(lim.min())), 2),
                lim_gr_p99=round(float(-20 * np.log10(np.percentile(lim, 1))), 2),
                lufs=round(float(meter.integrated_loudness(out)), 2),
                tp=round(float(true_peak_db(out)), 2))
    return out, info


def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    sf.write(path, np.clip(x, -1, 1), SR, subtype="PCM_24")
