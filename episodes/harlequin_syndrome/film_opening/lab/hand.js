'use strict';
const L0 = { x: 0.55, sh: 1.0, rim: '#ffd8a0', rimK: 1, refl: 'candles', glint: '#ffe0b0' };
window.renderFrame = t => { const x = document.getElementById('c').getContext('2d'); x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; x.fillStyle='#6a4a54'; x.fillRect(0,0,1080,1920); let i=0; x.font='30px sans-serif';
 const poses=Object.keys(HP); const pn=poses[Math.floor(t)]; for(const h of [1,-1]) for(const roll of [-.9,0,.9,2.2]) for(const pitch of [0]) for (const a of [-2.7,-1.4,.5]) { const c=i%4, r=Math.floor(i/4); x.save(); x.translate(135+c*270,190+r*310); ks(x); const G=hdHand({x:-60*Math.cos(a),y:-60*Math.sin(a),s:1,a,roll,pitch,h,K:'m',p:HP[pn]}); hdDraw(x,[{G,S:KSK.glove,ink:2.3}],{lt:[.4,-.7]}); x.fillStyle='#fff'; x.fillText(`h${h} r${roll} a${a}`,-110,140); x.restore(); i++; } x.fillText(pn,40,40); };
window.ready=(async()=>{initPost();})();
