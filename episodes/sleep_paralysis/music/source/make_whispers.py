import os, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
from scipy.signal import lfilter, resample_poly, butter, sosfilt
k=Kokoro(os.path.expanduser('~/.cache/kokoro/kokoro-v1.0.onnx'),os.path.expanduser('~/.cache/kokoro/voices-v1.0.bin'))
O='/tmp/claude-0/s/867732710507/scratchpad/nic/'; os.makedirs(O,exist_ok=True)
def whisperize(a,sr=24000,order=26,seed=1):
    # LPC vocal-tract filter of the take, excited by breath noise instead of the vocal folds: a true (unvoiced) whisper
    n=int(.022*sr);h=n//2;w=np.hanning(n);out=np.zeros(len(a)+n);r=np.random.default_rng(seed);p=np.append(a[0],a[1:]-.9*a[:-1])
    noise=r.standard_normal(len(a)+n); nrm=np.zeros(len(a)+n)
    for i in range(0,len(a)-n,h):
        s=p[i:i+n]*w; g=np.sqrt(np.mean(s**2))
        if g<1e-5: continue
        A=librosa.lpc(s+1e-7*r.standard_normal(n),order=order); A=A*(.985**np.arange(order+1))
        y=lfilter([1],A,noise[i:i+n]*1.0); y=y/np.sqrt(np.mean(y**2)+1e-12)*g; out[i:i+n]+=y*w
    y=out[:len(a)]
    y=sosfilt(butter(2,[220,9500],'band',fs=sr,output='sos'),y); return y
for name,txt,sp in [('dont_move',"Don't move.",.8),('wake_up','Wake up.',.8),('behind_you','Behind you.',.8),('its_here',"It's here.",.8),('shh','Shhh.',.8),('look_at_me','Look at me.',.8)]:
    a,sr=k.create(txt,voice='af_nicole',speed=sp,lang='en-us'); nz=np.where(np.abs(a)>.01)[0]; a=a[max(0,nz[0]-300):nz[-1]+1200]
    b=whisperize(a.astype(float),sr)
    for tag,z in (('v',a),('w',b)):
        z=resample_poly(z,2,1); z=z/np.abs(z).max()*.8; sf.write(O+f'{name}_{tag}.wav',z,48000)
        f0,vf,_=librosa.pyin(z.astype(np.float32),fmin=80,fmax=400,sr=48000); print(name,tag,round(len(z)/48000,2),'voiced',round(float(np.nanmean(vf)),2))
