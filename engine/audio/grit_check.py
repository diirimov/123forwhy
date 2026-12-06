#!/usr/bin/env python3
"""Grit check — the house test for the "grinding" the user rejected on Vampire Epidemic V2 (CLAUDE.md §9).

grit = STFT energy at 1.5-10 kHz that is neither a sustained partial (horizontal median) nor a clean transient
(vertical median), i.e. rosin scrape, inharmonic metal haze, gravel/anvil scrape. Reported relative to the whole
spectrum in 1 s windows; we gate on the MEDIAN window and report the WORST second.

Calibration on the archived Vampire masters (this exact code, mastered stereo files):
    VAMPIRE_EPIDEMIC_V2.wav          (rejected, "grinding")   median -17.2 dB, worst -12.3 dB   -> FAIL
    VAMPIRE_EPIDEMIC_CLEAN_MASTER.wav (approved, de-gritted)  median -23.1 dB, worst -16.9 dB   -> PASS
    VAMPIRE_EPIDEMIC_V1_CLEAN.wav    (film track)             median -22.5 dB, worst -17.4 dB   -> PASS
(The Vampire README's -15.7 -> -21.3 dB figures were measured on the pre-master stem sum; this mixdown variant
reads ~1.5 dB lower.)

IMPORTANT — it is a WARNING, not a pass/fail gate. Measured on every approved master (2026-12-06):
    Dancing Plague ext -28.0/-17.6  Danse Macabre -26.6/-22.0  Yellow Fever -25.8/-20.6  Dead Queen V2 -25.5/-18.2
    Pied Piper new    -25.4/-19.3  Medicine V3   -24.8/-19.5  English Sweat -24.3/-17.6  Vampire clean -23.1/-16.9
    Vampire V1 clean  -22.5/-17.4  Kuru V3       -22.5/-12.8* Forgotten Gods V4 -20.2/-18.9 Xmas -19.8/-15.2
    Brazen Bull V3    -19.2/-17.3  Diseases      -18.2/-8.4   Possessed Nuns -18.0/-14.2  Weirdest Jobs V2 -17.2/-13.7
    (* Kuru's worst second is the user-supplied laughter.)  Bells, organ and cymbal-heavy tracks read high without
    sounding gritty, so a WARN means: solo the layers with --stems, find the scraping source, and LISTEN-proxy it
    (spectrogram), the way Vampire was diagnosed. A new track should sit with the clean group (<= -22 dB median).
Exit code is 0 unless --strict is given (then WARN -> 1).

  python3 grit_check.py [--strict] MIX.wav [MORE.wav ...]  # measure one or more mixes
  python3 grit_check.py --stems STEMS_DIR               # rank stems/layers (*.wav / *.npy) by their share of the grit
"""
import sys, os, glob, numpy as np, soundfile as sf
from scipy.signal import stft
from scipy.ndimage import median_filter
MED_MAX, WORST_MAX = -20.5, -14.0

def _spec(x, SR):
    f, t, Z = stft(x, SR, nperseg=2048, noverlap=1536); return f, np.abs(Z)

def grit_map(x, SR):
    f, M = _spec(x, SR); band = (f >= 1500) & (f <= 10000); Mb = M[band]
    H = median_filter(Mb, size=(1, 17)); P = median_filter(Mb, size=(17, 1))
    return f, M, np.maximum(Mb - np.maximum(H, P), 0) ** 2

def windows(x, SR):
    f, M, G = grit_map(x, SR); w = int(round(SR / 512)); nw = max(1, G.shape[1] // w); E = M ** 2
    r = np.array([10 * np.log10(G[:, i*w:(i+1)*w].sum() / (E[:, i*w:(i+1)*w].sum() + 1e-12) + 1e-12) for i in range(nw)])
    return r

def load(p):
    if p.endswith('.npy'): x = np.load(p); return (x.mean(1) if x.ndim > 1 else x), 48000
    x, SR = sf.read(p, always_2d=True); return x.mean(1), SR

def main(a):
    if not a: print(__doc__); return 2
    if a[0] == '--stems':
        files = sorted(glob.glob(os.path.join(a[1], '*.wav')) + glob.glob(os.path.join(a[1], '*.npy')))
        tr = {os.path.basename(p).rsplit('.', 1)[0]: load(p) for p in files}; SR = next(iter(tr.values()))[1]
        n = min(len(x) for x, _ in tr.values()); full = sum(x[:n] for x, _ in tr.values())
        _, _, Gf = grit_map(full, SR); tot = Gf.sum()
        rows = sorted(((k, 10 * np.log10(grit_map(x[:n], SR)[2].sum() / tot + 1e-12)) for k, (x, _) in tr.items()), key=lambda r: -r[1])
        print(f"{'layer':28s} share of mix grit (dB; 0 = all of it)"); [print(f"{k:28s} {v:7.1f}") for k, v in rows]
        return 0
    strict = '--strict' in a; a = [x for x in a if x != '--strict']; bad = 0
    for p in a:
        x, SR = load(p); r = windows(x, SR); med, worst = float(np.median(r)), float(r.max())
        ok = med <= MED_MAX and worst <= WORST_MAX; bad += not ok
        print(f"{'ok  ' if ok else 'WARN'}  grit median {med:6.1f} dB  worst {worst:6.1f} dB @ {int(r.argmax())} s  {os.path.basename(p)}")
    return 1 if (bad and strict) else 0

if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
