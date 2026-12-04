"""
THE DEAD QUEEN'S DANCE -- mix, master, stems, sync map.

  python3 render.py [out_dir]
  env: DQ_REUSE=1 reuse the composed tracks (mix-only iteration), DQ_MUTE / DQ_SOLO comma lists,
       DQ_NOSTEMS=1 skip the stems.

Bus design
  every channel: HP/LP, EQ, gain, optional kick-duck, sends to room / plate / hall / dotted-8th delay.
  Each STEM group gets its own reverb returns, so stems carry their space and sum to the full mix.
Master: tone EQ, mono below 120 Hz, glue compression, soft saturation, true-peak limiter at -1.2 dBTP,
        -14 LUFS integrated.
"""
import os, sys, json, pickle
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import common as C
import dsp as D
from dsp import SR

TARGET = float(os.environ.get("DQ_LUFS", -14.0))
CEIL = -1.2
MUTE = set(filter(None, os.environ.get("DQ_MUTE", "").split(",")))
SOLO = set(filter(None, os.environ.get("DQ_SOLO", "").split(",")))

#            hp    lp     eq [(f, g, q)]                                  gain  kduck room  plate hall  delay
CH = {
    "kick":    (32, None, [(55, 2.0, 0.9), (300, -3.5, 1.0), (3500, 1.5, 1.0)], -1.0, 0, 0.0, 0.0, 0.0, 0.0),
    "boom":    (30, 200, [], -4.0, 0, 0.0, 0.0, 0.0, 0.0),
    "clap":    (200, 11000, [(1100, 1.5, 1.0), (6000, 1.0, 0.8)], 10.0, 0, 0.14, 0.10, 0.0, 0.0),
    "snare":   (160, 10000, [(220, 1.5, 1.0)], 2.0, 0, 0.12, 0.08, 0.0, 0.0),
    "crowd":   (220, 10000, [(400, -2.0, 1.0)], 11.0, 0, 0.16, 0.14, 0.10, 0.0),
    "stomp":   (35, 2500, [(80, 2.0, 1.0)], -2.0, 0, 0.12, 0.0, 0.06, 0.0),
    "kaiamba": (350, 11000, [(5500, -1.5, 0.8)], 6.0, -3, 0.07, 0.0, 0.0, 0.0),
    "shaker":  (500, 10500, [(5000, -2.0, 0.8)], 13.0, -3, 0.06, 0.0, 0.0, 0.0),
    "conga":   (65, 9000, [(240, 1.0, 1.0)], -2.0, -1, 0.12, 0.05, 0.0, 0.0),
    "bongo":   (150, 9500, [], 6.0, -1, 0.12, 0.05, 0.0, 0.0),
    "slit":    (45, 6500, [(100, 1.5, 1.0)], 1.5, 0, 0.16, 0.08, 0.0, 0.0),
    "clave":   (500, 9000, [(2500, -2.5, 1.0)], 5.0, 0, 0.14, 0.06, 0.0, 0.0),
    "hat":     (3500, 12000, [(8000, -1.0, 0.8)], 7.0, -3, 0.06, 0.0, 0.0, 0.0),
    "tamb":    (900, 11000, [], 5.0, 0, 0.10, 0.05, 0.0, 0.0),
    "bamboo":  (90, 7000, [(250, 1.0, 1.0)], -1.0, -1, 0.14, 0.06, 0.0, 0.0),
    "frame":   (40, 3500, [(90, 2.0, 1.0)], -3.0, 0, 0.08, 0.0, 0.05, 0.0),
    "tom":     (55, 8000, [], 4.0, 0, 0.18, 0.08, 0.0, 0.0),
    "darbuka": (120, 9000, [], -1.0, 0, 0.14, 0.05, 0.0, 0.0),
    "bass":    (28, 4000, [(140, 0.5, 1.0), (300, -2.0, 1.0), (800, -1.5, 1.2)], -0.5, -10, 0.0, 0.0, 0.0, 0.0),
    "valiha":  (180, 12000, [(350, -2.0, 0.9), (1500, 1.0, 0.8), (3200, 1.5, 0.9), (8000, -1.0, 0.7)], 11.5, 0,
                0.06, 0.16, 0.06, 0.10),
    "valiha_h": (200, 9000, [(350, -2.0, 1.0)], 6.0, -2, 0.06, 0.16, 0.06, 0.0),
    "valiha_lo": (150, 7000, [(300, -2.5, 1.0)], 8.0, -2, 0.06, 0.12, 0.0, 0.0),
    "vpluck":  (400, 9000, [], 9.0, -2, 0.05, 0.12, 0.0, 0.10),
    "ost":     (200, 9000, [(350, -2.0, 1.0)], 4.5, -3, 0.08, 0.14, 0.06, 0.0),
    "kal":     (500, 10000, [], 6.0, -2, 0.08, 0.18, 0.10, 0.06),
    "sodina":  (300, 7500, [(1100, 1.0, 0.8), (3500, -1.5, 1.0), (6000, -3.0, 0.7)], 7.0, 0, 0.06, 0.22, 0.16, 0.10),
    "ghost":   (220, 7000, [(2500, -1.5, 0.8)], 12.0, -2, 0.0, 0.20, 0.35, 0.0),
    "pad":     (120, 4000, [(300, -2.0, 1.0)], 10.5, -7, 0.0, 0.10, 0.15, 0.0),
    "fx":      (250, 6000, [], 8.0, 0, 0.0, 0.2, 0.2, 0.0),
    "fx_rev":  (200, 9000, [], 2.0, 0, 0.0, 0.0, 0.15, 0.0),
    "cym":     (300, 12000, [(5000, -2.0, 0.8)], 2.0, 0, 0.0, 0.10, 0.1, 0.0),
}

STEMS = {
    "01_kick": ["kick"],
    "02_drums": ["clap", "snare", "hat", "tamb", "tom", "frame"],
    "03_percussion": ["kaiamba", "shaker", "conga", "bongo", "slit", "clave", "bamboo", "darbuka"],
    "04_crowd": ["crowd", "stomp"],
    "05_bass": ["bass", "boom"],
    "06_valiha_lead": ["valiha", "valiha_lo", "valiha_h", "vpluck"],
    "07_valiha_ostinato": ["ost", "kal"],
    "08_sodina_flute": ["sodina"],
    "09_atmosphere": ["ghost", "pad"],
    "10_fx_transitions": ["fx", "fx_rev", "cym"],
}


def duck_curve(times, n, depth_db, att=0.002, hold=0.02, rel=0.14):
    if not depth_db:
        return np.ones(n)
    g = np.zeros(n)
    a = int(att * SR); h = int(hold * SR); r = int(rel * SR)
    shape = np.concatenate([np.linspace(0, 1, a, endpoint=False), np.ones(h), (np.cos(np.linspace(0, np.pi, r)) + 1) / 2])
    for t in times:
        i = int(t * SR)
        if 0 <= i < n:
            s = shape[:n - i]
            g[i:i + len(s)] = np.maximum(g[i:i + len(s)], s)
    return D.db(depth_db * g)


INTRO_F = ("bass", "kaiamba", "conga", "kick", "slit", "pad")


def intro_filter(x):
    """bars 3-4 (rise): rhythm section opens from ~500 Hz to full range, so the drop really lands"""
    s, e = int(C.bt(2) * SR), int(C.bt(4) * SR)
    y = x.copy()
    u = np.arange(e - s) / (e - s)
    fc = 450 * (18000 / 450) ** (u ** 2.4)
    for c in range(2):
        y[s:e, c] = D.tv_lp(x[s:e, c], fc, 0.9)
    k = int(0.02 * SR)
    w = np.linspace(0, 1, k)[:, None]
    y[e - k:e] = y[e - k:e] * (1 - w) + x[e - k:e] * w
    return y


def channel(name, x, kicks, n):
    hp, lp, eqs, gdb, kd, *_ = CH[name]
    y = x
    if hp:
        y = D.hp(y, hp) if name in ("kick", "boom", "bass", "stomp", "frame") else D.hp(D.hp(y, hp, 0.6), hp, 0.9)
    if lp:
        y = D.lp(y, lp)
    for f, g, q in eqs:
        y = D.peq(y, f, g, q)
    if name in INTRO_F:
        y = intro_filter(y)
    if name == "valiha":                       # gentle levelling so every pluck of the hook reads
        y = D.compress(y, -22, 2.2, 0.003, 0.12, knee=8, makeup=2.0)
    if name == "bass":
        y = np.tanh(y * 1.6) / 1.6 * 1.25      # warmth
        # parallel "phone" layer: driven copy, band 250 Hz - 1.6 kHz, so the bass line is heard on small speakers
        drv = np.tanh(D.lp(y, 400) * 9.0)
        y = y + D.lp(D.hp(drv, 250, 0.7), 1600) * 0.24
    y = y * D.db(gdb)
    if kd:
        y = y * duck_curve(kicks, n, kd)[:, None]
    return y


_IR = {}


def irs():
    if not _IR:
        _IR["room"] = D.make_ir(0.45, 0.005, 7500, 200, size=0.5, seed=5)
        _IR["plate"] = D.make_ir(1.5, 0.02, 7000, 250, size=0.9, seed=9, diffusion_ms=6)
        _IR["hall"] = D.make_ir(3.6, 0.035, 4800, 280, size=1.7, seed=13)
    return _IR


def returns(room, plate, hall, dly, kicks, n):
    I = irs()
    out = np.zeros((n, 2))
    if np.any(room):
        out += D.hp(D.convolve_st(room, I["room"]), 180) * 0.5
    if np.any(plate):
        pw = D.hp(D.convolve_st(plate, I["plate"]), 280) * 0.5
        out += pw * duck_curve(kicks, n, -3)[:, None]
    if np.any(hall):
        hw = D.hp(D.convolve_st(hall, I["hall"]), 350) * 0.55
        out += hw * duck_curve(kicks, n, -2.5, rel=0.25)[:, None]
    if np.any(dly):
        dl = D.delay(dly, 3 * C.S16, fb=0.32, mix=1.0, lpf=3600, hpf=450, n_rep=5) - D.to_st(dly)
        out += dl * 0.4 * duck_curve(kicks, n, -4)[:, None]
    return out


def mix(T, kicks):
    n = len(next(iter(T.values())))
    stems = {}
    for sname, members in STEMS.items():
        dry = np.zeros((n, 2)); room = np.zeros((n, 2)); plate = np.zeros((n, 2)); hall = np.zeros((n, 2))
        dly = np.zeros((n, 2))
        used = False
        for name in members:
            if name not in T or name in MUTE or (SOLO and name not in SOLO) or not np.any(T[name]):
                continue
            used = True
            y = channel(name, T[name], kicks, n)
            r_s, p_s, h_s, d_s = CH[name][5:9]
            dry += y; room += y * r_s; plate += y * p_s; hall += y * h_s; dly += y * d_s
        if used:
            stems[sname] = dry + returns(room, plate, hall, dly, kicks, n)
    bus = sum(stems.values())
    return bus, stems


SECTION_DB = {"intro": -1.0, "rise": -0.5, "drop_1": 0.0, "spirit": -0.6, "build": -0.3, "drop_2": 0.3,
              "frenzy": 0.8, "last_call": 0.8, "return": -1.0}


def automation(sections, n):
    g = np.zeros(n)
    for bar, name, _ in sections:
        g[int(C.bt(bar) * SR):] = SECTION_DB.get(name, 0.0)
    g = uniform_filter1d(g, int(0.06 * SR))
    return D.db(g)


# ============================================================================ master
def master_eq(x):
    x = D.hp(D.hp(x, 28, 0.6), 28, 0.9)
    x = D.peq(x, 52, 0.8, 1.0)
    x = D.peq(x, 330, -1.2, 0.8)
    x = D.peq(x, 2800, 0.6, 0.7)
    x = D.hs(x, 10000, 0.8)
    return x


def mono_bass(x, f=120):
    lo = D.lp4(x, f)
    hi = x - lo
    m = lo.mean(axis=1, keepdims=True)
    return hi + np.repeat(m, 2, axis=1)


def limiter(x, ceil_db=CEIL, look=0.003, rel=0.09, os_=4):
    up = signal.resample_poly(x, os_, 1, axis=0)
    pk = np.abs(up).max(axis=1)
    pk = pk[:len(x) * os_].reshape(-1, os_).max(axis=1)
    pk = np.pad(pk, (0, len(x) - len(pk)), mode="edge")
    c = D.db(ceil_db - 0.25)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    L = max(1, int(look * SR))
    g = minimum_filter1d(g, 2 * L + 1)
    g = D._smooth_gain(g, 0.0, np.exp(-1 / (rel * SR)))
    g = np.minimum(g, minimum_filter1d(g, 2 * L + 1))
    g = uniform_filter1d(g, L)
    return x * g[:, None], g


def soft_sat(x, amt=0.18):
    return (1 - amt) * x + amt * np.tanh(x * 1.15) / 1.15


def pre_master(x):
    x = master_eq(x)
    x = mono_bass(x)
    return D.compress(x, -16, 1.6, 0.02, 0.18, knee=8)


def master(x):
    x = pre_master(x)
    gain = 0.0
    for _ in range(14):
        y, g = limiter(soft_sat(x * D.db(gain)))
        lu = D.lufs(y)
        gain += TARGET - lu
        if abs(TARGET - lu) < 0.02:
            break
    grdb = D.todb(g)
    print(f"  limiter: max GR {grdb.min():.2f} dB, >1 dB for {np.mean(grdb < -1) * 100:.2f}% of samples, gain {gain:+.2f} dB")
    tp = D.true_peak_db(y)
    if tp > CEIL - 0.02:
        y = y * D.db(CEIL - 0.05 - tp)
    return y, gain


def finish(y):
    nn = int(C.TOTAL * SR)
    y = y[:nn].copy()
    R = int(0.5 * SR)
    y[-R:] *= (np.cos(np.linspace(0, np.pi / 2, R)) ** 2)[:, None]
    a = int(0.0005 * SR)
    y[:a] *= np.linspace(0, 1, a)[:, None]
    return y


# ============================================================================ main
def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(C.HERE, "..")
    name = os.environ.get("DQ_NAME", "THE_DEAD_QUEENS_DANCE_FINAL")
    cache = os.path.join(C.CACHE, "dq_tracks.pkl")
    if os.environ.get("DQ_REUSE") and os.path.exists(cache):
        print("reusing composed tracks ...")
        T, sections, events, kicks, hooks, snares = pickle.load(open(cache, "rb"))
    else:
        print("composing ...")
        import score as G
        T, sections, events, kicks = G.build()
        hooks, snares = list(C.HOOKS), list(C.SNARES)
        pickle.dump((T, sections, events, kicks, hooks, snares), open(cache, "wb"), protocol=4)
    print("mixing ...")
    bus, stems = mix(T, kicks)
    auto = automation(sections, len(bus))[:, None]
    bus = bus * auto
    print("mastering ...")
    y, gain = master(bus)
    y = finish(y)
    lu = D.lufs(y); tp = D.true_peak_db(y)
    print(f"  {len(y) / SR:.3f} s, {lu:.2f} LUFS, {tp:.2f} dBTP")
    wav = os.path.join(out, name + ".wav")
    sf.write(wav, y.astype(np.float32), SR, subtype="PCM_24")
    stem_info = {}
    if not os.environ.get("DQ_NOSTEMS"):
        sd = os.path.join(out, "stems"); os.makedirs(sd, exist_ok=True)
        R = int(0.5 * SR)
        fo = np.ones(int(C.TOTAL * SR)); fo[-R:] = np.cos(np.linspace(0, np.pi / 2, R)) ** 2
        L = int(C.TOTAL * SR)
        St = {k: mono_bass(master_eq(v * auto))[:L] * D.db(gain) * fo[:, None] for k, v in stems.items()}
        # stems: post-fader + the master's linear EQ/mono-bass, pre-compressor/limiter, at the master's gain; ONE common trim keeps them summing to the mix
        pk = max(np.abs(v).max() for v in St.values())
        trim = min(1.0, D.db(-1.0) / pk)
        for k, s in St.items():
            s = s * trim
            sf.write(os.path.join(sd, f"DQD_{k}.wav"), s.astype(np.float32), SR, subtype="PCM_24")
            stem_info[k] = dict(members=STEMS[k], peak_dbfs=round(float(D.todb(np.abs(s).max())), 2))
        stem_info["_common_trim_db"] = round(float(D.todb(trim)), 2)
    import sync
    sync.write(out, name, sections, events, kicks, snares, hooks, lu, tp, stem_info)
    print("wrote", wav)


if __name__ == "__main__":
    main()
