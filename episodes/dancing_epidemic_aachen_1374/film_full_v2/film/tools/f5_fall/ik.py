import mujoco, numpy as np
nz=lambda v: np.asarray(v,float)/np.linalg.norm(v)
class IK:
    def __init__(s,m):
        s.m=m; s.d=mujoco.MjData(m); s.nom=s.d.qpos.copy(); s.free=[0,1,2,3,4,5]; s.lo=np.full(m.nv,-1e9); s.hi=np.full(m.nv,1e9); s.qa=np.zeros(m.nv,int)-1
        for j in range(m.njnt):
            if m.jnt_type[j]!=0: v=m.jnt_dofadr[j]; s.qa[v]=m.jnt_qposadr[j]; s.lo[v],s.hi[v]=m.jnt_range[j]
        s.wn=np.full(m.nv,.02); s.wn[:6]=0
        for n,w in dict(clyR=.8,clyL=.8,clzR=.8,clzL=.8,lux=.05,luy=.08,luz=.08,chx=.05,chy=.08,chz=.08,hex=.03,hey=.03,hez=.05,wrdR=.06,wrdL=.06,toeR=.05,toeL=.05,finR=.3,finL=.3,shyR=.03,shyL=.03,proR=.03,proL=.03,hpyR=.05,hpyL=.05,anzR=.05,anzL=.05).items(): s.wn[m.joint(n).dofadr[0]]=w
        s.wn[[m.joint(n).dofadr[0] for n in ('clyR','clyL','clzR','clzL')]]=3
    def solve(s,q0,T,it=12,vel=.15,qprev=None):
        """T: list of ('p', body, local, target, w) | ('R', body, R, w) | ('q', joint, value, w)"""
        m,d=s.m,s.d; d.qpos[:]=q0; qp=q0 if qprev is None else qprev
        for k in range(it):
            mujoco.mj_fwdPosition(m,d); H=np.zeros((m.nv,m.nv)); g=np.zeros(m.nv); jp=np.zeros((3,m.nv)); jr=np.zeros((3,m.nv))
            for t in T:
                if t[0]=='p':
                    b=m.body(t[1]).id; x=d.xpos[b]+d.xmat[b].reshape(3,3)@np.asarray(t[2]); mujoco.mj_jac(m,d,jp,None,x,b); w=np.asarray(t[4],float)*np.ones(3); e=np.asarray(t[3])-x; H+=(jp.T*w**2)@jp*100; g+=(jp.T*w**2)@e*100
                elif t[0]=='R':
                    b=m.body(t[1]).id; R=d.xmat[b].reshape(3,3); mujoco.mj_jac(m,d,None,jr,d.xpos[b],b); E=t[2]@R.T; a=np.arccos(np.clip((np.trace(E)-1)/2,-1,1)); v=np.array([E[2,1]-E[1,2],E[0,2]-E[2,0],E[1,0]-E[0,1]]); e=v*(.5 if a<1e-4 else a/(2*np.sin(a)+1e-9)); w=t[3]; H+=(jr.T*w**2)@jr*4; g+=(jr.T*w**2)@e*4
                elif t[0]=='q':
                    j=m.joint(t[1]); v=j.dofadr[0]; H[v,v]+=t[3]**2; g[v]+=t[3]**2*(t[2]-d.qpos[j.qposadr[0]])
            for v in range(6,m.nv):
                q=d.qpos[s.qa[v]]; w=s.wn[v]; H[v,v]+=w; g[v]+=w*(s.nom[s.qa[v]]-q); H[v,v]+=vel*.2; g[v]+=vel*.2*(qp[s.qa[v]]-q)
                if q<s.lo[v]: H[v,v]+=50; g[v]+=50*(s.lo[v]-q)
                if q>s.hi[v]: H[v,v]+=50; g[v]+=50*(s.hi[v]-q)
            dq=np.linalg.solve(H+np.eye(m.nv)*1e-2,g); n=np.abs(dq).max(); dq*=min(1,.5/max(n,1e-9)); mujoco.mj_integratePos(m,d.qpos,dq,1.0)
            if n<1e-4: break
        return d.qpos.copy()
def frame(yaw,pitch=0,roll=0):
    """heading (0 to the viewer, + to the viewer's right), pitch + bows forward, roll + leans to his left"""
    cy,sy=np.cos(yaw),np.sin(yaw); Ry=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]); cp,sp=np.cos(pitch),np.sin(pitch); Rx=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]); cr,sr=np.cos(-roll),np.sin(-roll); Rz=np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]]); return Ry@Rz@Rx if False else Ry@Rx@Rz
def handR(fing,palm,i):
    """fingers along fing, palm looks along palm -> frame of the hand body (fingers -y, palm +x for the right hand (0), -x for the left)"""
    f=nz(fing); p=np.asarray(palm,float); p=nz(p-f*(p@f)); y=-f; x=p if i==0 else -p; z=np.cross(x,y); return np.stack([x,y,z],1)
