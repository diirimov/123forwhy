"""python3 build.py : CURSED SUNLIGHT for the whole film, 60.000 s = 136 beats. 0-25.578 s is the approved narrated track sample for sample; behind it the same score code plays on (10 ms crossfade, levels fixed by the same measuring window)."""
import sys, os, json, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(H + "/.."); E = os.path.normpath(H + "/../.."); sys.path[:0] = [H, E + "/previews/source"]
import samp; samp.PACK = "/none"                                        # the whole sample library, not only the takes that the previews used
import studio as S; S.PREVIEW = 99.
import song_full
SR = 48000; N = "PROTOPORPHYRIA_V2_CURSED_SUNLIGHT"; app, _ = sf.read(f"{E}/opening_v2/{N}_NARRATED_CONTINUOUS.wav")
D, LV, FX, STEMS, kw = song_full.song(); O = S.mix(D, LV, FX, **kw); y, info = S.master(D, sum(O.values())); drop = 10 * D.beat; off = int(round((D.drop - drop) * SR))   # the narrated track has two beats more in front
y = np.vstack([np.zeros((-off, 2)), y]) if off < 0 else y[off:]
a, z = int(8 * SR), int(24.5 * SR); d = y[a:z] - app[a:z]; print("continuation against the approved track, 8-24.5 s: difference %.1f dB below it" % (-20 * np.log10(np.sqrt((d ** 2).mean() / (app[a:z] ** 2).mean()))), info)
j = int(round((drop + 12 * 4 * D.beat) * SR)); f = int(.010 * SR); w = np.linspace(0, 1, f)[:, None]; out = np.zeros((60 * SR, 2)); out[:j] = app[:j]; out[j - f:j] = app[j - f:j] * (1 - w) + y[j - f:j] * w; out[j:] = y[j:60 * SR]
out[-96:] *= np.linspace(1, 0, 96)[:, None]; r = np.random.default_rng(5); q = out.copy(); q[j - f:] += (r.random(q[j - f:].shape) - r.random(q[j - f:].shape)) / 2 ** 23; sf.write(f"{OUT}/PROTOPORPHYRIA_CURSED_SUNLIGHT_FULL_60S.wav", np.clip(q, -1, 1), SR, subtype="PCM_24")
sh = -off / SR; J0 = json.load(open(f"{E}/opening_v2/{N}_BEATMAP.json")); J = dict(J0, seconds=60., beats=136, phrases=[round(drop + b * 4 * D.beat, 4) for b in range(0, 32, 4)])
new = lambda L: [dict(m, t=round(m["t"] + sh, 4)) for m in L if m["bar"] >= 12]
J["kicks"] = [k for k in J0["kicks"] if k < j / SR - .01] + [round(k + sh, 4) for k in sorted(D.kicks) if k + sh > j / SR - .01]; J["notes"] = [m for m in J0["notes"] if m["t"] < j / SR - .01] + new(D.notes); json.dump(J, open(f"{OUT}/BEATMAP_60S.json", "w"), indent=0)
for s in range(5, 60, 5): print(s, "%.1f LUFS" % S.lufs(out[s * SR:(s + 5) * SR]), end="  ")
print("kicks", len(J["kicks"]), J["kicks"][-3:], "peak %.2f" % (20 * np.log10(np.abs(out).max())))
