"""python3 hum_check.py NAME=choir.wav ... : where does the finished choir layer hum? An open 'ah' has two strong low formants AND a ring at 2 to 4.5 kHz; an 'M' is only its lowest overtones.
ring = 1900-4500 Hz against 150-1900 Hz (dB, 80 ms windows, both sides of the stereo picture). The yardstick is the 'Aaah' on 'king', which the user loves. For every step of the score: the ring, and 'M' where it is weak"""
import sys, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from lep import choir
SR = 48000; N = 4096; w = np.hanning(N); f = np.fft.rfftfreq(N, 1 / SR); D0 = 600 / 134; six = 15 / 134
def bands(x, t):
    P = 0
    for c in range(2): a = int(t * SR) - N // 2; P = P + np.abs(np.fft.rfft(x[a: a + N, c] * w)) ** 2
    e = lambda lo, hi: P[(f >= lo) & (f < hi)].sum() + 1e-12; return 10 * np.log10(e(1900, 4500) / e(150, 1900)), 10 * np.log10(e(150, 4500))
if __name__ == "__main__":
    from studio import hp, lp
    k = choir([46, 53, 58, 62, 65], 60 / 134 * 1.7, .8, "ah", .25, start=.05, att=.05); k = lp(hp(k, 120), 6000); K = [bands(k, t)[0] for t in np.arange(.08, .7, .04)]; print("'Aaah' on 'king': ring median %.1f, weakest %.1f dB" % (np.median(K), min(K)))
    for q in sys.argv[1:]:
        name, p = q.split("="); x = sf.read(p, frames=15 * SR)[0]; print(name)
        R = []
        for b in range(6):
            r = [np.mean([bands(x, D0 + (b * 16 + s + u) * six)[0] for u in (.35, .7, 1.)]) if D0 + (b * 16 + s + 1.4) * six < 15 else np.nan for s in range(16)]; R += r; print("   bar %d (%5.2f s)" % (b + 1, D0 + b * 16 * six), " ".join("%4.0f" % z if z == z else "   ." for z in r))
        R = np.array(R); o = np.argsort(R)[:10]; print("   median %.1f dB, weakest tenth %.1f; most humming moments: %s" % (np.nanmedian(R), np.nanpercentile(R, 10), ", ".join("%.2f s (%.0f)" % (D0 + (i + .6) * six, R[i]) for i in sorted(o))))
