"""adds the Brazilian drums and the new CC0 libraries to the pool"""
import json,glob,os,numpy as np,soundfile as sf,sys
sys.path.insert(0,'.')
S=sys.argv[1]; P=S+'/pool/pool'  # python3 pool_extra.py DIR: DIR/pool from pool.py, DIR/libs = shallow clones of the freepats libraries named in ../samples/README.md, DIR/ref/episodes = the sample packs of the Blue Glow and Blue Powder episodes
def dump(kind,n,items):
    w=[x for _,x in items] if kind=='bank' else [x for l in items for x in l]; sc=float(max(np.abs(x).max() for x in w)/.95); pos=np.concatenate([[0],np.cumsum([len(x) for x in w])]).astype(int); I=dict(scale=sc)
    if kind=='bank': I['zones']=[[m,int(pos[i]),len(x)] for i,(m,x) in enumerate(items)]
    else:
        k=0;I['layers']=[]
        for l in items: I['layers'].append([[int(pos[k+i]),len(l[i])] for i in range(len(l))]);k+=len(l)
    sf.write(f'{P}/{kind}_{n}.flac',np.concatenate(w)/sc,48000,subtype='PCM_24'); json.dump(I,open(f'{P}/{kind}_{n}.json','w'))
    print(kind,n,[len(l) for l in items] if kind=='kit' else [round(m,1) for m,_ in items])
def load(f):
    I=json.load(open(f)); x,sr=sf.read(f[:-5]+'.flac'); assert sr==48000; x=x*I['scale']
    if 'zones' in I: return [(z[0],x[z[1]:z[1]+z[2]]) for z in I['zones'] if z[1] is not None]
    return [[x[z[0]:z[0]+z[1]] for z in l if z[0] is not None] for l in I['layers']]
E1=S+'/ref/episodes/deadly_blue_glow_1987/music/samples/pack'; E2=S+'/ref/episodes/deadly_blue_powder_1987/music/samples/pack'
WANT='surdo surdo_m ago_h ago_l pand_d pand_f pand_u shk_d shk_u quinto apito sn_tight tom_m timb_h timb_l tumba conga conga_m bongo_h'.split()
from samp import loud
for n in WANT:
    L=None
    for E in (E1,E2):
        f=f'{E}/kit_{n}.json'
        if not os.path.exists(f): continue
        try: q=[l for l in load(f) if l]
        except Exception as e: print('!!',n,e); continue
        q=[[x for x in l if len(x)>2400] for l in q]; q=[l for l in q if l]
        if L is None or sum(map(len,q))>sum(map(len,L)): L=q
    if L and not (n in('tumba','conga','conga_m','bongo_h','timb_h','timb_l') ):
        L=[[x/(loud(x,0,.12)+1e-9)*.1 for x in l] for l in L]; dump('kit',n,L)
# new libraries
import samp
LB=S+'/libs'
def files(pat): return sorted(glob.glob(pat))
import re
N=r'([A-G])([#b]?)(\d)'
samp.BANKS['acc']=(f'{LB}/button-accordion-HN/Button Accordion HN *.flac',rf'HN {N}\.flac',.5,.2,2.6,(.2,1.0))
samp.BANKS['uke']=(f'{LB}/ukulele1/samples/[A-G]*.flac',rf'/{N}\.flac',.15,.08,1.4,(.04,.4))
samp.BANKS['nyl']=(f'{LB}/spanish-classical-guitar/samples/*.flac',rf'/{N}\.flac',.2,.08,2.2,(.05,.45))
for n in ('acc','uke','nyl'): dump('bank',n,samp._bank(n))
W=LB+'/world-percussion/samples'; print({d:len(os.listdir(W+'/'+d)) for d in os.listdir(W)})
