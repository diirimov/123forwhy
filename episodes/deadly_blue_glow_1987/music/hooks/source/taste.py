"""python3 taste.py a [dB]: a trained music listener (MusicCoCa, ears.py) hears the mix with each layer pushed up and pulled down, and says where 'dance' gains on 'background'.
A direction finder for the faders, never the judge of a tune."""
import sys, importlib, numpy as np, os
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
import ears as E
from floor import *
from scipy.signal import resample_poly
from dsp import SR
TX = {"dance!": 1, "club": 1, "viral": 1, "disco": 1, "bg": -.75, "game": -.75, "cine": -.75, "midi": -.75, "alive": 1.}
WORDS = {**E.TEXT, "disco": "funky disco record with a live band", "alive": "professionally mixed and mastered dance record"}


def ready(x): m = x.mean(1); y = resample_poly(m, 1, 3); y = np.tanh(y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * .25) ; return (y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * .12).astype(np.float32)


def hear(xs, T):
    """mixes (first ten seconds of the full groove) -> text similarities"""
    import tensorflow as tf
    m, _ = E._coca(); f = m.signatures["embed_music"]; k = list(f.structured_input_signature[1])[0]; o = []
    for y in xs: z = y[int(3.6 * 16000):][:160000]; z = np.pad(z, (0, 160000 - len(z))); o.append(np.array(f(**{k: tf.constant(z[None])})["contrastive_music_embed"]))
    return E.norm(np.concatenate(o)) @ T.T


def wavs(ps):
    """finished files, from the first bar of the full groove"""
    import soundfile as sf
    T = E.text(list(WORDS.values())); W = np.array([TX[w] for w in WORDS]); S = hear([ready(sf.read(p, always_2d=True)[0]) for p in ps], T) * 100
    for p, s in zip(ps, S): print("%-32s" % os.path.basename(p)[-32:], " ".join("%s %.0f" % (w, v) for w, v in zip(WORDS, s)), "=> %.1f" % (s @ W))


if __name__ == "__main__" and sys.argv[1].endswith(".wav"): wavs(sys.argv[1:])
elif __name__ == "__main__":
    import time; t0 = time.time()
    k = sys.argv[1]; dB = float(sys.argv[2]) if len(sys.argv) > 2 else 4.; M = importlib.import_module("glow_" + k); D = M.score(); st = {a: b[:D.N] for a, b in mixdown(D, M.MIX, M.T, M.DLY, M.RIDES).items()}; X = sum(st.values()); T = E.text(list(WORDS.values())); W = np.array([TX[w] for w in WORDS]); t1 = time.time()
    names = [n for n, x in st.items() if np.any(x) and n != "boom"]; xs = [ready(X)] + [ready(X + st[n] * (db(s) - 1)) for n in names for s in (dB, -dB)]; S = hear(xs, T) * 100; b = S[0]; print(k, "base", " ".join("%s %.0f" % (w, v) for w, v in zip(WORDS, b)), "=> %.1f" % (b @ W), "(%.0f + %.0f s)" % (t1 - t0, time.time() - t1))
    R = [((S[1 + 2 * i] - S[2 + 2 * i]) @ W, n, (S[1 + 2 * i] - b) @ W, (S[2 + 2 * i] - b) @ W) for i, n in enumerate(names)]
    for r in sorted(R, reverse=True): print("  %-9s up %+5.1f  down %+5.1f" % r[1:])
