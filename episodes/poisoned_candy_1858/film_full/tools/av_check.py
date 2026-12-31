"""python3 av_check.py FILM.mp4 : sound of the delivered film against the master, and every planned cut against the beat grid"""
import sys, subprocess, numpy as np, soundfile as sf
M='/home/user/123forwhy/episodes/poisoned_candy_1858/music/full/POISONED_CANDY_V3A_FULL_MASTER.wav'
subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1],'-vn','-ar','48000','-c:a','pcm_f32le','/tmp/av_check.wav'],check=True)
a,sr=sf.read('/tmp/av_check.wav'); m,_=sf.read(M); n=min(len(a),len(m)); x=a[:n].mean(1); y=m[:n].mean(1); best=max((float((x[48000:480000]*y[48000+d:480000+d]).sum()),d) for d in range(-1200,1201,4)); print('audio samples',len(a),'of',len(m),'shift',best[1],'samples; correlation %.5f'%np.corrcoef(x[4800:n-4800],y[4800:n-4800])[0,1])
# cuts of the picture against the beat grid
raw=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf','scale=90:160:flags=area','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
v=np.frombuffer(raw,np.uint8).reshape(-1,160,90).astype(np.int16); d=np.r_[0,np.abs(v[1:]-v[:-1]).mean((1,2))]; beat=60/136; drop=8*beat
plan=[4,8,12,14,16,18,20,22,24,26,30,34,37,40,44,48,52,55,57,59,61,64,68,72,74,76,80,96,100,102,104,106,108,110,112,115,118,120,123]
off=[]
for b in plan:
    t=drop+b*beat; f=int(np.ceil(t*60-1e-6)); w=d[f-3:f+4]; k=int(np.argmax(w))-3; off.append(k)
print('cuts checked',len(plan),'frame offsets from the beat:',dict(zip(*np.unique(off,return_counts=True)))); print([ (b,o,round(float(d[int(np.ceil((drop+b*beat)*60-1e-6))]),1)) for b,o in zip(plan,off) if o])
