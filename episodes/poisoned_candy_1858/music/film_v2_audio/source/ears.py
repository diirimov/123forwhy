"""Two trained listeners judge a finished mix (never the score):
  YAMNet (Google AudioSet, 521 sound classes): what it hears, and whether anything like a voice, a car horn or a
          video game slipped in
  MusicCoCa (Google Magenta, joint music + text space): how close the audio is to a written description;
          SCORE = mean("makes you dance", "club banger", "viral dance hit") - mean("background", "game", "cinematic", "midi")
python3 ears.py WAV[@start] ...   (models in ~/.cache/hms/models)"""
import os, sys, csv, warnings
warnings.filterwarnings("ignore")
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
os.environ["CUDA_VISIBLE_DEVICES"] = "-1"
os.environ["TF_USE_LEGACY_KERAS"] = "1"
import numpy as np, soundfile as sf
from scipy.signal import resample_poly

M = os.path.expanduser("~/.cache/hms/models")
TEXT = {"dance!": "infectious music that makes you want to dance", "club": "professionally produced club banger",
        "viral": "catchy viral dance hit", "bg": "background music for an animated video", "game": "video game music",
        "cine": "cinematic soundtrack score", "midi": "cheap midi music"}
VOX = ("Speech", "Singing", "Choir", "Chant", "Humming", "Screaming", "Shout", "Laughter", "Synthetic singing", "Child singing")
ODD = ("Vehicle horn, car horn, honking", "Siren", "Telephone", "Telephone bell ringing", "Alarm", "Video game music",
       "Buzzer", "Squeak", "Scratch", "Scrape", "Whistle")
_c = {}


def audio(p, seconds=10.9):
    p, st = (p.split("@") + ["0"])[:2]
    sr0 = sf.info(p).samplerate
    y, sr = sf.read(p, always_2d=True, start=int(float(st) * sr0), frames=int(seconds * sr0))
    y = y.mean(1)
    g = np.gcd(sr, 16000)
    y = resample_poly(y, 16000 // g, sr // g)
    return (y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * .1).astype(np.float32)


def yam(y):
    if "yam" not in _c:
        sys.path.insert(0, M)
        import yamnet as Y, params as P
        m = Y.yamnet_frames_model(P.Params())
        m.load_weights(f"{M}/yamnet.h5")
        _c["yam"] = m, [r["display_name"] for r in csv.DictReader(open(f"{M}/yamnet_class_map.csv"))]
    m, names = _c["yam"]
    s = np.array(m(np.clip(y, -1, 1))[0])
    return s, names


def _coca():
    if "coca" not in _c:
        import tensorflow as tf, sentencepiece as sp
        v = sp.SentencePieceProcessor()
        v.Load(f"{M}/coca/vocabularies/musiccoca_mv212f_vocab.model")
        m = tf.saved_model.load(f"{M}/coca/savedmodels/musiccoca_mv212f_cpu_novocab")
        _c["coca"] = m, v
    return _c["coca"]


def norm(x):
    return x / (np.linalg.norm(x, axis=-1, keepdims=True) + 1e-9)


def text(ts):
    import tensorflow as tf
    m, v = _coca()
    f = m.signatures["embed_text"]
    sig = f.structured_input_signature[1]
    out = []
    for t in ts:
        ids = [1] + v.EncodeAsIds(t.lower())[:127]
        I = np.zeros((1, 128), np.int32)
        Pd = np.ones((1, 128), np.float32)
        I[0, :len(ids)] = ids
        Pd[0, :len(ids)] = 0
        out.append(np.array(f(**{q: tf.constant(I if sig[q].dtype == tf.int32 else Pd) for q in sig})["contrastive_txt_embed"])[0])
    return norm(np.array(out))


def music(y):
    import tensorflow as tf
    m, _ = _coca()
    f = m.signatures["embed_music"]
    k = list(f.structured_input_signature[1])[0]
    e = []
    for st in (0, len(y) - 160000):
        z = y[max(st, 0): max(st, 0) + 160000]
        z = np.pad(z, (0, 160000 - len(z)))
        e.append(np.array(f(**{k: tf.constant(z[None])})["contrastive_music_embed"])[0])
    return norm(np.mean(e, 0))


def report(paths, quiet=False):
    T = text(list(TEXT.values()))
    out = []
    for p in paths:
        y = audio(p)
        s, names = yam(y)
        a = s.mean(0)
        o = np.argsort(-a)[:9]
        vi = max((i for i, n in enumerate(names) if n in VOX), key=lambda i: s[:, i].max())
        odd = [(names[i], s[:, i].max()) for i, n in enumerate(names) if n in ODD and s[:, i].max() > .08]
        c = dict(zip(TEXT, T @ music(y)))
        score = np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]])
        out.append(score * 100)
        print(f"== {os.path.basename(p)}")
        print("   MusicCoCa: " + " ".join("%s %.0f" % (k, 100 * v) for k, v in c.items()) + "  | SCORE %+.1f" % (100 * score))
        if not quiet:
            print("   YAMNet: " + ", ".join("%s %.0f" % (names[i], 100 * a[i]) for i in o))
            print("   voice-like max: %s %.0f | odd: %s" % (names[vi], 100 * s[:, vi].max(),
                                                           ", ".join("%s %.0f" % (n, 100 * v) for n, v in odd) or "none"))
    return out


if __name__ == "__main__":
    report(sys.argv[1:])
