"""Instrument lab: render each instrument on a short phrase, write WAVs + spectrograms, measure pitch and grit.
python3 lab.py OUTDIR [names...]"""
import os
import sys
import numpy as np
import soundfile as sf
import dsp as D
from dsp import SR
import egypt_inst as E

OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/lab"
os.makedirs(OUT, exist_ok=True)
WHICH = sys.argv[2:] or ["oud", "qanun", "ney", "strings", "bounce", "heavy", "elastic", "kick"]
G = D.Grid(134)

# a test phrase: E Hijaz figure
PH = [(0, 2, 64), (2, 1, 65), (3, 3, 68), (6, 2, 69), (8, 2, 71), (10, 1, 72), (11, 1, 71), (12, 4, 69),
      (16, 2, 68), (18, 2, 65), (20, 8, 64), (28, 2, 71), (30, 2, 76)]


def notes(dict_extra=None):
    out = []
    for s, l, m in PH:
        d = dict(t=G.t(0, s), dur=G.steps(l) * 0.95, m=m, v=0.85)
        if dict_extra:
            d.update(dict_extra(s, l, m))
        out.append(d)
    return out


def spec_png(x, path, fmax=8000):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from scipy.signal import stft
    f, t, Z = stft(x, SR, nperseg=2048, noverlap=1792)
    S = 20 * np.log10(np.abs(Z) + 1e-9)
    S -= S.max()
    plt.figure(figsize=(12, 4))
    plt.pcolormesh(t, f, S, vmin=-80, vmax=0, shading="auto", cmap="magma")
    plt.ylim(0, fmax)
    plt.colorbar()
    plt.title(os.path.basename(path))
    plt.tight_layout()
    plt.savefig(path, dpi=80)
    plt.close()


def pitch_report(x, exp, fmin=60, fmax=1600):
    import librosa
    y = x.astype(np.float32)
    f0, vf, _ = librosa.pyin(y, fmin=fmin, fmax=fmax, sr=SR, frame_length=4096, hop_length=256)
    tt = librosa.times_like(f0, sr=SR, hop_length=256)
    rows = []
    for (s, l, m) in exp:
        a, b = G.t(0, s) + 0.05, G.t(0, s + l) - 0.02
        sel = (tt >= a) & (tt <= b) & np.isfinite(f0)
        if sel.sum() < 2:
            rows.append((m, None))
            continue
        mm = 69 + 12 * np.log2(np.median(f0[sel]) / 440)
        rows.append((m, round((mm - m) * 100, 1)))
    return rows


def grit(x):
    import importlib.util
    spec = importlib.util.spec_from_file_location("gc", os.path.join(os.path.dirname(__file__), "grit_check.py"))
    gc = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gc)
    r = gc.windows(x, SR)
    return float(np.median(r)), float(r.max())


TOT = G.t(2, 0) + 1.0
for w in WHICH:
    if w == "oud":
        nn = notes(lambda s, l, m: dict(trem=15.0 if l >= 8 else 0, vib=16 if l >= 4 else 0,
                                        glide=0.05 if s in (2, 18) else 0.0))
        y = E.oud(nn, TOT, seed=1)
    elif w == "qanun":
        y = E.qanun(notes(lambda s, l, m: dict(trem=14 if l >= 8 else 0)), TOT, seed=1)
    elif w == "ney":
        y = E.ney(notes(lambda s, l, m: dict(m=m + 12, grace=(m + 14) if s == 12 else None)), TOT, seed=1)
    elif w == "strings":
        y = E.strings(notes(lambda s, l, m: dict(m=m + 12, art="marcato" if l < 4 else "legato")), TOT, seed=1)
        y = y.mean(axis=1)
    elif w in ("bounce", "heavy", "elastic"):
        bn = []
        for b in range(2):
            for k in range(8):
                m = [40, 40, 41, 40, 40, 43, 41, 40][k] + (12 if k % 4 == 3 else 0)
                bn.append(dict(t=G.t(b, 2 + 4 * (k // 2) + 0 * k) if False else G.t(b, 2 * k), dur=G.steps(1.6), m=m,
                               v=1.0 if k % 2 else 0.8, glide=0.06 if (w == "elastic" and k % 3 == 1) else 0.0))
        fn = {"bounce": E.bass_bounce, "heavy": E.bass_heavy, "elastic": E.bass_elastic}[w]
        y = fn(bn, TOT, seed=1)
    elif w == "kick":
        y = np.zeros(int(TOT * SR))
        for b in range(8):
            D.add_at(y, E.kick(1.0, seed=b), int(G.t(0, 4 * b) * SR))
    else:
        continue
    if y.ndim > 1:
        y = y.mean(axis=1)
    y = y / (np.abs(y).max() + 1e-9) * 0.8
    sf.write(os.path.join(OUT, f"lab_{w}.wav"), y, SR, subtype="PCM_24")
    spec_png(y, os.path.join(OUT, f"lab_{w}.png"), fmax=6000 if w not in ("kick", "heavy", "bounce", "elastic") else 2000)
    gm, gw = grit(y)
    msg = f"{w:8s} grit median {gm:6.1f} worst {gw:6.1f}"
    if w in ("oud", "qanun", "ney", "strings"):
        off = 12 if w in ("ney", "strings") else 0
        pr = pitch_report(y, [(s, l, m + off) for s, l, m in PH])
        msg += "  pitch err (cents): " + " ".join(f"{e}" for _, e in pr)
    print(msg, flush=True)
