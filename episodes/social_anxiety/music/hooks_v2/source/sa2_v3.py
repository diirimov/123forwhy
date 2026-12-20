"""SOCIAL ANXIETY V2 - 3  VIRAL DANCE.  134 BPM, E Freygish (E F G# A B C D), swung 8ths (0.60).

A Balkan-brass party groove with a club kick: a clarinet sings a one-bar hook built on an OCTAVE LEAP, the brass
section answers with two hits, and on beat 4 the band holds its breath while the clarinet 'giggles' - a nervous
little trill on the semitone (the social-anxiety laugh, played, not voiced). Every bar is a dance move:
LEAP - fall - HIT HIT - (giggle).

THE HOOK ('dum DEE da-da-DUM  . PAH . PAH  hihihi')
  bar on E    steps  0   2~~   4  5  6~    | 8     10    | 12 - 14.5 (32nds)
                     E4  E5    D5 C5 B4    | brass brass | C5 B4 C5 B4 C5 B4   (the giggle: ONE slurred clarinet
                                                              note trilling on the semitone, b2 against B)
  on Am                A5  A4    B4  C5 E5   ...  giggle F5 E5 (the Freygish b2 of the key): the leap turned
                                                  upside down - it falls an octave and climbs back up
  on F                 F4  F5    E5 D5 C5   ...  giggle A5 G#5 (the giggle climbs bar by bar: C/B, F/E, A/G#)
  bar 4 / 8: the whole band in unison runs down the scale B4 C5 B4 A4 G#4 F4 E4 (nearly straight 16ths, swing
  0.54) and hits the E chord on beat 3.
The swing (0.60) is the rhythmic identity: the leap's top note, the second hit and the bass pops all land late,
on the swung 'and' - the bounce of electro-swing, with a four-on-the-floor kick that never stops.

BASS (tuba + the elastic TETANUS-voice bass in unison): never on beat 1 - it answers the kick on the swung 'and'
(step 2), ghosts on step 5, pops the octave on step 6, punches WITH the brass hits (8, 10) and slides up into
the next bar on step 15. It ducks to the kick except where it plays with it (beat 3, the run), so the punch lands.

FORM (8 bars + final hit = 15.000 s; groove from sample 0)
  1-3   HOOK      E | Am | F        clarinet, brass hits, tuba + bass, kick, clap + snare, swung hats,
                                    tambourine 8ths, darbuka 'tek' on the swung 'a's
  4     RUN       E: unison run down + hit; the giggle answers
  5-7   HOOK+     E | Am | F        + muted-trumpet doubling (octave below, not under the E4/F4 pickups),
                                    open hats, tambourine 16ths
  8     RUN+STOP  E: unison run, hit, then TOTAL stillness (0.76 s)
  9     FINAL HIT E: brass, tuba, clarinet E5 with a scoop, kick, sub, crash
"""
import numpy as np
import tet_inst as T
import sa2_inst as A
import instruments as I
import gw_inst as GW
from sa2_parts import Hum, drum, kicks
from kz_song import Song

BPM = 134
NBARS = 8
LENGTH = 15.0
SWING8 = 0.60
DELAY = 60.0 / BPM * 0.75

CALL = {  # (step, len16, midi, vel, kind, extra)
    "E": [(0, 1, 64, .82, "stac", {}), (2, 2, 76, 1.0, "sus", {"scoop": 0.6}), (4, 1, 74, .84, "stac", {}),
          (5, 1, 72, .84, "stac", {}), (6, 2, 71, .95, "sus", {"vib": 10})],
    "Am": [(0, 1, 81, .86, "stac", {}), (2, 2, 69, .95, "sus", {}), (4, 1, 71, .84, "stac", {}),
           (5, 1, 72, .84, "stac", {}), (6, 2, 76, .95, "sus", {"vib": 10, "scoop": 0.4})],
    "F": [(0, 1, 65, .82, "stac", {}), (2, 2, 77, 1.0, "sus", {"scoop": 0.6}), (4, 1, 76, .84, "stac", {}),
          (5, 1, 74, .84, "stac", {}), (6, 2, 72, .95, "sus", {"vib": 10})],
}
RUN = [(0, 1, 71), (1, 1, 72), (2, 1, 71), (3, 1, 69), (4, 1, 68), (5, 1, 65), (6, 2, 64)]
GIGGLE = {"E": (72, 71), "Am": (77, 76), "F": (81, 80), "RUN": (72, 71)}   # (upper, lower): always a semitone;
# it climbs bar by bar (C/B, F/E, A/G#) and returns on the run
RUN_SWING = 0.54     # the run's 16ths: nearly straight (at the groove's 0.60 they limped long-long-short-short)
PLAN = [("E", "E"), ("Am", "Am"), ("F", "F"), ("RUN", "E"), ("E", "E"), ("Am", "Am"), ("F", "F"), ("RUN", "E")]
ROOT = {"E": 40, "Am": 45, "F": 41}
HIT = {"E": (52, 59, 64, 68), "Am": (57, 60, 64, 69), "F": (53, 60, 65, 69)}
STOP_BAR = 7
BASS = [(2, 1.5, 0, 1.0), (5, 0.7, 0, 0.66), (6, 1.0, 12, 0.9), (8, 1.0, 0, 1.0), (10, 1.0, 0, 1.0)]


def build():
    s = Song("SOCIAL_ANXIETY_V2_3_VIRAL_DANCE", "3 - VIRAL DANCE", BPM, LENGTH, swing=0.5, key="E Freygish",
             swing8=SWING8)
    s.stop_marks = []
    hum = Hum(303)
    s.section(0, "HOOK", "clarinet leap + brass HIT HIT + giggle, groove from sample 0")
    s.section(3, "RUN", "unison run down, hit, giggle")
    s.section(4, "HOOK+", "muted trumpet doubling, open hats, tambourine 16ths")
    s.section(7, "RUN+STOP", "unison run, hit, total stillness")
    s.section(8, "FINAL HIT", "E")
    k = [0]

    def ix():
        k[0] += 1
        return k[0]

    def t_run(bar, st):
        """A 16th of the unison run, swung at RUN_SWING instead of the groove's 0.60."""
        beat, u = divmod(st, 4)
        u /= 4.0
        u2 = u * (RUN_SWING / 0.5) if u <= 0.5 else RUN_SWING + (u - 0.5) * ((1 - RUN_SWING) / 0.5)
        return s.t(bar, 0) + (beat + u2) * s.beat

    def clar(bar, st, l, m, v, kind, ex, track="clarinet", pan=0.08, gain=1.0, at=None):
        t = (s.t(bar, st) if at is None else at) + hum.ms(4)
        d = s.dur(bar, st, l) * (0.9 if kind == "sus" else 0.7)
        y = A.vsco("clar_sus" if kind == "sus" else "clar_stac", m, d, v * hum.v(), idx=ix(),
                   rel=0.06 if kind == "sus" else 0.035, **ex)
        # the sustain takes swell in slowly: over an 8th they sound ~3.6 dB under the staccato ones, so the held notes
        # (the leap's top, the 'DUM') get +2.3 dB to keep the hook's line even
        s.add(track, y, t, pan=pan, gain=gain * (1.3 if kind == "sus" else 1.0))
        return t, d

    def bass_note(bar, st, l, m, v, glide=None, at=None):
        t = (s.t(bar, st) if at is None else at) + hum.ms(1.5)
        d = s.dur(bar, st, l) * 0.9
        y = A.rubber(m, d, v, snap=3.0 if glide is None else 0.0, glide=glide, glide_t=0.05, tau=0.045, sub=0.8,
                     seed=bar * 16 + int(st))
        s.add("bass", y, t)
        yt = A.vsco("tuba_stac", m, min(d, 0.2), v * 0.9 * hum.v(), idx=ix(), rel=0.04)
        s.add("tuba", yt, t + 0.003, pan=-0.05)
        s.note("bass", t, m, d, v)

    for bar, (ph, ch) in enumerate(PLAN):
        s.chord(bar, 0, ch)
        s.cue(s.t(bar, 0), "PHRASE", ph, 2)
        r = ROOT[ch]
        if ph == "RUN":
            for st, l, m in RUN:
                tr = t_run(bar, st)
                t, d = clar(bar, st, l, m, 0.95 if st in (0, 6) else 0.85, "stac" if l == 1 else "sus", {}, at=tr)
                s.note("lead", t, m, d, 0.9)
                s.add("brass", A.brass((m - 12, m), d * 0.8, 0.7 * hum.v(), idx=ix()), t + 0.004, pan=-0.12)
                bass_note(bar, st, l, m - 24 if m - 24 >= 40 else m - 12, 0.95, at=tr)
        else:
            for st, l, m, v, kind, ex in CALL[ph]:
                t, d = clar(bar, st, l, m, v, kind, ex)
                s.note("lead", t, m, d, v)
                if bar >= 4 and m - 12 >= 57:          # the harmon samples start at Bb3: no E3 / F3 pickups
                    yt = A.vsco("tpt_harmon", m - 12, d, v * 0.8 * hum.v(), idx=ix(), rel=0.05)
                    s.add("mute_tpt", yt, t + 0.006, pan=-0.25)
            for st, l, iv, v in BASS:
                bass_note(bar, st, l, r + iv, v)
            nr = ROOT[PLAN[bar + 1][1]] if bar + 1 < NBARS else 40
            bass_note(bar, 15, 0.9, nr, 0.8, glide=nr - 2)
        # the band's answer: HIT HIT (steps 8 and 10; the second lands on the swung 'and')
        hits = (8,) if ph == "RUN" else (8, 10)
        for st in hits:
            t = s.t(bar, st) + hum.ms(2)
            s.add("brass", A.brass(HIT[ch], 0.13, 0.95 if st == 8 else 0.9, idx=ix()), t, pan=-0.12)
            s.cue(t, "HIT", f"brass hit ({ch})", 3)
        if ph == "RUN":
            bass_note(bar, 8, 1.0, 40, 1.0)
        # the giggle on beat 4, except in the stop bar: ONE slurred clarinet note trilling on the semitone in 32nds
        # (upper, lower, upper ...), like a player's fingers, not six tongued notes; a small level dip at each change
        if bar != STOP_BAR:
            a, b = GIGGLE[ph]
            t0 = s.t(bar, 12) + hum.ms(2)
            bounds = np.array([s.t(bar, 12 + 0.5 * j) for j in range(7)]) - s.t(bar, 12)
            dur = bounds[-1]
            wlen = int(0.006 * 48000)
            win = np.hanning(wlen) / np.hanning(wlen).sum()

            def trill(tt, bounds=bounds, up=float(a - b)):
                j = np.searchsorted(bounds[:-1], tt, side="right") - 1
                return np.convolve(np.where(j % 2 == 0, up, 0.0), win, mode="same")

            y = A.vsco("clar_sus", b, dur, 0.7 * hum.v(), idx=ix(), rel=0.04, bend=trill, skip=0.12, layer_vel=0.6)
            tt = np.arange(len(y)) / 48000.0
            dip = np.ones(len(y))
            for tb in bounds[1:-1]:
                dip -= 0.22 * np.exp(-0.5 * ((tt - tb - 0.004) / 0.004) ** 2)
            s.add("giggle", y * dip, t0, pan=0.3)
            for j in range(6):
                s.note("giggle", t0 + bounds[j], a if j % 2 == 0 else b, bounds[j + 1] - bounds[j], 0.7)
            s.cue(s.t(bar, 12), "GIGGLE", "clarinet giggle (semitone trill)", 2)

    # ------------------------------------------------------------------ DRUMS
    clapf = lambda v, r: I.clap(v, idx=int(r.integers(4)))
    tambf = lambda v, r: I.tamb(v, idx=int(r.integers(6)))
    tek = lambda v, r: GW.perc("darbuka", v, idx=int(r.integers(4)), length=0.25, hp=300)
    doum = lambda v, r: GW.perc("darbuka_doum", v, idx=int(r.integers(3)), length=0.35)
    for bar in range(NBARS):
        stop = bar == STOP_BAR
        kicks(s, bar, (0, 4, 8) if stop else (0, 4, 8, 12))
        drum(s, "tapan", lambda v, r: T.frame_drum(v, r, f=92), bar, [0, 8], 0.55, pan=0.0)
        for p in (4, 12):
            if stop and p == 12:
                continue
            drum(s, "clap", clapf, bar, [p], 1.0)
            drum(s, "snare", T.snare, bar, [p], 0.5, pan=0.05)
        lim = 9 if stop else 16
        for p in (2, 6, 10, 14):
            if p < lim:
                if bar < 4:
                    drum(s, "hat", T.hat, bar, [p], 0.85, pan=0.3)
                else:
                    drum(s, "ohat", lambda v, r: T.hat(v, r, open_=True), bar, [p], 0.6, pan=0.3)
        steps = [p for p in range(0, 16, 2) if p < lim] if bar < 4 else [p for p in range(lim)]
        drum(s, "tamb", tambf, bar, [(p, 0.85 if p % 4 == 2 else (0.5 if p % 2 == 0 else 0.35)) for p in steps], 0.9,
             pan=0.45)
        drum(s, "tek", tek, bar, [(p, 0.8) for p in (3, 7, 11, 15) if p < lim], 0.85, pan=-0.35)
        if bar == 3:
            drum(s, "doum", doum, bar, [(13, 0.8), (14, 1.0)], 0.9, pan=-0.1)
    for bar in (0, 4):
        drum(s, "crash", lambda v, r: I.crash(v, idx=0, length=2.0), bar, [0], 0.6 if bar == 0 else 0.7, hum_ms=0)
        s.cue(s.t(bar, 0), "CRASH", f"crash bar {bar + 1}", 2)
    t_stop = s.t(STOP_BAR, 9)
    s.stop_marks.append((t_stop, s.t(NBARS, 0)))
    s.cue(t_stop, "FREEZE", "total stillness after the last hit", 3)

    # ------------------------------------------------------------------ FINAL HIT
    tf = s.t(NBARS, 0)
    s.final_t = tf
    s.add("kick", T.kick(1.0, np.random.default_rng(4)), tf)
    s.kicks.append(tf)
    s.add("boom", A.sub_boom(1.0, f0=98, f1=41.2, decay=0.5), tf)
    drum(s, "crash", lambda v, r: I.crash(v, idx=1, length=1.0), NBARS, [0], 0.75, hum_ms=0)
    drum(s, "clap", clapf, NBARS, [0], 1.0, hum_ms=0)
    s.add("brass", A.brass((52, 59, 64, 68, 71), 0.45, 1.0, idx=7, rel=0.12), tf, pan=-0.12)
    s.add("bass", A.rubber(40, 0.5, 1.0, snap=3.0, sub=0.85), tf)
    s.add("tuba", A.vsco("tuba_stac", 40, 0.4, 0.95, idx=2, rel=0.1), tf, pan=-0.05)
    s.add("clarinet", A.vsco("clar_sus", 76, 0.5, 1.0, idx=9, rel=0.12, scoop=0.8, vib=14), tf, pan=0.08)
    s.note("lead", tf, 76, 0.5, 1.0)
    s.note("bass", tf, 40, 0.5, 1.0)
    s.chord(NBARS, 0, "E")
    s.cue(tf, "FINAL", "final hit: E", 3)
    # the bass and tuba duck to the kick except where they punch WITH it (beat 3 with the brass hits, the run)
    bt = [n["t"] for n in s.notes["bass"]]
    s.bass_kicks = [k for k in s.kicks if not any(abs(k - b) < 0.03 for b in bt)]
    return s


_I = dict(sc=2.5, rel=0.16)
MIX = {
    "kick": dict(g=-2.0),
    "boom": dict(g=-9.0),
    "bass": dict(g=-4.5, sc=9.0, rel=0.13, sc_key="bass_kicks"),
    "tuba": dict(g=-4.0, hp=50, room=-20, sc=4.0, rel=0.13, sc_key="bass_kicks"),
    "clarinet": dict(g=5.5, hp=180, plate=-14, room=-20, **_I),
    "giggle": dict(g=0.5, hp=250, plate=-16, dly=-18, **_I),
    "mute_tpt": dict(g=-3.0, hp=200, plate=-16, **_I),
    "brass": dict(g=3.0, hp=120, lp=9500, plate=-15, room=-18, **_I),
    "tapan": dict(g=-10.0, room=-18),
    "clap": dict(g=-2.0, plate=-16, room=-14),
    "snare": dict(g=-8.0, room=-14),
    "hat": dict(g=-7.0, **_I),
    "ohat": dict(g=-9.0, **_I),
    "tamb": dict(g=-11.0, room=-18, **_I),
    "tek": dict(g=-8.0, room=-16, **_I),
    "doum": dict(g=-6.0, room=-16),
    "crash": dict(g=-11.0, hall=-16, **_I),
}
