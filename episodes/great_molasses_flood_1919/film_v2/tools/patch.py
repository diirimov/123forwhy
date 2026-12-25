# patch.py FILE < edits : blocks "<<<<\nold\n====\nnew\n>>>>"; every old text must stand in the file exactly once, otherwise nothing is written
import sys,re
p=sys.argv[1]; s=open(p).read(); n=0
for a,b in re.findall(r'<<<<\n(.*?)\n====\n(.*?)\n?>>>>',sys.stdin.read(),re.S):
    c=s.count(a)
    if c!=1: sys.exit(f'NOT APPLIED: found {c} times: {a[:90]!r}')
    s=s.replace(a,b); n+=1
open(p,'w').write(s); print('edits',n)
