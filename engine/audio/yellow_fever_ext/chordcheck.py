import sys, numpy as np, soundfile as sf, librosa, song as SG
d=sys.argv[1]
x,sr=sf.read(d+"/YELLOW_FEVER_FINAL.wav"); m=x.mean(1)
# remove drums: use the pitched stems only
stems=["03_BASS","04_LEAD_FLUTE_FIDDLE","05_PLUCKS_MALLETS","06_MOSQUITO"]
y=sum(sf.read(f"{d}/stems/YF_STEM_{s}.wav")[0].mean(1) for s in stems)
C=librosa.feature.chroma_cqt(y=y.astype(np.float32),sr=sr,hop_length=1024,fmin=librosa.note_to_hz("C2"),n_octaves=6)
fr=lambda t:int(t*sr/1024)
rows=[]
for b in range(SG.NBARS):
    for half in (0,1):
        s0=8*half
        ch=SG.chord_at(b,s0+4)
        root,vo=SG.CHORD[ch]
        tpl=np.zeros(12); 
        for p in [root]+vo: tpl[p%12]=1
        seg=C[:,fr(SG.t_of(b,s0)):fr(SG.t_of(b,s0+8))].mean(1)
        seg=seg/ (seg.max()+1e-9)
        out=[(librosa.midi_to_note(60+i,octave=False),round(seg[i],2)) for i in range(12) if tpl[i]==0 and seg[i]>0.55]
        score=np.corrcoef(seg,tpl)[0,1]
        rows.append((score,b+1,half,ch,out))
rows.sort()
for r in rows[:14]: print(f"bar {r[1]:2d}.{r[2]} {r[3]:5s} corr {r[0]:.2f} strong non-chord pcs {r[4]}")
print("median corr", np.median([r[0] for r in rows]).round(2))
