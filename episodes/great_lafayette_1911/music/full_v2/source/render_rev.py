"""python3 render_rev.py a|b [--tmp DIR] : one of the two revisions, 60.000 s. The mix is levelled on the same seconds as the approved song, so everything up to bar 12 comes out the same by itself; then the samples of the finished song are laid over it up to 25.89 s.
  ../../../LAFAYETTE_V2A|V2B_....wav (with the narrator), ../..._INSTRUMENTAL.wav, ../cues/*.json"""
import sys, os, json; os.environ.setdefault("LAF_PACK", "/nonexistent" if os.path.isdir(os.path.expanduser("~/.cache/hms/laf_cache")) else os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + "/../samples"))
import v2_rev as m, render as R
from laf import *
import soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); TOP = os.path.normpath(HERE + "/../../.."); OLD = os.path.normpath(HERE + "/../../full")
def go(ver, tmp=None):
    C = m.C; S.reset(); [v.clear() for v in m.EV.values()]; B = m.play(ver); busy = slice(int(C.drop * SR), 15 * SR); O = desk(B, C, m.spec(ver), m.KICKS, busy); dry, V, a, z, W = R.voice(C, C.n); intro = slice(0, int((C.drop - .02) * SR)); g = 1.
    for i in range(3):
        G = {k: v * (g if k.startswith("i_") else 1.) for k, v in O.items()}; P = R.make_way(G, dry, C); mus, info = master(sum(P.values()), C, m.F.LUFS, n=2 if i < 2 else 6); g *= db(R.MUSIC - M.integrated_loudness(mus[intro]))
    N = int(m.END * SR); f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; full = mus + V; full = full * limiter_gain(full, ceiling_db=-2.3)[:, None]; r = [np.random.default_rng(s).random((N, 2)) for s in (7, 8)]; d = (r[0] - r[1]) / 2 ** 23; out, top = tmp or OUT, tmp or TOP; os.makedirs(out + "/cues", exist_ok=True); nm = m.NAMES[ver]; E = int((C.t(12) - .012) * SR); X = int(.010 * SR); w = np.linspace(0, 1, X)[:, None]; res = {}
    for y, old, path in ((full, f"{TOP}/LAFAYETTE_V2_FULL_60S.wav", f"{top}/{nm}.wav"), (mus, f"{OLD}/LAFAYETTE_V2_FULL_60S_INSTRUMENTAL.wav", f"{out}/{nm}_INSTRUMENTAL.wav")):
        y = np.clip(y[:N] + d, -1, 1); ap, _ = sf.read(old); dif = 20 * np.log10(np.abs(y[:E] - ap[:E]).max() + 1e-12); y[: E - X] = ap[: E - X]; y[E - X: E] = ap[E - X: E] * (1 - w) + y[E - X: E] * w; y[-96:] *= np.linspace(1, 0, 96)[:, None]
        sf.write(path, y, SR, subtype="PCM_24"); print("%-56s rebuilt up to %.2f s against the approved song: largest difference %.1f dB" % (os.path.basename(path), E / SR, dif))
    J = json.load(open(f"{OLD}/cues/LAFAYETTE_V2_FULL_60S_BEATMAP.json")); J.update(name=nm, kicks=[round(t, 4) for t in m.KICKS], claps=[round(C.t(b, s), 4) for b in range(31) for s in (4, 12) if b < 30 or s < 12], pluck={}, **{k: {**{q: v for q, v in J[k].items() if int(q) < 12}, **m.EV[k]} for k in ("piano", "horns", "bass")}, accents=dict(drop2=round(C.t(16), 4), blows=[round(C.t(23, s), 4) for s in (0, 3, 6)], payoff=round(C.t(24), 4), blow_49=round(C.t(24, 12), 4), cymbal_51=round(C.t(26), 4), lights=[round(C.t(26, s), 4) for s in (8, 10)], double=round(C.t(27), 4), tag=round(C.t(28), 4))); json.dump(J, open(f"{out}/cues/{nm}_BEATMAP.json", "w"))
    if tmp: np.savez(f"{tmp}/{ver}.npz", gain=db(info["gain_db"]), **{"b_" + k: v[:N].astype(np.float32) for k, v in P.items()})
    L = lambda y, s: M.integrated_loudness(y[s]); print("whole %.1f LUFS | %s" % (L(full, slice(0, N)), info)); print("per 2 bars:", " ".join("%d:%.1f" % (b, L(mus, slice(int(C.t(b) * SR), int(min(C.t(b + 2), 60) * SR)))) for b in range(0, 30, 2)), flush=True); return S.USED, S.NEED
if __name__ == "__main__":
    import soundfile as sf
    a = sys.argv[1:]; go(a[0], a[a.index("--tmp") + 1] if "--tmp" in a else None)
