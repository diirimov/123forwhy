// portrait: detailed close-up faces for hero shots (mirror ECU, eyes, Anne, the modern man).
// Same ink language as the body rig (brown ink, flat cel fills, soft paper shading), but with natural
// proportions, almond eyes with irises, lids, brows, lips, teeth, hair strands, sweat, flush and a skull.
// Units: head height 1000 (-500 top of skull .. 500 chin). portrait(g, id, x, y, s, ex): s = px per unit.
'use strict';
const C = require('./core');
const K = require('./ink');
const { clamp, lerp, TAU, noise, hash } = C;
const { INK } = K;
let STRANDS_OFF = false;

const ID = {
  thomas: { skin: '#e9bb93', skinSh: '#c78b68', lip: '#b8695a', iris: '#4f7a4a', brow: '#4a2a16', hair: '#6b3a1f', hairHi: '#93552e',
    hairStyle: 'bob', jawW: 262, chin: 1, nose: 1, noseW: 1, browW: 1.05, stubble: 0, age: 0, collar: 'tudor', shirt: '#f1e8d6', doublet: '#7a3b24' },
  anne: { skin: '#f0c7a4', skinSh: '#cf957a', lip: '#c0645c', iris: '#6a4426', brow: '#6e3a22', hair: '#8e4524', hairHi: '#b4643a',
    hairStyle: 'gable', jawW: 238, chin: .85, nose: .85, noseW: .85, browW: .8, stubble: 0, age: 0, collar: 'gown', shirt: '#f3ece0', doublet: '#2f5240', female: true },
  modern: { skin: '#e7b892', skinSh: '#c48866', lip: '#b26a5a', iris: '#4f6d86', brow: '#3a2618', hair: '#3a2618', hairHi: '#5a3a24',
    hairStyle: 'crop', jawW: 272, chin: 1.05, nose: 1.05, noseW: 1.05, browW: 1.05, stubble: .9, age: .3, collar: 'tee', shirt: '#7b8189' },
};

function P(ex) {   // expression defaults
  return Object.assign({ browIn: 0, browOut: 0, lid: 1, lidLow: 0, gaze: [0, 0], pupil: 1, open: 0, wide: 0, teeth: 0, chatter: 0,
    flush: 0, pale: 0, sweat: [], wet: 0, tear: 0, skull: 0, yaw: 0, roll: 0, light: -1, blink: 0 }, ex || {});
}

function facePts(D, e) {
  const jw = D.jawW, yw = e.yaw * 40;
  const R = [[0, -505], [228, -472], [322, -335], [345, -140], [338, 30], [312, 175], [jw, 300], [190, 430], [92 * D.chin, 500], [0, 515]];
  const L = R.slice(1, -1).reverse().map(p => [-p[0], p[1]]);
  const pts = [...R, ...L];
  return pts.map(([x, y]) => [x * (1 - .18 * e.yaw * Math.sign(x)) + yw, y]);
}

// ---------------------------------------------------------------- main
function portrait(g, id, x, y, s, ex = {}) {
  const D = typeof id === 'string' ? ID[id] : id; const e = P(ex);
  const lw = (e.lwPx ?? 7 * (s > .6 ? 1 : .9)) / s;
  e.small = s < .2; STRANDS_OFF = e.small;
  g.save(); g.translate(x, y); g.rotate(e.roll); g.scale(s, s);
  const F = facePts(D, e);
  const fx = e.yaw * 95;           // feature shift with yaw
  if (e.bust !== false) neckAndCollar(g, D, e, lw);
  backHair(g, D, e, lw);
  hatBack(g, D, e, lw);
  ears(g, D, e, lw);
  // ---- skin
  const skinCol = K.cmix(K.cmix(D.skin, '#e48a6c', e.flush * .35), '#b7c3cf', e.pale * .45);
  K.shape(g, F, { fill: skinCol, lw: 0, tension: .5, inner: g2 => {
    // form shading on the shadow side (soft, never a hard split)
    const sd = e.light < 0 ? 1 : -1;
    const gr = g2.createLinearGradient(-sd * 120, 0, sd * 380, 0);
    gr.addColorStop(0, K.rgba(D.skinSh, 0)); gr.addColorStop(1, K.rgba(D.skinSh, .75)); g2.fillStyle = gr; g2.fillRect(-500, -600, 1000, 1200);
    // under-brow / eye socket softness, cheek planes, chin
    for (const sx of [-1, 1]) {
      soft(g2, sx * 150 + fx, -40, 150, 70, D.skinSh, .28);
      soft(g2, sx * 215 + fx, 150, 120, 85, '#e2876c', .2 + e.flush * .45);
    }
    soft(g2, fx, 395, 150, 70, D.skinSh, .25);
    soft(g2, fx * .6, -330, 260, 120, '#fff1de', .22);                   // forehead light
    if (e.flush) soft(g2, fx, 120, 380, 300, '#d9563f', e.flush * .22);
    if (e.pale) soft(g2, fx, 0, 420, 500, '#7d93b0', e.pale * .3);
    if (D.stubble && !e.small) stubble(g2, D, e, fx);
    if (D.age) { K.line(g2, [[fx - 205, 170], [fx - 178, 250], [fx - 150, 300]], 3.2, INK, .22 * D.age * 2); K.line(g2, [[fx + 205, 170], [fx + 178, 250], [fx + 150, 300]], 3.2, INK, .22 * D.age * 2); }
    if (e.wet) { for (const [hx, hy, rr] of [[-210, -300, 90], [190, -330, 80], [-235, 120, 70], [240, 90, 75], [fx + 30, 60, 40], [0, 430, 70]]) soft(g2, hx + fx, hy, rr, rr * .55, '#fffaf0', .42 * e.wet); }
  } });
  eyes(g, D, e, lw, fx);
  brows(g, D, e, lw, fx);
  nose(g, D, e, lw, fx);
  mouth(g, D, e, lw, fx);
  K.shape(g, F, { fill: null, lw, tension: .5 });
  reveal(g, D, e, lw, F);
  if (D.beard) beard(g, D, e, lw, fx);
  frontHair(g, D, e, lw);
  hatFront(g, D, e, lw);
  if (e.tear) tear(g, e, fx, lw);
  for (const d of e.sweat) drop(g, d, lw);
  if (e.skull > 0) { g.save(); g.globalAlpha *= e.skull; K.shape(g, facePts(D, e), { fill: '#120806', lw: 0, tension: .5 }); skull(g, D, e, lw); g.restore(); }
  g.restore();
}

function soft(g, x, y, rx, ry, col, a) {
  if (a <= 0) return;
  g.save(); g.translate(x, y); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, K.rgba(col, a)); gr.addColorStop(1, K.rgba(col, 0));
  g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
}

function stubble(g, D, e, fx) {
  g.save(); g.fillStyle = K.rgba('#3a2a22', .2 * D.stubble);
  for (let i = 0; i < 900; i++) {
    const a = hash(i * 1.71) * TAU, r = Math.sqrt(hash(i * 2.93));
    const x = Math.cos(a) * 300 * r + fx, y = 300 + Math.sin(a) * 200 * r;
    if (y < 170 || (Math.abs(x - fx) < 110 && y < 330 && y > 220)) continue;
    g.fillRect(x, y, 3.4, 3.4);
  }
  soft(g, fx, 330, 300, 170, '#4a3a34', .16 * D.stubble);
  g.restore();
}

// ---------------------------------------------------------------- eyes
function eyeShape(ex, ey, a, up, lo, side) {
  // almond: inner corner lower, outer corner slightly up
  const ix = ex - side * a, ox = ex + side * a;
  return [[ix, ey + 4], [lerp(ix, ex, .45), ey - up * .9], [ex + side * a * .25, ey - up], [ox, ey - 6], [ex + side * a * .35, ey + lo], [lerp(ix, ex, .4), ey + lo * .9]];
}
function eyes(g, D, e, lw, fx) {
  const open = clamp(e.lid * (1 - e.blink), 0, 1.45);
  for (const side of [-1, 1]) {
    const far = side * e.yaw > 0 ? 1 - Math.abs(e.yaw) * .5 : 1;
    const ex = side * 152 * (1 - .15 * e.yaw * side) + fx, ey = -38;
    const a = 72 * far, up = 38 * Math.max(1, open * 1.08), lo = 24 + e.lidLow * -6;
    const S = eyeShape(ex, ey, a, up, lo, side);
    // socket shadow
    soft(g, ex, ey - 12, 105, 60, '#8a4a34', .16 + (1 - Math.min(open, 1)) * .1);
    g.save();
    g.beginPath(); K.smooth(g, S, true, .5); g.fillStyle = '#f6efe4'; g.fill(); g.clip();
    // iris
    const ir = 32 * (D.female ? 1.04 : 1);
    const gx = ex + e.gaze[0] * a * .45 + side * 2, gy = ey + 2 + e.gaze[1] * 14;
    const gr = g.createRadialGradient(gx, gy, ir * .2, gx, gy, ir);
    gr.addColorStop(0, K.shade(D.iris, .25)); gr.addColorStop(.75, D.iris); gr.addColorStop(1, K.shade(D.iris, -.45));
    g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, ir, 0, TAU); g.fill();
    g.strokeStyle = K.rgba(INK, .8); g.lineWidth = lw * .6; g.stroke();
    K.ellipse(g, gx, gy, ir * .42 * e.pupil, ir * .42 * e.pupil, { fill: '#120a08', lw: 0 });
    K.ellipse(g, gx - ir * .35, gy - ir * .38, ir * .2, ir * .2, { fill: '#ffffff', lw: 0 });
    K.ellipse(g, gx + ir * .3, gy + ir * .3, ir * .09, ir * .09, { fill: 'rgba(255,255,255,.7)', lw: 0 });
    // upper lid skin (closing)
    const lidY = ey - up + (up + lo) * clamp(1 - open, 0, 1) * 1.02;
    g.fillStyle = K.cmix(D.skin, D.skinSh, .3); g.fillRect(ex - a - 10, ey - up - 40, a * 2 + 20, lidY - (ey - up - 40));
    // lid shadow cast on the eyeball
    const sh = g.createLinearGradient(0, lidY, 0, lidY + 26); sh.addColorStop(0, 'rgba(60,25,15,.35)'); sh.addColorStop(1, 'rgba(60,25,15,0)');
    g.fillStyle = sh; g.fillRect(ex - a - 10, lidY, a * 2 + 20, 30);
    g.restore();
    // lid line (thick ink), lashes, crease, lower lid
    const lidPts = [[ex - side * a - side * 2, ey + 4], [lerp(ex - side * a, ex, .5), lidY - 4 * Math.min(1, open)], [ex + side * a * .3, lidY - 2], [ex + side * a + side * 4, ey - 6 + (lidY - (ey - up)) * .25]];
    K.line(g, lidPts, lw * (D.female ? 1.55 : 1.15), INK);
    if (!e.small && D.female) for (let k = 0; k < 3; k++) { const p = lidPts[3]; K.line(g, [[p[0] - side * k * 12, p[1] + 2 + k * 2], [p[0] + side * (14 - k * 3), p[1] - 10 - k * 4]], lw * .7, INK, .9); }
    if (open > .2) K.line(g, [[ex - side * a * .8, ey - up - 16], [ex + side * a * .1, ey - up - 26 - (open > 1 ? 10 : 0)], [ex + side * a * .95, ey - up - 10]], lw * .55, INK, .45);
    K.line(g, [[ex - side * a * .85, ey + lo * .85], [ex + side * a * .2, ey + lo + 2], [ex + side * a * .95, ey + 2]], lw * .5, INK, .45);
    if (e.pale > .3 || e.lidLow < -.5) K.line(g, [[ex - side * a * .6, ey + lo + 16], [ex + side * a * .1, ey + lo + 24], [ex + side * a * .7, ey + lo + 14]], lw * .45, '#6a4a6a', .35);
  }
}

function brows(g, D, e, lw, fx) {
  for (const side of [-1, 1]) {
    const ex = side * 152 * (1 - .15 * e.yaw * side) + fx;
    const yi = -122 - e.browIn * 34 + (e.browIn < 0 ? -e.browIn * 10 : 0), yo = -128 - e.browOut * 22, ym = -146 - (e.browIn + e.browOut) * 14;
    const t = 15 * D.browW;
    const top = [[ex - side * 74, yi - t * .7], [ex - side * 10, ym - t], [ex + side * 80, yo - t * .2]];
    const bot = [[ex + side * 84, yo + 2], [ex - side * 6, ym + t * .5], [ex - side * 74, yi + t * .6]];
    K.shape(g, [...top, ...bot], { fill: D.brow, lw: lw * .5, tension: .45 });
    if (e.browIn > .4) K.line(g, [[ex - side * 60, yi - 28], [ex - side * 20, yi - 44]], lw * .4, INK, .35 * e.browIn);   // worry crease
  }
  if (e.browIn > .5) for (let i = 0; i < 2; i++) K.line(g, [[fx - 90, -230 - i * 30], [fx, -238 - i * 32], [fx + 90, -230 - i * 30]], lw * .4, INK, .22 * e.browIn);
}

function nose(g, D, e, lw, fx) {
  const nx = fx + e.yaw * 40, k = D.nose, kw = D.noseW;
  const side = e.light < 0 ? 1 : -1;
  soft(g, nx + side * 40, 60, 40, 120, D.skinSh, .3);
  K.line(g, [[nx + side * 30, -30], [nx + side * 36, 40 * k], [nx + side * 40, 115 * k]], lw * .55, INK, .45);
  // tip + nostrils
  K.line(g, [[nx - 52 * kw, 140 * k], [nx - 40 * kw, 168 * k], [nx - 12, 176 * k], [nx, 170 * k], [nx + 12, 176 * k], [nx + 40 * kw, 168 * k], [nx + 52 * kw, 140 * k]], lw * .7, INK, .85);
  K.ellipse(g, nx - 26 * kw, 165 * k, 11, 6, { fill: '#6a3326', lw: 0 }, .3);
  K.ellipse(g, nx + 26 * kw, 165 * k, 11, 6, { fill: '#6a3326', lw: 0 }, -.3);
  soft(g, nx, 150 * k, 50, 30, '#fff2e0', .25);
}

function mouth(g, D, e, lw, fx) {
  const mx = fx + e.yaw * 30, my = 272;
  const w = 98 * (1 + e.wide * .25) * (D.female ? .88 : 1);
  const op = clamp(e.open + e.chatter, 0, 1);
  const curve = e.wide * 18;        // corners up (+) / down (-)
  // philtrum
  K.line(g, [[mx - 12, 200], [mx - 14, my - 22]], lw * .4, INK, .3);
  K.line(g, [[mx + 12, 200], [mx + 14, my - 22]], lw * .4, INK, .3);
  if (op < .04) {
    K.shape(g, [[mx - w * .85, my + 4 - curve], [mx, my + 6], [mx + w * .85, my + 4 - curve], [mx + w * .4, my + 42], [mx - w * .4, my + 42]], { fill: K.cmix(D.lip, D.skin, .35), lw: 0, tension: .5 });
    K.line(g, [[mx - w, my - curve], [mx - w * .4, my - 8], [mx, my - 2], [mx + w * .4, my - 8], [mx + w, my - curve]], lw * .9, INK);
    K.line(g, [[mx - w * .35, my + 50], [mx + w * .35, my + 50]], lw * .45, INK, .35);
    return;
  }
  const h = 30 + op * 120;
  const top = [[mx - w, my - curve], [mx - w * .45, my - 14 - op * 6], [mx, my - 8 - op * 6], [mx + w * .45, my - 14 - op * 6], [mx + w, my - curve]];
  const bot = [[mx + w * .95, my + 6 - curve], [mx + w * .5, my + h * .85], [mx, my + h], [mx - w * .5, my + h * .85], [mx - w * .95, my + 6 - curve]];
  K.shape(g, [...top, ...bot], { fill: '#3a1410', lw: lw * .9, tension: .4, inner: g2 => {
    // upper teeth, lower teeth (chatter shows both), tongue
    g2.fillStyle = '#f1e9dc'; g2.fillRect(mx - w, my - 40, w * 2, 26 + e.teeth * 20 + (e.chatter > 0 ? 8 : 0));
    g2.strokeStyle = K.rgba(INK, .25); g2.lineWidth = 2.5; for (let i = -3; i <= 3; i++) { g2.beginPath(); g2.moveTo(mx + i * 26, my - 14); g2.lineTo(mx + i * 26, my + 4 + e.teeth * 20); g2.stroke(); }
    if (e.chatter > 0 || e.teeth > .5) { g2.fillStyle = '#e7ddcd'; g2.fillRect(mx - w, my + h - 30, w * 2, 40); }
    else K.ellipse(g2, mx, my + h + 10, w * .6, 40, { fill: '#a54a45', lw: 0 });
  } });
  // lip volume
  K.shape(g, [...bot.map(([x, y]) => [x, y + 2]), ...bot.slice().reverse().map(([x, y]) => [x, y + 26 - Math.abs(x - mx) / w * 18])], { fill: K.cmix(D.lip, D.skin, .25), lw: lw * .5, tension: .4 });
}

function ears(g, D, e, lw) {
  if (D.hairStyle === 'bob' || D.hairStyle === 'gable' || ['coif', 'hood', 'physcap', 'gable'].includes(D.hat)) return;
  for (const side of [-1, 1]) {
    const x = side * 352 + e.yaw * 60;
    K.shape(g, [[x, -70], [x + side * 46, -90], [x + side * 58, -20], [x + side * 40, 80], [x + side * 8, 125], [x - side * 4, 60]], { fill: D.skin, lw, tension: .5,
      inner: g2 => K.line(g2, [[x + side * 30, -50], [x + side * 40, 10], [x + side * 22, 70]], lw * .5, INK, .5) });
  }
}

// ---------------------------------------------------------------- hair / headwear
function backHair(g, D, e, lw) {
  if (D.hairStyle === 'bob') {
    const P = [[-420, -120], [-440, -380], [-300, -585], [0, -640], [300, -585], [440, -380], [420, -120], [432, 120], [410, 300], [330, 330], [300, 180], [-300, 180], [-330, 330], [-410, 300], [-432, 120]];
    K.shape(g, P, { fill: K.shade(D.hair, -.15), lw, tension: .45 });
  } else if (D.hairStyle === 'gable') {
    // English gable hood: black velvet hood falling behind the head and down the back
    K.shape(g, [[-470, 120], [-480, -330], [-300, -640], [0, -760], [300, -640], [480, -330], [470, 120], [520, 620], [-520, 620]], { fill: '#1e1a22', lw, tension: .3,
      inner: g2 => { g2.strokeStyle = K.rgba('#5a5068', .5); g2.lineWidth = 4; for (const x of [-380, -260, 260, 380]) { g2.beginPath(); g2.moveTo(x, -200); g2.lineTo(x * 1.15, 620); g2.stroke(); } } });
  }
}
function frontHair(g, D, e, lw) {
  const fx = e.yaw * 60;
  if (D.hairStyle === 'bob') {
    // Tudor chin-length bob with a straight fringe (the 1520s cut): one continuous mass framing the face
    const H = [[-425, 285], [-448, 40], [-432, -300], [-330, -525], [-120, -608], [120, -608], [330, -525], [432, -300], [448, 40], [425, 285],
      [392, 305], [352, 240], [338, -10], [330, -225], [295, -292], [150, -305], [0, -292], [-150, -306], [-295, -292], [-330, -225], [-338, -10], [-352, 240], [-392, 305]];
    K.shape(g, H.map(([x, y]) => [x + fx * .4, y]), { fill: D.hair, lw, tension: .38, inner: g2 => { strands(g2, -440, 440, -610, -290, D); strands(g2, -450, -330, -300, 300, D, true); strands(g2, 330, 450, -300, 300, D, true); soft(g2, -380, 100, 90, 260, '#2a1408', .35); soft(g2, 380, 100, 90, 260, '#2a1408', .45); } });
  } else if (D.hairStyle === 'bald') {
    for (const sd of [-1, 1]) K.shape(g, [[sd * 300, -260], [sd * 350, -230], [sd * 365, 40], [sd * 335, 90], [sd * 330, -120]].map(([x, y]) => [x + fx * .3, y]), { fill: D.hair, lw: lw * .8, tension: .45 });
  } else if (D.hairStyle === 'crop' || D.hairStyle === 'short') {
    K.shape(g, [[-360, -170], [-375, -400], [-230, -560], [20, -585], [250, -545], [375, -400], [362, -170], [330, -300], [180, -400], [0, -415], [-160, -395], [-320, -300]], { fill: D.hair, lw, tension: .45, inner: g2 => strands(g2, -380, 380, -600, -280, D) });
  } else if (D.hairStyle === 'gable') {
    // auburn hair, centre-parted, framing the forehead under the gable
    for (const side of [-1, 1]) K.shape(g, [[side * 6, -430], [side * 200, -420], [side * 330, -310], [side * 360, -150], [side * 330, -170], [side * 220, -330], [side * 6, -360]], { fill: D.hair, lw: lw * .8, tension: .4, inner: g2 => strands(g2, side > 0 ? 0 : -360, side > 0 ? 360 : 0, -440, -150, D) });
    // white linen undercap band + the gable (pointed) frame with gold billiment
    const gab = [[-380, 160], [-395, -260], [0, -600], [395, -260], [380, 160], [330, 170], [340, -230], [0, -510], [-340, -230], [-330, 170]];
    K.shape(g, gab, { fill: '#efe6d2', lw, smooth: false });
    const gab2 = [[-430, 260], [-445, -290], [0, -680], [445, -290], [430, 260], [385, 250], [395, -262], [0, -605], [-395, -262], [-385, 250]];
    K.shape(g, gab2, { fill: '#c99a3e', lw, smooth: false, inner: g2 => { g2.fillStyle = '#7e2a1d'; for (let i = 0; i < 14; i++) { const u = i / 13; const p = u < .5 ? [lerp(-420, 0, u * 2), lerp(-275, -640, u * 2)] : [lerp(0, 420, u * 2 - 1), lerp(-640, -275, u * 2 - 1)]; K.ellipse(g2, p[0], p[1], 9, 9, { fill: '#f3ead6', lw: 0 }); } } });
  }
}
function strands(g, x0, x1, y0, y1, D, vertical) {
  if (STRANDS_OFF) return;
  g.save();
  g.strokeStyle = K.rgba(INK, .32); g.lineWidth = 3.2;
  for (let i = 0; i < 16; i++) { const x = lerp(x0, x1, (i + .5) / 16); g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + (vertical ? 8 : 30) * Math.sin(i), (y0 + y1) / 2, x + (vertical ? -6 : 10), y1); g.stroke(); }
  g.strokeStyle = K.rgba(D.hairHi, .7); g.lineWidth = 5;
  for (let i = 0; i < 7; i++) { const x = lerp(x0, x1, hash(i * 3.1 + x0)); g.beginPath(); g.moveTo(x, lerp(y0, y1, .15)); g.quadraticCurveTo(x + 16, lerp(y0, y1, .45), x + 4, lerp(y0, y1, .7)); g.stroke(); }
  g.restore();
}

function neckAndCollar(g, D, e, lw) {
  if (D.collar === 'brit' || D.collar === 'germ') return require('./ww1').collar(g, D, e, lw);
  K.shape(g, [[-150, 280], [150, 280], [175, 660], [-175, 660]], { fill: K.cmix(D.skin, D.skinSh, .35), lw, smooth: false, inner: g2 => soft(g2, 0, 470, 230, 150, '#7a3a28', .4) });
  if (D.collar === 'tudor') {
    // linen shirt with a small gathered frill, doublet below
    K.shape(g, [[-800, 2100], [-760, 1150], [-700, 800], [-520, 700], [-180, 600], [180, 600], [520, 700], [700, 800], [760, 1150], [800, 2100]], { fill: D.doublet, lw, tension: .35, inner: g2 => { soft(g2, 0, 700, 300, 120, '#1a0a05', .35); g2.strokeStyle = K.rgba('#e2b34a', .8); g2.lineWidth = 6; for (const x of [-520, 520]) { g2.beginPath(); g2.moveTo(x, 710); g2.lineTo(x * 1.3, 2100); g2.stroke(); } for (let k = 0; k < 6; k++) K.ellipse(g2, 0, 820 + k * 150, 16, 16, { fill: '#c99a3e', lw: 4 }); } });
    K.shape(g, [[-260, 700], [-210, 560], [0, 600], [210, 560], [260, 700], [0, 760]], { fill: D.shirt, lw, tension: .3, inner: g2 => { g2.strokeStyle = K.rgba(INK, .3); g2.lineWidth = 3; for (let i = -6; i <= 6; i++) { g2.beginPath(); g2.moveTo(i * 36, 580); g2.lineTo(i * 40, 720); g2.stroke(); } } });
    for (let i = -6; i <= 6; i++) K.ellipse(g, i * 38, 568 + Math.abs(i) * 4, 22, 14, { fill: D.shirt, lw: lw * .6 });
  } else if (D.collar === 'gown') {
    K.shape(g, [[-820, 2100], [-780, 1150], [-700, 820], [-500, 720], [-230, 650], [230, 650], [500, 720], [700, 820], [780, 1150], [820, 2100]], { fill: D.doublet, lw, tension: .35 });
    K.shape(g, [[-330, 700], [330, 700], [300, 1100], [-300, 1100]], { fill: D.shirt, lw, tension: .2 });
    K.line(g, [[-330, 700], [330, 700]], lw * 3, '#c99a3e', 1, false);
  } else if (D.collar === 'tee') {
    K.shape(g, [[-820, 2100], [-780, 1150], [-700, 810], [-500, 700], [-200, 610], [200, 610], [500, 700], [700, 810], [780, 1150], [820, 2100]], { fill: D.shirt, lw, tension: .35, inner: g2 => soft(g2, 0, 700, 300, 120, '#1a1a20', .3) });
    K.line(g, [[-200, 615], [0, 700], [200, 615]], lw * 1.2, K.shade(D.shirt, -.3));
  }
}


// ---------------------------------------------------------------- beards and Tudor hats (front / 3-4 view)
function beard(g, D, e, lw, fx) {
  const full = D.beardStyle !== 'short';
  const jaw = full ? [[-330, 40], [-320, 200], [-250, 360], [-120, 500], [0, 560], [120, 500], [250, 360], [320, 200], [330, 40], [300, 150], [220, 280], [140, 320], [80, 300], [0, 330], [-80, 300], [-140, 320], [-220, 280], [-300, 150]]
    : [[-300, 200], [-220, 380], [-100, 480], [0, 510], [100, 480], [220, 380], [300, 200], [220, 300], [80, 330], [0, 340], [-80, 330], [-220, 300]];
  K.shape(g, jaw.map(([x, y]) => [x * (1 - .15 * e.yaw * Math.sign(x)) + fx * .8, y]), { fill: D.beard, lw, tension: .45, inner: g2 => strands(g2, -300, 300, 250, 540, { hairHi: K.shade(D.beard, .3) }, true) });
  // moustache
  K.shape(g, [[fx - 120, 248], [fx - 40, 222], [fx, 232], [fx + 40, 222], [fx + 120, 248], [fx + 60, 262], [fx, 250], [fx - 60, 262]], { fill: D.beard, lw: lw * .7, tension: .45 });
}
function hatBack(g, D, e, lw) {
  if (require('./ww1').isWW1(D.hat)) return require('./ww1').hatBack(g, D, e, lw);
  const fx = e.yaw * 50;
  if (D.hat === 'hood' || D.hat === 'coif') K.shape(g, [[-440, 420], [-470, -200], [-300, -600], [0, -680], [300, -600], [470, -200], [440, 420]].map(([x, y]) => [x + fx * .2, y]), { fill: D.hat === 'hood' ? D.hatCol : '#e9e0cc', lw, tension: .4 });
  if (D.hat === 'physcap') K.shape(g, [[-400, 300], [-420, -250], [-260, -580], [0, -640], [260, -580], [420, -250], [400, 300]].map(([x, y]) => [x + fx * .2, y]), { fill: '#1d1a20', lw, tension: .4 });
}
function hatFront(g, D, e, lw) {
  if (require('./ww1').isWW1(D.hat)) return require('./ww1').hatFront(g, D, e, lw);
  const fx = e.yaw * 70, h = D.hat;
  if (h === 'flatcap') {
    g.save(); g.translate(fx * .6, 0); g.rotate(-.06 + e.yaw * .1);
    K.shape(g, [[-470, -330], [-520, -430], [-330, -600], [60, -650], [420, -590], [540, -450], [480, -330], [0, -380]], { fill: D.hatCol || '#1e1b22', lw, tension: .5,
      inner: g2 => { soft(g2, -150, -520, 260, 80, '#ffffff', .12); g2.strokeStyle = K.rgba('#ffffff', .18); g2.lineWidth = lw * .6; g2.beginPath(); g2.moveTo(-460, -350); g2.quadraticCurveTo(0, -410, 470, -350); g2.stroke(); } });
    if (D.feather) K.shape(g, [[230, -560], [520, -820], [760, -880], [660, -740], [330, -540]], { fill: D.feather, lw: lw * .8, tension: .6 });
    if (D.jewel) K.ellipse(g, 260, -540, 34, 34, { fill: D.jewel, lw: lw * .7 });
    g.restore();
  } else if (h === 'coif' || h === 'hood') {
    const col = h === 'coif' ? '#efe6d2' : D.hatCol;
    K.shape(g, [[-400, 320], [-420, -230], [-250, -520], [fx * .4, -585], [250, -520], [420, -230], [400, 320], [330, 330], [345, -170], [220, -380], [fx * .4, -420], [-220, -380], [-345, -170], [-330, 330]].map(([x, y]) => [x + fx * .3, y]), { fill: col, lw, tension: .4,
      inner: g2 => { g2.strokeStyle = K.rgba(INK, .25); g2.lineWidth = lw * .5; for (let i = -3; i <= 3; i++) { g2.beginPath(); g2.moveTo(i * 90, -560); g2.lineTo(i * 140, -300); g2.stroke(); } } });
    if (h === 'coif') { K.line(g, [[-330, 300], [-150, 470], [0, 520]], lw * .8, '#d8ccb4', 1); K.line(g, [[330, 300], [150, 470], [0, 520]], lw * .8, '#d8ccb4', 1); }
  } else if (h === 'physcap') {
    K.shape(g, [[-390, 260], [-410, -230], [-250, -540], [fx * .4, -600], [250, -540], [410, -230], [390, 260], [330, 250], [345, -170], [220, -400], [fx * .4, -440], [-220, -400], [-345, -170], [-330, 250]].map(([x, y]) => [x + fx * .3, y]), { fill: '#1d1a20', lw, tension: .4 });
    K.shape(g, [[-360, -470], [-340, -700], [fx * .4, -770], [340, -700], [360, -470], [fx * .4, -520]].map(([x, y]) => [x + fx * .3, y]), { fill: '#25212a', lw, tension: .45 });
  } else if (h === 'straw') {
    K.shape(g, [[-620, -330], [620, -330], [380, -420], [300, -620], [-300, -620], [-380, -420]].map(([x, y]) => [x + fx * .5, y]), { fill: '#cfae63', lw, tension: .4 });
    K.line(g, [[-360, -430 ], [360, -430]].map(([x, y]) => [x + fx * .5, y]), lw * 1.8, '#8a5a2b', 1, false);
  }
}

// ---------------------------------------------------------------- sweat, tears, skull
// d: {x, y, r, trail (length above the drop), a}
function drop(g, d, lw) {
  const r = d.r || 22, a = d.a ?? 1;
  g.save(); g.globalAlpha *= a;
  if (d.trail > 0) { const gr = g.createLinearGradient(0, d.y - d.trail, 0, d.y); gr.addColorStop(0, 'rgba(255,250,240,0)'); gr.addColorStop(1, 'rgba(255,250,240,.38)'); g.fillStyle = gr; g.fillRect(d.x - r * .32, d.y - d.trail, r * .64, d.trail); }
  const P = [[d.x, d.y - r * 2.3], [d.x + r * .55, d.y - r * .9], [d.x + r, d.y + r * .1], [d.x + r * .7, d.y + r * .85], [d.x, d.y + r * 1.08], [d.x - r * .7, d.y + r * .85], [d.x - r, d.y + r * .1], [d.x - r * .55, d.y - r * .9]];
  K.ellipse(g, d.x + r * .25, d.y + r * .95, r * .8, r * .25, { fill: 'rgba(80,30,15,.18)', lw: 0 });
  K.shape(g, P, { fill: 'rgba(226,240,246,.72)', lw: lw * .45, ink: 'rgba(60,70,80,.75)', tension: .5, inner: g2 => { const gr = g2.createLinearGradient(d.x - r, 0, d.x + r, 0); gr.addColorStop(0, 'rgba(120,150,170,.35)'); gr.addColorStop(1, 'rgba(255,255,255,.1)'); g2.fillStyle = gr; g2.fillRect(d.x - r, d.y - r * 3, r * 2, r * 4.5); } });
  K.ellipse(g, d.x - r * .38, d.y - r * .2, r * .2, r * .38, { fill: '#ffffff', lw: 0 }, .3);
  K.ellipse(g, d.x + r * .45, d.y + r * .5, r * .1, r * .1, { fill: 'rgba(255,255,255,.8)', lw: 0 });
  g.restore();
}
function tear(g, e, fx, lw) {
  for (const side of [-1, 1]) { const x = side * 150 + fx + side * 40, y = 0 + e.tear * 260; if (e.tear > .02) drop(g, { x, y, r: 15, trail: e.tear * 240 }, lw); }
}
function skull(g, D, e, lw) {
  // an anatomical skull in the studio's ink: cranium with temporal hollows, brow ridge, deep orbits, nasal aperture,
  // zygomatic arches, maxilla with individual teeth, a hinged mandible (e.jaw 0..1 opens it)
  const bone = '#efe3c8', boneSh = '#c4ad86', boneDk = '#8a7350', dark = '#160c0a';
  const jaw = e.jaw || 0;
  const S = [[0, -525], [245, -485], [352, -320], [372, -110], [352, 10], [332, 80], [300, 150], [262, 222], [182, 258], [0, 268], [-182, 258], [-262, 222], [-300, 150], [-332, 80], [-352, 10], [-372, -110], [-352, -320], [-245, -485]];
  K.shape(g, S, { fill: bone, lw, tension: .5, inner: g2 => {
    soft(g2, 230, -40, 260, 420, boneSh, .6); soft(g2, -130, -330, 230, 160, '#fffaf0', .5);
    for (const sd of [-1, 1]) { soft(g2, sd * 320, -150, 70, 170, boneDk, .45); soft(g2, sd * 230, 150, 90, 60, boneDk, .4); }   // temporal fossae, under the cheekbones
    g2.strokeStyle = K.rgba(INK, .35); g2.lineWidth = lw * .45;
    for (const sd of [-1, 1]) { g2.beginPath(); g2.moveTo(sd * 300, -330); g2.quadraticCurveTo(sd * 360, -120, sd * 300, 40); g2.stroke(); }  // temporal lines
    g2.beginPath(); g2.moveTo(-40, -520); g2.quadraticCurveTo(-60, -430, -30, -360); g2.stroke();                                          // coronal suture hint
  } });
  // mandible (hinged at the temporomandibular joint)
  g.save(); g.translate(0, 120); g.rotate(-jaw * .1); g.translate(0, jaw * 120 - 120);
  K.shape(g, [[-292, 140], [-262, 330], [-150, 470], [0, 505], [150, 470], [262, 330], [292, 140], [250, 150], [210, 300], [120, 360], [0, 372], [-120, 360], [-210, 300], [-250, 150]], { fill: bone, lw, tension: .45, inner: g2 => { soft(g2, 150, 400, 220, 120, boneSh, .6); soft(g2, -60, 470, 80, 30, '#fffaf0', .5); } });
  // lower teeth
  K.shape(g, [[-140, 268], [140, 268], [128, 318], [-128, 318]], { fill: '#f3ead6', lw: lw * .7, tension: .3, inner: g2 => { g2.strokeStyle = K.rgba(INK, .65); g2.lineWidth = lw * .45; for (let i = -5; i <= 5; i++) { g2.beginPath(); g2.moveTo(i * 24, 268); g2.lineTo(i * 23, 318); g2.stroke(); } } });
  g.restore();
  // mouth darkness between the jaws when open
  if (jaw > .05) K.ellipse(g, 0, 300 + jaw * 60, 150, 20 + jaw * 60, { fill: dark, lw: 0 });
  // upper teeth
  K.shape(g, [[-152, 232], [152, 232], [142, 296], [-142, 296]], { fill: '#f6eedd', lw: lw * .7, tension: .3, inner: g2 => { g2.strokeStyle = K.rgba(INK, .65); g2.lineWidth = lw * .45; for (let i = -5; i <= 5; i++) { g2.beginPath(); g2.moveTo(i * 26, 232); g2.lineTo(i * 25, 296); g2.stroke(); } soft(g2, 0, 290, 140, 14, boneDk, .5); } });
  // cheekbones / zygomatic arches
  for (const sd of [-1, 1]) K.shape(g, [[sd * 120, 70], [sd * 250, 50], [sd * 340, 0], [sd * 352, 50], [sd * 270, 110], [sd * 150, 130]], { fill: bone, lw: lw * .7, tension: .5, inner: g2 => soft(g2, sd * 250, 110, 90, 30, boneSh, .6) });
  // orbits: deep, shaded, with the brow ridge above
  for (const sd of [-1, 1]) {
    K.shape(g, [[sd * 52, -50], [sd * 92, -132], [sd * 230, -140], [sd * 290, -50], [sd * 252, 52], [sd * 140, 70], [sd * 70, 20]], { fill: dark, lw, tension: .5, inner: g2 => { const gr = g2.createRadialGradient(sd * 170, -30, 10, sd * 170, -30, 140); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#3a2418'); g2.fillStyle = gr; g2.fillRect(sd * 170 - 160, -180, 320, 280); } });
    K.line(g, [[sd * 60, -150], [sd * 170, -175], [sd * 300, -130]], lw * 1.1, INK, .7);
    if (e.ember !== false) { K.ellipse(g, sd * 170 + (e.gaze ? e.gaze[0] * 18 : 0), -30, 12, 12, { fill: 'rgba(255,190,120,.85)', lw: 0 }); K.glow(g, sd * 170, -30, 60, '#ff9a50', .5); }
  }
  // nasal aperture
  K.shape(g, [[0, 60], [48, 150], [34, 205], [0, 186], [-34, 205], [-48, 150]], { fill: dark, lw: lw * .8, tension: .4 });
  K.line(g, [[0, 70], [0, 180]], lw * .5, '#3a2418', .8);
  // hairline cracks
  K.line(g, [[95, -505], [62, -425], [102, -352], [72, -298], [90, -250]], lw * .5, INK, .55);
  K.line(g, [[-300, -330], [-252, -300], [-272, -250], [-240, -210]], lw * .5, INK, .5);
}
// burn-away reveal: the skull shows through a noisy, growing hole in the flesh with an ember edge.
// rv: {x, y, r, t}  (portrait units)
function revealPath(g, rv) {
  g.beginPath();
  const n = 72;
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU;
    const rr = rv.r * (1 + .28 * noise(Math.cos(a) * 2.3 + rv.t * 1.7 + 11) + .16 * noise(Math.sin(a) * 5.1 - rv.t * 2.3 + 3) + .06 * Math.sin(a * 9 + rv.t * 6));
    const x = rv.x + Math.cos(a) * rr, y = rv.y + Math.sin(a) * rr * 1.08;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
}
function reveal(g, D, e, lw, F) {
  const rv = e.reveal; if (!rv || rv.r <= 1) return;
  g.save();
  g.beginPath(); K.smooth(g, F, true, .5); g.clip();
  revealPath(g, rv); g.save(); g.clip();
  g.fillStyle = '#120806'; g.fillRect(-700, -800, 1400, 1600);
  skull(g, D, e, lw);
  // cold light inside the hole
  const gr = g.createRadialGradient(rv.x, rv.y, 0, rv.x, rv.y, rv.r * 1.3); gr.addColorStop(0, 'rgba(150,190,255,.0)'); gr.addColorStop(1, 'rgba(120,150,220,.28)'); g.fillStyle = gr; g.fillRect(-600, -700, 1200, 1400);
  g.restore();
  // charred, glowing edge
  revealPath(g, rv); g.lineWidth = lw * 5; g.strokeStyle = 'rgba(40,12,4,.75)'; g.stroke();
  revealPath(g, rv); g.lineWidth = lw * 2.2; g.strokeStyle = 'rgba(255,140,50,.9)'; g.stroke();
  revealPath(g, { ...rv, r: rv.r * 1.04 }); g.lineWidth = lw * 1.0; g.strokeStyle = 'rgba(255,230,160,.8)'; g.stroke();
  g.restore();
}


// ---------------------------------------------------------------- close-up hand
// wrist at (0,0), fingers toward +y. o: {curl:[thumb,index,middle,ring,little] 0..1, spread, skin, skinSh, cuff, cuffCol, lw, pale, wet}
function handCU(g, x, y, s, rot, o = {}) {
  const skin = K.cmix(o.skin || '#e9bb93', '#b7c3cf', (o.pale || 0) * .45), sh = o.skinSh || '#c78b68';
  const curl = o.curl || [.15, .1, .12, .18, .25], spread = o.spread ?? .1;
  const lw = (o.lw ?? 6) / s;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); if (o.mirror) g.scale(-1, 1); if (o.sx) g.scale(o.sx, 1);
  // back-of-hand view. Curl foreshortens a finger toward the viewer (it gets shorter, knuckles show)
  const F = [[-45, 104, 31], [-14, 116, 32], [17, 108, 30], [45, 86, 26]];
  const drawFinger = (bx, by, L, wd, c, ang, thumb) => {
    const vis = L * (1 - .6 * clamp(c, 0, 1));
    const pts = [[bx, by]]; let a = ang;
    const segs = [.46, .31, .23];
    let px = bx, py = by;
    for (let k = 0; k < 3; k++) { a -= (thumb ? c * .45 : 0); px += Math.sin(-a) * vis * segs[k]; py += Math.cos(a) * vis * segs[k]; pts.push([px, py]); }
    const R = [wd * .5, wd * .48, wd * .45, wd * .42];
    K.shape(g, K.tubePts(pts, R), { fill: skin, lw, tension: .35, inner: g2 => {
      for (let k = 1; k < 3; k++) K.line(g2, [[pts[k][0] - wd * .3, pts[k][1] - 2], [pts[k][0] + wd * .3, pts[k][1] + 1]], lw * .4, INK, .3 + c * .3);
      soft(g2, pts[0][0] + wd * .3, (pts[0][1] + pts[3][1]) / 2, wd * .4, vis * .5, sh, .3);
    } });
    const n = pts[3], m = pts[2]; const na = Math.atan2(n[1] - m[1], n[0] - m[0]);
    if (c < .75) K.ellipse(g, n[0] - Math.cos(na) * wd * .28, n[1] - Math.sin(na) * wd * .28, wd * .27, wd * .22, { fill: K.cmix(skin, '#fff6ea', .45), lw: lw * .4 }, na + Math.PI / 2);
    if (c > .45) K.ellipse(g, pts[1][0], pts[1][1], wd * .32, wd * .18, { fill: null, lw: lw * .35, ink: K.rgba(INK, .4) });
  };
  F.forEach(([bx, L, wd], i) => drawFinger(bx * (1 + spread * .6), 118, L, wd, curl[i + 1], (i - 1.5) * spread * .28));
  // thumb: from behind the side of the palm, angled out and down
  drawFinger(-56, 44, 96, 34, curl[0], .62 + spread * .5, true);
  // palm (back of the hand) with knuckles and tendons
  K.shape(g, [[-60, -6], [60, -6], [68, 50], [64, 124], [30, 132], [-30, 132], [-64, 124], [-70, 50]], { fill: skin, lw, tension: .4, inner: g2 => {
    soft(g2, 45, 60, 70, 90, sh, .4);
    for (let k = 0; k < 4; k++) { const kx = F[k][0] * (1 + spread * .6); K.ellipse(g2, kx, 118, 11, 6, { fill: K.rgba('#fff1de', .35), lw: 0 }); K.line(g2, [[kx * .5, 20], [kx * .9, 105]], lw * .35, INK, .18); }
  } });
  // cuff
  if (o.cuff !== false) K.shape(g, [[-80, -150], [80, -150], [76, 0], [-76, 0]], { fill: o.cuffCol || '#f1e8d6', lw, smooth: false, inner: g2 => { if (o.plainCuff) { soft(g2, 40, -70, 60, 80, '#1a0a05', .25); return; } g2.strokeStyle = K.rgba(INK, .3); g2.lineWidth = 3; for (let i = -3; i <= 3; i++) { g2.beginPath(); g2.moveTo(i * 22, -150); g2.lineTo(i * 22, 0); g2.stroke(); } } });
  if (o.sleeve) K.shape(g, [[-110, -500], [110, -500], [92, -130], [-92, -130]], { fill: o.sleeve, lw, smooth: false, inner: g2 => soft(g2, 60, -300, 80, 200, '#1a0a05', .35) });
  if (o.wet) for (let i = 0; i < 5; i++) drop(g, { x: -40 + i * 22, y: 30 + (i % 2) * 40, r: 8, trail: 0, a: o.wet }, lw);
  g.restore();
}

module.exports = { portrait, ID, drop, skull, P: P, handCU, soft };
