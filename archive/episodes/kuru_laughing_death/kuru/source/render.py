"""
KURU -- THE LAUGHING DEATH: mix, master and exports.

  python3 render.py <out_dir>        -> KURU_THE_LAUGHING_DEATH_FINAL.wav + KURU_SYNC.json + KURU_SYNC.md

Master target: about -14 LUFS integrated, true peak <= -1.5 dBTP, light limiting only, so narration and
animation SFX can sit on top without re-mastering.
"""
import os, sys, json
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import dsp as D
from dsp import SR
import song as G
import arrange as A

TARGET_LUFS = float(os.environ.get("KURU_LUFS", -14.0))
CEIL_DBTP = -1.5
MUTE = set(filter(None, os.environ.get("KURU_MUTE", "").split(",")))
SOLO = set(filter(None, os.environ.get("KURU_SOLO", "").split(",")))

# per-track insert chain + sends: (hp, lp, eq list, duck_db, room_send, hall_send, delay_send)
CHAIN = {
    "ktok":     (140, 7000, [(400, 2.0, 1.2)], 0, 0.04, 0.0, 0.0),
    "kick":     (25, None, [(60, 1.5, 1.0), (300, -2.5, 1.0)], 0, 0.0, 0.0, 0.0),
    "clap":     (180, 10000, [(1200, 1.0, 1.0)], 0, 0.18, 0.08, 0.0),
    "hat":      (4200, 11000, [], -2, 0.05, 0.0, 0.0),
    "shaker":   (450, 10500, [(5000, -2.0, 0.8)], -3, 0.06, 0.0, 0.0),
    "cabasa":   (1800, 10000, [], -2, 0.05, 0.0, 0.0),
    "conga":    (70, 9000, [(250, 1.0, 1.0)], 0, 0.12, 0.04, 0.0),
    "bongo":    (150, 9000, [], 0, 0.12, 0.04, 0.0),
    "clave":    (500, 9000, [(2500, -2.5, 1.0)], 0, 0.14, 0.06, 0.0),
    "wood":     (400, 9000, [], 0, 0.14, 0.05, 0.0),
    "slit":     (40, 6000, [(90, 1.5, 1.0)], 0, 0.16, 0.08, 0.0),
    "tom":      (55, 8000, [], 0, 0.18, 0.05, 0.0),
    "frame":    (35, 2500, [], 0, 0.06, 0.0, 0.0),
    "bass":     (28, None, [(250, -1.5, 1.0)], -10, 0.0, 0.0, 0.0),
    "sub":      (25, 180, [], -14, 0.0, 0.0, 0.0),
    "lead":     (170, 12000, [(400, -1.0, 1.0), (2800, 1.0, 0.8), (4200, -1.5, 2.0)], 0, 0.10, 0.16, 0.0),
    "leadwood": (220, 9000, [], 0, 0.06, 0.12, 0.0),
    "leadplk":  (300, 8000, [], -3, 0.05, 0.10, 0.10),
    "marlow":   (90, 7000, [(300, -1.5, 1.0)], -2, 0.06, 0.12, 0.0),
    "spark":    (800, 9000, [], 0, 0.05, 0.22, 0.12),
    "kal":      (250, 10000, [], -3, 0.10, 0.18, 0.08),
    "kora":     (150, 9000, [], -3, 0.10, 0.20, 0.10),
    "stab":     (260, 7000, [], -9, 0.05, 0.14, 0.0),
    "fx":       (120, 6000, [], 0, 0.0, 0.25, 0.0),
    "boom":     (22, 220, [], 0, 0.0, 0.0, 0.0),
}

# section gain (dB) on the full mix before mastering: shapes the energy curve
SECTION_DB = {"intro_hook": -3.0, "groove": 0.0, "variation": -0.6, "build": -0.2, "dark": -1.4, "peak": 0.6,
              "finale": 0.6, "stop_time": 0.6, "last_call": 0.6, "end": 0.4}


def kick_duck_curve(kicks, n, depth_db, att=0.002, hold=0.02, rel=0.13):
    if depth_db == 0:
        return np.ones(n)
    g = np.zeros(n)
    A_ = int(att * SR); H = int(hold * SR); R = int(rel * SR)
    shape = np.concatenate([np.linspace(0, 1, A_, endpoint=False), np.ones(H), (np.cos(np.linspace(0, np.pi, R)) + 1) / 2])
    for t in kicks:
        i = int(t * SR)
        if i >= n:
            continue
        seg = shape[:n - i]
        g[i:i + len(seg)] = np.maximum(g[i:i + len(seg)], seg)
    return D.db(depth_db * g)


def mix(T, kicks):
    n = len(next(iter(T.values())))
    bus = np.zeros((n, 2))
    room = np.zeros((n, 2)); hall = np.zeros((n, 2)); dly = np.zeros((n, 2))
    stems = {}
    for name, x in T.items():
        if name in MUTE or (SOLO and name not in SOLO):
            continue
        if not np.any(x):
            continue
        hp, lp, eqs, duck_db, r_s, h_s, d_s = CHAIN[name]
        y = x
        if hp:
            y = D.hp(D.hp(y, hp, 0.6), hp, 0.9) if name not in ("kick", "sub", "boom") else D.hp(y, hp)
        if lp:
            y = D.lp(y, lp)
        for f, g, q in eqs:
            y = D.peq(y, f, g, q)
        y = y * D.db(G.SPEC[name][1])
        if duck_db:
            y = y * kick_duck_curve(kicks, n, duck_db)[:, None]
        if name in ("lead", "leadwood", "leadplk", "marlow", "spark", "kal", "stab"):   # let the backbeat snap through
            y = y * kick_duck_curve(G.CLAPS, n, -3.0, att=0.001, hold=0.015, rel=0.09)[:, None]
        stems[name] = y
        bus += y
        room += y * r_s
        hall += y * h_s
        dly += y * d_s
    ir_room = D.make_ir(0.55, 0.006, 7000, 200, size=0.5, seed=5)
    ir_hall = D.make_ir(1.7, 0.022, 6000, 220, size=1.2, seed=9)
    bus += D.hp(D.convolve_st(room, ir_room), 180) * 0.55
    hall_w = D.hp(D.convolve_st(hall, ir_hall), 250) * 0.5
    hall_w *= kick_duck_curve(kicks, n, -4)[:, None]
    bus += hall_w
    # dotted-8th ping-pong (3/16 at 140 BPM), dark and short
    dl = D.delay(dly, 3 * G.S16, fb=0.32, mix=1.0, lpf=3500, hpf=350, n_rep=5) - D.to_st(dly)
    bus += dl * 0.5
    return bus, stems


def automate(x, sections):
    g = np.zeros(len(x))
    for bar, name, _ in sections:
        g[int(G.ts(G.at(bar)) * SR):] = SECTION_DB.get(name, 0.0)
    g = uniform_filter1d(g, int(0.06 * SR))
    return x * D.db(g)[:, None]


def master_eq(x):
    x = D.hp(x, 24)
    x = D.peq(x, 48, 0.8, 1.0)
    x = D.peq(x, 320, -1.2, 0.8)
    x = D.peq(x, 2600, 0.6, 0.7)
    x = D.hs(x, 9000, 0.8)
    return x


def mono_bass(x, f=120):
    lo = D.lp4(x, f)
    hi = x - lo
    m = lo.mean(axis=1, keepdims=True)
    return hi + np.repeat(m, 2, axis=1)


def limiter(x, ceil_db=CEIL_DBTP, look=0.003, rel=0.09, os_=4):
    up = signal.resample_poly(x, os_, 1, axis=0)
    pk = np.abs(up).max(axis=1)
    pk = pk[:len(x) * os_].reshape(-1, os_).max(axis=1)
    pk = np.pad(pk, (0, len(x) - len(pk)), mode="edge")
    c = D.db(ceil_db - 0.2)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    L = max(1, int(look * SR))
    g = minimum_filter1d(g, 2 * L + 1)
    g = D._smooth_gain(g, 0.0, np.exp(-1 / (rel * SR)))
    g = np.minimum(g, minimum_filter1d(g, 2 * L + 1))
    g = uniform_filter1d(g, L)
    return x * g[:, None], g


def soft_sat(x, amt=0.2):
    return (1 - amt) * x + amt * np.tanh(x * 1.15) / 1.15


def master(x):
    x = master_eq(x)
    x = mono_bass(x)
    x = D.compress(x, -16, 1.6, 0.02, 0.18, knee=8)
    gain = 0.0
    for _ in range(12):
        y, g = limiter(soft_sat(x * D.db(gain)))
        lu = D.lufs(y)
        gain += TARGET_LUFS - lu
        if abs(TARGET_LUFS - lu) < 0.03:
            break
    grdb = D.todb(g)
    print(f"  limiter: max GR {grdb.min():.2f} dB, >1 dB for {np.mean(grdb < -1) * 100:.2f}% of samples")
    tp = D.true_peak_db(y)
    if tp > CEIL_DBTP - 0.02:
        y = y * D.db(CEIL_DBTP - 0.05 - tp)
    return y, float(grdb.min())


def finish(y):
    n = int(G.TOTAL * SR)
    y = y[:n].copy()
    R = int(0.6 * SR)
    y[-R:] *= (np.cos(np.linspace(0, np.pi / 2, R)) ** 2)[:, None]
    a = int(0.001 * SR)
    y[:a] *= np.linspace(0, 1, a)[:, None]
    return y


def sync_data(sections, events, kicks, lu, tp, path_wav):
    beats = []
    nb = G.NBARS * 4 + 1
    for b in range(nb):
        t = b * G.BEAT
        beats.append(dict(i=b, t=round(t, 4), bar=b // 4 + 1, beat=b % 4 + 1, downbeat=(b % 4 == 0),
                          frame60=int(round(t * 60))))
    secs = []
    bounds = [s[0] for s in sections] + [G.NBARS]
    for (bar, name, desc), nxt in zip(sections, bounds[1:]):
        t0 = G.ts(G.at(bar))
        t1 = G.TOTAL if name == "end" else G.ts(G.at(nxt))
        secs.append(dict(name=name, bar_start=bar + 1, bar_end=nxt if name != "end" else bar + 1,
                         start=round(t0, 3), end=round(t1, 3), description=desc))
    evs = sorted(set(events))
    return dict(
        title="KURU - THE LAUGHING DEATH", file=os.path.basename(path_wav), bpm=G.BPM, key="D minor",
        time_signature="4/4", swing_16th=G.SWING, sample_rate=SR, bit_depth=24, channels=2,
        duration_s=round(G.TOTAL, 3), bars=G.NBARS, beat_s=round(G.BEAT, 6), bar_s=round(G.BAR, 6),
        first_downbeat_s=0.0, loudness_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2),
        notes="Beat i is at i*60/140 s exactly (swing only moves the off-16ths). Bar n starts at (n-1)*1.714286 s. "
              "frame60 = frame number at 60 fps. Events: hook/giggle/accent/stop/fill/impact/twist/unison/... "
              "strength 3 = biggest sync points.",
        sections=secs,
        events=[dict(t=t, kind=k, label=l, strength=s, frame60=int(round(t * 60))) for t, k, l, s in evs],
        kicks=[round(k, 4) for k in sorted(set(round(k, 4) for k in kicks))],
        beats=beats,
    )


def write_md(js, path):
    L = [f"# {js['title']}: sync sheet", "",
         f"{js['bpm']:.0f} BPM, {js['key']}, {js['time_signature']}; beat = {js['beat_s']:.6f} s, "
         f"bar = {js['bar_s']:.6f} s; {js['bars']} bars + ring-out = {js['duration_s']:.2f} s. "
         f"Master {js['loudness_lufs']} LUFS, {js['true_peak_dbtp']} dBTP.", "",
         "## Sections", "", "| Section | Bars | Start (s) | End (s) | What happens |", "|---|---|---|---|---|"]
    for s in js["sections"]:
        L.append(f"| {s['name']} | {s['bar_start']}-{s['bar_end']} | {s['start']:.3f} | {s['end']:.3f} | {s['description']} |")
    L += ["", "## Sync events (strength 2-3)", "", "| Time (s) | Frame @60 | Kind | Event |", "|---|---|---|---|"]
    for e in js["events"]:
        if e["strength"] >= 2:
            L.append(f"| {e['t']:.3f} | {e['frame60']} | {e['kind']} | {e['label']} |")
    L += ["", "All beats, kicks and strength-1 events are in the JSON."]
    open(path, "w").write("\n".join(L) + "\n")


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else ".."
    name = os.environ.get("KURU_NAME", "KURU_THE_LAUGHING_DEATH_FINAL")
    print("arranging ...")
    T, sections, events, kicks = A.build()
    print("mixing ...")
    bus, stems = mix(T, kicks)
    bus = automate(bus, sections)
    print("mastering ...")
    y, gr = master(bus)
    y = finish(y)
    lu = D.lufs(y); tp = D.true_peak_db(y)
    print(f"  {len(y) / SR:.3f} s, {lu:.2f} LUFS, {tp:.2f} dBTP")
    wav = os.path.join(out, name + ".wav")
    sf.write(wav, y.astype(np.float32), SR, subtype="PCM_24")
    if os.environ.get("KURU_STEMS"):
        sd = os.path.join(out, "stems"); os.makedirs(sd, exist_ok=True)
        for k, v in stems.items():
            sf.write(os.path.join(sd, k + ".wav"), v[:len(y)].astype(np.float32), SR, subtype="PCM_24")
    if not os.environ.get("KURU_NOSYNC"):
        js = sync_data(sections, events, kicks, lu, tp, wav)
        with open(os.path.join(out, "KURU_SYNC.json"), "w") as f:
            json.dump(js, f, indent=1)
        write_md(js, os.path.join(out, "KURU_SYNC.md"))
    print("wrote", wav)


if __name__ == "__main__":
    main()
