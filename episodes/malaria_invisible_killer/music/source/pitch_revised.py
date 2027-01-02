"""python3 pitch_revised.py : measured pitch of the new lines (flute, theme C, mallets) against the written notes, cents."""
import json, numpy as np, soundfile as sf, engine as E
D = "../full_v2/"; J = json.load(open(D + "cues/MALARIA_REVISED_V2_FULL_60S_BEATMAP.json"))
for st, ev in (("flute", "flute"), ("synth", "theme_c"), ("mallet", "mallet")):
    y = sf.read(D + f"stems/{st}.flac")[0].mean(1); err = []; bad = []
    for e in J["events"][ev]:
        if e["dur"] < .09: continue
        a = int((e["t"] + .05) * E.SR); seg = y[a:a + int(min(e["dur"] - .05, .3) * E.SR)]
        F = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 1 << 17)); f = E.hz(e["midi"]); k = (1 << 17) / E.SR
        lo, hi = int(f * 2 ** (-1.2 / 12) * k), int(f * 2 ** (1.2 / 12) * k); i = lo + np.argmax(F[lo:hi]); err.append(1200 * np.log2(i / k / f))
        if abs(err[-1]) > 45: bad.append((round(e["t"], 2), e["midi"], round(err[-1])))
    err = np.array(err); print(ev, len(err), "notes, median %+.0f, median |e| %.0f, within 30 c %.0f%%" % (np.median(err), np.median(abs(err)), 100 * np.mean(abs(err) < 30)), bad[:8])
