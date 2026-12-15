"""Render the three ALZHEIMER'S hook previews (48 kHz / 24-bit WAV + beat JSON, optional stems).

usage:  python3 render_hooks.py OUTDIR [1 2 3]          (ALZ_STEMS=1 also writes stems)
"""
import os, sys, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal
from dsp import (SR, midi_hz, db, filt, butter, pan, softclip, make_ir, convolve_st, sidechain_env,
                 limiter_gain, compressor_gain)
from instruments import (render_fiddle, render_dulcimer, render_pizz, render_bass, kick as synth_kick,
                         clap as synth_clap)
from alz_inst import render_music_box, render_accordion, render_ensemble, tape, gentle_crackle
import samples as S
import hooks as H

TARGET_LUFS = -13.0
CEILING = -1.2


# ------------------------------------------------------------------------------------------- grid
class Grid:
    def __init__(self, bpm, swing=0.5):
        self.bpm, self.swing = bpm, swing
        self.s16 = 60.0 / bpm / 4
        self.bar = self.s16 * 16

    def t(self, bar, step):
        base = bar * self.bar + step * self.s16
        frac = step - np.floor(step)
        if frac == 0 and int(step) % 2 == 1:
            base += (self.swing - 0.5) * 2 * self.s16
        return base


def st(x):
    return np.stack([x, x], axis=1) if x.ndim == 1 else x


def P(x, p, width=0.0):
    return pan(x, p, width) if x.ndim == 1 else x


def add(bus, clip, t, g=1.0, p=0.0):
    clip = pan(clip, p) if clip.ndim == 1 else clip
    i0 = int(round(t * SR))
    if i0 < 0:
        clip = clip[-i0:]; i0 = 0
    i1 = min(i0 + len(clip), len(bus))
    if i1 > i0:
        bus[i0:i1] += clip[:i1 - i0] * g


def delay_st(x, t_l, t_r, fb=0.3, mix=0.25, lp=4500, hp=500):
    """ping-pong-ish stereo delay with filtered feedback"""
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
        "rim": M + "Tom 1/TomH_rimS_v*_Mid.wav",
        "cym": I + "Suspended Cymbal 1/susCymb1_hit_stick_*.wav",
        "claves": I + "Claves/Legacy/claves_*.wav",
    }[name]
    k = S.kit(pat)
    if name in ("hatc", "hato", "shaker", "tamb", "cym"):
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


def piano_part(events, grid, n, layer_thr=0.6, damp=0.09, max_len=4.0):
    pno = S.inst("knight")
    out = np.zeros(n + 5 * SR)
    for (bar, step, mi, ln, v) in events:
        lay = "hard" if v >= layer_thr else "soft"
        x, rms = pno.note(mi, lay, max_len=max_len)
        dur = ln * grid.s16
        nd = int(dur * SR)
        if nd < len(x):
            x = x.copy()
            r = int(damp * SR)
            e = np.ones(len(x)); e[nd:nd + r] = np.exp(-np.arange(min(r, len(x) - nd)) / (damp * SR / 5))
            e[nd + r:] = 0
            x *= e
        x = x / (rms + 1e-6) * 0.08 * v
        i0 = int(round(grid.t(bar, step) * SR))
        i1 = min(i0 + len(x), len(out))
        out[i0:i1] += x[:i1 - i0]
    return out[:n]


def harp_part(events, grid, n, vel_mul=1.0):
    hp = S.inst("harp")
    out = np.zeros(n + 4 * SR)
    for (bar, step, mi, ln, v) in events:
        x, rms = hp.note(mi, "f" if v > 0.7 else "mf", max_len=1.6)
        x = x / (rms + 1e-6) * 0.06 * v * vel_mul
        i0 = int(round(grid.t(bar, step) * SR))
        i1 = min(i0 + len(x), len(out))
        out[i0:i1] += x[:i1 - i0]
    return out[:n]


def reed_part(notes, n, musette=13.0, seed=91, rel=0.05, voices=None):
    """musette accordion voice from REAL free-reed samples (VCSL chromatic harmonica): for every note the
    real reed is played three times, centre + a pair detuned +/- `musette` cents (with a few ms of offset),
    which is exactly how the beating musette register of an accordion is built. notes: {t, dur, midi, vel}"""
    hm = S.inst("harmonica")
    rng = np.random.default_rng(seed)
    out = np.zeros(n + 2 * SR)
    for nt in notes:
        lay = "acc" if nt.get("vel", 0.8) > 0.78 else "normal"
        vv = voices or ((0.0, 1.0, 0.0), (musette, 0.72, 0.004), (-musette, 0.72, 0.007))
        for cents, g, off in vv:
            x, rms = hm.note(nt["midi"] + (cents + rng.uniform(-1.5, 1.5)) / 100.0, lay, max_len=nt["dur"] + rel + 0.02)
            x = x.copy()
            nd = int(nt["dur"] * SR)
            if nd < len(x):
                r = len(x) - nd
                x[nd:] *= np.exp(-np.arange(r) / (rel * SR / 4))
            a = int(0.004 * SR)
            x[:a] *= np.linspace(0, 1, a)
            x = x / (rms + 1e-6) * 0.05 * nt.get("vel", 0.8) * g
            i0 = int(round((nt["t"] + off) * SR))
            i1 = min(i0 + len(x), len(out))
            out[i0:i1] += x[:i1 - i0]
    out = filt(out, "peak", 1050, 1.1, 2.5)      # reed chamber
    out = filt(out, "peak", 2600, 1.4, 1.5)
    out = filt(out, "hp", 160, 0.7)
    return out[:n]


def notes_t(events, grid, keys=("bar", "step")):
    """dict events -> instruments' {t, dur, midi, vel, ...}"""
    out = []
    for e in events:
        d = dict(e)
        d["t"] = grid.t(e["bar"], e["step"])
        d["dur"] = e["len"] * grid.s16
        out.append(d)
    return out


def tup_t(events, grid, dur_key=True):
    return [dict(t=grid.t(b, s), dur=ln * grid.s16, midi=mi, vel=v) for (b, s, mi, ln, v) in events]


# ----------------------------------------------------------------------------------------- drums
def drums(ev, grid, n, rng, kick_tail=55.0, kick_len=0.45, clap_layer=0.5, hat_g=1.0):
    D = {k: np.zeros((n, 2)) for k in ("kick", "clap", "hats", "perc")}
    kicks = []
    for (b, s, v) in ev.get("kick", []):
        t = grid.t(b, s); kicks.append(t)
        add(D["kick"], synth_kick(v, rng, tail_hz=kick_tail, length=kick_len) * 0.9, t)
    for (b, s, v) in ev.get("clap", []):
        t = grid.t(b, s)
        add(D["clap"], hit("clap", rng, v * 0.55), t - 0.002, p=rng.uniform(-0.08, 0.08))
        add(D["clap"], synth_clap(v * clap_layer, rng), t, p=0.0)
    for (b, s, v) in ev.get("snare", []):
        add(D["clap"], hit("snare", rng, v * 0.5, 0.35), grid.t(b, s), p=-0.08)
    for (b, s, v) in ev.get("hat", []):
        add(D["hats"], hit("hatc", rng, v * 0.22 * hat_g, 0.12), grid.t(b, s) + rng.uniform(0, 0.003), p=0.32)
    for (b, s, v) in ev.get("ohat", []):
        add(D["hats"], hit("hato", rng, v * 0.2 * hat_g, 0.28), grid.t(b, s), p=0.32)
    for (b, s, v) in ev.get("shaker", []):
        add(D["hats"], hit("shaker", rng, v * 0.16, 0.14), grid.t(b, s) + rng.uniform(-0.002, 0.004), p=-0.38)
    for (b, s, v) in ev.get("tamb", []):
        add(D["hats"], hit("tamb", rng, v * 0.2, 0.3), grid.t(b, s) + rng.uniform(0, 0.004), p=0.42)
    for (b, s, f, v) in ev.get("tom", []):
        add(D["perc"], hit("tom", rng, v * 0.55, 0.5, pitch=[-5, -2, 2][f]), grid.t(b, s), p=[-0.3, 0.0, 0.3][f])
    for (b, s, v) in ev.get("rim", []):
        add(D["perc"], hit("rim", rng, v * 0.2, 0.15, pitch=3), grid.t(b, s), p=-0.25)
    for (b, s, v) in ev.get("cast", []):
        x = hit("claves", rng, v * 0.16, 0.12, pitch=7)
        x = butter(x, "high", 1200)
        add(D["perc"], x, grid.t(b, s), p=0.45)
        add(D["perc"], x * 0.6, grid.t(b, s) + 0.011, p=0.5)       # castanet double click
    for (b, s, v) in ev.get("cym", []):
        add(D["perc"], hit("cym", rng, v * 0.22, 2.4), grid.t(b, s), p=-0.2)
    return D, kicks


# ----------------------------------------------------------------------------------------- mixing
HALL = make_ir(1.9, predelay=0.02, bright=0.8, seed=5, width=1.0)
ROOM = make_ir(0.6, predelay=0.006, bright=0.9, seed=6, width=0.8)


def master(stems, kicks, n, mono_lo=120):
    mix = sum(stems.values())
    # mono low end
    lo = butter(mix.mean(axis=1), "low", mono_lo, order=4)
    side_hi = mix - butter(mix, "low", mono_lo, order=4)
    mix = side_hi + lo[:, None]
    # glue (gentle), then normalise to target LUFS and true-peak limit
    det = mix.mean(axis=1)
    g = compressor_gain(det, -14.0, 1.8, 0.012, 0.18, knee=8.0)
    g = 1 - (1 - g) * 0.7
    mix = mix * g[:, None]
    meter = pyln.Meter(SR)
    for _ in range(3):
        L = meter.integrated_loudness(mix)
        mix = mix * db(TARGET_LUFS - L)
        lg = limiter_gain(mix, CEILING, lookahead=0.004, release=0.09)
        mix = mix * lg[:, None]
    gain_total = None
    return mix, meter.integrated_loudness(mix)


def balance(stems, targets):
    """gain-stage every stem to a target integrated loudness (LUFS); stems without a target keep their level"""
    meter = pyln.Meter(SR)
    rep = {}
    for k, v in stems.items():
        if k in targets and np.max(np.abs(v)) > 1e-7:
            L = meter.integrated_loudness(v)
            stems[k] = v * db(targets[k] - L)
            rep[k] = round(L, 1)
    return rep


def finish(name, grid, n_total, stems, kicks, meta, outdir, hit_bar=7, targets=None):
    if targets:
        balance(stems, targets)
    # fade the final ring-out smoothly into silence (no hard cut)
    t_end = n_total / SR
    fade = np.ones(n_total)
    f0 = int((t_end - 0.45) * SR)
    fade[f0:] = np.cos(np.linspace(0, np.pi / 2, n_total - f0)) ** 2
    for k in stems:
        stems[k] = stems[k][:n_total] * fade[:, None]
    mix, L = master(stems, kicks, n_total)
    # apply the same overall master gain to stems (so stems sum ~ master pre-limiter)
    raw = sum(stems.values())
    k_gain = np.sqrt(np.mean(mix ** 2) / (np.mean(raw ** 2) + 1e-12))
    os.makedirs(outdir, exist_ok=True)
    wav = os.path.join(outdir, f"{name}.wav")
    sf.write(wav, mix.astype(np.float32), SR, subtype="PCM_24")
    if os.environ.get("ALZ_STEMS"):
        sd = os.path.join(outdir, "stems", name); os.makedirs(sd, exist_ok=True)
        for k, v in stems.items():
            sf.write(os.path.join(sd, f"{name}_STEM_{k.upper()}.wav"), (v * k_gain).astype(np.float32), SR,
                     subtype="PCM_24")
    up = signal.resample_poly(mix, 4, 1, axis=0)
    tp = 20 * np.log10(np.max(np.abs(up)) + 1e-12)
    beats = [dict(i=i, t=round(i * grid.s16 * 4, 6), frame60=int(round(i * grid.s16 * 4 * 60)),
                  bar=i // 4 + 1, beat=i % 4 + 1) for i in range(int(hit_bar * 4) + 1)]
    meta.update(dict(file=os.path.basename(wav), duration_s=round(n_total / SR, 3), sample_rate=SR,
                     bit_depth=24, lufs_integrated=round(L, 2), true_peak_dbtp=round(tp, 2),
                     beat_s=round(grid.s16 * 4, 6), bar_s=round(grid.bar, 6), swing=grid.swing,
                     final_hit_s=round(grid.t(hit_bar, 0), 4), beats=beats,
                     kicks=[round(k, 4) for k in kicks]))
    with open(os.path.join(outdir, f"{name}_BEATS.json"), "w") as f:
        json.dump(meta, f, indent=1)
    print(f"{name}: {n_total / SR:.2f} s  {L:.2f} LUFS  TP {tp:.2f} dBTP")
    return mix


def melody_onsets(events, grid):
    return [dict(t=round(grid.t(b, s), 4), bar=b + 1, step=s, midi=mi) for (b, s, mi, ln, v) in events]


# ========================================================================================= HOOK 1
def render_h1(outdir):
    cfg = H.H1; g = Grid(cfg["bpm"], cfg["swing"]); ev = H.hook1()
    rng = np.random.default_rng(101)
    n = int((7 * g.bar + cfg["tail"]) * SR)
    stems = {}
    # music box: bright, slightly right, wide hall + dotted-8th echo
    box = render_music_box(tup_t(ev["box"], g), n, seed=11)
    box = tape(box, wow=0.0006, flutter=0.0, sat=1.1, top=12000, seed=3)
    boxs = pan(box, 0.28) * 1.0
    boxs = delay_st(boxs, g.s16 * 3, g.s16 * 6, fb=0.28, mix=0.09, lp=5000, hp=900)
    stems["musicbox"] = boxs * 1.25 + convolve_st(boxs, HALL) * 0.22
    # vintage upright: melody double (phrase 2) + offbeat pah chords, taped
    pmel = piano_part(ev["piano"], g, n)
    pch = piano_part(ev["pchord"], g, n, layer_thr=0.48, damp=0.06)
    pch = filt(pch, "hp", 180, 0.7)
    pno = pan(tape(pmel, seed=4), -0.3) * 0.9 + pan(tape(pch, seed=5), -0.5) * 0.62
    pno = filt(pno, "peak", 2500, 0.8, 1.5)
    stems["piano"] = pno + convolve_st(pno, ROOM) * 0.18 + convolve_st(pno, HALL) * 0.08
    # warm strings (phrase 2)
    strs = render_ensemble(notes_t(ev["strings"], g), n, desks=3, seed=21, bright=0.65, vib=0.8)
    stems["strings"] = strs * 0.5 + convolve_st(strs, HALL) * 0.3
    # drums
    D, kicks = drums(ev, g, n, rng, kick_tail=55.0)
    # bass: bouncy octaves, sidechained to the kick
    bass = render_bass([dict(d, style="pah") for d in tup_t(ev["bass"], g)], n, seed=7)
    bass = filt(bass, "peak", 110, 1.0, 2.0)
    sc = sidechain_env(kicks, n, 7.0, release=0.12)
    stems["bass"] = st(bass * sc) * 0.62
    stems["kick"] = D["kick"] * 1.0
    stems["clap"] = D["clap"] + convolve_st(D["clap"], ROOM) * 0.15
    stems["hats"] = D["hats"]
    stems["perc"] = D["perc"] + convolve_st(D["perc"], ROOM) * 0.12
    for k in ("piano", "strings", "musicbox"):
        stems[k] = stems[k] * (1 - (1 - sidechain_env(kicks, n, 2.0, release=0.12)))[:, None]
    stems["vintage"] = gentle_crackle(n, rate=6, level=0.0018, seed=9)
    meta = dict(title=cfg["title"], hook=1, bpm=cfg["bpm"], key=cfg["key"], chords_per_bar=cfg["chords"],
                identity="skipping 2-1-2-2-1 music-box figure sequenced up, mirrored, up again; octave bounce bass",
                melody=melody_onsets(ev["box"], g))
    T = dict(kick=-17.5, bass=-19.5, clap=-22.5, hats=-27.0, perc=-27.0, musicbox=-16.0, piano=-21.0,
             strings=-23.5)
    return finish(cfg["name"], g, n, stems, kicks, meta, outdir, targets=T)


# ========================================================================================= HOOK 2
def render_h2(outdir):
    cfg = H.H2; g = Grid(cfg["bpm"], cfg["swing"]); ev = H.hook2()
    rng = np.random.default_rng(202)
    n = int((7 * g.bar + cfg["tail"]) * SR)
    stems = {}
    # riff: real concert harp + KS dulcimer for the bite, left; echo answers on the right
    hrp = harp_part(ev["riff"], g, n, vel_mul=1.0)
    dul = render_dulcimer([dict(t=g.t(b, s), midi=mi, vel=v * 0.8, ring=0.5, hard=1.2) for (b, s, mi, ln, v) in ev["riff"]],
                          n, seed=13, ring=0.5)
    riff = hrp * 1.0 + dul * 0.55
    riff = filt(riff, "peak", 1800, 1.0, 1.5)
    riffs = pan(riff, -0.3)
    riffs = delay_st(riffs, g.s16 * 3, g.s16 * 3, fb=0.3, mix=0.2, lp=4000, hp=600)
    stems["riff"] = riffs + convolve_st(riffs, HALL) * 0.14
    pz = render_pizz(tup_t(ev["pizz"], g), n, seed=17, body="cello")
    stems["pizz"] = pan(pz, 0.42) * 0.55
    # expressive strings: solo violin + 2-desk section double, cello an octave under
    lead_n = notes_t(ev["lead"], g)
    solo = render_fiddle(lead_n, n, seed=19, bright=0.9, vib=1.15)
    sec = render_ensemble(lead_n, n, desks=2, seed=23, bright=0.7, vib=0.9)
    cel = render_fiddle(notes_t(ev["cello"], g), n, seed=29, body="cello", bright=0.8, vib=1.0)
    lead = pan(solo, 0.12) * 0.75 + sec * 0.4 + pan(cel, -0.18) * 0.55
    stems["strings"] = lead + convolve_st(lead, HALL) * 0.3
    pad = render_ensemble(notes_t(ev["pad"], g), n, desks=2, seed=31, body="cello", bright=0.5, vib=0.4)
    stems["pad"] = pad * 0.25 + convolve_st(pad, HALL) * 0.18
    D, kicks = drums(ev, g, n, rng, kick_tail=55.0, kick_len=0.42)
    bass = render_bass([dict(d, style="roll") for d in tup_t(ev["bass"], g)], n, seed=37)
    bass = butter(bass, "low", 900)
    bass = filt(bass, "peak", 80, 1.0, 2.5)
    sc = sidechain_env(kicks, n, 9.0, release=0.1)
    stems["bass"] = st(bass * sc) * 0.66
    stems["kick"] = D["kick"]
    stems["clap"] = D["clap"] + convolve_st(D["clap"], ROOM) * 0.15
    stems["hats"] = D["hats"]
    stems["perc"] = D["perc"] + convolve_st(D["perc"], ROOM) * 0.12
    for k in ("pad", "strings", "riff"):
        stems[k] = stems[k] * sidechain_env(kicks, n, 2.5, release=0.12)[:, None]
    meta = dict(title=cfg["title"], hook=2, bpm=cfg["bpm"], key=cfg["key"], chords_per_bar=cfg["chords"],
                identity="continuous 16th harp/dulcimer riff grouped 3+3+3+3+2+2; bowed line with leaps; rolling off-kick bass",
                melody=[dict(t=round(g.t(e['bar'], e['step']), 4), bar=e['bar'] + 1, step=e['step'], midi=e['midi'])
                        for e in ev["lead"]],
                riff_accents=[round(g.t(b, s), 4) for (b, s, mi, ln, v) in ev["riff"] if v > 0.8])
    T = dict(kick=-17.5, bass=-19.0, clap=-22.0, hats=-26.0, perc=-25.5, riff=-17.5, pizz=-24.5,
             strings=-17.5, pad=-26.0)
    return finish(cfg["name"], g, n, stems, kicks, meta, outdir, targets=T)


# ========================================================================================= HOOK 3
def render_h3(outdir):
    cfg = H.H3; g = Grid(cfg["bpm"], cfg["swing"]); ev = H.hook3()
    rng = np.random.default_rng(303)
    n = int((7 * g.bar + cfg["tail"]) * SR)
    stems = {}
    accn = notes_t(ev["acc"], g)
    # dry ("clarinet") register: one real reed per note. Musette beating read as grit (grit_check -13.5 dB),
    # the dry reed reads -26.6 dB, so the vintage colour comes from tape + room instead of detuned reeds.
    real = reed_part(accn, n, seed=91, voices=((0.0, 1.0, 0.0),))
    syn = render_accordion([dict(d, midi=d["midi"] - 12) for d in accn], n, seed=41, musette=0.0, bright=0.5)
    syn = butter(syn, "low", 1800, order=2)
    rr = np.sqrt(np.mean(real ** 2)) + 1e-9; rs = np.sqrt(np.mean(syn ** 2)) + 1e-9
    acc = real / rr + 0.22 * syn / rs                  # real reed leads; a soft low reed an octave down for body
    acc = butter(acc, "low", 6500, order=2)
    acc = tape(acc, wow=0.0006, flutter=0.0, sat=1.25, top=8500, seed=7)
    accs = pan(acc, -0.06)
    accs = delay_st(accs, g.s16 * 3, g.s16 * 6, fb=0.25, mix=0.1, lp=4000, hp=600)
    stems["accordion"] = accs * 1.0 + convolve_st(accs, ROOM) * 0.2 + convolve_st(accs, HALL) * 0.12
    lhn = notes_t(ev["acc_lh"], g)
    lh = reed_part(lhn, n, seed=93, rel=0.03, voices=((0.0, 1.0, 0.0),))
    lh = filt(tape(lh, seed=8, top=6500), "hp", 200, 0.7)
    stems["acc_chords"] = pan(lh, -0.55) * 0.42 + convolve_st(pan(lh, -0.55), ROOM) * 0.15
    strs = render_ensemble(notes_t(ev["strings"], g), n, desks=4, seed=47, bright=0.6, vib=0.9)
    stems["strings"] = strs * 0.42 + convolve_st(strs, HALL) * 0.3
    pz = render_pizz(tup_t(ev["pizz"], g), n, seed=53)
    stems["pizz"] = pan(pz, 0.6) * 0.45 + convolve_st(pan(pz, 0.6), HALL) * 0.1
    D, kicks = drums(ev, g, n, rng, kick_tail=52.0, kick_len=0.4, clap_layer=0.4)
    bass = render_bass([dict(d, style="pah") for d in tup_t(ev["bass"], g)], n, seed=59)
    bass = filt(bass, "peak", 95, 1.0, 2.0)
    sc = sidechain_env(kicks, n, 7.0, release=0.12)
    stems["bass"] = st(bass * sc) * 0.64
    stems["kick"] = D["kick"]
    stems["clap"] = D["clap"] + convolve_st(D["clap"], ROOM) * 0.15
    stems["hats"] = D["hats"]
    stems["perc"] = D["perc"] + convolve_st(D["perc"], ROOM) * 0.14
    for k in ("strings", "acc_chords"):
        stems[k] = stems[k] * sidechain_env(kicks, n, 2.5, release=0.12)[:, None]
    stems["vintage"] = gentle_crackle(n, rate=5, level=0.0015, seed=19)
    meta = dict(title=cfg["title"], hook=3, bpm=cfg["bpm"], key=cfg["key"], chords_per_bar=cfg["chords"],
                identity="dotted musette turn (note, semitone below, note) opening every bar; chromatic bass A-F#-F-E; swung 16ths",
                melody=[dict(t=round(g.t(e['bar'], e['step']), 4), bar=e['bar'] + 1, step=e['step'], midi=e['midi'])
                        for e in ev["acc"]])
    T = dict(kick=-16.5, bass=-19.5, clap=-22.5, hats=-26.5, perc=-26.0, accordion=-16.0,
             acc_chords=-23.5, strings=-22.0, pizz=-26.0)
    return finish(cfg["name"], g, n, stems, kicks, meta, outdir, targets=T)


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "../"
    which = sys.argv[2:] or ["1", "2", "3"]
    for w in which:
        {"1": render_h1, "2": render_h2, "3": render_h3}[w](out)
