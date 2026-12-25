"""python3 render_full.py [--stems]: the whole song -> ../ROTTING_FACTORY_GIRLS_FULL_MUSIC.wav, ../cues/BEATS.json (needs CENSUS_PACK or ../samples)
The approved demo stays what it is: song_a.py is played exactly as for the demo; every loudness decision of its desk is written down (gains) and used again for the long song, so that the first 15 s come out the same.
Its bars 9 and 10 (never heard: after the cut) are left out and song_full.py takes over at bar 9."""
import os, sys, json, time, numpy as np, soundfile as sf, multiprocessing as mp
import studio, lep, samp, song_a as A, song_full as F
from studio import SR, hp, lp, db, over, floor_, pump, drive, punch, verb, pingpong
from dsp import filt
from band import level
import pyloudnorm as pyln
from render import master, CUT
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(H + "/.."); TMP = os.environ.get("CENSUS_TMP", "/tmp/census"); M = pyln.Meter(SR); CB = 8
_J = {}


def chain(y, f, target, gains=None):
    """the channel strip of lep._busjob. gains=None: measures and returns the gains; otherwise uses them"""
    G = []; k = iter(gains or [])
    def lv(x, t):
        if gains is None: l = M.integrated_loudness(x); g = t - l if np.isfinite(l) else 0.
        else: g = next(k)
        G.append(float(g)); return x * db(g)
    y = floor_(y)
    if f.get("hp"): y = hp(y, f["hp"], f.get("hpo", 2))
    if f.get("lp"): y = lp(y, f["lp"])
    for e in f.get("eq", []): y = filt(y, *e)
    if f.get("punch"): y = punch(y, f["punch"], f.get("sus", 0.))
    if f.get("mono"): y = np.repeat(y.mean(1, keepdims=True), 2, 1)
    if f.get("sat"): y = drive(lv(y, -16), f["sat"], .08)
    if f.get("soft"): y = lv(y, -18); c = db(f["soft"]); y = over(y, lambda u: c * np.tanh(u / c))
    if f.get("ms"): m = y.mean(1); s = (y[:, 0] - y[:, 1]) / 2 * db(f["ms"]); y = np.stack([m + s, m - s], 1)
    return lv(y, target), G


def job(b):
    d, n = _J["demo"], _J["full"]; f, t = F.FX.get(b, {}), F.T[b]
    g = chain(d[b], f, t)[1] if b in d else None                                       # the decisions of the demo
    return chain(n[b], f, t, g)[0], g


def main():
    t0 = time.time(); samp.reset(); demo = A.song(); raw = {b: v.copy() for b, v in demo.bus.items()}
    class Cut(A.Shop):                                                                  # the same performance, but nothing new starts from bar 9 on
        def add(s, bus, x, t, g=1., p=0.): return super().add(bus, x, t, g, p) if t < s.t(CB) - .02 else s.bus.setdefault(bus, np.zeros((s.n, 2)))
    keep = A.Shop; A.Shop = Cut; samp.reset(); part1 = A.song(); A.Shop = keep; part2 = F.new(); n = part2.n; full = {b: v.copy() for b, v in part2.bus.items()}
    for b, v in part1.bus.items(): x = full.setdefault(b, np.zeros((n, 2))); k = min(len(v), n); x[:k] += v[:k]
    kicks = sorted([k for k in part1.kicks if k < part1.t(CB) - .02] + part2.kicks); D = part2; names = [b for b in full if np.abs(full[b]).max() > 0]; _J.update(demo=raw, full=full); job(names[0]); t1 = time.time()
    with mp.get_context("fork").Pool(4) as p: R = dict(zip(names, p.map(job, names, 1)))
    pm = lambda d, h=.03, r=.15: pump(n, kicks, d, h, r, 1.35)[:, None]; out = {}; rm = np.zeros((n, 2)); pl = np.zeros((n, 2)); ec = np.zeros((n, 2))
    def ride(q): r = np.zeros(n); [r.__setitem__(slice(max(int(D.t(b) * SR) - 120, 0), None), g) for b, g in q]; return db(np.convolve(np.pad(r, 240, "edge"), np.ones(240) / 240, "same")[240:-240])[:, None]
    for b in names:
        y = R[b][0]; f = F.FX.get(b, {})
        if b in F.RIDES: y = y * ride(F.RIDES[b])
        if f.get("pump"): y = y * pm(f["pump"], f.get("hold", .03), f.get("rel", .15))
        for k, z in (("room", rm), ("plate", pl), ("echo", ec)):
            if f.get(k): z += y * f[k]
        out[b] = y
    d = D.beat * D.echo; out["space"] = verb(rm, .42, .004, 1.1, 5, .30) + verb(pl, D.t60, .016, .9, 9, None, 320, 8500) * pm(.45) + pingpong(ec, d, .32, 3600, 400) * pm(.35)
    y, info = master(sum(out.values()), F.LUFS, F.CEIL, F.TONE); N = int(round(D.t(F.NB) * SR)); y = y[:N]; y[:24] *= np.linspace(0, 1, 24)[:, None]
    ref, _ = sf.read(f"{H}/../../demos_abc/music_only/A_ROTTING_FACTORY_GIRLS_MUSIC_ONLY.wav"); d_ = np.abs(y[:CUT] - ref); print("first 15 s against the approved demo: largest difference %.1f dB (before 14.9 s: %.1f dB)" % (20 * np.log10(d_.max() + 1e-12), 20 * np.log10(d_[:int(14.9 * SR)].max() + 1e-12)))
    os.makedirs(OUT + "/cues", exist_ok=True); sf.write(f"{OUT}/ROTTING_FACTORY_GIRLS_FULL_MUSIC.wav", y, SR, subtype="PCM_24")
    log = {}
    for src, lo_, hi_ in ((part1, -9, CB), (part2, CB, 99)):
        for k, q in src.log.items(): log.setdefault(k, []).extend(z for z in q if lo_ < z["bar"] <= hi_ or (src is part2 and z["bar"] > CB))
    marks = [q for q in part1.marks if q["bar"] <= CB] + part2.marks
    json.dump(dict(bpm=F.BPM, key=F.KEY, up_beats=F.UP, drop=round(D.t(0), 4), duration=round(N / SR, 5), beat=D.beat, bar=4 * D.beat, beats=[round(k * D.beat, 4) for k in range(F.UP + 4 * F.NB)], bars=[round(D.t(b), 4) for b in range(F.NB + 1)], kicks=[round(k, 4) for k in kicks], cues=sorted(marks, key=lambda q: q["t"]), notes={k: sorted(v, key=lambda q: q["t"]) for k, v in log.items()}), open(OUT + "/cues/BEATS.json", "w"), indent=0)
    if "--stems" in sys.argv: os.makedirs(TMP + "/stems_full", exist_ok=True); [sf.write(f"{TMP}/stems_full/{b}.wav", v[:N], SR, subtype="FLOAT") for b, v in out.items()]
    L = [M.integrated_loudness(y[int(D.t(b) * SR):int(D.t(b + 1) * SR)]) for b in range(F.NB)]; print(info, "%.3f s" % (N / SR), "LUFS whole %.1f" % M.integrated_loudness(y)); print("per bar", " ".join("%d:%.1f" % (b + 1, v) for b, v in enumerate(L))); print("score %.0f s, all %.0f s" % (t1 - t0, time.time() - t0))


if __name__ == "__main__": main()
