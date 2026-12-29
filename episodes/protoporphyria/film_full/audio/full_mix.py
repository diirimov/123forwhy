# PROTOPORPHYRIA · the whole minute: the approved 15 s mix as it is, then the full music with quiet sounds of the story. Run: python3 audio/full_mix.py  ->  audio/FULL_MIX_60S.wav
import numpy as np, wave, os
from scipy.signal import butter, sosfilt, resample_poly
H=os.path.dirname(os.path.abspath(__file__)); SR=48000; N=60*SR; rng=np.random.default_rng(11); JB=60/136; bt=lambda n:n*JB
def rd(p):
    w=wave.open(p); n=w.getnframes(); b=w.getsampwidth(); d=w.readframes(n); c=w.getnchannels(); assert w.getframerate()==SR
    if b==3: a=np.frombuffer(d,np.uint8).reshape(-1,3).astype(np.int32); x=((a[:,0]|a[:,1]<<8|a[:,2]<<16)<<8>>8)/2**23
    elif b==2: x=np.frombuffer(d,'<i2')/2**15
    else: x=np.frombuffer(d,'<i4')/2**31
    return x.reshape(-1,c)
M=rd(H+'/../../music/full/PROTOPORPHYRIA_CURSED_SUNLIGHT_FULL_60S.wav')[:N]; assert len(M)==N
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
def step(t0,g=-25,pan=0): x=bp(nz(.09),250,3000)*np.exp(-tm(.09)/.016); put(t0,x/np.abs(x).max()+.8*thump(125,68,.09),g,pan)
def chirp(t0,f,g=-36,pan=.4,n=1): 
    for i in range(n): t=tm(.07); put(t0+.11*i,np.sin(2*np.pi*((f+180*(i%2))*t+2200*t*t))*np.hanning(len(t)),g,pan)
def murmur(t0,d,g,seed=0):
    x=bp(nz(d),260,1500); u=tm(d); e=np.ones(len(u))
    for k in range(4): e+=.5*np.sin(2*np.pi*(1.7+.9*k)*u+k*2+seed)
    put(t0,x*np.maximum(e,.1)*np.minimum(1,np.minimum(u/.4,(d-u)/.3)),g)
def cloth(t0,d=.24,g=-28,pan=0): put(t0,whoosh(d,500,3800,.45),g,pan)
def drip(t0,f,g=-31,pan=0): t=tm(.09); put(t0,np.sin(2*np.pi*(f*t+3000*t*t))*np.exp(-t/.022),g,pan)
def crickets(t0,d,g):
    u=tm(d); x=np.sin(2*np.pi*4300*u)*(np.sin(2*np.pi*26*u)>0)*(np.sin(2*np.pi*1.9*u)>.1)+.6*np.sin(2*np.pi*3870*u+1)*(np.sin(2*np.pi*23*u)>.2)*(np.sin(2*np.pi*1.5*u+2)>.2); put(t0,lp(x,6000)*np.minimum(1,np.minimum(u/.5,(d-u)/.4)),g,-.3)
# 15.0 in the blood: the flow, the pulse; ultraviolet strikes; the nerves fire on the beat
x=lp(nz(6.17),420); put(15.0,x*(1+.6*np.sin(2*np.pi*2.267*tm(6.17))),-28)
put(bt(38),whoosh(.4,200,2400,.4),-26)
for n in (39,39.5,40,40.5,41): t=tm(.3); put(bt(n),np.sin(2*np.pi*(2300-1700*t/.3)*t)*np.exp(-t/.06),-33,.2)
put(bt(42),whoosh(.3,200,2600,.3),-26)
for n in range(42,48):
    for i in range(7): put(bt(n)+.05*i+.02*rng.uniform(),bp(nz(.012),2200,9000)*np.exp(-tm(.012)/.003),-33+rng.uniform(-4,3),rng.uniform(-.7,.7))
# the wall: a breath through the teeth, cloth, her skirt
for i,t0 in enumerate((21.5,21.95,22.35,23.2,23.75,24.4,25.0)): put(t0,breath(.26,i%2==0)*(1+.4*np.sin(2*np.pi*17*tm(.26))),-30)
cloth(bt(52)); cloth(bt(56),.3,-29,.3); cloth(bt(59),.2,-31); cloth(bt(62),.25,-31,.3)
# the dark house: door, latch, boards; water; the candle; the night outside
c=bp(nz(.4),140,1700)*np.exp(-tm(.4)/.05); c[:len(thump(120,50,.3))]+=thump(120,50,.3)*c.max()*1.4; put(29.56,c,-19); put(29.62,bp(nz(.03),1800,6000)*np.exp(-tm(.03)/.006),-27)
put(28.34,bp(nz(.5),300,1100)*np.sin(2*np.pi*23*tm(.5))**2*np.hanning(len(tm(.5))),-32,.2)
for t0 in (28.7,29.1,29.4): step(t0,-28)
put(30.2,bp(nz(.55),500,3400)*np.exp(-tm(.55)/.18),-27)
for i in range(16): drip(30.25+rng.uniform(0,2.6),700+900*rng.uniform(),-33+rng.uniform(-4,2),rng.uniform(-.4,.4))
for i in range(5): put(32.3+.62*i,breath(.42,i%2==0),-32)
crickets(bt(72),3.3,-41)
for i in range(18): put(bt(72)+rng.uniform(0,3.2),bp(nz(.008),1500,7000),-40+rng.uniform(-3,3),-.3)
# the meadow: larks, children, wind in the grass, then the cloud of it
put(bt(80),bp(nz(7.0),900,5200)*(1+.5*np.sin(2*np.pi*.4*tm(7.0)))*np.minimum(1,tm(7.0)/.3),-38)
for i in range(11): chirp(35.45+i*.62+rng.uniform(0,.2),3000+900*rng.uniform(),-36,rng.uniform(-.7,.7),1+i%4)
for i in range(6):
    t=tm(.13); f=560+120*rng.uniform(); put(35.6+i*.42,(np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)+.3*np.sin(6*np.pi*f*t))*np.hanning(len(t)),-37,rng.uniform(-.6,.6))
for i in range(5): put(35.4+i*.33,whoosh(.18,900,5000,.4),-34)
put(38.0,breath(.24,1),-28); put(38.6,breath(.3,0),-30); cloth(40.7,.3,-29); cloth(41.6,.3,-31)
# linen, hood; steps under the awnings; the market beyond the arch
for i in range(4): put(bt(96)+.05+i*bt(1),whoosh(.3,1400,6000,.5),-29,.2)
cloth(bt(100),.35,-26); put(bt(102)+.1,bp(nz(.02),1500,6000)*np.exp(-tm(.02)/.005),-29)
murmur(bt(96),7.0,-37,1); murmur(bt(107),2.2,-31,3)
for n in range(103,108): step(bt(n)-.10,-25,.12*(-1)**n)
for i in range(16): put(bt(110)+.02+i*.035,bp(nz(.03),900,4200)*np.hanning(int(.03*SR)),-31+rng.uniform(-3,2),np.clip(-.1+i*.05,-1,1))
# sunset: evening birds, one bell, steps, the hood back, a long breath out
for i in range(7): chirp(49.6+i*.33,2500+500*rng.uniform(),-36,rng.uniform(-.6,.6),2)
t=tm(2.6); put(bt(113),sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/q) for f,a,q in [(233,.5,1.4),(466,1,1.0),(558,.6,.8),(699,.5,.5),(932,.35,.35)]),-30,.25)
for n in range(117,124): step(bt(n)-.04,-25,.12*(-1)**n)
cloth(bt(122.1),.4,-26); put(54.45,breath(.65,0),-27)
# night: crickets, lamps, people in low voices, his steps; the eye; the first bird of the morning
crickets(bt(124.5),4.0,-38); murmur(bt(125),1.8,-34,5)
for n in range(125,129): step(bt(n)-.02,-24,.12*(-1)**n)
for i in range(3): t=tm(.5); put(55.4+.5*i,np.sin(2*np.pi*(1850+90*i)*t)*np.exp(-t/.12),-39,.5)
put(bt(129),whoosh(.35,200,1800,.3),-26); put(57.3,breath(.8,1),-33); put(58.3,breath(.75,0),-33); t=tm(1.7); put(58.28,sum(np.sin(2*np.pi*f*t+f) for f in (2093,2217,3136))*(t/1.7)**1.4,-37,-.4)
chirp(58.95,3300,-35,.5,2); chirp(59.5,3600,-35,.5,3); put(59.62,breath(.3,1),-33)
S[:15*SR]=0; Y=M+S; up=lambda z:np.abs(resample_poly(z,4,1,axis=0)).max(); p=up(Y); L=10**(-1.3/20)
# only samples that would pass the ceiling are eased, together on both sides
if p>L:
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    e=np.abs(resample_poly(Y,4,1,axis=0)).max(1).reshape(-1,4).max(1); g=np.minimum(1,L/np.maximum(e,1e-9)); g=uniform_filter1d(minimum_filter1d(g,481),241); Y*=g[:,None]
# up to 15.0 every sample is the one that was approved; its last 5 ms lead over into the full music
O=rd(H+'/OPENING_MIX_15S.wav'); a=15*SR-240; f=np.linspace(0,1,240)[:,None]; Y[:a]=O[:a]; Y[a:a+240]=O[a:a+240]*(1-f)+Y[a:a+240]*f
print('music peak %.2f  mix peak in %.2f  out %.2f dBTP  sfx rms vs music %.1f dB'%tuple(20*np.log10(v) for v in (up(M),p,up(Y),np.sqrt((S**2).mean()/(M**2).mean()))))
o=(np.clip(Y,-1,1)*(2**23-1)).round().astype(np.int32); b=o.reshape(-1).astype('<i4').view(np.uint8).reshape(-1,4)[:,:3].tobytes(); w=wave.open(H+'/FULL_MIX_60S.wav','wb'); w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR); w.writeframes(b); w.close()
