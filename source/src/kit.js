/* The things on the table. Everything is made here from numbers: no model or image files.
   One unit is about 10 cm. A dish stands on y = 0 with its middle at 0, 0. */
import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {SimplexNoise} from "three/examples/jsm/math/SimplexNoise.js";

export const rnd = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sn = new SimplexNoise({random: rnd(11)});
const N = (x, y, z) => sn.noise3d(x, y, z);
const V = (x, y, z) => new T.Vector3(x, y, z), C = (c) => new T.Color(c), mix = (a, b, t) => C(a).lerp(C(b), Math.max(0, Math.min(1, t)));
const {PI, sin, cos, sqrt, abs, max, min, hypot, atan2} = Math, TAU = PI * 2;

/* ── the few materials that everything shares; colours sit on the corners ── */
export const M = {
  clay: new T.MeshStandardMaterial({vertexColors: true, roughness: .78}),
  soft: new T.MeshPhysicalMaterial({vertexColors: true, roughness: .62, clearcoat: .25, clearcoatRoughness: .5}),
  gloss: new T.MeshPhysicalMaterial({vertexColors: true, roughness: .3, clearcoat: 1, clearcoatRoughness: .12}),
  china: new T.MeshPhysicalMaterial({vertexColors: true, roughness: .22, clearcoat: 1, clearcoatRoughness: .06}),
  metal: new T.MeshStandardMaterial({vertexColors: true, roughness: .28, metalness: 1}),
  glass: new T.MeshPhysicalMaterial({vertexColors: true, transparent: true, opacity: .26, roughness: .03, clearcoat: 1, clearcoatRoughness: .02, depthWrite: false, envMapIntensity: 1.6}),
};

/* paint = [turns around × repeats, where on the band 0…1, which pattern], ink = its colour */
M.china.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 paint;attribute vec3 ink;varying vec3 vPaint;varying vec3 vInk;").replace("#include <color_vertex>", "#include <color_vertex>\nvPaint=paint;vInk=ink;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vPaint;varying vec3 vInk;
float sm(float d,float w){return 1.-smoothstep(-w,w,d);}
float petal(vec2 p,float a,float l,float b){float c=cos(a),s=sin(a);p=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);p.x-=l*.5;return length(vec2(p.x/(l*.5),p.y/(b*(1.-.35*p.x/(l*.5)))))-1.;}`)
    .replace("#include <color_fragment>", `#include <color_fragment>
if(vPaint.z>.5){
  float u=vPaint.x,v=vPaint.y,w=max(fwidth(v),.004);vec3 base=diffuseColor.rgb,c=base,ink=vInk,ink2=mix(ink,vec3(1.,.72,.12),.85);
  if(vPaint.z<1.5){                                            // a plate: rim, scallops with a flower in each, a thin line inside
    vec2 q=vec2(fract(u)-.5,(v-.5));float ax=max(fwidth(u)*1.2,.004);
    float arc=length(vec2(q.x*1.02,(v-.12)*.62))-.47;float line=abs(arc)-.035;
    c=mix(c,ink,sm(line,ax*.8)*step(.1,v)*step(v,.93));
    vec2 f=vec2(q.x*2.1,(v-.42)*1.35);float d=9.;for(int i=0;i<5;i++)d=min(d,petal(f,1.5708+6.28318*float(i)/5.,.36,.115));
    c=mix(c,mix(ink,vec3(1.),.12),sm(d,ax*7.));c=mix(c,ink2,sm(length(f)-.105,ax*2.4));
    vec2 g=vec2(fract(u+.5)-.5,v-.74);c=mix(c,ink2,sm(length(vec2(g.x*2.1,g.y*1.35))-.085,ax*2.4));
    c=mix(c,ink,sm(.9-v,w)*step(v,1.01));c=mix(c,ink,sm(abs(v-.03)-.022,w));
  }else if(vPaint.z<2.5){                                      // a bowl or cup: a band of flowers and leaves between two lines
    float ax=max(fwidth(u)*1.2,.004);vec2 q=vec2(fract(u)-.5,v-.5);
    vec2 f=vec2(q.x*2.,q.y*1.5);float d=9.;for(int i=0;i<6;i++)d=min(d,petal(f,6.28318*float(i)/6.,.46,.15));
    c=mix(c,ink,sm(d,ax*6.));c=mix(c,ink2,sm(length(f)-.14,ax*2.4));
    vec2 g=vec2((fract(u+.5)-.5)*2.,q.y*1.5);float e=min(petal(g,.9,.36,.09),min(petal(g,2.24,.36,.09),min(petal(g,4.04,.36,.09),petal(g,5.38,.36,.09))));c=mix(c,mix(ink,vec3(.1,.55,.35),.7),sm(e,ax*7.));
    c=mix(c,ink,sm(abs(v-.02)-.03,w));c=mix(c,ink,sm(abs(v-.98)-.03,w));if(v<-.02||v>1.02)c=base;
  }
  diffuseColor.rgb=c;
}`);
};
M.china.customProgramCacheKey = () => "china2";
/* glass shows at its edges, not in the middle */
M.glass.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.2);diffuseColor.a=mix(.07,.72,fr);\n#include <opaque_fragment>"); };
const paint = (g, kind, ink, fn) => { const p = g.attributes.position, a = new Float32Array(p.count * 3), b = new Float32Array(p.count * 3), c = C(ink); for (let i = 0; i < p.count; i++) { const [u, v, on] = fn(p.getX(i), p.getY(i), p.getZ(i), i); a[i * 3] = u; a[i * 3 + 1] = v; a[i * 3 + 2] = on ? kind : 0; b[i * 3] = c.r; b[i * 3 + 1] = c.g; b[i * 3 + 2] = c.b; } g.setAttribute("paint", new T.BufferAttribute(a, 3)); g.setAttribute("ink", new T.BufferAttribute(b, 3)); g.userData.pattern = true; return g; };

/* ── shapes ── */
const at = (g, {p = [0, 0, 0], r = [0, 0, 0], s = 1} = {}) => g.applyMatrix4(new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), typeof s === "number" ? V(s, s, s) : V(...s)));
/* turned on a wheel: [radius, height] from the middle underneath, over the edge, back to the middle */
export function turned(pts, seg = 56, smooth = 6) {
  const c = new T.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0)), false, "centripetal"), q = c.getPoints((pts.length - 1) * smooth).map((v) => new T.Vector2(max(0, v.x), v.y));
  return new T.LatheGeometry(q, seg);
}
function bumpy(g, amp, freq, seed = 0, keep = 0) { // pushes every corner in or out a little
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = amp * (N(x * freq + seed, y * freq, z * freq) + .5 * N(x * freq * 2.1, y * freq * 2.1 + seed, z * freq * 2.1)) * (keep && y < keep ? 0 : 1); p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d); }
  g.computeVertexNormals(); return g;
}
const ball = (r, w = 20, h = 14) => new T.SphereGeometry(r, w, h);
const blob = (r, amp, freq, seed, d = 3) => { const g = new T.IcosahedronGeometry(r, d * 3 + 2); return bumpy(weld(g), amp, freq, seed); };
function weld(g) { // one normal per place, so that round things look round
  const p = g.attributes.position, key = new Map(), idx = [], out = [];
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; let j = key.get(k); if (j === undefined) { j = out.length / 3; key.set(k, j); out.push(p.getX(i), p.getY(i), p.getZ(i)); } idx.push(j); }
  const o = new T.BufferGeometry(); o.setAttribute("position", new T.Float32BufferAttribute(out, 3)); o.setIndex(idx); o.computeVertexNormals(); return o;
}
const tube = (pts, r, seg = 40, sides = 8, closed = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p)), closed), seg, r, sides, closed);
const box = (w, h, d, r = .06, s = 2) => new RoundedBoxGeometry(w, h, d, s, r);
const disc = (r, h, seg = 36, bevel = .3) => turned([[0, 0], [r * .7, 0], [r * (1 - bevel * .12), 0], [r, h * .35], [r, h * .65], [r * (1 - bevel * .12), h], [r * .7, h], [0, h]], seg, 1);

/* ── a dish: put parts in, get one mesh per material out ── */
export class Dish {
  constructor() { this.parts = {}; this.hot = 0; this.top = .5; }
  add(kind, g, colour, place) {
    const pattern = kind === "china" && g.userData.pattern;
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal" && !(pattern && /^(paint|ink)$/.test(k))) g.deleteAttribute(k);
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    const p = g.attributes.position, a = new Float32Array(p.count * 3), fixed = typeof colour === "function" ? null : C(colour);
    for (let i = 0; i < p.count; i++) { const c = fixed || C(colour(p.getX(i), p.getY(i), p.getZ(i), i)); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute("color", new T.BufferAttribute(a, 3));
    if (kind === "china" && !pattern) { g.setAttribute("paint", new T.BufferAttribute(new Float32Array(p.count * 3), 3)); g.setAttribute("ink", new T.BufferAttribute(new Float32Array(p.count * 3), 3)); }
    if (place) at(g, place); (this.parts[kind] ||= []).push(g); return this;
  }
  build() {
    const o = new T.Group();
    for (const [k, list] of Object.entries(this.parts)) { const m = new T.Mesh(mergeGeometries(list), M[k]); m.castShadow = k !== "glass"; m.receiveShadow = k !== "glass"; if (k === "glass") m.renderOrder = 3; o.add(m); }
    o.userData = {hot: this.hot, top: this.top}; return o;
  }
}

/* ── crockery ── */
const PINK = "#ff8fb0", GREEN = "#22a06b", YOLK = "#ffb51f", BLUE = "#2f7fe0", WHITE = "#ffffff";
/* a melamine plate: a plain colour, with a ring and dots painted near the edge */
export function plate(d, r = 1, colour = WHITE, ring = null, y = 0, repeat = 14) {
  const P = [[0, .035], [.5, .035], [.58, 0], [.66, 0], [.7, .035], [.86, .09], [.985, .15], [1.01, .175], [.985, .19], [.86, .135], [.7, .082], [.58, .07], [0, .07]], seg = 64, sm = 3, rows = (P.length - 1) * sm;
  const g = turned(P.map(([a, b]) => [a * r, b * (r < .7 ? .85 : 1)]), seg, sm);
  if (ring) paint(g, 1, ring, (x, yy, z, i) => { const row = i % (rows + 1), q = hypot(x, z) / r; return [Math.floor(i / (rows + 1)) / seg * repeat, (q - .69) / .32, row >= 7.2 * sm && q > .6]; });
  d.add("china", g, colour, {p: [0, y, 0]}); return d;
}
export function bowl(d, r = .78, h = .52, colour = WHITE, ring = PINK, inside = null) {
  const P = [[0, .05], [.3 * r, .05], [.36 * r, 0], [.44 * r, 0], [.47 * r, .05], [.74 * r, h * .3], [.94 * r, h * .72], [1.0 * r, h], [.955 * r, h * 1.01], [.88 * r, h * .72], [.66 * r, h * .32], [.4 * r, .11], [0, .1]], seg = 60, sm = 4, rows = (P.length - 1) * sm, rep = Math.round(r * 13);
  const g = turned(P, seg, sm); paint(g, 2, ring, (x, y, z, i) => { const row = i % (rows + 1); return [Math.floor(i / (rows + 1)) / seg * rep, (y / h - .34) / .5, row > 4.5 * sm && row < 7.1 * sm]; });
  d.add("china", g, (x, y, z, i) => { const row = i % (rows + 1); return y > h * .955 ? C(ring) : C(inside && row > 7.5 * sm ? inside : colour); });
  return d;
}
function spoon(d, x, z, turn, fork = false, len = 1.15) {
  const steel = "#d9dee2", pl = {p: [x, .03, z], r: [0, turn, 0]};
  d.add("metal", at(tube([[0, .02, len * .5], [0, .05, len * .1], [0, .03, -len * .2]], .035, 20, 8), {s: [1.35, .7, 1]}), steel, pl);
  if (fork) { d.add("metal", at(box(.2, .03, .16, .014), {p: [0, .03, -len * .27]}), steel, pl); for (const k of [-.075, -.025, .025, .075]) d.add("metal", at(box(.026, .026, .24, .011), {p: [k, .035, -len * .43]}), steel, pl); }
  else d.add("metal", at(ball(.15, 20, 12), {s: [1, .22, 1.45], p: [0, .035, -len * .37]}), steel, pl);
}

/* ── food ── */
function rice(d, r = .42, h = .3, x = 0, z = 0, y = .07, seed = 1, tint = "#fffdf6") {
  const R = rnd(seed * 97), g = at(new T.SphereGeometry(1, 32, 14, 0, TAU, 0, PI / 2), {s: [r, h, r]}); bumpy(g, .012, 9, seed);
  d.add("clay", g, tint, {p: [x, y, z]});
  for (let i = 0; i < 150; i++) { const a = R() * TAU, u = sqrt(R()) * 1.02, th = u * PI / 2, gx = sin(th) * cos(a), gz = sin(th) * sin(a), gy = cos(th); const q = at(new T.CapsuleGeometry(.0142, .036, 1, 4), {r: [R() * 3, R() * 3, R() * 3], p: [x + gx * r * 1.005, y + max(.012, gy * h * 1.01), z + gz * r * 1.005]}); d.add("clay", q, mix(tint, "#efe6d2", R() * .45)); }
}
function halfEgg(d, x, y, z, s = 1, tilt = [0, 0, 0], soft = false) {
  const g = at(ball(.235 * s, 30, 18), {s: [.84, .62, 1.08]}), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .045 * s) p.setY(i, .045 * s + (p.getY(i) - .045 * s) * .05); g.computeVertexNormals();
  const pl = {p: [x, y, z], r: tilt}; d.add("soft", g, "#fffefa", pl); d.add("gloss", at(ball(.115 * s, 22, 14), {s: [1, .5, 1.05], p: [0, .04 * s, .012 * s]}), soft ? "#ff9d0a" : "#ffb21a", pl);
}
function cucumber(d, x, y, z, r = .17, tilt = [0, 0, 0]) {
  const g = disc(r, .045, 30, .5); d.add("soft", g, (px, py, pz) => { const q = hypot(px, pz) / r, a = atan2(pz, px); return q > .9 ? C("#2f8f4a") : q > .8 ? C("#bfe69a") : q > .34 && q < .62 && sin(a * 7) > .55 ? C("#f3f8cf") : C("#dcf3b4"); }, {p: [x, y, z], r: tilt});
}
function leafy(d, rx, rz, colour, y = .1, seed = 3, turn = 0) { // a piece of banana leaf
  const n = 96, m = 12, pos = [], idx = []; pos.push(0, .015, 0);
  for (let j = 1; j <= m; j++) for (let i = 0; i < n; i++) { const a = i / n * TAU, q = j / m, w = 1 + .05 * sin(a * 2 + seed) + .03 * sin(a * 5 + seed * 2) + .012 * sin(a * 23); pos.push(cos(a) * rx * q * w, .02 * sin(a * 9 + q * 5) * q + q * q * .07 + .012 * sin(q * 30 + a), sin(a) * rz * q * w); }
  for (let i = 0; i < n; i++) idx.push(0, 1 + (i + 1) % n, 1 + i); for (let j = 1; j < m; j++) for (let i = 0; i < n; i++) { const a = 1 + (j - 1) * n + i, b = 1 + (j - 1) * n + (i + 1) % n, c = a + n, e = b + n; idx.push(a, b, c, b, e, c); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  d.add("gloss", g, (x, yy, z) => abs(z) < .03 ? C("#8fce6a") : mix(colour, "#14703a", .5 + .5 * sin(x * 42 + abs(z) * 18)), {p: [0, y, 0], r: [0, turn, 0]});
}
const sauce = (d, x, y, z, r, h, colour, seed = 2) => { const g = at(new T.SphereGeometry(1, 34, 16, 0, TAU, 0, PI / 2), {s: [r, h, r * .9]}); bumpy(g, .05 * r / .2, 6, seed); d.add("gloss", g, (a, b, c) => mix(colour, "#5e0d06", .35 + .5 * N(a * 13, b * 13, c * 13)), {p: [x, y, z]}); };

export const FOOD = {
  nasilemak() {
    const d = new Dish(), R = rnd(5); d.hot = 1; d.top = .55; plate(d, 1, "#ffd9e4", "#ff7fa6"); leafy(d, .8, .74, "#2f9a50", .085, 2, .5);
    rice(d, .4, .33, -.12, -.12, .12, 2); halfEgg(d, .4, .21, -.2, 1.02, [.12, .5, -.1]); cucumber(d, -.34, .17, .4, .17, [.25, .2, .1]); cucumber(d, -.13, .2, .48, .17, [.3, .8, -.08]); cucumber(d, .09, .17, .51, .165, [.2, 0, .12]);
    sauce(d, .34, .13, .22, .23, .13, "#c8200f", 4);
    for (let i = 0; i < 10; i++) { const a = R() * TAU, q = R() * .16; d.add("soft", at(ball(.05, 12, 8), {s: [1.35, .95, .95]}), mix("#d58a45", "#b5642a", R()), {p: [-.55 + cos(a) * q, .16 + R() * .06, .1 + sin(a) * q * 1.3], r: [R(), R() * 6, R()]}); }
    for (let i = 0; i < 11; i++) { const a = R() * TAU, k = R() * .05; d.add("soft", at(tube([[-.12, 0, 0], [-.02, .03 + k, .02], [.12, .01, -.02]], .017, 10, 6), {s: [1, 1, 1.4]}), mix("#b98a55", "#7d5530", R()), {p: [.1 + (R() - .5) * .3, .19 + R() * .07, -.52 + (R() - .5) * .14], r: [0, a, R() * .4]}); }
    return d.build();
  },
  roti() {
    const d = new Dish(); d.hot = .7; d.top = .35; plate(d, 1, "#fff0c2", "#ff8a1f");
    const n = 84, m = 22, pos = [], idx = [], top = (a, q) => { const x = cos(a) * q, z = sin(a) * q, sp = .5 + .5 * sin((a / TAU + q * 4.2) * TAU); return .055 + .055 * sqrt(max(0, 1 - q ** 7)) + .034 * sp * min(1, q * 3) * (1 - q ** 5) + .026 * N(x * 3.4, 4, z * 3.4) + .013 * N(x * 11, 9, z * 11); };
    for (const f of [1, 0]) { const o = pos.length / 3; pos.push(0, f ? top(0, 0) : 0, 0); for (let j = 1; j <= m; j++) for (let i = 0; i < n; i++) { const a = i / n * TAU, q = j / m, w = .64 * (1 + .05 * N(cos(a) * 1.4, 7, sin(a) * 1.4) + .016 * N(cos(a) * 7, 2, sin(a) * 7)); pos.push(cos(a) * w * q * 1.04, f ? (j === m ? .03 : top(a, q)) : 0, sin(a) * w * q * .96); }
      const T3 = (a, b, c) => f ? idx.push(a, b, c) : idx.push(a, c, b); for (let i = 0; i < n; i++) T3(o, o + 1 + (i + 1) % n, o + 1 + i); for (let j = 1; j < m; j++) for (let i = 0; i < n; i++) { const a = o + 1 + (j - 1) * n + i, b = o + 1 + (j - 1) * n + (i + 1) % n; T3(a, b, a + n); T3(b, b + n, a + n); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    d.add("soft", g, (x, y, z) => { const k = N(x * 4.2, 1, z * 4.2) + .55 * N(x * 10, 5, z * 10) + .3 * N(x * 24, 8, z * 24); return k > .34 ? mix("#d38b3a", "#8a4a17", (k - .34) * 1.7) : mix("#fbe0a6", "#eab765", .35 + k * .9 + (y - .1) * 2.4); }, {p: [-.17, .075, -.05]});
    const b = new Dish(); bowl(b, .33, .24, "#ffffff", "#ff8a1f"); for (const k in b.parts) for (const q of b.parts[k]) (d.parts[k] ||= []).push(at(q, {p: [.62, .1, .32]}));
    d.add("gloss", disc(.27, .03, 34), (x, y, z) => mix("#f7b02a", "#d8601a", .45 + .9 * N(x * 9, 2, z * 9)), {p: [.62, .27, .32]});
    return d.build();
  },
  currymee() {
    const d = new Dish(), R = rnd(9); d.hot = 1; d.top = .8; bowl(d, .92, .6, "#ffffff", "#2f7fe0", "#fff4e4");
    d.add("gloss", disc(.83, .04, 60), (x, y, z) => { const n = N(x * 5, 3, z * 5); return n > .42 ? C("#ffb13d") : mix("#f07f1d", "#d65310", .5 + n * .7); }, {p: [0, .43, 0]});
    for (let k = 0; k < 15; k++) { const a0 = R() * TAU, r0 = .16 + R() * .24, cx = -.1 + (R() - .5) * .3, cz = .04 + (R() - .5) * .3, q = []; for (let i = 0; i < 12; i++) { const a = a0 + i / 12 * TAU; q.push([cx + cos(a) * r0 * (1 + .2 * sin(a * 2 + k)), .47 + k * .009 + .028 * sin(a * 3 + k), cz + sin(a) * r0 * .8]); } d.add("soft", tube(q, .027, 40, 6, true), mix("#ffe28a", "#f7cb55", R())); }
    for (const [x, z, t] of [[.44, -.3, .3], [.56, .02, 1], [.3, -.52, 2]]) d.add("soft", bumpy(box(.25, .2, .25, .07, 3), .02, 7, t), (a, b, c) => mix("#e9a54b", "#b56a22", .5 + .9 * N(a * 7, b * 7, c * 7)), {p: [x, .52, z], r: [.2, t, .15]});
    halfEgg(d, -.42, .56, -.36, .95, [.15, .6, .12], true);
    for (const [x, z, t] of [[.2, .46, 2.6], [.44, .32, 3.4]]) { const p = []; for (let i = 0; i <= 10; i++) { const a = -.5 + i / 10 * 3.4; p.push([cos(a) * .17, .03 * sin(i), sin(a) * .17]); } const g = tube(p, .072, 34, 10); const q = g.attributes.position; d.add("gloss", g, (a, b, c) => { const an = atan2(c, a); return sin(an * 9) > .35 ? C("#ff6a33") : C("#ffc0a0"); }, {p: [x, .55, z], r: [0, t, 0]}); }
    for (let i = 0; i < 16; i++) { const a = R() * TAU, q = sqrt(R()) * .62; d.add("soft", disc(.035 + R() * .02, .02, 10), mix("#3fae4f", "#1f7f3a", R()), {p: [cos(a) * q, .55 + R() * .05, sin(a) * q], r: [R() * .6, 0, R() * .6]}); }
    for (const k of [0, .13]) d.add("soft", at(new T.CylinderGeometry(.026, .038, 2.15, 10), {r: [0, 0, PI / 2]}), (x) => x > .62 ? C("#c8200f") : C("#8b3a1c"), {p: [.12, .66 + k * .1, -.34 + k], r: [0, .5 - k * .6, .04]});
    return d.build();
  },
  chickenrice() {
    const d = new Dish(); d.hot = .7; d.top = .5; plate(d, 1, "#d8f3e4", "#1fa06a"); rice(d, .37, .33, -.36, -.22, .08, 4, "#fff3cf");
    for (let i = 0; i < 8; i++) { const g = bumpy(box(.13, .2, .6, .05, 3), .01, 7, i * 3); d.add("soft", g, (x, y, z) => y > .062 ? mix("#f7d58c", "#dd9a45", .3 + .8 * N(x * 5 + i * .3, 1, z * 5)) : mix("#fffaf0", "#f0dcc4", .4 + .7 * N(x * 9, y * 9 + i, z * 7)), {p: [-.02 + i * .098, .19, .24 - i * .05], r: [0, .47, -.42]}); }
    for (let i = 0; i < 5; i++) cucumber(d, -.6 + i * .15, .13, .42 + i * .035, .145, [.3, .3 * i, .12]);
    const b = new Dish(); bowl(b, .23, .17, "#ffffff", "#ff7f3f"); for (const k in b.parts) for (const g of b.parts[k]) (d.parts[k] ||= []).push(at(g, {p: [.38, .1, -.56]})); d.add("gloss", disc(.185, .03, 26), "#e2360f", {p: [.38, .21, -.56]});
    return d.build();
  },
  satay() {
    const d = new Dish(), R = rnd(21); d.hot = .6; d.top = .4; plate(d, 1, "#c9ecff", "#2f8fe0");
    for (let i = 0; i < 5; i++) { const a = -.62 + i * .27, pl = {p: [-.2, .17 + (i % 2) * .05, -.02], r: [0, a, .03]}; d.add("clay", at(new T.CylinderGeometry(.017, .017, 1.75, 7), {r: [0, 0, PI / 2], p: [.1, 0, 0]}), "#e3bd82", pl); for (let k = 0; k < 4; k++) d.add("gloss", at(bumpy(at(ball(.105, 18, 12), {s: [1.12, .82, 1]}), .028, 7, i * 5 + k), {p: [.12 + k * .19, 0, (R() - .5) * .02]}), (x, y, z) => mix("#d98a34", "#5f2a0c", .42 + 1.1 * N(x * 8, y * 8 + i, z * 8) + (y > .05 ? .15 : 0)), pl); }
    const b = new Dish(); bowl(b, .31, .22, "#ffffff", "#2f8fe0"); for (const k in b.parts) for (const g of b.parts[k]) (d.parts[k] ||= []).push(at(g, {p: [-.52, .09, .38]})); d.add("gloss", disc(.255, .04, 30), (x, y, z) => mix("#b8622a", "#8a3d12", .5 + 1.2 * N(x * 18, 1, z * 18)), {p: [-.52, .235, .38]});
    for (const [x, z] of [[-.62, -.32], [-.46, -.5], [-.72, -.08]]) d.add("soft", box(.15, .12, .15, .03), (a, b, c) => b > .03 ? C("#3f9a4c") : C("#d9f0b0"), {p: [x, .16, z], r: [0, x * 9, 0]});
    return d.build();
  },
  kayatoast() {
    const d = new Dish(); d.top = .45; plate(d, 1, "#ffffff", "#2f9e6a");
    for (const [x, z, a, y] of [[-.26, -.2, .35, .09], [.02, .16, .2, .2]]) { const pl = {p: [x, y, z], r: [y > .1 ? .1 : 0, a, y > .1 ? -.12 : 0]}; for (const k of [0, 1]) d.add("clay", bumpy(at(box(.86, .1, .5, .045, 3), {p: [0, .05 + k * .2, 0]}), .006, 12, k + x), (px, py, pz) => { const e = max(abs(px) / .43, abs(pz) / .25); return e > .93 ? C("#9c5a22") : mix("#f1c277", "#bf7a32", .35 + .7 * N(px * 7, k, pz * 7)); }, pl); d.add("gloss", at(box(.83, .045, .48, .02), {p: [0, .125, 0]}), "#8fae3a", pl); d.add("gloss", at(box(.6, .06, .36, .025), {p: [.05, .165, .03]}), "#ffe27a", pl); }
    const b = new Dish(); bowl(b, .34, .2, "#ffffff", "#2f9e6a"); for (const k in b.parts) for (const g of b.parts[k]) (d.parts[k] ||= []).push(at(g, {p: [.6, .1, -.36]})); d.add("gloss", bumpy(disc(.28, .04, 34), .01, 5, 1), "#fffdf3", {p: [.6, .235, -.36]});
    for (const [x, z] of [[.53, -.31], [.68, -.42]]) d.add("gloss", at(ball(.105, 20, 12), {s: [1, .55, 1]}), "#ff9408", {p: [x, .275, z]});
    return d.build();
  },
  tehtarik() {
    const d = new Dish(), R = rnd(4); d.hot = .8; d.top = .95;
    d.add("glass", turned([[0, .02], [.27, .02], [.31, .04], [.335, .2], [.35, .8], [.36, .86], [.33, .86], [.31, .8], [.295, .2], [.27, .09], [0, .08]], 44, 4), "#eefcf7");
    d.add("glass", at(new T.TorusGeometry(.2, .042, 12, 30, PI * 1.15), {r: [0, 0, -PI * .575], s: [.9, 1.15, 1], p: [.35, .44, 0]}), "#eefcf7");
    d.add("soft", turned([[0, .09], [.26, .1], [.288, .2], [.3, .62], [.3, .66], [0, .66]], 40, 3), (x, y) => mix("#b8702f", "#d9995a", (y - .1) * 1.6));
    d.add("clay", at(new T.SphereGeometry(.3, 34, 14, 0, TAU, 0, PI / 2), {s: [1, .4, 1], p: [0, .655, 0]}), "#fbe6c8"); for (let i = 0; i < 80; i++) { const a = R() * TAU, q = sqrt(R()) * .27; d.add("soft", ball(.018 + R() * .03, 9, 6), mix("#fff3df", "#f0d3a6", R()), {p: [cos(a) * q, .66 + .115 * sqrt(max(0, 1 - (q / .3) ** 2)), sin(a) * q]}); }
    return d.build();
  },
  kopi() {
    const d = new Dish(); d.hot = 1; d.top = .55; plate(d, .56, "#ffffff", "#1f9a63");
    const g = turned([[0, .07], [.2, .07], [.23, .06], [.25, .1], [.33, .28], [.375, .5], [.35, .505], [.3, .3], [.2, .14], [0, .13]], 60, 6);
    paint(g, 2, "#12905a", (x, y, z, i) => { const row = i % (9 * 6 + 1); return [Math.floor(i / 55) / 60 * 7, (y - .19) / .22, row > 3.6 * 6 && row < 5.05 * 6]; });
    d.add("china", g, (x, y) => y > .487 ? C("#12905a") : C(WHITE));
    d.add("china", at(new T.TorusGeometry(.12, .032, 12, 26, PI * 1.2), {r: [0, 0, -PI * .6], p: [.35, .3, 0]}), WHITE); d.add("gloss", disc(.325, .02, 40), (x, y, z) => mix("#3a1a0a", "#6b3617", hypot(x, z) / .325 > .86 ? 1 : 0), {p: [0, .4, 0]});
    for (const [g, q] of [[at(tube([[0, .02, .28], [0, .035, 0], [0, .02, -.1]], .018, 14, 7), {s: [1.4, .8, 1]}), 0], [at(ball(.062, 14, 9), {s: [1, .3, 1.5], p: [0, .025, -.17]}), 1]]) d.add("metal", g, "#e3e8ea", {p: [.2, .13, .37], r: [0, 1.15, 0]}); return d.build();
  },
  bubbletea() {
    const d = new Dish(), R = rnd(8); d.top = 1.45;
    d.add("glass", turned([[0, .0], [.24, 0], [.265, .03], [.36, 1.02], [.375, 1.04], [.36, 1.06], [.34, 1.02], [.25, .05], [0, .03]], 44, 4), "#f4fffb");
    d.add("soft", turned([[0, .035], [.24, .04], [.255, .1], [.33, .9], [.33, .93], [0, .93]], 40, 5), (x, y) => mix("#b9763f", "#f1d6b2", (y - .1) * 1.35));
    for (let i = 0; i < 46; i++) { const a = i * 2.399, y = .085 + (i % 5) * .058 + R() * .02, q = .236 + y * .1; d.add("gloss", ball(.034, 12, 9), "#2a1108", {p: [cos(a) * q, y, sin(a) * q]}); }
    d.add("china", turned([[0, 1.045], [.3, 1.045], [.385, 1.04], [.39, 1.06], [.3, 1.07], [0, 1.07]], 44, 3), "#ff7fa6");
    d.add("soft", new T.CylinderGeometry(.052, .052, 1.05, 20, 60), (x, y, z) => sin(y * 24 + atan2(z, x)) > 0 ? C("#12905a") : C("#ffffff"), {p: [.06, 1.2, 0], r: [.05, 0, -.13]}); return d.build();
  },
  banana() {
    const d = new Dish(); d.top = .4;
    for (const [k, turn, lift] of [[0, -.3, .0], [1, .02, .05], [2, .34, .0]]) {
      const n = 46, m = 14, pos = [], idx = [], R = .78, A = 1.02;
      for (let i = 0; i <= n; i++) { const t = i / n, a = -A + t * 2 * A, cx = sin(a) * R, cz = (1 - cos(a)) * R, body = Math.pow(max(0, sin(PI * min(1, t * .93 + .045))), .5), w = .135 * (t < .07 ? .36 + t * 1.6 : t > .955 ? .42 : max(.42, body)); // round the bend, thin at both ends
        for (let j = 0; j < m; j++) { const b = j / m * TAU, e = 1 + .075 * cos(b * 5), o = cos(b) * w * e, u = sin(b) * w * e * .96; pos.push(cx + sin(a) * o * -1, .135 + u + .1 * (1 - cos(a * 1.1)), cz + cos(a) * o); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; idx.push(a, a + m, b, b, a + m, b + m); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); for (const [o, f] of [[0, 1], [n * m, 0]]) for (let j = 1; j < m - 1; j++) f ? idx.push(o, o + j, o + j + 1) : idx.push(o, o + j + 1, o + j); g.setIndex(idx); g.computeVertexNormals();
      d.add("soft", g, (x, y, z, i) => { const t = Math.floor(i / m) / n, q = N(x * 7 + k, y * 7, z * 7); return t < .05 ? C("#7a6a24") : t > .965 ? C("#4a3416") : t < .12 ? mix("#a8a52c", "#ffd324", (t - .05) * 14) : q > .52 ? C("#c98d13") : mix("#ffd92e", "#f3b708", .45 + .7 * q); }, {p: [.02, lift, -.3 + k * .02], r: [0, turn, 0]}); }
    d.add("soft", bumpy(at(ball(.12, 16, 10), {s: [1.15, .85, 1]}), .014, 9, 2), "#6f6122", {p: [-.66, .24, .12]}); return d.build();
  },
  watermelon() {
    const d = new Dish(), R = .66, half = .52, dep = .13; d.top = .55; plate(d, .74, "#fff6cf", "#ffa51f");
    for (const [x, z, turn, lean] of [[-.13, -.16, .42, -.32], [.13, .1, .1, -.36]]) {
      const n = 22, m = 24, pos = [], idx = [], put = (r, a, k) => pos.push(sin(a) * r, R - cos(a) * r, k); // a slice standing on its rind
      for (const f of [1, -1]) { const o = pos.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const r = R * j / m, a = -half + i / n * 2 * half; put(r, a, f * (dep / 2 - .022 * Math.pow(j / m, 8) * 1)); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i, b = a + 1, c = a + n + 1, e = c + 1; f > 0 ? idx.push(a, c, b, b, c, e) : idx.push(a, b, c, b, e, c); } }
      const edge = (P) => { const o = pos.length / 3, L = P.length; P.forEach(([r, a]) => { put(r, a, dep / 2 - (r > R * .97 ? .022 : 0)); put(r, a, -dep / 2 + (r > R * .97 ? .022 : 0)); }); for (let i = 0; i < L - 1; i++) { const a = o + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
      edge([...Array(n + 1)].map((_, i) => [R, -half + i / n * 2 * half])); edge([...Array(m + 1)].map((_, i) => [R * (1 - i / m), half])); edge([...Array(m + 1)].map((_, i) => [R * i / m, -half]));
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const pl = {p: [x, .075, z], r: [lean, turn, 0]};
      d.add("gloss", g, (px, py, pz) => { const q = hypot(px, py - R) / R; return q > .965 ? C("#177a3c") : q > .915 ? C("#7cc46a") : q > .86 ? C("#f1fad2") : mix("#ff3f55", "#ff6470", .5 + 1.2 * N(px * 9, py * 9, pz * 9)); }, pl);
      for (const [r, a] of [[.36, -.2], [.36, .22], [.44, .02], [.24, .02], [.5, -.3], [.51, .27], [.53, -.08]]) for (const f of [1, -1]) d.add("gloss", at(ball(.026, 8, 6), {s: [.62, 1.15, .4], p: [sin(a) * r, R - cos(a) * r, f * dep / 2], r: [0, 0, a]}), "#2b120d", pl); }
    return d.build();
  },
  cendol() {
    const d = new Dish(), R = rnd(31); d.top = .85; bowl(d, .7, .46, "#ffffff", "#22a06b", "#fffaf0"); d.add("soft", disc(.62, .04, 44), "#fff6e6", {p: [0, .33, 0]});
    const g = bumpy(at(new T.SphereGeometry(.46, 80, 44), {s: [1.05, .86, 1.05]}), .03, 7, 6); d.add("clay", g, (x, y, z) => { const n = N(x * 3.1, y * 1.2, z * 3.1), q = y * 2.1 + n * .55; return q > .56 ? mix("#8a4112", "#b8641f", .5 + 1.2 * n) : q > .5 ? C("#dba878") : mix("#ffffff", "#f1e6d6", .3 + n); }, {p: [0, .42, 0]});
    for (let i = 0; i < 24; i++) { const a = R() * TAU, q = .36 + R() * .17, h = .37 + R() * .1; d.add("gloss", tube([[0, 0, 0], [.06, .035, .03], [.13, .02, -.02], [.2, -.01, .02]], .026, 14, 7), mix("#37b86a", "#6fd38a", R()), {p: [cos(a) * q, h, sin(a) * q], r: [0, R() * 6, 0]}); }
    for (let i = 0; i < 15; i++) { const a = R() * TAU, q = .3 + R() * .22; d.add("gloss", at(ball(.05, 10, 8), {s: [1.3, 1, .9]}), "#7e1717", {p: [cos(a) * q, .42 + R() * .06, sin(a) * q], r: [R(), R() * 6, R()]}); } return d.build();
  },
  kuih() {
    const d = new Dish(); d.top = .4; plate(d, .72, "#ffffff", "#ff7fa6"); const L = ["#ff7fa6", "#ffffff", "#3fb979", "#ffffff", "#ff7fa6", "#ffffff", "#e23b64"];
    for (const [x, z, a] of [[-.22, .02, .3], [.2, -.14, -.2], [.12, .27, .7]]) for (let i = 0; i < 7; i++) d.add("gloss", at(box(.34, .056, .34, .014, 2), {p: [0, .1 + i * .05, 0]}), L[i], {p: [x, 0, z], r: [0, a, 0]});
    return d.build();
  },
  salad() {
    const d = new Dish(), R = rnd(17); d.top = .7; bowl(d, .8, .46, "#fffbe8", "#ffa51f", "#fff6d8"); d.add("soft", disc(.66, .05, 40), "#3f9a3c", {p: [0, .3, 0]});
    for (let i = 0; i < 46; i++) { const ring = i < 24, a = i * 2.399 + R() * .4, q = ring ? .5 + R() * .12 : sqrt(R()) * .4, w = .15 + R() * .07, g = new T.RingGeometry(.001, w, 14, 3), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), t = atan2(y, x), l = hypot(x, y) / w; p.setXYZ(k, x * (1 + .1 * sin(t * 3 + i)), y * (1.35 + .1 * sin(t * 5)), l * l * .07 + .035 * sin(t * 8 + i) * l * l * l); } g.computeVertexNormals(); const c1 = R(); d.add("soft", thick(g, .01), (x, y) => abs(x) < .012 ? C("#d3f0a0") : mix(c1 > .75 ? "#8fd45c" : "#4db445", c1 > .4 ? "#2c8f3c" : "#1d7a36", hypot(x, y) / w * .9), {p: [cos(a) * q, .37 + (ring ? .03 : .15) + R() * .05, sin(a) * q], r: [-PI / 2 + sin(a) * (ring ? .5 : .25) * -1 + (R() - .5) * .5, (ring ? .5 : .2) * cos(a) + (R() - .5) * .5, R() * 6]}); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3; d.add("gloss", at(ball(.105, 18, 12), {s: [1, .9, 1]}), mix("#ff3f2e", "#ff6a3c", R()), {p: [cos(a) * .37, .6 + R() * .03, sin(a) * .34]}); }
    for (let i = 0; i < 16; i++) { const a = R() * TAU, q = .14 + sqrt(R()) * .4; d.add("soft", ball(.036, 9, 7), "#ffcf33", {p: [cos(a) * q, .6 + R() * .03, sin(a) * q]}); } halfEgg(d, .0, .66, .02, .95, [.18, .4, .1]); return d.build();
  },
};
const made = {};
/* a newer Meja on the other phone may know a dish that this one doesn't: then it is a plate of rice */
export const dish = (n) => { const o = (made[n] ||= (FOOD[n] || FOOD.mixedrice)()), c = o.clone(); c.userData = o.userData; return c; };
function thick(g, t) { const a = g.clone(), b = g.clone(), p = b.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) - n.getX(i) * t, p.getY(i) - n.getY(i) * t, p.getZ(i) - n.getZ(i) * t); const ix = [...b.index.array]; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; b.setIndex(ix); b.computeVertexNormals(); return mergeGeometries([a, b]); }

/* ── what stays on the table ── */
export function flameHolder(colour, map) { // a little glass with a tea light; the flame is moved by the page
  const o = new T.Group(), d = new Dish();
  d.add("glass", turned([[0, .02], [.26, .02], [.33, .08], [.36, .3], [.33, .52], [.31, .52], [.335, .3], [.3, .1], [0, .07]], 44, 5), colour); d.add("china", turned([[0, 0], [.27, 0], [.3, .02], [.3, .05], [.26, .06], [0, .06]], 40, 3), colour); d.add("soft", turned([[0, .06], [.2, .06], [.21, .09], [.21, .2], [.19, .22], [0, .21]], 34, 3), "#fffaf0"); o.add(d.build());
  const f = new T.Sprite(new T.SpriteMaterial({map, transparent: true, depthWrite: false, toneMapped: false})); f.center.set(.5, .1); f.scale.set(.62, .93, 1); f.position.y = .2; f.renderOrder = 4; o.add(f); o.userData = {flame: f}; return o;
}
export function scale(face) { // a small kitchen scale; face is the texture of its dial
  const o = new T.Group(), d = new Dish(), mint = "#5fcfb0", W = .96, sh = new T.Shape(); sh.moveTo(-.44, .06); sh.lineTo(.62, .06); sh.lineTo(.62, .16); sh.lineTo(-.02, .78); sh.lineTo(-.44, .78); sh.closePath();
  const g = new T.ExtrudeGeometry(sh, {depth: W - .16, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 5, curveSegments: 4}); at(g, {p: [0, 0, -(W - .16) / 2]}); at(g, {r: [0, -PI / 2, 0]}); d.add("china", g, mint); for (const x of [-.34, .34]) for (const z of [-.32, .5]) d.add("clay", new T.CylinderGeometry(.07, .08, .08, 14), "#20443a", {p: [x, .02, z]});
  d.add("metal", new T.CylinderGeometry(.09, .12, .1, 20), "#cfd6d8", {p: [0, .9, -.22]}); d.add("metal", turned([[0, .95], [.34, .96], [.54, 1.02], [.6, 1.09], [.565, 1.09], [.5, 1.04], [.3, .985], [0, .975]], 54, 5), "#e4e9ea", {p: [0, 0, -.24]}); o.add(d.build());
  const dial = new T.Group(), plate0 = new T.Mesh(new T.CircleGeometry(.36, 56), new T.MeshStandardMaterial({map: face, roughness: .45})), rim = new T.Mesh(new T.TorusGeometry(.365, .032, 12, 60), new T.MeshPhysicalMaterial({color: "#ffffff", roughness: .25, clearcoat: 1})), needle = new T.Mesh(new T.BoxGeometry(.022, .29, .012).translate(0, .1, .02), new T.MeshStandardMaterial({color: "#ff4a2b", roughness: .4})), pin = new T.Mesh(new T.CylinderGeometry(.034, .034, .04, 18).rotateX(PI / 2).translate(0, 0, .02), new T.MeshStandardMaterial({color: "#20443a", roughness: .4}));
  dial.add(plate0, rim, needle, pin); dial.position.set(0, .56, .37); dial.rotation.x = -.802; dial.traverse((m) => { m.receiveShadow = true; }); o.add(dial); o.userData = {needle}; return o;
}
export {turned as lathe, paint, disc, box, ball, blob, tube, at, mix, C, N, V, bumpy, spoon, rice, halfEgg, cucumber, leafy, sauce, thick, weld, TAU};
