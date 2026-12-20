"""VERSION 3 - MERCURY MADNESS. 136 BPM (TETANUS's tempo), B minor (harmonic: A#; the Phrygian bII C major for the
madness), straight 16ths. The hardest of the three: a machine-like signature motif and orchestral stabs over a
galloping bass and a factory rhythm section.

THE SIGNATURE MOTIF (4 notes, 3 + 3 + 2 sixteenths, half a bar; strings spiccato from sample 0):
    Bm   D5 . . C#5 . . B4 . F#5 ~       "DA . . DA . . DA . DAAH"   three falling drops, then the jolt up a 5th
    then the ORCHESTRA answers in the same 3+3+2 rhythm (string + brass staccato chords, timpani on the first).
    bar 2 G     D5 C#5 B4 G5             (the jolt lands on the b6: darker)
    bar 3 Em    E5 D5 B4 G5
    bar 4 F#7   F#5 E5 C#5 A#5 -> kick drop on beat 4, the factory winds up (ratchet, pistons)
    bars 5-8 the motif doubled by staccato brass and an anvil tuned to its top note, the stabs denser, bar 7 the
    bII C major (madness), bar 8 F#7 with a violin run up into the final Bm hit.
  Short violin runs (solo-violin spiccato 16ths) answer at the ends of bars 2, 4, 6 and 8.

BASS: TETANUS / VAMPIRE-style gallop, never on the kick: root on the '&', the octave on the 16th after it, sliding up
into place (a rubber bounce), every beat; the 5th and an octave pop at the end of the bar.
FACTORY: a steam piston on the 16th after beats 1 and 3 ("kick-CHUFF"), gear teeth (a real ratchet) as a pickup
into every bar, log drum and woodblock in a syncopated wooden pattern, an anvil (real, retuned) on the motif's jolt.
"""
import numpy as np
import kz_song
import tet_inst as T
import sa2_inst as A
import cp_inst as C
import mh_inst as M
from mh_parts import phrase, play, hits, kicks, nm, Hum
from dsp import make_ir

NAME = "MAD_HATTERS_V3_MERCURY_MADNESS"
TITLE = "MERCURY MADNESS"
BPM = 136.0
NBARS = 8
LENGTH = 8 * 4 * 60.0 / BPM + 0.882         # 8 bars + the final hit's ring-out = 15.000 s
DELAY = 60.0 / BPM * 0.75

CHORDS = ["Bm", "G", "Em", "F#7", "Bm", "G", "C", "F#7"]
ROOT = {"Bm": nm("B1"), "G": nm("G1"), "Em": nm("E2"), "F#7": nm("F#1"), "C": nm("C2")}
STAB = {"Bm": (59, 62, 66, 71), "G": (59, 62, 67, 71), "Em": (59, 64, 67, 71), "F#7": (58, 61, 64, 66),
        "C": (60, 64, 67, 72)}

MOTIF = [phrase("0:3:D5:a 3:3:C#5 6:2:B4 8:2:F#5:a"),
         phrase("0:3:D5:a 3:3:C#5 6:2:B4 8:2:G5:a"),
         phrase("0:3:E5:a 3:3:D5 6:2:B4 8:2:G5:a"),
         phrase("0:3:F#5:a 3:3:E5 6:2:C#5 8:2:A#5:a"),
         phrase("0:3:D5:a 3:3:C#5 6:2:B4 8:2:F#5:a"),
         phrase("0:3:D5:a 3:3:C#5 6:2:B4 8:2:G5:a"),
         phrase("0:3:E5:a 3:3:D5 6:2:C5 8:2:G5:a"),
         phrase("0:3:F#5:a 3:3:E5 6:2:C#5 8:2:A#5:a")]
# the orchestra's answer: 3+3+2 from step 10 (10, 13 + the 15 pickup) - shortened where a violin run speaks
ANSWER_STEPS = {0: (11, 14), 1: (11,), 2: (11, 14), 3: (11,), 4: (11, 13, 14), 5: (11,), 6: (11, 13, 14), 7: (11,)}
RUNS = {1: phrase("12:1:F#5 13:1:G5 14:1:A5 15:1:B5:a"),
        3: phrase("12:1:A#4 13:1:C#5 14:1:E5 15:1:F#5:a"),
        5: phrase("12:1:F#5 13:1:G5 14:1:A5 15:1:B5:a"),
        7: phrase("8:1:F#5 9:1:G5 10:1:A5 11:1:A#5 12:1:B5 13:1:C#6 14:1:D6 15:1:E6:a")}


def motif_strings(m, d, v, prev, fl, idx):
    y = A.vsco("vln_spic", m, max(d * 0.7, 0.1), v * (1.1 if "a" in fl else 0.95), idx=idx, rel=0.05)
    lo = A.vsco("vla_spic", m - 12, max(d * 0.7, 0.1), v * 0.8, idx=idx + 1, rel=0.05)
    n = max(len(y), len(lo))
    out = np.zeros(n)
    out[: len(y)] += y
    out[: len(lo)] += lo
    return out


def motif_brass(m, d, v, prev, fl, idx):
    return A.vsco("tpt_stac", m, max(d * 0.6, 0.09), v * (1.1 if "a" in fl else 0.95), idx=idx, rel=0.04)


def run_violin(m, d, v, prev, fl, idx):
    return A.vsco("svln_spic", m, 0.085, v * (1.1 if "a" in fl else 0.9), idx=idx, rel=0.03)


def bassline(song, bar, full=False):
    hum = Hum(bar * 7 + 5)
    r = ROOT[CHORDS[bar]]
    r = r + 12 if r < nm("F#1") else r
    stop = bar == 3
    pat = [(2, 1, 0, 1.0, 0), (3, 1, 12, 0.8, -2.5), (6, 1, 0, 0.95, 0), (7, 1, 12, 0.8, -2.5),
           (10, 1, 0, 1.0, 0), (11, 1, 12, 0.8, -2.5), (14, 1, 7, 0.9, 0), (15, 1, 12, 0.8, -3.0)]
    if stop:
        pat = [p for p in pat if p[0] < 12]
    for s, l, iv, v, sl in pat:
        m = r + iv
        t = song.t(bar, s) + hum.ms(0.8)
        d = song.dur(bar, s, l) * 0.84
        y = A.rubber(m, d, v, snap=(0.0 if sl else 2.2), glide=(m + sl if sl else None), glide_t=0.03,
                     bright=1.15 if iv == 12 else 1.0, drive=2.2, tau=0.05, seed=bar * 16 + s)
        song.add("bass", y, t)
        song.note("bass", t, m, d, v)
        if iv == 0:
            song.add("sub", A.rubber(r - 12 if r - 12 >= nm("F#0") + 6 else r, d * 1.2, 0.6 * v, snap=0.0,
                                     sub=1.0, drive=0.5, bright=0.15, seed=s), t)


def stabs(song, bar, steps, vel=0.8, full=False):
    ch = CHORDS[bar]
    for k, s in enumerate(steps):
        t = song.t(bar, s)
        tn = STAB[ch]
        v = vel * (1.0 if k == 0 else 0.88)
        for j, m in enumerate(tn):
            song.add("stab_str", A.vsco("vln_spic" if m >= 64 else "vla_spic", m + 12 if m < 64 else m, 0.11,
                                        v * 0.85, idx=bar * 7 + j + k), t + 0.002 * j, pan=-0.4 + 0.27 * j)
        song.add("stab_str", A.vsco("vc_spic", ROOT[ch] + 24, 0.11, v * 0.9, idx=bar + k), t)
        if full or k == 0:
            song.add("stab_br", A.brass(list(tn[:3]), 0.12, v * 0.8, idx=bar * 3 + k), t + 0.003)
        if k == 0:
            song.add("timp", M.timp(drum=2, vel=0.8 * v, layer=4, rr=1 + (bar % 2),
                                    pitch=(ROOT[ch] % 12 - 11) * 0.0, length=0.6), t)
        song.cue(t, "stab", f"orchestral stab {ch}", 2)


def factory(song, bar, full=False):
    stop = bar == 3
    hits(song, "piston", lambda v, i: M.piston(v, seed=i, f=58.0, steam=0.5), bar, [(1, 1.0), (9, 0.85)] if not full
         else [(1, 1.0), (9, 0.9), (13, 0.6)], vel=0.6, pan=0.0, hum_ms=1.0)
    if not stop:
        hits(song, "gear", lambda v, i: M.gear(v, idx=i), bar, [(13, 0.6), (14, 0.8), (15, 1.0)], vel=0.5,
             pan=0.4, hum_ms=0.5)
    hits(song, "log", lambda v, i: M.logdrum(v, which=1 + (i % 2), idx=i), bar,
         [(3, 0.9), (6, 0.7), (10, 0.85)] + ([] if stop else [(13, 0.7)]), vel=0.55, pan=-0.35, hum_ms=1.5)
    if full:
        hits(song, "wood", lambda v, i: M.hatblock(v, idx=i, pitch=3), bar, [(2, 0.7), (7, 0.9), (15, 0.6)],
             vel=0.45, pan=0.45)


def drums(song, bar, full=False):
    stop = bar == 3
    kicks(song, bar, steps=(0, 4, 8) if stop else (0, 4, 8, 12), tail_hz=52.0, length=0.42)
    for s in (4, 12):
        if stop and s == 12:
            continue
        rng = np.random.default_rng(bar * 47 + s)
        t = song.t(bar, s)
        song.add("clap", T.clap(1.0, rng), t + 0.001)
        song.add("clap", M.kit("clap_solo", 0.6, idx=bar * 5 + s), t - 0.002, pan=0.1)
        song.add("snare", M.kit("snare", 0.85, idx=bar + s), t)
    hits(song, "ohat", lambda v, i: M.kit("hat_o", v, idx=i, length=0.14), bar,
         [s for s in (2, 6, 10, 14) if not (stop and s >= 12)], vel=0.42, pan=-0.2)
    tsteps = [(s, 1.0 if s % 4 == 2 else (0.55 if s % 2 == 0 else 0.4)) for s in range(16)
              if not (stop and s >= 12)]
    hits(song, "tamb", lambda v, i: M.kit("tamb", v, idx=i), bar, tsteps if full else
         [p for p in tsteps if p[0] % 2 == 0], vel=0.35, pan=0.3)


def build():
    song = kz_song.Song(NAME, TITLE, BPM, LENGTH, swing=0.5, key="B minor (harmonic A#; Phrygian bII C major)")
    for b in range(NBARS):
        song.chord(b, 0, CHORDS[b])
    song.section(0, "motif", "Signature motif (strings spiccato) from sample 0, orchestra answers, factory groove")
    song.section(3, "windup", "F#7; kick drop on beat 4 while the factory winds up")
    song.section(4, "drop", "Motif doubled by brass + anvil, denser stabs, tambourine 16ths")
    song.section(6, "madness", "Phrygian bII C major; bar 8 F#7 violin run up into the final Bm hit")
    for b in range(NBARS):
        full = b >= 4
        drums(song, b, full)
        bassline(song, b, full)
        factory(song, b, full)
        play(song, "motif", b, MOTIF[b], motif_strings, vel=0.95 if full else 0.9, pan=-0.05, seed=1,
             layer="lead", hum_ms=2.0, gate=1.0, shift=-0.006)
        if full:
            play(song, "motif_br", b, MOTIF[b], motif_brass, vel=0.75, pan=0.15, seed=2, log=False, hum_ms=2.0,
                 gate=1.0, shift=-0.004)
            jolt = MOTIF[b][-1]
            song.add("anvil", M.anvil(jolt[2] + 12, 0.7, hit=2, layer=2, length=0.45), song.t(b, jolt[0]),
                     pan=0.25)
        stabs(song, b, ANSWER_STEPS[b], vel=0.85 if full else 0.78, full=full)
        if b in RUNS:
            play(song, "run", b, RUNS[b], run_violin, vel=0.85, pan=0.3, seed=3, layer="violin_run", hum_ms=1.5,
                 gate=1.0, shift=-0.004)
    # ---- the wind-up (bar 4, beat 4): kick out, the ratchet runs fast, a double piston, then the drop
    t0, t1 = song.t(3, 12), song.t(4, 0)
    song.stop_marks = [(t0, t1)]
    song.cue(t0, "FREEZE", "kick drops on beat 4 of bar 4: the factory winds up (ratchet run, double piston)", 3)
    for k in range(8):
        song.add("gear", M.gear(0.45 + 0.07 * k, idx=k, pitch=0.4 * k), t0 + (t1 - t0) * (1 - (1 - k / 8) ** 1.6),
                 pan=0.4 - 0.1 * k)
    song.add("piston", M.piston(0.8, seed=5, f=56.0), song.t(3, 13))
    song.add("piston", M.piston(0.9, seed=6, f=54.0), song.t(3, 15))
    # ---- the drop (bar 5)
    t5 = song.t(4, 0)
    song.add("crash", M.kit("crash", 0.6, idx=1), t5, pan=0.2)
    song.add("boom", A.sub_boom(0.9, f0=85, f1=40), t5)
    song.add("timp", M.timp(drum=1, vel=0.9, layer=3, rr=1, length=0.9), t5)
    song.cue(t5, "DROP", "bar 5: brass + anvil join the motif, tambourine 16ths, more stabs", 3)
    song.cue(song.t(6, 0), "MADNESS", "bar 7: Phrygian bII C major", 2)
    # snare roll under the final violin run
    for k, s in enumerate(range(8, 16)):
        song.add("snare", M.kit("snare", 0.3 + 0.07 * k, idx=k), song.t(7, s))
    # ---- final hit (bar 9 downbeat): B minor
    tf = song.t(8, 0)
    song.final_t = tf
    rng = np.random.default_rng(97)
    song.add("kick", T.kick(1.0, rng, tail_hz=52.0), tf)
    song.kicks.append(tf)
    song.add("crash", M.kit("crash", 0.65, idx=2), tf, pan=-0.2)
    song.add("boom", A.sub_boom(1.0, f0=80, f1=37, decay=0.5), tf)
    song.add("timp", M.timp(drum=1, vel=1.0, layer=3, rr=2, length=0.9), tf)
    song.add("bass", A.rubber(nm("B1"), 0.5, 1.0, snap=2.0, drive=2.2, seed=3), tf + 0.002)
    for j, m in enumerate((nm("B3"), nm("F#4"), nm("B4"), nm("D5"), nm("F#5"), nm("B5"))):
        song.add("stab_str", A.vsco("vln_spic" if m >= 64 else "vla_spic", m, 0.35, 0.85, idx=40 + j, rel=0.12),
                 tf + 0.002 * j, pan=-0.4 + 0.16 * j)
    song.add("stab_br", A.brass([nm("B3"), nm("D4"), nm("F#4")], 0.35, 0.85, idx=9), tf + 0.003)
    song.add("anvil", M.anvil(nm("F#6"), 0.8, hit=2, layer=3, length=0.7), tf, pan=0.25)
    song.add("clap", T.clap(1.0, rng), tf)
    song.add("piston", M.piston(0.7, seed=9), tf + 0.33)
    song.cue(tf, "FINAL_HIT", "final hit B minor (bar 9 downbeat)", 3)
    return song


def IRS():
    return dict(plate=make_ir(1.0, predelay=0.01, bright=1.0, seed=41, er_density=24, er_time=0.03, width=1.0),
                hall=make_ir(1.6, predelay=0.018, bright=0.8, seed=31, width=1.0),
                room=make_ir(0.5, predelay=0.005, bright=0.9, seed=32, er_density=20, er_time=0.03, width=0.8))


_I = dict(sc=2.5, rel=0.16)
MIX = {
    "kick": dict(g=-1.0),
    "boom": dict(g=-7.0),
    "bass": dict(g=0.5, sc=9.0, rel=0.13),
    "sub": dict(g=-9.0, sc=9.0, rel=0.13, lp=140),
    "motif": dict(g=0.0, degrit=14, hall=-13, room=-18, **_I),
    "motif_br": dict(g=-6.0, hall=-14, room=-18, **_I),
    "run": dict(g=-3.0, degrit=10, hall=-13, room=-18, **_I),
    "stab_str": dict(g=-5.0, degrit=10, hall=-13, room=-16, **_I),
    "stab_br": dict(g=-6.0, hall=-14, room=-16, **_I),
    "timp": dict(g=-6.0, hp=45, hall=-16),
    "anvil": dict(g=-9.0, room=-16, hall=-20),
    "piston": dict(g=-10.0, room=-18),
    "gear": dict(g=-10.0, room=-18),
    "log": dict(g=-7.0, room=-16),
    "wood": dict(g=-10.0, room=-16),
    "clap": dict(g=-2.0, hall=-16, room=-12),
    "snare": dict(g=-7.0, room=-14),
    "ohat": dict(g=-8.0, lp=13000, **_I),
    "tamb": dict(g=-8.0, lp=12000, room=-18, **_I),
    "crash": dict(g=-12.0, lp=10000, hall=-16),
}
