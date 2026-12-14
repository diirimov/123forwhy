import librosa, numpy as np, sys
from scipy import signal
sr=22050
y,_=librosa.load(sys.argv[1],sr=sr,offset=3.43,duration=60)
b,a=signal.butter(4,[300/(sr/2),8000/(sr/2)],'band'); y=signal.lfilter(b,a,y)
oe=librosa.onset.onset_strength(y=y,sr=sr,hop_length=128)
t,_=librosa.beat.beat_track(onset_envelope=librosa.onset.onset_strength(y=y,sr=sr),sr=sr)
BAR=4*60/140; S16=BAR/16; SW=0.54; fr=128/sr
def tstep(s): p=s//2; r=s%2; return (p*2+(SW*2 if r else 0))*S16
prof=np.zeros(16)
for bb in range(34):
    for s in range(16):
        i=int((bb*BAR+tstep(s))/fr); prof[s]+=oe[max(0,i-2):i+3].max()
prof/=prof.max()
print(f"phone: tracked {float(np.atleast_1d(t)[0]):.1f} | beats(0,4,8,12) {prof[[0,4,8,12]].round(2)} | 8th-offs(2,6,10,14) {prof[[2,6,10,14]].round(2)} | 16ths {prof[[1,3,5,7,9,11,13,15]].round(2)}")
