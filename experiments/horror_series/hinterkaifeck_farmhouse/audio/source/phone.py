"""What is left on a phone speaker: level of each part above 300 Hz at the moments that matter"""
import soundfile as sf, numpy as np, os
from scipy import signal as sg
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'stems/'); h = sg.butter(4, 300, 'highpass', fs=48000, output='sos'); r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
z = {k: sg.sosfilt(h, sf.read(P + k + '.wav')[0].mean(1)) for k in ['voice', 'steps', 'foley', 'air', 'score']}
for n, a, b in [('step1', .1, .25), ('line1a', .56, 1.6), ('step2', 1.7, 1.85), ('line1b', 1.99, 2.8), ('step3', 3.12, 3.27), ('step4', 3.78, 3.93), ('step5', 4.46, 4.6), ('step6', 5.1, 5.25), ('board', 6.1, 6.9), ('silence', 7.1, 7.4), ('line2', 7.8, 10.5), ('door', 7.6, 8.1), ('crunch', 9.22, 9.5), ('field', 10.8, 12.8), ('line3', 13.1, 14.7), ('last', 14.75, 15)]:
    s = slice(int(a * 48000), int(b * 48000)); print(f'{n:8s}', {k: round(float(r(v[s]))) for k, v in z.items()})
