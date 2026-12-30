"""THE LAST CHRISTMAS DANCE, whole song (60.883 s): the approved 25 s (bars 0-11 after the drop, untouched) and what follows, made only of the approved tune, chords, instruments and groove.
  bars  7-10, 11-14  dark drop as in the approved piece and its continuation       17.0 - 31.2 s   panic, separation
  bars 15-20         the same dance, the accordion joins the tune, more drums       31.2 - 41.7 s   the staircase, the present
  bar  21            E7, the bow climbs                                            41.7 - 43.5 s   the present falls
  bars 22-27         the tune of the party comes back in full, over the same kick   43.5 - 54.1 s   the street, the belongings
  bars 28-31         the tune once more, everybody plays it                        54.1 - 60.9 s   the reveal; it ends on the pick-up with which the song begins (loop)
The kick, clap, hats and rolling bass never stop."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.normpath(HERE + "/../../previews/source"))
from hall_inst import *
import samp as S_, v2_lastdance as A
NAME, BPM, FIRE, LUFS, SPEC = "ITALIAN_HALL_V2_LAST_CHRISTMAS_DANCE_FULL", 136, (6, 16), A.LUFS, A.SPEC
C = Hall(BPM, 3.80, 33, .51, 7, 2); T_END = 3653 / 60                     # 60.8833 s = 3653 frames; the opening begins 0.271 s before its bar line, so the end does too
A.C = C; KICKS = C.kicks(); LIGHT = 22                                  # from this bar on the party's half of the band
VIOLIN, REEDS, HARM = dict(A.VIOLIN), dict(A.REEDS), dict(A.HARM)
VIOLIN[20] = "0 2 G#4 1. | 2 1 E5 .9 | 3 3 E5 1. <D#5 ~ | 6 1 D5 .9 | 7 1 E5 .95 | 8 1 B4 1. | 9 1 D5 .9 | 10 1 E5 .95 | 11 1 G#5 1. | 12 1 E5 .95 | 13 1 G#5 1. | 14 1 B5 1. | 15 1 G#5 1."; HARM[20] = "E7 E7"
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 8, 9, 10] + [7, 8, 11, 10, 7, 8, 20] + [0, 1, 2, 3, 4, 5] + [0, 1, 2, 3] + [0]
KEEP = 15                                                                # bars that are exactly the approved piece and its continuation

# the packed recordings hold only the takes of the previews: where a new note would meet an empty or too short one, the next take is played
_play, _drum = S_.play, S_.drum
def play_(name, midi, dur, vel=.9, idx=0, rel=.05, bend=None, start=0., att=0., zone=0., tilt=True, frm=None, glide=.07):
    c = S_.zones(name, midi, zone); need = lambda x, m0: (start + (dur + rel) * 2 ** ((midi - m0) / 12)) * SR; k = idx % len(c)
    if len(c[k][1]) < 1000: idx = next((idx + j for j in range(1, len(c)) if len(c[(idx + j) % len(c)][1]) >= need(c[(idx + j) % len(c)][1], c[(idx + j) % len(c)][0])), max(range(len(c)), key=lambda j: len(c[j][1])))
    return _play(name, midi, dur, vel, idx, rel, bend, start, att, zone, tilt, frm, glide)
def drum_(name, vel=1., pitch=0., length=None, decay=None, idx=None):
    if idx is not None:
        lay = S_.takes(name); L = lay[min(int(np.clip(vel, 0, .999) * len(lay)), len(lay) - 1)]; f = 3 if len(L) % 3 else 1
        for j in range(len(L)):
            if len(L[((idx + j) * f) % len(L)]): idx = idx + j; break
    return _drum(name, vel, pitch, length, decay, idx)
S_.play, S_.drum = play_, drum_


def play():
    B = Bus(C.n); k = kick(51., 110, 380, .021, .005, .066, .062, .34, 2., .42, .30, "h2"); fiddle = A.fiddle
    for t in KICKS: B.add("kick", k, t, 1. if t < C.t(7) - .01 or t > C.t(LIGHT) - .01 else 1.06)
    for b in range(C.bars):
        f = FORM[b]; H = HARM[f].split(); dark = 7 <= b < LIGHT; new = b >= KEEP; full = b >= 28; Q = range(4 if b != 6 else 6)
        for q in Q:
            r = nn(A.ROOT[H[min(q // 2, 1)]]); r = r + 12 if r < 28 else r
            for s, v in ((1, .62), (2, 1.), (3, .85)):
                if b == 6 and q == 4: continue
                m = r + (12 if s == 3 and q % 2 == 1 else 0) + (7 if dark and s == 3 and q % 2 == 0 else 0); B.add("bass", roller(m, C.d(b, q * 4 + s, 1) * .84, None, None, v, 230 if not dark else 290, 1500 if not dark else 2300, .036, .32, 2.1 if not dark else 2.7, .85), C.t(b, q * 4 + s))
                if s > 1: B.add("wood", st(S.play("cb_pz", m, .13, 1., s + b + q, .05, tilt=False)), C.t(b, q * 4 + s) - .005, v)
        L = line(C, b, VIOLIN[f]); fiddle(B, "lead_d" if dark else "lead", L if b != 6 else L[:-4], b * 5, grit=.35 if dark else 0., bite=.95 if dark else .8, sect=.45 if dark or full else .35)
        if b == 6: fiddle(B, "lead", L[-4:], 77, grit=.35, bite=1.1)
        for i, e in enumerate(L): B.add("saw", saws(e["m"], e["d"] * .8, e["v"], e["frm"], 480, 2300 if not dark else 3200, .09, .2), e["t"])
        if dark or full: [B.add("low", spic(e["m"] - 12, e["v"], b + i, ("va_sp", "vn_sp") if e["m"] - 12 >= 55 else ("va_sp",), 0.), e["t"] - .012) for i, e in enumerate(L)]
        if new and (dark or full): z = [dict(e, m=e["m"] if e["m"] < 82 else e["m"] - 12) for e in L]; B.add("reeds", squeeze(z, b, .62 if dark else .72), z[0]["t"] - .006)      # the accordion joins the tune
        if f in REEDS and not (new and (dark or full)): q = line(C, b, REEDS[f]); B.add("reeds", squeeze(q, b), q[0]["t"] - .006); [B.add("reeds", accord([x for x in ns(A.CH[H[int(e["s"] // 8)]]) if abs(x - e["m"] + 12) > 2], e["d"] * .7, e["v"] * .8, i, .2), e["t"] - .006) for i, e in enumerate(q)]
        for s, v in grid("..8...8...8...8." if not dark else "..8..58...8..58."):
            B.add("acc", accord([x + 12 for x in ns(A.CH[H[s // 8]])], .10 if not dark else .085, v, s + b, .15), C.t(b, s) - .006)
        if f in (0, 1, 4, 5) or full:
            for s, v in grid("7..7..7.7..7..7."): h = ns(A.CH[H[s // 8]]); B.add("pizz", st(pizz(h[(s + b) % 3] + 12, v, s + b).mean(1), (-.5, .5)[s % 2]), C.t(b, s) - .006)
        if dark:
            for s, v in grid("8669866986698669" if f not in (9, 10) else "8..98..98..98..9"): h = ns(A.CH[H[s // 8]]); x = h[(0, 1, 2, 1)[s % 4]]; B.add("run", st(S.play("kc_st", x - 12, .15, 1., s + b, .08, tilt=False), (.45, -.45)[s % 2]), C.t(b, s) - .010, v)
        for s in (4, 12) + ((20,) if b == 6 else ()): B.add("clap", clap(b * 2 + s // 12, 1. if dark else .95, .9, .85, .35 if dark else .15, 0.), C.t(b, s))
        for s in range(16 if b != 6 else 24):
            if b == 6 and 16 <= s < 18: continue
            v = (.5, .32, 0., .42)[s % 4]
            if v: B.add("hats", st(hat(v, s + b, False, 1.05), -.2), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(1., s + b, True, 1.05), .15), C.t(b, s))
            B.add("tamb", st(tam((.35, .35, 1., .45)[s % 4], s + b), .5), C.t(b, s) - .004)
        if not dark or b % 2:
            for s, v in grid("9..............." if not dark else "7.......5......."): B.add("bell", st(bell(nn("E6") if H[0] == "Am" else nn("C6") if H[0] in ("F", "F7") else nn("D6"), v, b, .45), .35), C.t(b, s)); B.add("bell", st(bell(nn("A6") if H[0] in ("Am", "F") else nn("G#6") if H[0] == "E7" else nn("A6"), v * .7, b, .45), -.35), C.t(b, s + 3))
        fills = {3: "..3...4...3.5678", 5: "..3...4...4.4.57", 6: "3.4.4.5.5.565678", 10: "4.5.4.6.5.677889", 20: "5.6.6.7.6.778899"}
        for s, v in grid(fills.get(f, "..3..3.4..3..3.4" if not dark else "5.6656765.665676")): B.add("snare", st(rope(v, s + b, 1), (-.2, .2)[s % 2]), C.t(b, s))
        if dark:
            for s, v in grid("9.....8...9..8.." if b < KEEP or b % 2 else "9..7..8...9..88."): B.add("tom", st(S.drum("tom_l" if s % 4 == 0 else "tom_h", .95, pitch=(0, 2, -2)[s % 3], idx=s, length=.24) * v, (-.3, .3)[s % 2]), C.t(b, s)); B.add("tom", st(big(v * .5, s, 3, .22)), C.t(b, s))
        if b in (0, 4, 7, 11, 15, 19, 22, 26, 28): B.add("cym", cym(1., b), C.t(b, 0))
    for s, v in ((20, .7), (21, .75), (22, .9), (22.5, .8), (23, 1.), (23.5, .95)): B.add("snare", st(rope(v, int(s * 2), 1), 0), C.t(6, s), 1.3)
    for b in (0, 7, 22, 28): B.add("impact", boom(50, .8), C.t(b), 1. if b < 10 else .8); B.add("impact", st(big(1., 0, 0, .8)), C.t(b), 1. if b < 10 else .8)
    A.opening(B); return B
