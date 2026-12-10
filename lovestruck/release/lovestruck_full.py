#!/usr/bin/env python3
"""LOVESTRUCK (Full Version) - standalone ~3 minute release built on the approved 60 s soundtrack.

The approved soundtrack (../lovestruck.py, ../LOVESTRUCK_FINAL.wav) is NOT modified. This script imports its
instruments, DSP and melodic material (HOOK1/2/3, DEV, ANTIC, REVEAL, RUN, FINALE, chord voicings) and
arranges them into a full song with new, complementary sections.

Run:  python3 lovestruck_full.py   -> LOVESTRUCK_FULL_VERSION.wav / .mp3 + ANALYSIS.json
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
import scipy.signal as ss
import pyloudnorm as pyln

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
import lovestruck as L  # approved engine: instruments, DSP, melodies, voicings

SR, BEAT, BAR, S16 = L.SR, L.BEAT, L.BAR, L.S16
T, nm, mtof = L.T, L.nm, L.mtof
TOTAL_BARS = 100
TAIL = 2.6
DUR = TOTAL_BARS * BAR + TAIL
N = int(round(DUR * SR))
L.N = N  # every engine helper (Bus, sidechain, reverb, pingpong, limit) now works on the full length
rng = np.random.default_rng(20261210)

def auto(points):
    return L.auto(points, N)

# ----------------------------------------------------------------------------- melodic material
def parse(start_bar, text, tr=0):
    return [(t, d, m + tr) for (t, d, m) in L.parse(start_bar, text)]

H1, H2, H3 = L.HOOK1, L.HOOK2, L.HOOK3
# new: turnaround variant of the second hook bar-pair (climbs instead of falling)
H2B = "C#6:3 A5:3 F#5:2 A5:2 C#6:1 E6:3 D6:2 | B5:4 C#6:2 D6:2 E6:2 F#6:2 A6:4"
DEV_TAG = "F#6:2 E6:2 D6:2 C#6:2 A5:4 r:2 B5:1 C#6:1"
# new: verse countermelody (lower register, call-and-response with the bells)
VERSE2 = ("F#5:3 D5:3 F#5:2 B5:4 A5:2 F#5:2 | G5:3 B5:3 D6:2 B5:4 A5:2 G5:2 | "
          "E5:3 G5:3 B5:2 E6:4 D6:2 B5:2 | C#6:6 B5:2 A5:4 E5:2 A5:2 | "
          "F#5:3 D5:3 F#5:2 B5:2 C#6:1 D6:3 B5:2 | D6:3 B5:3 G5:2 B5:2 D6:1 G6:3 F#6:2 | "
          "E6:6 C#6:2 A5:4 C#6:2 E6:2 | E6:4 D6:4 E6:2 F#6:2 E6:4")
ANTIC4 = ("D6:3 B5:3 A5:2 r:8 | D6:3 B5:3 A5:2 B5:2 D6:1 E6:3 r:2 | B5:3 G5:3 E5:2 r:8 | "
          "E6:2 r:2 E6:2 r:2 E6:1 r:1 E6:1 r:1 r:4")
# new: second half of the "revelation" melody (it now answers itself and climbs to B6)
REVEAL2 = ("A5:3 D6:3 E6:2 F#6:4 A6:2 B6:2 | A6:6 E6:2 C#6:4 E6:2 A6:2 | "
           "B6:4 A6:2 G6:2 F#6:2 E6:2 D6:2 B5:2 | E6:4 F#6:2 E6:2 C#6:4 A5:2 C#6:2")
REVEAL4 = " | ".join(L.REVEAL.split(" | ")[:4])
# new: bridge theme (bells + plucks), relative minor colour
BRIDGE = ("F#6:2 D6:2 B5:2 D6:2 F#6:4 E6:2 D6:2 | D6:4 B5:2 G5:2 B5:4 D6:4 | "
          "A5:2 D6:2 F#6:2 A6:2 F#6:4 E6:2 D6:2 | C#6:6 E6:2 A5:8 | "
          "F#6:2 D6:2 B5:2 D6:2 F#6:4 G6:2 A6:2 | B6:4 A6:2 G6:2 D6:4 B5:4 | "
          "E6:4 G6:2 F#6:2 E6:4 D6:4 | C#6:4 E6:4 A6:8")
CLIMB = "B5:4 D6:4 F#6:4 A6:4"
FIN4 = " | ".join(L.FINALE.split(" | ")[:4])

lead = []
lead += parse(4, H1 + " | " + H3)                       # intro: filtered lead joins the bells
lead += parse(8, H1 + " | " + H2)                       # CHORUS A
lead += parse(12, H1 + " | " + H2B)
lead += parse(16, H1 + " | " + H2)
lead += parse(20, H1 + " | " + H3)
lead += parse(24, L.DEV + " | " + DEV_TAG)              # VERSE (original development line)
lead += parse(32, VERSE2)
lead += parse(40, ANTIC4)                               # ANTICIPATION
lead += parse(44, REVEAL4 + " | " + REVEAL2)            # RELEASE CHORUS
lead += parse(52, H1 + " | " + H2 + " | " + H1 + " | " + H3)
lead += parse(68, H1 + " | " + H2 + " | " + H1)         # BUILD (bridge is carried by bells/plucks)
lead += parse(74, CLIMB)
lead += parse(75, L.RUN)
lead += parse(76, FIN4)                                 # FINAL CHORUS in E
lead += parse(80, H1 + " | " + H2, 2)
lead += parse(84, REVEAL4, 2)
lead += parse(88, H1 + " | " + H3, 2)
lead += parse(92, FIN4)
lead += parse(96, "E6:16")
bridge_notes = parse(60, BRIDGE)
intro_bells = parse(0, H1 + " | " + H2) + parse(4, H1 + " | " + H3)
outro_bells = parse(97, H1, 2)

D_MAJ, E_MAJ = L.D_MAJ, L.E_MAJ
def in_bars(notes, b0, b1):
    return [n for n in notes if T(b0) <= n[0] < T(b1)]

# ----------------------------------------------------------------------------- harmony (bar -> chord)
CH = dict(L.CH)
CH['E5'] = ([52, 56, 59, 64, 68], 40)
CH['B/D#'] = ([59, 63, 66, 71, 75], 39)
ROYAL = ['G', 'A', 'F#m', 'Bm']
prog = {}
def setp(b0, names):
    for i, n in enumerate(names): prog[b0 + i] = n
setp(0, ['G', 'A', 'F#m', 'Bm', 'G', 'A', 'G', 'A'])
setp(8, ROYAL * 3 + ['G', 'A', 'G', 'A'])
setp(24, ['G', 'A', 'F#m', 'Bm', 'Em9', 'F#m', 'G', 'A'])
setp(32, ['Bm', 'G', 'Em9', 'A', 'Bm', 'G', 'A', 'Asus'])
setp(40, ['Em9', 'G', 'Em9', 'Asus'])
setp(44, ['D', 'A/C#', 'Bm', 'G', 'D', 'A/C#', 'G', 'A'])
setp(52, ROYAL + ['G', 'A', 'G', 'A'])
setp(60, ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em9', 'A'])
setp(68, ROYAL + ['G', 'A', 'Bm', 'G'])
setp(76, ['EA', 'EB', 'C#m', 'EA'])
setp(80, ['EA', 'EB', 'G#m', 'C#m'])
setp(84, ['E5', 'B/D#', 'C#m', 'EA'])
setp(88, ['EA', 'EB', 'EA', 'EB'])
setp(92, ['EA', 'EB', 'C#m', 'EA'])
setp(96, ['E', 'EA', 'EB', 'E'])
SPLIT = {75: ('G', 'B7'), 79: ('EA', 'EB'), 95: ('EA', 'EB')}
chords = []
for b in range(TOTAL_BARS):
    if b in SPLIT:
        chords += [(b, 0, 2, SPLIT[b][0]), (b, 2, 2, SPLIT[b][1])]
    else:
        chords.append((b, 0, 4, prog[b]))

SECTIONS = [
    ('Intro', 0, 8), ('Chorus A', 8, 24), ('Verse', 24, 40), ('Anticipation', 40, 44),
    ('Release Chorus', 44, 60), ('Bridge', 60, 68), ('Build', 68, 76), ('Final Chorus (E)', 76, 96), ('Outro', 96, 100),
]
def sec(b):
    for name, b0, b1 in SECTIONS:
        if b0 <= b < b1: return name
    return 'Outro'

# ----------------------------------------------------------------------------- lead renderer (as in the approved track)
def render_lead(notes, transp=0, voices=7, detune=0.18, glide=0.03, vib=1.0):
    logf = np.full(N, np.nan); gate = np.zeros(N); vibenv = np.zeros(N); attk = np.zeros(N)
    ns = sorted(notes)
    for j, (t, d, m) in enumerate(ns):
        i0 = int(t * SR); i1 = min(N, int((t + d) * SR))
        logf[i0:i1] = np.log2(mtof(m + transp))
        tt = np.arange(i1 - i0) / SR
        rep = j + 1 < len(ns) and ns[j + 1][2] == m and abs(ns[j + 1][0] - (t + d)) < 1e-3
        gate[i0:i1 - (int(0.018 * SR) if rep else 0)] = 1.0
        e = min(N, i0 + int(0.25 * SR))
        attk[i0:e] = np.exp(-np.arange(e - i0) / SR / 0.06)
        if d > 0.3:
            vibenv[i0:i1] = np.clip((tt - 0.18) / 0.25, 0, 1)
    idx = np.where(~np.isnan(logf), np.arange(N), 0)
    np.maximum.accumulate(idx, out=idx)
    first = np.argmax(~np.isnan(logf))
    logf = logf[idx]; logf[:first] = logf[first]
    logf = L.onepole(logf, 1 - np.exp(-1 / (glide * SR)))
    tt = np.arange(N) / SR
    logf = logf + vib * vibenv * (18 / 1200) * np.sin(2 * np.pi * 5.6 * tt)
    f = 2 ** logf
    amp = L.onepole(gate, 1 - np.exp(-1 / (0.004 * SR)))
    amp = np.maximum(amp, L.onepole(gate, 1 - np.exp(-1 / (0.07 * SR))))
    out = np.zeros((2, N))
    offs = np.linspace(-1, 1, voices)
    for k, o in enumerate(offs):
        cents = o * detune * 100 * (0.5 + 0.5 * abs(o))
        v = L.saw(f * 2 ** (cents / 1200), N, rng.random())
        out += L.pan2(v, o * 0.6) * (1.0 if abs(o) < 0.01 else 0.62)
    out += L.pan2(L.square(f * 0.5, N) * 0.45 + L.sine(f, N) * 0.5, 0)
    out /= voices ** 0.5
    return out, amp, attk

def subbass(f, dur, vel=1.0):
    """clean sine sub layer (new): deep, controlled low end under the original bass."""
    n = int((dur + 0.05) * SR); t = np.arange(n) / SR
    a = L.env_adsr(n, int(dur * SR), 0.004, 0.2, 0.85, 0.035)
    return vel * np.sin(2 * np.pi * f * t) * a

def ride(vel=1.0):
    n = int(0.5 * SR); t = np.arange(n) / SR
    met = sum(L.square(f, n, rng.random()) for f in [511, 743, 1019, 1373]) / 4
    x = L.filt(0.7 * met + 0.4 * rng.standard_normal(n), 5500, 0.9, 'hp')
    return vel * x * (np.exp(-t / 0.09) * 0.7 + np.exp(-t / 0.4) * 0.3)

# ----------------------------------------------------------------------------- render
def render():
    names = ['kick', 'sub', 'heart', 'perc', 'clap', 'hat', 'cym', 'fx', 'bass', 'pad', 'lead', 'leadhi', 'harm',
             'arp', 'bell', 'stab', 'spark']
    B = {k: L.Bus() for k in names}
    kick_times = []
    marks = []

    # ---------------- drums
    def drums_bar(b):
        s = sec(b)
        if s == 'Intro':
            if b >= 4:
                qs = (0, 2) if b < 6 else (0, 1, 2, 3)
                for q in qs:
                    B['kick'].add(L.kick(0.8 if b < 6 else 0.95, 0.7), T(b, q * 4)); kick_times.append(T(b, q * 4))
            if b >= 6:
                for q in (1, 3): B['clap'].add(L.clap(0.7), T(b, q * 4))
            if b >= 4:
                for st in range(16):
                    if st % 2 == 1: B['hat'].add(L.shaker(0.18 + 0.05 * (b - 4)), T(b, st) + 0.006, pan=-0.35)
            return
        if s == 'Outro':
            return
        soft = s == 'Anticipation'
        for q in range(4):
            if b == 43 and q == 3: continue  # the original "message" gap
            t = T(b, q * 4)
            B['kick'].add(L.kick(0.78 if soft else 1.0, 0.6 if soft else 1.0), t); kick_times.append(t)
        for q in (1, 3):
            if b == 43 and q == 3: continue
            t = T(b, q * 4)
            v = 0.55 if soft else 1.0
            B['clap'].add(L.clap(v), t)
            if s in ('Release Chorus', 'Final Chorus (E)', 'Build'): B['clap'].add(L.snare(0.45, 210), t)
            if s == 'Final Chorus (E)': B['clap'].add(L.clap(0.45), t + 0.012, pan=0.3)
        bridge = s == 'Bridge'
        for st in range(16):
            t = T(b, st)
            if b == 43 and st >= 12: continue
            if st % 4 == 2:
                op = s not in ('Anticipation',) and not (s == 'Chorus A' and b < 16) and not (bridge and b < 64)
                B['hat'].add(L.hat(0.55 if op else 0.6, open_=op), t, pan=0.15)
                if op and s in ('Final Chorus (E)', 'Release Chorus') and b >= 52: B['hat'].add(L.hat(0.4), t, pan=-0.2)
            elif not soft:
                acc = 0.5 if st % 2 == 0 else 0.33
                B['hat'].add(L.shaker(acc * (0.8 if bridge else 1)), t + (0.006 if st % 2 else 0), pan=-0.35)
            else:
                if st % 2 == 1: B['hat'].add(L.shaker(0.28), t + 0.006, pan=-0.35)
        # ride on quarters in the big choruses (new layer, wide right)
        if s in ('Final Chorus (E)',) or (s == 'Release Chorus' and b >= 52):
            for q in range(4): B['hat'].add(ride(0.32 if q % 2 else 0.4), T(b, q * 4), pan=0.55)
        # 3-3-2 rim/clave
        if s in ('Verse', 'Release Chorus', 'Bridge', 'Build', 'Final Chorus (E)') or (s == 'Chorus A' and b >= 16):
            for st in (0, 3, 6, 10, 13):
                if s == 'Final Chorus (E)' or st != 0:
                    B['perc'].add(L.click(0.55) + 0.4 * L.tom(0.3, 900)[:1440], T(b, st), pan=0.45 if st % 2 else -0.4)
    for b in range(TOTAL_BARS): drums_bar(b)
    # final hit
    B['kick'].add(L.kick(1.0), T(96)); kick_times.append(T(96))

    # heartbeat: intro resting, integrated "dub" after the bar's first kick, racing anticipation, final two beats
    for b in range(0, 4):
        for q in (0, 2):
            t = T(b, q * 4); B['heart'].add(L.heart(1.0), t); B['heart'].add(L.heart(0.6, 1.15), t + 1.5 * S16)
    for b in range(4, 96):
        if sec(b) == 'Anticipation':
            for q in range(4):
                if b == 43 and q == 3: continue
                t = T(b, q * 4); B['heart'].add(L.heart(0.9), t); B['heart'].add(L.heart(0.55, 1.15), t + 1.5 * S16)
        else:
            B['heart'].add(L.heart(0.45 if sec(b) != 'Bridge' else 0.6, 1.15), T(b, 0) + 1.5 * S16)
    for t in (T(97, 0), T(97, 8), T(99, 0), T(99, 8)):
        B['heart'].add(L.heart(0.8), t); B['heart'].add(L.heart(0.5, 1.15), t + 1.5 * S16)

    # typing clicks (signature texture) in the anticipation
    for b in (40, 41):
        for beat in range(4):
            for k in range(3):
                t = T(b, beat * 4) + (k + 0.5) * BEAT / 3 * 0.55 + BEAT * 0.2
                B['perc'].add(L.click(0.5 + 0.15 * k), t, pan=-0.3 + 0.3 * k)

    # rolls, fills
    def roll(t0, t1, curve, v0=0.25, v1=0.9, tone0=190, tone1=320):
        t = t0
        while t < t1 - 1e-6:
            x = (t - t0) / (t1 - t0)
            B['perc'].add(L.snare(v0 + (v1 - v0) * x ** 1.3, tone0 + (tone1 - tone0) * x, 0.15), t, pan=0.1)
            t += curve(x)
    roll(T(7, 8), T(8), lambda x: S16 if x < 0.5 else S16 / 2)
    roll(T(43), T(43, 12), lambda x: 2 * S16 if x < 0.34 else (S16 if x < 0.75 else S16 / 2), 0.3, 0.95)
    roll(T(66), T(68), lambda x: 4 * S16 if x < 0.25 else (2 * S16 if x < 0.5 else (S16 if x < 0.8 else S16 / 2)), 0.2, 0.85)
    roll(T(74), T(76), lambda x: 2 * S16 if x < 0.25 else (S16 if x < 0.75 else S16 / 2), 0.3, 1.0, 180, 360)
    for b in (23, 31, 51, 59, 83, 91):
        for k, f0 in enumerate([200, 170, 140, 115]):
            B['perc'].add(L.tom(0.8, f0), T(b, 12 + k), pan=0.4 - 0.27 * k)
    # cymbals / impacts / sweeps
    big = [8, 16, 24, 32, 44, 52, 60, 68, 76, 84, 92, 96]
    small = [12, 20, 28, 36, 48, 56, 64, 72, 80, 88]
    for b in big: B['cym'].add(L.crash(0.85, 2.6), T(b))
    for b in small: B['cym'].add(L.crash(0.5, 1.6), T(b))
    for b in (8, 44, 76, 84, 96):
        B['fx'].add(L.impact(0.85 if b == 8 else 1.0), T(b)); kick_times.append(T(b))
    for b, ln in ((8, BAR), (24, BEAT * 2), (44, BAR * 0.9), (52, BEAT * 2), (60, BEAT * 2), (68, BEAT * 2), (76, BAR), (92, BEAT * 2)):
        B['cym'].add(L.revcrash(ln) * 0.55, T(b) - ln)

    def riser(t0, t1, vel=1.0, f0=300, f1=9000):
        n = int((t1 - t0) * SR); x = np.linspace(0, 1, n)
        y = L.filt(rng.standard_normal((2, n)), f0 * (f1 / f0) ** x, 2.0, 'bp') * (x ** 1.8)
        ps = L.saw(mtof(57) * 2 ** x, n) + L.saw(mtof(57) * 1.004 * 2 ** x, n)
        y += L.pan2(L.filt(ps, 400 + 5000 * x ** 2, 0.8) * 0.18 * x ** 1.5, 0)
        B['fx'].add(y * vel, t0)
    riser(T(4), T(8), 0.5)
    riser(T(22), T(24), 0.4)
    riser(T(40), T(43, 12), 0.6, 200, 7000)
    riser(T(64), T(68), 0.5)
    riser(T(72), T(76), 0.75)
    def downlift(t, ln=1.5, vel=0.4):
        n = int(ln * SR); x = np.linspace(0, 1, n)
        y = L.filt(rng.standard_normal((2, n)), 8000 * (200 / 8000) ** x, 1.5, 'bp') * (1 - x) ** 2
        B['fx'].add(y * vel, t)
    for b in (8, 44, 60, 76, 96): downlift(T(b))

    # butterflies (ascending sparkle runs) at phrase seams
    def butterflies(t0, steps, scale, m, vel=0.45, rate=0.5):
        t = t0; k = 0
        while t < t0 + steps * S16 - 1e-6:
            s = L.bell(mtof(m), 0.05, vel * (0.5 + 0.5 * k / (steps / rate)), ratio=3.0, index=1.2, tine=False, decay=0.35)
            B['spark'].add(s, t, pan=-0.8 + 1.6 * ((k * 0.37) % 1))
            m += 1
            while m % 12 not in scale: m += 1
            t += S16 * rate; k += 1
    for b, st, ln in ((3, 8, 8), (7, 0, 16), (15, 8, 8), (23, 8, 8), (31, 8, 8), (39, 8, 8), (42, 8, 8), (43, 0, 12),
                      (51, 8, 8), (59, 8, 8), (63, 8, 8), (67, 0, 16), (74, 0, 16), (75, 0, 16)):
        sc = D_MAJ if b != 75 else [11, 1, 3, 4, 6, 8, 9]
        butterflies(T(b, st), ln, sc, 81 if ln <= 8 else 74)
    for b in list(range(76, 96, 2)):
        butterflies(T(b, 8), 8, E_MAJ, 83, 0.38)

    # ---------------- bass (original patterns) + new sub layer
    for (b, beat, beats, name) in chords:
        root = CH[name][1]
        s = sec(b)
        if s in ('Outro',) or (s == 'Intro' and b < 4): continue
        for q in range(beat, beat + beats):
            if b == 43 and q == 3: continue
            if s == 'Intro':
                pat = [(2, 1.5, 0, 0.7)]; br = 0.3 + 0.12 * (b - 4)
            elif s == 'Anticipation':
                pat = [(2, 1.6, 0, 0.55)]; br = 0.25 + 0.2 * (b - 40)
            elif s == 'Chorus A' and b < 16:
                pat = [(2, 1.5, 0, 1.0), (3, 0.9, 12, 0.8)]; br = 0.8
            elif s == 'Bridge':  # new bouncing riff: root - octave - fifth
                pat = [(2, 1.1, 0, 1.0), (3, 0.8, 12, 0.85)] + ([(1, 0.7, 7, 0.6)] if q % 2 else [])
                br = 0.7 + 0.05 * (b - 60)
            else:
                pat = [(1, 0.8, 0, 0.7), (2, 1.2, 0, 1.0), (3, 0.9, 12, 0.85)]
                br = 0.9 if s in ('Chorus A', 'Verse') else 1.1
            for st, d, o, v in pat:
                t = T(b, q * 4 + st)
                B['bass'].add(L.bass_note(mtof(root + 12 + o), d * S16, v, br), t)
                if o == 0 and s not in ('Intro', 'Anticipation'):
                    B['sub'].add(subbass(mtof(root), d * S16, v), t)
    bn = L.bass_note(mtof(40), 2.4, 1.0, 0.6); bn = bn * np.linspace(1, 0, len(bn)) ** 2
    B['bass'].add(bn, T(96))
    sb = subbass(mtof(28), 2.6, 1.0); B['sub'].add(sb * np.linspace(1, 0, len(sb)) ** 2, T(96))

    # ---------------- pad
    for (b, beat, beats, name) in chords:
        notes = CH[name][0]; t = T(b, beat * 4); d = beats * BEAT; s = sec(b)
        if s == 'Intro':
            p = L.supersaw_chord(notes, d, cutoff=900 + 220 * max(0, b - 3), attack=0.25, release=0.4) * 0.6
        elif s == 'Anticipation':
            p = L.supersaw_chord(notes, d, cutoff=700 + 400 * (b - 40), attack=0.15) * 0.9
        elif s == 'Outro':
            p = L.supersaw_chord(notes + ([76, 80] if b in (96, 99) else []), d, cutoff=3000 if b == 96 else 1600, attack=0.004 if b == 96 else 0.2, release=1.2) * (1.1 if b == 96 else 0.55)
        else:
            cut = {'Chorus A': 2300, 'Verse': 2200, 'Release Chorus': 3000, 'Bridge': 2600, 'Build': 2600 + 300 * (b - 68), 'Final Chorus (E)': 4200}[s]
            p = L.supersaw_chord(notes, d, cutoff=cut, attack=0.02 if s != 'Bridge' else 0.08, release=0.3)
        B['pad'].add(p, t)

    # ---------------- stabs
    for (b, beat, beats, name) in chords:
        s = sec(b)
        if s not in ('Release Chorus', 'Final Chorus (E)', 'Build', 'Bridge'): continue
        notes = [m + 12 for m in CH[name][0][1:4]]
        for q in range(beat, beat + beats):
            if s in ('Build', 'Bridge') and q % 2 == 0: continue
            if s == 'Release Chorus' and b < 52 and q % 2 == 0: continue
            st = L.supersaw_chord(notes, S16 * 1.3, n_voices=5, detune=0.15, cutoff=5500, attack=0.002, release=0.06)
            B['stab'].add(st, T(b, q * 4 + 2))

    # ---------------- arps
    arp_pat = [0, 2, 4, 1, 3, 5, 2, 4]
    for (b, beat, beats, name) in chords:
        s = sec(b)
        if s in ('Intro', 'Outro') or (s == 'Chorus A' and b < 16): continue
        tones = sorted(set([m + 12 for m in CH[name][0]] + [m + 24 for m in CH[name][0][:3]]))
        for st in range(beat * 4, (beat + beats) * 4):
            if b == 43 and st >= 12: continue
            if s == 'Anticipation' and st % 2: continue
            m = tones[arp_pat[st % 8] % len(tones)]
            v = 0.85 if st % 4 == 0 else 0.6
            br = 0.45 if s == 'Anticipation' else (1.15 if s == 'Final Chorus (E)' else 0.95)
            B['arp'].add(L.pluck(mtof(m), S16 * 0.9, v * (0.8 if s == 'Bridge' else 1), br, 0.16), T(b, st))
    for (t, d, m) in in_bars(lead, 8, 16):  # melodic pluck doubling in the first chorus
        B['arp'].add(L.pluck(mtof(m - 12), d * 0.9, 0.55, 0.9, 0.25), t)
    for (t, d, m) in bridge_notes:  # bridge theme on plucks (lead line) ...
        B['arp'].add(L.pluck(mtof(m), d * 0.95, 1.0, 1.0, 0.35), t, pan=-0.1)
        B['arp'].add(L.pluck(mtof(m - 12), d * 0.95, 0.5, 0.7, 0.3), t, pan=0.1)

    # ---------------- bells (music-box identity)
    for (t, d, m) in intro_bells:
        B['bell'].add(L.bell(mtof(m), d, 0.8), t)
        B['bell'].add(L.bell(mtof(m + 12), d, 0.18, ratio=3.0, index=1.0), t)
    for (t, d, m) in bridge_notes:  # ... and on bells
        B['bell'].add(L.bell(mtof(m), d, 0.6, ratio=2.0, index=1.6, decay=0.8), t)
    for (t, d, m) in in_bars(lead, 44, 52) + in_bars(lead, 84, 96):
        B['bell'].add(L.bell(mtof(m + 12), d, 0.32, ratio=2.0, index=1.5, decay=0.6), t)
    for (t, d, m) in outro_bells:
        B['bell'].add(L.bell(mtof(m), d, 0.75), t)
        B['bell'].add(L.bell(mtof(m + 12), d, 0.16, ratio=3.0, index=1.0), t)
    B['bell'].add(L.bell(mtof(nm('E7')), 0.5, 0.7, ratio=1.0, index=0.8, decay=2.0), T(99))
    B['bell'].add(L.bell(mtof(nm('B6')), 0.5, 0.4, ratio=1.0, index=0.8, decay=2.0), T(99, 0.5))
    # message chimes, as in the original
    B['bell'].add(L.bell(mtof(nm('A6')), 0.2, 1.0, ratio=1.0, index=0.8, decay=1.2), T(43, 12))
    B['bell'].add(L.bell(mtof(nm('D7')), 0.5, 1.0, ratio=1.0, index=0.8, decay=1.6), T(43, 14))

    # ---------------- lead + layers
    ld, amp, attk = render_lead(lead)
    cut = auto([(0, 900), (T(4), 900), (T(8) - 0.01, 3400), (T(8), 3800), (T(16), 4400), (T(24), 4600), (T(40), 1300),
                (T(43, 12), 2200), (T(44), 4400), (T(52), 4800), (T(60), 4000), (T(68), 2400), (T(75), 5000),
                (T(76), 5600), (T(96), 5600), (DUR, 3000)])
    ld = L.filt(ld, cut * (1 + 1.1 * attk), 0.9) * amp
    B['lead'].x += ld
    hi_notes = in_bars(lead, 20, 24) + in_bars(lead, 52, 60) + in_bars(lead, 72, 76) + in_bars(lead, 76, 97)
    hi, a2, k2 = render_lead(hi_notes, 12, voices=5, detune=0.12)
    B['leadhi'].x += L.filt(hi, 6500 * (1 + 0.5 * k2), 0.7) * a2
    harm_notes = (L.harmony(in_bars(lead, 16, 32), -2, D_MAJ) + L.harmony(in_bars(lead, 44, 60), -2, D_MAJ) +
                  L.harmony(in_bars(lead, 68, 75), -2, D_MAJ) + L.harmony(in_bars(lead, 76, 97), -2, E_MAJ))
    hm, a3, k3 = render_lead(harm_notes, 0, voices=5, detune=0.14)
    B['harm'].x += L.filt(hm, 3200 * (1 + 0.6 * k3), 0.7) * a3
    return B, kick_times

# ----------------------------------------------------------------------------- mix
GAINS = dict(L.GAINS); GAINS.update(sub=0.36, bass=0.40)
SCD = dict(L.SC); SCD.update(sub=0.8)
REV, DLY = L.REV, L.DLY

def mix(B, kick_times):
    sc = {}
    ir = L.make_ir(2.4, 3.0)
    rev_send = np.zeros((2, N)); dly_send = np.zeros((2, N)); dry = np.zeros((2, N))
    stems = {}
    for k, bus in B.items():
        x = bus.x * GAINS[k]
        if SCD.get(k, 0) > 0:
            key = round(SCD[k], 3)
            if key not in sc: sc[key] = L.sidechain(kick_times, SCD[k])
            x = x * sc[key]
        if k in ('bass', 'sub', 'kick'):
            x = np.stack([x.mean(0)] * 2)  # mono low end
        if k == 'sub':
            x = L.filt(x, 110, 0.7, 'lp')
        if k == 'bass':
            x = L.filt(x, 60, 0.7, 'hp')  # leave the deep octave to the clean sub
        if k in ('pad', 'stab'):
            x = L.filt(x, 180, 0.7, 'hp')
        if k in ('lead', 'leadhi', 'harm', 'arp', 'bell', 'spark'):
            x = L.filt(x, 220, 0.7, 'hp')
        if k in ('pad', 'arp', 'stab'):  # gentle mid/side widening of the harmonic bed (mono-safe: mid untouched)
            mid = (x[0] + x[1]) / 2; side = (x[0] - x[1]) / 2 * 1.35
            x = np.stack([mid + side, mid - side])
        stems[k] = x
        dry += x
        rev_send += x * REV.get(k, 0)
        dly_send += x * DLY.get(k, 0)
    dly = L.pingpong(dly_send, 3 * S16, fb=0.42, taps=6, lp=4500)
    rev_send += dly * 0.3
    rev = L.reverb(L.filt(rev_send, 300, 0.7, 'hp'), ir)
    rev *= L.sidechain(kick_times, 0.5)
    out = dry + dly + rev * 0.55
    arc = auto([(0, 0.55), (T(4), 0.62), (T(8) - 0.002, 0.82), (T(8), 0.95), (T(16), 1.0), (T(24), 0.97), (T(40), 0.86),
                (T(43, 12), 0.9), (T(44), 1.04), (T(52), 1.08), (T(60), 0.95), (T(68), 0.97), (T(75), 1.05),
                (T(76), 1.14), (T(92), 1.18), (T(96), 1.15), (DUR, 1.15)])
    return out * arc, stems

# ----------------------------------------------------------------------------- master
TARGET = -10.5
CEIL = -1.8
def master(mixed):
    x = L.filt(mixed, 25, 0.7, 'hp')
    air = L.filt(x, 10000, 0.7, 'hp'); x = x + 0.3 * air
    pres = L.filt(x, 3000, 0.9, 'bp'); x = x + 0.2 * pres
    mud = L.filt(x, 300, 1.2, 'bp'); x = x - 0.12 * mud
    det = np.abs(x).max(0)
    g = L.comp_gain(det, -12.0 + 20 * np.log10(np.abs(x).max() + 1e-9), 1.8, 0.015, 0.18, SR)
    x = x * g
    x = x / np.abs(x).max()
    x = np.tanh(1.15 * x) / np.tanh(1.15)
    meter = pyln.Meter(SR)
    for it in range(8):
        Lx = meter.integrated_loudness(x.T)
        y = L.limit(x * 10 ** ((TARGET - Lx) / 20), CEIL)
        L2 = meter.integrated_loudness(y.T)
        if abs(L2 - TARGET) < 0.05: break
        x = x * 10 ** ((TARGET - L2) / 20)
    fi = int(0.004 * SR); y[:, :fi] *= np.linspace(0, 1, fi)
    fo = int(2.2 * SR); y[:, -fo:] *= np.linspace(1, 0, fo) ** 1.4
    return y

def analysis(y):
    meter = pyln.Meter(SR)
    Lint = meter.integrated_loudness(y.T)
    tp = L.true_peak_db(y)
    mono = y.mean(0); side = (y[0] - y[1]) / 2
    secs = []
    for name, b0, b1 in SECTIONS:
        seg = y[:, int(T(b0) * SR):int(T(b1) * SR)]
        secs.append(dict(section=name, start=round(T(b0), 2), end=round(T(b1), 2), lufs=round(meter.integrated_loudness(seg.T), 2)))
    st = []
    for t0 in np.arange(0, y.shape[1] / SR - 3, 1.0):
        seg = y[:, int(t0 * SR):int((t0 + 3) * SR)]
        st.append(meter.integrated_loudness(seg.T))
    st = np.array([v for v in st if np.isfinite(v)])
    lra = float(np.percentile(st, 95) - np.percentile(st, 10))
    peak = 20 * np.log10(np.abs(y).max())
    clipped = int((np.abs(y) >= 0.9999).sum())
    rms = 20 * np.log10(np.sqrt(np.mean(y ** 2)))
    corr = float(np.corrcoef(y[0], y[1])[0, 1])
    mono_loss = meter.integrated_loudness(np.stack([mono, mono]).T) - Lint
    F = np.abs(np.fft.rfft(mono)) ** 2; fr = np.fft.rfftfreq(len(mono), 1 / SR)
    bands = {f'{lo}-{hi}Hz': round(float(10 * np.log10(F[(fr >= lo) & (fr < hi)].sum() / F.sum())), 1)
             for lo, hi in [(20, 60), (60, 150), (150, 400), (400, 1500), (1500, 5000), (5000, 16000)]}
    return dict(duration_s=round(y.shape[1] / SR, 3), integrated_lufs=round(Lint, 2), true_peak_dbtp=round(tp, 2),
                sample_peak_dbfs=round(peak, 2), clipped_samples=clipped, short_term_lra_lu=round(lra, 2),
                plr_db=round(tp - Lint, 2), rms_dbfs=round(rms, 2), lr_correlation=round(corr, 3),
                side_to_mid_db=round(float(10 * np.log10(np.mean(side ** 2) / np.mean(mono ** 2))), 2),
                mono_fold_loudness_change_lu=round(mono_loss, 2), spectrum_share_db=bands, sections=secs)

if __name__ == '__main__':
    print(f'full version: {TOTAL_BARS} bars, {DUR:.2f} s'); sys.stdout.flush()
    B, kt = render(); print('rendered'); sys.stdout.flush()
    m, stems = mix(B, kt); del B
    y = master(m)
    a = analysis(y)
    print(json.dumps({k: v for k, v in a.items() if k != 'sections'}, indent=1))
    for s in a['sections']: print(f"  {s['section']:18s} {s['start']:7.2f}-{s['end']:7.2f}  {s['lufs']:6.2f} LUFS")
    wav = os.path.join(HERE, 'LOVESTRUCK_FULL_VERSION.wav')
    sf.write(wav, y.T, SR, subtype='PCM_24')
    mp3 = os.path.join(HERE, 'LOVESTRUCK_FULL_VERSION.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '320k', '-ar', '48000',
                    '-id3v2_version', '3', '-metadata', 'title=Lovestruck (Full Version)', '-metadata', 'genre=Melodic House', mp3], check=True)
    with open(os.path.join(HERE, 'ANALYSIS.json'), 'w') as f: json.dump(a, f, indent=1)
    print('done')
