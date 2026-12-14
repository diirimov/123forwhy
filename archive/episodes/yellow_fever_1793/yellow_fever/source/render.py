"""
YELLOW FEVER -- mix, master, exports.

    python3 render.py <outdir> [--fresh] [--no-stems]

Writes into <outdir>:
  YELLOW_FEVER_FINAL.wav             48 kHz / 24-bit stereo, ~-14 LUFS integrated, true peak < -1 dBTP, 60.000 s
  stems/YF_STEM_0x_*.wav             7 stems (each with its own reverb), at the master's gain, pre-limiter:
                                     they sum to the master before the final glue/limiter stage
  YELLOW_FEVER_BEATMAP.json          everything for animation sync (beats, bars, sections, cues, events, melody)
  YELLOW_FEVER_BEATS.csv             one row per beat
  YELLOW_FEVER_EVENTS.csv            one row per sync event (knock, mosquito, bell, cannon, fill, clap...)
  YELLOW_FEVER_MARKERS_audacity.txt  label track (File > Import > Labels) with sections, cues and accents
"""
import os, sys, json, time, hashlib, pickle, csv
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import dsp as D
from dsp import SR
import song as SG

OUT_WAV = "YELLOW_FEVER_FINAL.wav"
TARGET_LUFS = -14.0
CEIL_DBTP = -1.2

# gain dB, hp, lp, eq [(f, g, q)], comp (thr, ratio, att, rel), sends, duck dB (kick sidechain), width
MIX = {
    "flute":    dict(g=2.5, hp=260, lp=13000, eq=[(450, -1.5, 1.0), (2800, 1.5, 0.8), (7500, -1.0, 0.8)],
                     comp=(-22, 2.2, 0.004, 0.12), room=0.07, plate=0.16, hall=0.08, dly=0.10, w=1.0),
    "flute8":   dict(g=-4.5, hp=650, lp=10000, eq=[(3500, -2.5, 1.0)], comp=(-24, 2.0, 0.005, 0.1),
                     plate=0.22, hall=0.12, dly=0.10, haas=12),
    "tenor":    dict(g=1.0, hp=160, lp=9000, eq=[(1600, 1.5, 1.0), (350, -1.0, 1.0)], comp=(-24, 2.0, 0.005, 0.1),
                     room=0.06, plate=0.18, hall=0.18),
    "ocarina":  dict(g=1.0, hp=250, lp=9000, eq=[(1200, 1.0, 1.0)], comp=(-24, 2.0, 0.006, 0.12),
                     plate=0.22, hall=0.22, dly=0.12),
    "fiddle":   dict(g=-2.5, hp=230, lp=7500, eq=[(1000, -1.5, 1.2), (2700, -1.5, 1.2), (5000, -2.0, 1.0)],
                     comp=(-24, 2.5, 0.006, 0.12), room=0.12, plate=0.16, hall=0.08),
    "fiddle2":  dict(g=-6.0, hp=160, lp=6000, eq=[(400, -1.5, 1.0), (2700, -1.5, 1.2)], comp=(-24, 2.5, 0.006, 0.12),
                     room=0.10, plate=0.15, hall=0.12, duck=-1.5),
    "harp":     dict(g=2.0, hp=110, lp=12000, eq=[(250, -1.5, 1.0), (3000, 1.0, 1.0)], comp=(-22, 2.0, 0.003, 0.1),
                     room=0.10, plate=0.14, hall=0.12, duck=-2, w=1.2),
    "marimba":  dict(g=1.5, hp=140, lp=11000, eq=[(300, -2.0, 1.0), (2500, 1.0, 1.0)], comp=(-22, 2.5, 0.002, 0.08),
                     room=0.14, plate=0.10, hall=0.06, duck=-2, w=1.1),
    "mar_ost":  dict(g=-2.5, hp=200, lp=10000, eq=[(350, -2.0, 1.0)], comp=(-24, 2.0, 0.002, 0.08),
                     room=0.12, plate=0.08, dly=0.06, duck=-4, w=1.4),
    "strum":    dict(g=-2.0, hp=280, lp=11000, eq=[(500, -2.0, 1.0), (3000, 1.0, 1.0)], comp=(-24, 3.0, 0.002, 0.06),
                     room=0.14, plate=0.06, duck=-3, w=1.4),
    "pad":      dict(g=-9.0, hp=250, lp=7000, eq=[(2500, -2.0, 1.0)], comp=(-26, 2.0, 0.02, 0.2),
                     plate=0.2, hall=0.35, duck=-6, w=1.5),
    "bass":     dict(g=-2.5, hp=28, lp=5000, lp4=True, eq=[(60, 1.0, 0.9), (250, -3.5, 1.0)],
                     comp=(-18, 3.0, 0.003, 0.08), duck=-9, w=0.0),
    "sub":      dict(g=-9.0, hp=22, lp=160, duck=-12, w=0.0),
    "kick":     dict(g=-6.5, hp=26, lp=12000, eq=[(52, 1.5, 1.0), (300, -3.0, 1.0), (3000, 1.5, 1.0)],
                     room=0.02, w=0.0),
    "clap":     dict(g=-4.0, hp=300, lp=12000, eq=[(1300, 1.5, 1.0), (6000, -1.0, 1.0)], comp=(-20, 2.5, 0.002, 0.1),
                     room=0.25, plate=0.14, w=1.3),
    "snare":    dict(g=-7.0, hp=160, lp=11000, eq=[(220, 2.0, 1.2)], comp=(-20, 3.0, 0.002, 0.1),
                     room=0.22, plate=0.1, w=0.8),
    "conga":    dict(g=1.5, hp=80, lp=12000, eq=[(320, -2.0, 1.0), (700, -1.0, 1.0), (4000, 2.0, 1.0)],
                     comp=(-22, 2.5, 0.002, 0.08), room=0.16, plate=0.04, w=1.1),
    "bongo":    dict(g=-3.5, hp=180, lp=11000, eq=[(3200, 1.0, 1.0)], comp=(-22, 2.5, 0.002, 0.08),
                     room=0.16, w=1.2),
    "tumba":    dict(g=-1.0, hp=60, lp=10000, eq=[(120, 1.0, 1.0), (280, -2.0, 1.0), (3000, 1.5, 1.0)], comp=(-20, 2.5, 0.003, 0.1),
                     room=0.2, hall=0.06, w=1.1),
    "cajon":    dict(g=-4.0, hp=60, lp=9000, room=0.15, w=1.0),
    "claves":   dict(g=-7.0, hp=600, lp=9000, eq=[(2000, -1.0, 1.0)], room=0.18, plate=0.05, w=1.0),
    "wood":     dict(g=-7.0, hp=300, lp=10000, room=0.18, w=1.2),
    "iron":     dict(g=-13.0, hp=500, lp=6500, eq=[(1060, -2.0, 2.0), (3000, -2.0, 1.0)], room=0.15, duck=-2, w=1.2),
    "cowbell":  dict(g=-11.0, hp=500, lp=7000, eq=[(3000, -2.0, 1.0)], room=0.14, duck=-1.5),
    "guiro":    dict(g=-10.0, hp=700, lp=7500, eq=[(4000, -2.0, 1.0)], room=0.14, duck=-1.5, w=1.2),
    "shaker":   dict(g=-9.0, hp=1500, lp=12000, eq=[(6000, -1.5, 1.0)], room=0.12, duck=-2),
    "tamb":     dict(g=-12.0, hp=1200, lp=10000, room=0.14, duck=-2),
    "rattle":   dict(g=-8.0, hp=400, lp=9000, eq=[(3000, -1.0, 1.0)], room=0.15, plate=0.1, hall=0.1, w=1.3),
    "knock":    dict(g=-2.0, hp=90, lp=9000, eq=[(250, 1.0, 1.0), (1200, 1.5, 1.0)], comp=(-20, 2.5, 0.002, 0.08),
                     room=0.25, plate=0.05, w=1.0),
    "bells":    dict(g=-11.0, hp=200, lp=5500, eq=[(2500, -3.0, 1.0)], hall=0.9, dry=0.45, duck=-2, w=1.6),
    "cannon":   dict(g=-4.0, hp=28, lp=1200, room=0.0, hall=0.35, w=1.2),
    "mosquito": dict(g=3.5, hp=260, lp=4000, eq=[(1400, 0.5, 1.0)], comp=(-24, 2.0, 0.004, 0.1),
                     plate=0.18, hall=0.12, dly=0.16, w=1.0),
    "fx":       dict(g=-15.0, hp=300, lp=8000, hall=0.25, w=1.3),
    "cym":      dict(g=-14.0, hp=350, lp=11000, eq=[(6000, -2.0, 1.0)], room=0.1, hall=0.2, w=1.3),
}
STEMS = {
    "01_DRUMS": ["kick", "clap", "snare"],
    "02_PERCUSSION": ["conga", "bongo", "tumba", "cajon", "claves", "wood", "iron", "cowbell", "guiro", "shaker",
                      "tamb", "rattle", "cym"],
    "03_BASS": ["bass", "sub"],
    "04_LEAD_FLUTE_FIDDLE": ["flute", "flute8", "tenor", "ocarina", "fiddle", "fiddle2"],
    "05_PLUCKS_MALLETS": ["harp", "marimba", "mar_ost", "strum", "pad"],
    "06_MOSQUITO": ["mosquito"],
    "07_KNOCKS_BELLS_FX": ["knock", "bells", "cannon", "fx"],
}
for st, names in STEMS.items():
    for n in names:
        assert n in MIX, n
assert set(sum(STEMS.values(), [])) == set(SG.NAMES), set(SG.NAMES) ^ set(sum(STEMS.values(), []))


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


def apply_gaps(x, name):
    g = np.ones(len(x))
    hit = False
    for t0, t1, keep in SG.GAPS:
        if name in keep:
            continue
        g[int(t0 * SR):int(t1 * SR)] = 0.0
        hit = True
    if not hit:
        return x
    g = uniform_filter1d(g, int(0.006 * SR))
    return x * g[:, None]


def mix(T):
    t0 = time.time()
    ir_room = D.make_ir(0.6, predelay=0.006, damp_hi=7000, damp_lo=150, size=0.5, seed=11)
    ir_plate = D.make_ir(1.4, predelay=0.014, damp_hi=9000, damp_lo=250, er=False, size=0.3, seed=12, diffusion_ms=4)
    ir_hall = D.make_ir(2.8, predelay=0.03, damp_hi=5000, damp_lo=160, size=1.6, seed=13)   # a colonial church
    kick_times = [t for t, v in SG.KICKS if v >= 0.6]
    stems_dry, stems_ret = {}, {}
    for st, names in STEMS.items():
        bus = {k: np.zeros((SG.N, 2)) for k in ("room", "plate", "hall", "dly")}
        dry = np.zeros((SG.N, 2))
        for name in names:
            p = MIX[name]
            x = T[name].buf
            if not np.any(x):
                continue
            x = chain(x, p) * D.db(p["g"])
            if p.get("duck"):
                x = D.duck(x, kick_times, p["duck"], att=0.002, hold=0.02, rel=0.12)
            x = apply_gaps(x, name)
            for k in ("room", "plate", "hall", "dly"):
                if p.get(k):
                    bus[k] += x * p[k]
            dry += x * p.get("dry", 1.0)
        ret = np.zeros((SG.N, 2))
        if np.any(bus["room"]):
            ret += D.convolve_st(D.peq(D.hp(bus["room"], 150), 450, -2.0, 1.0), ir_room) * 0.55
        if np.any(bus["plate"]):
            ret += D.duck(D.convolve_st(D.peq(D.hp(bus["plate"], 300), 600, -2.5, 1.0), ir_plate) * 0.5,
                          kick_times, -2, rel=0.16)
        dly = np.zeros((SG.N, 2))
        if np.any(bus["dly"]):
            dly = D.delay(D.hp(bus["dly"], 300), 3 * SG.S16, fb=0.33, mix=1.0, lpf=3600, hpf=400, n_rep=6) - bus["dly"]
            ret += dly * 0.55
        if np.any(bus["hall"]) or np.any(dly):
            hall = D.convolve_st(D.peq(D.peq(D.hp(bus["hall"] + dly * 0.35, 220), 500, -3.5, 0.9), 3000, 1.0, 1.0),
                                 ir_hall) * 0.4
            ret += D.duck(hall, kick_times, -3, rel=0.18)
        stems_dry[st] = dry
        stems_ret[st] = ret
        print(f"  {st:24s} {time.time() - t0:5.1f}s")
    return stems_dry, stems_ret


SECTION_GAIN = {"intro_hook": 0.0, "groove": -0.4, "layers": -0.2, "dark": 0.0, "bass_hook": 0.0,
                "deception": -0.8, "return": 0.3, "full_dance": 0.4, "finale": 0.6}


def automate(x):
    g = np.zeros(len(x))
    for s in SG.SECTIONS:
        g[int(s["bar"] * SG.BAR * SR):] = SECTION_GAIN.get(s["name"], 0.0)
    g = uniform_filter1d(g, int(0.2 * SR))
    return x * D.db(g)[:, None]


def wrap_loop(x):
    y = x[:SG.NLOOP].copy()
    tail = x[SG.NLOOP:]
    y[:len(tail)] += tail
    return y


def master_eq(x):
    x = D.hp(x, 25)
    x = D.peq(x, 45, 1.0, 1.0)
    x = D.peq(x, 210, -1.5, 1.0)
    x = D.peq(x, 340, -2.0, 0.9)
    x = D.peq(x, 3000, 1.0, 0.7)
    x = D.peq(x, 5200, 1.0, 0.8)           # presence, but broad and gentle: no harsh peak
    x = D.hs(x, 10000, 1.5)
    return x


def mono_bass(x, f=120):
    lo = D.lp4(x, f)
    m = lo.mean(axis=1, keepdims=True)
    return x - lo + np.repeat(m, 2, axis=1)


def glue(x):
    return D.compress(x, -16, 1.7, 0.015, 0.16, knee=8)


def limiter(x, ceil_db=CEIL_DBTP, look=0.003, rel=0.08, os=4):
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


def pre_master(x):
    return glue(mono_bass(master_eq(x)))


def master(x):
    """x = summed stems (already EQ'd/glued by pre_master).  Returns (y, lufs, tp, maxGR, gain_dB)."""
    gain = 0.0
    for it in range(10):
        y, g = limiter(x * D.db(gain))
        lu = D.lufs(y)
        gain += TARGET_LUFS - lu
        if abs(TARGET_LUFS - lu) < 0.02:
            break
    y, g = limiter(x * D.db(gain))
    grdb = D.todb(g)
    hot = np.where(grdb < -2.0)[0]
    if len(hot):
        secs = np.unique((hot / SR).round(1))
        print(f"  limiter > 2 dB at {len(secs)} moments, e.g. {secs[:12].tolist()}")
    tp = D.true_peak_db(y)
    if tp > CEIL_DBTP + 0.05:
        y *= D.db(CEIL_DBTP - tp)
    return y, D.lufs(y), D.true_peak_db(y), float(D.todb(g.min())), gain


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


def section_of(t):
    name = SG.SECTIONS[0]["name"]
    for s in SG.SECTIONS:
        if t >= s["bar"] * SG.BAR - 1e-6:
            name = s["name"]
    return name


def write_exports(outdir, lu, tp, energy):
    beats = [dict(index=b, time=round(b * SG.BEAT, 4), bar=b // 4 + 1, beat=b % 4 + 1, downbeat=(b % 4 == 0),
                  section=section_of(b * SG.BEAT), energy=round(float(energy[b]), 3)) for b in range(SG.NBARS * 4)]
    secs = []
    for i, s in enumerate(SG.SECTIONS):
        end_bar = SG.SECTIONS[i + 1]["bar"] if i + 1 < len(SG.SECTIONS) else SG.NBARS
        secs.append(dict(name=s["name"], start=round(s["bar"] * SG.BAR, 4), end=round(end_bar * SG.BAR, 4),
                         start_bar=s["bar"] + 1, end_bar=end_bar, description=s["desc"]))
    ev = {k: sorted(set(round(float(t), 4) for t in v)) for k, v in SG.EVENTS.items()}
    data = dict(
        title="YELLOW FEVER - THE YELLOW DEATH (1793)", instrumental=True, file=OUT_WAV,
        bpm=SG.BPM, time_signature="4/4", key="D minor (Aeolian; Phrygian E-flat in the dark section; "
                                               "deceptive turn to B-flat major at 34.29 s)",
        sample_rate=SR, bit_depth=24, channels=2, duration_seconds=round(SG.NLOOP / SR, 4),
        beat_seconds=round(SG.BEAT, 6), bar_seconds=round(SG.BAR, 6), sixteenth_seconds=round(SG.S16, 6),
        bars=SG.NBARS, first_beat=0.0, beat_entrance=round(SG.t_of(1, 8), 4),
        loop=dict(seamless=True, loop_start=0.0, loop_end=round(SG.NLOOP / SR, 4),
                  note="Exactly 35 bars. Reverb tails are folded onto the start. The final D-minor resolution lands "
                       "at 57.643 s; the last bar (58.286 s) thins out and the mosquito sting (59.571 s) leads into the hook "
                       "at 0.000 s."),
        loudness=dict(integrated_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2)),
        hook=dict(name="Yellow Jack", call="D5 A4 D5 F5 E5 D5 A5 (16ths: 3+1+2+2+1+1+4) over Dm",
                  response="F5 E5 D5 C#5 D5 E5 A4 (same rhythm) over Bb -> A7",
                  answers="after the call: knock-knock (steps 14-15); after the response: the mosquito A5-Bb5-A5"),
        sections=secs, cues=sorted(SG.CUES, key=lambda c: c["time"]),
        stops=[dict(start=round(a, 4), end=round(b, 4), still_playing=list(k)) for a, b, k in SG.GAPS],
        accents=sorted(SG.ACCENTS, key=lambda a: a["time"]), events=ev,
        melody=sorted(SG.MELODY, key=lambda d: d["time"]),
        beats=beats, downbeats=[round(b * SG.BAR, 4) for b in range(SG.NBARS)],
    )
    with open(os.path.join(outdir, "YELLOW_FEVER_BEATMAP.json"), "w") as f:
        json.dump(data, f, indent=1)
    with open(os.path.join(outdir, "YELLOW_FEVER_BEATS.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["beat_index", "time_s", "bar", "beat", "downbeat", "section", "energy_0_1"])
        for b in beats:
            w.writerow([b["index"], f'{b["time"]:.4f}', b["bar"], b["beat"], int(b["downbeat"]), b["section"],
                        b["energy"]])
    rows = []
    for k, ts in ev.items():
        if k in ("melody_note", "bass_bar"):
            continue
        for t in ts:
            rows.append((t, k))
    for m in data["melody"]:
        rows.append((m["time"], "hook_note:" + SG.D_NAME(m["midi"])))
    rows.sort()
    with open(os.path.join(outdir, "YELLOW_FEVER_EVENTS.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["time_s", "bar", "beat_float", "event"])
        for t, k in rows:
            w.writerow([f"{t:.4f}", int(t // SG.BAR) + 1, round((t % SG.BAR) / SG.BEAT + 1, 3), k])
    with open(os.path.join(outdir, "YELLOW_FEVER_MARKERS_audacity.txt"), "w") as f:
        for s in secs:
            f.write(f'{s["start"]:.4f}\t{s["end"]:.4f}\tSECTION {s["name"]}\n')
        for c in data["cues"]:
            f.write(f'{c["time"]:.4f}\t{c["time"]:.4f}\t{c["text"]}\n')
        for a in data["accents"]:
            if a["type"] in ("cannon", "bell", "knock", "mosquito", "rattle", "fill", "stop", "resolve", "beat_in",
                             "hook_mosquito", "hook"):
                f.write(f'{a["time"]:.4f}\t{a["time"]:.4f}\t[{a["type"]}]\n')


def cached_arrange():
    here = os.path.dirname(os.path.abspath(__file__))
    h = hashlib.sha1()
    for f in ("song.py", "instruments.py", "sweat_inst.py", "yf_inst.py", "dsp.py", "samples.py"):
        h.update(open(os.path.join(here, f), "rb").read())
    from samples import CACHE_DIR
    cp = os.path.join(CACHE_DIR, f"yf_arr_{h.hexdigest()[:12]}.pkl")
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
    outdir = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "."
    os.makedirs(outdir, exist_ok=True)
    t0 = time.time()
    T = cached_arrange()
    print(f"arrange {time.time() - t0:.1f}s")
    dry, ret = mix(T)
    stems = {k: wrap_loop(automate(dry[k] + ret[k])) for k in STEMS}
    full = sum(stems.values())
    # circular mastering: run the master chain over [last PAD s | loop] so that filters, the glue compressor
    # and the limiter are already 'warm' at 0.000 s exactly as they are at 60.000 s -> click-free loop seam
    PAD = int(3.0 * SR)
    circ = lambda z: np.concatenate([z[-PAD:], z], 0)
    pm = pre_master(circ(full))
    y, lu, tp, gr, gain = master(pm)
    y = y[PAD:]
    lu, tp = D.lufs(y), D.true_peak_db(y)
    if tp > CEIL_DBTP:
        y *= D.db(CEIL_DBTP - tp); tp = D.true_peak_db(y); lu = D.lufs(y)
    print(f"LUFS {lu:.2f}  TP {tp:.2f} dBTP  max limiter GR {gr:.2f} dB  len {len(y) / SR:.3f}s")
    sf.write(os.path.join(outdir, OUT_WAV), dither24(y), SR, subtype="PCM_24")
    write_exports(outdir, lu, tp, beat_energy(y))
    if "--no-stems" not in sys.argv:
        sd = os.path.join(outdir, "stems"); os.makedirs(sd, exist_ok=True)
        # stems: each stem through the same linear part of the master (EQ + mono-bass) at the master's gain,
        # pre glue/limiter, so their sum matches the master within the limiter's few dB of peak control
        g = D.db(gain)
        for k, x in stems.items():
            s = mono_bass(master_eq(circ(x)))[PAD:] * g
            sf.write(os.path.join(sd, f"YF_STEM_{k}.wav"), dither24(s), SR, subtype="PCM_24")
    with open(os.path.join(outdir, ".render_stats.json"), "w") as f:
        json.dump(dict(lufs=lu, tp=tp, max_gr=gr, gain=gain), f)
    print(f"total {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
