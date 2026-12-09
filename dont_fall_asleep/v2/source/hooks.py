"""
The three hook candidates, side by side.

    python3 hooks.py <outdir>

Renders each candidate as 4 bars (call, answer, call, answer) on the tokpe dombra over a kick and the dauylpaz,
writes HOOK_<X>.wav, and prints the measurements used to choose between them (see README, "Choosing the hook").
"""
import os, sys
import numpy as np
import soundfile as sf
import dsp as D
from dsp import SR
import song_v2 as SG
import kz_inst as K

NAMES = {"A": "Oyan! (repeated drone strokes + early leap)", "B": "Tort ayaq (quartal leaps)",
         "C": "Agyn (bariolage run)"}
METRIC = [4, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 0]   # metric weight per 16th step


def analyse(bars):
    cells = [c for b in bars for c in SG.parse_bar(b)]
    notes = [(i, c["note"]) for i, c in enumerate(cells) if c and c["note"] is not None]
    acc = [(i, c["note"]) for i, c in enumerate(cells) if c and c["acc"] == ">" and c["note"] is not None]
    # syncopation: accents on metrically weak positions, weighted by how weak (LHL-style, 0 = none)
    sync = sum(4 - METRIC[i % 16] for i, _ in acc) / max(1, len(acc))
    acc_rh = [tuple(i % 16 for i, _ in acc if i // 16 == k) for k in range(len(bars))]
    rhythm_identity = len(set(acc_rh[0]) & set(acc_rh[1])) / max(1, len(set(acc_rh[0]) | set(acc_rh[1])))
    pitches = [m for _, m in notes]
    ints = np.abs(np.diff(pitches))
    acc_p = [m for _, m in acc]
    return dict(
        distinct_pitches=len(set(pitches)), range_semitones=int(max(pitches) - min(pitches)),
        max_leap=int(ints.max()), mean_interval=round(float(ints.mean()), 2),
        stepwise_share=round(float(np.mean(ints <= 2)), 2),
        accents=len(acc), syncopation=round(sync, 2), accent_rhythm_shared_by_both_bars=round(rhythm_identity, 2),
        accent_contour=" ".join(SG.D_NAME(m) for m in acc_p),
        chops=sum(1 for c in cells if c and c["kind"] == "chop"),
        open_drone_strokes=sum(1 for c in cells if c and c["kind"] == "open"),
    )


def render(bars, path):
    SG.reset()
    for i in range(4):
        b = bars[i % 2]
        SG.dombra_bar(i, b, SG.DOM, 1.0)
        SG.four(i, 0.8)
        SG.dau_bar(i, "signal", 0.7)
    total = 4 * SG.BAR + 1.0
    y = K.dombra(SG.DOM, total, tuning=SG.DOM_TUNING, seed=11, stroke=0.24)
    n = len(y)
    mix = y[:n] / np.abs(y).max() * 0.6
    for nm in ("kick", "dauylpaz"):
        mix += SG.T[nm].buf[:n] * 0.25
    mix /= np.abs(mix).max() / 0.8
    sf.write(path, mix, SR, subtype="PCM_24")
    # spectral centroid of the dombra alone (brightness / cut-through)
    m = y.mean(axis=1)
    f, P = np.fft.rfftfreq(len(m), 1 / SR), np.abs(np.fft.rfft(m)) ** 2
    return float((f * P).sum() / P.sum())


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(out, exist_ok=True)
    for k, bars in SG.HOOKS.items():
        a = analyse(bars)
        c = render(bars, os.path.join(out, f"HOOK_{k}.wav"))
        print(f"\n[{k}] {NAMES[k]}")
        for kk, vv in a.items():
            print(f"   {kk:36s} {vv}")
        print(f"   {'dombra spectral centroid (Hz)':36s} {c:.0f}")
