"""V3 - THE LAST CELEBRATION. 136 BPM, C minor with a flat second and a tritone, swing .515. Dark jungle dance, ritual electronics.

THE RIFF (balafon, struck iron on the long notes) is a drum that happens to have pitches:   xx.xx.x.  xx.xx.x.
    C C . Db C . Gb . | F F . Eb F . Db . |  C C . Db C . Gb . | F Eb . Db Eb . C .
It never stops. The floor under it does the moving: C - C - Ab - Db/G, so the same notes turn darker without changing.
THE BASS: before the title only the riff's own two long notes; from the title on it rolls through every 16th that is not a
kick and shows its teeth on 3, 6, 11 and 14.
Bars 5-6: an iron melody of slow falling semitones. Bars 7-8: the riff will not move, but its long note does: Gb, G, Ab, then
A, Bb, B in three great steps, and the door shuts on C."""
import os
from dd_play import *

BPM = 136; DELAY = 60 / BPM * .75


def cell(a, b, hi, st=0, v=1.): return f"{st}:1:{a}:v={1.05 * v:.2f} {st + 1}:1.6:{a}:v={.78 * v:.2f} {st + 3}:1:{b}:v={.95 * v:.2f} {st + 4}:1.6:{a}:v={.8 * v:.2f} {st + 6}:1.8:{hi}:v={1.2 * v:.2f}"


HOOKS = {
    "a": [cell("C5", "Db5", "Gb5") + " " + cell("F5", "Eb5", "Db5", 8), cell("C5", "Db5", "Gb5") + " 8:1:F5:v=1.05 9:1.6:Eb5:v=.85 11:1:Db5:v=.95 12:1.6:Eb5:v=.85 14:1.8:C5:v=1.15"],
    "b": ["0:3:C5:v=1.1 3:1:G5 4:2:Gb5 6:2:C5:v=1. 8:3:C5:v=1.1 11:1:Ab5 12:2:G5 14:2:Db5:v=1.1", "0:3:C5:v=1.1 3:1:G5 4:2:Gb5 6:2:C5:v=1. 8:2:Eb5 10:2:D5 12:2:Db5 14:2:C5:v=1.1"],
}
H1, H2 = HOOKS[os.environ.get("DD_HOOK3", "a")]
RIFF = [H1, H2, H1, cell("F5", "Gb5", "Db5") + " " + cell("G5", "F5", "B4", 8), H1, H2, cell("C5", "Db5", "Gb5", 0, 1.10) + " " + cell("C5", "Db5", "G5", 8, 1.14), cell("C5", "Db5", "Ab5", 0, 1.18)]
CH = [("Cm", "Cm"), ("Cm", "Cm"), ("Ab7", "Ab7"), ("Db", "G7"), ("Cm", "Cm"), ("Ab7", "Db"), ("Cm", "Cm5"), ("Cm6", "G7")]
ROOT = {"Cm": ("C2", "Db3", "Gb2", "Db2"), "Ab7": ("Ab1", "Ab2", "Eb2", "Gb2"), "Db": ("Db2", "Db3", "Ab2", "C2"), "G7": ("G1", "G2", "D2", "B1"), "Cm5": ("C2", "Db3", "Gb2", "G2"), "Cm6": ("C2", "Db3", "Ab2", "Ab2")}
THIN = {0: "2:.9:C2:c=.6 3:.85:Db3:v=.95:c=1.4 6:1.75:Gb2:v=1.05:c=1.6:gl=C2 10:.9:C2:c=.6 11:.85:Db3:v=.95:c=1.4 14:1.75:Db2:v=1.05:c=1.6:gl=C2", 1: "2:.9:C2:c=.6 3:.85:Db3:v=.95:c=1.4 6:1.75:Gb2:v=1.05:c=1.6:gl=C2 10:.9:C2:c=.6 11:.85:Db3:v=.95:c=1.4"}


def roll(c, h):
    """half a bar of rolling bass: root on 1 2, octave bite on 3, root 5, the riff's own long note on 6-7"""
    r, o, x, y = ROOT[c]; t = x if h == 0 else y; z = 8 * h
    return f"{z + 1}:.9:{r}:v=.78:c=.5 {z + 2}:.9:{r}:v=.9:c=.7 {z + 3}:.85:{o}:v=.95:c=1.5 {z + 5}:.9:{r}:v=.8:c=.5 {z + 6}:1.75:{t}:v=1.08:c=1.7:gl={r}"


def build():
    s = Song("DANCING_DEAD_V3_LAST_CELEBRATION", "THE LAST CELEBRATION", BPM, swing=.515, key="C minor (flat 2, flat 5)")
    al = lambda b, st, l, c, v, i, tk="vox_ho", **k: (s.add(tk, I.men(ch(c), s.dur(b, st, l) * .95, v, i, **k), s.t(b, st) - .008), [s.midi(tk, s.t(b, st), m, s.dur(b, st, l), v) for m in ch(c)], s.note("men", s.t(b, st), ch(c)[-1], s.dur(b, st, l), v))
    for b in range(8):
        c1, c2 = CH[b]; full = b >= 2; big = b >= 4; end = {5: 14, 7: 8}.get(b, 16); tail = 51.9 if c1 == "Ab7" else 49.; cut = lambda p, e=end: "".join(x if i < e else "." for i, x in enumerate(p)); s.chord(b, 0, c1)
        if c2 != c1: s.chord(b, 8, c2)
        # --- the riff: two players an octave apart, iron on the long notes
        mel(s, b, RIFF[b], I.balafon, "lead", .97, pan=-.08, log="lead", hum=2); mel(s, b, RIFF[b], I.balafon, "lead_lo", .95, tr=-12, pan=.14, hum=2.5); mel(s, b, RIFF[b], lambda m, d, v, idx=0, **k: S.play("vc_spic", m, max(d, .12), v, idx, rel=.05), "lead_vc", .9, tr=-12, pan=-.22, hum=4)
        mel(s, b, RIFF[b], lambda m, d, v, idx=0, **k: I.balafon(m, d, v, idx, soft=not big), "lead_hi", .85, tr=12, pan=.26, hum=3)
        iron = " ".join(t for t in RIFF[b].split() if float(t.split(":")[0]) % 8 == 6); mel(s, b, iron, lambda m, d, v, idx=0, **k: I.steel(m, d, v, idx), "iron", .95, tr=0, pan=.30, hum=2); mel(s, b, iron, I.nyunga, "iron", .8, tr=0, pan=-.35, hum=3)
        # --- engine
        z = THIN.get(b) or roll(c1, 0) + " " + roll(c2, 1); e = {5: 14, 7: 8}.get(b, 16); bass(s, b, " ".join(t for t in z.split() if float(t.split(":")[0]) < e), I.bass_roll, vel=1. if full else .92, growl=1. if full else .8)
        kicks(s, b, [x for x in (0, 4, 8, 12) if x < end], tail=tail, bloom=.21, click=.32, knock=.26, sweep=150, drive=1.8, skin=.35)
        for st in (0, 4, 8, 12):
            if st < end: s.add("feet", I.crowd("stomp", .85 + .15 * (st % 8 == 0), s.idx("feet"), n=6) * (1. if full else .7), s.t(b, st) + .004); s.midi("feet", s.t(b, st), 35, .08, .7)                 # everybody's feet
        for st, v in grid(cut("....9.......9...")): t = s.t(b, st); s.add("clap", I.claps(v, s.idx("clap"), n=5), t + .001); s.midi("clap", t, 39, .08, v)
        if full: [(s.add("snare", S.drum("snare", .85 * v, idx=s.idx("sn"), length=.14, pitch=-2), s.t(b, st) + .001), s.midi("snare", s.t(b, st), 38, .08, v)) for st, v in grid(cut("....9.......9..."))]
        # --- the ring of drums: two bobobo players hocket every 16th between them, the big drum falls on the long notes
        if b != 6: hits(s, b, "bob", "bob_hi", cut("9.6.8.69.6.8.6.7"), 1., pan=.40, late=4)                   # bar 7: they all stop but one
        
        if full and b != 6: hits(s, b, "bob2", "bob_tre", cut(".7.8.7..8.7.8.7."), 1., pan=-.40, late=5); hits(s, b, "bob2", "bob_slap", cut("....7.......7..6"), .9, pan=-.42, late=3)
        hits(s, b, "low", "bob_bass", cut("8..6....8..6...." if full else "8..6..9.8..6..9."), .8, pan=-.06, late=4)
        if full: hits(s, b, "low", "giant", cut("......9.......9." if not odd(b) else "...6..9....6..9."), 1., pan=.06, late=3)
        if b in (4, 5): hits(s, b, "djem", "djembe", "............8.75" if b != 5 else "............8...", 1., pan=-.54, late=4)
        # --- iron bell and seeds
        hits(s, b, "bell", "ago_lo", cut("8.....7.8......." if not odd(b) else "8.....7...8....."), 1., pan=-.30, hum=1.5, pitch=.2)
        if full: hits(s, b, "bell", "ago_hi", cut("...7.......7.6.." if not odd(b) else "...7..........7."), .8, pan=-.34, hum=1.5, pitch=-1.0)
        for st, v in grid(cut("7384738473847384", {7: 8}.get(b, 16))): hits(s, b, "shk", "maraca" if st % 2 == 0 else "egg", f"{int(st)}:{v:.2f}", 1., pan=.36 if st % 2 else -.2, late=-2, hum=1.5)
        hits(s, b, "hat", "hat_o", cut("..8...8...8...8."), 1. if full else .6, pan=.10, length=.07, hum=1.5)
    # --- the slow iron song above bars 5-6: G Gb F Eb Db, falling
    for b, z in ((4, "0:6:G5:v=1.05 6:2:Gb5 8:8:F5"), (5, "0:6:Eb5 6:8:Db5:v=1.05"), (6, "0:2.6:C5")): mel(s, b, z, lambda m, d, v, idx=0, **k: I.vibe(m, d, v, idx, hard=True), "answer", 1., tr=12, pan=.18, log="answer", hum=4); mel(s, b, z, I.steel, "answer", .8, tr=0, pan=-.18, hum=5)
    # --- men: low, far away, on the riff's long notes; never words
    al(1, 14, 1.8, "C2 G2", 1., 1, n=5, vowel="oh", fall=1.5)
    for b, st, c, v in ((2, 14, "C#2 Ab2", .8), (3, 6, "Db2 Ab2", .8), (3, 14, "G2 B2", .95), (4, 6, "C2 Gb2", .9), (4, 14, "C#2 F2", .85), (5, 6, "Ab2 Eb3", .95), (5, 14, "C2 G2", .9), (6, 6, "C2 Gb2 Gb3", 1.), (6, 14, "C2 G2 G3", 1.05), (7, 6, "C2 Ab2 Ab3", 1.1)): al(b, st, 1.9, c, v, b * 2 + (st > 8), n=4, vowel="oh" if b < 6 else "ah", fall=1.4)
    hits(s, 6, "bob", "bob_ten_m", " ".join(f"{i}:{.35 + .04 * i:.2f}" for i in range(16)), 1., pan=.1, late=2); hits(s, 6, "djem", "djembe", ".5.6.7.7.7.8.8.9", 1., pan=-.5, late=3)          # one player starts to roll and does not stop
    s.add("feet", I.crowd("stomp", 1.4, 31, n=8), 0.); s.add("boom", I.boom(.8, 49, decay=.2), 0.); hits(s, 0, "low", "giant", "0:1", 1.1, hum=0); s.add("clap", I.claps(.35, 97, n=7), 0.); s.add("crash", S.drum("crash", .9, idx=1) * .5, 0.)
    # --- turns
    [hits(s, 1, tk, n, p, v, pan=pn, late=2, pitch=pi) for tk, n, p, v, pn, pi in (("tom", "tom", "12.67:.75 13.33:.85", 1., -.2, 5), ("tom", "giant", "14:.95 15:.8", 1., .2, 0))]      # a triplet stumble before the title
    hits(s, 3, "tom", "tom", "8:.8 11:.85 14:.95", 1., pan=.15, pitch=2, late=2); hits(s, 5, "tom", "tom", "14:.8 14.5:.85 15:.9 15.5:1", 1., pan=.0, pitch=4, late=1)
    # bar 8, second half: stop-time. Three great steps (3+3+2) and the drums alone in between
    mel(s, 7, "8:1.6:A5:v=1.2 11:1.6:Bb5:v=1.2 14:1.6:B5:v=1.3", I.balafon, "lead", 1., log="lead", pan=-.08, hum=1); mel(s, 7, "8:1.6:A5:v=1.2 11:1.6:Bb5:v=1.2 14:1.6:B5:v=1.3", I.balafon, "lead_lo", 1., tr=-12, hum=1); mel(s, 7, "8:1.6:A5:v=1.2 11:1.6:Bb5:v=1.2 14:1.6:B5:v=1.3", I.balafon, "lead_hi", 1., tr=12, pan=.26, hum=2); mel(s, 7, "8:1.6:A5 11:1.6:Bb5 14:1.6:B5:v=1.1", lambda m, d, v, idx=0, **k: S.play("vc_spic", m, max(d, .12), v, idx, rel=.05), "lead_vc", 1., tr=-12, hum=2); mel(s, 7, "8:1.6:A5 11:1.6:Bb5 14:1.6:B5", I.steel, "iron", 1., pan=.3, hum=1)
    bass(s, 7, "8:1.7:F1:v=1.1:c=1.6 11:1.7:Gb1:v=1.1:c=1.6 14:1.7:G1:v=1.15:c=1.8", I.bass_roll); [kicks(s, 7, (st,), tail=tl, bloom=.21, click=.26, knock=.26, sweep=150, drive=1.8, skin=.35) for st, tl in ((8, 43.7), (11, 46.2), (14, 49.))]
    for st, v in ((8, .9), (11, .95), (14, 1.05)): s.add("clap", I.claps(v, s.idx("clap"), n=7), s.t(7, st)); hits(s, 7, "low", "giant", f"{st}:{min(v, 1)}", 1., late=0); s.move(7, st, "STOMP", strength=3); al(7, st, 1.6, {8: "F2 C3 A3", 11: "Gb2 Db3 Bb3", 14: "G2 D3 B3"}[st], v, 40 + st, n=5, vowel="ah", fall=1.2)
    hits(s, 7, "bob", "bob_hi", "9:.6 9.5:.65 10:.8 12:.65 12.5:.7 13:.85 15:.8 15.5:.95", 1., pan=.35, late=1); hits(s, 7, "bob2", "bob_tre", "9.25:.55 10.25:.7 12.25:.6 13.25:.75 15.25:.85 15.75:1", 1., pan=-.35, late=1)
    # --- breath of the crowd turned backwards into the big downbeats
    for b, c in ((2, "C3 Gb3"), (4, "B2 F3"), (6, "C3 Eb3 Gb3")): swell(s, b, 0, I.men(ch(c), .5, 1., 60 + b, n=4), s.beat * (1.1 if b != 4 else 2), "vox_sw", .9)
    for b, v in ((2, 1.), (4, .75), (6, .8)): s.add("boom", I.boom(v, 51.9 if b == 2 else 49, decay=.28), s.t(b)); s.add("crash", S.drum("crash", .9, idx=b) * v, s.t(b)); s.cue(s.t(b), "IMPACT", {2: "TITLE: THE DANCING DEAD", 4: "iron song", 6: "the long note climbs"}[b], 3 if b == 2 else 2)
    t = s.final_t = s.t(8); kicks(s, 8, (0,), 1.05, tail=49, bloom=.26, drive=1.8, skin=.35); bass(s, 8, "0:4:C2:c=1.4", I.bass_roll); s.add("boom", I.boom(1.1, 49), t); s.add("crash", S.drum("crash", .9, idx=1), t); s.add("clap", I.claps(1., 99, n=8), t); hits(s, 8, "low", "giant", "0:1", hum=0)
    for i, m in enumerate(ch("G4 C5 Eb5 C6")): s.add("lead", I.balafon(m, .4, .85, 5), t + .003 * i); s.add("iron", I.steel(m, .5, .7, 5), t + .003 * i); s.midi("lead", t, m, .5, .9)
    s.note("lead", t, nn("C6"), .5, 1.); s.chord(8, 0, "Cm"); al(8, 0, 3.2, "C2 G2 C3", 1.15, 90, n=6, vowel="ah", fall=.0); hits(s, 8, "bell", "ago_lo", "3:.7 6:.5", 1., pan=-.3)
    for b, n, d in ((0, "HOOK", "riff, two-note bass, one drummer"), (2, "TITLE", "full engine, the floor drops to Ab"), (4, "THE IRON SONG", "falling semitones above, djembe"), (6, "THE CLIMB", "the riff stands still, its long note rises by semitones"), (7, "STOP-TIME", "three great steps 3+3+2"), (8, "FINAL", "")): s.section(b, n, d)
    for b in range(7): s.move(b, 6, "STAMP", strength=2); s.move(b, 14, "STAMP", strength=2)
    return s


def odd(b): return b % 2 == 1


LEAD = ["lead"]
RIDE = [(4, 0., .2), (6, .2, .9)]          # (bar, dB before, dB after)
MIX = {
    "kick": dict(g=0), "boom": dict(g=0), "bass": dict(g=0, sc=6, rel=.085), "lead": dict(g=0, hp=240, lp=10000, eq=((850, .8, 1.5), (3400, .9, -1.5)), room=-15, plate=-18, dly=-22, sc=1, degrit=(5, 1800), ld=1), "lead_lo": dict(g=0, hp=240, lp=6500, eq=((300, .8, -3.),), sc=1.5), "lead_vc": dict(g=0, hp=260, lp=5500, eq=((320, .8, -3.),), room=-17, sc=1.5, degrit=(6, 1800)), "lead_hi": dict(g=0, hp=700, lp=10500, room=-16, plate=-17, dly=-20, degrit=(5, 2500)), "feet": dict(g=0, hp=140, lp=9000, room=-15), "iron": dict(g=0, hp=300, lp=7500, plate=-12, dly=-17, sc=1, degrit=(5, 1800)), "answer": dict(g=0, hp=400, lp=8000, plate=-11, hall=-14, sc=2),
    "clap": dict(g=0, hp=420, lp=9500, room=-14, plate=-18), "snare": dict(g=0, hp=200, lp=8500, room=-16), "bob": dict(g=0, hp=180, room=-17, sc=1), "bob2": dict(g=0, hp=180, room=-17, sc=1), "low": dict(g=0, hp=85, eq=((330, .9, -3.),), room=-17, plate=-24, sc=2.5), "djem": dict(g=0, hp=170, lp=9000, room=-16, sc=1), "tom": dict(g=0, hp=80, room=-14, plate=-18), "bell": dict(g=0, hp=600, lp=8500, room=-14, plate=-18, degrit=(4, 2500)),
    "shk": dict(g=0, hp=2800, lp=11000), "hat": dict(g=0, hp=3800, lp=10500), "crash": dict(g=0, hp=600, lp=9500, plate=-15), "vox_ho": dict(g=0, hp=95, eq=((260, 1., -2.), (1900, .8, 2.)), plate=-9, dly=-18), "vox_sw": dict(g=0, hp=160, lp=6000, plate=-12),
}
T = dict(boom=-12, bass=-.4, lead=-4.4, lead_hi=-11.5, feet=-10, lead_lo=-15, lead_vc=-15.5, iron=-11.5, answer=-12, clap=-8.5, snare=-13.5, bob=-13.5, bob2=-13.5, low=-11.5, djem=-17, tom=-14, bell=-20, shk=-19, hat=-16.5, crash=-22, vox_ho=-10.2, vox_sw=-18)
