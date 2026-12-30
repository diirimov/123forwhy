r"""python3 originality.py LIST : longest run of identical intervals (and, stricter, identical intervals in the same
rhythm) between the three new tunes and every note string written in earlier scores of this repository.
LIST holds "blob path" lines:
  for b in $(git for-each-ref --format="%(refname)" refs/remotes/origin); do git ls-tree -r $b; done |
      awk '$4 ~ /\.py$/ && $4 !~ /poisoned_candy/ {print $3, $4}' | sort -u -k1,1 > LIST   (then git fetch the blobs)"""
import re, subprocess, sys
sys.path.insert(0, ".")
from candy import *
import v1_shop as a, v2_waltz as b, v3_sweet as c

sh = [l.split(" ", 1) for l in open(sys.argv[1]).read().splitlines()]
o = subprocess.run(["git", "cat-file", "--batch"], input="\n".join(x[0] for x in sh).encode(), capture_output=True).stdout
P, i = {}, 0
for s, p in sh:
    j = o.index(b"\n", i)
    head = o[i:j].split()
    if head[-1] == b"missing":
        i = j + 1
        continue
    n = int(head[2])
    P[p] = o[j + 1:j + 1 + n].decode("utf8", "ignore")
    i = j + 2 + n


def seq(C, tables, order):
    return [e["m"] for f in order for T in tables if f in T for e in line(C, 0, T[f])]


T = {"V1": seq(a.C, [a.LEAD], a.FORM[:6]), "V2": seq(b.C, [b.LEAD], b.FORM[:6]), "V3": seq(c.C, [c.BOX, c.ANSWER], c.FORM[:6])}


def grams(q, k):
    d = [y - x for x, y in zip(q, q[1:])]
    return {tuple(d[i:i + k]): i for i in range(len(d) - k + 1)}


S_, tot = {}, 0
for p, x in P.items():
    q = [nn(z) for z in re.findall(r"(?<![A-Za-z0-9])[A-G][#b]?[2-7](?![A-Za-z0-9])", x)]
    if len(q) > 12:
        S_[p] = q
        tot += len(q)
print(len(P), "score files,", len(S_), "with written tunes,", tot, "notes")
for name, q in T.items():
    for k in range(14, 3, -1):
        G = grams(q, k)
        h = [(p, G[g]) for p, r in S_.items() for g in grams(r, k) if g in G and len(set(g)) > 2]
        if h:
            print(name, "longest shared run:", k + 1, "notes:", q[h[0][1]:h[0][1] + k + 1], sorted({x[0] for x in h})[:6], len(h))
            break
