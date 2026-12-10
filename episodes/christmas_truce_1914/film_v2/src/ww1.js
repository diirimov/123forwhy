// ww1: 1914 uniforms for the portrait / head / body renderers (THE CHRISTMAS TRUCE).
// British: khaki soft winter trench cap with a leather peak (the 1914 "Gor' blimey"), the knitted cap comforter,
//          khaki greatcoat (single-breasted, brass buttons, turn-down collar), puttees and brown ankle boots.
// German:  the round Feldmütze (no peak, red band, two cockades), the cloth-covered Pickelhaube (Überzug with the
//          red regimental number), field-grey double-breasted greatcoat with a dark collar, tall black marching boots.
// Portrait units: head height 1000 (-505 crown .. 515 chin), face half-width ~345.
'use strict';
const K = require('./ink');
const { INK } = K;
const C = require('./core');
const { lerp, clamp } = C;

const COL = {
  khaki: '#7a6845', khakiD: '#5c4d31', khakiL: '#93805a', peak: '#3a2818', brass: '#d6ae4e', web: '#9a8a62',
  fgrau: '#6d7363', fgrauD: '#4f5547', fgrauL: '#858b7a', collarG: '#3f4b3e', red: '#a8322c', cover: '#8f8a70', leather: '#1e1a16',
  boot: '#1a1512', bootB: '#3e2a1a', wool: '#6a5a3e',
};
const WW1_HATS = ['bcap', 'feld', 'pickel', 'wool'];
const isWW1 = h => WW1_HATS.includes(h);

// ---------------------------------------------------------------- front / 3-4 view (portrait space)
function hatBack(g, D, e, lw) {
  // nothing hangs behind these caps
}
function hatFront(g, D, e, lw) {
  const fx = e.yaw * 70, h = D.hat;
  const sh = (P, k = .3) => P.map(([x, y]) => [x * (1 - .12 * e.yaw * Math.sign(x)) + fx * k, y]);
  if (h === 'bcap') {
    // soft khaki crown, slightly floppy, worn a little to one side
    g.save(); g.rotate((D.capTilt ?? -.05) + e.yaw * .05);
    K.shape(g, sh([[-395, -300], [-440, -470], [-330, -630], [-60, -690], [260, -665], [430, -520], [405, -300], [0, -330]]), { fill: D.hatCol || COL.khaki, lw, tension: .45,
      inner: g2 => { soft(g2, -120 + fx, -600, 260, 70, '#fff3dc', .16); soft(g2, 300 + fx, -420, 140, 150, '#2a1a0c', .25);
        g2.strokeStyle = K.rgba(INK, .3); g2.lineWidth = lw * .5; g2.beginPath(); g2.moveTo(-380 + fx * .3, -410); g2.quadraticCurveTo(fx * .3, -445, 400 + fx * .3, -410); g2.stroke();
        g2.beginPath(); g2.moveTo(-200 + fx * .3, -640); g2.quadraticCurveTo(-120 + fx * .3, -520, -170 + fx * .3, -430); g2.stroke(); } });
    // leather peak
    K.shape(g, sh([[-345, -318], [355, -318], [320, -262], [fx * .2, -236], [-320, -262]], .5), { fill: COL.peak, lw, tension: .4, inner: g2 => soft(g2, fx * .5 - 80, -300, 200, 20, '#ffffff', .18) });
    // brass cap badge
    K.ellipse(g, fx * .4, -400, 34, 40, { fill: COL.brass, lw: lw * .7, inner: g2 => soft(g2, fx * .4 - 10, -412, 16, 16, '#fff8d0', .6) });
    g.restore();
  } else if (h === 'wool') {
    K.shape(g, sh([[-390, -260], [-420, -450], [-280, -640], [0, -690], [280, -640], [420, -450], [390, -260], [0, -290]]), { fill: D.hatCol || COL.wool, lw, tension: .45,
      inner: g2 => { g2.strokeStyle = K.rgba(INK, .22); g2.lineWidth = lw * .5; for (let i = -6; i <= 6; i++) { g2.beginPath(); g2.moveTo(i * 60 + fx * .3, -660); g2.lineTo(i * 66 + fx * .3, -280); g2.stroke(); } soft(g2, 280 + fx, -420, 140, 160, '#2a1a0c', .25); } });
    K.shape(g, sh([[-400, -250], [400, -250], [410, -350], [-410, -350]]), { fill: K.shade(D.hatCol || COL.wool, -.12), lw, tension: .3 });
  } else if (h === 'feld') {
    // the round field cap: field-grey crown, red band, two cockades
    K.shape(g, sh([[-372, -300], [-400, -460], [-300, -615], [0, -655], [300, -615], [400, -460], [372, -300], [0, -318]]), { fill: COL.fgrau, lw, tension: .45,
      inner: g2 => { soft(g2, -120 + fx, -590, 240, 70, '#fff3dc', .14); soft(g2, 300 + fx, -440, 140, 150, '#1a1a10', .25); } });
    K.shape(g, sh([[-378, -296], [378, -296], [386, -392], [-386, -392]]), { fill: COL.red, lw, tension: .25, inner: g2 => soft(g2, fx, -330, 380, 20, '#000000', .15) });
    for (const [y, r, rings] of [[-345, 30, ['#f2ecdc', '#1a1512', '#f2ecdc', '#a8322c']], [-490, 25, ['#1a1512', '#f2ecdc', '#a8322c']]]) {
      rings.forEach((c, i) => K.ellipse(g, fx * .4, y, r * (1 - i / rings.length), r * (1 - i / rings.length), { fill: c, lw: i ? 0 : lw * .55 }));
    }
  } else if (h === 'pickel') {
    // cloth cover over the leather helmet: rounded dome, black leather front peak, the covered spike, red number
    K.shape(g, sh([[-385, -270], [-405, -470], [-280, -650], [0, -705], [280, -650], [405, -470], [385, -270], [0, -300]]), { fill: COL.cover, lw, tension: .45,
      inner: g2 => { soft(g2, -120 + fx, -610, 240, 80, '#fff3dc', .18); soft(g2, 300 + fx, -440, 150, 170, '#1a1a10', .28);
        g2.strokeStyle = K.rgba(INK, .25); g2.lineWidth = lw * .5; g2.beginPath(); g2.moveTo(fx * .3, -700); g2.lineTo(fx * .3, -300); g2.stroke(); } });
    K.shape(g, sh([[-360, -280], [365, -280], [320, -205], [fx * .2, -180], [-320, -205]], .5), { fill: COL.leather, lw, tension: .4, inner: g2 => soft(g2, fx * .5 - 80, -262, 200, 18, '#ffffff', .2) });
    K.shape(g, sh([[-48, -690], [48, -690], [30, -790], [fx * .05, -850], [-30, -790]], .35), { fill: COL.cover, lw: lw * .9, tension: .3 });
    g.save(); g.fillStyle = COL.red; g.font = '700 120px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(D.regt || '133', fx * .35, -450); g.restore();
  }
}
// ---------------------------------------------------------------- profile (portrait space, facing +x)
function hatProfile(g, D, lw) {
  const h = D.hat;
  if (h === 'bcap' || h === 'wool' || h === 'feld') {
    const col = h === 'bcap' ? (D.hatCol || COL.khaki) : h === 'wool' ? (D.hatCol || COL.wool) : COL.fgrau;
    K.shape(g, [[-350, -250], [-385, -430], [-280, -610], [-20, -670], [240, -620], [350, -470], [330, -300], [0, -300]], { fill: col, lw, tension: .45, inner: g2 => soft(g2, -240, -430, 130, 160, '#1a1a10', .25) });
    if (h === 'feld') K.shape(g, [[-352, -250], [338, -292], [346, -380], [-360, -350]], { fill: COL.red, lw, tension: .2 });
    if (h === 'feld') K.ellipse(g, 270, -330, 22, 26, { fill: '#f2ecdc', lw: lw * .5 });
    if (h === 'bcap') { K.shape(g, [[250, -300], [500, -240], [470, -210], [240, -250]], { fill: COL.peak, lw, tension: .3 }); K.ellipse(g, 280, -400, 26, 32, { fill: COL.brass, lw: lw * .6 }); }
  } else if (h === 'pickel') {
    K.shape(g, [[-360, -230], [-400, -440], [-280, -640], [-20, -700], [250, -640], [360, -480], [340, -280], [0, -270]], { fill: COL.cover, lw, tension: .45, inner: g2 => soft(g2, -240, -430, 130, 160, '#1a1a10', .28) });
    K.shape(g, [[-370, -240], [-470, -200], [-420, -180], [-340, -220]], { fill: COL.leather, lw, tension: .3 });
    K.shape(g, [[260, -280], [520, -230], [480, -200], [250, -240]], { fill: COL.leather, lw, tension: .3 });
    K.shape(g, [[-40, -695], [50, -690], [20, -800], [0, -850], [-20, -800]], { fill: COL.cover, lw: lw * .9, tension: .3 });
  }
}
// ---------------------------------------------------------------- back of the head
function hatBackView(g, D, lw) {
  const h = D.hat;
  const col = h === 'bcap' ? (D.hatCol || COL.khaki) : h === 'wool' ? (D.hatCol || COL.wool) : h === 'feld' ? COL.fgrau : COL.cover;
  K.shape(g, [[-400, -250], [-430, -450], [-300, -630], [0, -680], [300, -630], [430, -450], [400, -250], [0, -235]], { fill: col, lw, tension: .45, inner: g2 => soft(g2, 280, -430, 150, 170, '#1a1a10', .25) });
  if (h === 'feld') K.shape(g, [[-402, -246], [402, -246], [412, -345], [-412, -345]], { fill: COL.red, lw, tension: .2 });
  if (h === 'pickel') { K.shape(g, [[-48, -670], [48, -670], [30, -780], [0, -840], [-30, -780]], { fill: COL.cover, lw: lw * .9, tension: .3 }); K.shape(g, [[-380, -250], [380, -250], [330, -200], [-330, -200]], { fill: COL.leather, lw, tension: .3 }); }
}
function hatSil(g, D, col) {
  if (!isWW1(D.hat)) return;
  K.shape(g, [[-420, -250], [-440, -460], [-300, -650], [0, -700], [300, -650], [440, -460], [420, -250]], { fill: col, lw: 0 });
  if (D.hat === 'pickel') K.shape(g, [[-48, -690], [48, -690], [0, -850]], { fill: col, lw: 0, smooth: false });
}

// ---------------------------------------------------------------- bust collars for close-ups (portrait space)
// D.collar: 'brit' | 'germ'; D.scarf: knitted scarf colour (or null); D.coatOpen
function collar(g, D, e, lw) {
  const brit = D.collar === 'brit';
  const coat = brit ? COL.khaki : COL.fgrau, coatD = brit ? COL.khakiD : COL.fgrauD;
  const fx = e.yaw * 40;
  K.shape(g, [[-150, 280], [150, 280], [175, 660], [-175, 660]], { fill: K.cmix(D.skin, D.skinSh, .35), lw, smooth: false, inner: g2 => soft(g2, 0, 470, 230, 150, '#7a3a28', .4) });
  // tunic collar (stand collar) peeking, then the greatcoat
  K.shape(g, [[-210, 610], [-190, 520], [0, 560], [190, 520], [210, 610], [0, 650]], { fill: brit ? COL.khakiL : COL.collarG, lw, tension: .3 });
  K.shape(g, [[-860, 2100], [-820, 1150], [-740, 820], [-560, 700], [-250, 620], [250, 620], [560, 700], [740, 820], [820, 1150], [860, 2100]].map(([x, y]) => [x + fx * (y < 900 ? .4 : .1), y]), { fill: coat, lw, tension: .35,
    inner: g2 => { soft(g2, 0, 720, 340, 130, '#140a04', .35); soft(g2, 520, 1300, 260, 700, '#140a04', .25); soft(g2, -420, 1000, 200, 300, '#fff3dc', .08);
      // buttons: British single row, brass; German double row, grey metal
      if (brit) for (let k = 0; k < 5; k++) K.ellipse(g2, 30 + fx * .2, 830 + k * 220, 26, 26, { fill: COL.brass, lw: 4 });
      else for (const x of [-190, 190]) for (let k = 0; k < 5; k++) K.ellipse(g2, x + fx * .2, 840 + k * 220, 24, 24, { fill: '#b8b6a8', lw: 4 });
      g2.strokeStyle = K.rgba(INK, .55); g2.lineWidth = 5; g2.beginPath(); g2.moveTo(brit ? fx * .2 : -20 + fx * .2, 700); g2.lineTo(brit ? fx * .2 : 40 + fx * .2, 2100); g2.stroke(); } });
  // the turn-down greatcoat collar (two lapels)
  for (const s of [-1, 1]) K.shape(g, [[s * 230, 600], [s * 560, 690], [s * 700, 820], [s * 470, 900], [s * 250, 760], [s * 120, 700]].map(([x, y]) => [x + fx * .35, y]), { fill: brit ? coatD : COL.collarG, lw, tension: .35,
    inner: g2 => { if (!brit) { g2.fillStyle = COL.red; g2.fillRect(s > 0 ? 430 + fx * .35 : -520 + fx * .35, 760, 90, 50); } } });
  // shoulder straps
  for (const s of [-1, 1]) K.shape(g, [[s * 560, 720], [s * 760, 800], [s * 740, 850], [s * 540, 770]], { fill: brit ? COL.khakiL : (D.strap || COL.red), lw: lw * .7, tension: .2 });
  if (D.scarf) scarfBust(g, D, e, lw, fx);
}
function scarfBust(g, D, e, lw, fx) {
  const c = D.scarf, cd = K.shade(c, -.25);
  K.shape(g, [[-260, 560], [-120, 520], [120, 520], [260, 560], [300, 690], [120, 760], [-120, 760], [-300, 690]].map(([x, y]) => [x + fx * .4, y]), { fill: c, lw, tension: .4,
    inner: g2 => { g2.strokeStyle = K.rgba(INK, .22); g2.lineWidth = 4; for (let i = -5; i <= 5; i++) { g2.beginPath(); g2.moveTo(i * 50 + fx * .4, 525); g2.lineTo(i * 56 + fx * .4, 760); g2.stroke(); } soft(g2, 200, 700, 120, 60, '#1a0a05', .3); } });
  // the hanging end over the chest
  K.shape(g, [[60, 700], [200, 720], [230, 1180], [80, 1200]].map(([x, y]) => [x + fx * .3, y]), { fill: cd, lw, tension: .25,
    inner: g2 => { g2.strokeStyle = K.rgba(INK, .22); g2.lineWidth = 4; for (let i = 0; i < 6; i++) { g2.beginPath(); g2.moveTo(70 + i * 26 + fx * .3, 720); g2.lineTo(90 + i * 26 + fx * .3, 1190); g2.stroke(); } if (D.scarfStripe) { g2.fillStyle = D.scarfStripe; g2.fillRect(60 + fx * .3, 1050, 190, 40); g2.fillRect(60 + fx * .3, 1120, 190, 30); } } });
}
function soft(g, x, y, rx, ry, col, a) { require('./portrait').soft(g, x, y, rx, ry, col, a); }

module.exports = { COL, WW1_HATS, isWW1, hatBack, hatFront, hatProfile, hatBackView, hatSil, collar, scarfBust };
