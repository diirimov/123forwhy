"""
THE CHRISTMAS TRUCE -- 1914: mix, master, exports.   (chain from Yellow Fever 1793, the current house standard)

    python3 render.py <outdir> [--fresh] [--no-stems] [--levels]

Writes into <outdir>:
  CHRISTMAS_WITHOUT_WAR_FINAL.wav        48 kHz / 24-bit stereo, -14 LUFS integrated, true peak <= -1.2 dBTP
  stems/CTW_STEM_0x_*.wav                7 stems at the master's gain, pre glue/limiter (they sum to the mix)
  CHRISTMAS_WITHOUT_WAR_BEATMAP.json     beats, bars, sections, cues, accents, per-layer events, every hook note
  CHRISTMAS_WITHOUT_WAR_BEATS.csv / _EVENTS.csv / _MARKERS_audacity.txt

Levels: every track is calibrated to a designed level (CAL, dB of 'active RMS' relative to the kick), so the
balance is a decision written down here, not an accident of sample loudness.  --levels prints the measurement.
"""
import os, sys, json, time, hashlib, pickle, csv
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import dsp as D
from dsp import SR
import song as SG

NAME = "CHRISTMAS_WITHOUT_WAR"
OUT_WAV = NAME + "_FINAL.wav"
TARGET_LUFS = -14.0
CEIL_DBTP = -1.2

# designed level (dB, active RMS re the kick) -- the melody carries the track
CAL = {
    "kick": 0.0, "bass": -1.5, "sub": -7.0, "clap": -9.0, "snare": -15.0, "tom": -11.0, "cym": -19.0, "boom": -9.0,
    "timp": -12.0, "sleigh": -17.0, "tamb": -19.0, "shaker": -23.0, "wood": -17.0, "bells": -15.0,
    "flute": -6.5, "rec": -12.5, "violin": -8.5, "solo": -5.0, "glock": -13.5, "celesta": -16.0, "mbox": -20.0,
    "acc": -14.5, "acclead": -14.0, "strings": -13.0, "violas": -15.5, "lowstr": -14.5, "trem": -14.0,
    "pizz": -17.0,
}
# gain dB trim on top of CAL, hp, lp, eq [(f, g, q)], comp, sends, duck dB (kick sidechain), width
MIX = {
    "flute":   dict(hp=250, lp=14000, eq=[(500, -1.0, 1.0), (2600, 0.5, 0.9)], comp=(-22, 2.2, 0.004, 0.12),
                    room=0.08, plate=0.16, hall=0.12, dly=0.08),
    "rec":     dict(hp=300, lp=11000, eq=[(1800, 1.0, 1.0)], comp=(-24, 2.0, 0.004, 0.1), room=0.08, plate=0.14,
                    hall=0.1, w=0.9),
    "violin":  dict(hp=220, lp=11000, eq=[(350, -1.5, 1.0), (2800, -1.0, 1.0), (6000, -2.5, 1.0)],
                    comp=(-22, 2.2, 0.006, 0.12), room=0.1, plate=0.14, hall=0.16),
    "solo":    dict(hp=200, lp=11000, eq=[(350, -1.0, 1.0), (3000, 1.0, 1.0)], comp=(-22, 2.0, 0.01, 0.15),
                    room=0.08, plate=0.18, hall=0.22, dly=0.06),
    "glock":   dict(hp=600, lp=13000, eq=[(9000, -2.0, 0.8)], room=0.1, plate=0.18, hall=0.22, w=1.1),
    "celesta": dict(hp=400, lp=12000, eq=[(1200, 1.0, 1.0)], room=0.08, plate=0.2, hall=0.25, dly=0.12, w=1.0),
    "mbox":    dict(hp=800, lp=12000, plate=0.2, hall=0.3, dly=0.12, w=1.0),
    "acc":     dict(hp=220, lp=8500, eq=[(400, -2.0, 1.0), (2500, -1.0, 1.0)], comp=(-22, 2.5, 0.003, 0.08),
                    room=0.12, plate=0.06, hall=0.06, duck=-3.0, w=1.0),
    "acclead": dict(hp=250, lp=8500, eq=[(400, -2.0, 1.0)], comp=(-22, 2.2, 0.004, 0.1), room=0.1, plate=0.1,
                    hall=0.08),
    "strings": dict(hp=200, lp=12000, eq=[(300, -1.5, 1.0), (2500, -2.5, 1.0), (7000, -2.0, 1.0)],
                    comp=(-24, 1.8, 0.02, 0.2), room=0.05, plate=0.1, hall=0.32, duck=-2.5, w=1.0),
    "violas":  dict(hp=160, lp=9000, eq=[(350, -2.0, 1.0)], comp=(-24, 1.8, 0.02, 0.2), room=0.05, plate=0.08,
                    hall=0.28, duck=-3.0, w=1.1),
    "lowstr":  dict(hp=60, lp=6000, eq=[(200, -1.5, 1.0)], comp=(-24, 2.0, 0.02, 0.2), room=0.05, hall=0.2,
                    duck=-5.0, w=0.8),
    "trem":    dict(hp=250, lp=10000, eq=[(3000, -1.5, 1.0)], room=0.05, plate=0.08, hall=0.3, duck=-2.5, w=1.0),
    "pizz":    dict(hp=150, lp=9000, room=0.14, plate=0.08, hall=0.1, duck=-2.0, w=1.0),
    "bells":   dict(hp=150, lp=7000, eq=[(2500, -2.0, 1.0)], hall=0.6, dry=0.6, duck=-2.0, w=1.1),
    "sleigh":  dict(hp=1500, lp=11000, eq=[(5000, 0.5, 1.0), (8500, -2.5, 1.0)], room=0.12, plate=0.04,
                    duck=-1.5, w=1.0),
    "tamb":    dict(hp=1000, lp=11500, room=0.14, duck=-1.5),
    "shaker":  dict(hp=1500, lp=11500, eq=[(6000, -1.5, 1.0)], room=0.1, duck=-2.0),
    "wood":    dict(hp=300, lp=10000, room=0.18, w=1.1),
    "kick":    dict(hp=26, lp=12000, eq=[(50, 1.0, 1.0), (300, -3.0, 1.0), (3000, 1.0, 1.0)], room=0.02, w=0.0),
    "clap":    dict(hp=300, lp=12000, eq=[(1300, 1.5, 1.0), (6000, -1.0, 1.0)], comp=(-20, 2.5, 0.002, 0.1),
                    room=0.22, plate=0.14, w=1.0),
    "snare":   dict(hp=170, lp=11000, eq=[(220, 1.5, 1.2), (5000, -1.0, 1.0)], comp=(-20, 2.5, 0.002, 0.1),
                    room=0.2, plate=0.08, hall=0.06, w=0.8),
    "tom":     dict(hp=60, lp=9000, eq=[(300, -1.5, 1.0)], room=0.18, hall=0.08, w=1.1),
    "cym":     dict(hp=400, lp=11500, eq=[(6000, -2.0, 1.0)], room=0.1, hall=0.25, w=1.0),
    "boom":    dict(hp=28, lp=900, room=0.0, hall=0.25, w=0.0),
    "timp":    dict(hp=40, lp=5000, room=0.12, hall=0.3, w=0.8),
    "bass":    dict(hp=28, lp=5000, lp4=True, eq=[(60, 1.0, 0.9), (250, -3.0, 1.0)],
                    comp=(-18, 3.0, 0.003, 0.08), duck=-9.0, w=0.0),
    "sub":     dict(hp=22, lp=140, duck=-12.0, w=0.0),
}
STEMS = {
    "01_DRUMS": ["kick", "clap", "snare", "tom", "cym", "boom", "timp"],
    "02_PERCUSSION_SLEIGH": ["sleigh", "tamb", "shaker", "wood"],
    "03_BASS": ["bass", "sub"],
    "04_LEAD_FLUTE_VIOLIN": ["flute", "rec", "violin", "solo", "acclead"],
    "05_BELLS_CELESTA_GLOCK": ["glock", "celesta", "mbox", "bells"],
    "06_ACCORDION_PIZZ": ["acc", "pizz"],
    "07_ORCHESTRAL_STRINGS": ["strings", "violas", "lowstr", "trem"],
}
for st, names in STEMS.items():
    for n in names:
        assert n in MIX and n in CAL, n
assert set(sum(STEMS.values(), [])) == set(SG.NAMES), set(SG.NAMES) ^ set(sum(STEMS.values(), []))
GAINS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "gains.json")


# de-grit (Vampire Epidemic, CLAUDE.md section 9): STFT median separation; the residual above ~1.6 kHz that is
# neither a sustained partial nor a clean transient (bow/rosin noise, breath hiss) is attenuated by N dB.
DEGRIT = {"violin": 14.0, "solo": 12.0, "strings": 10.0, "trem": 12.0, "violas": 8.0, "flute": 6.0, "acc": 6.0,
          "acclead": 6.0}


def degrit(x, att_db, f0=1600.0):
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


def active_rms_db(x):
    """loudness of a part while it plays: mean power of the louder half of its 50 ms frames"""
    m = x.mean(axis=1) if x.ndim == 2 else x
    L = int(0.05 * SR)
    k = len(m) // L
    p = (m[:k * L].reshape(k, L) ** 2).mean(axis=1)
    p = p[p > p.max() * 1e-4]
    if len(p) == 0:
        return -120.0
    p = np.sort(p)[len(p) // 2:]
    return float(10 * np.log10(p.mean() + 1e-20))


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


def calibrate(T):
    """gain (dB) per track so that its active RMS sits at CAL[name] relative to the kick"""
    meas = {}
    for name in SG.NAMES:
        x = T[name].buf
        meas[name] = active_rms_db(chain(x, MIX[name])) if np.any(x) else None
    ref = meas["kick"]
    gains = {k: (CAL[k] - (v - ref) + MIX[k].get("g", 0.0)) if v is not None else 0.0 for k, v in meas.items()}
    return gains, meas


def mix(T, gains):
    t0 = time.time()
    ir_room = D.make_ir(0.7, predelay=0.006, damp_hi=7000, damp_lo=150, size=0.5, seed=11)
    ir_plate = D.make_ir(1.5, predelay=0.014, damp_hi=9000, damp_lo=250, er=False, size=0.3, seed=12, diffusion_ms=4)
    ir_hall = D.make_ir(3.0, predelay=0.03, damp_hi=6000, damp_lo=160, size=1.6, seed=13)   # a snowy night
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
            if name in DEGRIT:
                x = degrit(x, DEGRIT[name])
            x = chain(x, p) * D.db(gains[name])
            if p.get("duck"):
                att = 0.007 if name in ("bass", "sub", "lowstr") else 0.003
                x = D.duck(x, kick_times, p["duck"], att=att, hold=0.02, rel=0.12)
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
            dly = D.delay(D.hp(bus["dly"], 300), 3 * SG.S16, fb=0.3, mix=1.0, lpf=4500, hpf=400, n_rep=6) - bus["dly"]
            ret += dly * 0.5
        if np.any(bus["hall"]) or np.any(dly):
            hall = D.convolve_st(D.peq(D.peq(D.hp(bus["hall"] + dly * 0.3, 220), 500, -3.0, 0.9), 3000, 0.5, 1.0),
                                 ir_hall) * 0.42
            ret += D.duck(hall, kick_times, -2.5, rel=0.2)
        stems_dry[st] = dry
        stems_ret[st] = ret
        print(f"  {st:26s} {time.time() - t0:5.1f}s")
    return stems_dry, stems_ret


# section loudness shaping (dB): the intro leaves room for the narrator, the celebration is the top
SECTION_GAIN = {"intro": -5.0, "groove_a": -1.4, "approach": -0.6, "celebration": 0.9, "football_reel": 0.7,
                "farewell": -2.0, "resolution": 0.2}


def automate(x):
    g = np.zeros(len(x))
    for s in SG.SECTIONS:
        g[int(s["bar"] * SG.BAR * SR):] = SECTION_GAIN.get(s["name"], 0.0)
    g = uniform_filter1d(g, int(0.12 * SR))
    # the intro gain must hold through the roll and open exactly on the drop: re-pin the edge
    i = int(SG.t_of(2, 0) * SR)
    k = int(0.06 * SR)
    g[:i - k] = SECTION_GAIN["intro"]
    g[i - k:i] = np.linspace(SECTION_GAIN["intro"], SECTION_GAIN["intro"] + 2.0, k)
    return x * D.db(g)[:, None]


def master_eq(x):
    x = D.hp(x, 25)
    x = D.peq(x, 48, 1.0, 1.0)
    x = D.peq(x, 220, -1.5, 1.0)
    x = D.peq(x, 350, -2.0, 0.9)
    x = D.peq(x, 1800, -1.0, 0.8)
    x = D.peq(x, 4800, 0.3, 0.8)
    x = D.hs(x, 11000, 0.5)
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


def end_fade(y):
    """the last chord rings; a gentle fade over the final 0.9 s so the file ends in silence"""
    n = int(0.9 * SR)
    f = np.ones(len(y))
    f[-n:] = np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    return y * f[:, None]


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


def write_exports(outdir, lu, tp, energy, dur):
    beats = [dict(index=b, time=round(b * SG.BEAT, 4), frame60=int(round(b * SG.BEAT * 60)), bar=b // 4 + 1,
                  beat=b % 4 + 1, downbeat=(b % 4 == 0), section=section_of(b * SG.BEAT),
                  energy=round(float(energy[b]), 3)) for b in range(SG.NBARS * 4)]
    secs = []
    for i, s in enumerate(SG.SECTIONS):
        end_bar = SG.SECTIONS[i + 1]["bar"] if i + 1 < len(SG.SECTIONS) else SG.NBARS
        secs.append(dict(name=s["name"], start=round(s["bar"] * SG.BAR, 4), end=round(end_bar * SG.BAR, 4),
                         start_bar=s["bar"] + 1, end_bar=end_bar, description=s["desc"]))
    ev = {k: sorted(set(round(float(t), 4) for t in v)) for k, v in SG.EVENTS.items()}
    data = dict(
        title="THE CHRISTMAS TRUCE - 1914: Christmas Without War", instrumental=True, file=OUT_WAV,
        bpm=SG.BPM, time_signature="4/4", swing_16th=SG.SWING,
        key="D major; E major (II, Lydian G#) 'magic' bars; deceptive B minor and the minor iv (G minor) in the farewell",
        sample_rate=SR, bit_depth=24, channels=2, duration_seconds=round(dur, 4),
        music_end_seconds=round(SG.LENGTH, 4), final_hit_seconds=round(SG.t_of(35, 0), 4),
        beat_seconds=round(SG.BEAT, 6), bar_seconds=round(SG.BAR, 6), sixteenth_seconds=round(SG.S16, 6),
        bars=SG.NBARS, first_beat=0.0, groove_entrance=round(SG.t_of(2, 0), 4),
        narration_window=dict(start=0.0, end=round(SG.t_of(2, 0), 4),
                              note="intro is ~5 dB down, no bass/kick, mids kept clear for the opening line"),
        loudness=dict(integrated_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2)),
        hook=dict(name="The Truce Bells",
                  bar_A="A5 F#5 D5 | E5 F#5-A5 B5 A5   (3+3+2 | 2+1+1+2+2) over D",
                  bar_B="F#5 E5 D5 | B4 D5 E5~         over Gmaj7 -> A",
                  bar_C="A5 F#5 D5 | E5 F#5-A5 D6 C#6  over Bm",
                  bar_D="B5 G#5 E5 | F#5 G#5 A5~       over E -> A (the magic II-major bar)",
                  closing="B5 G5 E5 | F#5 E5 C#5 D5~     over G A -> D",
                  final="D5 F#5 A5 -> D6 (the bells turned upside down) over D, at 63.64 s"),
        sections=secs, cues=sorted(SG.CUES, key=lambda c: c["time"]),
        stops=[dict(start=round(a, 4), end=round(b, 4), still_playing=list(k)) for a, b, k in SG.GAPS],
        accents=sorted(SG.ACCENTS, key=lambda a: a["time"]), events=ev,
        melody=sorted(SG.MELODY, key=lambda d: d["time"]),
        beats=beats, downbeats=[round(b * SG.BAR, 4) for b in range(SG.NBARS)],
    )
    with open(os.path.join(outdir, NAME + "_BEATMAP.json"), "w") as f:
        json.dump(data, f, indent=1)
    with open(os.path.join(outdir, NAME + "_BEATS.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["beat_index", "time_s", "frame60", "bar", "beat", "downbeat", "section", "energy_0_1"])
        for b in beats:
            w.writerow([b["index"], f'{b["time"]:.4f}', b["frame60"], b["bar"], b["beat"], int(b["downbeat"]),
                        b["section"], b["energy"]])
    rows = []
    for k, ts in ev.items():
        if k in ("melody_note", "bass_bar"):
            continue
        for t in ts:
            rows.append((t, k))
    for m in data["melody"]:
        rows.append((m["time"], "hook_note:" + m["note"]))
    rows.sort()
    with open(os.path.join(outdir, NAME + "_EVENTS.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["time_s", "frame60", "bar", "beat_float", "event"])
        for t, k in rows:
            w.writerow([f"{t:.4f}", int(round(t * 60)), int(t // SG.BAR) + 1, round((t % SG.BAR) / SG.BEAT + 1, 3), k])
    with open(os.path.join(outdir, NAME + "_MARKERS_audacity.txt"), "w") as f:
        for s in secs:
            f.write(f'{s["start"]:.4f}\t{s["end"]:.4f}\tSECTION {s["name"]}\n')
        for c in data["cues"]:
            f.write(f'{c["time"]:.4f}\t{c["time"]:.4f}\t{c["text"]}\n')


def cached_arrange():
    here = os.path.dirname(os.path.abspath(__file__))
    h = hashlib.sha1()
    for f in ("song.py", "instruments.py", "sweat_inst.py", "yf_inst.py", "dsp.py", "samples.py", "sfont.py"):
        h.update(open(os.path.join(here, f), "rb").read())
    from samples import CACHE_DIR
    cp = os.path.join(CACHE_DIR, f"ctw_arr_{h.hexdigest()[:12]}.pkl")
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
    gains, meas = calibrate(T)
    with open(GAINS_FILE, "w") as f:
        json.dump(dict(gains_db={k: round(v, 2) for k, v in gains.items()},
                       measured_active_rms_db={k: (round(v, 2) if v is not None else None) for k, v in meas.items()},
                       design_db_re_kick=CAL), f, indent=1)
    if "--levels" in sys.argv:
        for k in SG.NAMES:
            print(f"  {k:9s} measured {meas[k] if meas[k] is None else round(meas[k], 1)}  gain {gains[k]:+6.1f}")
    dry, ret = mix(T, gains)
    stems = {k: automate(dry[k] + ret[k]) for k in STEMS}
    full = sum(stems.values())
    PAD = int(1.0 * SR)
    pad = lambda z: np.concatenate([np.zeros((PAD, 2)), z], 0)
    pm = pre_master(pad(full))
    y, lu, tp, gr, gain = master(pm)
    y = end_fade(y[PAD:])
    lu, tp = D.lufs(y), D.true_peak_db(y)
    if tp > CEIL_DBTP:
        y *= D.db(CEIL_DBTP - tp); tp = D.true_peak_db(y); lu = D.lufs(y)
    print(f"LUFS {lu:.2f}  TP {tp:.2f} dBTP  max limiter GR {gr:.2f} dB  len {len(y) / SR:.3f}s")
    sf.write(os.path.join(outdir, OUT_WAV), dither24(y), SR, subtype="PCM_24")
    write_exports(outdir, lu, tp, beat_energy(y), len(y) / SR)
    if "--no-stems" not in sys.argv:
        sd = os.path.join(outdir, "stems"); os.makedirs(sd, exist_ok=True)
        g = D.db(gain)
        st_out = {k: end_fade(mono_bass(master_eq(pad(x)))[PAD:] * g) for k, x in stems.items()}
        pk = max(np.abs(v).max() for v in st_out.values())
        trim = min(1.0, D.db(-0.3) / pk)          # one common trim: no stem clips, they still sum to the mix
        if trim < 1.0:
            print(f"  stems trimmed together by {D.todb(trim):.2f} dB to avoid clipping")
        for k, s in st_out.items():
            sf.write(os.path.join(sd, f"CTW_STEM_{k}.wav"), dither24(s * trim), SR, subtype="PCM_24")
        with open(os.path.join(sd, "STEMS_README.txt"), "w") as f:
            f.write(f"7 stems, 48 kHz / 24-bit, pre glue/limiter at the master's gain, all trimmed together by "
                    f"{D.todb(trim):.2f} dB. Summed and raised by {-D.todb(trim):.2f} dB they rebuild the mix before "
                    f"the final glue compressor and limiter (which add <= 3 dB of peak control).\n")
    with open(os.path.join(outdir, ".render_stats.json"), "w") as f:
        json.dump(dict(lufs=lu, tp=tp, max_gr=gr, gain=gain), f)
    print(f"total {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
