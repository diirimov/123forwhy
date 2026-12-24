"""python3 ablate.py v1 [start seconds ...] [bus ...]: turns every fader up and down by 3 dB and asks the listener model (ears.py) whether the mix moves towards 'makes you dance' or towards 'background music'.
A direction finder, not proof. Needs render.py --stems --tmp."""
import sys, os, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
TMP = os.environ.get("SCURVY_TMP", "/tmp/scurvy")
if __name__ == "__main__":
    import ears
    F = importlib.import_module("song_" + sys.argv[1]); d = f"{TMP}/stems/{F.NAME}"; W = [float(x) for x in sys.argv[2:] if x[0].isdigit()] or [4.4, 46.]; ONLY = [x for x in sys.argv[2:] if not x[0].isdigit()]; T = {**ears.TEXT, "rave": "medieval rave, lute and bagpipes over a pounding techno beat", "folk": "energetic medieval folk dance music"}; E = ears.text(list(T.values())); K = list(T); sr16 = lambda x: resample_poly(x, 1, 3)
    st = {f[:-4]: [sr16(sf.read(f"{d}/{f}", start=int(w * 48000), frames=15 * 48000)[0].mean(1)) for w in W] for f in sorted(os.listdir(d))}
    def sc(g): r = np.mean([E @ ears.music((lambda y: (y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * .12).astype(np.float32))(sum(st[k][i] * 10 ** (g.get(k, 0) / 20) for k in st))) for i in range(len(W))], 0); c = dict(zip(K, r)); return 100 * (np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]])), 100 * (c["rave"] + c["folk"]) / 2
    b0 = sc({}); o = []
    for k in (ONLY or st): u, n = sc({k: 3}), sc({k: -3}); o.append((u[0] - n[0], k, u[0] - b0[0], n[0] - b0[0], u[1] - n[1]))
    print(f"{sys.argv[1]} base dance {b0[0]:+.1f} medieval {b0[1]:.1f} | up minus down, sorted: " + "  ".join(f"{k} {a:+.1f} (u{u:+.1f} d{n:+.1f} m{m:+.1f})" for a, k, u, n, m in sorted(o, reverse=True)))
