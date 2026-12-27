"""what the three scores share: the drums of a club track and nothing else, and how a tune is handed to the reed"""
from club import *
def tune(B, C, bus, table, form, bars, up=0, **k):
    """every line is sung in one breath: the bars are joined, so that the pitch glides over the bar lines too"""
    q = [{**e, "m": e["m"] + up, "frm": None if e["frm"] is None else e["frm"] + up, "to": None if e["to"] is None else e["to"] + up} for b in bars for e in line(C, b, table[form[b]])]
    y, t = reed(q, **k); B.add(bus, y, t); return q
def drums(B, C, kicks, f1, hats="..9...9...9...9.", soft="", seed=0, kick_=None):
    k = kick(f1, **(kick_ or {}))
    for t in kicks: B.add("kick", k, t)
    for b in range(C.bars):
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12 + seed), C.t(b, s))
        for s, v in grid(soft): B.add("hats", hat(v, s + b, False), C.t(b, s), 1., -.3)
        for s, v in grid(hats): B.add("hats", hat(v, s // 4 + b), C.t(b, s), 1., .12)
def basses(B, C, notes, gate=.96, **k):
    for b, s, l, m, v, frm, to in notes: B.add("bass", rubber(m, C.d(b, s, l) * gate, v, frm, to, **k), C.t(b, s))
def bassline(b, tx):
    """'step length note [strength] [<X from] [>X to] | ...'"""
    o = []
    for q in tx.split("|"):
        w = q.split(); v, f, t = 1., None, None
        for x in w[3:]:
            if x[0] == "<": f = nn(x[1:])
            elif x[0] == ">": t = nn(x[1:])
            else: v = float(x)
        o.append((b, float(w[0]), float(w[1]), nn(w[2]), v, f, t))
    return o
def under_voice(B, C, table, low, ticks=True, **k):
    """the opening: the reed alone, slow and full of slides, one low note under it, a small clock; a breath of noise into the drop"""
    q = [e for b in (-3, -2, -1) for e in line(C, b, table[b])]; y, t = reed(q, **k); B.add("i_lead", y, max(t, 0.))
    for b, s, l, m in low: B.add("i_low", rubber(nn(m), C.d(b, s, l) * .97, .8, bark=.5, tau=.4, snap=0., body=.8), max(C.t(b, s), .001))
    if ticks:
        for i in range(18): t = i * C.beat / 2; B.add("i_tick", st(tok((1., .55)[i % 2], (760, 570)[i % 2]), (-.3, .3)[i % 2]), max(t, .001))
    B.add("i_lift", lift(C.beat * 2), C.drop - C.beat * 2)
