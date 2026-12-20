"""SOCIAL ANXIETY V2 - 1  TETANUS GROOVE.  136 BPM (TETANUS's tempo), G harmonic minor, straight 16ths.

The closest to TETANUS's rhythmic character, on TETANUS's own instruments (tet_inst = its instruments.py): the
bowed fiddle doubled in unison by the hammered dulcimer, pizzicato triads on the offbeats, the dance kick, the
PolyBLEP saw bass - and TETANUS's groove mechanics: kick owns every beat, bass + pizzicato own the offbeat 8ths
(the 'oom-PAH'), clap + frame drum on 2 and 4, a straight shaker motor on the other 16ths, offbeat hats.
(Written first in D minor; transposed up a fourth so the lead sits in TETANUS's register, G5-Eb6.)

THE HOOK - 'ba-DUM, ba-DUM, ba-da-da-DEE'  (new melody; TETANUS's was a 3+3+2 repeated-note stutter)
  call  (Gm)      steps  1  2~   5  6~   9 10 11 12~~
                         D5 G5   F#5 G5  Bb5 A5 Bb5 D6       pickups INTO the offbeats, so the tune lands on the
                                                             'PAH' with the bass; the F#5 (leading tone) is the wink
  answer (D7|Gm)         0   1   2~  4~  6~   8~~            on the beat (contrast), a falling D7(b9) arpeggio:
                         Eb6 D6  C6  A5  F#5  G5             Eb is the 'wrong' note; then a gap for the band's
                                                             'PAH!' (unison G-minor hit + sub) on beat 4
  answer 2 (Cm|D7)       Eb6 D6 C6 G5 Eb5 | D5 F#5 A5~~      the question (ends on A over D7)
The bass is TETANUS's offbeat bass made elastic (sa2_inst.rubber: the same saws, sub and filter, plus a 2.5-semitone
rubber-band snap on every note), with octave pops; in bars 5-7 it bounces root / octave on the offbeats.

FORM (8 bars + final hit = 15.000 s; the groove is there from sample 0 - no build-up)
  1-2   HOOK        call | answer + 'PAH!'          kick, bass, pizz, clap, frame drum, hats, shaker, crash
  3-4   HOOK        call | answer 2 (question)      + tambourine, snare fill
  5-6   HOOK+       call | answer + 'PAH!'          second fiddle in harmony below (chord tones), cello pizz on 1
                                                    and 3, tambourine 16ths, open hats, octave-bouncing bass
  7     LIFT        the call over Eb (Bb5 C6 Bb5, up to Eb6, the top of the tune); second fiddle still on
  8     STOP        the answer over D7 (down to F#5) with the band for two beats, then a total FREEZE on
                    beat 3 (0.44 s) and a snare pickup
  9     FINAL HIT   G minor: everything + crash + sub, decays to 15.000 s
"""
import numpy as np
import tet_inst as T
import sa2_inst as A
from sa2_parts import Hum, fiddle_events, pluck_events, drum, kicks, render_events
from kz_song import Song
from dsp import make_ir

BPM = 136
NBARS = 8
LENGTH = 15.0
DELAY = 60.0 / BPM * 0.75

CALL = [(1, 1, 74, .78, "detache"), (2, 2, 79, 1.0, "accent"), (5, 1, 78, .8, "detache"), (6, 2, 79, 1.0, "accent"),
        (9, 1, 82, .84, "detache"), (10, 1, 81, .8, "detache"), (11, 1, 82, .88, "detache"),
        (12, 3, 86, 1.0, "accent")]
CALL_BB = [(1, 1, 75, .78, "detache"), (2, 2, 79, 1.0, "accent"), (5, 1, 77, .8, "detache"),
           (6, 2, 79, 1.0, "accent"), (9, 1, 82, .84, "detache"), (10, 1, 84, .8, "detache"),
           (11, 1, 82, .88, "detache"), (12, 3, 87, 1.0, "accent")]
ANS = [(0, 1, 87, 1.0, "marcato"), (1, 1, 86, .84, "detache"), (2, 2, 84, .92, "detache"), (4, 2, 81, .9, "detache"),
       (6, 2, 78, .92, "detache"), (8, 3, 79, 1.0, "accent")]
ANS2 = [(0, 1, 87, 1.0, "marcato"), (1, 1, 86, .84, "detache"), (2, 2, 84, .92, "detache"), (4, 2, 79, .9, "detache"),
        (6, 2, 75, .9, "detache"), (8, 2, 74, .9, "detache"), (10, 2, 78, .92, "detache"), (12, 3, 81, 1.0, "accent")]
ANS_STOP = [(0, 1, 87, 1.0, "marcato"), (1, 1, 86, .84, "detache"), (2, 2, 84, .92, "detache"),
            (4, 2, 81, .92, "detache"), (6, 2, 78, .95, "accent")]

# bar -> (phrase, chord of the first half, chord of the second half)
PLAN = [("CALL", "Gm", "Gm"), ("ANS", "D7", "Gm"), ("CALL", "Gm", "Gm"), ("ANS2", "Cm", "D7"),
        ("CALL", "Gm", "Gm"), ("ANS", "D7", "Gm"), ("CALL_BB", "Eb", "Eb"), ("ANS_STOP", "D7", "D7")]
PHR = {"CALL": CALL, "CALL_BB": CALL_BB, "ANS": ANS, "ANS2": ANS2, "ANS_STOP": ANS_STOP}
ROOT = {"Gm": 43, "D7": 38, "Cm": 36, "Eb": 39}
TRIAD = {"Gm": (62, 67, 70), "D7": (62, 66, 72), "Cm": (63, 67, 72), "Eb": (63, 67, 70)}
STOP_BAR = 7


CT = {"Gm": (7, 10, 2), "D7": (2, 6, 9, 0), "Cm": (0, 3, 7), "Eb": (3, 7, 10)}     # chord tones (pitch classes)
SCALE = {"Gm": (7, 9, 10, 0, 2, 3, 6), "D7": (7, 9, 10, 0, 2, 3, 6), "Cm": (7, 9, 10, 0, 2, 3, 6),
         "Eb": (7, 9, 10, 0, 2, 3, 5)}                                         # harmonic minor; natural over Eb


def harmony_below(m, chord):
    """The second fiddle: the highest tone of the half bar's chord at least a minor third below the tune."""
    for x in range(m - 3, m - 10, -1):
        if x % 12 in CT[chord]:
            return x
    return m - 12


def build():
    s = Song("SOCIAL_ANXIETY_V2_1_TETANUS_GROOVE", "1 - TETANUS GROOVE", BPM, LENGTH, swing=0.5,
             key="G harmonic minor")
    s.stop_marks = []
    E = {k: [] for k in ("fiddle", "fiddle2", "dulcimer", "pizz", "cello_pizz", "bass")}
    hum = Hum(2026)
    s.section(0, "HOOK", "call | answer, full groove from sample 0")
    s.section(2, "HOOK", "call | answer 2 (the question); tambourine, snare fill")
    s.section(4, "HOOK+", "second fiddle in thirds, cello pizz, tambourine 16ths, octave bass")
    s.section(6, "LIFT", "the call over Eb (up to Eb6, top of the tune)")
    s.section(7, "STOP", "the answer over D7, the band stops on beat 3: freeze, snare pickup")
    s.section(8, "FINAL HIT", "G minor")

    for bar, (ph, c1, c2) in enumerate(PLAN):
        s.chord(bar, 0, c1)
        if c2 != c1:
            s.chord(bar, 8, c2)
        notes = PHR[ph]
        vel = 0.84 if bar < 4 else 0.9
        fiddle_events(s, E["fiddle"], bar, notes, vel, hum=hum, grace=(12,) if (ph.startswith("CALL") and bar >= 4)
                      else (), scale=SCALE[c1])
        # the dulcimer doubles the lead in unison (bars 1-4), an octave below in bars 5-7 (the fiddle takes the top)
        tr = 0 if bar < 4 else -12
        if ph != "ANS_STOP":
            pluck_events(s, E["dulcimer"], bar, [(n[0], n[1], n[2], n[3] * 0.85) for n in notes], 0.62 if bar < 4
                         else 0.66, hum=hum, transpose=tr, ring=0.75, layer="dulcimer")   # shorter ring than the
            # dulcimer's default 1.4 s, so a passing note does not keep sounding under the next one
        if 4 <= bar <= 6:
            fiddle_events(s, E["fiddle2"], bar, [(n[0], n[1], harmony_below(n[2], c1 if n[0] < 8 else c2), n[3],
                                                  n[4]) for n in notes],
                          0.7, hum=hum, layer="fiddle2", log=True)
        s.cue(s.t(bar, 0), "PHRASE", ph, 2 if ph.startswith("CALL") else 1)

    # ------------------------------------------------------------------ the band's answer: 'PAH!' on beat 4
    for bar in (1, 5):
        t = s.t(bar, 12)
        for k, m in enumerate((62, 67, 70, 74)):
            E["pizz"].append(dict(t=t + k * 0.005, midi=m, vel=0.7))
        E["dulcimer"].append(dict(t=t, midi=79, vel=0.7))
        E["dulcimer"].append(dict(t=t + 0.004, midi=67, vel=0.6))
        s.add("boom", A.sub_boom(0.85, f0=98, f1=49.0), t)
        s.cue(t, "PAH", "band answer: unison G-minor hit + sub", 3)

    # ------------------------------------------------------------------ pizzicato 'pah' on the offbeat 8ths
    for bar, (ph, c1, c2) in enumerate(PLAN):
        steps = (2, 6, 10, 14) if bar != STOP_BAR else (2, 6)
        for p in steps:
            if bar in (1, 5) and p == 14:
                continue
            c = c1 if p < 8 else c2
            for k, m in enumerate(TRIAD[c]):
                E["pizz"].append(dict(t=s.t(bar, p) + k * 0.006 + hum.ms(3), midi=m, vel=0.5 * hum.v(0.85, 1.1)))
        if bar >= 4 and bar != STOP_BAR:
            for p in (0, 8):
                c = c1 if p < 8 else c2
                E["cello_pizz"].append(dict(t=s.t(bar, p) + hum.ms(2), midi=ROOT[c] + 12, vel=0.6, decay=0.6))

    # ------------------------------------------------------------------ BASS (elastic oom-pah)
    bh = Hum(9)
    for bar, (ph, c1, c2) in enumerate(PLAN):
        for p in range(16):
            c = c1 if p < 8 else c2
            r = ROOT[c]
            if bar == STOP_BAR:
                if p in (2, 6):
                    E["bass"].append(dict(t=s.t(bar, p), dur=s.s16 * 1.45, midi=r, vel=1.0, snap=2.5))
                continue
            if bar in (1, 5) and p >= 12:
                continue                                   # the 'PAH!' owns beat 4 (the sub)
            if bar < 4:
                if p % 4 == 2:
                    ln = 0.9 if (p == 14 and bar % 2 == 0) else 1.45        # never overlaps the octave pop
                    E["bass"].append(dict(t=s.t(bar, p), dur=s.s16 * ln, midi=r, vel=1.0, snap=2.5))
                elif p == 15 and bar % 2 == 0:
                    E["bass"].append(dict(t=s.t(bar, p), dur=s.s16 * 0.7, midi=r + 12, vel=0.72, snap=4.0))
            else:
                if p in (2, 10):
                    E["bass"].append(dict(t=s.t(bar, p), dur=s.s16 * 1.45, midi=r, vel=1.0, snap=2.5))
                elif p in (6, 14):
                    ln = 0.9 if (p == 14 and bar in (4, 6)) else 1.2        # never overlaps the ghost on 15
                    E["bass"].append(dict(t=s.t(bar, p), dur=s.s16 * ln, midi=r + 12, vel=0.86, snap=3.5))
                elif p == 15 and bar in (4, 6):
                    E["bass"].append(dict(t=s.t(bar, p), dur=s.s16 * 0.6, midi=r, vel=0.7, snap=2.0))
    for e in E["bass"]:
        s.note("bass", e["t"], e["midi"], e["dur"], e["vel"])

    # ------------------------------------------------------------------ DRUMS (TETANUS kit and pattern)
    for bar in range(NBARS):
        stop = bar == STOP_BAR
        kicks(s, bar, (0, 4) if stop else (0, 4, 8, 12))
        for p in (4, 12):
            if stop and p == 12:
                continue
            drum(s, "clap", T.clap, bar, [p], 0.85 if bar < 4 else 1.0)
            drum(s, "frame", T.frame_drum, bar, [p], 0.7, pan=-0.15)
        for p in range(16):
            if stop and p >= 8:
                break
            if p % 4 == 2:
                if bar < 4:
                    drum(s, "hat", T.hat, bar, [p], 0.8, pan=0.3)
                else:
                    drum(s, "ohat", lambda v, r: T.hat(v, r, open_=True), bar, [p], 0.65, pan=0.3)
            else:
                drum(s, "shaker", T.shaker, bar, [(p, 0.75 if p % 2 == 0 else 0.5)], 1.0, pan=-0.45, hum_ms=3)
        if bar >= 2 and not stop:
            steps = (2, 6, 10, 14) if bar < 4 else [p for p in range(16) if not (p % 2 == 1 and (p * 7 + bar) % 3 == 0)]
            drum(s, "tamb", T.tambourine, bar, [(p, 0.7 if p % 4 == 2 else 0.35) for p in steps], 1.0, pan=0.5,
                 hum_ms=3)
    for k, p in enumerate((12, 13, 14, 15)):
        drum(s, "snare", T.snare, 3, [(p, 0.45 + 0.12 * k)], 1.0, pan=0.05)
        drum(s, "snare", T.snare, STOP_BAR, [(p, 0.4 + 0.15 * k)], 1.0, pan=0.05)
    s.cue(s.t(3, 12), "FILL", "snare fill", 2)
    for bar in (0, 4):
        drum(s, "cymbal", T.cymbal, bar, [0], 0.7 if bar == 0 else 0.8, hum_ms=0)
        s.cue(s.t(bar, 0), "CRASH", f"crash bar {bar + 1}", 2)
    # the STOP: the answer over D7 with the band for two beats, then total freeze on beat 3, snare pickup
    t_stop = s.t(STOP_BAR, 8)
    s.stop_marks.append((t_stop, s.t(STOP_BAR, 12)))
    s.cue(s.t(STOP_BAR, 0), "LAST_ANSWER", "the answer over D7; the band plays two beats, then stops", 2)
    s.cue(t_stop, "FREEZE", "total stillness (0.44 s)", 3)
    s.cue(s.t(STOP_BAR, 12), "PICKUP", "snare pickup into the final hit", 2)

    # ------------------------------------------------------------------ FINAL HIT (bar 9)
    tf = s.t(NBARS, 0)
    s.final_t = tf
    s.add("kick", T.kick(1.0, np.random.default_rng(5)), tf)
    s.kicks.append(tf)
    s.add("boom", A.sub_boom(1.0, f0=100, f1=49.0, decay=0.5), tf)
    drum(s, "cymbal", T.cymbal, NBARS, [0], 0.9, hum_ms=0)
    drum(s, "clap", T.clap, NBARS, [0], 1.0, hum_ms=0)
    E["bass"].append(dict(t=tf, dur=0.7, midi=43, vel=1.0, snap=2.5))
    s.note("bass", tf, 43, 0.7, 1.0)
    s.chord(NBARS, 0, "Gm")
    for m in (43, 50, 55):
        E["cello_pizz"].append(dict(t=tf, midi=m, vel=0.45, decay=0.8))
    for k, m in enumerate((62, 67, 70, 74)):
        E["pizz"].append(dict(t=tf + k * 0.006, midi=m, vel=0.6))
    for k, m in enumerate((67, 74, 79, 82, 86, 91)):
        E["dulcimer"].append(dict(t=tf + k * 0.018, midi=m, vel=0.5, ring=1.0))
    for m, v in ((67, 0.7), (74, 0.68), (79, 0.85)):
        E["fiddle"].append(dict(t=tf, dur=0.8, midi=m, vel=v, art="accent"))
    s.cue(tf, "FINAL", "final hit: G minor", 3)
    s.note("lead", tf, 79, 0.8, 0.95)

    for lay in ("pizz", "cello_pizz"):                     # the beat map also gets the plucked chords
        for e in E[lay]:
            s.note(lay, e["t"], e["midi"], 0.25, e["vel"])

    # ------------------------------------------------------------------ render the TETANUS instruments
    render_events(s, "fiddle", T.render_fiddle, E["fiddle"], pan=-0.08, seed=3)
    render_events(s, "fiddle2", T.render_fiddle, E["fiddle2"], pan=0.38, seed=4, vib=0.8)
    render_events(s, "dulcimer", T.render_dulcimer, E["dulcimer"], pan=0.28)
    render_events(s, "pizz", T.render_pizz, E["pizz"], pan=-0.35)
    render_events(s, "cello_pizz", T.render_pizz, E["cello_pizz"], pan=0.1, seed=13, body="cello")
    bass = np.zeros(s.n)
    prev = None
    for e in sorted(E["bass"], key=lambda z: z["t"]):
        y = A.rubber(e["midi"], e["dur"], e["vel"], snap=e.get("snap", 2.5), seed=int(e["t"] * 1000) % 97)
        i0 = int(round(e["t"] * 48000))
        i1 = min(i0 + len(y), s.n)
        bass[i0:i1] += y[: i1 - i0]
    s.add("bass", bass, 0.0)
    return s


def IRS():
    """TETANUS's own reverbs: hall 1.7 s, room 0.55 s (plate kept from the house mix for nothing here)."""
    return dict(plate=make_ir(1.1, predelay=0.012, bright=1.1, seed=41, er_density=24, er_time=0.03, width=1.0),
                hall=make_ir(1.7, predelay=0.018, bright=0.8, seed=31, width=1.0),
                room=make_ir(0.55, predelay=0.006, bright=0.9, seed=32, er_density=20, er_time=0.03, width=0.8))


# TETANUS GAINS_MUSIC and SENDS, its sidechain (bass 9 dB / 0.13 s, the other music 2.5 dB / 0.16 s)
_I = dict(sc=2.5, rel=0.16)
MIX = {
    "kick": dict(g=-2.0),
    "boom": dict(g=-6.0),
    "bass": dict(g=-2.0, sc=9.0, rel=0.13),
    "fiddle": dict(g=-8.5, hall=-13, room=-20, **_I),
    "fiddle2": dict(g=-12.0, hall=-11, room=-20, **_I),
    "dulcimer": dict(g=9.0, hall=-12, room=-20, **_I),
    "pizz": dict(g=-8.0, hall=-12, **_I),
    "cello_pizz": dict(g=-8.0, hall=-16, **_I),
    "clap": dict(g=-1.0, hall=-15, room=-12),
    "frame": dict(g=-8.0, room=-14),
    "snare": dict(g=-4.0, hall=-16, room=-12),
    "hat": dict(g=-6.0, **_I),
    "ohat": dict(g=-8.0, **_I),
    "shaker": dict(g=-7.0, **_I),
    "tamb": dict(g=-6.0, room=-16, **_I),
    "cymbal": dict(g=-7.0, hall=-14, **_I),
}
