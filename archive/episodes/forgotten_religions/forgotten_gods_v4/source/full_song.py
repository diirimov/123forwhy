"""FORGOTTEN GODS v4 — full-length film version, assembled ONLY from the approved 15-second preview.
Same instruments, melody, bassline, tempo, patterns and fader levels as preview.py. The preview's two halves are the
building blocks:  A = preview bars 0-3 (light groove),  B = preview bars 4-7 (full groove).
Blocks that do not end the song finish with the preview's own bar-3 ending (call + rising aulos answer + stop-time
darbuka roll + reverse swell); the last block ends with the preview's tag and unison button.

  bars  0-3   A  (impact at 0)           opening hook + start of Cybele
  bars  4-7   B  ->roll                  Cybele procession
  bars  8-11  B  ->roll                  Cybele dance / Day of Blood
  bars 12-15  A  ->roll                  Mithras: night street, the door, the descent
  bars 16-19  B  ->roll                  Mithras: the meal, the grades, the bull
  bars 20-23  A  ->roll                  Mani: the teacher, light vs darkness
  bars 24-27  B  ->roll                  Mani: light in the world, the spread
  bars 28-31  B  ->tag + button          ending
"""
import sys, os, json, runpy, tempfile, io, contextlib, numpy as np, soundfile as sf, pyloudnorm as pyln
import eng as E
from build import Song, master

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..')

# fader levels exactly as approved in the preview
_tmp = tempfile.mkdtemp()
_argv = sys.argv; sys.argv = ['preview.py', _tmp]
with contextlib.redirect_stdout(io.StringIO()):
    PV = runpy.run_path(os.path.join(HERE, 'preview.py'))
sys.argv = _argv
LEVELS = dict(PV['s'].levels)
CALL, ANS1, ANS2, TAG = PV['CALL'], PV['ANS1'], PV['ANS2'], PV['TAG']

NB = 32
E.seed(2026)
s = Song(128, NB, tail=1.55, swing=0.53)
F, D, Ee, Cs = 30, 38, 40, 37
ROOTS = [F, D, Ee, Cs] * (NB // 4) + [F]
EV = {k: [] for k in ('bell', 'reed', 'bass', 'kick', 'clap', 'hat', 'ohat', 'sistrum', 'doum', 'tek', 'ka', 'roll', 'crash', 'impact',
                      'stop', 'swell', 'glass', 'tag', 'button')}


def ev(name, t, **kw):
    d = {'t': round(float(t), 5)}; d.update(kw); EV[name].append(d)


def bells(bar, phrase, glass=0.0, v=1.0):
    for n in phrase:
        st, m = n[0], n[1]; d = n[2] if len(n) > 2 else 1.6
        acc = 1.0 if st in (0, 6, 14) else 0.82
        s.bell(bar, st, m, d, acc * v, 1.0, 0.08)
        ev('bell', s.T(bar, st), m=m, acc=acc, d=round(d * s.s16, 4), step=st)
        if glass:
            s.bell(bar, st, m + 12, d * 0.8, acc * glass, 0.5, -0.35, 0.7)
            ev('glass', s.T(bar, st), m=m + 12)


def reed(bar, step, m, d16=1, v=1.0):
    s.reed(bar, step, m, d16, v); ev('reed', s.T(bar, step), m=m, d=round(d16 * s.s16, 4), v=v)


def bass_bar(b, nxt, style=0):
    R = ROOTS[b]
    if style == 0:
        pat = ((0, R, 3, False), (3, R + 12, 2, False), (6, R, 2, False), (8, R, 2, False), (10, R + 12, 1, False), (11, R, 3, False), (14, nxt, 2, True))
    else:
        pat = ((0, R, 3, False), (3, R + 12, 2, False), (6, R, 2, False), (8, R + 14, 1, False), (9, R + 16, 1, True), (10, R + 14, 1, True),
               (11, R + 12, 1, True), (12, R + 11, 2, True), (14, nxt, 2, True))
    for st, m, d, gl in pat:
        s.b808(b, st, m, d, 1.0, gl); ev('bass', s.T(b, st), m=m, glide=gl)


def drums_bar(b, full=False, stop_from=None):
    ok = lambda st: stop_from is None or st < stop_from
    for st in (0, 4, 8, 12):
        if ok(st):
            s.K(b, st, 1.0); ev('kick', s.T(b, st))
    for st in (4, 12):
        if ok(st):
            s.put('drums', E.clap(1.0), s.T(b, st), 0.85); ev('clap', s.T(b, st))
    for st in range(16):
        if not ok(st):
            continue
        if st % 4 == 2:
            s.put('drums', E.hat(0.55, True), s.T(b, st), 0.6, 0.25); ev('ohat', s.T(b, st))
        else:
            s.put('drums', E.hat(0.35 if st % 2 else 0.2), s.T(b, st), 0.7, -0.2); ev('hat', s.T(b, st))
    for st in (2, 6, 10, 14):
        if ok(st):
            s.put('perc', E.sistrum(1.0), s.T(b, st), 1.0, 0.45); ev('sistrum', s.T(b, st))
    if full:
        for st, k in ((0, 'doum'), (3, 'tek'), (6, 'doum'), (7, 'ka'), (9, 'tek'), (11, 'ka'), (13, 'tek'), (15, 'ka')):
            if ok(st):
                s.put('perc', E.darbuka(k, 0.9), s.T(b, st), 1.0, -0.3 if k == 'doum' else 0.3); ev(k, s.T(b, st))
    else:
        for st in (3, 9, 13):
            if ok(st):
                s.put('perc', E.darbuka('tek', 0.6), s.T(b, st), 1.0, 0.3); ev('tek', s.T(b, st))


def roll_and_swell(bar):
    ev('stop', s.T(bar, 12))
    for k in range(8):
        s.put('perc', E.darbuka('tek' if k % 2 == 0 else 'ka', 0.4 + 0.08 * k), s.T(bar, 12 + k * 0.5), 1.0, 0.3 * (-1) ** k)
        ev('roll', s.T(bar, 12 + k * 0.5), k=k)
    s.put('fx', E.reverse_swell(0.47, 900), s.T(bar + 1, 0) - 0.47, 0.7); ev('swell', s.T(bar + 1, 0) - 0.47)


def block_A(o):
    for i in range(4):
        b = o + i
        bells(b, CALL[i]); bass_bar(b, ROOTS[b + 1]); drums_bar(b, stop_from=12 if i == 3 else None)
    for n in ANS1:
        reed(o + 1, n[0], n[1], n[2] if len(n) > 2 else 1, 1.0)
    for n in ANS2:
        reed(o + 3, n[0], n[1], n[2] if len(n) > 2 else 1, 1.0)
    roll_and_swell(o + 3)


def block_B(o, end='roll'):
    s.put('fx', E.crash(0.8, 2.2), s.T(o, 0), 0.55); ev('crash', s.T(o, 0))
    for i in range(4):
        b = o + i
        last = i == 3
        if not last or end == 'roll':
            bells(b, CALL[i], glass=0.35)
        bass_bar(b, ROOTS[b + 1], style=1 if i == 1 else 0)
        drums_bar(b, full=True, stop_from=(8 if end == 'button' else 12) if last else None)
    for n in ANS1:
        reed(o + 1, n[0], n[1], n[2] if len(n) > 2 else 1, 0.9)
    for n in ANS2[:4]:
        reed(o + 2, n[0], n[1], 1, 0.75)
    if end == 'roll':
        for n in ANS2:
            reed(o + 3, n[0], n[1], n[2] if len(n) > 2 else 1, 1.0)
        roll_and_swell(o + 3)
    else:
        b = o + 3
        bells(b, TAG, glass=0.45); ev('tag', s.T(b, 0))
        for n in TAG:
            reed(b, n[0], n[1] - 12, n[2] if len(n) > 2 else 1, 0.8)
        tb = s.T(b, 8); ev('button', tb)
        for m, v in ((78, 1.0), (85, 0.7), (90, 0.5), (66, 0.6)):
            s.put('bell', E.bell(E.mtof(m), 1.6, v, 1.1, 1.6), tb, 1.0, 0.1)
        reed(b, 8, 78, 9, 1.0)
        s.b808(b, 8, 30, 8, 1.0); ev('bass', tb, m=30, glide=False)
        s.K(b, 8, 1.0); ev('kick', tb); s.put('drums', E.clap(1.0), tb, 0.8); ev('clap', tb)
        s.put('fx', E.crash(1.0, 2.0), tb, 0.7); ev('crash', tb); s.put('fx', E.impact(0.9), tb, 0.6); ev('impact', tb)


s.put('fx', E.impact(1.0), 0.0, 0.7); s.put('fx', E.crash(0.9, 2.6), 0.0, 0.6); ev('impact', 0.0); ev('crash', 0.0)
PLAN = [('A', 0, None), ('B', 4, 'roll'), ('B', 8, 'roll'), ('A', 12, None), ('B', 16, 'roll'), ('A', 20, None), ('B', 24, 'roll'), ('B', 28, 'button')]
for kind, o, end in PLAN:
    block_A(o) if kind == 'A' else block_B(o, end)
s.put('pad', E.temple_drone([42, 49], s.N, 1.0), 0, 1.0)

mix = s.render(levels=LEVELS)
y, L = master(mix, target_lufs=-10.5)
n = int(1.2 * E.SR); y[-n:] *= np.linspace(1, 0, n)[:, None] ** 2
sf.write(os.path.join(OUT, 'FORGOTTEN_GODS_V4_FULL.wav'), y, E.SR, subtype='PCM_24')
meter = pyln.Meter(E.SR)
bm = {'bpm': 128, 'beat': s.beat, 'bar': s.bar, 's16': s.s16, 'swing': s.swing, 'duration': len(y) / E.SR,
      'bars': [round(i * s.bar, 5) for i in range(NB + 1)],
      'blocks': [{'kind': k, 'bar': o, 'end': e or 'roll', 't': round(o * s.bar, 4)} for k, o, e in PLAN],
      'events': {k: sorted(v, key=lambda d: d['t']) for k, v in EV.items()}}
json.dump(bm, open(os.path.join(OUT, 'FORGOTTEN_GODS_V4_EVENTS.json'), 'w'))
print(f'{len(y)/E.SR:.2f} s  {L:.2f} LUFS  button {EV["button"][0]["t"]:.3f} s  GR max {master.gr.min():.1f} dB')
