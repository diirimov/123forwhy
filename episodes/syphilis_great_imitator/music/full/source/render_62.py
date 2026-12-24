"""python3 render_62.py [--stems] : ../SYPHILIS_FILM_SOUNDTRACK_62S.wav (62.000 s, 48 kHz, 24 bit) + ../cues. The same mixer as render_full.py.
The mix is the approved preview's: every fader, saturation level, the bus compressor and the master gain are measured on the preview (song_v1.py) and applied to the whole song, so the first
14.55 s are the approved recording and everything after it is balanced against it. Parts that are new (cello line, tremolo) get their own level."""
import sys, os, json, time
import numpy as np, soundfile as sf, pyloudnorm as pyln
from syph import *
import song_62 as F, song_v1 as V1
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); TMP = os.environ.get("SYPH_TMP", "/tmp/syphilis")


def lev(p, target):
    """level() measured on the preview part of the pair, applied to both"""
    l = pyln.Meter(SR).integrated_loudness(p[1]); g = db(target - l) if np.isfinite(l) else 1.; return p[0] * g, p[1] * g


def mix2(D, D0, T, FX, intro, D0n):
    n = D.n; out = {}; ref = {}; pmk = lambda n_, K, d, h, r: pump(n_, K, d, h, r, 1.35)[:, None]; S_ = [[np.zeros((n, 2)), np.zeros((D0n, 2))] for _ in range(3)]; a = lambda p, fn: (fn(p[0]), fn(p[1]))
    for b, x in D.bus.items():
        f = FX.get(b, {}); own = b not in D0.bus; p = (floor_(x), floor_(D0.bus[b]) if not own else floor_(x))
        if f.get("hp"): p = a(p, lambda y: hp(y, f["hp"], f.get("hpo", 2)))
        if f.get("lp"): p = a(p, lambda y: lp(y, f["lp"]))
        for e in f.get("eq", []): p = a(p, lambda y: filt(y, *e))
        if f.get("punch"): p = a(p, lambda y: punch(y, f["punch"], f.get("sus", 0.)))
        if f.get("mono"): p = a(p, lambda y: np.repeat(y.mean(1, keepdims=True), 2, 1))
        if f.get("soft"): c_ = db(f["soft"]); p = a(lev(p, -18), lambda y: over(y, lambda u: c_ * np.tanh(u / c_)))
        if f.get("wide"):
            def w(y): m = y.mean(1); s = (y[:, 0] - y[:, 1]) / 2; h = hp(m, 450); s = s + f["wide"] * (np.roll(h, 13 * 48) - np.roll(h, 7 * 48)) * .5; return np.stack([m + s, m - s], 1)
            p = a(p, w)
        p = lev(p, T[b])
        if b in intro:
            def r_(y): i = int(D.t(2) * SR) - 240; r = np.full(len(y), 1.); r[:i] = db(intro[b]); r[i:i + 240] = np.linspace(db(intro[b]), 1, 240); return y * r[:, None]
            p = a(p, r_)
        if f.get("pump"): p = (p[0] * pmk(n, D.kicks, f["pump"], f.get("hold", .03), f.get("rel", .15)), p[1] * pmk(len(p[1]), D0.kicks, f["pump"], f.get("hold", .03), f.get("rel", .15)) if not own else p[1])
        out[b] = p[0]
        for k, s in zip(("room", "plate", "echo"), S_):
            s[0] += p[0] * f.get(k, 0)
            if not own: s[1] += p[1] * f.get(k, 0)
        if not own: ref[b] = p[1]
    def space(rm, pl, ec, K): m = len(rm); return verb(rm, .42, .004, 1.1, 5, .30) + verb(pl, D.t60, .016, .9, 9, None, 320, 7500) * pmk(m, K, .45, .03, .15) + pingpong(ec, D.beat * D.echo, .32, 3600, 400) * pmk(m, K, .35, .03, .15)
    out["space"] = space(S_[0][0], S_[1][0], S_[2][0], D.kicks); ref["space"] = space(S_[0][1], S_[1][1], S_[2][1], D0.kicks); return out, ref


def master2(x, x0, n0, n, lufs, ceiling, tone, knee=.55, glue=(-14., 2., .012, .12)):
    """studio.master() on the preview fixes every gain; the same gains then run over the whole song"""
    from dsp import compressor_gain, limiter_gain
    M = pyln.Meter(SR)
    def front(x): x = hp(floor_(x), 25); lo = lp(x, 110, 4); x = x - lo + lo.mean(1, keepdims=True); return tone(x)
    x, x0 = front(x), front(x0); g0 = db(-15. - M.integrated_loudness(x0[:n0])); x, x0 = x * g0, x0 * g0; G, G0 = [compressor_gain(np.abs(q).max(1), *glue, knee=6.)[:, None] for q in (x, x0)]; pre = 1.; c = db(ceiling)
    def cl(u): a = np.abs(u); k = knee * c; r = .985 * c - k; return np.sign(u) * np.where(a <= k, a, k + r * np.tanh((a - k) / r))
    for _ in range(7): y = over(x0 * G0 * pre, cl); lim = limiter_gain(y, ceiling_db=ceiling - .1); last = pre; pre *= db(lufs - M.integrated_loudness((y * lim[:, None])[:n0]))
    y = over(x * G * last, cl); lim = limiter_gain(y, ceiling_db=ceiling - .1); return (y * lim[:, None])[:n], dict(lufs=round(float(M.integrated_loudness((y * lim[:, None])[:n])), 2), glue_db=round(float(-20 * np.log10(G.min())), 1), limiter_db=round(float(-20 * np.log10(lim[:n].min())), 2))


if __name__ == "__main__":
    t0 = time.time(); S.reset(); D, D0 = F.song(); P, R = mix2(D, D0, F.T, F.FX, V1.INTRO, D0.n); y, info = master2(sum(P.values()), sum(R.values()), D0.N, D.N, V1.LUFS, V1.CEIL, V1.TONE)
    k = int(.06 * SR); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2; r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); f = f"{OUT}/{F.NAME}.wav"; sf.write(f, y, SR, subtype="PCM_24")
    if "--stems" in sys.argv:
        d = f"{TMP}/stems/{F.NAME}"; os.makedirs(d, exist_ok=True); [sf.write(f"{d}/{b}.wav", v[:D.N], SR, subtype="FLOAT") for b, v in P.items()]
    os.makedirs(f"{OUT}/cues", exist_ok=True); ks = sorted(D.kicks); json.dump(dict(file=f"{F.NAME}.wav", bpm=F.BPM, swing_16th=F.SW, upbeat_beats=F.UP, first_downbeat=round(D.t(0), 4), full_groove=round(D.t(2), 4), final_hit=round(D.t(34), 4), beats=[round(k * D.beat, 4) for k in range(135)], cues=sorted(D.marks, key=lambda q: q["t"]), kicks=[round(k, 4) for k in ks], notes=D.log), open(f"{OUT}/cues/{F.NAME}_BEATS.json", "w"), indent=0)
    M = pyln.Meter(SR); print(info, "%.0f s" % (time.time() - t0)); print("LUFS per bar", " ".join("%d:%.1f" % (b + 1, M.integrated_loudness(y[int(D.t(b) * SR):int(D.t(b + 1) * SR)])) for b in range(34)))
    a, _ = sf.read(f"{OUT}/../previews/SYPHILIS_V1_INFECTED_BALLROOM.wav"); q = int((D.t(8) - .02) * SR); print("opening against the approved preview, 0 .. %.2f s: residual %.0f dBFS, largest sample difference %.5f" % (q / SR, 20 * np.log10(np.sqrt(np.mean((y[:q] - a[:q]) ** 2)) + 1e-12), np.abs(y[:q] - a[:q]).max()))
