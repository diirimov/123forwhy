"""B - SARDONIC. 132 BPM in 12/8: a tarantella on a disco floor. G minor that is forced to smile in G major.

Where the words come from: 'sardonic', risus sardonicus, is the grin of Sardinia; the tarantella is the southern-Italian dance that was
prescribed against spasms. So: mandolins, reed pipes and tamburello, over four-on-the-floor, a galloping bass and disco strings.
THE TUNE, one bar that skips and one bar that limps, then three claps everybody can join:
    G . Bb D . Eb D . Bb G' . .  |  F# . Eb . D . A  . . CLAP CLAP CLAP        limp = steps of two inside a beat of three
THE FORCED SMILE: in bars 5-6 nothing changes but the third (Bb becomes B): the same tune, suddenly beaming, whether it wants to or not.
THE SPASM: in bar 7 the limp takes over the whole band, six equal blows across four kicks. The last chord is dragged from Bb up to B."""
from ds_play import *

BPM = 132; DELAY = 60 / BPM * 2 / 3; GRID = "12 per bar (12/8); step values are sixteenths of a bar, triplet i = step i*4/3"
m1 = "0:1.9:G4:v=1. 2:.95:Bb4:v=.88 3:1.9:D5:v=1.05 5:.95:Eb5:v=.92 6:1.9:D5:v=1.02 8:.95:Bb4:v=.88 9:2.8:G5:v=1.15"
m2 = "0:1.9:F#5:v=1.1 2:1.9:Eb5:v=1.05 4:1.9:D5:v=1.02 6:2.7:A4:v=1.08"
m2up = "0:1.9:F#5:v=1.1 2:1.9:G5:v=1.05 4:1.9:A5:v=1.1 6:2.7:D5:v=1.08"                       # second ending: the limp turns upward, into the major
M1 = m1.replace("Bb4", "B4").replace("Eb5", "E5"); M2 = m2.replace("Eb5", "E5")
CH = {"Gm": ("G3 Bb3 D4", "G1"), "Eb": ("G3 Bb3 Eb4", "Eb1"), "D7": ("F#3 C4 D4", "D2"), "G": ("G3 B3 D4", "G1"), "C": ("G3 C4 E4", "C2"), "Ab": ("Ab3 C4 Eb4", "Ab1"), "Bb": ("F3 Bb3 D4", "Bb1")}
PLAN = [("Gm", "Eb"), ("D7", "D7"), ("Gm", "Eb"), ("D7", "D7"), ("G", "C"), ("D7", "D7"), ("Ab", "Ab"), ("D7", "D7")]


def lead(s, b, spec, vel=1., rd=1., oct=False, trem=13.2, log="lead", orn=False):
    sp = T(spec)
    mel(s, b, sp, lambda m, d, v, idx=0, **k: I.mandolin(m, d, v, idx, trem=trem if d > .28 else 0.), "lead", vel, pan=-.10, log=log, hum=2)
    if rd: mel(s, b, sp, I.reeds, "lead_rd", vel * rd, pan=.10, hum=3)
    if oct: mel(s, b, sp, lambda m, d, v, idx=0, **k: I.violins(m, d, v, idx, bright=.2), "lead_vn", vel * (1. if oct == 12 else 1.25), tr=12 if oct == 12 else 0, hum=3)      # an octave up, or in unison where that would leave the violins' range


def st3(i): return i * 4 / 3


def bassline(s, b, c0, c1, end=12):
    r = [nn(CH[c0][1])] * 3 + [nn(CH[c1][1])]; nx = nn(CH[PLAN[b + 1][0]][1]) if b < 7 else 31
    for q in range(4):
        m = r[q]; up = m + 12 if m < 36 else m + 7 if q % 2 else m + 12
        L = [(1, m, .84, .92), (2, up if q != 3 else (nx + 1 if nx < m else nx - 1), 1., .92)]
        if q == 0 and b % 2 == 0: L.insert(0, (0, m, .92, .9))
        for i, n_, v, g in L:
            st = st3(q * 3 + i)
            if q * 3 + i < end: d = s.dur(b, st, 4 / 3) * g; s.jb(s.t(b, st), n_, d, v, s.idx("b%d" % n_), stac=False, synth=.35); s.note("bass", s.t(b, st), n_, d, v); s.midi("bass", s.t(b, st), n_, d, v)


def claps3(s, b, v=1., n=8):
    for i, w in ((9, .92), (10, .8), (11, 1.05)): t = s.t(b, st3(i)); s.add("clap3", I.claps(w * v, s.idx("c3"), n=n), t + .001); s.midi("clap", t, 39, .08, w); s.add("stomp", I.crowd("stomp", w * v, s.idx("st"), n=5), t); s.midi("stomp", t, 35, .08, w); s.move(b, st3(i), "CLAP", strength=2); s.note("clap3", t, 39, .1, w)


def build():
    s = Song("THE_DEADLY_SMILE_B", "SARDONIC", BPM, 15.4, key="G minor, forced into G major"); s.kk = dict(tail=49, bloom=.12)
    for b in range(8):
        c0, c1 = PLAN[b]; full = b >= 2; major = b in (4, 5); lock = b == 6; end = {1: 9, 7: 9}.get(b, 12); cut = lambda p: "".join(x if i < end else "." for i, x in enumerate(p)); s.chord(b, 0, c0)
        if c1 != c0: s.chord(b, st3(9), c1)
        # --- the tune
        sp = {0: m1, 1: m2, 2: m1, 3: m2up, 4: M1, 5: M2}.get(b)
        if sp: lead(s, b, sp, 1., rd=1. if full else .8, oct=12 if major else 0)
        if major: mel(s, b, T({4: "0:1.9:B4 2:.95:D5 3:1.9:G5 5:.95:G5 6:1.9:G5 8:.95:D5 9:2.8:B5", 5: "0:1.9:A5 2:1.9:G5 4:1.9:F#5 6:2.7:C5"}[b]), I.reeds, "lead_th", .9, pan=.42, hum=4)     # the second pipe, in thirds
        # --- bass and floor
        if not lock and b != 7: bassline(s, b, c0, c1, end)
        kicks(s, b, [x for x in (0, 4, 8, 12) if x * .75 < end], tail=49, bloom=.12)
        quiet = lambda p: "." * 12 if lock else cut(p)                                       # bar 7: nothing but the blows and the kick
        hits(s, b, "clap", lambda v, i: I.claps(v, i, n=6 if full else 4), G(quiet("...9.....9..")), 1., late=1); hits(s, b, "snare", I.snare, G(quiet("...9.....9..")), 1. if full else .8)
        hits(s, b, "tamb", "tb1", G(quiet("6.96.96.96.9" if full else "..7..7..7..7")), 1., pan=.34, late=-1); hits(s, b, "tamb", "tb2", G(quiet("9..9..9..9..")), .55, pan=.30); hits(s, b, "tamb", "tb_sh", G(quiet("363363363363")), .9, pan=.38, late=-2)
        hits(s, b, "frame", "frame", G(quiet("7..5.86..5.8" if b % 2 == 0 else "7.65.86.65.8")), 1., pan=-.28, late=4)
        hits(s, b, "ohat", "hh_o", G(quiet("..9..9..9..9")), 1. if full else .7, pan=-.14, late=-1, length=.15, hum=1.)
        if full: hits(s, b, "hat", "hh_c", G(quiet("65.65.65.65.")), 1., pan=-.18, late=-2, hum=1.5)
        # --- oom-PAH-pah: strummed strings on 2 and 3 of every beat
        if full and not lock and b != 7:
            for q in range(4):
                c = c1 if q == 3 else c0
                for i, v in ((1, .62), (2, 1.)):
                    if q * 3 + i < end: chord(s, b, [(st3(q * 3 + i), 1., CH[c][0], v)], each(lambda m, d, v, idx=0: I.mandolin(m, min(d, .10), v, idx)), "comp", pan=.46); (i == 2 or q == 3) and chord(s, b, [(st3(q * 3 + i), .9, CH[c][0], v)], each(I.low_strings), "pah", pan=-.40)
        # --- disco strings: the long line over the dance
        if b in (2, 3): mel(s, b, T({2: "0:6:D6 6:3:C6:gl=D6 9:3:Bb5:gl=C6", 3: "0:4:A5 4:2:C6:gl=A5 6:3:D6:gl=C6"}[b]), I.violins, "strings", .95, log="strings", hum=4)
        if b in (1, 3, 5): claps3(s, b, 1. if b > 1 else .95, n=9)
    s.cue(s.t(1, 12), "STOP", "the band stops; three claps answer alone", 3)
    # swirl of violins into the title and into the smile
    for b, notes in ((1, "D5 E5 F#5 G5 A5 Bb5 C6 D6 E6"), (3, "D5 E5 F#5 G5 A5 B5 C6 D6 F#6"), (5, "Ab5 G5 F#5 F5 E5 Eb5 D5 Db5 C5")):
        for i, m in enumerate(notes.split()): st = 12 + i * 4 / 9; s.add("swirl", I.violins(nn(m), s.dur(b, st, .5), .55 + .055 * i, i, short=True), s.t(b, st)); s.midi("swirl", s.t(b, st), nn(m), s.dur(b, st, .44), .8)
    s.move(4, 0, "FORCED_SMILE", strength=3); s.move(6, 0, "SPASM", strength=3)
    # --- bar 7: the spasm. Everything stops except six equal blows across four kicks: the tune's own falling leap, a semitone too high
    for k, (m, m_, c, r) in enumerate((("Eb5", "C5", "Ab3 C4 Eb4", "Ab1"), ("C5", "Ab4", "Ab3 C4 Eb4", "Ab2"), ("Ab5", "Eb5", "Ab3 C4 Eb4", "Ab1"), ("Eb5", "C5", "Ab3 C4 Eb4", "Ab2"), ("G5", "Eb5", "G3 Bb3 Eb4", "G2"), ("F#5", "D5", "F#3 C4 D4", "D2"))):
        i = 2 * k; lead(s, 6, f"{i}:1.55:{m}:v={1.02 + .03 * k:.2f}", 1.05, oct=1); mel(s, 6, T(f"{i}:1.55:{m_}"), I.reeds, "lead_th", 1., pan=.42); chord(s, 6, [(st3(i), 1.6, c, 1.05)], each(lambda m, d, v, idx=0: I.mandolin(m, d, v, idx)), "comp", pan=.46); chord(s, 6, [(st3(i), 1.6, c, 1.1)], each(I.low_strings), "pah", pan=-.40)
        d = s.dur(6, st3(i), st3(2)) * .80; v = 1.05; s.jb(s.t(6, st3(i)) + (.012 if i % 3 == 0 else 0), nn(r), d, v, s.idx("bl"), synth=.5); s.note("bass", s.t(6, st3(i)), nn(r), d, v); s.midi("bass", s.t(6, st3(i)), nn(r), d, v)
        hits(s, 6, "tom", "tom_l" if k % 2 == 0 else "tom_h", f"{st3(i):.4f}:{.85 + .03 * k:.2f}", 1., pan=-.15 if k % 2 == 0 else .15); hits(s, 6, "clap3", lambda v, i: I.claps(v, i, n=7), f"{st3(i):.4f}:.8", 1.); s.move(6, st3(i), "BLOW", strength=2)
    # --- bar 8: it breaks loose, spins up the scale, three claps
    lead(s, 7, "0:.95:F#5:v=1.1 1:.95:G5 2:.95:A5 3:.95:Bb5:v=1.15 4:.95:A5 5:.95:G5 6:.95:F#5:v=1.1 7:.95:Eb5 8:.95:F#5", 1.05, oct=1); mel(s, 7, T("0:3:D5 3:3:G5 6:3:A4"), I.reeds, "lead_th", .9, pan=.42)
    for i, m, v in ((1, "D2", .84), (2, "D3", 1.), (4, "D2", .84), (5, "Eb3", 1.), (7, "D2", .84), (8, "F#2", 1.)): d = s.dur(7, st3(i), st3(1)) * .92; s.jb(s.t(7, st3(i)), nn(m), d, v, s.idx("bz"), synth=.35); s.note("bass", s.t(7, st3(i)), nn(m), d, v); s.midi("bass", s.t(7, st3(i)), nn(m), d, v)
    for q in range(3):
        for i, v in ((1, .62), (2, 1.)): chord(s, 7, [(st3(q * 3 + i), 1., CH["D7"][0], v)], each(lambda m, d, v, idx=0: I.mandolin(m, min(d, .10), v, idx)), "comp", pan=.46); i == 2 and chord(s, 7, [(st3(q * 3 + i), .9, CH["D7"][0], v)], each(I.low_strings), "pah", pan=-.40)
    claps3(s, 7, 1.1, n=10); s.move(7, 0, "SPIN", strength=2)
    # --- impacts
    s.add("boom", I.boom(.5, 49, decay=.16), 0.); s.add("stomp", I.crowd("stomp", .8, 11, n=6), 0.)
    impact(s, 2, tail=49, label="TITLE: the whole village comes in"); impact(s, 4, v=.8, tail=49, label="FORCED SMILE: minor becomes major"); impact(s, 6, v=.9, tail=52, label="SPASM: six blows across four kicks")
    # --- final: G minor dragged up into G major
    t = s.final_t = s.t(8); kicks(s, 8, (0,), 1.05, tail=49, bloom=.24); impact(s, 8, v=1.1, tail=49, label="FINAL: the third is dragged from B flat to B"); s.add("clap3", I.claps(1., 99, n=9), t); s.add("snare", I.snare(1., 3), t); s.jb(t, 31, .55, 1.1, 1, synth=.5); s.note("bass", t, 31, .55, 1.); s.midi("bass", t, 31, .55, 1.); s.chord(8, 0, "Gm > G")
    lead(s, 8, "0:4:G5:v=1.15", 1.05, oct=1); drag = [(0, 0.), (.12, 0.), (.34, 1.), (.9, 1.)]; s.add("lead_th", I.reeds(nn("Bb4"), .52, 1.35, 1, bend=drag), t, pan=.3); s.midi("lead_th", t, nn("Bb4"), .2, 1.); s.midi("lead_th", t + .25, nn("B4"), .3, 1.); s.add("strings", I.violins(nn("Bb5"), .52, 1.2, 2, bend=drag), t); s.add("strings", I.violins(nn("D6"), .52, .9, 3), t)
    chord(s, 8, [(0, 3, "G3 D4", 1.05)], each(I.low_strings), "pah", pan=-.3); chord(s, 8, [(0, 3, "G3 D4 G4", 1.)], each(lambda m, d, v, idx=0: I.mandolin(m, d, v, idx)), "comp", pan=.4)
    for b, n, d in ((0, "HOOK", "mandolins and pipes, gallop bass; room for the voice"), (1, "CLAPS", "stop, three claps"), (2, "TITLE", "whole band, disco strings"), (4, "FORCED SMILE", "same tune in G major, pipes in thirds"), (6, "SPASM", "six equal blows across four kicks"), (7, "SPIN", "up the scale, three claps"), (8, "FINAL", "minor third dragged to major")): s.section(b, n, d)
    return s


def TONE(x):
    from dsp import filt
    return filt(filt(filt(x, "peak", 300, .7, -1.5), "peak", 3600, .7, -1.), "highshelf", 9000, .7, -1.5)


LEAD = ["lead", "lead_rd"]
RIDE = [(6, 0., .5)]
MIX = {
    "kick": dict(g=0), "boom": dict(g=0), "bass": dict(g=0, sc=3.5, rel=.06), "lead": dict(g=0, hp=230, lp=9500, eq=((480, 1., -1.5),), room=-14, plate=-17, sc=1), "lead_rd": dict(g=0, hp=240, lp=8000, room=-15, plate=-17, sc=1), "lead_vn": dict(g=0, hp=500, lp=8500, plate=-13, hall=-18, sc=1.5), "lead_th": dict(g=0, hp=260, lp=8000, plate=-15, sc=1),
    "comp": dict(g=0, hp=230, lp=8000, room=-15, sc=1.5), "pah": dict(g=0, hp=130, lp=6000, room=-14, sc=1.5), "strings": dict(g=0, hp=400, lp=8500, plate=-12, hall=-16, sc=2), "swirl": dict(g=0, hp=400, lp=8500, plate=-13), "clap": dict(g=0, hp=420, lp=9000, room=-14, plate=-18), "clap3": dict(g=0, hp=350, lp=9000, room=-12, plate=-14), "snare": dict(g=0, hp=140, lp=9000, room=-14, plate=-19),
    "tamb": dict(g=0, hp=1800, lp=10500, room=-17), "frame": dict(g=0, hp=70, room=-14, sc=1), "ohat": dict(g=0, hp=3500, lp=11000), "hat": dict(g=0, hp=4000, lp=11000), "stomp": dict(g=0, hp=70, room=-13), "tom": dict(g=0, hp=65, room=-14), "crash": dict(g=0, hp=600, lp=9000, plate=-15),
}
T_ = dict(boom=-12, bass=1.2, lead=-3.4, lead_rd=-5.6, lead_vn=-10, lead_th=-11, comp=-13, pah=-12.5, strings=-10.8, swirl=-11, clap=-11, clap3=-5.5, snare=-10, tamb=-15, frame=-12, ohat=-16.5, hat=-21, stomp=-9.5, tom=-8.5, crash=-19)
