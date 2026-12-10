"""
THE POSSESSED NUNS — 1632 · FULL-LENGTH RELEASE ARRANGEMENT (88 bars, ~2:43)

Built entirely from the approved film soundtrack (../score.py): same hook, key (D minor with the Phrygian Eb),
tempo (132 BPM), instruments, drum and bass patterns, organ toccata, lament and twist. This file only adds a
song-length arrangement and one new melodic idea (the "Hymn" B-theme). Film devices that only made sense under
picture are removed: no full stops, no 7/8 stumble, no drums-out bar, no stop-time ending. The kick never drops out.

  bars  1– 8  INTRO          the hook from the first downbeat (harpsichord + bells); kick and bass join at bar 5
  bars  9–16  THEME          full groove, hook x2, mordents
  bars 17–22  LAMENT         the oboe lament against the hook, pizzicato offbeats, galloping 16th bass
  bars 23–24  LIFT           Gm | A–A7 harpsichord sequence, roll, riser, reversed organ
  bars 25–32  DROP 1         the possessed organ toccata (climax 1)
  bars 33–40  HOOK DROP      hook on the organ, toccata on the harpsichord, lament an octave up (climax 2)
  bars 41–48  HYMN (new)     B-theme in the relative major (Bb–F–Gm–A): oboe + harpsichord, recorder 8va on repeat
  bars 49–52  DESCENT        darker harmony (Gm–Eb–Cm–D7), half-time drums, bells carry the hook (kick stays)
  bars 53–56  RISE           the hook in G returns with the kick, roll + riser
  bars 57–64  DROP 2         toccata with the hook on harpsichord above it
  bars 65–72  TWIST          the hook in D major (recorder, dulcimer), 3-3-2 groove into full drums
  bars 73–80  FINAL          hook + toccata + bells, the Hymn as a descant on top (climax 3); climbing cadence
  bars 81–86  CODA           the hook returns on harpsichord + low organ, groove thins
  bars 87–88  CADENCE        Gm | Eb–A7 with the climbing run → final D-minor tutti on bar 89 beat 1, ringing out
"""
import numpy as np
import score as S                      # the approved soundtrack's instruments, hook, figures, drum & bass patterns

NB = 88
S.NBARS = NB
S.BARLEN = [16] * (NB + 1)
S.BARSTART = np.concatenate([[0], np.cumsum(S.BARLEN)])
S.HARM = {}
note, hit, T = S.note, S.hit, S.T
H = ['Dm', 'Bb', 'Eb', 'A']
FILLS = ['', 'wood', 'castanet', 'rattle', '', 'wood', 'toms', 'toms_long']
LAMENT = [(0, 0, 69, 11), (0, 12, 67, 4), (1, 0, 65, 8), (1, 8, 64, 4), (1, 12, 62, 4),
          (2, 0, 67, 11), (2, 12, 65, 4), (3, 0, 64, 8), (3, 8, 61, 8)]
# ---- NEW: the Hymn (B-theme). Hook rhythm DNA (3-3-2), relative-major colour, falls back to the A dominant.
HYMN = {
    0: [(0, 74, 3), (3, 77, 3), (6, 82, 2), (8, 81, 2), (10, 77, 2), (12, 74, 4)],                       # Bb
    1: [(0, 72, 3), (3, 77, 3), (6, 81, 2), (8, 79, 2), (10, 77, 1), (11, 76, 1), (12, 77, 4)],          # F
    2: [(0, 74, 3), (3, 79, 3), (6, 82, 2), (8, 81, 2), (10, 79, 2), (12, 77, 2), (14, 76, 2)],          # Gm
    3: [(0, 76, 3), (3, 73, 3), (6, 76, 2), (8, 79, 2), (10, 77, 1), (11, 76, 1), (12, 73, 2), (14, 69, 2)],  # A
    # answer phrase: climbs instead of falling, lands on D for the return of the hook
    4: [(0, 74, 3), (3, 77, 3), (6, 82, 2), (8, 84, 2), (10, 82, 2), (12, 81, 4)],
    5: [(0, 81, 3), (3, 77, 3), (6, 72, 2), (8, 77, 2), (10, 81, 1), (11, 79, 1), (12, 77, 4)],
    6: [(0, 79, 3), (3, 82, 3), (6, 86, 2), (8, 84, 2), (10, 82, 2), (12, 81, 2), (14, 79, 2)],
    7: [(0, 81, 3), (3, 76, 3), (6, 79, 2), (8, 77, 2), (10, 76, 1), (11, 73, 1), (12, 76, 2), (14, 73, 2)],
}
HYMN_CH = ['Bb', 'F', 'Gm', 'A', 'Bb', 'F', 'Gm', 'A7']
S.CH['F'] = (65, [0, 4, 7])


def harm(b, *ch):
    S.HARM[b] = [(0, ch[0])] if len(ch) == 1 else [(0, ch[0]), (8, ch[1])]


def pad(b, ch, v=0.42, lo=57, hi=69, dur=15.8, s=0):
    for p in S.voicing(ch, lo, hi):
        note('pad', b, s, p, dur, v, jit=0.01)


def lament(b0, octave=0, v=0.6):
    for (bo, s, p, d) in LAMENT:
        if d >= 8:
            note('shawm', b0 + bo, s, p + 12 * octave + (1 if (p + 1) % 12 in (10, 3) else 2), 0.5, v * 0.85, swing=False)
        note('shawm', b0 + bo, s + (0.5 if d >= 8 else 0), p + 12 * octave, d - (0.5 if d >= 8 else 0) - 0.3, v, jit=0.006)


def hymn_line(inst, b0, bar_i, tr=0, vel=0.7, legato=0.9, jit=0.005):
    for s, p, d in HYMN[bar_i]:
        note(inst, b0, s, p + tr, d * legato, vel * S.ACC.get(s, 0.78), jit=jit)


# ------------------------------------------------------------------ sections
def intro(b0):
    for i in range(8): harm(b0 + i, H[i % 4])
    for i in range(8):
        b = b0 + i
        S.play_hook('harp', b, [1, 2, 3, 4][i % 4], vel=0.8 + 0.01 * i, mordent=i >= 4 and i % 2 == 0)
        note('tbell', b, 0, 74 + S.HOOK[[1, 2, 3, 4][i % 4]][0][1], 8, 0.5)
        if i < 4:
            S.drums(b, 'intro', fill='castanet' if i == 3 else '')
            note('pizz', b, 0, S.bass_root(H[i % 4]) + 12, 2, 0.6); note('pizz', b, 8, S.bass_root(H[i % 4]) + 12, 2, 0.45)
            pad(b, H[i % 4], 0.3)
        else:
            S.drums(b, 'A', fill=['', 'wood', '', 'rattle'][i - 4])
            S.bass_pattern(b, 'A', vel=0.82)
            pad(b, H[i % 4], 0.36)
        if i % 4 == 0: hit('cbell', b, 0, 0.7, pitch=50, swing=False)
    hit('rattle', b0 + 3, 10, 0.4, length=0.6)
    hit('revorgan', b0 + 4, 0, 0.6, chord='Dm', beats=2.0, swing=False)
    hit('impact', b0 + 4, 0, 0.6, swing=False)
    hit('riser', b0 + 6, 0, 0.4, length=T(b0 + 8) - T(b0 + 6), swing=False)
    hit('revorgan', b0 + 8, 0, 0.7, chord='Dm', beats=2.0, swing=False)


def hook_groove(b0, n, drum='full', bass='B', lam=False, pizz=False, vel=0.86, climb_last=True):
    for i in range(n): harm(b0 + i, H[i % 4])
    for i in range(n):
        b = b0 + i
        which = '4b' if (climb_last and i == n - 1) else [1, 2, 3, 4][i % 4]
        S.play_hook('harp', b, which, vel=vel, mordent=i % 2 == 0)
        if i % 4 == 0: S.play_hook('harp', b, which, vel=0.38, octave=-1, only_steps=(0, 6, 12))
        S.bass_pattern(b, bass, vel=0.9)
        S.drums(b, drum, fill=FILLS[i % 8])
        note('tbell', b, 0, 74 + S.HOOK[which][0][1], 6, 0.46)
        pad(b, H[i % 4])
        if pizz:
            for s in (2, 6, 10, 14):
                for p in S.voicing(H[i % 4], 62, 74)[:3]:
                    note('pizz', b, s, p, 1, 0.45 if s % 4 == 2 else 0.35, jit=0.006)
        if i % 4 == 0: hit('cbell', b, 0, 0.55, pitch=50 if i % 8 == 0 else 51, swing=False)
    if lam:
        for k in range(0, n - n % 4, 4): lament(b0 + k)


def lift(b0):
    """two bars Gm | A–A7: harpsichord sequence, roll and riser — a lift into the drop without stopping"""
    harm(b0, 'Gm'); harm(b0 + 1, 'A', 'A7')
    for s, p in [(0, 79), (3, 74), (6, 79), (7, 80), (8, 81), (11, 76), (14, 81), (15, 82)]:
        note('harp', b0, s, p, 2, 0.75 + 0.02 * s)
    for s in range(16):
        note('harp', b0 + 1, s, [81, 82, 81, 80][s % 4], 1, 0.55 + 0.028 * s, jit=0.003)
    note('shawm', b0, 0, 67, 7.5, 0.6); note('shawm', b0, 8, 70, 7.5, 0.65); note('shawm', b0 + 1, 0, 69, 15.5, 0.7)
    pad(b0, 'Gm', 0.48, 55, 70); pad(b0 + 1, 'A7', 0.52, 55, 70)
    S.bass_pattern(b0, 'B'); S.bass_pattern(b0 + 1, 'C', vel=0.9)
    S.drums(b0, 'full')
    for s in range(0, 16, 4): hit('kick', b0 + 1, s, 0.95)
    roll(b0 + 1)
    hit('riser', b0, 0, 0.55, length=T(b0 + 2) - T(b0), swing=False)
    hit('revorgan', b0 + 2, 0, 0.8, chord='Dm', beats=3.0, swing=False)
    note('tbell', b0, 0, 79, 8, 0.5); note('tbell', b0 + 1, 0, 81, 8, 0.55)


def roll(b):
    for k, s in enumerate(list(np.arange(0, 8, 2)) + list(np.arange(8, 12, 1)) + list(np.arange(12, 16, 0.5))):
        hit('clap', b, float(s), 0.3 + 0.042 * k, swing=False, small=True)


ORG_FIGS = ['Dm', 'C', 'Bb', 'A', 'DmHi', 'C', 'Bb', 'EbA']
ORG_HARM = [('Dm',), ('C',), ('Bb',), ('A',), ('Dm',), ('C',), ('Bb',), ('Eb', 'A')]
ORG_PED = [50, 48, 46, 45, 50, 48, 46, 51]


def organ_drop(b0, harp_hook=False):
    for i in range(8): harm(b0 + i, *ORG_HARM[i])
    hit('impact', b0, 0, 0.95, swing=False); hit('cbell', b0, 0, 0.7, pitch=50, swing=False)
    for i in range(8):
        b = b0 + i
        S.play_toc('organ', b, ORG_FIGS[i], vel=0.9 if i < 4 else 1.0, rests=(9, 13) if i == 2 else ())
        S.bass_pattern(b, 'C', vel=0.9)
        S.drums(b, 'full+' if i >= 2 else 'full', fill=['', 'castanet', '', 'toms', 'wood', 'castanet', '', 'toms_long'][i])
        for s in (2, 6, 10, 14):
            for p in S.voicing(S.chord_at(b, s), 60, 72)[:3]:
                note('harp', b, s, p, 0.8, 0.5 if s in (6, 14) else 0.42, jit=0.004)
        for s in (0, 4, 8, 12):
            note('pizz', b, s, S.bass_root(S.chord_at(b, s)) + 12, 1, 0.5)
        note('organ_ped', b, 0, ORG_PED[i], 15.5 if i != 7 else 7.5, 0.6)
        if i == 7: note('organ_ped', b, 8, 45, 7.5, 0.6)
        for s in (0, 6):
            p = S.TOC[ORG_FIGS[i]][s]
            note('tbell', b, s, p + 12 if s == 0 else p, 4, 0.36)
        if harp_hook and i in (0, 2, 4, 6):
            S.play_hook('harp', b, [1, 2, 3, 4][i % 4] if i % 4 != 2 else 1, vel=0.6, octave=1, only_steps=(0, 3, 6, 8, 12))
    hit('rattle', b0 + 7, 8, 0.5, length=0.9)
    hit('revorgan', b0 + 8, 0, 0.8, chord='Dm', beats=2.0, swing=False)


def hook_climax(b0, descant=False):
    for i in range(6): harm(b0 + i, H[i % 4])
    harm(b0 + 6, 'Gm'); harm(b0 + 7, 'Eb', 'A')
    hit('impact', b0, 0, 1.0, swing=False)
    figs = ['Dm', 'Bb', 'Eb', 'A']
    for i in range(8):
        b = b0 + i
        if i < 6:
            S.play_hook('organ', b, [1, 2, 3, 4][i % 4], vel=1.0, legato=0.92)
            S.play_hook('harp', b, [1, 2, 3, 4][i % 4], vel=0.6, octave=1, only_steps=(0, 3, 6, 8, 12, 14))
            S.play_toc('harp', b, figs[i % 4], tr=-12, vel=0.62, dur=0.9)
            note('tbell', b, 0, 74 + S.HOOK[[1, 2, 3, 4][i % 4]][0][1] + 12, 6, 0.55)
            note('tbell', b, 8, 74 + S.HOOK[[1, 2, 3, 4][i % 4]][3][1], 4, 0.4)
            hit('cbell', b, 0, 0.6, pitch=S.bass_root(H[i % 4]) + 12, swing=False)
            pad(b, H[i % 4], 0.5)
        S.bass_pattern(b, 'B' if i < 7 else 'C', vel=0.95)
        S.drums(b, 'full+', fill=['castanet', 'wood', 'toms', 'rattle', 'castanet', 'wood', 'wood', 'toms_long'][i])
    if descant:
        # the Hymn returns as a descant on the recorder, an octave up, over the hook (climax 3)
        DESC = {'Dm': [(0, 86, 6), (6, 84, 2), (8, 81, 4), (12, 77, 4)], 'Bb': [(0, 86, 6), (6, 84, 2), (8, 82, 4), (12, 77, 4)],
                'Eb': [(0, 82, 6), (6, 84, 2), (8, 82, 4), (12, 79, 4)], 'A': [(0, 85, 6), (6, 81, 2), (8, 79, 4), (12, 76, 4)]}
        for i in range(4):
            for s, p, d in DESC[H[i]]:
                note('recorder', b0 + i, s, p, d * 0.9, 0.55, jit=0.004)
        lament(b0 + 2, octave=1, v=0.6)
    else:
        lament(b0, octave=1, v=0.62)
    b = b0 + 6
    S.play_hook('organ', b, 1, tr=5, vel=1.0, legato=0.92); S.play_toc('harp', b, 'Gm', tr=-12, vel=0.66)
    note('shawm', b, 0, 79, 7.5, 0.65); note('shawm', b, 8, 82, 7.5, 0.7); pad(b, 'Gm', 0.55, 55, 70)
    b = b0 + 7
    S.play_toc('harp', b, 'EbA', tr=-12, vel=0.7)
    for s, p, d in [(0, 79, 3), (3, 82, 3), (6, 79, 2), (8, 81, 2), (10, 85, 2), (12, 88, 2), (14, 85, 2)]:
        note('organ', b, s, p, d * 0.92, 1.0 * S.ACC.get(s, 0.8)); note('harp', b, s, p + 12 if p < 85 else p, d, 0.55)
    note('shawm', b, 0, 82, 7.5, 0.72); note('shawm', b, 8, 85, 7.5, 0.75)
    pad(b, 'Eb', 0.55, 55, 70, 7.8); pad(b, 'A7', 0.58, 55, 70, 7.8, 8)
    hit('riser', b0 + 6, 0, 0.45, length=T(b0 + 8) - T(b0 + 6), swing=False)
    hit('revorgan', b0 + 8, 0, 0.85, chord='Dm', beats=2.0, swing=False)


def hymn(b0):
    """NEW B-theme: oboe + harpsichord in the relative major, recorder joins an octave up on the answer phrase"""
    for i in range(8): harm(b0 + i, HYMN_CH[i] if HYMN_CH[i] != 'A7' else 'A', *(['A7'] if HYMN_CH[i] == 'A7' else []))
    hit('impact', b0, 0, 0.55, swing=False, soft=True); hit('cbell', b0, 0, 0.6, pitch=46, swing=False)
    for i in range(8):
        b = b0 + i
        hymn_line('shawm', b, i, vel=0.72)
        hymn_line('harp', b, i, tr=-12, vel=0.62, legato=1.0, jit=0.004)
        if i >= 4: hymn_line('recorder', b, i, tr=12, vel=0.5, legato=0.85)
        ch = HYMN_CH[i]
        pad(b, ch, 0.46, 55, 70)
        note('organ_ped', b, 0, S.bass_root(ch if ch != 'A7' else 'A') + 12, 15.5, 0.5)
        S.bass_pattern(b, 'B', vel=0.88)
        S.drums(b, 'full', fill=['', 'castanet', '', 'wood', '', 'castanet', 'toms', 'toms_long'][i])
        for s in (2, 6, 10, 14):
            for p in S.voicing(ch, 62, 74)[:3]:
                note('pizz', b, s, p, 1, 0.42 if s % 4 == 2 else 0.32, jit=0.006)
        note('tbell', b, 0, HYMN[i][0][1] + 12, 6, 0.42)
        if i % 4 == 0: hit('cbell', b, 0, 0.5, pitch=46 if i == 0 else 41, swing=False)
    hit('riser', b0 + 7, 0, 0.35, length=T(b0 + 8) - T(b0 + 7), swing=False)


def descent_rise(b0):
    """4 darker bars (half-time, bells carry the hook, kick stays) + 4 rising bars back into the drop"""
    prog = ['Gm', 'Eb', 'Cm', 'D7']
    for i in range(8): harm(b0 + i, prog[i % 4])
    hit('cbell', b0, 0, 0.75, pitch=43, swing=False); hit('revorgan', b0, 0, 0.6, chord='Gm', beats=2.0, swing=False)
    for i in range(8):
        b = b0 + i; ch = prog[i % 4]
        pad(b, ch, 0.55, 55, 70)
        if i == 0: S.play_hook('harp', b, 1, tr=5, vel=0.82, mordent=True)
        if i == 1: S.play_hook('harp', b, 2, tr=5, vel=0.76)
        if i == 2: S.play_hook('tbell', b, 1, tr=-2, vel=0.72, jit=0.003)
        if i == 3: S.play_hook('harp', b, 4, tr=5, vel=0.86, mordent=True)
        if i >= 4:
            S.play_hook('harp', b, [1, 2, 1, 4][i - 4], tr=5 if i != 6 else -2, vel=0.82 + 0.03 * (i - 4), mordent=i % 2 == 0)
            S.play_hook('organ', b, [1, 2, 1, 4][i - 4], tr=(5 if i != 6 else -2) - 12, vel=0.55, legato=0.9)
        S.bass_pattern(b, 'half' if i < 4 else 'B', vel=0.85)
        S.drums(b, 'half' if i < 4 else ('full' if i < 7 else 'full+'), fill='rattle' if i == 1 else ('toms' if i == 5 else ''))
        if i < 4:
            for s in (4, 12): hit('kick', b, s, 0.62)          # four-on-the-floor kept under the half-time
        note('shawm', b, 0, [62, 63, 63, 66][i % 4], 7.5, 0.55); note('shawm', b, 8, [65, 67, 62, 69][i % 4], 7.5, 0.58)
        if i % 4 == 0: hit('cbell', b, 0, 0.6, pitch=43, swing=False)
    hit('revorgan', b0 + 4, 0, 0.7, chord='Gm', beats=2.0, swing=False)
    hit('riser', b0 + 5, 0, 0.6, length=T(b0 + 8) - T(b0 + 5), swing=False)
    roll(b0 + 7)
    hit('revorgan', b0 + 8, 0, 0.9, chord='Dm', beats=3.0, swing=False)


def twist(b0):
    tw = ['M1', 'M2', 'M3', 'M4']; th = [('D',), ('Bm',), ('G',), ('Bb', 'A')]
    for i in range(8): harm(b0 + i, *th[i % 4])
    hit('impact', b0, 0, 0.6, swing=False, soft=True); hit('cbell', b0, 0, 0.55, pitch=62, swing=False)
    for i in range(8):
        b = b0 + i
        S.play_hook('recorder', b, tw[i % 4], vel=0.75, legato=0.85, jit=0.006)
        S.play_hook('dulcimer', b, tw[i % 4], vel=0.7, octave=-1, jit=0.004)
        if i >= 4: S.play_hook('harp', b, tw[i % 4], vel=0.5, octave=1, only_steps=(0, 3, 6, 8, 12))
        for s in range(0, 16, 2):
            vv = S.voicing(S.chord_at(b, s), 62, 76)
            note('harp', b, s + 1, vv[(s // 2) % len(vv)] + (12 if s % 4 == 2 else 0), 1, 0.38)
        S.bass_pattern(b, 'F', vel=0.9)
        S.drums(b, 'twist' if i < 4 else 'full', fill=['', 'castanet', '', 'wood', '', 'castanet', 'toms', 'toms_long'][i])
        if i < 4:
            for s in (4, 12): hit('clap', b, s, 0.5)
        note('tbell', b, 0, 74 + S.HOOK[tw[i % 4]][0][1] + 12, 6, 0.45)
        for s, ch in S.HARM[b]:
            pad(b, ch, 0.42, 57, 72, (16 - s if len(S.HARM[b]) == 1 else 8) - 0.2, s)
    hit('riser', b0 + 6, 0, 0.5, length=T(b0 + 8) - T(b0 + 6), swing=False)
    hit('revorgan', b0 + 8, 0, 0.9, chord='Dm', beats=2.0, swing=False)


def coda_end(b0):
    """6 bars: the hook returns (harpsichord + low organ), groove thins; 2-bar cadence; final tutti on bar 89"""
    for i in range(6): harm(b0 + i, H[i % 4])
    harm(b0 + 6, 'Gm'); harm(b0 + 7, 'Eb', 'A7')
    hit('impact', b0, 0, 0.8, swing=False)
    for i in range(6):
        b = b0 + i
        S.play_hook('harp', b, [1, 2, 3, 4][i % 4], vel=0.92 - 0.015 * i, mordent=i % 2 == 0)
        S.play_hook('organ', b, [1, 2, 3, 4][i % 4], vel=0.55, octave=-1, legato=0.9)
        note('tbell', b, 0, 74 + S.HOOK[[1, 2, 3, 4][i % 4]][0][1], 6, 0.45)
        pad(b, H[i % 4], 0.42)
        S.bass_pattern(b, 'B' if i < 4 else 'A', vel=0.9 - 0.03 * i)
        S.drums(b, 'full' if i < 4 else 'A', fill=['', 'wood', '', 'rattle', '', 'wood'][i])
        if i % 4 == 0: hit('cbell', b, 0, 0.6, pitch=50, swing=False)
    lament(b0, octave=0, v=0.5)
    # cadence: Gm with the hook in G, then Eb | A7 with the climbing run, full drums and a roll
    b = b0 + 6
    S.play_hook('harp', b, 1, tr=5, vel=0.9, mordent=True); S.play_hook('organ', b, 1, tr=5, vel=0.8, legato=0.9)
    pad(b, 'Gm', 0.55, 55, 70); S.bass_pattern(b, 'B'); S.drums(b, 'full+', fill='wood')
    note('shawm', b, 0, 79, 7.5, 0.6); note('shawm', b, 8, 82, 7.5, 0.65)
    b = b0 + 7
    for s, p, d in [(0, 79, 3), (3, 82, 3), (6, 79, 2), (8, 81, 2), (10, 85, 2), (12, 88, 2), (14, 85, 2)]:
        note('organ', b, s, p, d * 0.92, 0.95 * S.ACC.get(s, 0.8)); note('harp', b, s, p, d, 0.6)
    pad(b, 'Eb', 0.55, 55, 70, 7.8); pad(b, 'A7', 0.6, 55, 70, 7.8, 8)
    S.bass_pattern(b, 'C'); S.drums(b, 'full+'); roll(b)
    note('shawm', b, 0, 82, 7.5, 0.7); note('shawm', b, 8, 85, 7.5, 0.75)
    hit('riser', b0 + 6, 0, 0.45, length=T(b0 + 8) - T(b0 + 6), swing=False)
    hit('revorgan', b0 + 8, 0, 0.9, chord='Dm', beats=2.0, swing=False)
    # FINAL: D-minor tutti on the downbeat after the cadence; bells and organ ring out
    e = b0 + 8
    harm(e, 'Dm')
    hit('impact', e, 0, 0.95, swing=False); hit('kick', e, 0, 1.0); hit('clap', e, 0, 0.7)
    hit('cbell', e, 0, 0.85, pitch=50, swing=False); hit('cbell', e, 0.02, 0.55, pitch=62, swing=False)
    for p in (62, 65, 69, 74): note('organ', e, 0, p, 18, 0.8, jit=0)
    note('organ_ped', e, 0, 38, 18, 0.7, jit=0)
    for k, p in enumerate((50, 57, 62, 65, 69, 74, 81)): note('harp', e, k * 0.12, p, 10, 0.78, jit=0, swing=False)
    note('tbell', e, 0, 74, 12, 0.6); note('tbell', e, 0, 86, 12, 0.4)
    note('bass', e, 0, 38, 10, 0.95, jit=0)
    for p in (62, 65, 69, 74): note('pad', e, 0, p, 16, 0.5)
    note('shawm', e, 0, 74, 10, 0.6); note('recorder', e, 0, 81, 10, 0.45)


def compose_ext():
    S.N.clear(); S.HITS.clear(); S.HARM.clear()
    intro(0)                                                              # 1–8
    hook_groove(8, 8, drum='full', bass='A')                              # 9–16   theme
    hook_groove(16, 6, drum='full', bass='B', lam=True, pizz=True, climb_last=False)   # 17–22 lament
    lift(22)                                                              # 23–24
    organ_drop(24)                                                        # 25–32  DROP 1
    hook_climax(32)                                                       # 33–40  HOOK DROP
    hymn(40)                                                              # 41–48  HYMN (new)
    descent_rise(48)                                                      # 49–56  descent + rise
    organ_drop(56, harp_hook=True)                                        # 57–64  DROP 2
    twist(64)                                                             # 65–72  TWIST
    hook_climax(72, descant=True)                                         # 73–80  FINAL
    coda_end(80)                                                          # 81–88 + final hit
    return S.N, S.HITS


S.compose = compose_ext
S.END_TIME = S.T(88) + 6.0
# macro-dynamics (bar, dB) applied before mastering: energy stays high; the climaxes sit on top
ARC = [(0, -4.0), (3.9, -3.4), (4, -2.6), (7.9, -2.0), (8, -1.8), (15.9, -1.4), (16, -1.3), (21.9, -0.9), (22, -0.6), (23.9, 0.6),
       (24, 0.6), (31.9, 0.9), (32, 1.5), (39.9, 1.8), (40, -1.4), (47.9, -0.6), (48, -3.0), (51.9, -2.6), (52, -2.0),
       (55.9, 0.0), (56, 0.9), (63.9, 1.2), (64, -1.0), (71.9, -0.2), (72, 2.0), (79.9, 2.4), (80, -0.4), (85.9, -0.8),
       (86, 0.6), (87.9, 1.6), (88, 1.8), (88.6, 1.2)]
