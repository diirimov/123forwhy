// ============================================================================
// THE BURNING MEN · g3: the house "ink and gradient" look on real geometry, lit per pixel.
// World: centimetres, x right, y up, z toward the viewer. Everything is a pure function of t.
// Passes: shadow map -> G-buffer (albedo+emissive, normal+gloss, depth/id/ink/type) -> occlusion -> light + ink (HDR)
//         -> flames, glows, fire (HDR, depth-tested) -> depth of field, bloom, grade, grain.
// Content is written into Geo batches (typed arrays); static sets are uploaded once, figures are rebuilt every frame.
// ============================================================================
'use strict';
const G3 = {};
// ---------------------------------------------------------------- vectors (arrays) and matrices (column major)
const v3 = { add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: a => Math.hypot(a[0], a[1], a[2]), nrm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix: (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) };
// 3x4 rigid frames: { o: origin, x, y, z: axes }. fr.p(F, [x,y,z]) = point, fr.d = direction, fr.mul = child in parent
const fr = { id: () => ({ o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }), p: (F, q) => [F.o[0] + F.x[0] * q[0] + F.y[0] * q[1] + F.z[0] * q[2], F.o[1] + F.x[1] * q[0] + F.y[1] * q[1] + F.z[1] * q[2], F.o[2] + F.x[2] * q[0] + F.y[2] * q[1] + F.z[2] * q[2]], d: (F, q) => [F.x[0] * q[0] + F.y[0] * q[1] + F.z[0] * q[2], F.x[1] * q[0] + F.y[1] * q[1] + F.z[1] * q[2], F.x[2] * q[0] + F.y[2] * q[1] + F.z[2] * q[2]], inv: (F, w) => { const q = v3.sub(w, F.o); return [v3.dot(q, F.x), v3.dot(q, F.y), v3.dot(q, F.z)]; },
    mul: (A, B) => ({ o: fr.p(A, B.o), x: fr.d(A, B.x), y: fr.d(A, B.y), z: fr.d(A, B.z) }),
    // yaw about y (+ turns the front, +z, toward +x), pitch about x (+ looks down), roll about z (+ leans to +x)
    ypr: (o, yaw = 0, pitch = 0, roll = 0) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll); const R = (v) => { let [x, y, z] = v; [x, y] = [x * cr + y * sr, y * cr - x * sr]; [y, z] = [y * cp - z * sp, z * cp + y * sp]; return [x * cy + z * sy, y, z * cy - x * sy]; }; return { o: o.slice(), x: R([1, 0, 0]), y: R([0, 1, 0]), z: R([0, 0, 1]) }; },
    // a frame with y along dir and z as close to `front` as possible
    along: (o, dir, front = [0, 0, 1]) => { const y = v3.nrm(dir); let x = v3.cross(y, front); if (v3.len(x) < 1e-4) x = v3.cross(y, [1, 0, 0.01]); x = v3.nrm(x); return { o: o.slice(), x, y, z: v3.cross(x, y) }; } };
const m4 = { mul: (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }, fromFrame: F => new Float32Array([F.x[0], F.x[1], F.x[2], 0, F.y[0], F.y[1], F.y[2], 0, F.z[0], F.z[1], F.z[2], 0, F.o[0], F.o[1], F.o[2], 1]) };
// ---------------------------------------------------------------- materials (type byte)
const T_PLAIN = 0, T_HEAD = 1, T_HAIR = 2, T_GLOW = 3, T_SKIN = 4, T_CLOTH = 5, T_METAL = 6, T_WALL = 7;
const hexc = {}; const rgb8 = c => typeof c === 'string' ? (hexc[c] || (hexc[c] = hex2rgb(c))) : c;
class Geo {
    constructor(nv = 60000, ni = 180000) { this.alloc(nv, ni); this.reset(); }
    alloc(nv, ni) { const b = new ArrayBuffer(nv * 44), I = new Uint32Array(ni); if (this.f) { new Uint8Array(b).set(new Uint8Array(this.f.buffer).subarray(0, this.n * 44)); I.set(this.i.subarray(0, this.m)); } this.f = new Float32Array(b); this.b = new Uint8Array(b); this.i = I; this.nv = nv; this.ni = ni; }
    reset() { this.n = 0; this.m = 0; this.R = 200; this.G = 200; this.B = 200; this.E = 0; this.id0 = 1; this.id1 = 0; this.ink = 128; this.type = 0; this.layer = 255; this.gloss = 0; this.fuzz = 0; this.flag = 0; return this; }
    // s: { c, e (0..1 emissive), id, ink (0..2, 1 = figure outline), type, tex (layer index or -1), gloss, fuzz, cast }
    mat(s) { if (s.c !== undefined) { const c = rgb8(s.c); this.R = c[0]; this.G = c[1]; this.B = c[2]; } if (s.e !== undefined) this.E = clamp(s.e) * 255; if (s.id !== undefined) { this.id0 = s.id & 255; this.id1 = (s.id >> 8) & 255; } if (s.ink !== undefined) this.ink = clamp(s.ink, 0, 2) * 127; if (s.type !== undefined) this.type = s.type; if (s.tex !== undefined) this.layer = s.tex < 0 ? 255 : s.tex; if (s.gloss !== undefined) this.gloss = clamp(s.gloss) * 255; if (s.fuzz !== undefined) this.fuzz = clamp(s.fuzz) * 255; if (s.cast !== undefined) this.flag = s.cast ? 0 : 1; return this; }
    rgb(r, g, b) { this.R = r; this.G = g; this.B = b; }
    v(x, y, z, nx, ny, nz, u = 0, w = 0) { if (this.n >= this.nv) this.alloc(this.nv * 2, this.ni); const k = this.n * 11, f = this.f, q = this.n * 44 + 32, b = this.b; f[k] = x; f[k + 1] = y; f[k + 2] = z; f[k + 3] = nx; f[k + 4] = ny; f[k + 5] = nz; f[k + 6] = u; f[k + 7] = w; b[q] = this.R; b[q + 1] = this.G; b[q + 2] = this.B; b[q + 3] = this.E; b[q + 4] = this.id0; b[q + 5] = this.id1; b[q + 6] = this.ink; b[q + 7] = this.type; b[q + 8] = this.layer; b[q + 9] = this.gloss; b[q + 10] = this.fuzz; b[q + 11] = this.flag; return this.n++; }
    tri(a, b, c) { if (this.m + 3 > this.ni) this.alloc(this.nv, this.ni * 2); const i = this.i; i[this.m++] = a; i[this.m++] = b; i[this.m++] = c; }
    quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
    // a flat quad from 4 world points (counter-clockwise seen from the front), uv rect [u0, v0, u1, v1]
    face(p0, p1, p2, p3, uv = [0, 0, 1, 1]) { const n = v3.nrm(v3.cross(v3.sub(p1, p0), v3.sub(p3, p0))); const a = this.v(...p0, ...n, uv[0], uv[1]), b = this.v(...p1, ...n, uv[2], uv[1]), c = this.v(...p2, ...n, uv[2], uv[3]), d = this.v(...p3, ...n, uv[0], uv[3]); this.quad(a, b, c, d); }
    // axis-aligned box in frame F, centre c, half sizes h; k: uv scale (repeats per cm)
    box(F, c, h, k = 0.01) { const P = (x, y, z) => fr.p(F, [c[0] + x * h[0], c[1] + y * h[1], c[2] + z * h[2]]), X = h[0] * 2 * k, Y = h[1] * 2 * k, Z = h[2] * 2 * k; this.face(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), [0, 0, X, Y]); this.face(P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), [0, 0, X, Y]); this.face(P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), [0, 0, Z, Y]); this.face(P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), [0, 0, Z, Y]); this.face(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), [0, 0, X, Z]); this.face(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), [0, 0, X, Z]); }
    // grid surface: P(i, j) -> [x, y, z, u, v] for i 0..nu, j 0..nv (closed in i when wrap). Normals from neighbours; flip reverses
    grid(nu, nv, P, o = {}) { const w = o.wrap, N = nu + 1, base = this.n, Q = new Float64Array(N * (nv + 1) * 5); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P(i, j), k = (j * N + i) * 5; Q[k] = p[0]; Q[k + 1] = p[1]; Q[k + 2] = p[2]; Q[k + 3] = p[3] || 0; Q[k + 4] = p[4] || 0; } const s = o.flip ? -1 : 1;
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = (j * N + i) * 5, a = (j * N + (i === 0 ? (w ? nu - 1 : 0) : i - 1)) * 5, b = (j * N + (i === nu ? (w ? 1 : nu) : i + 1)) * 5, c = ((j === 0 ? 0 : j - 1) * N + i) * 5, d = ((j === nv ? nv : j + 1) * N + i) * 5; const ux = Q[b] - Q[a], uy = Q[b + 1] - Q[a + 1], uz = Q[b + 2] - Q[a + 2], vx = Q[d] - Q[c], vy = Q[d + 1] - Q[c + 1], vz = Q[d + 2] - Q[c + 2]; let nx = (uy * vz - uz * vy) * s, ny = (uz * vx - ux * vz) * s, nz = (ux * vy - uy * vx) * s; const l = Math.hypot(nx, ny, nz) || 1; if (o.col) o.col(this, i, j, Q, k); this.v(Q[k], Q[k + 1], Q[k + 2], nx / l, ny / l, nz / l, Q[k + 3], Q[k + 4]); }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (o.skip && o.skip(i, j)) continue; const a = base + j * N + i; if (o.flip) this.quad(a, a + N, a + N + 1, a + 1); else this.quad(a, a + 1, a + N + 1, a + N); } return base; }
    // a tube: S = [{ p:[x,y,z], r | rx, rz, F?: frame (y along) }], nu sides. o: { caps, fold(a, j, s) -> radius factor, uv:[ku,kv], front, col }
    tube(S, nu = 14, o = {}) { const n = S.length, Fs = []; let ref = o.front || [0, 0, 1]; for (let j = 0; j < n; j++) { if (S[j].F) { Fs.push(S[j].F); ref = S[j].F.z; continue; } const d = v3.sub(S[Math.min(n - 1, j + 1)].p, S[Math.max(0, j - 1)].p), F = fr.along(S[j].p, d, ref); Fs.push(F); ref = F.z; } let L = 0; const V = S.map((q, j) => (j ? L += v3.dist(q.p, S[j - 1].p) : 0)); const cap = o.caps ? 3 : 0, rows = []; const push = (j, k, off) => rows.push([j, k, off]); if (o.caps && o.caps !== 'end') for (let c = cap; c > 0; c--) { const a = c / cap * 1.5; push(0, Math.cos(a), -Math.sin(a)); } for (let j = 0; j < n; j++) push(j, 1, 0); if (o.caps && o.caps !== 'start') for (let c = 1; c <= cap; c++) { const a = c / cap * 1.5; push(n - 1, Math.cos(a), Math.sin(a)); }
        return this.grid(nu, rows.length - 1, (i, r) => { const [j, k, off] = rows[r], q = S[j], F = Fs[j], a = i / nu * TAU, rx = (q.rx ?? q.r) * k, rz = (q.rz ?? q.r) * k, f = o.fold ? o.fold(a, j, q) : 1, sx = Math.sin(a) * rx * f + (q.ox || 0), sz = Math.cos(a) * rz * f + (q.oz || 0), sy = off * Math.min(q.rx ?? q.r, q.rz ?? q.r); return [q.p[0] + F.x[0] * sx + F.z[0] * sz + F.y[0] * sy, q.p[1] + F.x[1] * sx + F.z[1] * sz + F.y[1] * sy, q.p[2] + F.x[2] * sx + F.z[2] * sz + F.y[2] * sy, i / nu * (o.uv ? o.uv[0] : 1), V[j] * (o.uv ? o.uv[1] : 0.02)]; }, { wrap: true, flip: false, col: o.col }); }
    // ellipsoid in frame F
    ball(F, c, r, nu = 14, nv = 9) { return this.grid(nu, nv, (i, j) => { const a = i / nu * TAU, b = (j / nv - 0.5) * Math.PI, q = fr.p(F, [c[0] + Math.sin(a) * Math.cos(b) * r[0], c[1] + Math.sin(b) * r[1], c[2] + Math.cos(a) * Math.cos(b) * r[2]]); return [q[0], q[1], q[2], i / nu, j / nv]; }, { wrap: true }); }
    // a lock of hair / flax: P = points root -> tip (world), w = widest half width (cm). Faces the eye, rounded, tapered.
    // o: { eye, c0, c1 (root and tip colours, rgb arrays), root, tip }
    lock(P, w, o) { const n = P.length, eye = o.eye || G3.eye, c0 = o.c0, c1 = o.c1; let b0 = -1; for (let i = 0; i < n; i++) { const p = P[i], a = P[i ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : n - 1]; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; let l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; let ex = eye[0] - p[0], ey = eye[1] - p[1], ez = eye[2] - p[2]; l = Math.hypot(ex, ey, ez) || 1; ex /= l; ey /= l; ez /= l; let sx = ty * ez - tz * ey, sy = tz * ex - tx * ez, sz = tx * ey - ty * ex; l = Math.hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l; let nx = sy * tz - sz * ty, ny = sz * tx - sx * tz, nz = sx * ty - sy * tx; if (nx * ex + ny * ey + nz * ez < 0) { nx = -nx; ny = -ny; nz = -nz; }
            const u = i / (n - 1), ww = w * (o.root ?? 0.7) + (w - w * (o.root ?? 0.7)) * Math.sin(Math.min(1, u * 2.4) * 1.5708), W2 = ww * Math.pow(Math.max(0, 1 - u), o.tip ?? 0.55); this.R = c0[0] + (c1[0] - c0[0]) * u; this.G = c0[1] + (c1[1] - c0[1]) * u; this.B = c0[2] + (c1[2] - c0[2]) * u; const bx = nx * W2 * 0.35, by = ny * W2 * 0.35, bz = nz * W2 * 0.35;
            const k0 = this.v(p[0] - sx * W2, p[1] - sy * W2, p[2] - sz * W2, nx * 0.45 - sx * 0.89, ny * 0.45 - sy * 0.89, nz * 0.45 - sz * 0.89, 0, u); this.v(p[0] + bx, p[1] + by, p[2] + bz, nx, ny, nz, 0.5, u); this.v(p[0] + sx * W2, p[1] + sy * W2, p[2] + sz * W2, nx * 0.45 + sx * 0.89, ny * 0.45 + sy * 0.89, nz * 0.45 + sz * 0.89, 1, u); if (i) { this.quad(b0, b0 + 1, k0 + 1, k0); this.quad(b0 + 1, b0 + 2, k0 + 2, k0 + 1); } b0 = k0; } }
}
G3.eye = [0, 150, 400];
// ---------------------------------------------------------------- shaders
const GLSL_NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm2(vec2 p){return vn(p)*.55+vn(p*2.03+17.)*.3+vn(p*4.1+31.)*.15;}
float fbm4(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.7;a*=.5;}return s;}`;
const VS_G = `#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 uv;layout(location=3)in vec4 c;layout(location=4)in vec4 m0;layout(location=5)in vec4 m1;
uniform mat4 VP,M;uniform vec3 eye,fwd;out vec3 vN;out vec2 vU;out vec4 vC;flat out vec4 vM;flat out vec4 vX;out float vD;out vec3 vW;
void main(){vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;vU=uv;vC=c;vM=m0;vX=m1;vD=dot(w.xyz-eye,fwd);gl_Position=VP*w;}`;
const FS_G = `#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 vN;in vec2 vU;in vec4 vC;flat in vec4 vM;flat in vec4 vX;in float vD;in vec3 vW;
layout(location=0)out vec4 oA;layout(location=1)out vec4 oN;layout(location=2)out vec4 oD;
uniform sampler2DArray tex,dec;uniform sampler2D hero;uniform vec3 eye;
void main(){vec3 a=vC.rgb;float e=vC.a;int ty=int(vM.w+.5);float gl=vX.y/255.,fz=vX.z/255.;vec3 N=normalize(vN);if(dot(N,vW-eye)>0.)N=-N;
if(ty==1){vec4 d=vX.x>250.?vec4(0):(vX.x>200.?texture(hero,vU):texture(dec,vec3(vU,vX.x)));if(d.a>.003){vec3 dc=d.rgb/max(d.a,.003);a=mix(a,dc,d.a);float w=min(dc.r,min(dc.g,dc.b));e=max(e,smoothstep(.965,.99,w)*d.a);}}
else if(vX.x<250.){vec4 t=texture(tex,vec3(vU,vX.x));if(t.a<.5)discard;a*=t.rgb*1.25;}
oA=vec4(a,e);oN=vec4(N,gl);oD=vec4(vD,vM.x+vM.y*256.,vM.z/127.,float(ty)+fz*.9);}`;
const VS_S = `#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=5)in vec4 m1;uniform mat4 VP,M;void main(){gl_Position=m1.w>.5?vec4(9.,9.,9.,1.):VP*M*vec4(p,1.);}`;
const FS_S = `#version 300 es
precision highp float;void main(){}`;
const VS_Q = `#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FS_AO = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D gD,gN;uniform float f;uniform vec2 px;${GLSL_NOISE}
void main(){vec4 d=texture(gD,u);if(d.x<=0.){o=vec4(1);return;}float R=clamp(26.*f/d.x,3.,90.);float s=0.,a0=h21(gl_FragCoord.xy)*6.283;vec3 n=texture(gN,u).xyz;for(int i=0;i<10;i++){float k=(float(i)+.6)/10.,a=a0+float(i)*2.4;vec2 q=u+vec2(cos(a),sin(a))*k*R*px;float z=texture(gD,q).x;float dz=d.x-z;s+=smoothstep(1.2,9.,dz)*(1.-smoothstep(26.,70.,dz))*(1.15-k);}o=vec4(clamp(1.-s*.17,0.,1.));}`;
// the light: toon-soft ramps, a shadow map for the key, up to 20 small lights, then ink
const FS_L = `#version 300 es
precision highp float;precision highp sampler2DShadow;in vec2 u;out vec4 o;uniform sampler2D gA,gN,gD,aoT;uniform sampler2DShadow sm;uniform mat4 SVP;
uniform vec3 eye,fwd,rgt,upv;uniform vec2 tn,cs,res;uniform float t,inkK,ss,smK,hatch;uniform vec3 amb0,amb1,rimC,fogC,inkC;uniform vec4 fogP;uniform vec4 keyP,keyC;uniform int nL;uniform vec4 LP[24],LC[24];uniform vec4 bgT,bgB;
${GLSL_NOISE}
float ramp(float x){return smoothstep(-.12,.95,x)*.62+smoothstep(.06,.34,x)*.38;}
void main(){ivec2 P=ivec2(gl_FragCoord.xy);vec4 D=texelFetch(gD,P,0);vec2 q=(u*2.-1.);vec3 ray=fwd+rgt*(q.x+cs.x)*tn.x+upv*(q.y+cs.y)*tn.y;vec3 bg=mix(bgB.rgb,bgT.rgb,smoothstep(0.,1.,u.y));
vec3 col=bg;float inkA=0.;float ty=floor(D.w),fz=fract(D.w)/.9;
if(D.x>0.){vec4 A=texelFetch(gA,P,0),Nn=texelFetch(gN,P,0);vec3 N=Nn.xyz,W=eye+ray*D.x,V=normalize(eye-W);
 // soften normals inside one object: overlapping limbs and folds melt into each other
 if(ty==4.||ty==5.){float r=clamp(1.6*res.x/(tn.x*D.x*2.),1.,11.*ss);vec3 s=N*1.4;for(int i=0;i<8;i++){float a=float(i)*.785;ivec2 k=P+ivec2(vec2(cos(a),sin(a))*r*(i%2==0?1.:.55));vec4 d=texelFetch(gD,k,0);if(d.y==D.y&&abs(d.x-D.x)<5.)s+=texelFetch(gN,k,0).xyz;}N=normalize(s);}
 float ao=texture(aoT,u).r;vec3 L=vec3(0);float hz=smoothstep(-.6,.9,N.y);vec3 am=mix(amb1,amb0,hz)*(.35+.65*ao);
 float lum=0.;
 {vec3 l=keyP.w>.5?keyP.xyz-W:keyP.xyz;float dl=length(l);l/=dl;float nl=dot(N,l);float w=ty==2.?.35:(ty==4.||ty==1.)?.22:.08;float sh=1.;if(smK>0.){vec4 sp=SVP*vec4(W+N*1.6+l*1.2,1.);vec3 sc=sp.xyz/sp.w*.5+.5;if(sp.w>0.&&sc.x>0.&&sc.x<1.&&sc.y>0.&&sc.y<1.&&sc.z<1.){float s=0.;float br=h21(gl_FragCoord.xy)*6.28;for(int i=0;i<6;i++){float a=br+float(i)*1.047;s+=texture(sm,vec3(sc.xy+vec2(cos(a),sin(a))*(i%2==0?.0016:.0007),sc.z-.0006));}sh=mix(1.,s/6.,smK);}}
  float k=ramp((nl+w)/(1.+w))*sh;float at=keyP.w>.5?1./(1.+pow(dl/keyC.w,2.)):1.;L+=keyC.rgb*k*at;lum+=k*at;
  vec3 h=normalize(l+V);if(Nn.w>0.)L+=keyC.rgb*pow(max(dot(N,h),0.),mix(14.,90.,Nn.w))*Nn.w*1.6*sh*at;}
 for(int i=0;i<nL;i++){vec3 l=LP[i].xyz-W;float dl=length(l),R=LP[i].w;if(dl>R)continue;l/=dl;float at=pow(1.-dl/R,2.)*(1.+3.*exp(-dl*dl/(R*R*.03)));float w=ty==2.?.5:.3;float k=ramp((dot(N,l)+w)/(1.+w))*mix(.45,1.,ao);L+=LC[i].rgb*k*at;lum+=k*at*LC[i].g;if(Nn.w>0.){vec3 h=normalize(l+V);L+=LC[i].rgb*pow(max(dot(N,h),0.),mix(14.,80.,Nn.w))*Nn.w*1.5*at;}}
 // paint: shadows keep colour, a warm terminator on skin, drawn hatching in the half tones of cloth and stone
 float sha=1.-smoothstep(.05,.75,lum);vec3 alb=A.rgb;if(ty==1.||ty==4.)alb=mix(alb,alb*vec3(1.05,.80,.74),smoothstep(.12,.42,lum)*(1.-smoothstep(.42,.8,lum))*.5);
 if(hatch>0.&&(ty==5.||ty==7.||ty==4.||ty==1.)){float sc=(ty==1.||ty==4.)?.5:1.;vec2 g=gl_FragCoord.xy/ss;float l1=abs(fract((g.x*.82+g.y*.57+vn(g*.02)*9.)/6.2)-.5);alb*=1.-hatch*sc*smoothstep(.17,.03,l1)*sha*(1.-smoothstep(1500.,2600.,D.x));}
 col=alb*(am+L);float rim=pow(1.-max(dot(N,V),0.),3.);col+=rimC*rim*(ty==2.?.5:.8)*(.3+.7*ao)*alb*1.6+rimC*rim*rim*.22;
 if(fz>0.){float fr2=pow(1.-max(dot(N,V),0.),1.6);col+=alb*L*fr2*fz*.8;}
 col=mix(col,A.rgb*(1.+A.a*.9),A.a);
 // ---- ink
 float wob=.72+.56*vn(gl_FragCoord.xy/ss*.021+3.);float R0=inkK*ss*wob;float e=0.;float mw=D.z;
 for(int i=0;i<8;i++){float a=float(i)*.785398+.2;vec2 dr=vec2(cos(a),sin(a));for(int k=0;k<2;k++){float rr=k==0?R0*.5:R0;ivec2 s=P+ivec2(round(dr*rr));vec4 d=texelFetch(gD,s,0);float dz=d.x<=0.?1e4:d.x-D.x;if(d.y!=D.y){float iw=dz>0.?D.z:d.z;float th=.35+D.x*.0012;if(abs(dz)>th||d.x<=0.)e=max(e,iw*(k==0?1.:.62)*(dz>0.?1.:.85));}
   else if(D.z>.02){float th=2.2+D.x*.006;if(abs(dz)>th)e=max(e,D.z*(k==0?.85:.3));}}}
 e=min(e,1.15)*step(ty,5.9+step(6.,ty)*3.);inkA=clamp(e,0.,1.);
 float fd=1.-exp(-max(D.x-fogP.x,0.)*fogP.y);fd=clamp(fd*(1.+fogP.z*(1.-smoothstep(0.,260.,W.y))),0.,fogP.w);
 vec3 ik=mix(inkC,inkC+alb*.10,.6);col=mix(col,ik*(.4+.6*min(1.,lum+.3)),inkA*.93*(1.-A.a*.8));col=mix(col,fogC,fd);}
 else{for(int i=0;i<8;i++){float a=float(i)*.785398+.2;vec4 d=texelFetch(gD,P+ivec2(round(vec2(cos(a),sin(a))*inkK*ss*.6)),0);if(d.x>0.)inkA=max(inkA,d.z);}col=mix(col,inkC,clamp(inkA,0.,1.)*.9);}
o=vec4(col,1.);}`;
const FS_DOWN = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform vec2 px;uniform float thr;void main(){vec4 c=texture(s,u+px*vec2(-.5,-.5))+texture(s,u+px*vec2(.5,-.5))+texture(s,u+px*vec2(-.5,.5))+texture(s,u+px*vec2(.5,.5));c*=.25;if(thr>0.){float l=max(c.r,max(c.g,c.b));c.rgb*=smoothstep(thr,thr+.7,l);}o=c;}`;
const FS_BLUR = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform vec2 d;void main(){vec4 c=texture(s,u)*.227;c+=(texture(s,u+d*1.385)+texture(s,u-d*1.385))*.316;c+=(texture(s,u+d*3.231)+texture(s,u-d*3.231))*.0703;o=c;}`;
const FS_DOF = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D s,gD;uniform vec2 px;uniform vec4 fc;float coc(float z){if(z<=0.)z=4000.;return clamp(abs(z-fc.x)-fc.y,0.,9e9)/z*fc.z;}
void main(){float z0=texture(gD,u).x,c0=min(coc(z0),fc.w);vec3 a=texture(s,u).rgb;float w=1.;float R=fc.w;for(int i=1;i<34;i++){float r=sqrt(float(i)/34.)*R,an=float(i)*2.39996;vec2 q=u+vec2(cos(an),sin(an))*r*px;float z=texture(gD,q).x,c=min(coc(z),fc.w);if(z>z0||z<=0.)c=min(c,max(c0,.0)*1.6+.001);float k=smoothstep(r-1.5,r+1.5,c);a+=texture(s,q).rgb*k;w+=k;}o=vec4(a/w,1.);}`;
const FS_POST = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D s,b0,b1,b2,b3;uniform float t,bloom,expo,sat,vig,grain,con,haze;uniform vec3 shT,hiT;uniform vec2 res;uniform vec4 hz;${GLSL_NOISE}
void main(){vec2 q=u;if(haze>0.){float m=smoothstep(hz.w,0.,length((u-hz.xy)*vec2(1.,1.78)));q+=haze*m*vec2(vn(vec2(u.x*22.,u.y*34.-t*5.))-.5,vn(vec2(u.x*26.+9.,u.y*30.-t*6.))-.5)*.012;}
vec3 c=texture(s,q).rgb;c+=bloom*(texture(b0,q).rgb*.30+texture(b1,q).rgb*.32+texture(b2,q).rgb*.34+texture(b3,q).rgb*.42);c*=expo;
c=c/(1.+max(c-.82,0.)*.62);float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),con);c+=shT*(1.-smoothstep(0.,.55,l))*.5;c*=mix(vec3(1.),hiT,smoothstep(.35,1.,l));
vec2 v=(u-vec2(.5,.53))*vec2(1.,1.2);float vg=smoothstep(.36,.86,length(v));c*=1.-vig*vg;
float g=(h21(floor(u*res)+floor(t*60.)*7.13)+h21(floor(u*res)*1.7+floor(t*60.)*3.1)-1.);c+=g*grain*(.35+.65*(1.-abs(l*2.-1.)));o=vec4(clamp(c,0.,1.),1.);}`;
// sprites: soft glows and candle flames, additive, tested against the scene's depth. inst: pos3 size | rgb a | kind, seed, stretch, rot
const VS_SP = `#version 300 es
precision highp float;layout(location=0)in vec2 q;layout(location=1)in vec4 a;layout(location=2)in vec4 c;layout(location=3)in vec4 k;uniform mat4 VP;uniform vec3 rgt,upv,eye,fwd;out vec2 v;flat out vec4 C,K;out float vD;
void main(){float cr=cos(k.w),sr=sin(k.w);vec2 r=vec2(q.x*cr-q.y*k.z*sr,q.x*sr+q.y*k.z*cr);vec3 w=a.xyz+(rgt*r.x+upv*r.y)*a.w;v=q;C=c;K=k;vD=dot(a.xyz-eye,fwd);gl_Position=VP*vec4(w,1.);}`;
const FS_SP = `#version 300 es
precision highp float;in vec2 v;flat in vec4 C,K;in float vD;out vec4 o;uniform sampler2D gD;uniform vec2 res;uniform float t;${GLSL_NOISE}
void main(){float z=texture(gD,gl_FragCoord.xy/res).x;float vis=z<=0.?1.:smoothstep(-6.,2.,z-vD);if(vis<=0.)discard;float a=0.;vec3 c=C.rgb;int kd=int(K.x+.5);float r=length(v);
if(kd==0){a=pow(max(1.-r,0.),2.2);}
else if(kd==1){ // a candle flame: a drop that leans and flickers
 float s=K.y;vec2 p=v;p.x+=(p.y+1.)*(p.y+1.)*.10*sin(t*(5.+s*3.)+s*40.)+.05*sin(t*17.+s*9.)*(p.y+1.);float y=p.y*.5+.5;float w=.52*pow(max(y,0.),.55)*pow(max(1.-y,0.),.85)*1.55;float d=abs(p.x)-w;float body=smoothstep(.06,-.05,d);float core=smoothstep(.02,-.16,d+.02)*smoothstep(.02,.25,y);vec3 k=mix(vec3(1.,.45,.08),vec3(1.,.93,.62),core);k=mix(vec3(.25,.35,1.),k,smoothstep(.02,.2,y));c=k*2.1*C.rgb;a=body;}
else if(kd==2){a=smoothstep(1.,.55,r);}
else{ // soft smoke puff
 float n=fbm4(v*1.6+K.y*31.+vec2(0.,-t*.35));a=pow(max(1.-r,0.),1.3)*smoothstep(.25,.75,n);}
o=vec4(c*a*C.a*vis,0.);if(kd==3)o=vec4(c*a*C.a*vis,a*C.a*vis);}`;
// ---------------------------------------------------------------- the renderer
G3.init = function (o = {}) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!g) throw new Error('webgl2 missing'); if (!g.getExtension('EXT_color_buffer_float')) throw new Error('float targets missing'); g.getExtension('OES_texture_float_linear');
    G3.cv = cv; G3.gl = g; G3.ss = o.ss ?? (window.BM_SS || 1.5); const sw = Math.round(W * G3.ss), sh = Math.round(H * G3.ss); G3.sw = sw; G3.sh = sh;
    const sdr = (T, s) => { const q = g.createShader(T); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q) + '\n' + s.split('\n').map((l, i) => (i + 1) + ' ' + l).join('\n').slice(0, 1200)); return q; };
    G3.prog = (vs, fs) => { const p = g.createProgram(); g.attachShader(p, sdr(g.VERTEX_SHADER, vs)); g.attachShader(p, sdr(g.FRAGMENT_SHADER, fs)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const U = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i), nm = a.name.replace('[0]', ''); U[nm] = g.getUniformLocation(p, a.name); } return { p, U }; };
    G3.texT = (w, h, inf, fmt, ty, fil = g.NEAREST) => { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texImage2D(g.TEXTURE_2D, 0, inf, w, h, 0, fmt, ty, null); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, fil); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, fil); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return x; };
    G3.fb = (tx, dep) => { const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); tx.forEach((x, i) => g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, x, 0)); if (dep) g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, dep); g.drawBuffers(tx.map((_, i) => g.COLOR_ATTACHMENT0 + i)); if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) throw new Error('fb incomplete'); return f; };
    const X = G3.X = { gA: G3.texT(sw, sh, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE), gN: G3.texT(sw, sh, g.RGBA16F, g.RGBA, g.HALF_FLOAT), gD: G3.texT(sw, sh, g.RGBA32F, g.RGBA, g.FLOAT), hdr: G3.texT(sw, sh, g.RGBA16F, g.RGBA, g.HALF_FLOAT, g.LINEAR), aw: Math.round(W / 2), ah: Math.round(H / 2) };
    const rb = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, sw, sh); X.fG = G3.fb([X.gA, X.gN, X.gD], rb); X.fH = G3.fb([X.hdr]);
    X.ao = G3.texT(X.aw, X.ah, g.R8, g.RED, g.UNSIGNED_BYTE, g.LINEAR); X.fAO = G3.fb([X.ao]); X.ao2 = G3.texT(X.aw, X.ah, g.R8, g.RED, g.UNSIGNED_BYTE, g.LINEAR); X.fAO2 = G3.fb([X.ao2]);
    X.c0 = G3.texT(W, H, g.RGBA16F, g.RGBA, g.HALF_FLOAT, g.LINEAR); X.fc0 = G3.fb([X.c0]); X.c1 = G3.texT(W, H, g.RGBA16F, g.RGBA, g.HALF_FLOAT, g.LINEAR); X.fc1 = G3.fb([X.c1]);
    X.bl = []; for (let i = 0; i < 4; i++) { const w = Math.round(W / (4 << i)), h = Math.round(H / (4 << i)), a = G3.texT(w, h, g.RGBA16F, g.RGBA, g.HALF_FLOAT, g.LINEAR), b = G3.texT(w, h, g.RGBA16F, g.RGBA, g.HALF_FLOAT, g.LINEAR); X.bl.push({ w, h, a, b, fa: G3.fb([a]), fb: G3.fb([b]) }); }
    X.SM = 1536; X.sm = g.createTexture(); g.bindTexture(g.TEXTURE_2D, X.sm); g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT24, X.SM, X.SM, 0, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]]) g.texParameteri(g.TEXTURE_2D, k, v); X.fS = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, X.fS); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, X.sm, 0); g.drawBuffers([g.NONE]);
    G3.P = { G: G3.prog(VS_G, FS_G), S: G3.prog(VS_S, FS_S), AO: G3.prog(VS_Q, FS_AO), L: G3.prog(VS_Q, FS_L), DN: G3.prog(VS_Q, FS_DOWN), BL: G3.prog(VS_Q, FS_BLUR), DF: G3.prog(VS_Q, FS_DOF), PO: G3.prog(VS_Q, FS_POST), SP: G3.prog(VS_SP, FS_SP) };
    const qb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, qb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); X.qv = g.createVertexArray(); g.bindVertexArray(X.qv); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    // sprites
    const cb = g.createBuffer(); X.spv = g.createVertexArray(); g.bindVertexArray(X.spv); g.bindBuffer(g.ARRAY_BUFFER, cb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); X.spb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, X.spb); for (let i = 0; i < 3; i++) { g.enableVertexAttribArray(1 + i); g.vertexAttribPointer(1 + i, 4, g.FLOAT, false, 48, i * 16); g.vertexAttribDivisor(1 + i, 1); }
    // painted textures (array, mipmapped) and head decals
    X.TX = 1024; X.tex = g.createTexture(); G3.texN = 0; G3.texMax = o.texLayers ?? 28; g.bindTexture(g.TEXTURE_2D_ARRAY, X.tex); g.texStorage3D(g.TEXTURE_2D_ARRAY, 8, g.RGBA8, X.TX, X.TX, G3.texMax); g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MAG_FILTER, g.LINEAR);
    X.DW = 768; X.DH = 960; X.DN = 20; X.dec = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, X.dec); g.texStorage3D(g.TEXTURE_2D_ARRAY, 3, g.RGBA8, X.DW, X.DH, X.DN); g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    X.HW = 2048; X.HH = 2560; X.hero = G3.texT(8, 8, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, g.LINEAR);
    G3.dyn = new Geo(200000, 700000); G3.batch = G3.upload(null); G3.statics = {}; G3.sprites = new Float32Array(12 * 4000);
};
// paint a tiling texture: fn(ctx, size) draws on a 1024 square; returns the layer index
G3.paint = function (fn) { const g = G3.gl, X = G3.X, c = mkCanvas(X.TX, X.TX), x = c.getContext('2d'); fn(x, X.TX); g.bindTexture(g.TEXTURE_2D_ARRAY, X.tex); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (G3.texN >= G3.texMax) throw new Error('texture layers full'); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, G3.texN, X.TX, X.TX, 1, g.RGBA, g.UNSIGNED_BYTE, c); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); return G3.texN++; };
G3.mips = function () { const g = G3.gl; g.bindTexture(g.TEXTURE_2D_ARRAY, G3.X.tex); g.generateMipmap(g.TEXTURE_2D_ARRAY); };
G3.upload = function (geo) { const g = G3.gl, vao = g.createVertexArray(), vb = g.createBuffer(), ib = g.createBuffer(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); if (geo) { g.bufferData(g.ARRAY_BUFFER, geo.b.subarray(0, geo.n * 44), g.STATIC_DRAW); g.bufferData(g.ELEMENT_ARRAY_BUFFER, geo.i.subarray(0, geo.m), g.STATIC_DRAW); }
    const A = [[3, g.FLOAT, false, 0], [3, g.FLOAT, false, 12], [2, g.FLOAT, false, 24], [4, g.UNSIGNED_BYTE, true, 32], [4, g.UNSIGNED_BYTE, false, 36], [4, g.UNSIGNED_BYTE, false, 40]]; A.forEach(([n, ty, nm, of], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, ty, nm, 44, of); }); g.bindVertexArray(null); return { vao, vb, ib, m: geo ? geo.m : 0 }; };
// camera: { eye, at, roll, f (px at 1080 wide), sx, sy (lens shift, px) }
G3.camera = function (c) { const z = v3.nrm(v3.sub(c.eye, c.at)), up0 = [Math.sin(c.roll || 0), Math.cos(c.roll || 0), 0]; let x = v3.nrm(v3.cross(up0, z)); const y = v3.cross(z, x), n = c.near || 6, f = c.far || 9000, P = new Float32Array(16), e = c.eye; P[0] = 2 * c.f / W; P[5] = 2 * c.f / H; P[8] = -2 * (c.sx || 0) / W; P[9] = 2 * (c.sy || 0) / H; P[10] = -(f + n) / (f - n); P[11] = -1; P[14] = -2 * f * n / (f - n); const V = new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -v3.dot(x, e), -v3.dot(y, e), -v3.dot(z, e), 1]); const VP = m4.mul(P, V);
    const o = { eye: e, x, y, z, f: c.f, VP, sx: c.sx || 0, sy: c.sy || 0 }; o.pr = q => { const d = v3.sub(q, e), Z = -v3.dot(d, z), k = c.f / Math.max(1, Z); return [W / 2 + v3.dot(d, x) * k + o.sx, H / 2 - v3.dot(d, y) * k - o.sy, k, Z]; }; G3.eye = e; G3.cam = o; return o; };
G3.beginFrame = function (cam) { G3.dyn.reset(); G3.nsp = 0; G3.camera(cam); return G3.dyn; };
// a sprite: kind 0 glow, 1 candle flame, 2 spark/disc, 3 smoke (covers)
G3.sprite = function (p, size, c, a, kind = 0, seed = 0, stretch = 1, rot = 0) { const s = G3.sprites, k = G3.nsp * 12; if (k + 12 > s.length || a <= 0) return; const q = rgb8(c); s[k] = p[0]; s[k + 1] = p[1]; s[k + 2] = p[2]; s[k + 3] = size; s[k + 4] = q[0] / 255; s[k + 5] = q[1] / 255; s[k + 6] = q[2] / 255; s[k + 7] = a; s[k + 8] = kind; s[k + 9] = seed; s[k + 10] = stretch; s[k + 11] = rot; G3.nsp++; };
// head decals: draw(ctx) paints in head units (x right, y down, eye line y = 0). slot: 0..19, or 'hero' for close-ups
G3.DEC = { x0: -210, y0: -262, w: 420, h: 525 };
G3.decal = function (slot, draw) { const g = G3.gl, X = G3.X, hero = slot === 'hero', w = hero ? X.HW : X.DW, h = hero ? X.HH : X.DH, c = pooled('dec' + (hero ? 'H' : ''), w, h), x = c.getContext('2d'); const k = w / G3.DEC.w; x.setTransform(k, 0, 0, k, -G3.DEC.x0 * k, -G3.DEC.y0 * k); x.save(); draw(x, k); x.restore(); x.setTransform(1, 0, 0, 1, 0, 0); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); if (hero) { g.bindTexture(g.TEXTURE_2D, X.hero); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, c); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.generateMipmap(g.TEXTURE_2D); } else { g.bindTexture(g.TEXTURE_2D_ARRAY, X.dec); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, slot, w, h, 1, g.RGBA, g.UNSIGNED_BYTE, c); G3.decDirty = true; } g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); return hero ? 210 : slot; };
const _bind = (U, n, unit, tx, kind) => { const g = G3.gl; g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(kind || g.TEXTURE_2D, tx); if (U[n]) g.uniform1i(U[n], unit); };
G3.quad = function (P, fb, w, h, set) { const g = G3.gl; g.bindFramebuffer(g.FRAMEBUFFER, fb); g.viewport(0, 0, w, h); g.useProgram(P.p); set(P.U); g.bindVertexArray(G3.X.qv); g.drawArrays(g.TRIANGLES, 0, 3); };
/* render the frame. o: {
     statics: [{ b: uploaded batch, F: frame? }], key: { p, c, r (falloff cm), dir?, shadow: { at, size, near, far, fov } }, lights: [{ p, r, c, k }],
     amb: [top, bottom], rim, fog: { c, start, k, low, max }, ink: px, inkC, bg: [top, bottom], hatch,
     fx: fn(gl, X) extra HDR passes (fire), dof: { z, range, k, max }, bloom, expo, sat, con, vig, grain, shT, hiT, haze: [k, x, y, r] } */
G3.render = function (o, t) {
    const g = G3.gl, X = G3.X, C = G3.cam, sw = G3.sw, sh = G3.sh, d = G3.dyn, B = G3.batch; g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.disable(g.CULL_FACE);
    g.bindVertexArray(B.vao); g.bindBuffer(g.ARRAY_BUFFER, B.vb); g.bufferData(g.ARRAY_BUFFER, d.b.subarray(0, d.n * 44), g.DYNAMIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, B.ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, d.i.subarray(0, d.m), g.DYNAMIC_DRAW); B.m = d.m; if (G3.decDirty) { g.bindTexture(g.TEXTURE_2D_ARRAY, X.dec); g.generateMipmap(g.TEXTURE_2D_ARRAY); G3.decDirty = false; }
    const I = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), list = [...(o.statics || []).map(s => [s.b, s.F ? m4.fromFrame(s.F) : I, s.cast !== false]), [B, I, true]], draw = (U, only) => { for (const [b, M, cs] of list) { if (!b.m || (only && !cs)) continue; g.uniformMatrix4fv(U.M, false, M); g.bindVertexArray(b.vao); g.drawElements(g.TRIANGLES, b.m, g.UNSIGNED_INT, 0); } };
    // ---- shadow map
    const K = o.key || { dir: [0.4, 0.8, 0.5], c: [0.6, 0.55, 0.5] }; let SVP = I, smK = 0; if (K.shadow) { const s = K.shadow, e = K.p || v3.add(s.at, v3.mul(v3.nrm(K.dir), s.dist || 800)), z = v3.nrm(v3.sub(e, s.at)), x = v3.nrm(v3.cross(Math.abs(z[1]) > 0.98 ? [0, 0, -1] : [0, 1, 0], z)), y = v3.cross(z, x), n = s.near || 20, f = s.far || 3000, P = new Float32Array(16); if (K.p) { const k = 1 / Math.tan((s.fov || 1.6) / 2); P[0] = k; P[5] = k; P[10] = -(f + n) / (f - n); P[11] = -1; P[14] = -2 * f * n / (f - n); } else { P[0] = 1 / s.size; P[5] = 1 / s.size; P[10] = -2 / (f - n); P[14] = -(f + n) / (f - n); P[15] = 1; } SVP = m4.mul(P, new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -v3.dot(x, e), -v3.dot(y, e), -v3.dot(z, e), 1])); smK = s.k ?? 0.85;
        g.bindFramebuffer(g.FRAMEBUFFER, X.fS); g.viewport(0, 0, X.SM, X.SM); g.clear(g.DEPTH_BUFFER_BIT); g.useProgram(G3.P.S.p); g.uniformMatrix4fv(G3.P.S.U.VP, false, SVP); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(2, 4); draw(G3.P.S.U, true); g.disable(g.POLYGON_OFFSET_FILL); }
    // ---- G-buffer
    { const P = G3.P.G; g.bindFramebuffer(g.FRAMEBUFFER, X.fG); g.viewport(0, 0, sw, sh); g.clearBufferfv(g.COLOR, 0, [0, 0, 0, 0]); g.clearBufferfv(g.COLOR, 1, [0, 0, 1, 0]); g.clearBufferfv(g.COLOR, 2, [0, 0, 0, 0]); g.clear(g.DEPTH_BUFFER_BIT); g.useProgram(P.p); g.uniformMatrix4fv(P.U.VP, false, C.VP); g.uniform3fv(P.U.eye, C.eye); g.uniform3fv(P.U.fwd, v3.mul(C.z, -1)); _bind(P.U, 'tex', 0, X.tex, g.TEXTURE_2D_ARRAY); _bind(P.U, 'dec', 1, X.dec, g.TEXTURE_2D_ARRAY); _bind(P.U, 'hero', 2, X.hero); draw(P.U); }
    g.disable(g.DEPTH_TEST); const tn = [W / (2 * C.f), H / (2 * C.f)];
    G3.quad(G3.P.AO, X.fAO, X.aw, X.ah, U => { _bind(U, 'gD', 0, X.gD); _bind(U, 'gN', 1, X.gN); g.uniform1f(U.f, C.f / 2); g.uniform2f(U.px, 1 / X.aw, 1 / X.ah); }); G3.quad(G3.P.BL, X.fAO2, X.aw, X.ah, U => { _bind(U, 's', 0, X.ao); g.uniform2f(U.d, 1.3 / X.aw, 0); }); G3.quad(G3.P.BL, X.fAO, X.aw, X.ah, U => { _bind(U, 's', 0, X.ao2); g.uniform2f(U.d, 0, 1.3 / X.ah); });
    // ---- light and ink
    const Ls = (o.lights || []).slice(0, 24), LP = new Float32Array(96), LC = new Float32Array(96); Ls.forEach((l, i) => { LP.set([...l.p, l.r], i * 4); const c = typeof l.c === 'string' ? hex2rgb(l.c).map(v => v / 255) : l.c; LC.set([c[0] * l.k, c[1] * l.k, c[2] * l.k, 0], i * 4); }); const cc = c => typeof c === 'string' ? hex2rgb(c).map(v => v / 255) : c, F = o.fog || { c: [0, 0, 0], start: 1e5, k: 0 };
    G3.quad(G3.P.L, X.fH, sw, sh, U => { _bind(U, 'gA', 0, X.gA); _bind(U, 'gN', 1, X.gN); _bind(U, 'gD', 2, X.gD); _bind(U, 'aoT', 3, X.ao); _bind(U, 'sm', 4, X.sm); g.uniformMatrix4fv(U.SVP, false, SVP); g.uniform3fv(U.eye, C.eye); g.uniform3fv(U.fwd, v3.mul(C.z, -1)); g.uniform3fv(U.rgt, C.x); g.uniform3fv(U.upv, C.y); g.uniform2fv(U.tn, tn); g.uniform2f(U.cs, -2 * C.sx / W, 2 * C.sy / H); g.uniform2f(U.res, sw, sh); g.uniform1f(U.t, t); g.uniform1f(U.inkK, o.ink ?? 2.6); g.uniform1f(U.ss, G3.ss); g.uniform1f(U.smK, smK); g.uniform1f(U.hatch, o.hatch ?? 0.16);
        const am = o.amb || [[0.3, 0.3, 0.36], [0.2, 0.16, 0.16]]; g.uniform3fv(U.amb0, cc(am[0])); g.uniform3fv(U.amb1, cc(am[1])); g.uniform3fv(U.rimC, cc(o.rim || [0, 0, 0])); g.uniform3fv(U.fogC, cc(F.c)); g.uniform4f(U.fogP, F.start, F.k, F.low || 0, F.max ?? 0.9); g.uniform3fv(U.inkC, cc(o.inkC || '#1a0c0c')); const kc = cc(K.c), kp = K.p || v3.nrm(K.dir); g.uniform4f(U.keyP, ...kp, K.p ? 1 : 0); g.uniform4f(U.keyC, ...kc.map(v => v * (K.k ?? 1)), K.r || 1e5); g.uniform1i(U.nL, Ls.length); g.uniform4fv(U.LP, LP); g.uniform4fv(U.LC, LC); const bg = o.bg || ['#120c14', '#120c14']; g.uniform4f(U.bgT, ...cc(bg[0]), 1); g.uniform4f(U.bgB, ...cc(bg[1]), 1); });
    // ---- light that is itself: flames, glows
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); if (G3.nsp) { const P = G3.P.SP; g.bindFramebuffer(g.FRAMEBUFFER, X.fH); g.viewport(0, 0, sw, sh); g.useProgram(P.p); g.uniformMatrix4fv(P.U.VP, false, C.VP); g.uniform3fv(P.U.rgt, C.x); g.uniform3fv(P.U.upv, C.y); g.uniform3fv(P.U.eye, C.eye); g.uniform3fv(P.U.fwd, v3.mul(C.z, -1)); g.uniform2f(P.U.res, sw, sh); g.uniform1f(P.U.t, t); _bind(P.U, 'gD', 0, X.gD); g.bindVertexArray(X.spv); g.bindBuffer(g.ARRAY_BUFFER, X.spb); g.bufferData(g.ARRAY_BUFFER, G3.sprites.subarray(0, G3.nsp * 12), g.DYNAMIC_DRAW); g.drawArraysInstanced(g.TRIANGLES, 0, 6, G3.nsp); }
    if (o.fx) o.fx(g, X); g.disable(g.BLEND);
    // ---- lens
    G3.quad(G3.P.DN, X.fc0, W, H, U => { _bind(U, 's', 0, X.hdr); g.uniform2f(U.px, 0.5 / W, 0.5 / H); g.uniform1f(U.thr, 0); }); let src = X.c0; if (o.dof) { G3.quad(G3.P.DF, X.fc1, W, H, U => { _bind(U, 's', 0, X.c0); _bind(U, 'gD', 1, X.gD); g.uniform2f(U.px, 1 / W, 1 / H); g.uniform4f(U.fc, o.dof.z, o.dof.range ?? 40, o.dof.k ?? 14, o.dof.max ?? 16); }); src = X.c1; }
    let p = src, pw = W, ph = H; for (let i = 0; i < 4; i++) { const b = X.bl[i]; G3.quad(G3.P.DN, b.fa, b.w, b.h, U => { _bind(U, 's', 0, p); g.uniform2f(U.px, 1.5 / pw, 1.5 / ph); g.uniform1f(U.thr, i ? 0 : (o.thr ?? 0.72)); }); for (let q = 0; q < 2; q++) { G3.quad(G3.P.BL, b.fb, b.w, b.h, U => { _bind(U, 's', 0, b.a); g.uniform2f(U.d, 1 / b.w, 0); }); G3.quad(G3.P.BL, b.fa, b.w, b.h, U => { _bind(U, 's', 0, b.b); g.uniform2f(U.d, 0, 1 / b.h); }); } p = b.a; pw = b.w; ph = b.h; }
    G3.quad(G3.P.PO, null, W, H, U => { _bind(U, 's', 0, src); X.bl.forEach((b, i) => _bind(U, 'b' + i, 1 + i, b.a)); g.uniform1f(U.t, t); g.uniform1f(U.bloom, o.bloom ?? 0.8); g.uniform1f(U.expo, o.expo ?? 1); g.uniform1f(U.sat, o.sat ?? 1.05); g.uniform1f(U.con, o.con ?? 0.25); g.uniform1f(U.vig, o.vig ?? 0.5); g.uniform1f(U.grain, o.grain ?? 0.035); g.uniform3fv(U.shT, cc(o.shT || [0.0, 0.0, 0.02])); g.uniform3fv(U.hiT, cc(o.hiT || [1.03, 1.0, 0.94])); g.uniform2f(U.res, W, H); const hz = o.haze || [0, 0.5, 0.5, 0.5]; g.uniform1f(U.haze, hz[0]); g.uniform4f(U.hz, hz[1], hz[2], 0, hz[3]); });
    return G3.cv;
};
// id numbers: every figure asks for a block so that ink separates neighbours
let _gid = 10; G3.resetIds = () => { _gid = 10; }; G3.nid = (n = 1) => { const q = _gid; _gid += n; if (_gid > 65000) _gid = 10; return q; };
