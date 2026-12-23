import json,glob,sys,os
names={l.split()[0]:l.split(None,1)[1].strip() for l in open(sys.argv[1]+"/beatfiles.txt")}
def seq(n): 
    n=sorted(n,key=lambda z:(z["t"],-z["midi"])); o=[]
    for z in n:
        if o and z["t"]-o[-1][0]<.03: continue
        o.append((z["t"],z["midi"]))
    return o
def cells(q,beat): return [(round(b[1]-a[1]),round((b[0]-a[0])/beat*4)) for a,b in zip(q,q[1:])]
def lines(p):
    try: d=json.load(open(p))
    except Exception: return
    if not isinstance(d,dict): return
    bpm=d.get("bpm") or (d.get("meta") or {}).get("bpm")
    if not bpm or isinstance(bpm,(dict,list)): return
    N=d.get("notes") or d.get("melody") or {}
    if isinstance(N,list): N={"melody":N}
    if not isinstance(N,dict): return
    for k,v in N.items():
        if k in("bass",) or not isinstance(v,list) or len(v)<5 or not isinstance(v[0],dict): continue
        try: v=[dict(t=z.get("t",z.get("time")),midi=z.get("midi",z.get("pitch"))) for z in v]; yield k,cells(seq(v),60/float(bpm))
        except Exception: continue
lib=[(names.get(os.path.basename(p)[:-5],p),k,c) for p in glob.glob(sys.argv[1]+"/beats/*.json") for k,c in lines(p)]
T=[(0,76),(3,76),(6,76),(8,83),(12,81),(14,79),(16,78),(18,79),(20,78),(22,75),(24,76)]; T2=[(0,76),(3,76),(6,76),(8,88),(12,87),(14,84),(16,83),(18,81),(20,79),(22,78),(24,76)]
for n,q in(("TETANUS call",T),("TETANUS answer",T2)): lib.append((n,"lead",[(b[1]-a[1],b[0]-a[0]) for a,b in zip(q,q[1:])]))
print(len(lib),"stored lines")
def run(a,b):
    best=0;pd=[0]*(len(b)+1)
    for x in a:
        nd=[0]*(len(b)+1)
        for j,y in enumerate(b):
            if x==y: nd[j+1]=pd[j]+1; best=max(best,nd[j+1])
        pd=nd
    return best
mine={k:[c for n,c in lines(f"{sys.argv[2]}/cues/THE_DEADLY_SMILE_{k}_BEATS.json") if n=="lead"][0] for k in "ABC"}
for k,c in mine.items():
    r=sorted(((run(c,l),n,kk) for n,kk,l in lib),reverse=True)[:3]; print(k,"longest shared interval+rhythm run:",r)
print({x+y:run(mine[x],mine[y]) for x,y in("AB","AC","BC")})
import re
d=json.load(open(sys.argv[2]+"/cues/THE_DEADLY_SMILE_B_BEATS.json")); q=seq(d["notes"]["lead"]); c=cells(q,60/d["bpm"]); l=[l for n,k,l in lib if "family_that" in n and k=="melody"]
for i in range(len(c)-5):
    if any(l_[j:j+6]==c[i:i+6] for l_ in l for j in range(len(l_))): print("B 6-run starts at %.2f s, bar %d"%(q[i][0],int(q[i][0]/(240/132))+1), c[i:i+6])
