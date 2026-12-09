// ============================================================================
// THE SLEEPING VILLAGE · sets 2: Kalachi street (wide and street level), the village shop, the bus stop, the
// hospital ward, the abandoned uranium mine, the lab, the classroom.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- the main street, looking down it to the steppe
// o.hy: horizon y; o.dusk 0..1 (evening light); o.empty 0..1 (boarded windows, no smoke, no people)
function svStreetStatic(x, o) {
    const hy = o.hy, vx = o.vx;
    // houses down both sides, receding to the vanishing point; nearer = larger. Gables, slate, blue frames.
    const side = (sd) => { const r = rngFrom(sd > 0 ? 71 : 73);
        for (let k = 9; k >= 0; k--) { const z = 1 + k * 0.8, sc = 1 / z, gy = hy + 900 * sc, hw = 1050 * sc, gx = sd > 0 ? vx + 820 * sc : vx - 820 * sc - hw;
            const walls = ['#d8d2c4', '#c8c0ae', '#e4dccc', '#b8b0a0', '#d0c8b8'], trims = ['#4a7aa8', '#3a6a8a', '#5a8a6a', '#7a5a3a', '#2a5a9a'];
            const empty = o.empty > 0.5 && r() < 0.6 ? 'boarded' : false;
            const sty = ['plaster', 'silicate', 'board', 'plaster', 'brick'][Math.floor(r() * 5)], rt = ['slate', 'iron', 'tin', 'slate'][Math.floor(r() * 4)];
            svHouse(x, gx, gy - 60 * sc, hw, 520 * sc, { seed: 100 + k * 7 + (sd > 0 ? 3 : 0), style: sty, roofType: rt, boardCol: ['#5a7a8a', '#6a8a5a', '#8a6a4a'][k % 3], brick: sty === 'brick', dish: r() < 0.6 ? (r() < 0.5 ? 1 : -1) : 0, porch: r() < 0.4 ? -sd : 0, fuel: r() < 0.5 ? sd : 0, wall: walls[Math.floor(r() * 5)], trim: trims[Math.floor(r() * 5)], roof: r() < 0.5 ? '#8e8c86' : '#7a6a5e', gable: r() < 0.6, snow: true, empty, lit: o.dusk > 0.5 && !empty && r() < 0.4 ? 1 : 0, windows: 2, rh: 300 * sc });
            const fy = gy + 40 * sc; svFence(x, gx - 40 * sc, gx + hw + 40 * sc, fy, 230 * sc, { seed: 200 + k, col: ['#6a8a7a', '#8a6a4a', '#7a7a8a', '#a8a088'][k % 4], pw: 26 * sc + 1, gap: 13 * sc + 1, missing: o.empty > 0.5 ? 0.25 : 0.06 });
            svGasPipe(x, gx - 40 * sc, gx + hw + 40 * sc, fy + 10 * sc, { h: 270 * sc, r: Math.max(1.5, 11 * sc), step: 420 * sc, bends: k % 3 === 1 ? [gx + hw * 0.5] : [], bh: 260 * sc, bw: 90 * sc });
        } };
    side(-1); side(1);
}
function svStreet(ctx, t, cam, o = {}) {
    const hy = o.hy ?? 900, vx = o.vx ?? 540, dusk = o.dusk ?? 0, empty = o.empty ?? 0;
    const key = 'street' + (dusk > 0.5 ? 'D' : '') + (empty > 0.5 ? 'E' : '');
    const st = svCache(key, 2200, 2400, (x) => { x.translate(560, 0); svStreetStatic(x, { hy, vx, dusk, empty }); });
    L(ctx, cam, 0.25, () => { svSky(ctx, t, -600, -400, 2280, hy + 420, dusk > 0.5 ? { top: '#2a2a48', hor: '#e8905a', warm: '#ffb070', low: '#f0a060', cloud: '#6a5a70', shadow: '#2a2438', seed: 9, n: 18 } : { top: '#7e8898', hor: '#dcd8d0', seed: 9, n: 18, wind: o.wind ?? 18 }); });
    L(ctx, cam, 0.5, () => { svSteppe(ctx, t, -800, hy, 2700, 700, { seed: 13, g1: dusk > 0.5 ? '#6a5040' : '#8a7a58', far: dusk > 0.5 ? '#3a3040' : '#6a6458' });
        // far: the grain silo and the mine's headframe on the horizon (the village's two landmarks)
        ctx.fillStyle = dusk > 0.5 ? '#2a2430' : '#6e6e70'; ctx.fillRect(vx + 300, hy - 120, 46, 120); ctx.fillRect(vx + 350, hy - 90, 40, 90); ctx.beginPath(); ctx.moveTo(vx - 520, hy); ctx.lineTo(vx - 500, hy - 150); ctx.lineTo(vx - 470, hy - 150); ctx.lineTo(vx - 450, hy); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(vx - 510, hy - 120); ctx.lineTo(vx - 460, hy - 40); ctx.moveTo(vx - 460, hy - 120); ctx.lineTo(vx - 510, hy - 40); ctx.stroke(); ctx.beginPath(); ctx.arc(vx - 485, hy - 158, 14, 0, TAU); ctx.stroke(); });
    L(ctx, cam, 1, () => {
        svRoad(ctx, t, -1200, 2300, hy, 2600, { vx, seed: 31, sky: dusk > 0.5 ? '#e8a070' : '#c8ccd0', sky2: dusk > 0.5 ? '#6a4a5a' : '#8a92a0' });
        ctx.drawImage(st, -560, 0);
        // utility poles down the right side with sagging wires; street lamps on some
        let prev = null; for (let k = 6; k >= 0; k--) { const z = 1 + k * 1.1, sc = 1 / z, px = vx + 700 * sc, py = hy + 960 * sc; const ins = svPole(ctx, px, py, 1250 * sc, { s: sc * 1.6, lean: 0.02 * (k % 3 - 1), lamp: k % 2 === 0 ? (dusk > 0.5 && empty < 0.5 ? 1 : 0.0001) : 0 }); if (prev) svWires(ctx, t, prev, ins, 30 * sc, 'rgba(20,20,22,0.75)', Math.max(1, 2.6 * sc)); prev = ins; }
        if (o.smoke !== false && empty < 0.5) for (const [cx, cy, s] of [[vx - 420, hy + 40, 0.7], [vx + 260, hy + 70, 0.5], [vx - 160, hy + 10, 0.35]]) ttSmoke(ctx, t, cx, cy, '#b8b4ae', 0.25, 3, 7, 220 * s, s);
        svGrass(ctx, t, -400, 1500, hy + 600, 40, 60, 7, '#a8925e', 1.2);
        // a parked Lada on the near left verge (gone when the village empties), a near fence corner on the right
        if (empty < 0.5 && o.car !== false) svLada(ctx, vx - 640, hy + 860, 0.62, t, { col: '#c8c2b0', dir: 1 });
        svFence(ctx, vx + 560, vx + 1200, hy + 980, 420, { seed: 57, col: '#7a6a5a', missing: 0.12, pw: 40, gap: 18 });
    });
    if (o.haze !== false) svWindHaze(ctx, t, hy + 40, 300, 0.2, dusk > 0.5 ? '#d8a080' : '#dcd8d0');
}
// ---------------------------------------------------------------- a house front at street level (a bench, the fence)
function svYard(ctx, t, cam, o = {}) {
    L(ctx, cam, 0.3, () => { svSky(ctx, t, -400, -300, 1900, 900, { top: '#7e8898', hor: '#dcd8d0', seed: o.seed || 17, n: 10 }); });
    L(ctx, cam, 0.85, () => {
        svHouse(ctx, -260, 1300, 1500, 760, { seed: o.seed || 5, wall: o.wall || '#d8d2c4', trim: o.trim || '#3a6a9a', roof: '#8e8c86', gable: false, windows: 2, shutters: true, dish: 1, fuel: -1, brick: o.brick, chimney: false, rh: 260 });
        ctx.fillStyle = '#5a5248'; ctx.fillRect(-300, 1300, 1700, 40);
    });
    L(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1330, 0, 1920, [[0, '#7a6e5c'], [1, '#3a3024']]); ctx.fillRect(-400, 1330, 1900, 700);
        svNoise(ctx, -400, 1330, 1900, 600, 400, '#2a2018', 0.4, 9, 4); ctx.fillStyle = 'rgba(236,234,228,0.75)'; for (const [sx, sy, sw] of [[80, 1500, 160], [820, 1420, 120], [500, 1760, 220]]) { ellipse(ctx, sx, sy, sw, sw * 0.12); ctx.fill(); }
        svGrass(ctx, t, -200, 1300, 1345, 30, 70, 5, '#a8925e', 1);
    });
}
// the bench (lavochka) by the gate: two posts and a plank
function svBench(ctx, x, y, w, s = 1) { ctx.fillStyle = '#4a3a2a'; ctx.fillRect(x + 20 * s, y - 120 * s, 22 * s, 120 * s); ctx.fillRect(x + w - 42 * s, y - 120 * s, 22 * s, 120 * s);
    ctx.fillStyle = lg(ctx, 0, y - 140 * s, 0, y - 110 * s, [[0, '#9a8466'], [1, '#5a4a36']]); ctx.fillRect(x, y - 140 * s, w, 30 * s); ctx.strokeStyle = 'rgba(30,20,10,0.4)'; ctx.lineWidth = 2; ctx.strokeRect(x, y - 140 * s, w, 30 * s); }
// ---------------------------------------------------------------- the village shop (magazin): counter, shelves, scales
function svShop(ctx, t, cam, o = {}) {
    const bg = svCache('shop', 1400, 1400, (x) => {
        x.fillStyle = lg(x, 0, 0, 0, 1400, [[0, '#c8c4b0'], [1, '#9a9682']]); x.fillRect(0, 0, 1400, 1400); svStains(x, 0, 0, 1400, 1400, 14, '#6a6040', 5);
        // shelves: bread, jars, bottles of milk and lemonade, tins, sacks of flour, a calendar of a singer
        for (let j = 0; j < 4; j++) { const sy = 220 + j * 260; x.fillStyle = '#6a4a30'; x.fillRect(60, sy, 1280, 18); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(60, sy + 18, 1280, 10);
            const r = rngFrom(40 + j); for (let i = 0; i < 26; i++) { const ix = 80 + i * 48 + r() * 6, kind = (i + j) % 5;
                if (kind === 0) { x.fillStyle = col(mix('#c8843a', '#8a5a2a', r())); x.beginPath(); x.roundRect(ix, sy - 70, 44, 70, 14); x.fill(); }
                else if (kind === 1) { x.fillStyle = col(['#3a7a3a', '#8a2a2a', '#d8b040'][i % 3], 0.85); x.fillRect(ix + 8, sy - 110, 26, 110); x.fillRect(ix + 15, sy - 140, 12, 30); x.fillStyle = '#e8e4d8'; x.fillRect(ix + 8, sy - 70, 26, 24); }
                else if (kind === 2) { x.fillStyle = '#b8bcc0'; x.fillRect(ix + 4, sy - 56, 38, 56); x.fillStyle = col(['#c83a2a', '#2a5a9a', '#e8c040'][i % 3]); x.fillRect(ix + 4, sy - 44, 38, 26); }
                else if (kind === 3) { x.fillStyle = '#eae6dc'; x.beginPath(); x.roundRect(ix + 6, sy - 90, 34, 90, 8); x.fill(); x.fillStyle = '#3a6aaa'; x.fillRect(ix + 6, sy - 60, 34, 22); }
                else { x.fillStyle = col(mix('#e8d8b0', '#c8b890', r())); x.fillRect(ix, sy - 64, 44, 64); x.fillStyle = '#8a2a2a'; x.fillRect(ix + 6, sy - 40, 32, 10); } } }
        svNoise(x, 0, 0, 1400, 1400, 600, '#000000', 0.12, 7, 3);
    });
    L(ctx, cam, 0.9, () => { ctx.drawImage(bg, -160, 0); ttMotes(ctx, t, 0, 200, 1100, 900, 30, '#fff0d8', 0.3, 7); });
}
function svCounter(ctx, t, y, o = {}) {   // the counter top (worn linoleum on wood) and its front, an old dial scale, an abacus
    ctx.fillStyle = lg(ctx, 0, y, 0, y + 60, [[0, '#8a7a5a'], [1, '#5a4a36']]); ctx.fillRect(-200, y, 1500, 60);
    ctx.fillStyle = lg(ctx, 0, y + 60, 0, 1920, [[0, '#4a3828'], [1, '#22180e']]); ctx.fillRect(-200, y + 60, 1500, 1920);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(-200 + k * 130, y + 60); ctx.lineTo(-200 + k * 130, 1920); ctx.stroke(); }
    if (o.scale !== false) { const sx = o.sx ?? 860; ctx.fillStyle = '#c8ccd0'; ctx.fillRect(sx - 90, y - 30, 180, 30); ctx.fillStyle = '#e8ecee'; ctx.beginPath(); ctx.arc(sx, y - 120, 80, Math.PI, 0); ctx.lineTo(sx + 80, y - 30); ctx.lineTo(sx - 80, y - 30); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#3a3e42'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#f8f6ee'; ctx.beginPath(); ctx.arc(sx, y - 110, 62, Math.PI, 0); ctx.fill(); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2; for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 52, y - 110 + Math.sin(a) * 52); ctx.lineTo(sx + Math.cos(a) * 60, y - 110 + Math.sin(a) * 60); ctx.stroke(); }
        const na = Math.PI * 1.5 + (o.needle ?? 0.2); ctx.strokeStyle = '#c82a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, y - 110); ctx.lineTo(sx + Math.cos(na) * 56, y - 110 + Math.sin(na) * 56); ctx.stroke(); }
}
// ---------------------------------------------------------------- the Soviet concrete bus shelter on the steppe road
function svBusStop(ctx, t, cam, o = {}) {
    L(ctx, cam, 0.3, () => { svSky(ctx, t, -400, -300, 1900, 1400, { top: '#78849a', hor: '#dad6cc', seed: 23, n: 12, wind: 22 }); svSteppe(ctx, t, -400, 1000, 1900, 1000, { seed: 21 }); });
    L(ctx, cam, 1, () => {
        const bs = svCache('busstop', 1300, 1400, (x) => {
            // the concrete shell: a thick roof slab, a back wall with a faded mosaic (a horse rider and the sun), a side fin
            x.fillStyle = lg(x, 0, 0, 1300, 0, [[0, '#a8a49a'], [1, '#7a766c']]); x.fillRect(80, 240, 1140, 120);
            x.fillStyle = '#5a564e'; x.fillRect(80, 350, 1140, 18);
            x.fillStyle = lg(x, 0, 360, 0, 1400, [[0, '#9a968a'], [1, '#6a665c']]); x.fillRect(140, 368, 1020, 860);
            x.save(); x.beginPath(); x.rect(220, 440, 860, 560); x.clip();
            const r = rngFrom(61); for (let yy = 440; yy < 1000; yy += 22) for (let xx = 220; xx < 1080; xx += 22) { const d = Math.hypot(xx - 820, yy - 600), c = d < 110 ? '#e8b040' : (yy > 820 ? '#8a6a3a' : '#5a8ab8'); x.fillStyle = col(mix(c, '#c8c4b8', 0.25 + r() * 0.35)); x.fillRect(xx + 1, yy + 1, 20, 20); }
            x.fillStyle = '#6a3a24'; x.beginPath(); x.ellipse(520, 760, 140, 60, -0.1, 0, TAU); x.fill(); x.fillRect(420, 780, 18, 140); x.fillRect(600, 780, 18, 140); x.fillRect(460, 790, 16, 130); x.fillRect(560, 790, 16, 130); x.beginPath(); x.moveTo(640, 740); x.lineTo(720, 660); x.lineTo(740, 690); x.lineTo(660, 780); x.fill();
            x.fillStyle = '#b8302a'; x.beginPath(); x.ellipse(500, 650, 36, 60, 0, 0, TAU); x.fill(); x.fillStyle = '#d8a070'; x.beginPath(); x.arc(500, 580, 26, 0, TAU); x.fill();
            for (let k = 0; k < 120; k++) { x.fillStyle = 'rgba(150,146,136,0.9)'; x.fillRect(220 + r() * 860, 440 + r() * 560, 22, 22); }   // missing tiles
            x.restore(); svStains(x, 140, 368, 1020, 860, 12, '#3a3020', 63); svDrips(x, 140, 368, 1020, 400, 30, '#4a4030', 64);
            x.fillStyle = '#7a766c'; x.fillRect(1100, 368, 80, 860); x.fillStyle = '#5a564e'; x.fillRect(220, 1040, 860, 40); x.fillRect(260, 1080, 30, 150); x.fillRect(1010, 1080, 30, 150);
        });
        ctx.drawImage(bs, -110, 200);
        ctx.fillStyle = lg(ctx, 0, 1420, 0, 1920, [[0, '#6a6052'], [1, '#2a2420']]); ctx.fillRect(-300, 1420, 1700, 600);
        svNoise(ctx, -300, 1420, 1700, 500, 300, '#1a1410', 0.4, 4, 4); svGrass(ctx, t, -200, 1300, 1440, 30, 80, 9, '#a8925e', 1.4);
    });
    svDust(ctx, t, 50, [0, 300, W, 1400], '#e8e4dc', 0.3, 5, 500);
}
// ---------------------------------------------------------------- the district hospital ward (Esil / Krasnogorsk)
// green oil-painted dado, whitewashed walls, iron beds with grey blankets, a tall window whose light moves across the
// room (o.sun 0..1 = time of day: morning from the left .. evening warm), a wall clock, a drip stand.
function svWardStatic(x) {
    x.fillStyle = lg(x, 0, 0, 0, 900, [[0, '#d8dcd4'], [1, '#c8ccc2']]); x.fillRect(0, 0, 1500, 900);
    svStains(x, 0, 0, 1500, 900, 16, '#8a8a70', 3); svDrips(x, 0, 0, 1500, 300, 16, '#9a9a88', 4);
    x.fillStyle = lg(x, 0, 900, 0, 1600, [[0, '#5a8a6a'], [1, '#3a6a4e']]); x.fillRect(0, 900, 1500, 700);
    x.fillStyle = '#2a4a3a'; x.fillRect(0, 894, 1500, 10); svNoise(x, 0, 900, 1500, 700, 400, '#e8f0e8', 0.1, 5, 4); svStains(x, 0, 900, 1500, 700, 10, '#1a3a2a', 6);
    // paint chipped at the dado line
    const r = rngFrom(8); for (let k = 0; k < 18; k++) { x.fillStyle = '#c8ccc2'; ellipse(x, r() * 1500, 905 + r() * 40, 6 + r() * 16, 3 + r() * 6); x.fill(); }
    // the window: tall, white frames, the steppe and the sky beyond (drawn live), a radiator below
    x.fillStyle = '#e8e8e2'; x.fillRect(130, 170, 470, 790); x.fillStyle = '#aab0a8'; x.fillRect(130, 170, 470, 20);
    for (let k = 0; k < 10; k++) { const rx = 170 + k * 38; x.fillStyle = lg(x, rx, 0, rx + 30, 0, [[0, '#a8aca2'], [0.5, '#e4e8de'], [1, '#8a8e84']]); x.beginPath(); x.roundRect(rx, 1010, 30, 180, 10); x.fill(); }
    // a notice board, a light switch, the electric socket, a sink with an enamel mug
    x.fillStyle = '#8a6a44'; x.fillRect(880, 330, 300, 220); x.fillStyle = '#e8e4d8'; for (const [px, py, pw, ph] of [[900, 350, 110, 140], [1030, 350, 130, 90], [1030, 460, 70, 70]]) x.fillRect(px, py, pw, ph);
    x.fillStyle = '#3a3a3a'; for (let j = 0; j < 8; j++) x.fillRect(912, 370 + j * 14, 86 - (j % 3) * 14, 4);
    x.fillStyle = '#f4f4f0'; x.beginPath(); x.roundRect(1240, 880, 200, 90, 12); x.fill(); x.fillStyle = '#c8ccc8'; x.fillRect(1330, 820, 14, 60);
    // tiles behind the sink, a mirror and an enamel mug on the shelf
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#e8ece8' : '#dce2de'; x.fillRect(1236 + i * 52, 680 + j * 50, 50, 48); }
    x.fillStyle = '#9aa4a8'; x.fillRect(1260, 600, 160, 70); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(1268, 606, 60, 58); x.fillStyle = '#c8ccc8'; x.fillRect(1240, 676, 200, 8);
    x.fillStyle = '#e8e4dc'; x.fillRect(1372, 646, 30, 30); x.fillStyle = '#2a4a8a'; x.fillRect(1372, 646, 30, 4);
    // the hygiene poster (Kazakh / Russian), yellowed, a corner curling
    x.fillStyle = '#e8dfc4'; x.fillRect(640, 300, 190, 270); x.fillStyle = '#3a6a8a'; x.fillRect(650, 312, 170, 110); x.fillStyle = '#f0e8d0'; ellipse(x, 700, 370, 30, 36); x.fill(); ellipse(x, 770, 380, 26, 32); x.fill();
    x.fillStyle = '#b8302a'; x.font = '800 22px Inter'; x.textAlign = 'center'; x.fillText('ҚОЛДЫ', 735, 452); x.fillText('ЖУЫҢЫЗ!', 735, 478); x.fillStyle = '#3a3a3a'; x.font = '600 15px Inter'; x.fillText('МОЙТЕ РУКИ', 735, 506);
    for (let j = 0; j < 3; j++) x.fillRect(660, 522 + j * 12, 150 - j * 30, 4); x.fillStyle = 'rgba(0,0,0,0.18)'; x.beginPath(); x.moveTo(800, 570); x.lineTo(830, 540); x.lineTo(830, 570); x.fill();
    // the first-aid cabinet, white with a red cross; oxygen outlets on a rail at bed height
    x.fillStyle = '#f0f0ea'; x.fillRect(640, 640, 160, 190); x.strokeStyle = '#a8aca6'; x.lineWidth = 4; x.strokeRect(640, 640, 160, 190); x.fillStyle = '#c83a30'; x.fillRect(708, 680, 24, 80); x.fillRect(680, 708, 80, 24);
    x.fillStyle = '#c8ccc6'; x.fillRect(0, 980, 1500, 18); for (let k = 0; k < 6; k++) { x.fillStyle = '#e8ece8'; x.fillRect(80 + k * 240, 960, 40, 54); x.fillStyle = '#3a8a5a'; ellipse(x, 100 + k * 240, 986, 8, 8); x.fill(); }
}
// a bedside cabinet (tumbochka) with what the relatives bring: a flowered thermos of tea, a glass, apples, baursak
function svTumbochka(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); contactShadow(ctx, 0, 0, 220, 0.45);
    ctx.fillStyle = lg(ctx, -120, 0, 120, 0, [[0, '#b8b8ae'], [0.5, '#e8e8de'], [1, '#a8a89e']]); ctx.fillRect(-120, -330, 240, 330); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.strokeRect(-120, -330, 240, 330); ctx.strokeRect(-104, -230, 208, 210);
    ctx.fillStyle = '#8a8a80'; ctx.fillRect(60, -150, 26, 10); ctx.fillStyle = '#f4f4ec'; ctx.fillRect(-130, -346, 260, 18);
    // the thermos: red with painted peonies, the cup-lid on top
    ctx.fillStyle = lg(ctx, -100, 0, -20, 0, [[0, '#7a1a1a'], [0.5, '#d84a3a'], [1, '#6a1414']]); ctx.beginPath(); ctx.roundRect(-104, -580, 84, 236, 16); ctx.fill();
    ctx.fillStyle = '#e8d8c0'; ellipse(ctx, -64, -480, 24, 20); ctx.fill(); ctx.fillStyle = '#f0a0a8'; for (let k = 0; k < 5; k++) { ellipse(ctx, -64 + Math.cos(k * 1.26) * 14, -480 + Math.sin(k * 1.26) * 12, 9, 7); ctx.fill(); } ctx.fillStyle = '#3a7a3a'; ellipse(ctx, -84, -450, 12, 5, -0.5); ctx.fill();
    ctx.fillStyle = '#c8c8c0'; ctx.fillRect(-108, -604, 92, 30); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-96, -570, 10, 200);
    // a faceted glass of water, a plate with apples, a paper bag with baursak
    ctx.fillStyle = 'rgba(200,220,230,0.5)'; ctx.beginPath(); ctx.moveTo(0, -346); ctx.lineTo(-6, -440); ctx.lineTo(56, -440); ctx.lineTo(50, -346); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(4 + k * 10, -350); ctx.lineTo(0 + k * 12, -436); ctx.stroke(); }
    ctx.fillStyle = 'rgba(180,210,230,0.35)'; ctx.fillRect(-2, -410, 54, 62);
    for (const [ax, c] of [[86, '#c83a2a'], [118, '#a8c040'], [100, '#d84a30']]) { ctx.fillStyle = rg(ctx, ax - 6, -372, 2, 24, [[0, ttLt(c, 0.3)], [1, ttD(c, 0.3)]]); ellipse(ctx, ax, ax === 100 ? -392 : -366, 22, 20); ctx.fill(); }
    if (o.bag !== false) { ctx.fillStyle = '#d8c49a'; ctx.beginPath(); ctx.moveTo(60, -346); ctx.lineTo(56, -420); ctx.lineTo(118, -424); ctx.lineTo(126, -346); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c8883a'; ellipse(ctx, 80, -424, 16, 12); ctx.fill(); ellipse(ctx, 102, -428, 15, 11); ctx.fill(); }
    ctx.restore();
}
// an IV stand in the foreground (out of focus) or mid-ground: pole, hook, a bag with a slow drip
function svIVPole(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#b8c0c4'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -1500); ctx.moveTo(-70, -1480); ctx.lineTo(70, -1480); ctx.stroke();
    ctx.fillStyle = 'rgba(230,240,245,0.75)'; ctx.beginPath(); ctx.roundRect(-58, -1460, 116, 190, 20); ctx.fill(); ctx.fillStyle = 'rgba(200,225,240,0.45)'; ctx.fillRect(-50, -1380 + 20 * Math.sin(t * 0.2), 100, 100);
    ctx.fillStyle = '#e8ecef'; ctx.fillRect(-10, -1270, 20, 60); const d = (t * 1.3) % 1; ctx.fillStyle = 'rgba(220,240,255,0.9)'; ellipse(ctx, 0, -1240 + 40 * d * d, 5, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(220,230,235,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -1210); ctx.quadraticCurveTo(o.tx ?? 200, -700, o.ex ?? 300, o.ey ?? -500); ctx.stroke();
    ctx.restore();
}
// a hospital privacy screen: a steel frame with pleated white cloth, catching the light
function svScreen(ctx, x, y, w, h, t, a = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#c8ccc8'; ctx.fillRect(x, y - h, 10, h); ctx.fillRect(x + w, y - h, 10, h); ctx.fillRect(x, y - h, w + 10, 8);
    const n = 9; for (let k = 0; k < n; k++) { const x0 = x + 10 + k * (w - 10) / n, sw = Math.sin(t * 0.8 + k) * 3; ctx.fillStyle = lg(ctx, x0, 0, x0 + (w - 10) / n, 0, [[0, '#d8dad4'], [0.5, '#f6f6f0'], [1, '#c0c4bc']]); ctx.fillRect(x0 + sw * 0.3, y - h + 12, (w - 10) / n + 1, h * 0.72); }
    ctx.restore();
}
function svWard(ctx, t, cam, o = {}) {
    const bg = svCache('ward', 1500, 1600, svWardStatic), sun = o.sun ?? 0.3;
    L(ctx, cam, 0.92, () => {
        ctx.drawImage(bg, -200, 0);
        // the view through the window: sky moving fast when time passes (o.fast), the steppe
        ctx.save(); ctx.beginPath(); ctx.rect(-40, 200, 410, 730); ctx.clip();
        const night = smooth(span(sun, 0.75, 1)), eve = smooth(span(sun, 0.5, 0.8));
        svSky(ctx, t * (o.fast ?? 1), -40, 200, 410, 560, { top: col(mix(mix('#8a9aae', '#5a5a7a', eve), '#10142a', night)), hor: col(mix(mix('#e4e0d4', '#f0a060', eve), '#2a2440', night)), cloud: col(mix('#d0ccc4', '#3a3448', night)), shadow: '#5a5a6a', seed: 41, n: 8, wind: 40 });
        svSteppe(ctx, t, -40, 760, 410, 200, { seed: 42, g1: col(mix('#8a7a58', '#2a2430', night)) ? ttHex(mix('#8a7a58', '#2a2430', night)) : '#8a7a58', g2: '#3a3024' });
        ctx.restore();
        ctx.strokeStyle = '#f2f2ec'; ctx.lineWidth = 22; ctx.strokeRect(-40, 200, 410, 730); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(165, 200); ctx.lineTo(165, 930); ctx.moveTo(-40, 470); ctx.lineTo(370, 470); ctx.stroke();
        // the clock over the door: hands race when o.fast
        { const cx = 820, cy = 180, ck = (o.clock0 ?? 10 * 3600) + t * (o.fast ?? 1) * (o.clockK ?? 1); ctx.fillStyle = '#2a2a2a'; ellipse(ctx, cx, cy, 70, 70); ctx.fill(); ctx.fillStyle = '#f6f4ec'; ellipse(ctx, cx, cy, 60, 60); ctx.fill();
          ctx.strokeStyle = '#222'; ctx.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48); ctx.lineTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56); ctx.stroke(); }
          const ha = ck / 43200 * TAU - Math.PI / 2, ma = ck / 3600 * TAU - Math.PI / 2; ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * 30, cy + Math.sin(ha) * 30); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ma) * 46, cy + Math.sin(ma) * 46); ctx.stroke(); }
        // the patch of sunlight from the window travels across the wall and floor with the hour
        ctx.save(); ctx.globalCompositeOperation = 'screen'; const sx = lerp(-100, 900, sun), warm = mix('#fff4d8', '#ffa860', smooth(span(sun, 0.45, 0.8))), a = 0.35 * (1 - smooth(span(sun, 0.8, 0.95)));
        ctx.fillStyle = col(warm, a); ctx.beginPath(); ctx.moveTo(sx, 300); ctx.lineTo(sx + 360, 280); ctx.lineTo(sx + 520, 1100); ctx.lineTo(sx + 80, 1140); ctx.closePath(); ctx.fill(); ctx.restore();
        ttMotes(ctx, t, sx, 300, 500, 800, 30, '#fff8e8', 0.4, 9);
    });
    // the floor: brown-red painted boards
    L(ctx, cam, 1, () => { ctx.fillStyle = lg(ctx, 0, 1580, 0, 2200, [[0, '#6a3a2a'], [1, '#3a2016']]); ctx.fillRect(-400, 1580, 1900, 700); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(-400, 1600 + k * k * 12); ctx.lineTo(1500, 1600 + k * k * 12); ctx.stroke(); } });
}
// an iron hospital bed seen from the side, head to the left: frame, mattress, grey blanket with a stripe; returns top
function svBed(ctx, x, y, w, s = 1, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#d8dcd8'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -520); ctx.moveTo(w, 0); ctx.lineTo(w, -380); ctx.stroke();
    ctx.lineWidth = 8; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(0, -520 + k * 40); ctx.lineTo(70, -520 + k * 40); ctx.stroke(); }
    ctx.strokeStyle = '#8a8e8a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, -240); ctx.lineTo(w, -240); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -330, 0, -240, [[0, '#ecebe6'], [1, '#b8b8b0']]); ctx.beginPath(); ctx.roundRect(10, -330, w - 20, 90, 20); ctx.fill();
    ctx.restore();
}
// the blanket over a lying body (profile, head left at hx): a soft hill shape; breath lifts the chest
function svBlanket(ctx, x0, y0, len, t, o = {}) {
    const br = Math.sin(t * (o.rate ?? 1.4)) * 6 * (o.breath ?? 1);
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, h = u < 0.35 ? 120 + br * (1 - u / 0.35) : u < 0.6 ? 100 : u < 0.86 ? 80 - (u - 0.6) * 60 : 70 + (u - 0.86) * 260; pts.push([x0 + u * len, y0 - h]); }
    ctx.fillStyle = lg(ctx, 0, y0 - 160, 0, y0 + 60, [[0, o.c1 || '#a8b0b8'], [1, o.c2 || '#5a6270']]); ctx.beginPath(); ctx.moveTo(x0 - 10, y0 + 70); pts.forEach(q => ctx.lineTo(q[0], q[1])); ctx.lineTo(x0 + len + 20, y0 + 90); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (const u of [0.3, 0.55, 0.75]) { const q = pts[Math.round(u * 24)]; ctx.beginPath(); ctx.moveTo(q[0], q[1] + 10); ctx.quadraticCurveTo(q[0] + 20, q[1] + 60, q[0] - 10, y0 + 70); ctx.stroke(); }
    ctx.fillStyle = 'rgba(220,220,210,0.55)'; ctx.fillRect(x0 + len * 0.62, y0 - 90, 26, 170);
    ctx.fillStyle = '#ecebe4'; ctx.beginPath(); ctx.moveTo(x0 - 10, y0 + 60); pts.slice(0, 5).forEach(q => ctx.lineTo(q[0], q[1] - 6)); ctx.lineTo(pts[4][0], pts[4][1] + 30); ctx.lineTo(x0 - 10, y0 + 90); ctx.closePath(); ctx.fill();
    return pts;
}
function svDrip(ctx, x, y, s, t) { ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 900 * s); ctx.moveTo(x - 60 * s, y - 900 * s); ctx.lineTo(x + 60 * s, y - 900 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(230,240,245,0.8)'; ctx.beginPath(); ctx.roundRect(x - 50 * s, y - 880 * s, 70 * s, 140 * s, 12 * s); ctx.fill(); ctx.fillStyle = 'rgba(200,225,240,0.7)'; ctx.fillRect(x - 46 * s, y - 840 * s, 62 * s, 96 * s);
    ctx.strokeStyle = 'rgba(220,230,235,0.8)'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(x - 15 * s, y - 740 * s); ctx.quadraticCurveTo(x + 40 * s, y - 300 * s, x - 200 * s, y - 220 * s); ctx.stroke();
    const ph = (t * 1.6) % 1; ctx.fillStyle = 'rgba(200,225,240,0.9)'; ellipse(ctx, x - 15 * s, y - 730 * s + ph * 30 * s, 4 * s, 6 * s); ctx.fill(); }
// ---------------------------------------------------------------- the abandoned Krasnogorsk uranium mine
// the riveted steel headframe (kopyor) with its sheave wheel, the winding house with broken windows, a rusted
// conveyor gallery, spoil heaps, a sagging wire fence with a radiation sign. Wind, fast clouds, dust.
function svMineStatic(x, o) {
    const hy = o.hy;
    // spoil heaps (terrikons) on the horizon
    for (const [cx, w, h, c] of [[-200, 900, 260, '#6a6258'], [1100, 1100, 320, '#5e564c'], [500, 600, 140, '#746a5c']]) { x.fillStyle = lg(x, 0, hy - h, 0, hy, [[0, c], [1, ttD(c, 0.3)]]); x.beginPath(); x.moveTo(cx - w / 2, hy); x.quadraticCurveTo(cx - w * 0.1, hy - h * 1.1, cx + w * 0.05, hy - h); x.quadraticCurveTo(cx + w * 0.2, hy - h * 0.95, cx + w / 2, hy); x.closePath(); x.fill(); svNoise(x, cx - w / 2, hy - h, w, h, 200, '#2a2420', 0.25, cx, 3); }
    // the winding house: concrete, broken windows, a collapsed roof corner
    const bx = 120, by = hy + 40, bw = 640, bh = 420;
    x.fillStyle = lg(x, bx, 0, bx + bw, 0, [[0, '#8a867c'], [1, '#66625a']]); x.fillRect(bx, by - bh, bw, bh); svStains(x, bx, by - bh, bw, bh, 14, '#3a3024', 11); svDrips(x, bx, by - bh, bw, 260, 26, '#5a3a24', 12);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { const wx = bx + 40 + i * 120, wy = by - bh + 60 + j * 170; x.fillStyle = '#14161a'; x.fillRect(wx, wy, 80, 120); x.strokeStyle = '#3a3a3a'; x.lineWidth = 5; x.strokeRect(wx, wy, 80, 120); x.beginPath(); x.moveTo(wx + 40, wy); x.lineTo(wx + 40, wy + 120); x.moveTo(wx, wy + 60); x.lineTo(wx + 80, wy + 60); x.stroke();
        if ((i + j) % 3 !== 0) { x.fillStyle = 'rgba(160,180,190,0.35)'; x.beginPath(); x.moveTo(wx + 2, wy + 2); x.lineTo(wx + 38, wy + 2); x.lineTo(wx + 10 + (i * 7) % 20, wy + 40); x.closePath(); x.fill(); } }
    x.fillStyle = '#4a4640'; x.fillRect(bx - 20, by - bh - 30, bw + 40, 34); x.fillStyle = '#0e0e10'; x.beginPath(); x.moveTo(bx + bw - 200, by - bh - 30); x.lineTo(bx + bw + 20, by - bh - 30); x.lineTo(bx + bw + 20, by - bh + 120); x.closePath(); x.fill();
    // the headframe: two inclined legs, a lattice tower, the sheave wheel on top
    const hx = 980, ht = 1000, top = by - ht;
    x.strokeStyle = '#6a3a22'; x.lineCap = 'square';
    const beam = (a, b, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); };
    const L1 = [hx - 160, by], L2 = [hx + 160, by], T1 = [hx - 70, top + 120], T2 = [hx + 70, top + 120];
    beam(L1, T1, 26); beam(L2, T2, 26); for (let k = 0; k < 8; k++) { const u = k / 8, v = (k + 1) / 8, A = [lerp(L1[0], T1[0], u), lerp(L1[1], T1[1], u)], B = [lerp(L2[0], T2[0], v), lerp(L2[1], T2[1], v)], C = [lerp(L2[0], T2[0], u), lerp(L2[1], T2[1], u)]; beam(A, B, 8); beam(A, C, 10); }
    beam([hx + 160, by], [hx + 520, by], 0); x.strokeStyle = '#5a3420'; beam([hx + 70, top + 160], [hx + 460, by], 22); beam([hx + 40, top + 400], [hx + 440, by], 12);
    x.fillStyle = '#5a3420'; x.fillRect(hx - 110, top + 90, 220, 50);
    x.strokeStyle = '#4a2a18'; x.lineWidth = 16; x.beginPath(); x.arc(hx, top + 40, 110, 0, TAU); x.stroke(); x.lineWidth = 6; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; x.beginPath(); x.moveTo(hx, top + 40); x.lineTo(hx + Math.cos(a) * 106, top + 40 + Math.sin(a) * 106); x.stroke(); }
    // rust streaks over everything
    svStains(x, hx - 200, top, 800, ht, 20, '#8a3a12', 15);
    // the conveyor gallery to the left, broken mid-span
    x.fillStyle = '#5a5248'; x.save(); x.translate(bx + bw, by - bh + 80); x.rotate(-0.35); x.fillRect(0, -40, 420, 80); x.fillStyle = '#2a2622'; for (let k = 0; k < 6; k++) x.fillRect(20 + k * 66, -24, 36, 40); x.restore();
}
function svMine(ctx, t, cam, o = {}) {
    const hy = o.hy ?? 1100, st = svCache('mine', 1900, 1800, (x) => { x.translate(200, 0); svMineStatic(x, { hy }); });
    L(ctx, cam, 0.2, () => svSky(ctx, t, -700, -500, 2500, hy + 500, { top: o.dark ? '#3a3a4a' : '#5a6272', hor: '#b8b4ac', cloud: '#a8a4a0', shadow: '#3a3e4a', seed: 51, n: 22, wind: o.wind ?? 90 }));
    L(ctx, cam, 0.6, () => { svSteppe(ctx, t, -700, hy, 2500, 900, { seed: 52, g1: '#7a6a4c', trees: false }); ctx.drawImage(st, -200, 0); });
    L(ctx, cam, 1, () => {
        // the fence: concrete posts, sagging barbed wire, the trefoil warning sign on a rusted plate swinging in the wind
        const fy = hy + 520; ctx.fillStyle = lg(ctx, 0, hy + 200, 0, 2200, [[0, '#6a5e4a'], [1, '#2e2820']]); ctx.fillRect(-600, hy + 200, 2300, 1400);
        svNoise(ctx, -600, hy + 200, 2300, 1000, 400, '#1a1410', 0.4, 53, 4);
        for (let k = -2; k < 8; k++) { const px = k * 260 + 40, lean = Math.sin(k * 1.7) * 0.08; ctx.save(); ctx.translate(px, fy); ctx.rotate(lean); ctx.fillStyle = '#9a968a'; ctx.fillRect(-14, -420, 28, 440); ctx.restore(); }
        ctx.strokeStyle = 'rgba(40,36,32,0.85)'; ctx.lineWidth = 3; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.moveTo(-600, fy - 80 - j * 70); for (let k = -2; k < 9; k++) ctx.quadraticCurveTo(k * 260 + 170, fy - 60 - j * 70 + 30 + Math.sin(t * 2 + k + j) * 6, k * 260 + 300, fy - 80 - j * 70); ctx.stroke(); }
        { const sx = 560, sy = fy - 300, sw = Math.sin(t * 2.6) * 0.14 + fbm(t, 5) * 0.1; ctx.save(); ctx.translate(sx, sy); ctx.rotate(sw); ctx.fillStyle = '#c8b030'; ctx.fillRect(-90, 0, 180, 160); ctx.fillStyle = 'rgba(110,50,20,0.55)'; ctx.fillRect(-90, 110, 180, 50); svStains(ctx, -90, 0, 180, 160, 5, '#6a3a12', 3);
          ctx.fillStyle = '#1a1612'; ellipse(ctx, 0, 72, 12, 12); ctx.fill(); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * TAU / 3; ctx.beginPath(); ctx.moveTo(0, 72); ctx.arc(0, 72, 60, a - 0.5, a + 0.5); ctx.closePath(); ctx.fill(); }
          ctx.fillStyle = '#c8b030'; ellipse(ctx, 0, 72, 18, 18); ctx.fill(); ctx.fillStyle = '#1a1612'; ellipse(ctx, 0, 72, 10, 10); ctx.fill(); ctx.restore(); }
        svGrass(ctx, t, -400, 1500, fy + 300, 50, 110, 21, '#a8925e', 1.8); svGrass(ctx, t, -400, 1500, H + 200, 24, 260, 22, '#8a7a4e', 2);
    });
    svDust(ctx, t, 110, [0, 0, W, H], '#e0d8c8', 0.4, 31, 900); svWindHaze(ctx, t, hy - 100, 400, 0.25, '#c8c0b0');
}
// ---------------------------------------------------------------- the family car: a boxy VAZ-2107 ("semyorka"), side
// view, nose toward +x (dir -1 flips). x,y = the ground under the middle; ~1000 long, ~380 tall at s=1.
// o.trunk 0..1 opens the boot; o.roof = luggage on the roof rack; o.lights; o.dust
function svLada(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
    const c = o.col || '#c8c2b0', bounce = o.bounce || 0;
    contactShadow(ctx, 0, 6, 1100, 0.6);
    ctx.translate(0, -bounce);
    // body: a long box with the cabin set back; chrome bumpers, the grille
    ctx.fillStyle = lg(ctx, 0, -260, 0, -60, [[0, ttLt(c, 0.12)], [0.5, c], [1, ttD(c, 0.35)]]);
    ctx.beginPath(); ctx.moveTo(-500, -90); ctx.lineTo(-505, -220); ctx.lineTo(-300, -236); ctx.lineTo(-250, -360); ctx.lineTo(200, -360); ctx.lineTo(290, -240); ctx.lineTo(500, -226); ctx.lineTo(508, -90); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.stroke();
    // windows (dark glass, a little sky), the pillars
    ctx.fillStyle = lg(ctx, 0, -350, 0, -240, [[0, '#6a7480'], [1, '#1a1e24']]); ctx.beginPath(); ctx.moveTo(-282, -240); ctx.lineTo(-240, -344); ctx.lineTo(-40, -344); ctx.lineTo(-40, -240); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-14, -240); ctx.lineTo(-14, -344); ctx.lineTo(186, -344); ctx.lineTo(268, -240); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(220,230,240,0.18)'; ctx.beginPath(); ctx.moveTo(-200, -344); ctx.lineTo(-150, -344); ctx.lineTo(-210, -240); ctx.lineTo(-260, -240); ctx.fill();
    if (o.people) { ctx.fillStyle = 'rgba(20,16,14,0.8)'; for (const px of [80, -150]) { ellipse(ctx, px, -290, 40, 46); ctx.fill(); } }
    // door seams, handles, the waist chrome strip, the wheel arches
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2.5; for (const dx of [-290, -27, 270]) { ctx.beginPath(); ctx.moveTo(dx, -236); ctx.lineTo(dx + 6, -100); ctx.stroke(); }
    ctx.fillStyle = '#c8ccd0'; ctx.fillRect(-500, -206, 1006, 7); for (const dx of [-90, 200]) ctx.fillRect(dx, -190, 40, 8);
    ctx.fillStyle = '#16141a'; for (const wx of [-330, 330]) { ctx.beginPath(); ctx.arc(wx, -90, 118, Math.PI, 0); ctx.fill(); }
    // bumpers, lights
    ctx.fillStyle = '#b8bcc0'; ctx.fillRect(-520, -132, 40, 30); ctx.fillRect(482, -132, 40, 30);
    ctx.fillStyle = o.lights ? '#ffe8b0' : '#e8e4d0'; ctx.fillRect(492, -210, 16, 50); ctx.fillStyle = o.lights ? '#ff3020' : '#9a2a22'; ctx.fillRect(-508, -212, 16, 54);
    if (o.lights) { ctx.fillStyle = rg(ctx, -520, -185, 2, 160, [[0, 'rgba(255,60,40,0.5)'], [1, 'rgba(255,60,40,0)']]); ctx.fillRect(-700, -360, 360, 360); }
    // the boot lid, raised
    if (o.trunk) { ctx.save(); ctx.translate(-300, -236); ctx.rotate(-1.6 * o.trunk); ctx.fillStyle = ttD(c, 0.1); ctx.fillRect(-205, -6, 205, 14); ctx.restore(); }
    // wheels: steel rims, a hubcap
    for (const wx of [-330, 330]) { const rot = (o.roll || 0) / 100; ctx.fillStyle = '#101012'; ellipse(ctx, wx, -82, 82, 82); ctx.fill(); ctx.fillStyle = '#8a8e92'; ellipse(ctx, wx, -82, 44, 44); ctx.fill();
        ctx.strokeStyle = '#3a3e42'; ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { const a = rot + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(wx, -82); ctx.lineTo(wx + Math.cos(a) * 40, -82 + Math.sin(a) * 40); ctx.stroke(); } }
    // the roof rack with tied bags and a rolled carpet
    if (o.roof) { ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-230, -372); ctx.lineTo(190, -372); ctx.stroke();
        ctx.fillStyle = '#3a4a6a'; ctx.fillRect(-200, -470, 170, 98); ctx.fillStyle = '#7a2a22'; ctx.beginPath(); ctx.ellipse(70, -410, 150, 38, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 3; for (const dx of [-30, 70, 170]) { ctx.beginPath(); ctx.moveTo(dx - 10, -446); ctx.lineTo(dx + 10, -372); ctx.stroke(); }
        ctx.strokeStyle = '#c8b898'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-210, -470); ctx.lineTo(-240, -372); ctx.moveTo(-30, -470); ctx.lineTo(0, -372); ctx.stroke(); }
    // dust on the lower panels
    ctx.fillStyle = 'rgba(140,120,90,0.3)'; ctx.fillRect(-500, -150, 1008, 60);
    ctx.restore();
}
