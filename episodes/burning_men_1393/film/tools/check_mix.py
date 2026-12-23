"""How much the mix adds to the approved music, and whether the music itself was moved.  python3 tools/check_mix.py"""
import soundfile as sf, numpy as np, os
F=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/..'); m=sf.read(F+'/../music/hooks/BURNING_MEN_V3_KINGS_LAST_BALL.wav',always_2d=True)[0][:720000]; x=sf.read(F+'/assets/voice/PREVIEW_MIX.wav',always_2d=True)[0]
rm=lambda a:20*np.log10(np.sqrt((a**2).mean())+1e-12); d=x-m
for a,b,k in ((3.3,7,'feast'),(7.3,10.9,'chamber'),(10.95,11.4,'flax'),(12.25,12.42,'shackle'),(12.8,14,'turn'),(14.09,14.4,'door'),(14.54,14.75,'landing')):
    i,j=int(a*48000),int(b*48000); print('%-8s music %.1f dB, effects %.1f dB'%(k,rm(m[i:j]),rm(d[i:j])))
g=[float((x[i:i+4800]*m[i:i+4800]).sum()/((m[i:i+4800]**2).sum()+1e-9)) for i in range(int(3.3*48000),719000-4800,2400)]; print('music level after 3.3 s, best fit in 100 ms windows: %.2f to %.2f dB'%(20*np.log10(min(g)),20*np.log10(max(g))), '| samples', len(x))
