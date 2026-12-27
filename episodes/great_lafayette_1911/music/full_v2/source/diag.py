"""python3 diag.py WAV ... : is the middle still the same song, and can one dance to it? For every 4 bars: loudness; how much of the approved hook (bars 0-3 of the song) is recognised in the melody range; how strongly the off-beats answer the kick; how steady the 16ths are"""
import sys, os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly, stft
SR=48000; B=60/132; DROP=9*B; M=pyln.Meter(SR); T=lambda b,s=0:DROP+(b*4+s/4)*B
def bw(x,a,b): return sosfiltfilt(butter(4,[a,b],"band",fs=SR,output="sos"),x)
def chroma(y,t,n=32):
    """which pitch sounds in each 16th, 250-2200 Hz, on semitones"""
    a=int(t*SR); x=y[a:a+int(n*B/4*SR)].mean(1); f,tt,Z=stft(x,SR,nperseg=4096,noverlap=4096-600,nfft=16384); P=np.abs(Z)**2; mid=np.arange(55,97); O=np.zeros((len(mid),n))
    for i,m in enumerate(mid):
        c=440*2**((m-69)/12); k=(f>c*2**(-.45/12))&(f<c*2**(.45/12)); e=np.sqrt(P[k].sum(0)); O[i]=[e[(tt>=j*B/4)&(tt<(j+1)*B/4)].mean() for j in range(n)]
    O=np.log1p(40*O/(O.max()+1e-9)); O=O-O.mean(0,keepdims=True); return O/(np.linalg.norm(O)+1e-9)
if __name__=="__main__":
    for p in sys.argv[1:]:
        y,_=sf.read(p); ref=[chroma(y,T(b)) for b in (0,2)]; print(os.path.basename(p))
        for b in range(0,30,2):
            if b>=29: break
            c=chroma(y,T(b)); h=max(float((c*r).sum()) for r in ref); s=slice(int(T(b)*SR),int(T(b+2)*SR)); m=y[s].mean(1); lo=bw(m,40,250); e=np.array([np.sqrt(np.mean(lo[int(k*B/4*SR):int((k+1)*B/4*SR)]**2)) for k in range(32)]); off=20*np.log10(e[[i for i in range(32) if i%4 in(2,3)]].mean()/e[::4].mean()); print("  bars %2d-%2d  %5.1f-%5.1f s  %6.1f LUFS  hook %.2f  off-beat bass %+.1f dB"%(b,b+1,T(b),T(b+2),M.integrated_loudness(y[s]),h,off))
