"""Render, mix and master TETANUS — THE DEADLY SMILE.

Outputs (../exports):
  TETANUS_FINAL.wav        full master
  TETANUS_MUSIC_ONLY.wav   music stem  } same master gain curve applied to both,
  TETANUS_SFX_STEM.wav     sfx stem    } so MUSIC_ONLY + SFX_STEM == FINAL (sample-exact)
  TETANUS_SYNC_MARKERS.csv / .json and TETANUS_CUE_SHEET.md
"""
import json
import os
import sys
import numpy as np
import soundfile as sf
import pyloudnorm as pyln

from dsp import (SR, DURATION, BEAT, BAR, SIX, pan, place, make_ir, convolve_st, sidechain_env,
                 compressor_gain, limiter_gain, filt, butter, db, softclip)
import instruments as ins
import sfx
from score import build, SECTIONS, SIG_BARS

OUT = os.path.join(os.path.dirname(__file__), "..", "exports")
os.makedirs(OUT, exist_ok=True)
N = int(round(DURATION * SR))
TARGET_LUFS = float(os.environ.get("TARGET_LUFS", -12.5))


def st(n=N):
    return np.zeros((n, 2))


def render_all(seed=2026):
    E, M = build(seed)
    rng = np.random.default_rng(seed + 1)

    # keep the inhale audible: thin out the high percussion during each breath
    breaths = [(e["t"], e["t"] + e["dur"]) for e in E["inhale"]]

    def in_breath(t):
        return any(a - 0.01 <= t <= b + 0.005 for a, b in breaths)

    for k in ("shaker", "tamb", "hat", "ohat", "tink"):
        E[k] = [e for e in E[k] if not in_breath(e["t"])]

    kick_times = [e["t"] for e in E["kick"]]
    tr = {}   # name -> stereo track (dry)

    # ---------------- pitched instruments ----------------
    fid = ins.render_fiddle(E["fiddle"], N, seed=3)
    tr["fiddle"] = pan(fid, -0.08)
    fid2 = ins.render_fiddle(E["fiddle2"], N, seed=4, vib=0.8)
    tr["fiddle2"] = pan(fid2, 0.38)
    drn = ins.render_fiddle(E["drone"], N, seed=8, body="cello")
    tr["drone"] = pan(drn, 0.0)
    dul = ins.render_dulcimer(E["dulcimer"], N)
    tr["dulcimer"] = pan(dul, 0.28, width=0.6)
    pz = ins.render_pizz(E["pizz"], N)
    tr["pizz"] = pan(pz, -0.35, width=0.4)
    cpz = ins.render_pizz(E["cello_pizz"], N, seed=13, body="cello")
    tr["cello_pizz"] = pan(cpz, 0.1)
    bass = ins.render_bass(E["bass"], N)
    tr["bass"] = pan(bass, 0.0)

    # ---------------- drums ----------------
    def hits(key, fn, p=0.0, gain=1.0, **kw):
        bus = st()
        for e in E[key]:
            y = fn(e["vel"], rng, **kw)
            place(bus, pan(y, p), e["t"], gain)
        return bus

    tr["kick"] = hits("kick", lambda v, r: ins.kick(v, r))
    tr["clap"] = hits("clap", ins.clap, 0.0)
    tr["frame"] = hits("frame", ins.frame_drum, -0.15)
    tr["snare"] = hits("snare", ins.snare, 0.05)
    tr["hat"] = hits("hat", ins.hat, 0.3)
    tr["ohat"] = hits("ohat", lambda v, r: ins.hat(v, r, open_=True), 0.3)
    tr["shaker"] = hits("shaker", ins.shaker, -0.45)
    tr["tamb"] = hits("tamb", ins.tambourine, 0.5)
    tr["cymbal"] = hits("cymbal", ins.cymbal, 0.0)
    tr["cymbal"][:, 1] = np.roll(tr["cymbal"][:, 1], 30)

    # ---------------- signature sound design (SFX stem) ----------------
    sx = {}
    sx["anvil"] = hits("anvil", lambda v, r: sfx.anvil(v, r, heavy=True, root_midi=88), 0.05)
    sx["tink"] = hits("tink", lambda v, r: sfx.anvil(v, r, heavy=False, root_midi=95), 0.22)
    bus = st()
    for e in E["ping"]:
        place(bus, pan(sfx.metal_ping(e["vel"], rng, midi=e["midi"] + 12), -0.2), e["t"])
    sx["ping"] = bus
    bus = st()
    for e in E["inhale"]:
        y = sfx.inhale(e["dur"], e["vel"], rng)
        place(bus, pan(y, 0.0), e["t"])
    sx["inhale"] = bus
    bus = st()
    for e in E["chatter"]:
        place(bus, pan(sfx.teeth_chatter(e["n"], vel=1.0, rng=rng), 0.06), e["t"])
    sx["chatter"] = bus
    sx["heart"] = hits("heart", lambda v, r: sfx.heartbeat(v, r), 0.0)
    bus = st()
    for e in E["boom"]:
        place(bus, pan(sfx.sub_boom(e["vel"]), 0.0), e["t"])
    sx["boom"] = bus
    return tr, sx, E, M, kick_times


# --------------------------------------------------------------------------
GAINS_MUSIC = {  # dB
    "kick": -2.0, "bass": -0.5, "fiddle": -8.0, "fiddle2": -12.0, "drone": -18.0,
    "dulcimer": 9.0, "pizz": -6.0, "cello_pizz": -5.0, "clap": -2.0, "frame": -8.0,
    "snare": -4.0, "hat": -7.0, "ohat": -9.0, "shaker": -9.0, "tamb": -7.0, "cymbal": -7.0,
}
GAINS_SFX = {"anvil": 2.0, "tink": -2.0, "ping": -1.0, "inhale": 2.0, "chatter": 18.0,
             "heart": -5.0, "boom": -6.0}
SENDS = {  # (hall send dB, room send dB)
    "fiddle": (-13, -20), "fiddle2": (-11, -20), "drone": (-9, None), "dulcimer": (-12, -20),
    "pizz": (-12, None), "cello_pizz": (-16, None), "clap": (-15, -12), "frame": (None, -14),
    "snare": (-16, -12), "tamb": (None, -16), "cymbal": (-14, None),
    "anvil": (-12, -10), "tink": (-16, -14), "ping": (-10, None), "inhale": (None, -18),
    "chatter": (None, -22),
}


def mix(tr, sx, kick_times, gm=None, gs=None):
    gm = {**GAINS_MUSIC, **(gm or {})}
    gs = {**GAINS_SFX, **(gs or {})}
    hall = make_ir(1.7, predelay=0.018, bright=0.8, seed=31, width=1.0)
    room = make_ir(0.55, predelay=0.006, bright=0.9, seed=32, er_density=20, er_time=0.03,
                   width=0.8)
    duck_bass = sidechain_env(kick_times, N, 9.0, release=0.13)
    duck_inst = sidechain_env(kick_times, N, 2.5, release=0.16)
    duck_rev = sidechain_env(kick_times, N, 4.0, release=0.2)

    def bus(tracks, gains):
        dry = st()
        hall_in = st()
        room_in = st()
        for k, x in tracks.items():
            g = db(gains[k])
            y = x * g
            if k == "bass":
                y = y * duck_bass[:, None]
            elif k not in ("kick", "boom", "heart", "anvil", "inhale", "chatter", "clap",
                           "snare", "frame"):
                y = y * duck_inst[:, None]
            dry += y
            h, r = SENDS.get(k, (None, None))
            if h is not None:
                hall_in += y * db(h)
            if r is not None:
                room_in += y * db(r)
        wet = convolve_st(hall_in, hall) * 1.0 + convolve_st(room_in, room)
        wet = butter(wet, "high", 220)
        wet *= duck_rev[:, None]
        return dry + wet

    music = bus(tr, gm)
    sfxb = bus(sx, gs)
    # mix-bus tone: tight lows, a little air, dark like the benchmark
    def tone(x):
        x = butter(x, "high", 28, order=2)
        x = filt(x, "peak", 300, 0.9, -1.5)     # de-mud
        x = filt(x, "highshelf", 11000, 0.7, -1.0)
        return x
    music, sfxb = tone(music), tone(sfxb)
    # keep the low end mono below 120 Hz (club / phone safe)
    for x in (music, sfxb):
        lo = butter(x, "low", 120, order=4)
        m = lo.mean(axis=1, keepdims=True)
        x += (m - lo)
    return music, sfxb


def master(music, sfxb, target=TARGET_LUFS):
    meter = pyln.Meter(SR)
    norm = db(-16.0 - meter.integrated_loudness(music + sfxb))   # level-independent glue
    music, sfxb = music * norm, sfxb * norm
    full = music + sfxb
    det = np.max(np.abs(full), axis=1)
    glue = compressor_gain(det, -9.0, 1.8, 0.015, 0.18, knee=8.0)
    pre = 1.0
    for _ in range(5):
        y = full * glue[:, None] * pre
        # detect on the full mix AND each stem, so no exported file can clip
        det6 = np.concatenate([y, music * glue[:, None] * pre, sfxb * glue[:, None] * pre], axis=1)
        lim = limiter_gain(det6, ceiling_db=-1.2)
        out = y * lim[:, None]
        L = meter.integrated_loudness(out)
        pre *= db(target - L)
    gain = glue * pre * lim
    print("glue GR max dB", round(-20 * np.log10(glue.min()), 2), " limiter GR max dB",
          round(-20 * np.log10(lim.min()), 2), " limiter GR p99 dB",
          round(-20 * np.log10(np.percentile(lim, 1)), 2), " makeup dB", round(20 * np.log10(pre), 2))
    # final fades: 4 ms in, natural decay at the end, 8 ms out to avoid clicks
    fi = np.minimum(np.arange(N) / (0.004 * SR), 1)
    # last 0.75 s: equal-power tail fade so the final hit decays naturally
    # (and the file loops cleanly back into the intro)
    tl = 0.75
    x = np.clip((np.arange(N) / SR - (DURATION - tl)) / tl, 0, 1)
    fo = np.cos(x * np.pi / 2) ** 1.5
    gain = gain * fi * fo
    return music * gain[:, None], sfxb * gain[:, None], gain


def write_markers(M, E):
    csv = ["time_s,timecode,frame_30fps,frame_60fps,bar,beat,sixteenth,category,label"]
    rows = []
    for t, cat, label in M:
        pos = round(t / SIX, 3)
        bar = int(pos // 16) + 1
        beat = int((pos % 16) // 4) + 1
        six = round(pos % 4, 2) + 1
        mm, ss = divmod(t, 60)
        tc = f"{int(mm):02d}:{ss:06.3f}"
        rows.append(dict(time_s=round(t, 3), timecode=tc, frame_30fps=int(round(t * 30)),
                         frame_60fps=int(round(t * 60)), bar=bar, beat=beat, sixteenth=six,
                         category=cat, label=label))
        csv.append(f"{t:.3f},{tc},{int(round(t * 30))},{int(round(t * 60))},{bar},{beat},{six},{cat},\"{label}\"")
    open(os.path.join(OUT, "TETANUS_SYNC_MARKERS.csv"), "w").write("\n".join(csv) + "\n")
    meta = dict(title="TETANUS - THE DEADLY SMILE", bpm=136, key="E harmonic minor",
                time_signature="4/4", bars=37, duration_s=round(DURATION, 3),
                beat_s=round(BEAT, 6), bar_s=round(BAR, 6), sample_rate=SR,
                sections=[dict(bar=b + 1, time_s=round(b * BAR, 3), name=n) for b, n in SECTIONS],
                markers=rows)
    json.dump(meta, open(os.path.join(OUT, "TETANUS_SYNC_MARKERS.json"), "w"), indent=1)


def main():
    tr, sx, E, M, kicks = render_all()
    music, sfxb = mix(tr, sx, kicks)
    mo, so, gain = master(music, sfxb)
    final = mo + so
    meter = pyln.Meter(SR)
    print("LUFS final", round(meter.integrated_loudness(final), 2),
          "music", round(meter.integrated_loudness(mo), 2), "sfx", round(meter.integrated_loudness(so), 2))
    print("peak final dBFS", round(20 * np.log10(np.max(np.abs(final))), 2),
          "min gain dB", round(20 * np.log10(gain[int(0.1 * SR):int(-0.1 * SR)].min()), 2))
    for name, x in (("TETANUS_FINAL", final), ("TETANUS_MUSIC_ONLY", mo), ("TETANUS_SFX_STEM", so)):
        sf.write(os.path.join(OUT, name + ".wav"), x, SR, subtype="PCM_24")
    write_markers(M, E)
    if "--tracks" in sys.argv:   # per-track debug renders (scratch)
        d = sys.argv[sys.argv.index("--tracks") + 1]
        os.makedirs(d, exist_ok=True)
        for k, x in {**tr, **sx}.items():
            sf.write(os.path.join(d, k + ".wav"), x / (np.max(np.abs(x)) + 1e-9) * 0.7, SR)


if __name__ == "__main__":
    main()
