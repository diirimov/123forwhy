"""
Render THE POSSESSED NUNS — 1632.
  - sampled instruments (harpsichord, bells, plucked/woodwind, organ pad) via FluidSynth + FluidR3 GM
  - synthesized pipe organ (additive, with chiff + tremulant), church bells (Hemony-style partials),
    bass, drums, wooden/metallic percussion, reversed organ, impacts, risers
  - convolution "stone nave" reverb, sidechain, bus EQ/compression, mastering limiter
Output: 48 kHz / 24-bit stereo WAV.
"""
import os, sys, subprocess, tempfile
import numpy as np
import soundfile as sf
import mido
from scipy import signal
from pedalboard import (Pedalboard, HighpassFilter, LowpassFilter, LowShelfFilter, HighShelfFilter,
                        PeakFilter, Compressor, Delay, Chorus)

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import score as S

SR = 48000
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
WORK = os.environ.get('WORK', os.path.join(tempfile.gettempdir(), 'nuns_work'))
os.makedirs(WORK, exist_ok=True)
rng = np.random.default_rng(7)

N, HITS = S.compose()
LEN = int(S.END_TIME * SR)


def mtof(p):
    return 440.0 * 2 ** ((p - 69) / 12.0)


def place(buf, x, t, gain=1.0):
    i = int(round(t * SR))
    if i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * gain


def pan(mono, p):  # p in -1..1, constant-power
    a = (p + 1) * np.pi / 4
    return np.stack([mono * np.cos(a), mono * np.sin(a)], axis=0)


def env_adsr(n, a, d, s, r, total):
    """sample-count envelope; total = note length in samples incl. release"""
    e = np.zeros(n)
    A = max(1, int(a * SR)); D = max(1, int(d * SR)); R = max(1, int(r * SR))
    hold = max(0, total - R)
    t = np.arange(n)
    e = np.where(t < A, t / A, 1.0)
    e = np.where((t >= A) & (t < A + D), 1 - (1 - s) * (t - A) / D, e)
    e = np.where(t >= A + D, s, e)
    rel = np.clip((t - hold) / R, 0, 1)
    e = e * (1 - rel)
    return e


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), 0.99)], 'bandpass', output='sos')
    return signal.sosfilt(sos, x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f / (SR / 2), 'highpass', output='sos'), x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, min(f / (SR / 2), 0.99), 'lowpass', output='sos'), x)


# ======================================================================= FluidSynth stems
GM = {'harp': 6, 'tbell': 14, 'pad': 19, 'shawm': 68, 'recorder': 74, 'dulcimer': 15, 'pizz': 45}


def render_gm(inst, notes, program, transpose=0):
    mid = mido.MidiFile(ticks_per_beat=960)
    tr = mido.MidiTrack(); mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=500000, time=0))  # 1 s = 1920 ticks
    tr.append(mido.Message('program_change', program=program, channel=0, time=0))
    tr.append(mido.Message('control_change', control=7, value=110, channel=0, time=0))
    tr.append(mido.Message('control_change', control=91, value=0, channel=0, time=0))
    tr.append(mido.Message('control_change', control=93, value=0, channel=0, time=0))
    ev = []
    for n in notes:
        on = int(round(n['t'] * 1920)); off = int(round((n['t'] + n['d']) * 1920))
        vel = int(np.clip(round(20 + 107 * n['v']), 1, 127))
        ev.append((on, 1, n['p'] + transpose, vel))
        ev.append((max(off, on + 1), 0, n['p'] + transpose, 0))
    ev.sort(key=lambda e: (e[0], e[1]))
    last = 0
    for tk, kind, p, v in ev:
        tr.append(mido.Message('note_on' if kind else 'note_off', note=int(p), velocity=v, channel=0, time=tk - last))
        last = tk
    end = int(S.END_TIME * 1920) + 1920 * 3
    tr.append(mido.Message('control_change', control=64, value=0, channel=0, time=max(0, end - last)))
    mp = os.path.join(WORK, f'{inst}.mid'); wp = os.path.join(WORK, f'{inst}_gm.wav')
    mid.save(mp)
    subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.6', '-r', str(SR), '-F', wp, '-T', 'wav', '-O', 'float',
                    '-o', 'synth.reverb.active=0', '-o', 'synth.chorus.active=0', SF2, mp],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x, sr = sf.read(wp, always_2d=True)
    assert sr == SR
    x = x.T
    out = np.zeros((2, LEN))
    n = min(LEN, x.shape[1]); out[:, :n] = x[:, :n]
    return out


# ======================================================================= synthesized instruments
ORGAN_REG = [(1, 1.0), (2, 0.62), (3, 0.30), (4, 0.42), (5, 0.07), (6, 0.2), (8, 0.16), (10, 0.05), (12, 0.08), (16, 0.04)]


def organ_note(p, dur, vel, reg=ORGAN_REG, bright=1.0):
    f = mtof(p)
    rel = 0.09
    n = int((dur + rel + 0.02) * SR)
    t = np.arange(n) / SR
    out_l = np.zeros(n); out_r = np.zeros(n)
    trem = 1 + 0.018 * np.sin(2 * np.pi * 5.3 * t + rng.random() * 6)
    for h, a in reg:
        fh = f * h
        if fh > 15000:
            continue
        a = a * (bright ** (np.log2(h)))
        for side, det in ((0, -1.6), (1, 1.6)):
            ph = rng.random() * 2 * np.pi
            fr = fh * 2 ** ((det + rng.normal(0, 0.6)) / 1200)
            s = a * np.sin(2 * np.pi * fr * t + ph)
            if side == 0: out_l += s
            else: out_r += s
    e = env_adsr(n, 0.012 + 0.006 * rng.random(), 0.05, 0.86, rel, int(dur * SR) + int(rel * SR))
    # chiff: breathy transient at pipe speech
    ch = bp(rng.normal(0, 1, n), min(f * 2.5, 9000), min(f * 6, 14000)) * np.exp(-t / 0.018) * 0.55
    # attack overshoot for articulation (slight "spit")
    acc = 1 + 0.35 * np.exp(-t / 0.03)
    L = (out_l * trem * acc + ch) * e
    R = (out_r * trem * acc + ch * 0.9) * e
    g = vel ** 1.3 * 0.11
    return np.stack([L, R]) * g


def render_organ(notes, reg=ORGAN_REG, bright=1.0):
    out = np.zeros((2, LEN))
    for n in notes:
        x = organ_note(n['p'], n['d'], n['v'], reg, bright)
        i = int(n['t'] * SR); m = min(x.shape[1], LEN - i)
        if m > 0: out[:, i:i + m] += x[:, :m]
    return out


# Hemony-style church bell partials: ratio to prime, amplitude, decay seconds
BELL = [(0.5, 0.9, 5.0), (1.0, 0.75, 3.2), (1.19, 0.55, 2.6), (1.5, 0.28, 1.8), (2.0, 0.95, 2.2),
        (2.52, 0.32, 1.3), (2.66, 0.22, 1.1), (3.0, 0.25, 0.9), (4.0, 0.22, 0.6), (5.33, 0.12, 0.35), (6.7, 0.08, 0.25)]


def church_bell(p, vel, length=5.0):
    f = mtof(p)
    n = int(length * SR); t = np.arange(n) / SR
    L = np.zeros(n); R = np.zeros(n)
    for r, a, d in BELL:
        fr = f * r
        if fr > 16000: continue
        beat = 0.4 + rng.random() * 1.2
        L += a * np.sin(2 * np.pi * (fr - beat / 2) * t + rng.random() * 6) * np.exp(-t / d)
        R += a * np.sin(2 * np.pi * (fr + beat / 2) * t + rng.random() * 6) * np.exp(-t / d)
    strike = lp(rng.normal(0, 1, n), 4000) * np.exp(-t / 0.006) * 1.5
    att = np.minimum(1, t / 0.002)
    fade = np.minimum(1, (length - t) / 0.5)
    return np.stack([(L + strike) * att * fade, (R + strike) * att * fade]) * 0.09 * vel


def bass_note(p, dur, vel):
    f = mtof(p)
    rel = 0.03
    n = int((dur + rel) * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * f * t)
    saw = np.zeros(n)
    for h in range(2, 26):
        if f * h > 5000: break
        saw += (1 / h) * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (6 + 2.2 * h) * (0.7 + 0.6 * (1 - vel)))
    x = sub * 1.0 + saw * 1.4
    x = np.tanh(1.6 * x) / np.tanh(1.6)
    e = env_adsr(n, 0.003, 0.18, 0.7, rel, int(dur * SR) + int(rel * SR))
    return x * e * (0.25 + 0.75 * vel) * 0.32


def kick(v, lpf=False):
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 47 + 115 * np.exp(-t / 0.032) + 30 * np.exp(-t / 0.005)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.21) * np.minimum(1, t / 0.0015)
    click = hp(rng.normal(0, 1, n), 2500) * np.exp(-t / 0.0025) * 0.35
    knock = np.sin(2 * np.pi * 380 * t) * np.exp(-t / 0.012) * 0.25
    x = np.tanh(2.2 * (body + click + knock)) * 0.62
    if lpf: x = lp(x, 700)
    return x * v


def clap(v, small=False):
    n = int(0.35 * SR); t = np.arange(n) / SR
    nz = rng.normal(0, 1, n)
    e = np.zeros(n)
    offs = [0, 0.008, 0.017] if not small else [0]
    for o in offs:
        e += np.where(t >= o, np.exp(-(t - o) / 0.005), 0) * (t >= o)
    e += np.exp(-t / (0.11 if not small else 0.045)) * 0.55
    x = bp(nz, 850, 3800) * e
    body = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.05) * 0.5   # frame-drum skin
    slap = bp(nz, 300, 900) * np.exp(-t / 0.03) * 0.6
    return (x + body + slap) * 0.33 * v


def hat(v, open_=False):
    n = int((0.25 if open_ else 0.08) * SR); t = np.arange(n) / SR
    met = np.zeros(n)
    for fr in 540 * np.array([1, 1.342, 1.2312, 1.6532, 1.9523, 2.1523]):
        met += signal.square(2 * np.pi * fr * t + rng.random() * 6)
    x = hp(met * 0.25 + rng.normal(0, 1, n), 7000, 3)
    return x * np.exp(-t / (0.09 if open_ else 0.022)) * 0.16 * v


def shaker(v):
    n = int(0.09 * SR); t = np.arange(n) / SR
    x = bp(rng.normal(0, 1, n), 4500, 11000)
    e = np.minimum(1, t / 0.012) * np.exp(-t / 0.03)
    return x * e * 0.13 * v


def wood(v, hi=True):
    n = int(0.12 * SR); t = np.arange(n) / SR
    f0 = (1180 if hi else 760) * (1 + rng.normal(0, 0.006))
    x = np.sin(2 * np.pi * f0 * t) * np.exp(-t / 0.035) + 0.45 * np.sin(2 * np.pi * f0 * 2.72 * t) * np.exp(-t / 0.012)
    x += bp(rng.normal(0, 1, n), 2000, 6000) * np.exp(-t / 0.002) * 0.6
    return x * 0.22 * v


def castanet(v):
    n = int(0.05 * SR); t = np.arange(n) / SR
    x = bp(rng.normal(0, 1, n), 2500, 5500, 3) * np.exp(-t / 0.006)
    x += np.sin(2 * np.pi * 2100 * t) * np.exp(-t / 0.008) * 0.5
    return x * 0.3 * v


def rim(v):
    n = int(0.1 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 520 * t) * np.exp(-t / 0.025) + bp(rng.normal(0, 1, n), 1500, 6000) * np.exp(-t / 0.006)
    return x * 0.24 * v


def tom(v, pitch=1):
    f = [82, 110, 146][pitch]
    n = int(0.5 * SR); t = np.arange(n) / SR
    fr = f * (1 + 0.55 * np.exp(-t / 0.04))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.22)
    x += bp(rng.normal(0, 1, n), 200, 1600) * np.exp(-t / 0.03) * 0.5
    return np.tanh(1.5 * x) * 0.4 * v


def frame(v):
    n = int(0.4 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (120 + 40 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.16)
    x += bp(rng.normal(0, 1, n), 400, 2500) * np.exp(-t / 0.04) * 0.4
    return x * 0.3 * v


def rattle(v, length=0.5):
    """sistrum-like metallic rattle: a cloud of tiny inharmonic jingle grains, swelling then dying"""
    n = int(length * SR); out = np.zeros(n)
    k = int(60 * length) + 8
    gl = int(0.03 * SR); tg = np.arange(gl) / SR
    for i in range(k):
        pos = (i / k) ** 0.8
        st = int(pos * (n - gl))
        g = np.zeros(gl)
        for fr in rng.uniform(4200, 9800, 3):
            g += np.sin(2 * np.pi * fr * tg + rng.random() * 6)
        amp = np.sin(np.pi * min(0.999, pos)) ** 0.7 * (0.6 + 0.4 * rng.random())
        out[st:st + gl] += g * np.exp(-tg / 0.006) * amp
    return hp(out, 3000) * 0.07 * v


def impact(v, soft=False):
    n = int(3.0 * SR); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (38 + 40 * np.exp(-t / 0.08)) * t) * np.exp(-t / (0.9 if not soft else 0.5))
    thud = lp(rng.normal(0, 1, n), 300) * np.exp(-t / 0.08) * 1.5
    metal = 0
    if not soft:
        for fr in (231.0, 347.3, 518.9, 733.1):
            metal = metal + np.sin(2 * np.pi * fr * t + rng.random() * 6) * np.exp(-t / 0.7) * 0.12
    x = np.tanh(1.4 * (boom + thud + metal)) * 0.55 * v
    return x


def riser(v, length):
    """rhythmic tension: filtered noise, gated in 16ths then 32nds, sweeping upward"""
    n = int(length * SR); t = np.arange(n) / SR
    nz = rng.normal(0, 1, n)
    out = np.zeros(n)
    blk = 2048
    for i in range(0, n, blk):
        pos = i / n
        fc = 400 * (12000 / 400) ** pos
        seg = nz[i:i + blk + 512]
        y = bp(seg, fc * 0.7, min(fc * 1.4, 20000), 2)[:blk]
        out[i:i + len(y)] = y[:min(blk, n - i)]
    rate = np.where(t < length * 0.55, 1 / S.S16, 2 / S.S16)
    gate = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * np.cumsum(rate) / SR / 2 * 2))
    gate = lp(gate, 200, 1)
    amp = (t / length) ** 2.2
    return out * gate * amp * 0.12 * v


def revorgan(v, chord, beats):
    """short organ chord into the nave, reversed: the reverb bloom swells up and is sucked into the downbeat"""
    dur = beats * 4 * S.S16
    root, iv = S.CH[chord]
    ps = [root + i for i in iv] + [root + 12, root - 12]
    hit_len = 0.35
    n = int((hit_len + 4.2) * SR)
    x = np.zeros((2, n))
    for p in ps:
        y = organ_note(p, hit_len, 0.75)
        x[:, :y.shape[1]] += y
    x = convolve_reverb(np.pad(x, ((0, 0), (0, 0))), IR_NAVE, wet=1.0, dry=0.35)
    x = x[:, ::-1]
    x = x[:, -int(dur * SR):]
    tt = np.linspace(0, 1, x.shape[1])
    x = x * tt ** 1.2
    x = x / (np.abs(x).max() + 1e-9) * 0.5
    return hp(x, 160) * v


# ======================================================================= reverb
def make_ir(rt60, length, predelay=0.012, bright=6000, er=True, seed=1):
    r = np.random.default_rng(seed)
    n = int(length * SR); t = np.arange(n) / SR
    ir = np.zeros((2, n))
    for c in range(2):
        nz = r.normal(0, 1, n)
        # frequency dependent decay: blend two bands with different decays
        lo = lp(nz, 1200) * np.exp(-6.91 * t / rt60)
        hi = hp(nz, 1200) * np.exp(-6.91 * t / (rt60 * 0.55))
        y = lp(lo + hi * 0.7, bright)
        if er:
            for k in range(14):
                d = predelay + r.uniform(0.004, 0.09)
                i = int(d * SR)
                y[i] += r.uniform(-1, 1) * 2.5 * np.exp(-d / 0.08)
        y[:int(predelay * SR)] = 0
        ir[c] = y
    ir /= np.sqrt(np.sum(ir ** 2) / 2)
    return ir


IR_NAVE = make_ir(3.4, 4.2, predelay=0.028, bright=7000, seed=11)
IR_ROOM = make_ir(0.85, 1.2, predelay=0.006, bright=9000, seed=5)


def convolve_reverb(x, ir, wet=0.3, dry=1.0):
    y = np.zeros((2, x.shape[1] + ir.shape[1] - 1))
    for c in range(2):
        y[c] = signal.fftconvolve(x[c], ir[c])
    y = y[:, :x.shape[1]]
    return x * dry + y * wet


def pb(board, x):
    return board(x.astype(np.float32), SR).astype(np.float64)


# ======================================================================= build stems
def render_hits(kinds, fn):
    out = np.zeros(LEN)
    for k in kinds:
        for h in HITS.get(k, []):
            place(out, fn(k, h), h['t'])
    return out


def drum_voice(k, h):
    v = h['v']
    if k == 'kick': return kick(v, h.get('lp', False))
    if k == 'clap': return clap(v, h.get('small', False))
    if k == 'hat': return hat(v, h.get('open', False))
    if k == 'shaker': return shaker(v)
    if k == 'wood': return wood(v, h.get('hi', True))
    if k == 'castanet': return castanet(v)
    if k == 'rim': return rim(v)
    if k == 'tom': return tom(v, h.get('pitch', 1))
    if k == 'frame': return frame(v)
    raise KeyError(k)


def build():
    st = {}
    print('fluidsynth stems...')
    for inst, prog in GM.items():
        if inst in N:
            st[inst] = render_gm(inst, N[inst], prog)
    print('organ...')
    st['organ'] = render_organ(N.get('organ', []))
    st['organ_ped'] = render_organ(N.get('organ_ped', []),
                                   reg=[(1, 1.0), (2, 0.5), (3, 0.15), (4, 0.2)], bright=0.8)
    print('bass...')
    b = np.zeros(LEN)
    for n in N['bass']:
        place(b, bass_note(n['p'], n['d'], n['v']), n['t'])
    st['bass'] = np.stack([b, b])
    print('drums...')
    st['kick'] = pan(render_hits(['kick'], drum_voice), 0)
    st['clap'] = pan(render_hits(['clap'], drum_voice), 0)
    st['frame'] = pan(render_hits(['frame', 'tom'], drum_voice), 0.1)
    st['hat'] = pan(render_hits(['hat'], drum_voice), 0.25)
    st['shaker'] = pan(render_hits(['shaker'], drum_voice), -0.35)
    wl = np.zeros(LEN); wr = np.zeros(LEN)
    for h in HITS.get('wood', []):
        x = wood(h['v'], h.get('hi', True))
        if h.get('hi', True): place(wl, x, h['t'], 0.85); place(wr, x, h['t'], 0.4)
        else: place(wl, x, h['t'], 0.4); place(wr, x, h['t'], 0.85)
    for h in HITS.get('castanet', []):
        x = castanet(h['v']); place(wl, x, h['t'], 0.5); place(wr, x, h['t'], 0.9)
    for h in HITS.get('rim', []):
        x = rim(h['v']); place(wl, x, h['t'], 0.7); place(wr, x, h['t'], 0.7)
    st['wood'] = np.stack([wl, wr])
    print('bells / fx...')
    cb = np.zeros((2, LEN))
    for h in HITS.get('cbell', []):
        x = church_bell(h['pitch'], h['v'])
        i = int(h['t'] * SR); m = min(x.shape[1], LEN - i)
        if m > 0: cb[:, i:i + m] += x[:, :m]
    st['cbell'] = cb
    fx = np.zeros((2, LEN))
    for h in HITS.get('rattle', []):
        x = rattle(h['v'], h.get('length', 0.5)); place(fx[0], x, h['t'], 0.8); place(fx[1], x, h['t'] + 0.011, 0.6)
    st['rattle'] = fx
    imp = np.zeros(LEN)
    for h in HITS.get('impact', []):
        place(imp, impact(h['v'], h.get('soft', False)), h['t'])
    st['impact'] = np.stack([imp, imp])
    rs = np.zeros((2, LEN))
    for h in HITS.get('riser', []):
        x = riser(h['v'], h['length']); place(rs[0], x, h['t']); place(rs[1], np.roll(x, 300), h['t'])
    st['riser'] = rs
    ro = np.zeros((2, LEN))
    for h in HITS.get('revorgan', []):
        x = revorgan(h['v'], h['chord'], h['beats'])
        st_i = int(h['t'] * SR) - x.shape[1]
        a = max(0, st_i); bb = min(LEN, int(h['t'] * SR))
        ro[:, a:bb] += x[:, a - st_i: bb - st_i]
    st['revorgan'] = ro
    return st


def sidechain_curve(depth, rel=0.16):
    g = np.ones(LEN)
    t = np.arange(int(rel * 1.6 * SR)) / SR
    shape = 1 - depth * np.exp(-((t - 0.004).clip(0)) / (rel / 3)) * np.minimum(1, t / 0.004 + 0.3)
    for h in HITS['kick']:
        i = int(h['t'] * SR); m = min(len(shape), LEN - i)
        if m > 0:
            g[i:i + m] = np.minimum(g[i:i + m], 1 - (1 - shape[:m]) * min(1, h['v'] * 1.1))
    return g


# ======================================================================= mix
LEVEL = {  # target *active* RMS in dB (RMS over the passages where the part actually plays)
    'harp': -15.5, 'tbell': -25.0, 'pad': -25.0, 'shawm': -19.5, 'recorder': -18.0, 'dulcimer': -22.0,
    'pizz': -24.0, 'organ': -14.5, 'organ_ped': -27.0, 'bass': -14.5, 'kick': -13.0, 'clap': -19.0,
    'frame': -23.0, 'hat': -26.0, 'shaker': -30.0, 'wood': -23.5, 'cbell': -21.0, 'rattle': -28.0,
    'impact': -17.0, 'riser': -26.0, 'revorgan': -21.0,
}


def active_rms_db(x, win=0.05, floor=35.0):
    m = np.mean(x ** 2, axis=0)
    w = int(win * SR); nw = len(m) // w
    e = m[:nw * w].reshape(nw, w).mean(axis=1)
    if e.max() <= 0: return -120.0
    edb = 10 * np.log10(e + 1e-20)
    act = e[edb > edb.max() - floor]
    return 10 * np.log10(act.mean())


PAN = {'harp': -0.22, 'tbell': 0.15, 'shawm': 0.35, 'recorder': 0.3, 'dulcimer': -0.4, 'pizz': 0.3}
NAVE_SEND = {'harp': 0.16, 'tbell': 0.35, 'pad': 0.35, 'shawm': 0.25, 'recorder': 0.3, 'dulcimer': 0.25,
             'pizz': 0.12, 'organ': 0.24, 'organ_ped': 0.2, 'cbell': 0.45, 'clap': 0.08, 'wood': 0.06,
             'rattle': 0.3, 'impact': 0.4, 'frame': 0.1}
ROOM_SEND = {'kick': 0.05, 'clap': 0.22, 'hat': 0.1, 'shaker': 0.12, 'wood': 0.22, 'frame': 0.2,
             'harp': 0.1, 'pizz': 0.15}


def db(x): return 10 ** (x / 20)


def process(st):
    out = {}
    for k, x in st.items():
        if k in PAN:  # GM stems are centred mono-ish: re-pan + widen a little
            m = x.mean(axis=0)
            x = pan(m, PAN[k]) + 0.12 * np.stack([np.roll(m, 240), -np.roll(m, 240)])
        if k == 'harp':
            x = pb(Pedalboard([HighpassFilter(180), PeakFilter(400, -2.5, 1.0), PeakFilter(3200, 2.0, 0.8),
                               HighShelfFilter(9000, 1.5)]), x)
            echo = pb(Pedalboard([Delay(delay_seconds=3 * S.S16, feedback=0.25, mix=1.0), HighpassFilter(600),
                                  LowpassFilter(6000)]), x)
            x = x + 0.14 * np.stack([echo[1], echo[0]])
        elif k == 'organ':
            x = pb(Pedalboard([HighpassFilter(140), PeakFilter(300, -3.0, 0.9), PeakFilter(2500, 1.5, 1.0),
                               LowpassFilter(12000), Compressor(-16, 2.5, 8, 120)]), x)
        elif k == 'organ_ped':
            x = pb(Pedalboard([HighpassFilter(45), LowpassFilter(900)]), x)
        elif k == 'pad':
            x = pb(Pedalboard([HighpassFilter(220), PeakFilter(500, -3, 0.8), LowpassFilter(7000)]), x)
        elif k == 'bass':
            x = pb(Pedalboard([HighpassFilter(32), LowShelfFilter(70, 1.5), PeakFilter(250, -2.5, 1.0),
                               LowpassFilter(4500), Compressor(-18, 3.5, 4, 90)]), x)
        elif k == 'kick':
            x = pb(Pedalboard([HighpassFilter(30), PeakFilter(55, 2.0, 1.2), PeakFilter(320, -3.5, 1.0),
                               PeakFilter(3500, 2.0, 1.0)]), x)
        elif k in ('shawm', 'recorder', 'dulcimer'):
            x = pb(Pedalboard([HighpassFilter(250), PeakFilter(1800, 1.0, 1.0), LowpassFilter(11000)]), x)
        elif k == 'pizz':
            x = pb(Pedalboard([HighpassFilter(150), PeakFilter(350, -2, 1.0)]), x)
        elif k == 'tbell':
            x = pb(Pedalboard([HighpassFilter(250), PeakFilter(900, -1.5, 1.0)]), x)
        elif k == 'cbell':
            x = pb(Pedalboard([HighpassFilter(90), PeakFilter(250, -2.0, 0.8)]), x)
        elif k == 'clap':
            x = pb(Pedalboard([HighpassFilter(150), Compressor(-14, 3, 2, 80)]), x)
        elif k == 'impact':
            x = pb(Pedalboard([HighpassFilter(28)]), x)
        out[k] = x * db(LEVEL[k] - active_rms_db(x))
    # sidechain
    sc_bass = sidechain_curve(0.6)
    sc_soft = sidechain_curve(0.28)
    out['bass'] *= sc_bass
    for k in ('pad', 'organ_ped', 'revorgan', 'pizz'):
        out[k] = out[k] * sc_soft
    # reverb sends
    nave_in = sum(out[k] * v for k, v in NAVE_SEND.items() if k in out)
    room_in = sum(out[k] * v for k, v in ROOM_SEND.items() if k in out)
    nave = convolve_reverb(pb(Pedalboard([HighpassFilter(280), LowpassFilter(8000)]), nave_in), IR_NAVE, wet=1, dry=0)
    room = convolve_reverb(pb(Pedalboard([HighpassFilter(200)]), room_in), IR_ROOM, wet=1, dry=0)
    nave = pb(Pedalboard([HighpassFilter(260), PeakFilter(500, -3, 0.7)]), nave) * sc_soft
    room = pb(Pedalboard([HighpassFilter(220)]), room)
    out['_nave'] = nave * db(-3)
    out['_room'] = room * db(-6)
    return out


# macro-dynamics: (bar, dB) keyframes, linearly interpolated — gives the track its arc
ARC = [(0, -3.5), (1.9, -3.0), (2, -2.6), (5.9, -2.2), (6, -1.6), (9.9, -1.2), (10, -1.6), (11.9, -0.3),
       (12, 0.0), (17.9, 0.6), (18, -0.4), (21.9, 0.0), (22, 0.3), (22.9, 0.8), (23, 1.6), (28.9, 2.4),
       (29, -0.6), (32.9, -0.4), (33, -0.8), (36, -2.0), (36.9, -2.0)]


def arc_curve():
    ts = np.array([S.T(int(b)) + (b - int(b)) * S.BARLEN[min(int(b), 35)] * S.S16 for b, _ in ARC])
    ds = np.array([d for _, d in ARC])
    t = np.arange(LEN) / SR
    return db(np.interp(t, ts, ds))


def mono_bass(x, fc=120):
    mid = (x[0] + x[1]) / 2; side = (x[0] - x[1]) / 2
    side = hp(side, fc, 4)
    return np.stack([mid + side, mid - side])


def master(mix):
    mix = mono_bass(mix) * arc_curve()
    x = pb(Pedalboard([HighpassFilter(24), PeakFilter(220, -1.0, 0.7), HighShelfFilter(11000, 1.2),
                       Compressor(threshold_db=-12, ratio=1.8, attack_ms=25, release_ms=180)]), mix)
    # gentle saturation for glue
    x = np.tanh(x * 1.15) / 1.15
    # loudness target then lookahead limiter
    return x


def limiter(x, ceiling_db=-1.2, look_ms=2.5, rel_ms=80):
    c = db(ceiling_db)
    up = signal.resample_poly(x, 4, 1, axis=1)
    peak = np.max(np.abs(up), axis=0)
    peak = peak.reshape(-1, 4).max(axis=1)[:x.shape[1]]
    need = np.minimum(1.0, c / np.maximum(peak, 1e-9))
    la = int(look_ms / 1000 * SR)
    from scipy.ndimage import minimum_filter1d
    g = minimum_filter1d(need, size=2 * la + 1, origin=0)
    # smooth release (one-pole on gain going up), instant-ish attack via lookahead min
    a = np.exp(-1 / (rel_ms / 1000 * SR))
    from scipy.signal import lfilter
    # attack smoothing: moving average over lookahead window keeps it click-free
    k = np.ones(la) / la
    g2 = np.convolve(g, k, mode='same')
    g2 = np.minimum(g2, g)
    # release
    out = np.empty_like(g2); cur = 1.0
    for i in range(len(g2)):  # fast enough at 48k*66
        gi = g2[i]
        cur = gi if gi < cur else a * cur + (1 - a) * gi
        out[i] = cur
    return x * out


def integrated_lufs(x):
    import pyloudnorm as pyln
    return pyln.Meter(SR).integrated_loudness(x.T)


def main(target_lufs=-10.5, outpath=None):
    st = build()
    np.save(os.path.join(WORK, 'stems_keys.npy'), np.array(list(st.keys())))
    pr = process(st)
    mix = sum(pr.values())
    m = master(mix)
    # loudness normalise pre-limiter (iterate twice since limiter lowers loudness)
    for _ in range(3):
        cur = integrated_lufs(limiter(m))
        m = m * db(target_lufs - cur)
    final = limiter(m)
    gr = 20 * np.log10(np.maximum(np.abs(final).max(axis=0), 1e-9) / np.maximum(np.abs(m).max(axis=0), 1e-9))
    act = np.abs(m).max(axis=0) > 1e-3
    print('limiter GR: max %.1f dB, >2dB %.1f%% of time, >4dB %.1f%%' % (-gr[act].min(), 100*np.mean(gr[act] < -2), 100*np.mean(gr[act] < -4)))
    # fade tail
    tail = int(0.35 * SR)
    final[:, -tail:] *= np.linspace(1, 0, tail) ** 2
    up = signal.resample_poly(final, 4, 1, axis=1)
    print('LUFS', round(integrated_lufs(final), 2), 'sample peak dBFS', round(20 * np.log10(np.abs(final).max()), 2),
          'true peak dBTP', round(20 * np.log10(np.abs(up).max()), 2), 'duration', round(final.shape[1] / SR, 2))
    # TPDF dither to 24 bit
    lsb = 1 / (2 ** 23)
    final = final + (rng.random(final.shape) - rng.random(final.shape)) * lsb
    outpath = outpath or os.path.join(HERE, 'THE_POSSESSED_NUNS_FINAL.wav')
    sf.write(outpath, final.T, SR, subtype='PCM_24')
    # stem RMS report for mix balancing
    for k, v in pr.items():
        print(f'  {k:10s} active rms {active_rms_db(v):6.1f} dB  peak {20*np.log10(np.abs(v).max()+1e-12):6.1f}')
    np.save(os.path.join(WORK, 'mix_pre.npy'), mix.astype(np.float32))
    return outpath


if __name__ == '__main__':
    main()
