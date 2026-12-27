"""python3 loopcheck.py WAV ... : the seam 60.0 -> 0.0, and the pulse: is there a kick on every beat, are the last beats as strong as the others, does anything click"""
import sys, os, numpy as np, soundfile as sf
from diag import *
import pyloudnorm as pyln
for p in sys.argv[1:]:
    y,_=sf.read(p); z=np.concatenate([y[-4*SR:],y[:4*SR]]); print(os.path.basename(p), len(y)/SR, "s")
    k=bw(y.mean(1),35,110); e=np.array([np.sqrt(np.mean(k[int(i*B*SR):int((i*B+.11)*SR)]**2)) for i in range(132)]); d=20*np.log10(e/np.median(e[9:])); print("  kick per beat from the drop on: weakest %.1f dB at %.2f s; last five beats %s"%(d[9:].min(),(9+d[9:].argmin())*B," ".join("%.1f"%v for v in d[-5:])))
    s=[M.integrated_loudness(z[int(t*SR):int((t+.45)*SR)]) for t in np.arange(1.0,6.6,.4545)]; print("  loudness over the seam (every beat, seam after the 6th/7th):"," ".join("%.1f"%v for v in s))
    j=np.abs(np.diff(z.mean(1))); i=4*SR; print("  step at the seam %.4f, largest step within 50 ms around it %.4f, typical largest step per 50 ms %.4f"%(abs(z[i].mean()-z[i-1].mean()), j[i-2400:i+2400].max(), np.median([j[a:a+2400].max() for a in range(0,len(j)-2400,2400)])))
    print("  true peak %.2f dBFS"%(20*np.log10(np.abs(resample_poly(y,4,1,axis=0)).max())))
