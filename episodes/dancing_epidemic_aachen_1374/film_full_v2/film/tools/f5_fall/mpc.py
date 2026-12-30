"""the fall found by trying: at every twentieth of a second some hundred ways of using the muscles for the next half second are simulated, the best are mixed. Weight, contact, friction and the limits of strength are never cheated; a help at the hips (root) keeps him on the way while he still stumbles and is gone when he falls."""
import numpy as np, mujoco, sys, time, pickle, os; from multiprocessing import Pool; from ref import *; from sim import sched, ARM, GR, report, showo; from scipy.interpolate import CubicSpline
DT=1/300; SEG=15                                                       # 0.05 s
class Eng:
    def __init__(s,Q,B,S,mu,muslip,slipat,FM,TM,W):
        s.m=make(dt=DT,mu_hand=mu); m=s.m; s.d=mujoco.MjData(m); s.fs={k:sched(v) for k,v in S.items()}; s.G=['leg','armR','armL','spine','head']; s.gi=np.zeros(m.nu,int); s.nm=[m.actuator(i).name for i in range(m.nu)]
        for i,n in enumerate(s.nm): b=n[:-1] if n[-1] in 'RL' else n; s.gi[i]=s.G.index('armR' if b in ARM and n[-1]=='R' else 'armL' if b in ARM else 'spine' if n in GR['spine'] else 'head' if n in GR['head'] else 'leg')
        s.g0,s.p0,s.f0=m.actuator_gainprm.copy(),m.actuator_biasprm.copy(),m.actuator_forcerange.copy(); s.qa=np.array([m.joint(n).qposadr[0] for n in s.nm]); s.hl=[m.geom('palmL').id,m.geom('fingL').id]; s.mu=mu; s.ms=muslip; s.sa=slipat; s.FM=FM; s.TM=TM; s.pid=m.body('pelvis').id
        Qc=Q.copy()
        for i in range(1,len(Qc)):
            if Qc[i,3:7]@Qc[i-1,3:7]<0: Qc[i,3:7]*=-1
        s.sp=CubicSpline(B,Qc); s.B=B; s.rng=m.jnt_range[[m.joint(n).id for n in s.nm]]
        # what is compared: joints of the body
        s.pb=[m.body(n).id for n in ('pelvis','chest','head','uaR','uaL','faR','faL','haR','haL','fiR','fiL','shR','shL','foR','foL')]; s.rb=[m.body(n).id for n in ('pelvis','chest','head','haR','haL','foR','foL')]; s.W={k:sched(v) for k,v in W.items()}; s.cache={}
    def q(s,b): return s.sp(np.clip(b,s.B[0],s.B[-1]))
    def refk(s,k,b):
        if k not in s.cache:
            d=mujoco.MjData(s.m); q=s.q(b); q[3:7]/=np.linalg.norm(q[3:7]); d.qpos[:]=q; mujoco.mj_kinematics(s.m,d); w=np.array([s.W[n](b) for n in ('pel','chest','head','sR','sL','eR','eL','hR','hL','hR','hL','kR','kL','fR','fL')]); wr=np.array([s.W[n](b) for n in ('Rp','Rc','Rh','RhR','RhL','RfR','RfL')]); r2=s.q(b+.01); s.cache[k]=(q,(r2[:3]-q[:3])/(.01*JB),d.xpos[s.pb].copy(),d.xmat[s.rb].copy(),w,wr,{g:s.fs[g](b) for g in s.fs})
        return s.cache[k]
    def run(s,st,k0,off,n,rec=False):
        """state st at step k0, off(k) offsets of the aims of the muscles; n steps -> cost, state, record"""
        m,d=s.m,s.d; d.qpos[:]=st[0]; d.qvel[:]=st[1]; d.qacc_warmstart[:]=st[2]; J=0.; out=[]
        for k in range(k0,k0+n):
            b=B0S+k*DT/JB; kk=k-k%3
            if k%3==0 or k==k0:
                qr,vr,X,RR,w,wr,fv=s.refk(kk,B0S+kk*DT/JB); sc=np.array([fv[g] for g in s.G])[s.gi]; m.actuator_gainprm[:,0]=s.g0[:,0]*sc; m.actuator_biasprm[:,1]=s.p0[:,1]*sc; m.actuator_biasprm[:,2]=s.p0[:,2]*sc**.7; m.actuator_forcerange[:]=s.f0*sc[:,None]; mf=s.ms if b>s.sa else s.mu[1]; m.geom_friction[s.hl[0],0]=m.geom_friction[s.hl[1],0]=mf; d.ctrl[:]=np.clip(qr[s.qa]+off(k),s.rng[:,0]-.3,s.rng[:,1]+.3); a=fv['root']
                if a>0:
                    mujoco.mj_kinematics(m,d); F=9000*(qr[:3]-d.qpos[:3])+900*(vr-d.qvel[:3]); L=np.linalg.norm(F); F*=min(1,s.FM*a/max(L,1e-9)); dq=np.zeros(3); mujoco.mju_subQuat(dq,qr[3:7],d.qpos[3:7]); Tq=d.xmat[s.pid].reshape(3,3)@(900*dq-70*d.qvel[3:6]); L=np.linalg.norm(Tq); Tq*=min(1,s.TM*a/max(L,1e-9)); d.xfrc_applied[s.pid,:3]=F; d.xfrc_applied[s.pid,3:]=Tq
                else: d.xfrc_applied[s.pid]=0
            mujoco.mj_step(m,d)
            if k%3==2 and not rec: J+=(w*np.minimum(((d.xpos[s.pb]-X)**2).sum(1),.25)).sum()+(wr*(6-2*(d.xmat[s.rb]*RR).sum(1))).sum()*.02
            if rec: out.append((b+DT/JB,d.qpos.copy(),np.linalg.norm(d.xfrc_applied[s.pid,:3])))
        return J,(d.qpos.copy(),d.qvel.copy(),d.qacc_warmstart.copy()),out
B0S=50.3; ENG=None; KN=SEG                                             # knots of the control: every 0.05 s, straight between
def init(a): global ENG; ENG=Eng(*a)
def offs(P,k0):
    def f(k): x=(k-k0)/KN; i=min(int(x),len(P)-2); u=min(1,x-i); return P[i]*(1-u)+P[i+1]*u
    return f
def job(a): st,k0,P,n=a; return ENG.run(st,k0,offs(P,k0),n)[0]
SIG=dict(shx=.30,shz=.28,shy=.25,el=.30,pro=.25,wrf=.25,wrd=.15,fin=.15,hpx=.20,hpz=.14,hpy=.12,kn=.22,anx=.18,anz=.10,toe=.05,lux=.12,luy=.12,luz=.12,chx=.12,chy=.12,chz=.12,hex=.18,hey=.2,hez=.15)
def solve(Q,B,S,W,b1=57.0,mu=(.95,.95),muslip=.35,slipat=54.12,FM=600.,TM=230.,H=9,N=120,IT=4,seed=1,verbose=1):
    a=(Q,B,S,mu,muslip,slipat,FM,TM,W); E=Eng(*a); m=E.m; q0=E.q(B0S); q0[3:7]/=np.linalg.norm(q0[3:7]); q1=E.q(B0S+.01); q1[3:7]/=np.linalg.norm(q1[3:7]); v=np.zeros(m.nv); mujoco.mj_differentiatePos(m,v,.01*JB,q0,q1); st=(q0,v,np.zeros(m.nv)); sg=np.array([SIG[n[:-1] if n[-1] in 'RL' else n] for n in E.nm]); rs=np.random.RandomState(seed); P=np.zeros((H+1,m.nu)); R=[]; n=int((b1-B0S)*JB/DT/SEG); t=time.time()
    with Pool(4,initializer=init,initargs=(a,)) as pool:
        for g in range(n):
            k0=g*SEG; sig=sg*.8; mean=P.copy(); best=None
            for it in range(IT):
                Z=rs.randn(N,H+1,m.nu); Z[:,1:-1]=.25*Z[:,:-2]+.5*Z[:,1:-1]+.25*Z[:,2:]; Z*=1.4; C=mean[None]+Z*sig*(.75**it); C[0]=mean; C[1]=mean*.7
                if g: C[:,0]=P[0]
                J=np.array(pool.map(job,[(st,k0,c_,H*SEG) for c_ in C],chunksize=6)); J=J+.05*((C/sg)**2).mean((1,2)); ix=np.argsort(J)[:max(4,N//10)]; w=np.exp(-(J[ix]-J[ix[0]])/(.3*(J[ix[-1]]-J[ix[0]])+1e-9)); mean=(C[ix]*w[:,None,None]).sum(0)/w.sum()
                if best is None or J[ix[0]]<best[0]: best=(J[ix[0]],C[ix[0]].copy())
            Jm=E.run(st,k0,offs(mean,k0),H*SEG)[0]; P=mean if Jm<best[0]*1.02 else best[1]; _,st,o=E.run(st,k0,offs(P,k0),SEG,rec=True); R+=o; P=np.concatenate([P[1:],P[-1:]*.8])
            if verbose and g%8==0: print('b %.2f cost %.3f (mean %.3f) t %.0f'%(B0S+k0*DT/JB,best[0],Jm,time.time()-t),flush=True)
    return E,R
def expand(E,R):
    m=E.m; d=mujoco.MjData(m); names=[m.body(i).name for i in range(m.nbody)]; out=[]; fl=m.geom('floor').id
    for j,(b,q,a) in enumerate(R):
        if j%3: continue
        d.qpos[:]=q; mujoco.mj_forward(m,d); cf={}
        for c_ in range(d.ncon):
            f=np.zeros(6); mujoco.mj_contactForce(m,d,c_,f); con=d.contact[c_]
            if con.geom1==fl: nm=names[m.geom_bodyid[con.geom2]]; cf[nm]=cf.get(nm,0)+f[0]
        out.append((b,q,points(m,d),cf,a))
    return out
S1=dict(root=[(50.3,1.),(51.6,.8),(52.3,.55),(52.7,.25),(53.0,.10),(54.0,.05),(54.3,0),(58,0)],
 leg=[(50.3,1.6),(51.7,1.4),(52.3,.8),(53,.7),(54.3,.55),(54.5,.18),(55.0,.10),(58,.07)],
 spine=[(50.3,1.5),(52,1.3),(54.2,.9),(54.5,.32),(55.0,.16),(58,.12)],
 armR=[(50.3,1.5),(52.6,1.4),(54.2,1.0),(54.5,.34),(54.8,.16),(55.0,.10),(58,.07)],
 armL=[(50.3,1.5),(52.6,1.4),(54.08,1.0),(54.35,.24),(54.7,.10),(55.0,.08),(58,.05)],
 head=[(50.3,1.5),(54.3,1.2),(54.9,.6),(55.2,.25),(58,.2)])
c=lambda v:[(50,v),(58,v)]
W1=dict(pel=c(3),chest=c(3),head=c(4),sR=c(1),sL=c(1),eR=c(1),eL=c(1),hR=[(50,2),(52,3),(52.5,8),(54.3,8),(55,3),(58,2)],hL=[(50,2),(52,3),(52.5,8),(54.3,8),(55,3),(58,2)],kR=[(50,1.5),(52.3,3),(58,2)],kL=[(50,1.5),(52.3,3),(58,2)],fR=[(50,3),(52.3,3),(53,1),(58,1)],fL=[(50,3),(52.3,3),(53,1),(58,1)],Rp=c(1.5),Rc=c(2),Rh=[(50,1.5),(54.3,2),(55,4),(58,4)],RhR=[(50,.3),(52.4,1.5),(58,1)],RhL=[(50,.3),(52.4,1.5),(58,1)],RfR=c(.5),RfL=c(.5))
if __name__=='__main__':
    m,B,Q=track(); kw=dict(N=int(os.environ.get('N',80)),IT=int(os.environ.get('IT',3)),seed=int(os.environ.get('SEED',1))); E,R=solve(Q,B,S1,W1,**kw); out=expand(E,R); nm=os.environ.get('NAME','a'); pickle.dump((out,R),open('mpc_%s.pkl'%nm,'wb')); report(out); showo(out,'../mpc_%s.png'%nm,50.4,56.4,36,9,.23)
