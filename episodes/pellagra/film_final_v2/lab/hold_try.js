const spoonAt=(q,A,B,w=1)=>{const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy),u=[dx/l,dy/l];line(q,[A,B],17*w,'#1b0f13');line(q,[A,B],11*w,'#c8c0ac');line(q,[A,B],3*w,'#fff6dc');q.save();q.translate(B[0]+u[0]*36*w,B[1]+u[1]*36*w);q.rotate(Math.atan2(dy,dx));ellipse(q,0,0,46*w,27*w);q.fillStyle='#b8b09c';q.fill();ink(q,4*w);ellipse(q,4*w,-4*w,34*w,17*w);q.fillStyle='#e8d9a0';q.fill();q.restore();};
window.HOLD=(x,pg,S)=>{ 
 const f=(o)=>(X,Y)=>{const p={f:o.f,th:o.th};const G=KH.hand(Object.assign({K:'m',x:X-60,y:Y+30,s:1.5,h:1,arm:{len:420,a:o.aa??.2}},o,{p}));const A=G.tip(4),J=G.jt(0,o.j??1),J2=G.jt(1,2),m=[lerp(A[0],J[0],.5),lerp(A[1],J[1],.5)],z=lerp(A[2],J[2],o.zk??.5);
  const d=[Math.cos(o.sa),Math.sin(o.sa)];
  peHand(x,G,S,{les:.9,key:0,obj:[{z:z,draw:q=>spoonAt(q,[m[0]-(o.b??90)*d[0],m[1]-(o.b??90)*d[1]],[m[0]+(o.l??150)*d[0],m[1]+(o.l??150)*d[1]],o.w)}]});x.fillStyle='#000';x.font='16px sans-serif';x.fillText(JSON.stringify({a:o.a,roll:o.roll,pitch:o.pitch}),X-240,Y+215);};
 const P1={f:[[-.02,.70,.85,.35],[.02,.95,1.05,.5],[.05,1.1,1.1,.55],[.10,1.15,1.05,.5]],th:[.40,.85,.40,.30,.40]},P2={f:[[-.02,.55,.95,.45],[.02,.62,1.10,.5],[.05,1.0,1.2,.6],[.10,1.1,1.1,.55]],th:[.50,.70,.55,.25,.50]},P3={f:[[-.02,.85,1.0,.4],[.02,1.05,1.2,.5],[.05,1.2,1.2,.55],[.10,1.25,1.1,.5]],th:[.55,.75,.60,.10,.45]};
 const L=pg===0?[[P1,-.1,-.7,.1,.5],[P1,.1,-.9,.2,.5],[P2,.1,-.7,.2,.6],[P2,.1,-1.0,.2,.6],[P3,.1,-.7,.2,.5],[P3,.1,-1.0,.2,.5]]:[[P1,.3,-.5,.3,1.9],[P1,.3,-.8,.3,2.2],[P2,.3,-.5,.3,2.0],[P2,.4,-.8,.3,2.2],[P3,.3,-.5,.3,2.0],[P3,.4,-.2,.3,2.2]];
 L.forEach(([P,a,roll,pitch,sa],i)=>cell(x,i,f({...P,a,roll,pitch,sa})));
};
