"""the solved fall -> f5_fall.js: joints and frames 60 times a second"""
import pickle,sys,numpy as np,json,base64; from scipy.ndimage import gaussian_filter1d as gs; JB=60/134
def load(nm):
    out,R=pickle.load(open('mpc_%s.pkl'%nm,'rb')); return out
def table(out,b0=50.3,b1=57.0,sig=1.6):
    B=np.array([r[0] for r in out]); K=['pel','N','S0','E0','W0','S1','E1','W1','hip0','kn0','an0','hip1','kn1','an1','Fi0','Fi1']; R=['P','C','H','Hd0','Hd1','FR0','FR1','FO0','FO1','TR0','TR1']; P={k:np.array([r[2][k] for r in out]) for k in K}; Q={k:np.array([r[2][k] for r in out]) for k in R}
    return B,P,Q
if __name__=='__main__':
    for nm in sys.argv[1:]:
        out=load(nm); B,P,Q=table(out); dt=np.median(np.diff(B))*JB; print(nm,'rate',1/dt,len(B))
        for k in ('N','W0','W1','pel','kn0','E0'):
            v=np.gradient(P[k],dt,axis=0); a=np.gradient(v,dt,axis=0); sp=np.linalg.norm(v,axis=1); ac=np.linalg.norm(a,axis=1); i=ac.argmax(); print('  %-4s vmax %4.0f cm/s at %.2f  amax %6.0f at %.2f'%(k,sp.max(),B[sp.argmax()],ac.max(),B[i]))
        # sliding of what carries
        for k,g in (('W0','R'),('W1','L')):
            m=np.array([r[3].get('ha'+g,0)+r[3].get('fi'+g,0)>30 for r in out])&(B>52.8)&(B<54.1); x=P[k][m]; print('  hand',g,'carries',round(float(B[m].min()),2),'moves cm',np.ptp(x[:,0]).round(1),np.ptp(x[:,2]).round(1))
