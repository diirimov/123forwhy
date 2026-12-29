'use strict';
const LT = { x: 0.55, sh: 1.0, rim: '#ffd8a0', rimK: 1, refl: 'candles', glint: '#ffe0b0' };
const CS=[{k:'line',x:0,z:120,a0:0,w:.02,who:['harl','belle']},{k:'wheel',x:-300,z:-260,a0:1,w:.42,who:['m1','w1']},{k:'arch',x:290,z:-300,a0:.2,who:['m2','w2']},{k:'wheel',x:0,z:-620,a0:2,w:-.42,who:['m3','w4']},{k:'line',x:-420,z:-900,a0:.3,who:['m5','w6']},{k:'arch',x:420,z:-900,a0:-.3,w:-.7,who:['m4','w3']}];
window.renderFrame = t => { const x = document.getElementById('c').getContext('2d'); x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; _litN=0; const C=t>2?{x:0,y:135,z:480,f:1650,hy:1010}:{x:0,y:165,z:820,f:1500,hy:900}; hallSet(x,C,t); hallLight(x,C,t); hqRoom(x,C,t,CS,LT); hallAir(x,t); kpFinish(x,t,{grade:'ball',vig:.5,grain:.05}); };
window.ready=(async()=>{initPost();if(window.vapInit)vapInit();hallInit();})();
