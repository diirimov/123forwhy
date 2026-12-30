import json,numpy as np,mujoco,sys; from model import *; from ik import *; from view import *
D=json.load(open('../weak.json'))['out']; V=np.array
def targets(r):
    T=[('p','pelvis',(0,0,0),V(r['pel'])/100,3),('R','pelvis',V(r['P']).T,2),('R','chest',V(r['C']).T,2),('p','head',(0,0,0),V(r['N'])/100,1.5),('R','head',V(r['H']).T,1.5)]
    for i,n in enumerate('RL'):
        fr=V([V(r['side'][i])-V(r['ball'][i]),V(r['top'][i])-V(r['ball'][i]),V(r['ball'][i])-V(r['heel'][i])]); fr=(fr/np.linalg.norm(fr,axis=1,keepdims=True)).T
        T+=[('p','fo'+n,(0,0,0),V(r['an'][i])/100,4),('R','fo'+n,fr,2),('p','sh'+n,(0,0,0),V(r['kn'][i])/100,1),('p','ha'+n,(0,0,0),V(r['W'][i])/100,2),('p','fa'+n,(0,0,0),V(r['E'][i])/100,1.2),('R','ha'+n,handR(r['hx'][i],r['hn'][i],i),.5),('q','fin'+n,.5,.5),('q','toe'+n,max(0,r['pt'][i]),1)]
    return T
def run(b0=49.4,b1=51.4,fps=120):
    m=make(); K=IK(m); q=K.nom.copy(); q[:3]=V(D[0]['pel'])/100; B=[]; Q=[]
    for r in D:
        if r['b']<b0-.01 or r['b']>b1: continue
        q=K.solve(q,targets(r),it=60 if not Q else 8); Q.append(q.copy()); B.append(r['b'])
    return m,np.array(B),np.array(Q)
if __name__=='__main__':
    m,B,Q=run(); np.savez('dance_q.npz',B=B,Q=Q); d=mujoco.MjData(m); F=[]; E=[]
    for b,q in zip(B,Q):
        d.qpos[:]=q; mujoco.mj_forward(m,d); o=points(m,d); r=min(D,key=lambda r:abs(r['b']-b)); E.append([np.linalg.norm(o[k]-V(r[a][i] if i is not None else r[a])) for k,a,i in (('W0','W',0),('W1','W',1),('an0','an',0),('an1','an',1),('N','N',None),('pel','pel',None))]); F.append(o)
    print('max err cm',np.max(E,0).round(2)); ix=range(0,len(B),6); strip([F[i] for i in ix],[Cam(x=0)]*len(ix),['%.2f'%B[i] for i in ix],sc=.2,cols=10).save('../dance.png')
