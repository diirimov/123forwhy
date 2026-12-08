"""
FORGOTTEN GODS (V2) -- score, arrangement, mix.     python3 song.py <outdir> [--stems]

130 BPM, 4/4, F minor (+ the dark leading tone E natural). Fully synthesised.

THE HOOK = CALL + ECHO. One rhythmic motif, 'na . na NA- na NA-' (16th steps 0 2 3 5 6), is played TWICE
in every bar: first by the lead (a wavefolded Karplus-Strong pluck with a hard-sync body) on beats 1-2,
then ECHOED by the bass two octaves down (phase-distortion growl + sub + acid squelch) on beats 3-4.

    bar 1   lead  F5 . F5 Ab5- G5 F5-      | bass  F2 . F2 Ab2- G2 F2-
    bar 2   lead  C6 . C6 Db6- C6 Ab5-     | bass  F2 . F2 E2-  F2 Ab2-
    bar 3   = bar 1
    bar 4   lead  Ab5 . Ab5 G5- F5 E5-     | bass  F2 . F2 C3-  Db3 C3-    (E natural -> loops back to F)

In the RITUAL section the roles swap (the bass calls, the lead echoes) over Db - Eb - C.
"""
import os, sys, json, time
import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d
import dsp as D
from dsp import SR
import synths as Y
import engine as E
from engine import t_of, S16, BAR, BEAT, BPM

NBARS = 33
FINAL_T = NBARS * BAR
END = FINAL_T + 1.75
OUT = "FORGOTTEN_GODS_V2_FINAL.wav"

F2, G2, Ab2, Bb2, C3, Db3, Eb3, E2, F3, Db2, Eb2, C2 = 41, 43, 44, 46, 48, 49, 51, 40, 53, 37, 39, 36
F5, G5, Ab5, Bb5, C6, Db6, E5, Eb5, C5, Db5 = 77, 79, 80, 82, 84, 85, 76, 75, 72, 73

RH = [0, 2, 3, 5, 6]
LEN = [1, 1, 2, 1, 2]
CALLS = [[F5, F5, Ab5, G5, F5], [C6, C6, Db6, C6, Ab5], [F5, F5, Ab5, G5, F5], [Ab5, Ab5, G5, F5, E5]]
ECHO = [[F2, F2, Ab2, G2, F2], [F2, F2, E2, F2, Ab2], [F2, F2, Ab2, G2, F2], [F2, F2, C3, Db3, C3]]
# ritual: bass calls (beats 1-2), lead echoes high (beats 3-4)
R_BASS = [[Db2, Db2, F2, Eb2, Db2], [Eb2, Eb2, G2, F2, Eb2], [C2, C2, E2, F2, G2], [C2, C2, E2, Db2, C2]]
R_LEAD = [[Ab5, Ab5, C6, Bb5, Ab5], [Bb5, Bb5, Eb5 + 12, Db6, Bb5], [G5, G5, C6, Db6, E5 + 12], [G5, F5, E5, Db5 + 12, C6]]
R_CHORD = [[Db3 + 12, F3 + 12, Ab2 + 24], [Eb3 + 12, G2 + 24, Bb2 + 24], [C3 + 12, E2 + 24, G2 + 24], [C3 + 12, E2 + 24, G2 + 24]]

NAMES = ["kick", "clap", "snare", "hat", "ohat", "shaker", "perc", "bass", "acid", "lead", "lead8", "bell", "pad",
         "stab", "fx", "impact"]
CUES, SECTIONS, EVENTS = [], [], {}


def ev(k, t):
    EVENTS.setdefault(k, []).append(round(float(t), 4))


def cue(bar, text, step=0):
    CUES.append(dict(time=round(t_of(bar, step), 4), bar=bar + 1, text=text))


def section(bar, name, desc):
    SECTIONS.append(dict(bar=bar, name=name, desc=desc))


class Arr:
    def __init__(self):
        self.S = E.Song(END + 1.0, NAMES, seed=1130)
        self.acidn = []
        self.mutes = []          # (t0, t1, tracks) silences for breaks
        self.melody = []
        self._k = Y.kick(1.0)

    # ------------------------------------------------------------ drums
    def kick(self, bar, steps=(0, 4, 8, 12), vel=1.0):
        for s in steps:
            t = t_of(bar, s)
            self.S.add("kick", self._k * vel, t)
            self.S.kicks.append(t); ev("kick", t)

    def clap(self, bar, steps=(4, 12), vel=1.0, snare=0.0):
        for s in steps:
            t = t_of(bar, s) + 0.003
            self.S.add("clap", Y.clap(vel), t, 1.0, self.S.rng.uniform(-0.12, 0.12))
            if snare:
                self.S.add("snare", Y.snare(snare), t, 1.0, 0.0)
            ev("clap", t)

    def hats(self, bar, vel=1.0, sixteenths=True, open_on=(14,), upto=16):
        for s in range(min(upto, 16)):
            if s % 4 == 2:
                v = 0.95
            elif s % 2 == 1 and sixteenths:
                v = 0.3 + 0.14 * (s % 4 == 3)
            else:
                continue
            self.S.add("hat", Y.hat808(v * vel, tone=1.0 + 0.015 * (s % 3)), t_of(bar, s, True) + self.S.human(0.002), 1.0, 0.28)
        for s in open_on:
            if s < upto:
                self.S.add("ohat", Y.hat808(0.75 * vel, open_=True), t_of(bar, s, True), 1.0, -0.3)

    def shaker(self, bar, vel=1.0, upto=16):
        for s in range(min(upto, 16)):
            v = vel * (0.9 if s % 2 else 0.5)
            self.S.add("shaker", Y.shaker(v), t_of(bar, s, True) + self.S.human(0.003), 1.0, -0.45)

    def toks(self, bar, vel=1.0, alt=0):
        pat = [(3, 330, 0.55), (7, 260, 0.7), (10, 390, 0.4), (11, 330, 0.35), (15, 260, 0.5)] if (bar + alt) % 2 == 0 else \
              [(3, 330, 0.55), (6, 390, 0.35), (7, 260, 0.7), (13, 330, 0.45), (14, 390, 0.4), (15, 260, 0.6)]
        for s, f, v in pat:
            self.S.add("perc", Y.tok(v * vel, f), t_of(bar, s, True) + self.S.human(0.004), 1.0, -0.35 if f > 300 else 0.35)

    def tok_fill(self, bar, steps, vel=1.0):
        fs = [420, 390, 330, 300, 260, 220]
        for i, s in enumerate(steps):
            self.S.add("perc", Y.tok(vel * (0.7 + 0.3 * i / max(1, len(steps) - 1)), fs[i % len(fs)]), t_of(bar, s), 1.0,
                       0.4 if i % 2 else -0.4)
        ev("fill", t_of(bar, steps[0]))

    def snare_roll(self, bar0, nbars, v0=0.2, v1=1.0):
        tot = nbars * 16
        st = 0.0
        while st < tot:
            fr = st / tot
            b, s = bar0 + int(st // 16), st % 16
            self.S.add("snare", Y.snare(v0 + (v1 - v0) * fr ** 1.3), t_of(b, s), 1.0, 0.0)
            st += 2 if fr < 0.25 else (1 if fr < 0.75 else 0.5)
        ev("snare_roll", t_of(bar0))

    # ------------------------------------------------------------ melody & bass
    def lead_note(self, bar, s, l, m, vel=1.0, octave=0.0, trk="lead", log=True):
        d = l * S16 * 0.9
        x = Y.ks_pluck(m, d + 0.25, vel, seed=bar * 16 + int(s), fold_drive=1.9)
        sy = Y.sync_lead(m, d, vel, r0=2.8, r1=1.5)
        x[:len(sy)] += 0.45 * sy[:len(x)]
        self.S.add(trk, x, t_of(bar, s), 1.0, 0.0)
        if octave:
            y8 = Y.sync_lead(m + 12, d, vel, r0=3.4, r1=1.8, detune=11)
            self.S.add("lead8", y8, t_of(bar, s) + 0.003, octave, 0.0)
        if log:
            self.melody.append(dict(time=round(t_of(bar, s), 4), dur=round(l * S16, 4), midi=int(m), voice="lead"))

    def call(self, bar, k, vel=1.0, octave=0.0, bell=0.0, offset=0, notes=None, upto=8):
        notes = notes or CALLS[k % 4]
        for i, (s, l) in enumerate(zip(RH, LEN)):
            if s >= upto:
                continue
            m = notes[i]
            self.lead_note(bar, s + offset, l, m, vel * (1.05 if l == 2 else 0.95), octave)
            if bell and l == 2:
                self.S.add("bell", Y.ring_bell(m + 12, 0.9, bell), t_of(bar, s + offset), 1.0, 0.35)
        ev("call", t_of(bar, offset))

    def echo(self, bar, k, vel=1.0, acid=0.0, offset=8, notes=None, res0=8.5, upto=8):
        notes = notes or ECHO[k % 4]
        for i, (s, l) in enumerate(zip(RH, LEN)):
            if s >= upto:
                continue
            m = notes[i]
            self.S.add("bass", Y.pd_bass(m, l * S16 * 0.9, vel * (1.0 if l == 2 else 0.9), res0=res0, res1=1.5),
                       t_of(bar, s + offset))
            if acid:
                self.acidn.append((t_of(bar, s + offset), l * S16 * 0.85, m + 12, i in (2, 4), i == 3))
            self.melody.append(dict(time=round(t_of(bar, s + offset), 4), dur=round(l * S16, 4), midi=int(m), voice="bass"))
        self.acid_gain = max(getattr(self, "acid_gain", 0.0), acid)
        ev("echo", t_of(bar, offset))

    def bounce(self, bar, root=F2, steps=(3, 7), vel=0.75):
        """short bass pulses under the call: the bounce between the kicks"""
        for s in steps:
            self.S.add("bass", Y.pd_bass(root, S16 * 1.5, vel, res0=4.0, res1=1.2), t_of(bar, s))

    def pad(self, bar, nbars, midis, vel=1.0):
        self.S.add("pad", Y.resonator(midis, nbars * BAR + 0.5, vel, seed=bar), t_of(bar))

    def stabs(self, bar, chord, steps=(2, 6, 10, 14), vel=0.8):
        for s in steps:
            for j, m in enumerate(chord):
                self.S.add("stab", Y.sync_lead(m, S16 * 0.8, vel, r0=2.2, r1=1.4, detune=14), t_of(bar, s) + j * 0.004,
                           1.0, (-0.45, 0.0, 0.45)[j])
        ev("stab_bar", t_of(bar))

    def impact(self, bar, s=0, vel=1.0):
        t = t_of(bar, s)
        self.S.add("impact", Y.impact(vel), t)
        self.S.add("fx", Y.sweep(1.4, 0.5 * vel, up=False), t)
        ev("impact", t)

    def riser(self, bar0, s0, bar1, s1, vel=1.0):
        t0, t1 = t_of(bar0, s0), t_of(bar1, s1)
        self.S.add("fx", Y.sweep(t1 - t0, vel, up=True), t0)
        ev("riser", t0)

    def rev_clap(self, bar, s=0, vel=0.8):
        x = Y.reverse_tail(Y.clap(1.0), 0.55)
        self.S.add("fx", x, t_of(bar, s) - len(x) / SR, vel, 0.0)
        ev("reverse", t_of(bar, s) - len(x) / SR)

    def mute(self, bar, s0, s1, tracks):
        self.mutes.append((t_of(bar, s0), t_of(bar, s1), tuple(tracks)))
        ev("break", t_of(bar, s0))

    def throw(self, bar, s, m, vel=1.0):
        """a delay-throw: one lead note repeated by a dotted-8th echo (the 'ghost' answering)"""
        for k in range(1, 4):
            self.S.add("lead", Y.ks_pluck(m, 0.35, vel * 0.78 ** k, seed=900 + k, fold_drive=1.4),
                       t_of(bar, s + 3 * k), 1.0, (-0.6, 0.6, -0.3)[k - 1])
        ev("throw", t_of(bar, s))


# ================================================================== arrangement
def arrange():
    A = Arr()
    D.reseed(1130)
    FM = [F2 + 24, Ab2 + 24, C3 + 24]

    def groove(b, k, hats=1.0, toks=True, shaker=False, clap=1.0, acid=0.0, octave=0.0, bell=0.0, snare=0.0,
               kick_steps=(0, 4, 8, 12)):
        A.kick(b, kick_steps)
        A.clap(b, vel=clap, snare=snare)
        A.hats(b, hats)
        if toks:
            A.toks(b)
        if shaker:
            A.shaker(b, 0.7)
        A.call(b, k, octave=octave, bell=bell)
        A.echo(b, k, acid=acid)
        A.bounce(b)

    # ---------------------------------------------------------------- HOOK IN (bars 1-4)
    section(0, "hook", "call + echo from the first beat: punch kick, claps, 808 hats")
    A.impact(0, 0, 0.8)
    cue(0, "HOOK at 0.000 s: lead calls 'na . na NA- na NA-', the bass ECHOES it two octaves down")
    for b in range(4):
        groove(b, b, toks=(b >= 2))
    A.pad(0, 4, FM, 0.5)
    cue(1, "second call climbs to Db6; the bass echo dips to the dark E natural", 8)
    cue(2, "hand drums enter (ghost notes, human timing)")
    A.tok_fill(3, (12, 13, 14, 15), 0.9)
    cue(3, "the call falls to E natural; tok fill", 8)

    # ---------------------------------------------------------------- GROOVE A (bars 5-12)
    section(4, "groove", "acid squelch joins the bass echo; shaker; stone resonator pad; a break every 4 bars")
    cue(4, "ACID joins the echo: the bass starts to 'talk'")
    for b in range(4, 12):
        k = b % 4
        groove(b, k, shaker=True, acid=1.0, octave=(0.5 if b >= 8 else 0.0), bell=(0.5 if b >= 8 else 0.0))
    A.pad(4, 8, FM, 0.6)
    # bar 8 beat 4: the break -- everything stops except the lead's last note and a delay throw
    A.mute(7, 12, 16, ("kick", "bass", "acid", "clap", "hat", "shaker", "perc", "pad"))
    A.throw(7, 6, E5, 1.0)
    A.rev_clap(8, 0, 0.9)
    cue(7, "BREAK on beat 4: only the lead's E and its ghost echoes; reversed clap pulls into bar 9", 12)
    for s_ in (3, 11, 14):
        A.S.add("perc", Y.rim(0.9), t_of(5, s_), 1.0, 0.3); ev("rim", t_of(5, s_))
    cue(5, "rimshot accents answer the echo")
    A.S.add("bell", Y.ring_bell(Db6 + 12, 1.0, 0.6), t_of(6, 3), 1.0, 0.4); ev("bell", t_of(6, 3))
    A.tok_fill(6, (13, 14, 15), 0.85)
    cue(6, "a single high bell on the call's Db6; tok fill", 3)
    A.kick(7, (6,), 0.6)
    cue(7, "ghost kick on the 'and' of 2", 6)
    A.impact(8, 0, 0.7)
    cue(8, "the lead doubles an octave up (hard-sync) + ring-mod bells on every long note")
    A.tok_fill(9, (13, 14, 15), 0.8)
    cue(9, "tok fill", 13)
    A.kick(10, (14,), 0.7)
    cue(10, "kick pickup on the last 16th", 14)
    A.tok_fill(11, (10, 11, 12, 13, 14, 15), 0.9)
    A.rev_clap(12, 0, 0.8)
    cue(11, "six-stroke tok roll into the ritual", 10)

    # ---------------------------------------------------------------- RITUAL (bars 13-16): roles reversed
    section(12, "ritual", "roles reversed: the BASS calls, the lead echoes high; chords move Db - Eb - C; offbeat stabs")
    cue(12, "RITUAL: the BASS now calls, the LEAD echoes; Db - Eb - C; sync stabs on the offbeats")
    for i, b in enumerate(range(12, 16)):
        A.kick(b)
        A.clap(b, snare=0.4)
        A.hats(b, 1.0)
        A.toks(b, 1.0, alt=1)
        A.shaker(b, 0.6)
        A.echo(b, 0, notes=R_BASS[i], offset=0, acid=1.0, res0=9.5)
        A.call(b, 0, notes=R_LEAD[i], offset=8, octave=0.35)
        A.stabs(b, R_CHORD[i], steps=(10, 14), vel=0.7)
        A.bounce(b, root=R_BASS[i][0], steps=(11, 15), vel=0.6)
    A.pad(12, 4, [Db3 + 12, F3, Ab2 + 12], 0.6)
    cue(13, "Eb: the lead answer climbs to Eb6")
    cue(14, "C major (the dominant): E natural in the bass")
    A.tok_fill(15, (12, 13, 14, 15), 1.0)
    cue(15, "the lead's answer lands on C6 -> back to the hook", 8)

    # ---------------------------------------------------------------- BUILD (bars 17-20) -- the groove never stops
    section(16, "build", "the hook under a rising high-pass, snare roll, then a stutter: no breakdown, the kick keeps going")
    cue(16, "BUILD: hook continues while the snare roll and riser climb")
    for i, b in enumerate(range(16, 20)):
        k = b % 4
        A.kick(b, (0, 4, 8, 12) if i < 3 else (0, 4, 8))
        A.clap(b, vel=0.8)
        A.hats(b, 0.9, open_on=())
        if i < 3:
            A.call(b, k, octave=0.4)
            A.echo(b, k, acid=1.0)
            A.bounce(b)
    A.snare_roll(16, 4, 0.15, 1.0)
    for b_ in (17, 18):
        A.hats(b_, 0.8, sixteenths=False, open_on=(2, 6, 10, 14))
    cue(17, "open hats on every offbeat; the snare roll doubles")
    A.call(18, 2, octave=0.0, notes=[m + 12 for m in CALLS[2]], vel=0.7)
    cue(18, "the call flips up an octave")
    A.riser(17, 0, 20, 0, 0.8)
    # bar 20: the stutter -- the first note of the call repeated in 16ths, rising, then 2 beats of silence
    for s in range(8):
        A.lead_note(19, s, 1, F5 + (s // 2), 0.6 + 0.05 * s, octave=0.4, log=False)
    ev("stutter", t_of(19, 0))
    A.mute(19, 12, 16, ("kick", "bass", "acid", "hat", "shaker", "perc", "pad", "clap", "snare"))
    A.rev_clap(20, 0, 1.0)
    cue(18, "the stutter: the call's first note in rising 16ths", 16)
    cue(19, "half-bar of silence... (reversed clap)", 12)

    # ---------------------------------------------------------------- DROP (bars 21-28)
    section(20, "drop", "everything: hook + octave + bells + acid wide open + stabs; triplet surprise at bar 24")
    A.impact(20, 0, 1.0)
    cue(20, "DROP: full hook, octave lead, bells, acid wide open, offbeat stabs")
    for b in range(20, 28):
        k = b % 4
        groove(b, k, shaker=True, acid=1.0, octave=0.6, bell=0.55, snare=0.3)
        A.stabs(b, [F3 + 12, Ab2 + 24, C3 + 24] if k != 3 else [C3 + 12, E2 + 24, G2 + 24], steps=(10, 14), vel=0.55)
    A.pad(20, 8, FM, 0.7)
    for s_ in (3, 11):
        A.S.add("perc", Y.rim(1.0), t_of(21, s_), 1.0, -0.3); ev("rim", t_of(21, s_))
    A.kick(21, (14,), 0.7)
    cue(21, "rimshots + kick pickup", 3)
    A.rev_clap(23, 0, 0.8)
    A.tok_fill(22, (12, 13, 14, 15), 0.9)
    cue(22, "tok fill + reversed clap", 12)
    # bar 24: a triplet fill on the hats/toks against the straight groove (the 'replay' moment)
    for j in range(6):
        A.S.add("perc", Y.tok(0.75, 420 - 30 * j), t_of(23, 12) + j * (BEAT * 2 / 6), 1.0, 0.4 if j % 2 else -0.4)
    ev("triplet_fill", t_of(23, 12))
    cue(23, "TRIPLET tok fill against the straight beat", 12)
    A.mute(23, 12, 16, ("bass", "acid"))
    A.impact(24, 0, 0.8)
    cue(24, "second half of the drop: echo even louder")
    A.throw(25, 6, F5, 0.8)
    cue(25, "delay throw on the call", 6)
    A.kick(26, (14,), 0.7)
    A.S.add("bell", Y.ring_bell(C6 + 12, 1.0, 0.6), t_of(26, 10), 1.0, -0.4); ev("bell", t_of(26, 10))
    cue(26, "high bell on the echo + kick pickup", 10)
    A.tok_fill(27, (12, 13, 14, 15), 1.0)
    cue(27, "fill into the finale", 12)

    # ---------------------------------------------------------------- FINALE (bars 29-33): double-time call & echo
    section(28, "finale", "call and echo every 2 beats (double-time trading), then the last call and the final hit")
    cue(28, "FINALE: call and echo now trade every TWO beats")
    for i, b in enumerate(range(28, 32)):
        k = b % 4
        A.kick(b)
        A.clap(b, snare=0.35)
        A.hats(b, 1.0)
        A.toks(b)
        A.shaker(b, 0.7)
        A.call(b, k, octave=0.6, bell=0.5, upto=4)                       # first 3 notes of the call on beat 1
        A.echo(b, k, acid=1.0, offset=4, upto=4)
        A.call(b, k, octave=0.6, bell=0.5, offset=8)
        A.echo(b, k, acid=1.0, offset=12, upto=4)
    A.pad(28, 5, FM, 0.7)
    cue(30, "the call climbs to Db6 one last time")
    # bar 33: the last call alone over kick + clap, then the hit
    b = 32
    A.kick(b, (0, 4, 8, 12))
    A.clap(b, snare=0.6)
    A.hats(b, 1.0, open_on=())
    A.call(b, 3, octave=0.7, bell=0.6)
    A.echo(b, 2, acid=1.0)
    A.tok_fill(32, (12, 13, 14, 15), 1.0)
    cue(32, "last call (falls to E natural), the bass echo answers")
    ft = FINAL_T
    A.S.add("kick", A._k, ft); A.S.kicks.append(ft)
    A.S.add("impact", Y.impact(1.0), ft)
    A.S.add("bass", Y.pd_bass(F2, 0.9, 1.0, res0=10, res1=1.0, tau=0.2), ft)
    A.lead_note(b + 1, 0, 6, F5, 1.1, octave=0.8)
    A.S.add("bell", Y.ring_bell(F5 + 12, 1.6, 0.7), ft, 1.0, 0.3)
    A.S.add("clap", Y.clap(1.0), ft, 1.0, 0.0)
    A.S.add("ohat", Y.hat808(0.9, open_=True), ft, 1.0, -0.3)
    A.S.add("fx", Y.sweep(1.6, 0.6, up=False), ft)
    ev("final_hit", ft)
    CUES.append(dict(time=round(ft, 4), bar=NBARS + 1, text="FINAL HIT on F: kick, sub, lead + octave, bell"))
    return A


# ================================================================== mix
MIX = {   # gain dB, hp, lp, eq, comp(thr, ratio, att, rel), sat, width, pump dB, sends(room, plate, dly)
    "kick":   dict(g=-4.5, hp=30, eq=[(52, 1.5, 1.0), (300, -3.0, 1.0), (3500, 1.5, 1.0)]),
    "impact": dict(g=-4.0, hp=28, eq=[(400, -3.0, 1.0)], room=0.15),
    "clap":   dict(g=-5.5, hp=320, eq=[(1300, 2.0, 1.0), (8000, 1.5, 1.0)], comp=(-20, 3.0, 0.001, 0.08), room=0.25, plate=0.15, w=1.3),
    "snare":  dict(g=-7.0, hp=200, eq=[(220, 1.5, 1.2)], room=0.2, plate=0.1),
    "hat":    dict(g=-5.5, hp=5500, eq=[(11000, 1.5, 0.8)], room=0.08, w=1.3),
    "ohat":   dict(g=-9.0, hp=5000, room=0.12, w=1.4),
    "shaker": dict(g=-9.5, hp=4000, room=0.1, w=1.5),
    "perc":   dict(g=-6.5, hp=150, eq=[(400, 1.0, 1.0), (2500, 1.5, 1.0)], comp=(-22, 2.5, 0.002, 0.08), room=0.22, w=1.4),
    "bass":   dict(g=5.5, hp=32, eq=[(55, 1.0, 0.9), (90, 2.5, 1.0), (250, -2.0, 1.0), (900, 1.0, 1.0)], comp=(-16, 3.0, 0.003, 0.08), pump=-7, w=0.0),
    "acid":   dict(g=-5.0, hp=180, eq=[(800, -2.0, 1.0), (1800, 1.0, 1.0)], comp=(-20, 3.0, 0.003, 0.08), pump=-5, dly=0.08, w=1.0),
    "lead":   dict(g=5.5, hp=220, eq=[(450, -2.0, 1.0), (1000, -2.5, 1.0), (2800, 3.0, 1.0), (7500, 2.5, 1.0)], comp=(-20, 3.0, 0.002, 0.08),
                   sat=1.3, pump=-2.5, room=0.08, plate=0.18, dly=0.18, w=1.0),
    "lead8":  dict(g=-2.5, hp=500, eq=[(3000, 1.0, 1.0)], comp=(-22, 2.5, 0.003, 0.1), pump=-3, plate=0.2, dly=0.15, haas=11),
    "bell":   dict(g=-7.0, hp=400, plate=0.25, dly=0.2, pump=-3, w=1.5),
    "pad":    dict(g=-9.0, hp=90, lp=3000, pump=-9, plate=0.1, w=1.6),
    "stab":   dict(g=-5.0, hp=250, eq=[(2000, 1.5, 1.0)], comp=(-22, 2.5, 0.002, 0.08), pump=-4, plate=0.2, dly=0.1, w=1.5),
    "fx":     dict(g=-12.0, hp=250, plate=0.2, w=1.6),
}
DRUMS = {"kick", "impact", "clap", "snare", "hat", "ohat", "shaker", "perc"}


def mix_and_master(A, outdir, stems=False):
    S = A.S
    k = S.kicks
    # acid layer (continuous voice)
    good = sorted(A.acidn, key=lambda q: q[0])
    if good:
        S.add("acid", Y.acid(good, END + 0.3, 1.0, cutoff=420, env_amt=2800, res=3.5), 0.0)
    # mutes (breaks)
    for t0, t1, trks in A.mutes:
        a, b = int(t0 * SR), int(t1 * SR)
        for tr in trks:
            g = np.ones(S.N); g[a:b] = 0
            g = uniform_filter1d(g, int(0.004 * SR))
            S.T[tr] *= g[:, None]
    ir_room = D.make_ir(0.6, predelay=0.006, damp_hi=8000, damp_lo=150, size=0.5, seed=41)
    ir_plate = D.make_ir(1.4, predelay=0.012, damp_hi=9000, damp_lo=250, er=False, size=0.3, seed=42, diffusion_ms=4)
    bus = {x: np.zeros((S.N, 2)) for x in ("room", "plate", "dly")}
    dry = {}
    for name, p in MIX.items():
        x = S.T[name]
        if not np.any(x):
            continue
        x = E.chain(x, hp=p.get("hp"), lp=p.get("lp"), eq=p.get("eq", ()), comp=p.get("comp"), sat=p.get("sat", 0.0),
                    width=p.get("w", 1.0))
        if p.get("haas"):
            d = int(p["haas"] * SR / 1000); m = x.mean(1)
            x = np.stack([m, np.concatenate([np.zeros(d), m])[:len(m)]], 1)
        x = x * D.db(p["g"])
        if p.get("pump"):
            x = E.pump(x, k, p["pump"])
        for s in ("room", "plate", "dly"):
            if p.get(s):
                bus[s] += x * p[s]
        dry[name] = x
    rooms = D.convolve_st(D.hp(bus["room"], 200), ir_room) * 0.55
    plates = E.pump(D.convolve_st(D.hp(bus["plate"], 300), ir_plate) * 0.5, k, -6)
    dly = E.pump(D.delay(D.hp(bus["dly"], 400), 3 * S16, fb=0.35, mix=1.0, lpf=5000, hpf=500, n_rep=6) - bus["dly"], k, -6) * 0.5
    drums = sum(v for n, v in dry.items() if n in DRUMS)
    music = sum(v for n, v in dry.items() if n not in DRUMS) + rooms + plates + dly
    # drum bus: parallel 'smash' for physical punch
    smash = D.compress(drums, -26, 8.0, 0.001, 0.06) * D.db(-11)
    drums = drums + smash
    full = drums + music
    y, gr = E.master(full, -10.0, -1.2)
    n = int(END * SR)
    y = y[:n]
    kf = int(0.7 * SR)
    y[-kf:] *= (np.cos(np.linspace(0, np.pi / 2, kf)) ** 2)[:, None]
    lu, tp = D.lufs(y), D.true_peak_db(y)
    print(f"LUFS {lu:.2f}  TP {tp:.2f}  max GR {gr:.2f} dB  len {len(y) / SR:.2f}s")
    r = np.random.default_rng(3)
    sf.write(os.path.join(outdir, OUT), y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, SR, subtype="PCM_24")
    if stems:
        sd = os.path.join(outdir, "stems"); os.makedirs(sd, exist_ok=True)
        groups = {"drums": DRUMS, "bass": {"bass", "acid"}, "lead": {"lead", "lead8", "bell"}, "chords": {"pad", "stab"},
                  "fx": {"fx"}}
        for gname, names in groups.items():
            s = sum(dry[x] for x in names if x in dry)
            sf.write(os.path.join(sd, f"STEM_{gname}.wav"), s[:n], SR, subtype="PCM_24")
    return lu, tp, len(y) / SR, A


def write_json(path, A, lu, tp, dur):
    secs = []
    for i, s in enumerate(SECTIONS):
        e = SECTIONS[i + 1]["bar"] * BAR if i + 1 < len(SECTIONS) else dur
        secs.append(dict(name=s["name"], start=round(s["bar"] * BAR, 4), end=round(e, 4), description=s["desc"]))
    data = dict(title="FORGOTTEN GODS (V2)", file=OUT, bpm=BPM, time_signature="4/4", key="F minor (+ E natural)",
                sample_rate=SR, channels=2, bit_depth=24, duration_seconds=round(dur, 4), final_hit=round(FINAL_T, 4),
                beat_seconds=round(BEAT, 6), bar_seconds=round(BAR, 6),
                loudness=dict(integrated_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2)),
                sections=secs, cues=sorted(CUES, key=lambda c: c["time"]),
                events={k: sorted(set(v)) for k, v in EVENTS.items()},
                melody=sorted(A.melody, key=lambda d: d["time"]),
                beats=[round(i * BEAT, 4) for i in range(int(dur / BEAT) + 1)],
                downbeats=[round(i * BAR, 4) for i in range(int(dur / BAR) + 1)])
    json.dump(data, open(path, "w"), indent=1)


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else ".."
    os.makedirs(out, exist_ok=True)
    t0 = time.time()
    A = arrange()
    print(f"arrange {time.time() - t0:.1f}s")
    lu, tp, dur, A = mix_and_master(A, out, "--stems" in sys.argv)
    write_json(os.path.join(out, "FORGOTTEN_GODS_V2_SYNC.json"), A, lu, tp, dur)
    print(f"total {time.time() - t0:.1f}s")
