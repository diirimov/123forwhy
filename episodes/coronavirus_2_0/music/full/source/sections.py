"""python3 sections.py: the full song section by section: loudness, bounce between the kicks, lead over the band on a phone, dead air"""
import sys, os, json, glob, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, pyloudnorm as pyln
import song_full as m
from studio import SR, bp
T = os.environ.get("CORONA_TMP", "/tmp/corona"); y, _ = sf.read(f"{T}/{m.NAME}.wav"); t = lambda b: int((.6716 + b * 240 / 134) * SR); M = pyln.Meter(SR); e = lambda x: 10 * np.log10(np.mean(x ** 2) + 1e-12)
st = {os.path.basename(f)[:-4]: sf.read(f)[0] for f in glob.glob(f"{T}/stems/{m.NAME}/*.wav")}; L = bp(sum(st[k] for k in m.LEADS if k in st), 400, 4000); R = bp(sum(x for k, x in st.items() if k not in m.LEADS and k != "space"), 400, 4000); N = json.load(open(f"{T}/cues/{m.NAME}_BEATS.json"))["notes"]
al = [n for k in ("lead", "call", "tiny") for n in N[k]]; lo = bp(y.mean(1), 40, 250); s16 = 15 / 134
print("whole %.2f LUFS, %.3f s" % (M.integrated_loudness(y), len(y) / SR))
for k, r in m.SEC.items():
    a, b = t(r[0]), min(t(r[-1] + 1), len(y)); q = [e(L[int(n["t"] * SR):int((n["t"] + n["dur"]) * SR)]) - e(R[int(n["t"] * SR):int((n["t"] + n["dur"]) * SR)]) for n in al if a <= n["t"] * SR < b]
    on, off = [], []
    for bar in r:
        for i in range(16): w = lo[t(bar) + int(i * s16 * SR):t(bar) + int((i + 1) * s16 * SR)]; (on if i % 4 == 0 else off if i % 4 > 1 else []).append(np.sqrt(np.mean(w ** 2) + 1e-14)) if len(w) else 0
    print("%-6s bars %2d-%2d  %6.2f-%6.2f s  %6.1f LUFS  off-kick %5.1f dB  lead over band %5.1f dB (worst %5.1f)" % (k, r[0] + 1, r[-1] + 1, a / SR, b / SR, M.integrated_loudness(y[a:b]), 20 * np.log10(np.mean(off) / np.mean(on)), np.median(q) if q else 0, min(q) if q else 0))
