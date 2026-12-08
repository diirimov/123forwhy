'use strict';
let OUT, octx;
window.ready = (async () => {
  for (const [n, u] of [['Cinzel', '../assets/fonts/Cinzel-VF.ttf'], ['Inter', '../assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
  OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initPost();
})();
const LT_DAWN = { x: 0.62, key: '#ffcf98', amb: '#2a2238', rim: '#ffd8a8', rimK: 0.9, k: 1 };
const TESTS = [
  // 0: desert wide
  (ctx, t) => { hvDesert(ctx, t, { x: 0, y: 0, z: 1, r: 0 }, { tod: 'dawn', hz: 1060, disc: true }); },
  // 1: runner close-up
  (ctx, t) => { const cam = { x: 0, y: 0, z: 1, r: 0 }; soft(ctx, 'cu', 6, c => hvDesert(c, t, cam, { tod: 'dawn', hz: 1180, plants: true }));
    hvFace(ctx, 540, 820, 1.9, HV.runner, { sweat: 0.7, breath: 0.4, browIn: 0.5, browUp: 0.3, wide: 0.3, jaw: 0.35, lookX: 0.1, yaw: 0.12 }, LT_DAWN, t); },
  // 2: fiancee and elder busts
  (ctx, t) => { const cam = { x: 0, y: 0, z: 1, r: 0 }; soft(ctx, 'cu2', 6, c => hvDesert(c, t, cam, { tod: 'day', hz: 1180, ground: 'scrub' }));
    hvFace(ctx, 300, 700, 1.1, HV.fian, { smile: 0.5, yaw: 0.2, lookX: 0.2 }, LT_DAWN, t); hvFace(ctx, 790, 1100, 1.1, HV.elder, { yaw: -0.2, grave: 1, browIn: 0.3 }, LT_DAWN, t); },
  // 3: doctor, cdc, nurse
  (ctx, t) => { ctx.fillStyle = '#4a5a60'; ctx.fillRect(0, 0, 1080, 1920);
    hvFace(ctx, 280, 600, 0.95, HV.doc, { yaw: 0.15 }, LT_DAWN, t); hvFace(ctx, 800, 600, 0.95, HV.cdc, { yaw: -0.1 }, LT_DAWN, t); hvFace(ctx, 540, 1300, 0.95, HV.rn, { yaw: 0.05 }, LT_DAWN, t); },
  // 4: ICU: the runner in bed under the oxygen mask; the doctor in the foreground; the monitor alarms
  (ctx, t) => { const cam = { x: 0, y: 60, z: 1, r: 0 }; const LT_ICU = { x: -0.55, key: '#e8f4ff', amb: '#1a2430', rim: '#a8e0c0', rimK: 0.9, k: 1 };
    // far: the ICU bay, the alarming monitor, the IV; the doctor and the nurse at the foot of the bed, out of focus
    soft(ctx, 'icu', 4, c => { hvICU(c, t, cam, {}); layer(c, cam, 0.9, () => { hvMonitor(c, 330, 380, 0.85, t, { hr: 132, spo2: 82, alarm: 1 }); hvIVPole(c, 930, 1300, 0.9, t, { toX: -300, toY: 500 });
        hvFace(c, 840, 560, 0.85, HV.doc, { browIn: 0.6, frown: 0.4, yaw: -0.3, lookX: -0.4, lookY: 0.15 }, LT_ICU, t); hvFace(c, 170, 1020, 0.8, HV.rn, { browIn: 0.5, browUp: 0.4, yaw: -0.15, lookX: -0.3, lookY: 0.3 }, LT_ICU, t); }); });
    // near: the runner propped up on the pillow under the oxygen mask, the monitor's green on his cheek
    const x = 470, y = 1080, s = 1.35;
    // the pillow: a squashed, slightly rumpled rectangle under the head, opaque cotton with a dented hollow
    ctx.save(); ctx.translate(x + 30, y - 120); ctx.rotate(-0.06);
    const pw = 440, ph = 270; ctx.beginPath(); ctx.moveTo(-pw, -ph + 40); ctx.bezierCurveTo(-pw * 0.4, -ph - 20, pw * 0.4, -ph + 10, pw, -ph + 50); ctx.bezierCurveTo(pw + 40, 0, pw + 30, ph * 0.6, pw - 10, ph); ctx.lineTo(-pw + 10, ph); ctx.bezierCurveTo(-pw - 30, ph * 0.5, -pw - 40, 0, -pw, -ph + 40); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, -ph, 0, ph, [[0, '#f2f5f7'], [0.55, '#dfe5ea'], [1, '#b8c2cc']]); ctx.fill(); ctx.strokeStyle = 'rgba(60,72,86,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = rg(ctx, -20, 40, 60, 380, [[0, 'rgba(90,105,125,0.45)'], [1, 'rgba(90,105,125,0)']]); ctx.fillRect(-pw, -ph, pw * 2, ph * 2);
      ctx.strokeStyle = 'rgba(110,125,140,0.35)'; ctx.lineWidth = 4; for (const [a, b, c2, d] of [[-480, -200, -300, -120], [300, -230, 470, -90], [-470, 150, -330, 260], [330, 200, 480, 120]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c2) / 2 + 30, (b + d) / 2 - 30, c2, d); ctx.stroke(); }
    ctx.restore(); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); hvFace(ctx, 0, 0, s, Object.assign({}, HV.runner, { top: 'gown', band: 0 }), { o2: 1, pallor: 0.35, cyan: 0.45, sweat: 0.6, browIn: 0.7, browUp: 0.35, wide: 0.15, jaw: 0.3, breath: 0.6, lookX: 0.35, lookY: -0.1, yaw: 0.18, lid: 0.25, neck: 0.4 }, LT_ICU, t); ctx.restore();
    glow(ctx, 330, 380, 520, '#40ff9a', 0.08 + 0.06 * Math.max(0, Math.sin(t * 6)), 'screen');
    // the blanket edge and the bed rail across the bottom
    ctx.fillStyle = lg(ctx, 0, 1640, 0, 1920, [[0, '#9fb4c8'], [1, '#5a6e84']]); ctx.beginPath(); ctx.moveTo(0, 1700); ctx.bezierCurveTo(300, 1640, 700, 1690, 1080, 1630); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, 1780, 0, 1830, [[0, '#d8dde2'], [0.5, '#8a939c'], [1, '#3a4048']]); ctx.fillRect(0, 1790, 1080, 34); },
  // 5: lungs flooding
  (ctx, t) => { hvLungsM(ctx, t, { x: 0, y: 0, z: 1, r: 0 }, { flood: 0.55, hr: 130 }); },
  // 6: alveoli leaking
  (ctx, t) => { hvAlveoliM(ctx, t, { x: 0, y: 0, z: 1, r: 0 }, { leak: 0.8, fill: 0.45, virus: 1 }); },
  // 7: new land, dawn
  (ctx, t) => { hvLand(ctx, t, { x: 0, y: 0, z: 1, r: 0 }, { tod: 'dawn', hz: 1000, disc: true, sunX: 820, sunY: 970 }); },
  // 8: new land, day
  (ctx, t) => { hvLand(ctx, t, { x: 0, y: 0, z: 1, r: 0 }, { tod: 'day', hz: 900, sunX: 300, sunY: 300, seed: 4 }); },
  // 9: new land, dusk
  (ctx, t) => { hvLand(ctx, t, { x: 0, y: 0, z: 1, r: 0 }, { tod: 'dusk', hz: 1100, disc: true, sunX: 300, sunY: 1060, seed: 8 }); },
];
window.renderFrame = function (t) { const i = Math.floor(t), lt = 2 + (t - i) * 10; octx.setTransform(1,0,0,1,0,0); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); octx.save(); TESTS[i](octx, lt); octx.restore(); post(octx, lt, { grade: 'rgba(60,50,90,0.18)', grain: 0.075, vig: 0.85 }); };
