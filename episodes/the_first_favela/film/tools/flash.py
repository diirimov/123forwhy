"""flash.py FILM : general flashes per second (WCAG idea: pairs of opposing changes of relative luminance >= 0.10 with the darker below 0.80, over a quarter of the picture), also for saturated red"""
import sys, subprocess, numpy as np
w, h = 90, 160; raw = subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-vf",f"scale={w}:{h}:flags=area","-pix_fmt","rgb24","-f","rawvideo","-"],capture_output=True).stdout
x = np.frombuffer(raw,np.uint8).reshape(-1,h*w,3)/255.; lin = np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4); L = lin@np.array([.2126,.7152,.0722]); n=len(L)
def count(V, thr, ok):
    ext = V[0].copy(); d = np.zeros(V.shape[1]); T = np.zeros((n, V.shape[1]), bool)
    for i in range(1,n):
        up = V[i]-ext
        turn = (np.abs(up) >= thr) & (np.sign(up) != d) & ok(np.minimum(V[i],ext)); T[i] = turn; d = np.where(turn, np.sign(up), d); same = np.sign(V[i]-ext) == d; ext = np.where(turn | same, V[i], ext)
    a = T.mean(1); return a
a = count(L, .10, lambda m: m < .8); ev = [i for i in range(n) if a[i] >= .25]; print("frames where a quarter of the picture turns:", " ".join("%.2f"%(i/60) for i in ev)); print("most turns in any second:", max(sum(1 for j in ev if i <= j < i+60) for i in range(n)), "(limit 6 = 3 flashes)")
