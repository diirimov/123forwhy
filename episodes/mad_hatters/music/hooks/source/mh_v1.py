"""VERSION 1 - MAD VICTORIAN DANCE. 132 BPM, C minor (harmonic: B natural; the blue F# and the Neapolitan Db
for the "slightly sinister" turns). Dark Victorian electro swing: swung 8ths (the '&' lands at 59 % of the beat)
over a straight four-on-the-floor.

THE HOOK ("the tic"): clarinet doubled by staccato upright piano, from sample 0.
    bar 1  Cm     G4 | C5 b C5 | Eb5 | D5 | C5 | G4 ~~~          "da  DA-di-da  DAA  da  DA  DAAA"
    bar 2  Fm G7  Ab4| C5 b C5 | F5  | Eb5| D5 | B4 ~~~          (the same cell a step up, onto the leading tone)
  The C5-B4-C5 16th turn on the swung '&' is the nervous tic: the gentleman's bow with a twitch in it.
  Answer (bar 3, Cm) climbs higher (G5, the blue F#5, Ab5) and bar 4 (Ab7 -> G7) falls back; the band stops dead
  on beat 4 of bar 4 and only the pocket watch speaks: tick - tock. Then the clarinet rips up into bar 5.
  Bars 5-6 the hook again (piano in octaves, cellos, tambourine), bar 7 the whole hook SLIPS a semitone onto the
  Neapolitan Db (the nervous system losing control), bar 8 a G7(b9) run up to the final hit on C.

BASS: elastic and syncopated, never on the kick: root on the swung '&', an octave POP on the 16th after it, the 5th
on the '&' of 2, a chromatic approach on the '&' of 4 into the next root. A rubber bass (TETANUS voice with an
elastic snap) under a real contrabass pizzicato for the acoustic electro-swing 'thum'.
"""
import numpy as np
import kz_song
import tet_inst as T
import sa2_inst as A
import cp_inst as C
import mh_inst as M
from mh_parts import phrase, play, hits, kicks, nm, Hum
from dsp import make_ir

NAME = "MAD_HATTERS_V1_VICTORIAN_DANCE"
TITLE = "MAD VICTORIAN DANCE"
BPM = 132.0
SWING8 = 0.59
NBARS = 8
LENGTH = 8 * 4 * 60.0 / BPM + 0.66          # 8 bars + the final hit's ring-out = 15.21 s
DELAY = 60.0 / BPM * 0.75

# ------------------------------------------------------------------------------------------------ harmony
# bar -> (chord first half, chord second half)
CHORDS = [("Cm", "Cm"), ("Fm", "G7"), ("Cm", "Cm"), ("Ab7", "G7"),
          ("Cm", "Cm"), ("Fm", "G7"), ("Db", "Db"), ("G7b9", "G7b9")]
ROOT = {"Cm": nm("C2"), "Fm": nm("F2"), "G7": nm("G1"), "Ab7": nm("Ab1"), "Db": nm("Db2"), "G7b9": nm("G1")}
FIFTH = {"Cm": 7, "Fm": 7, "G7": 7, "Ab7": 7, "Db": 7, "G7b9": 7}
VOICE = {   # piano chop voicings (G3 .. Eb5)
    "Cm": (55, 60, 63, 67), "Fm": (56, 60, 65, 68), "G7": (55, 59, 62, 65), "Ab7": (56, 60, 63, 66),
    "Db": (56, 61, 65, 68), "G7b9": (55, 59, 65, 68)}
PIZZ = {    # chord tones for the pizzicato 3+3+2 figure (upper register)
    "Cm": (72, 75, 79, 84), "Fm": (72, 77, 80, 84), "G7": (71, 74, 77, 79), "Ab7": (72, 75, 78, 80),
    "Db": (73, 77, 80, 85), "G7b9": (71, 74, 77, 80)}

# ------------------------------------------------------------------------------------------------ melody
HOOK1 = phrase("0:1:G4:x.85 2:1:C5:a 3:1:B4:t:x.7 4:2:C5:x.9 6:2:Eb5:a:s 8:2:D5:x.88 10:2:C5:a 12:4:G4:v")
HOOK2 = phrase("0:1:Ab4:x.85 2:1:C5:a 3:1:B4:t:x.7 4:2:C5:x.9 6:2:F5:a:s 8:2:Eb5:x.88 10:2:D5:a 12:4:B4:v")
ANS1 = phrase("0:2:G5:a:s 2:1:Eb5:x.85 3:1:D5:t:x.75 4:2:Eb5:x.9 6:2:G5:a 8:1:F#5:x.8 9:1:G5:g:x.85 "
              "10:2:Ab5:a:s 12:4:G5:v")
ANS2 = phrase("0:1:Gb5:a 1:1:F5:g:x.85 2:2:Eb5:a 4:2:C5:x.9 6:2:Eb5:a 8:2:D5:x.9 10:2:B4:a")
SLIP = phrase("0:1:Ab4:x.85 2:1:Db5:a 3:1:C5:t:x.7 4:2:Db5:x.9 6:2:F5:a:s 8:2:Eb5:x.88 10:2:Db5:a 12:4:Ab4:v")
RUN = phrase("0:1:Ab5:a 1:1:G5:x.8 2:1:F5:x.85 3:1:Eb5:x.8 4:1:D5:x.85 5:1:C5:x.8 6:2:B4:a 8:2:D5:x.9 "
             "10:2:F5:a 12:2:Ab5:a 14:2:B5:a:s")
MEL = [HOOK1, HOOK2, ANS1, ANS2, HOOK1, HOOK2, SLIP, RUN]


def clarinet(m, d, v, prev, fl, idx):
    """VSCO clarinet: staccato takes for short tongued notes, the long takes (with scoop / vibrato / slur) for
    everything that sings. Expressive but never comic (no falls)."""
    if "t" in fl:
        d = min(d, 0.1)
    return M.clarinet(m, d, v, idx=idx, scoop=(0.7 if "s" in fl else 0.0),
                      glide=(prev if ("g" in fl and prev is not None) else None),
                      vib=(22.0 if "v" in fl else 0.0), accent="a" in fl)


def piano_note(m, d, v, prev, fl, idx):
    return C.piano(m, min(d, 0.16), v * (1.12 if "a" in fl else 1.0), kind="upright", release=0.045, bright=1.5)


def bass_note(song, bar, s, l, m, v, pop, hum, slide=None):
    t = song.t(bar, s) + hum.ms(1.0)
    d = song.dur(bar, s, l) * 0.9
    y = A.rubber(m, d, v, snap=(3.5 if pop else 2.0), snap_t=(0.012 if pop else 0.016), bright=(1.25 if pop else 1.0),
                 glide=slide, tau=0.045, seed=bar * 16 + int(s))
    song.add("bass", y, t)
    if not pop:
        p = A.vsco("cb_pizz", m + 12, d, 0.85 * v, idx=bar + int(s), rel=0.05)
        song.add("bass_wood", p, t)
    song.note("bass", t, m, d, v)


def bassline(song, bar, busy=False):
    hum = Hum(bar * 5 + 2)
    c1, c2 = CHORDS[bar]
    r1, r2 = ROOT[c1], ROOT[c2]
    nxt = ROOT[CHORDS[bar + 1][0]] if bar + 1 < len(CHORDS) else ROOT["Cm"]
    if nxt < 34:
        nxt += 12
    stop = bar == 3
    pat = [(2, 1.4, r1, 1.0, False), (3, 0.8, r1 + 12, 0.72, True), (6, 1.4, r1 + FIFTH[c1], 0.9, False),
           (10, 1.4, r2, 1.0, False), (11, 0.8, r2 + 12, 0.72, True)]
    if busy:
        pat += [(7, 0.8, r1 + FIFTH[c1] + 12, 0.62, True)]
    if not stop:
        pat += [(14, 1.4, nxt - 1 if (nxt - 1) % 12 != r2 % 12 else nxt + 1, 0.88, False)]
        if busy:
            pat += [(15, 0.8, nxt + 11, 0.6, True)]
    else:
        pat = [p for p in pat if p[0] < 12]
    for s, l, m, v, pop in sorted(pat):
        bass_note(song, bar, s, l, m, v, pop, hum)


def chops(song, bar, vel=0.55):
    """Staccato upright-piano chords on the swung offbeats: the electro-swing 'chk'."""
    hum = Hum(bar * 3 + 9)
    for s in (2, 6, 10, 14):
        if bar == 3 and s >= 12:
            continue
        ch = CHORDS[bar][0 if s < 8 else 1]
        t = song.t(bar, s) + hum.ms(3)
        v = vel * (1.0 if s in (6, 14) else 0.86) * hum.v()
        song.add("piano_chop", C.chord_piano(VOICE[ch], 0.085, v, kind="upright", spread_ms=4, release=0.04,
                                             seed=bar * 16 + s), t, pan=(-0.3 if s in (2, 10) else 0.3))


def pizz(song, bar, vel=0.5, cello=False):
    """Violin-section pizzicato: a 3+3+2 chord-tone figure in the upper register (cuts across the swing)."""
    hum = Hum(bar * 13 + 4)
    order = (0, 2, 1, 3, 2, 1)
    for k, s in enumerate((0, 3, 6, 8, 11, 14)):
        if bar == 3 and s >= 12:
            continue
        ch = CHORDS[bar][0 if s < 8 else 1]
        m = PIZZ[ch][order[k]]
        t = song.t(bar, s) + hum.ms(3)
        song.add("pizz", A.vsco("vln_pizz", m, 0.25, vel * (1.0 if s in (0, 8) else 0.82) * hum.v(), idx=k + bar),
                 t, pan=(-0.35 if k % 2 else 0.25))
        song.note("pizz", t, m, 0.2, vel)
    if cello:
        for s in (0, 8):
            ch = CHORDS[bar][0 if s < 8 else 1]
            m = ROOT[ch] + 24 if ROOT[ch] + 24 < 52 else ROOT[ch] + 12
            song.add("cello_pizz", A.vsco("cello_pizz", m, 0.35, vel * 1.1, idx=bar + s), song.t(bar, s) + 0.004)


def drums(song, bar, full=False):
    stop = bar == 3
    kicks(song, bar, steps=(0, 4, 8) if stop else (0, 4, 8, 12), tail_hz=49.0)
    # backbeat: TETANUS clap + a real solo clap + a crisp snare, all on 2 and 4
    for s in (4, 12):
        if stop and s == 12:
            continue
        rng = np.random.default_rng(bar * 41 + s)
        t = song.t(bar, s)
        song.add("clap", T.clap(0.9, rng), t + 0.001)
        song.add("clap", M.kit("clap_solo", 0.55, idx=bar + s), t - 0.002, pan=0.12)
        song.add("snare", M.kit("snare", 0.5, idx=bar * 2 + s // 4), t, pan=-0.05)
    # swung hats on every '&', ghost 16th 'tss' before the beat in the second half
    hits(song, "hat", lambda v, i: M.kit("hat_c", v, idx=i), bar,
         [(s, 1.0 if s % 4 == 2 else 0.45) for s in ((2, 6, 10) if stop else (2, 6, 10, 14, 15) if full else (2, 6, 10, 14))],
         vel=0.5, pan=0.3)
    # the hatter's block + mallet on the 'a' of 2 and 4 (heel kicks); scissors snip on the answer gaps
    hits(song, "block", lambda v, i: M.hatblock(v, idx=i, pitch=-2), bar, [7] if stop else [7, 15], vel=0.55,
         pan=-0.4)
    if full:
        hits(song, "tamb", lambda v, i: M.kit("tamb", v, idx=i), bar,
             [(s, 1.0 if s % 4 == 2 else 0.5) for s in range(1, 16, 2 if bar != 7 else 1)], vel=0.35, pan=-0.25)


def watch_ticks(song, bar, vel=0.42):
    """The pocket watch: tick-tock on every 8th (it IS the 8th-note motor), very soft, right of centre."""
    hum = Hum(bar * 19 + 1)
    for k, s in enumerate(range(0, 16, 2)):
        if bar == 3 and s >= 12:
            continue
        song.add("watch", M.watch(vel * hum.v(0.9, 1.05), tock=bool(k % 2), seed=bar * 8 + k),
                 song.t(bar, s) + hum.ms(0.6), pan=0.45)


def build():
    song = kz_song.Song(NAME, TITLE, BPM, LENGTH, swing=0.5, key="C minor (harmonic; blue F#, Neapolitan Db)",
                        swing8=SWING8)
    for b in range(NBARS):
        for half, ch in enumerate(CHORDS[b]):
            song.chord(b, 8 * half, ch)
    song.section(0, "hook", "Clarinet + staccato piano hook from sample 0, full electro-swing groove")
    song.section(2, "answer", "The answer climbs (blue F#5, Ab5); Ab7 -> G7")
    song.section(4, "hook_full", "After the watch freeze: hook with piano octaves, cellos, tambourine")
    song.section(6, "slip", "The hook slips a semitone onto the Neapolitan Db (losing control)")
    song.section(7, "run", "G7(b9) run up to the final hit")
    for b in range(NBARS):
        full = b >= 4
        drums(song, b, full)
        watch_ticks(song, b, 0.38 if b < 4 else 0.3)
        bassline(song, b, busy=full)
        chops(song, b, 0.5 if b < 4 else 0.58)
        pizz(song, b, 0.42 if b < 4 else 0.5, cello=full)
        # lead: clarinet (+ staccato piano at unison in bars 1-4, in octaves from bar 5)
        play(song, "clarinet", b, MEL[b], clarinet, vel=0.9, pan=-0.08, seed=1, layer="lead", shift=-0.010)
        play(song, "piano_lead", b, MEL[b], piano_note, vel=0.42 if b < 4 else 0.5, pan=0.1, seed=2, log=False,
             hum_ms=3)
        if full:
            play(song, "piano_lead", b, MEL[b], piano_note, vel=0.36, pan=0.15, transpose=12, seed=3, log=False,
                 hum_ms=3)
        # scissors snip-snip in the gaps at the ends of the call phrases
        if b in (1, 5):
            hits(song, "scissors", lambda v, i: M.scissors(v, seed=i), b, [(14, 0.9), (15, 1.0)], vel=0.6, pan=0.35)
        if b in (0, 4):
            hits(song, "scissors", lambda v, i: M.scissors(v, seed=i, ring_midi=96), b, [(13, 0.8)], vel=0.45,
                 pan=-0.3)
    # ---- the freeze (bar 4, beat 4): the band stops, the watch ticks alone, the clarinet rips into bar 5
    t0, t1 = song.t(3, 12), song.t(4, 0)
    song.stop_marks = [(t0, t1)]
    song.cue(t0, "FREEZE", "band stops on beat 4 of bar 4; only the pocket watch: tick - tock", 3)
    song.add("watch", M.watch(0.75, tock=False, seed=901), song.t(3, 12), pan=0.3)
    song.add("watch", M.watch(0.7, tock=True, seed=902), song.t(3, 14), pan=0.3)
    rip_t = song.t(3, 12.2)
    rip_d = t1 - rip_t + 0.06
    song.add("clarinet", A.vsco("clar_sus", nm("C5"), rip_d, 0.85, idx=3, glide=nm("G4"), glide_t=rip_d * 0.8,
                                rel=0.03), rip_t, pan=-0.08)
    song.note("lead", rip_t, nm("C5"), rip_d, 0.85)
    # ---- bar 5 downbeat: the slam back
    t5 = song.t(4, 0)
    song.add("crash", M.kit("crash", 0.5, idx=1), t5, pan=0.2)
    song.add("boom", A.sub_boom(0.8, f0=85, f1=40), t5)
    song.cue(t5, "DROP", "bar 5: everything back + crash + sub; the hook in piano octaves", 3)
    song.cue(song.t(6, 0), "SLIP", "bar 7: the hook slips onto the Neapolitan Db", 2)
    # ---- final hit (bar 9 downbeat)
    tf = song.t(8, 0)
    song.final_t = tf
    rng = np.random.default_rng(99)
    song.add("kick", T.kick(1.0, rng), tf)
    song.kicks.append(tf)
    song.add("crash", M.kit("crash", 0.6, idx=2), tf, pan=-0.15)
    song.add("boom", A.sub_boom(1.0, f0=80, f1=36, decay=0.5), tf)
    song.add("bass", A.rubber(nm("C2"), 0.45, 1.0, snap=2.0, seed=7), tf + 0.002)
    song.add("bass_wood", A.vsco("cb_pizz", nm("C3"), 0.45, 0.9, idx=5), tf + 0.002)
    song.add("piano_chop", C.chord_piano((48, 55, 60, 63, 67, 72), 0.5, 0.8, kind="upright", spread_ms=8,
                                         release=0.25, seed=5), tf)
    song.add("clarinet", A.vsco("clar_sus", nm("C5"), 0.42, 0.95, idx=9, scoop=0.5, rel=0.08), tf, pan=-0.08)
    song.add("piano_lead", C.piano(nm("C6"), 0.4, 0.55, kind="upright", release=0.2), tf, pan=0.15)
    song.add("pizz", A.vsco("vln_pizz", nm("C5"), 0.4, 0.6, idx=2), tf + 0.003, pan=-0.3)
    song.add("pizz", A.vsco("vln_pizz", nm("G5"), 0.4, 0.55, idx=3), tf + 0.006, pan=0.3)
    song.add("clap", T.clap(0.8, rng), tf)
    song.add("watch", M.watch(0.6, tock=False, seed=990), tf + 2 * song.beat * 0.5 + 0.05, pan=0.45)
    song.cue(tf, "FINAL_HIT", "final hit on C (bar 9 downbeat); one last watch tick in the ring-out", 3)
    song.note("lead", tf, nm("C5"), 0.42, 0.95)
    return song


def IRS():
    return dict(plate=make_ir(1.0, predelay=0.012, bright=1.0, seed=41, er_density=24, er_time=0.03, width=1.0),
                hall=make_ir(1.6, predelay=0.02, bright=0.8, seed=31, width=1.0),
                room=make_ir(0.5, predelay=0.005, bright=0.9, seed=32, er_density=20, er_time=0.03, width=0.8))


_I = dict(sc=2.5, rel=0.16)
MIX = {
    "kick": dict(g=-1.5),
    "boom": dict(g=-7.0),
    "bass": dict(g=-3.0, sc=9.0, rel=0.13),
    "bass_wood": dict(g=-9.0, sc=6.0, rel=0.13, hp=70, room=-18),
    "clarinet": dict(g=0.5, hall=-14, room=-19, eq=((2800, 1.0, 1.0),), **_I),
    "piano_lead": dict(g=-4.0, room=-16, hall=-20, **_I),
    "piano_chop": dict(g=-6.0, hp=140, room=-15, **_I),
    "pizz": dict(g=-6.0, hall=-14, room=-18, **_I),
    "cello_pizz": dict(g=-8.0, hp=60, hall=-18, **_I),
    "clap": dict(g=-3.0, hall=-17, room=-12),
    "snare": dict(g=-9.0, room=-14),
    "hat": dict(g=-5.0, lp=13000, **_I),
    "tamb": dict(g=-8.0, lp=12000, room=-18, **_I),
    "block": dict(g=-9.0, room=-16),
    "watch": dict(g=-6.0, room=-20),
    "scissors": dict(g=-7.0, room=-18),
    "crash": dict(g=-12.0, lp=10000, hall=-16),
}
