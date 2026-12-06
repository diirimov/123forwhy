"""FORGOTTEN GODS v4 — 15-second hook preview ("BRONZE BELLS").
128 BPM, F# harmonic minor, i-VI-VII-V (F#m D E C#). 8 bars = 15.0 s.
bars 0-3  HOOK: bronze bells call on a 3-3-2 rhythm, aulos answers, 808 bounces the tresillo, four-on-the-floor kick
          bar 3 end: stop-time, darbuka roll into
bars 4-7  HOOK x2: bells + glass octave, the 808 answers the bells (call & response bells <-> bass), darbuka groove,
          bar 7: tag (C#6 D6 C#6 B5 G#5) and a unison button on F# with a bronze crash, ring-out.
"""
import sys, json, numpy as np, soundfile as sf, pyloudnorm as pyln
import eng as E
from build import Song, master

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
s = Song(128, 8, tail=0.0, swing=0.53)
s.N = int(15.0 * E.SR); s.dur = 15.0
s.bus = {k: np.zeros((s.N, 2)) for k in s.bus}
F, D, Ee, Cs = 30, 38, 40, 37
ROOTS = [F, D, Ee, Cs, F, D, Ee, Cs, F]

CALL = [
    [(0, 78), (3, 78), (6, 81), (8, 80), (10, 78), (11, 77), (12, 78, 2), (14, 85, 2)],   # F#m: "da . . da . . DA . | turn . . land ping"
    [(0, 81), (3, 78), (6, 74, 2)],                                                          # D : falls back, leaves room for the answer
    [(0, 80), (3, 80), (6, 83), (8, 81), (10, 80), (11, 78), (12, 80, 2), (14, 88, 2)],    # E : same shape a step higher (sequence)
    [(0, 85), (3, 83), (6, 80, 2)],                                                          # C#: falls, answer rises
]
ANS1 = [(8, 76), (9, 78), (10, 76), (11, 74), (12, 73, 4)]                  # aulos: down-turn, question
ANS2 = [(8, 77), (9, 78), (10, 80), (11, 81), (12, 80, 2), (14, 77, 2)]     # aulos: climbs to the leading tone E#
TAG = [(0, 85), (2, 86), (3, 85), (4, 83), (6, 80, 2)]                        # bar 7 tag before the button


def bells(bar, phrase, glass=0.0, v=1.0):
    for n in phrase:
        st, m = n[0], n[1]; d = n[2] if len(n) > 2 else 1.6
        acc = 1.0 if st in (0, 6, 14) else 0.82
        s.bell(bar, st, m, d, acc * v, 1.0, 0.08)
        if glass:
            s.bell(bar, st, m + 12, d * 0.8, acc * glass, 0.5, -0.35, 0.7)


def bass_bar(b, nxt, style=0):
    R = ROOTS[b]
    if style == 0:      # tresillo bounce
        pat = ((0, R, 3, False), (3, R + 12, 2, False), (6, R, 2, False), (8, R, 2, False), (10, R + 12, 1, False), (11, R, 3, False), (14, nxt, 2, True))
    else:               # answer bar: the 808 sings the aulos answer shape two octaves down
        pat = ((0, R, 3, False), (3, R + 12, 2, False), (6, R, 2, False), (8, R + 14, 1, False), (9, R + 16, 1, True), (10, R + 14, 1, True),
               (11, R + 12, 1, True), (12, R + 11, 2, True), (14, nxt, 2, True))
    for st, m, d, gl in pat:
        s.b808(b, st, m, d, 1.0, gl)


def drums_bar(b, full=False, stop_from=None):
    for st in (0, 4, 8, 12):
        if stop_from is not None and st >= stop_from:
            continue
        s.K(b, st, 1.0)
    for st in (4, 12):
        if stop_from is not None and st >= stop_from:
            continue
        s.put('drums', E.clap(1.0), s.T(b, st), 0.85)
    for st in range(16):
        if stop_from is not None and st >= stop_from:
            continue
        if st % 4 == 2:
            s.put('drums', E.hat(0.55, True), s.T(b, st), 0.6, 0.25)
        else:
            s.put('drums', E.hat(0.35 if st % 2 else 0.2), s.T(b, st), 0.7, -0.2)
    for st in (2, 6, 10, 14):
        if stop_from is None or st < stop_from:
            s.put('perc', E.sistrum(1.0), s.T(b, st), 1.0, 0.45)
    if full:
        for st, k in ((0, 'doum'), (3, 'tek'), (6, 'doum'), (7, 'ka'), (9, 'tek'), (11, 'ka'), (13, 'tek'), (15, 'ka')):
            s.put('perc', E.darbuka(k, 0.9), s.T(b, st), 1.0, -0.3 if k == 'doum' else 0.3)
    else:
        for st in (3, 9, 13):
            s.put('perc', E.darbuka('tek', 0.6), s.T(b, st), 1.0, 0.3)


# ---------------- bars 0-3
s.put('fx', E.impact(1.0), 0.0, 0.7); s.put('fx', E.crash(0.9, 2.6), 0.0, 0.6)
for b in range(4):
    bells(b, CALL[b])
    bass_bar(b, ROOTS[b + 1])
    drums_bar(b, stop_from=12 if b == 3 else None)
for n in ANS1:
    s.reed(1, n[0], n[1], n[2] if len(n) > 2 else 1, 1.0)
for n in ANS2:
    s.reed(3, n[0], n[1], n[2] if len(n) > 2 else 1, 1.0)
# stop-time + darbuka roll
for k in range(8):
    s.put('perc', E.darbuka('tek' if k % 2 == 0 else 'ka', 0.4 + 0.08 * k), s.T(3, 12 + k * 0.5), 1.0, 0.3 * (-1) ** k)
s.put('fx', E.reverse_swell(0.47, 900), s.T(4, 0) - 0.47, 0.7)

# ---------------- bars 4-7
for b in range(4, 8):
    if b < 7:
        bells(b, CALL[b - 4], glass=0.35)
    bass_bar(b, ROOTS[b + 1], style=1 if b in (5,) else 0)
    drums_bar(b, full=True, stop_from=8 if b == 7 else None)
s.put('fx', E.crash(0.8, 2.2), s.T(4, 0), 0.55)
for n in ANS1:
    s.reed(5, n[0], n[1], n[2] if len(n) > 2 else 1, 0.9)
for n in ANS2[:4]:
    s.reed(6, 8 + (n[0] - 8), n[1], 1, 0.75)            # aulos shadows the bells' turn in bar 6
bells(7, TAG, glass=0.45)
for n in TAG:
    s.reed(7, n[0], n[1] - 12, n[2] if len(n) > 2 else 1, 0.8)
# button: unison F# hit on bar 7 step 8
tb = s.T(7, 8)
for m, v in ((78, 1.0), (85, 0.7), (90, 0.5), (66, 0.6)):
    s.put('bell', E.bell(E.mtof(m), 1.6, v, 1.1, 1.6), tb, 1.0, 0.1)
s.reed(7, 8, 78, 9, 1.0)
s.b808(7, 8, 30, 8, 1.0)
s.K(7, 8, 1.0); s.put('drums', E.clap(1.0), tb, 0.8)
s.put('fx', E.crash(1.0, 2.0), tb, 0.7); s.put('fx', E.impact(0.9), tb, 0.6)
# quiet dark temple drone underneath (F# + C#), mystery without becoming the lead
s.put('pad', E.temple_drone([42, 49], s.N, 1.0), 0, 1.0)

mix = s.render(targets=dict(kick=-13.0, bass=-14.0, bell=-13.5, reed=-16.5, drums=-19.0, perc=-21.0, fx=-21.0, pad=-27.0))
y, L = master(mix, target_lufs=-10.5)
# fade the last 60 ms so the preview ends clean
n = int(0.06 * E.SR); y[-n:] *= np.linspace(1, 0, n)[:, None]
sf.write(f'{OUT}/FORGOTTEN_GODS_V4_PREVIEW.wav', y, E.SR, subtype='PCM_24')
meter = pyln.Meter(E.SR)
rep = {k: round(meter.integrated_loudness(v), 1) for k, v in s.stems.items() if np.abs(v).max() > 1e-4}
print(f'{len(y)/E.SR:.2f}s  {L:.2f} LUFS  stems(pre-fader): {rep}')
json.dump({'bpm': 128, 'bar_s': s.bar, 'button_t': tb, 'kicks': s.kicks}, open(f'{OUT}/preview_marks.json', 'w'))
