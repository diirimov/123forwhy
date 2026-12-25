"""python3 song_full.py [--stems] [--tmp] [--pack]: the full 67-second soundtrack of B, COUNTDOWN TO ZERO.  39 bars at 139.7015 BPM = 67.000 s.
Bars 1 to 16 are the approved demo's own piece, played by the same code with the same faders and the same master: its first 15 s are the approved file. Everything after grows out of the same riff.
  0.00  bars  1-4   the riff; six even steps; a beat of nothing            the hook
  6.87        5-8   drop 1: riff, bells and great drums count together     the count
 13.74        9-12  the count starts higher                                birth and death
 20.62       13-16  home; six even steps; a beat of nothing                they kneel
 27.49       17-20  THE RIFF SINKS: every bar it starts one note lower than the bar before; the band is thinner, the wheel and the bass growl
 34.36       21-24  second census: the strings hammer 16ths, the riff climbs back
 41.23       25-28  TWICE AS FAST: two countdowns in every bar, the church bell rings alarm
 48.10       29-30  the riff once more; six even steps; ZERO
 51.54       31-34  drop 2, the biggest: over an empty mountain
 58.41       35-38  2027: lean and close, then everything
 65.28       39     six even steps, a beat of nothing - and the first bar of the song begins again
"""
import os, sys, json, time
H = os.path.dirname(os.path.abspath(__file__)); SRC = H + "/../demos_abc/source"; sys.path.insert(0, SRC); os.environ["CENSUS_PACK"] = H + "/samples"                                       # the recordings this song plays; without the folder: the libraries
import numpy as np, soundfile as sf
import song_b as B, lep, samp, render
from song_b import *
from song_b import _h, _u, _z
from lep import mixdown as _unused
NAME, NBF = "BIRD_FULL_SOUNDTRACK_67S", 39; LEN = NBF * 240 / BPM; SR_ = 48000
KEY = B.KEY; NEW = range(16, NBF)
# ---- the score after bar 16 -----------------------------------------------------------------------------------------------------------------
ROW2 = {"s1": "B4 A4 G4 F4 E4", "s2": "A4 G4 F4 E4 D4", "s3": "G4 F4 E4 D4 C4", "s4": "F4 E4 D4 C4 B3"}
WAY2 = {16: "s1", 17: "s2", 18: "s3", 20: "h", 21: "u", 22: "H", 28: "h", 30: "h", 31: "u", 32: "h", 34: "h", 35: "u", 36: "H", 37: "g"}
RUN2 = {19: "F4 E4 D4 C4 B3 A3 G#3 B3", 23: "E5 D5 C5 B4 A4 G#4 F4 D#4", 29: "B4 A4 G#4 F4 E4 D#4", 33: "B4 A4 G#4 F4 E4 D4 C4 B3", 38: "B4 A4 G#4 F4 E4 D#4"}
FAST = {24: "C5 B4 A4 G4 B4 A4 G4 F4", 25: "A4 G4 F4 E4 B4 A4 G4 F4", 26: "E5 D5 C5 B4 D5 C5 B4 A4", 27: "C5 B4 A4 G4 B4 A4 G#4 F4"}          # two short countdowns: 3 2 1 1 and a step of nothing, twice
STF, LNF = (0, 3, 5, 6, 8, 11, 13, 14), (3, 2, 1, 1, 3, 2, 1, 1)
CH.update({"C": ("C2", "C3 G3 C4", "E4 G4 C5")})
PLAN2 = {16: [(0, "Em"), (12, "F")], 17: [(0, "Dm")], 18: [(0, "C")], 19: [(0, "F"), (4, "Dm"), (8, "B")], 20: _h, 21: _u, 22: [(0, "Am")], 23: [(0, "Am"), (10, "E"), (12, "F"), (14, "B")], 24: [(0, "Am"), (8, "G")], 25: [(0, "F"), (6, "Em"), (8, "G")], 26: [(0, "Am"), (8, "Dm")], 27: [(0, "F"), (6, "G"), (8, "E"), (14, "F")], 28: _h, 29: _z,
         30: _h, 31: _u, 32: _h, 33: PLAN[7], 34: _h, 35: _u, 36: [(0, "Am")], 37: [(0, "G")], 38: _z, 39: _h}
BASS2 = {16: roll_("E1", "E2", "E1", "F1"), 17: roll_("D1", "D2", "D2", "A1"), 18: roll_("C2", "C3", "G1", "C2"), 19: fall("F2 E2 D2 C2 B1 A1 G#1 B1"), 20: BASS[4], 21: BASS[5], 22: roll_("A1", "A2", "A1", "E1"), 23: BASS[11],
         24: "0 .9 A1 .9 | 2 .9 A2 .85 | 3 1.7 A1 1. | 5 .9 G1 .95 | 6 .9 A1 1. | 8 .9 G1 .9 | 10 .9 G2 .85 | 11 1.7 G1 1. | 13 .9 F1 .95 | 14 .9 G1 1.", 25: "0 .9 F1 .9 | 2 .9 F2 .85 | 3 1.7 F1 1. | 5 .9 E1 .95 | 6 .9 E1 1. | 8 .9 G1 .9 | 10 .9 G2 .85 | 11 1.7 G1 1. | 13 .9 F1 .95 | 14 .9 F1 1.",
         26: "0 .9 A1 .9 | 2 .9 A2 .85 | 3 1.7 A1 1. | 5 .9 C2 .95 | 6 .9 B1 1. | 8 .9 D2 .9 | 10 .9 D3 .85 | 11 1.7 D2 1. | 13 .9 B1 .95 | 14 .9 A1 1.", 27: "0 .9 F1 .9 | 2 .9 F2 .85 | 3 1.7 F1 1. | 5 .9 G1 .95 | 6 .9 G1 1. | 8 .9 E1 .9 | 10 .9 E2 .85 | 11 1.7 E1 1. | 13 .9 G#1 .95 | 14 .9 F1 1.",
         28: BASS[4], 29: BASS[3], 30: BASS[4], 31: BASS[5], 32: BASS[6], 33: BASS[7], 34: BASS[0], 35: BASS[1], 36: roll_("A1", "A2", "A1", "E1"), 37: roll_("G1", "G2", "G1", "D2"), 38: BASS[3]}
STOP2, FALLS2 = (29, 38), (19, 23, 29, 33, 38)
LEAN = (16, 17, 18, 19, 34, 35)                                                   # bars with a thinner band
HOT = tuple(range(24, 28)) + tuple(range(30, 34)) + (36, 37)


def install():
    """hands the new bars to the players of the demo"""
    ROW.update(ROW2); WAY.update(WAY2); RUN.update(RUN2); PLAN.update(PLAN2); B.ALL = NEW; B.STOP = STOP2; B.FALLS = FALLS2; old = B.numbers
    B.numbers = lambda b: [(s, l, nn(n)) for s, l, n in zip(STF, LNF, FAST[b].split())] if b in FAST else old(b)


def rhythm2(D):
    for b in NEW:
        s = b in STOP2; hot = b in HOT; lean = b in LEAN; z = b not in FALLS2; f = b in FAST; ks = (0, 4, 8) if s else (0, 4, 8, 12)
        thump(D, b, ks, 1., f1=49, f0=235, hold=.056, dec=.092, length=.34, g=2.4, click=.50, real=.35); smack(D, b, (4,) if s else (4, 12), 1., .8, 1., rim_=1., crowd=.45 if not hot else .75, synth=1.)
        cut = (lambda p: p.replace(" ", "")[:12] + "....") if s else (lambda p: "".join("." if i in (7, 15) else c for i, c in enumerate(p.replace(" ", "")))) if f else (lambda p: p.replace(" ", "")[:15] + ".") if z else (lambda p: p)
        hats(D, b, cut("5363 5363 5363 5363"), "hh_c", "hat", -.3); hats(D, b, cut("..9. ..9. ..9. ..9."), "hh_o", "ohat", .22, .12) if b not in (16, 17) else None
        hits(D, b, cut("7446 4474 4644 7464"), "shaker_s", "shk", 1., .38); hits(D, b, cut("...5 .5.6 .5.4 .6.."), "rope_l", "ghosts", 1., -.15); hits(D, b, cut(".... ..5. ...5 ...."), "frame_sm", "skin", 1., .3)
        if hot: hits(D, b, cut("5.65 5.65 5.65 5.65"), "tamb2", "tamb", .9, .48)
        if b in (20, 21, 22, 24, 25, 26, 27): hits(D, b, cut("4.55 4.56 4.55 4.67") if b < 24 else cut("5565 5575 5565 5677"), "rope", "ghosts", 1.25, -.05)                  # the rope drum of the alarm
        for st, v in ((0, .8), (5, .8), (9, .85), (12, .9), (14, 1.)) if z and not f else ((3, .8), (5, .85), (6, 1.), (11, .85), (13, .9), (14, 1.)) if f else (): D.add("iron", S.drum("fcym", .9, pitch=-14, length=.09) * 10, D.t(b, st), v, .35); D.add("iron", tick(v, -9, st), D.t(b, st), .6 * v, .1)
        if lean and b < 20:                                                         # skins of the dark bars: low, slow, uneven
            for st, v in ((3, .7), (6, .8), (11, .75), (14, .9)): D.add("skin", S.drum("tom_l", v, pitch=-3) * 10, D.t(b, st), 1.1 * v, -.25); D.add("skin", S.drum("frame", v, pitch=-2) * 10, D.t(b, st) + .006, .8 * v, .3)
        if f:
            for st, v in ((0, 1.), (3, .8), (6, .9), (8, 1.), (11, .8), (14, .9)): D.add("skin", S.drum("tom_l", v) * 10, D.t(b, st), 1.1 * v, -.2); D.add("skin", S.drum("tom_h", v) * 10, D.t(b, st) + .004, .7 * v, .25)
    for b0, L_ in ((16, 4), (20, 4), (24, 4), (30, 4), (34, 4)):
        for g, v in ((0, 1.), (20, .9), (36, .93), (48, .96), (56, 1.)): doom(D, b0 + g // 16, g % 16, v, 0); D.add("skin", S.drum("frame", .95) * 10, D.t(b0 + g // 16, g % 16) + .011, .7, .3)
    for b, st, v in ((28, 0, 1.), (28, 8, .9), (29, 0, 1.), (29, 4, 1.), (29, 8, 1.), (38, 0, 1.), (38, 6, .9)): doom(D, b, st, v, 0)
    for b, v, w in ((16, .55, .9), (20, .6, .6), (24, .9, .8), (28, .7, .7), (30, 1.15, 1.25), (32, .6, .6), (34, .5, .6), (36, .9, .8)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    D.add("boom", impact(3, 44., 1.5) * .9, D.t(30), 1.1)
    for b in (19, 23, 27, 33):
        for i, v in ((8, .5), (10, .6), (11, .6), (12, .75), (13, .8), (14, .9), (15, 1.)): (b == 27 and i in (15,)) or D.add("skin", S.drum("tom_l" if i > 11 else "tom_h", v) * 10, D.t(b, i), v, .2)
    D.add("rise", rise(D.beat * 3, 30)[: int(D.beat * 3 * SR)], D.t(30) - D.beat * 4, 1.1); D.add("rise", rise(D.beat * 2, 24), D.t(24) - D.beat * 2, .8); D.add("rise", rise(D.beat * 2, 36), D.t(36) - D.beat * 2, .6)
    L = basslines(D, BASS2, gate=.90); subline(D, L, bal=.6, g=2.0, dec=1.0, punch_=7, harm=.36); play_bass(D, L, iron, "synb", fc=280., env=1900., dec=.10, mouth=250.); play_bass(D, [(t, d, m + 12, None if to is None else to + 12, v) for t, d, m, to, v in L], iron, "synh", fc=420., env=3400., dec=.09, g=2.4, mouth=700.)
    for i, (t, d, m, to, v) in enumerate(L): q = m + 12 if m < 38 else m; D.add("arco", tagel(q, min(d, .22), v, i), t - .003, 1.)


def colours(D):
    """what only the new bars have"""
    # the alarm strings of the second census and of the panic: 16ths of violas and cellos on two notes that rub
    for b in list(range(20, 23)) + list(range(24, 28)):
        for i in range(16):
            if i in ((15,) if b < 24 else (7, 15)): continue
            c = low(b, i); D.add("chug", chug([c[1] + (12 if c[1] < 50 else 0), c[2]], .11, 1. if i % 4 == 0 else .62 if i % 2 else .78, D.k("al")), D.t(b, i) - .008)
    # one bowed voice above the drops and at the end: it holds the numbers the others only strike
    for b in (30, 31, 32, 36, 37):
        N = B.numbers(b); sg = [(D.t(b, s), D.d(b, s, l) * (.97 if i < 4 else .8), m + 12, 1., []) for i, (s, l, m) in enumerate(N)]; soloist(D, "sing", sg, idx=b)
        for y, t in sing([(t, d, m - 24, v, f) for t, d, m, v, f in sg], "kc_su", glide=.05, idx=b, bite="kc_st"): D.add("celli", y, t - .010, 1., .22)
    # the church bell: a slow toll while it sinks, alarm in the panic (it swings against the riff), one stroke on the empty mountain
    for b, st, n, v in [(16, 0, "E4", 1.), (17, 0, "D4", 1.), (18, 0, "C4", 1.), (19, 0, "B3", 1.), (19, 8, "B3", .8)] + [(b, st, n, v) for b in range(24, 28) for st, n, v in ((0, "E4", 1.), (4, "B3", .7), (8, "E4", .9), (12, "B3", .75))] + [(30, 0, "E3", 1.3), (34, 0, "E4", 1.), (38, 10, "D#4", 1.)]:
        D.add("bell", tower(nn(n) + 12 if b in range(24, 28) else nn(n), .95 * v, .55 if b in range(24, 28) else .9, int(st + b), crack=13.), D.t(b, st), 1., .3 if st % 8 else -.2); D.note("church bell", b, st, 3, nn(n), v)
    # the bells' slow countdown and the bag's drones go on as in the demo
    for b0, w in ((20, "B3 A3 G3 F3 E3"), (22, "C4 B3 A3 A3 F3"), (30, "B3 A3 G3 F3 E3"), (32, "B3 A3 G3 E3 B3"), (36, "D4 C4 B3 A3 G3")):
        for i, (g, n) in enumerate(zip((0, 10, 18, 24, 28), w.split())):
            b, st = b0 + g // 16, g % 16; D.add("bell", tower(nn(n) + 12, .9, .42, i, crack=9.), D.t(b, st), 1., (-.25, .3, -.15, .2, 0.)[i]); D.add("bell", play("tube", nn(n) + 12, .5, 1., i, .3, tilt=False) * 5, D.t(b, st), .6); D.note("bells", b, st, 2, nn(n) + 12, .9)
    for b in NEW:
        if b in FALLS2 or b in (34, 35): continue
        r = low(b, 0); bagdrone(D, "drone", D.t(b), D.d(b, 0, 14.8), [x if x > 54 else x + 12 for x in r[:2]], 1.25 if b in (16, 17, 18) else 1.)


RIDES2 = {k: list(v) for k, v in RIDES.items()}
for k, q in dict(stack=[(0, 0.), (16, -7.), (20, -2.), (24, 0.), (30, 1.), (34, -8.), (36, .5)], bows=[(0, 0.), (16, -2.), (20, 0.), (34, -4.), (36, 0.)], wire=[(16, -.5), (20, .6), (34, 0.), (36, .6)], gurdy=[(16, 2.2), (20, .5), (24, 0.), (30, .8), (34, 1.5), (36, .5)], synb=[(16, 1.6), (20, .7), (30, 1.2), (34, .5), (36, .9)], synh=[(16, 1.5), (20, 1.), (34, .5), (36, 1.)], sub=[(30, .7), (34, .4)], clap=[(16, 0.), (20, .7), (30, 1.2), (34, 0.), (36, .7)], snare=[(16, 0.), (20, .7), (30, 1.2), (34, 0.), (36, .7)], drone=[(16, 3.), (20, 0.)], doom=[(16, 1.5), (20, .5), (30, 1.5), (34, .5)]).items(): RIDES2[k] = RIDES2.get(k, [(0, 0.)]) + [x for x in q if x[0] >= 16]
T2 = dict(T, tamb=-28.5, sing=-21.5, celli=-25.5, chug=-24.); FX2 = dict(FX, tamb=dict(hp=3500, lp=12000), sing=dict(hp=220, room=.22, plate=.28, echo=.06, eq=[("peak", 2900, 1., -2.5)]), celli=dict(hp=120, room=.2, plate=.16, pump=.2), chug=dict(hp=110, soft=-3, punch=2, room=.12, pump=.35))


# ---- the desk: the demo's own faders, frozen ----------------------------------------------------------------------------------------------------
_G = {}
def frozen(D, table, learn):
    """lep.mixdown, except that every loudness trim is learnt on the demo and then only applied. New buses are trimmed on themselves"""
    real = lep.level; cur = {}
    def lev(x, target, M=None):
        k = (cur["b"], cur["i"]); cur["i"] += 1
        if k in table: return x * table[k]
        import pyloudnorm as pyln
        l = pyln.Meter(SR).integrated_loudness(x); g = 1. if not np.isfinite(l) else db(target - l)
        if learn: table[k] = g
        return x * g
    lep.level = lev; job = lep._busjob
    def busjob(b): cur.update(b=b, i=0); return job(b)
    lep._J.update(D=D, T=T2, FX=FX2); names = [b for b in D.bus if np.abs(D.bus[b]).max() > 0]; pre = {b: busjob(b) for b in names}; lep.level = real; return pre


def desk(D, pre, rides):
    n = D.n; pm = lambda d, h=.03, r=.15: pump(n, D.kicks, d, h, r, 1.35)[:, None]; out = {}; rm = np.zeros((n, 2)); pl = np.zeros((n, 2)); ec = np.zeros((n, 2))
    def ride(q): r = np.zeros(n); [r.__setitem__(slice(max(int(D.t(b) * SR) - 120, 0), None), g) for b, g in q]; return db(np.convolve(np.pad(r, 240, "edge"), np.ones(240) / 240, "same")[240:-240])[:, None]
    for b, y in pre.items():
        f = FX2.get(b, {})
        if b in rides: y = y * ride(rides[b])
        if f.get("pump"): y = y * pm(f["pump"], f.get("hold", .03), f.get("rel", .15))
        for k, z in (("room", rm), ("plate", pl), ("echo", ec)):
            if f.get(k): z += y * f[k]
        out[b] = y
    d = D.beat * D.__dict__.get("echo", .75); out["space"] = verb(rm, .42, .004, 1.1, 5, .30) + verb(pl, D.__dict__.get("t60", 1.3), .016, .9, 9, None, 320, 8500) * pm(.45) + pingpong(ec, d, .32, 3600, 400) * pm(.35); g = np.ones(n)
    for b in (3, 15, 29, 38): i0, i1 = int(D.t(b, 13) * SR), min(int(D.t(b + 1) * SR), n); g[i0:i1] = np.linspace(1, .12, i1 - i0)
    out["space"] = out["space"] * db(-1.0) * g[:, None]; return out


def demo(length):
    samp.reset(); D = Court(B.NAME, BPM, SW, length, 0); D.t60 = 1.5; D.echo = .75; B.rhythm(D); B.riff(D); B.tower_(D); return D


def pack():
    """writes every recording the song plays to ./samples (samp.pack, another folder)"""
    real = samp.os.path.normpath
    samp.os.path.normpath = lambda p: H + "/samples" if p.endswith("../samples") else real(p)
    try: samp.pack(samp.USED)
    finally: samp.os.path.normpath = real
    print(len(samp.USED), "instruments,", sum(len(v) for v in samp.USED.values()), "recordings")


def main():
    t0 = time.time(); table = {}; keep = B.ALL, B.STOP, B.FALLS; frozen(demo(B.LENGTH), table, True); D = demo(LEN); install(); rhythm2(D); B.riff(D); colours(D); print("notes %.0f s" % (time.time() - t0))
    P = desk(D, frozen(D, table, False), RIDES2); y, info = render.master(sum(P.values()), LUFS, CEIL, TONE); N = int(round(LEN * SR)); r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); y[:24] *= np.linspace(0, 1, 24)[:, None]; out = os.environ.get("CENSUS_TMP", H) if "--tmp" in sys.argv else H; f = f"{out}/{NAME}.wav"
    y = y[:N]; sf.write(f, y, SR, subtype="PCM_24"); a, _ = sf.read(f"{H}/../demos_abc/B_COUNTDOWN_TO_ZERO_MUSIC_ONLY.wav"); d = np.abs(y[: len(a)] - a); print(info, "against the approved demo, first 15 s: largest difference %.1e (%.0f dB)" % (d.max(), 20 * np.log10(np.sqrt(np.mean(d ** 2)) / np.sqrt(np.mean(a ** 2)) + 1e-12)))
    if "--stems" in sys.argv: s = os.environ["CENSUS_TMP"] + "/stems/" + NAME; os.makedirs(s, exist_ok=True); [sf.write(f"{s}/{b}.wav", v[:N], SR, subtype="FLOAT") for b, v in P.items()]
    for b, st, w, k in ((0, 0, "5 4 3 2 1 - : the riff", 3), (3, 0, "six even steps", 2), (3, 12, "ZERO 1", 3), (4, 0, "DROP 1", 3), (7, 0, "eight even steps", 2), (8, 0, "the count starts higher", 2), (12, 0, "home", 2), (15, 0, "six even steps", 2), (15, 12, "ZERO 2", 3), (16, 0, "THE RIFF SINKS", 3), (20, 0, "second census", 2), (24, 0, "TWICE AS FAST", 3), (28, 0, "the riff once more", 2), (29, 0, "six five four three two one", 3), (29, 12, "ZERO: the village", 3), (30, 0, "DROP 2", 3), (34, 0, "2027", 3), (36, 0, "everything", 2), (38, 0, "six even steps", 3), (38, 12, "ZERO: you", 3)): D.mark(b, st, w, k)
    sec = [("hook", 0, 4), ("count", 4, 8), ("pattern", 8, 12), ("kneel", 12, 16), ("sinks", 16, 20), ("second census", 20, 24), ("panic", 24, 28), ("to zero", 28, 30), ("drop 2", 30, 34), ("2027", 34, 38), ("zero", 38, 39)]
    json.dump(dict(file=NAME + ".wav", bpm=BPM, key=KEY, bars=NBF, seconds=LEN, beats=[round(k * D.beat, 4) for k in range(NBF * 4)], sections=[dict(name=n, bars=[a + 1, z], t0=round(D.t(a), 4), t1=round(D.t(z), 4)) for n, a, z in sec], cues=D.marks, kicks=[round(k, 4) for k in sorted(D.kicks)], notes=D.log), open(f"{out}/{NAME}_BEATS.json", "w"), indent=0); print("all %.0f s" % (time.time() - t0)); "--pack" in sys.argv and pack(); return D


if __name__ == "__main__": main()
