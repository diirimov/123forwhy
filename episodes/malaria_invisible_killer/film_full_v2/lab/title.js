// only the title and the captions, on a dark red ground
window.renderFrame = t => { SH.length = 0; sh(0, 99, ctx => { ctx.fillStyle = '#4a1214'; ctx.fillRect(0, 0, W, H); }, { grade: 'blood' }); peFrame(document.getElementById('c'), t); };
