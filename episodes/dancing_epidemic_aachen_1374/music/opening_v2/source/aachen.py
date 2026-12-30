"""THE DANCING EPIDEMIC OF AACHEN, 1374: the instruments of the town. The scores are v1_festival.py, v2_possession.py, v3_endless.py.
Real recordings: solo violin, violin / viola / cello sections, baroque recorders, strumstick (the lute), psaltery, lyre, oboe (as shawm), tubular bells,
frame drums, rope drum, tambourine, shakers, hands, feet, women's choir (epic-choir, from VocalSet).
Built from those recordings: the hurdy-gurdy (two bowed strings turned like a wheel, the buzzing bridge is the same strings driven hard on the rhythm)
and the breathing (the air of a real recorder player, the note itself removed).
Synthesised: the body of the kick, the basses, a part of the claps and hats."""
from scipy.signal import stft, istft
from scipy.ndimage import median_filter
from studio import *
from studio import _legato, _curve, _gate


def play(bank, m, d, i=0, rel=.05, att=0., start=0., frm=None, glide=.06, bend=None):
    return S.play(bank, m, d, 1., i, rel, bend, start=start, att=att, tilt=False, frm=frm, glide=glide)


# ================================================================ melody
def fiddle(B, bus, e, i=0, g=1., oct_=0):
    """one folk fiddler: the bow bites (a bounced stroke under the attack), long notes sing with a slide into them; 'g' = a quick grace note from above"""
    m, d, t, v = e["m"] + oct_, e["d"], e["t"], e["v"]
    if "g" in e["fl"]:
        B.add(bus, play("vsolo_sp", m + (2 if (m % 12) not in (4, 11) else 1), .05, i + 1, .03), t - .048, .5 * v * g, -.18)
    long_ = d > .19
    y = play("violin", m, d * (.96 if long_ else .90), i, .07 if long_ else .045, att=.006, start=.09, frm=e["frm"], glide=.05)
    B.add(bus, y, t - .006, (1.0 if long_ else .85) * v * g, -.18)
    B.add(bus, play("vsolo_sp", m, min(d, .16), i, .08), t - .004, (.45 if long_ else .85) * v * g, -.12)
    B.add(bus, play("vn_sp", m, min(d * 1.2, .24), i + 2, .10), t - .004, .30 * v * g, -.45)


def recorder(B, bus, e, i=0, g=1., oct_=0):
    """a wooden recorder: tongued short notes, long ones with breath behind them"""
    m, d, t, v = e["m"] + oct_, e["d"], e["t"], e["v"]; low = m < 67
    if d > .19:
        B.add(bus, play("rec_t" if low else "rec_a", m, d * .94, i, .06, att=.008, start=.05, frm=e["frm"]), t - .008, v * g, .28)
        B.add(bus, play("rec_ts" if low else "rec_as", m, .10, i, .05), t - .004, .35 * v * g, .28)
    else:
        B.add(bus, play("rec_ts" if low else "rec_as", m, max(d * .92, .09), i, .06), t - .004, v * g, .28)
        B.add(bus, play("rec_t" if low else "rec_a", m, d * .9, i, .05, att=.01, start=.12), t - .004, .35 * v * g, .28)


def shawm(B, bus, e, i=0, g=1.):
    """the town piper's reed: a real oboe, only a little pushed into the nose (driven harder it was heard as a telephone)"""
    y = play("oboe", e["m"], max(e["d"] * .92, .10), i, .06, att=.008, start=.07, frm=e["frm"], glide=.045)
    B.add(bus, eq(y, ("peak", 1150, 1.0, 2.5)), e["t"] - .008, e["v"] * g, .34)


def psaltery(B, bus, e, i=0, g=1., oct_=0, p=.4):
    """the lyre picks the tune an octave down, a strumstick with it"""
    m = e["m"] + oct_
    B.add(bus, play("lyre", m - 12, .45, i, .15), e["t"] - .002, e["v"] * g, p)
    B.add(bus, play("strum", m - 12 if m - 12 <= 81 else m - 24, .30, i + 3, .10), e["t"] - .002, .55 * e["v"] * g, -p)


def lute(B, bus, t, chord, v=1., i=0, up=False, ring=.30):
    """a strum: the fingers cross the strings in a few milliseconds"""
    ms = ns(chord); ms = ms[::-1] if up else ms
    for j, m in enumerate(ms):
        B.add(bus, play("strum", m, ring, i + j, .12), t + .007 * j, v / len(ms) ** .5 * (1. - .06 * j), -.55 + .25 * j)


def tube(B, bus, t, m, v=1., i=0, p=0.):
    B.add(bus, play("tube", m, 2.2, i, .5), t, v, p)


def degrit(x, cut=10., lo=1600.):
    """the rosin scrape of the bow (everything above `lo` that is neither a held overtone nor a clean attack) turned down by `cut` dB: the house cure for grinding strings"""
    out = np.empty_like(x)
    for c in range(2):
        f, t, Z = stft(x[:, c], SR, nperseg=2048, noverlap=1536); A = np.abs(Z); H = median_filter(A, (1, 17)); P = median_filter(A, (17, 1))
        keep = (H ** 2 + P ** 2 * .35) / (H ** 2 + P ** 2 + 1e-20); g = np.where(f[:, None] > lo, db(-cut) + (1 - db(-cut)) * keep, 1.)
        out[:, c] = istft(Z * g, SR, nperseg=2048, noverlap=1536)[1][: len(x)]
    return out


# ================================================================ hurdy-gurdy
def hurdy(notes, t0, t1, buzz, seed=0):
    """two or more strings under one wheel from t0 to t1, `buzz` = [(time, strength)] strokes of the crank at which the bridge rattles"""
    d = t1 - t0; n = int((d + .1) * SR); y = np.zeros((n, 2))
    for j, m in enumerate(notes):
        bank = "vc_su" if m < 55 else "va_su"; seg = 1.7; k = 0; s = 0.
        while s < d:
            x = play(bank, m, min(seg, d - s) + .12, k + 3 * j, .16, att=.14 if k else .02, start=.45); i = int(s * SR); q = min(len(x), n - i)
            y[i:i + q] += st(x[:q], (-.35, .35, 0.)[j % 3]); s += seg - .14; k += 1
    y = drive(y * 3.0, 1.6, .25) / 3.0                                   # the wheel: a little dirt, many even overtones
    w = np.arange(n) / SR; wheel = 1 + .07 * np.sin(TAU * 7.3 * w); g = np.zeros(n)
    for t, v in buzz:
        i = int((t - t0) * SR); k = int(.16 * SR)
        if 0 <= i < n:
            q = np.arange(min(k, n - i)) / SR; g[i:i + len(q)] = np.maximum(g[i:i + len(q)], v * np.clip(q / .004, 0, 1) * np.exp(-q / .055))
    z = bp(drive(y.mean(1) * 9, 3.5, .3) / 9, 800, 4200)                 # the trompette: the bridge hops on the soundboard
    z *= .65 + .35 * np.sign(np.sin(TAU * hz(notes[0]) * w))
    out = y * (wheel * (1 + .7 * g))[:, None] + st(z * g * 1.6, .12)
    return ends(out, .02, .03)


# ================================================================ crowd
def stomp(B, bus, t, v=1., i=0, people=5, spread=.010):
    """a town that stamps together: several real feet, never quite together"""
    r = rng("stomp", i)
    for q in range(people):
        x = S.drum(("stomp", "stomp2", "heel")[q % 3], .95, pitch=float(r.uniform(-4, 1.5)), idx=i * 3 + q)
        x = lp(hp(x, 55), 3800)
        B.add(bus, rms1(x, .08), t + (0 if q == 0 else r.uniform(0, spread)), v / people ** .5, float(r.uniform(-.8, .8)) if q else 0.)


def clap(i=0, v=1., people=6, spread=.016):
    """many real hands on the back beat, one tight synthetic core so that it snaps"""
    r = rng("clap", i); t = tt(.20); n = np.zeros(len(t))
    for j, b in enumerate((0., .009, .018)):
        q = np.maximum(t - b, 0); n += (t >= b) * r.standard_normal(len(t)) * np.exp(-q / (.040 if j == 2 else .004))
    parts = [(st(rms1(hp(bp(n, 900, 7000), 600)), 0.), .55, 0)]
    for q in range(people):
        x = S.drum(("clap_g", "clap_w0", "clap_1")[q % 3], .95, pitch=float(r.uniform(-2, 2)), idx=i + q)
        parts.append((st(rms1(hp(x, 450)), float(r.uniform(-.85, .85))), 1.5 / people ** .5, r.uniform(0, spread * SR)))
    y = mixin(*parts); k = .30
    return over(y, lambda u: k * np.tanh(u / k)) * v


def frame(v=1., i=0, kind="frame", pitch=0., length=None):
    x = S.drum(kind, min(.99, .25 + .75 * v), pitch=pitch, idx=i, length=length)
    return hp(rms1(x, .08), 70) * v


def tamb(v=1., i=0, bank="tambf"):
    return hp(rms1(S.drum(bank, min(.99, .3 + .6 * v), idx=i), .05), 2500) * v


# ================================================================ breathing
def _air():
    """the breath of a real player: a long recorder note with everything that holds still (the note and its overtones) taken out"""
    out = []
    for k, (m, x) in list(enumerate(S.bank("rec_t")))[2:10:2]:
        S.USED.setdefault(("bank", "rec_t"), set()).add(k); S.NEED[("rec_t", k)] = max(S.NEED.get(("rec_t", k), 0), int(2.0 * SR))          # so that the recording is packed too
        x = x[int(.25 * SR): int(2.0 * SR)]; f, t, Z = stft(x, SR, nperseg=4096, noverlap=3584); A = np.abs(Z)
        H = median_filter(A, (1, 41)); P = median_filter(A, (81, 1)); floor = median_filter(np.minimum(A, P), (21, 9))
        mask = np.clip(floor / (A + 1e-12), 0, 1) * (P / (P + H + 1e-12)) ** .5
        y = istft(Z * mask, SR, nperseg=4096, noverlap=3584)[1]; out.append(hp(y, 350))
    y = np.concatenate(out); return y / (np.sqrt(np.mean(y ** 2)) + 1e-12) * .1


_AIR = []


def breath(d, out=True, v=1., i=0):
    """one breath of a crowd: in = rising and bright, out = a push that falls away"""
    if not _AIR: _AIR.append(_air())
    a = _AIR[0]; n = int(d * SR); o = (i * 17011) % (len(a) - n - 1); x = a[o:o + n].copy(); u = np.arange(n) / n
    if out: e = np.clip(u / .07, 0, 1) * np.exp(-np.maximum(u - .07, 0) * 3.6); x = eq(x, ("peak", 900, .8, 7.), ("peak", 2300, 1., 3.), ("highshelf", 6000, .7, -8.))
    else: e = u ** 1.7 * np.clip((1 - u) / .08, 0, 1); x = eq(x, ("peak", 1600, .8, 6.), ("highshelf", 7000, .7, -6.))
    return ends(x * e, .004, .01) * v


# ================================================================ women
def singers(add, seq, parts=(("S", 1., -.35, 0.), ("S", .8, .35, .012)), dyn="f", att=.025, rel=.09, enter=.30, swell=.08):
    """real women, 'Aaah', entered where the vowel already stands open (no hum, no consonant in front)"""
    for j, (part, g, p, late) in enumerate(parts):
        for k, e in enumerate(seq):
            y, h = aah(part, e["m"], e["d"], e["v"], j % 1, None, False, att=att, rel=rel, swell=swell, dyn=dyn, enter=enter + .03 * j)
            add(st(y, p), e["t"] - h + late, g)
