"""python3 tools/mix.py : the sound of the film. The approved demo with the narrator is the first 15 s, sample for sample; the full song goes on at the same fixed gain (-0.8 dB); a few quiet effects sit on the pictures after 15 s.
-> audio/film_mix.wav (exactly 3971 frames), audio/song_with_narrator.wav, audio/mix_report.txt"""
import os, sys, json, numpy as np, soundfile as sf, pyloudnorm as pyln
H = os.path.dirname(os.path.abspath(__file__)); E = os.path.normpath(H + "/../.."); D = E + "/music/demos_abc"; sys.path.insert(0, D + "/source"); os.environ.setdefault("CENSUS_PACK", D + "/samples")
import narrate, strike as K, samp as S
from studio import hp, lp, bp, pan, db, tt, verb
from scipy.signal import resample_poly
SR = 48000; NF = 3971; N = NF * 800; M = pyln.Meter(SR); A = H + "/../audio"; os.makedirs(A, exist_ok=True); REP = []
narrate.mix("a", E + "/music/full/ROTTING_FACTORY_GIRLS_FULL_MUSIC.wav", A + "/song_with_narrator.wav"); y, _ = sf.read(A + "/song_with_narrator.wav"); ref, _ = sf.read(D + "/A_ROTTING_FACTORY_GIRLS_WITH_NARRATOR.wav"); C = int(14.98 * SR)
d = 20 * np.log10(np.abs(y[:C] - ref[:C]).max() + 1e-12); REP.append(f"first 14.98 s against the approved demo with narrator: largest difference {d:.1f} dBFS"); assert d < -110, d; y[:C] = ref[:C]                    # the approved samples themselves
y = np.vstack([y, np.zeros((max(0, N - len(y)), 2))])[:N]; sf.write(A + "/song_with_narrator.wav", y, SR, subtype="PCM_24"); fx = np.zeros((N + SR * 2, 2))
def put(t, x, g=-24., p=0.):
    """an effect whose loudest 50 ms lie g dB under full scale (rms)"""
    x = pan(np.asarray(x, float), p); w = 2400; r = max(np.sqrt(np.mean(x[i:i + w] ** 2)) for i in range(0, max(1, len(x) - w), w // 2)) + 1e-9; i = int(round(t * SR)); fx[i:i + len(x)] += x * db(g) / r
exec(open(H + "/effects.py").read()) if os.path.exists(H + "/effects.py") else None
wet = verb(fx, .9, .01, .8, 5)[: len(fx)] * db(-13); e = (fx + wet)[:N]; e[: 15 * SR] = 0; mix = y + e
up = np.abs(resample_poly(mix, 4, 1, axis=0)).max(); REP.append("true peak %.2f dBTP, %.1f LUFS; effects %.1f LU under the song" % (20 * np.log10(up), M.integrated_loudness(mix), M.integrated_loudness(y) - (M.integrated_loudness(e) if np.abs(e).max() > 1e-6 else -99))); assert up < db(-1.), up
sf.write(A + "/film_mix.wav", mix, SR, subtype="PCM_24"); REP.append("%d samples = %.4f s = %d frames; unchanged song outside the effects: %s" % (len(mix), len(mix) / SR, NF, np.array_equal(mix[:C], ref[:C]))); open(A + "/mix_report.txt", "w").write("\n".join(REP) + "\n"); print("\n".join(REP))
