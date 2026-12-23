"""Regenerate the Kokoro takes. MODELS = folder with kokoro-v1.0.onnx and voices-v1.0.bin (github.com/thewh1teagle/
kokoro-onnx, release model-files-v1.0). Female: af_nicole. Male: am_onyx with 35 % of af_nicole's breathy style."""
import os, sys
import soundfile as sf
from kokoro_onnx import Kokoro
m = sys.argv[1]
k = Kokoro(f"{m}/kokoro-v1.0.onnx", f"{m}/voices-v1.0.bin")
N = k.get_voice_style("af_nicole")
O = k.get_voice_style("am_onyx") * .65 + N * .35
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "takes")
for n, txt, v, s in (("dan-nic-0.85", "Daniel...", N, .85), ("dan-nic-0.7", "Daniel...", N, .7), ("dan-onyxN-0.7", "Daniel...", O, .7),
                     ("look-nic-0.95", "Look at him!", N, .95), ("see-onyxN-0.85", "See? He can hear us.", O, .85), ("list-onyxN-0.75", "He's listening.", O, .75)):
    a, sr = k.create(txt, voice=v, speed=s, lang="en-us")
    sf.write(f"{D}/{n}.wav", a, sr)
