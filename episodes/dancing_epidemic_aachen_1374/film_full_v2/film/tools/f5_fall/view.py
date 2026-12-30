from PIL import Image, ImageDraw; import numpy as np
class Cam:
    def __init__(s,x=0,y=100,z=400,f=1980,hy=720,W=1080,H=1920): s.__dict__.update(locals())
    def __call__(s,p): d=max(4,s.z-p[2]); k=s.f/d; return (540+(p[0]-s.x)*k, s.hy-(p[1]-s.y)*k, k, d)
def cap(d,cam,p,q,r0,r1,c,sc,oy,ox,out='#241812'):
    a,b=cam(p),cam(q); A=(ox+a[0]*sc,oy+a[1]*sc); B=(ox+b[0]*sc,oy+b[1]*sc); ra,rb=r0*a[2]*sc,r1*b[2]*sc; v=np.array(B)-np.array(A); L=np.linalg.norm(v)+1e-6; n=np.array([-v[1],v[0]])/L
    for e,cc in ((1.4,out),(0,c)):
        d.polygon([tuple(np.array(A)+n*(ra+e)),tuple(np.array(B)+n*(rb+e)),tuple(np.array(B)-n*(rb+e)),tuple(np.array(A)-n*(ra+e))],fill=cc)
        for P,r in ((A,ra),(B,rb)): d.ellipse([P[0]-r-e,P[1]-r-e,P[0]+r+e,P[1]+r+e],fill=cc)
def man(im,cam,o,ox=0,oy=0,sc=.25):
    d=ImageDraw.Draw(im); L=[]; R='#c65a44'; B='#4a78b8'; add=lambda p,q,r0,r1,c: L.append(((p[2]+q[2])/2,p,q,r0,r1,c))
    for i,c in ((0,R),(1,B)):
        add(o['hip%d'%i],o['kn%d'%i],7.6,5.8,c); add(o['kn%d'%i],o['an%d'%i],5.4,3.6,c); add(o['heel%d'%i]+[0,2.4,0],o['ball%d'%i]+[0,2.2,0],2.8,2.2,'#5a3c28'); add(o['ball%d'%i]+[0,2.2,0],o['tip%d'%i],2.2,1.6,'#5a3c28')
        add(o['S%d'%i],o['E%d'%i],5.2,4.3,c); add(o['E%d'%i],o['W%d'%i],4.3,3.0,c); add(o['W%d'%i],o['Fi%d'%i],3.2,3.4,'#e8b890'); add(o['Fi%d'%i],o['Fi%d'%i]-o['FR%d'%i][:,1]*7,3.0,1.8,'#f4d0a8')
    add(o['pel'],o['ab'],10.5,10,'#7e8a50'); add(o['ab'],o['mid'],10,11.5,'#7e8a50'); add(o['mid'],o['mid']*.4+o['N']*.6,11.5,12,'#8e9a60'); add(o['S0'],o['S1'],5.5,5.5,'#8e9a60'); add(o['mid']*.2+o['N']*.8,o['HC'],5,5.5,'#d8a880'); H=o['H']; add(o['HC']+H[:,1]*-4,o['HC']+H[:,1]*5,7.5,8.2,'#eee2cc'); add(o['HC']+H[:,2]*7+H[:,1]*-1,o['HC']+H[:,2]*9.5-H[:,1]*2.5,1.6,1.4,'#c06a50')
    for _,p,q,r0,r1,c in sorted(L,key=lambda v:v[0]): cap(d,cam,p,q,r0,r1,c,sc,oy,ox)
def strip(frames,cams,labels,sc=.25,crop=(0,200,1080,1330),cols=8,floor=True):
    w=int((crop[2]-crop[0])*sc); h=int((crop[3]-crop[1])*sc); n=len(frames); C=min(cols,n); R=(n+C-1)//C; S=Image.new('RGB',(C*w,R*h),'#d8ccb4'); 
    for i,(o,cam) in enumerate(zip(frames,cams)):
        im=Image.new('RGB',(w,h),'#d8ccb4'); d=ImageDraw.Draw(im); 
        for z in range(-120,60,30):
            y=(cam((0,0,z))[1]-crop[1])*sc; d.line([0,y,w,y],fill='#c4b698')
        for x in range(-300,340,40):
            a,b=cam((x,0,-120)),cam((x,0,60)); d.line([(a[0]-crop[0])*sc,(a[1]-crop[1])*sc,(b[0]-crop[0])*sc,(b[1]-crop[1])*sc],fill='#c4b698')
        man(im,cam,o,-crop[0]*sc,-crop[1]*sc,sc); d.text((4,3),labels[i],fill='#000'); d.rectangle([0,0,w-1,h-1],outline='#998'); S.paste(im,((i%C)*w,(i//C)*h))
    return S
