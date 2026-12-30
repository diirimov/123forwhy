"""python3 listen.py [DIR] : the trained listeners (ears.py) section by section, on the mix and on the new solo parts: is it dance music, and does anything sound like a horn, a siren, a telephone, a scream or a machine? Then grit per section"""
import sys, os, numpy as np, soundfile as sf, json, warnings; warnings.filterwarnings("ignore")
import ears, grit_check as G
from scipy.signal import resample_poly
H = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1] if len(sys.argv) > 1 else H + "/.."; SR = 48000; y = sf.read(D + "/AACHEN_FULL_SOUNDTRACK_V2_MUSIC_ONLY.wav")[0]; SEC = [("first drop", 3.13, 15.0), ("dev A", 15.67, 22.84), ("dev B", 22.84, 30.), ("peak", 30., 36.27), ("dry groove", 36.27, 38.96), ("church", 38.96, 46.1), ("lift", 46.1, 49.7), ("home", 49.7, 56.87), ("night+end", 56.87, 60.)]
BAD = ["Vehicle horn, car horn, honking", "Siren", "Civil defense siren", "Alarm", "Telephone", "Telephone bell ringing", "Ringtone", "Screaming", "Wail, moan", "Crying, sobbing", "Yell", "Synthetic singing", "Speech synthesizer", "Synthesizer", "Theremin", "Buzzer", "Beep, bleep", "Noise", "Distortion", "Squeak", "Whistle", "Train horn", "Foghorn", "Mosquito", "Fly, housefly"]
def prep(x): m = resample_poly(x.mean(1), 1, 3); return (m / (np.sqrt(np.mean(m ** 2)) + 1e-9) * .12).astype(np.float32)
T = ears.text(list(ears.TEXT.values())); K = list(ears.TEXT)
def look(name, x, dance=True):
    a = prep(x); s = ears.yam(a); top = sorted(s, key=lambda k: -s[k])[:7]; bad = [(k, s[k]) for k in BAD if k in s and s[k] > .03]; t = ""
    if dance:
        z = a if len(a) >= 160000 else np.tile(a, int(np.ceil(160000 / len(a)))); c = dict(zip(K, T @ ears.music(z))); t = "dance minus background %+.1f | " % (100 * (np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]])))
    print("%-22s %s%s%s" % (name, t, ", ".join("%s %.0f" % (k, 100 * s[k]) for k in top), " || WATCH " + ", ".join("%s %.0f" % (k, 100 * v) for k, v in bad) if bad else ""), flush=True)
for n, a, b in SEC: look(n, y[int(a * SR):int(b * SR)])
print("--- parts alone")
P = [("07_women_lead", SEC[0]), ("07_women_lead", SEC[1]), ("07_women_lead", SEC[2]), ("07_women_lead", SEC[3]), ("07_women_lead", SEC[8]), ("07_women_parts", SEC[2]), ("07_women_parts", SEC[3]), ("07_women_chant", SEC[5]), ("08_answers", SEC[1]), ("10_organ", SEC[5]), ("11_lute", SEC[2]), ("02_bass", SEC[3])]
for f, (n, a, b) in P: x = sf.read(f"{D}/stems/{f}.flac")[0][int(a * SR):int(b * SR)]; look(f[3:] + " " + n, x, False)
print("--- grit per section (house guide: median under about -20.5 dB)")
for n, a, b in SEC: r = G.windows(y[int(a * SR):int(b * SR)].mean(1), SR); print("  %-12s median %.1f worst %.1f" % (n, np.median(r), r.max()))
