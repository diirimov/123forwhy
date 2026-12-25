"""python3 investigate_v1b.py : where does the "Mmmm" of the approved V1B come from? Its layers are rendered one by one from the V1B source (../../previews_v4_v1b_open_vowel/source with the approved choir), then: with / without choir, one layer added at a time, phase, wobble, before / after the master, stereo / mono, and the counter-test: V1B with the suspects muted."""
import sys, os, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); V4 = os.path.normpath(HERE + "/../../previews_v4_v1b_open_vowel/source"); V3 = os.path.normpath(HERE + "/../../previews_v3_choir/source"); TMP = os.environ.get("SCROF_TMP", tempfile.gettempdir()) + "/inv"; os.makedirs(TMP, exist_ok=True)
RENDER = '''
import sys, os, numpy as np; sys.path.insert(0, %r)
import samp, song_v1 as V, render_choir as RC, choir_b as C
from lep import mixdown
from scrof2 import Court, leadsaw, lines
Z = 15 * 48000; samp.reset(); D = V.song(); P = V.post(mixdown(D, V.T, V.FX, None, 2, None), D); o = {k: v[:Z].astype(np.float32) for k, v in P.items()}; b = RC.band(); D = Court(V.NAME, V.BPM, V.SW, V.LENGTH, V.UP); D.kicks = list(b["kicks"]); o["choir"] = RC.choir(D, C, b["lead"])[:Z].astype(np.float32)
q = {}
for n, a in (("up", (2300, 1.2, 0, 0, 1.)), ("down", (1700, 1.0, -12, 1, .8))):
    for y, t in leadsaw([(t, d * .96, m, v, fl) for t, d, m, v, fl in lines(D, V.TUNE, "x")], a[0], a[1], oct_=a[2], seed=a[3]): D.add(n, y, t, a[4])
    q[n] = D.bus[n][:Z]
s = o.pop("saw"); k = np.sqrt((s.astype(float) ** 2).mean() / ((q["up"] + q["down"]) ** 2).mean()); o["synth, tune"] = (q["up"] * k).astype(np.float32); o["synth, OCTAVE BELOW"] = (s - o["synth, tune"]).astype(np.float32)
x = sum(v.astype(float) for v in o.values()); M = lambda x: RC.bus_master(V.TONE(RC.mono_low(x)) * float(b["norm"]), V.CEIL, float(b["pre"]))[0]; c = o["choir"].astype(float); np.savez(%r, gain=1., master_all=M(x).astype(np.float32), master_none=M(x - c).astype(np.float32), lin_choir=(V.TONE(RC.mono_low(c)) * float(b["norm"]) * float(b["pre"])).astype(np.float32), **o)
'''
f = TMP + "/v1b.npz"
if not os.path.exists(f): subprocess.run([sys.executable, "-c", RENDER % (V3, f)], cwd=V3, check=True, env={**os.environ, "SCROF_TMP": TMP, "PYTHONDONTWRITEBYTECODE": "1"})
from hearing import *
from scipy.signal import butter, sosfiltfilt
Z = load(f); m1, m0, lc = (Z.pop(k) for k in ("master_all", "master_none", "lin_choir")); g = 2.5 / np.sqrt((sum(Z.values())[int(4.5 * SR):] ** 2).mean()); Z = {k: v * g for k, v in Z.items()}; C = Z["choir"]; R = {k: v for k, v in Z.items() if k != "choir"}; tot = sum(R.values()); B = lambda x, a, b: sosfiltfilt(butter(4, [a, b], "band", fs=SR, output="sos"), x, axis=0); P = lambda x: 10 * np.log10((x[int(4.5 * SR):15 * SR] ** 2).mean() + 1e-15); ec = exc(C); al = partial(ec, 0 * ec)
def row(n, x):
    p = partial(ec, exc(x)); q = 100 * p[:, HI].sum() / al[:, HI].sum(); print("  %-46s choir audible %3.0f %%, bright part of its vowel %3.0f %% | held in the humming range against the choir %+4.0f dB" % (n, 100 * p.sum() / al.sum(), q, held(x) - held(C)))
print("1. EVERY LAYER ALONE: held between the strokes at 200-520 Hz, against the choir"); print("  " + ", ".join("%s %+.0f" % q for q in sorted(((k, held(v) - held(C)) for k, v in R.items() if not k.startswith(("i_", "suck", "run"))), key=lambda q: -q[1])[:8]))
print("2.-3. ADDED ONE AT A TIME"); x = 0 * tot
for n, ks in (("drums", "kick snare clap ohat hat ghosts staff tamb boom crash timp tom"), ("+ bass", "sub synb synh arco"), ("+ chords", "pah chug brass ans"), ("+ violins", "fid sec top"), ("+ synth on the tune", "synth, tune"), ("+ synth an OCTAVE BELOW", "synth, OCTAVE BELOW"), ("+ harpsichord (its strings an octave below, too)", "hp"), ("+ the common hall", "space")): x = x + sum(R[k] for k in ([n for n in R if n == ks] or ks.split()) if k in R); row(n, x)
row("everything", tot)
print("4. PHASE: choir plus layer against the sum of their energies, 200-900 Hz:", ", ".join("%s %+.1f" % (k, P(B(C + v, 200, 900)) - 10 * np.log10(10 ** (P(B(C, 200, 900)) / 10) + 10 ** (P(B(v, 200, 900)) / 10))) for k, v in R.items() if k in ("fid", "hp", "synth, OCTAVE BELOW", "pah", "synh")), "dB")
e = (m1 - m0) - lc * ((m1 - m0) * lc).sum() / (lc * lc).sum(); print("5. MASTER: what it adds to the choir: %.0f dB at 200-500, %.0f at 500-900, %.0f at 2000-5000 Hz (under the choir)" % tuple(P(B(e, a, b)) - P(B(lc, a, b)) for a, b in ((200, 500), (500, 900), (2000, 5000))))
for n, mo in (("stereo", False), ("mono", True)): a, b = exc(C, mono=mo), exc(tot, mono=mo); p = partial(a, b); print("6. %-6s bright part of the vowel still audible: %.0f %%" % (n, 100 * p[:, HI].sum() / partial(a, 0 * a)[:, HI].sum()))
print("7. COUNTER-TEST, V1B with layers muted"); row("nothing muted", tot); lo = tot - R["synth, OCTAVE BELOW"]; row("without the low synth", lo); row("without low synth and harpsichord", lo - R["hp"]); row("without low synth, harpsichord and their hall", lo - R["hp"] - R["space"]); row("... and without the violins", lo - R["hp"] - R["space"] - R["fid"] - R["sec"] - R["top"]); row("without the bass (control)", tot - R["sub"] - R["synb"] - R["synh"] - R["arco"]); row("without the drums (control)", tot - sum(R[k] for k in "kick snare clap ohat hat ghosts staff tamb crash timp tom".split() if k in R))
