"""qc_v2.py V2.mp4 V1.mp4 : what the owner asked to be checked in motion, on the delivered file.
one-frame pops, sudden local jumps away from the planned cuts, stillness, near-white and near-black frames, mean brightness second by second against V1"""
import sys, subprocess, numpy as np
CUTS=[1.343,2.687,3.806,4.701,5.373,7.164,7.612,8.955,10.299,11.194,12.537,14.328,15.672,17.910,19.030,20.037,21.493,21.829,22.165,22.500,23.284,25.075,26.866,28.657,32.239,33.358,34.030,35.597,36.157,36.493,37.052,37.612,39.403,41.194,42.985,44.776,45.448,46.567,48.358,49.254,50.149,51.940,52.836,53.731,54.627,55.522,56.866,58.209]
w,h=180,320
def load(F):
    p=subprocess.Popen(["ffmpeg","-v","error","-i",F,"-vf",f"scale={w}:{h}:flags=area","-pix_fmt","gray","-f","rawvideo","-"],stdout=subprocess.PIPE); x=np.frombuffer(p.stdout.read(),np.uint8).reshape(-1,h,w); return x
x=load(sys.argv[1]).astype(np.int16); n=len(x); d1=np.r_[0,np.abs(x[1:]-x[:-1]).mean((1,2))]; d2=np.r_[0,np.abs(x[2:]-x[:-2]).mean((1,2)),0]
near=lambda i:min(abs(i/60-c) for c in CUTS)<.034
print(n,"frames")
print("one-frame pops:",[round(i/60,3) for i in range(1,n-1) if min(d1[i],d1[i+1])>3 and d2[i]<.5*min(d1[i],d1[i+1])])
b=np.abs(x[1:]-x[:-1]).reshape(n-1,16,20,9,20).mean((2,4)); m=b.max((1,2))
J=[(round((i+1)/60,3),round(float(m[i]),1),tuple(int(v) for v in np.unravel_index(b[i].argmax(),(16,9)))) for i in range(6,n-7) if m[i]>16 and m[i]>2.6*np.median(np.r_[m[i-6:i],m[i+1:i+7]]) and not near(i+1)]
print("sudden local changes off the cuts (time, size, row/col of 16x9):"); [print("  ",j) for j in J]
r=0
for i in range(1,n+1):
    if i<n and d1[i]<.05: r+=1
    else:
        if r>=4: print("still for",r,"frames up to",round(i/60,2))
        r=0
print("smallest change between two frames %.3f"%d1[1:].min(),"in the last second %.3f"%d1[-60:].min())
mb=x.mean((1,2)); print("brightest frames:",[(round(int(i)/60,2),round(float(mb[i]),1)) for i in np.argsort(-mb)[:1]],"white area (>245) max %.2f"%((x>245).mean((1,2)).max()),"at %.2f"%((x>245).mean((1,2)).argmax()/60)); print("darkest %.1f at %.2f"%(mb.min(),mb.argmin()/60))
y=load(sys.argv[2]); mv=y.mean((1,2)); print("brightness V1/V2 per second:"," ".join("%d:%d/%d"%(s,mv[s*60:s*60+60].mean(),mb[s*60:s*60+60].mean()) for s in range(60)))
print("V1 brightest %.1f at %.2f"%(mv.max(),mv.argmax()/60))
