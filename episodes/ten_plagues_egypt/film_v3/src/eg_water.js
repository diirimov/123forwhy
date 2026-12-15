// ============================================================================
// THE TEN PLAGUES OF EGYPT · V2 · the Nile as a real water surface (WebGL2 fragment shader, SwiftShader in headless
// Chromium; deterministic, a pure function of t like everything else).
//
// Every water pixel is inverse-projected onto the river plane with the same camera as egP (eg_world.js), so the
// shader's river lies exactly between the 2D banks. Per pixel:
//   waves      a height field of travelling swells + domain-warped chop, advected downstream (toward the camera),
//              with distance LOD (octaves finer than ~2 px fade out), giving the normal
//   reflection a true planar mirror of the sky, cliffs, temples, houses, palms and boats: the same painters drawn
//              with egP mirrored (EG_MIRROR), into a texture that the normal ripples and smears; Fresnel mixes it
//              with the water body (deep lapis-teal, see-through with caustics on the bed in close shots)
//   sun        a broken glitter path from a hot specular lobe plus a broad sheen
//   pigment    the plague: a crimson density field. Behind the tide front it is opaque blood; at the front it is
//              a marbled transition of domain-warped filaments stretched by the current; ahead of the front, plumes
//              well up and grow; in close-ups, ink blooms (sources with a start time) curl outward through the
//              blue. Thin pigment reads rose-violet over the blue, dense pigment deep carnelian to black-red; the
//              boundary carries a faint hot rim. Blood is more viscous: smaller ripples, glossier highlights.
// API: egWaterGL(ctx, cam, t, o, mirrorFn) draws the river region into ctx (premultiplied alpha outside = 0).
//   o.front(t) tide front Z (Infinity = clear) · o.frontW transition width (m) · o.tendril (m) · o.blooms [[X,Z,t0,R]]
//   o.flow (m/s) · o.chop (wave scale) · o.bed (0..1 riverbed visibility) · o.sunX/sunH (as egSky) · o.ominous
// ============================================================================
'use strict';
let EG_MIRROR = false;   // egP reads this: when true it projects the reflection (X, -Y, Z) of every point
const EGW = { gl: null, cv: null, prog: null, tex: null, loc: {}, ok: null };
const EGW_VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const EGW_FS = `#version 300 es
precision highp float; precision highp int;
out vec4 outC;
uniform vec2 uRes; uniform vec4 uCam; uniform vec2 uCam2; uniform float uT;
uniform float uFront, uFrontW, uTend, uFlow, uChop, uBed, uOmin, uRW, uHasRefl, uPlume, uClear, uPS;
uniform vec4 uBloom[8]; uniform int uNB;
uniform vec2 uSunPx; uniform sampler2D uRefl;
uniform vec3 uSkyHi, uSkyLo, uHaze;
uint hu(uint x){ x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
float h2(ivec2 p){ return float(hu(uint(p.x) * 1597334677u ^ hu(uint(p.y) + 0x9e3779b9u))) / 4294967295.; }
vec2 g2(ivec2 p){ float a = h2(p) * 6.2831853; return vec2(cos(a), sin(a)); }
float gn(vec2 x){ vec2 fl = floor(x); ivec2 i = ivec2(fl); vec2 f = x - fl; vec2 u = f*f*f*(f*(f*6.-15.)+10.);
  float a = dot(g2(i), f), b = dot(g2(i+ivec2(1,0)), f-vec2(1,0)), c = dot(g2(i+ivec2(0,1)), f-vec2(0,1)), d = dot(g2(i+ivec2(1,1)), f-vec2(1,1));
  return mix(mix(a,b,u.x), mix(c,d,u.x), u.y); }
float fbm(vec2 x){ float s = 0., a = .5; mat2 R = mat2(.8,.6,-.6,.8); for (int i = 0; i < 5; i++){ s += a*gn(x); x = R*x*2.03 + 17.1; a *= .5; } return s; }
float fbm3(vec2 x){ float s = 0., a = .5; mat2 R = mat2(.8,.6,-.6,.8); for (int i = 0; i < 3; i++){ s += a*gn(x); x = R*x*2.03 + 7.3; a *= .5; } return s; }
float riverX(float Z){ return 150.*sin(Z/760.+.5) + 240.*sin(Z/2100.-1.) + 130.; }
float far_s(float fp){ return 1. / (1. + fp * 2.5); }
// the water height (m) at a world point, with LOD by the pixel footprint fp (m)
float wave(vec2 P, float t, float fp, float calm){
  float hgt = 0., amp = 0.10 * uChop * calm, lam = 6.0;
  vec2 q = P + vec2(0., uFlow * t);
  // swells across the current
  hgt += amp * 0.8 * sin(q.y / 4.1 * 6.283 + 0.6*sin(q.x/9.)) * smoothstep(6., 1., fp/4.1);
  hgt += amp * 0.5 * sin((q.x*0.45 + q.y) / 2.6 * 6.283 + t*1.3) * smoothstep(6., 1., fp/2.6);
  // domain-warped chop: octaves fade when finer than ~2 px
  vec2 w = vec2(gn(q*0.11 + vec2(0., t*0.08)), gn(q*0.11 + vec2(4.3, -t*0.07)));
  vec2 x = q * 0.55 + w * 1.6; float a = amp * 1.3; mat2 R = mat2(.8,.6,-.6,.8);
  for (int i = 0; i < 6; i++){
    float l = 1.0 / (0.55 * pow(2.03, float(i)));
    hgt += a * gn(x + vec2(t*0.35*float(i+1), -t*0.6)) * smoothstep(3.0, 0.8, fp / l);
    x = R * x * 2.03 + 3.7; a *= 0.52;
  }
  return hgt;
}
// crimson density (0 clear .. 1 blood). uPS scales the pigment's features (1 = wide shots, ~10 = close-ups)
float pigment(vec2 P, float t, out float fil, out float str){
  vec2 q = vec2(P.x, P.y + uFlow * t) * uPS;
  vec2 w = vec2(fbm3(q*0.010 + vec2(0., t*0.05)), fbm3(q*0.010 + vec2(5.2, 1.3) - vec2(t*0.04)));
  float D = 0.; fil = 0.;
  // streaks inside the blood: darker and brighter currents stretched along the river
  str = fbm(vec2(q.x*0.05, q.y*0.012) + w*2.2 + vec2(0., t*0.02));
  if (uFront < 1e8) {
    float s = P.y - uFront;
    float edge = fbm(q*0.014 + w*1.9);
    float u = (s + edge * uTend * 2.4) / max(0.5, uFrontW);
    D = smoothstep(-0.5, 0.5, u);
    float f = fbm(vec2(q.x*0.045, q.y*0.014) + w*2.8 + vec2(0., t*0.03));
    float zone = clamp(1. - abs(u)*0.9, 0., 1.);
    float ridge = 1. - abs(f*2.2);
    float wisp = smoothstep(0.82, 0.97, ridge) * smoothstep(0.2, 0.6, fbm3(q*0.03 + w)) * clamp(1. - abs(u + 0.3)*1.6, 0., 1.);
    D = clamp(D + f * 1.6 * zone + wisp * 0.4, 0., 1.);
    // marbling: thin veins of blue left inside the red and red threads reaching into the blue, sheared by the current
    float mv = fbm(vec2(q.x*0.07, q.y*0.022) + w*3.4 + vec2(t*0.04, -t*0.06));
    float vein = 1. - smoothstep(0.0, 0.07, abs(mv));
    float tz = clamp(1. - abs(D - 0.5) * 2.2, 0., 1.);
    D = clamp(D + (vein * 0.45 - 0.12) * tz + (mv * 0.5) * tz * 0.6, 0., 1.);
    fil = f * zone + vein * tz * 0.4;
    // plumes welling up ahead of the front: lobed clouds with ridged tendrils, swelling as the front nears
    float ahead = clamp(1. - (uFront - P.y) / uPlume, 0., 1.) * step(P.y, uFront);
    vec2 pq = q*0.012 + vec2(7.,3.) + w*1.3;
    float pn = fbm(pq), pr = 1. - abs(fbm(pq*2.7 + 4.)*2.2);
    float pl = smoothstep(0.26 - 0.36*ahead, 0.40 - 0.34*ahead, pn + 0.12*pr) * ahead;
    D = max(D, pl * (0.5 + 0.45*ahead));
    fil += pl * (1. - pl) * 4. * pr * 0.3;
  }
  for (int i = 0; i < 8; i++){
    if (i >= uNB) break;
    vec4 b = uBloom[i]; float age = t - b.z; if (age <= 0.) continue;
    float g = 1. - exp(-age / 0.55);
    vec2 d = P - b.xy; d.y += age * uFlow * 0.25;
    float r0 = length(d) / b.w;
    float sw = 2.2 * g * exp(-r0 * 1.4) + 0.25 * age;          // the ink curls as it spreads
    d = mat2(cos(sw), -sin(sw), sin(sw), cos(sw)) * d;
    vec2 u = d / b.w;
    float n1 = fbm(u*2.0 + vec2(b.z*13.1, age*0.30)), n2 = fbm(u*5.2 - vec2(age*0.22, b.z*7.7));
    float rad = length(u) / (0.18 + 1.05*g);
    float dens = 1.12 - rad + 0.62*n1 + 0.22*n2;               // billowing, lobed edge
    float core = smoothstep(0.0, 0.42, dens);
    float ang = atan(u.y, u.x);
    float fing = fbm(vec2(ang * 2.6 + b.z * 5., rad * 0.9 - age * 0.35));     // radial fingers that curl with the swirl
    float ten = smoothstep(0.12, 0.34, fing) * smoothstep(2.1, 1.05, rad) * smoothstep(0.55, 0.95, rad) * g;   // wisps feathering out past the edge
    float n3 = fbm(u*9.0 + vec2(age*0.5, -b.z*3.1));
    float inner = clamp(0.35 + 0.75*smoothstep(0.0, 0.9, dens) + 0.45*n2 + 0.25*n3, 0., 1.);   // mottled: dense cores, translucent veils
    float db = max(core * inner, ten * 0.45);
    D = 1. - (1. - D) * (1. - db * (0.6 + 0.4*g));
    fil += core * (1. - core) * 4. * n2 + ten * 0.4 + core * (n3 * 0.8);
  }
  return clamp(D, 0., 1.);
}
void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float camX = uCam.x, camZ = uCam.y, camH = uCam.z, f = uCam.w, hy = uCam2.x, px = uCam2.y;
  float dy = frag.y - hy; if (dy < 0.6) { outC = vec4(0.); return; }
  float k = dy / camH;                 // px per metre at this depth
  float Z = camZ + f / k, X = camX + (frag.x - uRes.x*0.5 - px) / k;
  float rx = riverX(Z), dB = uRW*0.5 - abs(X - rx);
  float aM = clamp(dB * k + 0.5, 0., 1.);
  if (aM <= 0.) { outC = vec4(0.); return; }
  float fp = max(1. / k, 0.002) * (1. + 0.5 * (Z - camZ) / max(dy, 1.) * 0.02);
  float t = uT; vec2 P = vec2(X, Z);
  float fil, str; float D = pigment(P, t, fil, str);
  // currents: long slicks stretched along the flow, smoother (they mirror the sky) and a shade lighter
  float cur = fbm(vec2(X*0.022, (Z + uFlow*t*2.5)*0.0045) + vec2(3.1, 0.));
  float slick = smoothstep(0.02, 0.2, cur);
  float calm = (1. - 0.45 * D) * (1. - 0.55 * slick);
  float e = max(0.03, fp * 0.7);
  float h0 = wave(P, t, fp, calm), hx = wave(P + vec2(e, 0.), t, fp, calm), hz = wave(P + vec2(0., e), t, fp, calm);
  vec3 n = normalize(vec3(-(hx - h0) / e, 1., -(hz - h0) / e));
  vec3 V = normalize(vec3(X - camX, -camH, Z - camZ));
  vec3 Rv = reflect(V, n);
  float cosT = clamp(dot(-V, n), 0., 1.);
  float F = 0.02 + 0.98 * pow(1. - cosT, 5.);
  F = max(F, 0.16 + 0.22 * slick);            // stylised: the river always carries some sky
  F = mix(F, 0.06 + 0.94 * pow(1. - cosT, 3.), D * 0.4);
  // reflection: the mirrored scene, rippled by the normal and smeared vertically
  vec3 refl;
  vec2 off = vec2(n.x, n.z) * vec2(1.0, 1.6) * clamp(k * 3.5, 6., 90.) * (1. - 0.4 * D);
  if (uHasRefl > 0.5) {
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i = -2; i <= 3; i++){ float wt = 1. - abs(float(i) - 0.5) / 4.; vec2 uv = (frag + off + vec2(0., float(i) * (2. + 6.*length(n.xz)) )) / uRes; uv = clamp(uv, vec2(0.001), vec2(0.999)); acc += texture(uRefl, uv).rgb * wt; wsum += wt; }
    refl = acc / wsum;
  } else refl = mix(uSkyLo, uSkyHi, clamp(Rv.y * 2.2, 0., 1.));
  // the water body: deep lapis-teal, lighter toward the sun side; the riverbed shows in clear close water
  vec3 sunD = normalize(vec3((uSunPx.x - uRes.x*0.5 - px) / f, (hy - uSunPx.y) / f, 1.));
  vec3 deep = vec3(0.035, 0.20, 0.27), mid = vec3(0.08, 0.40, 0.45);
  float sss = pow(clamp(dot(vec3(V.x, 0., V.z)*0.7 + vec3(0.,0.3,0.), sunD), 0., 1.), 3.);
  vec3 body = mix(deep, mid, 0.35 + 0.35 * sss + 0.25 * cur);
  if (uBed > 0.01) {
    vec2 bp = P * 1.3 + n.xz * 0.6;
    float c1 = abs(fbm3(bp + vec2(t*0.25, -t*0.2)) ), c2 = abs(fbm3(bp*1.7 - vec2(t*0.2, t*0.3)));
    float caus = pow(clamp(1. - c1*6., 0., 1.), 3.) + 0.6*pow(clamp(1. - c2*6., 0., 1.), 3.);
    vec3 bed = mix(vec3(0.42, 0.36, 0.22), vec3(0.20, 0.30, 0.18), smoothstep(-.3, .4, fbm3(P*0.35)));
    bed += vec3(1.0, 0.95, 0.7) * caus * 0.35;
    float vis = uBed * clamp(cosT * 1.3 - 0.15, 0., 1.);
    body = mix(body, bed * 0.85, vis * 0.75);
  }
  // pigment colours: thin = rose-violet over the blue, dense = carnelian, the core near black-red
  vec3 thin = vec3(0.50, 0.10, 0.22), dense = vec3(0.64, 0.035, 0.055), core = vec3(0.26, 0.008, 0.02);
  // under thin pigment the blue body turns a deep maroon-violet first (ink sinking through clear water), then the red
  // rises to the surface; the mix is uneven (fil/str), so the two waters braid instead of meeting along a line
  vec3 murk = mix(body * vec3(0.55, 0.35, 0.62), vec3(0.24, 0.05, 0.16), 0.55);
  float sink = smoothstep(0.02, 0.35, D) * (1. - smoothstep(0.45, 0.8, D));
  body = mix(body, murk, sink * clamp(0.55 + 0.6 * fil, 0., 1.));
  vec3 pig = mix(thin, dense, smoothstep(0.12, 0.7, D));
  pig = mix(pig, core, smoothstep(0.6, 1.0, D) * clamp(0.25 + 0.9*str + 0.6*fil, 0., 1.) * (0.75 + 0.25*uOmin));
  pig *= 0.9 + 0.45 * clamp(fil, -0.4, 0.6) + 0.35 * clamp(-str, -0.3, 0.5);
  body = mix(body, pig, smoothstep(0.0, 0.5, D));
  // the surface of the blood: the sky reflects through a red film
  refl = mix(refl, refl * vec3(1.0, 0.42, 0.38), D * 0.75);
  vec3 c = mix(body, refl, F * (1. - 0.45*D));
  // sheen streaks: long bright slicks drifting with the current (the sky caught on smoother water), on red and blue
  float sl = fbm3(vec2(X*0.06, (Z + uFlow*t*3.2)*0.010) + vec2(9.1, 2.)) ;
  float streak = smoothstep(0.16, 0.3, sl) * (1. - smoothstep(0.3, 0.45, sl));
  c += refl * streak * (0.10 + 0.10 * D) * far_s(fp);
  // sun: a hot specular lobe (the glitter path) and a broad sheen
  float sd = max(dot(Rv, sunD), 0.);
  vec3 sunC = mix(vec3(1.0, 0.92, 0.72), vec3(1.0, 0.62, 0.45), D);
  float far_ = 1. / (1. + fp * 1.6);
  c += sunC * (pow(sd, 900.) * 6. * far_ + pow(sd, 90.) * 0.5 + pow(sd, 12.) * 0.07) * (1. - 0.4*uOmin);
  // travelling glints: tiny sparks riding the ripple crests, brighter toward the sun, a little denser on the blood
  float gk = gn(P * vec2(2.3, 1.1) + vec2(t*0.9, -t*1.7)) * gn(P * vec2(1.3, 2.9) - vec2(t*1.1, t*0.8));
  float glint = smoothstep(0.08, 0.16, gk) * far_s(fp) * smoothstep(0.006, 0.04, fp);
  c += sunC * glint * (0.25 + 1.2 * pow(sd, 6.)) * (0.6 + 0.5*D);
  // the hot rim of the tide: thin bright line where the gradient of D is steep
  float g = clamp(fwidth(D) * 3.5, 0., 1.);
  c += vec3(1.0, 0.32, 0.18) * g * 0.35 * (1. - smoothstep(0.5, 1.0, D));
  // shallows and the wet edge along the banks
  float sh = smoothstep(5., 0., dB);
  c = mix(c, c * vec3(0.75, 0.82, 0.70) + vec3(0.05, 0.05, 0.02), sh * 0.45);
  c += vec3(0.9, 0.85, 0.7) * smoothstep(1.2, 0.2, dB) * 0.18 * (1. - D);
  // atmospheric haze with distance (as egHaze, a little weaker over water)
  float hzA = clamp(1. - exp(-(Z - camZ) / 3200.), 0., 1.) * 0.7;
  c = mix(c, uHaze, hzA * 0.8);
  c = 1. - exp(-max(c, 0.) * 1.25);    // soft shoulder for the highlights
  c = pow(c, vec3(0.97));
  outC = vec4(c * aM, aM);
}`;
function egWaterInit() {
    if (EGW.ok !== null) return EGW.ok;
    try {
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const gl = cv.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false, alpha: true });
        if (!gl) return EGW.ok = false;
        const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
        const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, EGW_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, EGW_FS)); gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
        gl.useProgram(pr);
        const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
        const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        for (const n of ['uPS', 'uRes', 'uCam', 'uCam2', 'uT', 'uFront', 'uFrontW', 'uTend', 'uFlow', 'uChop', 'uBed', 'uOmin', 'uRW', 'uHasRefl', 'uPlume', 'uClear', 'uBloom', 'uNB', 'uSunPx', 'uRefl', 'uSkyHi', 'uSkyLo', 'uHaze']) EGW.loc[n] = gl.getUniformLocation(pr, n);
        Object.assign(EGW, { gl, cv, prog: pr, tex });
        return EGW.ok = true;
    } catch (err) { console.error('egWaterInit', err); window.__egWaterErr = String(err); return EGW.ok = false; }
}
function egRGB(h) { const c = col(h); const m = /rgba?\(([^)]+)\)/.exec(c); if (m) { const v = m[1].split(',').map(Number); return [v[0] / 255, v[1] / 255, v[2] / 255]; } const x = h.replace('#', ''); return [parseInt(x.slice(0, 2), 16) / 255, parseInt(x.slice(2, 4), 16) / 255, parseInt(x.slice(4, 6), 16) / 255]; }
// the mirror texture: sky and cliffs flipped about the horizon, objects near the river drawn with the mirrored projection
function egMirrorTex(cam, t, o, obs, front) {
    const c = pooled('egMirror', W, H), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
    x.save(); x.translate(0, 2 * cam.hy); x.scale(1, -1); egSky(x, cam, t, o); egHorizon(x, cam, t, o); x.restore();
    if (obs) {
        EG_MIRROR = true;
        try {
            const zFar = cam.z + 6000;
            for (const ob of obs) {
                if (ob.Z > zFar || ob.Z < cam.z + 8) continue;
                const dist = Math.abs(ob.X - egRiverX(ob.Z)) - EG_RW / 2;
                if (ob.type !== 'boat' && dist > (ob.type === 'pylon' || ob.type === 'obelisk' || ob.type === 'colossus' ? 260 : 120)) continue;
                switch (ob.type) {
                    case 'house': egHouse(x, cam, ob, t); break;
                    case 'pylon': egPylon(x, cam, ob, t); break;
                    case 'obelisk': egObelisk(x, cam, ob, t); break;
                    case 'colossus': egColossus(x, cam, ob, t); break;
                    case 'hall': egHall(x, cam, ob, t); break;
                    case 'palm': egPalm(x, cam, ob, t); break;
                    case 'tree': if (typeof egTree === 'function') egTree(x, cam, ob, t); break;
                    case 'boat': egBoat(x, cam, ob, t, front); break;
                }
            }
            if (o.mirrorExtra) o.mirrorExtra(x);
        } finally { EG_MIRROR = false; }
    }
    // the reflection is darker than the scene, and a little cooler
    x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(206,200,206)'; x.fillRect(0, cam.hy, W, H - cam.hy); x.globalCompositeOperation = 'source-over';
    return c;
}
function egWaterGL(ctx, cam, t, o = {}, obs = null) {
    if (!egWaterInit()) return false;
    const gl = EGW.gl, L = EGW.loc, front = o.front ? o.front(t) : Infinity;
    const mt = o.reflTex !== false ? egMirrorTex(cam, t, o, obs, front) : null;
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(EGW.prog);
    if (mt) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, EGW.tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mt); gl.uniform1i(L.uRefl, 0); }
    gl.uniform2f(L.uRes, W, H); gl.uniform4f(L.uCam, cam.x, cam.z, cam.h, cam.f); gl.uniform2f(L.uCam2, cam.hy, cam.px || 0); gl.uniform1f(L.uT, t);
    gl.uniform1f(L.uFront, front < 1e8 ? front : 1e9); gl.uniform1f(L.uFrontW, o.frontW ?? 160); gl.uniform1f(L.uTend, o.tendril ?? 140); gl.uniform1f(L.uFlow, o.flow ?? 1.4);
    gl.uniform1f(L.uChop, o.chop ?? 1); gl.uniform1f(L.uBed, o.bed ?? 0); gl.uniform1f(L.uOmin, o.ominous || 0); gl.uniform1f(L.uRW, EG_RW); gl.uniform1f(L.uHasRefl, mt ? 1 : 0);
    gl.uniform1f(L.uPlume, o.plume ?? 600); gl.uniform1f(L.uClear, 0); gl.uniform1f(L.uPS, o.pigScale ?? 1);
    const bl = new Float32Array(32), B = o.blooms || []; for (let i = 0; i < Math.min(8, B.length); i++) bl.set(B[i], i * 4);
    gl.uniform4fv(L.uBloom, bl); gl.uniform1i(L.uNB, Math.min(8, B.length));
    const sunX = (o.sunX ?? 250) + (cam.px || 0) * 0.15, sunY = cam.hy - (o.sunH ?? 170); gl.uniform2f(L.uSunPx, sunX, sunY);
    gl.uniform3fv(L.uSkyHi, egRGB('#2a4a8a')); gl.uniform3fv(L.uSkyLo, egRGB('#f0c080')); gl.uniform3fv(L.uHaze, egRGB(o.waterHaze || '#e8c49a'));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(EGW.cv, 0, 0); ctx.restore();
    return true;
}
