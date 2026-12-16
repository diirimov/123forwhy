// ============================================================================
// ALZHEIMER'S · shot helpers: the music clock (absolute times from beat_map.js), cameras, expression mixing, the
// standard framings. stCam / exMix / exAdd / stCU / stSpeak are the Stroke V2 helpers (st2_shots_a.js), copied
// verbatim so the Stroke shot files do not have to be loaded.
// ============================================================================
'use strict';
const B_ = i => BM.bars[i];
const BB = (bar, beat) => BM.bars[bar] + beat * BM.beat;   // bar index (0-based), beat 0..3 (fractions allowed)
const AZ_DROP = BM.cues.drop;                               // 3.692: the drop, on "daughter"
function stCam(keys, lt, t, k = 0.005) { const c = camAt(lt, keys); c.z *= 1 + kickZ(t, k); return c; }
function stSpeak(t, a, b, k = 0.24, rate = 13.5) { if (t < a || t > b) return 0; const u = t - a; return k * Math.abs(Math.sin(u * rate)) * (0.65 + 0.35 * Math.sin(u * 4.7 + 1)) * smooth(clamp(u / 0.08)) * smooth(clamp((b - t) / 0.08)); }
function exMix(a, b, u) { const o = Object.assign({}, a); for (const k in b) { const va = a[k] ?? TT_EX0[k] ?? 0, vb = b[k]; o[k] = typeof vb === 'number' ? lerp(typeof va === 'number' ? va : 0, vb, u) : (u > 0.5 ? vb : va); } for (const k in a) if (!(k in b) && typeof a[k] === 'number') o[k] = lerp(a[k], TT_EX0[k] ?? 0, u); return o; }
function exAdd(e, d) { const o = Object.assign({}, e); for (const k in d) o[k] = (o[k] || 0) + d[k]; return o; }
function stCU(ctx, cam, o) { const f = Object.assign({}, o); f.y = o.cy + 300 * o.s; f.x = o.cx; layer(ctx, cam, 1, () => stFig(ctx, f)); return f; }
// colour grades (post() lays them in soft-light): the cold present, the gold past, the rose past
const AZ_GR = { cold: 'rgba(70,110,170,0.34)', cool: 'rgba(90,120,170,0.24)', gold: 'rgba(255,170,80,0.3)', rose: 'rgba(255,150,130,0.26)', amber: 'rgba(255,140,60,0.3)' };
// the melody: each music-box note (LEADS) gives a small life pulse (a blink of light, a breath)
function azNote(t, tau = 0.14) { return pls(LEADS, t, tau); }

// ---------------------------------------------------------------- the present: room, light, the two at the table
function azRoomSoft(ctx, cam, t, key, d, depth = 0.6, o = {}) { soft(ctx, key, d, x => layer(x, cam, depth, () => azRoom(x, t, o))); }
function azRoomLight(ctx, cam, k = 1, extra = [], ambU = 1) {   // ambU < 1 fades the whole light map in from neutral
    const [wx, wy] = bd2Scr(cam, 0.6, AZ_R.winX, AZ_R.winY), z = bd2Zoom(cam, 0.6);
    bd2Light(ctx, ambU >= 1 ? '#5c6674' : ttHex(mix('#ffffff', '#5c6674', ambU)), [{ x: wx, y: wy, r: 1500 * z, c: '#e8f0fa', k: 0.9 * k, bloom: 0 }, { x: wx, y: wy + 760 * z, r: 1000 * z, c: '#dfe8f4', k: 0.45 * k }].concat(extra));
}
// world placement of the two at the table: Mom left (turned right, to her daughter), the daughter right
const AZ_SEAT = { mom: { x: 292, y: 925, s: 0.78, lean: 0.03 }, dtr: { x: 795, y: 940, s: 0.74, lean: -0.04 } };
const AZ_BOX = { x: 545, y: 1395, s: 0.95 };   // the music box on the table (world)
function azPair(ctx, cam, t, o = {}) {
    const em = o.em || Object.assign({}, AZ_EX.lost, { yaw: 0.26, lookX: 0.2, lookY: 0.45, roll: 0.03 });
    const ed = o.ed || Object.assign({}, AZ_EX.hopeful, { yaw: -0.28, lookX: -0.55, lookY: 0.1, roll: -0.04 });
    const M = Object.assign({ P: AZ_MOM, ex: em, Lt: AZ_LT.day, t, twist: 0.32 }, AZ_SEAT.mom, o.m || {});
    const D = Object.assign({ P: AZ_DTR, ex: ed, Lt: AZ_LT.dayL, t, twist: -0.36 }, AZ_SEAT.dtr, o.d || {});
    // Mom holds her teacup in both hands; the daughter's near hand rests by the music box she has just opened
    const cm = o.cup || { x: 30, y: 480, s: 1.1 };
    M.preArms = c => azTeacupMug(c, cm.x, cm.y, cm.s, t);
    M.armL = o.mArmL || st3ArmCup(AZ_MOM, -1, cm.x, cm.y + 18, cm.s, [-262, 350], { v: 0.5 });
    M.armR = o.mArmR || st3ArmCup(AZ_MOM, 1, cm.x, cm.y + 18, cm.s, [238, 350], { v: 0.52, wrap: 0.85 });
    D.armL = o.dArmL || st3ArmFlat(AZ_DTR, o.dHand || [-250, 470], 0.3, [-300, 330], { s: 0.92, mir: -1, h: { curl: [0.25, 0.28, 0.32, 0.38], sq: 0.45 } });
    D.armR = o.dArmR || st3ArmFlat(AZ_DTR, [110, 520], 2.6, [260, 340], { s: 0.9, mir: 1, h: { curl: [0.35, 0.36, 0.4, 0.45], sq: 0.45 } });
    layer(ctx, cam, 1, () => {
        stFig(ctx, Object.assign({}, D, { pass: 'body' })); stFig(ctx, Object.assign({}, M, { pass: 'body' }));
        azTable(ctx, t, {});
        azTeapot(ctx, 1010, 1250, 0.62, t);
        if (!o.noBox) azMusicBox(ctx, AZ_BOX.x, AZ_BOX.y, AZ_BOX.s, t, o.box || { lid: 1, spin: azSpin(t) });
        stFig(ctx, Object.assign({}, D, { pass: 'arms' })); stFig(ctx, Object.assign({}, M, { pass: 'arms' }));
    });
}
// the music box's dancers turn once per bar while the tune plays
function azSpin(t) { return t / BM.bar; }
// a teacup drawn in the hands' frame (bottom of the cup at y, like stMug2): saucer omitted, the cup alone
function azTeacupMug(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -62, 0, 62, 0, [[0, '#c0c8d0'], [0.38, '#ffffff'], [1, '#a0aab4']]);
    ctx.beginPath(); ctx.moveTo(-62, -132); ctx.bezierCurveTo(-64, -40, -40, 0, 0, 0); ctx.bezierCurveTo(40, 0, 64, -40, 62, -132); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#4a5260'; ctx.lineWidth = 2.5; ctx.stroke();
    for (let k = 0; k < 4; k++) { const px = -40 + k * 27, py = -70 + Math.abs(k - 1.5) * 6; ctx.fillStyle = '#d88a9a'; ellipse(ctx, px, py, 9, 8); ctx.fill(); ctx.fillStyle = '#b8607a'; ellipse(ctx, px + 1, py, 4, 4); ctx.fill(); ctx.fillStyle = '#7a9a6a'; ellipse(ctx, px + 10, py + 5, 6, 3, 0.5); ctx.fill(); }
    ctx.fillStyle = '#8a5a30'; ellipse(ctx, 0, -132, 58, 13); ctx.fill(); ctx.strokeStyle = '#c8a860'; ctx.lineWidth = 3; ellipse(ctx, 0, -132, 62, 15); ctx.stroke();
    ctx.restore();
}
const AZ_FLASH = [];   // [t, k, 'r,g,b'] flashes over the frame (az_main.js draws them)
