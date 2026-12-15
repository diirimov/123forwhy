"""Render the three COTARD SYNDROME hook previews (48 kHz / 24-bit WAV + beat JSON, optional stems).

usage:  python3 render_hooks.py OUTDIR [A B C]          (COTARD_STEMS=1 also writes stems)
"""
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
import hooks as H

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
    }[name]
    k = S.kit(pat)
    assert k, f"no samples for {name}: {pat}"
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
    if os.environ.get("COTARD_STEMS"):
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


# ========================================================================================= HOOK A
def render_A(outdir):
    cfg = H.HA; g = Grid(cfg["bpm"], cfg["swing8"], cfg["swing16"]); ev = H.hookA()
    rng = np.random.default_rng(1101)
    n = int((cfg["hit_bar"] * g.bar + cfg["tail"]) * SR)
    stems = {}
    # lead: detuned upright in right-hand octaves (top voice leads), a touch of saturation, short room
    top = honky_piano(tup_t(ev["lead"], g), n, seed=3, damp=0.06)
    low = honky_piano(tup_t(ev["lead_lo"], g), n, seed=4, damp=0.06)
    lead = top + low
    lead = filt(filt(lead, "hp", 190, 0.7), "hp", 190, 0.7)   # the Knight samples carry a key/soundboard knock <250 Hz
    lead = filt(lead, "peak", 1400, 0.9, 1.5)
    lead = butter(lead, "low", 8500)
    lead = delay_st(lead, g.s16 * 3, g.s16 * 6, fb=0.22, mix=0.07, lp=4500, hp=700)
    lead = lead + convolve_st(lead, ROOM) * 0.16 + convolve_st(lead, HALL) * 0.07
    stems["piano"] = degrit_ms(lead, 15.0, f0=1300.0)          # hammer knock/unison haze out from 1.3 kHz; notes untouched
    lh = honky_piano(tup_t(ev["lh"], g), n, seed=5, layer_thr=0.7, damp=0.05)
    lh = filt(filt(lh, "hp", 170, 0.7), "peak", 300, 1.0, -2.0)
    stems["piano_lh"] = lh + convolve_st(lh, ROOM) * 0.15
    sax = sax_section(dict_t([dict(s, len=s["len"]) for s in ev["sax"]], g), n, seed=7)
    stems["sax"] = sax + convolve_st(sax, ROOM) * 0.18 + convolve_st(sax, HALL) * 0.1
    D, kicks = drums(ev, g, n, rng, kick_tail=54.0, kick_len=0.3, clap_layer=0.45)
    bnotes = tup_t(ev["bass"], g)
    bass = render_bass([dict(d, style="pah") for d in bnotes], n, seed=9)
    thump = render_gut([dict(d, t60=0.45) for d in bnotes], n, seed=13, dark=0.85)   # finger "slap" on top
    bass = filt(bass, "peak", 90, 1.0, 1.5) + thump * 0.35 * np.sqrt(np.mean(bass ** 2) / (np.mean(thump ** 2) + 1e-12))
    bass = butter(bass, "low", 3000)
    sc = sidechain_env(kicks, n, 6.0, release=0.1)
    stems["bass"] = st(bass * sc)
    stems["kick"] = D["kick"]
    stems["clap"] = D["clap"] + convolve_st(D["clap"], ROOM) * 0.15
    stems["hats"] = D["hats"]
    stems["perc"] = D["perc"]
    for k in ("piano_lh", "sax"):
        stems[k] = duck(stems[k], kicks, n, 2.0)
    meta = dict(hook="A", chords_per_bar=cfg["chords"],
                identity="KNOCK: repeated G5 x3 in a swung Charleston rhythm (1, &, & of 2 held), twitch to Ab, "
                         "fall through the blue Gb; tenor-sax stabs answer ('ba-DAP') on the & of 3 and the & of 4",
                melody=onsets([e for e in ev["lead"] if not (e[0] == 6 and e[2] > 72)], g),
                sax_stabs=[round(g.t(s["bar"], s["step"]), 4) for s in ev["sax"]])
    T = dict(kick=-16.0, bass=-18.0, clap=-22.0, hats=-27.5, perc=-30.0, piano=-15.5, piano_lh=-25.5, sax=-21.5)
    return finish(cfg, g, n, stems, kicks, meta, outdir, T)


# ========================================================================================= HOOK B
def render_B(outdir):
    cfg = H.HB; g = Grid(cfg["bpm"], cfg["swing8"], cfg["swing16"]); ev = H.hookB()
    rng = np.random.default_rng(2202)
    n = int((cfg["hit_bar"] * g.bar + cfg["tail"]) * SR)
    stems = {}
    # the heartbeat motif: real concert harp + dark gut-string pluck, dotted-8th ghost echo, hall
    harp = sampler_part("harp", ev["lead"], g, n, lambda v: "f" if v > 0.75 else "mf", gain=0.06, max_len=1.8)
    gut = render_gut([dict(d, dur=max(d["dur"], 0.25)) for d in tup_t(ev["lead"], g)], n, seed=17, t60=1.0, dark=0.6)
    gut *= np.sqrt(np.mean(harp ** 2) / (np.mean(gut ** 2) + 1e-12))
    pl = harp * 0.85 + gut * 0.6
    pl = filt(pl, "peak", 1700, 1.0, 1.5)
    pls = degrit(pan(pl, -0.12), 10.0)                         # finger/string haze out (house de-grit)
    pls = delay_st(pls, g.s16 * 3, g.s16 * 3, fb=0.32, mix=0.2, lp=3800, hp=500)
    stems["pluck"] = pls + convolve_st(pls, HALL) * 0.2
    pz = render_pizz(tup_t(ev["pizz"], g), n, seed=19, body="cello")
    stems["pizz"] = pan(pz, 0.35) + convolve_st(pan(pz, 0.35), ROOM) * 0.12
    pad = render_ensemble(dict_t([dict(e, art="legato") for e in ev["pad"]], g), n, desks=3, seed=23, body="cello",
                          bright=0.45, vib=0.5)
    stems["pad"] = pad + convolve_st(pad, HALL) * 0.35
    D, kicks = drums(ev, g, n, rng, kick_tail=50.0, kick_len=0.36)
    bass = render_bass([dict(d, style="roll") for d in tup_t(ev["bass"], g)], n, seed=29)
    bass = butter(bass, "low", 1100)
    bass = filt(bass, "peak", 75, 1.0, 2.0)
    stems["bass"] = st(bass * sidechain_env(kicks, n, 9.0, release=0.1))
    stems["kick"] = D["kick"]
    stems["clap"] = D["clap"] + convolve_st(D["clap"], ROOM) * 0.15
    stems["hats"] = D["hats"]
    stems["perc"] = D["perc"] + convolve_st(D["perc"], ROOM) * 0.12
    for k, d in (("pad", 4.0), ("pluck", 1.5), ("pizz", 1.5)):
        stems[k] = duck(stems[k], kicks, n, d)
    meta = dict(hook="B", chords_per_bar=cfg["chords"],
                identity="HEARTBEAT: every gesture is a 16th 'lub' snapping onto a dotted-8th 'DUB' (Scotch snap); "
                         "three heartbeats + one long haunting note per bar; 'lub' pre-kick before beats 1 and 3; "
                         "the heart stops on beat 4 of bar 6",
                melody=onsets([e for e in ev["lead"] if e[4] > 0.6 or e[3] != 1], g),
                lub_pre_kicks=[round(g.t(b, s), 4) for (b, s, v) in ev["lub"]],
                heart_stop_s=round(g.t(5, 12), 4))
    T = dict(kick=-16.8, bass=-18.5, clap=-22.0, hats=-27.0, perc=-28.0, pluck=-15.5, pizz=-23.0, pad=-25.0)
    return finish(cfg, g, n, stems, kicks, meta, outdir, T)


# ========================================================================================= HOOK C
def render_C(outdir):
    cfg = H.HC; g = Grid(cfg["bpm"], cfg["swing8"], cfg["swing16"]); ev = H.hookC()
    rng = np.random.default_rng(3303)
    n = int((cfg["hit_bar"] * g.bar + cfg["tail"]) * SR)
    stems = {}
    # a 136 BPM tune needs articulation: each tooth rings ~1.3x its written length (0.22-1.2 s), long at the hit;
    # a note followed by its semitone neighbour (the F#-E#-F# twitch) is cut to its written length, so the
    # twitch is heard instead of being masked by the ringing F#
    bn = sorted(dict_t(ev["box"], g), key=lambda d: d["t"])
    for i, d in enumerate(bn):
        nxt = [e for e in bn[i + 1:] if e["t"] > d["t"] + 1e-3][:1]
        semi = nxt and abs(nxt[0]["midi"] - d["midi"]) < 1.5 and nxt[0]["t"] - d["t"] < d["dur"] + 0.01
        d["ring"] = float(np.clip(d["dur"] * (0.9 if semi else 1.3), 0.22, 1.2))
    box = render_music_box(bn, n, seed=31)
    box = tape(box, wow=0.0004, flutter=0.0, sat=1.1, top=12000, seed=3)
    vib = sampler_part("vibes", ev["vibes"], g, n, lambda v: "med" if v > 0.45 else "soft", gain=0.05, max_len=1.2)
    glk = sampler_part("glock", ev["glock"], g, n, lambda v: "med", gain=0.03, max_len=2.0)
    boxs = pan(box, 0.1)          # no echo: a 3/16 echo of the F# would land exactly on the twitch and the leap
    stems["musicbox"] = boxs + convolve_st(boxs, HALL) * 0.15
    dbl = pan(vib, -0.25) + pan(butter(glk, "low", 9000), 0.3) * 0.6
    stems["vibes"] = dbl + convolve_st(dbl, HALL) * 0.2
    pah = render_pizz(tup_t(ev["pah"], g), n, seed=37, body="violin")
    oom = render_pizz(tup_t(ev["oom"], g), n, seed=41, body="cello")
    stems["waltz"] = pan(pah, 0.4) * 0.8 + pan(oom, -0.1) * 0.55 + convolve_st(pan(pah, 0.4), ROOM) * 0.15
    D, kicks = drums(ev, g, n, rng, kick_tail=52.0, kick_len=0.34)
    bass = render_bass([dict(d, style="roll") for d in tup_t(ev["bass"], g)], n, seed=43)
    bass = butter(bass, "low", 1400)
    bass = filt(bass, "peak", 95, 1.0, 2.0)
    stems["bass"] = st(bass * sidechain_env(kicks, n, 9.0, release=0.1))
    stems["kick"] = D["kick"]
    stems["clap"] = D["clap"] + convolve_st(D["clap"], ROOM) * 0.15
    stems["hats"] = D["hats"]
    stems["perc"] = D["perc"] + convolve_st(D["perc"], ROOM) * 0.1
    for k, d in (("waltz", 2.0), ("vibes", 1.5)):
        stems[k] = duck(stems[k], kicks, n, d)
    meta = dict(hook="C", chords_per_bar=cfg["chords"], cell_chords=cfg["cell_chords"],
                identity="3-beat waltz cell on the music box over a 4/4 beat (polymeter 3:4): cell starts drift "
                         "beat 1 -> 4 -> 3 -> 2 and lock back on bar 4 and on the final hit; raised-4th E# twitch; "
                         "last cell sags 25 cents (wind-down), the hit snaps back in tune",
                melody=[dict(t=round(g.t(e["bar"], e["step"]), 4), bar=e["bar"] + 1, step=e["step"],
                             midi=round(e["midi"], 2)) for e in ev["box"]],
                cell_starts=[round(g.t(*H.cell_pos(k, 0)), 4) for k in range(8)])
    T = dict(kick=-16.0, bass=-18.0, clap=-22.5, hats=-26.0, perc=-27.0, musicbox=-15.0, vibes=-24.5,
             waltz=-22.0)
    return finish(cfg, g, n, stems, kicks, meta, outdir, T)


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "../"
    which = sys.argv[2:] or ["A", "B", "C"]
    for w in which:
        {"A": render_A, "B": render_B, "C": render_C}[w](out)
