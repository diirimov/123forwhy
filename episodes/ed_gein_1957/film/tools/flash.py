"""photosensitivity: counts general flashes (opposing luminance changes >= 10 % of full, darker state < 0.8) on >= 25 % of the picture inside any one second. python3 flash.py FILM.mp4"""
import sys, subprocess, numpy as np
F=sys.argv[1]; w,h=54,96
raw=subprocess.run(["ffmpeg","-v","error","-i",F,"-vf",f"scale={w}:{h}:flags=area","-pix_fmt","gray","-f","rawvideo","-"],capture_output=True).stdout
x=(np.frombuffer(raw,np.uint8).reshape(-1,h,w)/255.)**2.2; n=len(x)
# per-pixel extrema tracking
last=x[0].copy(); d=np.zeros((h,w),int); T=[]   # d: direction of the last counted change
ext=x[0].copy()
for i in range(1,n):
    f=x[i]; up=(f-ext>=.10)&(np.minimum(f,ext)<.8)&(d<=0); dn=(ext-f>=.10)&(np.minimum(f,ext)<.8)&(d>=0)
    ext=np.where(d>0,np.maximum(ext,f),np.where(d<0,np.minimum(ext,f),ext)); 
    ch=up|dn
    if ch.mean()>=.25: T.append((i/60,'up' if up.sum()>dn.sum() else 'down',round(float(ch.mean()),2)))
    d=np.where(up,1,np.where(dn,-1,d)); ext=np.where(ch,f,ext)
print(len(T),'large changes'); worst=0
for i,(t,_,_) in enumerate(T):
    k=[q for q in T if t<=q[0]<t+1]; fl=len(k)/2
    if fl>worst: worst=fl; W=(t,k)
    if fl>3: print('more than 3 flashes in the second from',round(t,2),k)
print('worst second:',worst,'flashes',W if T else '')
