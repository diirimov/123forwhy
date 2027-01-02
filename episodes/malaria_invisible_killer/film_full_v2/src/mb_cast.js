// ============================================================================
// MALARIA V2 · the cast of the new scenes. The story now follows ONE man: hod, the man from the window (V1 hom/hof), out of doors: linen shirt, rust waistcoat, and a face that can turn pale, flush and sweat.
// Round him a village and a hospital, each person with an own face, own clothes, own business.
// ============================================================================
'use strict';
const mbAs = (id, from, out, skirt, jf = {}) => { JF[id] = Object.assign({}, JF[from], jf); JO[id] = out || JO[from]; DSK[id] = DSK[from]; if (skirt) { IHSK[id] = IHC[skirt]; if (CRSK[from]) CRSK[id] = IHC[skirt]; if (SKIRT[from]) SKIRT[id] = IHC[skirt]; } };
Object.assign(IHC, { mbGry: ['#6a6858', '#a09c84', '#25251f'], mbSag: ['#5c6650', '#94a080', '#1e241a'], mbPlm: ['#5a3c40', '#8e686a', '#201316'], mbBlu: ['#4a5a64', '#7e929a', '#182026'], mbWht: ['#b4ae94', '#ece6cc', '#57563f'], mbDrk: ['#33322e', '#605c50', '#121110'] });
// e.ill 0 the healthy face .. 1 the sick one of V1 (flush, pale, sunken)
mbAs('hod', 'hof', JO.hom, null, { pre: (x, P, C, e, L, t) => (e.ill ? JF.hof.pre : chPlanes)(x, P, C, e, L, t) });
const mbW = (a, b, o) => Object.assign(ihWoman(a, b), { roll: 1 }, o || {});
mbAs('vwa', 'nell', mbW('mbSag', 'maBrn'), 'maBrn'); mbAs('vwb', 'mae', mbW('mbPlm', 'mbGry'), 'mbGry'); mbAs('vgr', 'mat', mbW('mbDrk', 'mbDrk'), 'mbDrk');
mbAs('vol', 'hob', ihMan('maLin', 'mbGry', Object.assign(ihVest('maOl'), { roll: 1 }))); mbAs('vms', 'milo', ihMan('mbBlu', 'maBrn', { roll: 1, br: '#33261a', belt: null })); mbAs('vmb', 'gil', ihMan('maLin', 'mbGry', Object.assign(ihVest('maBrn'), { roll: 1 })));
mbAs('kba', 'finn', ihMan('maOch', 'maBrn', { br: '#2a221e', belt: null })); mbAs('kgb', 'rosie', ihWoman('maLin', 'maRust'), 'maRust'); mbAs('kbc', 'pip', ihMan('maLin', 'mbGry', { br: '#3a2c24', belt: null }));
// the hospital: a physician with grey temples, two assistants in linen, patients in shirts
mbAs('hph', 'gil', ihMan('mbWht', 'mbDrk', Object.assign(ihVest('mbDrk'), { roll: 1 }))); mbAs('hp2', 'dom', ihMan('mbWht', 'mbGry', Object.assign(ihVest('maNavy'), { roll: 1 })));
mbAs('hna', 'anna', mbW('mbWht', 'mbBlu'), 'mbBlu'); mbAs('hnb', 'mae', mbW('mbWht', 'mbGry'), 'mbGry');
const mbSh = () => ihMan('maLin', 'maBrn', { roll: 1, med: 2, under: '#b8b196' }), mbIll = id => ({ pre: (x, P, C, e, L, t) => { if (JF[id].pre) JF[id].pre(x, P, C, e, L, t); x.save(); x.globalAlpha = 0.34; chSunk(x, P, C, e, L, t); x.restore(); }, post: (x, P, C, e, L, t) => { if (JF[id].post) JF[id].post(x, P, C, e, L, t); maSweat(x, P, C, e, L, t); } });
for (const [n, f] of [['hi1', 'vma'], ['hi2', 'opa'], ['hi3', 'kit'], ['hi4', 'sid'], ['hi5', 'milo'], ['hi6', 'karl']]) mbAs(n, f, mbSh(), null, mbIll(f));
mbAs('hi7', 'nell', mbW('maLin', 'maLin'), 'maLin', mbIll('nell'));
// fingers of a modelled hand once more, in front of what they hold. x must stand on the picture (no transform)
function mbFront(x, g, i, o = {}) { x.save(); x.beginPath(); for (const T of [...(o.palm === 0 ? [] : g.Tb), ...g.F.filter((_, k) => !o.f || o.f.includes(k)).map(q => q.Q.flat()), ...(o.th === 0 ? [] : [g.TH.Q.flat()]), ...(o.arm ? [g.Arm.slice(0, o.arm)] : [])]) for (let m = 0; m < T.length - 1; m++) capsule(x, T[m], T[m + 1], o.w ?? 2.6); x.clip(); x.drawImage(POOL['peHA' + i], 0, 0); x.restore(); }
