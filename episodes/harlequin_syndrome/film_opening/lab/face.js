'use strict';
const L0 = { x: 0.55, sh: 1.0, rim: '#ffd8a0', rimK: 1, refl: 'candles', glint: '#ffe0b0' };
window.renderFrame = t => { const x = document.getElementById('c').getContext('2d'); x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; _litN=0; x.fillStyle='#4a2c34'; x.fillRect(0,0,1080,1920); const pg = Math.floor(t);
  const one = (X,Y,s,e,o={}) => { x.save(); x.translate(X,Y); x.scale(s,s); ks(x); const E=Object.assign({},KPE,e), C=gzCam(E); hqHair(x,C,t,L0,1,{dis:o.dis}); const f=hqHead(x,E,L0,t,o); hqHair(x,C,t,L0,0,{damp:1}); if(o.mask) hqMask(x,C,t,L0,Object.assign({HH:f.HH},o.mask)); x.restore(); };
  const run=[{p:'temple',t0:-0.6,d:1.2,r:6},{p:'nose',t0:-.5,d:1.4,r:5},{p:'cheek',t0:-.3,d:1.2,r:6.4}];
  if(pg===0) one(540,900,2.5,{browIn:.12,lidU:1},{dis:1,sw:1.1,run});
  if(pg===1) one(540,1000,2.3,{lookX:.3},{dis:.8,sw:.5,mask:{gleam:.3}});
  if(pg===2) { one(280,460,1.3,{yaw:-.5},{dis:1,sw:1,run}); one(800,460,1.3,{yaw:.5},{dis:1,sw:1,run}); one(280,1300,1.3,{yaw:-.35,open:.5,browIn:.8,browPinch:.6},{dis:1,sw:1,run}); one(800,1300,1.3,{yaw:.3,smile:.7,cheek:.4},{dis:0,sw:0,mask:{}}); }
  if(pg===3) one(540-60*6,1000,6,{lookX:-.3},{dis:.8,sw:.6,mask:{gleam:.3}}); };
window.ready=(async()=>{initPost();})();
