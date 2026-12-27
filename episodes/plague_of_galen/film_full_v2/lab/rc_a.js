// rc lab: frame n = one case (integers), or the film time for the shots
window.ready = (async () => { await rmFonts(); initPost(); for (const f of ['vapInit', 'matInit', 'bdInit', 'rcInit']) if (typeof window[f] === 'function') window[f](); })();
const CASE = [
 (ctx) => { ctx.fillStyle = '#6a5a50'; ctx.fillRect(0, 0, W, H); bdDoll(ctx, 540, 1500, 60, 0); },
 (ctx) => { const t = 1, m = 'sun', cam = bdCam('foot', { x: 75, z: 190, y: 95, f: 2080, hy: 840 }); bdRoom(ctx, cam, t, m, { view: 'foot', open: 1 }); bdPeople(ctx, cam, t, m, c => { bdBedBack(c, 'foot', cam, t, {}); bdBlanket(c, 'foot', cam, t, { top: -34, bunch: 0.75, L: 8, R: 30 }); }, { view: 'foot', open: 1 }); },
 (ctx) => { const t = 1, m = 'sun', cam = bdCam('foot', { x: 80, z: 60, y: 22, f: 2600, hy: 900 }); bdRoom(ctx, cam, t, m, { view: 'foot', open: 1 }); const F = { id: 'yrLuc', x: 60, y: 0, z: -60, yaw: 0.6, pose: PZ({ pel: [0, 61, -36], fr: [-9, 0, 0], fl: [9, 0, 3] }), face: PF.calm, Lt: bdLt(m, 'foot'), O: LUC_BED, noBelt: 1, mud: 0 }; bdPeople(ctx, cam, t, m, c => { bdBedBack(c, 'foot', cam, t, {}); rmFig(c, cam, F, t); }, { view: 'foot', open: 1 }); },
 (ctx) => { const t = 1, m = 'dawn', cam = bdCam('door', { x: -80, z: 260, y: 112, f: 2000, hy: 760 }); bdRoom(ctx, cam, t, m, { view: 'door', open: 0.5 }); const q = bdProp('door', cam, t, { up: 0.3, L3: bdL3(m), Lt: bdLt(m, 'door'), face: PF.calm }); bdPeople(ctx, cam, t, m, c => q.all(c), { view: 'door', open: 0.5, light: { at: q.head } }); }
];
window.renderFrame = t => { const c = document.getElementById('c'), ctx = c.getContext('2d'); if (window._litN !== undefined) window._litN = 0; try { _litN = 0; } catch (e) {} ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1; (CASE[Math.floor(t)])(ctx, t - Math.floor(t)); };
