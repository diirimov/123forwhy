"""A - NIGHTMARE DISCO. 130 BPM, A minor being pulled into D flat major. Straight 16ths.

THE SMILE IS THE MELODY. Six notes, drawn like a mouth: down the A minor triad, then up the D flat major triad.
    E . C A . . Ab . Db . . F~~~~      E C A | Ab Db F     high, low, high: a U
Between A minor and D flat major every voice moves by exactly one semitone (E up to F, C up to Db, A down to Ab): the corners go up
while the jaw goes down. The phrase ends one semitone wider than it began, and the last note keeps being pulled.
The answer is the mirror: from A minor every voice SINKS a semitone (E to Eb, C to B, A to Ab): A flat minor. Grin, grimace, grin.
TETANUS IN RHYTHM. A muscle that is triggered faster and faster stops twitching and locks: that is what 'tetanic' means. In bar 6 one
note does it: separate twitches, then faster, then a single held cramp, then nothing. Then the floor comes back.
Bass: a rolling octave line that lurches into every new chord two 16ths early. Answers: a dry bassoon chuckle, a vibraslap (the
modern form of a rattle once made from a donkey's jaw), men humming with their teeth shut."""
import numpy as np
from ds_play import *

BPM = 130; DELAY = 60 / BPM * .75
SM = "0:2:E5:v=1.05 2:1:C5:v=.85 3:2.9:A4:v=1. 6:1.9:Ab4:v=.95 8:2.9:Db5:v=1.05"
GRIN = SM + " 11:4.6:F5:v=1.15:pu=.45:gl=E5"; GRIN2 = SM + " 11:1.85:F5:v=1.18:pu=.45:gl=E5"; GRIM = SM.replace("Db5", "B4") + " 11:4.6:Eb5:v=1.1:pu=-.35:gl=E5"; GRIMS = SM.replace("Db5", "B4") + " 11:1:Eb5:v=1.1"
CH = {"Am": ("A3 C4 E4", "A1"), "Db": ("Ab3 Db4 F4", "Db2"), "Ab": ("Ab3 B3 Eb4", "Ab1"), "F": ("A3 C4 F4", "F1"), "E7": ("G#3 D4 F4", "E1")}
PLAN = [("Am", "Db"), ("Am", "Ab"), ("Am", "Db"), ("Am", "Ab"), ("Am", "Db"), ("F", "E7"), ("Am", "Db"), ("Am", "Ab")]


def lead(s, b, spec, vel=1., low=True, high=False, log="lead"):
    mel(s, b, spec, I.violins, "lead", vel, log=log, hum=2.5)
    mel(s, b, spec, lambda m, d, v, idx=0, **k: I.harpsi(m, d, v, idx, pull=k.get("pull", 0)), "lead_hp", vel, pan=.10, hum=2)
    if low: mel(s, b, spec, lambda m, d, v, idx=0, **k: I.low_strings(m, d, v, idx, short=False, glide=k.get("glide"), pull=k.get("pull", 0.)), "lead_lo", vel, tr=-12, pan=-.12, hum=4)
    if high: mel(s, b, spec, lambda m, d, v, idx=0, **k: I.violins(m, d, v, idx, bright=.3, **k), "lead_hi", vel, tr=12, hum=3)


def bassline(s, b, c0, c1, end=16):
    r0, r1 = nn(CH[c0][1]), nn(CH[c1][1]); nx = nn(CH[PLAN[b + 1][0]][1]) if b < 7 else 33
    ap = nx - 1 if abs(nx - r1) > 2 else r1; L = []                                    # low HIGH low under every beat; the harmony jumps on the '&' of 2, before the bar does
    for q in range(4):
        lo, hi = (r0, r0) if q == 0 else (r0, r1) if q == 1 else (r1, r1); L += [(4 * q + 1, .95, lo, .80), (4 * q + 2, .95, hi + 12, 1.02), (4 * q + 3, .95, ap if q == 3 else hi, .90)]
    if b % 2 == 0: L.insert(0, (0, .9, r0, .92))                                         # the even bars land on the one
    for st, l, m, v in L:
        if st < end: s.jb(s.t(b, st), m, s.dur(b, st, l) * .92, v, s.idx("b%d" % m), glide=r0 + 12 if st == 6 else None, synth=.8); s.note("bass", s.t(b, st), m, s.dur(b, st, l), v); s.midi("bass", s.t(b, st), m, s.dur(b, st, l) * .92, v)


def build():
    s = Song("THE_DEADLY_SMILE_A", "NIGHTMARE DISCO", BPM, 15.75, key="A minor / D flat major (every voice a semitone apart)"); s.kk = dict(tail=55, bloom=.135)
    for b in range(8):
        c0, c1 = PLAN[b]; full = b >= 2; drop = b >= 6; run = b == 7; end = {1: 12, 5: 12}.get(b, 16); cut = lambda p, e=None: "".join(x if i < (e or end) else "." for i, x in enumerate(p)); s.chord(b, 0, c0); s.chord(b, 6 if not run else 4, c1)
        # --- the smile
        if b in (0, 2, 6): lead(s, b, GRIN if b == 0 else GRIN2, 1.05 if drop else 1., low=full, high=drop)
        if b == 4:                                                                        # the violins let the men hum it; they only come back to pull the corner up
            mel(s, 4, GRIN, lambda m, d, v, idx=0, **k: I.harpsi(m, d, v, idx, pull=k.get("pull", 0)), "lead_hp", 1.05, pan=.10, hum=2, log="lead"); mel(s, 4, "11:4.6:F5:v=1.15:pu=.45:gl=E5", I.violins, "lead", 1.); mel(s, 4, "11:4.6:F5:v=1.15:pu=.45:gl=E5", lambda m, d, v, idx=0, **k: I.low_strings(m, d, v, idx, short=False, glide=k.get("glide"), pull=k.get("pull", 0.)), "lead_lo", 1., tr=-12, pan=-.12)
        if b == 1: lead(s, b, GRIMS, 1., low=False)
        if b == 3: lead(s, b, GRIM, 1.)
        if b in (0, 2, 4, 6): s.move(b, 11, "GRIN_PULLED_UP", strength=3)
        if b in (1, 3): s.move(b, 11, "GRIMACE_PULLED_DOWN", strength=2)
        # --- bass and floor
        if not run: bassline(s, b, c0, c1, end)
        kicks(s, b, [x for x in (0, 4, 8, 12) if x < end], tail=55, bloom=.135)
        for st, v in grid(cut("....9.......9...")): t = s.t(b, st); s.add("clap", I.claps(v, s.idx("clap"), n=4 if not full else 7), t + .001); s.midi("clap", t, 39, .08, v); s.add("snare", I.snare(v * (.85 if not full else 1.), s.idx("sn")), t); s.midi("snare", t, 38, .08, v)
        if full: hits(s, b, "ghost", "sn_g", cut(".......4.4.....5" if b % 2 == 0 else ".4.....4.4....45"), .9, pan=-.08, late=3)
        hits(s, b, "ohat", "hh_o", cut("..9...9...9...9."), 1. if full else .75, pan=.14, late=-1, length=.17, hum=1.2)
        hits(s, b, "hat", "hh_c", cut("63.563.563.563.5" if full else "5..45..45..45..4"), 1., pan=.20, late=-2, hum=1.5)
        if full: hits(s, b, "conga", "tba", cut("......7........8"), 1., pan=-.30, late=5); hits(s, b, "conga", "cga", cut("...6...8..5...8." if b % 2 else "...6...8.....68."), .9, pan=-.38, late=5); hits(s, b, "conga", "cga_m", cut("4.4..4..4.4.4..."), .6, pan=-.38, late=4)
        if b >= 4: hits(s, b, "tamb", "tb1", cut("..8...8...8...8."), 1., pan=-.42, late=1); hits(s, b, "tamb", "tb_sh", cut("5..55..55..55..5"), .9, pan=-.46, late=-2)
        # --- keys: the same semitone slide, chopped
        if full and b != 5 and not run: chord(s, b, [(2, .8, CH[c0][0], .95), (3, .5, CH[c0][0], .5), (5, .8, CH[c0][0], .85), (7, .9, CH[c1][0], 1.), (10, .8, CH[c1][0], .9), (12.98, .5, CH[c1][0], .5), (14, .8, CH[c1][0], .85)], I.clav, "clav", pan=.42)
        # --- far above: one note that goes E F E Eb, trembling
        if full and b not in (4, 5) and not run:
            top = {"Db": "F6:pu=.3", "Ab": "Eb6:pu=-.3"}[c1]; mel(s, b, f"0:6:E6 6:10:{top}:gl=E6", lambda m, d, v, idx=0, **k: I.violins(m, d, v, idx, trem=True, **k), "trem", .9, log="trem")
    # --- the answers
    ans = lambda b, sp, v=1.: (mel(s, b, sp, I.bassoon, "answer", v, pan=-.22, log="answer", hum=2), None)
    ans(2, "13:.8:F3 14:.8:E3:v=.95 15:.8:Db3:v=1.1"); s.move(2, 13, "BASSOON_CHUCKLE")                   # the held note stops, then the chuckle speaks alone
    for i, (st, m, m2) in enumerate(((13, "F3", "Ab3"), (14, "E3", "G3"), (15, "Db3", "F3"))): s.add("vox_ha", I.men([nn(m), nn(m2)], s.dur(6, st, .72), .95 + .08 * i, 70 + i, n=5, vowel="eh", fall=.9, scoop=.1), s.t(6, st) - .005); [s.midi("vox_ha", s.t(6, st), nn(q), .09, .9) for q in (m, m2)]; s.note("laugh", s.t(6, st), nn(m), .09, 1.)
    s.move(6, 13, "LAUGH_THROUGH_TEETH", strength=3)
    for st, l, m in ((0, 2, "E3"), (2, 1, "C3"), (3, 2.8, "A2"), (6, 1.9, "Ab2"), (8, 2.8, "Db3"), (11, 4.4, "F3")):      # bar 5: the same tune, teeth shut
        s.add("vox_hum", I.hum([nn(m)], s.dur(4, st, l) * .95, 1., 30 + int(st), n=6), s.t(4, st) - .006); s.midi("vox_hum", s.t(4, st), nn(m), s.dur(4, st, l), .9); s.note("hum", s.t(4, st), nn(m), s.dur(4, st, l), .9)
    s.move(4, 0, "HUM_THROUGH_TEETH", strength=2)
    vs = lambda b, st, v, L=.55: (s.add("jaw", S.drum("vslap", v, idx=s.idx("vs"), length=L), s.t(b, st), pan=.30), s.midi("jaw", s.t(b, st), 58, .3, v), s.move(b, st, "JAW_RATTLE", strength=2))
    vs(1, 12, 1., .9); vs(3, 14, .8, .5); vs(5, 13.98, 1., .9)
    # --- bar 2, last beat: everything stops, the corners of the mouth are dragged up
    for m, v in (("Eb5", 1.), ("Eb6", .7), ("B4", .7)): g = I.violins(nn(m), s.dur(1, 12, 4) * .97, v, 3, trem=True, pull=1.); s.add("rip", g * np.linspace(.35, 1.35, len(g))[:, None] ** 1.5, s.t(1, 12)); s.midi("rip", s.t(1, 12), nn(m), s.dur(1, 12, 4), .9)
    s.cue(s.t(1, 12), "STOP", "band stops; trembling strings are dragged up one semitone into the title", 3)
    # --- bar 6: twitch ... twitch .. twitch . twitch-twitch-LOCK
    tw = [0, 3, 6, 8, 10, 11, 12]; stop = 13.95
    for i, st in enumerate(tw):
        lock = st == 12; d = (stop if lock else tw[i + 1]) - st; v = .92 + .035 * i; L = d if lock else min(d, 1.3) * .92; dd = s.dur(5, st, L)
        for tr, y, m, g in (("lead", I.violins(77, dd, v, i, short=not lock, trem=lock, pull=1. if lock else 0.), 77, 1.15 if lock else 1.), ("lead_hp", I.harpsi(77, dd, v, i, pull=1. if lock else 0.), 77, 1.), ("lead_lo", I.low_strings(65, dd, v, i, short=not lock, pull=1. if lock else 0.), 65, 1.2 if lock else 1.), ("lead_hi", I.violins(89, dd, v * (.5 + .06 * i), i, short=not lock, trem=lock, pull=1. if lock else 0.), 89, 1.)): s.add(tr, y * g, s.t(5, st)); s.midi(tr, s.t(5, st), m, dd, v)
        s.note("lead", s.t(5, st), 77, dd, v); s.move(5, st, "CRAMP" if lock else "TWITCH", strength=3 if lock else 2)
        hits(s, 5, "tom", "tom_l", f"{st}:{min(.55 + .07 * i, 1.):.2f}", 1., pan=-.12); hits(s, 5, "snare", "sn_c", f"{st}:{.4 + .08 * i:.2f}", .75 if st >= 10 else .4)
        chord(s, 5, [(st, 1.6 if lock else min(d, .9), "A3 C4 F4" if st < 8 else "G#3 D4 F4", .8 + .03 * i)], I.clav, "clav", pan=.42)
    s.cue(s.t(5, 0), "TETANIC BUILD", "single twitches, faster, faster, locked", 2); s.cue(s.t(5, 14), "LOCK", "silence, only the jaw", 3); s.move(5, 14, "LOCKED", strength=3)
    # --- bar 8: the whole band runs up the six notes together
    lead(s, 7, "0:2:E5:v=1.05 2:1:C5:v=.85 3:.95:Ab4:v=1.05", 1.05, high=True); up = "A3 C4 Db4 E4 F4 Ab4 A4 C5 Db5 E5".split(); st0 = 6
    s.move(7, 6, "TUTTI_RUN", strength=2)
    for i, m in enumerate(up): lead(s, 7, f"{st0 + i}:.92:{m}:v={.88 + .03 * i:.2f}", 1., low=False, high=True); mel(s, 7, f"{st0 + i}:.9:{m}:v={.88 + .03 * i:.2f}", I.clav, "clav", .9, pan=.42)
    for st, m, v, l in ((1, "A1", .75, 1), (2, "A2", 1., .9), (3, "Ab1", 1., 1.8), (5, "Ab1", .7, .9), (6, "A1", 1., 1), (7, "C2", .9, 1), (9, "E2", .9, 1), (10, "F2", .95, 1), (11, "Ab2", .95, 1), (13, "C3", 1., 1), (14, "Db3", 1., 1), (15, "E3", 1.05, 1)): s.jb(s.t(7, st), nn(m), s.dur(7, st, l) * .92, v, s.idx("br"), synth=.8); s.note("bass", s.t(7, st), nn(m), s.dur(7, st, l), v); s.midi("bass", s.t(7, st), nn(m), s.dur(7, st, l) * .92, v)
    hits(s, 7, "tom", "tom_h", "12:.8 13:.85", 1., pan=.2); hits(s, 7, "tom", "tom_l", "14:.9 15:1", 1., pan=-.2)
    # --- impacts
    s.add("boom", I.boom(.5, 55, decay=.16), 0.); s.add("crash", S.drum("cr", .5, idx=9) * .5, 0.)
    impact(s, 2, tail=55, label="TITLE: the full disco band"); impact(s, 4, v=.6, tail=55, label="men hum it through their teeth", strength=2); impact(s, 6, tail=55, label="DROP: the smile in three octaves")
    # --- final: D flat major over an A in the bass. The smile stays, the floor is wrong
    t = s.final_t = s.t(8); kicks(s, 8, (0,), 1.05, tail=55, bloom=.24); impact(s, 8, v=1.1, tail=55, label="FINAL: the smile on the wrong floor"); s.add("clap", I.claps(1., 99, n=8), t); s.add("snare", I.snare(1., 3), t); s.jb(t, 33, .55, 1.1, 1, synth=.8); s.note("bass", t, 33, .55, 1.); s.midi("bass", t, 33, .55, 1.); s.chord(8, 0, "Db/A")
    lead(s, 8, "0:5.2:F5:v=1.2:pu=.5", 1.05, high=True); chord(s, 8, [(0, 4, "Ab4 Db5", .9)], each(I.violins), "lead", 1.); chord(s, 8, [(0, 3, "Ab3 Db4 F4", 1.)], I.clav, "clav", pan=.42); vs(8, 2, .9, .7)
    for b, n, d in ((0, "HOOK", "the smile alone with bass and kick; room for the voice"), (1, "STOP", "beat 4: one upward smear"), (2, "TITLE", "clav, congas, trembling strings, bassoon answers"), (4, "HUM", "men hum the tune through closed teeth"), (5, "TETANIC BUILD", "one note: twitch, faster, locked"), (6, "DROP", "three octaves; then everybody runs up the six notes"), (8, "FINAL", "D flat major over A")): s.section(b, n, d)
    return s


def TONE(x):
    from dsp import filt
    return filt(filt(filt(x, "peak", 300, .7, -1.2), "peak", 3800, .7, -1.8), "highshelf", 9000, .7, -1.5)


LEAD = ["lead", "lead_hp"]
RIDE = [(6, 0., .6)]
MIX = {
    "kick": dict(g=0), "boom": dict(g=0), "bass": dict(g=0, sc=4, rel=.065), "lead": dict(g=0, hp=240, lp=9500, eq=((2600, .8, 1.), (480, 1., -1.5)), plate=-15, hall=-20, sc=1, ld=1.), "lead_hp": dict(g=0, hp=260, lp=8500, room=-15, plate=-18, dly=-20, sc=1, ld=1.), "lead_lo": dict(g=0, hp=200, lp=6000, plate=-17, sc=1.5), "lead_hi": dict(g=0, hp=600, lp=8500, plate=-13, hall=-17, sc=1.5),
    "clav": dict(g=0, hp=220, lp=7000, room=-15, sc=2), "trem": dict(g=0, hp=700, lp=8500, hall=-10, plate=-14, sc=3), "answer": dict(g=0, hp=110, lp=6500, eq=((900, .9, 2.),), room=-13, plate=-17, sc=1), "vox_hum": dict(g=0, hp=90, eq=((250, 1., -1.),), plate=-13), "vox_ha": dict(g=0, hp=130, eq=((250, 1., -2.), (2200, .8, 2.)), plate=-14, dly=-20), "jaw": dict(g=0, hp=500, lp=8000, room=-13, plate=-14, dly=-18), "rip": dict(g=0, hp=350, lp=9000, plate=-10, hall=-13),
    "clap": dict(g=0, hp=420, lp=9500, room=-14, plate=-17), "snare": dict(g=0, hp=140, lp=9500, room=-14, plate=-18), "ghost": dict(g=0, hp=250, lp=8000, room=-16), "ohat": dict(g=0, hp=3500, lp=11000), "hat": dict(g=0, hp=4000, lp=11500), "conga": dict(g=0, hp=110, room=-15, sc=1.5), "tamb": dict(g=0, hp=2500, lp=11000, room=-18), "tom": dict(g=0, hp=65, room=-14), "crash": dict(g=0, hp=600, lp=9500, plate=-15), "fx": dict(g=0, hp=250),
}
T_ = dict(boom=-12, bass=.9, lead=-2.9, lead_hp=-6.2, lead_lo=-9, lead_hi=-10.5, clav=-10.8, trem=-17, answer=-8.8, vox_hum=-4.6, vox_ha=-7.5, jaw=-14, rip=-7.5, clap=-9.5, snare=-9.5, ghost=-20, ohat=-14.5, hat=-20, conga=-13, tamb=-20, tom=-10, crash=-19, fx=-18)
