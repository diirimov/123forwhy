"""python3 pitch_check.py : measured pitch of the lead stem against the written notes (cents), and the mosquito's level."""
import json, glob, os, numpy as np, soundfile as sf
import engine as E
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(H, "..")
for p in sorted(glob.glob(O + "/cues/*_BEATMAP.json")):
    J = json.load(open(p)); n = J["name"]; y = sf.read(f"{O}/stems/{n}/lead.flac")[0].mean(1); err = []
    for e in J["events"]["lead"]:
        if e.get("dur", 0) < 0.08 or e["t"] < J["drop_s"] or e["t"] > 14.6: continue
        a = int((e["t"] + 0.035) * E.SR); seg = y[a: a + int(min(max(e["dur"] - 0.04, 0.06), 0.25) * E.SR)]
        F = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 1 << 17)); f = E.hz(e["midi"]); k = (1 << 17) / E.SR
        lo, hi = int(f * 2 ** (-1.5 / 12) * k), int(f * 2 ** (1.5 / 12) * k); i = lo + np.argmax(F[lo:hi])
        a_, b_, c_ = np.log(F[i - 1:i + 2] + 1e-9); i = i + 0.5 * (a_ - c_) / (a_ - 2 * b_ + c_); err.append(1200 * np.log2(i / k / f))
    err = np.array(err)
    d = J["drop_s"]; mq = sf.read(f"{O}/stems/{n}/mosq.flac")[0]; a, b = int((d - .2) * E.SR), int(d * E.SR)
    mu = sf.read(f"{O}/music_only/{n}_MUSIC_ONLY.wav")[0]; vo = sf.read(f"{O}/stems/{n}/narrator.flac")[0]
    r = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
    print(f"{n}: {len(err)} lead notes, median error {np.median(err):+.0f} cents, median |error| {np.median(np.abs(err)):.0f}, within 25 c {np.mean(np.abs(err)<25)*100:.0f}% | last 0.2 s before drop: mosquito {r(mq[a:b]):.0f} dB, whole music {r(mu[a:b]):.0f} dB, voice {r(vo[a:b]):.0f} dB")
