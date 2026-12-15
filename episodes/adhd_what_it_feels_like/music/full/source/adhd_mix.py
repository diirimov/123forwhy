"""ADHD hooks — sequencing grid, effects, stem balance, master and export."""
import os, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal
from dsp import SR, db, butter, filt, pan, make_ir, convolve_st, sidechain_env, limiter_gain, compressor_gain

TARGET_LUFS = -12.0        # short, dense dance hooks; all three matched to the same integrated loudness
CEILING = -1.2             # dBTP
TOTAL = 15.0               # every preview is exactly 15.000 s


class Song:
    def __init__(self, name, title, bpm, key, swing=0.5, seed=1, bars=8, total=TOTAL):
        self.name, self.title, self.bpm, self.key, self.swing = name, title, bpm, key, swing
        self.s16 = 60.0 / bpm / 4
        self.bar = self.s16 * 16
        self.bars = bars
        self.n = int(round(total * SR))
        self.rng = np.random.default_rng(seed)
        self.stems = {}
        self.kicks = []
        self.log = {}          # layer -> [{t, bar, step, midi}]
        self.cues = []

    def t(self, bar, step):
        base = bar * self.bar + step * self.s16
        if float(step).is_integer() and int(step) % 2 == 1:
            base += (self.swing - 0.5) * 2 * self.s16
        return base

    def d(self, steps):
        return steps * self.s16

    def bus(self, name):
        if name not in self.stems:
            self.stems[name] = np.zeros((self.n, 2))
        return self.stems[name]

    def add(self, name, clip, bar, step, g=1.0, p=0.0, dt=0.0):
        bus = self.bus(name)
        if clip.ndim == 1:
            clip = pan(clip, p)
        i0 = int(round((self.t(bar, step) + dt) * SR))
        if i0 < 0:
            clip = clip[-i0:]; i0 = 0
        i1 = min(i0 + len(clip), self.n)
        if i1 > i0:
            bus[i0:i1] += clip[:i1 - i0] * g

    def note(self, layer, bar, step, midi):
        self.log.setdefault(layer, []).append(
            dict(t=round(self.t(bar, step), 4), bar=bar + 1, step=step, midi=midi))

    def cue(self, bar, step, what):
        self.cues.append(dict(t=round(self.t(bar, step), 3), bar=bar + 1, step=step, cue=what))


# ------------------------------------------------------------------------------------------- fx
def delay_st(x, t_l, t_r, fb=0.35, mix=0.25, lp=4500, hp=500, taps=6):
    """filtered ping-pong delay; returns only the wet signal"""
    n = len(x)
    src = butter(butter(x.mean(axis=1), "low", lp), "high", hp)
    out = np.zeros_like(x)
    g = 1.0
    for k in range(1, taps + 1):
        dl = int((t_l if k % 2 else t_r) * k * SR)
        if dl >= n:
            break
        out[dl:, 0 if k % 2 else 1] += src[:-dl] * g
        out[dl:, 1 if k % 2 else 0] += src[:-dl] * g * 0.25
        g *= fb
    return out * mix


def chorus(x, rate=0.55, depth=0.0028, base=0.011, mix=0.45):
    """stereo chorus (two modulated delay lines in opposite phase)"""
    n = len(x)
    idx = np.arange(n, dtype=float)
    out = x.copy()
    for ch, ph in ((0, 0.0), (1, np.pi * 0.9)):
        dl = (base + depth * np.sin(2 * np.pi * rate * idx / SR + ph)) * SR
        out[:, ch] = x[:, ch] * (1 - mix * 0.4) + np.interp(idx - dl, idx, x[:, ch], left=0.0) * mix
    return out


HALL = make_ir(1.7, predelay=0.018, bright=0.85, seed=11, width=1.0)
PLATE = make_ir(0.95, predelay=0.008, bright=1.0, seed=12, width=1.0)
ROOM = make_ir(0.38, predelay=0.004, bright=0.9, seed=13, width=0.8)


def verb(x, ir, mix, hp=350):
    return butter(convolve_st(x, ir), "high", hp) * mix


def duck(x, kicks, depth_db, release=0.15):
    return x * sidechain_env(kicks, len(x), depth_db, release=release)[:, None]


# -------------------------------------------------------------------------------------- mastering
def balance(stems, targets):
    meter = pyln.Meter(SR)
    for k, v in stems.items():
        if k in targets and np.max(np.abs(v)) > 1e-7:
            stems[k] = v * db(targets[k] - meter.integrated_loudness(v))


def master(stems, n, mono_lo=120):
    mix = sum(stems.values())
    lo = butter(mix.mean(axis=1), "low", mono_lo, order=4)          # mono below 120 Hz
    mix = mix - butter(mix, "low", mono_lo, order=4) + lo[:, None]
    mix = butter(mix, "high", 28, order=2)
    mix = filt(mix, "highshelf", 7000, 0.7, -1.5)                    # keep the top smooth (no harsh air)
    det = mix.mean(axis=1)
    g = compressor_gain(det, -14.0, 1.8, 0.015, 0.16, knee=8.0)      # gentle glue, slow attack keeps the punch
    mix = mix * (1 - (1 - g) * 0.7)[:, None]
    meter = pyln.Meter(SR)
    gr = 0.0
    for _ in range(3):
        mix = mix * db(TARGET_LUFS - meter.integrated_loudness(mix))
        lg = limiter_gain(mix, CEILING, lookahead=0.004, release=0.09)
        gr = max(gr, -20 * np.log10(lg.min()))
        mix = mix * lg[:, None]
    return mix, meter.integrated_loudness(mix), gr


def finish(S, outdir, targets, meta, stems_out=True, caps=None):
    balance(S.stems, targets)
    for k, c in (caps or {}).items():                                # tame click-like stems: soft ceiling in dBFS
        S.stems[k] = np.tanh(S.stems[k] / db(c)) * db(c)
    fade = np.ones(S.n)
    f0 = S.n - int(0.30 * SR)
    fade[f0:] = np.cos(np.linspace(0, np.pi / 2, S.n - f0)) ** 2
    for k in S.stems:
        S.stems[k] = S.stems[k][:S.n] * fade[:, None]
    mix, L, gr = master(S.stems, S.n)
    raw = sum(S.stems.values())
    kg = np.sqrt(np.mean(mix ** 2) / (np.mean(raw ** 2) + 1e-12))
    os.makedirs(outdir, exist_ok=True)
    rng = np.random.default_rng(7)                                   # TPDF dither for 24-bit
    dith = (rng.random(mix.shape) - rng.random(mix.shape)) / 2 ** 23
    wav = os.path.join(outdir, f"{S.name}.wav")
    sf.write(wav, mix + dith, SR, subtype="PCM_24")
    if stems_out:
        sd = os.path.join(outdir, "stems", S.name); os.makedirs(sd, exist_ok=True)
        for k, v in S.stems.items():
            sf.write(os.path.join(sd, f"{S.name}_STEM_{k.upper()}.flac"), np.clip(v * kg, -1, 1), SR, subtype="PCM_24")
    up = signal.resample_poly(mix, 4, 1, axis=0)
    tp = 20 * np.log10(np.max(np.abs(up)) + 1e-12)
    nb = int(S.n / SR / (S.s16 * 4)) + 1
    beats = [dict(i=i, t=round(i * S.s16 * 4, 6), frame60=int(round(i * S.s16 * 4 * 60)), bar=i // 4 + 1,
                  beat=i % 4 + 1) for i in range(nb)]
    out = dict(file=os.path.basename(wav), title=S.title, bpm=S.bpm, key=S.key, swing=S.swing,
               duration_s=round(S.n / SR, 3), sample_rate=SR, bit_depth=24,
               lufs_integrated=round(L, 2), true_peak_dbtp=round(tp, 2), limiter_max_gr_db=round(gr, 2),
               beat_s=round(S.s16 * 4, 6), bar_s=round(S.bar, 6), final_hit_s=round(S.t(S.bars, 0), 4))
    out.update(meta)
    out.update(cues=sorted(S.cues, key=lambda c: c["t"]), beats=beats,
               kicks=[round(k, 4) for k in S.kicks], events=S.log)
    with open(os.path.join(outdir, f"{S.name}_BEATS.json"), "w") as f:
        json.dump(out, f, indent=1)
    print(f"{S.name}: {S.n / SR:.3f} s  {L:.2f} LUFS  TP {tp:.2f} dBTP  limiter GR max {gr:.1f} dB")
    return mix


# ------------------------------------------------------------------------------------ score helpers
_PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def N(s):
    """'F#5' / 'Bb4' -> MIDI (C4 = 60)"""
    if not isinstance(s, str):
        return s
    pc = _PC[s[0]]; i = 1
    while s[i] in "#b":
        pc += 1 if s[i] == "#" else -1; i += 1
    return pc + 12 * (int(s[i:]) + 1)


def play(S, layer, fn, events, g=1.0, p=0.0, log=None, legato=0.92, transpose=0, **kw):
    """events: (bar, step, note, len16, vel[, opts]) -> render each note with instrument fn onto stem `layer`"""
    for e in events:
        bar, step, nt, ln, vel = e[:5]
        o = dict(kw); o.update(e[5] if len(e) > 5 else {})
        m = N(nt) + transpose
        if "glide_from" in o:
            o["glide"] = (N(o.pop("glide_from")) + transpose, 0.04)
        pp = o.pop("p", p)
        S.add(layer, fn(m, S.d(ln) * legato, vel, S.rng, **o), bar, step, g, pp)
        if log:
            S.note(log, bar, step, m)
