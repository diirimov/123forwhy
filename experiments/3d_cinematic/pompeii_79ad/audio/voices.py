"""Background people: the same TTS engine, many voices, short Latin and Italian-flavoured phrases. Used only as crowd, never as dialogue."""
import os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.expanduser('~/.cache/kokoro'); k = Kokoro(f'{D}/kokoro-v1.0.onnx', f'{D}/voices-v1.0.bin'); O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voice', 'crowd'); os.makedirs(O, exist_ok=True)
panic = ["Curre! Curre!", "Fuge! Fuge!", "Mater! Mater!", "Ad mare! Ad mare!", "O dei! O dei!", "Lucius! Lucius!", "Adiuva me!", "Mons ardet!"]; calm = ["Panem! Panem calidum!", "Salve, amice, quid agis?", "Poma! Poma dulcia!", "Quanti constat? Nimis!", "Bene, bene, gratias.", "Veni huc, puer, veni!", "Ita vero, optime dictum."]
vo = ['if_sara', 'im_nicola', 'em_alex', 'ef_dora', 'bm_lewis', 'af_bella', 'am_fenrir', 'bf_emma', 'pm_alex', 'pf_dora']; i = 0
for kind, L in (('panic', panic), ('calm', calm)):
    for j, t in enumerate(L):
        for r in range(2): v = vo[(i * 3 + r * 5) % len(vo)]; i += 1; a, sr = k.create(t, voice=v, speed=1.25 if kind == 'panic' else 1.0, lang='it'); q = np.where(np.abs(a) > .01)[0]; sf.write(f'{O}/{kind}_{j}{r}.wav', a[q[0]:q[-1] + 1200], sr)
for r, v in enumerate(('af_nicole', 'af_sky', 'if_sara', 'af_bella')): a, sr = k.create('Ha ha ha! Ha ha ha ha!', voice=v, speed=1.2, lang='en-us'); q = np.where(np.abs(a) > .01)[0]; sf.write(f'{O}/laugh_{r}.wav', a[q[0]:q[-1] + 1200], sr)
print(len(os.listdir(O)))
