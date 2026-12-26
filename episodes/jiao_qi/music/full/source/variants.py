import os,sys,numpy as np,soundfile as sf
S=np.load(os.environ["TMPJ"]+"/stems.npz"); SR=48000; D=os.environ["TMPJ"]+"/var"; os.makedirs(D,exist_ok=True)
def w(n,t0,mod,L=15.):
    a,b=int(t0*SR),int((t0+L)*SR); x=sum(S[k][a:b].astype(float)*10**(mod.get(k,0)/20) for k in S.files if not k.startswith("i_") and mod.get(k,0)>-90); x=np.tanh(x/np.abs(x).max()*1.6)*.8; sf.write(f"{D}/{n}.wav",x,SR)
w("field_base",18.5,{},8.3); w("field_noroll",18.5,{"roll":-99},8.3); w("field_nodizi",18.5,{"dizi":-99},8.3); w("field_zheng",18.5,{"roll":4,"dizi":-5},8.3)
w("heart_base",39.4,{},7.1); w("heart_noyq",39.4,{"yangqin":-99},7.1); w("heart_nolead",39.4,{"lead":-6},7.1); w("heart_nopipa",39.4,{"pipa":-99,"yangqin":-99},7.1)
