"""Two trained listeners judge a finished mix (never the score):
  YAMNet (Google AudioSet, 521 sound classes): how strongly it hears 'dance music', 'house', 'funk' ... and how strongly
          'background music', 'video game music', 'theme / soundtrack music'
  MusicCoCa (Google Magenta, joint music + text space): how close the audio is to a written description
python3 ears.py WAV[@start] ...   (models: ~/.cache/hms/models, see setup.sh)"""
import os, sys, csv
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"; os.environ["CUDA_VISIBLE_DEVICES"] = "-1"
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
M = os.path.expanduser("~/.cache/hms/models")
GOOD = ["Dance music", "Electronic dance music", "House music", "Techno", "Funk", "Electronica", "Exciting music", "Hip hop music", "Disco", "Afrobeat", "Music of Latin America", "Music of Africa", "Beatboxing", "Drum machine", "Bass drum"]
BAD = ["Background music", "Video game music", "Soundtrack music", "Theme music", "Jingle (music)", "Music for children", "New-age music", "Mallet percussion", "Marimba, xylophone", "Glockenspiel", "Scary music", "Ambient music", "Sad music"]
TEXT = {"dance!": "infectious music that makes you want to dance", "club": "professionally produced club banger", "viral": "catchy viral dance hit", "bg": "background music for an animated video", "game": "video game music", "cine": "cinematic soundtrack score", "midi": "cheap midi music"}
GENRE = {"electro swing": "electro swing with vintage piano, trumpet and saxophone", "swing": "1930s big band swing jazz", "dark circus": "dark creepy circus music with organ and accordion", "gothic organ": "gothic pipe organ and choir with dance beat", "waltz": "waltz", "disco70": "1970s disco with strings and electric bass", "nu-disco": "nu-disco dance track", "italo": "italo disco", "funk70": "1970s funk with horns, saxophone and slap bass", "latin": "latin disco with salsa piano, trumpets and congas", "horror disco": "creepy horror disco", "goblin": "eerie theremin melody over a disco beat", "party": "upbeat party music", "funk carioca": "funk carioca, baile funk", "br. phonk": "brazilian phonk montagem", "tech house": "tech house", "house": "groovy house music", "amapiano": "amapiano with log drum", "afrobeats": "afrobeats dance", "afro house": "afro house", "reggaeton": "reggaeton", "techno": "techno", "trap": "trap beat", "edm": "edm festival", "disco": "disco funk", "tribal": "tribal percussion soundtrack", "ambient": "ambient music", "children": "children's song"}
_c = {}


def audio(p):
    p, st = (p.split("@") + ["0"])[:2]; y, sr = sf.read(p, always_2d=True, start=int(float(st) * sf.info(p).samplerate), frames=int(15 * sf.info(p).samplerate)); y = y.mean(1); g = np.gcd(sr, 16000); y = resample_poly(y, 16000 // g, sr // g); return (y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * .12).astype(np.float32)


def yam(y):
    if "yam" not in _c:
        sys.path.insert(0, M); os.environ["TF_USE_LEGACY_KERAS"] = "0"; import yamnet as Y, params as P; pr = P.Params(); m = Y.yamnet_frames_model(pr); m.load_weights(f"{M}/yamnet.h5"); _c["yam"] = m, [r["display_name"] for r in csv.DictReader(open(f"{M}/yamnet_class_map.csv"))]
    m, names = _c["yam"]; s = np.array(m(np.clip(y, -1, 1))[0]).mean(0); return dict(zip(names, s))


def _coca():
    if "coca" not in _c: import tensorflow as tf, sentencepiece as sp; v = sp.SentencePieceProcessor(); v.Load(f"{M}/coca/vocabularies/musiccoca_mv212f_vocab.model"); m = tf.saved_model.load(f"{M}/coca/savedmodels/musiccoca_mv212f_cpu_novocab"); _c["coca"] = m, v
    return _c["coca"]


def norm(x): return x / (np.linalg.norm(x, axis=-1, keepdims=True) + 1e-9)


def text(ts):
    import tensorflow as tf
    m, v = _coca(); f = m.signatures["embed_text"]; sig = f.structured_input_signature[1]; out = []
    for t in ts:
        l = [1] + v.EncodeAsIds(t.lower())[:127]; I = np.zeros((1, 128), np.int32); Pd = np.ones((1, 128), np.float32); I[0, :len(l)] = l; Pd[0, :len(l)] = 0; out.append(np.array(f(**{q: tf.constant(I if sig[q].dtype == tf.int32 else Pd) for q in sig})["contrastive_txt_embed"])[0])
    return norm(np.array(out))


def music(y):
    import tensorflow as tf
    m, _ = _coca(); f = m.signatures["embed_music"]; k = list(f.structured_input_signature[1])[0]; e = []
    for st in (0, len(y) - 160000): z = y[max(st, 0): max(st, 0) + 160000]; z = np.pad(z, (0, 160000 - len(z))); e.append(np.array(f(**{k: tf.constant(z[None])})["contrastive_music_embed"])[0])
    return norm(np.mean(e, 0))


def judge(ps, texts=TEXT):
    T = text(list(texts.values())); R = {}
    for p in ps:
        y = audio(p); s = yam(y); c = T @ music(y); R[p] = s, dict(zip(texts, c))
    return R


def report(ps):
    R = judge(ps, {**TEXT, **GENRE}); o = []
    for p, (s, c) in R.items():
        good = np.mean([c["dance!"], c["club"], c["viral"]]); bad = np.mean([c["bg"], c["game"], c["cine"], c["midi"]]); g = sorted(GENRE, key=lambda k: -c[k])
        o.append((p, good - bad)); print("%-40s dance %.0f club %.0f viral %.0f | background %.0f game %.0f cine %.0f midi %.0f | SCORE %+.1f | hears: %s" % (os.path.basename(p)[-40:], *(100 * c[k] for k in TEXT), 100 * (good - bad), ", ".join("%s %.0f" % (k, 100 * c[k]) for k in g[:7])))
    return o


if __name__ == "__main__": report(sys.argv[1:])
