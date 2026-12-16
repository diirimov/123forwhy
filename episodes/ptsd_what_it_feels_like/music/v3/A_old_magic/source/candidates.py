"""Three hook candidates for direction A ("THE OLD MAGIC"), rendered as ~8 s sketches.

    python3 candidates.py 1 2 3      -> ../sketches/A_cand{n}_*.wav (mastered to -13 LUFS for fair comparison)
Each sketch = 4 bars: hook call/answer x2 over the full groove, then a final hit on bar 5 beat 1.
See ../CANDIDATES.md for the notation and verdicts.
"""
import os
import sys
import numpy as np
import band as B
from band import mel, nm

HERE = os.path.dirname(os.path.abspath(__file__))
SK = os.path.join(HERE, "..", "sketches")


# ------------------------------------------------------------------ shared groove pieces
def four_floor(s, bars, skip=()):
    for b in bars:
        for q in range(4):
            if (b, q) in skip:
                continue
            s.kick(b * 16 + q * 4, 1.0 if q in (0, 2) else 0.94)


def bounce_bass(s, bar, R, A, pattern):
    """pattern: [(pos, len16, 'R'|'A', vel, pop)]"""
    s.bass([(bar * 16 + p, l, R if w == "R" else A, v, pop) for p, l, w, v, pop in pattern])


def shaker16(s, bars, vel=0.5, pan=-0.45):
    for b in bars:
        for p in range(16):
            acc = p % 4 == 2
            lay = "down" if p % 2 == 0 else "up"
            v = vel * (1.0 if acc else (0.55 if p % 2 == 0 else 0.42)) * s.rng.uniform(0.9, 1.08)
            s.kit(b * 16 + p, "shaker", lay, v, pan)


# ================================================================== CANDIDATE 1: THE SKIPPED BEAT
def cand1(s):
    """G minor (harmonic minor + Phrygian Ab), 136 BPM. Recorder + fiddle unison, dulcimer answers,
    riq + frame drum + conga, G/D drone. The hook is three 'lub-DUB' Scotch snaps whose leap
    grows (5th, minor 6th, octave) - a heart racing - then a 3+3+2 fall through the b2 (Ab)."""
    A = [(0, 1, "G4"), (1, 3, "D5"), (4, 1, "G4"), (5, 3, "Eb5"), (8, 1, "Bb4"), (9, 5, "G5")]
    Bm = [(0, 3, "Ab5"), (3, 3, "G5"), (6, 2, "Eb5"), (8, 4, "F#5"), (12, 2, "D5")]
    Dm = [(0, 3, "Ab5"), (3, 3, "G5"), (6, 2, "Eb5"), (8, 2, "D5"), (10, 2, "F#4"), (12, 4, "G4")]
    lead = mel(0, A) + mel(1, Bm) + mel(2, A) + mel(3, Dm)
    for nt in lead:
        if nt["l"] == 1:
            nt["v"] = 0.8
    s.recorder(lead, vel=1.0, pan=-0.06)
    s.fiddle(lead, vel=0.8, pan=0.12)
    # dulcimer answers in the gaps (call & response) + final chord
    ans = mel(0, [(14, 1, "D5"), (15, 1, "G4")]) + mel(1, [(14, 1, "A4"), (15, 1, "D5")]) + \
        mel(2, [(14, 1, "D5"), (15, 1, "G4")])
    s.dulcimer(ans + mel(4, [(0, 4, "G4"), (0, 4, "D5"), (0, 4, "G5")]), vel=0.7, pan=0.3)
    s.drone(0, 4 * 16 + 4, [nm("G2"), nm("D3")], [1.0, 0.7])
    # harmony: Gm | Eb D | Gm | Eb D
    ch = [("G1", "D2"), ("Eb2", "Bb1"), ("G1", "D2"), ("Eb2", "Bb1")]
    pat = [(2, 1.5, "R", 1.0, False), (6, 1.5, "R", 0.9, False), (7, 0.8, "A", 0.55, True),
           (10, 1.5, "R", 1.0, False), (14, 1.5, "R", 0.9, False), (15, 0.8, "A", 0.55, True)]
    for b, (r, a) in enumerate(ch):
        R, Aa = nm(r), nm(a)
        if b in (1, 3):   # Eb first half, D second half
            bounce_bass(s, b, R, Aa, pat[:3])
            bounce_bass(s, b, nm("D2"), nm("A1"), pat[3:])
        else:
            bounce_bass(s, b, R, Aa, pat)
    s.bass([(64, 6, nm("G1"), 1.0, False)])
    four_floor(s, range(4))
    s.kick(64, 1.0)
    s.boom(64, 0.8)
    for b in range(4):
        for p in (4, 12):
            s.clap(b * 16 + p, 0.85)
            s.frame(b * 16 + p, 0.6, pitch=110)
        for p in (2, 6, 10, 14):
            s.riq(b * 16 + p, 0.8, long=(p == 14 and b % 2 == 1))
        for p in (3, 7, 11, 15):
            s.riq(b * 16 + p, 0.3)
        for p, lay, v in ((0, "mute", 0.4), (6, "open", 0.7), (7, "open", 0.5), (10, "mute", 0.35),
                          (14, "open", 0.75), (15, "tumba", 0.6)):
            s.kit(b * 16 + p, "conga", lay, v, 0.4)
    shaker16(s, range(4), 0.42)
    return dict(lead_rec=1.0)


# ================================================================== CANDIDATE 2: BONE FLUTE BOUNCE
def cand2(s):
    """C minor with the Phrygian bII (Db major), 138 BPM, Kuru shuffle. Recorder ('bamboo flute') + balafon
    unison; rubber bounce bass with pops; congas, cajon, log drum. A sighing held phrase that
    climbs a step on the bII chord, then a repeated-note 'pulse' line and an unresolved B natural."""
    A = [(0, 3, "G5", {"scoop": 0.6}), (3, 1, "Ab5"), (4, 4, "G5"), (8, 2, "Eb5"), (10, 2, "F5"), (12, 4, "G5")]
    Bm = [(0, 3, "Ab5", {"scoop": 0.6}), (3, 1, "Bb5"), (4, 4, "Ab5"), (8, 2, "F5"), (10, 2, "Db5"),
          (12, 4, "C5", {"fall": 0.5})]
    C = [(2, 1, "C5"), (3, 1, "C5"), (4, 2, "C5"), (6, 2, "Eb5"), (8, 4, "G5"), (12, 2, "F5"), (14, 2, "Eb5")]
    Dm = [(0, 3, "F5"), (3, 3, "Eb5"), (6, 2, "D5"), (8, 4, "B4", {"fall": 0.3})]
    lead = mel(0, A) + mel(1, Bm) + mel(2, C) + mel(3, Dm)
    s.recorder(lead, vel=1.0, pan=-0.05)
    s.balafon(lead, vel=0.85, pan=0.18)
    s.balafon(mel(4, [(0, 4, "C5"), (0, 4, "G5")]), vel=0.9)
    ch = [("C2", "G1"), ("Db2", "Ab1"), ("C2", "G1"), ("G1", "D2")]
    pat = [(2, 1.2, "R", 1.0, False), (3, 0.7, "R", 0.45, False), (6, 1.5, "R", 0.92, False),
           (10, 1.2, "R", 1.0, False), (11, 0.8, "A", 0.6, True), (14, 1.5, "R", 0.9, False)]
    for b, (r, a) in enumerate(ch):
        bounce_bass(s, b, nm(r), nm(a), pat)
    s.bass([(64, 6, nm("C2"), 1.0, False)])
    four_floor(s, range(4))
    s.kick(64, 1.0)
    s.boom(64, 0.8)
    for b in range(4):
        for p in (4, 12):
            s.clap(b * 16 + p, 0.8)
            s.kit(b * 16 + p, "cajon", "slap", 0.5, -0.1)
        for p, lay, v in ((0, "mute", 0.4), (3, "mute", 0.3), (4, "q_open", 0.5), (6, "open", 0.75),
                          (7, "open", 0.55), (10, "mute", 0.4), (11, "q_mute", 0.35), (14, "open", 0.8),
                          (15, "tumba", 0.65)):
            s.kit(b * 16 + p, "conga", lay, v, 0.35)
        for p in (3, 9, 13):
            s.kit(b * 16 + p, "slit", "hi" if p != 9 else "lo", 0.35, -0.35)
    shaker16(s, range(4), 0.5)
    return {}


# ================================================================== CANDIDATE 3: THE GRINNING FIDDLE
def cand3(s):
    """F minor (Phrygian Gb + harmonic E), 134 BPM. Fiddle lead doubled by hammered dulcimer, pizz
    'pah' chords on the offbeats, oom-pah bass, tabor backbeat, riq. Hook: a stuttering repeated C
    (ta-ta . ta-ta) with the b2 Db, then the F-E 'grin' leap."""
    A = [(0, 1, "C5"), (1, 1, "C5"), (3, 1, "C5"), (4, 1, "C5"), (6, 2, "Db5"), (8, 4, "C5", {"acc": 1}),
         (12, 1, "F5"), (13, 3, "E5", {"acc": 1})]
    Bm = [(0, 2, "Ab5"), (2, 2, "G5"), (4, 2, "F5"), (6, 2, "E5"), (8, 6, "F5")]
    Dm = [(0, 2, "Gb5"), (2, 2, "F5"), (4, 2, "Eb5"), (6, 2, "Db5"), (8, 2, "C5"), (10, 2, "E4"), (12, 4, "F4")]
    lead = mel(0, A) + mel(1, Bm) + mel(2, A) + mel(3, Dm)
    s.fiddle(lead, vel=0.9, pan=-0.05)
    s.dulcimer(lead, vel=0.6, pan=0.3)
    s.recorder([dict(nt, v=0.6) for nt in lead if nt["l"] >= 2], vel=0.7, pan=0.2, octave=-1)
    tri = {"Fm": ["F3", "Ab3", "C4"], "Db": ["F3", "Ab3", "Db4"], "C": ["E3", "G3", "C4"],
           "Gb": ["Gb3", "Bb3", "Db4"]}
    plan = [("Fm", "Fm"), ("Db", "C"), ("Fm", "Fm"), ("Gb", "C")]
    root = {"Fm": ("F1", "C2"), "Db": ("Db2", "Ab1"), "C": ("C2", "G1"), "Gb": ("Gb1", "Db2")}
    pz = []
    for b, (c1, c2) in enumerate(plan):
        for p in (2, 6, 10, 14):
            c = c1 if p < 8 else c2
            pz.append((b * 16 + p, [nm(x) for x in tri[c]], 1.0))
            r, a = root[c]
            s.bass([(b * 16 + p, 1.4, nm(r) if p in (2, 10) or c1 != c2 else nm(r), 1.0, False)])
        r, a = root[c2]
        s.bass([(b * 16 + 15, 0.8, nm(a), 0.55, True)])
    pz.append((64, [nm("F3"), nm("C4"), nm("F4")], 1.2))
    s.pizz(pz, vel=0.55)
    s.fiddle(mel(4, [(0, 6, "F4", {"fart": "accent"}), (0, 6, "C5", {"fart": "accent"})]), vel=0.8,
             name="fiddle2", seed=9, pan=0.3)
    s.bass([(64, 6, nm("F1"), 1.0, False)])
    four_floor(s, range(4))
    s.kick(64, 1.0)
    s.boom(64, 0.8)
    for b in range(4):
        for p in (4, 12):
            s.clap(b * 16 + p, 0.8)
            s.tabor(b * 16 + p, 0.6)
        for p in (2, 6, 10, 14):
            s.riq(b * 16 + p, 0.75)
        for p in (11, 15):
            s.kit(b * 16 + p, "darbuka", "d2", 0.35, 0.3)
    for k, p in enumerate((12, 13, 14, 15)):
        s.kit(3 * 16 + p, "darbuka", "d1", 0.35 + 0.12 * k, 0.25)
    shaker16(s, range(4), 0.38)
    return {}


cand3.levels = {"fiddle": -14.5, "recorder": -22.0, "dulcimer": -19.0}

CANDS = {1: (cand1, 136.0, 0.54, 49.0, "skipped_beat"), 2: (cand2, 138.0, 0.545, 49.0, "bone_flute"),
         3: (cand3, 134.0, 0.52, 43.65, "grinning_fiddle")}

LEVELS = {"kick": -12.0, "bass": -13.0, "recorder": -14.5, "fiddle": -18.0, "dulcimer": -21.0, "balafon": -17.5,
          "pizz": -22.0, "drone": -27.0, "clap": -21.0, "frame": -25.0, "riq": -21.0, "conga": -23.0,
          "cajon": -25.0, "slit": -26.0, "shaker": -25.0, "tabor": -25.0, "darbuka": -26.0}
GAINS = {"boom": -9.0, "fiddle2": -12.0}
SENDS = {"recorder": (-12, -20), "fiddle": (-13, -20), "fiddle2": (-12, None), "dulcimer": (-12, -20),
         "balafon": (-14, -18), "pizz": (-14, None), "drone": (-10, None), "clap": (-15, -12),
         "frame": (None, -14), "riq": (None, -18), "conga": (None, -16), "tabor": (-16, -12),
         "slit": (-14, None), "darbuka": (None, -16), "cajon": (None, -16)}


def render(k):
    fn, bpm, sw, khz, tag = CANDS[k]
    beat = 60 / bpm
    dur = 4 * 4 * beat + 1.0
    s = B.Song(bpm, sw, dur, seed=100 + k, kick_hz=khz)
    fn(s)
    mix = B.mixdown(s, GAINS, SENDS, levels=dict(LEVELS, **getattr(fn, 'levels', {})))
    out, info = B.master(mix, -13.0)
    path = os.path.join(SK, f"A_cand{k}_{tag}.wav")
    B.write(path, out)
    print(k, tag, info, path)
    print("   stems LUFS (pre-master):", dict(sorted(s.stem_lufs.items(), key=lambda kv: -(kv[1] or -99))))


if __name__ == "__main__":
    for a in sys.argv[1:]:
        render(int(a))
