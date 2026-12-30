import numpy as np, mujoco, sys; from scipy.interpolate import PchipInterpolator, CubicSpline; from model import *; from ik import *; from view import *
V=np.array; D2=np.pi/180; PSI=72*D2; d_=V([np.sin(PSI),0,np.cos(PSI)]); l_=V([np.cos(PSI),0,-np.sin(PSI)]); U=V([0,1.,0])
def G(t,l=0,y=0): return V([0,0,2.])+d_*t+l_*l+U*y          # a place on the stones: t along the way of the fall, l to his left, y up
def YZ(Y,Z): Y=nz(Y); Z=nz(V(Z,float)-Y*(V(Z,float)@Y)); return np.stack([np.cross(Y,Z),Y,Z],1)
def quat(R): q=np.zeros(4); mujoco.mju_mat2Quat(q,R.flatten()); return q
def rotK(L):
    b=[k[0] for k in L]; Q=[]
    for k in L:
        R=k[1] if isinstance(k[1],np.ndarray) else frame(*[v*D2 for v in k[1]]); q=quat(R)
        if Q and q@Q[-1]<0: q=-q
        Q.append(q)
    f=PchipInterpolator(b,V(Q)); 
    def g(x): q=f(np.clip(x,b[0],b[-1])); R=np.zeros(9); mujoco.mju_quat2Mat(R,q/np.linalg.norm(q)); return R.reshape(3,3)
    return g
def posK(L): b=[k[0] for k in L]; f=PchipInterpolator(b,V([k[1] for k in L],float)); return lambda x: f(np.clip(x,b[0],b[-1]))
def num(L): b=[k[0] for k in L]; f=PchipInterpolator(b,[float(k[1]) for k in L]); return lambda x: float(f(np.clip(x,b[0],b[-1])))
def track(b0=49.6,b1=57.2,fps=60,keys=None,verbose=1):
    m=make(); K=IK(m); Z=np.load('dance_q.npz'); B=np.arange(b0,b1,1/fps/JB); Q=[]; import keys as KY; k=KY.keys(); dq=lambda b: V([np.interp(b,Z['B'],Z['Q'][:,i]) for i in range(m.nq)]); q=dq(b0); d=mujoco.MjData(m); sw=lambda a,c,x: (lambda u:u*u*(3-2*u))(np.clip((x-a)/(c-a),0,1))
    for b in B:
        if b<KY.B0: q=dq(b); q[3:7]/=np.linalg.norm(q[3:7]); Q.append(q); continue
        T=[('p','pelvis',(0,0,0),k['pel'](b)/100,2.0),('R','pelvis',k['P'](b),1.2),('R','chest',k['C'](b),1.2),('R','head',k['H'](b),1.2)]
        for i,n in enumerate('RL'):
            T+=[('p','ha'+n,(0,0,0),k['W%d'%i](b)/100,2.5),('R','ha'+n,k['Hd%d'%i](b),1.0),('p','fo'+n,(0,-.105,.12),k['ball%d'%i](b)/100,2.5),('R','fo'+n,k['FO%d'%i](b),.7),('q','fin'+n,k['fin%d'%i](b),1.2),('q','toe'+n,k['toe%d'%i](b),.6)]
            w=k['wk%d'%i](b)
            if w>.02: T.append(('p','sh'+n,(0,0,0),k['kn%d'%i](b)/100,2.5*w))
            w=k['we%d'%i](b)
            if w>.02: T.append(('p','fa'+n,(0,0,0),k['E%d'%i](b)/100,1.2*w))
        q1=K.solve(q,T,it=10); u=sw(KY.B0,KY.B0+.5,b)
        if u<1:
            a=dq(min(b,51.35)); c=q1.copy(); c[:]=a*(1-u)+q1*(u); qa,qb=a[3:7],q1[3:7]; qb=qb if qa@qb>0 else -qb; c[3:7]=qa*(1-u)+qb*u; c[3:7]/=np.linalg.norm(c[3:7]); Q.append(c)
        else: Q.append(q1.copy())
        q=q1
    return m,B,np.array(Q)
JB=60/134
def camera(b): f=lambda L: float(PchipInterpolator([a for a,_ in L],[v for _,v in L])(np.clip(b,L[0][0],L[-1][0]))); return Cam(x=f([(50,0),(51,8),(52.6,46),(53.6,66),(57,68)]),y=f([(50,100),(53,92),(57,90)]),z=f([(50,372),(53,390),(57,380)]),f=1980,hy=740)
def show(m,B,Q,out,b0,b1,n=20,cols=10,sc=.21,cam=None):
    d=mujoco.MjData(m); F=[]; C=[]; L=[]
    for b in np.linspace(b0,b1,n): i=int(np.argmin(abs(B-b))); d.qpos[:]=Q[i]; mujoco.mj_forward(m,d); F.append(points(m,d)); C.append(cam or camera(B[i])); L.append('%.2f'%B[i])
    strip(F,C,L,sc=sc,cols=cols).save(out)
if __name__=='__main__':
    m,B,Q=track(); np.savez('ref.npz',B=B,Q=Q); show(m,B,Q,'../ref.png',50.4,55.9,34,9,.23)
