import subprocess, numpy as np, sys
from PIL import Image, ImageDraw
F=sys.argv[1]; T=[float(x) for x in sys.argv[2].split(',')]; out=sys.argv[3]; w,h=270,480; R=[]
from concurrent.futures import ThreadPoolExecutor
def get(t):
    n=round(t*60); r=subprocess.run(["ffmpeg","-v","error","-ss",f"{(n-2)/60-0.004:.4f}","-i",F,"-frames:v","3","-vf",f"scale={w}:{h}","-pix_fmt","rgb24","-f","rawvideo","-"],capture_output=True).stdout; return t,np.frombuffer(r,np.uint8).reshape(-1,h,w,3)
with ThreadPoolExecutor(3) as ex: R=list(ex.map(get,T))
o=Image.new('RGB',(w*2*6+0,(h+0)*((len(T)+5)//6))); d=ImageDraw.Draw(o)
for i,(t,x) in enumerate(R):
    X=(i%6)*2*w; Y=(i//6)*h; df=[np.abs(x[k+1].astype(int)-x[k]).sum() for k in range(len(x)-1)]; k=int(np.argmax(df)); o.paste(Image.fromarray(x[k]),(X,Y)); o.paste(Image.fromarray(x[k+1]),(X+w,Y)); d.rectangle((X,Y,X+60,Y+18),fill='black'); d.text((X+4,Y+3),f'{t:.2f}',fill='white')
o.save(out,quality=88)
