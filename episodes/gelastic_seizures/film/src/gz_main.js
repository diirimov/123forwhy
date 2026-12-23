// GELASTIC SEIZURES · driver: shots, post, title, captions.
'use strict';
let OUT, octx, SCENE, sctx;
window.ready = (async () => { for (const [n, u] of [['Cinzel', 'Cinzel-VF.ttf'], ['Inter', 'Inter-VF.ttf']]) { const f = new FontFace(n, `url(assets/fonts/${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); } OUT = document.getElementById('c'); octx = OUT.getContext('2d'); SCENE = mkCanvas(W, H); sctx = SCENE.getContext('2d'); initPost(); gdInit(); SHOTS.sort((a, b) => a.a - b.a); })();
const findShot = t => { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q.a - 1e-6) s = q; return s; };
// captions
const VO = 0.52;   // the narrator starts here; word times measured from the take
cap(VO - 0.03, 3.42, ['His laughter was', 'actually a seizure.'], ['seizure'], { wordTimes: [[0, 0.13, 0.55].map(v => VO + v - 0.04), [0.84, 1.10, 1.20].map(v => VO + v - 0.04)] });
cap(gb(16), 9.95, ['At first, his family', 'laughed with him.'], ['laughed']);
cap(13.36, 15.6, ['Then they noticed', 'his eyes.'], ['eyes']);
cap(19.56, 21.95, ['It happened again.'], ['again']);
cap(22.2, 24.12, ['And again.'], ['again']);
cap(27.05, 29.0, ['Even in his sleep.'], ['sleep'], { y: 225 });
cap(35.6, 36.98, ['Mom… I’m scared.'], ['scared'], { y: 1500, wordTimes: [[35.6, 36.02, 36.14]] });
cap(37.25, 38.72, ['These were seizures.'], ['seizures']);
cap(38.95, 41.05, ['A rare form of epilepsy.'], ['epilepsy'], { y: 225 });
cap(41.3, 44.85, ['In his case, a small growth', 'deep inside his brain', 'caused them.'], ['small', 'growth'], { size: 64, y: 1410 });
cap(46.15, 47.6, ['He was awake.'], ['awake']);
cap(48.0, 50.15, ['He felt no joy.'], ['no', 'joy'], { y: 1500 });
cap(50.5, 53.6, ['He couldn’t', 'stop laughing.'], ['laughing'], { y: 1430 });
cap(56.35, 59.8, ['Sometimes, laughter', 'is a cry for help.'], ['cry', 'help'], { y: 1470 });
// title: GELASTIC lands on the bar, SEIZURES on the next beat; it holds until the dinner
const TT0 = gb(8), TT1 = gb(15);
function gzTitle(ctx, t) { if (t < TT0 - 1e-6 || t >= TT1 - 1e-6) return; const u = t - TT0, out = easeIn(clamp((t - TT1 + 0.16) / 0.16), 2), sc = lerp(1.09, 1, easeOut(clamp(u / 0.8), 3)) + u * 0.007; ctx.save(); ctx.globalAlpha = 1 - out; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const q0 = clamp((u + 0.05) / 0.14);
    ctx.fillStyle = lg(ctx, 0, 0, 0, 700, [[0, `rgba(14,6,14,${0.72 * q0})`], [0.6, `rgba(14,6,14,${0.5 * q0})`], [1, 'rgba(14,6,14,0)']]); ctx.fillRect(0, 0, W, 700); ctx.translate(W / 2, 318); ctx.scale(sc, sc);
    const big = (s, yy, size, q) => { if (q <= 0) return; ctx.save(); ctx.globalAlpha *= q; if (q < 1) ctx.filter = `blur(${((1 - q) * 12).toFixed(1)}px)`; ctx.font = `800 ${size}px Cinzel`; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8; ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(18,9,6,0.95)'; ctx.strokeText(s, 0, yy); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; for (let i = 6; i > 0; i--) { ctx.fillStyle = ttHex(mix('#7a3a1c', '#3a1810', i / 6)); ctx.fillText(s, i * 0.7, yy + i); } ctx.fillStyle = lg(ctx, 0, yy - size * 0.42, 0, yy + size * 0.42, [[0, '#fff8dc'], [0.42, '#f6d37e'], [0.6, '#d2923c'], [1, '#8a4a1c']]); ctx.fillText(s, 0, yy); const gx = lerp(-900, 900, clamp((u - 0.7) / 1.1)); ctx.fillStyle = lg(ctx, gx - 130, 0, gx + 130, 40, [[0, 'rgba(255,255,240,0)'], [0.5, 'rgba(255,255,240,0.8)'], [1, 'rgba(255,255,240,0)']]); ctx.fillText(s, 0, yy); ctx.restore(); };
    big('GELASTIC', -84, 162, easeOut(clamp((u + 0.05) / 0.14), 2)); big('SEIZURES', 84, 162, easeOut(clamp((u - GB.beat + 0.05) / 0.14), 2)); const r = easeOut(clamp((u - 2 * GB.beat + 0.04) / 0.3), 3); if (r > 0) { ctx.strokeStyle = '#e8c070'; ctx.fillStyle = '#e8c070'; ctx.lineWidth = 3; for (const y of [-190, 186]) { ctx.beginPath(); ctx.moveTo(-370 * r, y); ctx.lineTo(370 * r, y); ctx.stroke(); for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 370 * r, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); } } } ctx.restore(); }
window.renderFrame = t => { const s = findShot(t); sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalAlpha = 1; sctx.globalCompositeOperation = 'source-over'; sctx.filter = 'none'; sctx.fillStyle = '#000'; sctx.fillRect(0, 0, W, H); sctx.save(); s.fn(sctx, t - s.a, t, s.b - s.a); sctx.restore(); octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; octx.filter = 'contrast(1.1) saturate(0.96) brightness(0.94)'; octx.drawImage(SCENE, 0, 0); octx.filter = 'none'; post(octx, t, s.post || {});
    flash(octx, t >= TT0 && t < TT0 + 0.2 ? 0.34 * (1 - (t - TT0) / 0.2) : 0); flash(octx, t >= gb(15) && t < gb(15) + 0.26 ? 0.5 * (1 - (t - gb(15)) / 0.26) : 0, '255,214,150'); for (const [n, a, c] of [[44, 0.3, '255,250,226'], [50, 0.3, '255,240,200'], [55, 0.3, '255,240,200'], [122, 0.35, '255,214,150']]) { const u = t - gb(n); if (u >= -1e-6 && u < 0.2) flash(octx, a * (1 - u / 0.2), c); } gzTitle(octx, t); for (const c of CAPS) drawCaption(octx, t, c); };
