"""SOCIAL ANXIETY V2 - 2  DARK DANCE.  132 BPM, F minor with the Phrygian Gb, light 16th swing (0.54).

A sly, sinister, hypnotic groove: a muted (harmon) trumpet sneaks a chromatic turning figure over a woody bassoon +
elastic bass riff built on a DOUBLE TRESILLO, with the chord roots creeping F - Gb - F - E underneath.
(Written first in C minor; transposed up a fourth so the muted trumpet speaks in its bright register.)

GROOVE (different from TETANUS's offbeat 8ths): the bass plays steps 3, 6, 11, 14 - a 3+3+2 tresillo in each
half bar - so it never meets the kick: it 'pulls' into beats 2 and 4 (step 3 -> kick 4, step 11 -> kick 12)
and pops the octave on the 'and' of 2 and 4. A bassoon doubles it an octave up (staccato: 'puh-POH').
Clap + rim on 2 and 4, swung 16th hats with offbeat accents, a wood tick on the 'a' of 2 and 4 (tick... tock).

THE HOOK - the sly turn ('DUM . . ta-ta-ta-DAAA . ta-DUM')
  bar on Fm   steps  0~   3   4   5   6~~~~       11  12~
                     C5   Db5 C5  B4  C5(fall)    Ab4 Bb4
  the turn is chromatic: upper neighbour, note, LOWER chromatic neighbour (B natural, the 'wrong' note), note -
  it lands on step 6 with the bass's octave pop: melody and bass share the tresillo.
  It sequences up a semitone on Gb (Db5 D5 Db5 C5 Db5 ... Bb4 C5: the C in the turn is the tritone against the Gb
  in the bass - the sinister colour), returns on Fm, and on C7 (E in the bass) it turns around E5 and climbs
  G5 Ab5 Bb5 alone while the band drops out (bar 4). From bar 5 a clarinet joins the trumpet in unison and a
  second clarinet creeps down chromatically under the held note ('tip-toe': Ab4 G4 Gb4 F4 on steps 7-10).

FORM (8 bars + final hit = 15.000 s; groove from sample 0)
  1-3   HOOK      Fm | Gb | Fm      trumpet, bassoon + bass riff, kick, clap + rim, hats, wood tick
  4     BREAK     C7: the band stops on beat 4, the trumpet climbs alone
  5-7   HOOK+     Fm | Gb | Db      + clarinet unison, tip-toe answers, shaker 16ths, congas, low tom on the 'a' of 3
  8     FREEZE    C7: the last turn, then total stillness (0.68 s) and a wood 'tick-tock' pickup
  9     FINAL HIT F minor: bass F2, bassoon F3, clarinet Ab4, trumpet F5 with a fall, kick, sub
"""
import numpy as np
import tet_inst as T
import sa2_inst as A
import instruments as I
import gw_inst as GW
from sa2_parts import Hum, drum, kicks
from kz_song import Song

BPM = 132
NBARS = 8
LENGTH = 15.0
SWING = 0.54
DELAY = 60.0 / BPM * 0.75

# (step, len16, midi, vel, extra)
PHR = {   # the turn is chromatic (upper neighbour, note, LOWER CHROMATIC neighbour, note): C5 Db5 C5 B4 C5 on Fm
    "A": [(0, 2, 72, .92, {}), (3, 1, 73, .8, {}), (4, 1, 72, .78, {}), (5, 1, 71, .8, {}),
          (6, 4, 72, 1.0, {"fall": 0.6, "vib": 14}), (11, 1, 68, .82, {}), (12, 2, 70, .9, {})],
    "B": [(0, 2, 73, .92, {}), (3, 1, 74, .8, {}), (4, 1, 73, .78, {}), (5, 1, 72, .8, {}),
          (6, 4, 73, 1.0, {"fall": 0.6, "vib": 14}), (11, 1, 70, .82, {}), (12, 2, 72, .9, {})],
    "D": [(0, 2, 76, .92, {}), (3, 1, 77, .8, {}), (4, 1, 76, .78, {}), (5, 1, 75, .8, {}),
          (6, 3, 76, 1.0, {"vib": 12}), (12, 1, 79, .85, {}), (13, 1, 80, .88, {}), (14, 2, 82, 1.0, {"scoop": 0.5})],
    "AB": [(0, 2, 77, .92, {}), (3, 1, 78, .8, {}), (4, 1, 77, .78, {}), (5, 1, 76, .8, {}),
           (6, 4, 77, 1.0, {"fall": 0.6, "vib": 14}), (11, 1, 73, .82, {}), (12, 2, 75, .9, {})],
    "END": [(0, 2, 76, .92, {}), (3, 1, 77, .8, {}), (4, 1, 76, .78, {}), (5, 1, 75, .8, {}), (6, 2, 76, 1.0, {})],
}
PLAN = [("A", "Fm"), ("B", "Gb"), ("A", "Fm"), ("D", "C7"), ("A", "Fm"), ("B", "Gb"), ("AB", "Db"), ("END", "C7")]
ROOT = {"Fm": 41, "Gb": 42, "C7": 40, "Db": 37}           # F2, Gb2, E2 (C7 over its third), Db2
# the tip-toe line creeps down UNDER the hook's held note (steps 7-10), ending on the chord's root or third just
# before the hook moves again on step 11 (on steps 10-13 it collided with the hook's Ab4 / Bb4 in minor 9ths)
TIPTOE = {"Fm": [(7, 1, 68), (8, 1, 67), (9, 1, 66), (10, 1, 65)],
          "Gb": [(7, 1, 70), (8, 1, 69), (9, 1, 68), (10, 1, 66)],
          "Db": [(7, 1, 68), (8, 1, 67), (9, 1, 66), (10, 1, 65)]}
BREAK_BAR, STOP_BAR = 3, 7
RIFF = [(3, 1, 0, .9), (6, 1.5, 12, 1.0), (11, 1, 0, .9), (14, 1.5, 12, 1.0)]    # (step, len, interval, vel)


def build():
    s = Song("SOCIAL_ANXIETY_V2_2_DARK_DANCE", "2 - DARK DANCE", BPM, LENGTH, swing=SWING,
             key="F minor (Phrygian Gb)")
    s.stop_marks = []
    hum = Hum(77)
    s.section(0, "HOOK", "trumpet turn over the tresillo riff, groove from sample 0")
    s.section(3, "BREAK", "C7: band stops on beat 4, trumpet climbs alone")
    s.section(4, "HOOK+", "clarinet unison, tip-toe answers, shaker, congas")
    s.section(7, "FREEZE", "the last turn, total stillness, a wood tick-tock pickup")
    s.section(8, "FINAL HIT", "F minor")
    kidx = [0]

    def ix():
        kidx[0] += 1
        return kidx[0]

    for bar, (ph, ch) in enumerate(PLAN):
        s.chord(bar, 0, ch)
        s.cue(s.t(bar, 0), "PHRASE", ph, 2)
        prev = None
        for st, l, m, v, ex in PHR[ph]:
            t = s.t(bar, st) + hum.ms(5)
            d = s.dur(bar, st, l) * (0.92 if l >= 2 else 0.78)
            glide = prev if (prev is not None and l == 1 and abs(prev - m) <= 2 and st in (4, 5, 13)) else None
            y = A.vsco("tpt_harmon", m, d, v * hum.v() * 0.9, idx=ix(), rel=0.07 if l >= 3 else 0.045,
                       glide=glide, glide_t=0.03, **ex)
            s.add("trumpet", y, t, pan=-0.06)
            s.note("lead", t, m, d, v)
            if bar >= 4:
                yc = A.vsco("clar_sus" if l >= 2 else "clar_stac", m, d, v * hum.v() * 0.8, idx=ix(),
                            rel=0.06 if l >= 2 else 0.04, vib=8 if l >= 4 else 0.0, fall=ex.get("fall", 0) * 0.5)
                s.add("clarinet", yc, t + 0.004, pan=0.22)
            prev = m
        if bar >= 4 and ch in TIPTOE and ph != "END":
            for st, l, m in TIPTOE[ch]:
                t = s.t(bar, st) + hum.ms(3)
                y = A.vsco("clar_stac", m, s.dur(bar, st, l) * 0.6, 0.62 * hum.v(), idx=ix(), rel=0.03)
                s.add("tiptoe", y, t, pan=0.35)
                s.note("tiptoe", t, m, s.dur(bar, st, l), 0.62)

    # ------------------------------------------------------------------ the double-tresillo riff (bass + bassoon)
    bass = np.zeros(s.n)
    for bar, (ph, ch) in enumerate(PLAN):
        r = ROOT[ch]
        for st, l, iv, v in RIFF:
            if bar == BREAK_BAR and st >= 12:
                continue
            if bar == STOP_BAR and st >= 8:
                continue
            t = s.t(bar, st)
            ghost = bar >= 4 and bar != STOP_BAR and st in (6, 14)      # a ghost follows: never overlap it
            d = s.dur(bar, st, 0.9 if ghost else l) * 0.92
            y = A.rubber(r + iv, d, v, snap=3.5 if iv else 2.0, tau=0.04, bright=0.8, sub=0.85,
                         seed=bar * 16 + st)
            i0 = int(round(t * 48000))
            bass[i0:i0 + len(y)] += y[: max(0, min(len(y), s.n - i0))]
            s.note("bass", t, r + iv, d, v)
            yb = A.vsco("bsn_stac", r + iv + 12, min(d, 0.16), v * 0.85 * hum.v(), idx=ix(), rel=0.03)
            s.add("bassoon", yb, t + hum.ms(2), pan=0.12)
        if bar >= 4 and bar != STOP_BAR:                      # a ghost 'b' after each octave pop
            for st in (7, 15):
                t = s.t(bar, st)
                y = A.rubber(r, s.dur(bar, st, 0.7), 0.62, snap=1.5, tau=0.03, bright=0.7, sub=0.8, seed=bar + st)
                i0 = int(round(t * 48000))
                bass[i0:i0 + len(y)] += y[: max(0, min(len(y), s.n - i0))]
                s.note("bass", t, r, s.dur(bar, st, 0.7), 0.62)
    s.add("bass", bass, 0.0)

    # ------------------------------------------------------------------ DRUMS
    rimf = lambda v, r: I.rim(v, idx=int(r.integers(6)))
    clapf = lambda v, r: I.clap(v, idx=int(r.integers(4)))
    hatf = lambda v, r: I.hat(v, idx=int(r.integers(8)))
    ohatf = lambda v, r: I.ohat(v, idx=int(r.integers(4)), length=0.22)
    tick = lambda v, r: GW.perc("log_hi", v, idx=int(r.integers(3)), length=0.12, hp=600)
    shk = lambda v, r: I.shaker(v, idx=int(r.integers(6)))
    for bar in range(NBARS):
        brk, stop = bar == BREAK_BAR, bar == STOP_BAR
        ks = (0, 4, 8) if brk else ((0, 4) if stop else (0, 4, 8, 12))
        kicks(s, bar, ks, tail_hz=46.0, length=0.46)
        for p in (4, 12):
            if (brk or stop) and p == 12:
                continue
            drum(s, "clap", clapf, bar, [p], 0.95)
            drum(s, "rim", rimf, bar, [p], 0.8, pan=0.1)
        for p in range(16):
            if (brk and p >= 12) or (stop and p >= 8):
                break
            acc = p % 4 == 2
            drum(s, "hat", hatf, bar, [(p, 1.0 if acc else (0.55 if p % 2 == 0 else 0.4))], 0.9, pan=0.28)
        if not stop:
            drum(s, "tick", tick, bar, [7, 15] if not brk else [7, 13, 14, 15], 0.7, pan=-0.3)
        else:                                              # 'tick-tock' out of the freeze into the final hit
            drum(s, "tick", tick, bar, [(14, 0.75), (15, 1.0)], 0.8, pan=-0.3)
        if bar >= 4 and not stop:
            drum(s, "shaker", shk, bar, [(p, 0.8 if p % 2 == 0 else 0.55) for p in range(16)], 0.8, pan=-0.4)
            drum(s, "ohat", ohatf, bar, [14], 0.7, pan=0.3)
            drum(s, "conga", lambda v, r: GW.perc("conga", v, idx=int(r.integers(4)), length=0.4), bar,
                 [(9, 0.7), (10, 1.0)] if bar % 2 == 0 else [(9, 0.6), (10, 0.85), (15, 0.7)], 0.85, pan=-0.2)
            drum(s, "tom", lambda v, r: I.tom(v, f=82.0, dec=0.2), bar, [11], 0.7, pan=0.15)
    t_brk = s.t(BREAK_BAR, 12)
    s.cue(t_brk, "BREAK", "band stops: trumpet climbs G5 Ab5 Bb5 alone over the wood tick", 3)
    t_stop = s.t(STOP_BAR, 8)
    s.stop_marks.append((t_stop, s.t(STOP_BAR, 14)))
    s.cue(s.t(STOP_BAR, 0), "LAST_TURN", "the turn on C7, then the band drops", 2)
    s.cue(t_stop, "FREEZE", "total stillness (0.68 s)", 3)
    s.cue(s.t(STOP_BAR, 14), "PICKUP", "wood tick-tock into the final hit", 2)
    drum(s, "crash", lambda v, r: I.crash(v, idx=0, length=2.0), 4, [0], 0.55, hum_ms=0)
    s.cue(s.t(4, 0), "RETURN", "the band crashes back in", 3)

    # ------------------------------------------------------------------ FINAL HIT
    tf = s.t(NBARS, 0)
    s.final_t = tf
    s.add("kick", T.kick(1.0, np.random.default_rng(3), tail_hz=46.0, length=0.46), tf)
    s.kicks.append(tf)
    s.add("boom", A.sub_boom(1.0, f0=96, f1=43.7, decay=0.5), tf)
    drum(s, "crash", lambda v, r: I.crash(v, idx=1, length=1.0), NBARS, [0], 0.6, hum_ms=0)
    drum(s, "clap", clapf, NBARS, [0], 1.0, hum_ms=0)
    y = A.rubber(41, 0.45, 1.0, snap=3.0, tau=0.05, bright=0.8, sub=0.9)
    s.add("bass", y, tf)
    s.add("bassoon", A.vsco("bsn_stac", 53, 0.3, 0.9, idx=3, rel=0.08), tf, pan=0.12)
    s.add("trumpet", A.vsco("tpt_harmon", 77, 0.38, 0.95, idx=5, rel=0.08, fall=2.0, fall_t=0.25), tf, pan=-0.06)
    s.add("clarinet", A.vsco("clar_sus", 68, 0.38, 0.8, idx=6, rel=0.08), tf, pan=0.22)   # Ab4: the minor third
    s.chord(NBARS, 0, "Fm")
    s.note("lead", tf, 77, 0.38, 0.95)
    s.cue(tf, "FINAL", "final hit: F minor, trumpet fall", 3)
    return s


_I = dict(sc=2.5, rel=0.16)
MIX = {
    "kick": dict(g=-1.5),
    "boom": dict(g=-9.0),
    "bass": dict(g=-3.5, sc=9.0, rel=0.13),
    "bassoon": dict(g=-0.5, hp=90, room=-18, **_I),
    "trumpet": dict(g=3.5, hp=180, eq=((1100, 0.7, 4.5), (4500, 0.8, -3.5), (8000, 0.7, -3.0)), plate=-14, room=-20, dly=-22, **_I),
    "clarinet": dict(g=0.0, hp=200, plate=-15, **_I),
    "tiptoe": dict(g=-3.0, hp=150, room=-16, dly=-20, **_I),
    "clap": dict(g=-1.5, plate=-16, room=-14),
    "rim": dict(g=-7.0, room=-16),
    "hat": dict(g=-2.5, **_I),
    "ohat": dict(g=-11.0, **_I),
    "tick": dict(g=-7.0, room=-14, **_I),
    "shaker": dict(g=-11.0, **_I),
    "conga": dict(g=-8.0, room=-16, **_I),
    "tom": dict(g=-14.0, room=-16),
    "crash": dict(g=-11.0, hall=-16, **_I),
}
