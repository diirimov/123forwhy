"""
FORGOTTEN GODS -- mix, master, exports.

    VCSL_DIR=/path/to/VCSL python3 render.py <outdir> [--stems] [--fresh]

Writes FORGOTTEN_GODS_FINAL.wav (48 kHz / 24-bit stereo, -14 LUFS integrated, < -1 dBTP)
and FORGOTTEN_GODS_SYNC.json (beats, sections, cues every 2-4 s, accents, events, melody notes).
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
TARGET_LUFS = float(os.environ.get("GODS_LUFS", -14.0))
CEIL_DBTP = -1.2

# gain dB, hp, lp, eq [(f, g, q)], comp (thr, ratio, att, rel), sends, duck dB (kick sidechain), width
MIX = {
    "lead":     dict(g=3.5, hp=230, lp=15000, eq=[(450, -2.0, 1.0), (1600, 1.0, 1.0), (3000, 2.5, 0.8), (9000, 3.0, 0.7)],
                     comp=(-21, 2.5, 0.003, 0.1), room=0.05, plate=0.16, hall=0.10, dly=0.12, w=1.0, sat=1.4),
    "lead8":    dict(g=-4.0, hp=650, lp=13000, eq=[(3500, -2.0, 1.0)], comp=(-24, 2.0, 0.004, 0.1),
                     plate=0.22, hall=0.15, dly=0.12, haas=12),
    "lead_lo":  dict(g=-2.0, hp=180, lp=9000, eq=[(1800, 1.5, 1.0)], comp=(-24, 2.0, 0.005, 0.1),
                     room=0.05, plate=0.2, hall=0.2),
    "aulos":    dict(g=-3.0, hp=180, lp=7500, eq=[(700, -1.0, 1.0), (2600, -1.5, 1.5)], comp=(-22, 2.5, 0.004, 0.1),
                     room=0.12, plate=0.12, hall=0.14, duck=-1.5, w=1.0, haas=7),
    "dantranh": dict(g=3.5, hp=160, lp=12000, eq=[(300, -2.0, 1.0), (2800, 2.0, 1.0)], comp=(-22, 3.0, 0.002, 0.08),
                     room=0.10, plate=0.10, hall=0.10, dly=0.10, duck=-2, w=1.2),
    "harp":     dict(g=-2.0, hp=200, lp=14000, eq=[(350, -2.0, 1.0), (4000, 2.0, 0.8)], comp=(-24, 2.0, 0.003, 0.1),
                     room=0.05, plate=0.18, hall=0.22, duck=-3, w=1.5),
    "chime":    dict(g=-9.0, hp=400, lp=14000, eq=[(2500, -1.0, 1.0)], plate=0.15, hall=0.45, duck=-2, w=1.5),
    "bells":    dict(g=-8.0, hp=150, lp=8000, eq=[(2500, -2.0, 1.0)], hall=0.7, dry=0.6, duck=-2, w=1.6),
    "pad":      dict(g=-13.0, hp=60, lp=3000, eq=[(250, -2.0, 1.0)], hall=0.15, duck=-8, w=1.5),
    "didg":     dict(g=-7.0, hp=45, lp=5000, eq=[(120, 1.0, 1.0), (400, -2.0, 1.0), (1500, 1.5, 1.2)],
                     comp=(-24, 2.5, 0.01, 0.2), room=0.1, hall=0.25, duck=-6, w=1.2),
    "bass":     dict(g=1.5, hp=27, lp=5000, lp4=True, eq=[(55, 1.5, 0.9), (250, -2.0, 1.0), (900, 1.5, 1.0)],
                     comp=(-18, 3.0, 0.003, 0.08), duck=-9, w=0.0),
    "sub":      dict(g=-3.0, hp=22, lp=140, duck=-12, w=0.0),
    "reese":    dict(g=-2.0, hp=28, lp=3500, eq=[(70, 1.0, 1.0), (300, -2.5, 1.0), (1100, 2.0, 1.2)],
                     comp=(-20, 3.0, 0.004, 0.1), duck=-10, w=0.6, hall=0.03),
    "kick":     dict(g=-3.5, hp=25, lp=14000, eq=[(50, 1.5, 1.0), (320, -3.0, 1.0), (3500, 2.0, 1.0)], room=0.02, w=0.0),
    "impact":   dict(g=-4.0, hp=28, lp=9000, eq=[(65, 2.0, 1.0), (400, -3.0, 1.0)], comp=(-20, 2.5, 0.004, 0.15),
                     room=0.1, hall=0.25, w=1.0),
    "clap":     dict(g=-3.0, hp=280, lp=14000, eq=[(1200, 1.5, 1.0)], comp=(-20, 2.5, 0.002, 0.1),
                     room=0.25, plate=0.2, w=1.4),
    "frame":    dict(g=-3.5, hp=45, lp=11000, eq=[(90, 2.0, 1.0), (450, -2.5, 1.0), (3000, 1.5, 1.0)],
                     comp=(-20, 3.0, 0.002, 0.1), room=0.2, hall=0.1, duck=-2, w=1.2),
    "darb":     dict(g=-3.5, hp=90, lp=14000, eq=[(200, 1.0, 1.0), (600, -1.5, 1.0), (3500, 2.0, 1.0)],
                     comp=(-20, 3.0, 0.001, 0.07), room=0.18, plate=0.06, w=1.2),
    "fcym":     dict(g=-6.5, hp=1500, lp=16000, room=0.1, hall=0.04, duck=-2, w=1.3),
    "tamb":     dict(g=-5.5, hp=900, lp=15000, eq=[(7000, 1.0, 0.8)], comp=(-24, 2.0, 0.002, 0.06), room=0.12, duck=-2),
    "shaker":   dict(g=-7.5, hp=1200, lp=15000, room=0.12, duck=-2),
    "metal":    dict(g=-7.0, hp=300, lp=13000, eq=[(2000, 1.0, 1.0)], comp=(-22, 2.5, 0.001, 0.06),
                     room=0.18, plate=0.08, hall=0.08, w=1.3),
    "stone":    dict(g=-5.0, hp=80, lp=12000, eq=[(180, 1.5, 1.0), (2500, 1.0, 1.0)], comp=(-22, 2.5, 0.002, 0.08),
                     room=0.22, hall=0.15, w=1.2),
    "toms":     dict(g=-3.5, hp=55, lp=10000, eq=[(110, 2.0, 1.0), (500, -2.0, 1.0), (3000, 1.5, 1.0)],
                     comp=(-20, 3.0, 0.002, 0.1), room=0.22, hall=0.08, w=1.2),
    "gong":     dict(g=-9.0, hp=70, lp=12000, eq=[(300, -1.5, 1.0)], hall=0.35, duck=-3, w=1.5),
    "cym":      dict(g=-12.0, hp=350, lp=15000, eq=[(6000, -1.0, 1.0)], room=0.1, hall=0.2, w=1.3),
    "fx":       dict(g=-14.0, hp=300, lp=14000, hall=0.25, w=1.5),
}
# tracks that are not muted by the stops unless named in `keep`
DRUMS = {"kick", "clap", "frame", "darb", "fcym", "tamb", "shaker", "metal", "stone", "toms"}
STEMS = {"drums": ["kick", "clap", "frame", "darb", "toms", "impact"],
         "percussion": ["fcym", "tamb", "shaker", "metal", "stone", "gong", "cym"],
         "bass": ["bass", "sub", "reese"],
         "lead": ["lead", "lead8", "lead_lo", "aulos"],
         "strings_bells": ["dantranh", "harp", "chime", "bells"],
         "atmos": ["pad", "didg", "fx"]}
BASS_PAD = {"bass", "sub", "reese", "pad", "didg"}
NOT_MUSIC = {"kick", "impact", "fx", "gong", "cym"}


def chain(x, p):
    if p.get("hp"):
        x = D.hp(x, p["hp"])
    if p.get("lp"):
        x = D.lp4(x, p["lp"]) if p.get("lp4") else D.lp(x, p["lp"])
    for f, g, q in p.get("eq", []):
        x = D.peq(x, f, g, q)
    if p.get("sat"):
        k = p["sat"]
        pk = np.abs(x).max() + 1e-9
        x = np.tanh(x / pk * k) / np.tanh(k) * pk * 0.85 + x * 0.15
    if p.get("comp"):
        thr, ratio, att, rel = p["comp"]
        x = D.compress(x, thr, ratio, att, rel)
    if p.get("haas"):
        d = int(p["haas"] * SR / 1000)
        m = x.mean(axis=1)
        x = np.stack([m, np.concatenate([np.zeros(d), m])[:len(m)]], 1)
    if p.get("w", 1.0) != 1.0:
        x = D.width(x, p["w"])
    return x


def gap_gain(name):
    g = np.ones(SG.N)
    for t0, t1, keep in SG.GAPS:
        if name in keep:
            continue
        g[int(t0 * SR):int(t1 * SR)] = 0.0
    return uniform_filter1d(g, int(0.005 * SR))


def tv_hp(x, fc, q=0.707):
    return x - np.stack([D.tv_lp(x[:, c], fc, q) for c in range(2)], 1)


def apply_filters(x, group):
    for f in SG.FILTERS:
        if f["tracks"] != group:
            continue
        a, b = int(f["t0"] * SR), int(f["t1"] * SR)
        seg = x[a:b]
        n = b - a
        fc = f["f0"] * (f["f1"] / f["f0"]) ** (np.linspace(0, 1, n) ** (0.8 if f["kind"] == "hp" else 1.6))
        y = tv_hp(seg, fc) if f["kind"] == "hp" else np.stack([D.tv_lp(seg[:, c], fc, 0.9) for c in range(2)], 1)
        # crossfade back to dry over 30 ms at the end
        k = min(n, int(0.03 * SR))
        w = np.ones(n); w[-k:] = np.linspace(1, 0, k)
        x[a:b] = y * w[:, None] + seg * (1 - w[:, None])
    return x


def mix(T):
    t0 = time.time()
    ir_room = D.make_ir(0.8, predelay=0.008, damp_hi=7000, damp_lo=150, size=0.6, seed=21)
    ir_plate = D.make_ir(1.5, predelay=0.012, damp_hi=9500, damp_lo=250, er=False, size=0.3, seed=22, diffusion_ms=4)
    ir_hall = D.make_ir(3.4, predelay=0.035, damp_hi=5600, damp_lo=150, size=2.0, seed=23)      # stone temple
    kick_times = [t for t, v in SG.KICKS if v >= 0.6]
    bus = {k: np.zeros((SG.N, 2)) for k in ("room", "plate", "hall", "dly")}
    out = {}
    for name, tr in T.items():
        p = MIX[name]
        x = tr.buf
        if not np.any(x):
            continue
        x = chain(x, p) * D.db(p["g"])
        if p.get("duck"):
            x = D.duck(x, kick_times, p["duck"], att=0.002, hold=0.02, rel=0.14)
        x = x * gap_gain(name)[:, None]
        for k in ("room", "plate", "hall", "dly"):
            if p.get(k):
                bus[k] += x * p[k]
        out[name] = x * p.get("dry", 1.0)
    rooms = D.convolve_st(D.peq(D.hp(bus["room"], 150), 450, -2.0, 1.0), ir_room) * 0.55
    plates = D.convolve_st(D.peq(D.hp(bus["plate"], 300), 600, -2.5, 1.0), ir_plate) * 0.5
    dly = D.delay(D.hp(bus["dly"], 300), 3 * SG.S16, fb=0.38, mix=1.0, lpf=4200, hpf=450, n_rep=6) - bus["dly"]
    halls = D.convolve_st(D.peq(D.peq(D.hp(bus["hall"] + dly * 0.35, 200), 500, -3.0, 0.9), 3000, 1.0, 1.0), ir_hall) * 0.42
    halls = D.duck(halls, kick_times, -3.5, rel=0.2)
    plates = D.duck(plates, kick_times, -2, rel=0.18)
    print(f"  mix {time.time() - t0:.1f}s")
    return out, dict(room=rooms, plate=plates, hall=halls, dly=dly * 0.55)


def buses(dry, ret):
    music = sum(v for k, v in dry.items() if k not in NOT_MUSIC and k not in BASS_PAD) + sum(ret.values())
    low = sum(v for k, v in dry.items() if k in BASS_PAD)
    other = sum(v for k, v in dry.items() if k in NOT_MUSIC)
    low = apply_filters(low, "bass_and_pad")
    music = apply_filters(music, "music")
    low = apply_filters(low, "music")
    return music + low + other


SECTION_GAIN = {"invocation": 0.0, "cybele": 0.0, "mithras": -0.4, "mithras_mysteries": -0.3, "manichaeism": 0.0,
                "conflict": 0.2, "climax": 0.7}


def automate(x):
    g = np.zeros(len(x))
    for s in SG.SECTIONS:
        g[int(s["bar"] * SG.BAR * SR):] = SECTION_GAIN.get(s["name"], 0.0)
    g = uniform_filter1d(g, int(0.2 * SR))
    return x * D.db(g)[:, None]


def master_eq(x):
    x = D.hp(x, 25)
    x = D.peq(x, 45, 1.2, 1.0)
    x = D.peq(x, 300, -1.5, 0.8)
    x = D.peq(x, 620, -1.2, 1.0)
    x = D.peq(x, 3000, 0.8, 0.7)
    x = D.peq(x, 5000, 1.5, 0.7)
    x = D.hs(x, 8000, 2.5)
    return x


def glue(x):
    return D.compress(x, -15, 2.0, 0.01, 0.12, knee=8)


def limiter(x, ceil_db=CEIL_DBTP, look=0.003, rel=0.08, os_=4):
    up = signal.resample_poly(x, os_, 1, axis=0)
    pk = np.abs(up).max(axis=1).reshape(-1, os_).max(axis=1)[:len(x)]
    pk = np.pad(pk, (0, len(x) - len(pk)), mode="edge")
    c = D.db(ceil_db)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    L = max(1, int(look * SR))
    g = minimum_filter1d(g, 2 * L + 1)
    g = D._smooth_gain(g, 0.0, np.exp(-1 / (rel * SR)))
    g = np.minimum(g, minimum_filter1d(g, 2 * L + 1))
    g = uniform_filter1d(g, L)
    return x * g[:, None], g


def clip_soft(x, thr_db=-3.0):
    """gentle per-sample soft clip above thr (catches transient spikes before the limiter)"""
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
    for it in range(10):
        z = clip_soft(x * D.db(gain), -2.5)
        y, g = limiter(z)
        lu = D.lufs(y)
        gain += TARGET_LUFS - lu
        if abs(TARGET_LUFS - lu) < 0.02:
            break
    grdb = D.todb(g)
    hot = np.where(grdb < -2.0)[0]
    if len(hot):
        secs = np.unique((hot / SR).round(1))
        print(f"  limiter > 2 dB at {len(secs)} moments, e.g. {secs[:12].tolist()}")
    tp = D.true_peak_db(y)
    if tp > CEIL_DBTP + 0.05:
        y *= D.db(CEIL_DBTP - tp)
    return y, D.lufs(y), D.true_peak_db(y), float(D.todb(g.min()))


def finish(x):
    """trim to the ring-out and fade the very end"""
    y = x[:SG.NOUT].copy()
    k = int(0.75 * SR)
    y[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
    return y


def dither24(x):
    lsb = 1.0 / (2 ** 23)
    r = np.random.default_rng(7)
    return x + (r.random(x.shape) - r.random(x.shape)) * lsb


def beat_energy(x):
    m = x.mean(axis=1)
    nb = int(len(m) / SR / SG.BEAT)
    e = []
    for b in range(nb):
        a = int(b * SG.BEAT * SR); c = int((b + 1) * SG.BEAT * SR)
        e.append(np.sqrt(np.mean(m[a:c] ** 2)))
    e = D.todb(np.array(e))
    return np.clip((e - (e.max() - 15)) / 15, 0, 1)


def write_json(path, lu, tp, energy, dur):
    nbeats = len(energy)
    beats = [dict(index=b, time=round(b * SG.BEAT, 4), bar=b // 4 + 1, beat=b % 4 + 1, downbeat=(b % 4 == 0),
                  energy=round(float(energy[b]), 3)) for b in range(nbeats)]
    secs = []
    for i, s in enumerate(SG.SECTIONS):
        end_t = SG.SECTIONS[i + 1]["bar"] * SG.BAR if i + 1 < len(SG.SECTIONS) else dur
        secs.append(dict(name=s["name"], start=round(s["bar"] * SG.BAR, 4), end=round(end_t, 4),
                         start_bar=s["bar"] + 1, description=s["desc"]))
    ev = {k: sorted(set(round(float(t), 4) for t in v)) for k, v in SG.EVENTS.items()}
    data = dict(
        title="FORGOTTEN GODS", instrumental=True, file=OUT_WAV,
        bpm=SG.BPM, time_signature="4/4",
        key="A: Dorian #4 (Cybele) / Phrygian (Mithras) / Lydian vs Phrygian (Manichaeism)",
        sample_rate=SR, bit_depth=24, channels=2, duration_seconds=round(dur, 4),
        beat_seconds=round(SG.BEAT, 6), bar_seconds=round(SG.BAR, 6), sixteenth_seconds=round(SG.S16, 6),
        first_beat=0.0, final_hit=round(SG.FINAL_T, 4),
        loudness=dict(integrated_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2)),
        sections=secs, cues=sorted(SG.CUES, key=lambda c: c["time"]),
        stops=[dict(start=round(a, 4), end=round(b, 4)) for a, b, k in SG.GAPS],
        accents=sorted(SG.ACCENTS, key=lambda a: a["time"]), events=ev,
        melody=sorted(SG.MELODY, key=lambda d: d["time"]),
        beats=beats, downbeats=[round(b * SG.BAR, 4) for b in range(int(dur / SG.BAR) + 1)],
    )
    with open(path, "w") as f:
        json.dump(data, f, indent=1)


def cached_arrange():
    here = os.path.dirname(os.path.abspath(__file__))
    h = hashlib.sha1()
    for f in ("song.py", "instruments.py", "extra_inst.py", "gods_inst.py", "dsp.py", "samples.py"):
        h.update(open(os.path.join(here, f), "rb").read())
    from samples import CACHE_DIR
    cp = os.path.join(CACHE_DIR, f"arr_{h.hexdigest()[:12]}.pkl")
    names = ("SECTIONS", "ACCENTS", "KICKS", "MELODY", "CUES", "GAPS", "FILTERS")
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
    full = buses(dry, ret)
    full = automate(full)
    y, lu, tp, gr = master(full)
    y = finish(y)
    lu = D.lufs(y); tp = D.true_peak_db(y)
    print(f"LUFS {lu:.2f}  TP {tp:.2f} dBTP  max limiter GR {gr:.2f} dB  len {len(y) / SR:.3f}s")
    sf.write(os.path.join(outdir, OUT_WAV), dither24(y), SR, subtype="PCM_24")
    write_json(os.path.join(outdir, OUT_JSON), lu, tp, beat_energy(y), len(y) / SR)
    if "--stems" in sys.argv:
        sd = os.path.join(outdir, "stems"); os.makedirs(sd, exist_ok=True)
        for st, names in STEMS.items():
            s = sum(dry[n] for n in names if n in dry)
            sf.write(os.path.join(sd, f"GODS_STEM_{st}.wav"), finish(automate(s)), SR, subtype="PCM_24")
        sf.write(os.path.join(sd, "GODS_STEM_reverbs.wav"), finish(automate(sum(ret.values()))), SR, subtype="PCM_24")
    print(f"total {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
