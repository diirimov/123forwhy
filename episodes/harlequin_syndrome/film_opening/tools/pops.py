#!/usr/bin/env python3
"""pops.py VIDEO [START_FRAME] : finds blocks that jump for one frame only (a drawing that changes its topology). Cuts are skipped."""
import sys, subprocess, numpy as np
f, s0 = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 0
raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=216:384,format=gray','-f','rawvideo','-'],capture_output=True).stdout
a = np.frombuffer(raw,np.uint8).reshape(-1,384,216).astype(np.float32); d = np.abs(a[1:]-a[:-1]); b = d.reshape(-1,24,16,18,12).mean((2,4)); cuts=[95,190,191,259,260,300,490,491,681,682]; r=[]
for i in range(2,len(b)-2):
    if any(abs(i+1+s0-c)<=1 for c in cuts): continue
    nb=np.maximum(np.maximum(b[i-1],b[i+1]),np.maximum(b[i-2],b[i+2])); s=b[i]-1.7*nb; j=np.unravel_index(s.argmax(),s.shape)
    if s.max()>7: r.append((round(float(s.max()),1),i+1+s0,round((i+1+s0)/60,3),int(j[1])*60,int(j[0])*80))
print(len(a),'frames'); [print(q) for q in sorted(r,reverse=True)[:30]]
