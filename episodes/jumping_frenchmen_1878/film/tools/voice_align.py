"""word times of the narration (pocketsphinx forced alignment, offline). python3 tools/voice_align.py wav"""
import sys, numpy as np, soundfile as sf
from scipy import signal
from pocketsphinx import Decoder
y, sr = sf.read(sys.argv[1]); y = signal.resample_poly(y, 2, 3) if sr == 24000 else signal.resample_poly(y, 1, 3); pcm = (np.concatenate([np.zeros(3200), y / np.abs(y).max() * .7, np.zeros(3200)]) * 32000).astype("<i2").tobytes()
D = Decoder(samprate=16000, logfn="/dev/null"); D.set_align_text("in eighteen seventy eight some men couldn't resist sudden commands"); D.start_utt(); D.process_raw(pcm, full_utt=True); D.end_utt()
for s in D.seg(): print("%-12s %.2f %.2f" % (s.word, s.start_frame / 100 - .2, (s.end_frame + 1) / 100 - .2))
