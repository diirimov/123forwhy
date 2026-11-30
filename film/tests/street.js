const FX=require('../src/fx');const E=require('../src/env_city');const CH=require('../src/char');const fs=require('fs');
const [c,x]=FX.canvas();const [o,ox]=FX.canvas();
let t0=Date.now();
const t=+process.argv[3]||1;
const r=E.drawStreet(x,{t,cam:{z:0},actors:[{ch:CH.LEO,X:-40,Z:520,opt:{walk:t*1.1%1,t,yaw:0.2,exp:{smile:0.3}}},{ch:CH.MIA,X:200,Z:1300,opt:{walk:0,t,yaw:-0.4,exp:{smile:0.5}}}]});
for(const p of r.people) p.d(x);
FX.post(ox,c,{},1);
console.log('ms',Date.now()-t0);
fs.writeFileSync(process.argv[2],o.toBufferSync('png'));
