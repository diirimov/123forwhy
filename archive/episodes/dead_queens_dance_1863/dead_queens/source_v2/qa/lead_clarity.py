"""QA: lead (valiha stem) vs everything else in the 500 Hz - 4 kHz band, per section (dB). > +3 dB = clearly on top."""
import os, sys, glob, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import common as C, dsp as D
SR = 48000
d = sys.argv[1]
st = {os.path.basename(p)[4:-4]: sf.read(p)[0].mean(1) for p in sorted(glob.glob(d + "/stems/*.wav"))}
lead = st["06_valiha_lead"]; rest = sum(v for k, v in st.items() if k != "06_valiha_lead")
def band(x): return D.lp(D.hp(x, 500), 4000)
L, R = band(lead), band(rest)
for b0, b1, nm in [(0, 2, "intro"), (2, 4, "rise"), (4, 12, "drop1"), (12, 19, "spirit"), (19, 27, "drop2"), (27, 35, "frenzy"), (35, 38, "end")]:
    i0, i1 = int(C.bt(b0) * SR), int(C.bt(b1) * SR)
    e = lambda x: 10 * np.log10(np.mean(x[i0:i1] ** 2) + 1e-20)
    print(f"{nm:7s} lead-vs-rest (0.5-4k): {e(L) - e(R):+5.1f} dB")
