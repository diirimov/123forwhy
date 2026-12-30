"""BRUNO as a body of 21 parts with weight, joints that bend as far as a man's joints bend, muscles of limited strength; ground of stone. m, kg, s; y up, z to the viewer, x to the viewer's right (his left)."""
import mujoco, numpy as np
SH=1.04
def xml(strength=1.0, dt=0.0025, mu_hand=(.9,.9), damp=1.0, kpk=1.0):
    J=[]; A=[]
    def h(name, ax, lo, hi, kp, tq, pos=None, stiff=0, d=None):
        kp=kp*kpk*strength; tq=tq*strength; kv=2*np.sqrt(kp)*0.45 if kp>0 else 0
        kv=min(kv, kp*0.06)
        A.append(f'<general name="{name}" joint="{name}" biastype="affine" gainprm="{kp:.3f}" biasprm="0 {-kp:.3f} {-kv:.3f}" forcerange="{-tq:.2f} {tq:.2f}"/>')
        d = d if d is not None else max(.25, 0.012*tq)*damp
        return f'<joint name="{name}" type="hinge" axis="{ax}" range="{lo} {hi}" damping="{d:.3f}" stiffness="{stiff}" armature="0.012"/>'
    def arm(s,i):
        x=1 if i else -1; m=mu_hand[i]; n='LR'[1-i]
        return f'''<body name="cl{n}" pos="{x*.05*SH} .171 -.004"><inertial pos="0 0 0" mass=".8" diaginertia=".002 .002 .002"/>
 <joint name="cly{n}" type="slide" axis="0 1 0" range="-.05 .08" stiffness="6000" damping="90"/><joint name="clz{n}" type="slide" axis="0 0 1" range="-.05 .06" stiffness="6000" damping="90"/>
 <body name="ua{n}" pos="{x*.12*SH} 0 0">
 {h('shx'+n,'-1 0 0',-60,185,190,85)}{h('shz'+n,f'0 0 {x}',-30,170,190,85)}{h('shy'+n,f'0 {x} 0',-90,90,60,45)}
 <geom type="capsule" fromto="0 -.02 0 0 -.265 0" size=".046" mass="2.0" class="limb"/><geom name="shg{n}" type="sphere" pos="0 0 0" size=".058" mass=".4" class="limb"/>
 <body name="fa{n}" pos="0 -.285 0">{h('el'+n,'-1 0 0',2,148,130,60)}
 <geom type="capsule" fromto="0 0 0 0 -.225 0" size=".037" mass="1.1" class="limb"/><geom name="elg{n}" type="sphere" pos="0 0 0" size=".042" mass=".1" class="limb"/>
 {h('pro'+n,f'0 {-x} 0',-85,95,25,14)}
 <body name="ha{n}" pos="0 -.255 0">{h('wrf'+n,f'0 0 {-x}',-88,80,16,12)}{h('wrd'+n,f'{-x} 0 0',-35,30,12,9)}
 <geom name="palm{n}" type="box" pos="0 -.045 0" size=".013 .045 .040" mass=".32" friction="{m} .01 .001" class="hand"/>
 <body name="fi{n}" pos="0 -.092 0">{h('fin'+n,f'0 0 {-x}',-55,85,3,2.2,d=.05)}<geom name="fing{n}" type="box" pos="0 -.040 0" size=".010 .042 .037" mass=".14" friction="{m} .01 .001" class="hand"/></body></body></body></body></body>'''
    def leg(i):
        x=1 if i else -1; n='LR'[1-i]
        return f'''<body name="th{n}" pos="{x*.084} -.04 0">{h('hpx'+n,'-1 0 0',-35,140,300,190)}{h('hpz'+n,f'0 0 {x}',-30,60,260,150)}{h('hpy'+n,f'0 {x} 0',-45,50,110,70)}
 <geom type="capsule" fromto="0 -.03 0 0 -.37 0" size=".070" mass="7.4" class="limb"/>
 <body name="sh{n}" pos="0 -.43 0">{h('kn'+n,'1 0 0',1,155,300,190)}
 <geom name="kng{n}" type="sphere" pos="0 0 .004" size=".057" mass=".3" class="limb"/><geom type="capsule" fromto="0 -.05 -.008 0 -.36 -.004" size=".046" mass="3.1" class="limb"/>
 <body name="fo{n}" pos="0 -.415 0">{h('anx'+n,'-1 0 0',-60,35,170,110)}{h('anz'+n,f'0 0 {x}',-30,25,60,40)}
 <geom name="heel{n}" type="capsule" fromto="0 -.080 -.040 0 -.080 .02" size=".025" mass=".5" class="foot"/><geom name="ball{n}" type="capsule" fromto="-.026 -.083 .118 .026 -.083 .118" size=".022" mass=".35" class="foot"/><geom type="capsule" fromto="0 -.03 0 0 -.072 .10" size=".025" mass=".2" class="foot"/>
 <body name="to{n}" pos="0 -.083 .12">{h('toe'+n,'-1 0 0',-10,60,14,9)}<geom name="toe{n}" type="capsule" fromto="0 0 .012 0 .002 .048" size=".018" mass=".12" class="foot"/></body></body></body></body>'''
    S=f'''<mujoco><compiler angle="degree" autolimits="true"/><option gravity="0 -9.81 0" timestep="{dt}" integrator="implicitfast" cone="pyramidal" iterations="30" ls_iterations="12"/>
<default><geom condim="3" friction=".75 .01 .001" solref="0.012 1.1" solimp=".88 .97 .004"/><default class="limb"><geom contype="1" conaffinity="3"/></default><default class="hand"><geom contype="2" conaffinity="1" solref="0.014 1.2"/></default><default class="foot"><geom contype="2" conaffinity="1" friction=".85 .01 .001"/></default></default>
<worldbody><geom name="floor" type="plane" size="20 20 .1" quat="0.70710678 -0.70710678 0 0" contype="3" conaffinity="3"/>
<body name="pelvis" pos="0 .93 0"><freejoint name="root"/>
 <geom name="pelg" type="capsule" fromto="-.055 -.01 -.005 .055 -.01 -.005" size=".095" mass="10.6" class="limb"/>
 {leg(0)}{leg(1)}
 <body name="lum" pos="0 .05 0">{h('luy','0 1 0',-32,32,320,120)}{h('luz','0 0 1',-24,24,320,120)}{h('lux','1 0 0',-22,42,320,150)}
  <geom name="lumg" type="capsule" fromto="-.055 .10 0 .055 .10 0" size=".096" mass="10.4" class="limb"/>
  <body name="chest" pos="0 .20 0">{h('chy','0 1 0',-32,32,320,120)}{h('chz','0 0 1',-22,22,320,120)}{h('chx','1 0 0',-22,42,320,140)}
   <geom name="cheg" type="capsule" fromto="-.075 .125 .004 .075 .125 .004" size=".108" mass="15.4" class="limb"/>
   {arm('',0).replace('pos="-','pos="-',1)}{arm('',1)}
   <body name="head" pos="0 .266 0">{h('hey','0 1 0',-75,75,45,26)}{h('hez','0 0 1',-40,40,45,26)}{h('hex','1 0 0',-50,55,45,28)}
    <geom type="capsule" fromto="0 .01 0 0 .08 .01" size=".055" mass=".8" class="limb"/><geom name="headg" type="sphere" pos="0 .172 .030" size=".086" mass="4.6" class="limb"/><geom name="crown" type="sphere" pos="0 .225 .010" size=".080" mass=".4" class="limb"/></body>
  </body></body></body></worldbody>
<contact><exclude body1="pelvis" body2="chest"/><exclude body1="pelvis" body2="lum"/><exclude body1="lum" body2="thR"/><exclude body1="lum" body2="thL"/><exclude body1="chest" body2="uaR"/><exclude body1="chest" body2="uaL"/><exclude body1="chest" body2="head"/><exclude body1="lum" body2="uaR"/><exclude body1="lum" body2="uaL"/><exclude body1="thR" body2="thL"/><exclude body1="head" body2="uaL"/><exclude body1="head" body2="uaR"/></contact>
<actuator>{''.join(A)}</actuator></mujoco>'''
    return S
def make(**k):
    m=mujoco.MjModel.from_xml_string(xml(**k)); return m
SEG={}
def points(m,d):
    """joints of the drawn figure (cm)"""
    b=lambda n:d.body(n).xpos*100; R=lambda n:d.body(n).xmat.reshape(3,3).copy(); o={}
    o['pel']=b('pelvis'); o['P']=R('pelvis'); o['ab']=b('lum'); o['mid']=b('chest'); o['C']=R('chest'); o['N']=b('head'); o['H']=R('head')
    c=.38*o['C'][:,1]+.62*o['H'][:,1]; o['HC']=o['N']+c/np.linalg.norm(c)*17.6+o['H'][:,2]*3.6
    for i,n in enumerate('RL'):
        o['S%d'%i]=b('ua'+n); o['E%d'%i]=b('fa'+n); o['W%d'%i]=b('ha'+n); o['Hd%d'%i]=R('ha'+n); o['Fi%d'%i]=b('fi'+n); o['FR%d'%i]=R('fi'+n); o['hip%d'%i]=b('th'+n); o['kn%d'%i]=b('sh'+n); o['an%d'%i]=b('fo'+n); o['FO%d'%i]=R('fo'+n); o['TR%d'%i]=R('to'+n); o['ball%d'%i]=o['an%d'%i]+R('fo'+n)@np.array([0,-10.5,12.]); o['heel%d'%i]=o['an%d'%i]+R('fo'+n)@np.array([0,-10.5,-5.]); o['tip%d'%i]=b('to'+n)+R('to'+n)@np.array([0,-1.5,6.5])
    return o
if __name__=='__main__':
    m=make(); d=mujoco.MjData(m); print('dof',m.nv,'act',m.nu,'mass',sum(m.body_mass)); import time; t=time.time(); 
    for i in range(2000): mujoco.mj_step(m,d)
    print('us/step',(time.time()-t)/2000*1e6); mujoco.mj_resetData(m,d); mujoco.mj_forward(m,d); print({k:np.round(v,1).tolist() for k,v in points(m,d).items() if v.shape==(3,)})
