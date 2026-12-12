const LAB = {};
LAB.grid = (ctx, t) => {   // the stock Tetanus cast, to learn the face coordinates
  const Lt = { x: 0.5, key: '#ffd8a0', amb: '#303848', rim: '#a9bcff', rimK: 0.6, k: 1 };
  ttFace(ctx, 300, 500, 0.9, TT_PERS.smith, TT_EX.content || {}, Lt, t);
  ctx.save(); ctx.translate(300, 500); ctx.scale(0.9, 0.9); ctx.strokeStyle = 'rgba(0,255,0,0.6)'; ctx.lineWidth = 2;
  for (let y = -400; y <= 400; y += 50) { ctx.beginPath(); ctx.moveTo(-250, y); ctx.lineTo(250, y); ctx.stroke(); ctx.fillStyle = '#0f0'; ctx.font = '20px Inter'; ctx.fillText(y, 255, y + 6); }
  for (let x = -250; x <= 250; x += 50) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, 400); ctx.stroke(); }
  ctx.restore();
  ttFigure(ctx, 760, 1850, 0.9, TT_PERS.anna, ttIdlePose(t, {}), Lt, t);
  ttFigure(ctx, 760, 1100, 0.6, TT_PERS.smith, ttIdlePose(t, {}), Lt, t);
  ctx.save(); ctx.strokeStyle = '#0f0'; for (let y = 0; y < 1920; y += 100) { ctx.beginPath(); ctx.moveTo(560, y); ctx.lineTo(1080, y); ctx.stroke(); ctx.fillStyle = '#0f0'; ctx.fillText(y, 570, y - 4); } ctx.restore();
};
LAB.cast = (ctx, t) => {   // the family + sailor + physician, full body and close-ups
  ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#3a3440'], [1, '#1a1418']]); ctx.fillRect(0, 0, W, H);
  const Lt = { x: 0.55, key: '#ffd8a0', amb: '#303848', rim: '#a9bcff', rimK: 0.6, k: 1 };
  ttFace(ctx, 190, 300, 0.5, BD_PERS.piero, TT_EX.content, Lt, t);
  ttFace(ctx, 540, 300, 0.5, BD_PERS.agnese, TT_EX.content, Lt, t);
  ttFace(ctx, 890, 300, 0.5, BD_PERS.bianca, TT_EX.sweet, Lt, t);
  ttFace(ctx, 190, 760, 0.5, BD_PERS.sailor, TT_EX.sick, Lt, t);
  ttFace(ctx, 540, 760, 0.5, BD_PERS.doc, TT_EX.grave, Lt, t);
  ttFace(ctx, 890, 760, 0.5, BD_PERS.priest, TT_EX.pray, Lt, t);
  const xs = [110, 270, 420, 560, 700, 850, 990];
  const P = [BD_PERS.piero, BD_PERS.agnese, BD_PERS.bianca, BD_PERS.sailor, BD_PERS.doc, BD_PERS.priest, bdTownsperson(3)];
  P.forEach((p, i) => ttFigure(ctx, xs[i], 1880, 0.55, p, ttIdlePose(t + i, { ex: TT_EX.neutral, turn: 0.3 }), Lt, t));
};
LAB.town = (ctx, t) => {
  ctx.fillStyle = '#2a2830'; ctx.fillRect(0, 0, W, H);
  const Lt = { x: 0.55, key: '#ffd8a0', amb: '#303848', rim: '#a9bcff', rimK: 0.6, k: 1 };
  for (let i = 0; i < 18; i++) { const r = Math.floor(i / 6), c = i % 6; ttFigure(ctx, 100 + c * 176, 700 + r * 600, 0.5, bdTownsperson(i + 1), ttIdlePose(t + i, { turn: 0.25 }), Lt, t); }
};
LAB.set = (ctx, t, a) => { const cam = { x: 0, y: 0, z: 1, r: 0 }; const fn = { street: ttStreetW, home: ttHomeW, room: ttRoomW, micro: ttMicroM, chest: ttChestM, clinic: ttClinic }[a.n]; fn(ctx, t, cam, a.o || {}); };
