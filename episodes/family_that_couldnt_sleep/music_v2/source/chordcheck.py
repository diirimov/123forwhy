"""Chord check: chroma of the pitched stems (bass, mandolin, accordion, violins) per bar vs the HARM table."""
import sys, numpy as np, soundfile as sf, librosa, song as SG
d = sys.argv[1]
stems = ["03_BASS", "04_MANDOLIN", "05_ACCORDION", "06_VIOLINS"]
y = None
for s in stems:
    a, sr = sf.read(f"{d}/stems/TFTCS_V2_STEM_{s}.wav")
    y = a.mean(1) if y is None else y + a.mean(1)
C = librosa.feature.chroma_cqt(y=y.astype(np.float32), sr=sr, hop_length=1024,
                               fmin=librosa.note_to_hz("C2"), n_octaves=6)
fr = lambda t: int(t * sr / 1024)
rows = []
SG.arrange()
for b in range(SG.NBARS):
    segs = SG.HARM[b] + [(16, None)]
    for (s0, ch), (s1, _) in zip(segs[:-1], segs[1:]):
        root, stab, pad = SG.CH[ch]
        tpl = np.zeros(12)
        for p in [root] + list(stab) + list(pad):
            tpl[p % 12] = 1
        seg = C[:, fr(SG.t_of(b, s0)):fr(SG.t_of(b, s1))].mean(1)
        seg = seg / (seg.max() + 1e-9)
        score = np.corrcoef(seg, tpl)[0, 1]
        out = [(librosa.midi_to_note(60 + i, octave=False), round(seg[i], 2)) for i in range(12) if tpl[i] == 0 and seg[i] > 0.6]
        rows.append((score, f"{b + 1}.{s0}", ch, out))
for r in sorted(rows)[:8]:
    print(f"bar {r[1]:>5s} {r[2]:5s} corr {r[0]:.2f} strong non-chord pcs {r[3]}")
print("median corr", np.median([r[0] for r in rows]).round(2))
