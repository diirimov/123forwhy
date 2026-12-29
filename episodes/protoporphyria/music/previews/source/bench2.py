from bench import *
def degrit(x, cut=14., f0=1500.):
    from scipy.signal import stft, istft; from scipy.ndimage import median_filter
    o = []
    for c in range(2):
        f, t, Z = stft(x[:, c], SR, nperseg=2048, noverlap=1536); A = np.abs(Z); s = np.maximum(median_filter(A, (1, 17)), median_filter(A, (17, 1))); w = np.clip(s / (A + 1e-12), 0, 1); g = db(-cut * (1 - w) * np.clip((f - f0 * .7) / (f0 * .6), 0, 1)[:, None]); o.append(istft(Z * g, SR, nperseg=2048, noverlap=1536)[1][: len(x)])
    return np.stack(o, 1)
def Lu(parts, gate=1.):
    def f(D, z, b):
        t, d, m, v, q, i = z; d = max(d * gate, .14)
        for k, (bk, o, g, p) in enumerate(parts): D.add("x", st(S.play(bk, m + o, d, 1., i + k, .08, tilt=False), p), t + .0025 * k, g * v)
    return f
def Ch(parts, start, eqd, slide, dbl):
    D = Song("x", 130, 0, 4); LN = dict(hi=["0 8 C5", "8 4 Db5", "12 4 C5", "0 10 Ab4", "10 6 Bb4", "0 8 Db5", "8 8 F5", "0 10 E5", "10 6 C5"], lo=["0 8 Ab4", "8 4 Bb4", "12 4 Ab4", "0 10 F4", "10 6 G4", "0 8 Bb4", "8 8 Db5", "0 10 C5", "10 6 G4"]); br = [0, 0, 0, 1, 1, 2, 2, 3, 3]
    for ln, bk, p in parts:
        zs = [q[0] for q in S.bank(bk)]; pr = None
        for r in range(1 + dbl):
            for b, tx in zip(br, LN[ln]):
                t, d, m, v, q, i = D.line(b, tx)[0]; z = sorted(zs, key=lambda q: abs(q - m))[r]; fr = float(np.clip(pr, m - 2, m + 2)) if pr and slide else None; D.add("x", st(S.play(bk, m, d + .06, 1., 0, .22, start=start if pr is None else max(start, .3), att=.05, tilt=False, zone=z - m, frm=fr, glide=.06), p * (1 if r == 0 else -.5)), t - .03 + .012 * r); pr = m
    x = D.bus["x"]
    return filt(filt(x, "peak", 1150, .9, eqd), "peak", 2900, .8, eqd) if eqd else x
def job2(a):
    n, k, p = a; T = check.tagger()
    if k == "Lu": x = run(scores(song_v2), 136, Lu(*p))
    elif k == "Ch": x = Ch(*p)
    else: x = degrit(run(scores(song_v1), 134, V(*p[0])), p[1])
    import grit_check as g; return "%-26s grit %.1f  %s" % (n, np.median(g.windows(x[:7 * SR].mean(1), SR)), check.tags(T, x[: 7 * SR] * (.5 / np.abs(x).max()))[:190])
J = [("solo .85 b.3", "D", ((1, .3, 0, .85), 0)), ("solo .85 b.3 degrit14", "D", ((1, .3, 0, .85), 14)), ("solo .75 b.3 dg14", "D", ((1, .3, 0, .75), 14)), ("solo .75 b.3 s.15 dg14", "D", ((1, .3, .15, .75), 14)), ("solo .72 b0 s.2 dg18", "D", ((1, 0, .2, .72), 18)),
     ("strumstick", "Lu", ([("strum", 0, 1, 0)],)), ("strum low", "Lu", ([("strum", -12, 1, 0)],)), ("folkharp", "Lu", ([("fharp", 0, 1, 0)],)), ("gtr hi+lo.5+strum.3", "Lu", ([("lute", 0, 1, -.3), ("lute", -12, .5, .3), ("strum", 0, .3, 0)],)), ("gtr hi+lo.6+pz.5", "Lu", ([("lute", 0, 1, -.3), ("lute", -12, .6, .3), ("va_pz", 0, .5, 0)],)), ("gtr lo+lyre.35+strumlo.4", "Lu", ([("lute", -12, 1, -.3), ("lyre", 0, .35, .3), ("strum", -12, .4, 0)],)), ("gtr hi+lute stop", "Lu", ([("lute", 0, 1, -.3), ("lute", -12, .6, .3), ("hpsi_l", -12, .5, 0)],)), ("gtr+vsolo pz", "Lu", ([("lute", 0, 1, -.3), ("lute", -12, .6, .3), ("vsolo_pz", 0, .4, 0)], .8)),
     ("S mf hi", "Ch", ([("hi", "roys_mf", 0)], .3, 0, 1, 0)), ("S f hi", "Ch", ([("hi", "roys_f", 0)], .3, 0, 1, 0)), ("S+A mf", "Ch", ([("hi", "roys_mf", -.4), ("lo", "roya_mf", .4)], .3, 0, 1, 0)), ("S+A mf eq", "Ch", ([("hi", "roys_mf", -.4), ("lo", "roya_mf", .4)], .3, 4, 1, 0)), ("S+A mf eq dbl", "Ch", ([("hi", "roys_mf", -.4), ("lo", "roya_mf", .4)], .3, 4, 1, 1)), ("A unison mf eq", "Ch", ([("hi", "roya_mf", -.4), ("hi", "roys_mf", .4)], .3, 4, 1, 1)), ("Sf+A mf eq", "Ch", ([("hi", "roys_f", -.4), ("lo", "roya_mf", .4)], .3, 3, 1, 1)), ("Af+Smf", "Ch", ([("hi", "roya_f", -.4), ("hi", "roys_mf", .4), ("lo", "roya_mf", 0)], .3, 3, 1, 0))]
if __name__ == "__main__":
    with ProcessPoolExecutor(4) as e: [print(r) for r in e.map(job2, J)]
