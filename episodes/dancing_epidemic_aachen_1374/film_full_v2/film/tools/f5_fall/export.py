"""python3 export.py NAME OUT.js : the solved fall, 60 moments a second"""
import pickle,sys,numpy as np,base64; from scipy.ndimage import gaussian_filter1d as gs; from scipy.interpolate import CubicSpline
JB=60/134; nm,dst=sys.argv[1:3]; out,_=pickle.load(open('mpc_%s.pkl'%nm,'rb')); B=np.array([r[0] for r in out]); g=lambda k: np.array([r[2][k] for r in out]); nz=lambda v: v/np.linalg.norm(v,axis=-1,keepdims=True)
col=[]; add=lambda v,s=1.0: col.append(gs(np.asarray(v,float),s,axis=0,mode='nearest') if s else v)
pel,N=g('pel'),g('N'); P,C,H=g('P'),g('C'),g('H')
add(pel); [add(M[:,:,i],1.3 if M is H else 1.0) for M in (P,C,H) for i in (0,1)]; add(N)
for i in '01': [add(g(k+i)) for k in 'SEW']
for i in '01': [add(g(k+i)) for k in ('hip','kn','an')]
for i in '01': F=g('FO'+i); add(F[:,:,1]); add(F[:,:,2])
for i in '01':
    F=g('Hd'+i); Fr=g('FR'+i); s=1 if i=='0' else -1; hx=-F[:,:,1]; hn=F[:,:,0]*s; fx=-Fr[:,:,1]; add(hx); add(hn); add(np.arcsin(np.clip((fx*hn).sum(1),-1,1))[:,None],1.5)
ld=np.array([[r[3].get('ha'+c,0)+r[3].get('fi'+c,0) for c in 'RL'] for r in out]); add(np.clip(ld/90,0,1),2.5)
X=np.concatenate(col,1); b0,b1=50.3,56.9; n=int((b1-b0)*JB*60)+1; bb=b0+np.arange(n)/60/JB; WARP=float(sys.argv[3]) if len(sys.argv)>3 else 0; u=np.clip((bb-53.2)/1.8,0,1); bb=bb+WARP*u*u*(3-2*u); Y=CubicSpline(B,X)(np.clip(bb,B[0],B[-1])).astype('<f4')
open(dst,'w').write("// AACHEN 1374 V2 · BRUNO's fall: a body of 21 parts with weight, solved with contact and friction (f5 tools: MuJoCo, sampled control). %d moments, 60 a second, from beat %.1f; cm, y up, z to the viewer\n'use strict';\nconst F5N = %d, F5WD = %d, F5B0 = %.4f, F5D = '%s';\n"%(n,b0,n,Y.shape[1],b0,base64.b64encode(Y.tobytes()).decode())); print(Y.shape,len(open(dst).read()))
