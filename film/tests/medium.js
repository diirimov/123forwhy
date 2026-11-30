const FX=require('../src/fx');const CH=require('../src/char');const fs=require('fs');
const [c,x]=FX.canvas(2160,1920);const g=x.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#c8a0c0');g.addColorStop(1,'#f0c0a8');x.fillStyle=g;x.fillRect(0,0,2160,1920);
CH.drawCharacter(x,CH.LEO,{x:540,y:1000,s:2.4,t:1,yaw:0.3,exp:{smile:0.6,eyeX:0.4,blush:0.4},light:{side:1,col:'#ffe0b0',rim:1}});
CH.drawCharacter(x,CH.MIA,{x:1620,y:1000,s:2.3,t:1,yaw:-0.3,wind:0.5,exp:{smile:0.7,eyeX:-0.4,blush:0.5},light:{side:-1,col:'#ffe0b0',rim:1}});
fs.writeFileSync(process.argv[2],c.toBufferSync('png'));
