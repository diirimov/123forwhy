"""NODDING SYNDROME: the instruments of the three previews. The scores are in v1_cursed.py, v2_uncontrollable.py and v3_village.py, the desk in desk.py.
Real recordings (all CC0): kalimbas from Tanzania and Kenya, nyunga nyunga, mbira, balafon, marimba, folk harp, strumstick, guitar, bobobo hand drums from Ghana, djembe, darbuka, congas, slit drum, gourd shaker, claves, claps, hats, bowed vibraphone, wine glass.
Synthesised: kicks, basses, the plucks of V2, chord stabs, crickets, risers. No voice of any kind apart from the narrator."""
from desk import *
from desk import _curve, _gate


# ================================================================ drums
def kick(f1=47., mid=95., knock=300., tm=.024, tk=.006, hold=.055, dec=.060, length=.34, g=1.7, click=.30, wood=.25, seed="k"):
    """club kick: a sine that falls in two stages, a knock in the chest, a beater, a trace of a real drum"""
    t = tt(length); f = f1 + mid * np.exp(-t / tm) + knock * np.exp(-t / tk) + 1500 * np.exp(-t / .0011)
    y = drive(np.sin(TAU * np.cumsum(f) / SR) * np.where(t < hold, 1., np.exp(-(t - hold) / dec)), g, .08)
    r = rng(seed); c = hp(r.standard_normal(len(t)), 2500) * np.exp(-t / .0020) + .7 * bp(r.standard_normal(len(t)), 900, 3500) * np.exp(-t / .006)
    b = hp(S.drum("kick_r", .98, idx=0)[: len(t)], 500); b = np.pad(b, (0, len(t) - len(b)))
    return ends(unit(y) + click * unit(c) * .55 + wood * unit(b) * np.exp(-t / .03), .0002, .02)


def clap(i=0, v=1., real=1., snare=.6, noise=.7, wood=0.):
    """real hands left, right and in the middle, a noise clap and a dry snare under them; wood = a woodblock inside"""
    r = rng("clap", i); t = tt(.26); n = np.zeros(len(t)); B = (0., .0095, .0185, .027)
    for j, b in enumerate(B):
        q = np.maximum(t - b, 0); n += (t >= b) * r.standard_normal(len(t)) * np.exp(-q / (.070 if j == 3 else .0042)) * (1. if j == 3 else .85)
    m = [(st(rms1(hp(bp(n, 850, 8000), 500)), 0.), noise, 0), (st(rms1(hp(S.drum("clap_g", .92, idx=i), 420)), -.6), .7 * real, r.uniform(0, 90)), (st(rms1(hp(S.drum("clap_w0", .95, idx=i), 500)), .6), .7 * real, r.uniform(40, 160)),
         (st(rms1(hp(S.drum("clap_1", .99, idx=i), 500)), 0.), .7 * real, 0), (st(rms1(hp(S.drum("sn", .97, idx=i), 170)), 0.), snare, 0)]
    if wood: m.append((st(rms1(S.drum("wood", .95, pitch=2, idx=i)), .1), wood, 0))
    k = .32; return over(mixin(*m), lambda q: k * np.tanh(q / k)) * v


def talk(p0, p1, dur=.26, v=1., i=0, t1=.13):
    """talking drum: one stroke while the arm squeezes the cords, so the skin slides from p0 to p1. A real conga skin bent in pitch, a faint tone under it"""
    n = int(dur * SR); t = np.arange(n) / SR; u = np.clip((t - .012) / t1, 0, 1); p = p0 + (p1 - p0) * u * u * (3 - 2 * u); x = S.takes("conga")[1][i % 6]
    y = S.interp(x, 1 + np.cumsum(2 ** ((p - 57.2) / 12)) - 2 ** ((p[0] - 57.2) / 12)) * np.minimum(np.exp(t / .11), 2.6); S.USED.setdefault(("kit", "conga"), set()).add(len(S.takes("conga")[0]) + i % 6)
    s = np.sin(TAU * np.cumsum(hz(p)) / SR) * np.exp(-t / .13) * np.minimum(t / .002, 1); return ends(rms1(hp(y, 90)) + .05 * s, .0003, .05) * v


def cricket(v=1., i=0, f=4300.):
    """one chirp: three short syllables, each drooping a little"""
    r = rng("cricket", i); f = f * float(r.uniform(.97, 1.03)); y = np.zeros(int(.12 * SR)); q = tt(.017); w = np.sin(np.pi * q / .017) ** .8 * np.sin(TAU * f * (q - .35 * q * q / .017 * .02)) * (.8 + .2 * np.sin(TAU * 260 * q))
    for k in range(3): a = int((.004 + .034 * k) * SR); y[a:a + len(w)] += w * (.7, 1., .85)[k]
    return y * .1 * v


def riser(d, f0=400., f1=5200., v=1., seed="r"):
    """air that is sucked into the drop; stops dead on it"""
    t = tt(d); u = t / d; o = []
    for c in (0, 1):
        n = rng(seed, c).standard_normal(len(t)); k = 24; y = np.zeros(len(t))
        for j in range(k): a, b = int(j * len(t) / k), int((j + 1) * len(t) / k); fc = f0 * (f1 / f0) ** ((j + .5) / k); w = np.interp(np.arange(len(t)), [a - (b - a), a, b, b + (b - a)], [0, 1, 1, 0]); y += bp(n, fc * .75, fc * 1.35, 1) * w * .7
        o.append(y)
    return ends(np.stack(o, 1) * (u ** 2.4)[:, None], .002, .006) * .1 * v


class Hands:
    """a percussion player: small, repeatable differences in strength and timing, never early"""
    def __init__(s, B, C, seed): s.B, s.C, s.r = B, C, rng("hands", seed)
    def __call__(s, bus, kit, bar, pat, pan=0., pitch=0., g=1., late=.0, loose=.004, **k):
        for x, v in grid(pat):
            v = v * float(s.r.uniform(.90, 1.06)); q = s.r.uniform(0, loose); y = S.drum(kit, min(.995, .15 + .85 * v), pitch=pitch + float(s.r.uniform(-.18, .18)), idx=int(s.r.integers(0, 12)), **k) if isinstance(kit, str) else kit(v, int(s.r.integers(0, 12)))
            s.B.add(bus, y, s.C.t(bar, x) + late + q, g * (v ** .6 if isinstance(kit, str) else 1.), pan)


# ================================================================ basses: (midi, seconds, slide to, slide from, strength)
def logbass(m, d, to=None, frm=None, v=1., knock=1., g=1.7):
    """V1: the hollow log of southern African dance music: a wooden knock, a pitch that drops into the note, a round tone that swells behind it"""
    t, p = _curve(m, d, to, frm, .45, .45, 9., .011, .05); ph = TAU * np.cumsum(hz(p)) / SR
    y = np.sin(ph + (.45 + 2.5 * v * np.exp(-t / .050)) * np.sin(ph)) + .42 * np.sin(2 * ph + 1.6 * np.exp(-t / .04) * np.sin(3 * ph)) * np.exp(-t / .16) + .16 * np.sin(5 * ph) * np.exp(-t / .035)
    y = drive(lp(y, 2400, 1) * .55, g, .10) + .42 * np.sin(ph) * (1 - .4 * np.exp(-t / .05)); w = S.drum("log_l", .9, pitch=-5, idx=int(m), decay=.03)[: len(t)]; y[: len(w)] += w * knock * 1.1
    return _gate(y * (.70 + .30 * np.exp(-t / .12)), t, d, .018) * v


def grinder(m, d, to=None, frm=None, v=1., open_=1., g=1.9):
    """V2: heavy electronic bass. Three saws through a filter that opens and shuts like a mouth on every note; a clean sine underneath keeps the bottom steady"""
    t, p = _curve(m, d, to, frm, .40, .50, 4., .007, .045); f = hz(p); x = .62 * osc_saw(f * .997, .1) + .62 * osc_saw(f * 1.003, .55) + .30 * osc_saw(f * 2.001, .3)
    fc = 150 + open_ * v * 1500 * np.exp(-t / .050) + open_ * 420 * np.sin(np.pi * np.clip(t / max(d, .05), 0, 1)) ** 2; y = ladder(x * .5, np.clip(fc, 60, 8000), .26, 1.6)
    return _gate((drive(y, g, .08) + .55 * np.sin(TAU * np.cumsum(f) / SR)) * (.74 + .26 * np.exp(-t / .1)), t, d, .010) * v


def roll(m, d, to=None, frm=None, v=1., warm=1.):
    """V3: a deep, round bass that rolls: three sines and a soft finger, no edges"""
    t, p = _curve(m, d, to, frm, .5, .45, 1.2, .012, .05); ph = TAU * np.cumsum(hz(p)) / SR
    y = np.sin(ph) + warm * (.50 * np.sin(2 * ph + .7 * np.sin(ph)) * (.35 + .65 * np.exp(-t / .09)) + .26 * np.sin(3 * ph) * np.exp(-t / .07) + .12 * np.sin(4 * ph) * np.exp(-t / .05)); y = drive(y * .5, 1.7, .06)
    n = bp(rng("roll", m).standard_normal(len(t)), 500, 1800) * np.exp(-t / .006) * .10; return _gate((y + n) * (.78 + .22 * np.exp(-t / .1)), t, d, .022) * v


# ================================================================ melody
def nail(y, lim=-21.):
    """a few of the thumb piano recordings carry a hard fingernail click above 9 kHz and their neighbours none, so single notes of a tune would tick: the click is held to the same level under the note everywhere"""
    h = hp(y, 9000, 2); r = 20 * np.log10(np.abs(h).max() / (np.abs(y).max() + 1e-12) + 1e-12); return y - h * (1 - 10 ** (min(0., lim - r) / 20))


def kalimba(m, d, v=1., i=0, frm=None, low=.35, ring=.55):
    """V1 lead: two real thumb pianos plucked as one (Tanzania, Kenya), a mbira an octave below for the dark wood, a round body tone, the thumbnail"""
    D = max(d, ring); b = [(0, frm - m), (.05, 0)] if frm else None; P = lambda k, n, z=0.: S.play(k, n, D, 1., i, .16, b, tilt=False, zone=z)
    y = [(st(P("kal_k", m)) if m <= 85 else st(P("kal_t", m)), .75, 0), (st(P("kal_t", m, .4), -.45), .50, 70), (st(P("kal_t", m, -1.5), .5), .34, 190), (st(lp(P("mbira", m - 12), 3000, 1), .1), low, 30)]
    y = mixin(*y); t = np.arange(len(y)) / SR; s = np.sin(TAU * hz(m) * t) * np.exp(-t / .34) * np.minimum(t / .003, 1) * np.clip((len(y) / SR - t) / .05, 0, 1); return (nail(y) + st(.050 * s)) * v


def balafon(m, d, v=1., i=0, ring=.16):
    """gourd-resonated wooden bars, hard mallet when struck hard"""
    D = max(d, ring); w = float(np.clip((v - .5) / .45, 0, 1)); return hp(w * S.play("bal_h", m, D, 1., i, .08, tilt=False) + (1 - w) * S.play("bal_m", m, D, 1., i, .08, tilt=False), 140) * v


def thumb(m, d, v=1., i=0): return nail(hp(S.play("nyunga" if m < 77 else "mbira", m, max(d, .2), 1., i, .14, tilt=False), 160)) * v


def pluck(m, d, v=1., i=0, bright=1., wide=.75, sub=.35, dec=.075, thumbs=.8):
    """V2 lead: five detuned saws behind a filter that snaps shut, an octave below for weight, a breath of noise in front, and a real thumb piano plucked inside, so that it is wood and wire as much as a machine. (Hollow pulse waves were tried and sounded like a game console)"""
    n = int((max(d, .07) + .08) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); f = float(hz(m)); e = np.clip(480 + 5000 * bright * v * np.exp(-t / (.5 * dec)) + 500 * np.exp(-t / .2), 60, 11000)
    for j in range(5): u = j / 2 - 1; o += st(osc_saw(np.full(n, f * 2 ** (u * .10 / 12)), (.13 + .377 * j) % 1), u * wide) * (1 - .3 * abs(u))
    o += st(osc_saw(np.full(n, f / 2), .3)) * sub * 2; o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * .14, e, .20, 1.5) for c in (0, 1)], 1)
    a = np.where(t < d, 1, np.cos(np.clip((t - d) / .08, 0, 1) * np.pi / 2) ** 2) * (.22 + .78 * np.exp(-t / dec)); o = o * a[:, None] + st(bp(rng("pluck", i).standard_normal(n), 1500, 7000) * np.exp(-t / .006)) * .06
    o = ends(o, .0005, .004); z = st(thumb(m - 12 if m - 12 >= 53 else m, max(d, .16), 1., i), -.1); z2 = st(thumb(min(m, 85), .14, 1., i + 1), .2)
    return mixin((o, 1., 0), (z, thumbs * .8, 0), (z2, thumbs * .5, 30)) * v


def marimba(m, d, v=1., i=0, ring=.40, body=.20):
    """V3 lead: rosewood bars, three recorded strengths blended by the stroke, a soft tone that carries the note on"""
    D = max(d, ring); w = float(np.clip((v - .5) / .5, 0, 1)); r = rng("mar", m, i); q = m + float(r.uniform(-.025, .025)); a = S.play("mar_l" if v > .4 else "mar_m", q, D, 1., i, .14, tilt=False); b = S.play("mar_m" if v > .4 else "mar_s", q, D, 1., i, .14, tilt=False); y = w * a + (1 - w) * b
    t = np.arange(len(y)) / SR; return (y + body * .11 * np.sin(TAU * hz(q) * t) * np.exp(-t / .30) * np.minimum(t / .006, 1) * np.clip((len(y) / SR - t) / .05, 0, 1)) * v


def rolled(m, d, v=1., i=0, rate=15., swell=.5):
    """the long notes of a marimba are rolled: two soft mallets, alternating, that grow and sink back"""
    k = max(2, int(d * rate)); y = np.zeros((int((d + .5) * SR), 2)); r = rng("rolled", m, i)
    for j in range(k):
        u = j / k; g = v if j == 0 else v * (.26 + swell * np.sin(np.pi * u) ** 1.2 * .55) * float(r.uniform(.9, 1.08)); x = marimba(m, .1, g, i + j, ring=.26 if j < k - 1 else .40, body=.2 if j == 0 else .3); o = int((d * u + (0 if j == 0 else r.uniform(0, .005))) * SR); y[o:o + len(x)] += st(x, 0. if j == 0 else (.28, -.28)[j % 2])[: len(y) - o]
    return y


def kora(m, d, v=1., i=0, ring=.5):
    """V3 answers: the West African harp-lute, built from a real folk harp and a real fretted string plucked together (no free recording of a kora was found)"""
    D = max(d, ring); a = S.play("fharp", m, D, 1., i, .14, tilt=False); b = S.play("strum", min(m, 81), D, 1., i, .10, tilt=False) if m <= 81 else a; k = min(len(a), len(b)); y = .8 * a[:k] + .42 * b[:k]; t = np.arange(k) / SR
    return hp(y * (.35 + .65 * np.exp(-t / .22)), 190) * v


def glass(m, d, v=1., i=0, frm=None):
    """the thing in the corner of the room: a bowed vibraphone bar and a rubbed wine glass on the same note, no attack"""
    n = int((d + .30) * SR); y = np.zeros(n); b = [(0, frm - m), (.12, 0)] if frm else None
    for k, g, s in (("vibe_b", 1., .5), ("wglass", .5, .9)): z = S.play(k, m, d, 1., i, .28, b, start=s, att=.09, tilt=False)[:n]; y[: len(z)] += g * z
    return y * v


def stab(ms, d, v=1., bright=2600., dec=.09, base=420., spread=.12):
    """dark chord stab: detuned saws, a filter that closes at once, wide"""
    n = int((d + .05) * SR); t = np.arange(n) / SR; o = np.zeros((n, 2)); e = np.clip(base + bright * v * np.exp(-t / dec), 60, 9000)
    for j, m in enumerate(ms):
        for i, c in enumerate((-1., -.4, .35, 1.)): o += st(osc_saw(np.full(n, float(hz(m + c * spread))), (.137 * i + .31 * j) % 1), (-.9, .5, -.5, .9)[i]) * .5
    o = np.stack([ladder(np.ascontiguousarray(o[:, c]) * .22 / len(ms) ** .5, e, .18, 1.3) for c in (0, 1)], 1); return ends(o * (np.where(t < d, 1, np.cos(np.clip((t - d) / .05, 0, 1) * np.pi / 2) ** 2) * (.5 + .5 * np.exp(-t / .1)))[:, None], .001, .003) * v
