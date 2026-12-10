"""
THE FAMILY THAT COULDN'T SLEEP V2 -- mix, master, exports.  python3 render.py <outdir> [--fresh] [--no-stems] [--preview] [--lab]

    python3 render.py <outdir> [--fresh] [--no-stems] [--preview]

Writes into <outdir>:
  THE_FAMILY_THAT_COULDNT_SLEEP_FINAL.wav        48 kHz / 24-bit stereo, -14 LUFS integrated, <= -1.2 dBTP, 65.000 s
  stems/TFTCS_STEM_0x_*.wav                      8 stems at the master's gain, pre glue/limiter (they sum to the mix)
  THE_FAMILY_THAT_COULDNT_SLEEP_BEATMAP.json     everything for 60 fps animation sync
  THE_FAMILY_THAT_COULDNT_SLEEP_BEATS.csv        one row per beat (time, 60 fps frame, bar, beat, section, energy)
  THE_FAMILY_THAT_COULDNT_SLEEP_EVENTS.csv       one row per sync event (kick, clap, clock, bell, hook notes ...)
  THE_FAMILY_THAT_COULDNT_SLEEP_MARKERS_audacity.txt
--preview also writes the 15 s hook preview (house rule: CLAUDE.md 0.5): ..._HOOK_PREVIEW_15S.wav
"""
import os, sys, json, time, hashlib, pickle, csv
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import dsp as D
from dsp import SR
import song as SG

NAME = "THE_FAMILY_THAT_COULDNT_SLEEP"
OUT_WAV = NAME + "_V2.wav"
TARGET_LUFS = -14.0
CEIL_DBTP = -1.2
FPS = 60

# gain dB, hp, lp, eq [(f, g, q)], comp (thr, ratio, att, rel), sends, duck dB (kick sidechain), width
MIX = {
    "mando":   dict(degrit=(10, 1), g=-1.5, hp=170, lp=11000, eq=[(380, -1.5, 1.0), (2900, 0.5, 1.0), (6500, -1.5, 0.8)],
                    comp=(-22, 2.4, 0.003, 0.10), room=0.10, plate=0.11, hall=0.04, dly=0.06, w=1.0),
    "mando2":  dict(degrit=(10, 1), g=-4.0, hp=200, lp=10000, eq=[(400, -2.0, 1.0), (3000, -1.0, 1.0)],
                    comp=(-24, 2.5, 0.003, 0.1), room=0.12, plate=0.08, duck=-2.0, w=1.3),
    "acc":     dict(degrit=(8, 1), g=-2.5, hp=150, lp=9000, eq=[(300, -1.5, 1.0), (1250, 0.5, 1.2), (4500, -1.5, 1.0)],
                    comp=(-22, 2.2, 0.004, 0.10), room=0.10, plate=0.10, hall=0.05, w=1.1),
    "acc_st":  dict(degrit=(6, 1), g=-3.0, hp=180, lp=8000, eq=[(320, -2.5, 1.0), (1300, 1.0, 1.2)],
                    comp=(-22, 2.5, 0.003, 0.08), room=0.10, plate=0.06, duck=-3.0, w=1.25),
    "fid":     dict(degrit=(14, 2), g=-1.0, hp=230, lp=7500, eq=[(1000, -1.0, 1.2), (2700, -1.5, 1.2), (5000, -3.0, 1.0)],
                    comp=(-24, 2.5, 0.004, 0.10), room=0.12, plate=0.12, hall=0.08, w=1.2),
    "vln":     dict(degrit=(16, 2), g=-2.0, hp=210, lp=7000, eq=[(1000, -1.5, 1.2), (2700, -1.0, 1.2), (5000, -3.0, 1.0)],
                    comp=(-24, 2.5, 0.006, 0.12), room=0.12, plate=0.16, hall=0.14, duck=-2.0, w=1.3),
    "bass":    dict(g=2.0, hp=28, lp=5000, lp4=True, eq=[(60, 0.5, 0.9), (115, 3.5, 0.8), (250, -1.5, 1.0)],
                    comp=(-18, 3.0, 0.003, 0.08), duck=-6.0, w=0.0),
    "kick":    dict(g=-3.0, hp=26, lp=12000, eq=[(52, 0.0, 1.0), (300, -3.0, 1.0), (3200, 1.0, 1.0)], room=0.02, w=0.0),
    "clap":    dict(g=-6.0, hp=280, lp=11000, eq=[(1300, 1.0, 1.0), (6500, -1.5, 1.0)], comp=(-20, 2.5, 0.002, 0.1),
                    room=0.20, plate=0.14, w=1.3),
    "snare":   dict(g=-9.0, hp=150, lp=10500, eq=[(200, 1.0, 1.0), (7000, -2.0, 1.0)], comp=(-20, 2.5, 0.002, 0.1),
                    room=0.18, plate=0.10, w=1.1),
    "hat":     dict(g=-15.0, hp=700, lp=10500, eq=[(8000, -2.0, 1.0)], room=0.06, duck=-1.5, w=1.3),
    "tamb":    dict(degrit=(5, 1), g=-13.0, hp=600, lp=10500, eq=[(7000, -1.5, 1.0)], room=0.10, plate=0.04,
                    duck=-1.5, w=1.2),
    "shaker":  dict(g=-17.0, hp=1500, lp=10000, room=0.08, duck=-1.5, w=1.4),
    "darb":    dict(g=-6.0, hp=70, lp=9000, eq=[(150, 1.0, 1.0), (450, -2.0, 1.0)], comp=(-20, 2.5, 0.002, 0.1),
                    room=0.12, w=1.1),
    "cast":    dict(g=-8.0, hp=600, lp=9000, room=0.14, plate=0.05, w=1.1),
    "tom":     dict(g=-5.0, hp=60, lp=10000, eq=[(300, -2.0, 1.0)], comp=(-20, 2.5, 0.003, 0.1), room=0.22, hall=0.06, w=1.1),
    "clock":   dict(g=-6.0, hp=320, lp=9000, eq=[(4500, -2.0, 1.0)], room=0.08, plate=0.05, w=1.0),
    "bells":   dict(g=-11.0, hp=180, lp=4200, eq=[(2400, -2.0, 1.0)], hall=0.9, dry=0.4, duck=-2.0, w=1.5),
    "boom":    dict(g=-5.0, hp=25, lp=600, room=0.0, hall=0.1, w=0.0),
    "cym":     dict(g=-15.0, hp=400, lp=10000, eq=[(6000, -2.0, 1.0)], room=0.1, hall=0.15, w=1.3),
    "fx":      dict(g=-14.0, hp=250, lp=7000, hall=0.2, w=1.3),
}
STEMS = {
    "01_DRUMS": ["kick", "clap", "snare", "boom", "tom"],
    "02_PERCUSSION": ["hat", "tamb", "shaker", "darb", "cast", "cym"],
    "03_BASS": ["bass"],
    "04_MANDOLIN": ["mando", "mando2"],
    "05_ACCORDION": ["acc", "acc_st"],
    "06_VIOLINS": ["fid", "vln"],
    "07_BELLS_CLOCK_FX": ["bells", "clock", "fx"],
}
for st, names in STEMS.items():
    for n in names:
        assert n in MIX, n
assert set(sum(STEMS.values(), [])) == set(SG.NAMES), set(SG.NAMES) ^ set(sum(STEMS.values(), []))
_OVR = os.environ.get("TFTCS_GAIN")          # e.g. "mando=+1,bass=-2" for quick balance experiments
if _OVR:
    for kv in _OVR.split(","):
        k, v = kv.split("="); MIX[k]["g"] += float(v)


def degrit(x, att_db, f0=1800.0):
    """(from the Vampire Epidemic clean master, engine/audio/vampire_degrit) remove non-tonal grit from a layer
    WITHOUT touching its notes: STFT median filtering, H = sustained partials, P = clean transients; the
    residual (neither) above f0 is attenuated by att_db.  Pitches, rhythm and the body are untouched."""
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
        w = np.clip((f - f0 * 0.75) / (f0 * 0.5), 0, 1)[:, None]
        g = 1 - w * (1 - g)
        _, yy = istft(Z * g, SR, nperseg=2048, noverlap=1536)
        y[:, c] = np.pad(yy, (0, max(0, len(x) - len(yy))))[:len(x)]
    return y


def chain(x, p):
    if p.get("degrit"):
        db_, n_ = p["degrit"]
        for _ in range(n_):
            x = degrit(x, db_)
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
    # 4 ms edges: a clean, musical cut (not a click), and the reverbs keep ringing (the gap is pre-send)
    g = uniform_filter1d(g, int(0.004 * SR))
    return x * g[:, None]


def mix(T):
    t0 = time.time()
    ir_room = D.make_ir(0.65, predelay=0.006, damp_hi=7000, damp_lo=150, size=0.5, seed=11)
    ir_plate = D.make_ir(1.4, predelay=0.014, damp_hi=8500, damp_lo=250, er=False, size=0.3, seed=12, diffusion_ms=4)
    ir_hall = D.make_ir(3.0, predelay=0.03, damp_hi=4800, damp_lo=160, size=1.6, seed=13)   # a stone church in the hills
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
            # dotted-8th echo (3 16ths): the Eurodance bounce of the lead
            dly = D.delay(D.hp(bus["dly"], 300), 3 * SG.S16, fb=0.3, mix=1.0, lpf=3600, hpf=400, n_rep=5) - bus["dly"]
            ret += dly * 0.5
        if np.any(bus["hall"]) or np.any(dly):
            hall = D.convolve_st(D.peq(D.peq(D.hp(bus["hall"] + dly * 0.3, 220), 500, -3.5, 0.9), 3000, 1.0, 1.0),
                                 ir_hall) * 0.4
            ret += D.duck(hall, kick_times, -3, rel=0.18)
        stems_dry[st] = dry
        stems_ret[st] = ret
        print(f"  {st:24s} {time.time() - t0:5.1f}s")
    return stems_dry, stems_ret


SECTION_GAIN = {"intro_hook": -2.0}   # dB per section: the intro sits ~2 LU lower for the narration line


def automate(x, stem=""):
    g = np.zeros(len(x))
    for s in SG.SECTIONS:
        g[int(s["bar"] * SG.BAR * SR):] = SECTION_GAIN.get(s["name"], 0.0)
    g = uniform_filter1d(g, int(0.08 * SR))
    return x * D.db(g)[:, None]


def master_eq(x):
    x = D.hp(x, 25)
    x = D.peq(x, 45, 0.5, 1.0)
    x = D.peq(x, 210, -1.0, 1.0)
    x = D.peq(x, 340, -1.5, 0.9)
    x = D.peq(x, 800, -1.5, 0.8)
    x = D.peq(x, 1400, -2.5, 0.8)
    x = D.peq(x, 3200, 0.8, 0.7)
    x = D.hs(x, 7000, 2.0)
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
    gain = 0.0
    for it in range(12):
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


def end_fade(y):
    """the final hit rings out; a 0.6 s fade to digital zero at the very end of the file"""
    n = int(0.6 * SR)
    y[-n:] *= (np.cos(np.linspace(0, np.pi / 2, n)) ** 2)[:, None]
    return y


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


def fr(t):
    return int(round(t * FPS))


def write_exports(outdir, lu, tp, energy, dur):
    beats = [dict(index=b, time=round(b * SG.BEAT, 4), frame=fr(b * SG.BEAT), bar=b // 4 + 1, beat=b % 4 + 1,
                  downbeat=(b % 4 == 0), section=section_of(b * SG.BEAT), energy=round(float(energy[b]), 3))
             for b in range(SG.NBARS * 4)]
    beats.append(dict(index=SG.NBARS * 4, time=round(SG.END_HIT, 4), frame=fr(SG.END_HIT), bar=SG.NBARS + 1,
                      beat=1, downbeat=True, section="end", energy=1.0))
    secs = []
    for i, s in enumerate(SG.SECTIONS):
        end_bar = SG.SECTIONS[i + 1]["bar"] if i + 1 < len(SG.SECTIONS) else SG.NBARS
        secs.append(dict(name=s["name"], start=round(s["bar"] * SG.BAR, 4), end=round(end_bar * SG.BAR, 4),
                         start_frame=fr(s["bar"] * SG.BAR), end_frame=fr(end_bar * SG.BAR),
                         start_bar=s["bar"] + 1, end_bar=end_bar, description=s["desc"]))
    ev = {k: sorted(set(round(float(t), 4) for t in v)) for k, v in SG.EVENTS.items()}
    sixteenths = [round(SG.t_of(b, s), 4) for b in range(SG.NBARS) for s in range(16)]
    data = dict(
        title="THE FAMILY THAT COULDN'T SLEEP - Original Soundtrack V2", instrumental=True, file=OUT_WAV,
        bpm=SG.BPM, time_signature="4/4, 16th grid, light swing (off-16ths at 53 % of the 8th)",
        key="D minor with the harmonic-minor C# on the dominant; Neapolitan E-flat in the spin",
        sample_rate=SR, bit_depth=24, channels=2, duration_seconds=round(dur, 4),
        fps=FPS, total_frames=fr(dur),
        beat_seconds=round(SG.BEAT, 6), beat_frames=round(SG.BEAT * FPS, 4),
        bar_seconds=round(SG.BAR, 6), bar_frames=round(SG.BAR * FPS, 4),
        sixteenth_seconds=round(SG.S16, 6), sixteenth_frames=round(SG.S16 * FPS, 4), swing=SG.SWING,
        bars=SG.NBARS, first_beat=0.0, first_kick=0.0, full_groove=round(SG.t_of(2, 0), 4),
        music_end=round(SG.END_HIT, 4), final_hit=round(SG.END_HIT, 4), final_hit_frame=fr(SG.END_HIT),
        loop=dict(loop_start=0.0, loop_end=round(SG.END_HIT, 4),
                  note="37 bars of music; the final hit sits on the bar-38 downbeat (63.4286 s). Cutting there loops "
                       "straight into the hook at 0.000 (both are D minor on a downbeat)."),
        loudness=dict(integrated_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2)),
        hook=dict(name="La Veglia (the vigil) -- candidate A 'Tre volte' from the hook lab",
                  bars=["Dm: D5 . . D5 . . D5 . F5 . E5 D5 C#5 . D5 .   (3+3+2 head, then the turn)",
                        "Bb: F5 . . F5 . . F5 . A5 . G5 F5 E5 . F5 .   (the same, a third up)",
                        "C:  G5 . . G5 . . G5 . Bb5 . A5 G5 F5 . E5 .  (a third up again)",
                        "A:  A5 . . G5 . . F5 . E5 . . . C#5 D5 E5 .   (the answer falls; the turn leads back to D)"],
                  where=["0.000 intro", "3.429 drop", "10.286 doubled", "44.571 final", "51.429 final x2",
                         "61.714 last head (tutti hits)"],
                  signature="Il Pendolo (bars 15-22, 24.000-37.714; tag 58.286): D-A see-saw on 8ths + falling answer"),
        sections=secs, cues=sorted([dict(c, frame=fr(c["time"])) for c in SG.CUES], key=lambda c: c["time"]),
        stops=[dict(start=round(a, 4), end=round(b, 4), start_frame=fr(a), end_frame=fr(b), still_playing=list(k))
               for a, b, k in SG.GAPS],
        accents=sorted([dict(a, frame=fr(a["time"])) for a in SG.ACCENTS], key=lambda a: a["time"]),
        events=ev, event_frames={k: [fr(t) for t in v] for k, v in ev.items()},
        melody=sorted([dict(m, frame=fr(m["time"])) for m in SG.MELODY], key=lambda d: d["time"]),
        beats=beats, downbeats=[round(b * SG.BAR, 4) for b in range(SG.NBARS + 1)],
        downbeat_frames=[fr(b * SG.BAR) for b in range(SG.NBARS + 1)],
        sixteenth_grid=sixteenths,
    )
    with open(os.path.join(outdir, NAME + "_V2_BEATMAP.json"), "w") as f:
        json.dump(data, f, indent=1)
    with open(os.path.join(outdir, NAME + "_V2_BEATS.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["beat_index", "time_s", "frame_60fps", "bar", "beat", "downbeat", "section", "energy_0_1"])
        for b in beats:
            w.writerow([b["index"], f'{b["time"]:.4f}', b["frame"], b["bar"], b["beat"], int(b["downbeat"]),
                        b["section"], b["energy"]])
    rows = []
    for k, ts in ev.items():
        if k in ("melody_note", "mandolin_note", "accordion_note", "violin_note", "bass_note"):
            continue
        for t in ts:
            rows.append((t, k))
    for m in data["melody"]:
        rows.append((m["time"], f'melody:{m["note"]}:{m["instrument"]}'))
    rows.sort()
    with open(os.path.join(outdir, NAME + "_V2_EVENTS.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["time_s", "frame_60fps", "bar", "beat_float", "event"])
        for t, k in rows:
            w.writerow([f"{t:.4f}", fr(t), int(t // SG.BAR) + 1, round((t % SG.BAR) / SG.BEAT + 1, 3), k])
    with open(os.path.join(outdir, NAME + "_V2_MARKERS_audacity.txt"), "w") as f:
        for s in secs:
            f.write(f'{s["start"]:.4f}\t{s["end"]:.4f}\tSECTION {s["name"]}\n')
        for c in data["cues"]:
            f.write(f'{c["time"]:.4f}\t{c["time"]:.4f}\t{c["text"]}\n')


def cached_arrange():
    here = os.path.dirname(os.path.abspath(__file__))
    h = hashlib.sha1()
    for f in ("song.py", "tar_inst.py", "instruments.py", "yf_inst.py", "dsp.py", "samples.py", "dp_engine.py"):
        h.update(open(os.path.join(here, f), "rb").read())
    lab = "--lab" in sys.argv
    h.update(b"lab" if lab else b"song")
    from samples import CACHE_DIR
    cp = os.path.join(CACHE_DIR, f"tftcs2_arr_{h.hexdigest()[:12]}.pkl")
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
    T = SG.arrange_lab() if lab else SG.arrange()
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
    stems = {k: automate(dry[k] + ret[k], k) for k in STEMS}
    full = sum(stems.values())
    pm = pre_master(full)
    y, lu, tp, gr, gain = master(pm)
    if "--lab" in sys.argv:
        L = int((32 * SG.BAR + 1.5) * SR)
        y = end_fade(y[:L].copy())
        sf.write(os.path.join(outdir, NAME + "_V2_HOOK_LAB.wav"), dither24(y), SR, subtype="PCM_24")
        print(f"lab LUFS {D.lufs(y):.2f}  TP {D.true_peak_db(y):.2f}  total {time.time() - t0:.1f}s")
        return
    y = end_fade(y)
    lu, tp = D.lufs(y), D.true_peak_db(y)
    if tp > CEIL_DBTP:
        y *= D.db(CEIL_DBTP - tp); tp = D.true_peak_db(y); lu = D.lufs(y)
    print(f"LUFS {lu:.2f}  TP {tp:.2f} dBTP  max limiter GR {gr:.2f} dB  len {len(y) / SR:.3f}s")
    sf.write(os.path.join(outdir, OUT_WAV), dither24(y), SR, subtype="PCM_24")
    write_exports(outdir, lu, tp, beat_energy(y), len(y) / SR)
    if "--preview" in sys.argv:
        # 15 s preview: 0.000 - 15.0 s (intro hook, drop, hook doubled), 0.5 s fade
        a = y[:int(15.0 * SR)].copy(); k = int(0.5 * SR)
        a[-k:] *= np.linspace(1, 0, k)[:, None]
        sf.write(os.path.join(outdir, NAME + "_V2_PREVIEW_15S.wav"), dither24(a), SR, subtype="PCM_24")
    if "--no-stems" not in sys.argv:
        sd = os.path.join(outdir, "stems"); os.makedirs(sd, exist_ok=True)
        g = D.db(gain)
        for k, x in stems.items():
            s = mono_bass(master_eq(x)) * g
            s = end_fade(s)
            sf.write(os.path.join(sd, f"TFTCS_V2_STEM_{k}.wav"), dither24(s), SR, subtype="PCM_24")
    with open(os.path.join(outdir, ".render_stats.json"), "w") as f:
        json.dump(dict(lufs=lu, tp=tp, max_gr=gr, gain=gain), f)
    print(f"total {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
