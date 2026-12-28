"""python3 phone.py DIR : what is left on the speaker of a phone (one channel, nothing below 250 Hz) and after AAC 128k"""
import sys, os, glob, json, subprocess, tempfile
import numpy as np, soundfile as sf
from hall_inst import *
for p in sorted(glob.glob(f"{sys.argv[1]}/ITALIAN_HALL*.wav")):
    n = os.path.basename(p)[:-4]; d = json.load(open(f"{sys.argv[1]}/cues/{n}_BEATS.json"))["drop_s"]; y, _ = sf.read(p); mu, _ = sf.read(f"{sys.argv[1]}/instrumental/{n}_INSTRUMENTAL.wav"); i = int(d * SR); ph = lambda z: (lambda m: np.stack([m, m], 1))(lp(hp(z.mean(1), 250, 4), 9000, 2)); L = M.integrated_loudness
    mono = np.stack([mu.mean(1)] * 2, 1); q = tempfile.mkdtemp(); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-c:a", "aac", "-b:a", "128k", q + "/a.m4a"], check=True); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", q + "/a.m4a", "-c:a", "pcm_f32le", q + "/a.wav"], check=True); a = sf.read(q + "/a.wav")[0]
    print("%-32s full: music before/after the drop %.1f / %.1f LUFS | phone: %.1f / %.1f | mono loses %.1f dB | peak after AAC %.2f dBFS | bass+kick below 120 Hz, side %.0f dB" % (n, L(mu[:i]), L(mu[i:]), L(ph(mu[:i])), L(ph(mu[i:])), L(mu[i:]) - L(mono[i:]), 20 * np.log10(np.abs(a).max()), 20 * np.log10(np.sqrt((lp((mu[i:, 0] - mu[i:, 1]) / 2, 120, 4) ** 2).mean()) / np.sqrt((lp(mu[i:].mean(1), 120, 4) ** 2).mean()))))
