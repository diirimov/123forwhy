"""
THE VAMPIRE EPIDEMIC -- 1732 : mix, master, exports.

    python3 render.py <outdir> [--stems]

Writes VAMPIRE_EPIDEMIC_FINAL.wav (stereo, 48 kHz, 24-bit) and VAMPIRE_EPIDEMIC_SYNC.json
(beats, bars, sections, sound-design sync points, hook notes).
"""
import os, sys, json, time
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import dsp as D
from dsp import SR
import song as SG

OUT_WAV = os.environ.get("VAMP_OUT", "VAMPIRE_EPIDEMIC_V2.wav")
OUT_JSON = os.environ.get("VAMP_OUT_JSON", "VAMPIRE_EPIDEMIC_V2_SYNC.json")
TARGET_LUFS = float(os.environ.get("VAMP_LUFS", "-11.0"))
CEIL_DBTP = -1.0

# g: gain dB | hp/lp | eq [(f, g, q)] | comp (thr, ratio, att, rel) | sends | duck: kick sidechain dB | w: width
MIX = {
    "kick":    dict(g=-6.5, hp=28, lp=14000, eq=[(48, 2.0, 1.0), (280, -3.0, 1.0), (3200, 2.0, 1.0)], w=0.0),
    "lub":     dict(g=-6.0, hp=35, lp=1800, eq=[(70, 1.5, 1.0)], w=0.0, duck=-3),
    "clap":    dict(g=3.0, hp=300, lp=15000, eq=[(1400, 2.0, 1.0), (6000, 1.5, 0.8)], comp=(-20, 3.0, 0.002, 0.08),
                    room=0.22, plate=0.18, w=1.3),
    "snare":   dict(g=-6.0, hp=160, lp=14000, eq=[(220, 2.0, 1.2), (5000, 2.0, 1.0)], comp=(-20, 3.0, 0.002, 0.1),
                    room=0.2, plate=0.1, w=0.8),
    "shovel":  dict(g=0.0, hp=180, lp=13000, eq=[(2200, 1.5, 1.0), (450, -2.0, 1.0)], comp=(-20, 3.0, 0.001, 0.08),
                    room=0.25, plate=0.12, hall=0.06, w=1.2),
    "hats":    dict(g=-7.0, hp=3000, lp=16000, eq=[(9000, 1.0, 0.8)], room=0.08, w=1.2),
    "ohat":    dict(g=-12.0, hp=2500, lp=16000, room=0.1, w=1.2),
    "tamb":    dict(g=-13.0, hp=1500, lp=15000, room=0.12, w=1.3),
    "darb":    dict(g=-4.0, hp=90, lp=13000, eq=[(250, 1.0, 1.0), (3500, 1.5, 1.0)], comp=(-22, 2.5, 0.002, 0.08),
                    room=0.2, w=1.2, duck=-2),
    "frame":   dict(g=-4.0, hp=45, lp=6000, eq=[(95, 2.0, 1.0), (400, -3.0, 1.0)], room=0.15, hall=0.12, w=1.0),
    "toms":    dict(g=-4.0, hp=55, lp=11000, eq=[(110, 2.0, 1.0), (500, -2.5, 1.0), (3000, 1.5, 1.0)],
                    comp=(-20, 3.0, 0.002, 0.1), room=0.2, hall=0.1, w=1.2),
    "bass":    dict(g=-0.5, hp=30, lp=5000, lp4=True, eq=[(70, 1.0, 0.9), (250, -2.5, 1.0), (900, 1.5, 1.0)],
                    comp=(-18, 3.0, 0.003, 0.08), duck=-8, w=0.0),
    "sub":     dict(g=-7.0, hp=24, lp=140, duck=-12, w=0.0),
    "lute":    dict(g=6.0, hp=220, lp=12500, eq=[(400, -2.0, 1.0), (2500, 1.5, 1.0)], comp=(-22, 2.5, 0.002, 0.08),
                    room=0.12, plate=0.12, hall=0.05, dly=0.07, duck=-2, w=1.1),
    "harp":    dict(g=-6.0, hp=120, lp=9000, eq=[(300, -1.5, 1.0)], room=0.1, plate=0.1, hall=0.1, duck=-3, w=1.2),
    "dulc":    dict(g=5.0, hp=250, lp=14000, eq=[(500, -1.5, 1.0), (3000, 1.5, 1.0)], comp=(-22, 2.0, 0.002, 0.1),
                    room=0.1, plate=0.15, hall=0.08, dly=0.1, duck=-2, w=1.2),
    "casc":    dict(g=0.5, hp=600, lp=13000, eq=[(3500, 1.0, 1.0)], comp=(-24, 2.0, 0.002, 0.08),
                    plate=0.15, hall=0.1, dly=0.12, duck=-3, w=1.5),
    "vln":     dict(g=5.0, hp=280, lp=11000, eq=[(1200, -1.0, 1.0), (2800, 1.5, 1.0)], comp=(-24, 2.0, 0.008, 0.15),
                    room=0.1, plate=0.15, hall=0.18, duck=-2, w=1.3),
    "vln_lo":  dict(g=2.0, hp=160, lp=8000, eq=[(350, -1.5, 1.0), (2200, 1.0, 1.0)], comp=(-24, 2.0, 0.008, 0.15),
                    room=0.1, plate=0.12, hall=0.18, duck=-3, w=1.2),
    "chop":    dict(g=-1.0, hp=300, lp=10000, eq=[(2600, 1.5, 1.0)], comp=(-22, 3.0, 0.002, 0.06),
                    room=0.15, plate=0.08, duck=-2, w=1.4),
    "psal":    dict(g=0.5, hp=400, lp=12000, eq=[(3500, 1.5, 1.0)], comp=(-24, 2.5, 0.002, 0.08),
                    room=0.12, plate=0.08, duck=-2, w=1.4),
    "organ":   dict(g=2.5, hp=60, lp=9000, eq=[(250, -2.5, 0.9), (1500, 1.0, 1.0)], comp=(-24, 2.0, 0.02, 0.25),
                    room=0.1, hall=0.25, duck=-6, w=1.4),
    "org_lead": dict(g=8.0, hp=150, lp=10000, eq=[(350, -2.0, 1.0), (2000, 1.5, 1.0)], comp=(-22, 2.0, 0.005, 0.12),
                     room=0.1, plate=0.1, hall=0.2, duck=-3, w=1.1),
    "bells":   dict(g=-3.0, hp=150, lp=6000, eq=[(2500, -2.0, 1.0)], hall=0.8, dry=0.45, duck=-3, w=1.5),
    "creak":   dict(g=-4.0, hp=120, lp=9000, eq=[(950, 1.0, 1.2)], room=0.25, hall=0.2, w=1.0),
    "bats":    dict(g=2.0, hp=250, lp=12000, room=0.15, hall=0.12, w=1.4),
    "wind":    dict(g=-11.0, hp=250, lp=9000, hall=0.2, duck=-4, w=1.5),
    "riser":   dict(g=-10.0, hp=250, lp=14000, hall=0.25, w=1.3),
    "knock":   dict(g=-6.0, hp=90, lp=9000, eq=[(240, 1.5, 1.2), (1200, 1.5, 1.0)], comp=(-20, 3.0, 0.001, 0.06),
                    room=0.22, w=1.2),
    "heartfx": dict(g=-8.0, hp=28, lp=6000, eq=[(55, 1.5, 1.0)], room=0.1, hall=0.15, w=0.0),
    "carillon": dict(g=-10.0, hp=200, lp=7000, eq=[(2500, -1.5, 1.0)], plate=0.1, hall=0.45, dry=0.7, duck=-2, w=1.5),
    "pizz":    dict(g=-3.0, hp=250, lp=11000, eq=[(2700, 1.0, 1.0)], comp=(-22, 2.5, 0.001, 0.06),
                    room=0.15, plate=0.1, w=1.3),
    "impact":  dict(g=-6.5, hp=25, lp=14000, eq=[(45, 1.5, 1.0), (300, -2.0, 1.0)], hall=0.25, w=1.2),
}
STEMS = {"drums": ["kick", "lub", "clap", "snare", "toms", "frame"],
         "percussion": ["hats", "ohat", "tamb", "darb", "shovel", "knock"],
         "bass": ["bass", "sub"],
         "lead": ["lute", "dulc", "vln", "org_lead", "pizz"],
         "harmony": ["harp", "casc", "vln_lo", "chop", "psal", "organ"],
         "sound_design": ["bells", "carillon", "creak", "bats", "wind", "riser", "impact", "heartfx"]}
NO_GAP = {"heartfx", "creak", "bats", "bells", "riser", "impact", "wind", "shovel"}


def apply_gaps(x):
    g = np.ones(len(x))
    for t0, t1 in SG.GAPS:
        g[int(t0 * SR):int(t1 * SR)] = 0.0
    g = uniform_filter1d(g, int(0.005 * SR))
    return x * g[:, None]


def _degrit_env():
    """VAMP_DEGRIT="vln:18x2,chop:12" -> {name: (dB of non-tonal attenuation above ~1.6 kHz, passes)}"""
    out = {}
    for it in filter(None, os.environ.get("VAMP_DEGRIT", "").split(",")):
        k, v = it.split(":")
        db, _, n = v.partition("x")
        out[k] = (float(db), int(n or 1))
    return out


DEGRIT = _degrit_env()
TRIM = {k: float(v) for k, v in (it.split(":") for it in filter(None, os.environ.get("VAMP_TRIM", "").split(",")))}


def degrit(x, att_db, f0=1800.0):
    """Remove bow/rosin scrape and inharmonic grit from a layer WITHOUT touching its notes.
    STFT median filtering: H = sustained partials (median along time), P = clean transients (median
    along frequency). Whatever is neither (the residual) is the scratchy friction noise; above f0 it is
    attenuated by att_db. Pitches, rhythm and the low/mid body are untouched."""
    from scipy.signal import stft, istft
    from scipy.ndimage import median_filter
    a = D.db(-att_db)
    y = np.zeros_like(x)
    for c in range(x.shape[1]):
        f, t, Z = stft(x[:, c], SR, nperseg=2048, noverlap=1536)
        M = np.abs(Z) + 1e-12
        H = median_filter(M, size=(1, 17))
        P = median_filter(M, size=(17, 1))
        K = np.minimum(np.maximum(H, P), M)
        R = M - K
        g = np.sqrt(K ** 2 + (a * R) ** 2) / M
        w = np.clip((f - f0 * 0.75) / (f0 * 0.5), 0, 1)[:, None]          # smooth band split
        g = 1 - w * (1 - g)
        _, yy = istft(Z * g, SR, nperseg=2048, noverlap=1536)
        y[:, c] = np.pad(yy, (0, max(0, len(x) - len(yy))))[:len(x)]
    return y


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
    if p.get("w", 1.0) != 1.0:
        x = D.width(x, p["w"])
    return x


def mix(T):
    t0 = time.time()
    ir_room = D.make_ir(0.6, predelay=0.006, damp_hi=7000, damp_lo=150, size=0.5, seed=11)
    ir_plate = D.make_ir(1.4, predelay=0.012, damp_hi=9000, damp_lo=250, er=False, size=0.3, seed=12, diffusion_ms=4)
    ir_hall = D.make_ir(3.0, predelay=0.03, damp_hi=5000, damp_lo=160, size=1.8, seed=13)   # a stone church
    kick_times = [t for t, v in SG.KICKS if v >= 0.6 and not any(a <= t < b for a, b in SG.GAPS)]
    bus = {k: np.zeros((SG.N, 2)) for k in ("room", "plate", "hall", "dly")}
    out = {}
    mute = set(filter(None, os.environ.get("VAMP_MUTE", "").split(",")))
    dump = set(filter(None, os.environ.get("VAMP_DUMP", "").split(",")))
    for name, tr in T.items():
        p = MIX[name]
        x = tr.buf
        if not np.any(x) or name in mute:
            continue
        if name in DEGRIT:
            for _ in range(DEGRIT[name][1]):
                x = degrit(x, DEGRIT[name][0], 1600.0)
        x = chain(x, p) * D.db(p["g"] + TRIM.get(name, 0.0))
        if p.get("duck"):
            x = D.duck(x, kick_times, p["duck"], att=0.002, hold=0.02, rel=0.12)
        if name not in NO_GAP:
            x = apply_gaps(x)
        for k in ("room", "plate", "hall", "dly"):
            if p.get(k):
                bus[k] += x * p[k]
        out[name] = x * p.get("dry", 1.0)
        if name in dump:
            np.save(os.path.join(os.environ["VAMP_DUMP_DIR"], name + ".npy"), x.astype(np.float32))
    stats = {}
    for name, x in out.items():
        row = {}
        for a, b in zip(SG.SECTIONS, SG.SECTIONS[1:] + [dict(t=SG.TOTAL)]):
            seg = x[int(a["t"] * SR):int(b["t"] * SR)]
            w = int(0.05 * SR)
            k = len(seg) // w
            if k < 2:
                row[a["name"] + "@" + str(a["bar"])] = -180.0; continue
            e = np.sqrt((seg[:k * w] ** 2).mean(axis=1).reshape(k, w).mean(axis=1))
            row[a["name"] + "@" + str(a["bar"])] = round(float(D.todb(np.percentile(e, 99) + 1e-9)), 1)
        stats[name] = row
    if os.environ.get("VAMP_STATS"):
        json.dump(stats, open(os.environ["VAMP_STATS"], "w"), indent=0)
    rooms = D.convolve_st(D.peq(D.hp(bus["room"], 150), 450, -2.0, 1.0), ir_room) * 0.5
    plates = D.convolve_st(D.peq(D.hp(bus["plate"], 300), 600, -2.5, 1.0), ir_plate) * 0.45
    dly = D.delay(D.hp(bus["dly"], 300), 3 * SG.S16, fb=0.33, mix=1.0, lpf=3800, hpf=400, n_rep=6) - bus["dly"]
    halls = D.convolve_st(D.peq(D.peq(D.hp(bus["hall"] + dly * 0.4, 220), 500, -3.5, 0.9), 3000, 1.0, 1.0),
                          ir_hall) * 0.38
    halls = D.duck(halls, kick_times, -4, rel=0.2)
    plates = D.duck(plates, kick_times, -2, rel=0.16)
    print(f"  mix {time.time() - t0:.1f}s")
    return out, dict(room=rooms, plate=plates, hall=halls, dly=dly * 0.55)


SECTION_GAIN = {"hook": 0.3, "groove": 0.6, "dark_verse": 1.2, "build": 0.2, "turn": 0.4, "variation": 0.8,
                "finale": 0.8, "last_call": 0.4, "end": 0.6}


def automate(x):
    g = np.zeros(len(x))
    for s in SG.SECTIONS:
        g[int(s["t"] * SR):] = SECTION_GAIN.get(s["name"], 0.0)
    g = uniform_filter1d(g, int(0.12 * SR))
    return x * D.db(g)[:, None]


def master_eq(x):
    x = D.hp(x, 25)
    x = D.peq(x, 45, 1.0, 1.0)
    x = D.peq(x, 330, -1.5, 0.8)
    x = D.peq(x, 3000, 0.8, 0.7)
    x = D.hs(x, 11000, 1.0)
    return x


def mono_bass(x, f=120):
    lo = D.lp4(x, f)
    hi = x - lo
    m = lo.mean(axis=1, keepdims=True)
    return hi + np.repeat(m, 2, axis=1)


def glue(x):
    return D.compress(x, -14, 1.7, 0.015, 0.16, knee=8)


def limiter(x, ceil_db=CEIL_DBTP, look=0.003, rel=0.08, os=4):
    up = signal.resample_poly(x, os, 1, axis=0)
    pk = np.abs(up).max(axis=1).reshape(-1, os).max(axis=1)[:len(x)]
    pk = np.pad(pk, (0, len(x) - len(pk)), mode="edge")
    c = D.db(ceil_db - 0.15)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    L = max(1, int(look * SR))
    g = minimum_filter1d(g, 2 * L + 1)
    g = D._smooth_gain(g, 0.0, np.exp(-1 / (rel * SR)))
    g = np.minimum(g, minimum_filter1d(g, 2 * L + 1))
    g = uniform_filter1d(g, L)
    return x * g[:, None], g


def soft_sat(x, amt=0.25):
    """gentle tape-style saturation before the limiter (catches transients musically)"""
    return (1 - amt) * x + amt * np.tanh(x * 1.2) / 1.2


def master(x):
    x = master_eq(x)
    x = mono_bass(x)
    x = glue(x)
    gain = 0.0
    for it in range(10):
        y, g = limiter(soft_sat(x * D.db(gain)))
        lu = D.lufs(y)
        gain += TARGET_LUFS - lu
        if abs(TARGET_LUFS - lu) < 0.03:
            break
    grdb = D.todb(g)
    print(f"  limiter: max GR {grdb.min():.1f} dB, >3 dB for {np.mean(grdb < -3) * 100:.1f}% of samples")
    tp = D.true_peak_db(y)
    if tp > CEIL_DBTP - 0.05:
        y *= D.db(CEIL_DBTP - 0.05 - tp)
    return y, D.lufs(y), D.true_peak_db(y), float(grdb.min())


def finish(y):
    n = int(SG.TOTAL * SR)
    y = y[:n].copy()
    R = int(0.35 * SR)
    y[-R:] *= (np.cos(np.linspace(0, np.pi / 2, R)) ** 2)[:, None]
    A = int(0.002 * SR)
    y[:A] *= np.linspace(0, 1, A)[:, None]
    return y


MUTED = set(filter(None, os.environ.get("VAMP_MUTE", "").split(",")))


def clean_events(evs):
    """drop sync points whose sound was muted in this export; reword freezes whose reply was muted"""
    out = []
    for e in evs:
        e = dict(e)
        if e["kind"] in MUTED:
            continue
        if e["kind"] == "reply" and any(e["desc"].startswith(m) for m in MUTED):
            continue
        if MUTED:
            for m in MUTED:
                e["desc"] = e["desc"].replace("bats replies", "heart replies") if m == "bats" else e["desc"]
                e["desc"] = e["desc"].replace(f", {m} replies", "")
                e["desc"] = e["desc"].replace(", bats on beat 4", "") if m == "bats" else e["desc"]
        out.append(e)
    return out


def write_json(path, lu, tp):
    beats = []
    for b in range(SG.NBARS * 4 + 1):
        bar, bt = divmod(b, 4)
        beats.append(dict(t=round(SG.t_of(bar, bt * 4), 3), bar=bar, beat=bt + 1))
    hook = [dict(t=round(SG.t_of(0, p), 3), dur=round(d * SG.S16, 3), note=n) for p, d, n in SG.CALL]
    data = dict(
        title="THE VAMPIRE EPIDEMIC - 1732 (V2)", freezes=[[round(a, 3), round(b, 3)] for a, b in SG.GAPS],
        file=OUT_WAV, bpm=SG.BPM, key="D minor (Hungarian/Balkan raised 4th G#)", meter="4/4 with 3+3+2 accents",
        duration_s=round(SG.TOTAL, 3), bar_s=round(SG.BAR, 5), beat_s=round(SG.BEAT, 5), swing_16th=SG.SWING,
        loudness_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2),
        sections=SG.SECTIONS,
        hook_call_notes=hook,
        events=sorted(clean_events(SG.EVENTS), key=lambda e: e["t"]),
        removed_layers=sorted(MUTED),
        heartbeats=[round(t, 3) for t, v in SG.KICKS],
        beats=beats,
    )
    with open(path, "w") as f:
        json.dump(data, f, indent=1)


def main():
    outdir = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(outdir, exist_ok=True)
    t0 = time.time()
    T = SG.arrange()
    print(f"  arrange {time.time() - t0:.1f}s")
    out, buses = mix(T)
    x = sum(out.values()) + sum(buses.values())
    x = automate(x)
    y, lu, tp, gr = master(x)
    y = finish(y)
    lu = D.lufs(y); tp = D.true_peak_db(y)
    lsb = 1.0 / (2 ** 23)
    r = np.random.default_rng(7)
    y = y + (r.random(y.shape) - r.random(y.shape)) * lsb
    sf.write(os.path.join(outdir, OUT_WAV), y, SR, subtype="PCM_24")
    write_json(os.path.join(outdir, OUT_JSON), lu, tp)
    print(f"  wrote {OUT_WAV}: {len(y) / SR:.2f}s  {lu:.2f} LUFS  TP {tp:.2f} dBTP  peak {D.todb(np.abs(y).max()):.2f} dBFS")
    if "--stems" in sys.argv:
        sd = os.path.join(outdir, "stems"); os.makedirs(sd, exist_ok=True)
        for k, names in STEMS.items():
            s = sum(out[n] for n in names if n in out)
            sf.write(os.path.join(sd, f"{k}.wav"), s[:len(y)] * D.db(-6), SR, subtype="PCM_24")
        np.save(os.path.join(sd, "premaster.npy"), x.astype(np.float32))
    print(f"  total {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
