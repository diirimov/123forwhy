"""What the three previews share: the Geiger click and the mixing desk. No musical material lives here."""
import zlib, numpy as np
from studio import *
import samp
from groove_meter import measure


def geiger(vel=1., seed=0, tone=1.):
    """one count of a survey meter: the tube discharges into a small speaker. A 0.1 ms edge, two short resonances of the paper cone, nothing else"""
    r = rng("gm", seed); t = tt(.022); f = 2050 * tone * float(r.uniform(.94, 1.07)); y = np.sin(TAU * f * t) * np.exp(-t / .0021) + .55 * np.sin(TAU * f * 2.37 * t + .7) * np.exp(-t / .0009) + .35 * np.sin(TAU * 640 * t) * np.exp(-t / .0030); y[:5] += .8 * np.array([1, -.7, .4, -.2, .1]); return fade(peak(drive(y, 1.5)), .0001, .003) * vel


def put_kit(D, bus, name, hits, bar, p=0., g=1., human=.004, **k):
    """hits: '8.4.' grid; a recorded stroke whose strength follows the digit, a few ms of human time"""
    for st, v in steps(hits): D.add(bus, samp.drum(name, v, **k) * g / .1 * .25, D.t(bar, st) + float(D.r.normal(0, human)), p=p + float(D.r.uniform(-.04, .04)))


def subnote(m, d, to=None, gt=.05, g=1.5, dec=.7, punch_=10, harm=.2, ph=0.):
    """the sine under the bass, with a chosen starting phase"""
    t = tt(d + .02); p = np.full(len(t), float(m))
    if to is not None: p += (to - m) * np.clip((t - .45 * d) / gt, 0, 1) ** .8
    q = TAU * np.cumsum(hz(p) + punch_ * np.exp(-t / .018)) / SR + ph; y = np.sin(q) + harm * (.5 * np.sin(2 * q) + .33 * np.sin(3 * q)) * np.exp(-t / .16); y = drive(y * np.exp(-t / dec), g, .1); return fade(y * np.where(t < d, 1, np.cos(np.clip((t - d) / .018, 0, 1) * np.pi / 2) ** 2), .003, .003)


def subline(D, L, bus="sub", depth=.6, hold=.02, rel=.05, bal=.6, **k):
    """L: (t, dur, midi, slide-to or None). A bass note as low as the tail of the drum can cancel it: every note under a kick starts in the
    phase (of 12) that gives the most low end together with that kick, as it will be heard after the ducking"""
    kb = D.bus["kick"].mean(1); pk = pump(D.n, D.kicks, depth, hold, rel, 1.3)
    for t, d, m, to in L:
        i = int(round(t * SR)); w = int(min(d, .24) * SR); near = any(-.01 < t - q < .16 for q in D.kicks); best, bp_ = 0., -1.
        if near:
            for ph in np.arange(12) * TAU / 12:
                y = subnote(m, d, to, ph=ph, **k)[:w]; z = lp(kb[i:i + len(y)] + bal * y * pk[i:i + len(y)], 160); e = float(np.mean(z ** 2))
                if e > bp_: best, bp_ = ph, e
        D.add(bus, subnote(m, d, to, ph=best, **k), t)


def loud(x, n):
    """level the ear gives a part WHILE IT PLAYS: K-weighted power of the 100 ms windows within 20 dB of its loudest one, upper third, dB"""
    y = filt(hp(x[:n], 60), "highshelf", 1700, .7, 4.); w = 4800; e = np.array([np.mean(y[i:i + w] ** 2) for i in range(0, len(y) - w, w // 2)]); e = e[e > e.max() * .01]; return 10 * np.log10(np.percentile(e, 70) * 2 + 1e-12)


def rides(D, R):
    """fader rides on whole sections: [(bar, dB)], each holds until the next, moved in 30 ms just before the bar line"""
    T, G = [0.], [R[0][1]]
    for (b, g) in R[1:]: T += [D.t(b) - .03, D.t(b) - .002]; G += [G[-1], g]
    return db(np.interp(np.arange(D.n) / SR, T, G))[:, None]


def finish(D, CH, ride=None, wet=(.9, .012, 1.), delay=(.75, .34, 4200, 450), air=1., parts=False, wetg=(0., 0.), drumglue=.35):
    """CH: bus -> dict(to=stem, pk= peak dB | lu= ear level dB, hp, lp, eq=[(kind,f,q,dB)], punch, pump=depth, rel, duck=(bus,dB), v=dB to reverb, d=dB to delay, wide)"""
    n = D.n; N = D.N; out = {}; rv = np.zeros((n, 2)); dl = np.zeros((n, 2)); lev = {}
    for b, c in CH.items():
        if b not in D.bus: continue
        x = D.bus[b]; x = hp(x, c["hp"], c.get("hpo", 2)) if "hp" in c else x; x = lp(x, c["lp"]) if "lp" in c else x
        for q in c.get("eq", []): x = filt(x, q[0], q[1], q[2], q[3])
        if "punch" in c: x = punch(x, c["punch"])
        if "wide" in c: m = x.mean(1); s = (x[:, 0] - x[:, 1]) / 2; h = hp(m, 500); s = s + c["wide"] * (np.roll(h, 13 * 48) - np.roll(h, 7 * 48)) * .5; x = np.stack([m + s, m - s], 1)
        g = db(c["g"]) if "g" in c else db(c["pk"]) / (np.abs(x[:N]).max() + 1e-12) if "pk" in c else db(c["lu"] - loud(x, N)); x = x * g; lev[b] = 20 * np.log10(g)
        if c.get("pump"): x = x * pump(n, D.kicks, c["pump"], c.get("hold", .02), c.get("rel", .10), c.get("curve", 1.3))[:, None]
        if "duck" in c and c["duck"][0] in D.bus: x = x * duck(D.bus[c["duck"][0]], c["duck"][1])
        if "v" in c: rv += x * db(c["v"])
        if "d" in c: dl += x * db(c["d"])
        out[c["to"]] = out.get(c["to"], np.zeros((n, 2))) + x
    if "drums" in out and drumglue: out["drums"] = squash(out["drums"], -20, 4, .003, .07, drumglue, 5)
    pm = pump(n, D.kicks, .5, .02, .12, 1.2)[:, None]; w = verb(rv, *wet, seed=8) * db(wetg[0]) + pingpong(dl, D.beat * delay[0], delay[1], delay[2], delay[3]) * db(wetg[1]); out["space"] = w * pm
    out = {k: filt(v, "highshelf", 7000, .7, air) for k, v in out.items()}; D.lev = lev
    if ride: r = rides(D, ride); out = {k: v * r for k, v in out.items()}
    return out if parts else sum(out.values())


def groove(x, bpm, sw, bars=8, name=""):
    import soundfile as sf, os; f = f"/tmp/gm_{os.getpid()}.wav"; sf.write(f, x, SR, subtype="FLOAT"); r = measure(f, bpm, 0., bars, sw); os.remove(f)
    print(name, "off_gap %.1f (want -1.5..-3.5) bass_gap %.1f bloom %.0f side %.1f/%.1f crest %.1f" % (r["off_gap"], r["bass_gap"], r["kick_bloom_ms"], r["side_mid"], r["side_mid_lo"], r["crest"])); print("   sub16", " ".join("%.0f" % v for v in r["sub16"])); print("   hi16 ", " ".join("%.0f" % v for v in r["hi16"])); print("   bands", " ".join("%s:%.0f" % q for q in r["bands"].items())); return {k: v for k, v in r.items()}
