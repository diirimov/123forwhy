# PROTOPORPHYRIA · quiet sounds under the approved soundtrack (which is not changed). Run: python3 audio/sfx.py  ->  audio/OPENING_MIX_15S.wav
import numpy as np, wave, os
from scipy.signal import butter, sosfilt, resample_poly
H=os.path.dirname(os.path.abspath(__file__)); SR=48000; N=15*SR; rng=np.random.default_rng(7); JB=60/136; bt=lambda n:n*JB
def rd(p):
    w=wave.open(p); n=w.getnframes(); b=w.getsampwidth(); d=w.readframes(n); c=w.getnchannels(); assert w.getframerate()==SR
    if b==3: a=np.frombuffer(d,np.uint8).reshape(-1,3).astype(np.int32); x=((a[:,0]|a[:,1]<<8|a[:,2]<<16)<<8>>8)/2**23
    elif b==2: x=np.frombuffer(d,'<i2')/2**15
    else: x=np.frombuffer(d,'<i4')/2**31
    return x.reshape(-1,c)
M=rd(H+'/../../music/opening_v2/PROTOPORPHYRIA_V2_CURSED_SUNLIGHT_OPENING_NARRATED_15S.wav')[:N]; assert len(M)==N
S=np.zeros((N,2))
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f): return sosfilt(butter(2,f,'low',fs=SR,output='sos'),x)
def tm(d): return np.arange(int(d*SR))/SR
def put(t,x,g,pan=0):
    i=int(t*SR)
    if i>=N-96: return
    x=x[:N-i]; f=min(len(x),96); x=x.copy(); x[:f]*=np.linspace(0,1,f); f=min(len(x),480)
    if i+len(x)<N: x[-f:]*=np.linspace(1,0,f)
    x=x/(np.abs(x).max()+1e-9)*10**(g/20); S[i:i+len(x),0]+=x*np.sqrt((1-pan)/2)*1.414; S[i:i+len(x),1]+=x*np.sqrt((1+pan)/2)*1.414
def nz(d): return rng.standard_normal(int(d*SR))
def whoosh(d,lo,hi,pk=.6): u=tm(d)/d; e=np.where(u<pk,(u/pk)**2,((1-u)/(1-pk))**1.5); return bp(nz(d),lo,hi)*e
def thump(f0=95,f1=45,d=.28): t=tm(d); f=f1+(f0-f1)*np.exp(-t/.03); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.07)
def breath(d,inn): u=tm(d)/d; return bp(nz(d),700 if inn else 420,3600 if inn else 2300)*np.sin(np.pi*u)**1.6
# the eye: his breath gets faster, a heart
for t,d,i in [(.04,.42,1),(.50,.34,0),(.84,.24,1),(1.08,.2,0)]: put(t,breath(d,i),-33)
for t in (.10,.26,.62,.78,1.05,1.2): put(t,thump(70,42,.2),-27)
# the village: wings, one far bell, the camera's rush
for i in range(26): t=1.36+i*.036+rng.uniform(0,.02); put(t,bp(nz(.03),900,4200)*np.hanning(int(.03*SR)),-33+rng.uniform(-3,2),np.clip(-.6+i*.045,-1,1))
t=tm(2.2); put(1.42,sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/q) for f,a,q in [(311,.5,1.1),(622,1,.8),(744,.6,.6),(933,.5,.4),(1244,.35,.3)]),-31,-.25)
put(2.02,whoosh(.62,250,2400,.85),-26)
# the room: the light creeps, the boards creak, he starts
t=tm(1.7); put(2.7,sum(np.sin(2*np.pi*f*t+f) for f in (2093,2217,3136))*(t/1.7)**1.4,-38,.4)
put(3.30,breath(.22,1),-28,-.1); put(3.95,breath(.3,1),-27,-.1)
# the drop: the threads burn along under the skin; every cut a small stroke
put(4.4118,thump(120,38,.5),-17)
for i in range(60): t0=4.42+.62*rng.uniform()**1.3; put(t0,bp(nz(.012),2200,9000)*np.exp(-tm(.012)/.003),-30+rng.uniform(-6,3),rng.uniform(-.6,.6))
put(4.42,bp(nz(.8),1800,6000)*np.exp(-tm(.8)/.3),-33)
for n in (12,13): put(bt(n),whoosh(.16,500,5000,.25),-24)
put(bt(13)+.02,bp(nz(.35),350,1500)*np.sin(2*np.pi*27*tm(.35))**2,-33)
put(bt(14),whoosh(.30,300,3200,.3),-21,.3)
# the shutters
c=bp(nz(.35),180,2600)*np.exp(-tm(.35)/.045); c[:len(thump(140,60,.3))]+=thump(140,60,.3)*c.max()*1.2; put(bt(15)+.13,c,-14); put(bt(15)+.205,c,-23); put(bt(15),whoosh(.15,300,2500,.9),-24)
# the lane: his steps exactly where the feet come down (ruPh in ru_shots.js), cloak, people, the gust
a=bt(16); V=371/109
for n in range(1,10):
    t0=a+(n-.2)/V
    if t0<bt(22): x=bp(nz(.09),250,3200)*np.exp(-tm(.09)/.016); y=thump(130,70,.09); put(t0,x/np.abs(x).max()+.8*y,-22,.15*(-1)**n); put(t0+.05,whoosh(.2,350,1500,.4),-34)
for i in range(9): put(a+.12+i*.19,breath(.13,i%2==0),-31)
put(8.86,whoosh(.9,160,2600,.33),-19,-.3); put(9.10,whoosh(.22,500,4000,.3),-23)
for n in range(3): put(bt(22)+.16+n*.29,thump(130,70,.09),-23)
# down on the stones; sobbing breath; the threads again
x=bp(nz(.25),120,1800)*np.exp(-tm(.25)/.04); x[:int(.25*SR)]+=thump(100,48,.25)*x.max()*1.5; put(10.888,x,-17)
for i,t0 in enumerate((11.02,11.30,11.52,11.75)): put(t0,breath(.2,i%2==0)*(1+.6*np.sin(2*np.pi*19*tm(.2))),-28)
put(bt(26),bp(nz(.45),1800,7000)*np.exp(-tm(.45)/.16),-29)
# outside there is only the morning: birds
for t0,f in ((12.05,3300),(12.18,3700),(12.62,3100),(12.74,3500),(12.86,3200)): t=tm(.07); put(t0,np.sin(2*np.pi*(f*t+2200*t*t))*np.hanning(len(t)),-35,.5)
# through the skin
put(13.45,whoosh(.55,200,3200,.8),-21); put(13.98,whoosh(.42,120,1400,.8),-20); x=lp(nz(.95),420)*1.0; put(14.28,x*(1+.6*np.sin(2*np.pi*2.27*tm(.95))),-27)
for i in range(13): t0=bt(33)+.035*i-(i%3)*.02+(.05 if i>5 else 0); t=tm(.16); put(t0,np.sin(2*np.pi*(2400+190*(i%5))*t)*np.exp(-t/.035)+.6*bp(nz(.16),3000,9000)*np.exp(-t/.02),-29,rng.uniform(-.5,.5))
Y=M+S; up=lambda z:np.abs(resample_poly(z,4,1,axis=0)).max(); p=up(Y); L=10**(-1.3/20)
# only samples that would pass the ceiling are eased, together on both sides
if p>L:
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    e=np.abs(resample_poly(Y,4,1,axis=0)).max(1).reshape(-1,4).max(1); g=np.minimum(1,L/np.maximum(e,1e-9)); g=uniform_filter1d(minimum_filter1d(g,481),241); Y*=g[:,None]
print('music peak %.2f  mix peak in %.2f  out %.2f dBTP  sfx rms vs music %.1f dB'%tuple(20*np.log10(v) for v in (up(M),p,up(Y),np.sqrt((S**2).mean()/(M**2).mean()))))
o=(np.clip(Y,-1,1)*(2**23-1)).round().astype(np.int32); b=o.reshape(-1).astype('<i4').view(np.uint8).reshape(-1,4)[:,:3].tobytes(); w=wave.open(H+'/OPENING_MIX_15S.wav','wb'); w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR); w.writeframes(b); w.close()
