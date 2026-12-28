"""THE FIRE THAT NEVER EXISTED (Italian Hall, 1913): the instruments. First half: the theatre band of THE GREAT LAFAYETTE (frozen copy); second half ("new for this episode"): music box, sleigh bells, solo violin, accordion lead, shout helpers.
Real recordings: upright pianos, grand piano, violins, violas, cellos, accordion, double bass, electric bass, tuba, kalimba, glockenspiel, sleigh bells, triangle, wood blocks, ratchet, drums, hands. Synthesised: bodies of the kicks, synth part of the basses, the steel tines of the music box, saws under the leads, part of the claps and hats."""
from studio import *
from studio import _bend, _legato, _curve, _gate


# ================================================================ keys and pipes
def _pipe(m, d, v, kind, i, trem, scoop=.35):
    """one small organ pipe: it speaks with a puff of air (chiff) a little flat, then stands; a long note trembles with the bellows"""
    t = tt(d + .05); r = rng("pipe", kind, i % 9, round(m)); f = hz(m + float(r.uniform(-.035, .035)) - scoop * np.exp(-t / .011) + trem * np.clip((t - .10) / .10, 0, 1) * np.sin(TAU * 6.6 * t + i)); ph = TAU * np.cumsum(f) / SR; y = np.zeros(len(t)); H = dict(stop=(1, .02, .30, .01, .10, 0, .03), open=(1, .42, .20, .09, .04, .02), reed=(1, .75, .62, .50, .38, .30, .22, .17, .12, .08))[kind]
    for k, a in enumerate(H, 1):
        if a and hz(m) * k < 15000: y += a * np.sin(k * ph + float(r.uniform(0, 6))) * (1 - np.exp(-t / (.012 / k ** .4)))
    c = bp(r.standard_normal(len(t)), min(hz(m) * 1.6, 6000), min(hz(m) * 5, 11000)) * (np.exp(-t / .013) * .9 + .035); y = y / sum(H) * 2.2 + .22 * c * v; return y * np.where(t < d, 1, np.cos(np.clip((t - d) / .035, 0, 1) * np.pi / 2) ** 2) * v
def bell(m, v=1., i=0, dec=.32): return S.play("glock", m, .55, 1., i, .3, tilt=False) * np.exp(-np.arange(int(.85 * SR)) / SR / dec) * v
def fair(m, d, v=1., i=0, frm=None, trem=.10, four=.5, low=.2, reeds=.6, wood=.2):
    """the fairground organ: ranks of real pipes at 8 foot and 4 foot (Renaissance organ), a great organ an octave lower, the reed rank (a button accordion, the nearest real recording), a puff of small wooden pipes left and right; long notes tremble with the bellows"""
    D = max(d * .92, .085); T_ = trem if d > .3 else 0; b = _bend(D, frm and frm - m, None, T_, .06); P = lambda k, n, q=0: S.play(k, n, D, 1., i + q, .05, b, tilt=False, att=.004)
    y = [(st(P("renf", m), -.10), 1., 0), (st(P("ren8", m, 1), .15), .55, 0)]
    if four: y += [(st(P("renf", m + 12), .2), four, 20), (st(P("ren4", m + 12, 1), -.3), .5 * four, 50)]
    if low: y += [(st(P("renf", m - 12), 0.), low, 0), (st(P("organ", m - 12), 0.), low * .6, 0)]
    if reeds: y.append((st(S.play("acc", m if m <= 79 else m - 12, D, 1., i, .05, b, tilt=False, att=.006, start=.02), .35), reeds, 30))
    if wood: y += [(st(_pipe(m + 12, D, 1., "stop", i, T_), -.6) * .1, wood, 60), (st(_pipe(m + 12, D, 1., "open", i + 1, T_), .6) * .1, wood, 200)]
    return mixin(*y) * v
def accord(ms, d, v=1., i=0, p=0., spread=.35):
    """button accordion: real reeds, two an octave apart (so it is fingered an octave below the written note); short chords are cut by the bellows"""
    o = []
    for j, m in enumerate(ms):
        x = S.play("acc", m - 12, max(d, .07), 1., i + j, .045, tilt=False, att=.006, start=.02); o.append((st(x, p + spread * (j - (len(ms) - 1) / 2) / max(len(ms) - 1, 1) * 2), 1 / len(ms) ** .5, 40 * j))
    return mixin(*o) * v
def pipes(ms, d, v=1., i=0, ped=None, rel=.10, wide=.6):
    """the great organ of the theatre: two registrations of a real pipe organ, the pedal below"""
    o = []
    for j, m in enumerate(ms):
        p = wide * ((j / max(len(ms) - 1, 1)) * 2 - 1); o += [(st(S.play("organ", m, d, 1., i + j, rel, tilt=False, att=.008), p), 1 / len(ms) ** .5, 30 * j), (st(S.play("organ_q", m + 12 if m <= 83 else m, d, 1., i + j, rel, tilt=False, att=.012), -p), .45 / len(ms) ** .5, 200), (st(S.play("renf", min(m, 87), d, 1., i + j, rel, tilt=False, att=.006), -p * .5), .5 / len(ms) ** .5, 90)]
    if ped is not None: o.append((st(S.play("ped", ped, d, 1., i, rel, tilt=False, att=.012), 0.), .8, 0))
    return mixin(*o) * v
def piano(m, d, v=1., i=0, oct_=.45, ring=.18, grace=None, old=.8):
    """an old upright in a theatre bar, a concert grand standing behind it, the octave above; grace = the finger slips off the key below"""
    D = max(d, .08); P = lambda k, n, q=0: S.play(k, n, D, 1., i + q, ring, tilt=False)
    y = [(st(P("kpno", m), -.2), old, 0), (st(P("piano_m", m), .2), .8, 40)]
    if oct_: y += [(st(P("piano_m", m + 12, 1), .3), oct_, 60), (st(P("kpno", m + 12, 1), -.3), oct_ * .5, 130)]
    if grace is not None: y.append((st(S.play("kpno", grace, .045, .8, i, .03, tilt=False), 0.), .6, -int(.042 * SR)))
    lead = min(q[2] for q in y); y = [(a, g, o - lead) for a, g, o in y]; return mixin(*y) * v, -lead / SR


# ================================================================ bows, plucks, brass
def spic(m, v=1., i=0, sec=("vn_sp",), solo=.5, ring=.26):
    """a section that bounces the bow; the strokes ring out (cut short they sound like a cheap keyboard)"""
    o = [(st(S.play(k, m, ring, 1., i + 3 * j, .12, tilt=False), (-.35, .35, 0)[j % 3]), 1., 70 * j) for j, k in enumerate(sec)]
    if solo: o.append((st(S.play("vsolo_sp", m, ring, 1., i, .12, tilt=False), .1), solo, 0))
    return mixin(*o) * v
def pizz(m, v=1., i=0, ring=.40): sec = "vn_pz" if m >= 62 else "va_pz" if m >= 52 else "vc_pz"; return mixin((st(S.play(sec, m, ring, 1., i, .2, tilt=False), -.3), 1., 0), (st(S.play("vsolo_pz", max(m, 55), ring, 1., i, .2, tilt=False), .35), .6, 120)) * v
def fiddles(seq, idx=0, vib=.20):
    """violins that sing: a section in unison with a soloist, notes tied by a slide"""
    a = _legato("vn_su", seq, .10, .05, .10, .04, idx, 3., .015, 0.); b = _legato("violin", seq, .10, .06, .08, .04, idx + 1, 4., .010, vib); return mixin((st(a, -.35), .9, 0), (st(b, .25), 1., 0))
def brass(ms, d, v=1., i=0, fall=0., low=True, sus=False):
    """a stab: trumpets on top, trombones below, tongued hard; fall = the lips let go at the end"""
    o = []; D = max(d, .07); T = np.arange(0, D + .35, .01); b = list(zip(T, -fall * np.clip((T - .55 * D) / (.45 * D + .12), 0, 1) ** 1.5)) if fall else None
    for j, m in enumerate(ms):
        p = .55 * ((j / max(len(ms) - 1, 1)) * 2 - 1); hi = m >= 60
        o.append((st(S.play("tpt" if hi else "tbn", m, min(D, .30), 1., i + j, .10 if not fall else .16, b, tilt=False), p), 1. if hi else .9, 25 * j))
        if sus or d > .22 or fall: o.append((st(S.play("tpt_s" if hi else "tbn_s", m, D, 1., i + j, .09 if not fall else .2, b, tilt=False, att=.012, start=.03), -p), .8, 25 * j))
    return mixin(*o) / len(ms) ** .5 * v
def horn(seq, who="tpt", idx=0, vib=.14, bite=.6, sax=0):
    """a soloist of the swing band, every note tongued, the long ones scooped up from below ('<'), shaken at the end ('~') or falling off ('f'); who = 'tpt' or 'sax' (a tenor, written an octave higher)"""
    lg, sh, tr = ("tpt_s", "tpt", 0) if who == "tpt" else ("ts_vb", "ts_st", -12); z = [dict(e, m=e["m"] + tr, frm=None if e["frm"] is None else e["frm"] + tr, to=e["m"] + tr - 5 if "f" in e["fl"] else None, d=e["d"] * .88) for e in seq]; y = _legato(lg, z, .06, .03, .05, .02, idx, 2.5, .006, vib, 5.6); t0 = z[0]["t"]
    for i, e in enumerate(z): x = S.play(sh, e["m"], min(e["d"], .16), 1., idx + i, .08, tilt=False); o = int((e["t"] - t0) * SR); n = min(len(x), len(y) - o); y[o:o + n] += x[:n] * bite * e["v"]
    return y
def shells(ms, d, v=1., i=0): return mixin(*[(st(S.play("tbn" if j == 0 else "ts_st", m, max(d, .07), 1., i + j, .07, tilt=False), (-.4, .4, 0)[j % 3]), 1., 30 * j) for j, m in enumerate(ms)]) / len(ms) ** .5 * v              # the section in the back row: trombone and saxophones, short and low


# ================================================================ lows
def floor_(m, d, v=1.): t = tt(d + .03); return _gate(np.sin(TAU * hz(m) * t) * (.75 + .25 * np.exp(-t / .1)), t, d, .014) * v                     # a plain sine under a bass note that jumps up an octave, so that the floor stays
def tubaoom(m, d, v=1., i=0): return S.play("tuba", m, max(d, .12), 1., i, .06, tilt=False) * v
def bounce(m, d, to=None, frm=None, v=1., g=1.9, sub=.8):
    """V1: a rubber ball: square and saw through a filter that opens late and shuts at once ('boing'), a round sine below, the pitch jumps up into every note"""
    t, p = _curve(m, d, to, frm, .50, .40, -4., .011, .045); f = hz(p); x = .7 * osc_pulse(f, np.full(len(f), .5), .25) + .35 * osc_saw(f, .1); e = np.clip(t / .012, 0, 1) * np.exp(-np.maximum(t - .012, 0) / .055); y = ladder(x * .55, np.clip(210 + 1750 * v * e + 260 * np.exp(-t / .2), 60, 8000), .38, 1.5); y = drive(y, g, .12) + sub * .45 * np.sin(TAU * np.cumsum(f) / SR); return _gate(y * (.66 + .34 * np.exp(-t / .12)), t, d, .016) * v
def stand(m, d, v=1., i=0, frm=None): return S.play("upright", m, max(d, .1), 1., i, .05, tilt=False, frm=frm, glide=.05) * v           # the real double bass over the synthetic one: wood and finger
def growl(m, d, v=1., i=0): return S.play("jbass", m, max(d, .08), 1., i, .03, tilt=False) * v
def saws(m, d, v=1., frm=None, base=500., env_=2600., dec=.11, sub=.3, cents=.09):
    """the modern layer under an old lead: three saws, a filter that closes"""
    n = int((d + .05) * SR); t = np.arange(n) / SR; p = np.full(n, float(m))
    if frm is not None: q = np.clip(t / .05, 0, 1); p += (frm - m) * (1 - q * q * (3 - 2 * q))
    x = np.stack([osc_saw(hz(p + c), a) for c, a in ((-cents, .1), (0., .43), (cents, .77))]); y = np.stack([.9 * x[0] + .6 * x[1], .6 * x[1] + .9 * x[2]], 1) * .3 + sub * .5 * np.sin(TAU * np.cumsum(hz(p)) / SR)[:, None] * .5; e = np.clip(base + env_ * v * np.exp(-t / dec), 60, 9000)
    y = np.stack([ladder(np.ascontiguousarray(y[:, c]), e, .15, 1.2) for c in (0, 1)], 1); return ends(y * np.where(t < d, 1, np.cos(np.clip((t - d) / .05, 0, 1) * np.pi / 2) ** 2)[:, None], .002, .003) * v


# ================================================================ drums and hands
def clap(i=0, v=1., real=1., snare=.7, rim=0., snap=0.):
    r = rng("clap", i); u = rms1; t = tt(.24); n = np.zeros(len(t)); B = (0., .0095, .0185, .027)
    for j, b in enumerate(B): q = np.maximum(t - b, 0); n += (t >= b) * r.standard_normal(len(t)) * np.exp(-q / (.062 if j == 3 else .0042)) * (1. if j == 3 else .85)
    n = u(hp(bp(n, 850, 8000), 500)); m = [(st(n, 0.), .75, 0), (st(u(hp(S.drum("clap_g", .92, idx=i), 420)), -.6), .7 * real, r.uniform(0, 90)), (st(u(hp(S.drum("clap_w0", .95, idx=i), 500)), .6), .7 * real, r.uniform(40, 160)), (st(u(hp(S.drum("clap_1", .99, idx=i), 500)), 0.), .7 * real, 0), (st(u(hp(S.drum("sn", .97, idx=i), 170)), 0.), snare, 0)]
    if rim: m.append((st(u(hp(S.drum("sn_rim", .97, idx=i), 200)), 0.), rim, 0))
    if snap: m += [(st(u(hp(S.drum("snap", .9, idx=i), 700)), -.5), snap, 0), (st(u(hp(S.drum("snap", .9, idx=i + 1), 700)), .5), snap, 130)]
    y = mixin(*m); k = .32; return over(y, lambda q: k * np.tanh(q / k)) * v
def rope(v=1., i=0, p=0.): return hp(S.drum("rope", min(.99, .2 + .8 * v), pitch=p, idx=i), 160) * v                                         # field drum of a circus band
def choke(v=1., i=0, p=0., length=.16): y = S.drum("bo", .9, pitch=p, idx=i, length=length); return ends(rms1(hp(y, 700), .06), .0004, .06) * v     # hand cymbals, caught at once
def cym(v=1., i=2, p=0., tail=.6): y = S.drum("piatti", .95, pitch=p, idx=i); return rms1(hp(y, 600), .1) * np.exp(-np.arange(len(y)) / SR / tail) * v
def tam(v=1., i=0): return hp(S.drum("tamb2", .9, idx=i), 2500) * v
def tick(v=1., i=0, p=0.): return S.drum("wood", .9, pitch=p, idx=i) * v
def big(v=1., i=0, p=0., length=.5):
    """a concert bass drum with the skin of a tom in front"""
    a = S.drum("gran", .9, pitch=p, idx=i, length=length); b = S.drum("tang_t", .95, pitch=p, idx=i, length=.3); return mixin((hp(a, 40), 1., 0), (hp(b, 90), .9, 0)) * v
def timp(m, v=1., i=0):
    if not hasattr(timp, "f"): timp.f = [S.f0_near(x, 43, .05, .6, 9) for x in S.takes("timp")[-1]]
    k = i % len(timp.f); return hp(S.drum("timp", .95, pitch=float(np.clip(m - timp.f[k], -9, 9)), idx=k), 60) * v
def applause(d, peak=.35, dens=150, seed=1, close=.4):
    """an audience: single claps of real hands, each person at an own speed and place, thinning out"""
    n = int((d + .3) * SR); y = np.zeros((n, 2)); r = rng("hands", seed); P = int(dens / 5.2)
    for q in range(P):
        rate = r.uniform(3.9, 6.2); t = r.uniform(0, 1 / rate); pan_ = r.uniform(-.95, .95); g = r.uniform(.35, 1.) ** 1.5; k = ("clap_1", "clap_g")[q % 2]; pit = r.uniform(-4, 4); stop = d * r.uniform(.45, 1.05); j = 0
        while t < min(d, stop): x = S.drum(k, .95 if q % 3 else .5, pitch=pit, idx=int(r.integers(0, 6)), length=.09); x = lp(hp(x, 500), 2600 + 4200 * g); i = int(t * SR); m = min(len(x), n - i); y[i:i + m] += st(x[:m] * g * r.uniform(.7, 1.1), pan_) * .8; t += (1 / rate) * r.uniform(.88, 1.12); j += 1
    w = np.arange(n) / SR; e = np.clip(w / .02, 0, 1) * np.where(w < peak, 1, np.exp(-(w - peak) / (d * .42))); return y * e[:, None]
def far(y, f=190): return lp(y, f, 2)                                                                                                    # a drum behind the curtain


# ================================================================ new for this episode
class Hall(Clock):
    """the preview's clock: the drop stands at a chosen second (the piece starts inside a beat, with the pick-up of the tune); from bar `dk` on (the dark half) everything lies `ex` beats later, so that a half bar can be pushed in for the shout"""
    def __init__(s, bpm, drop, bars, swing=.5, dk=7, ex=0): super().__init__(bpm, drop * bpm / 60, bars, swing); s.dk, s.ex = dk, ex; s.end += ex * s.beat; s.n = int((s.end + 1.5) * SR)
    def t(s, bar, x=0.): return super().t(bar, x) + (s.ex * s.beat if bar >= s.dk else 0.)
    def kicks(s): return sorted({round(float(s.t(b, k)), 6) for b in range(s.bars) for k in list(range(0, 16, 4)) + (list(range(16, 16 + 4 * s.ex, 4)) if b == s.dk - 1 else [])})


def sleigh(v=1., i=0): return hp(S.drum("sleigh", (.4, .9)[i % 2], idx=i // 2, length=.16), 2600) * v
def tri(v=1., i=0, open_=False): return S.drum("tri" if open_ else "tri_m", .8, idx=i) * v
def cog(v=1., i=0, p=0.): return S.drum("ratch_t", .8, pitch=p, idx=i) * v                                                             # one tooth of a clockwork
def tine(m, d=1.1, v=1., i=0, worn=0., wow=0., mute=1.):
    """one steel tooth of a music box: a clamped bar (partials 1 : 6.27 : 17.55), the click of the pin, the wooden case. worn = every tooth has its own fault (always the same one, a tooth cannot heal): bent flat or sharp, buzzing; wow = the cylinder turns unevenly"""
    t = tt(d + .35); q = rng("tooth", round(m)); r = rng("pin", i % 5, round(m)); bent = float(q.uniform(-1, 1)); f = hz(m + .03 * bent + worn * .42 * (bent - .35)); slip = wow * (.55 * np.exp(-t / .05) - .30 * (1 - np.exp(-t / .35)))
    ph = TAU * np.cumsum(f * 2 ** (slip / 12)) / SR; tau = .62 * (1000 / f) ** .35 * mute; y = np.sin(ph + .02) * np.exp(-t / tau) + .30 * np.sin(2.003 * ph) * np.exp(-t / (tau * .45)) + .10 * np.sin(3.01 * ph) * np.exp(-t / (tau * .3))
    if f * 6.27 < 17000: y += .17 * np.sin(6.27 * ph + 1) * np.exp(-t / .055) + .04 * np.sin(6.31 * ph) * np.exp(-t / .16)
    if f * 17.55 < 19000: y += .05 * np.sin(17.55 * ph) * np.exp(-t / .016)
    pin = bp(r.standard_normal(len(t)), 2200, 7500) * np.exp(-t / .0022) * .16 + bp(r.standard_normal(len(t)), 420, 1300) * np.exp(-t / .013) * .22; y = y + pin
    if worn: y = y * (1 - .30 * worn * (.5 + .5 * np.sin(TAU * (27 + 9 * bent) * t)) * np.exp(-t / .5)); y = drive(y * .8, 1 + 2.4 * worn, .25 * worn)
    k = int(.03 * SR); e = np.where(t < d, 1, np.exp(-(t - d) / .06)); return ends(y * e, .0004, .02) * v * .3
def box(m, d=1.1, v=1., i=0, worn=0., wow=0., oct_=.28, wood=.5):
    """the music box: steel tines, a real glockenspiel for the metal in the air, a real kalimba (steel tongues on a wooden box) an octave below for the body"""
    y = [(st(tine(m, d, 1., i, worn, wow), -.12), 1., 0), (st(S.play("glock", m, .30, 1., i, .25, [(0, 0), (.5, -.3 * wow)], tilt=False), .3), .16 * (1 - .5 * worn), 60)]
    if oct_: y.append((st(tine(m + 12, d * .6, 1., i + 1, worn * .7, wow), .25), oct_, 40))
    if wood: y.append((st(S.play("kal", m - 12, .45, 1., i, .25, [(0, .4 * worn), (.06, 0), (.6, -.35 * wow)], tilt=False), 0.), wood, 0))
    return mixin(*y) * v
def wobble(x, depth=.0011, rate=.7, flut=.00018, frate=8.3):
    """a worn tape or cylinder: the whole bus is read at an uneven speed (seconds of excursion)"""
    n = len(x); t = np.arange(n) / SR; w = depth * (np.sin(TAU * rate * t) + .4 * np.sin(TAU * rate * 2.7 * t + 1)) + flut * np.sin(TAU * frate * t); p = np.clip(np.arange(n) - (w + depth * 1.5) * SR, 0, n - 1); return np.stack([np.interp(p, np.arange(n), x[:, c]) for c in range(x.shape[1])], 1)
def fiddler(seq, idx=0, vib=.22, bite=.75, sect=.35, grit=0.):
    """the village fiddler: a real solo violin, legato with slides, a real bounced stroke on every attack, a section of violins behind the soloist; grit = the bow is pressed"""
    a = _legato("vsolo_su", seq, .07, .05, .06, .03, idx, 3., .006, vib, 6.1); b = _legato("vn_su", seq, .08, .05, .10, .04, idx + 1, 3., .010, 0.); t0 = seq[0]["t"]; bow = np.zeros(len(a) + SR // 2)
    for i, e in enumerate(seq):
        x = S.play("vsolo_sp", e["m"], min(max(e["d"], .10), .22), 1., idx + i, .10, tilt=False, frm=e["frm"], glide=.05); y = S.play("vn_sp", e["m"], .16, 1., idx + i, .10, tilt=False); o = int((e["t"] - t0) * SR)
        for z, g in ((x, 1.), (y, .45)): z = z[: len(bow) - o]; bow[o:o + len(z)] += z * g * e["v"]
    if grit: a = drive(hp(a, 200) * 2.2, 1 + 2.5 * grit, .2) * .55
    return mixin((st(a, -.08), 1., 0), (st(b, -.45), sect, 0), (st(bow, .12), bite, 0))
def squeeze(seq, idx=0, v=1.):
    """the accordion plays a tune: real reeds, two registers, the bellows push every note"""
    o = []; t0 = seq[0]["t"]
    for i, e in enumerate(seq):
        d = e["d"] * .86; b = _bend(d, (e["frm"] - e["m"]) if e["frm"] else None, None, .10 if "~" in e["fl"] else 0, .05); k = int((e["t"] - t0) * SR); g = e["v"] * v
        for tr, a, p in ((-12, 1., -.2), (0, .45, .25)): x = S.play("acc", e["m"] + tr, d, 1., idx + i, .05, b, tilt=False, att=.006, start=.02); w = np.arange(len(x)) / SR; o.append((st(x * (.8 + .45 * np.exp(-w / .07)), p), a * g, k))
    return mixin(*o)
def ringmod(y, f, a): t = np.arange(len(y)) / SR; return y * (1 - a + a * np.sin(TAU * f * t))[:, None] if y.ndim == 2 else y * (1 - a + a * np.sin(TAU * f * t))
