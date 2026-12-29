r"""python3 originality.py LIST : longest run of identical intervals between the three new tunes and every note string written in earlier scores of this repository.
LIST holds "blob path" lines: for b in $(git for-each-ref --format="%(refname)" refs/remotes/origin); do git ls-tree -r $b; done | awk '$4 ~ /\\.py$/ {print $3, $4}' | sort -u -k1,1"""
import re,subprocess,sys; sys.path.insert(0,".")
from harl import *; import v1_devil as a, v2_harlequin as b, v3_ball as c
sh=[l.split(" ",1) for l in open(sys.argv[1]).read().splitlines()]
o=subprocess.run(["git","cat-file","--batch"],input="\n".join(x[0] for x in sh).encode(),capture_output=True).stdout
P={}; i=0
for s,p in sh:
    j=o.index(b"\n",i); n=int(o[i:j].split()[2]); P[p]=o[j+1:j+1+n].decode("utf8","ignore"); i=j+2+n
def seq(m,Ls,order): return [e["m"] for f in order for L in Ls for e in line(m.C,0,L[f])]
T={"V1":seq(a,[a.VN],range(8)),"V2":seq(b,[b.CALL],range(8)),"V2 answer":seq(b,[b.ANSW],range(8)),"V3":seq(c,[c.LD],range(8))}
def grams(q,k): d=[y-x for x,y in zip(q,q[1:])]; return {tuple(d[i:i+k]):i for i in range(len(d)-k+1)}
best={t:{} for t in T}; tot=0
S={}
for p,x in P.items():
    q=[nn(z) for z in re.findall(r"(?<![A-Za-z0-9])[A-G][#b]?[2-6](?![A-Za-z0-9])",x)]
    if len(q)>12: S[p]=q; tot+=len(q)
print(len(P),"files,",len(S),"with written tunes,",tot,"notes")
for t,q in T.items():
    for k in range(12,4,-1):
        G=grams(q,k); h=[(p,G[g]) for p,r in S.items() for g in grams(r,k) if g in G and len(set(g))>2]
        if h: print(t,"longest shared run:",k+1,"notes:",[N for N in q[h[0][1]:h[0][1]+k+1]],sorted({x[0] for x in h})[:6],len(h)); break
