"""python3 tone.py WAV ... : tone colour, a phone speaker and AAC. Octave bands of the revised sections minus those of the first 15 seconds; loudness on a phone (one channel, nothing below 250 Hz); true peak after AAC 320k and 128k"""
import sys, os, subprocess, tempfile, numpy as np, soundfile as sf
from diag import bw, SR, T, M
from scipy.signal import butter, sosfilt, resample_poly
q=lambda z:10*np.log10(np.mean(z**2)+1e-12); BD=(45,63,125,250,500,1000,2000,4000,8000); S=[(4,8),(12,16),(16,20),(20,24),(24,28)]
for p in sys.argv[1:]:
    y,_=sf.read(p); m=y.mean(1); cut=lambda a,b:slice(int(T(a)*SR),int(T(b)*SR)); X=[bw(m,f/2**.5,min(f*2**.5,20000)) for f in BD]; ref=[q(x[cut(0,4)]) for x in X]; print(os.path.basename(p)); print("  bars   "+" ".join("%6d"%f for f in BD)+"  Hz | phone LUFS | side/mid")
    ph=sosfilt(butter(4,[250,9000],"band",fs=SR,output="sos"),m); ph=np.stack([ph,ph],1); sd=(y[:,0]-y[:,1])/2; L0=M.integrated_loudness(ph[cut(0,4)])
    for a,b in S: print("  %2d-%2d  "%(a,b-1)+" ".join("%+6.1f"%(q(x[cut(a,b)])-r) for x,r in zip(X,ref))+"     | %+.1f      | %.1f"%(M.integrated_loudness(ph[cut(a,b)])-L0,q(sd[cut(a,b)])-q(m[cut(a,b)])))
    d=tempfile.mkdtemp()
    for k in ("320k","128k"): subprocess.run(["ffmpeg","-v","error","-y","-i",p,"-c:a","aac","-b:a",k,d+"/a.m4a"],check=True); subprocess.run(["ffmpeg","-v","error","-y","-i",d+"/a.m4a","-c:a","pcm_f32le",d+"/a.wav"],check=True); z,_=sf.read(d+"/a.wav"); print("  true peak after AAC %s: %.2f dBFS"%(k,20*np.log10(np.abs(resample_poly(z,4,1,axis=0)).max())))
