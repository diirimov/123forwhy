import numpy as np, librosa, soundfile as sf, os
from scipy.signal import butter, sosfilt
SR=48000; N='/tmp/claude-0/s/867732710507/scratchpad/npm/package/Sounds/Effects/'; OUT='/home/user/123forwhy/episodes/sleep_paralysis/music/samples/foley/'; os.makedirs(OUT,exist_ok=True)
bp=lambda x,lo,hi: sosfilt(butter(2,hi,'low',fs=SR,output='sos'),sosfilt(butter(2,lo,'high',fs=SR,output='sos'),x))
def save(n,y,fo=.05):
    y=y.copy(); y[:96]*=np.linspace(0,1,96); k=min(int(fo*SR),len(y)//2); y[-k:]*=np.cos(np.linspace(0,np.pi/2,k))**2
    sf.write(OUT+n+'.wav',y/np.abs(y).max()*.9,SR,subtype='PCM_16'); print(n,round(len(y)/SR,2))
# carpet steps
x,_=librosa.load(N+'Footsteps/Footsteps-Carpet-Boots.ogg',sr=SR); x=bp(x,45,7000)
e=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same')); pk=[]
o=np.argsort(-e)
for i in o:
    if all(abs(i-p)>.33*SR for p in pk) and i>.1*SR and i<len(x)-.5*SR: pk.append(i)
    if len(pk)>=8: break
pk=sorted(pk); print('steps',[round(p/SR,2) for p in pk])
for k,p in enumerate(pk[:6]):
    a=max(0,int(p-.06*SR)); save(f'step{k+1}',x[a:a+int(.26*SR)])
# mattress / fabric: carpet scuffs slowed and rounded
for k,p in enumerate(pk[:4]):
    a=max(0,int(p-.12*SR)); y=x[a:a+int(.4*SR)]; y=librosa.effects.time_stretch(librosa.resample(y,orig_sr=SR,target_sr=int(SR*1.35)),rate=.9); save(f'mattress{k+1}',bp(y,60,3200),.2)
# creaks
c,_=librosa.load(N+'Doors/Door-Creak-Short.ogg',sr=SR); c=bp(c,120,5200)
save('creak1',c[:int(.42*SR)]); save('creak2',c[int(.36*SR):int(.86*SR)])
y=np.interp(np.arange(0,len(c),.72),np.arange(len(c)),c); save('creak_low',y[:int(.7*SR)],.15)
