import sys, numpy as np, soundfile as sf, pyloudnorm as pyln
SR=48000; BAR=4*60/140
x,_=sf.read(sys.argv[1]); m=pyln.Meter(SR, block_size=0.4)
out=[]
for b in range(int(len(x)/SR/BAR)+1):
    seg=x[int(b*BAR*SR):int((b+1)*BAR*SR)]
    if len(seg)<0.5*SR: break
    try: l=m.integrated_loudness(seg)
    except Exception: l=-99
    hf=np.abs(np.fft.rfft(seg.mean(1)))**2; f=np.fft.rfftfreq(len(seg),1/SR)
    out.append(f"{b:2d}:{l:5.1f}")
print("  ".join(out))
