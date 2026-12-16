"""Three hook candidates for PTSD V3-C (8-9 s sketches). See ../CANDIDATES.md for notation + verdicts.

python3 sketches.py [c1 c2 c3]   -> ../sketches/C?_*.wav (-13 LUFS quick master)
"""
import os, sys
import numpy as np
from dsp import SR
import eng as E
from eng import n
import samples as S

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sketches")
os.makedirs(OUT, exist_ok=True)


def place_kalimba(song, trk, clk, bar, notes, vel=0.8, ring=1.3):
    for nt in notes:
        st, ln, m = nt[:3]
        o = nt[3] if len(nt) > 3 else {}
        y = E.kalimba(m, vel * o.get("v", 1.0), ring=o.get("ring", ring))
        song.add(trk, y, clk.t(bar, st))


def place_flute(song, trk, clk, bar, notes, vel=0.8, seed=1):
    for t0, y in E.flute_phrase(notes, clk, bar, vel, seed=seed):
        song.add(trk, y, t0)


def perc_hit(song, trk, clk, bar, step, name, vel=1.0, rr=None, pan=None):
    k = len(song.events) if rr is None else rr
    song.add(trk, S.perc(name, k + int(step * 7 + bar * 3)) * vel, clk.t(bar, step), pan=pan)


# =====================================================================================================
# C1  "INTERRUPTED LULLABY"  120 BPM, G minor, afro-house shuffle, kalimba + low flute unison
# =====================================================================================================
C1_CHORDS = ["Gm", "Eb", "Cm", "D"]
C1_BASS = {"Gm": ("G1", "D2"), "Eb": ("Eb2", "Bb1"), "Cm": ("C2", "G1"), "D": ("D2", "A1")}
C1_PAD = {"Gm": ["G3", "Bb3", "D4"], "Eb": ["G3", "Bb3", "Eb4"], "Cm": ["G3", "C4", "Eb4"], "D": ["F#3", "A3", "D4"]}
C1_MEL = [
    [(0, 3, n("F5")), (3, 3, n("D5")), (6, 2, n("G5")), (8, 2, n("F5")), (10, 6, n("D5"))],
    [(0, 3, n("Eb5")), (3, 3, n("D5")), (6, 2, n("Bb4")), (8, 4, n("C5"))],
    [(0, 3, n("F5")), (3, 3, n("D5")), (6, 2, n("G5")), (8, 2, n("F5")), (10, 6, n("Eb5"))],
    [(0, 3, n("Eb5")), (3, 3, n("D5")), (6, 2, n("A4")), (12, 4, n("F#4"))],   # beat 3 = the flinch (stop)
]


def groove_afro(song, clk, bar, chord, bassmap, stop=None, full=True, tail_hz=49.0):
    """stop: (step0, step1) silence window inside the bar (the 'flinch')."""
    def ok(s):
        return stop is None or not (stop[0] <= s < stop[1])
    for s in (0, 4, 8, 12):
        if ok(s):
            t = clk.t(bar, s)
            song.add("kick", E.kick(1.0, tail_hz), t); song.kicks.append(t)
    ped, ans = bassmap[chord]
    for s, m, v, d in ((2, ped, 1.0, 1.6), (6, ped, 0.95, 1.0), (7, ped, 0.6, 0.9), (10, ped, 1.0, 1.6),
                       (14, ans, 0.95, 1.6)):
        if ok(s):
            song.add("bass", E.bass(n(m), d * clk.s16, v), clk.t(bar, s))
    for s in (4, 12):
        if ok(s):
            song.add("clap", E.clap(0.8, song.rng), clk.t(bar, s))
    for s in range(16):
        if ok(s):
            v = {0: 0.35, 1: 0.5, 2: 1.0, 3: 0.7}[s % 4]
            song.add("shaker", E.shaker_syn(v, song.rng), clk.t(bar, s))
    if full:
        for s, nm, v in ((3, "conga_mute", 0.6), (6, "conga_open", 0.9), (10, "tumba", 0.8), (11, "conga_mute", 0.5),
                         (14, "conga_open", 1.0), (15, "tumba", 0.7)):
            if ok(s):
                perc_hit(song, "conga", clk, bar, s, nm, v)
        for s in (2, 6, 10, 14):
            if ok(s):
                perc_hit(song, "tamb", clk, bar, s, "tamb", 0.8 if s == 14 else 0.5)


def c1(dur_bars=4):
    clk = E.Clock(120, 0.54)
    song = S_ = E.Song(dur_bars * clk.bar + 1.0)
    for name, kw in [("kick", dict(lvl=-12, duck=0)), ("bass", dict(lvl=-13.5, duck=8)),
                     ("clap", dict(lvl=-22, send=(-14, -10), duck=0)), ("shaker", dict(lvl=-25.5, pan=0.35)),
                     ("conga", dict(lvl=-21, pan=-0.25, send=(None, -14))), ("tamb", dict(lvl=-27, pan=0.45)),
                     ("kalimba", dict(lvl=-15, pan=0.12, send=(-12, None), hp=180)),
                     ("flute", dict(lvl=-17, pan=-0.1, send=(-11, None), hp=200)),
                     ("pad", dict(lvl=-24, send=(-8, None), hp=150))]:
        song.track(name, **kw)
    for b in range(dur_bars):
        ch = C1_CHORDS[b % 4]
        stop = (8, 12) if b % 4 == 3 else None
        groove_afro(song, clk, b, ch, C1_BASS, stop=stop)
        mel = C1_MEL[b % 4]
        place_kalimba(song, "kalimba", clk, b, mel, 0.85)
        place_flute(song, "flute", clk, b, mel, 0.8, seed=b)
        for m in C1_PAD[ch]:
            song.add("pad", E.vibes_bowed(n(m), clk.bar * (0.5 if stop else 1.0) - 0.05, 0.5), clk.t(b, 0))
    return song


# =====================================================================================================
# C2  "TOO TIGHT"  124 BPM straight, C minor/Phrygian, dark disco: harp 3+3+3+3+2+2 ostinato + fiddle song
# =====================================================================================================
C2_CHORDS = ["Cm", "Db", "Cm", "G"]
C2_BASS = {"Cm": ("C2", "Bb1"), "Db": ("Db2", "Ab1"), "G": ("G1", "D2")}
C2_HARP = {"Cm": ["G4", "C5", "G4", "Eb5", "C5", "G4"], "Db": ["Ab4", "Db5", "Ab4", "F5", "Db5", "Ab4"],
           "G": ["G4", "B4", "G4", "D5", "B4", "G4"]}
C2_MEL = [
    [(0, 6, n("G5")), (6, 2, n("Ab5")), (8, 8, n("G5"))],
    [(0, 4, n("F5")), (4, 4, n("Eb5")), (8, 4, n("Db5")), (12, 4, n("C5"))],
    [(0, 6, n("G5")), (6, 2, n("Ab5")), (8, 6, n("Bb5")), (14, 2, n("Ab5"))],
    [(0, 4, n("G5")), (4, 4, n("F5")), (8, 8, n("B4"))],
]


def c2(dur_bars=4):
    clk = E.Clock(124, 0.5)
    song = E.Song(dur_bars * clk.bar + 1.0)
    for name, kw in [("kick", dict(lvl=-12, duck=0)), ("bass", dict(lvl=-13.5, duck=8)),
                     ("clap", dict(lvl=-22, send=(-14, -10), duck=0)), ("shaker", dict(lvl=-25.5, pan=0.35)),
                     ("claves", dict(lvl=-27, pan=-0.4, send=(None, -12))), ("tamb", dict(lvl=-27, pan=0.45)),
                     ("harp", dict(lvl=-17, pan=0.2, send=(-14, None), hp=150)),
                     ("fiddle", dict(lvl=-14.5, pan=-0.12, send=(-10, None)))]:
        song.track(name, **kw)
    fid = []
    for b in range(dur_bars):
        ch = C2_CHORDS[b % 4]
        for s in (0, 4, 8, 12):
            t = clk.t(b, s); song.add("kick", E.kick(1.0, 49.0), t); song.kicks.append(t)
        ped, ans = C2_BASS[ch]
        for s, m, v in ((2, ped, 1.0), (3, ped, 0.7), (6, ped, 1.0), (7, ped, 0.7), (10, ped, 1.0), (11, ped, 0.7),
                        (14, ans, 1.0), (15, ped, 0.7)):
            song.add("bass", E.bass(n(m), 0.9 * clk.s16, v), clk.t(b, s))
        for s in (4, 12):
            song.add("clap", E.clap(0.8, song.rng), clk.t(b, s))
        for s in range(16):
            song.add("shaker", E.shaker_syn({0: 0.35, 1: 0.5, 2: 1.0, 3: 0.6}[s % 4], song.rng), clk.t(b, s))
        for k, s in enumerate((0, 3, 6, 9, 12, 14)):
            song.add("harp", E.harp(n(C2_HARP[ch][k]), 0.9 if k in (0, 3) else 0.7, ring=0.7), clk.t(b, s))
            perc_hit(song, "claves", clk, b, s, "claves", 0.8)
        for s in (2, 10):
            perc_hit(song, "tamb", clk, b, s, "tamb", 0.6)
        for st, ln, m in C2_MEL[b % 4]:
            fid.append(dict(t=clk.t(b, st), dur=clk.t(b, st + ln) - clk.t(b, st) - 0.01, midi=m, vel=0.8,
                            art="legato"))
    y = E.ins.render_fiddle(fid, song.N, seed=3)
    song.add("fiddle", y, 0.0)
    return song


# =====================================================================================================
# C3  "LUB-DUB"  106 BPM, A minor (+D# tritone), 12/8 triplet shuffle over four-on-the-floor,
#     bowed vibraphone + kalimba unison, heartbeat ghost kick before every downbeat
# =====================================================================================================
C3_CHORDS = ["Am", "F", "Dm", "E"]
C3_BASS = {"Am": ("A1", "E2"), "F": ("F1", "C2"), "Dm": ("D2", "A1"), "E": ("E2", "B1")}
C3_MEL = [
    [(0, 4, n("E5")), (4, 2, n("C5")), (6, 2, n("D#5")), (8, 8, n("E5"))],
    [(0, 4, n("A5")), (4, 4, n("G5")), (8, 2, n("F5")), (10, 6, n("E5"))],
    [(0, 4, n("F5")), (4, 2, n("D5")), (6, 2, n("E5")), (8, 8, n("F5"))],
    [(0, 4, n("G#5")), (4, 4, n("F5")), (8, 8, n("E5"))],
]


def c3(dur_bars=4):
    clk = E.Clock(106, 0.64)
    song = E.Song(dur_bars * clk.bar + 1.0)
    for name, kw in [("kick", dict(lvl=-12, duck=0)), ("bass", dict(lvl=-13.5, duck=8)),
                     ("clap", dict(lvl=-22, send=(-12, -10), duck=0)), ("shaker", dict(lvl=-25.5, pan=0.35)),
                     ("frame", dict(lvl=-24, pan=-0.2, send=(None, -12))), ("conga", dict(lvl=-22, pan=0.25)),
                     ("kalimba", dict(lvl=-15, pan=0.12, send=(-12, None), hp=180)),
                     ("vibes", dict(lvl=-16, pan=-0.1, send=(-9, None), hp=150))]:
        song.track(name, **kw)
    for b in range(dur_bars):
        ch = C3_CHORDS[b % 4]
        for s in (0, 4, 8, 12):
            t = clk.t(b, s); song.add("kick", E.kick(1.0, 47.0), t); song.kicks.append(t)
        t = clk.t(b, 15); song.add("kick", E.kick(0.55, 47.0, length=0.25), t)   # lub-dub
        ped, ans = C3_BASS[ch]
        for s, m, v in ((2, ped, 1.0), (6, ped, 1.0), (7, ped, 0.6), (10, ped, 1.0), (14, ans, 1.0)):
            song.add("bass", E.bass(n(m), 1.4 * clk.s16, v), clk.t(b, s))
        for s in (4, 12):
            song.add("clap", E.clap(0.8, song.rng), clk.t(b, s))
        for s in range(16):
            song.add("shaker", E.shaker_syn({0: 0.35, 1: 0.6, 2: 1.0, 3: 0.7}[s % 4], song.rng), clk.t(b, s))
        for s, nm, v in ((3, "frame_mute", 0.7), (7, "frame", 0.6), (11, "frame_mute", 0.7), (13, "frame", 0.5)):
            perc_hit(song, "frame", clk, b, s, nm, v)
        for s, nm, v in ((6, "conga_open", 0.9), (14, "conga_open", 1.0), (15, "tumba", 0.7)):
            perc_hit(song, "conga", clk, b, s, nm, v)
        mel = C3_MEL[b % 4]
        place_kalimba(song, "kalimba", clk, b, mel, 0.85, ring=1.8)
        for st, ln, m in mel:
            d = clk.t(b, st + ln) - clk.t(b, st)
            song.add("vibes", E.vibes_bowed(m, d * 0.95, 0.8, att=0.05), clk.t(b, st))
    return song


if __name__ == "__main__":
    import json
    which = sys.argv[1:] or ["c1", "c2", "c3"]
    names = {"c1": "C1_INTERRUPTED_LULLABY", "c2": "C2_TOO_TIGHT", "c3": "C3_LUB_DUB"}
    for w in which:
        song = globals()[w]()
        mixd = E.mix(song)
        out, info = E.master(mixd, -13.0, fade_out=0.6)
        p = os.path.join(OUT, names[w] + ".wav")
        E.write(p, out)
        print(w, p, info, "TP", round(E.true_peak_db(out), 2))
        if True:
            d = os.path.join("/tmp/claude-0/s/281592273194/scratchpad/Cstems", w)
            os.makedirs(d, exist_ok=True)
            for k, x in song.T.items():
                E.write(os.path.join(d, k + ".wav"), np.clip(x[:song.N] * 0.5, -1, 1))
