"""
FORGOTTEN GODS -- mix, master, export.

    VCSL_DIR=/path/to/VCSL python3 render.py <outdir> [--stems] [--fresh]

Writes FORGOTTEN_GODS_FINAL.wav (48 kHz / 24-bit stereo) and FORGOTTEN_GODS_SYNC.json.
"""
import os, sys, json, time, hashlib, pickle
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import dsp as D
from dsp import SR
import song as SG

OUT_WAV = "FORGOTTEN_GODS_FINAL.wav"
OUT_JSON = "FORGOTTEN_GODS_SYNC.json"
TARGET_LUFS = float(os.environ.get("GODS_LUFS", -12.0))
CEIL_DBTP = -1.0

MIX = {
    "mbira":   dict(g=7.0, hp=110, lp=15000, eq=[(250, -1.5, 1.0), (1200, 1.5, 1.0), (2600, 0.5, 0.9), (7000, 1.5, 0.8)],
                    comp=(-20, 2.5, 0.002, 0.08), room=0.10, plate=0.14, dly=0.13, w=1.0),
    "mbira2":  dict(g=2.0, hp=180, lp=13000, eq=[(300, -2.0, 1.0), (2600, 1.5, 1.0)], comp=(-22, 2.5, 0.002, 0.08),
                    room=0.10, plate=0.16, dly=0.10, w=1.2),
    "kalimba": dict(g=-1.0, hp=350, lp=15000, eq=[(3000, 1.0, 1.0)], plate=0.25, dly=0.2, w=1.3),
    "vibes":   dict(g=-4.0, hp=220, lp=11000, eq=[(400, -2.0, 1.0)], comp=(-24, 2.0, 0.005, 0.15),
                    room=0.12, plate=0.2, duck=-3, w=1.4),
    "bowed":   dict(g=-5.0, hp=180, lp=9000, eq=[(500, -2.0, 1.0)], plate=0.2, hall=0.35, duck=-2, w=1.6),
    "balafon": dict(g=-3.0, hp=200, lp=13000, eq=[(400, -2.0, 1.0), (2000, 1.5, 1.0)], comp=(-22, 2.5, 0.002, 0.08),
                    room=0.15, plate=0.08, w=1.3),
    "sax":     dict(g=4.0, hp=170, lp=12000, eq=[(350, -2.0, 1.0), (1800, 1.0, 1.0), (5000, 1.0, 1.0)],
                    comp=(-22, 3.0, 0.004, 0.12), room=0.08, plate=0.2, hall=0.18, dly=0.06, w=1.0),
    "log":     dict(g=-0.5, hp=28, lp=5000, eq=[(55, 1.5, 1.0), (210, -1.5, 1.0), (420, -3.0, 1.2), (1100, 1.0, 1.2)],
                    comp=(-18, 3.0, 0.003, 0.09), duck=-6, w=0.0),
    "kick":    dict(g=-2.0, hp=25, lp=8000, eq=[(48, 1.5, 1.0), (250, -3.0, 1.0)], w=0.0),
    "cajon":   dict(g=-2.0, hp=60, lp=15000, eq=[(120, 1.5, 1.2), (500, -2.5, 1.0), (4000, 2.0, 1.0)],
                    comp=(-20, 3.0, 0.002, 0.08), room=0.22, plate=0.08, w=1.0),
    "cabasa":  dict(g=-8.0, hp=2500, lp=17000, eq=[(9000, 1.0, 1.0)], comp=(-24, 2.0, 0.001, 0.05), room=0.12, w=1.4),
    "guiro":   dict(g=-6.0, hp=400, lp=14000, room=0.2, plate=0.05, w=1.2),
    "ocean":   dict(g=-10.0, hp=250, lp=12000, hall=0.3, w=1.6),
    "fx":      dict(g=-4.0, hp=200, lp=13000, plate=0.2, hall=0.3, w=1.4),
}
STEMS = {"lamellophones": ["mbira", "mbira2", "kalimba"], "mallets": ["vibes", "bowed", "balafon"],
         "sax": ["sax"], "log_drum": ["log"], "drums": ["kick", "cajon", "cabasa", "guiro"], "atmos": ["ocean", "fx"]}


def chain(x, p):
    if p.get("hp"):
        x = D.hp(x, p["hp"])
    if p.get("lp"):
        x = D.lp(x, p["lp"])
    for f, g, q in p.get("eq", []):
        x = D.peq(x, f, g, q)
    if p.get("comp"):
        thr, ratio, att, rel = p["comp"]
        x = D.compress(x, thr, ratio, att, rel)
    if p.get("w", 1.0) != 1.0:
        x = D.width(x, p["w"])
    return x


def mix(T):
    t0 = time.time()
    ir_room = D.make_ir(0.55, predelay=0.006, damp_hi=8000, damp_lo=140, size=0.45, seed=31)      # wooden room
    ir_plate = D.make_ir(1.25, predelay=0.010, damp_hi=10000, damp_lo=250, er=False, size=0.3, seed=32, diffusion_ms=4)
    ir_cave = D.make_ir(2.6, predelay=0.045, damp_hi=4200, damp_lo=180, size=2.2, seed=33)       # dark stone cave
    bus = {k: np.zeros((SG.N, 2)) for k in ("room", "plate", "hall", "dly")}
    out = {}
    for name, tr in T.items():
        p = MIX[name]
        x = tr.buf
        if not np.any(x):
            continue
        x = chain(x, p) * D.db(p["g"])
        if p.get("duck"):
            x = D.duck(x, SG.KICKS, p["duck"], att=0.002, hold=0.02, rel=0.16)
        for k in ("room", "plate", "hall", "dly"):
            if p.get(k):
                bus[k] += x * p[k]
        out[name] = x
    rooms = D.convolve_st(D.peq(D.hp(bus["room"], 150), 400, -2.0, 1.0), ir_room) * 0.6
    plates = D.convolve_st(D.peq(D.hp(bus["plate"], 280), 600, -2.0, 1.0), ir_plate) * 0.5
    # 1/8-triplet ping-pong: the swing of the delay crosses the swing of the groove
    dly = D.delay(D.hp(bus["dly"], 350), SG.BEAT / 3, fb=0.36, mix=1.0, lpf=5000, hpf=450, n_rep=6) - bus["dly"]
    halls = D.convolve_st(D.peq(D.hp(bus["hall"] + dly * 0.25, 220), 500, -3.0, 0.9), ir_cave) * 0.45
    print(f"  mix {time.time() - t0:.1f}s")
    return out, dict(room=rooms, plate=plates, hall=halls, dly=dly * 0.5)


def tape_stops(x):
    """apply SG.STOPS: playback speed falls from 1 to 0 over the stop (pitch and tempo dive), then silence"""
    for st in SG.STOPS:
        a, b = int(st["t0"] * SR), int(st["t1"] * SR)
        n = b - a
        u = np.linspace(0, 1, n)
        rate = (1 - u) ** 1.6
        pos = a + np.concatenate([[0], np.cumsum(rate[:-1])])
        y = np.zeros((n, 2))
        for c in range(2):
            i = pos.astype(np.int64); f = pos - i
            y[:, c] = x[i, c] * (1 - f) + x[np.minimum(i + 1, len(x) - 1), c] * f
        env = np.clip((1 - u) / 0.25, 0, 1) ** 0.7
        y = D.lp(y, 6000) * env[:, None]
        k0 = int(0.008 * SR)                         # crossfade in (the filter starts from rest)
        w = np.linspace(0, 1, k0)[:, None]
        y[:k0] = y[:k0] * w + x[a:a + k0] * (1 - w)
        x[a:b] = y
        k = int(0.004 * SR)
        x[b:b + k] *= np.linspace(0, 1, k)[:, None]
    return x


SECTION_GAIN = {"hook": -0.3, "groove": 0.0, "lift": -0.2, "log_drum_hook": 0.3, "ancestors": -0.4, "final": 0.4,
                "final_tag": 0.6}


def automate(x):
    g = np.zeros(len(x))
    for s in SG.SECTIONS:
        g[int(s["bar"] * SG.BAR * SR):] = SECTION_GAIN.get(s["name"], 0.0)
    g = uniform_filter1d(g, int(0.15 * SR))
    return x * D.db(g)[:, None]


def master_eq(x):
    x = D.hp(x, 24)
    x = D.peq(x, 55, 1.0, 0.9)
    x = D.peq(x, 320, -1.2, 0.8)
    x = D.peq(x, 2800, 0.8, 0.7)
    x = D.hs(x, 9000, 1.5)
    return x


def glue(x):
    return D.compress(x, -16, 2.0, 0.015, 0.15, knee=8)


def limiter(x, ceil_db=CEIL_DBTP, look=0.003, rel=0.08, os_=4):
    up = signal.resample_poly(x, os_, 1, axis=0)
    pk = np.abs(up).max(axis=1).reshape(-1, os_).max(axis=1)[:len(x)]
    pk = np.pad(pk, (0, len(x) - len(pk)), mode="edge")
    g = np.minimum(1.0, D.db(ceil_db) / np.maximum(pk, 1e-9))
    L = max(1, int(look * SR))
    g = minimum_filter1d(g, 2 * L + 1)
    g = D._smooth_gain(g, 0.0, np.exp(-1 / (rel * SR)))
    g = np.minimum(g, minimum_filter1d(g, 2 * L + 1))
    g = uniform_filter1d(g, L)
    return x * g[:, None], g


def clip_soft(x, thr_db=-2.5):
    t = D.db(thr_db)
    a = np.abs(x)
    over = a > t
    y = x.copy()
    y[over] = np.sign(x[over]) * (t + (1 - t) * np.tanh((a[over] - t) / (1 - t)))
    return y


def master(x):
    x = master_eq(x)
    x = glue(x)
    gain = 0.0
    for it in range(12):
        z = clip_soft(x * D.db(gain))
        y, g = limiter(z)
        lu = D.lufs(y)
        gain += TARGET_LUFS - lu
        if abs(TARGET_LUFS - lu) < 0.02:
            break
    tp = D.true_peak_db(y)
    if tp > CEIL_DBTP + 0.05:
        y *= D.db(CEIL_DBTP - tp)
    return y, float(D.todb(g.min()))


def finish(x):
    y = x[:SG.NOUT].copy()
    k = int(0.8 * SR)
    y[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
    return y


def dither24(x):
    r = np.random.default_rng(7)
    return x + (r.random(x.shape) - r.random(x.shape)) / (2 ** 23)


def write_json(path, lu, tp, dur):
    secs = []
    for i, s in enumerate(SG.SECTIONS):
        end_t = SG.SECTIONS[i + 1]["bar"] * SG.BAR if i + 1 < len(SG.SECTIONS) else dur
        secs.append(dict(name=s["name"], start=round(s["bar"] * SG.BAR, 4), end=round(end_t, 4),
                         start_bar=s["bar"] + 1, description=s["desc"]))
    nb = int(dur / SG.BEAT) + 1
    data = dict(
        title="FORGOTTEN GODS", instrumental=True, file=OUT_WAV, bpm=SG.BPM, time_signature="4/4",
        swing_16ths=SG.SWING, key="F# minor -> G# minor (final statement from bar 23)",
        sample_rate=SR, bit_depth=24, channels=2, duration_seconds=round(dur, 4),
        beat_seconds=round(SG.BEAT, 6), bar_seconds=round(SG.BAR, 6), final_hit=round(SG.FINAL_T, 4),
        loudness=dict(integrated_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2)),
        sections=secs, cues=sorted(SG.CUES, key=lambda c: c["time"]),
        tape_stops=[dict(start=round(s["t0"], 4), end=round(s["t1"], 4)) for s in SG.STOPS],
        events={k: sorted(set(round(float(t), 4) for t in v)) for k, v in SG.EVENTS.items()},
        melody=sorted(SG.MELODY, key=lambda d: d["time"]),
        beats=[round(b * SG.BEAT, 4) for b in range(nb)],
        downbeats=[round(b * SG.BAR, 4) for b in range(int(dur / SG.BAR) + 1)],
    )
    with open(path, "w") as f:
        json.dump(data, f, indent=1)


def cached_arrange():
    here = os.path.dirname(os.path.abspath(__file__))
    h = hashlib.sha1()
    for f in ("song.py", "voices.py", "dsp.py", "samples.py"):
        h.update(open(os.path.join(here, f), "rb").read())
    from samples import CACHE_DIR
    cp = os.path.join(CACHE_DIR, f"arr_{h.hexdigest()[:12]}.pkl")
    names = ("SECTIONS", "CUES", "MELODY", "KICKS", "STOPS")
    if os.path.exists(cp) and "--fresh" not in sys.argv:
        with open(cp, "rb") as f:
            st = pickle.load(f)
        SG.reset()
        for k, v in st["T"].items():
            SG.T[k].buf = v.astype(np.float64)
        for name in names:
            getattr(SG, name)[:] = st[name]
        SG.EVENTS.update(st["E"])
        return SG.T
    T = SG.arrange()
    st = dict(T={k: v.buf.astype(np.float32) for k, v in T.items()}, E=dict(SG.EVENTS))
    for name in names:
        st[name] = list(getattr(SG, name))
    with open(cp, "wb") as f:
        pickle.dump(st, f)
    return T


def main():
    outdir = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(outdir, exist_ok=True)
    t0 = time.time()
    T = cached_arrange()
    print(f"arrange {time.time() - t0:.1f}s")
    dry, ret = mix(T)
    full = sum(dry.values()) + sum(ret.values())
    full = tape_stops(automate(full))
    y, gr = master(full)
    y = finish(y)
    lu, tp = D.lufs(y), D.true_peak_db(y)
    print(f"LUFS {lu:.2f}  TP {tp:.2f} dBTP  max limiter GR {gr:.2f} dB  len {len(y) / SR:.3f}s")
    sf.write(os.path.join(outdir, OUT_WAV), dither24(y), SR, subtype="PCM_24")
    write_json(os.path.join(outdir, OUT_JSON), lu, tp, len(y) / SR)
    if "--stems" in sys.argv:
        sd = os.path.join(outdir, "stems"); os.makedirs(sd, exist_ok=True)
        for st, names in STEMS.items():
            s = sum(dry[n] for n in names if n in dry)
            sf.write(os.path.join(sd, f"STEM_{st}.wav"), finish(tape_stops(automate(s))), SR, subtype="PCM_24")
    print(f"total {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
