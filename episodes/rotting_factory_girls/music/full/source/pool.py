"""python3 pool.py [DIR]: builds one wide pool of recordings out of the sample packs of earlier episodes (origin/claude/... branches of this repository), for writing NEW notes.
../samples holds only the notes the demos play. Afterwards: export CENSUS_PACK=DIR/pool, render, then `python3 pack.py` and render once more from ../samples without CENSUS_PACK."""
import subprocess,sys,os
ROOT=subprocess.check_output(['git','rev-parse','--show-toplevel'],text=True).strip();W=sys.argv[1] if len(sys.argv)>1 else '/tmp/match_pool';os.makedirs(W+'/packs',exist_ok=True)
SRC=dict(tiny=('kind-wright-2tjxku','people_who_saw_tiny_humans/music/demos_abc'),syph=('loving-thompson-ox834f','syphilis_great_imitator/music/previews'),jack=('zealous-cerf-1j606t','jack_the_ripper_1888/music/hooks'),wolf=('vibrant-ride-u7zc39','werewolf_medicine_2019/music/demos_abc'),smile=('dazzling-mendel-8v7jrn','the_deadly_smile/music'),scrof=('inspiring-fermat-ox43s1','scrofula_kings_evil/music/previews'),episodes=('dreamy-dijkstra-lv9c3k','bird_that_counted_the_living/music/demos_abc'))
for n,(b,p) in SRC.items():
    subprocess.run(['git','-C',ROOT,'fetch','-q','--filter=blob:none','--depth=1','origin',f'+refs/heads/claude/{b}:refs/remotes/origin/claude/{b}'],check=True)
    fs=[f for f in subprocess.check_output(['git','-C',ROOT,'ls-tree','-r','--name-only',f'origin/claude/{b}','episodes/'+p],text=True).split('\n') if '/bank_' in f or '/kit_' in f];os.makedirs(f'{W}/packs/{n}',exist_ok=True)
    a=subprocess.Popen(['git','-C',ROOT,'archive',f'origin/claude/{b}',*fs],stdout=subprocess.PIPE);subprocess.run(['tar','x','-C',f'{W}/packs/{n}'],stdin=a.stdout,check=True)
os.chdir(W)
import json,glob,os,collections,numpy as np,soundfile as sf
D=collections.defaultdict(list)
for f in sorted(glob.glob('packs/*/**/*.json',recursive=True)):
    n=os.path.basename(f)[:-5]
    if n.startswith(('bank_','kit_')):D[n].append(f)
os.makedirs('pool',exist_ok=True)
def load(f):
    I=json.load(open(f));x,sr=sf.read(f[:-5]+'.flac');assert sr==48000,(f,sr);x=x*I['scale']
    return [[m,x[o:o+n]] for m,o,n in I['zones']] if 'zones' in I else [[x[o:o+n] for o,n in l] for l in I['layers']]
from concurrent.futures import ThreadPoolExecutor
def one(n):
    fs=sorted(D[n],key=lambda f:('smile' in f));L=[load(f) for f in fs];
    # base = richest shape among non-smile unless only smile
    b=L[0];used=[fs[0].split('/')[1]]
    for f,o in zip(fs[1:],L[1:]):
        if n.startswith('bank_'):
            if len(o)==len(b) and all(abs(p[0]-q[0])<.03 for p,q in zip(o,b)):
                for i in range(len(b)):
                    if len(o[i][1])>len(b[i][1]):b[i][1]=o[i][1]
                used.append(f.split('/')[1])
        elif [len(l) for l in o]==[len(l) for l in b]:
            for i,l in enumerate(o):
                for k,x in enumerate(l):
                    if len(x)>len(b[i][k]):b[i][k]=x
            used.append(f.split('/')[1])
    if n.startswith('bank_'):
        b=[z for z in b if len(z[1])>0];w=[z[1] for z in b]                       # only zones that really hold sound: the player then always finds a full one
    else:
        b=[[x for x in l if len(x)>0] for l in b];b=[l for l in b if l];w=[x for l in b for x in l]
    sc=float(max(np.abs(x).max() for x in w)/.95);pos=np.concatenate([[0],np.cumsum([len(x) for x in w])]).astype(int);I=dict(scale=sc)
    if n.startswith('bank_'):I['zones']=[[m,int(pos[i]),len(x)] for i,(m,x) in enumerate(b)]
    else:
        k=0;I['layers']=[]
        for l in b:I['layers'].append([[int(pos[k+i]),len(l[i])] for i in range(len(l))]);k+=len(l)
    sf.write(f'pool/{n}.flac',np.concatenate(w)/sc,48000,subtype='PCM_24');json.dump(I,open(f'pool/{n}.json','w'))
    if n.startswith('bank_'):return f"{n[5:]:9s} {len(b):3d} zones {b[0][0]:.0f}-{b[-1][0]:.0f} median {np.median([len(z[1]) for z in b])/48000:.2f}s "+'+'.join(used)
    return f"{n[4:]:9s} layers {[len(l) for l in b]} "+'+'.join(used)
with ThreadPoolExecutor(4) as p:
    for r in p.map(one,sorted(D)):print(r)
