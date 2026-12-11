"""Render, mix and master THE BOY WHO CHANGED MEDICINE — 1922.

  python3 render.py                 # full render -> ../THE_BOY_WHO_CHANGED_MEDICINE_FINAL.wav, ../stems/, beat map ...
  python3 render.py --preview A B   # render only seconds A..B (scratch, for listening tests)

Mix architecture (from the TETANUS engine): every track is rendered dry, grouped into 8 stems, each stem gets its
own sends into one hall and one room (so stems carry their own reverb), the master gain curve (glue compressor +
4x-oversampled look-ahead true-peak limiter) is computed on the full mix and applied identically to every stem:
    sum(stems) == FINAL  (to 24-bit rounding).
"""
import os
import sys
import json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln

from dsp import (SR, BPM, BEAT, BAR, SIX, DURATION, N_BARS, SWING, pan, place, make_ir, convolve_st,
                 sidechain_env, compressor_gain, limiter_gain, filt, butter, db, softclip, t16)
import instruments as ins
import vcsl
from score import build, SECTIONS, CH, T

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, ".."))
NAME = "THE_BOY_WHO_CHANGED_MEDICINE"
N = int(round(DURATION * SR))
TARGET_LUFS = float(os.environ.get("TARGET_LUFS", -13.0))
CEILING = -1.2

STEMS = {
    "01_KICK_SUB": ["kick", "kick_lp", "ghost", "sub"],
    "02_DRUMS_PERC": ["clap", "snare", "roll", "hat", "ohat", "shaker", "tamb", "wood", "crash", "frame", "timp"],
    "03_HEARTBEAT": ["heart"],
    "04_BASS": ["bass", "upbass"],
    "05_PIANO": ["piano", "piano_intro"],
    "06_VIOLINS": ["violin", "violin2", "spicc", "cello"],
    "07_PIZZICATO": ["pizz"],
    "08_GLOCKENSPIEL": ["glock"],
}

GAINS = {  # dB, per track (pre-send)
    "kick": -1.0, "kick_lp": -3.0, "ghost": -9.0, "sub": -8.0,
    "clap": -3.0, "snare": -12.0, "roll": -11.0, "hat": -13.0, "ohat": -16.0, "shaker": -11.0, "tamb": -16.0,
    "wood": -14.0, "crash": -15.0, "frame": -13.0, "timp": -11.0,
    "heart": 0.0,
    "bass": -1.5, "upbass": -4.0,
    "piano": 0.5, "piano_intro": -1.0,
    "violin": -11.0, "violin2": -16.0, "spicc": -10.0, "cello": -16.0,
    "pizz": 1.5,
    "glock": -5.0,
}
SENDS = {  # (hall dB, room dB)
    "violin": (-12, -20), "violin2": (-10, -20), "spicc": (-14, -18), "cello": (-9, None),
    "piano": (-15, -18), "piano_intro": (-13, -16), "pizz": (-13, -20), "glock": (-9, None),
    "clap": (-17, -12), "snare": (-17, -12), "roll": (-16, -14), "wood": (-16, -14), "crash": (-15, None),
    "tamb": (None, -16), "timp": (-12, None), "frame": (None, -14), "upbass": (None, -20),
}
# section dynamics (dB at each bar start; linear ramps inside RAMP bars, 25 ms steps elsewhere). Applied to every stem
# before the master so the stems still sum to FINAL. The finale is the loudest part; the insulin bars breathe.
AUTO = {0: 1.0, 2: 0.0, 9: 0.4, 17: 0.9, 23: -0.2, 24: 0.0, 25: -0.5, 26: -0.2, 27: 1.9, 35: 1.9}
RAMP = {25, 26}

NO_DUCK = {"kick", "kick_lp", "ghost", "sub", "heart", "clap", "snare", "roll", "crash", "timp", "frame"}

KIT = {
    "clap_solo": "Idiophones/Struck Idiophones/Claps/SoloClap_vl*.wav",
    "rope": "Membranophones/Struck Membranophones/Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_Main_vl*.wav",
    "hat_c": "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitC_v*.wav",
    "hat_o": "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitO*.wav",
    "tamb": "Idiophones/Struck Idiophones/Tambourine 1/Tamb1_Hit_v*.wav",
    "wood": "Idiophones/Struck Idiophones/Woodblock/wood_click_f*.wav",
    "crash": "Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_hit_stick_f*.wav",
    "timp_roll": "Membranophones/Struck Membranophones/Timpani 1/Roll/Timpani1_Roll_v5_rr1_Sum.wav",
}


def st(n=N):
    return np.zeros((n, 2))


def mono_to_bus(events, fn, p=0.0, n=N):
    bus = st(n)
    for e in events:
        place(bus, pan(fn(e), p), e["t"])
    return bus


# --------------------------------------------------------------------------------------------- tracks
def render_piano(events, rng, inst="piano"):
    """per-note sampled piano, panned by pitch like a real instrument (bass left, treble right)."""
    L = np.zeros(N + 4 * SR)
    R = np.zeros(N + 4 * SR)
    for e in events:
        y = vcsl.piano_note(e["midi"], e["dur"], e["vel"], inst=inst, pedal=e.get("pedal", False), rng=rng)
        p = float(np.clip((e["midi"] - 62) / 40.0, -0.45, 0.45))
        th = (p + 1) * np.pi / 4
        i0 = max(int(round(e["t"] * SR)), 0)
        j = min(len(y), len(L) - i0)
        L[i0:i0 + j] += y[:j] * np.cos(th)
        R[i0:i0 + j] += y[:j] * np.sin(th)
    out = np.stack([L[:N], R[:N]], axis=1)
    out = filt(out, "peak", 240, 0.9, -4.0)            # upright boxiness down (250 Hz octave was 3 dB above the refs)
    out = filt(out, "peak", 3200, 0.9, 1.5)            # hammer presence
    return out


def gramophone(x):
    """1922 record colour for the opening hook: band-limited, a little saturated, narrow."""
    y = butter(x, "high", 300, order=2)
    y = butter(y, "low", 3600, order=4)
    y = filt(y, "peak", 1400, 0.8, 3.0)
    y = softclip(y * 2.0, 1.4) / 2.0
    m = y.mean(axis=1, keepdims=True)
    y = m + (y - m) * 0.35
    return y * 1.6


def gliss_events(g, rng):
    """a real white-key glissando: notes accelerate slightly, velocity rises."""
    white = [m for m in range(g["lo"], g["hi"] + 1) if m % 12 in (0, 2, 4, 5, 7, 9, 11)]
    n = len(white)
    ev = []
    for i, m in enumerate(white):
        u = i / max(1, n - 1)
        ev.append(dict(t=g["t"] + g["dur"] * (u ** 1.12) * 0.97 + rng.normal(0, 0.002), dur=0.12, midi=m,
                       vel=g["vel"] * (0.65 + 0.45 * u), pedal=False))
    return ev


def render_all(seed=1922, which=None):
    E, M = build(seed)
    rng = np.random.default_rng(seed + 1)
    tr = {}
    need = lambda k: which is None or k in which

    # ---------------- strings
    if need("violin"):
        v = ins.render_fiddle(E["violin"], N, seed=3)
        v2 = ins.render_fiddle([dict(e, t=e["t"] + 0.011, midi=e["midi"] + 0.07) for e in E["violin"]], N, seed=33,
                               vib=0.85)
        tr["violin"] = pan(v, -0.08) + pan(v2, 0.3) * db(-7)          # soloist + a quiet desk partner
    if need("violin2"):
        tr["violin2"] = pan(ins.render_fiddle(E["violin2"], N, seed=4, vib=0.8), 0.38)
    if need("spicc"):
        tr["spicc"] = pan(ins.render_fiddle(E["spicc"], N, seed=5), -0.3)
    if need("cello"):
        tr["cello"] = pan(ins.render_fiddle(E["cello"], N, seed=8, body="cello"), 0.05)
    if need("pizz"):
        a = ins.render_pizz([e for i, e in enumerate(E["pizz"]) if i % 2 == 0], N, seed=7)
        b = ins.render_pizz([e for i, e in enumerate(E["pizz"]) if i % 2 == 1], N, seed=17)
        tr["pizz"] = pan(a, -0.4) + pan(b, 0.4)
    if need("upbass"):
        tr["upbass"] = pan(ins.render_pizz(E["upbass"], N, seed=13, body="cello"), 0.0)

    # ---------------- piano
    if need("piano"):
        pe = list(E["piano"])
        for g in E["gliss"]:
            pe += gliss_events(g, rng)
        E["piano"] = sorted(pe, key=lambda e: e["t"])        # the MIDI export then holds every played note
        tr["piano"] = render_piano(pe, rng)
    if need("piano_intro"):
        pi = render_piano(E["piano_intro"], rng)
        tr["piano_intro"] = gramophone(pi)

    # ---------------- glockenspiel
    if need("glock"):
        G = vcsl.glock()
        bus = st()
        for e in E["glock"]:
            layer = 2 if e["vel"] > 0.6 else 1
            z = G.pick(layer, e["midi"])
            x = vcsl.onset_trim(vcsl.load(z["path"]))
            y = vcsl.resample_play(x, 2 ** ((e["midi"] - z["midi"]) / 12), int(2.2 * SR)) / (z["peak"] + 1e-9)
            y *= np.exp(-np.arange(len(y)) / SR / 0.9)
            place(bus, pan(y * e["vel"], 0.25 if e["midi"] > 90 else 0.1), e["t"])
        tr["glock"] = butter(bus, "low", 9000, order=2)

    # ---------------- bass
    if need("bass"):
        tr["bass"] = pan(ins.render_bass(E["bass"], N), 0.0)
    if need("sub"):
        tr["sub"] = mono_to_bus(E["sub"], lambda e: ins.sub_boom(e["vel"]))

    # ---------------- drums
    if need("kick"):
        tr["kick"] = mono_to_bus(E["kick"], lambda e: ins.kick(e["vel"], rng))
    if need("kick_lp"):
        tr["kick_lp"] = mono_to_bus(E["kick_lp"], lambda e: butter(ins.kick(e["vel"], rng), "low", e["fc"], 2))
    if need("ghost"):
        tr["ghost"] = mono_to_bus(E["ghost"], lambda e: ins.kick(e["vel"], rng, tail_hz=62.0, length=0.2))
    if need("clap"):
        def clap(e):
            a = vcsl.sample_hit(KIT["clap_solo"], 1.0, rng)
            b = ins.clap(1.0, rng) * 1.3
            n = max(len(a), len(b))
            y = np.zeros(n)
            y[:len(a)] += a * 0.8
            y[:len(b)] += b
            return butter(y, "band", [250, 9500]) * e["vel"]
        tr["clap"] = mono_to_bus(E["clap"], clap, 0.0)
    if need("snare"):
        tr["snare"] = mono_to_bus(E["snare"], lambda e: butter(vcsl.sample_hit(KIT["rope"], e["vel"], rng), "high", 150), 0.04)
    if need("roll"):
        tr["roll"] = mono_to_bus(E["roll"], lambda e: butter(vcsl.sample_hit(KIT["rope"], e["vel"], rng), "high", 150), -0.06)
    if need("hat"):
        tr["hat"] = mono_to_bus(E["hat"], lambda e: butter(vcsl.sample_hit(KIT["hat_c"], e["vel"], rng)[:int(0.12 * SR)], "band", [600, 10500]), 0.32)
    if need("ohat"):
        def ohat(e):
            x = vcsl.sample_hit(KIT["hat_o"], e["vel"], rng)[:int(0.3 * SR)]
            x = x * np.exp(-np.arange(len(x)) / SR / 0.09)           # choked by the next closed hat
            return butter(x, "band", [600, 10500])
        tr["ohat"] = mono_to_bus(E["ohat"], ohat, 0.32)
    if need("shaker"):
        tr["shaker"] = mono_to_bus(E["shaker"], lambda e: butter(ins.shaker(e["vel"], rng), "low", 10500), -0.45)
    if need("tamb"):
        tr["tamb"] = mono_to_bus(E["tamb"], lambda e: butter(vcsl.sample_hit(KIT["tamb"], e["vel"], rng)[:int(0.25 * SR)], "low", 10500), 0.5)
    if need("wood"):
        tr["wood"] = mono_to_bus(E["wood"], lambda e: vcsl.sample_hit(KIT["wood"], e["vel"], rng), -0.2)
    if need("crash"):
        tr["crash"] = mono_to_bus(E["crash"], lambda e: butter(vcsl.sample_hit(KIT["crash"], e["vel"], rng)[:int(2.5 * SR)], "band", [350, 10000]), 0.0)
        tr["crash"][:, 1] = np.roll(tr["crash"][:, 1], 24)
    if need("frame"):
        tr["frame"] = mono_to_bus(E["frame"], lambda e: ins.frame_drum(e["vel"], rng, f=130), -0.15)
    if need("timp"):
        def timp(e):
            x = vcsl.onset_trim(vcsl.load(os.path.join(vcsl.VCSL, KIT["timp_roll"])))
            y = vcsl.resample_play(x, 2 ** ((e["midi"] - 41.79) / 12), int((e["dur"] + 0.05) * SR))
            y = y / (np.abs(y).max() + 1e-9)
            u = np.linspace(0, 1, len(y))
            y *= (0.15 + 0.85 * u ** 1.6)
            y[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
            return butter(y, "low", 1400) * e["vel"]
        tr["timp"] = mono_to_bus(E["timp"], timp, 0.0)
    if need("heart"):
        tr["heart"] = mono_to_bus(E["heart"], lambda e: ins.heartbeat(e["vel"], rng, dub_delay=e["gap"], dub=e["dub"]))
    kick_times = [e["t"] for e in E["kick"]] + [e["t"] for e in E["kick_lp"]]
    return tr, E, M, kick_times


# --------------------------------------------------------------------------------------------- mix
def automation():
    bars = sorted(AUTO)
    g = np.zeros(N)
    tt = np.arange(N) / SR
    for i, b in enumerate(bars[:-1]):
        t0, t1 = T(b, 0), T(bars[i + 1], 0) if bars[i + 1] < N_BARS else DURATION
        sel = (tt >= t0) & (tt < t1)
        if b in RAMP:
            u = (tt[sel] - t0) / (t1 - t0)
            g[sel] = AUTO[b] + (AUTO[bars[i + 1]] - AUTO[b]) * u
        else:
            g[sel] = AUTO[b]
    k = int(0.025 * SR)
    g = np.convolve(np.pad(g, (k, k), mode="edge"), np.ones(k) / k, mode="same")[k:-k]
    return db(g)


def mix(tr, kick_times, gains=None):
    g_all = {**GAINS, **(gains or {})}
    hall = make_ir(1.6, predelay=0.02, bright=0.8, seed=31, width=1.0)
    room = make_ir(0.5, predelay=0.006, bright=0.9, seed=32, er_density=20, er_time=0.03, width=0.8)
    duck_bass = sidechain_env(kick_times, N, 9.0, release=0.13)
    duck_inst = sidechain_env(kick_times, N, 2.5, release=0.16)
    duck_rev = sidechain_env(kick_times, N, 4.0, release=0.2)
    stems = {}
    for sname, keys in STEMS.items():
        dry, hin, rin = st(), st(), st()
        present = False
        for k in keys:
            if k not in tr:
                continue
            present = True
            y = tr[k] * db(g_all[k])
            if k == "bass":
                y = y * duck_bass[:, None]
            elif k == "upbass":
                y = y * duck_inst[:, None]
            elif k not in NO_DUCK:
                y = y * duck_inst[:, None]
            dry += y
            h, r = SENDS.get(k, (None, None))
            if h is not None:
                hin += y * db(h)
            if r is not None:
                rin += y * db(r)
        if not present:
            continue
        wet = st()
        if np.any(hin):
            wet += convolve_st(hin, hall)
        if np.any(rin):
            wet += convolve_st(rin, room)
        wet = butter(wet, "high", 220) * duck_rev[:, None]
        x = dry + wet
        # master-bus tone, applied per stem (linear, so the stems still sum to the mix)
        x = butter(x, "high", 26, order=2)
        x = filt(x, "peak", 260, 0.8, -3.0)                 # de-mud (was 3.5 dB above the references)
        x = filt(x, "peak", 2400, 0.6, 2.5)                 # presence (1-4 kHz was 3-5 dB under TETANUS)
        x = filt(x, "highshelf", 7000, 0.7, 1.0)
        lo = butter(x, "low", 120, order=4)                 # mono below 120 Hz
        x = x + (lo.mean(axis=1, keepdims=True) - lo)
        stems[sname] = x * AUTO_G[:, None]
    return stems


AUTO_G = automation()


def master(stems, target=TARGET_LUFS):
    meter = pyln.Meter(SR)
    full = sum(stems.values())
    norm = db(-16.0 - meter.integrated_loudness(full))
    stems = {k: v * norm for k, v in stems.items()}
    full = full * norm
    det = np.max(np.abs(full), axis=1)
    glue = compressor_gain(det, -9.0, 1.8, 0.012, 0.16, knee=8.0)
    pre = 1.0
    for _ in range(6):
        y = full * (glue * pre)[:, None]
        det_all = np.concatenate([y] + [s * (glue * pre)[:, None] for s in stems.values()], axis=1)
        lim = limiter_gain(det_all, ceiling_db=CEILING)
        out = y * lim[:, None]
        L = meter.integrated_loudness(out)
        pre *= db(target - L)
    gain = glue * pre * lim
    info = dict(glue_max_db=round(-20 * np.log10(glue.min()), 2), lim_max_db=round(-20 * np.log10(lim.min()), 2),
                lim_p99_db=round(-20 * np.log10(np.percentile(lim, 1)), 2), makeup_db=round(20 * np.log10(pre), 2))
    fi = np.minimum(np.arange(N) / (0.004 * SR), 1)
    tl = 0.6                                                 # tail: the final chord rings, then a soft fade
    x = np.clip((np.arange(N) / SR - (DURATION - tl)) / tl, 0, 1)
    fo = np.cos(x * np.pi / 2) ** 1.5
    gain = gain * fi * fo
    return {k: v * gain[:, None] for k, v in stems.items()}, info


# --------------------------------------------------------------------------------------------- exports
def tpdf(x, rng):
    lsb = 1.0 / (2 ** 23)
    return x + (rng.uniform(-0.5, 0.5, x.shape) + rng.uniform(-0.5, 0.5, x.shape)) * lsb


def write_audio(final, stems_m):
    rng = np.random.default_rng(5)
    sf.write(os.path.join(OUT, f"{NAME}_FINAL.wav"), tpdf(final, rng), SR, subtype="PCM_24")
    sd = os.path.join(OUT, "stems")
    os.makedirs(sd, exist_ok=True)
    for k, v in stems_m.items():
        sf.write(os.path.join(sd, f"BWCM_STEM_{k}.wav"), tpdf(v, rng), SR, subtype="PCM_24")


def main():
    if "--preview" in sys.argv:
        i = sys.argv.index("--preview")
        a, b = float(sys.argv[i + 1]), float(sys.argv[i + 2])
    cache = os.environ.get("BWCM_TRACK_CACHE", "/tmp/bwcm_tracks.pkl")
    if "--reuse" in sys.argv and os.path.exists(cache):
        import pickle
        tr, E, M, kicks = pickle.load(open(cache, "rb"))
        only = os.environ.get("BWCM_RERENDER")            # e.g. "violin,piano": re-render just these tracks
        if only:
            tr2, E, M, kicks = render_all(which=set(only.split(",")))
            tr.update(tr2)
            pickle.dump((tr, E, M, kicks), open(cache, "wb"), protocol=4)
    else:
        tr, E, M, kicks = render_all()
        import pickle
        pickle.dump((tr, E, M, kicks), open(cache, "wb"), protocol=4)
    stems = mix(tr, kicks)
    stems_m, info = master(stems)
    final = sum(stems_m.values())
    meter = pyln.Meter(SR)
    print("master:", info)
    print("LUFS", round(meter.integrated_loudness(final), 2), "peak dBFS", round(20 * np.log10(np.abs(final).max()), 2))
    for k, v in stems_m.items():
        print(f"  {k:18s} {meter.integrated_loudness(v):6.1f} LUFS")
    if "--preview" in sys.argv:
        pd = os.environ.get("PREVIEW_DIR", "/tmp")
        sf.write(os.path.join(pd, "preview.wav"), final[int(a * SR):int(b * SR)], SR, subtype="PCM_24")
        os.makedirs(os.path.join(pd, "stems"), exist_ok=True)
        for k, v in stems_m.items():
            sf.write(os.path.join(pd, "stems", k + ".wav"), v[int(a * SR):int(b * SR)], SR, subtype="PCM_16")
        return
    write_audio(final, stems_m)
    import beatmap_export
    beatmap_export.export(E, M, final, stems_m, OUT, NAME)


if __name__ == "__main__":
    main()
