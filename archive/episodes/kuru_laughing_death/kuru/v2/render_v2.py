"""
KURU V2 -- mix, master, export.

  python3 render_v2.py [out_dir]   -> KURU_JUNGLE_DANCE_V2.wav (+ KURU_JUNGLE_DANCE_V2_SYNC.json/.md)
  env: V2_STEMS=1 writes stems, V2_SOLO / V2_MUTE = comma lists, V2_SECONDS=t0,t1 renders an excerpt.

Bus design
  drums -> kick-ducked room;  bass -> ducked by kick;  melodic -> plate + dotted-8th delay;
  laughter -> its own vocal chain (HP, gentle compression, de-ess, presence) + short plate;
  lthrow   -> 100 % wet echo bus (dotted 8th ping-pong into a long dark hall): the laugh echoes;
  flute/mallets dip 2 dB under each laugh hit so the call-and-response stays clear.
Master: -13 LUFS integrated, true peak <= -1.5 dBTP, light limiting.
"""
import os, sys, json
import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d
import common as C
import dsp as D
from dsp import SR
import score as G
import render as R1        # V1 master helpers (limiter, EQ, mono bass) reused as-is

TARGET = float(os.environ.get("V2_LUFS", -13.0))
CEIL = -1.5
MUTE = set(filter(None, os.environ.get("V2_MUTE", "").split(",")))
SOLO = set(filter(None, os.environ.get("V2_SOLO", "").split(",")))

# hp, lp, eq[(f, g, q)], gain dB, kick-duck dB, room, plate, delay, hall
CH = {
    "kick":    (25, None, [(58, 1.5, 1.0), (320, -3.0, 1.0)], -3.0, 0, 0.0, 0.0, 0.0, 0.0),
    "frame":   (40, 3200, [(95, 2.0, 1.0), (500, -3.0, 1.0)], -6.0, 0, 0.05, 0.0, 0.0, 0.0),
    "clap":    (180, 10000, [(1200, 1.0, 1.0)], 3.5, 0, 0.16, 0.08, 0.0, 0.0),
    "cajon":   (120, 9000, [(180, 2.0, 1.0), (4000, -2.0, 1.0)], -6.0, 0, 0.14, 0.04, 0.0, 0.0),
    "hat":     (4200, 11000, [], 6.0, -2, 0.05, 0.0, 0.0, 0.0),
    "shaker":  (450, 10500, [(5000, -2.0, 0.8)], 4.5, -3, 0.06, 0.0, 0.0, 0.0),
    "lshaker": (500, 10000, [(6000, -2.5, 0.8)], -4.0, -2, 0.06, 0.0, 0.0, 0.0),
    "cabasa":  (1800, 10000, [], -4.0, -2, 0.05, 0.0, 0.0, 0.0),
    "conga":   (70, 9000, [(250, 1.0, 1.0)], -3.0, 0, 0.12, 0.04, 0.0, 0.0),
    "bongo":   (150, 9000, [], -2.0, 0, 0.12, 0.04, 0.0, 0.0),
    "slit":    (40, 6000, [(90, 1.5, 1.0)], -3.0, 0, 0.16, 0.08, 0.0, 0.0),
    "clave":   (500, 9000, [(2500, -2.5, 1.0)], -10.0, 0, 0.14, 0.06, 0.0, 0.0),
    "wood":    (400, 9000, [], -9.0, 0, 0.14, 0.05, 0.0, 0.0),
    "tom":     (55, 8000, [], -3.0, 0, 0.18, 0.05, 0.0, 0.0),
    "darbuka": (120, 9000, [], -4.0, 0, 0.14, 0.04, 0.0, 0.0),
    "hand":    (150, 9500, [(3000, -1.5, 1.0)], -1.0, 0, 0.14, 0.05, 0.0, 0.0),
    "bass":    (28, None, [(250, -1.5, 1.0), (800, -2.0, 1.2)], 2.0, -9, 0.0, 0.0, 0.0, 0.0),
    "sub":     (25, 180, [], -2.0, -12, 0.0, 0.0, 0.0, 0.0),
    "flute":   (240, 9000, [(1200, 1.0, 0.8), (3500, -1.5, 1.0), (7000, -3.0, 0.7)], 6.5, 0, 0.08, 0.18, 0.12, 0.0),
    "baldub":  (200, 9000, [], 2.0, 0, 0.06, 0.12, 0.05, 0.0),
    "pluck":   (220, 6000, [], -9.0, -3, 0.05, 0.10, 0.10, 0.0),
    "oca":     (250, 7500, [(1000, 1.0, 0.8)], 1.0, 0, 0.08, 0.24, 0.08, 0.0),
    "mallet":  (180, 8000, [], 0.0, -2, 0.08, 0.14, 0.0, 0.0),
    "marimba": (90, 6000, [(300, -1.5, 1.0)], -2.0, -2, 0.06, 0.14, 0.0, 0.0),
    "mbira":   (180, 8000, [(2500, -1.5, 1.0)], 5.0, -2, 0.10, 0.16, 0.05, 0.0),
    "kal":     (300, 10000, [], -8.0, -2, 0.10, 0.18, 0.08, 0.0),
    "lgig":    (140, 11000, [(250, -2.0, 1.0), (3000, 1.5, 0.9), (7500, -2.0, 1.0)], 6.0, 0, 0.08, 0.14, 0.0, 0.0),
    "lhaha":   (130, 11000, [(250, -2.0, 1.0), (2800, 1.5, 0.9), (7500, -2.0, 1.0)], 6.0, 0, 0.08, 0.12, 0.0, 0.0),
    "lmale":   (90, 10000, [(200, -1.0, 1.0), (2500, 2.0, 0.9)], 6.0, 0, 0.08, 0.12, 0.0, 0.0),
    "lhyst":   (130, 11000, [(250, -2.0, 1.0), (3000, 1.0, 0.9), (7500, -2.0, 1.0)], 5.5, 0, 0.08, 0.16, 0.0, 0.0),
    "lcrowd":  (180, 9000, [(400, -2.0, 1.0)], 2.0, 0, 0.10, 0.18, 0.0, 0.0),
    "lthrow":  (300, 6000, [], 0.0, 0, 0.0, 0.0, 0.0, 0.0),      # handled separately (echo bus)
    "amb_ins": (2500, 7000, [], 14.0, 0, 0.0, 0.0, 0.0, 0.35),
    "amb_frog": (700, 6000, [], -19.0, 0, 0.0, 0.0, 0.0, 0.35),
    "amb_bird": (900, 6500, [], -25.0, 0, 0.0, 0.0, 0.0, 0.7),
    "amb_rust": (1200, 7000, [], -6.0, 0, 0.0, 0.0, 0.0, 0.25),
    "amb_drip": (400, 7000, [], -12.0, 0, 0.05, 0.10, 0.0, 0.4),
    "fx":      (120, 6000, [], -4.0, 0, 0.0, 0.2, 0.0, 0.0),
    "boom":    (22, 220, [], -5.0, 0, 0.0, 0.0, 0.0, 0.0),
}
LAUGH = ("lgig", "lhaha", "lmale", "lhyst", "lcrowd")
DIP_UNDER_LAUGH = ("flute", "baldub", "mallet", "oca", "pluck", "kal")


def duck_curve(times, n, depth_db, att=0.002, hold=0.02, rel=0.13):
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


def laugh_chain(y):
    """vocal chain: compression evens out the syllables, a soft de-ess, nothing that changes the voice"""
    y = D.compress(y, -24, 2.5, 0.004, 0.09, knee=8, makeup=3.0)
    hi = D.hp(y, 5500)
    lvl = D.env_follow(hi.max(axis=1) if hi.ndim == 2 else hi, 0.001, 0.04)
    g = np.minimum(1.0, D.db(-26) / np.maximum(lvl, 1e-9)) ** 0.5     # tame only the loudest sibilance
    y = y - hi * (1 - g)[:, None]
    return y


INTRO_F = ("kick", "frame", "bass", "conga", "slit", "shaker", "lshaker", "hat", "clap", "cajon")


def intro_filter(x):
    """the opening filter: drums + bass open from ~700 Hz to full range over bars 1-4 (the hook stays clear)"""
    e = int(C.bt(4) * SR)
    t = np.arange(e) / SR
    u = t / (e / SR)
    fc = 700 * (19000 / 700) ** (u ** 2.2)
    y = x.copy()
    for c in range(2):
        y[:e, c] = D.tv_lp(x[:e, c], fc, 0.8)
    k = int(0.03 * SR)
    w = np.linspace(0, 1, k)[:, None]
    y[e - k:e] = y[e - k:e] * (1 - w) + x[e - k:e] * w
    return y



def mix(T, kicks):
    n = len(next(iter(T.values())))
    bus = np.zeros((n, 2)); room = np.zeros((n, 2)); plate = np.zeros((n, 2)); dly = np.zeros((n, 2))
    hall = np.zeros((n, 2))
    stems = {}
    lmask = duck_curve(C.LAUGH_HITS, n, -2.0, att=0.01, hold=0.18, rel=0.2)
    bmask = duck_curve(C.LAUGH_HITS, n, -2.5, att=0.008, hold=0.1, rel=0.15)
    for name, x in T.items():
        if name in MUTE or (SOLO and name not in SOLO) or name == "lthrow" or not np.any(x):
            continue
        hp, lp, eqs, gdb, kd, r_s, p_s, d_s, h_s = CH[name]
        y = x
        if hp:
            y = D.hp(D.hp(y, hp, 0.6), hp, 0.9) if name not in ("kick", "sub", "boom", "bass") else D.hp(y, hp)
        if lp:
            y = D.lp(y, lp)
        for f, g, q in eqs:
            y = D.peq(y, f, g, q)
        if name in LAUGH:
            y = laugh_chain(y)
        if name in INTRO_F:
            y = intro_filter(y)
        y = y * D.db(gdb)
        if kd:
            y = y * duck_curve(kicks, n, kd)[:, None]
        if name in ("flute", "oca", "pluck"):     # a faint early reflection on the other side: width, centre kept
            d = int((13 if name == "flute" else 17) * SR / 1000)
            mm = y.mean(axis=1)
            dm = np.concatenate([np.zeros(d), mm])[:len(mm)]
            y = y * 0.94
            y[:, 0 if name == "oca" else 1] += 0.2 * dm
        if name in ("bass", "sub"):              # the bass steps aside for each laugh syllable
            y = y * bmask[:, None]
        if name in DIP_UNDER_LAUGH:
            y = y * lmask[:, None]
        stems[name] = y
        bus += y; room += y * r_s; plate += y * p_s; dly += y * d_s; hall += y * h_s
    ir_room = D.make_ir(0.5, 0.006, 7000, 200, size=0.5, seed=5)
    ir_plate = D.make_ir(1.4, 0.018, 7000, 250, size=0.9, seed=9, diffusion_ms=6)
    ir_hall = D.make_ir(3.2, 0.03, 4500, 300, size=1.6, seed=13)
    bus += D.hp(D.convolve_st(room, ir_room), 180) * 0.5
    pw = D.hp(D.convolve_st(plate, ir_plate), 260) * 0.5
    pw *= duck_curve(kicks, n, -3)[:, None]
    bus += pw
    bus += D.hp(D.convolve_st(hall, ir_hall), 400) * 0.6
    dl = D.delay(dly, 3 * C.S16, fb=0.3, mix=1.0, lpf=3800, hpf=380, n_rep=5) - D.to_st(dly)
    bus += dl * 0.45
    # the laugh echo bus: dotted-8th ping-pong (pre-filtered, dark) into a long hall
    if "lthrow" in T and "lthrow" not in MUTE and (not SOLO or "lthrow" in SOLO):
        th = laugh_chain(D.lp(D.hp(T["lthrow"], 300), 6000))
        e = D.delay(th, 3 * C.S16, fb=0.42, mix=1.0, lpf=4200, hpf=450, n_rep=7) - D.to_st(th)
        e = e + D.hp(D.convolve_st(th + e * 0.5, ir_hall), 350) * 0.7
        e *= duck_curve(kicks, n, -4)[:, None]
        stems["lthrow"] = e * 0.55
        bus += e * 0.55
    return bus, stems


SECTION_DB = {"intro_hook": -1.5, "groove": 0.0, "laugh_hook": 0.2, "laugh_drive": 0.4, "night": -1.5,
              "finale": 1.4, "laugh_break": 1.4, "last_call": 1.7}


def automate(x, sections):
    g = np.zeros(len(x))
    for bar, name, _ in sections:
        g[int(C.bt(bar) * SR):] = SECTION_DB.get(name, 0.0)
    g = uniform_filter1d(g, int(0.08 * SR))
    return x * D.db(g)[:, None]


def master(x):
    x = R1.master_eq(x)
    x = R1.mono_bass(x)
    x = D.compress(x, -16, 1.6, 0.02, 0.18, knee=8)
    gain = 0.0
    for _ in range(14):
        y, g = R1.limiter(R1.soft_sat(x * D.db(gain)), ceil_db=CEIL)
        lu = D.lufs(y)
        gain += TARGET - lu
        if abs(TARGET - lu) < 0.03:
            break
    grdb = D.todb(g)
    print(f"  limiter: max GR {grdb.min():.2f} dB, >1 dB for {np.mean(grdb < -1) * 100:.2f}% of samples")
    tp = D.true_peak_db(y)
    if tp > CEIL - 0.02:
        y = y * D.db(CEIL - 0.05 - tp)
    return y, float(grdb.min())


def finish(y):
    nn = int(C.TOTAL * SR)
    y = y[:nn].copy()
    Rr = int(0.9 * SR)
    y[-Rr:] *= (np.cos(np.linspace(0, np.pi / 2, Rr)) ** 2)[:, None]
    a = int(0.001 * SR)
    y[:a] *= np.linspace(0, 1, a)[:, None]
    return y


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(C.HERE, "..")
    name = os.environ.get("V2_NAME", "KURU_JUNGLE_DANCE_V3")
    cache = os.path.join(C.CACHE, f"{name}_tracks.npz")
    if os.environ.get("V2_REUSE") and os.path.exists(cache):
        print("reusing composed tracks ...")
        z = np.load(cache, allow_pickle=True)
        T = {k[2:]: z[k].astype(np.float64) for k in z.files if k.startswith("T_")}
        meta = z["meta"].item()
        sections, events, kicks = meta["sections"], meta["events"], meta["kicks"]
        C.LAUGH_HITS[:] = meta["laughs"]
    else:
        print("composing ...")
        T, sections, events, kicks = G.build()
        np.savez(cache, **{"T_" + k: v.astype(np.float32) for k, v in T.items()},
                 meta=np.array(dict(sections=sections, events=events, kicks=kicks, laughs=list(C.LAUGH_HITS)), dtype=object))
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
    if os.environ.get("V2_STEMS"):
        sd = os.path.join(os.environ.get("V2_STEMDIR", out), "stems"); os.makedirs(sd, exist_ok=True)
        for k, v in stems.items():
            sf.write(os.path.join(sd, k + ".wav"), v[:len(y)].astype(np.float32), SR, subtype="PCM_24")
    if not os.environ.get("V2_NOSYNC"):
        import sync_v2
        sync_v2.write(out, name, sections, events, kicks, lu, tp)
    print("wrote", wav)


if __name__ == "__main__":
    main()
