"""
THE ENGLISH SWEAT -- FULL-LENGTH RELEASE: mix, master, exports.

    python3 render_full.py <outdir> [--stems] [--lufs -10.0]

Reuses the approved soundtrack's mixer (../../source/render.py: per-track chains, room / plate /
church-hall sends, kick sidechain) and adds a release master: no loop wrap, a natural ring-out,
a gentle soft-clip stage in front of a 4x oversampled true-peak limiter, and loudness chosen for
a dance release rather than for a video soundtrack.
"""
import os, sys, json, time
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
import song_full as SF          # patches song.py's length / time / key helpers first
import dsp as D
from dsp import SR
import song as SG
import render as R              # the approved soundtrack's mixer

TITLE = "The English Sweat (Full Version)"
OUT_WAV = "THE_ENGLISH_SWEAT_FULL_VERSION_MASTER_24BIT_48K.wav"
CEIL_DBTP = -1.2
TARGET_LUFS = float(sys.argv[sys.argv.index("--lufs") + 1]) if "--lufs" in sys.argv else -10.5

# the two new lines: solo fiddle (Galliard) and the high fiddle descant
R.MIX["fidlead"] = dict(g=0.0, hp=200, lp=10000, eq=[(1000, -1.5, 1.2), (2800, 1.5, 1.0)], comp=(-24, 2.5, 0.006, 0.12),
                        room=0.10, plate=0.20, hall=0.08, dly=0.05)
R.MIX["descant"] = dict(g=-4.5, hp=400, lp=9500, eq=[(1200, -1.5, 1.0), (3200, -1.0, 1.2)], comp=(-24, 2.2, 0.008, 0.15),
                        plate=0.22, hall=0.18, duck=-1, haas=9)
R.NO_GAP |= {"fidlead", "descant"}
# release-mix refinements: the wine-glass whine, the 16th "sweat" hiss and the rattles sit further back
R.MIX["glass"]["g"] = -15.0
R.MIX["sizzle"]["g"] = -15.5
R.MIX["rattle"]["g"] = -8.0
R.MIX["fidlead"]["g"] = -2.0


def master_eq(x):
    """release EQ: a little less 30-40 Hz rumble, more 80-110 Hz punch (audible on small speakers), a touch of air"""
    x = D.hp(x, 26)
    x = D.peq(x, 34, -1.0, 1.0)
    x = D.peq(x, 52, 0.6, 0.9)
    x = D.peq(x, 95, 1.0, 1.0)
    x = D.peq(x, 320, -1.5, 0.8)
    x = D.peq(x, 3200, 1.0, 0.7)
    x = D.hs(x, 11000, 1.8)
    return x
R.STEMS["lead"] += ["fidlead", "descant"]

# section loudness shape (before the master); the break and the Galliard A breathe, the last minute pushes
SECTION_GAIN = {"hook": 0.0, "groove": -0.3, "fever": -0.2, "development": 0.0, "galliard_a": -0.5,
                "galliard_b": 0.0, "hypnotic": -0.6, "peak": 0.5, "street_break": -0.4, "final_fever": 0.6,
                "lament_reprise": 0.3, "coda": 0.7}


def automate(x):
    g = np.zeros(len(x))
    for s in SF.SECTIONS:
        g[int(s["bar"] * SG.BAR * SR):] = SECTION_GAIN.get(s["name"], 0.0)
    # the break's first two bars (no kick) sit lower, then climb back
    a, b = int(50 * SG.BAR * SR), int(52 * SG.BAR * SR)
    g[a:b] -= 1.0
    g = uniform_filter1d(g, int(0.25 * SR))
    return x * D.db(g)[:, None]


def end_fade(x):
    """the final chord rings out naturally; only the last 1.5 s fades to digital silence"""
    n = len(x)
    f = int(1.5 * SR)
    env = np.ones(n)
    env[n - f:] = np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    return x * env[:, None]


def soft_clip(x, thr=0.9, os=4):
    """shave ~1 dB off the sharpest kick/clap transients before the limiter (oversampled, so no aliasing)"""
    up = signal.resample_poly(x, os, 1, axis=0)
    a = np.abs(up)
    over = a > thr
    y = up.copy()
    y[over] = np.sign(up[over]) * (thr + (1 - thr) * np.tanh((a[over] - thr) / (1 - thr)))
    return signal.resample_poly(y, 1, os, axis=0)[:len(x)]


def master(x):
    x = master_eq(x)
    x = R.glue(x)
    gain = 0.0
    for it in range(10):
        z = x * D.db(gain)
        z = soft_clip(z)
        y, g = R.limiter(z, ceil_db=CEIL_DBTP)
        lu = D.lufs(y)
        gain += TARGET_LUFS - lu
        if abs(TARGET_LUFS - lu) < 0.02:
            break
    tp = D.true_peak_db(y)
    if tp > CEIL_DBTP:
        y *= D.db(CEIL_DBTP - tp - 0.02)
    grdb = D.todb(g)
    stats = dict(gr_max=float(-grdb.min()), gr_p99=float(-np.percentile(grdb, 1)),
                 gr_mean=float(-grdb.mean()), gr_over2=float(np.mean(grdb < -2.0)))
    return y, stats


def dither24(x):
    lsb = 1.0 / (2 ** 23)
    r = np.random.default_rng(7)
    return x + (r.random(x.shape) - r.random(x.shape)) * lsb


def main():
    outdir = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "."
    os.makedirs(outdir, exist_ok=True)
    t0 = time.time()
    T = SF.arrange()
    print(f"arrange {time.time() - t0:.1f}s  ({SG.N / SR:.2f}s buffer)")
    dry, ret = R.mix(T)
    full = automate(sum(dry.values()) + sum(ret.values()))
    # trim: end of the ring-out
    end = int((SG.LENGTH + 4.0) * SR)
    full = end_fade(full[:end])
    pre_peak = D.todb(np.abs(full).max())
    y, st = master(full)
    lu, tp = D.lufs(y), D.true_peak_db(y)
    print(f"LUFS {lu:.2f}  TP {tp:.2f} dBTP  pre-master peak {pre_peak:.1f} dBFS  limiter {st}")
    sf.write(os.path.join(outdir, OUT_WAV), dither24(y), SR, subtype="PCM_24")
    meta = dict(title=TITLE, bpm=SG.BPM, key="G minor -> A minor (bar 59)", bars=SF.NB,
                duration_seconds=round(len(y) / SR, 3), integrated_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2),
                limiter=st, sections=SF.SECTIONS, cues=sorted(SF.CUES, key=lambda c: c["time"]),
                stops=[dict(start=round(a, 3), end=round(b, 3)) for a, b in SG.GAPS],
                melody=sorted(SG.MELODY, key=lambda d: d["time"]))
    with open(os.path.join(outdir, "release_markers.json"), "w") as f:
        json.dump(meta, f, indent=1)
    if "--stems" in sys.argv:
        sd = os.path.join(outdir, "stems"); os.makedirs(sd, exist_ok=True)
        for name, names in R.STEMS.items():
            s = sum(dry[n] for n in names if n in dry)
            sf.write(os.path.join(sd, f"FULL_STEM_{name}.wav"), end_fade(automate(s)[:end]), SR, subtype="PCM_24")
        sf.write(os.path.join(sd, "FULL_STEM_reverbs.wav"), end_fade(automate(sum(ret.values()))[:end]), SR,
                 subtype="PCM_24")
    print(f"total {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
