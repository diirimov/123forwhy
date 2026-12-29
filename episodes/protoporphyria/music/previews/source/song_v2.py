"""V2 - CURSED SUNLIGHT. 136 BPM, E Phrygian (E minor with F natural). A village dance that has gone wrong.
HOOK  E . B E . B E F | G . F E . D . B      the lute hops in threes against the four of the drums, climbs one step too far and falls back
      A . G F . E F . | E - - [low strings: b e f e]              it lands early; a short dark answer fills the hole
FLOOR a driven bass in jumps (3+3+2 between the kicks) and slides; darbuka, frame drum, congas and stamping feet under dance drums."""
from studio import *
def song():
    D = Song("PROTOPORPHYRIA_V2_CURSED_SUNLIGHT", 136, 2, 12, .55)
    A = {0: "0 1.8 E5 1 | 2 1 B4 .75 | 3 1.8 E5 .95 | 5 1 B4 .75 | 6 1 E5 .9 | 7 1 F5 .9 | 8 1.8 G5 1 | 10 1 F5 .85 | 11 1.8 E5 .95 | 13 1 D5 .8 | 14 1.8 B4 .9",
         1: "0 1.8 A5 1 | 2 1 G5 .8 | 3 1.8 F5 .95 | 5 1 E5 .8 | 6 1.8 F5 .9 | 8 2.8 E5 1.05",
         2: "0 1.8 G5 1 | 2 1 C5 .75 | 3 1.8 G5 .95 | 5 1 C5 .75 | 6 1 G5 .9 | 7 1 A5 .9 | 8 1.8 B5 1 | 10 1 A5 .85 | 11 1.8 G5 .95 | 13 1 F5 .8 | 14 1.8 D5 .9",
         3: "0 1.8 F5 1 | 2 1 E5 .8 | 3 1.8 D5 .95 | 5 1 C5 .8 | 6 1.8 D5 .9 | 8 2.8 E5 1.05",
         4: "0 1 E5 1 | 1 1 B4 .65 | 2 1 E5 .8 | 3 1.8 E5 .95 | 5 1 B4 .75 | 6 1 E5 .9 | 7 1 F5 .9 | 8 1.8 G5 1 | 10 1 A5 .85 | 11 1.8 B5 .98 | 13 1 A5 .8 | 14 1.8 G5 .9",
         5: "0 1.8 C6 1 | 2 1 B5 .8 | 3 1.8 A5 .95 | 5 1 G5 .8 | 6 1.8 A5 .9 | 8 2.8 B5 1.05",
         6: "0 1.8 A5 1 | 2 1 D5 .75 | 3 1.8 A5 .95 | 5 1 D5 .75 | 6 1 A5 .9 | 7 1 B5 .9 | 8 1.8 C6 1 | 10 1 B5 .85 | 11 1.8 A5 .95 | 13 1 G5 .8 | 14 1.8 F5 .9",
         7: "0 1 G5 1 | 1 1 F5 .7 | 2 1 E5 .8 | 3 1 F5 .9 | 4 1 E5 .75 | 5 1 D5 .8 | 6 1.8 F5 .95 | 8 2.8 E5 1.05",
         8: "0 1 B5 1 | 2 1 B5 .85 | 3 1.8 C6 .95 | 5 1 B5 .8 | 6 1.8 A5 .9 | 8 1 G5 1 | 10 1 G5 .85 | 11 1.8 A5 .95 | 13 1 G5 .8 | 14 1.8 F5 .9",
         9: "0 1 E5 1 | 2 1 E5 .85 | 3 1.8 F5 .95 | 5 1 G5 .8 | 6 1.8 A5 .9 | 8 2.8 B5 1.05", 10: "0 1 A5 1 | 2 1 A5 .85 | 3 1.8 B5 .95 | 5 1 A5 .8 | 6 1.8 G5 .9 | 8 1 F5 1 | 10 1 F5 .85 | 11 1.8 G5 .95 | 13 1 F5 .8 | 14 1.8 E5 .9",
         11: "0 1 D5 1 | 2 1 D5 .85 | 3 1.8 E5 .95 | 5 1 F5 .8 | 6 1.8 D5 .9 | 8 2.8 E5 1.05"}
    ANS = {1: "11 .9 B3 .8 | 12 .9 E4 .95 | 13 .9 F4 .85 | 14 1.6 E4 1", 3: "11 .9 E4 .85 | 12 .9 F4 .9 | 13 .9 G4 .9 | 14 .9 F4 .95 | 15 .9 D4 .9", 5: "11 .9 E4 .8 | 12 .9 G4 .95 | 13 .9 A4 .85 | 14 1.6 G4 1", 7: "11 .9 B3 .85 | 12 .9 D4 .9 | 13 .9 F4 .95 | 14 .9 A4 .95 | 15 .9 G#4 .95", 9: "11 .9 E4 .8 | 12 .9 G4 .95 | 13 .9 A4 .85 | 14 1.6 B4 1", 11: "11 .9 B3 .8 | 12 .9 E4 .95 | 13 .9 F4 .85 | 14 1.6 E4 1"}
    CH = dict(Em=("E1", "E3 B3", "G4 B4 E5"), F=("F1", "F3 C4", "A4 C5 F5"), C=("C2", "G3 C4", "G4 C5 E5"), G=("G1", "G3 D4", "G4 B4 D5"), Dm=("D2", "A3 D4", "A4 D5 F5"), Am=("A1", "A3 E4", "A4 C5 E5"))
    PL = {-2: [(0, "Em")], -1: [(0, "F"), (8, "Em")], 0: [(0, "Em"), (14, "Dm")], 1: [(0, "F"), (8, "Em")], 2: [(0, "C"), (8, "G"), (14, "Dm")], 3: [(0, "Dm"), (8, "Em")], 4: [(0, "Em"), (8, "G")], 5: [(0, "Am"), (8, "Em")], 6: [(0, "Dm"), (8, "F")], 7: [(0, "Dm"), (8, "Em")], 8: [(0, "Em"), (8, "C")], 9: [(0, "Am"), (8, "G")], 10: [(0, "F"), (8, "Dm")], 11: [(0, "Dm"), (8, "Em")]}
    at = lambda b, s: CH[[c for q, c in PL[b] if q <= s][-1]]; notes = lambda x: [nn(q) for q in x.split()]
    # under the narrator: the hook on the bare lute, hands on skin, feet on the ground
    for b in (-2, -1):
        for t, d, m, v, q, i in D.line(b, A[b + 2], "hook (lute)"): D.add("i_lute", lute(m, d, v, i), t)
        for s in (0, 3, 6, 8, 11) + ((14,) if b == -2 else ()): D.add("i_drone", lute(nn(at(b, s)[0]) + 12, .30, .9, s), D.t(b, s), 1. if s in (0, 8) else .7)
        for s, n, g in ((0, "dar_d", 1.), (3, "dar_t", .6), (4, "dar_k", .5), (6, "dar_d", .8), (8, "dar_d", 1.), (10, "dar_t", .6), (11, "dar_t", .7)) + (((13, "dar_k", .5), (14, "dar_t", .7)) if b == -2 else ()): D.add("i_hand", st(S.drum(n, .8), .2), D.t(b, s), g)
        for s in (0, 8): D.add("i_frame", st(S.drum("frame", .9)), D.t(b, s))
        for s in range(0, 16 if b == -2 else 12): D.add("i_shake", st(S.drum("shaker_s", .7), -.4), D.t(b, s), .9 if s % 4 == 2 else .45)
        for s in (4, 12) if b == -2 else (4,): D.add("i_clap", clap(s, 1., 0.), D.t(b, s))
        for s in (2, 5, 10, 13) if b == -2 else (2, 5, 10): D.add("i_str", short([nn("B3"), nn("E4")] if b == -2 or s >= 8 else [nn("C4"), nn("F4")], .8, s, "sp"), D.t(b, s))
    for t, d, m, v, q, i in D.line(-1, "11 .9 E4 .8 | 12 .9 F4 .85 | 13 .9 G4 .9 | 14 .9 A4 1", "answer (low strings)"): D.add("i_str", gallop([m, m - 12], v, i), t - .006, 1.6)
    for s, v in ((12, .5), (13, .65), (14, .8), (14.7, .95)): D.add("i_hand", st(S.drum("dar_t", v), .2), D.t(-1, s), v); D.add("i_frame", st(S.drum("tom_l", v)), D.t(-1, s), .7 * v)
    D.mark(-2, 0, "the hook on the lute, under the narrator"); D.mark(-1, 11, "low strings and hands pull into the drop"); D.mark(0, 0, "DROP: everything jumps")
    BP = {0: "2 .9 0 1 | 3 .8 12 .9 | 5 .8 0 .9 | 6 1.6 0 1 | 10 .9 0 1 | 11 .8 12 .95 | 13 .8 0 .9 | 14 .8 12 .9 | 15 .8 10 .85", 1: "2 .9 0 1 | 3 .8 12 .9 | 6 .9 0 1 | 7 .8 12 .9 | 9 .8 0 .9 | 10 1.6 0 1 | 13 .8 0 .85 | 14 .8 12 .95 | 15 .8 3 .85"}
    for b in range(D.nb):
        for s in (0, 4, 8, 12): D.kicks.append(D.t(b, s)); D.add("kick", kick(46., .042, .08, .28), D.t(b, s))
        last = None
        for z in BP[b % 2].split(" | "):
            q, l, iv, v = map(float, z.split()); c = at(b, q)[0]; iv = 4 if iv == 3 and c == "G1" else iv; m = nn(c) + int(iv); t, d = D.t(b, q), D.d(b, q, l); D.add("bass", bass_growl(m, d * .96, v, last if last and abs(last - m) == 12 and q in (11, 14) else None), t); D.notes.append(dict(part="bass", bar=b, step=q, t=round(t, 4), dur=round(d, 4), midi=m, vel=v)); last = m
        for s in (4, 12): D.add("clap", clap(b * 2 + s // 12, 1., .9), D.t(b, s)); D.add("stomp", st(S.drum("stomp2", .9), .1), D.t(b, s), .8)
        for s in range(16):
            D.add("shake", st(S.drum("shaker_s", .8), -.45), D.t(b, s) - .004, (.5, .35, 1., .45)[s % 4])
            if s % 4 == 2: D.add("hats", st(hp(S.drum("hh_o", .85, length=.15), 3500), .2), D.t(b, s))
            elif s % 2: D.add("hats", st(hp(S.drum("hh_c", .5), 5000), -.2), D.t(b, s), .35)
        for s, n, g in ((0, "dar_d", .6), (2, "dar_t", .6), (3, "dar_t", .9), (5, "dar_k", .5), (6, "dar_d", 1.), (7, "dar_k", .5), (9, "dar_t", .6), (10, "dar_d", .9), (11, "dar_t", .9), (13, "dar_t", .6), (14, "dar_d", .8), (15, "dar_k", .7)): D.add("hands", st(S.drum(n, .85), .35), D.t(b, s) + rng("h", b, s).normal(0, .0015), g)
        for s, n, g in ((3, "conga", .8), (6, "tumba", 1.), (11, "conga", .8), (14, "tumba", .9), (15, "conga", .7)): D.add("hands", st(S.drum(n, .7), -.4), D.t(b, s), g * .8)
        if b % 4 == 3: [D.add("hands", st(S.drum("tom_l" if s % 2 else "tom_h", .9), .3 * (-1) ** s), D.t(b, s), .7 + .1 * (s - 12)) for s in (12, 13, 14, 15)]
    for b, g in ((0, 1.), (4, .6)): D.add("hit", st(S.drum("gran", .95, idx=5)), D.t(b), g); D.add("hit", st(hp(S.drum("piatti", .99), 500), -.1), D.t(b), .4 * g)
    for b in range(D.nb):
        L = D.line(b, A[b], "hook (lute)"); strings = b >= 4
        for t, d, m, v, q, i in L:
            D.add("lute", lute(m, d, v, i), t); D.add("spic", violins(m, d, v, b * 2 + i, leg=.72 if d < .3 else .88, solo=.9, bite=.4, sec=.2), t - .010, 1. if strings else .62)
            if strings and m <= 78 and q % 8 in (0, 3): D.add("spic", violins(m + 12, d * .6, v * .30, i + 1, solo=.6, bite=.3, sec=0), t - .010)
        for t, d, m, v, q, i in D.line(b, ANS.get(b, ""), "answer (low strings, far violin)"):
            D.add("answer", gallop([m, m - 12], v, i), t - .006); D.add("answer", short([m, m + 12], v, i, "sp"), t - .008, .8)
        if b in ANS: legato(D, "ghost", [(t, d, m + 12, v, q, i) for t, d, m, v, q, i in D.line(b, ANS[b])], p=.4, vib=.1)
        for s in (2, 6, 10, 14):
            if not (b in ANS and s >= 11): D.add("strum", short(notes(at(b, s)[2]), 1., b + s, "pz"), D.t(b, s)); [D.add("strum", st(S.play("lute", x, .12, 1., 0, .05, tilt=False), .3), D.t(b, s) + .007 * j, .5) for j, x in enumerate(notes(at(b, s)[2]))]
        for s in (0, 3, 6, 8, 11, 14): D.add("riff", gallop(notes(at(b, s)[1]), 1. if s in (0, 8) else .8, b + s), D.t(b, s) - .006)
    LV = dict(kick=-13.8, bass=-13.4, clap=-20.5, stomp=-27., shake=-31.5, hats=-27., hands=-22.8, hit=-25., lute=-13.4, spic=-15.6, answer=-19.5, ghost=-27., strum=-25., riff=-24.5,
              i_lute=-17.9, i_drone=-23.5, i_hand=-24., i_frame=-26., i_shake=-34., i_clap=-28., i_str=-26.)
    FX = dict(kick=dict(mono=1), bass=dict(mono=1, dip=(.85, .02, .055), eq=[("peak", 700, .8, -1.5)]), clap=dict(room=.9), stomp=dict(hp=80, lp=3000, room=.5), shake=dict(hp=3000, lp=12000), hats=dict(hp=4500, lp=12500), hands=dict(hp=130, room=.6), hit=dict(hp=40, room=.4),
              lute=dict(hp=170, eq=[("peak", 350, .8, -4.), ("peak", 2400, .8, 3.5), ("highshelf", 6500, .7, 2.)], room=.5, hall=.6), spic=dict(hp=300, degrit=8, eq=[("peak", 3000, .9, -2.5), ("highshelf", 7500, .7, -3.)], room=.4, hall=.8), answer=dict(hp=130, room=.6, hall=.8), ghost=dict(degrit=8, hp=400, lp=7000, hall=1.8), strum=dict(hp=380, hall=.5), riff=dict(hp=130, room=.5),
              i_lute=dict(hp=110, eq=[("peak", 420, .9, -1.5), ("peak", 2600, .8, 2.), ("highshelf", 6000, .7, 3.)], hall=1., room=.4), i_drone=dict(hp=70, hall=.5), i_hand=dict(hp=90, room=.9), i_frame=dict(hp=60, room=.6), i_shake=dict(hp=2500, lp=12000), i_clap=dict(hp=500, room=1.4), i_str=dict(hp=150, hall=.8))
    STEMS = dict(kick="kick", bass="bass", percussion="clap stomp shake hats hands hit fx_room", lute="lute strum", strings="spic answer riff ghost", hall="fx_hall", opening="i_lute i_drone i_hand i_frame i_shake i_clap i_str")
    return D, LV, FX, STEMS, dict(hall_t=.9)
