"""V1.1: the brass section, played by phrase and not by note. The notes are those of V1; what is new is how they are blown:
- a note that follows without a gap is SLURRED: no new tongue, the pitch moves over in 25 ms, only a trace of the valve; a free note is tongued, a hair flat, and settles
- soft notes use soft recordings, loud ones loud recordings; the pick-ups are light, the landings speak, then settle, long ones swell
- the louder, the brighter (as in a real horn): the tone opens and closes with the breath
- three players with their own takes, timing and intonation; an old trombone an octave below"""
from flu import *
FC, FLOOR, TONGUE = 1700, .38, .72                                   # where the dark side of the tone ends, how much light a quiet note keeps, how hard a free note is tongued


def _contour(d, kind, v):
    """the breath: pick-up (light, short), landing (accent, settles), long (accent, settles, swells)"""
    n = int((d + .10) * SR); t = np.arange(n) / SR; a = .80 + .20 * np.exp(-t / .070)
    if kind == "long": a = a + .22 * np.clip((t - .10) / max(d - .12, .05), 0, 1) ** 1.5
    if kind == "pick": a = .85 + .15 * np.exp(-t / .040)
    r = .055 if kind != "pick" else .030; return a * np.where(t < d, 1., np.cos(np.clip((t - d) / r, 0, 1) * np.pi / 2) ** 2)
def player(seq, C, seat=0, low=False, tone=1., human=1.):
    """one horn for a whole line -> list of (mono wave, start in seconds)"""
    o = []
    for i, e in enumerate(seq):
        r = rng("seat", seat, low, e["bar"], e["s"]); pr = seq[i - 1] if i else None; nx = seq[i + 1] if i + 1 < len(seq) else None; six = C.beat / 4
        tied = pr is not None and abs(e["t"] - pr["t"] - pr["d"]) < .012; pick = e["d"] < .16 and nx is not None and abs(nx["t"] - e["t"] - e["d"]) < .012; long_ = e["d"] > .24; kind = "pick" if pick else "long" if long_ else "land"
        m = e["m"] - (12 if low else 0); v = e["v"] * (1 + human * r.uniform(-.05, .05)); loud_ = v * (.88 if pick else 1.); d = max(e["d"] * (.97 if pick else .90 if long_ else .82), .075); T = np.arange(0, d + .35, .004)
        b = human * r.uniform(-.045, .045) + np.zeros(len(T)); b -= (0. if tied else .16) * np.exp(-T / .045)                                     # intonation; a tongued note starts a hair flat
        if "s" in e["fl"]: q = np.clip((T - .12) / .10, 0, 1); b += .75 * q * (.5 - .5 * np.cos(TAU * np.cumsum(np.full(len(T), .004) * (6.6 + 1.3 * q)))) if seat == 0 else .20 * q * np.sin(TAU * 5.4 * T)          # only the leader shakes, faster and faster
        elif long_ or "~" in e["fl"]: b += (.17 + .05 * seat) * np.clip((T - .13) / .14, 0, 1) * np.sin(TAU * (5.3 + .3 * seat) * T + seat)
        bend = list(zip(T, b)); frm = (pr["m"] - (12 if low else 0)) if tied else None; hard = loud_ > .86; st_, lg = (("ot" if hard else "ot2"), "ot_l") if low else (("tp" if hard else "tp2" if loud_ > .7 else "tp1"), "tp_l" if hard or long_ else "tp_s")
        body = S.play(lg, m, d, 1., i + seat, .10, bend, start=.07 if tied else .03, att=.022 if tied else .016, tilt=False, frm=frm, glide=.026); tongue = S.play(st_, m, min(d, .20), 1., i + 2 * seat, .09, bend, tilt=False, frm=frm, glide=.026)
        y = mixin((body, .95, 0), (tongue, .30 if tied else TONGUE, 0)); c = _contour(d, kind, v); c = np.pad(c, (0, max(0, len(y) - len(c))))[: len(y)]; y = y * c * loud_
        # brightness follows the breath
        w = np.clip((c * loud_ - .45) / .55, 0, 1) ** 1.1; w = np.convolve(np.pad(w, (240, 240), "edge"), np.hanning(481) / np.hanning(481).sum(), "valid"); dark = lp(y, FC if not low else 1100, 1); y = dark + (y - dark) * (FLOOR + (1 - FLOOR) * w) * tone
        late = (0. if seat == 0 else .007 + .006 * seat) + human * r.uniform(-.004, .004) + (.003 if pick else 0.); o.append((y, e["t"] + late))
    return o
def section(add, seq, C, seats=((1., 0.), (.34, -.65), (.30, .65)), low=.34, warm=.55):
    """leader in the middle, two colleagues well behind him left and right, a trombone below"""
    L = Bus(C.n)
    for k, (g, p) in enumerate(seats):
        for y, t in player(seq, C, k): L.add("x", st(y, p), t, g)
    if low:
        for y, t in player(seq, C, 3, True): L.add("x", st(y, .12), t, low)
    x = L["x"] * 1.7; x = over(x, lambda u: (np.tanh(warm * u + .06) - np.tanh(.06)) / warm)          # a breath of tape: even overtones, nothing audible as distortion
    add(x)
def soft_top(x, f=(2600, 7000), most=5., ref=None):
    """takes the edge off only while it cuts: the band 2.6 to 7 kHz steps back when it stands out"""
    k = env(bw(x.mean(1), "band", f, 2, True), .003, .06); r = np.percentile(k[ref] if ref is not None else k, 82) + 1e-9; q = np.clip((k / r - .55) / .9, 0, 1); return x - bw(x, "band", f, 1, True) * (1 - db(-most * q))[:, None]
def low_brass(ms, d, v=1., i=0, frm=None):
    """trombones and tuba in open fifths, not quite together, each with his own attack; the last one a little late and a little softer"""
    o = []
    for j, m in enumerate(ms):
        r = rng("lb", i, j); g = v * (1. - .08 * j) * (1 + r.uniform(-.05, .05)); c = r.uniform(-.05, .05); T = np.arange(0, d + .3, .004); b = c + (frm if frm else -.3) * np.exp(-T / (.05 if frm else .03)); D = max(d * .92, .10); bend = list(zip(T, b))
        a = S.play("ot" if g > .75 else "ot2", m, min(D, .24), 1., i + j, .10, bend, tilt=False); y = a if D < .2 else mixin((a, .75, 0), (S.play("ot_l", m, D, 1., i + j, .11, bend, start=.03, att=.02, tilt=False), .75, 0)); o.append((st(y, (-.45, .45, 0.)[j % 3]), g, int(max(0., .004 * j + r.uniform(0, .006)) * SR)))
    t = S.play("tu", ms[0] if ms[0] >= 36 else ms[0] + 12, max(min(d, .3), .12), 1., i, .08, tilt=False); o.append((st(t, 0.), .45 * v, 60)); y = mixin(*o); dark = lp(y, 1300, 1); return dark + (y - dark) * .8
