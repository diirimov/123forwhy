"""Arrangement grid, humanisation, track mixing and mastering."""
import numpy as np
import soundfile as sf

from . import dsp
from .dsp import SR, secs, db2a, eq, to_stereo, pan as do_pan


class Song:
    def __init__(self, bpm, bars, tail=0.55, swing=0.5, swing_unit=0.5, seed=1):
        self.bpm = bpm
        self.spb = 60.0 / bpm
        self.bars = bars
        self.swing = swing            # position of the off-grid note inside a pair (0.5 = straight)
        self.swing_unit = swing_unit  # 0.5 = swung 8ths, 0.25 = swung 16ths
        self.length = bars * 4 * self.spb + tail
        self.n = secs(self.length)
        self.tracks = {}
        self.marks = {}               # named trigger lists (e.g. kick times for sidechain)
        self.rng = np.random.default_rng(seed)

    # ---------------------------------------------------------------- time
    def swing_beat(self, beat, amount=None, unit=None):
        amount = self.swing if amount is None else amount
        unit = self.swing_unit if unit is None else unit
        pair = 2 * unit
        k = np.floor(beat / pair + 1e-9)
        p = beat - k * pair
        if p < unit:
            q = p / unit * (amount * pair)
        else:
            q = amount * pair + (p - unit) / unit * ((1 - amount) * pair)
        return k * pair + q

    def t(self, bar, beat=0.0, swing=True, amount=None, unit=None):
        b = self.swing_beat(beat, amount, unit) if swing else beat
        return (bar * 4 + b) * self.spb

    def beats(self, b):
        return b * self.spb

    # ---------------------------------------------------------------- placement
    def place(self, track, audio, time, gain_db=0.0, pan=0.0, mark=None):
        if track not in self.tracks:
            self.tracks[track] = np.zeros((self.n, 2))
        buf = self.tracks[track]
        a = do_pan(audio, pan) if audio.ndim == 1 else audio
        a = a * db2a(gain_db)
        i = secs(time)
        if i < 0:
            a = a[-i:]
            i = 0
        L = min(len(a), self.n - i)
        if L > 0:
            buf[i:i + L] += a[:L]
        if mark:
            self.marks.setdefault(mark, []).append(time)

    def jitter(self, ms):
        return self.rng.normal(0, ms / 1000.0)

    def vel(self, v, spread=0.06):
        return float(np.clip(v * (1 + self.rng.normal(0, spread)), 0.05, 1.0))

    # ---------------------------------------------------------------- mixing
    def process_track(self, name, cfg):
        x = self.tracks[name]
        if "eq" in cfg:
            x = eq(x, cfg["eq"])
        if "sat" in cfg:
            x = dsp.sat(x, cfg["sat"])
        if "comp" in cfg:
            x = dsp.compress(x, *cfg["comp"])
        if "width" in cfg:
            x = dsp.width(x, cfg["width"])
        if "haas" in cfg:  # side-only micro-delay widening: the mono sum is untouched
            mono = x.mean(axis=1)
            d1, d2 = secs(0.009), secs(0.016)
            a1 = np.concatenate([np.zeros(d1), mono[:-d1]])
            a2 = np.concatenate([np.zeros(d2), mono[:-d2]])
            side = dsp.filt((a1 - a2) * 0.5 * db2a(cfg["haas"]), "hp", 300)
            x = x + np.stack([side, -side], axis=1)
        if "duck" in cfg:
            d = cfg["duck"]
            g = dsp.duck_env(self.n, self.marks.get(d.get("by", "kick"), []), d.get("depth", 0.5),
                             d.get("attack", 0.003), d.get("hold", 0.01), d.get("release", 0.14), d.get("curve", 2.0))
            x = x * g[:, None]
        return x * db2a(cfg.get("gain", 0.0))

    def mix(self, cfgs, returns, master_cfg, out_path=None, stems_dir=None):
        """cfgs: per-track settings incl. sends {'bus': level_db};
        returns: bus name -> callable(stereo_in) -> stereo_out (wet)
        master_cfg: dict for master()"""
        stems = {}
        bus_in = {b: np.zeros((self.n, 2)) for b in returns}
        for name in self.tracks:
            cfg = cfgs.get(name, {})
            x = self.process_track(name, cfg)
            stems[name] = x
            for b, lvl in cfg.get("sends", {}).items():
                bus_in[b] += x * db2a(lvl)
        mixsum = sum(stems.values())
        for b, fn in returns.items():
            if np.any(bus_in[b]):
                w = fn(bus_in[b])
                stems["~" + b] = w
                mixsum = mixsum + w
        master, info = self.master(mixsum, **master_cfg)
        if stems_dir:
            import os
            os.makedirs(stems_dir, exist_ok=True)
            for k, v in stems.items():
                sf.write(os.path.join(stems_dir, k.replace("~", "ret_") + ".wav"), v.astype(np.float32), SR, subtype="FLOAT")
        if out_path:
            sf.write(out_path, master, SR, subtype="PCM_24")
        return master, stems, info

    def master(self, x, target_lufs=-10.0, ceiling=-1.0, bus_eq=None, glue=(-16.0, 2.0, 25.0, 160.0),
               clip_db=-1.0, mono_lo=130.0, fade_out=0.25):
        x = dsp.mono_below(x, mono_lo)
        x = eq(x, [("hp", 28, 0.707, 0, 2)] + (bus_eq or []))
        # gain-stage so the glue compressor sees a consistent level
        x = x / (np.max(np.abs(x)) + 1e-9) * db2a(-6)
        if glue:
            x = dsp.compress(x, *glue)
        # find drive so that clip + limit lands on target loudness
        g_db = 0.0
        for _ in range(12):
            y = x * db2a(g_db)
            if clip_db is not None:
                y = dsp.soft_clip(y, clip_db)
            y, lat = dsp.limiter(y, ceiling - 0.15)
            L = dsp.lufs(y)
            err = target_lufs - L
            if abs(err) < 0.05:
                break
            g_db += err * 0.95
        y = np.concatenate([y[lat:], np.zeros((lat, 2))])
        # final fade on the tail only
        nf = secs(fade_out)
        y[-nf:] *= np.linspace(1, 0, nf)[:, None] ** 2
        tp = dsp.true_peak_db(y)
        if tp > ceiling:
            y *= db2a(ceiling - tp - 0.02)
        info = {"lufs": dsp.lufs(y), "true_peak_db": dsp.true_peak_db(y), "drive_db": g_db}
        return y, info
