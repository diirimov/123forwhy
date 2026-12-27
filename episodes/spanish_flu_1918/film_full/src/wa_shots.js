'use strict';
for (const [a, b] of [[109, 111], [115, 118]]) sh(bt(a), bt(b), (ctx, t) => { ctx.fillStyle = '#666'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; ctx.font = '90px Inter'; ctx.fillText('wa ' + t.toFixed(2), 300, 900); });
