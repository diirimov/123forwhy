"""python3 compare.py [DIR] : the new opening against the approved file, lined up at the drops.
1. what is different after the drop (whole mix, music only, every stem), in dB under the music; 2. the level around the drop, in both files; 3. the onset of the drop to the sample"""
import sys, os, json, glob, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly
H = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1] if len(sys.argv) > 1 else H + "/.."; P = H + "/../../previews"; A = "AACHEN_V2_DANCE_OF_POSSESSION"; SR = 48000; SH = 107463
db = lambda v: 20 * np.log10(np.maximum(v, 1e-12)); rms = lambda x: np.sqrt((np.asarray(x) ** 2).mean()); M = pyln.Meter(SR); lufs = M.integrated_loudness
rd = lambda p: sf.read(p, always_2d=True)[0]; J = json.load(open(D + "/cues/AACHEN_OPENING_V2_BEATMAP.json")); drop = J["drop_s"]; d0 = int(round((5 * 60 / 134 + 7 * 60 / 134) * SR)) - SH
new, old = rd(D + "/continuous/AACHEN_OPENING_V2_CONTINUOUS.wav"), rd(f"{P}/continuous/{A}_CONTINUOUS.wav"); n15 = rd(D + "/AACHEN_OPENING_V2_15S.wav")
def against(a, b, name):
    n = min(len(a), len(b) - SH); a, b = a[d0:n], b[SH + d0:SH + n]; r = a - b; w = lambda x, s, e: x[int(s * SR):int(e * SR)]
    print("  %-16s gain %+.3f dB | difference under the music: 0-0.25 s %.1f, 0.25-1 s %.1f, 1-3 s %.1f, 3-9.6 s %.1f, 9.6 s-end %.1f dB" % ((name, db((a * b).sum() / ((b ** 2).sum() + 1e-20))) + tuple(db(rms(w(r, s, e))) - db(rms(w(b, s, e)) + 1e-9) for s, e in ((0, .25), (.25, 1), (1, 3), (3, 9.6), (9.6, 21.4)))))
print("1. after the drop, lined up"); against(new, old, "mix")
for f in sorted(glob.glob(D + "/stems/*.flac")):
    k = os.path.basename(f)[:-5]
    if k[:2] != "00":
        a, b = rd(f), rd(f"{P}/stems/{A}/{k}.flac"); a = a / 10 ** (J["stem_gain_db"] / 20); b = b * 10 ** (2.35 / 20); against(a, b, k)
print("2. level around the drop, 100 ms steps, dB rms (whole mix; 0 = the drop)")
for nm, y, d in (("approved", old, d0 + SH), ("new", new, d0)):
    print("  %-9s" % nm, " ".join("%+.1f:%.1f" % (q / 10, db(rms(y[d + int(q * 4800):d + int((q + 1) * 4800)]))) for q in range(-12, 6)))
bar = int(4 * 60 / 134 * SR)
for nm, y, d in (("approved", old, d0 + SH), ("new", new, d0)):
    print("  %-9s bar before the drop %.1f LUFS, first bar after %.1f, so %+.1f LU; beat before %.1f / beat after %.1f dB rms; below 120 Hz %+.1f dB" % (nm, lufs(y[d - bar:d]), lufs(y[d:d + bar]), lufs(y[d:d + bar]) - lufs(y[d - bar:d]), db(rms(y[d - bar // 4:d])), db(rms(y[d:d + bar // 4])),
        db(rms(sosfiltfilt(butter(4, 120, "low", fs=SR, output="sos"), y.mean(1))[d:d + bar])) - db(rms(sosfiltfilt(butter(4, 120, "low", fs=SR, output="sos"), y.mean(1))[d - bar:d]))))
print("3. first 100 ms of the file: new %.1f, approved %.1f dB rms; first 20 ms new %.1f, approved %.1f" % tuple(db(rms(y[:k])) for k in (4800, 960) for y in (new, old)))
tp = lambda y: float(db(np.abs(resample_poly(y, 4, 1, axis=0)).max()))
o15 = rd(f"{P}/{A}.wav"); print("4. 15 s file: new %.2f LUFS, true peak %.2f dB | approved %.2f, %.2f" % (lufs(n15), tp(n15), lufs(o15), tp(o15)), "| samples", n15.shape, sf.info(D + "/AACHEN_OPENING_V2_15S.wav").subtype)
mu = rd(D + "/AACHEN_OPENING_V2_15S_MUSIC_ONLY.wav"); mo = rd(f"{P}/{A}_MUSIC_ONLY.wav"); b = 60 / 134
print("5. the band alone: opening %.1f LUFS (approved %.1f), after the drop %.1f (approved %.1f)" % (lufs(mu[:d0]), lufs(mo[:d0 + SH]), lufs(mu[d0:]), lufs(mo[d0 + SH:])))
for nm, y, n in (("approved", mo, 12), ("new", mu, 7)):
    d = d0 + (SH if n == 12 else 0); print("  %-9s dB rms per half beat up to the drop:" % nm, " ".join("%.1f" % db(rms(y[max(int(d - (n * 2 - i) * b * SR / 2), 0):int(d - (n * 2 - i - 1) * b * SR / 2)])) for i in range(n * 2)), "| after:", " ".join("%.1f" % db(rms(y[int(d + i * b * SR / 2):int(d + (i + 1) * b * SR / 2)])) for i in range(4)))
k = rd(D + "/stems/01_kick.flac").mean(1); z = np.abs(k[d0 - 2400:d0 + 2400]); on = d0 - 2400 + int(np.argmax(z > .02 * np.abs(k[d0:d0 + 4800]).max())); goal = 7 * 60 / 134
print("6. the kick of the drop begins at sample %d = %.5f s; 7 beats of 134 BPM = %.5f s: %+.3f ms" % (on, on / SR, goal, 1000 * (on / SR - goal)))
def total(d, pad): return sum(rd(f) for f in sorted(glob.glob(d + "/*.flac"))) / 10 ** (pad / 20)
for nm, d, pad, y in (("approved", f"{P}/stems/{A}", -2.35, old), ("new", D + "/stems", J["stem_gain_db"], new)):
    s = total(d, pad); n = min(len(s), len(y)); g = (s[:n] * y[:n]).sum() / (s[:n] ** 2).sum(); print("7. %-9s stems added up against the finished mix (the difference is the master: tone, glue, clipper, limiter): gain %+.2f dB, difference %.1f dB" % (nm, db(g), db(rms(g * s[:n] - y[:n])) - db(rms(y[:n]))))
