"""python3 look3.py a b : the new files against the approved one (../../approved). Needs render_choir.py --tmp --stems first"""
import sys, os, glob, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly
TMP = os.environ.get("SCROF_TMP", "/tmp/scrofula"); SR = 48000; M = pyln.Meter(SR); q = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-14); DROP = 10 * 60 / 134; six = 15 / 134
B = lambda m, lo, hi: sosfiltfilt(butter(4, [lo, hi], "band", fs=SR, output="sos"), m, axis=0)
A, _ = sf.read("../../approved/SCROFULA_V1_ROYAL_TOUCH_APPROVED.wav"); d = int(DROP * SR); bo, _ = sf.read(f"{TMP}/bandonly.wav"); le, _ = sf.read(f"{TMP}/leadonly.wav")
for v in sys.argv[1:]:
    C = importlib.import_module("choir_" + v); z, _ = sf.read(glob.glob(f"{TMP}/SCROFULA_ROYAL_TOUCH_{C.SUFFIX}_OPEN_VOWEL_NARRATED.wav")[0]); ch, _ = sf.read(f"{TMP}/choir_{v}.wav"); s = slice(d, 15 * SR); diff = np.abs(z[: d - int(.03 * SR)] - A[: d - int(.03 * SR)]).max()
    print(f"== V1{v.upper()}: before the drop it differs from the approved file by {20*np.log10(diff+1e-12):.0f} dB | drop {M.integrated_loudness(z[s]):.1f} LUFS (approved {M.integrated_loudness(A[s]):.1f}), whole {M.integrated_loudness(z):.1f}, TP {20*np.log10(np.abs(resample_poly(z,4,1,axis=0)).max()):.2f}, crest {20*np.log10(np.abs(z[s].mean(1)).max())-q(z[s].mean(1)):.1f} (approved {20*np.log10(np.abs(A[s].mean(1)).max())-q(A[s].mean(1)):.1f})")
    v1, rest, l1 = (B(x[s], 350, 4500).mean(1) for x in (ch, bo - le, le)); print(f"   350-4500 Hz: choir against the tune {q(v1)-q(l1):+.1f} dB, against drums, bass and chords {q(v1)-q(rest):+.1f} dB; tune against everything else {q(l1)-10*np.log10(np.mean((v1+rest)**2)+1e-14):+.1f} (approved {q(l1)-q(rest):+.1f})")
    o = lambda x: np.array([q(B(x[s].mean(1), f / 2 ** .5, min(f * 2 ** .5, 23000))) for f in (63, 125, 250, 500, 1000, 2000, 4000, 8000)]); a, b = o(z), o(A); print("   octaves 63..8k, change against the approved file:", " ".join("%+.1f" % w for w in a - b)); mo, sd = ch[s].mean(1), (ch[s][:, 0] - ch[s][:, 1]) / 2; print(f"   choir width: side against middle {q(sd)-q(mo):+.1f} dB, whole mix above 300 Hz {q(B((z[s][:,0]-z[s][:,1])/2,300,20000))-q(B(z[s].mean(1),300,20000)):+.1f} (approved {q(B((A[s][:,0]-A[s][:,1])/2,300,20000))-q(B(A[s].mean(1),300,20000)):+.1f})")
    e = np.zeros(4)
    for k in range(20): i = d + int(k * 4 * six * SR); e += [np.mean(ch[i + int(j * six * SR): i + int((j + 1) * six * SR)] ** 2) for j in range(4)]
    print("   choir inside one beat (it breathes with the kick):", " ".join("%.1f" % w for w in 10 * np.log10(e / e.max())), "| choir level bar by bar", " ".join("%.0f" % q(ch[d + int(b * 16 * six * SR): d + int((b + 1) * 16 * six * SR)]) for b in range(6)))
