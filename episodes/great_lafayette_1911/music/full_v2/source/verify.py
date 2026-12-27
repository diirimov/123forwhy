"""python3 verify.py : the two files as delivered: format, length, and that the first 25 seconds are the samples of the approved song"""
import soundfile as sf, numpy as np, os, glob, pyloudnorm as pyln
R=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+"/../../.."); 
for old,fs in ((f"{R}/LAFAYETTE_V2_FULL_60S.wav",sorted(glob.glob(f"{R}/LAFAYETTE_V2[AB]_*.wav"))),(f"{R}/music/full/LAFAYETTE_V2_FULL_60S_INSTRUMENTAL.wav",sorted(glob.glob(f"{R}/music/full_v2/*_INSTRUMENTAL.wav")))):
    a,_=sf.read(old,dtype="int32")
    for f in fs:
        i=sf.info(f); y,_=sf.read(f,dtype="int32"); d=np.flatnonzero((y!=a).any(1)); z=y/2**31; print("%-56s %d Hz %d ch %s %.3f s | same samples as the approved song up to %.3f s | %.1f LUFS, peak %.2f dBFS, samples at full scale %d"%(os.path.basename(f),i.samplerate,i.channels,i.subtype,i.duration,d[0]/i.samplerate,pyln.Meter(48000).integrated_loudness(z),20*np.log10(np.abs(z).max()),(np.abs(z)>.999).sum()))
