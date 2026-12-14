"""QA: lead (recorder stem; + shawm in the waltz) vs everything else, 0.5-4 kHz, per section."""
import numpy as np, soundfile as sf, glob, os, sys, pickle
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import score as S, engine as E
d = sys.argv[1] + '/stems_v2/'
secs = pickle.load(open("/tmp/dq_cache/dq2_tracks.pkl", "rb"))[1]
st = {os.path.basename(p)[5:-4]: sf.read(p)[0].mean(1) for p in glob.glob(d + '*.wav')}
B = lambda x: E.filt(E.filt(x, 'high', 500), 'low', 4000)
for (b0, nm, _), b1 in zip(secs, [b for b, _, _ in secs[1:]] + [36]):
    lk = ['08_lead_recorder'] + (['09_shawm'] if nm == 'waltz' else [])
    L = B(sum(st[k] for k in lk)); R = B(sum(v for k, v in st.items() if k not in lk))
    i0, i1 = int(S.tt(b0) * 48000), int(S.tt(b1) * 48000)
    e = lambda x: 10 * np.log10(np.mean(x[i0:i1] ** 2) + 1e-20)
    print(f"{nm:8s} lead vs rest 0.5-4k: {e(L) - e(R):+.1f} dB")
