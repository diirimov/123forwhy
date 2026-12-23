"""python3 render_full.py [--stems DIR] -> ../THE_DEADLY_BLUE_GLOW_MUSIC.wav (exactly 65.000 s), score_log.json. The demo's channel gains are measured on the demo itself and reused, so bars 1-8 sound as approved."""
import sys, os, json, time
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import numpy as np, soundfile as sf, importlib
HK = os.path.normpath(f"{H}/../../hooks/source"); sys.path.insert(0, HK)
import samp as S; S.PACK = os.path.normpath(f"{H}/../samples/pack")          # this track's own clips; without them the public libraries (LIB_DIR) are read
import score_full as F, glow_b as G, floor as FL
from floor import *
from studio import master
from dsp import filt
LUFS, CEIL = -12.5, -1.9
def tone(x): return filt(filt(x, "peak", 300, .7, -1.2), "highshelf", 9000, .7, .5)


def demo_gains():
    p = f"{H}/demo_gains.json"
    if not os.path.exists(p): D = G.score(); k0 = LU(D.bus["kick"][:D.N]); lg = {}; raw = {b: raw_lu(D, b) for b in D.bus}; json.dump({b: G.T.get(b, -12) - (raw[b] - k0) if b != "kick" else 0. for b in D.bus}, open(p, "w"), indent=1)
    return json.load(open(p))


def channel(D, b, c):
    n = D.n; x = D.bus[b].copy()
    if "hp" in c: x = hp(x, c["hp"])
    if "lp" in c: x = lp(x, c["lp"])
    for f, q, g in c.get("eq", ()): x = filt(x, "peak", f, q, g)
    if "air" in c: x = filt(x, "highshelf", 7500, .7, c["air"])
    if "punch" in c: x = punch(x, c["punch"])
    if "wide" in c: m = x.mean(1, keepdims=True); e = x - m; h = hp(m[:, 0], 300); e = e + c["wide"] * np.stack([np.roll(h, 431), -np.roll(h, 431)], 1) * .5; x = m + e
    if "chorus" in c: x = chorus(x, mix=c["chorus"])
    if c.get("sc"): x = x * (1 - (1 - db(-c["sc"])) * (1 - pump(n, D.kicks, 1., .02, c.get("rel", .13), 1.4)))[:, None]
    return x


def raw_lu(D, b): return LU(channel(D, b, G.MIX[b])[:D.N])


def mixfull(D, gains):
    """floor.mixdown with fixed gains"""
    n, N = D.n, D.N; MIX = {**G.MIX, **F.MIXNEW}; k0 = None; out = {}; send = {q: np.zeros((n, 2)) for q in ("room", "plate", "hall", "dly")}; kd = LU(D.bus["kick"][:N])
    for b in D.bus:
        c = MIX[b]; x = channel(D, b, c); g = gains[b] if b in gains else F.NEW[b] - (LU(x[:N]) - kd); x = x * db(g)
        for bb, b0, s0, b1, s1, a in F.RIDES:
            if bb in (b, "*"): i, j = int(D.t(b0, s0) * SR), int(D.t(b1, s1) * SR); w = np.zeros(n); w[i:j] = 1; r = int(.012 * SR); w = np.convolve(w, np.ones(r) / r, "same"); x = x * db(a * w)[:, None]
        out[b] = x
        for q in send:
            if q in c: send[q] += x * db(c[q])
    out["fx_room"] = verb(send["room"], .38, .002, 1.1, 5, .24) * db(-3); out["fx_plate"] = verb(send["plate"], 1.15, .012, 1.1, 8); out["fx_hall"] = verb(send["hall"], 2.3, .022, .9, 11); out["fx_dly"] = pingpong(send["dly"], F.DLY, .38, 4200, 380); dk = (1 - .45 * (1 - pump(n, D.kicks, 1., .02, .16, 1.4)))[:, None]
    for q in ("fx_plate", "fx_hall", "fx_dly"): out[q] = out[q] * dk
    return out


if __name__ == "__main__":
    t0 = time.time(); a = sys.argv[1:]; g = demo_gains(); D = F.score(); st = mixfull(D, g); x = sum(st.values()); y, info = master(x, D.N, LUFS, CEIL, tone); f = int(.45 * SR); y[-f:] *= (np.cos(np.linspace(0, np.pi / 2, f)) ** 2)[:, None]
    r = np.random.default_rng(7); y = y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23; assert len(y) == 65 * SR; out = a[a.index("--out") + 1] if "--out" in a else f"{H}/.."; sf.write(f"{out}/{F.NAME}_MUSIC.wav", y, SR, subtype="PCM_24")
    json.dump(dict(title=F.TITLE, bpm=F.BPM, key=F.KEY, duration_s=65.0, grid=list(D.micro), final_hit_s=round(D.final_t, 4), sections=[dict(t=round(q, 4), bar=int(round(q / D.beat / 4 - .01)) + 1, name=n, what=w) for q, n, w in D.sections], chords=D.chords, kicks=sorted(round(q, 4) for q in D.kicks), notes={k: sorted(v, key=lambda z: z["t"]) for k, v in D.log.items()}, hits={k: sorted(set(v)) for k, v in D.on.items()}, master=info), open(f"{out}/score_log.json", "w"), indent=0)
    if "--stems" in a:
        d = a[a.index("--stems") + 1]; os.makedirs(d, exist_ok=True)
        for k, v in {**st, "premaster": x}.items(): sf.write(f"{d}/{k}.flac", np.clip(v[:D.N] * .5, -1, 1), SR, subtype="PCM_24")
    if "--pack" in a: S.pack()
    print(info, "%.0f s" % (time.time() - t0))
