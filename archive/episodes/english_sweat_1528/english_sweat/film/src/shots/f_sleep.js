// 35.56 - 48.00  DON'T FALL ASLEEP / BEFORE SUNSET (the hypnotic lament: G-F#-F-E-Eb-D)
//  Anne shakes him on the 3-against-4 cell; eyes / hand / her face alternate; the sun sets behind Old St Paul's;
//  their hands; his heart slows and stops on the trill; his hand slips from hers; in the stop his open hand
//  match-cuts to the apple he dropped that morning.
'use strict';
const C = require('../core');
const R = require('../rig');
const K = require('../ink');
const E = require('../env');
const PS = require('../person');
const PT = require('../portrait');
const CAST = require('../cast');
const SE = require('../sets');
const PO = require('../post');
const DB = require('./d_body');
const { barT: b, clamp, lerp, ease, tween, W, H, TAU, noise, hash, BEAT, BAR, S16, EV, HIT, lastEvent } = C;

const CELL = EV.hypnotic_cell;
const cellHit = (t, k = 9) => C.decay(lastEvent(CELL, t + HIT), k);
const SUN_SET = (t) => clamp((t - b(20)) / (b(27) - b(20)));     // 0 at 35.56 .. 1 at 48.0: the sun goes down

// ---------------------------------------------------------------- the bedchamber (four-poster, window onto the rooftops)
function bedroom(g, t, o = {}) {
  const ss = SUN_SET(t);
  g.fillStyle = '#d8c39c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) K.shape(g, [[i * 220 - 12, 0], [i * 220 + 12, 0], [i * 220 + 12, H], [i * 220 - 12, H]], { fill: '#5a3b26', lw: 4, smooth: false });
  // window with the sky turning to sunset
  const wx = 600, wy = 220, ww = 380, wh = 560;
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
  skyAt(g, wx, wy, ww, wh, ss, t);
  SE.london(g, wx - 400, wy + wh - 30, 1200, 'sunset', { col: K.cmix('#a87a6a', '#4a2a3a', ss), ink: '#2a1420', ps: .55, pauls: .45, spire: 700 });
  g.restore();
  K.shape(g, [[wx, wy], [wx + ww, wy], [wx + ww, wy + wh], [wx, wy + wh]], { fill: null, lw: 10, smooth: false });
  g.strokeStyle = 'rgba(50,35,25,.75)'; g.lineWidth = 4; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(wx + ww * i / 4, wy); g.lineTo(wx + ww * i / 4, wy + wh); g.stroke(); } for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(wx, wy + wh * i / 5); g.lineTo(wx + ww, wy + wh * i / 5); g.stroke(); }
  E.addLight(g, wx + ww / 2, wy + wh * .6, 900, K.cmix('#fff0c8', '#ff9a50', ss), .45);
  // light shaft across the wall
  g.save(); g.globalAlpha = .18 + .1 * ss; g.fillStyle = K.cmix('#fff0c8', '#ff8a40', ss); g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx + ww, wy + wh); g.lineTo(wx + ww - 300, H); g.lineTo(wx - 500, H); g.closePath(); g.fill(); g.restore();
}
function skyAt(g, x, y, w, h, ss, t) {
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, K.cmix('#bcd0dc', '#4a3a6a', ss)); gr.addColorStop(.6, K.cmix('#e8e0c8', '#e07a4a', ss)); gr.addColorStop(1, K.cmix('#f0e6cc', '#f6b060', ss));
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  const sy = lerp(y + h * .2, y + h * .95, ss);
  K.ellipse(g, x + w * .55, sy, 50, 50, { fill: K.cmix('#f6e7a0', '#f08a40', ss), lw: 3 });
  K.glow(g, x + w * .55, sy, 200, '#ffb070', .5 * ss + .2);
}
function bed(g, t, o = {}) {
  // four-poster: posts, canopy, curtains; the sheet and pillow
  for (const px of [60, 1000]) K.shape(g, [[px, 100], [px + 34, 100], [px + 34, 1700], [px, 1700]], { fill: '#4a2e1c', lw: 6, smooth: false });
  K.shape(g, [[20, 60], [1060, 60], [1060, 140], [20, 140]], { fill: '#4a2e1c', lw: 6, smooth: false });
  for (const [x0, x1] of [[90, 260], [820, 1000]]) K.shape(g, [[x0, 140], [x1, 140], [x1 - 30 + Math.sin(t * .8) * 6, 1650], [x0 + 30, 1650]], { fill: '#7a2a2a', lw: 6, tension: .2, inner: g2 => { g2.strokeStyle = 'rgba(30,5,5,.4)'; g2.lineWidth = 5; for (let i = 1; i < 5; i++) { g2.beginPath(); g2.moveTo(lerp(x0, x1, i / 5), 140); g2.lineTo(lerp(x0, x1, i / 5) + Math.sin(t * .8 + i) * 6, 1650); g2.stroke(); } } });
}

// ---------------------------------------------------------------- 22  Anne shakes him awake on the dotted-8th cell
const s22 = { id: 'shake_awake', t0: b(20),
  draw(g, t, lt) {
    PO.blurred(g, 8, g2 => { bedroom(g2, t); bed(g2, t); });
    const sh = cellHit(t, 7);
    const dir = (CELL.filter(c => c <= t + HIT).length % 2) ? 1 : -1;
    // Anne leaning in from the right, pleading; her hands grip his shoulders
    g.save(); g.translate(790 + dir * sh * 8, 520); g.rotate(-.55);
    PT.portrait(g, 'anne', 0, 0, .46, { browIn: 1, lid: 1.15, open: .2 + .25 * sh, gaze: [-.7, .6], tear: .3, wet: .15, roll: 0 });
    g.restore();
    // pillow + Thomas (close, lying), jolted by each shake on the cell
    K.shape(g, [[-60, 900], [760, 760], [900, 1560], [-60, 1700]], { fill: '#efe6d2', lw: 6, tension: .3, inner: g2 => PT.soft(g2, 400, 1250, 500, 260, '#b9a98a', .5) });
    g.save(); g.translate(380 + dir * sh * 30, 1180 + sh * 10); g.rotate(-.38 + dir * sh * .12);
    PT.portrait(g, 'thomas', 0, 0, .56, { flush: .5, pale: .35, wet: .8, lid: .22 + .55 * sh, browIn: .4 + .4 * sh, open: .12 + .1 * sh, gaze: [.3, -.2], sweat: [{ x: 200, y: -140, r: 20, trail: 40 }] });
    g.restore();
    K.shape(g, [[-60, 1560], [1140, 1380], [1140, 1980], [-60, 1980]], { fill: '#8a3a2a', lw: 6, tension: .3, inner: g2 => { g2.strokeStyle = 'rgba(240,210,160,.45)'; g2.lineWidth = 7; for (let i = 0; i < 10; i++) { g2.beginPath(); g2.moveTo(i * 120, 1560 - i * 16); g2.lineTo(i * 120 - 10, 1980); g2.stroke(); } } });
    PT.handCU(g, 990 + dir * sh * 30, 1270 + sh * 10, 1.35, 1.05, { curl: [.5, .55, .6, .62, .65], sleeve: '#2f5240', cuffCol: '#f3ece0', skin: '#f0c7a4' });
    PT.handCU(g, 600 + dir * sh * 30, 1520 + sh * 10, 1.35, 1.35, { curl: [.5, .55, .6, .62, .65], sleeve: '#2f5240', cuffCol: '#f3ece0', skin: '#f0c7a4' });
  },
  grade: (t) => ({ mood: 'candle', mood2: 'sunset', mix: SUN_SET(t) * .6 }), finish: () => ({ vig: .72 }),
};
// ---------------------------------------------------------------- 23  alternating close-ups: his eyes (lids fall, snap up on the cell) / his hand
const s23 = { id: 'eyes_ecu', t0: b(21),
  draw(g, t, lt) {
    if (lt < BAR / 2) {
      // ECU on the eyes: the portrait at huge scale
      g.fillStyle = '#2a1a10'; g.fillRect(0, 0, W, H);
      const sh = cellHit(t, 6);
      const drift = lt / (BAR / 2);
      g.save(); g.translate(W / 2, H / 2); g.rotate(-.06);
      PT.portrait(g, 'thomas', 0, 140, 2.5, { flush: .5, pale: .3, wet: .8, lid: .55 - .4 * drift + .35 * sh, browIn: .6 + .3 * sh, gaze: [noise(t * 2) * .2, .2], pupil: .8 + .3 * drift, sweat: [{ x: 60, y: -170, r: 16, trail: 30 }] });
      g.restore();
    } else {
      // his hand on the sheet: fingers twitch on the heartbeat, weaker each time
      g.fillStyle = '#efe6d2'; g.fillRect(0, 0, W, H);
      g.save(); g.globalAlpha = .4; g.drawImage(PO.paper(), 0, 0); g.restore();
      for (let i = 0; i < 6; i++) K.line(g, [[0, 300 + i * 260 + Math.sin(i) * 40], [W, 260 + i * 260 + Math.cos(i) * 40]], 4, 'rgba(150,130,100,.5)', 1);
      const hb = lastEvent(EV.heartbeat, t + HIT), tw = C.springHit(hb, 6, 7) * .2;
      PT.handCU(g, 520, 640, 2.4, -.35, { curl: [.3 + tw, .35 + tw, .3 + tw, .4 + tw, .45 + tw], spread: .15, sleeve: '#efe6d2', cuffCol: '#efe6d2', pale: .45, wet: .5 });
    }
  },
  grade: (t) => ({ mood: 'candle', mood2: 'sunset', mix: SUN_SET(t) * .5 }), finish: () => ({ vig: .78 }),
};
// ---------------------------------------------------------------- 24  Anne's face: pleading, a tear runs (F minor turn)
const s24 = { id: 'anne_cu', t0: b(22),
  draw(g, t, lt) {
    bedroom(g, t);
    PO.blurred(g, 10, g2 => bed(g2, t));
    const sp = Math.sin(TAU * t / (BEAT * .75));          // her lips moving: "stay awake"
    const push = 1 + .06 * ease.io(clamp(lt / 1.78));
    g.save(); g.translate(W / 2, 820); g.scale(push, push); g.translate(-W / 2, -820);
    PT.portrait(g, 'anne', W / 2 - 20, 800, .82, { browIn: 1, browOut: -.1, lid: 1.05, open: .12 + .14 * Math.max(0, sp), gaze: [.25, .15], tear: clamp(lt / 1.5), wet: .2 });
    g.restore();
  },
  grade: (t) => ({ mood: 'candle', mood2: 'sunset', mix: .3 + SUN_SET(t) * .6 }), finish: () => ({ vig: .75 }),
};
// ---------------------------------------------------------------- 25  SUNSET over London; silhouettes in the window
const s25 = { id: 'sunset', t0: b(23),
  draw(g, t, lt) {
    const ss = SUN_SET(t);
    const pan = ease.io(clamp(lt / 1.78));
    skyAt(g, 0, 0, W, 1500, .55 + .3 * pan, t);
    // birds crossing on the beats
    for (let i = 0; i < 5; i++) { const bx = (lt * 120 + i * 140) % (W + 200) - 100, by = 360 + i * 30 + Math.sin(i) * 40, fl = Math.sin(TAU * t / BEAT + i) * 8; K.line(g, [[bx - 16, by - fl], [bx, by], [bx + 16, by - fl]], 3, '#2a1420', .8); }
    SE.london(g, -300, 1240, 1700, 'sunset', { col: '#4a2a3a', ink: '#24101c', ps: 1.05, pauls: .52, spire: 720 });
    // near rooftops and the house where they are, a lit window with their silhouettes
    g.fillStyle = '#2a1420'; g.beginPath(); g.moveTo(0, 1400); for (let i = 0; i <= 8; i++) { const x = i * 150; g.lineTo(x, 1300 - (i % 2) * 120); g.lineTo(x + 75, 1180 - (i % 3) * 60); } g.lineTo(W, 1400); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    g.fillStyle = '#1e0e18'; g.fillRect(0, 1400, W, H - 1400);
    const wx = 380, wy = 1480, ww = 320, wh = 320;
    g.fillStyle = '#f6b060'; g.fillRect(wx, wy, ww, wh); E.addLight(g, wx + ww / 2, wy + wh / 2, 420, '#ffa850', .6);
    g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
    PS.drawPerson(g, CAST.anne, R.merge(R.idle(t, { B: CAST.anne.B, seed: 4 }), { yaw: -1.2, lean: .4, head: { pitch: .4 }, arms: { l: { hand: [-60, 90, 120] } } }), { x: wx + 230, y: wy + wh + 140, s: .62, sil: '#1e0e18', lw: 3, t, shadow: false });
    g.fillStyle = '#1e0e18'; g.fillRect(wx, wy + wh - 70, ww, 70);
    g.restore();
    g.strokeStyle = '#1e0e18'; g.lineWidth = 10; g.strokeRect(wx, wy, ww, wh); g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.moveTo(wx, wy + wh / 2); g.lineTo(wx + ww, wy + wh / 2); g.stroke();
  },
  grade: () => ({ mood: 'sunset', amt: .6 }), finish: () => ({ vig: .66 }),
};
// ---------------------------------------------------------------- 26  their hands: his fingers answer hers more weakly on each bass step
const s26 = { id: 'hands_held', t0: b(24),
  draw(g, t, lt) {
    g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = .5; g.drawImage(PO.paper(), 0, 0); g.restore();
    for (let i = 0; i < 6; i++) K.line(g, [[0, 260 + i * 270], [W, 300 + i * 270 + Math.sin(i * 2) * 50]], 4, 'rgba(150,120,90,.45)', 1);
    const weak = clamp(lt / 1.78);
    const hb = lastEvent(EV.heartbeat, t + HIT), sq = C.springHit(hb, 5, 6) * (1 - weak) * .25;
    // his hand (from the top), hers wrapping it from below
    PT.handCU(g, 500, 560, 2.2, .05, { curl: [.25 + sq, .3 + sq, .28 + sq, .35 + sq, .4 + sq], spread: .1, sleeve: '#efe6d2', cuffCol: '#efe6d2', pale: .4 + .4 * weak });
    PT.handCU(g, 570, 1330, 2.2, Math.PI - .2, { curl: [.5, .65 + sq, .7 + sq, .75, .8], sleeve: '#2f5240', cuffCol: '#f3ece0', skin: '#f0c7a4' });
    g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,140,60,.5)'; g.fillRect(0, 0, W, H); g.restore();
  },
  grade: () => ({ mood: 'sunset', amt: .7 }), finish: () => ({ vig: .78 }),
};
// ---------------------------------------------------------------- 27  his last breaths in the red light / the heart slows and stops
const s27 = { id: 'last_breath', t0: b(25),
  draw(g, t, lt) {
    if (lt < BAR / 2) {
      g.fillStyle = '#3a1a14'; g.fillRect(0, 0, W, H);
      g.save(); g.translate(W / 2 + 30, 880); g.rotate(-.35);
      K.shape(g, [[-620, -300], [520, -360], [600, 360], [-560, 420]], { fill: '#e8c8a0', lw: 6, tension: .4 });
      const br = Math.max(0, Math.sin(TAU * lt / 1.6));
      PT.portrait(g, 'thomas', 0, 0, .95, { flush: .2, pale: .7, wet: .6, lid: .12, browIn: .2, open: .1 + .12 * br, gaze: [0, .2] });
      g.restore();
      g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,90,40,.6)'; g.fillRect(0, 0, W, H); g.restore();
    } else {
      // the heart on its plate, darkened, beating on every other heartbeat, then still
      const stopT = b(25, 14);
      g.save();
      DB.plate(g, Math.min(t, stopT), { sub: t > stopT ? 'still' : 'slowing', flat: stopT });
      g.restore();
      const dk = .45 + .3 * clamp((t - stopT) / .3);
      const vg = g.createRadialGradient(W / 2, 860, 260, W / 2, 860, 1000); vg.addColorStop(0, `rgba(10,4,2,${dk * .3})`); vg.addColorStop(1, `rgba(10,4,2,${dk})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    }
  },
  grade: (t, lt) => ({ mood: lt < BAR / 2 ? 'sunset' : 'plate', amt: .7 }), finish: () => ({ vig: .8, paper: .3 }),
};
// ---------------------------------------------------------------- 28  the trill: his hand slips out of hers and falls to the sheet
const s28 = { id: 'hand_slips', t0: b(26),
  draw(g, t, lt) {
    if (lt < .45) {
      g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, W, H);
      g.save(); g.globalAlpha = .5; g.drawImage(PO.paper(), 0, 0); g.restore();
      for (let i = 0; i < 6; i++) K.line(g, [[0, 260 + i * 270], [W, 300 + i * 270 + Math.sin(i * 2) * 50]], 4, 'rgba(150,120,90,.45)', 1);
      const fall = ease.i(clamp((lt - .05) / .4));
      PT.handCU(g, 570, lerp(1330, 1460, fall), 2.2, Math.PI - .2 + fall * .2, { curl: [.5, .6, .65, .7, .75], sleeve: '#2f5240', cuffCol: '#f3ece0', skin: '#f0c7a4' });
      PT.handCU(g, lerp(500, 430, fall), lerp(560, 820, fall), 2.2, .05 + fall * .5, { curl: [.1, .15, .12, .18, .22].map(c => c * (1 - fall) + .05), spread: .1 + fall * .15, sleeve: '#efe6d2', cuffCol: '#efe6d2', pale: .85 });
      g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,120,50,.55)'; g.fillRect(0, 0, W, H); g.restore();
      return;
    }
    // her grief: she presses his limp hand to her cheek and sobs
    const u = lt - .45;
    bedroom(g, t);
    g.fillStyle = 'rgba(40,10,10,.35)'; g.fillRect(0, 0, W, H);
    const sob = Math.max(0, Math.sin(TAU * u * 3.2)), shake = noise(t * 24) * 5;
    const push = 1 + .06 * u;
    g.save(); g.translate(W / 2, 820); g.scale(push, push); g.translate(-W / 2, -820);
    PT.portrait(g, 'anne', W / 2 + shake, 800 + sob * 8, .86, { browIn: 1.25, browOut: -.2, lid: .55 + .2 * sob, open: .3 + .25 * sob, wide: -.5, tear: .4 + u, wet: .3, gaze: [0, .3], roll: -.08 });
    PT.handCU(g, W / 2 - 300, 1180, 1.5, -2.3, { curl: [.05, .08, .06, .1, .12], spread: .15, sleeve: '#efe6d2', cuffCol: '#efe6d2', pale: .85 });
    PT.handCU(g, W / 2 - 140, 1400, 1.5, -2.6, { curl: [.5, .6, .65, .7, .72], sleeve: '#2f5240', cuffCol: '#f3ece0', skin: '#f0c7a4' });
    g.restore();
    g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,110,50,.5)'; g.fillRect(0, 0, W, H); g.restore();
  },
  grade: () => ({ mood: 'sunset', amt: .7 }), finish: () => ({ vig: .82 }),
};
// ---------------------------------------------------------------- 29  STOP (47.11-48.00): open hand on the sheet -> the apple on the cobbles at sunset
const s29 = { id: 'hand_to_apple', t0: b(26, 8),
  draw(g, t, lt) {
    const m = ease.io(clamp((lt - .25) / .4));
    // cobbles at sunset with the apple
    const V = new (require('../world').View)({ cx: 0, cy: 70, cz: 0, f: 900, hy: 560 });
    const sk = g.createLinearGradient(0, 0, 0, 600); sk.addColorStop(0, '#4a3a6a'); sk.addColorStop(1, '#f08a50'); g.fillStyle = sk; g.fillRect(0, 0, W, 700);
    SE.london(g, -200, 560, 1500, 'sunset', { col: '#4a2a3a', ink: '#24101c', ps: .5, pauls: .5, spire: 720 });
    require('../world').ground(g, V, { mood: 'dusk' });
    g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,120,50,.5)'; g.fillRect(0, 0, W, H); g.restore();
    K.ellipse(g, 340, 1140, 160, 32, { fill: 'rgba(20,5,5,.35)', lw: 0 });
    SE.apple(g, 330, 1000, 150, { lw: 7, rot: .5 });
    // the hand dissolves into it
    if (m < 1) { g.save(); g.globalAlpha = 1 - m; g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, W, H);
      PT.handCU(g, 430, 820, 2.2, .55, { curl: [.05, .05, .05, .05, .05], spread: .25, sleeve: '#efe6d2', cuffCol: '#efe6d2', pale: .85 }); g.restore(); }
  },
  grade: () => ({ mood: 'sunset', amt: .65 }), finish: () => ({ vig: .82 }),
};

module.exports = [s22, s23, s24, s25, s26, s27, s28, s29];
module.exports.skyAt = skyAt;
