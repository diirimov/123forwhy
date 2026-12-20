// model sheets: renderFrame(page) -> 0 Noah busts, 1 classmates, 2 Noah expressions close, 3 full figure
'use strict';
let OUT, octx;
window.ready = (async () => {
    for (const [n, u] of [['Cinzel', '../assets/fonts/Cinzel-VF.ttf'], ['Inter', '../assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
    OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initPost();
})();
function bg(ctx, a = '#d9cbb8', b = '#8a7a6c') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function label(ctx, x, y, s) { ctx.save(); ctx.font = '700 26px Inter'; ctx.fillStyle = '#1a1410'; ctx.textAlign = 'center'; ctx.fillText(s, x, y); ctx.restore(); }
const LAB = [
    // 0: Noah, three busts (neutral 3/4 left, anxious front, forced smile 3/4 right)
    ctx => { bg(ctx); const Lt = LT_SA_HOME;
        const items = [[270, 520, 0.95, { yaw: -0.3 }, 'neutral, yaw -0.3'], [810, 520, 0.95, Object.assign({}, SA_EX.anxious, { yaw: 0.0 }), 'anxious'], [270, 1350, 0.95, Object.assign({}, SA_EX.forced, { yaw: 0.25 }), 'forced smile'], [810, 1350, 0.95, Object.assign({}, SA_EX.fear, { yaw: 0.15 }), 'fear']];
        for (const [x, y, s, ex, l] of items) { saPackTop(ctx, x, y, s, SA_NOAH, ex, Lt); hvFace(ctx, x, y, s, SA_NOAH, Object.assign({ blink: 0 }, ex), Lt, 1.0, {}); saStraps(ctx, x, y, s, SA_NOAH, ex, Lt, 1.0); label(ctx, x, y + 560 * s, l); }
    },
    // 1: classmates
    ctx => { bg(ctx, '#cfd6dc', '#7a8490'); const Lt = LT_SA_SCHOOL;
        for (let i = 0; i < 12; i++) { const P = saStudent(11 + i * 13), x = 180 + (i % 4) * 240, y = 260 + Math.floor(i / 4) * 600; hvFace(ctx, x, y, 0.5, P, { yaw: ((i * 37) % 9 - 4) * 0.08, blink: 0 }, Lt, 1.0 + i, {}); label(ctx, x, y + 330, P.hair + ' / ' + P.top); }
    },
    // 2: Noah close (face only, large)
    ctx => { bg(ctx, '#e8d6c0', '#9a8470'); const Lt = LT_SA_HOME; hvFace(ctx, 540, 820, 2.0, SA_NOAH, { yaw: -0.18, blink: 0, lookX: 0.2 }, Lt, 2.0, {}); },
    // 3: classroom close-up of the front-right desks (arms, hands, legs, seat cut)
    ctx => { const C = saCam({ pos: [2.75, 1.45, 0.75], yaw: -0.42, pitch: -0.3, f: 1150 }); saClassroom(ctx, C, 1.2, LT_SA_SCHOOL, null, {}); },
    // 4: the same after the turn
    ctx => { const C = saCam({ pos: [2.75, 1.45, 0.75], yaw: -0.42, pitch: -0.3, f: 1150 }); saClassroom(ctx, C, 2.6, LT_SA_SCHOOL, S => 1.9, {}); },
    // 5: hand variants for the ECU on the lever (pose, roll, pitch)
    ctx => { bg(ctx, '#c89a6a', '#8a6a4a'); const Lt = LT_SA_SCHOOL, sk = SA_NOAH.skin;
        const V = [['hold', 0, 0], ['hold', 0.6, 0], ['hold', -0.6, 0], ['fist', 0.4, 0.3], ['clasp', 0.5, 0.2], ['hold', 1.2, 0.4]];
        V.forEach(([pose, roll, pitch], i) => { const x = 270 + (i % 2) * 540, y = 330 + Math.floor(i / 2) * 620;
            ctx.strokeStyle = '#9aa0a8'; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 220, y + 40); ctx.lineTo(x + 220, y + 40); ctx.stroke();
            cvHand2(ctx, x, y - 140, 1.6, -Math.PI / 2, 1, sk, Lt, { pose, roll, pitch, size: 1.08 }); label(ctx, x, y + 250, pose + ' r' + roll + ' p' + pitch); }); },
    // 6: bedroom, the mirror POV (flipped): Noah waist-up, the room behind
    ctx => { const C = saCam({ pos: [0.62, 1.5, 0.04], yaw: 0, pitch: -0.1, f: 1500 }); ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); saBedroom(ctx, C, 6.0, {});
        saNoahAt(ctx, C, 0.62, 1.58, 0.85, Math.PI, Object.assign({}, SA_EX.tense, { blink: 0 }), LT_SA_ROOM, 6.0, {}); ctx.restore(); },
    // 7: bedroom from the corner by the mirror (shot 5)
    ctx => { const C = saCam({ pos: [1.6, 1.3, 0.2], yaw: -0.62, pitch: -0.2, f: 900 }); saBedroom(ctx, C, 6.0, {});
        saNoahFig(ctx, C, 0.62, 0.95, Math.PI, Object.assign({}, SA_EX.tense, { blink: 0 }), LT_SA_ROOM, 6.0, {}); },
];
window.renderFrame = function (t) { const p = Math.round(t); octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.save(); LAB[p](octx); octx.restore(); };
