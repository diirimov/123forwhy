'use strict';
const L0 = { x: 0.55, sh: 1.0, rim: '#ffd8a0', rimK: 1, refl: 'candles', glint: '#ffe0b0' };
window.renderFrame = t => { const x = document.getElementById('c').getContext('2d'); x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; _litN=0; x.fillStyle='#6a5058'; x.fillRect(0,0,1080,1920); const pg = Math.floor(t);
  const one=(who,P,X,Y,s,o)=>{ x.save(); x.translate(X,Y); x.scale(s,s); ks(x); hqFig(x,t,fig(who,Object.assign({D:14000,y:20},P)),L0,o); x.restore(); };
  if(pg===0){ one('harl',{yaw:-.2,head:{yaw:-.1}},290,200,.58,{mask:0,dis:1,sw:1,near:1}); one('belle',{yaw:-.3,head:{yaw:-.3}},790,200,.58,{near:1}); }
  if(pg===1){ one('harl',{yaw:-.9,head:{yaw:-.5}},200,150,.3,{}); one('harl',{yaw:2.6},540,150,.3,{}); one('harl',{yaw:1.4},880,150,.3,{}); one('belle',{yaw:-.9},200,1050,.3,{}); one('belle',{yaw:2.6},540,1050,.3,{}); one('belle',{yaw:1.4},880,1050,.3,{}); }
  if(pg===2) ['m1','m2','m3','m4','m5','m6','w1','w2','w3','w4','w5','w6'].forEach((w,i)=>one(w,{yaw:[-.3,.3,-.5,.5,.2,-.2][i%6]},100+(i%6)*176,140+(i>5?900:0),.27,{}));
  if(pg===3) one('harl',{yaw:-.25,head:{yaw:-.12}},540,700,1.6,{mask:1,dis:.8,sw:.8,near:1}); };
window.ready=(async()=>{initPost();})();
{ const r0 = window.renderFrame; window.renderFrame = t => { if (t < 4) return r0(t); const x = document.getElementById('c').getContext('2d'); x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; _litN=0; x.fillStyle='#6a5058'; x.fillRect(0,0,1080,1920); const one=(who,P,X,Y,s,o)=>{ x.save(); x.translate(X,Y); x.scale(s,s); ks(x); hqFig(x,t,fig(who,Object.assign({D:14000,y:20},P)),L0,o); x.restore(); };
 one('harl',{yaw:-.3,lean:.06,head:{yaw:-.15,pitch:-.05},arms:{L:{at:[-420,560,260],over:true},R:{at:[330,120,260],pole:[1,.4,.2],over:true,hand:{cu:.7}}},legs:{L:{at:[-160,2600,140]},R:{at:[180,2660,-120]}},y:60},330,200,.56,{near:1});
 one('belle',{yaw:.5,lean:-.05,head:{yaw:.2},arms:{L:{at:[-420,480,120]},R:{at:[330,700,200]}},sk:u=>[90*u*u,-20*u*u,0]},800,240,.52,{near:1}); }; }
