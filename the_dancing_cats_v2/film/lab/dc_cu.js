'use strict';
// character close-ups in their lit sets (checkpoint stills). page = floor(t)
let OUT, octx;
window.ready = (async () => { for (const [n, u] of [['Cinzel', '../assets/fonts/Cinzel-VF.ttf'], ['Inter', '../assets/fonts/Inter-VF.ttf']]) { const f = new FontFace(n, `url(${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
  OUT = document.getElementById('c'); octx = OUT.getContext('2d'); initPost(); })();
const LT_LAMPC = { x: 0.45, key: '#ffc27a', amb: '#1c1220', rim: '#ffb066', rimK: 1.1, k: 1 };
const LT_WARDC = { x: -0.6, key: '#f6f0e2', amb: '#26303a', rim: '#fff2da', rimK: 1.0, k: 1 };
const PAGES = [
  // the father on the pier at dawn, the sun behind him
  (ctx, t) => { soft(ctx, 'bg0', 6, c => dcDock(c, t, { x: 100, y: -200, z: 1.2, r: 0 }, { hz: 1150, props: false, sunX: 380 }));
    hvFace(ctx, 560, 820, 1.4, DC.father, hx('concern', 'worry', 0.3, { lookX: -0.25, lookY: 0.25, yaw: -0.18, pitch: 0.05, sweat: 0.15 }), LT_DAWNF, t); return 'rgba(70,50,100,0.12)'; },
  // the mother under the lamp
  (ctx, t) => { soft(ctx, 'bg1', 4, c => dcHome(c, t, { x: -120, y: 200, z: 1.3, r: 0 }, { lampX: 760, lampY: 140 }));
    hvFace(ctx, 520, 860, 1.4, DC_MOTHER_HOME, hx('worry', 'sorrow', 0.3, { lookX: 0.3, lookY: 0.1, yaw: 0.2, tear: 0.3 }), LT_LAMPC, t); return 'rgba(90,50,40,0.12)'; },
  // the grandmother at the door of the house, lanterns behind
  (ctx, t) => { soft(ctx, 'bg2', 6, c => { dcDock(c, t, { x: -400, y: -100, z: 1.4, r: 0 }, { hz: 1200, props: false, sunX: 900, tod: 'dusk' }); dcChochin(c, 200, 400, 1.6, t, 1); dcChochin(c, 880, 300, 1.2, t, 1); });
    hvFace(ctx, 540, 840, 1.4, DC.grand, hx('sorrow', 'knowing', 0.3, { lookX: 0.1, lookY: 0.2, yaw: 0.12 }), { x: 0.6, key: '#ffb070', amb: '#201020', rim: '#ff9a5a', rimK: 1.3, k: 1 }, t); return 'rgba(90,40,60,0.12)'; },
  // the doctor in the ward
  (ctx, t) => { soft(ctx, 'bg3', 4, c => dcWard(c, t, { x: 200, y: 100, z: 1.3, r: 0 }, { floor: 1300, winX: -40 }));
    hvFace(ctx, 540, 820, 1.4, DC.doc, hx('focus', 'realize', 0.5, { lookX: -0.3, lookY: 0.15, yaw: -0.2 }), LT_WARDC, t); return 'rgba(60,90,100,0.12)'; },
  // the fisherman in hospital, the tremor in his face
  (ctx, t) => { soft(ctx, 'bg4', 4, c => dcWard(c, t, { x: -200, y: 100, z: 1.3, r: 0 }, { floor: 1300, winX: 400 }));
    hvFace(ctx, 540, 820, 1.4, DC_FATHER_PAT, hx('effort', 'exhausted', 0.5, { lookX: 0.2, lookY: 0.1, yaw: 0.15, teethOnly: 0.2, neck: 0.3 }), LT_WARDC, t); return 'rgba(60,90,100,0.12)'; },
  // the cat: head and shoulders, 3/4, dawn
  (ctx, t) => { soft(ctx, 'bg5', 6, c => dcDock(c, t, { x: 0, y: -100, z: 1.3, r: 0 }, { hz: 1250, props: false, sunX: 640 }));
    catFig(ctx, 720, 1830, 2.3, CATS.mike, catTrembleStand(t, 0.8, { head: { pupil: 0.95, nyst: 0.5, drool: 0.4, ears: 0.5, mouth: 0.15 } }), LT_DAWNB, t, { dir: -1, shadow: false }); return 'rgba(60,50,110,0.12)'; },
];
window.renderFrame = t => { const ctx = octx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const g = PAGES[Math.floor(t)](ctx, t); post(ctx, t, { grade: g, grain: 0.075, vig: 0.9 }); };
