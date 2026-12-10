// cast: THE CHRISTMAS TRUCE -- Flanders, Christmas 1914
// Tom (British, 19, red knitted scarf from home) and Karl (German, 20, cream scarf with a blue stripe) are fictional,
// standing for the thousands of men on both sides. Uniforms follow winter 1914: British khaki greatcoats, soft
// trench caps and puttees; German field-grey greatcoats, the Feldmütze or the cloth-covered Pickelhaube, jackboots.
'use strict';
const C = require('./core');
const { makeChar } = require('./person');
const W1 = require('./ww1');
const { COL } = W1;

const BRIT = { outfit: 'coat', side: 'brit', top: COL.khaki, skirt: COL.khaki, sleeve: COL.khaki, bodice: COL.khaki, legs: COL.khakiD, shoe: '#3a2616',
  legStyle: 'puttee', putCol: '#6a5a3a', belt: COL.web, pouch: false, lacing: false, collarCol: COL.khakiD, cuffCol: COL.khakiD };
const GERM = { outfit: 'coat', side: 'germ', top: COL.fgrau, skirt: COL.fgrau, sleeve: COL.fgrau, bodice: COL.fgrau, legs: '#4c5046', shoe: COL.boot,
  legStyle: 'jackboot', belt: '#1e1812', pouch: false, lacing: false, collarCol: COL.collarG, cuffCol: COL.fgrauD };

function soldier(base, o, idx) {
  const hc = o.hatCol || (o.hat === 'bcap' ? COL.khaki : o.hat === 'wool' ? COL.wool : undefined);
  const ch = makeChar({ ...base, ...o, hatCol: hc, idx: { collar: base.side, ...(idx || {}) } });
  ch.side = base.side; ch.legStyle = base.legStyle; ch.putCol = base.putCol; ch.collarCol = base.collarCol;
  ch.scarf = o.scarf || null; ch.scarfStripe = o.scarfStripe || null; ch.D.scarf = o.scarf || null; ch.D.scarfStripe = o.scarfStripe || null;
  return ch;
}

const CAST = {
  tom: soldier(BRIT, { name: 'tom', hat: 'bcap', hair: 'short', hairCol: '#8a5a32', brow: '#6a4426', iris: '#5d7f9a', skin: '#efc29e', skinSh: '#cf9478', blush: .35, seed: 11,
    scarf: '#a8342c', scarfStripe: '#e8dcbf', beardStyle: 'short' },
    { jawW: 250, chin: .9, nose: .95, noseW: .95, browW: .95, stubble: .25, age: 0, capTilt: -.07 }),
  karl: soldier(GERM, { name: 'karl', hat: 'feld', hair: 'short', hairCol: '#c9a463', brow: '#9a7440', iris: '#4f7aa8', skin: '#f0c8a6', skinSh: '#d09a7e', blush: .35, seed: 12,
    scarf: '#e6dcc4', scarfStripe: '#4f6d96' },
    { jawW: 262, chin: 1.0, nose: 1.05, noseW: .92, browW: .9, stubble: .15, age: 0 }),
};

// supporting soldiers, procedurally varied (faces, builds, ages, caps, scarves, moustaches)
const SKIN = ['#efc29e', '#e8b48c', '#f0c8a6', '#dba37c', '#e2ad86', '#f2cdb0', '#d8a07a'];
const HAIR = ['#6b3f22', '#3b2a20', '#a0703a', '#c99a55', '#2a1d1f', '#7a4a2a', '#8e4524', '#c9a463', '#5a4a3a'];
const IRIS = ['#5a3a24', '#4f6d86', '#4f7a4a', '#3a2a1a', '#6a4426', '#5d7f9a'];
const SCARF = ['#a8342c', '#5a6e8a', '#6e5a3a', '#4a5a3a', '#8a6a4a', '#7a3040', '#3e4a5e', '#b08a4a', null, null];
function trooper(side, i, o = {}) {
  const r = C.rng(5000 + i * 31 + (side === 'germ' ? 700 : 0));
  const pick = a => a[Math.floor(r() * a.length)];
  const age = r() < .25 ? .35 + r() * .3 : r() * .15;
  const tache = r() < (side === 'germ' ? .45 : .35) || age > .3;
  const beard = tache ? pick(HAIR) : null;
  const hat = side === 'brit' ? (r() < .78 ? 'bcap' : 'wool') : (r() < .62 ? 'feld' : 'pickel');
  const base = side === 'brit' ? BRIT : GERM;
  const sc = pick(SCARF);
  return soldier(base, { name: side + i, hat, hatCol: hat === 'wool' ? pick(['#6a5a3e', '#5a4e42', '#4a4a40']) : hat === 'bcap' ? pick(['#7a6845', '#806e4a', '#74633f']) : undefined,
    hair: pick(['short', 'short', 'crop']), hairCol: pick(HAIR), iris: pick(IRIS), skin: pick(SKIN), blush: .25 + r() * .2, seed: 100 + i + (side === 'germ' ? 500 : 0),
    beard, beardStyle: 'short', k: .94 + r() * .12, scarf: sc, scarfStripe: r() < .3 ? '#e8dcbf' : null, dims: { hipW: 20 + r() * 4 }, ...o },
    { jawW: 248 + r() * 40, chin: .9 + r() * .2, nose: .85 + r() * .35, noseW: .85 + r() * .35, browW: 1 + r() * .2, stubble: r() * .6, age, regt: pick(['133', '134', '104', '107']) });
}
CAST.brit = i => trooper('brit', i);
CAST.germ = i => trooper('germ', i);
CAST.trooper = trooper;
// the man with the football: a ginger corporal with a big moustache
CAST.sarge = soldier(BRIT, { name: 'sarge', hat: 'bcap', hair: 'short', hairCol: '#b0602a', iris: '#4f6d86', skin: '#f0c09a', blush: .5, seed: 21, beard: '#b0602a', beardStyle: 'short', scarf: '#5a6e8a' },
  { jawW: 285, chin: 1.08, nose: 1.15, noseW: 1.2, browW: 1.2, stubble: .3, age: .35 });
// an older German with a Pickelhaube and a grey beard: the first to sing
CAST.hans = soldier(GERM, { name: 'hans', hat: 'pickel', hair: 'short', hairCol: '#8a8278', iris: '#5a6e7a', skin: '#e8b48c', blush: .4, seed: 22, beard: '#9a9488', beardStyle: 'full', scarf: '#6e5a3a' },
  { jawW: 280, chin: 1.05, nose: 1.1, noseW: 1.15, browW: 1.15, stubble: 0, age: .55, regt: '133' });
module.exports = CAST;
