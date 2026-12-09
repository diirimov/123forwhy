// ============================================================================
// THE DANCING CATS · V2 · AT HOME (the family supper): the fish they live on, and the first tremor in a person.
// 12.367  supper under the lamp: the father's chopsticks shake, the piece of fish drops on the chu; his wife and
//         daughter stop eating and look at his hand. (The family-dinner checkpoint frame.)
// ============================================================================
'use strict';
const LT_LAMP_D = { x: 0.15, key: '#ffc27a', amb: '#1c1220', rim: '#ffb066', rimK: 1.1, k: 1 };
// a pair of chopsticks held in a hand: from the grip point (x, y), pointing along angle a; open = gap at the tips
function dcChopsticks(ctx, x, y, a, len, open, tr = [0, 0], col0 = '#5a3020') {
    for (const sd of [-1, 1]) { const aa = a + sd * open * 0.5, tx = x + Math.cos(aa) * len + tr[0], ty = y + Math.sin(aa) * len + tr[1], bx = x - Math.cos(aa) * len * 0.45, by = y - Math.sin(aa) * len * 0.45;
        const nx = -Math.sin(aa), ny = Math.cos(aa); ctx.fillStyle = lg(ctx, bx + nx * 6, by + ny * 6, bx - nx * 6, by - ny * 6, [[0, col0], [0.4, tint(col0, 0.3)], [1, shade(col0, 0.4)]]);
        ctx.beginPath(); ctx.moveTo(bx + nx * 6, by + ny * 6); ctx.lineTo(tx + nx * 2, ty + ny * 2); ctx.lineTo(tx - nx * 2, ty - ny * 2); ctx.lineTo(bx - nx * 6, by - ny * 6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(20,10,6,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    return [x + Math.cos(a) * len + tr[0], y + Math.sin(a) * len + tr[1]];
}
// a flake of white fish
function dcFlake(ctx, x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#f2e8d8'; smoothPath(ctx, [[-22, -8], [-4, -14], [20, -8], [24, 6], [4, 12], [-20, 8]], true, 0.7); ctx.fill();
    ctx.strokeStyle = 'rgba(160,120,80,0.5)'; ctx.lineWidth = 1.5; for (const k of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(k, -10); ctx.quadraticCurveTo(k + 4, 0, k, 10); ctx.stroke(); } ctx.fillStyle = 'rgba(150,90,50,0.6)'; ctx.fillRect(-22, -9, 44, 4); ctx.restore(); }
// ---------------------------------------------------------------- D2 · 12.367 the chopsticks shake
shot(12.367, 14.133, (ctx, lt, t, dur) => {
    const Lt = LT_LAMP_D, cam = { x: -10 + lt * 10, y: 0, z: 1.04 + lt * 0.025, r: 0 }, drop = 13.03, fallen = t > drop;
    const shake = 0.6 + 0.6 * smooth(span(t, 12.4, 13.0)) + 0.8 * noteOn('chu', t, 0.15);
    // the room, out of focus: shoji with the blue night, the altar, the lamp
    soft(ctx, 'd2bg', 3, c => dcHome(c, t, { x: 0, y: 40, z: 1.05, r: 0 }, { lampX: 560, lampY: 170, flicker: 1 }));
    ctx.fillStyle = 'rgba(18,8,10,0.4)'; ctx.fillRect(0, 0, W, H); glow(ctx, 560, 200, 420, '#ffcf80', 0.35);
    // the daughter at the far side of the table, soft; her chopsticks stopped
    softA(ctx, 'd2girl', 2, c => L(c, cam, 0.85, () => hvFace(c, 600, 700, 0.62, DC.girl, hx('worry', 'shock', 0.3 * smooth(span(t, 13.0, 13.3)), { lookX: -0.35, lookY: 0.35, pitch: 0.06, yaw: -0.1, blink: hxBlink(t, 3) }), Lt, t)));
    L(ctx, cam, 1, () => {
        // the mother (right) stops, looks at his hand, then at his face
        const mk = smooth(span(t, 12.6, 13.1)), me = hx('concern', 'worry', mk, { lookX: -0.55 + 0.2 * smooth(span(t, 13.4, 13.8)), lookY: 0.3 - 0.25 * smooth(span(t, 13.4, 13.8)), yaw: -0.3, pitch: 0.05, blink: hxBlink(t, 11, 3.7) });
        hvFace(ctx, 860, 760, 0.86, DC_MOTHER_HOME, me, Lt, t);
        // the father (left): he stares at his own hand; he cannot make it stop
        const fk = smooth(span(t, 12.5, 13.2)), fe = hx('concern', 'realize', fk, { lookX: 0.45, lookY: 0.55, pitch: 0.12, yaw: 0.2, sweat: 0.12 + 0.15 * fk, blink: hxBlink(t, 7, 2.9), press: 0.4 });
        const P = DC_FATHER_HOME, fx = 330, fy = 690, fs = 0.94; hvFace(ctx, fx, fy, fs, P, fe, Lt, t);
        // the table in front of them
        // the table in front of them fills the bottom of the frame; under its edge, shadow
        ctx.fillStyle = lg(ctx, 0, 1450, 0, 1920, [[0, '#1a100c'], [1, '#0a0606']]); ctx.fillRect(-200, 1450, 1500, 500);
        dcChabudai(ctx, t, 560, 1560, 1.75, { rice: [[-300, -30], [280, -40]], soup: [[-170, 24], [160, 20]] });
        // his right arm reaching across: the hand shakes (fast tremor + slow drift), the chopsticks magnify it
        const tr = catTrem(t, shake, 21), wx = 600 + tr[0] * 2, wy = 1210 + tr[1] * 2, [sx, sy] = hvShoulder(fx, fy, fs, P, -1);
        hvArm(ctx, sx + 100, sy + 40, 300, 1390, wx, wy, 0.78, P, Lt, { sleeve: { col: '#3a4048', len: 0.8 }, hand: { curl: 0.55, spread: 0.05, side: 1, back: true } });
        const tip = dcChopsticks(ctx, wx + 20, wy - 10, 0.55 + tr[0] * 0.01, 250, 0.05 + 0.04 * Math.sin(t * 40) * shake, [tr[0] * 4, tr[1] * 4]);
        // the flake of fish between the tips falls on the chu (13.03), tumbling onto the tatami edge of the table
        if (!fallen) dcFlake(ctx, tip[0], tip[1] + 6, 1.2, 0.3 + tr[0] * 0.02);
        else { const u = t - drop, fy2 = tip[1] + 6 + 900 * u * u, rx = tip[0] + 60 * u; if (fy2 < 1470) dcFlake(ctx, rx, fy2, 1.2, 0.3 + u * 9); else dcFlake(ctx, tip[0] + 30, 1470, 1.2, 2.2); }
    });
    // the lamp's warm pool; the corners in darkness
    glow(ctx, 560, 900, 700, '#ffb860', 0.12);
    ctx.fillStyle = rg(ctx, 560, 820, 380, 1250, [[0, 'rgba(8,4,8,0)'], [1, 'rgba(8,4,8,0.6)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(90,50,40,0.12)', vig: 1.0 }, name: 'D2 chopsticks' });
