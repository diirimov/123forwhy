"""
THE ENGLISH SWEAT -- mix, master, exports.

    python3 render.py <outdir> [--stems] [--fresh] [--preview]

Writes THE_ENGLISH_SWEAT_FINAL.wav (48 kHz / 24-bit stereo, -14 LUFS integrated, < -1 dBTP)
and THE_ENGLISH_SWEAT_SYNC.json (beats, sections, cues every 2-4 s, accents, events, melody notes).
"""
import os, sys, json, time, hashlib, pickle
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import dsp as D
from dsp import SR
import song as SG

OUT_WAV = "THE_ENGLISH_SWEAT_FINAL.wav"
OUT_JSON = "THE_ENGLISH_SWEAT_SYNC.json"
TARGET_LUFS = -14.0
CEIL_DBTP = -1.3

# gain dB, hp, lp, eq [(f, g, q)], comp (thr, ratio, att, rel), sends, duck dB (kick sidechain), width
MIX = {
    "flute":    dict(g=2.0, hp=250, lp=14000, eq=[(400, -1.5, 1.0), (2900, 2.5, 0.8), (9000, 1.0, 0.7)],
                     comp=(-22, 2.2, 0.004, 0.12), room=0.06, plate=0.20, hall=0.07, dly=0.08, w=1.0),
    "flute8":   dict(g=-3.0, hp=600, lp=12000, eq=[(3500, -2.0, 1.0)], comp=(-24, 2.0, 0.005, 0.1),
                     plate=0.25, hall=0.12, dly=0.10, haas=13),
    "flute_lo": dict(g=-2.0, hp=180, lp=9000, eq=[(1800, 1.5, 1.0)], comp=(-24, 2.0, 0.005, 0.1),
                     room=0.05, plate=0.2, hall=0.2, w=1.0),
    "fiddle":   dict(g=-2.0, hp=220, lp=9000, eq=[(1000, -1.5, 1.2), (2700, 1.0, 1.0)], comp=(-24, 2.5, 0.006, 0.12),
                     room=0.10, plate=0.18, hall=0.05),
    "fiddle_lo": dict(g=-4.0, hp=140, lp=7000, eq=[(400, -1.5, 1.0)], comp=(-24, 2.5, 0.006, 0.12),
                      room=0.10, plate=0.15, hall=0.1, duck=-1),
    "fsec":     dict(g=-7.0, hp=160, lp=8000, eq=[(350, -2.0, 1.0), (2600, 1.0, 1.0)], comp=(-26, 2.0, 0.01, 0.2),
                     plate=0.15, hall=0.30, duck=-4, w=1.4),
    "shawm":    dict(g=-3.0, hp=200, lp=8500, eq=[(800, -1.0, 1.2), (3000, -1.0, 1.5)], comp=(-22, 2.5, 0.004, 0.1),
                     room=0.14, plate=0.12, hall=0.06, duck=-1, w=1.0),
    "harpsi":   dict(g=-3.0, hp=180, lp=12000, eq=[(300, -2.0, 1.0), (3500, 1.0, 1.0)], comp=(-22, 2.5, 0.002, 0.08),
                     room=0.12, plate=0.08, duck=-2, w=1.2),
    "toccata":  dict(g=-8.0, hp=250, lp=11000, eq=[(2500, 1.0, 1.0)], comp=(-24, 2.0, 0.002, 0.08),
                     room=0.10, plate=0.10, hall=0.05, dly=0.05, duck=-3, w=1.3),
    "psal":     dict(g=-6.0, hp=400, lp=12000, eq=[(3500, 1.5, 1.0)], comp=(-24, 2.5, 0.002, 0.08),
                     room=0.10, plate=0.10, hall=0.05, duck=-2, w=1.3),
    "cell":     dict(g=-4.0, hp=300, lp=12000, eq=[(2500, 1.5, 1.0)], comp=(-24, 2.0, 0.002, 0.1),
                     room=0.08, plate=0.12, hall=0.12, dly=0.14, duck=-2, w=1.3),
    "drone":    dict(g=-9.0, hp=70, lp=5000, eq=[(300, -2.0, 1.0), (1200, 1.0, 1.0)], comp=(-26, 2.0, 0.02, 0.3),
                     room=0.10, hall=0.12, duck=-5, w=1.3),
    "bass":     dict(g=-2.0, hp=26, lp=4500, lp4=True, eq=[(55, 1.5, 0.9), (250, -2.0, 1.0), (900, 1.0, 1.0)],
                     comp=(-18, 3.0, 0.003, 0.08), duck=-10, w=0.0),
    "sub":      dict(g=-6.0, hp=22, lp=160, duck=-14, w=0.0),
    "kick":     dict(g=-5.0, hp=26, lp=12000, eq=[(52, 1.5, 1.0), (300, -3.0, 1.0), (3000, 2.0, 1.0)],
                     room=0.03, w=0.0),
    "heart":    dict(g=-4.0, hp=30, lp=2500, eq=[(60, 2.0, 1.0), (150, 1.5, 1.0)], comp=(-20, 2.5, 0.003, 0.1),
                     room=0.06, hall=0.04, w=0.0),
    "bigdrum":  dict(g=-3.0, hp=30, lp=8000, eq=[(70, 2.0, 1.0), (400, -3.0, 1.0)], comp=(-20, 2.5, 0.004, 0.15),
                     room=0.12, hall=0.14, w=1.0),
    "toms":     dict(g=-3.0, hp=55, lp=10000, eq=[(110, 2.0, 1.0), (500, -2.0, 1.0), (3000, 1.5, 1.0)],
                     comp=(-20, 3.0, 0.002, 0.1), room=0.22, hall=0.06, w=1.2),
    "clap":     dict(g=-1.0, hp=250, lp=14000, eq=[(1200, 1.5, 1.0)], comp=(-20, 2.5, 0.002, 0.1),
                     room=0.25, plate=0.15, w=1.4),
    "snare":    dict(g=-6.0, hp=150, lp=13000, eq=[(220, 2.0, 1.2), (5000, 1.5, 1.0)], comp=(-20, 3.0, 0.002, 0.1),
                     room=0.22, plate=0.1, w=0.8),
    "tamb":     dict(g=-7.0, hp=900, lp=15000, eq=[(7000, 1.0, 0.8)], comp=(-24, 2.0, 0.002, 0.06),
                     room=0.12, duck=-2),
    "shaker":   dict(g=-10.0, hp=1200, lp=15000, room=0.12, duck=-2),
    "sleigh":   dict(g=-11.0, hp=1500, lp=15000, room=0.15, duck=-2, w=1.2),
    "wood":     dict(g=-5.0, hp=300, lp=14000, eq=[(1500, 1.0, 1.0)], comp=(-22, 2.5, 0.001, 0.06),
                     room=0.18, plate=0.05, w=1.2),
    "slit":     dict(g=-4.0, hp=90, lp=12000, eq=[(250, 1.0, 1.0)], comp=(-22, 2.5, 0.002, 0.08),
                     room=0.18, plate=0.05, w=1.1),
    "rattle":   dict(g=-6.0, hp=400, lp=12000, eq=[(3000, 1.0, 1.0)], room=0.15, plate=0.1, hall=0.1, w=1.3),
    "bells":    dict(g=-8.0, hp=180, lp=7000, eq=[(2500, -2.0, 1.0)], hall=0.8, dry=0.5, duck=-2, w=1.6),
    "glass":    dict(g=-12.0, hp=300, lp=9000, eq=[(1500, -1.0, 1.0)], plate=0.2, hall=0.5, duck=-3, w=1.6),
    "sizzle":   dict(g=-13.0, hp=4000, lp=16000, room=0.1, duck=-3, w=1.6),
    "fx":       dict(g=-13.0, hp=380, lp=14000, hall=0.3, w=1.3),
    "cym":      dict(g=-12.0, hp=300, lp=15000, eq=[(6000, -1.0, 1.0)], room=0.1, hall=0.2, w=1.3),
}
NO_GAP = {"flute", "flute8", "flute_lo", "fiddle", "fiddle_lo", "shawm", "heart", "fx", "bells", "glass", "cym",
          "rattle", "bigdrum"}
STEMS = {"drums": ["kick", "heart", "bigdrum", "toms", "clap", "snare"],
         "percussion": ["tamb", "shaker", "sleigh", "wood", "slit", "rattle", "cym"],
         "bass": ["bass", "sub"],
         "lead": ["flute", "flute8", "flute_lo", "fiddle", "fiddle_lo", "shawm"],
         "harmony": ["fsec", "harpsi", "toccata", "psal", "cell", "drone"],
         "fever_fx": ["bells", "glass", "sizzle", "fx"]}


def chain(x, p):
    if p.get("hp"):
        x = D.hp(x, p["hp"])
    if p.get("lp"):
        x = D.lp4(x, p["lp"]) if p.get("lp4") else D.lp(x, p["lp"])
    for f, g, q in p.get("eq", []):
        x = D.peq(x, f, g, q)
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


def apply_gaps(x):
    g = np.ones(len(x))
    for t0, t1 in SG.GAPS:
        g[int(t0 * SR):int(t1 * SR)] = 0.0
    g = uniform_filter1d(g, int(0.006 * SR))
    return x * g[:, None]


def mix(T):
    t0 = time.time()
    ir_room = D.make_ir(0.7, predelay=0.006, damp_hi=7000, damp_lo=150, size=0.5, seed=11)
    ir_plate = D.make_ir(1.6, predelay=0.014, damp_hi=9500, damp_lo=250, er=False, size=0.3, seed=12, diffusion_ms=4)
    ir_hall = D.make_ir(3.2, predelay=0.03, damp_hi=5200, damp_lo=160, size=1.8, seed=13)   # a stone church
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
            x = D.duck(x, kick_times, p["duck"], att=0.002, hold=0.02, rel=0.13)
        if name not in NO_GAP:
            x = apply_gaps(x)
        for k in ("room", "plate", "hall", "dly"):
            if p.get(k):
                bus[k] += x * p[k]
        out[name] = x * p.get("dry", 1.0)
    rooms = D.convolve_st(D.peq(D.hp(bus["room"], 150), 450, -2.0, 1.0), ir_room) * 0.55
    plates = D.convolve_st(D.peq(D.hp(bus["plate"], 300), 600, -2.5, 1.0), ir_plate) * 0.5
    dly = D.delay(D.hp(bus["dly"], 300), 3 * SG.S16, fb=0.35, mix=1.0, lpf=3800, hpf=400, n_rep=6) - bus["dly"]
    halls = D.convolve_st(D.peq(D.peq(D.hp(bus["hall"] + dly * 0.4, 220), 500, -3.5, 0.9), 3000, 1.5, 1.0), ir_hall) * 0.4
    halls = D.duck(halls, kick_times, -3, rel=0.2)
    plates = D.duck(plates, kick_times, -2, rel=0.18)
    print(f"  mix {time.time() - t0:.1f}s")
    return out, dict(room=rooms, plate=plates, hall=halls, dly=dly * 0.6)


SECTION_GAIN = {"hook": 0.0, "groove": -0.3, "fever": -0.2, "development": 0.0, "hypnotic": -0.6,
                "peak": 0.6, "conclusion": 0.3}


def automate(x):
    g = np.zeros(len(x))
    for s in SG.SECTIONS:
        g[int(s["bar"] * SG.BAR * SR):] = SECTION_GAIN.get(s["name"], 0.0)
    g = uniform_filter1d(g, int(0.25 * SR))
    return x * D.db(g)[:, None]


def wrap_loop(x):
    y = x[:SG.NLOOP].copy()
    tail = x[SG.NLOOP:]
    y[:len(tail)] += tail
    return y


def master_eq(x):
    x = D.hp(x, 24)
    x = D.peq(x, 38, 1.5, 1.0)
    x = D.peq(x, 52, 0.8, 0.9)
    x = D.peq(x, 320, -1.5, 0.8)
    x = D.peq(x, 3200, 1.0, 0.7)
    x = D.hs(x, 10000, 1.0)
    return x


def glue(x):
    return D.compress(x, -16, 1.8, 0.012, 0.15, knee=8)


def limiter(x, ceil_db=CEIL_DBTP, look=0.003, rel=0.09, os=4):
    up = signal.resample_poly(x, os, 1, axis=0)
    pk = np.abs(up).max(axis=1).reshape(-1, os).max(axis=1)[:len(x)]
    pk = np.pad(pk, (0, len(x) - len(pk)), mode="edge")
    c = D.db(ceil_db)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    L = max(1, int(look * SR))
    g = minimum_filter1d(g, 2 * L + 1)
    g = D._smooth_gain(g, 0.0, np.exp(-1 / (rel * SR)))
    g = np.minimum(g, minimum_filter1d(g, 2 * L + 1))
    g = uniform_filter1d(g, L)
    return x * g[:, None], g


def master(x):
    x = master_eq(x)
    x = glue(x)
    gain = 0.0
    for it in range(8):
        y, g = limiter(x * D.db(gain))
        lu = D.lufs(y)
        gain += TARGET_LUFS - lu
        if abs(TARGET_LUFS - lu) < 0.02:
            break
    grdb = D.todb(g)
    hot = np.where(grdb < -1.5)[0]
    if len(hot):
        secs = np.unique((hot / SR).round(1))
        print(f"  limiter > 1.5 dB at {len(secs)} moments, e.g. {secs[:12].tolist()}")
    tp = D.true_peak_db(y)
    if tp > CEIL_DBTP + 0.05:
        y *= D.db(CEIL_DBTP - tp)
    return y, D.lufs(y), D.true_peak_db(y), float(D.todb(g.min()))


def dither24(x):
    lsb = 1.0 / (2 ** 23)
    r = np.random.default_rng(7)
    return x + (r.random(x.shape) - r.random(x.shape)) * lsb


def beat_energy(x):
    m = x.mean(axis=1)
    e = []
    for b in range(SG.NBARS * 4):
        a = int(b * SG.BEAT * SR); c = int((b + 1) * SG.BEAT * SR)
        e.append(np.sqrt(np.mean(m[a:c] ** 2)))
    e = D.todb(np.array(e))
    return np.clip((e - (e.max() - 15)) / 15, 0, 1)


def write_json(path, lu, tp, energy):
    beats = [dict(index=b, time=round(b * SG.BEAT, 4), bar=b // 4 + 1, beat=b % 4 + 1, downbeat=(b % 4 == 0),
                  energy=round(float(energy[b]), 3)) for b in range(SG.NBARS * 4)]
    secs = []
    for i, s in enumerate(SG.SECTIONS):
        end_bar = SG.SECTIONS[i + 1]["bar"] if i + 1 < len(SG.SECTIONS) else SG.NBARS
        secs.append(dict(name=s["name"], start=round(s["bar"] * SG.BAR, 4), end=round(end_bar * SG.BAR, 4),
                         start_bar=s["bar"] + 1, end_bar=end_bar, description=s["desc"]))
    ev = {k: sorted(set(round(float(t), 4) for t in v)) for k, v in SG.EVENTS.items()}
    data = dict(
        title="THE ENGLISH SWEAT", instrumental=True, file=OUT_WAV,
        bpm=SG.BPM, time_signature="4/4", key="G minor (Aeolian/Dorian) with the English false relation B-flat/B-natural",
        sample_rate=SR, bit_depth=24, channels=2, duration_seconds=round(SG.NLOOP / SR, 4),
        beat_seconds=round(SG.BEAT, 6), bar_seconds=round(SG.BAR, 6), sixteenth_seconds=round(SG.S16, 6),
        bars=SG.NBARS, first_beat=0.0,
        loop=dict(seamless=True, loop_start=0.0, loop_end=round(SG.NLOOP / SR, 4),
                  note="Exactly 36 bars. The reverb tail is folded onto the start; the closing phrase resolves to G "
                       "and the heartbeat 'lub' at 63.889 s leads into the 'dub' + hook at 0.000 s."),
        loudness=dict(integrated_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2)),
        sections=secs, cues=sorted(SG.CUES, key=lambda c: c["time"]),
        stops=[dict(start=round(a, 4), end=round(b, 4)) for a, b in SG.GAPS],
        accents=sorted(SG.ACCENTS, key=lambda a: a["time"]), events=ev,
        melody=sorted(SG.MELODY, key=lambda d: d["time"]),
        beats=beats, downbeats=[round(b * SG.BAR, 4) for b in range(SG.NBARS)],
    )
    with open(path, "w") as f:
        json.dump(data, f, indent=1)


def cached_arrange():
    here = os.path.dirname(os.path.abspath(__file__))
    h = hashlib.sha1()
    for f in ("song.py", "instruments.py", "sweat_inst.py", "dsp.py", "samples.py"):
        h.update(open(os.path.join(here, f), "rb").read())
    from samples import CACHE_DIR
    cp = os.path.join(CACHE_DIR, f"arr_{h.hexdigest()[:12]}.pkl")
    if os.path.exists(cp) and "--fresh" not in sys.argv:
        with open(cp, "rb") as f:
            st = pickle.load(f)
        SG.reset()
        for k, v in st["T"].items():
            SG.T[k].buf = v.astype(np.float64)
        for name in ("SECTIONS", "ACCENTS", "KICKS", "MELODY", "CUES", "GAPS"):
            getattr(SG, name)[:] = st[name]
        SG.EVENTS.update(st["E"])
        return SG.T
    T = SG.arrange()
    st = dict(T={k: v.buf.astype(np.float32) for k, v in T.items()}, E=dict(SG.EVENTS))
    for name in ("SECTIONS", "ACCENTS", "KICKS", "MELODY", "CUES", "GAPS"):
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
    full = automate(full)
    full = wrap_loop(full)
    y, lu, tp, gr = master(full)
    print(f"LUFS {lu:.2f}  TP {tp:.2f} dBTP  max limiter GR {gr:.2f} dB  len {len(y) / SR:.3f}s")
    sf.write(os.path.join(outdir, OUT_WAV), dither24(y), SR, subtype="PCM_24")
    write_json(os.path.join(outdir, OUT_JSON), lu, tp, beat_energy(y))
    if "--stems" in sys.argv:
        sd = os.path.join(outdir, "stems"); os.makedirs(sd, exist_ok=True)
        for st, names in STEMS.items():
            s = sum(dry[n] for n in names if n in dry)
            sf.write(os.path.join(sd, f"SWEAT_STEM_{st}.wav"), wrap_loop(automate(s)), SR, subtype="PCM_24")
        sf.write(os.path.join(sd, "SWEAT_STEM_reverbs.wav"), wrap_loop(automate(sum(ret.values()))), SR, subtype="PCM_24")
    print(f"total {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
