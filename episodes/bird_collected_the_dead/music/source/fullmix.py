"""python3 fullmix.py [--stems]: the complete song. The approved demo is mixed first only to read off its settings (gain of every bus before and after the soft clipper, input gain and drive of the master); the full song is then mixed with exactly these,
so its first 15 seconds come out as the approved file. New parts get their own faders. -> $BIRD_TMP/BIRD_THE_COLLECTOR_67S.wav, stems, beat map; the first 15.000 s are then taken from the approved WAV itself (they differ by less than the last bits)."""
import os, sys, json, time, multiprocessing as mp, numpy as np, soundfile as sf, pyloudnorm as pyln
from lep import *
from lep import _busjob
import samp, song_a, song_full
from dsp import compressor_gain, limiter_gain
H = os.path.dirname(os.path.abspath(__file__)); TMP = os.environ.get("BIRD_TMP", "/tmp/bird"); M_ = pyln.Meter(SR); LU = lambda x: float(M_.integrated_loudness(x)); _K = {}


def chain(b, y, f, tg, fz=None):
    """lep._busjob with its two loudness gains read off (fz None) or given"""
    y = floor_(y)
    if f.get("hp"): y = hp(y, f["hp"], f.get("hpo", 2))
    if f.get("lp"): y = lp(y, f["lp"])
    for e in f.get("eq", []): y = filt(y, *e)
    if f.get("punch"): y = punch(y, f["punch"], f.get("sus", 0.))
    if f.get("mono"): y = np.repeat(y.mean(1, keepdims=True), 2, 1)
    g1 = g2 = None
    if f.get("soft"): g1 = fz[0] if fz else db(-18 - LU(y)); c_ = db(f["soft"]); y = over(y * g1, lambda u: c_ * np.tanh(u / c_))
    if f.get("wide"): m = y.mean(1); s = (y[:, 0] - y[:, 1]) / 2; h = hp(m, 450); s = s + f["wide"] * (np.roll(h, 13 * 48) - np.roll(h, 7 * 48)) * .5; y = np.stack([m + s, m - s], 1)
    if f.get("ms"): m = y.mean(1); s = (y[:, 0] - y[:, 1]) / 2 * db(f["ms"]); y = np.stack([m + s, m - s], 1)
    g2 = fz[1] if fz else db(tg - LU(y)); return y * g2, (g1, g2)


def _job(b): k = _K; return chain(b, k["D"].bus[b], k["FX"].get(b, {}), k["T"][b], k["fz"].get(b))


def mix(D, T, FX, intro, ibars, fz={}, rides=None):
    n = D.n; pm = lambda d, h=.03, r=.15: pump(n, D.kicks, d, h, r, 1.35)[:, None]; out = {}; rm = np.zeros((n, 2)); pl = np.zeros((n, 2)); ec = np.zeros((n, 2)); names = [b for b in D.bus if np.abs(D.bus[b]).max() > 0]; _K.update(D=D, T=T, FX=FX, fz=fz); chain("x", np.random.default_rng(1).standard_normal((SR, 2)) * .1, dict(soft=-3, punch=2), -20)
    with mp.get_context("fork").Pool(4) as p: R = dict(zip(names, p.map(_job, names, 1)))
    def ride(q): r = np.zeros(n); [r.__setitem__(slice(max(int(D.t(b) * SR) - 120, 0), None), g) for b, g in q]; return db(np.convolve(np.pad(r, 240, "edge"), np.ones(240) / 240, "same")[240:-240])[:, None]
    for b, (y, _) in R.items():
        f = FX.get(b, {})
        if b in intro: y = y * ride([(0, intro[b]), (ibars, 0.)])
        if rides and b in rides: y = y * ride(rides[b])
        if f.get("pump"): y = y * pm(f["pump"], f.get("hold", .03), f.get("rel", .15))
        for k, z in (("room", rm), ("plate", pl), ("echo", ec)):
            if f.get(k): z += y * f[k]
        out[b] = y
    d = D.beat * D.echo; out["space"] = verb(rm, .42, .004, 1.1, 5, .30) + verb(pl, D.t60, .016, .9, 9, None, 320, 8500) * pm(.45) + pingpong(ec, d, .32, 3600, 400) * pm(.35); return out, {b: g for b, (_, g) in R.items()}


def mast(x, n, lufs, ceiling, tone, fz=None, knee=.55, glue=(-14., 2., .012, .12)):
    x = hp(floor_(x), 25); lo = lp(x, 110, 4); x = tone(x - lo + lo.mean(1, keepdims=True)); G = fz[0] if fz else db(-15. - LU(x[:n])); x = x * G; g = compressor_gain(np.abs(x).max(1), *glue, knee=6.)[:, None]; pre = fz[1] if fz else 1.; c = db(ceiling)
    def cl(u): a = np.abs(u); k = knee * c; r = .985 * c - k; return np.sign(u) * np.where(a <= k, a, k + r * np.tanh((a - k) / r))
    for i in range(1 if fz else 7):
        used = pre; y = over(x * g * pre, cl); lim = limiter_gain(y, ceiling_db=ceiling - .1); out = y * lim[:, None]; pre = pre if fz else pre * db(lufs - LU(out[:n]))
    return out[:n], (G, used)


if __name__ == "__main__":
    t0 = time.time(); q = f"{H}/frozen_a.json"
    if not os.path.exists(q):
        samp.reset(); D = song_a.song(); P, gb = mix(D, song_a.T, song_a.FX, song_a.INTRO, song_a.IBARS); y, gm = mast(sum(P.values()), D.N, song_a.LUFS, song_a.CEIL, song_a.TONE); ap, _ = sf.read(f"{H}/../demos/BIRD_A_THE_COLLECTOR_15S.wav"); e = np.abs(y[4800:15 * SR] - ap[4800:]).max(); print("demo rebuilt, largest difference to the approved file %.1e" % e); assert e < 2e-5, e
        json.dump(dict(bus={b: g for b, g in gb.items()}, master=gm), open(q, "w"), indent=0)
    Z = json.load(open(q)); F = song_full; samp.reset(); D = F.song(); t1 = time.time(); P, gb = mix(D, F.T, F.FX, F.INTRO, F.IBARS, Z["bus"], getattr(F, "RIDES", None)); y, _ = mast(sum(P.values()), D.N, F.LUFS, F.CEIL, F.TONE, Z["master"])
    ap, _ = sf.read(f"{H}/../demos/BIRD_A_THE_COLLECTOR_15S.wav"); n = len(ap); dv = np.abs(y[4800:n] - ap[4800:]); print("first 15 s against the approved file: largest difference %.1e, last 50 ms %.1e" % (dv.max(), dv[-2400:].max())); assert dv.max() < 1e-3, "the opening has changed"
    k = int(.004 * SR); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2; r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); y[:n] = ap; os.makedirs(TMP, exist_ok=True); sf.write(f"{TMP}/{F.NAME}.wav", y, SR, subtype="PCM_24")
    d = f"{TMP}/stems/{F.NAME}"; os.makedirs(d, exist_ok=True); [os.remove(f"{d}/{x}") for x in os.listdir(d)]; [sf.write(f"{d}/{b}.wav", v[:D.N].astype(np.float32), SR, subtype="FLOAT") for b, v in P.items()] if "--stems" in sys.argv else None
    os.makedirs(f"{TMP}/beatmaps", exist_ok=True); nb = 152; json.dump(dict(file=f"{F.NAME}.wav", bpm=F.BPM, key=F.KEY, swing_16th=F.SW, length_s=F.LENGTH, frames_60fps=4020, seconds_per_bar=4 * D.beat, beats=[dict(n=i + 1, t=round(i * D.beat, 4), bar=i // 4 + 1, beat=i % 4 + 1) for i in range(nb)], downbeats=[round(D.t(b), 4) for b in range(38)], sections=[dict(name=nm, bars=[a + 1, z], t0=round(D.t(a), 4), t1=round(D.t(z), 4)) for a, z, nm in F.CHECK], cues=sorted(D.marks, key=lambda c: c["t"]), kicks=[round(x, 4) for x in sorted(D.kicks)], notes=D.log), open(f"{TMP}/beatmaps/{F.NAME}_BEATMAP.json", "w"), indent=0)
    print("%.2f LUFS, notes %.0f s, all %.0f s" % (LU(y), t1 - t0, time.time() - t0)); bar = 4 * D.beat; print("per bar:", " ".join("%d:%.1f" % (b + 1, LU(y[int(b * bar * SR):int((b + 1) * bar * SR)])) for b in range(38)))
