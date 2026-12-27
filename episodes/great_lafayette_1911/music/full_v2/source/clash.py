"""python3 clash.py a|b : notes that sound together a semitone (or a major seventh / minor ninth) apart, longer than 60 ms, from bar 12 on"""
import sys, collections; import v2_rev as m, studio, laf
ver=sys.argv[1]; ev=[]; C=m.C
import types
def rec(name, fn, pitch, dur):
    def w(*a, **k): ev_now.append((name, pitch(a), dur(a))); return fn(*a, **k)
    return w
# read the score itself instead of the sound
big=ver=="b"
for b in range(12,31):
    f=(m.FORM_B if big else m.FORM)[b]; end=b==30; cut=12 if end else 16; swap=f in(4,5,6); full=b in m.PAY or b in m.TAG; hot=big and b>=16; into=big and b==15; nx=(m.FORM_B if big else m.FORM).get(b+1,0)==0
    L=lambda tx:[e for e in m.line(C,b,tx) if e["s"]<cut]; P=[("Q",e) for e in L(m.Q[f]) if not(into and e["s"]>11)]
    if f in(0,1): parts=[m.SHORT[f]] if b in m.FIRE or b==24 or (hot and b in m.DROP2) else [m.LONG[f],m.LOW6[f]]
    elif f==3: parts=list(m.TWIN_END if end else m.TWIN) if full else [m.SHORT[3]] if b in m.FIRE or hot else [m.LONG[3]]
    else: parts=[m.A.REPLY[f]]
    for t in parts: P+=[("horn",e) for e in L(t)]
    if into: P+=[("Q",e) for e in m.line(C,15,"12 1 D4 .85 | 13 1 F#4 .9 | 14 1 A4 .95 | 15 1 C5 1.")]
    T=m.BASS_B if hot and f!=7 and not end else m.BASS_A; tx=T["end"] if end else T[f].replace("{n}","D2 1. >G1" if nx else "Bb1 1. >C2").replace("{w}","F#1" if nx else "B1"); P+=[("bass",e) for e in L(tx)]
    H=m.F.HARM[f].split()
    for s,v in m.grid("................" if f==7 else "..8...7...8...7."):
        if s<cut: P+=[("chord",dict(t=C.t(b,s),d=.08,m=x)) for x in m.ns(m.CH["D7" if into and s>11 else H[s//8]])]
    for i,(n,e) in enumerate(P):
        for n2,e2 in P[i+1:]:
            o=min(e["t"]+e["d"],e2["t"]+e2["d"])-max(e["t"],e2["t"]); d=abs(e["m"]-e2["m"])
            if o>.06 and d%12 in(1,11): print("bar %d %.2f s  %s %d  %s %d  %.2f s  (%s semitones)"%(b,max(e["t"],e2["t"]),n,e["m"],n2,e2["m"],o,d))
