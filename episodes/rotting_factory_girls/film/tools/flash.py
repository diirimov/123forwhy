# general flash check in the spirit of WCAG 2.3.1: pairs of opposing luminance changes >= 10 % (darker one < 0.80) covering > 25 % of the picture, at most 3 per second
import subprocess, numpy as np, sys
w,h=54,96; raw=subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-vf",f"scale={w}:{h}:flags=area","-pix_fmt","rgb24","-f","rawvideo","-"],capture_output=True).stdout
x=(np.frombuffer(raw,np.uint8).reshape(-1,h,w,3)/255.); l=np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)@np.array([.2126,.7152,.0722]); n=len(l)
ext=l[0].copy(); dr=np.zeros((h,w)); ev=[]
for i in range(1,n):
    d=l[i]-ext; up=(d>=.1)&(np.minimum(l[i],ext)<.8); dn=(d<=-.1)&(np.minimum(l[i],ext)<.8); u=up&(dr<=0); v=dn&(dr>=0)
    for m,s in ((u,1),(v,-1)):
        if m.mean()>.25: ev.append((i/60,s,m.mean()))
    dr=np.where(up,1,np.where(dn,-1,dr)); ext=np.where(up|dn,l[i],np.where(dr>0,np.maximum(ext,l[i]),np.where(dr<0,np.minimum(ext,l[i]),ext)))
print(len(ev),"large changes:"," ".join("%.2f%s"%(t,'+' if s>0 else '-') for t,s,_ in ev)); T=[t for t,_,_ in ev]; print("most changes inside one second:",max([sum(1 for q in T if t<=q<t+1) for t in T]+[0]),"(limit 6 = 3 flashes)")
