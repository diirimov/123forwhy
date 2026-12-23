"""pulse_check: autocorrelation of the onset curve at one beat / half a beat / one bar, per band. Paths at the top of the loop."""
import numpy as np,soundfile as sf,librosa
import sys,os; R=os.path.dirname(os.environ.get("REF_DIR","ref"))+"/"; O=(sys.argv[1] if len(sys.argv)>1 else "..")+"/JUMPING_FRENCHMEN_"
for n,p,s,b in (("KURU",R+"ref/KURU_V3.wav",6.857,140),("KURU48",R+"ref/KURU_V3.wav",48.,140),("TET",R+"ref/TETANUS.wav",3.529,136),("TET39",R+"ref/TETANUS.wav",38.82,136),("JAKE",R+"ref/JAKE_LEG.wav",45,128),("V1",O+"V1_LUMBERJACK_DANCE.wav",0,134),("V2",O+"V2_OBEY_THE_RHYTHM.wav",0,136),("V3",O+"V3_MAD_FIDDLER.wav",0,130)):
    y,sr=sf.read(p); y=y[int(s*sr):int((s+8*240/b)*sr)].mean(1); o={}
    for nm,lo,hi in (("low",30,200),("mid",200,2000),("high",2000,10000)):
        e=librosa.onset.onset_strength(y=y,sr=sr,hop_length=256,fmin=lo,fmax=hi,n_mels=24); e=e-e.mean(); a=np.correlate(e,e,"full")[len(e)-1:]; a/=a[0]; fr=sr/256; L=lambda t:a[int(round(t*fr))-2:int(round(t*fr))+3].max(); o[nm]=(round(L(60/b),2),round(L(30/b),2),round(L(240/b),2))
    e=librosa.onset.onset_strength(y=y,sr=sr,hop_length=256); pk=librosa.util.peak_pick(e,pre_max=8,post_max=8,pre_avg=20,post_avg=20,delta=.6,wait=6); print("%-7s"%n,o,"onsets/s %.1f"%(len(pk)/(len(y)/sr)))
