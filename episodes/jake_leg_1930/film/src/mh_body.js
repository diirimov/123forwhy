// ============================================================================
// THE MAD HATTERS · full-body additions to the Tetanus figure (tt_body.js):
//  - the hatter's burgundy waistcoat (shawl lapels, brass buttons, watch chain) and black neck-tie over the white
//    shirt, under the leather apron (outfit 'smith' + colors.vest / colors.tie)
//  - workers' waistcoats (colors.vest), the town's frock coats ('coat') and bustled dresses ('dress')
// The leather apron and the shirt come from tt_body; this file only layers the period pieces on top.
// ============================================================================
'use strict';
const MH_HATTER_COL = { shirt: '#ebe5d8', trousers: '#3a2e2a', boots: '#1c120c', apron: '#6a4528', vest: '#5e1a24', tie: '#141016', noScarf: true };
const _mhTorsoClothes0 = ttTorsoClothes;
ttTorsoClothes = function (ctx, W_) {
    _mhTorsoClothes0(ctx, W_);
    const { shX, shY, chX, chY, hipX, hipY, sw, hw, lx, O, P } = W_;
    if (P.outfit !== 'smith' || !O.vest) return;
    const wc = O.vest, nkX = shX + 6;
    // the waistcoat body: V-neck, armholes leaving the shirt shoulders, points below the waist
    const V = [[shX - sw * 0.34, shY + 2], [nkX - 22, shY - 10], [chX + 14, chY + 34], [nkX + 34, shY - 12], [shX + sw * 0.42, shY + 2],
        [shX + sw * 0.5, shY + 70], [chX + sw * 0.5, chY + 10], [hipX + hw * 0.62, hipY - 6], [hipX + hw * 0.34, hipY + 46], [hipX + 4, hipY + 26], [hipX - hw * 0.3, hipY + 46], [hipX - hw * 0.6, hipY - 4], [chX - sw * 0.46, chY + 6], [shX - sw * 0.42, shY + 70]];
    ctx.save();
    ctx.beginPath(); V.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
    ctx.fillStyle = lg(ctx, shX - sw, 0, shX + sw, 0, [[0, shade(wc, 0.5)], [0.6 - lx * 0.25, tint(wc, 0.06)], [1, shade(wc, 0.55)]]); ctx.fill();
    ctx.strokeStyle = col(shade(wc, 0.7), 0.8); ctx.lineWidth = 3; ctx.stroke();
    // lapel edges and buttons down the front
    ctx.strokeStyle = col(tint(wc, 0.3), 0.5); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(nkX - 16, shY - 4); ctx.lineTo(chX + 10, chY + 26); ctx.lineTo(nkX + 28, shY - 6); ctx.stroke();
    for (let k = 0; k < 4; k++) { const u = 0.15 + k * 0.22, bx = lerp(chX + 12, hipX + 6, u), by = lerp(chY + 40, hipY + 10, u); ctx.fillStyle = '#7a5a22'; ellipse(ctx, bx, by, 6, 6); ctx.fill(); ctx.fillStyle = '#e0c070'; ellipse(ctx, bx - 1.5, by - 1.5, 3, 3); ctx.fill(); }
    if (O.chain !== false) { ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 2.5; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(lerp(chX + 12, hipX + 6, 0.37), lerp(chY + 40, hipY + 10, 0.37)); ctx.quadraticCurveTo(chX + sw * 0.25, chY + 110, chX + sw * 0.42, chY + 70); ctx.stroke(); ctx.setLineDash([]); }
    // the neck-tie in the V
    if (O.tie) { ctx.fillStyle = O.tie; ctx.beginPath(); ctx.moveTo(nkX - 6, shY - 6); ctx.lineTo(nkX + 18, shY - 8); ctx.lineTo(nkX + 12, shY + 8); ctx.lineTo(nkX + 18, chY - 10); ctx.lineTo(nkX + 4, chY - 4); ctx.lineTo(nkX + 2, shY + 8); ctx.closePath(); ctx.fill(); }
    ctx.restore();
};
function mhHatterBody(stage, o = {}) { return mhHatter(stage, Object.assign({ colors: Object.assign({}, MH_HATTER_COL, o.colors || {}) }, o)); }
// the film's outfit names -> the figure's
const _mhFigure0 = ttFigure;
ttFigure = function (ctx, x, y, s, P, pose, Lt, t) {
    if (P.outfit === 'hatter') P = Object.assign({}, P, { outfit: 'smith', colors: Object.assign({}, MH_HATTER_COL, P.colors || {}) });
    else if (P.outfit === 'girl') P = Object.assign({}, P, { outfit: 'child', colors: Object.assign({ dress: P.collar || '#4e6a4a', apron: '#ece2cc', stockings: '#4a3a34', boots: '#22160e' }, P.colors || {}) });
    return _mhFigure0(ctx, x, y, s, P, pose, Lt, t);
};
