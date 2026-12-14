// cast: THE ENGLISH SWEAT -- London, 1528
'use strict';
const C = require('./core');
const { makeChar } = require('./person');
const { PAL } = require('./ink');

const SKIN = ['#e8b48c', '#efc4a0', '#dba37c', '#e2ad86', '#f0c9a8', '#cf9670'];
const CAST = {
  // the protagonist: a young London journeyman. Chestnut 1520s bob, green eyes, black flat cap, russet doublet
  thomas: makeChar({ name: 'thomas', outfit: 'tunic', top: '#7a3b24', sleeve: '#8f4a2b', legs: '#3a3340', shoe: '#2a1d14', hat: 'flatcap', hatCol: '#1e1b22',
    hair: 'bob', hairCol: '#6b3a1f', brow: '#4a2a16', iris: '#4f7a4a', skin: '#e9bb93', skinSh: '#c78b68', blush: .25, lacing: false, belt: '#3b2416', pouch: true, seed: 3, portrait: 'thomas' }),
  // his companion: dark-green gown, English gable hood
  anne: makeChar({ name: 'anne', body: 'woman', outfit: 'dress', top: '#2f5240', skirt: '#2f5240', sleeve: '#3c6450', bodice: '#2f5240', legs: '#2f5240',
    hat: 'gable', hair: 'none', iris: '#6a4426', skin: '#f0c7a4', skinSh: '#cf957a', blush: .4, lacing: false, belt: '#c99a3e', pouch: false, seed: 4, portrait: 'anne', cuffCol: '#c99a3e' }),
  // physicians in long gowns and black coifs (no beaked masks: those belong to 17th-century plague doctors)
  docOld: makeChar({ name: 'docOld', outfit: 'robe', top: '#1f1c22', skirt: '#1f1c22', sleeve: '#1f1c22', bodice: '#2a2530', legs: '#1f1c22',
    hat: 'physcap', hair: 'bald', hairCol: '#cfc8bb', beard: '#d6d0c4', brow: '#bdb6aa', iris: '#4a4a56', cape: true, capeCol: '#2a2226', capeLin: '#6e2a2a',
    fur: '#7a5a3e', capeLen: .06, skin: '#e4b08e', lacing: false, belt: null, seed: 21, k: .98, beardStyle: 'full', age: .6 }),
  docYoung: makeChar({ name: 'docYoung', outfit: 'robe', top: '#4e1f2a', skirt: '#4e1f2a', sleeve: '#4e1f2a', bodice: '#3a1820', legs: '#2a1d22',
    hat: 'physcap', hair: 'short', hairCol: '#2f2018', beard: '#2f2018', iris: '#3a2a1a', cape: true, capeCol: '#1f1c22', capeLin: '#4e1f2a', fur: '#3a2a20',
    capeLen: .06, skin: '#dca37e', lacing: false, belt: null, seed: 22, k: 1.03 }),
  // King Henry VIII in 1528 (aged 37): red-gold beard, black bonnet with white plume, crimson and gold, fur-collared gown
  henry: makeChar({ name: 'henry', body: 'king', outfit: 'tunic', top: '#9c2a2a', bodice: '#c99a3e', sleeve: '#b0302a', legs: '#e9dcc0', shoe: '#1e1b22',
    hat: 'flatcap', hatCol: '#1e1b22', feather: '#f4efe4', jewel: '#e2b34a', hair: 'short', hairCol: '#c47a3a', beard: '#c47a3a', brow: '#a8602a', iris: '#4f6d86',
    chain: true, cape: true, capeCol: '#3a1f2a', capeLin: '#c99a3e', fur: '#cdbb94', capeLen: .45, lacing: false, belt: '#c99a3e', pouch: false, skin: '#ebb995', seed: 30, k: 1.05, beardStyle: 'full' }),
  // the apple seller
  appleWife: makeChar({ name: 'appleWife', body: 'woman', outfit: 'dress', top: '#8a5a3c', skirt: '#6e4b33', sleeve: '#a98f63', apron: '#e8dcbf', hat: 'coif', hatCol2: '#8a5a3c',
    iris: '#4a3020', skin: '#dba37c', blush: .5, seed: 41, k: 1.02, dims: { hipW: 24 } }),
  // street musicians
  piper: makeChar({ name: 'tabor', outfit: 'tunic', top: '#4e7d4c', sleeve: '#cf9f45', legs: '#53719a', hat: 'hood', hatCol: '#b0402b', hair: 'short', hairCol: '#a0703a', iris: '#4a3020', seed: 42 }),
  fiddler: makeChar({ name: 'fiddler', outfit: 'tunic', top: '#53719a', sleeve: '#8a5a3c', legs: '#5d4a3a', hat: 'flatcap', hatCol: '#5a2430', hair: 'short', hairCol: '#3b2a20', beard: '#3b2a20', iris: '#3a2a1a', seed: 43 }),
};

// Tudor townsfolk, procedurally varied (both genders, every face different)
const TOPS = ['#7a3b24', '#53719a', '#4e7d4c', '#75733f', '#8a5a3c', '#5a2430', '#a8763c', '#2f5240', '#6e4b33', '#3b4a6a'];
const SLEEVES = ['#cf9f45', '#a98f63', '#4e7d4c', '#9b5a3c', '#7d6e55', '#b0402b', '#e8dcbf'];
const LEGS = ['#3a3340', '#5d4a3a', '#3f4a5f', '#6e5a45', '#2b2730'];
const HAIR = ['#6b3f22', '#3b2a20', '#a0703a', '#c99a55', '#2a1d1f', '#7a4a2a', '#8e4524'];
const IRIS = ['#5a3a24', '#4f6d86', '#4f7a4a', '#3a2a1a', '#6a4426'];
function townsfolk(i, o = {}) {
  const r = C.rng(1000 + i * 17);
  const woman = o.woman ?? r() < .5;
  const rich = o.rich ?? r() < .2;
  return makeChar({
    name: 'tf' + i, body: woman ? 'woman' : 'adult', outfit: woman ? 'dress' : (rich ? 'robe' : 'tunic'),
    top: TOPS[Math.floor(r() * TOPS.length)], sleeve: SLEEVES[Math.floor(r() * SLEEVES.length)], legs: LEGS[Math.floor(r() * LEGS.length)],
    hat: woman ? (rich ? 'gable' : r() < .8 ? 'coif' : 'hood') : ['flatcap', 'flatcap', 'hood', 'none', 'coif', 'straw'][Math.floor(r() * 6)],
    hatCol: woman ? PAL.coif : ['#1e1b22', '#5a2430', '#3f6a43', '#5d4a3a', PAL.coif, '#2b2730'][Math.floor(r() * 6)], hatCol2: ['#b0402b', '#3b5374', '#365a35', '#8a5a3c'][Math.floor(r() * 4)],
    hair: woman ? 'none' : ['short', 'bob', 'bald', 'short', 'bob'][Math.floor(r() * 5)], hairCol: HAIR[Math.floor(r() * HAIR.length)],
    beard: !woman && r() < .4 ? HAIR[Math.floor(r() * HAIR.length)] : null, iris: IRIS[Math.floor(r() * IRIS.length)],
    skin: SKIN[Math.floor(r() * SKIN.length)], k: .93 + r() * .13, apron: !rich && r() < .3 ? '#e8dcbf' : null, seed: i, blush: .3 + r() * .25,
    cape: rich && !woman, capeCol: '#2a2226', capeLin: '#7a5a3a', fur: rich ? '#7a5a3e' : null, capeLen: .2, chain: rich && !woman && r() < .5, lacing: woman && r() < .6,
    dims: { hipW: (woman ? 19 : 20) + r() * 6 }, ...o,
  });
}
CAST.townsfolk = townsfolk;
module.exports = CAST;
