"""
Lab QA for the V3 sketches: renders a variant in-process and reports
  * stem loudness (LUFS) and the lead's share of the 1-4 kHz band (can the hook be heard on a phone?)
  * the first-3-seconds ladder: which stems are sounding in each 0.25 s window
  * 16th-grid energy profile (sub / mids / air) over bars 3-6
  * grit (non-tonal 1.5-10 kHz residual) median / worst
  * octave-band balance against Kuru V2/V3 and Tetanus
usage: python3 lab_qa.py A A1_snap [A2_pedal ...]
"""
import sys

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy import signal

import render_v3 as R
import v3_core as S
from engine import SR
import grit_check as G

REF = {"KURU V2": "/tmp/claude-0/s/500246967300/scratchpad/KURU_V2.wav",
       "KURU V3": "/home/user/123forwhy/archive/episodes/kuru_laughing_death/kuru/KURU_JUNGLE_DANCE_V3.wav",
       "TETANUS": "/tmp/claude-0/s/500246967300/scratchpad/TETANUS_FINAL.wav"}
BANDS = [(30, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000),
         (8000, 14000)]
meter = pyln.Meter(SR)


def bp(x, lo, hi):
    return signal.sosfiltfilt(signal.butter(4, [lo, hi], "band", fs=SR, output="sos"), x)


def bands(x, t0=0, t1=None):
    x = x.mean(1) if x.ndim > 1 else x
    x = x[int(t0 * SR): int(t1 * SR) if t1 else None]
    tot = 10 * np.log10(np.mean(x ** 2) + 1e-14)
    return [10 * np.log10(np.mean(bp(x, a, b) ** 2) + 1e-14) - tot for a, b in BANDS]


_refb = {}


def refbands():
    if not _refb:
        for k, p in REF.items():
            x, sr = sf.read(p)
            _refb[k] = bands(x, 3, 30)
    return _refb


def stem_lufs(x):
    try:
        v = meter.integrated_loudness(x)
        return v if np.isfinite(v) else -99
    except Exception:
        return -99


def run(concept, variant):
    path, rep, mst, mix = R.render(concept, variant)
    print(f"\n=== {variant}  ({S.BPM:.0f} BPM)")
    print("  stem LUFS:", "  ".join(f"{s} {stem_lufs(x):.1f}" for s, x in mst.items()))
    lead = sum(mst[s] for s in ("lead",)).mean(1)
    rest = (sum(mst.values()) - sum(mst[s] for s in ("lead",))).mean(1)
    lb, rb = bp(lead, 1000, 4000), bp(rest, 1000, 4000)
    t0 = int(S.BAR * SR); t1 = int(6 * S.BAR * SR)
    share = 10 * np.log10(np.mean(lb[t0:t1] ** 2) / (np.mean(rb[t0:t1] ** 2) + 1e-14))
    share_lo = 10 * np.log10(np.mean(bp(lead, 300, 1000)[t0:t1] ** 2) / (np.mean(bp(rest, 300, 1000)[t0:t1] ** 2) + 1e-14))
    print(f"  lead vs rest: 1-4 kHz {share:+.1f} dB, 300-1000 Hz {share_lo:+.1f} dB")
    # ladder
    win = 0.25
    print("  ladder (dBFS RMS per 0.25 s, stems):")
    print("     t   " + " ".join(f"{s[:6]:>6s}" for s in mst))
    for k in range(14):
        a, b = int(k * win * SR), int((k + 1) * win * SR)
        row = [20 * np.log10(np.sqrt(np.mean(x[a:b] ** 2)) + 1e-9) for x in mst.values()]
        print(f"   {k * win:4.2f} " + " ".join(f"{v:6.0f}" for v in row))
    # grid profile bars 3-6
    x = mix.mean(1)
    prof = {}
    for nm_, lo, hi in (("sub", 40, 110), ("mid", 400, 2000), ("air", 6000, 14000)):
        y = bp(x, lo, hi)
        acc = np.zeros(16)
        for bar in range(2, 6):
            for s in range(16):
                a = int(S.ts(S.at(bar, s)) * SR); b = int(S.ts(S.at(bar, s + 1)) * SR)
                acc[s] += np.mean(y[a:b] ** 2)
        acc = np.sqrt(acc); acc /= acc.max()
        prof[nm_] = acc
        print(f"  {nm_:4s}", " ".join(f"{v:4.2f}" for v in acc))
    r = G.windows(mix.mean(1), SR)
    print(f"  grit median {np.median(r):.1f} dB, worst {r.max():.1f} dB @ {int(r.argmax())} s")
    b = bands(mix, S.BAR, 6 * S.BAR)
    rb = refbands()
    avg = np.mean([v for v in rb.values()], axis=0)
    print("  bands vs refs avg:", " ".join(f"{v - a:+.1f}" for v, a in zip(b, avg)))
    return path


if __name__ == "__main__":
    c = sys.argv[1]
    for v in sys.argv[2:]:
        p = run(c, v)
