import sys,time,numpy as np,onnxruntime as ort,soundfile as sf
from scipy.signal import resample_poly
src,model,nfft,out,shift=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4],int(sys.argv[5])
o=ort.SessionOptions(); o.intra_op_num_threads=1; S=ort.InferenceSession('../models/'+model+'.onnx',o); _,_,F,T=S.get_inputs()[0].shape
x,sr=sf.read(src); x44=resample_poly(x,147,160,axis=0).T.astype(np.float32); hop=1024; win=np.hanning(nfft+1)[:-1].astype(np.float32); trim=nfft//2; chunk=hop*(T-1); gen=chunk-2*trim
def st(a):
    a=np.pad(a,((0,0),(trim,trim)),mode='reflect'); i=np.arange(nfft)[None]+hop*np.arange(T)[:,None]; return np.fft.rfft(a[:,i]*win,axis=-1).transpose(0,2,1)
def ist(Z):
    fr=np.fft.irfft(Z.transpose(0,2,1),n=nfft,axis=-1)*win; y=np.zeros((2,nfft+hop*(T-1)),np.float32); w=np.zeros(y.shape[1],np.float32)
    for i in range(T): y[:,i*hop:i*hop+nfft]+=fr[:,i]; w[i*hop:i*hop+nfft]+=win**2
    return (y/np.maximum(w,1e-8))[:,trim:trim+chunk]
N=x44.shape[1]; sh=shift*gen//2; pre=trim+sh; xp=np.concatenate([np.zeros((2,pre),np.float32),x44,np.zeros((2,gen+chunk),np.float32)],1); y=np.zeros_like(xp); t=time.time()
for i in range(0,N+sh,gen):
    Z=st(xp[:,i:i+chunk])[:,:F]; z=np.stack([Z[0].real,Z[0].imag,Z[1].real,Z[1].imag])[None].astype(np.float32); r=S.run(None,{'input':z})[0][0]; Y=np.zeros((2,nfft//2+1,T),np.complex64); Y[0,:F]=r[0]+1j*r[1]; Y[1,:F]=r[2]+1j*r[3]; y[:,i+trim:i+chunk-trim]=ist(Y)[:,trim:-trim]
y=y[:,pre:pre+N]; y48=resample_poly(y,160,147,axis=1).T[:len(x)]; np.save(out,y48.astype(np.float32)); r=x[:len(y48)]-y48; print(out,'%.0fs'%(time.time()-t),'rms dB',20*np.log10(np.sqrt((y48**2).mean())+1e-9),'resid',20*np.log10(np.sqrt((r**2).mean())+1e-9),flush=True)
