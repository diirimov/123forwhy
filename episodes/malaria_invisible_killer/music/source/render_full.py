"""python3 render_full.py : the full 60.000 s song from v2_full.py with exactly the mix of the approved preview.
0-15 s are the APPROVED recordings themselves (sample-identical up to 14.985 s), joined by a 15 ms crossfade.
 ../full/MALARIA_V2_FULL_60S.wav, MALARIA_V2_FULL_INSTRUMENTAL.wav, stems/, cues/"""
import json, csv, os, shutil, sys
import numpy as np, soundfile as sf
import engine as E, render as R, v2_full as F
from engine import SR, lufs
OUT = os.path.join(R.H, "../full"); TMP = OUT + "/_tmp"; PRE = 15 * SR
os.makedirs(TMP, exist_ok=True)
R.MODS["full"] = "v2_full"; R.OUT = TMP
F.P.GAINS.update(F.GAINS)
R.go("full")
n = 60 * SR; X = int(.015 * SR); w = np.linspace(0, 1, X)[:, None]
def join(new, old):
    y = new[:n].copy(); a = PRE - X
    d = new[a - SR:a] - old[a - SR:a]; print("   re-render against the approved file in its last second: %.1f dB" % (20 * np.log10(np.sqrt(np.mean(d ** 2)) / np.sqrt(np.mean(old[a - SR:a] ** 2)) + 1e-12)))
    y[a:PRE] = old[a:PRE] * (1 - w) + new[a:PRE] * w; y[:a] = old[:a]; return y
def tail(y): y[-96:] *= np.linspace(1, 0, 96)[:, None]; return y
full = tail(join(sf.read(f"{TMP}/continuous/{F.NAME}_CONTINUOUS.wav")[0], sf.read(R.H + "/../MALARIA_V2_BLOOD_PARASITE.wav")[0]))
# the instrumental: the same master without the voice
inst = sf.read(f"{TMP}/continuous/{F.NAME}_INSTRUMENTAL.wav")[0]
inst = tail(join(inst, sf.read(R.H + "/../music_only/MALARIA_V2_BLOOD_PARASITE_MUSIC_ONLY.wav")[0]))
sf.write(f"{OUT}/MALARIA_V2_FULL_60S.wav", full, SR, subtype="PCM_24"); sf.write(f"{OUT}/MALARIA_V2_FULL_INSTRUMENTAL.wav", inst, SR, subtype="PCM_24")
for d in ("stems", "cues"):
    if os.path.isdir(f"{OUT}/{d}"): shutil.rmtree(f"{OUT}/{d}")
shutil.move(f"{TMP}/stems/{F.NAME}", f"{OUT}/stems"); shutil.move(f"{TMP}/cues", f"{OUT}/cues"); shutil.rmtree(TMP)
a = sf.read(f"{OUT}/MALARIA_V2_FULL_60S.wav", dtype="int32")[0]; b = sf.read(R.H + "/../MALARIA_V2_BLOOD_PARASITE.wav", dtype="int32")[0]
print("sample-identical to the approved preview up to %.4f s:" % ((PRE - X) / SR), bool(np.array_equal(a[:PRE - X], b[:PRE - X])), len(a) / SR)
bar = 4 * 60 / 136
for nm, p, q in (("opening+drop", 2, 8.5), ("development", 8.5, 16), ("bursting", 16, 23), ("fever", 23, 28), ("return", 28, 33)): print("   %-13s %5.2f-%5.2f s  %.1f LUFS" % (nm, p * bar, q * bar, lufs(inst[int(p * bar * SR):int(q * bar * SR)])))
print("   whole %.1f LUFS, true peak %.2f dBTP" % (lufs(full), E.true_peak(full)))
