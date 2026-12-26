"""python3 render_full.py play [a rhythm strings air]   plays the parts (each in its own process, kept in $TMPJ)
python3 render_full.py mix      desk, narrator, master -> ../JIAO_QI_FULL_V1.wav (60.000 s). Its first 15 seconds are the approved file itself, sample for sample"""
import sys, os, json, hashlib, pickle
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import numpy as np, soundfile as sf
os.environ.setdefault("JIAO_PACK", "/nonexistent" if os.path.isdir(os.path.expanduser("~/.cache/hms/lib")) else os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + "/../samples"))
import jq
from jq import *
import render as R, v1_full as F
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); TMP = os.environ.get("TMPJ", "/tmp/jiao_full"); os.makedirs(TMP, exist_ok=True); R.NAR = OUT + "/narration"; C, Z = F.C, F.Z
OLD = os.path.normpath(OUT + "/../previews/JIAO_QI_V1_FORBIDDEN_DYNASTY.wav"); OLDM = os.path.normpath(OUT + "/../previews/music_only/JIAO_QI_V1_FORBIDDEN_DYNASTY_MUSIC.wav"); MD5 = "f15d81028f3ceaf0674b52deac2ac6c5"


def play(p):
    S.reset(); B = dict(a=F.part_a, rhythm=F.part_rhythm, strings=F.part_strings, air=F.part_air)[p]()
    for f in os.listdir(TMP):
        if f.startswith(p + "__"): os.remove(f"{TMP}/{f}")
    for k, v in B.items(): np.save(f"{TMP}/{p}__{k}.npy", v)
    pickle.dump((S.USED, S.NEED), open(f"{TMP}/used_{p}.pkl", "wb")); return p, sorted(B)


def ride(n, D):
    g = np.zeros(n)
    for b in range(-3, 31): g[max(0, int(C.t(b) * SR)):int(C.t(b + 1) * SR)] = D.get(b, 0.)
    k = int(.03 * SR); return db(np.convolve(np.pad(g, k, "edge"), np.ones(k) / k, "same")[k:-k])[:, None]


def desk_full(B):
    """jq.desk with two additions: every instrument may name the bars its loudness is measured on (w), and ride the form (RIDE)"""
    spec, O, sends, dips = F.SPEC, {}, dict(hall=[], room=[], echo=[]), {}; busy = slice(int(C.drop * SR), 15 * SR); intro = slice(int(.02 * SR), int(C.drop * SR))
    def one(k):
        p = spec[k]; x = B[k]
        if k in F.RIDE: x = x * ride(len(x), F.RIDE[k])
        if p.get("hp"): x = hp(x, p["hp"], p.get("o", 2))
        if p.get("lp"): x = lp(x, p["lp"])
        x = eq(x, *p.get("eq", ()))
        if p.get("wide"): x = side(x, p["wide"])
        if p.get("mono"): q = x.mean(1); x = np.stack([q, q], 1)
        win = slice(int(C.t(p["w"][0]) * SR), min(int(C.t(p["w"][1]) * SR), Z)) if "w" in p else intro if k.startswith("i_") else busy
        x = x * db(p["l"] - loudness(x[win]))
        if p.get("soft"): c = db(p["l"] + p["soft"]); x = over(x, lambda u: np.sign(u) * np.where(np.abs(u) < .5 * c, np.abs(u), .5 * c + .5 * c * np.tanh((np.abs(u) - .5 * c) / (.5 * c))))
        return k, x
    with ThreadPoolExecutor(3) as ex: done = dict(ex.map(one, [k for k in spec if k in B]))
    for k, p in spec.items():
        if k not in done: continue
        x = done[k]
        for s in sends:
            if s in p: sends[s].append(x * db(p[s]))
        if p.get("dip"):
            if p["dip"] not in dips: dips[p["dip"]] = kickdip(len(x), F.KICKS, *p["dip"])
            x = x * dips[p["dip"]]
        O[k] = x
    pump = kickdip(C.n, F.KICKS, .5, .03, .17); O["hall"] = hall(sum(sends["hall"]), spec["_"].get("t60", 1.6), .024, 1, 380, 8500, 7000) * pump; O["room"] = hall(sum(sends["room"]), .45, .004, 2, 260, 9500, 8000); e = sum(sends["echo"]); O["echo"] = jq.pingpong(hp(e, 500), C.beat * .75, .34, 4200., 500., C.beat * .75) * pump; return O


def mix():
    B = Bus(C.n)
    for f in sorted(os.listdir(TMP)):
        if "__" in f and f.endswith(".npy"): k = f[:-4].split("__")[1]; x = np.load(f"{TMP}/{f}"); B[k] = B[k] + x if k in B else x
    O = desk_full(B); dry, V, a, z, W = R.voice(C, C.n); intro = slice(0, int((C.drop - .02) * SR)); g = 1.
    n_ = C.n; 
    for i in range(3):
        H = 17 * SR; P = R.make_way({k: v[:H] * (g if k.startswith("i_") else 1.) for k, v in O.items()}, dry[:H], C); mus, info = master(sum(P.values()), C, F.LUFS, n=2) if i < 2 else (None, None)      # he only speaks in the first five seconds: nothing after them has to step back
        if i == 2: P = {k: np.concatenate([P[k], O[k][H:]]) for k in O}; mus, info = long_master(sum(P.values()))
        g *= db(R.MUSIC - M.integrated_loudness(mus[intro]))
    f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; full = mus.copy(); m = len(V); full += V; full = full * limiter_gain(full, ceiling_db=-2.3)[:, None]
    old, _ = sf.read(OLD); assert hashlib.md5(open(OLD, "rb").read()).hexdigest() == MD5; oldm, _ = sf.read(OLDM); N = len(old); d = full[:N] - old; q = lambda s: 20 * np.log10(np.sqrt((d[s] ** 2).mean()) / np.sqrt((old[s] ** 2).mean()) + 1e-12); print("new against approved, first 15 s: %.1f dB, last second of them %.1f dB, last 50 ms %.1f dB, biggest sample %.1f dBFS" % (q(slice(0, N)), q(slice(N - SR, N)), q(slice(N - 2400, N)), 20 * np.log10(np.abs(d).max() + 1e-12)))
    k = 480; w = np.linspace(0, 1, k)[:, None]                                                  # the last hundredth of a second before 0:15 leans over into the continuation
    out = full[:Z].copy(); out[:N - k] = old[:N - k]; out[N - k:N] = old[N - k:N] * (1 - w) + full[N - k:N] * w; om = mus[:Z].copy(); om[:N - k] = oldm[:N - k]; om[N - k:N] = oldm[N - k:N] * (1 - w) + mus[N - k:N] * w
    e = int(.003 * SR); 
    for y in (out, om): y[-e:] *= np.cos(np.linspace(0, np.pi / 2, e))[:, None] ** 2
    r = [np.random.default_rng(s).random((Z, 2)) for s in (7, 8)]; dith = lambda y: np.clip(y + (r[0] - r[1]) / 2 ** 23, -1, 1); fin = dith(out); fin[:N - k] = old[:N - k]
    sf.write(f"{OUT}/{F.NAME}.wav", fin, SR, subtype="PCM_24"); sf.write(f"{OUT}/{F.NAME}_MUSIC.wav", dith(om), SR, subtype="PCM_24"); np.savez(f"{TMP}/stems.npz", **{x: v[:Z:1].astype(np.float32) for x, v in P.items()}) if "--stems" in sys.argv else None
    L = lambda s: M.integrated_loudness(fin[s]); T = lambda b: int(C.t(b) * SR); print("whole %.1f LUFS | sections:" % L(slice(0, Z)), " ".join("%s %.1f" % (n, L(slice(T(a), min(T(b), Z)))) for n, a, b in (("A1", 0, 4), ("A2", 4, 8), ("field", 8, 12), ("swell", 12, 15), ("crawl", 15, 19), ("heart", 19, 23), ("lamp", 23, 26), ("all", 26, 31))), "|", info, flush=True)


def long_master(x, target=F.LUFS, ceil=-2.4, n=6, tone=(("peak", 300, .8, -1.), ("highshelf", 6500, .7, -1.5)), z=15.):
    """jq.master, worked out on the approved stretch exactly as before (on its first 17 seconds, which is all that the numbers come from), then run once over the whole minute"""
    def pre(x): x = hp(x, 26); lo = lp(x, 120, 4); return eq(x - lo + lo.mean(1, keepdims=True), *tone)
    w = slice(int(C.drop * SR), int(z * SR)); c = db(ceil); k = 1.
    def clip(u): a = np.abs(u); e = .74 * c; return np.sign(u) * np.where(a <= e, a, e + (.985 * c - e) * np.tanh((a - e) / (.985 * c - e)))
    def last(x, g0, k): g = compressor_gain(np.abs(x * g0).max(1), -12., 1.6, .025, .13, knee=6.)[:, None]; y = over(x * g * g0 * k, clip); lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]; return y * lim, g, lim
    s = pre(x[: 17 * SR]); g0 = db(-14. - M.integrated_loudness(s[w])); g = compressor_gain(np.abs(s * g0).max(1), -12., 1.6, .025, .13, knee=6.)[:, None]
    for _ in range(n): y = over(s * g * g0 * k, clip); lim = limiter_gain(y, ceiling_db=ceil - .1)[:, None]; k *= db(target - M.integrated_loudness((y * lim)[w]))
    y, g, lim = last(pre(x), g0, k); return y, dict(gain_db=round(float(20 * np.log10(g0 * k)), 2), glue_db=round(float(-20 * np.log10(g.min())), 1), limiter_db=round(float(-20 * np.log10(lim.min())), 2))


if __name__ == "__main__":
    if sys.argv[1] == "play":
        P = [p for p in sys.argv[2:] if not p.startswith("-")] or ["a", "rhythm", "strings", "air"]
        with ProcessPoolExecutor(min(3, len(P))) as ex:
            for r in ex.map(play, P): print(*r, flush=True)
    else: mix()
