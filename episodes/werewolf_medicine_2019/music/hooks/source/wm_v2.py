"""V2 - SIDE EFFECTS. 132 BPM, F sharp minor, straight 16ths. Medical panic disco.

THE RIFF is a string section that cannot sit still. Two knocks and a shout, the note under it, the note again, then it falls:
    F#m  C#C# F# . . E#F# . A . . G . . F# .   |  F#m | G   C#C# F# . . E#F# . D' . . B . . [tablets]
F sharp is squeezed from both sides: E sharp below, G above. The first half always repeats, the second half always jumps further.
THE MOTOR: a 1977 sequencer bass in 16ths, never on the kick at full voice, the filter opening all the way through the piece.
THE NEWSROOM: teletype hammers, pulsing violins, timpani and a horn section that shouts the falling accents. Tablets in a bottle for a shaker.
Bars 5-6 throw the whole riff up a minor third. Bar 8 climbs a step every beat, A B C C#, and lands where nobody expects it: the same
chord with D under it. Not over."""
from wm_play import *

BPM = 132; DELAY = 60 / BPM * .75
KN = "0:.95:C#5:v=.88 1:.95:C#5:v=.92 2:2.6:F#5:v=1.12 5:.95:F5:v=.88 6:1.8:F#5:v=1.02"
RA = KN + " 8:2.7:A5:v=1.12 11:2.7:G5:v=1.05 14:1.8:F#5:v=1."
RB = KN + " 8:2.7:D6:v=1.18 11:2.4:B5:v=1.05"                                        # then a hole: the tablets answer alone
RC = KN + " 8:2.7:D6:v=1.18 11:2.4:B5:v=1.05"                       # +3: F6 D6 B5 = C#7b9
CLIMB = "0:.95:E5:v=.9 1:.95:E5:v=.92 2:1.8:A5:v=1.1 4:.95:F#5:v=.92 5:.95:F#5:v=.94 6:1.8:B5:v=1.12 8:.95:G5:v=.94 9:.95:G5:v=.96 10:1.8:C6:v=1.15 12:.95:G#5:v=.98 13:.95:G#5:v=1. 14:1.8:C#6:v=1.2"
CHORDS = {"F#m": "A3 C#4 F#4", "G": "B3 D4 G4", "Am": "C4 E4 A4", "C#7": "B3 F4 G#4", "A": "C#4 E4 A4", "Bm": "B3 D4 F#4", "C": "C4 E4 G4", "Bb": "Bb3 D4 F4"}
ARP = {"F#m": "F#5 A5 C#6", "G": "G5 B5 D6", "Am": "A5 C6 E6", "C#7": "G#5 B5 F6", "A": "A5 C#6 E6", "Bm": "F#5 B5 D6", "C": "G5 C6 E6", "Bb": "Bb5 D6 F6"}
ROOT = {"F#m": "F#2", "G": "G2", "Am": "A2", "C#7": "C#2", "A": "A2", "Bm": "B2", "C": "C3", "Bb": "Bb2"}
SQ = [(0, "F#m"), (11, "G"), (14, "F#m")]                                              # the floor is squeezed with the tune
PLAN = [SQ, [(0, "F#m"), (8, "G")], SQ, [(0, "F#m"), (8, "G")], [(0, "Am"), (11, "Bb"), (14, "Am")], [(0, "Am"), (8, "C#7")], SQ, [(0, "A"), (4, "Bm"), (8, "C"), (12, "C#7")]]
at = lambda b, st: [c for p, c in PLAN[b] if p <= st][-1]


def build():
    s = Song("WEREWOLF_V2_SIDE_EFFECTS", "SIDE EFFECTS", BPM, swing=.5, key="F sharp minor", length=16.2)
    for b in range(8):
        full = b >= 2; mid = b >= 4; big = b >= 6; end = 12 if b == 1 else 16; cut = lambda p: "".join(c if i < end else "." for i, c in enumerate(p)); tr = 3 if b in (4, 5) else 0
        [s.chord(b, st, c + ("b9" if c == "C#7" else "")) for st, c in PLAN[b]]
        riff = {0: RA, 1: RB, 2: RA, 3: RB, 4: RA, 5: RC, 6: RA, 7: CLIMB}[b]; riff = " ".join(t for t in riff.split() if float(t.split(":")[0]) < end)
        # --- the riff: real violins and violas, the analog voice an octave below, the disco section on top in the payoff
        mel(s, b, riff, I.spic, "lead", .95, tr=tr, pan=-.06, log="lead", hum=2.5)
        mel(s, b, riff, I.anlg, "lead_an", .95 if full else .7, tr=tr - 12, pan=.05, hum=1.5, bright=.75 if not full else 1.)
        if full: mel(s, b, riff, lambda m, d, v, idx=0, **k: I.disco_str(m, min(d, .30), v, idx, attack=.010), "lead_st", .95, tr=tr, pan=.10, hum=2.5)
        if b == 6: mel(s, b, riff, lambda m, d, v, idx=0, **k: I.disco_str(m, min(d, .26), v, idx, attack=.010), "lead_oc", .95, tr=12, pan=-.20, hum=3.)
        # --- the motor
        for st in range(end):
            c = at(b, st); r = nn(ROOT[c]); n = r + (12 if st % 4 == 2 and r < 48 else 0); v = (.32, .86, 1., .90)[st % 4]
            if st == 15 and b in (0, 2, 6): n = nn("G2" if b != 6 else "E2")                                      # the squeeze again, under the floor
            if b == 7: n = {"A": 33, "Bm": 35, "C": 36, "C#7": 37}[c] + (12 if st % 4 == 2 else 0)  # the climb starts low and never falls back
            if st == 15 and b == 3: n = nn("E2")
            t = s.t(b, st); d = s.dur(b, st, .86); s.add("bass", I.bass_motor(n, d, v, st, cut=(.50, .58, .85, .90, 1.0, 1.05, 1.1, 1.25)[b] * (1.12 if st % 4 == 2 else 1.)), t); s.note("bass", t, n, d, v); s.midi("bass", t, n, d, v)
        # --- the worried 16ths: three notes over four beats, so the accent never lands twice in the same place
        for st in range(end):
            if not full and st % 4 == 0: continue
            q = ch(ARP[at(b, st)]); i = (b * 16 + st) % 3; v = (.95, .62, .72)[i] * (1. if full else .75); s.add("arp", I.arp(q[i], s.dur(b, st, .7), v, st, bright=.7 + .08 * b), s.t(b, st) + s.j(1), pan=(-.55, .55, 0.)[i]); s.midi("arp", s.t(b, st), q[i], s.dur(b, st, .7), v)
        # --- the floor
        kicks(s, b, [x for x in (0, 4, 8, 12) if x < end], tail=46.5, bloom=.15, click=.26, knock=.24, sweep=145, length=.36)
        for st, v in grid(cut("....9.......9...")): t = s.t(b, st); s.add("clap", I.claps(v * (1. if full else .8), s.idx("clap"), n=6 if full else 4), t + .001); s.midi("clap", t, 39, .08, v)
        if full: hits(s, b, "snare", "snare", cut("....9.......9..." if b != 5 else "....9......."), .95, hum=1., length=.18)
        hits(s, b, "hat", "hh_o", cut("..9...9...9...9."), 1. if full else .75, pan=-.12, length=.15, decay=.085, hum=1.)
        if full: hits(s, b, "hatc", "hh_c", cut("86.786.786.786.7"), .9, pan=.14, hum=1.)
        for st, v in grid(cut("4.7.4.75.47.4.77" if not b % 2 else "4.7.4.75.4757577")): hits(s, b, "pills", I.pillbottle, f"{int(st)}:{v:.2f}", 1., pan=.40, late=-1, hum=1.5)
        if not full: hits(s, b, "tick", I.ticker, cut("57.6.576.57.6.75" if not b % 2 else "57.6.5767.56.576"), 1., pan=-.45, hum=1.5)
        # --- the horn section shouts the falling accents
        if full and b != 7:
            H = {2: ((8, 1.8, "A3 C#4 F#4 A4"), (11, 1.8, "G3 B3 D4 G4"), (14, 1.4, "F#3 A3 C#4 F#4")), 3: ((8, 2.2, "G3 B3 D4 G4"),)}; H[6] = H[2]; H[4] = [(p, l, " ".join(c.split())) for p, l, c in H[2]]; H[5] = ((8, 2.2, "G#3 B3 F4 G#4"), (11, 1.6, "G#3 B3 D4 F4"))
            for p, l, c in H[b]: ms = [m + (tr if b == 4 else 0) for m in ch(c)]; d = s.dur(b, p, l); v = 1. if p == 8 else .9; s.add("horns", I.horns(ms, d, v, s.idx("hn")), s.t(b, p) + s.j(2)); [s.midi("horns", s.t(b, p), m, d, v) for m in ms]
        # --- stabs on the '&': the clavinet pushes
        if full:
            for st in ((2, 6, 10, 14) if b != 7 else (2, 6, 10, 14)): c = at(b, st); ms = ch(CHORDS[c]); d = s.dur(b, st, .8); s.add("comp", I.clav(ms, d, .9 if st % 8 == 6 else .8, s.idx("cl")), s.t(b, st) + s.j(2), pan=.36); [s.midi("comp", s.t(b, st), m, d, .8) for m in ms]
        for st, c in PLAN[b]:
            nx = ([p for p, _ in PLAN[b] if p > st] + [end])[0]; d = s.dur(b, st, max(nx - st, 1)) * .96; ms = ch(CHORDS[c]); s.add("pad", I.warmpad(ms, d, .9 if full else .7, cutoff=700 + 90 * b), s.t(b, st)); [s.midi("pad", s.t(b, st), m, d, .6) for m in ms]
    # bar 2, beat 4: the band is cut off; tablets, a tremolo and a rip into the title
    t = s.t(1, 12); [hits(s, 1, "pills", I.pillbottle, p, 1.25, pan=0., hum=0) for p in ("12:1 13:.7 14:1 15:.7",)]; s.add("trem", I.disco_str(ch("G5 B5"), s.beat * .92, 1., 40, trem=True, attack=.02), t); s.midi("trem", t, nn("G5"), s.beat, .8); s.midi("trem", t, nn("B5"), s.beat, .8); s.add("rip", I.strings_rip(nn("F#4"), nn("F#5"), s.beat * .97, 1., seed=3), t); s.move(1, 12, "STOP_TABLETS", strength=3); s.note("lead", s.t(1, 14), nn("G5"), .1, .0) if False else None
    [s.add("fill", S.drum("snare", .55 + .06 * i, idx=i, length=.12), s.t(5, 12 + i * .5), pan=.05) for i in range(8)]; [s.midi("fill", s.t(5, 12 + i * .5), 38, .06, .6) for i in range(8)]; s.add("rip", I.strings_rip(nn("C#5"), nn("C#6"), s.beat * .97, .8, seed=4), s.t(5, 12)); s.move(5, 12, "SPROUT", strength=3)
    [s.move(7, 4 * i, "CLIMB", strength=2) for i in range(4)]; s.move(4, 0, "KEY_JUMPS_UP", strength=3)
    for i, (st, c) in enumerate(((2, "A3 C#4 E4 A4"), (6, "B3 D4 F#4 B4"), (10, "C4 E4 G4 C5"), (14, "C#4 F4 G#4 C#5"))): ms = ch(c); d = s.dur(7, st, 1.5); s.add("horns", I.horns(ms, d, .9 + .05 * i, 30 + i), s.t(7, st)); [s.midi("horns", s.t(7, st), m, d, .9) for m in ms]
    for b, v in ((2, 1.), (4, .85), (6, .95)): s.add("boom", I.boom(v, 46.5, decay=.22), s.t(b)); s.add("crash", S.drum("crash2", .9, idx=b) * v, s.t(b)); s.cue(s.t(b), "IMPACT", {2: "MAIN GROOVE: horns, snare, full strings", 4: "everything jumps up a minor third", 6: "riff in three octaves"}[b], 3 if b == 2 else 2)
    [(s.add("timp", S.drum("timp", v, idx=i, pitch=p), s.t(b, st)), s.midi("timp", s.t(b, st), 47, .4, v)) for i, (b, st, v, p) in enumerate(((2, 0, .95, -4.8), (4, 0, .85, -1.8), (6, 0, .95, -4.8), (8, 0, 1., -1.8)))]
    hits(s, 3, "pills", I.pillbottle, "14:1 14.5:.7 15:1 15.5:.8", 1.35, pan=.1, hum=0); s.move(3, 14, "TABLETS_ANSWER", strength=2)
    ro = sum(np.pad(I.arp(m, .3, 1., 3), (0, 48000))[:40000] for m in ch("F#5 A5 C#6")); swell(s, 6, 0, ro, s.beat * 1.4, "fx", .8)
    # final hit; the ticker types a last word
    t = s.final_t = s.t(8); kicks(s, 8, (0,), 1.05, tail=73.4, bloom=.24); bass(s, 8, "0:3.2:D2", I.bass_motor); s.add("boom", I.boom(1.05, 36.7), t); s.add("crash", S.drum("crash2", .9, idx=1), t); s.add("clap", I.claps(1., 99, n=8), t); s.chord(8, 0, "Dmaj7 (F#m over D)")
    s.add("horns", I.horns(ch("D3 A3 F#4 A4 C#5"), .42, 1.1, 50, fall=1.5), t); [s.midi("horns", t, m, .42, 1.) for m in ch("D3 A3 F#4 A4 C#5")]; s.add("lead", I.spic(nn("F#5"), .3, 1.1, 9), t); s.add("lead", I.spic(nn("F#6"), .3, .8, 9), t); s.note("lead", t, nn("F#5"), .35, 1.); s.add("lead_st", I.disco_str(ch("F#5 C#6 F#6"), .40, 1.1, 60, stab=True, attack=.008), t); s.add("lead_an", I.anlg(nn("F#4"), .35, 1., 3), t); s.midi("lead", t, nn("F#5"), .35, 1.)
    hits(s, 8, "tick", I.ticker, "4:.8 5:.7 7:.8 8:.6 10:.9", 1.2, pan=-.2, hum=2.); hits(s, 8, "pills", I.pillbottle, "8:.8 9:.6 10:1", 1.2, pan=.3, hum=2.)
    for b, n, d in ((0, "HOOK", "string riff, sequencer bass, ticker; room for the narration"), (1, "STOP", "last beat: tablets, tremolo and a rip"), (2, "MAIN GROOVE", "horns shout the falling accents, snare, clavinet"), (4, "UP", "the whole riff jumps a minor third"), (6, "PANIC", "riff in three octaves, filter wide open"), (7, "CLIMB", "a step higher every beat: A B C C#"), (8, "FINAL", "hit on the unexpected chord; the ticker types a last word")): s.section(b, n, d)
    return s


def TONE(x):
    from dsp import filt
    return filt(filt(filt(x, "peak", 300, .7, -2.), "peak", 3300, .9, -1.), "highshelf", 11500, .7, -1.2)


LEAD = ["lead"]
RIDE = [(2, -.3, 0.), (6, 0., .3)]
MIX = {
    "kick": dict(g=0), "boom": dict(g=0), "bass": dict(g=0, sc=4, rel=.05, eq=((250, 1., -2.),)), "lead": dict(g=0, hp=260, lp=7500, room=-14, plate=-15, dly=-19, sc=1), "lead_an": dict(g=0, hp=200, lp=5500, plate=-17, dly=-18, sc=1.5, tape=1.1), "lead_st": dict(g=0, hp=300, lp=8500, chorus=.3, hall=-12, plate=-15, sc=1.5), "lead_oc": dict(g=0, hp=600, lp=8000, chorus=.3, hall=-11, sc=2),
    "arp": dict(g=0, hp=450, lp=7500, dly=-13, plate=-17, sc=3), "comp": dict(g=0, hp=260, lp=6000, room=-15, sc=1.5), "pad": dict(g=0, hp=190, lp=3500, sc=6, rel=.18), "horns": dict(g=0, hp=170, lp=8500, room=-13, plate=-14, sc=1), "trem": dict(g=0, hp=400, lp=8000, hall=-11), "rip": dict(g=0, hall=-12, chorus=.4), "timp": dict(g=0, hp=60, lp=3000, hall=-14),
    "clap": dict(g=0, hp=400, lp=9500, room=-14, plate=-17), "snare": dict(g=0, hp=170, lp=9000, plate=-16, room=-15), "hat": dict(g=0, hp=4000, lp=12000, sc=2), "hatc": dict(g=0, hp=5500, lp=12000), "pills": dict(g=0, hp=700, lp=9500, room=-16), "tick": dict(g=0, hp=700, lp=8000, room=-15), "fill": dict(g=0, hp=170, lp=8000, plate=-15), "fx": dict(g=0, hp=300), "crash": dict(g=0, hp=700, lp=10000, plate=-16),
}
T = dict(boom=-12, bass=1.4, lead=-5.8, lead_an=-6.2, lead_st=-10.8, lead_oc=-15.5, arp=-16, comp=-14, pad=-13.5, horns=-9.5, trem=-17, rip=-15, timp=-16, clap=-8.5, snare=-12.5, hat=-14.5, hatc=-21, pills=-17.5, tick=-21, fill=-20, fx=-19, crash=-20)
