"""C - SAY CHEESE. 126 BPM, F minor whose third will not stay down, swing .56. Late-night funk-disco with a tenor sax.

THE GRIN (tenor sax): root, minor third, fifth ... and then the third again, bent UP into major, held:
    F . . Ab . C A~~~        every chord starts serious and is made to smile (Fm > F7, Bbm > Bb7)
The horns answer 'dum-da-dum'. The bass speaks the same rhythm as the sax and lands on the same bent note: the smile is in the floor.
Bar 4 slides down the face by semitones and springs back. In bars 7-8 the grin climbs in minor thirds (F, Ab, B, D), every one of them
forced, until the band has nowhere left to go. Real tenor sax, real Jazz Bass, horns, Rhodes, wah clavinet, disco strings."""
from ds_play import *

BPM = 126; DELAY = 60 / BPM * .75
PLAN = [("Fm7", "F7"), ("Bbm7", "Bb7"), ("Fm7", "F7"), ("Db9", "C7"), ("Fm7", "F7"), ("Bb7", "Bb7"), None, None]
V = {"Fm7": "Ab3 C4 Eb4", "F7": "A3 C4 Eb4", "Bbm7": "Ab3 Db4 F4", "Bb7": "Ab3 D4 F4", "Db9": "F3 B3 Eb4", "C7": "E3 Bb3 Eb4"}


def grin(root, third=None, v=1., long=3.8, tail=False):
    """the hook on any root: 1 b3 5 3~ (the last note starts on the minor third and is pulled up)"""
    from ds_play import nn
    return [(0, 2.7, root, 1.0, {}), (3, 1.8, root + 3, 1.02, {}), (5, .95, root + 7, .98, {}), (6, long, root + 4, 1.15, {"scoop": 1.05, "scoop_t": .17})]


def sing(s, b, notes, off=0., vel=1., oct=0., low=0., log="lead", sc=1., sax8=0, vn8=12):
    for st, l, m, v, kw in notes:
        st = off + st * sc; l = l * sc; d = s.dur(b, st, l) * .95; t = s.t(b, st) + (s.j(3) if b or st else 0.); k = dict(kw)
        s.add("lead", I.sax(m + sax8, d, v * vel, s.idx("sx%d" % m), **k), t); s.midi("lead", t, m + sax8, d, v * vel); s.note(log, s.t(b, st), m, d, round(v * vel, 3))
        g = m - 1 if "scoop" in k else None
        if oct: s.add("lead_oct", I.violins(m + vn8, d, v * oct, s.idx("vo%d" % m), glide=g + vn8 if g is not None else None, glide_t=.10), t); s.midi("lead_oct", t, m + vn8, d, v * oct)
        if low: s.add("lead_tp", I.brass([m, m + 12] if m < 72 else [m], d, v * low, s.idx("tp%d" % m)), t); s.midi("lead_tp", t, m, d, v * low)


def low_end(s, b, r, r2=None, end=16, turn=None):
    """the bass talks with the sax (0 . . 3 . 5 6), then answers itself while the horns answer him. It lands on the one"""
    third = r + 4; L = [(0, 1.5, r, 1.), (2, .9, r + 12, .80), (3, 1.7, r + 12, 1.), (5, .9, r + (3 if b != 5 else 2), .92), (6, 1.9, third, 1.1), (9, .9, r + 7, .80), (10, .9, r + 12, 1.02), (11, .9, r + 10, .92), (13, .9, r + 7, .86), (14, .9, r + 12, .9), (15, .9, (turn or r), .92)]
    for st, l, m, v in L:
        if st < end: d = s.dur(b, st, l) * .90; s.jb(s.t(b, st), m, d, v, s.idx("b%d" % m), glide=m - 1 if st == 6 else None, stac=st in (2, 3, 10, 14), cut=1.25 if st in (2, 3, 10, 14) else .9, drive=1.2); s.note("bass", s.t(b, st), m, d, v); s.midi("bass", s.t(b, st), m, d, v)


def build():
    s = Song("THE_DEADLY_SMILE_C", "SAY CHEESE", BPM, 16.0, swing=.56, key="F minor / F major (the third is bent up)"); F, Bb = nn("F4"), nn("Bb4"); s.kk = dict(tail=65.4, bloom=.13)
    for b in range(8):
        full = b >= 2; p = PLAN[b]; climb = b >= 6; end = {1: 12, 5: 14, 7: 12}.get(b, 16); cut = lambda q: "".join(x if i < end else "." for i, x in enumerate(q))
        if p: s.chord(b, 0, p[0]); s.chord(b, 6, p[1])
        # --- the grin, and the horns that agree with it
        if b in (0, 2, 4): sing(s, b, grin(F), oct=.9 if b == 4 else 0., low=.7 if b == 4 else 0.); s.move(b, 6, "GRIN", strength=3)
        if b == 1: sing(s, b, grin(Bb)); s.move(b, 6, "GRIN", strength=3)
        if b == 5: sing(s, 5, [(0, 2.7, nn("D5"), 1.12, {"scoop": 1.05, "scoop_t": .17}), (3, 1.8, nn("Bb4"), 1., {}), (5, .95, nn("F4"), .98, {}), (6, 3.8, nn("Ab4"), 1.08, {})], oct=.9, low=.7); s.move(5, 0, "GRIN_FALLS", strength=2)      # the same rhythm, starting from the smile and dropping it
        if b in (0, 2): [chord(s, b, [(st, l, c, v)], I.brass, "horns", late=2) for st, l, c, v in ((10, .7, "Eb4 A4 C5", .85), (11, .7, "Eb4 G4 C5", .8), (12, 1.6, "Eb4 A4 C5 F5", 1.1))]; s.move(b, 12, "HORNS_ANSWER")
        if b == 5: [chord(s, b, [(st, l, c, v)], I.brass, "horns", late=2) for st, l, c, v in ((10, .7, "Ab4 D5 F5", .85), (11, .7, "Ab4 C5 F5", .8), (12, 1.6, "Ab4 D5 F5 Bb5", 1.1))]
        if b == 3:                                                                        # the face slides, then springs back
            sing(s, 3, [(0, 1.8, nn("Eb5"), 1.08, {}), (2, .95, nn("Eb5"), .9, {}), (3, 1.8, nn("D5"), 1., {"glide": nn("Eb5")}), (5, .95, nn("Db5"), .95, {}), (6, 2.6, nn("C5"), 1.08, {"glide": nn("Db5")})]); sing(s, 3, [(10, .95, nn("E4"), .9, {}), (11, .95, nn("G4"), .92, {}), (12, 1.7, nn("Bb4"), 1.02, {}), (14, .95, nn("Db5"), 1., {}), (15, .9, nn("E5"), 1.08, {})]); s.move(3, 0, "FACE_SLIDES", strength=2); chord(s, 3, [(8, 1.5, "E4 Bb4 Eb5", .9)], I.brass, "horns", late=2)
        # --- low end and floor
        if p and b != 3: low_end(s, b, 29 if p[0] == "Fm7" else 34, end=end, turn={0: 33, 1: 28, 2: 36, 4: 33, 5: 28}[b])
        if b == 3:
            for st, l, m, v in ((1, .9, "Db2", .8), (2, .9, "Db3", 1.), (3, 1.6, "Db2", .95), (5, .9, "Db2", .8), (6, .9, "C3", 1.), (7, .9, "C2", .9), (9, .9, "C2", .85), (10, .9, "C3", 1.), (11, .9, "C2", .9), (13, .9, "C2", .85), (14, .9, "G1", .9), (15, .9, "E1", .95)): d = s.dur(3, st, l) * .9; s.jb(s.t(3, st), nn(m), d, v, s.idx("b3"), stac=st in (2, 6, 10), drive=1.2); s.note("bass", s.t(3, st), nn(m), d, v); s.midi("bass", s.t(3, st), nn(m), d, v)
        kicks(s, b, [x for x in (0, 4, 8, 12) if x < end], tail=65.4, bloom=.13)
        hits(s, b, "clap", lambda v, i: I.claps(v, i, n=7 if full else 4), cut("....9.......9..."), 1., late=2); hits(s, b, "snare", I.snare, cut("....9.......9..."), 1. if full else .85)
        if full: hits(s, b, "ghost", "sn_g", cut(".4.....7.4.....4" if b % 2 == 0 else ".4.....7.4....56"), 1., pan=-.06, late=4)
        hits(s, b, "ohat", "hh_o", cut("......7.......9."), 1. if full else .8, pan=.15, length=.18, hum=1.)
        hits(s, b, "hat", "hh_c", cut("835483.4835483.4" if full else "7.547..4.7547..4"[:16]), 1., pan=.2, late=-1, hum=1.5)
        if full: hits(s, b, "bongo", "bg_h", cut("7..57.7.7..57.75"), 1., pan=-.36, late=4); hits(s, b, "bongo", "bg_l", cut("......8.......8."), 1., pan=-.28, late=5); hits(s, b, "conga", "tba", cut("...7......77...."), 1., pan=.34, late=6)
        if b >= 4: hits(s, b, "tamb", "tb_sh", cut("5386538653865386"), 1., pan=-.44, late=-2); hits(s, b, "cow", "cow", cut("8...8...8...8..." if b < 6 else "8.8.8.8.8.8.8.8."), .8, pan=-.5)
        # --- comp: Rhodes on the push, wah clavinet between
        if p:
            ca, cb = V[p[0]], V[p[1]]; q = 6
            for st, l, v in ((0, 1.2, .9), (3, .8, .6), (6, 2.4, 1.), (10.98, .7, .55), (14, 1.2, .85)):
                if st < end and (full or st in (0, 6)): chord(s, b, [(st, l, ca if st < q else cb, v)], I.rhodes, "rhodes", pan=-.24)
            if full: [chord(s, b, [(st, .55, " ".join(x[:-1] + str(int(x[-1]) + 1) for x in (ca if st < q else cb).split()[1:]), v)], I.clav, "clav", pan=.44) for st, v in ((1, .5), (2, .95), (4.98, .5), (7, .8), (9, .5), (10, .95), (13, .6), (14, .9)) if st < end]
        # --- disco strings
        if b in (2, 4): mel(s, b, {2: "0:6:C6 6:4:C6 10:6:Eb6:gl=C6", 4: "10:1:C6:v=1.15 11:1:D6:v=1.1 12:1.8:Eb6:v=1.25:gl=D6 14:1:D6:v=1.1 15:1:C6:v=1.1"}[b], I.violins, "strings", .95, log="strings", hum=4)
        if b == 3: mel(s, 3, "0:3:F6 3:3:E6:gl=F6 6:4:Eb6:gl=E6", I.violins, "strings", .95, log="strings"); [(s.add("strings", I.violins(nn(m), s.dur(3, 12 + i * .5, .5), .7 + .04 * i, i, short=True), s.t(3, 12 + i * .5)), s.midi("strings", s.t(3, 12 + i * .5), nn(m), .05, .8)) for i, m in enumerate("G5 Ab5 Bb5 C6 Db6 Eb6 E6 G6".split())]
    # --- bar 2, last beat: only the sax, creeping from flat third to third
    sing(s, 1, [(12, 1.8, nn("Ab4"), 1., {}), (14, 1.9, nn("A4"), 1.12, {"glide": nn("Ab4"), "glide_t": .16})]); hits(s, 1, "snap", lambda v, i: I.crowd("snap", v, i, n=6), "12:.9 14:1", 1.); s.cue(s.t(1, 12), "STOP", "only the sax: A flat, A", 3)
    hits(s, 5, "syn", lambda v, i: I.syn_tom(v, 420 - 60 * (i % 4), 130 - 14 * (i % 4)), "14:.9 14.5:.8 15:.95 15.5:1", 1., pan=.1)
    # --- bars 7-8: the grin climbs in minor thirds, twice as fast; bass, horns, strings and sax in unison
    for k, (b, o, r, nm) in enumerate(((6, 0, 0, "F7"), (6, 8, 3, "Ab7"), (7, 0, 6, "B7"))):
        n = [(0, 1.3, F + r, 1.02, {}), (1.5, 1.2, F + r + 3, 1., {}), (3, .9, F + r + 7, 1., {}), (4, 3.4, F + r + 4, 1.18, {"scoop": 1.05, "scoop_t": .12})]; n = [(st if st != 1.5 else 2, l if st != 1.5 else .9, m, v, kw) for st, l, m, v, kw in n]
        sing(s, b, n, off=o, vel=1.05, oct=.95 if k < 2 else 1.15, low=.95 if k < 2 else 1.5, sax8=0 if k < 2 else -12, vn8=12 if k < 2 else 0); s.chord(b, o, nm); s.move(b, o + 4, "GRIN_CLIMBS", strength=3)
        for st, l, m, v in ((0, 0, 0, 0), (1, .9, 0, .85), (2, .9, 3, .95), (3, .9, 7, .95), (4, 0, 0, 0), (5, .9, 4, 1.05), (6, .9, 16, 1.), (7, .9, 4 if k < 2 else 7, .9)):
            if v: m = 29 + r + m; d = s.dur(b, o + st, l) * .9; s.jb(s.t(b, o + st), m, d, v, s.idx("bc"), stac=st == 6, drive=1.2); s.note("bass", s.t(b, o + st), m, d, v); s.midi("bass", s.t(b, o + st), m, d, v)
        ch_ = [57 + r, 60 + r, 63 + r] if k < 2 else [57 + r - 0, 60 + r, 63 + r]; nmz = " ".join(("C C# D D# E F F# G G# A A# B".split()[m % 12]) + str(m // 12 - 1) for m in ch_)
        chord(s, b, [(o, 1.2, nmz, .7), (o + 4, 2.6, nmz, 1.)], I.rhodes, "rhodes", pan=-.24); chord(s, b, [(o + 1, .5, nmz, .5), (o + 5, .5, nmz, .7), (o + 6, .7, nmz, .95), (o + 7, .5, nmz, .6)], I.clav, "clav", pan=.44)
    sing(s, 7, [(8, .9, nn("D5"), 1.05, {}), (9, .9, nn("F5"), 1.05, {}), (10, .9, nn("A5"), 1.1, {}), (11, .9, nn("F#5"), 1.15, {})], vel=1.05, oct=1.15, low=1.5, sax8=-12, vn8=0); s.chord(7, 8, "D7")
    for st, m, v in ((9, "D2", .9), (10, "D3", 1.), (11, "F#2", 1.05)): d = s.dur(7, st, .9) * .9; s.jb(s.t(7, st), nn(m), d, v, s.idx("bd"), drive=1.2); s.note("bass", s.t(7, st), nn(m), d, v); s.midi("bass", s.t(7, st), nn(m), d, v)
    hits(s, 7, "syn", lambda v, i: I.syn_tom(v, 420 - 60 * (i % 4), 130 - 14 * (i % 4)), "12.5:.8 13:.85 13.5:.9 14:1", 1., pan=-.1); hits(s, 7, "clap", lambda v, i: I.claps(v, i, n=8), "12:1 14:1", 1.)
    chord(s, 7, [(14, 1.6, "E4 Bb4 C5 E5", 1.)], I.brass, "horns"); s.jb(s.t(7, 14), 28, s.dur(7, 14, 1.7), 1.05, 3, drive=1.2); s.note("bass", s.t(7, 14), 28, s.dur(7, 14, 1.7), 1.); s.midi("bass", s.t(7, 14), 28, .2, 1.); s.chord(7, 14, "C7/E")
    # --- impacts
    s.add("boom", I.boom(.5, 43.7, decay=.16), 0.); s.add("crash", S.drum("cr", .5, idx=9) * .45, 0.)
    impact(s, 2, tail=43.7, label="TITLE: horns, clavinet, bongos, strings"); impact(s, 4, v=.6, tail=43.7, label="grin in octaves", strength=2); impact(s, 6, tail=43.7, label="the grin climbs")
    # --- final: F, and the smile stays on
    t = s.final_t = s.t(8); kicks(s, 8, (0,), 1.05, tail=65.4, bloom=.24); impact(s, 8, v=1.05, tail=43.7, label="FINAL: the third bends up and stays"); s.add("clap", I.claps(1., 99, n=8), t); s.add("snare", I.snare(1., 3), t); s.jb(t, 29, .55, 1.1, 1, drive=1.2); s.note("bass", t, 29, .55, 1.); s.midi("bass", t, 29, .55, 1.); s.chord(8, 0, "F7")
    sing(s, 8, [(0, 5, nn("A4"), 1.3, {"scoop": 1.1, "scoop_t": .24})]); s.add("lead_oct", I.violins(nn("A5"), .56, 1.2, 2, glide=nn("Ab5"), glide_t=.17), t); chord(s, 8, [(0, 4.2, "F4 C5 Eb5 A5", 1.15)], I.brass, "horns"); chord(s, 8, [(0, 4.5, "F3 C4 Eb4", .9)], I.rhodes, "rhodes", pan=-.24)
    for b, n, d in ((0, "HOOK", "tenor sax grin, slap bass, horns; room for the voice"), (1, "STOP", "beat 4: only the sax, A flat to A"), (2, "TITLE", "whole band"), (3, "SLIDE", "the line falls by semitones and springs back"), (4, "GRIN x3", "sax, trumpets, violins"), (6, "CLIMB", "the grin on F, Ab, B, D"), (8, "FINAL", "F7, the third bent up")): s.section(b, n, d)
    return s


def TONE(x):
    from dsp import filt
    return filt(filt(filt(x, "peak", 320, .7, -2.), "peak", 3000, .7, -.3), "highshelf", 10000, .7, -1.)


LEAD = ["lead"]
RIDE = [(6, 0., .4)]
MIX = {
    "kick": dict(g=0), "boom": dict(g=0), "bass": dict(g=0, sc=3, rel=.06), "lead": dict(g=0, hp=190, lp=8500, eq=((450, 1., -1.5), (1900, .8, 1.5)), plate=-15, room=-18, dly=-19, sc=1), "lead_oct": dict(g=0, hp=500, lp=8500, plate=-13, hall=-18, sc=1.5), "lead_tp": dict(g=0, hp=250, lp=8000, plate=-15, sc=1),
    "horns": dict(g=0, hp=230, lp=8000, room=-14, plate=-15, sc=1), "rhodes": dict(g=0, hp=170, lp=6000, chorus=.35, room=-17, sc=2), "clav": dict(g=0, hp=350, lp=7000, room=-16, sc=1.5), "strings": dict(g=0, hp=450, lp=8500, plate=-12, hall=-16, sc=2), "clap": dict(g=0, hp=420, lp=9000, room=-14, plate=-17), "snare": dict(g=0, hp=140, lp=9000, room=-14, plate=-18), "ghost": dict(g=0, hp=250, lp=8000, room=-16), "ohat": dict(g=0, hp=3500, lp=11000), "hat": dict(g=0, hp=4000, lp=11000),
    "bongo": dict(g=0, hp=180, room=-15), "conga": dict(g=0, hp=100, room=-15, sc=1.5), "tamb": dict(g=0, hp=2500, lp=10500, room=-18), "cow": dict(g=0, hp=450, lp=7500, room=-15), "snap": dict(g=0, hp=600, lp=9500, room=-13, plate=-16), "syn": dict(g=0, hp=90, room=-15, plate=-18), "crash": dict(g=0, hp=600, lp=9000, plate=-15),
}
T_ = dict(boom=-12, bass=.6, lead=-2.6, lead_oct=-10, lead_tp=-8.5, horns=-6.8, rhodes=-12.5, clav=-12.5, strings=-11, clap=-10, snare=-9.5, ghost=-19, ohat=-15.5, hat=-19.5, bongo=-16, conga=-14.5, tamb=-20.5, cow=-20, snap=-10, syn=-11, crash=-19)
