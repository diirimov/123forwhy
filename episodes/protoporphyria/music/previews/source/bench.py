"""python3 bench.py : variants of the lead sounds, each named by a listening model; the one it recognises is the one that is used"""
from studio import *; import studio, check, song_v1, song_v2, song_v3, inspect, re
from concurrent.futures import ProcessPoolExecutor
def run(tx_bars, bpm, fn, bars=4):
    D = Song("x", bpm, 0, bars, .53)
    for b in range(bars):
        for z in D.line(b, tx_bars[b]): fn(D, z, b)
    return D.bus["x"]
def scores(mod): s = inspect.getsource(mod); e = {}; m = re.search(r"    A = (\{.*?\"\})\n", s, re.S); return eval(m.group(1))
def V(solo, bite, sec, leg, vsp=0., pz=0., lo=0., att=.006, eq=0.):
    def f(D, z, b):
        t, d, m, v, q, i = z; a = S.play("violin", m, max(d * leg, .09), 1., i, .06, None, start=.04, att=att, tilt=False); D.add("x", st(a, -.05), t, solo * v); D.add("x", st(S.play("vsolo_sp", m, .24, 1., i, .12, tilt=False), .05), t, bite * v)
        if sec: [D.add("x", st(S.play("vn_sp", m, .28, 1., 2 * i + k, .14, tilt=False), p), t + .003 * k, sec * v) for k, p in ((0, -.7), (1, .7))]
        if pz: D.add("x", st(S.play("vn_pz", m, .2, 1., i, .1, tilt=False), .3), t, pz * v)
        if lo: D.add("x", st(S.play("va_sp", m - 12, .2, 1., i, .1, tilt=False), .3), t, lo * v)
    return f
def L(hi, lo, lyre, len_=1.0, psal=0.):
    def f(D, z, b):
        t, d, m, v, q, i = z; d = max(d * len_, .16)
        for g, n in ((lo, m - 12), (hi, m)):
            if g: D.add("x", st(S.play("lute", n, d, 1., 0, .09, [(0, -.03)], tilt=False), -.3), t, g * v); D.add("x", st(S.play("lute", n, d, 1., 1, .09, [(0, .04)], tilt=False), .34), t + .003, .9 * g * v)
        if lyre and m <= 84: D.add("x", st(S.play("lyre", m, d, 1., i, .08, tilt=False)), t, lyre * v)
        if psal and m >= 70: D.add("x", st(S.play("psal_p", m, d, 1., 0, .08, tilt=False)), t, psal * v)
    return f
def H(four, main, low):
    def f(D, z, b): t, d, m, v, q, i = z; D.add("x", harpsi(m - 12 * low, d, v, i, ring=main, four=four), t)
    return f
def C(dyn, parts, start, hall_, eq_, oct2=False):
    D = Song("x", 130, 0, 4); ch = [("C5", "F5", "Ab4"), ("Db5", "F5", "Ab4"), ("Db5", "F5", "Bb4"), ("C5", "E5", "G4")]
    for b in range(4):
        for n in ch[b][:parts]:
            m = nn(n)
            for k, (bk, p) in enumerate((("s", -.6), ("a", .6), ("s", .3), ("a", -.3))[: 4 if oct2 else 2]):
                zs = sorted((q[0] for q in S.bank(f"roy{bk}_{dyn}")), key=lambda q: abs(q - m)); D.add("x", st(S.play(f"roy{bk}_{dyn}", m, D.d(b, 0, 16) + .05, 1., 0, .3, start=start, att=.09, tilt=False, zone=zs[k // 2] - m), p), D.t(b) + .01 * k)
    x = D.bus["x"]
    if eq_: x = filt(filt(x, "peak", 1100, .9, eq_), "peak", 2900, .8, eq_)
    return x + hall(x, 1.8, .03, 3, 300, 7000) * db(hall_) if hall_ > -40 else x
def job(a):
    n, k, p = a; A1, A2 = scores(song_v1), scores(song_v2); x = run(A1, 134, V(*p)) if k == "V" else run(A2, 136, L(*p)) if k == "L" else run(A1, 134, H(*p)) if k == "H" else C(*p); T = check.tagger(); return "%-22s %s" % (n, check.tags(T, x[: 7 * SR] * (.5 / np.abs(x).max()))[:170])
J = [("solo only leg.62", "V", (1, 0, 0, .62)), ("solo only leg.85", "V", (1, 0, 0, .85)), ("solo+bite", "V", (1, .6, 0, .7)), ("spic solo only", "V", (0, 1, 0, .7)), ("spic+little arco", "V", (.4, 1, 0, .55)), ("spic+arco+sec.2", "V", (.4, 1, .2, .55)), ("sec only", "V", (0, 0, 1, .6)), ("spic+pizz", "V", (.4, 1, 0, .55, 0, .5)), ("spic+viola low", "V", (.4, 1, .15, .55, 0, 0, .5)), ("arco.8 bite1 low.35", "V", (.8, 1, .15, .8, 0, .25, .35)),
     ("high", "L", (1, 0, 0)), ("low", "L", (0, 1, 0)), ("low+.5high", "L", (.5, 1, 0)), ("low+.5high short", "L", (.5, 1, 0, .6)), ("low+.3high+lyre.3", "L", (.3, 1, .3)), ("low+psal", "L", (.3, 1, 0, 1., .3)), ("lyre", "L", (0, 0, 1)),
     ("four.4", "H", (.4, .3, 0)), ("four0", "H", (0, .3, 0)), ("low four.6", "H", (.6, .3, 1)), ("low four.6 ring.5", "H", (.6, .5, 1)), ("four.2 ring.5", "H", (.2, .5, 0)),
     ("mf 2 as now", "C", ("mf", 2, .32, -60, 3.)), ("mf 2 noeq", "C", ("mf", 2, .1, -60, 0)), ("mf 3 dbl", "C", ("mf", 3, .1, -60, 0, True)), ("f 2", "C", ("f", 2, .1, -60, 0, True)), ("f 3 dbl", "C", ("f", 3, .1, -60, 0, True)), ("f 3 dbl hall", "C", ("f", 3, .1, -10, 1.5, True)), ("mf 3 dbl hall", "C", ("mf", 3, .1, -10, 1.5, True))]
if __name__ == "__main__":
    with ProcessPoolExecutor(4) as e: [print(r) for r in e.map(job, J)]
