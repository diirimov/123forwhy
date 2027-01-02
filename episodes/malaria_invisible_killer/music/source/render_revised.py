"""python3 render_revised.py : the revised 60.000 s song from v2_revised.py with exactly the mix of the approved preview.
0-15 s are the APPROVED recordings themselves (sample-identical up to 14.985 s), joined by a 15 ms crossfade.
 ../full_v2/MALARIA_SOUNDTRACK_REVISED_V2.wav, ..._INSTRUMENTAL.wav, stems/, cues/. ../full (V1) is not touched."""
import json, csv, os, shutil, sys
import numpy as np, soundfile as sf
import engine as E, render as R, v2_revised as F
from engine import SR, lufs
OUT = os.path.join(R.H, "../full_v2"); TMP = OUT + "/_tmp"; PRE = 15 * SR
os.makedirs(TMP, exist_ok=True)
R.MODS["full"] = "v2_revised"; R.OUT = TMP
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
sf.write(f"{OUT}/MALARIA_SOUNDTRACK_REVISED_V2.wav", full, SR, subtype="PCM_24"); sf.write(f"{OUT}/MALARIA_SOUNDTRACK_REVISED_V2_INSTRUMENTAL.wav", inst, SR, subtype="PCM_24")
for d in ("stems", "cues"):
    if os.path.isdir(f"{OUT}/{d}"): shutil.rmtree(f"{OUT}/{d}")
shutil.move(f"{TMP}/stems/{F.NAME}", f"{OUT}/stems"); shutil.move(f"{TMP}/cues", f"{OUT}/cues"); shutil.rmtree(TMP)
a = sf.read(f"{OUT}/MALARIA_SOUNDTRACK_REVISED_V2.wav", dtype="int32")[0]; b = sf.read(R.H + "/../MALARIA_V2_BLOOD_PARASITE.wav", dtype="int32")[0]
print("sample-identical to the approved preview up to %.4f s:" % ((PRE - X) / SR), bool(np.array_equal(a[:PRE - X], b[:PRE - X])), len(a) / SR)
bar = 4 * 60 / 136
for nm, p, q in (("opening+drop", 2, 8.5), ("theme B", 8.5, 16), ("build", 16, 17), ("second drop", 17, 26), ("both themes", 26, 31), ("last hook", 31, 33.7)): print("   %-13s %5.2f-%5.2f s  %.1f LUFS" % (nm, p * bar, q * bar, lufs(inst[int(p * bar * SR):int(q * bar * SR)])))
print("   whole %.1f LUFS, true peak %.2f dBTP" % (lufs(full), E.true_peak(full)))
