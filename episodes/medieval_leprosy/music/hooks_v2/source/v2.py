"""MEDIEVAL LEPROSY hooks V2 -- shared clock, players, mixer and master.

V2 is built on the Dancing Plague engine (`engine.py`, a byte copy of
archive/episodes/dancing_plague_1518/dancing_plague_1518/source/engine.py): the benchmark's own pipe, fiddle,
hurdy-gurdy, lute, club kick, deep/growl bass, riq, frame drum, woodblock and tabor. The mixer and master are the
DP render chain (DP master EQ, width, glue, tanh, 4x oversampled limiter), only aimed at -13 LUFS instead of -10.

Grid: bars may have any length in 16ths (option 3 uses 3/4 bars); the swing pushes every odd global 16th late.
Deterministic: every random draw comes from the engine's seeded rng.
"""
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d
import pyloudnorm as pyln

import engine as E
from engine import SR, filt, peq, shelf

_PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7,
       "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def n(s):
    return 12 * (int(s[-1]) + 1) + _PC[s[:-1]]


def mel(txt):
    """'0:2:B5 3:1:C6:v.8' -> [(step, len16, midi, v)]"""
    out = []
    for tok in txt.split():
        p = tok.split(":")
        v = float(p[3][1:]) if len(p) > 3 and p[3].startswith("v") else 1.0
        out.append((float(p[0]), float(p[1]), n(p[2]), v))
    return out


class Song:
    def __init__(self, name, bpm, swing, bars, tail=1.0, seed=1):
        self.name, self.bpm, self.swing = name, bpm, swing
        self.beat = 60.0 / bpm
        self.s16 = self.beat / 4
        self.bar = 4 * self.beat
        self.bars = list(bars)                         # length of each bar in 16ths
        self.start = np.concatenate([[0], np.cumsum(self.bars)]).astype(int)
        self.dur = self.ts(self.start[-1]) + tail
        self.N = int(round(self.dur * SR))
        self.T, self.spec = {}, {}
        self.notes, self.hits, self.cues, self.sections, self.kick_t = [], [], [], [], []
        E.reseed(seed)

    # ---------------------------------------------------------------- clock
    def ts(self, g):
        g = float(g)
        pair = np.floor(g / 2)
        r = g - 2 * pair
        frac = r * self.swing if r <= 1 else self.swing + (r - 1) * (1 - self.swing)
        return float((pair + frac) * 2 * self.s16)

    def t(self, bar, step=0.0):
        return self.ts(self.start[bar] + step)

    def d(self, bar, step, length):
        return self.t(bar, step + length) - self.t(bar, step)

    # ---------------------------------------------------------------- tracks
    def track(self, k):
        if k not in self.T:
            pan, room, plate = self.spec.get(k, (0.0, 0.1, 0.0))
            self.T[k] = E.Track(self.N + 2 * SR, pan, room, plate, k)
        return self.T[k]

    def add(self, k, x, t, pan=None):
        self.track(k).add(x, t, pan=pan)

    def note(self, t, k, m, d, v):
        self.notes.append((round(t, 4), k, int(m), round(d, 4), round(v, 3)))

    def hit(self, t, k, label):
        self.hits.append((round(t, 4), k, label))

    def cue(self, t, label, strength=1):
        self.cues.append((round(t, 4), label, strength))

    def section(self, bar, name):
        self.sections.append((round(self.t(bar), 4), bar + 1, name))


# ==================================================================== players
def vel_of(step, base):
    s = int(step) % 16
    return base * (1.0 if s in (0, 8) else 0.93 if s in (4, 12) else 0.86 if s % 2 == 0 else 0.8) * \
        E.rng.uniform(0.94, 1.04)


def lead(S, bar, notes, inst="pipe", trk=None, vel=1.0, tr=0, legato=0.92, log=True, det=0.0, art=None, delay=0.0):
    trk = trk or inst
    prev_end = None
    for s, l, m, v in notes:
        t = S.t(bar, s) + E.hum(0.003) + delay
        d = S.d(bar, s, l) * legato
        vv = vel_of(s, vel) * v
        mm = m + tr
        slur = prev_end is not None and abs(prev_end - s) < 0.01 and l <= 1
        if inst == "pipe":
            x = E.pipe(mm, d, vv, slur=slur)
        elif inst == "flute":
            x = E.flute(mm, d, vv, chiff=0.8)
        elif inst == "fiddle":
            a = art or ("legato" if l >= 2 else "spic")
            x = E.fiddle(mm, d, vv, a, scoop=(l >= 3 and a == "legato"), det=det)
        elif inst == "gurdy":
            x = E.gurdy(mm, d, vv, det=det)
        elif inst == "lute":
            x = E.lute(mm, d * 1.05, vv * 1.1, 0.78)
        else:
            raise ValueError(inst)
        S.add(trk, x, t)
        if log:
            S.note(t, trk, mm, d, vv)
        prev_end = s + l


def bass(S, bar, riff, root, vel=1.0, trk="bass", gate=0.9, log=True, lag=0.0):
    """riff: [(step, len16, interval, v, pop)]; lag delays notes that land on a kick (lets the kick click through)"""
    for s, l, iv, v, pop in riff:
        t = S.t(bar, s) + E.hum(0.002) + (lag if s % 4 == 0 else 0.0)
        d = S.d(bar, s, l) * gate
        S.add(trk, E.deep_bass(root + iv, d, v * vel, pop=bool(pop)), t)
        if log:
            S.note(t, trk, root + iv, d, v * vel)


def growl(S, bar, pts, length16, vel=1.0, trk="sub", gtime=0.035):
    """gliding growl bass: pts [(step, midi)] relative to bar"""
    t0 = S.t(bar)
    P = [(S.t(bar, s) - t0, m) for s, m in pts]
    S.add(trk, E.growl_bass(P, S.d(bar, 0, length16) - 0.01, vel, gtime=gtime), t0)
    for s, m in pts:
        S.note(S.t(bar, s), trk, m, 0.1, vel)


def strum(S, bar, step, midis, trk="chop", vel=0.8, dur16=1.2, down=True):
    t = S.t(bar, step) + E.hum(0.004)
    S.add(trk, E.strum(list(midis), S.d(bar, step, dur16), vel, down=down), t)
    S.hit(t, trk, "strum")


def kick(S, bar, steps, vel=1.0, long=False, vels=None, label="kick"):
    for i, s in enumerate(steps):
        t = S.t(bar, s) + E.hum(0.0015)
        v = vel * (vels[i] if vels else 1.0 if s % 8 == 0 else 0.94)
        S.add("kick", E.club_kick(v, long), t)
        S.kick_t.append(t)
        S.hit(t, "kick", label)


def perc(S, bar, trk, fn, pattern, vel=1.0, hum=0.0025, **kw):
    """pattern [(step, v)]; fn one of the engine percussion functions"""
    for s, v in pattern:
        t = S.t(bar, s) + E.hum(hum)
        S.add(trk, fn(vel=v * vel * E.rng.uniform(0.9, 1.05), **kw), t)
        S.hit(t, trk, fn.__name__)


def clap(S, bar, steps, vel=1.0, tabor=0.55):
    for s in steps:
        t = S.t(bar, s) + E.hum(0.0015)
        S.add("clap", E.clap(vel * E.rng.uniform(0.92, 1.03)), t)
        if tabor:
            S.add("tabor", E.tabor(tabor * vel), t + 0.002)
        S.hit(t, "clap", "clap")


def shaker(S, bar, steps, base=1.0, skip=()):
    for s in steps:
        if s in skip:
            continue
        v = (0.95 if s % 4 == 2 else 0.5 if s % 2 == 0 else 0.3) * base * E.rng.uniform(0.85, 1.1)
        S.add("shaker", E.shaker(v), S.t(bar, s) + E.hum(0.002))


# ==================================================================== mix + master (DP render chain)
def make_ir(sec, er=True, damp=6500, seed=7):
    r = np.random.default_rng(seed)
    nn = int(sec * SR); t = np.arange(nn) / SR; ir = np.zeros((nn, 2))
    for c in range(2):
        nz = filt(r.normal(0, 1, nn), "low", damp)
        ir[:, c] = nz * np.exp(-t / (sec / 6.9 * 2)) * np.minimum(1, t / 0.01)
        if er:
            for dd, g in ((0.009, 0.5), (0.017, 0.35), (0.026, 0.3), (0.037, 0.22)):
                ir[int((dd + 0.0023 * c) * SR), c] += g * 8
    ir = filt(ir, "high", 250)
    return ir / np.sqrt((ir ** 2).sum())


def mix(S, MIX):
    """MIX[track] = dict(lv=linear level, duck=0..1, hp=Hz, eq=[(f, g, q)]); MIX['_sc'] = sidechain depth"""
    IR_ROOM = make_ir(MIX.get("_room_s", 1.3))
    IR_PLATE = np.vstack([np.zeros((int(0.015 * SR), 2)), make_ir(0.8, er=False, damp=8500, seed=9)])
    kb = S.T["kick"].buf
    ke = filt(np.abs(kb[:, 0]), "low", 25); ke /= ke.max() + 1e-9
    sc = 1 - MIX.get("_sc", 0.6) * np.clip(ke * 2.5, 0, 1)
    stems, send_r, send_p = {}, np.zeros_like(kb), np.zeros_like(kb)
    for k, tr in S.T.items():
        cfg = MIX.get(k, {})
        x = tr.buf * cfg.get("lv", 1.0)
        du = cfg.get("duck", 0.0)
        if du:
            x = x * (1 - du + du * sc)[:, None]
        hp = cfg.get("hp", 28 if k in ("bass", "sub") else None if k in ("kick", "tom", "boom") else 100)
        if hp:
            x = filt(x, "high", hp)
        for f0, g, q in cfg.get("eq", []):
            x = peq(x, f0, g, q)
        if cfg.get("sat"):                           # parallel band saturation: lets a sub bass read on phones
            kk, lo, hi, g = cfg["sat"]
            x = x + filt(np.tanh(kk * x / (np.abs(x).max() + 1e-9)) * np.abs(x).max(), "bp", (lo, hi)) * 10 ** (g / 20)
        if cfg.get("lp"):
            x = filt(x, "low", cfg["lp"])
        stems[k] = x
        send_r += x * tr.rev
        send_p += x * tr.plate
    wet = np.stack([signal.fftconvolve(send_r[:, c], IR_ROOM[:, c])[:len(kb)] for c in range(2)], 1)
    wet2 = np.stack([signal.fftconvolve(send_p[:, c], IR_PLATE[:, c])[:len(kb)] for c in range(2)], 1)
    stems["fx_returns"] = wet + wet2 * 0.9
    return stems


def master_eq(x):
    x = filt(x, "high", 28)
    x = shelf(x, 110, 2.5, high=False)
    x = peq(x, 36, -2.0, 1.0)
    x = peq(x, 85, 2.5, 1.0)
    x = peq(x, 190, 1.5, 0.9)
    x = peq(x, 180, -1.5, 0.8)
    x = peq(x, 330, -3.0, 0.8)
    x = peq(x, 650, -1.0, 1.0)
    x = peq(x, 1700, 1.8, 0.7)
    x = peq(x, 2500, 2.0, 0.6)
    x = shelf(x, 4000, 1.5)
    x = shelf(x, 11000, -1.0)
    return x


def glue(x, thr_db=-15, ratio=2.0, att=0.012, rel=0.15):
    lvl = np.sqrt(filt((x ** 2).mean(axis=1), "low", 12).clip(1e-12))
    g = 10 ** (-np.maximum(0, 20 * np.log10(lvl) - thr_db) * (1 - 1 / ratio) / 20)
    out = np.empty_like(g); prev = 1.0
    aa, ar = np.exp(-64 / (att * SR)), np.exp(-64 / (rel * SR))
    for i in range(0, len(g), 64):
        tgt = g[i:i + 64].min(); c = aa if tgt < prev else ar
        prev = c * prev + (1 - c) * tgt; out[i:i + 64] = prev
    return x * out[:, None], out


def limiter(x, ceil=0.85, rel=0.06):
    up = signal.resample_poly(x, 4, 1, axis=0)
    pk = np.abs(up).max(axis=1)[: len(x) * 4].reshape(-1, 4).max(axis=1)
    pk = maximum_filter1d(pk, size=2 * int(0.003 * SR) + 1)
    g = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    out = np.empty_like(g); prev = 1.0; ar = np.exp(-1 / (rel * SR))
    for i in range(len(g)):
        v = g[i]; prev = v if v < prev else ar * prev + (1 - ar) * v; out[i] = prev
    gg = np.minimum(1.0 + filt(out - 1.0, "low", 400), g)        # filter the reduction, not the gain: no dip at t=0
    return x * gg[:, None], gg


def stereo_width(x, amt=1.3):
    m = (x[:, 0] + x[:, 1]) / 2; s = (x[:, 0] - x[:, 1]) / 2
    s = filt(s, "high", 160) * amt
    return np.stack([m + s, m - s], 1)


def true_peak(x):
    up = signal.resample_poly(x, 4, 1, axis=0)
    return float(20 * np.log10(np.max(np.abs(up)) + 1e-12))


def _chain(x, pre, drive, ceil):
    y = stereo_width(master_eq(x) * pre)
    y, gg = glue(y)
    y = np.tanh(y * 1.4) / np.tanh(1.4)
    y, lg = limiter(y * drive, ceil)
    return y, gg, lg


def master(full, dur, target=-13.0, tp_max=-1.3, fade=0.35):
    nn = int(round(dur * SR))
    full = full[:nn]
    meter = pyln.Meter(SR)
    pre = 0.5 / np.abs(master_eq(full)).max()
    drive, ceil = 1.0, 0.85
    for _ in range(10):
        y, gg, lg = _chain(full, pre, drive, ceil)
        L = meter.integrated_loudness(y)
        tp = true_peak(y)
        if abs(L - target) < 0.02 and tp <= tp_max:
            break
        drive *= 10 ** ((target - L) / 20)
        if tp > tp_max:
            ceil *= 10 ** ((tp_max - tp - 0.02) / 20)
    t = np.arange(nn) / SR
    fo = np.clip((dur - t) / fade, 0, 1) ** 1.5
    y = y * fo[:, None]
    r = np.random.default_rng(99)
    y = y + (r.uniform(-0.5, 0.5, y.shape) + r.uniform(-0.5, 0.5, y.shape)) / 2 ** 23
    info = dict(glue_gr_max_db=round(-20 * np.log10(gg.min()), 2), lim_gr_max_db=round(-20 * np.log10(lg.min()), 2),
                lim_gr_p99_db=round(-20 * np.log10(np.percentile(lg, 1)), 2), pre=pre, drive=drive)
    return y, info


def cue_sheet(S, extra=None):
    d = dict(title=S.name, bpm=S.bpm, swing=S.swing, sr=SR, duration_s=round(S.dur, 4),
             bar_s=round(S.bar, 6), beat_s=round(S.beat, 6), bar_lengths_16ths=S.bars,
             downbeats=[round(S.t(b), 4) for b in range(len(S.bars) + 1)],
             sections=[dict(t=t, bar=b, name=nm) for t, b, nm in S.sections],
             cues=[dict(t=t, label=l, strength=s) for t, l, s in sorted(S.cues)],
             kicks=sorted(round(k, 4) for k in S.kick_t),
             notes=[dict(t=t, track=tr, midi=m, dur=d_, vel=v) for t, tr, m, d_, v in sorted(S.notes)],
             hits=[dict(t=t, track=tr, label=l) for t, tr, l in sorted(S.hits)])
    if extra:
        d.update(extra)
    return d
