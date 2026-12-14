"""Event-list song builder + mix bus for FORGOTTEN GODS v4."""
import numpy as np
import eng as E
SR = E.SR


class Song:
    def __init__(self, bpm, bars, tail=1.5, swing=0.5):
        self.bpm = bpm; self.beat = 60 / bpm; self.bar = self.beat * 4; self.s16 = self.beat / 4
        self.swing = swing
        self.dur = bars * self.bar + tail; self.N = int(self.dur * SR)
        self.bus = {k: np.zeros((self.N, 2)) for k in ('drums', 'kick', 'bass', 'bell', 'reed', 'perc', 'fx', 'pad')}
        self.kicks = []; self.reed_notes = []; self.reed_drone = None; self.bass_notes = []
        self.marks = {}

    def T(self, bar, step=0.0):
        """time of 16th step in bar, with swing on odd 16ths"""
        whole = np.floor(step); frac = step - whole
        t = bar * self.bar + whole * self.s16
        if int(whole) % 2 == 1:
            t += (self.swing - 0.5) * 2 * self.s16
        return t + frac * self.s16

    def put(self, busname, x, t, g=1.0, p=0.0):
        if x.ndim == 1:
            x = E.pan(x, p)
        i = int(round(t * SR))
        if i < 0:
            x = x[-i:]; i = 0
        if i >= self.N:
            return
        m = min(len(x), self.N - i)
        self.bus[busname][i:i + m] += x[:m] * g

    # convenience
    def K(self, bar, step, v=1.0):
        t = self.T(bar, step); self.kicks.append(t); self.put('kick', E.kick(v), t, 0.95)

    def bell(self, bar, step, m, dur16=2, v=1.0, bright=1.0, p=0.1, ring=1.0):
        self.put('bell', E.bell(E.mtof(m), dur16 * self.s16, v, bright, ring), self.T(bar, step), 1.0, p)

    def reed(self, bar, step, m, dur16=1, v=1.0):
        self.reed_notes.append((self.T(bar, step), dur16 * self.s16 * 0.97, m, v))

    def b808(self, bar, step, m, dur16=2, v=1.0, glide=False):
        self.bass_notes.append((self.T(bar, step), dur16 * self.s16, m, v, glide))

    def render(self, levels=None, reed_bright=1.0, bell_delay=0.75, verb=1.0, targets=None):
        """targets: {bus: LUFS} sets each bus fader so the bus (pre-sidechain) measures that loudness"""
        lv = dict(kick=0.0, drums=-2.0, bass=-1.5, bell=-1.0, reed=-2.5, perc=-4.0, fx=-6.0, pad=-12.0)
        if levels:
            lv.update(levels)
        b = self.bus
        if self.reed_notes:
            b['reed'] += E.aulos(self.reed_notes, self.N, self.reed_drone, reed_bright)
        if self.bass_notes:
            b['bass'] += E.pan(E.bass808(self.bass_notes, self.N), 0)
        if targets:
            import pyloudnorm as pyln
            meter = pyln.Meter(SR)
            for k, tl in targets.items():
                if np.abs(b[k]).max() > 1e-5:
                    lv[k] = tl - meter.integrated_loudness(b[k])
        self.levels = lv
        sc = E.sidechain(self.kicks, self.N, -10, 0.003, 0.11)[:, None]
        sc_soft = E.sidechain(self.kicks, self.N, -4, 0.004, 0.14)[:, None]
        bell = b['bell'] + E.pingpong(b['bell'], self.beat * bell_delay, 0.33, 5000, 600) * 0.55
        sends = (bell * 0.35 + b['reed'] * 0.45 + b['perc'] * 0.25 + b['drums'] * 0.12 + b['fx'] * 0.5)
        hall = E.fdn_reverb(E.hp(sends, 250), rt=2.4, damp=5200, pre=0.025) * verb
        mix = (b['kick'] * E.db(lv['kick'])
               + E.hp(b['drums'], 120) * E.db(lv['drums'])
               + E.hp(b['bass'], 28) * sc * E.db(lv['bass'])
               + E.hp(bell, 180) * sc_soft * E.db(lv['bell'])
               + E.hp(b['reed'], 200) * sc_soft * E.db(lv['reed'])
               + E.hp(b['perc'], 150) * E.db(lv['perc'])
               + b['fx'] * E.db(lv['fx'])
               + b['pad'] * sc * E.db(lv['pad'])
               + hall * sc_soft * 0.9)
        self.stems = {k: v for k, v in b.items()}
        return mix


def limiter(x, ceiling_db=-1.0, look=0.003, rel=0.08):
    """true-peak lookahead limiter: 4x oversampled peak detection, gain dips land before the peak, smooth release"""
    from scipy import signal
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    up = signal.resample_poly(x, 4, 1, axis=0)
    pk = np.abs(up).max(1).reshape(-1, 4).max(1)[:len(x)]
    gt = np.minimum(1, E.db(ceiling_db) / np.maximum(pk, 1e-9))
    la = int(look * SR)
    g = minimum_filter1d(gt, 2 * la + 1)
    a = np.exp(-1 / (rel * SR)); out = np.empty_like(g); cur = 1.0
    for i in range(len(g)):
        gi = g[i]
        cur = gi if gi < cur else gi + (cur - gi) * a
        out[i] = cur
    out = uniform_filter1d(out, la)
    out = np.minimum(out, minimum_filter1d(gt, 3))
    return x * out[:, None], out


def master(mix, target_lufs=-10.5, ceiling_db=-1.0, glue=True):
    import pyloudnorm as pyln
    from scipy.ndimage import uniform_filter1d
    x = E.shelf(mix, 9000, 1.0, True)
    x = E.shelf(x, 90, 0.8, False)
    if glue:   # gentle 1.6:1 RMS glue above -16 dB
        rms = np.sqrt(uniform_filter1d((x ** 2).mean(1), int(0.05 * SR)) + 1e-12)
        over = np.maximum(0, 20 * np.log10(rms) + 16)
        gr = E.db(-over * (1 - 1 / 1.6)); x = x * uniform_filter1d(gr, int(0.02 * SR))[:, None]
    meter = pyln.Meter(SR)
    gain = 0.0
    for _ in range(4):                       # find the input gain that lands on target AFTER limiting
        y, g = limiter(x * E.db(gain), ceiling_db - 0.1)
        L = meter.integrated_loudness(y); gain += target_lufs - L
        if abs(target_lufs - L) < 0.05:
            break
    y, g = limiter(x * E.db(gain), ceiling_db - 0.1)
    master.gr = 20 * np.log10(g)
    return y, meter.integrated_loudness(y)
