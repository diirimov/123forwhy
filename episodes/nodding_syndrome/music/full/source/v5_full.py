"""NODDING V5 JUNGLE GROOVE, the whole minute: 136 BPM, 34 bars = 60.000 s exactly (2 under the narrator, 32 after the drop).
Bars 0 to 7 are the approved song, note for note. Then every four to eight bars something else takes the lead:
  A  0- 7  approved                                B  8-11  balafon, marimba and kalimba call, the flute answers;  12-15 the flute with a second flute below it
  C 16-17  drums, bell, talking drum, one long flute cry (the kick never stops);  18-19 the tune climbs back;  20-23 second drop, over F minor, the bass busier
  D 24-31  the tune with everybody; the last bar runs out on the dominant and the toms, so that 60.000 s falls into 0.000 s"""
import v5_jungle as A
from afro import *
import nod as N
NAME, BPM = "NODDING_V5_JUNGLE_GROOVE", 136; C = Clock(BPM, 8, 33, .53); BARS = 32; LUFS, NARR, UNDER = A.LUFS, A.NARR, A.UNDER
L = dict(A.LEAD); BASS = dict(A.BASS); CH = dict(A.CH); MAR = dict(A.MAR); K = dict(A.K)
L |= {10: "10 1 C6 .9 g | 11 1 Eb6 1. | 12 1 C6 .9 | 13 2.6 Bb5 1. f", 11: "10 1 G5 .9 g | 11 1 Bb5 .9 | 12 1 C6 .95 | 13 2.6 Eb6 1. s", 12: "10 1 C6 .9 g | 11 1 Eb6 1. | 12 1 C6 .9 | 13 2.6 Ab5 1. f", 13: "9 1 F5 .85 | 10 1 G5 .9 | 11 1 B5 .95 | 12 1 D6 1. | 13 2.8 B5 1. s",
      16: "0 5 G6 1. s | 6 1 Eb6 .85 | 7 1 F6 .85 | 8 6 C6 1. f", 17: "",
      18: "0 1.7 G5 1. s | 2 1 C6 .9 g | 3 1 G5 .85 | 4 1.7 Bb5 1. | 8 1.7 Ab5 1. s | 10 1 C6 .9 g | 11 1 Ab5 .85 | 12 1.7 C6 1.", 19: "0 1.7 Bb5 1. s | 2 1 Eb6 .9 g | 3 1 Bb5 .85 | 4 1.7 D6 1. | 8 1 B5 .9 | 9 1 D6 .95 | 10 4 F6 1. s",
      20: L[4], 21: "2 1 C6 1. g | 3 1 Ab5 .85 | 4 1.7 C6 1. | 6 1 Eb6 .9 | 7 1 F6 1. | 8 1.8 Eb6 .95 <F6 | 10 1 C6 .85 | 11 1 Eb6 .9 | 12 1 Ab5 .85 | 13 1 Bb5 .9 | 14 1.7 C6 1. s", 22: L[6], 23: L[7], 31: "0 1.7 Ab5 1. s | 2 1 Db6 .9 g | 3 1 Ab5 .85 | 4 1.7 B5 1. | 6 1 Ab5 .85 | 7 1 G5 .95 | 9 1 B5 .9 | 10 1 D6 .95 | 11 1 F6 .95 | 12 3.4 D6 1. f"}
CALL = {8: "0 1.7 G5 1. | 2 1 C6 .9 | 3 1 G5 .85 | 4 1.7 Bb5 1. | 6 1 G5 .85 | 7 2 F5 1.", 10: "0 1.7 Ab5 1. | 2 1 C6 .9 | 3 1 Ab5 .85 | 4 1.7 Bb5 1. | 6 1 Ab5 .85 | 7 2 F5 1.", 11: "0 1.7 Ab5 1. | 2 1 C#6 .9 | 3 1 Ab5 .85 | 4 1.7 B5 1. | 6 1 Ab5 .85 | 7 1 G5 1."}; CALL[9] = CALL[8]
CALL |= {18: L[18], 19: "0 1.7 Bb5 1. | 2 1 Eb6 .9 | 3 1 Bb5 .85 | 4 1.7 D6 1."}
HARM = {0: "0 1.7 Eb5 1. s | 2 1 G5 .9 | 3 1 Eb5 .85 | 4 1.7 G5 1. | 6 1 Eb5 .85 | 7 2.6 C5 1. | 10 1 G4 .85 | 11 1 G4 .9 | 12 2.6 C5 1.", 1: "0 1.7 Eb5 1. s | 2 1 G5 .9 | 3 1 Eb5 .85 | 4 1.7 G5 1. | 6 1 Eb5 .85 | 7 2.6 Bb4 1. | 10 1 Eb5 .85 | 11 1 G5 .9 | 12 2.6 Bb5 1.",
        2: "0 1.7 C5 1. s | 2 1 Ab5 .9 | 3 1 Eb5 .85 | 4 1.7 Eb5 1. | 6 1 C5 .85 | 7 2.6 C5 1. | 10 1 C5 .85 | 11 1 Ab4 .9 | 12 2.6 C5 1.", 3: "0 1.7 F5 1. s | 2 1 Ab5 .9 | 3 1 F5 .85 | 4 1.7 G5 1. | 6 1 F5 .85 | 7 1 D5 .95 | 9 1 D5 .85 | 10 1 D5 .9 | 11 1 G5 .95 | 12 2.4 B5 1."}
CH |= {8: "C4 F4 Ab4 C5", 9: "B3 D4 G4 B4"}
r2 = lambda r, u, y, z: f"1.5 .5 {r} .6 | 2 .95 {r} 1. | 3 .9 {u} .75 | 6 .95 {r} 1. | 7 .9 {u} .8 | 9 .8 {r} .7 | 10 1.6 {r} 1. | 13 .8 {y} .85 | 14 1.9 {y} 1. >{z}"
BASS |= {20: r2("C2", "C3", "Eb2", "F2"), 21: r2("F2", "F3", "Eb2", "Ab1"), 22: r2("Ab1", "Ab2", "Bb1", "G1"), 23: "2 .95 G1 1. | 3 .9 G2 .75 | 5 .9 G1 .85 | 7 1.7 B1 1. >G1 | 10 1.7 G1 1. | 13 .9 B1 .9 | 14 .9 D2 1. | 15 .9 F2 1.",
         16: "2 .95 C2 1. | 6 .95 C2 1. | 7 .9 C3 .7 | 14 1.9 Bb1 1. >C2", 17: "2 .95 C2 1. | 6 .95 C2 1. | 7 .9 Eb3 .7 | 10 .95 C2 .9 | 13 .8 Bb1 .8 | 14 1.9 Bb1 1. >C2", 18: "2 1.7 C2 1. | 6 1.7 C2 1. | 10 1.7 Ab1 1. | 14 1.7 Ab1 1.", 19: "2 1.7 Eb2 1. | 6 1.7 D2 1. | 10 .9 G1 1. | 11 .9 G2 .8 | 12 .9 G1 1. | 13 .9 B1 .9 | 14 1.9 D2 1. >C2"}
#        what each bar takes from the approved song (f) and what is new:  tune, call, second flute, chord, bass, kick
F = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 0, 1, 2, 7, 4, 5, 0, 1, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 3]
TUNE = F[:8] + [10, 11, 12, 13, 0, 1, 2, 7, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 31]
BA = F[:8] + [0, 1, 2, 3, 4, 5, 6, 7, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 3]
CHD = [CH[f] for f in F]; CHD[16] = CHD[17] = CH[0]; CHD[21] = CH[8]; CHD[23] = CH[9]
KK = [K[f] for f in F]; KK[16] = (0, 4, 8, 12); KK[17] = (0, 4, 8, 12, 14); KK[19] = (0, 4, 8, 10, 12, 14); KK[11] = (0, 4, 8, 12); KK[27] = (0, 4, 8, 11, 12); KK[31] = (0, 4, 8)
KICKS = [C.t(b, s) for b in range(BARS) for s in KK[b]]


def play():
    B = Bus(C.n); H = Hands(B, C, "v5c"); k = kick(54, .24, .45, .30, g=1.6); FO = F + [0]
    for t in KICKS: B.add("kick", k, t)
    # the balance of the two basses is the one of the approved render (14 bars)
    ev = evs(C, BASS, BA); y = np.zeros((C.n, 2)); q0 = np.zeros((C.n, 2))
    for e in ev: q = donk(e["m"], e["d"] * .94, e["to"], e["frm"], e["v"]); i = int(max(e["t"], .001) * SR); y[i:i + len(q)] += st(q)[: C.n - i]
    for e in evs(C, A.BASS, A.FORM): q = donk(e["m"], e["d"] * .94, e["to"], e["frm"], e["v"]); i = int(max(e["t"], .001) * SR); q0[i:i + len(q)] += st(q)[: C.n - i]
    y *= db(-20 - loudness(q0[: int((A.C.end + 1.5) * SR)])); B.add("bass", y + hp(stack([(FB + "Rubber Bass", 0, 0)], [e for e in ev if e["to"] is None], C, BPM), 90) * db(-4.), 0)
    for b in range(BARS):
        f = F[b]; new = b >= 8; brk = b in (16, 17); full = b >= 24; two = 20 <= b < 24
        fillbar = {3: "a", 7: "b", 11: "c", 15: "b", 19: "d", 23: "a", 27: "c", 31: "e"}.get(b)
        for j, s in enumerate((4, 12) if (f not in (3, 7) if not new else fillbar not in ("a", "b", "d", "e")) else (4,)): B.add("clap", back(b * 2 + j, 1., .55, .5, .8), C.t(b, s))
        for s, v in {1: ((7, .35), (15, .4)), 4: ((7, .4),), 5: ((7, .4), (10, .4), (15, .55))}.get(f, ((7, .35),)): B.add("ghost", hp(S.drum("sn", v, idx=b + s, length=.12), 250), C.t(b, s), v)
        z = 0 if not new else 1 if b < 16 else 2 if b < 20 else 3 if b < 24 else 0
        H("low", "ftom", b, (("9..7..5...8.7...", "9..7..5...8..7.6", "9..7..7..5.8..7.", "9..9..9..9..", "9..7..5.7.8.7...", "9..7..5.7.8..7.7")[f % 6], ("9..7..5...8.7...", "9.....7..7.8..7.")[b % 2], ("9..7.79..7..8.7.", "9..9..7.7.8.7.77")[b % 2], ("9..7..7.9..7..7.", "9..7..7...8.7.77")[b % 2])[z], 0., -2, .9)
        H("low", "bob_bass", b, ("...7..6....7..7.", "..6..7..6..7.6..")[b % 2], -.2, 1, .8)
        H("skin", "djembe", b, (("6353735363537357", "6353735365537378", "6335733563357335", "8338338338337789", "6353735367537357", "6553735365737878")[f % 6], ("7..57.5.7..57.57", "7..57.5.7.557.78")[b % 2], ("8.557.5587557.57", "8.557.5588878899")[b % 2], ("8335833583358353", "8335833585358787")[b % 2])[z], -.4, 2.)
        H("skin", "bob_ten", b, ("..7..5.7..7..57.", ".5.7..75.5.7..76", "..7..77..7..7.7.")[b % 3], .5, 2); H("conga", "conga", b, (("..7...76..7...78", "..7..6.7..7..678")[b % 2], ("..7.6.76..7.6.78", "..7.67.7..7.6678")[b % 2])[z in (1, 3)], .3); H("conga", "conga_m", b, "5..45...5..45...", .3, 0, .8)
        H("slaps", "bob_slap", b, ("....6..6....6.6.", "..6....6.6..6..7")[b % 2], -.55)
        H("gourd", "egg", b, "8465846584658467", .4, 0, 1., 0, .002); H("gourd", "shekere", b, ("..7...7...7...7.", "..7.5.7...7.5.7.")[z in (2, 3)], -.2, 1., 1., 0, .003); H("gourd", "cab", b, "5.355.355.355.35", -.5, 0, .8, 0, .003)
        H("wood", "claves", b, ("7..7..7...7.7...", "7..7...7..7.7...")[z == 1], .45, -6); H("wood", "log_h", b, ("..6..6.6..6..6.6", ".6.6..6..6.6..6.")[b % 2], -.45, 5, .9); H("wood", "agogo_h", b, ("7...7.6.7...7.66", "7.6.7...7.6.7.6.")[b % 2], .2, 0, .5)
        if brk or z == 1 or full: H("bell", "agogo_h", b, ("7.7..7.7.7..7.7.", "7.7..7.7.77.7.77")[b % 2], .35, 0, 1. if brk else .7); H("bell", "agogo_l", b, ("..7.7...7..7...7", "..7.7...7..7.7..")[b % 2], .35, 0, .8 if brk else .5)
        for s in range(16):
            if s % 4 == 2: B.add("hats", st(ohh(1., d=.10), .1), C.t(b, s))
            elif s % 2: B.add("hats", st(chh(s + b, .5), -.3), C.t(b, s))
        FL = dict(a="12 tom_h 4 .95 -.4 | 13 tom_h 1 .9 -.2 | 14 ftom 5 .95 .15 | 14.5 ftom 5 .7 .15 | 15 ftom 1 1. .35", b="10 djembe 4 .9 -.4 | 11 djembe 4 .8 -.4 | 12 tom_h 4 .95 -.3 | 12.67 tom_h 2 .9 -.1 | 13.33 ftom 6 .95 .1 | 14 ftom 3 .95 .3 | 14.67 ftom 0 1. .4 | 15.33 ftom -3 1. .4",
                  c="13 djembe 5 .9 -.4 | 13.5 djembe 5 .7 -.4 | 14 tom_h 4 .95 -.2 | 15 ftom 4 1. .2", d="8 tom_h 4 .8 -.4 | 9 tom_h 4 .7 -.4 | 10 tom_h 2 .85 -.2 | 11 ftom 6 .85 0 | 12 tom_h 4 .9 -.3 | 12.67 tom_h 2 .9 -.1 | 13.33 ftom 6 .95 .1 | 14 ftom 3 1. .3 | 15 ftom -1 1. .4", e="8 djembe 4 .8 -.4 | 9 djembe 4 .8 -.4 | 10 djembe 6 .9 -.3 | 12 tom_h 4 .95 -.4 | 13 tom_h 1 .95 -.2 | 14 ftom 5 1. .15 | 15 ftom 1 1. .35")
        if fillbar: fill(B, C, b, FL[fillbar])
        elif f in (1, 5): fill(B, C, b, "14 tom_h 5 .8 -.3 | 15 tom_h 1 .9 0")
        # the tune
        for i, e in enumerate(line(C, b, L[TUNE[b]])): B.add("lead", lowflute(e["m"], e["d"] * .93, e["v"], b * 5 + i, e["frm"], e["fl"]), max(e["t"] - .004, 0)); B.add("dub", st(balafon(e["m"] - 12, .12, e["v"], b + i), .1), e["t"] + .002)
        for i, e in enumerate(line(C, b, CALL.get(b, ""))): B.add("call", st(marimba(e["m"] - 12, .2, e["v"], b + i, ring=.3), -.15) + 0, e["t"] + .003); B.add("call2", st(balafon(e["m"] - 12, .16, e["v"], b + i + 1), .2), e["t"]); B.add("kal", thumbs(e["m"], .3, e["v"], b + i), e["t"])
        if full or two:
            for i, e in enumerate(line(C, b, L[TUNE[b]])): B.add("kal", thumbs(e["m"], .25, e["v"] * .75, b + i), e["t"] + .002)
        if 12 <= b < 15 or 24 <= b < 28:
            for i, e in enumerate(line(C, b, HARM[f])): B.add("harm", st(flute(e["m"], e["d"] * .9, e["v"] * .9, b * 7 + i, e["frm"], e["fl"], 1.3).mean(1), -.5), max(e["t"] + .006, 0))
        if brk or b in (27, 30) or two and b % 2:                                               # the talking drum speaks in the gaps
            for s, m, to, v in (((0, 57, 60, 1.), (3, 60, 55, .8), (6, 55, 62, 1.), (8, 62, None, .7), (10, 60, 55, .9), (12, 55, None, .7), (13, 57, 62, 1.)) if brk else ((12.5, 57, 62, .9), (14, 62, 56, 1.))): B.add("tama", st(N.talk(m, m if to is None else to, .24, v, int(s) + b), .25), C.t(b, s))
        if not brk:
            c = ns(CHD[b])
            for i, q in enumerate(MAR[f % 4].split("|")): s, x = q.split(); x = int(x); [B.add("mar", st(marimba(c[zz], .16, .95 - .25 * (j == 1), i + b, ring=.24), p), C.t(b, float(s)) + .004 * j) for j, (zz, p) in enumerate(((x, .35), (x - 1, -.35)))]
        web(B, C, b, CHD[b], (("1.3.2.1.3.2.1.32", ".2.13.2.13.2.1.3")[b % 2], ("3.213.2.3.213.21", "1.23.1.21.23.121")[b % 2])[z in (2, 3)], v=.8, oct=1)
    for q in (0, 20): B.add("impact", boom(49, .7), C.t(q)); B.add("impact", crash(), C.t(q), .5); B.add("impact", S.drum("ftom", .99, pitch=-4), C.t(q), 1.2, 0.)
    for q in (8, 12, 24): B.add("impact", crash(), C.t(q), .35)
    B.add("rise", rise(C.d(19, 8, 8) - .01), C.t(19, 8))
    bassline(B, C, A.BASS, [0, 1], FB + "Rubber Bass", -7., -2, "i_bass"); B["i_bass"] = opened(B["i_bass"], C, 350, 1800)
    for b, f in ((-2, 0), (-1, 3)):
        for i, e in enumerate(line(C, b, A.LEAD[f])): B.add("i_lead", lowflute(e["m"], e["d"] * .93, e["v"], b * 5 + i, e["frm"], e["fl"]), max(e["t"] - .004, .001)); B.add("i_dub", st(balafon(e["m"] - 12, .12, e["v"], i), .1), max(e["t"], .002))
        c = ns(CH[f])
        for i, q in enumerate(MAR[0].split("|")): s, x = q.split(); B.add("i_mar", st(marimba(c[int(x)], .16, .9, i, ring=.24), .3), max(C.t(b, float(s)), .001))
        H("i_skin", "djembe", b, "6..5..6.6..5..6." if b == -2 else "6353735363537789", -.35, 2.); H("i_skin", "bob_ten", b, "..6..5.6..6..56.", .4, 2); H("i_low", "ftom", b, "9..7..5...8.7...", 0., -2); H("i_wood", "egg", b, "8465846584658467", .4); H("i_wood", "claves", b, "7..7..7...7.7...", .3, -6)
        for s in (0, 4, 8, 12) if b == -2 else (0, 4, 8): B.add("i_kick", lp(k, 700), C.t(b, s))
        for s in (4, 12): B.add("i_clap", back(s, .8), C.t(b, s))
    fill(B, C, -1, "12 tom_h 4 .85 -.4 | 13 tom_h 1 .9 -.2 | 14 ftom 5 .95 .15 | 15 ftom 1 1. .35", "i_fill"); B.add("i_rise", rise(C.d(-1, 8, 8) - .01), C.t(-1, 8)); return B


SPEC = {k: dict(v) for k, v in A.SPEC.items()} | {
    "call": dict(l=-16.5, late=1, hp=180, soft=11, room=-14, hall=-19), "call2": dict(l=-15.5, late=1, hp=250, soft=11, room=-14, hall=-18, echo=-20), "kal": dict(l=-19.5, late=1, hp=300, soft=12, room=-15, hall=-18, echo=-20), "harm": dict(l=-19., late=1, hp=280, lp=7000, dip=(.08, .02, .05), room=-17, hall=-15),
    "tama": dict(l=-19., late=1, hp=110, soft=12, room=-13), "bell": dict(l=-27., late=1, hp=500, lp=9500, room=-12), "rise": dict(l=-27., late=1, hp=300)}
GROOVE = A.GROOVE + ("tama", "bell")
