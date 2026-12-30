import numpy as np, mujoco, sys, time; from ref import *
GR=dict(leg=['hpx','hpz','hpy','kn','anx','anz','toe'],armR=[],armL=[],spine=['lux','luy','luz','chx','chy','chz'],head=['hex','hey','hez'])
ARM=['shx','shz','shy','el','pro','wrf','wrd','fin']
def sched(L): b=[a for a,_ in L]; v=[c for _,c in L]; return lambda x: float(np.interp(x,b,v))
S0=dict(root=[(50.3,1.),(51.8,1.),(52.5,.55),(52.9,.18),(54.2,.12),(54.5,0),(58,0)],
 leg=[(50.3,1.6),(51.7,1.5),(52.3,.9),(53,.8),(54.2,.7),(54.5,.22),(55.0,.10),(58,.08)],
 spine=[(50.3,1.5),(52,1.3),(54.1,.9),(54.5,.35),(55.0,.16),(58,.12)],
 armR=[(50.3,1.5),(52.6,1.4),(54.1,1.1),(54.55,.34),(55.0,.12),(58,.08)],
 armL=[(50.3,1.5),(52.6,1.4),(54.05,1.1),(54.3,.30),(55.0,.10),(58,.06)],
 head=[(50.3,1.5),(54.3,1.2),(54.9,.5),(55.2,.25),(58,.2)])
def simulate(Q,B,S=S0,b0=50.3,b1=57.0,dt=.0025,mu=(.95,.95),muslip=.35,slipat=54.12,FM=700.,TM=260.,rec=1/120,lag=.0,noise=None):
    m=make(dt=dt,mu_hand=mu); d=mujoco.MjData(m); fs={k:sched(v) for k,v in S.items()}; act={m.actuator(i).name:i for i in range(m.nu)}; grp=np.empty(m.nu,object)
    for n,i in act.items():
        b=n[:-1] if n[-1] in 'RL' else n; grp[i]='armR' if b in ARM and n[-1]=='R' else 'armL' if b in ARM else 'spine' if n in GR['spine'] else 'head' if n in GR['head'] else 'leg'
    g0,p0,f0=m.actuator_gainprm.copy(),m.actuator_biasprm.copy(),m.actuator_forcerange.copy(); qa=np.array([m.joint(m.actuator(i).name).qposadr[0] for i in range(m.nu)]); hl=m.geom('palmL').id,m.geom('fingL').id
    from scipy.interpolate import CubicSpline
    Qc=Q.copy()
    for i in range(1,len(Qc)):
        if Qc[i,3:7]@Qc[i-1,3:7]<0: Qc[i,3:7]*=-1
    sp=CubicSpline(B,Qc); q=lambda b: sp(np.clip(b,B[0],B[-1]))
    q0=q(b0); q0[3:7]/=np.linalg.norm(q0[3:7]); q1=q(b0+.01); q1[3:7]/=np.linalg.norm(q1[3:7]); d.qpos[:]=q0; v=np.zeros(m.nv); mujoco.mj_differentiatePos(m,v,.01*JB,q0,q1); d.qvel[:]=v; mujoco.mj_forward(m,d); pid=m.body('pelvis').id; out=[]; T=(b1-b0)*JB; n=int(T/dt); nr=int(round(rec/dt)); names=[m.body(i).name for i in range(m.nbody)]
    for k in range(n):
        b=b0+k*dt/JB
        if k%4==0:
            for i in range(m.nu): s=fs[grp[i]](b); kv=s**.7; m.actuator_gainprm[i,0]=g0[i,0]*s; m.actuator_biasprm[i,1]=p0[i,1]*s; m.actuator_biasprm[i,2]=p0[i,2]*kv; m.actuator_forcerange[i]=f0[i]*s
            for h in hl: m.geom_friction[h,0]=muslip if b>slipat else mu[1]
            mujoco.mj_setConst(m,mujoco.MjData(m)) if False else None
        r=q(b); d.ctrl[:]=r[qa]+(noise(b) if noise else 0); a=fs['root'](b)
        if a>0:
            r2=q(b+.01); vr=(r2[:3]-r[:3])/(.01*JB); e=r[:3]-d.qpos[:3]; F=9000*e+900*(vr-d.qvel[:3]); L=np.linalg.norm(F); F*=min(1,FM*a/max(L,1e-9)); R=np.zeros(9); qq=r[3:7]/np.linalg.norm(r[3:7]); dq=np.zeros(3); mujoco.mju_subQuat(dq,qq,d.qpos[3:7]); Tq=900*dq-70*d.qvel[3:6]; Rb=d.xmat[pid].reshape(3,3); Tq=Rb@Tq; L=np.linalg.norm(Tq); Tq*=min(1,TM*a/max(L,1e-9)); d.xfrc_applied[pid,:3]=F; d.xfrc_applied[pid,3:]=Tq
        else: d.xfrc_applied[pid]=0
        if k%nr==0:
            mujoco.mj_forward(m,d); cf={}
            for c in range(d.ncon):
                f=np.zeros(6); mujoco.mj_contactForce(m,d,c,f); con=d.contact[c]; 
                if con.geom1==m.geom('floor').id: nm=names[m.geom_bodyid[con.geom2]]; cf[nm]=cf.get(nm,0)+f[0]
            out.append((b,d.qpos.copy(),points(m,d),cf,np.linalg.norm(d.xfrc_applied[pid,:3])))
        mujoco.mj_step(m,d)
    return m,out
def report(out):
    t0={}
    for b,q,o,cf,a in out:
        for k,v in cf.items():
            if v>25 and b>52: t0.setdefault(k,b)
    print('first contact after 52:',{k:round(v,2) for k,v in sorted(t0.items(),key=lambda x:x[1])})
    H=[(b,cf.get('haL',0)+cf.get('fiL',0),cf.get('haR',0)+cf.get('fiR',0),cf.get('chest',0)+cf.get('uaL',0)+cf.get('lum',0)+cf.get('pelvis',0),cf.get('head',0),a) for b,q,o,cf,a in out]
    print('b, hand L, hand R, trunk, head N, assist'); 
    for r in H[::24]: 
        if r[0]>52: print(' '.join('%6.2f'%r[0:1]+' %5.0f'*5%r[1:] for r in [r]))
def showo(out,path,b0,b1,n=20,cols=10,sc=.21,cam=None):
    bs=[r[0] for r in out]; F=[];C=[];L=[]
    for b in np.linspace(b0,b1,n): i=int(np.argmin(np.abs(np.array(bs)-b))); F.append(out[i][2]); C.append(cam or camera(bs[i])); L.append('%.2f'%bs[i])
    strip(F,C,L,sc=sc,cols=cols).save(path)
if __name__=='__main__':
    m,B,Q=track(); t=time.time(); m,out=simulate(Q,B); print('%.1f s'%(time.time()-t)); report(out); showo(out,'../sim.png',50.4,56.4,36,9,.23)
