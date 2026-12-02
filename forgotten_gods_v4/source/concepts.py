"""Three genuinely different 4-bar concept sketches for the internal shoot-out.
A  BRONZE BELL HOUSE  128 BPM  F# harmonic minor  tuned bronze-bell hook (3-3-2), aulos answers, 4-on-floor, tresillo 808
B  AULOS MAQSUM       122 BPM  G hijaz           double-reed lead, maqsum darbuka groove, long-glide 808, bells only as accents
C  BRONZE FUNK        130 BPM  B minor           tamborzao broken kick (no 4-on-floor), 16th repeated-note bell riff, snare/clap answer
"""
import sys, numpy as np, soundfile as sf
import eng as E
from build import Song, master

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'


def drums_house(s, bars, open_hats=True):
    for b in bars:
        for st in (0, 4, 8, 12):
            s.K(b, st)
        for st in (4, 12):
            s.put('drums', E.clap(1.0), s.T(b, st), 0.9)
        for st in range(16):
            v = 0.55 if st % 4 == 2 else (0.3 if st % 2 else 0.18)
            if open_hats and st % 4 == 2:
                s.put('drums', E.hat(0.6, True), s.T(b, st), 0.7, 0.25)
            else:
                s.put('drums', E.hat(v), s.T(b, st), 0.8, -0.2)
        for st in (2, 6, 10, 14):
            s.put('perc', E.sistrum(1.0), s.T(b, st), 1.0, 0.4)


def concept_A():
    s = Song(128, 4, tail=1.2, swing=0.53)
    F, D, Ee, Cs = 30, 26, 28, 25
    hook = [
        [(0, 78), (3, 78), (6, 81), (8, 80), (10, 78), (11, 77), (12, 78, 2), (14, 85, 2)],
        [(0, 81), (3, 78), (6, 74, 2)],
        [(0, 80), (3, 80), (6, 83), (8, 81), (10, 80), (11, 78), (12, 80, 2), (14, 88, 2)],
        [(0, 85), (3, 83), (6, 80, 2)],
    ]
    for b, ph in enumerate(hook):
        for n in ph:
            s.bell(b, n[0], n[1], n[2] if len(n) > 2 else 1.6, 1.0 if n[0] in (0, 6, 14) else 0.8)
    ans1 = [(8, 76), (9, 78), (10, 76), (11, 74), (12, 73, 4)]
    ans2 = [(8, 77), (9, 78), (10, 80), (11, 81), (12, 80, 2), (14, 77, 2)]
    for b, ph in ((1, ans1), (3, ans2)):
        for n in ph:
            s.reed(b, n[0], n[1], n[2] if len(n) > 2 else 1, 1.0)
    s.reed_drone = (54, 0.25, np.ones(s.N))
    roots = [F, D, Ee, Cs, F]
    for b in range(4):
        R, Nx = roots[b], roots[b + 1]
        for st, m, d, gl in ((0, R, 3, False), (3, R + 12, 2, False), (6, R, 2, False), (8, R, 2, False),
                             (10, R + 12, 1, False), (11, R, 3, False), (14, Nx, 2, True)):
            s.b808(b, st, m, d, 1.0, gl)
    drums_house(s, range(4))
    for b in range(4):
        for st in (3, 7, 9, 13, 15):
            s.put('perc', E.darbuka('tek' if st in (3, 9, 13) else 'ka', 0.8), s.T(b, st), 1.0, 0.3)
    s.put('fx', E.impact(1.0), 0, 0.8); s.put('fx', E.crash(0.8), 0, 0.7)
    return s


def concept_B():
    s = Song(122, 4, tail=1.2, swing=0.55)
    hookA = [(0, 74, 2), (2, 75), (3, 74), (4, 71, 2), (6, 72), (7, 71), (8, 68, 2), (10, 71), (11, 68), (12, 67, 4)]
    hookB = [(0, 79), (1, 77), (2, 75), (3, 74, 3), (6, 75), (7, 74), (8, 71, 2), (10, 72), (11, 71), (12, 68, 2), (14, 67, 2)]
    for b, ph in enumerate((hookA, hookB, hookA, hookB)):
        for n in ph:
            s.reed(b, n[0], n[1], n[2] if len(n) > 2 else 1, 1.0)
    s.reed_drone = (55, 0.3, np.ones(s.N))
    for b in range(4):
        for st, k in ((0, 'doum'), (2, 'tek'), (6, 'tek'), (8, 'doum'), (12, 'tek'), (5, 'ka'), (9, 'ka'), (11, 'ka'), (14, 'ka'), (15, 'ka')):
            s.put('perc', E.darbuka(k, 1.0), s.T(b, st), 1.0, 0.2 if k == 'tek' else -0.2)
        for st in (0, 6, 8):
            s.K(b, st, 0.9)
        s.put('drums', E.clap(0.9), s.T(b, 12), 0.9)
        for st in range(2, 16, 4):
            s.put('drums', E.hat(0.4), s.T(b, st), 0.8)
        R = 31 if b % 2 == 0 else 32
        s.b808(b, 0, R, 5); s.b808(b, 6, R, 2); s.b808(b, 8, R + 12, 2, 0.9); s.b808(b, 10, R, 4, 1, True); s.b808(b, 14, R + 3, 2, 1, True)
        s.bell(b, 0, 79 if b % 2 == 0 else 80, 4, 0.7, 0.6)
    s.put('fx', E.impact(1.0), 0, 0.8)
    return s


def concept_C():
    s = Song(130, 4, tail=1.2, swing=0.5)
    riff1 = [(0, 83), (2, 83), (4, 86), (7, 85), (9, 83), (11, 81), (14, 78)]
    riff2 = [(0, 83), (2, 83), (4, 86), (7, 88), (9, 86), (11, 85), (13, 83), (14, 81)]
    for b, ph in enumerate((riff1, riff2, riff1, riff2)):
        for st, m in ph:
            s.bell(b, st, m, 1.3, 0.9 + 0.1 * (st % 4 == 0), 1.2, 0.0)
    for b in range(4):
        R = 35 if b < 2 else 31
        for st, m, d, gl in ((0, R, 3, False), (3, R, 3, False), (6, R + 12, 2, False), (8, R, 3, False), (11, R - 2, 2, True), (14, R + 7, 2, True)):
            s.b808(b, st, m, d, 1, gl)
        for st in (0, 3, 6, 10):
            s.K(b, st, 0.95)
        for st in (4, 12):
            s.put('drums', E.snap_snare(1.0), s.T(b, st), 0.9); s.put('drums', E.clap(0.8), s.T(b, st), 0.7)
        s.put('drums', E.clap(0.5), s.T(b, 15), 0.6)
        for st in range(16):
            s.put('perc', E.sistrum(0.9 if st % 2 else 0.5), s.T(b, st), 1.0, 0.3)
    s.put('fx', E.impact(1.0), 0, 0.8)
    return s


if __name__ == '__main__':
    for name, fn in (('A', concept_A), ('B', concept_B), ('C', concept_C)):
        s = fn(); mix = s.render(); y, L = master(mix)
        sf.write(f'{OUT}/concept_{name}.wav', y, E.SR, subtype='PCM_24')
        print(name, f'{len(y)/E.SR:.2f}s', f'{L:.2f} LUFS')
