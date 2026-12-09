// ============================================================================
// THE DANCING CATS · V2 · THE HOSPITAL (Chisso factory hospital, Minamata, spring 1956)
// 19.433  the finger-to-finger test: the doctor holds up one finger; the fisherman, on the edge of the iron bed in a
//         hospital yukata, reaches for it, and the closer he gets the worse his hand shakes (intention tremor); he
//         misses on the chu. The nurse writes it down. (The hospital checkpoint frame.)
// ============================================================================
'use strict';
const LT_WARD = { x: -0.6, key: '#f6f0e2', amb: '#26303a', rim: '#fff2da', rimK: 1.0, k: 1 };
// a pointing hand (index out, the rest curled) at the end of an arm, via hvArm's hand options
const DC_POINT = { curl: 0.85, spread: 0.02, wiggle: [-0.85, 0.1, 0.15, 0.1] };
// ---------------------------------------------------------------- H2 · 19.433 the finger test
shot(19.433, 21.2, (ctx, lt, t, dur) => {
    const Lt = LT_WARD, cam = { x: -20 + lt * 22, y: 0, z: 1.03 + lt * 0.02, r: 0 };
    soft(ctx, 'h2bg', 3, c => { dcWard(c, t, { x: 120, y: 60, z: 1.05, r: 0 }, { floor: 1300, winX: -60, cabX: 820 });
        L(c, { x: 120, y: 60, z: 1.05, r: 0 }, 0.9, () => { dcBed(c, 760, 1330, 0.7, t, { dir: -1 }); hvFace(c, 900, 1010, 0.42, DC.grand, { open: 0.5, lookY: 0.3, yaw: -0.3, pallor: 0.3, pitch: 0.1 }, Lt, t); }); });
    ctx.fillStyle = 'rgba(12,18,26,0.3)'; ctx.fillRect(0, 0, W, H);
    // the nurse behind them, writing on her clipboard, glancing up at the miss
    const look = smooth(span(t, 20.2, 20.4));
    softA(ctx, 'h2nurse', 2, c => L(c, cam, 0.85, () => hvFace(c, 600, 560, 0.6, DC.nurse, hx('focus', 'concern', look, { lookY: 0.45 - 0.4 * look, lookX: -0.2, yaw: -0.15, pitch: 0.1 }), Lt, t)));
    L(ctx, cam, 1, () => {
        // the target: the doctor's finger, held still
        const tx = 740, ty = 770;
        // the doctor (right): watching the fingertip, not the face
        const D = DC.doc, dx = 860, dy = 600, ds = 0.92;
        hvFace(ctx, dx, dy, ds, D, hx('focus', 'realize', look * 0.6, { lookX: -0.55, lookY: 0.35, yaw: -0.32, pitch: 0.06, blink: hxBlink(t, 41, 3.3) }), Lt, t);
        const [dsx, dsy] = hvShoulder(dx, dy, ds, D, -1);
        hvArm(ctx, dsx + 70, dsy + 20, 700, 1210, tx + 20, ty + 110, 0.78, D, Lt, { soft: true, sleeve: { col: '#eceae2', len: 0.85 }, hand: Object.assign({ side: -1, back: true }, DC_POINT) });
        // the patient (left), on the edge of the bed, concentrating; his head trembles too
        const P = DC_FATHER_PAT, px = 290, py = 780, ps = 0.94, ht = catTrem(t, 0.5, 33);
        hvFace(ctx, px + ht[0], py + ht[1], ps, P, hx('effort', 'focus', 0.5, { lookX: 0.6, lookY: 0.2, yaw: 0.3, sweat: 0.4, pallor: 0.15, teethOnly: 0.1, neck: 0.2, blink: hxBlink(t, 13, 2.7) }), Lt, t);
        // his reaching arm: the fingertip homes on the target and swings wider the closer it gets; misses on the chu (20.2)
        const reach = easeOut(span(t, 19.45, 20.15), 2), near = clamp(reach * 1.2), amp = 8 + 46 * near * near, miss = decayFrom('chu', t, 0.35) * (t > 20.1 ? 1 : 0);
        const ox = Math.sin(t * 17) * amp + Math.sin(t * 7.3) * amp * 0.5 + 70 * miss, oy = Math.cos(t * 13) * amp * 0.6 - 30 * miss;
        const fx = lerp(520, tx - 90, reach) + ox, fy = lerp(1300, ty + 60, reach) + oy, [psx, psy] = hvShoulder(px, py, ps, P, 1);
        hvArm(ctx, psx - 20, psy + 10, lerp(560, 520, reach), 1420, fx, fy, 0.84, P, Lt, { soft: true, sleeve: { col: '#dcd8ce', len: 0.75 }, hand: Object.assign({ side: 1, back: true }, DC_POINT) });
    });
    // foreground, out of focus: the enamel instrument tray: reflex hammer, tuning fork, the pin for the sensory test
    softA(ctx, 'h2tray', 3, c => { c.save(); c.translate(820, 1800); c.rotate(-0.08); c.fillStyle = lg(c, 0, -60, 0, 60, [[0, '#f2f0ea'], [1, '#a8a69e']]); c.beginPath(); c.roundRect(-300, -70, 600, 150, 30); c.fill(); c.strokeStyle = '#3a4a6a'; c.lineWidth = 8; c.stroke();
        c.strokeStyle = '#8a7a6a'; c.lineWidth = 12; c.beginPath(); c.moveTo(-220, 10); c.lineTo(60, -20); c.stroke(); c.fillStyle = '#c84a3a'; c.beginPath(); c.ellipse(80, -22, 50, 24, 0.3, 0, TAU); c.fill();
        c.strokeStyle = '#c8ccd0'; c.lineWidth = 8; c.beginPath(); c.moveTo(120, 40); c.lineTo(240, 30); c.moveTo(240, 30); c.lineTo(290, 14); c.moveTo(240, 30); c.lineTo(292, 44); c.stroke(); c.restore(); });
    softA(ctx, 'h2fg', 4, c => { c.strokeStyle = '#e8e6de'; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(-60, 1760); c.lineTo(620, 1690); c.stroke(); c.lineWidth = 22; for (const x of [90, 260, 430]) { c.beginPath(); c.moveTo(x, 1720); c.lineTo(x - 10, 2000); c.stroke(); } });
    // the window light falls across the room from the left
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, 0, 1080, 600, [[0, 'rgba(255,244,220,0.22)'], [0.6, 'rgba(255,244,220,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.fillStyle = rg(ctx, 500, 860, 420, 1250, [[0, 'rgba(10,14,20,0)'], [1, 'rgba(10,14,20,0.5)']]); ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(60,90,100,0.12)', vig: 0.9 }, name: 'H2 finger test' });
