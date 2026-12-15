"""Shared grid / sample-kit / drum / mix / master code for the PTSD hook previews.
Copied from the COTARD hook renderer (same house chain: mono low end, glue compressor, -13 LUFS loudness match,
true-peak limiter at -1.2 dBTP); new percussion kits added. Stems are written unless PTSD_STEMS=0."""
import os, sys, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal
from dsp import SR, db, filt, butter, pan, softclip, make_ir, convolve_st, sidechain_env, limiter_gain, \
    compressor_gain
from instruments import render_pizz, render_bass, kick as synth_kick, clap as synth_clap
from alz_inst import render_music_box, render_ensemble, tape
from cotard_inst import honky_piano, sax_section, render_gut, heart_lub, degrit, degrit_ms
import samples as S

TARGET_LUFS = -13.0
CEILING = -1.2


# ------------------------------------------------------------------------------------------- grid
class Grid:
    """16-step bars. swing8 delays the off-beat 8th (0.5 = straight, 0.63 = electro-swing shuffle);
    swing16 delays the off-beat 16ths. The map is piecewise linear, so 16th grace notes stay in order."""

    def __init__(self, bpm, swing8=0.5, swing16=0.5):
        self.bpm, self.swing8, self.swing16 = bpm, swing8, swing16
        self.s16 = 60.0 / bpm / 4
        self.beat = self.s16 * 4
        self.bar = self.s16 * 16

    def t(self, bar, step):
        bt = int(step // 4)
        p = step - 4 * bt
        if self.swing16 != 0.5:
            e = int(p // 2)
            q = p - 2 * e
            q = 2 * self.swing16 * q if q <= 1 else 2 * self.swing16 + (q - 1) * (2 - 2 * self.swing16)
            p = 2 * e + q
        if self.swing8 != 0.5:
            p = 2 * self.swing8 * p if p <= 2 else 4 * self.swing8 + (p - 2) * (2 - 2 * self.swing8)
        return bar * self.bar + (4 * bt + p) * self.s16


def st(x):
    return np.stack([x, x], axis=1) if x.ndim == 1 else x


def add(bus, clip, t, g=1.0, p=0.0):
    clip = pan(clip, p) if clip.ndim == 1 else clip
    i0 = int(round(t * SR))
    if i0 < 0:
        clip = clip[-i0:]; i0 = 0
    i1 = min(i0 + len(clip), len(bus))
    if i1 > i0:
        bus[i0:i1] += clip[:i1 - i0] * g


def delay_st(x, t_l, t_r, fb=0.3, mix=0.25, lp=4500, hp=500):
    """ping-pong delay with filtered feedback"""
    x = st(x)
    n = len(x)
    out = np.zeros_like(x)
    dl, dr = int(t_l * SR), int(t_r * SR)
    src = butter(butter(x.mean(axis=1), "low", lp), "high", hp)
    tapL, tapR = np.zeros(n), np.zeros(n)
    g = 1.0
    for k in range(1, 6):
        d = dl * k if k % 2 else dr * k
        if d >= n:
            break
        sh = np.concatenate([np.zeros(d), src[:-d]]) * g
        if k % 2:
            tapL += sh
        else:
            tapR += sh
        g *= fb
    out[:, 0] = tapL; out[:, 1] = tapR
    return x + out * mix


def tup_t(events, grid):
    return [dict(t=grid.t(b, s), dur=ln * grid.s16, midi=mi, vel=v) for (b, s, mi, ln, v) in events]


def dict_t(events, grid):
    return [dict(e, t=grid.t(e["bar"], e["step"]), dur=e["len"] * grid.s16) for e in events]


# --------------------------------------------------------------------------------------- samples
_kits = {}


def K(name):
    if name in _kits:
        return _kits[name]
    I, M = "Idiophones/Struck Idiophones/", "Membranophones/Struck Membranophones/"
    pat = {
        "clap": I + "Claps/SoloClap_vl*.wav",
        "hatc": I + "Hi-Hat Cymbal/HiHat_HitC_v*_Mid.wav",
        "hato": I + "Hi-Hat Cymbal/HiHat_HitO_rr*_Mid.wav",
        "shaker": I + "Shaker, Small/Mid_Shaker*_rr*.wav",
        "tamb": I + "Tambourine 1/Tamb1_Hit_v*_Mid.wav",
        "snare": M + "Snare Drum, Modern 1/Snare2_HitSN_v*_Mid.wav",
        "tom": M + "Tom 1/Stick/TomH_HitS_v*_Mid.wav",
        "cym": I + "Suspended Cymbal 1/susCymb1_hit_stick_*.wav",
        "claves": I + "Claves/Claves1_Hit_v*_Mid.wav",
        "fdm": M + "Frame Drum/HDrumL_HitMuted_v*_rr*_Sum.wav",
        "fd": M + "Frame Drum/HDrumL_Hit_v*_rr*_Sum.wav",
        "toml": M + "Tom 2/Stick/TomL_HitS_v*_Mid.wav",
        "tamb2": I + "Tambourine 2/Tamb2_Hit_v*_Mid.wav",
        "sleigh": I + "Sleigh Bells/Sleighbells_Hit_rr*_Mid.wav",
        "tri": I + "Triangles/Triangle1_HitFM_v1_rr*_Mid.wav",
        "rim": M + "Tom 2/TomL_rimS_v*_Mid.wav",
    }[name]
    k = S.kit(pat)
    assert k, f"no samples for {name}: {pat}"
    if name in ("hatc", "hato", "shaker", "tamb", "cym", "tamb2", "sleigh", "tri"):
        k = [butter(x, "low", 11000, order=4) for x in k]
    _kits[name] = k
    return k


def hit(name, rng, vel, length=None, pitch=0.0):
    k = K(name)
    x = k[rng.integers(len(k))]
    if length:
        x = x[:int(length * SR)].copy()
        f = min(len(x), int(0.02 * SR))
        x[-f:] *= np.linspace(1, 0, f)
    if pitch:
        r = 2 ** (pitch / 12)
        x = np.interp(np.arange(int(len(x) / r)) * r, np.arange(len(x)), x)
    return x / (np.max(np.abs(x)) + 1e-9) * vel


def sampler_part(name, events, grid, n, layer_of, gain=0.06, max_len=2.0):
    smp = S.inst(name)
    out = np.zeros(n + 3 * SR)
    for (bar, step, mi, ln, v) in events:
        x, rms = smp.note(mi, layer_of(v), max_len=max_len)
        x = x / (rms + 1e-6) * gain * v
        i0 = int(round(grid.t(bar, step) * SR))
        i1 = min(i0 + len(x), len(out))
        out[i0:i1] += x[:i1 - i0]
    return out[:n]


# ----------------------------------------------------------------------------------------- drums
def drums(ev, grid, n, rng, kick_tail=54.0, kick_len=0.36, clap_layer=0.5, hat_g=1.0):
    D = {k: np.zeros((n, 2)) for k in ("kick", "clap", "hats", "perc")}
    kicks = []
    for (b, s, v) in ev.get("kick", []):
        t = grid.t(b, s); kicks.append(t)
        add(D["kick"], synth_kick(v, rng, tail_hz=kick_tail, length=kick_len) * 0.9, t)
    for (b, s, v) in ev.get("lub", []):
        add(D["kick"], heart_lub(v, rng) * 0.9, grid.t(b, s))
    for (b, s, v) in ev.get("clap", []):
        t = grid.t(b, s)
        add(D["clap"], hit("clap", rng, v * 0.55), t - 0.002, p=rng.uniform(-0.08, 0.08))
        add(D["clap"], synth_clap(v * clap_layer, rng), t, p=0.0)
    for (b, s, v) in ev.get("snare", []):
        add(D["clap"], hit("snare", rng, v * 0.5, 0.3), grid.t(b, s), p=-0.08)
    for (b, s, v) in ev.get("hat", []):
        add(D["hats"], hit("hatc", rng, v * 0.22 * hat_g, 0.1), grid.t(b, s) + rng.uniform(0, 0.003), p=0.3)
    for (b, s, v) in ev.get("ohat", []):
        add(D["hats"], hit("hato", rng, v * 0.2 * hat_g, 0.22), grid.t(b, s), p=0.3)
    for (b, s, v) in ev.get("shaker", []):
        add(D["hats"], hit("shaker", rng, v * 0.16, 0.12), grid.t(b, s) + rng.uniform(-0.002, 0.004), p=-0.38)
    for (b, s, v) in ev.get("tamb", []):
        add(D["hats"], hit("tamb", rng, v * 0.2, 0.25), grid.t(b, s) + rng.uniform(0, 0.004), p=-0.36)
    for (b, s, f, v) in ev.get("tom", []):
        add(D["perc"], hit("tom", rng, v * 0.55, 0.45, pitch=[-7, -3, 1][f]), grid.t(b, s), p=[0.3, 0.0, -0.3][f])
    for (b, s, v) in ev.get("click", []):
        x = butter(hit("claves", rng, v * 0.2, 0.12, pitch=5), "high", 900)
        add(D["perc"], x, grid.t(b, s), p=0.38)
    for (b, s, v) in ev.get("cym", []):
        add(D["perc"], hit("cym", rng, v * 0.2, 2.2), grid.t(b, s), p=-0.2)
    return D, kicks


# ----------------------------------------------------------------------------------------- mixing
HALL = make_ir(1.8, predelay=0.02, bright=0.8, seed=5, width=1.0)
ROOM = make_ir(0.55, predelay=0.006, bright=0.9, seed=6, width=0.8)


def master(stems, n, mono_lo=120):
    mix = sum(stems.values())
    mix = butter(mix, "high", 18, order=2)                      # DC block / infrasonic
    lo = butter(mix.mean(axis=1), "low", mono_lo, order=4)      # mono low end
    mix = mix - butter(mix, "low", mono_lo, order=4) + lo[:, None]
    g = compressor_gain(mix.mean(axis=1), -14.0, 1.8, 0.012, 0.18, knee=8.0)
    mix = mix * (1 - (1 - g) * 0.7)[:, None]                    # gentle glue
    meter = pyln.Meter(SR)
    gr_total = np.ones(len(mix))
    for _ in range(4):                                          # loudness match + true-peak limiter
        L = meter.integrated_loudness(mix)
        mix = mix * db(TARGET_LUFS - L)
        lg = limiter_gain(mix, CEILING, lookahead=0.004, release=0.09)
        gr_total = lg if _ == 0 else gr_total
        mix = mix * lg[:, None]
    fi = int(0.003 * SR)                                        # 3 ms fade-in: no step at sample 0
    mix[:fi] *= np.linspace(0, 1, fi)[:, None]
    gr_db = -20 * np.log10(np.min(gr_total) + 1e-12)
    print(f"   limiter: max gain reduction {gr_db:.1f} dB, "
          f"{100 * np.mean(gr_total < db(-1.0)):.1f} % of samples reduced by more than 1 dB")
    return mix, meter.integrated_loudness(mix)


def balance(stems, targets):
    meter = pyln.Meter(SR)
    for k, v in stems.items():
        if k in targets and np.max(np.abs(v)) > 1e-7:
            stems[k] = v * db(targets[k] - meter.integrated_loudness(v))


def finish(cfg, grid, n_total, stems, kicks, meta, outdir, targets):
    name, hit_bar = cfg["name"], cfg["hit_bar"]
    balance(stems, targets)
    t_end = n_total / SR
    fade = np.ones(n_total)                                     # smooth ring-out, no hard cut
    f0 = int((t_end - 0.45) * SR)
    fade[f0:] = np.cos(np.linspace(0, np.pi / 2, n_total - f0)) ** 2
    for k in stems:
        stems[k] = stems[k][:n_total] * fade[:, None]
    mix, L = master(stems, n_total)
    raw = sum(stems.values())
    k_gain = np.sqrt(np.mean(mix ** 2) / (np.mean(raw ** 2) + 1e-12))
    os.makedirs(outdir, exist_ok=True)
    wav = os.path.join(outdir, f"{name}.wav")
    sf.write(wav, mix.astype(np.float32), SR, subtype="PCM_24")
    if os.environ.get("PTSD_STEMS", "1") != "0":
        sd = os.path.join(outdir, "stems", name); os.makedirs(sd, exist_ok=True)
        for k, v in stems.items():
            sf.write(os.path.join(sd, f"{name}_STEM_{k.upper()}.wav"), (v * k_gain).astype(np.float32), SR,
                     subtype="PCM_24")
    up = signal.resample_poly(mix, 4, 1, axis=0)
    tp = 20 * np.log10(np.max(np.abs(up)) + 1e-12)
    beats = [dict(i=i, t=round(grid.t(i // 4, (i % 4) * 4), 6), frame60=int(round(grid.t(i // 4, (i % 4) * 4) * 60)),
                  bar=i // 4 + 1, beat=i % 4 + 1) for i in range(int(hit_bar * 4) + 1)]
    meta.update(dict(file=os.path.basename(wav), title=cfg["title"], style=cfg["style"], bpm=cfg["bpm"],
                     key=cfg["key"], duration_s=round(n_total / SR, 3), sample_rate=SR, bit_depth=24,
                     lufs_integrated=round(L, 2), true_peak_dbtp=round(tp, 2), beat_s=round(grid.beat, 6),
                     bar_s=round(grid.bar, 6), swing8=grid.swing8, swing16=grid.swing16,
                     final_hit_s=round(grid.t(hit_bar, 0), 4), beats=beats, kicks=[round(k, 4) for k in kicks]))
    with open(os.path.join(outdir, f"{name}_BEATS.json"), "w") as f:
        json.dump(meta, f, indent=1)
    print(f"{name}: {n_total / SR:.2f} s  {L:.2f} LUFS  TP {tp:.2f} dBTP")
    return mix


def onsets(events, grid):
    return [dict(t=round(grid.t(b, s), 4), bar=b + 1, step=s, midi=round(mi, 2)) for (b, s, mi, ln, v) in events]


def duck(x, kicks, n, depth, rel=0.12):
    return x * sidechain_env(kicks, n, depth, release=rel)[:, None]


