"""python3 render_full.py [--stems DIR] : the whole song -> ../THE_FIRST_FAVELA_FULL.wav (with the narrator), ../THE_FIRST_FAVELA_FULL_MUSIC_ONLY.wav, ../THE_FIRST_FAVELA_FULL_BEATS.json
The approved 15 seconds are not re-made: samples 0 to 720000 of the result ARE the approved file. What follows continues the same piece from its own score:
 1. the approved score (song_b.py) is run once more as it was, and the gain of every bus of its mix is written down
 2. the long score is mixed with exactly these gains, the same effects, the same master (its loudness is read on the first 15 s only) and the same narrator, so its own first 15 s come out the same; the largest difference is printed
 3. the approved file is laid over the first 15 s and the join is measured"""
import os, sys, json, time, multiprocessing as mp, importlib
import numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H); os.environ.setdefault("CENSUS_TMP", "/tmp/census")
import samp, lep, render, narrate
from studio import SR, db, verb, pingpong, floor_
from lep import pump
OUT = H + "/.."; OK = H + "/../../demos_abc/THE_FIRST_FAVELA_B_WITH_NARRATOR.wav"; CUT = 15 * SR; _K = {}
_level = lep.level


def job(b):
    """one bus through its effects; the gains of the loudness trims are recorded, or (for the long song) taken from the approved mix"""
    D, T, FX, G = _K["D"], _K["T"], _K["FX"], _K["G"]; lep._J.update(D=D, T=T, FX=FX); L = list(G.get(b, [])); rec = []
    def lv(x, target):
        import pyloudnorm as pyln
        if L: g = L.pop(0)
        else: l = pyln.Meter(SR).integrated_loudness(x); g = db(target - l) if np.isfinite(l) else 1.
        rec.append(float(g)); return x * g
    lep.level = lv; y = lep._busjob(b); lep.level = _level; return y, rec


def desk(D, T, FX, G):
    n = D.n; names = [b for b in D.bus if np.abs(D.bus[b]).max() > 0]; _K.update(D=D, T=T, FX=FX, G=G); job(names[0]); pm = lambda d, h=.03, r=.15: pump(n, D.kicks, d, h, r, 1.35)[:, None]; out = {}; rm = np.zeros((n, 2)); pl = np.zeros((n, 2))
    with mp.get_context("fork").Pool(4) as p: R = dict(zip(names, p.map(job, names, 1)))
    for b in names:
        f = FX.get(b, {}); y = R[b][0]
        if f.get("pump"): y = y * pm(f["pump"], f.get("hold", .03), f.get("rel", .15))
        if f.get("room"): rm += y * f["room"]
        if f.get("plate"): pl += y * f["plate"]
        out[b] = y
    out["space"] = verb(rm, .42, .004, 1.1, 5, .30) + verb(pl, D.t60, .016, .9, 9, None, 320, 8500) * pm(.45); return out, {b: R[b][1] for b in names}


def main(stems=None):
    t0 = time.time(); import song_b as B, song_full as F
    samp.reset(); D0 = B.song(); _, G = desk(D0, B.T, B.FX, {}); samp.reset(); D = F.song(); D.kicks = sorted(set(k for k in D.kicks if k < D.t(F.N0) - .02 or True)); P, _ = desk(D, F.T, F.FX, G)
    y, info = render.master(sum(P.values()), B.LUFS, B.CEIL, B.TONE); N = int(round(D.t(F.END) * SR)); N = int(np.ceil(N / 800)) * 800                                # a whole number of film frames
    y = y[:N].copy(); y[:24] *= np.linspace(0, 1, 24)[:, None]; k = int(.05 * SR); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2; r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); m = OUT + "/THE_FIRST_FAVELA_FULL_MUSIC_ONLY.wav"; sf.write(m, y, SR, subtype="PCM_24")
    f = OUT + "/THE_FIRST_FAVELA_FULL.wav"; narrate.mix("b", m, f); z, _ = sf.read(f, dtype="int32"); a, _ = sf.read(OK, dtype="int32"); d = np.abs(z[:CUT].astype(np.int64) - a) / 2 ** 31; print("the long song's own first 15 s against the approved file: largest difference %.2e (%.0f dB), at %.3f s" % (d.max(), 20 * np.log10(d.max() + 1e-12), d.max(1).argmax() / SR)); print("in the last 50 ms before the join: %.2e" % d[-2400:].max())
    z[:CUT] = a; sf.write(f, z, SR, subtype="PCM_24"); c, _ = sf.read(f, dtype="int32"); assert (c[:CUT] == a).all(); print("samples 0 to 720000 are the approved file, bit for bit; length %.4f s = %d film frames" % (len(c) / SR, len(c) // 800))
    json.dump(dict(file="THE_FIRST_FAVELA_FULL.wav", bpm=130, seconds_per_bar=round(4 * D.beat, 5), bar0=round(D.t(0), 5), length=len(c) / SR, sections=[dict(name=n, bars=[a_, z_], t0=round(D.t(a_), 4), t1=round(D.t(z_), 4)) for a_, z_, n in F.CHECK], marks=sorted(D.marks, key=lambda q: q["t"]), events={k_: sorted(v, key=lambda q: q["t"]) for k_, v in D.log.items()}), open(OUT + "/THE_FIRST_FAVELA_FULL_BEATS.json", "w"))
    if stems: os.makedirs(stems, exist_ok=True); [sf.write(f"{stems}/{b}.wav", v[:N], SR, subtype="FLOAT") for b, v in P.items()]
    print(info, "%.0f s" % (time.time() - t0))


if __name__ == "__main__": main(sys.argv[sys.argv.index("--stems") + 1] if "--stems" in sys.argv else None)
