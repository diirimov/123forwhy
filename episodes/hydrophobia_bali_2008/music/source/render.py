"""
HYDROPHOBIA -- mix, master, exports.

    python3 render.py <outdir> [--fresh] [--no-stems]

Writes into <outdir>:
  HYDROPHOBIA_FINAL.wav             48 kHz / 24-bit stereo, ~-14 LUFS integrated, true peak <= -1.2 dBTP, 61.739 s
  stems/HYDRO_STEM_0x_*.wav         8 stems at the master's gain, pre glue/limiter (they sum to the master)
  HYDROPHOBIA_BEATMAP.json          beats, bars, sections, cues, accents, stops, every event, every melody note
  HYDROPHOBIA_BEATS.csv / _EVENTS.csv / _MARKERS_audacity.txt
"""
import os, sys, json, time, hashlib, pickle, csv
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import dsp as D
from dsp import SR
import song as SG

OUT_WAV = "HYDROPHOBIA_FINAL.wav"
TARGET_LUFS = -14.0
CEIL_DBTP = -1.2

# g dB, hp, lp, eq [(f, g, q)], comp (thr, ratio, att, rel), sends room/plate/hall/dly/well, duck dB, width
MIX = {
    "suling":    dict(g=4.2, hp=240, lp=11500, eq=[(500, -1.5, 1.0), (2600, 1.5, 0.9), (6500, -1.5, 0.8)],
                      comp=(-22, 2.2, 0.004, 0.12), room=0.06, plate=0.16, hall=0.10, dly=0.10, w=1.0),
    "suling_lo": dict(g=2.8, hp=140, lp=9000, eq=[(300, -1.0, 1.0), (1800, 1.5, 1.0)], comp=(-22, 2.2, 0.004, 0.12),
                      room=0.06, plate=0.16, hall=0.14, dly=0.08, w=1.0),
    "gangsa":    dict(g=-1.0, hp=200, lp=11000, eq=[(350, -1.5, 1.0), (3000, 1.0, 1.0)], comp=(-22, 2.0, 0.002, 0.1),
                      room=0.12, plate=0.10, hall=0.10, duck=-1.5, w=1.2),
    "kantil":    dict(g=1.0, hp=500, lp=12000, eq=[(5000, -1.0, 1.0)], room=0.12, plate=0.12, hall=0.12, duck=-1.5,
                      w=1.4),
    "polos":     dict(g=0.8, hp=180, lp=10000, eq=[(300, -2.0, 1.0)], comp=(-24, 2.0, 0.002, 0.08), room=0.14,
                      plate=0.06, duck=-2.5, w=1.0),
    "sangsih":   dict(g=0.3, hp=180, lp=10000, eq=[(300, -2.0, 1.0)], comp=(-24, 2.0, 0.002, 0.08), room=0.14,
                      plate=0.06, duck=-2.5, w=1.0),
    "reyong":    dict(g=-0.5, hp=200, lp=9000, eq=[(400, -1.5, 1.0)], room=0.16, plate=0.08, hall=0.08, duck=-2,
                      w=1.3),
    "rindik":    dict(g=1.5, hp=150, lp=9000, eq=[(250, -1.5, 1.0), (1500, 1.0, 1.0)], comp=(-24, 2.0, 0.002, 0.08),
                      room=0.16, plate=0.04, duck=-2, w=1.2),
    "angklung":  dict(g=7.0, hp=300, lp=8000, room=0.15, hall=0.2, duck=-3, w=1.4),
    "drop":      dict(g=1.6, hp=200, lp=11000, eq=[(1200, 1.0, 1.0)], well=0.42, dly=0.10, w=1.2),
    "drop_mel":  dict(g=4.0, hp=300, lp=11000, well=0.32, dly=0.06, duck=-1.5, w=1.2),
    "drip":      dict(g=5.0, hp=300, lp=11000, well=0.30, duck=-2, w=1.3),
    "plunk":     dict(g=2.5, hp=55, lp=8000, well=0.6, w=1.0),
    "riser":     dict(g=-1.0, pk=-6, hp=300, lp=11000, well=0.4, dly=0.08, w=1.3),
    "jegog":     dict(g=-3.0, hp=30, lp=3000, eq=[(250, -2.0, 1.0)], room=0.06, duck=-6, w=0.0),
    "bass":      dict(g=-1.8, pk=-6, hp=28, lp=5000, lp4=True, eq=[(60, 1.0, 0.9), (250, -3.0, 1.0), (900, 1.0, 1.0)],
                      comp=(-18, 3.0, 0.003, 0.08), duck=-9, w=0.0),
    "sub":       dict(g=-2.5, hp=22, lp=140, duck=-12, w=0.0),
    "kick":      dict(g=-2.0, hp=26, lp=12000, eq=[(50, 1.5, 1.0), (300, -3.0, 1.0), (3000, 1.5, 1.0)], room=0.02,
                      w=0.0),
    "clap":      dict(g=5.0, pk=-7, hp=300, lp=11000, eq=[(1300, 1.5, 1.0), (7500, 1.5, 1.0)], comp=(-20, 2.5, 0.002, 0.1),
                      room=0.22, plate=0.14, w=1.2),
    "kendang":   dict(g=-0.5, pk=-9, hp=120, lp=10000, eq=[(900, 1.0, 1.0), (4000, 1.0, 1.0)], comp=(-20, 2.5, 0.002, 0.08),
                      room=0.16, w=1.1),
    "kendang_lo": dict(g=-1.0, pk=-8, hp=55, lp=9000, eq=[(110, 1.5, 1.0), (300, -2.0, 1.0)], comp=(-20, 2.5, 0.003, 0.1),
                       room=0.16, w=1.0),
    "kempli":    dict(g=4.5, hp=400, lp=8000, room=0.14, duck=-1.5, w=1.0),
    "ceng":      dict(g=7.0, hp=1800, lp=10500, eq=[(7000, 1.0, 1.0)], room=0.12, duck=-2, w=1.2),
    "gong":      dict(g=-2.5, hp=32, lp=2500, room=0.0, hall=0.25, duck=-3, w=0.6),
    "kempur":    dict(g=-2.5, hp=45, lp=4500, hall=0.25, duck=-2, w=0.8),
}
STEMS = {
    "01_DRUMS": ["kick", "clap"],
    "02_KENDANG_PERC": ["kendang", "kendang_lo", "kempli", "ceng"],
    "03_BASS_JEGOG": ["bass", "sub", "jegog"],
    "04_LEAD_SULING_GANGSA": ["suling", "suling_lo", "gangsa", "kantil"],
    "05_KOTEKAN_REYONG": ["polos", "sangsih", "reyong"],
    "06_BAMBOO": ["rindik", "angklung"],
    "07_WATER": ["drop", "drop_mel", "drip", "plunk", "riser"],
    "08_GONGS": ["gong", "kempur"],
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
    if p.get("pk"):          # transient shaver (peak compressor), threshold relative to the track's peak
        thr = D.todb(np.abs(x).max() + 1e-9) + p["pk"]
        x = D.compress(x, thr, 8.0, 0.0004, 0.05, knee=3.0)
    if p.get("w", 1.0) != 1.0:
        x = D.width(x, p["w"])
    return x


def apply_gaps(x, name):
    g = np.ones(len(x))
    hit = False
    for t0, t1, keep in SG.GAPS:
        if name in keep:
            continue
        a, b = int(t0 * SR), int(t1 * SR)
        g[a:b] = 0.0
        hit = True
    if not hit:
        return x
    g = uniform_filter1d(g, int(0.005 * SR))
    return x * g[:, None]


def mix(T):
    t0 = time.time()
    ir_room = D.make_ir(0.55, predelay=0.006, damp_hi=7000, damp_lo=150, size=0.5, seed=11)
    ir_plate = D.make_ir(1.3, predelay=0.014, damp_hi=9000, damp_lo=250, er=False, size=0.3, seed=12, diffusion_ms=4)
    ir_hall = D.make_ir(2.4, predelay=0.03, damp_hi=5500, damp_lo=160, size=1.4, seed=13)     # temple courtyard
    ir_well = D.make_ir(2.0, predelay=0.028, damp_hi=7500, damp_lo=300, size=1.1, seed=21)   # a stone well
    kick_times = [t for t, v in SG.KICKS if v >= 0.6]
    stems_dry, stems_ret = {}, {}
    for st, names in STEMS.items():
        bus = {k: np.zeros((SG.N, 2)) for k in ("room", "plate", "hall", "dly", "well")}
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
            for k in bus:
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
            # dotted-8th ping-pong: echoes land on the 3+3+2 grid of the hook
            dly = D.delay(D.hp(bus["dly"], 300), 3 * SG.S16, fb=0.32, mix=1.0, lpf=4200, hpf=400, n_rep=6) - bus["dly"]
            ret += dly * 0.5
        if np.any(bus["hall"]) or np.any(dly):
            hall = D.convolve_st(D.peq(D.peq(D.hp(bus["hall"] + dly * 0.3, 200), 500, -3.0, 0.9), 3000, 0.5, 1.0),
                                 ir_hall) * 0.4
            ret += D.duck(hall, kick_times, -3, rel=0.18)
        if np.any(bus["well"]):
            w = D.convolve_st(D.peq(D.hp(bus["well"], 250), 700, -2.0, 1.0), ir_well) * 0.5
            ret += D.duck(w, kick_times, -2.5, rel=0.16)
        stems_dry[st] = dry
        stems_ret[st] = ret
        print(f"  {st:24s} {time.time() - t0:5.1f}s")
    return stems_dry, stems_ret


SECTION_GAIN = {"intro_hook": -2.0, "groove": -0.6, "build": -0.2, "dark": 0.0, "climax": 0.6, "ending": 0.6}


def automate(x):
    g = np.zeros(len(x))
    for s in SG.SECTIONS:
        g[int(s["time"] * SR):] = SECTION_GAIN.get(s["name"], 0.0)
    # the loop: the intro gain also applies to the reverb tail folded onto the start
    g = uniform_filter1d(g, int(0.12 * SR))
    g[:int(0.06 * SR)] = SECTION_GAIN["intro_hook"]
    return x * D.db(g)[:, None]


def wrap_loop(x):
    y = x[:SG.NLOOP].copy()
    tail = x[SG.NLOOP:]
    y[:len(tail)] += tail
    return y


def master_eq(x):
    x = D.hp(x, 25)
    x = D.peq(x, 48, 1.0, 1.0)
    x = D.peq(x, 220, -1.5, 1.0)
    x = D.peq(x, 380, -1.5, 0.9)
    x = D.peq(x, 3000, 0.8, 0.7)
    x = D.hs(x, 7000, 1.0)
    x = D.hs(x, 12000, 2.2)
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


def soft_clip(x, knee_db=-3.5, os=4):
    """gentle 4x-oversampled soft knee: transparent below knee_db (dBFS re the limiter ceiling), rounds only
    the rare coincident peaks (kendang fill + kick + gong) so the limiter never works harder than ~3 dB."""
    c = D.db(CEIL_DBTP)
    k = c * D.db(knee_db)
    up = signal.resample_poly(x, os, 1, axis=0)
    a = np.abs(up)
    over = a > k
    room = c * D.db(2.0) - k
    a2 = np.where(over, k + room * np.tanh((a - k) / room), a)
    up = np.sign(up) * a2
    return signal.resample_poly(up, 1, os, axis=0)[:len(x)]


def master(x):
    gain = 0.0
    for it in range(12):
        y, g = limiter(soft_clip(x * D.db(gain)))
        lu = D.lufs(y)
        gain += TARGET_LUFS - lu
        if abs(TARGET_LUFS - lu) < 0.02:
            break
    y, g = limiter(soft_clip(x * D.db(gain)))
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


def beat_times():
    return [i * SG.BEAT for i in range(int(round(SG.LENGTH / SG.BEAT)))]


def beat_energy(x, bt):
    m = x.mean(axis=1)
    e = []
    for t in bt:
        a = int(t * SR); c = int(min(len(m), (t + SG.BEAT) * SR))
        e.append(np.sqrt(np.mean(m[a:c] ** 2)))
    e = D.todb(np.array(e))
    return np.clip((e - (e.max() - 15)) / 15, 0, 1)


def section_of(t):
    name = SG.SECTIONS[0]["name"]
    for s in SG.SECTIONS:
        if t >= s["time"] - 1e-6:
            name = s["name"]
    return name


def write_exports(outdir, lu, tp, y):
    bt = beat_times()
    energy = beat_energy(y, bt)
    beats = []
    for i, t in enumerate(bt):
        if i < 6:
            bar, beat = 0, i + 1              # the 6-beat intro is 'bar 0' (beats 1-6)
        else:
            bar, beat = (i - 6) // 4 + 1, (i - 6) % 4 + 1
        beats.append(dict(index=i, time=round(t, 4), bar=bar, beat=beat, downbeat=(beat == 1),
                          section=section_of(t), energy=round(float(energy[i]), 3)))
    secs = []
    for i, s in enumerate(SG.SECTIONS):
        end = SG.SECTIONS[i + 1]["time"] if i + 1 < len(SG.SECTIONS) else SG.LENGTH
        secs.append(dict(name=s["name"], start=round(s["time"], 4), end=round(end, 4), description=s["desc"]))
    ev = {}
    for k, v in SG.EVENTS.items():
        if v and isinstance(v[0], dict):
            ev[k] = sorted(v, key=lambda d: d["t"])
        else:
            ev[k] = sorted(set(v))
    data = dict(
        title="HYDROPHOBIA - THE FEAR OF WATER (Bali, 2008-2010)", instrumental=True, file=OUT_WAV,
        bpm=SG.BPM, time_signature="6/4 intro (one bar of 6 beats), then 4/4",
        key="E pelog selisir (ding-dong-deng-dung-dang ~ E F G B C, gamelan tuning: 0/120/290/700/810 cents)",
        sample_rate=SR, bit_depth=24, channels=2, duration_seconds=round(SG.NLOOP / SR, 4),
        beat_seconds=round(SG.BEAT, 6), bar_seconds=round(SG.BAR, 6), sixteenth_seconds=round(SG.S16, 6),
        intro_seconds=round(SG.INTRO, 4), bars_after_intro=SG.NBARS, beat_entrance=round(SG.t_of(0), 4),
        bar_formula="t(bar, step16) = 2.6087 + (bar - 1) * 1.73913 + step * 0.108696  (bar 1 = beat entrance)",
        loop=dict(seamless=True, loop_start=0.0, loop_end=round(SG.NLOOP / SR, 4),
                  note="Reverb and gong tails are folded onto the start. The final hit on E lands at 60.000 s; the "
                       "last drops (60.87-61.52 s) fall down the scale into the hook at 0.000 s."),
        loudness=dict(integrated_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2)),
        hook=dict(name="Tirta (holy water)", call="E5 E5 F5 | B5 G5 F5 (16ths 0 3 6 | 8 11 14) / E5 C5 B4 C5 B4~",
                  response="E5 E5 F5 | B5 G5 F5 / E5 C5 B4 G4 F4 E4~",
                  answers="water drops answer each phrase end (B5-G5-E5 after the call, F5-E5 after the response)"),
        sections=secs, cues=sorted(SG.CUES, key=lambda c: c["time"]),
        stops=[dict(start=round(a, 4), end=round(b, 4), still_playing=list(k)) for a, b, k in SG.GAPS],
        accents=sorted(SG.ACCENTS, key=lambda a: a["time"]), events=ev,
        melody=sorted(SG.MELODY, key=lambda d: d["time"]),
        beats=beats, downbeats=[b["time"] for b in beats if b["downbeat"]],
    )
    with open(os.path.join(outdir, "HYDROPHOBIA_BEATMAP.json"), "w") as f:
        json.dump(data, f, indent=1)
    with open(os.path.join(outdir, "HYDROPHOBIA_BEATS.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["beat_index", "time_s", "bar", "beat", "downbeat", "section", "energy_0_1"])
        for b in beats:
            w.writerow([b["index"], f'{b["time"]:.4f}', b["bar"], b["beat"], int(b["downbeat"]), b["section"],
                        b["energy"]])
    rows = []
    for k, ts in ev.items():
        if k in ("melody_note", "bass_bar", "kotekan"):
            continue
        for t in ts:
            if isinstance(t, dict):
                rows.append((t["t"], k + (":" + t["note"] if "note" in t else "")))
            else:
                rows.append((t, k))
    for m in data["melody"]:
        rows.append((m["time"], "hook_note:" + m["note"]))
    rows.sort()
    with open(os.path.join(outdir, "HYDROPHOBIA_EVENTS.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["time_s", "bar", "beat_float", "event"])
        for t, k in rows:
            if t < SG.INTRO - 1e-6:
                bar, bf = 0, t / SG.BEAT + 1
            else:
                k = round((t - SG.INTRO) / SG.BEAT, 5)        # beats since the beat entrance
                bar, bf = int(k // 4) + 1, k % 4 + 1
            w.writerow([f"{t:.4f}", bar, round(bf, 3), k])
    with open(os.path.join(outdir, "HYDROPHOBIA_MARKERS_audacity.txt"), "w") as f:
        for s in secs:
            f.write(f'{s["start"]:.4f}\t{s["end"]:.4f}\tSECTION {s["name"]}\n')
        for c in data["cues"]:
            f.write(f'{c["time"]:.4f}\t{c["time"]:.4f}\t{c["text"]}\n')
        for a in data["accents"]:
            f.write(f'{a["time"]:.4f}\t{a["time"]:.4f}\t[{a["type"]}]\n')


def cached_arrange():
    here = os.path.dirname(os.path.abspath(__file__))
    h = hashlib.sha1()
    for f in ("song.py", "instruments.py", "bali_inst.py", "dsp.py", "samples.py"):
        h.update(open(os.path.join(here, f), "rb").read())
    from samples import CACHE_DIR
    cp = os.path.join(CACHE_DIR, f"hydro_arr_{h.hexdigest()[:12]}.pkl")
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
    write_exports(outdir, lu, tp, y)
    if "--no-stems" not in sys.argv:
        sd = os.path.join(outdir, "stems"); os.makedirs(sd, exist_ok=True)
        g = D.db(gain)
        for k, x in stems.items():
            s = mono_bass(master_eq(circ(x)))[PAD:] * g
            sf.write(os.path.join(sd, f"HYDRO_STEM_{k}.wav"), dither24(s), SR, subtype="PCM_24")
    with open(os.path.join(outdir, ".render_stats.json"), "w") as f:
        json.dump(dict(lufs=lu, tp=tp, max_gr=gr, gain=gain), f)
    print(f"total {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
