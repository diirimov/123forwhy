"""New instruments for the PTSD hook previews (everything else is the vendored TETANUS / ALZHEIMER'S / COTARD
engine): a general sampled piano (Steinway B grand or Knight upright, optional detuned two-string unison),
an instrumental "breath" (air blown through tuned resonators: a breathy pipe chord that swells in and out; no
voice samples), a heartbeat drum (real muted frame drum + a round sub thump), reversed swells and a worn-tape
"ghost" treatment for echoes."""
import numpy as np
from scipy import signal
from dsp import SR, midi_hz, butter, filt, softclip, svf_tv, smooth_noise
from cotard_inst import _place, _gate, key_offset, heart_lub
from alz_inst import tape
import samples as S


def sampled_piano(notes, n, name="steinway", layers=(("p", 0.0), ("m", 0.5), ("f", 0.8)), cents=0.0, key_cents=0.0,
                  seed=1, damp=0.09, max_len=3.0, spread=0.3, gain=0.08):
    """notes: {t, dur, midi, vel}. cents > 0: every note is a two-string unison `cents` apart, panned apart
    (an out-of-tune piano); key_cents: a fixed tuning error per key. Returns stereo."""
    pno = S.inst(name)
    rng = np.random.default_rng(seed)
    out = np.zeros((n + 4 * SR, 2))
    for nt in notes:
        lay = [l for l, thr in layers if nt["vel"] >= thr][-1]
        ko = key_offset(nt["midi"], key_cents) if key_cents else 0.0
        kc = nt.get("cents", cents)
        voices = ((-1.0, -kc / 2), (1.0, kc / 2)) if kc else ((0.0, 0.0),)
        for side, c in voices:
            x, rms = pno.note(nt["midi"] + (ko + c + rng.uniform(-0.4, 0.4)) / 100.0, lay, max_len=max_len)
            x = _gate(x, nt["dur"], damp) / (rms + 1e-6) * gain * nt["vel"] / np.sqrt(len(voices))
            p = side * spread if kc else float(np.clip((nt["midi"] - 66) / 40.0, -0.3, 0.3))
            th = (p + 1) * np.pi / 4
            t = nt["t"] + rng.uniform(0.0, 0.003)
            _place(out[:, 0], x * np.cos(th), t)
            _place(out[:, 1], x * np.sin(th), t)
    return out[:n]


def breath(n, events, seed=5):
    """events: {t, dur, kind 'in'|'out', vel, notes[midi]}. Air through tuned pipes: band-limited noise drives
    narrow resonators on the chord tones (a breathy pan-pipe chord) plus a little untuned air whose filter
    opens on the way in and closes on the way out. Stereo, slow drift between the channels."""
    rng = np.random.default_rng(seed)
    out = np.zeros((n + SR, 2))
    for e in events:
        m = int(e["dur"] * SR)
        u = np.linspace(0, 1, m)
        if e["kind"] == "in":
            env = np.sin(np.pi * u / 2) ** 2.2 * (1 - u ** 14)
            fc = 500 * 3.6 ** u
        else:
            env = (1 - u) ** 2.0 * np.minimum(u / 0.05, 1)
            fc = 1900 * 0.32 ** u
        for ch in range(2):
            nz = rng.standard_normal(m)
            air = svf_tv(nz, fc, 1.6, 1) * 0.5
            pipes = np.zeros(m)
            for mi in e["notes"]:
                f = float(midi_hz(mi)) * (1 + 0.004 * smooth_noise(m, 3.0, rng))
                pipes += svf_tv(nz, f, 28.0, 1) * 2.2 + svf_tv(nz, f * 2, 30.0, 1) * 0.9
            y = (air + pipes) * env * (1 + 0.12 * smooth_noise(m, 9.0, rng)) * e.get("vel", 0.7) * 0.05
            _place(out[:, ch], y, e["t"])
    out = butter(butter(out, "high", 260), "low", 6500)
    return out[:n]


def heart_drum(vel, rng, deep=False):
    """one heart sound: a real muted frame-drum hit, low-passed, on a round sub thump (no click)"""
    from mixlib import hit
    x = hit("fdm", rng, 1.0, 0.22, pitch=-7 if deep else -4)
    x = butter(x, "low", 420 if deep else 600, order=2)
    sub = heart_lub(1.0, rng)
    k = min(len(x), len(sub))
    y = np.zeros(max(len(x), len(sub)))
    y[:len(x)] += x * 0.75
    y[:len(sub)] += sub * (0.9 if deep else 0.6)
    return y * vel


def reverse_swell(x, length, curve=2.0):
    """x stereo: its first `length` s reversed, with a rising envelope: ends exactly at its last sample"""
    m = min(len(x), int(length * SR))
    y = x[:m][::-1].copy()
    e = np.linspace(0, 1, m) ** curve
    k = int(0.004 * SR)
    e[-k:] *= np.linspace(1, 0, k)
    return y * e[:, None]


def ghost(x, sat=2.5, wow=0.0022, lo=700, hi=3200, seed=7):
    """a worn-tape copy of an instrument: pitch wobble and droop, saturation, narrow band (stereo in/out)"""
    y = tape(x, wow=wow, flutter=0.00012, sat=sat, top=hi, seed=seed)
    return butter(y, "high", lo)


def gate_curve(n, windows, fade_in=0.004, fade_out=0.03, floor=0.0):
    """gain curve that is 1 inside the (t0, t1) windows and `floor` outside, with short fades"""
    g = np.full(n, floor)
    for t0, t1 in windows:
        i0, i1 = max(int(t0 * SR), 0), min(int(t1 * SR), n)
        g[i0:i1] = 1.0
    k = int(max(fade_in, fade_out) * SR)
    # asymmetric smoothing: fast attack, slower release
    a = np.exp(-1 / (fade_in * SR / 3)); r = np.exp(-1 / (fade_out * SR / 3))
    y = np.empty(n); s = g[0]
    for i in range(n):
        c = a if g[i] > s else r
        s = c * s + (1 - c) * g[i]
        y[i] = s
    return y


def music_box(notes, n, seed=41):
    """The ALZHEIMER'S steel-comb music box (alz_inst.music_box_note), with two changes for a lead melody:
    the two beating modes of a tooth start in phase (in the original their random phases could cancel and
    make a note up to 10 dB quieter than its neighbour), and every note is levelled over its first 120 ms, so
    the box body's resonances do not make some pitches louder than others. notes: {t, midi, vel, ring}."""
    from alz_inst import BOX_BODY
    rng = np.random.default_rng(seed)
    out = np.zeros(n + 5 * SR)
    for nt in notes:
        f0 = float(midi_hz(nt["midi"]))
        ring = nt.get("ring") or float(np.clip(1.5 * (523.0 / f0) ** 0.6, 0.6, 2.2))
        k = int((ring * 1.2 + 0.05) * SR)
        t = np.arange(k) / SR
        beat = rng.uniform(0.35, 0.9)
        f = f0 * 2 ** (rng.uniform(-3, 3) / 1200.0)
        y = 0.62 * np.sin(2 * np.pi * f * t) * np.exp(-t / (ring * 0.42))
        y += 0.38 * np.sin(2 * np.pi * (f + beat) * t) * np.exp(-t / (ring * 0.36))
        for r, a, tau in ((5.40, 0.20, 0.050), (8.93, 0.10, 0.026), (13.34, 0.05, 0.014), (2.0, 0.06, 0.25)):
            if f * r < 17000:
                y += a * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6.28)) * np.exp(-t / tau)
        y *= np.minimum(t / 0.0012, 1.0)
        kt = int(0.006 * SR)
        tick = butter(rng.standard_normal(kt), "band", [2500, 7000]) * np.exp(-np.arange(kt) / (0.0012 * SR))
        y[:kt] += tick * 0.09
        y = 0.6 * y + 0.4 * signal.oaconvolve(y, BOX_BODY)[:k]
        y *= 0.25 / (np.sqrt(np.mean(y[:int(0.12 * SR)] ** 2)) + 1e-9)
        _place(out, y * nt.get("vel", 0.8), nt["t"] + rng.uniform(-0.002, 0.004))
    out = filt(out, "hp", 260, 0.7)
    out = filt(out, "peak", 1800, 0.8, 1.5)
    out = filt(out, "highshelf", 9000, 0.7, -4)
    return out[:n]


def solid_bass(notes, n, style="pah"):
    """The TETANUS bass (instruments.bass_note: two polyBLEP saws through an enveloped low-pass + a sub sine)
    with the saws phase-locked to the sub. In the original the saw starts at a random phase, so its fundamental
    adds to or cancels the sub and consecutive notes differ by up to 6 dB; here every note has the same weight.
    notes: {t, dur, midi, vel}."""
    from instruments import _polyblep_saw
    out = np.zeros(n + SR)
    for nt in notes:
        dur, vel = nt["dur"], nt.get("vel", 1.0)
        k = int((dur + 0.03) * SR)
        t = np.arange(k) / SR
        f = np.full(k, float(midi_hz(nt["midi"]))) * (1 + 0.004 * np.exp(-t / 0.01))
        saw = _polyblep_saw(f, 0.5)
        saw2 = _polyblep_saw(f * 1.004, 0.5)
        sub = np.sin(2 * np.pi * np.cumsum(f) / SR)
        fenv = np.exp(-t / (0.05 if style == "pah" else 0.035))
        tone = svf_tv((saw + 0.6 * saw2) * 0.5, 400 + 1700 * vel * fenv, 1.1, 0)
        amp = np.minimum(t / 0.003, 1) * (0.82 + 0.18 * np.exp(-t / 0.05))
        nd = int(dur * SR)
        amp[nd:] *= np.exp(-(t[nd:] - t[nd]) / 0.008)
        _place(out, (softclip(tone * 1.8, 1.5) * 0.55 + sub * 0.75) * amp * vel, nt["t"])
    return out[:n]
