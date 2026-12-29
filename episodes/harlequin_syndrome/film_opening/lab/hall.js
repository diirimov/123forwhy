'use strict';
window.renderFrame = t => { const x = document.getElementById('c').getContext('2d'); x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; _litN=0; const C=[{x:0,y:190,z:820,f:1500,hy:1080},{x:-120,y:150,z:300,f:1500,hy:1000},{x:260,y:330,z:900,f:1300,hy:900}][Math.floor(t)]; hallSet(x,C,t); hallLight(x,C,t); hallAir(x,t); kpFinish(x,t,{grade:'ball',vig:.5,grain:.05}); };
window.ready=(async()=>{initPost();if(window.vapInit)vapInit();hallInit();})();
