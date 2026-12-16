"""PTSD V3 -- THE HAUNTED DANCE (full): render, mix, master, stems, beat map.

python3 render_full.py [--tracks DIR]
  -> ../PTSD_V3_FINAL.wav  (48 kHz / 24 bit, -14.0 LUFS, TP <= -1.2 dBTP)
  -> ../stems/*.flac        (7 stems; they sum to the pre-limiter mix x STEM_GAIN, see beat map 'stems')
  -> ../PTSD_V3_BEATMAP.json, ../PTSD_V3_MARKERS.csv, ../PTSD_V3_AUDACITY_LABELS.txt
  --tracks DIR: also write every dry track (float WAV) for QA (pitch / onset checks)
"""
import os, sys, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

from dsp import (SR, pan, place, make_ir, convolve_st, sidechain_env, compressor_gain, limiter_gain,
                 filt, butter, db)
import inst as I
import full as F

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..")
C = F.C
N = int(round(F.DURATION * SR))
TARGET = -14.0
CEIL = -1.2


def st(n=N):
    return np.zeros((n, 2))


def delay_st(x, d, fb, lp=2600, hp=300):
    out = st(len(x))
    y = x.mean(1)
    g = 1.0
    for k in range(1, 5):
        g *= fb
        y = butter(butter(y, "low", lp), "high", hp)
        dd = int(round(d * k * SR))
        if dd < len(x):
            out[dd:, (k + 1) % 2] += y[: len(x) - dd] * g
    return out


def render_tracks(E, seed=7):
    rng = np.random.default_rng(seed)
    phrases = [(C.t(b, 0), C.t(b + 2, 0)) for b in range(0, 34, 2)] + [(C.t(34, 0), F.DURATION)]
    kw = dict(beat_hz=6.5, keyclick=0.25, phrases=phrases)
    tr = {}
    tr["lead"] = pan(I.bayan(E["lead"], N, seed=11, **kw), -0.05)
    tr["lead2"] = pan(I.bayan(E["lead2"], N, seed=17, low=0.0, bright=0.8, **kw), 0.18)
    tr["leadw"] = pan(I.bayan(E["leadw"], N, seed=19, low=0.65, bright=0.6, air=0.004,
                              beat_hz=5.5, keyclick=0.12, phrases=phrases), -0.05)
    tr["stab"] = pan(sum(I.bayan(E[f"stab{i}"], N, seed=30 + i, low=0.0, bright=0.9, beat_hz=6.5,
                                 keyclick=0.25) for i in range(4)), -0.3)
    tr["pad"] = pan(sum(I.bayan(E[f"pad{i}"], N, seed=20 + i, low=0.0, bright=0.45, air=0.003, beat_hz=5.0)
                        for i in range(3)), -0.25)
    tr["vln"] = pan(I.violin(E["vln"], N, seed=4), 0.32)
    tr["ans"] = pan(I.violin(E["ans"], N, seed=6), 0.38)
    tr["cm"] = pan(I.violin(E["cm"], N, seed=8), 0.28)
    tr["dbl"] = pan(I.cimbalom(E["dbl"], N, seed=5), 0.3)
    tr["dblw"] = pan(I.cimbalom(E["dblw"], N, seed=25), 0.3)
    tr["cimb2"] = pan(I.cimbalom(E["cimb2"], N, seed=15, ring=0.8), -0.35)
    tr["cimbp"] = pan(I.cimbalom(E["cimbp"], N, seed=35, ring=0.5), -0.2)
    tr["cello"] = pan(I.cello_pad(E["cello"], N), 0.1)
    tr["bass"] = pan(I.bass(E["bass"], N), 0.0)

    def hits(key, fn, p=0.0):
        bus = st()
        for e in E.get(key, []):
            y = fn(e["vel"], rng)
            if y.ndim == 1:
                y = pan(y, p)
            else:
                th = (p + 1) * np.pi / 4
                y = y * np.array([np.cos(th), np.sin(th)]) * 1.41
            place(bus, y, e["t"])
        return bus

    tr["kick"] = hits("kick", lambda v, r: I.kick_d(v, r))
    tr["clap"] = hits("clap", I.clap)
    tr["shaker"] = hits("shaker", I.shaker, -0.45)
    tr["tamb"] = hits("tamb", lambda v, r: I.hit("tamb", v, r, 0.35), 0.45)
    tr["dar"] = hits("tek", lambda v, r: I.hit("tek", v, r, 0.3), -0.2) + \
        hits("ka", lambda v, r: I.hit("ka", v, r, 0.25), -0.28) + \
        hits("doum", lambda v, r: I.hit("doum", v, r, 0.5), -0.1)
    tr["frame"] = hits("frame", lambda v, r: I.hit("frame", v, r, 0.7), 0.15)
    tr["tapan"] = hits("tapan", lambda v, r: I.hit("tapan", v, r, 0.9), 0.0)
    return tr


GAINS = {"kick": -0.5, "bass": 3.0, "lead": -2.0, "lead2": -7.0, "leadw": -1.0, "stab": -6.0, "pad": -13.0,
         "vln": -13.0, "ans": -8.0, "cm": -11.0, "dbl": 3.0, "dblw": 1.0, "cimb2": -3.0, "cimbp": -3.0,
         "cello": -9.0, "clap": 0.5, "shaker": -5.0, "tamb": -7.0, "dar": -1.5, "frame": -6.0, "tapan": -3.0}
SENDS = {  # hall, room, memory-echo (dB)
    "lead": (-14, -22, -17), "leadw": (-10, -22, -15), "lead2": (-12, None, None), "vln": (-11, -20, -16),
    "ans": (-10, None, -14), "cm": (-10, None, -16), "dbl": (-13, -20, -19), "dblw": (-10, None, -18),
    "cimb2": (-12, None, None), "cimbp": (-16, None, None), "pad": (-8, None, None), "cello": (-9, None, None),
    "stab": (-16, -18, None), "clap": (-15, -13, None), "dar": (None, -15, None), "frame": (-18, -14, None),
    "tamb": (None, -17, None), "tapan": (-18, None, None)}
NODUCK = ("kick", "clap", "frame", "tapan", "dar")
STEMS = {"drums": ("kick", "clap", "tapan", "frame"), "perc": ("shaker", "tamb", "dar"), "bass": ("bass",),
         "accordion": ("lead", "lead2", "leadw", "stab", "pad"), "cimbalom": ("dbl", "dblw", "cimb2", "cimbp"),
         "violin": ("vln", "ans", "cm"), "pads_other": ("cello", "fx_returns")}

# section automation (dB offsets per track): (first bar, last bar, {track: dB})
AUTO = [
    (0, 1, {"lead": -2.0, "dbl": -2.5, "ans": -2.0, "clap": -2.0, "shaker": -2.0, "tamb": -2.0, "dar": -1.5}),
    (2, 3, {"lead": -1.0, "dbl": -1.0}),
    (9, 9, {"lead": 0.3, "dbl": 0.3, "dar": 0.3}),
    (10, 10, {"lead": 0.6, "dbl": 0.6, "dar": 0.6, "bass": 0.3}),
    (11, 11, {"lead": 1.0, "dbl": 1.0, "dar": 1.0, "bass": 0.5}),
    (12, 19, {"lead": 1.8, "dbl": 1.3, "kick": 0.8, "lead2": 1.5, "vln": 1.5, "cm": 1.5, "ans": 1.0,
              "tapan": 1.0, "cimb2": 1.0, "dar": 1.0, "bass": 0.8, "clap": 0.5}),
    (20, 23, {"lead": 1.8, "cm": 2.5, "dar": 1.5, "dbl": 1.0, "bass": 0.7, "kick": 0.4}),
    (24, 27, {"lead": 1.2, "cm": 1.5, "dbl": 0.6, "bass": 0.6, "kick": 0.4, "dar": 0.6, "tapan": 1.0}),
    (29, 32, {"leadw": -2.0, "pad": -3.5, "cello": -3.5, "cm": -2.0, "dblw": -1.0, "bass": -1.0, "kick": -0.5}),
]


def auto_curve(name):
    g = np.zeros(N)
    for b0, b1, d in AUTO:
        if name in d:
            g[int(C.t(b0, 0) * SR): int(C.t(b1 + 1, 0) * SR)] += d[name]
    k = int(0.04 * SR)
    g = np.convolve(np.pad(g, (k, k), mode="edge"), np.ones(2 * k + 1) / (2 * k + 1), "valid")
    return db(g)


def bus_tone(x):
    """linear mix-bus processing (applied identically to every stem, so the stems sum to the bus)."""
    x = butter(x, "high", 32)
    x = filt(x, "peak", 300, 0.9, -1.5)
    x = filt(x, "highshelf", 8500, 0.7, -2.5)
    x = butter(x, "low", 15000, order=2)
    lo = butter(x, "low", 120, order=4)                  # mono below 120 Hz
    x = x + (lo.mean(axis=1, keepdims=True) - lo)
    # intro: lighter 1-4 kHz under the narration (bars 1-2, ramping back during bar 3)
    cut = filt(x, "peak", 2200, 0.6, -3.0)
    w = np.clip((C.t(3, 0) - np.arange(N) / SR) / (C.t(3, 0) - C.t(2, 0)), 0, 1)[:, None]
    return x + w * (cut - x)


def mix(tr, kick_times):
    hall = make_ir(1.9, predelay=0.022, bright=0.75, seed=31, width=1.0)
    room = make_ir(0.5, predelay=0.006, bright=0.85, seed=32, er_density=20, er_time=0.03, width=0.8)
    duck_bass = sidechain_env(kick_times, N, 12.0, release=0.11, hold=0.015)
    duck_inst = sidechain_env(kick_times, N, 2.5, release=0.16)
    duck_pad = sidechain_env(kick_times, N, 6.0, release=0.2)
    duck_rev = sidechain_env(kick_times, N, 4.0, release=0.2)
    h_in, r_in, d_in = st(), st(), st()
    out = {}
    for k, x in tr.items():
        y = x * db(GAINS[k]) * auto_curve(k)[:, None]
        if k == "bass":
            y = y * duck_bass[:, None]
        elif k in ("pad", "cello"):
            y = y * duck_pad[:, None]
        elif k not in NODUCK:
            y = y * duck_inst[:, None]
        out[k] = y
        h, r, d = SENDS.get(k, (None, None, None))
        if h is not None:
            h_in += y * db(h)
        if r is not None:
            r_in += y * db(r)
        if d is not None:
            d_in += y * db(d)
    wet = convolve_st(h_in, hall) + convolve_st(r_in, room) + delay_st(d_in, 3 * C.s16, 0.45)
    wet = butter(wet, "high", 200) * duck_rev[:, None]
    out["fx_returns"] = wet
    stems = {s: bus_tone(sum(out[k] for k in ks)) for s, ks in STEMS.items()}
    return sum(stems.values()), stems, out


def master(x):
    meter = pyln.Meter(SR)
    norm = db(-17.0 - meter.integrated_loudness(x))
    x = x * norm
    det = np.max(np.abs(x), axis=1)
    glue = compressor_gain(det, -11.0, 1.7, 0.015, 0.18, knee=8.0)
    pre = 1.0
    for _ in range(8):
        y = x * glue[:, None] * pre
        lim = limiter_gain(y, ceiling_db=CEIL - 0.15)
        out = y * lim[:, None]
        L = meter.integrated_loudness(out)
        pre *= db(TARGET - L)
        if abs(TARGET - L) < 0.004:
            break
    tt = np.arange(N) / SR
    fi = np.minimum(tt / 0.003, 1)
    fo = np.clip((F.DURATION - tt) / 0.25, 0, 1) ** 1.5
    out = out * (fi * fo)[:, None]
    rng = np.random.default_rng(99)
    q = 1 / 2 ** 23
    out = out + (rng.uniform(-0.5, 0.5, out.shape) + rng.uniform(-0.5, 0.5, out.shape)) * q
    info = dict(glue_gr_max_db=round(float(-20 * np.log10(glue.min())), 2),
                limiter_gr_max_db=round(float(-20 * np.log10(lim.min())), 2),
                limiter_gr_p99_db=round(float(-20 * np.log10(np.percentile(lim, 1))), 2),
                pre_gain_db=round(float(20 * np.log10(norm * pre)), 2))
    return out, info, norm * pre


def env60(x):
    m = x.mean(1) if x.ndim > 1 else x
    hop = SR // 60
    nfr = int(np.ceil(len(m) / hop))
    m = np.pad(m, (0, nfr * hop - len(m)))
    r = np.sqrt(np.mean(m.reshape(nfr, hop) ** 2, axis=1))
    return [round(float(v), 1) for v in 20 * np.log10(r + 1e-6)]


def beatmap(E, final, stems, info, stem_gain):
    meter = pyln.Meter(SR)
    m = final.mean(1)
    beats = []
    br = []
    for b in range(F.NBARS):
        for q in range(4):
            t0, t1 = C.t(b, 4 * q), C.t(b, 4 * q + 4)
            r = np.sqrt(np.mean(m[int(t0 * SR):int(t1 * SR)] ** 2))
            br.append(r)
            beats.append(dict(t=round(t0, 4), bar=b + 1, beat=q + 1))
    br = np.array(br)
    for bt, r in zip(beats, br):
        bt["energy"] = round(float(r / br.max()), 3)

    def evs(keys, pitched=False):
        out = []
        for k in keys:
            for e in E.get(k, []):
                d = dict(t=round(e["t"], 4), vel=round(float(e.get("vel", 1.0)), 3))
                if pitched:
                    d.update(midi=int(e["midi"]), dur=round(float(e.get("dur", e.get("damp", 0.3))), 3), layer=k)
                elif len(keys) > 1:
                    d["kind"] = k
                out.append(d)
        return sorted(out, key=lambda d: d["t"])

    events = {"kick": evs(["kick"]), "clap": evs(["clap"]), "tapan": evs(["tapan"]), "frame": evs(["frame"]),
              "darbuka": evs(["tek", "ka", "doum"]), "tambourine": evs(["tamb"]),
              "bass": evs(["bass"], True),
              "accordion": evs(["lead", "lead2", "leadw"] + [f"stab{i}" for i in range(4)], True),
              "violin": evs(["vln", "ans", "cm"], True),
              "cimbalom": evs(["dbl", "dblw", "cimb2", "cimbp"], True),
              "pad": evs([f"pad{i}" for i in range(3)] + ["cello"], True)}
    # ranked accents
    cand = []
    for c in F.cues():
        w = 1.0 if any(s in c["label"] for s in ("DROP", "IMPACT", "FINAL", "BALLOON", "pre-drop", "ACCENT")) else 0.6
        cand.append((c["t"], w, c["label"]))
    for e in E["tapan"]:
        cand.append((e["t"], 0.5 * e["vel"], "tapan"))
    for e in E["clap"]:
        cand.append((e["t"], 0.25 * e["vel"], "clap"))
    acc = []
    for t, w, lab in cand:
        i = int(t * SR)
        loc = np.sqrt(np.mean(m[i:i + int(0.08 * SR)] ** 2)) / (np.sqrt(np.mean(m ** 2)) + 1e-9)
        acc.append(dict(t=round(t, 4), score=round(float(w * loc), 3), label=lab))
    acc = sorted(acc, key=lambda a: -a["score"])
    for i, a in enumerate(acc):
        a["rank"] = i + 1
    secs = [dict(name=n, start=round(C.t(b0, 0), 4), end=round(min(C.t(b1 + 1, 0), F.DURATION), 4),
                 bar=b0 + 1, bars=b1 - b0 + 1, description=d) for n, b0, b1, d in F.SECTIONS]
    for s in secs:
        seg = final[int(s["start"] * SR):int(s["end"] * SR)]
        s["lufs"] = round(float(meter.integrated_loudness(seg)), 2) if len(seg) > 0.5 * SR else None
    return dict(title="PTSD: WHAT IT FEELS LIKE - THE HAUNTED DANCE (full soundtrack, V3)",
                file="PTSD_V3_FINAL.wav", bpm=F.BPM, swing=F.SWING, time_signature="4/4",
                key="D Ukrainian Dorian (D E F G# A B C); vamp Dm | E7 | Dm | A7(b9)",
                sample_rate=SR, duration=round(F.DURATION, 4), bars=F.NBARS, beat_s=round(C.beat, 6),
                bar_s=round(C.bar, 6), frames_60fps=int(round(F.DURATION * 60)),
                beats=beats, downbeats=[round(C.t(b, 0), 4) for b in range(F.NBARS)],
                chords=[dict(bar=b + 1, t=round(C.t(b, 0), 4), chord=F.PROG[b]) for b in range(F.NBARS)],
                sections=secs, cues=F.cues(), accents=acc,
                drop=round(C.t(12, 0), 4), impact=[round(C.t(5, s), 4) for s in F.ACCENTS],
                balloon=round(F.BALLOON_T, 4), warm=round(C.t(29, 0), 4), final_hit=round(F.FINAL_T, 4),
                events=events, master=info,
                stems=dict(files=[f"stems/PTSD_V3_STEM_{k.upper()}.flac" for k in STEMS], groups=STEMS,
                           gain_db=round(float(20 * np.log10(stem_gain)), 2),
                           note="stems x gain sum to the pre-glue/pre-limiter master input"),
                envelope_60fps=dict(unit="RMS dBFS per 1/60 s frame", mix=env60(final),
                                    **{k: env60(v) for k, v in stems.items()}))


def main():
    E = F.build()
    tr = render_tracks(E)
    mixed, stems, tracks = mix(tr, [e["t"] for e in E["kick"]])
    final, info, g = master(mixed)
    sf.write(os.path.join(OUT, "PTSD_V3_FINAL.wav"), final, SR, subtype="PCM_24")
    # stems: scaled to the master's static pre-gain (and down further if needed so nothing clips)
    pk = max(np.abs(sum(stems.values()) * g).max(), max(np.abs(v * g).max() for v in stems.values()))
    sg = g * min(1.0, 0.98 / pk)
    os.makedirs(os.path.join(OUT, "stems"), exist_ok=True)
    sts = {k: v * sg for k, v in stems.items()}
    for k, v in sts.items():
        sf.write(os.path.join(OUT, "stems", f"PTSD_V3_STEM_{k.upper()}.flac"), v, SR, subtype="PCM_24")
    bm = beatmap(E, final, sts, info, sg / g)
    json.dump(bm, open(os.path.join(OUT, "PTSD_V3_BEATMAP.json"), "w"), indent=1)
    rows = ["time_s,frame_60fps,bar,beat,type,label"]
    for t in bm["downbeats"]:
        b = int(round(t / C.bar))
        rows.append(f"{t:.4f},{int(round(t * 60))},{b + 1},1,downbeat,\"bar {b + 1} {F.PROG[b]}\"")
    for c in bm["cues"]:
        pos = c["t"] / C.beat
        rows.append(f"{c['t']:.4f},{int(round(c['t'] * 60))},{int(pos // 4) + 1},{int(pos % 4) + 1},cue,\"{c['label']}\"")
    open(os.path.join(OUT, "PTSD_V3_MARKERS.csv"), "w").write("\n".join(rows) + "\n")
    lab = [f"{s['start']:.4f}\t{s['end']:.4f}\t{s['name']}" for s in bm["sections"]]
    lab += [f"{c['t']:.4f}\t{c['t']:.4f}\t{c['label']}" for c in bm["cues"]]
    open(os.path.join(OUT, "PTSD_V3_AUDACITY_LABELS.txt"), "w").write("\n".join(lab) + "\n")
    print(json.dumps(info))
    meter = pyln.Meter(SR)
    print("LUFS", round(meter.integrated_loudness(final), 2), "dur", round(len(final) / SR, 4))
    if "--tracks" in sys.argv:
        d = sys.argv[sys.argv.index("--tracks") + 1]
        os.makedirs(d, exist_ok=True)
        for k, v in tracks.items():
            sf.write(os.path.join(d, k + ".wav"), v.astype(np.float32), SR, subtype="FLOAT")
        np.save(os.path.join(d, "premaster_sum.npy"), (sum(stems.values()) * sg).astype(np.float32))


if __name__ == "__main__":
    main()
