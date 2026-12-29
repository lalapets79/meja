/* A small porcelain figure that can do exercises. It has 16 joints; a pose says where the hips are, how the back bends, and for every arm and leg
   either how it is turned, or where the hand or foot has to be. The second way keeps hands and feet still on the ground.
   The figure looks along +z, its left is +x, the ground is y = 0, and it is 1.75 tall. Angles are in degrees. */
import * as T from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
const {PI, sin, cos, abs, max, min, sqrt, acos, sign} = Math, D = PI / 180, V = (x, y, z) => new T.Vector3(x, y, z);
export const G = {hip: .098, thigh: .43, shin: .425, ankle: .075, ball: .125, tip: .055, heel: .055, waist: .1, belly: .14, chest: .265, shX: .184, shY: .2, upper: .285, fore: .25, palm: .032};
export const BONES = "hips belly chest head upperL foreL handL upperR foreR handR thighL shinL footL thighR shinR footR".split(" ");
const UP = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 11, 0, 13, 14];
const OFF = [[0, 0, 0], [0, G.waist, 0], [0, G.belly, 0], [0, G.chest, 0], [G.shX, G.shY, 0], [0, -G.upper, 0], [0, -G.fore, 0], [-G.shX, G.shY, 0], [0, -G.upper, 0], [0, -G.fore, 0], [G.hip, 0, 0], [0, -G.thigh, 0], [0, -G.shin, 0], [-G.hip, 0, 0], [0, -G.thigh, 0], [0, -G.shin, 0]].map((a) => V(...a));

/* where every joint is while the figure just hangs there; the shape is made around that */
const HOME = []; OFF.forEach((o, i) => { HOME[i] = i ? HOME[UP[i]].clone().add(o) : V(0, 0, 0); });

/* ── the shape ── */
/* rings of a rounded shape along one axis, closed at both ends. A ring: [where, half width, half depth, sideways, forward] */
function loft(rings, {sides = 28, axis = "y", pow = 2, steps = 5} = {}) {
  const c = rings.map((r) => [r[0], r[1], r[2], r[3] || 0, r[4] || 0]), R = [], n = c.length;
  for (let i = 0; i < n - 1; i++) { const a = c[max(0, i - 1)], b = c[i], d = c[i + 1], e = c[min(n - 1, i + 2)]; for (let k = 0; k < steps; k++) { const t = k / steps, q = []; for (let j = 0; j < 5; j++) { const t1 = (d[j] - a[j]) / 2, t2 = (e[j] - b[j]) / 2, t3 = t * t * t, t22 = t * t; q.push((2 * t3 - 3 * t22 + 1) * b[j] + (t3 - 2 * t22 + t) * t1 + (-2 * t3 + 3 * t22) * d[j] + (t3 - t22) * t2); } R.push(q); } } R.push(c[n - 1]);
  const P = [], I = [], m = R.length; for (const [w, a, b, ox, oz] of R) for (let s = 0; s <= sides; s++) { const u = s / sides * PI * 2, cs = cos(u), sn = sin(u), x = sign(cs) * abs(cs) ** (2 / pow) * max(a, .0004) + ox, z = sign(sn) * abs(sn) ** (2 / pow) * max(b, .0004) + oz; P.push(...(axis === "y" ? [x, w, z] : [x, z, w])); }
  for (let i = 0; i < m - 1; i++) for (let s = 0; s < sides; s++) { const a = i * (sides + 1) + s, b = a + 1, d = a + sides + 1, e = d + 1; if (axis === "y") I.push(a, d, b, b, d, e); else I.push(a, b, d, b, e, d); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  /* the seam runs along the first and the last corner of each ring */ const N = g.attributes.normal; for (let i = 0; i < m; i++) { const a = i * (sides + 1), b = a + sides, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
/* an arm or a leg: round at both ends, so that it can bend anywhere without a gap. rs = radius along the way */
const limb = (len, rs, bulge = 0) => { const a = rs[0], z = rs[rs.length - 1], R = []; for (const k of [90, 66, 42, 20]) R.push([a * sin(k * D), a * cos(k * D), a * cos(k * D)]); rs.forEach((r, i) => { const t = i / (rs.length - 1); R.push([-len * t, r, r, 0, bulge * sin(t * PI)]); }); for (const k of [20, 42, 66, 90]) R.push([-len - z * sin(k * D), z * cos(k * D), z * cos(k * D)]); return loft(R.reverse(), {sides: 16, steps: 2}); };
const WHITE = new T.Color("#fffdf8"), tint = (g, bone, colour, gold = 1, trunk = 0) => { const n = g.attributes.position.count, c = new Float32Array(n * 3), b = new Uint16Array(n * 4), w = new Float32Array(n * 4), o = new Float32Array(n), p = g.attributes.position; for (let i = 0; i < n; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i), q = typeof colour === "function" ? colour(x, y, z) : [colour, gold]; q[0].toArray(c, i * 3); o[i] = q[1]; if (typeof bone === "function") { const [b1, b2, k] = bone(y); b[i * 4] = b1; b[i * 4 + 1] = b2; w[i * 4] = 1 - k; w[i * 4 + 1] = k; } else { b[i * 4] = bone; w[i * 4] = 1; } } g.setAttribute("color", new T.BufferAttribute(c, 3)); g.setAttribute("skinIndex", new T.BufferAttribute(b, 4)); g.setAttribute("skinWeight", new T.BufferAttribute(w, 4)); g.setAttribute("leaf", new T.BufferAttribute(o, 1)); g.setAttribute("vest", new T.BufferAttribute(trunk ? new Float32Array(p.array) : new Float32Array(n * 3).fill(9), 3)); g.deleteAttribute("uv"); if (typeof bone === "number") g.translate(HOME[bone].x, HOME[bone].y, HOME[bone].z); return g; };
const soft = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a)));/* also downhill, when b is less than a */ return t * t * (3 - 2 * t); };
function shape(colour) {
  const C = new T.Color(colour), dark = C.clone().multiplyScalar(.4), sole = new T.Color("#fff6e6"), L = [];
  /* the trunk is one piece that bends softly at the waist and under the ribs */
  L.push(tint(loft([[-.112, .012, .012], [-.106, .055, .052], [-.082, .108, .088], [-.035, .15, .11, 0, -.004], [.02, .16, .116, 0, -.006], [.075, .146, .102], [.13, .126, .09, 0, .002], [.19, .127, .091, 0, .003], [.26, .142, .101, 0, .004], [.33, .158, .11, 0, .006], [.395, .166, .108, 0, .003], [.44, .155, .094], [.472, .115, .072, 0, -.002], [.494, .066, .055, 0, -.002], [.52, .047, .046], [.575, .043, .043, 0, .004], [.6, .02, .02, 0, .004]], {sides: 32, pow: 2.25, steps: 3}),
    (y) => y < .17 ? [0, 1, soft(.04, .16, y)] : y < .42 ? [1, 2, soft(.18, .3, y)] : [2, 3, soft(.49, .55, y)], (x, y) => [y < .045 ? dark : C, 1], 1, 1));
  /* the head: an egg with a small nose, and a headband with a knot */
  const egg = loft([[.03, .004, .004, 0, .02], [.036, .032, .036, 0, .022], [.058, .06, .07, 0, .018], [.1, .084, .097, 0, .012], [.155, .1, .114, 0, .006], [.205, .101, .115, 0, .001], [.245, .0895, .1015, 0, -.003], [.274, .066, .0745, 0, -.004], [.29, .0385, .043, 0, -.004], [.2965, .014, .016, 0, -.004], [.2975, .001, .001, 0, -.004]], {sides: 28, steps: 3});
  L.push(tint(egg, 3, WHITE)); { const n = new T.SphereGeometry(.015, 12, 8); n.scale(.82, 1.5, 1); n.rotateX(-.28); n.translate(0, .143, .1155); L.push(tint(n, 3, WHITE)); }
  const band = (y0, y1, o) => loft([[y0, .1 + o * .4, .114 + o * .4, 0, .004], [y0 + .004, .1015 + o, .1155 + o, 0, .0035], [(y0 + y1) / 2, .102 + o, .116 + o, 0, .002], [y1 - .004, .1 + o, .114 + o, 0, 0], [y1, .097 + o * .3, .111 + o * .3, 0, 0]], {sides: 30, steps: 2}); L.push(tint(band(.186, .219, .007), 3, C, 0));
  { const k = new T.SphereGeometry(.019, 10, 7); k.scale(1.1, .85, .9); k.translate(0, .202, -.124); L.push(tint(k, 3, C, 0)); for (const s of [-1, 1]) { const t = new T.CylinderGeometry(.006, .017, .1, 10); t.scale(1, 1, .45); t.translate(0, -.05, 0); t.rotateZ(s * .42); t.rotateX(-.45); t.translate(s * .006, .198, -.128); L.push(tint(t, 3, C, 0)); } }
  for (const [s, b] of [[1, 4], [-1, 7]]) {
    L.push(tint(limb(G.upper, [.06, .058, .053, .047, .043], .003), b, WHITE), tint(limb(G.fore, [.0405, .044, .041, .035, .03], .002), b + 1, WHITE));
    /* a wristband and a mitten with a thumb */ { const w = loft([[-.236, .03, .03], [-.232, .036, .036], [-.212, .0375, .0375], [-.192, .0385, .0385], [-.188, .032, .032]], {sides: 16, steps: 1}); L.push(tint(w, b + 1, C, 0)); }
    const h = loft([[-.158, .004, .008], [-.15, .013, .026, 0, .002], [-.125, .018, .037, 0, .003], [-.08, .021, .041, 0, .002], [-.04, .021, .035], [-.005, .023, .028], [.014, .016, .018], [.022, .003, .003]], {sides: 14, steps: 3, pow: 2.3}); L.push(tint(h, b + 2, WHITE)); { const t = limb(.052, [.0145, .015, .0125]); t.rotateX(-.75); t.translate(-s * .004, -.032, .026); L.push(tint(t, b + 2, WHITE)); }
  }
  for (const [s, b] of [[1, 10], [-1, 13]]) {
    /* the shorts end halfway down the thigh, a little wider than the leg */
    L.push(tint(limb(G.thigh, [.088, .09, .084, .073, .063, .058], .007), b, WHITE)); L.push(tint(loft([[-.185, .08, .08, 0, .006], [-.184, .0905, .0915, 0, .006], [-.176, .0945, .0955, 0, .0055], [-.12, .0965, .0985, 0, .004], [-.05, .0965, .099, 0, .002], [0, .0935, .096], [.045, .08, .082], [.075, .05, .05], [.088, .004, .004]], {sides: 20, steps: 2}), b, dark, 0));
    L.push(tint(limb(G.shin, [.0545, .0605, .061, .052, .042, .036], -.013), b + 1, WHITE)); /* a sock */ L.push(tint(loft([[-G.shin - .02, .034, .034], [-G.shin + .02, .041, .041, 0, -.001], [-G.shin + .075, .0435, .0435, 0, -.004], [-G.shin + .083, .045, .045, 0, -.005], [-G.shin + .1, .0455, .0455, 0, -.0055], [-G.shin + .104, .04, .04, 0, -.006]], {sides: 16, steps: 1}), b + 1, WHITE, 0));
    /* the shoe: along z, from the heel to the toe */
    const shoe = loft([[-.077, .006, .01, 0, -.04], [-.073, .026, .026, 0, -.04], [-.05, .04, .044, 0, -.028], [-.01, .044, .054, 0, -.018], [.035, .044, .045, 0, -.028], [.085, .05, .034, 0, -.039], [.135, .05, .028, 0, -.045], [.17, .038, .023, 0, -.049], [.186, .016, .014, 0, -.052], [.19, .003, .004, 0, -.053]], {sides: 20, axis: "z", steps: 3, pow: 2.6}); L.push(tint(shoe, b + 2, (x, y) => [y < -.058 ? sole : C, 0]));
  }
  return mergeGeometries(L.map((g) => g.index ? g : g));
}
/* glazed china; the parts of the body that work turn to gold */
function glaze(gold, colour) { const m = new T.MeshPhysicalMaterial({vertexColors: true, roughness: .24, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.05});
  m.onBeforeCompile = (s) => { s.uniforms.gold = {value: gold}; s.uniforms.cloth = {value: new T.Color(colour)}; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float leaf;attribute vec3 vest;uniform float gold[16];varying float vGold;varying vec3 vVest;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvVest=vest;vGold=leaf*(gold[int(skinIndex.x+.5)]*skinWeight.x+gold[int(skinIndex.y+.5)]*skinWeight.y);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vGold;varying vec3 vVest;uniform vec3 cloth;").replace("#include <color_fragment>", `#include <color_fragment>
float keep=1.;if(vVest.y<5.){/* the trunk: shorts, a vest with a cream edge, skin above it */float q=abs(vVest.x),y=vVest.y,neck=.497-.088*smoothstep(.092,0.,q)*(vVest.z>0.?1.:.5)-.075*smoothstep(.112,.156,q),d=neck-y,w=max(fwidth(d),.0008);vec3 white=vec3(1.,.985,.94);float in1=smoothstep(-w,w,d),edge=in1*(1.-smoothstep(.0075-w,.0075+w,d));vec3 c1=mix(white,mix(cloth,white,edge),in1);float w2=max(fwidth(y),.0008),low=1.-smoothstep(.05-w2,.05+w2,y);diffuseColor.rgb=mix(c1,cloth*.4,low);keep=1.-low;}
float gk=smoothstep(.12,.88,vGold)*keep;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.68,.17),gk);`).replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.55,gk);").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.27,gk);"); }; m.customProgramCacheKey = () => "figure2"; return m; }

/* ── the pose ── */
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), qx = new T.Quaternion(), qy = new T.Quaternion(), qz = new T.Quaternion(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), m4 = new T.Matrix4(), q1 = new T.Quaternion();
/* turned about x first (leaning), then about y (turning), then z (tilting), each about the axes of the one it hangs on */
const turn = (o, a) => o.setFromAxisAngle(Y, (a[1] || 0) * D).multiply(qx.setFromAxisAngle(X, (a[0] || 0) * D)).multiply(qz.setFromAxisAngle(Z, (a[2] || 0) * D));
const blank = () => ({p: V(), L: BONES.map(() => new T.Quaternion())});
/* two bones from S to a target: how far each has to turn, and to which side the elbow or knee points */
const two = (S, target, a, b, pole, qa, qb, knee) => { const d = v1.subVectors(target, S), l = max(abs(a - b) + .002, min(a + b - .0015, d.length())); d.normalize(); const n = v2.copy(pole).addScaledVector(d, -pole.dot(d)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1).addScaledVector(d, -d.z); n.normalize(); const ca = max(-1, min(1, (a * a + l * l - b * b) / (2 * a * l))), sa = sqrt(1 - ca * ca), up = v3.copy(d).multiplyScalar(ca).addScaledVector(n, sa), end = v4.copy(d).multiplyScalar(l).addScaledVector(up, -a).normalize(), f = knee ? 1 : -1;
  const frame = (o, dir) => { /* the bone runs along its own -y; its z looks to where the knee points, or away from the elbow */ const y = v5.copy(dir).negate(), z = n.clone().multiplyScalar(f).addScaledVector(y, -f * n.dot(y)); if (z.lengthSq() < 1e-6) z.copy(d).multiplyScalar(-f); z.normalize(); const x = y.clone().cross(z); return o.setFromRotationMatrix(m4.makeBasis(x, y, z)); }; frame(qa, up); frame(qb, end); return l; };
const Wq = BONES.map(() => new T.Quaternion()), Wp = BONES.map(() => V()), inv = new T.Quaternion();
const hang = (i, S) => { const u = UP[i]; Wp[i].copy(OFF[i]).applyQuaternion(Wq[u]).add(Wp[u]); Wq[i].copy(Wq[u]).multiply(S.L[i]); };
/* numbers of a pose → every joint turned. `P` holds: p hips, r their turn, s the back, n the neck, and per side a|H for the arm, l|F for the leg */
export function solve(P, S = blank()) {
  S.p.set(...P.p); turn(S.L[0], P.r); if (P.r[3]) S.L[0].multiply(qy.setFromAxisAngle(Y, P.r[3] * D));/* and last about its own long axis, for lying on one side */ const s = P.s; turn(S.L[1], [s[0] * .5, s[1] * .45, s[2] * .5]); turn(S.L[2], [s[0] * .5, s[1] * .55, s[2] * .5]); turn(S.L[3], P.n); Wp[0].copy(S.p); Wq[0].copy(S.L[0]); hang(1, S); hang(2, S); hang(3, S);
  for (const [k, i, f] of [["l", 4, 1], ["r", 7, -1]]) { const H = P[k + "H"], a = P[k + "a"]; if (H) { /* the wrist stands above the hand's place */ const E = P[k + "E"], flat = H[4] ?? 1, t = v5.set(H[0], H[1] + G.palm * flat, H[2]).clone(), sh = OFF[i].clone().applyQuaternion(Wq[2]).add(Wp[2]); two(sh, t, G.upper, G.fore, v4.set(...E).clone(), Wq[i], Wq[i + 1], false); S.L[i].copy(inv.copy(Wq[2]).invert()).multiply(Wq[i]); S.L[i + 1].copy(inv.copy(Wq[i]).invert()).multiply(Wq[i + 1]);
      S.L[i + 2].identity(); if (flat > 0) { /* palm down, fingers along the yaw */ const y = (H[3] || 0) * D, fw = V(sin(y), 0, cos(y)), up = V(0, f, 0), by = fw.negate(), bz = up.clone().cross(by); q1.setFromRotationMatrix(m4.makeBasis(up, by, bz)); S.L[i + 2].slerp(inv.copy(Wq[i + 1]).invert().multiply(q1), min(1, flat)); } }
    else { S.L[i].setFromAxisAngle(X, -a[0] * D).multiply(qz.setFromAxisAngle(Z, f * a[1] * D)).multiply(qy.setFromAxisAngle(Y, f * a[2] * D)); S.L[i + 1].setFromAxisAngle(X, -a[3] * D); S.L[i + 2].setFromAxisAngle(Y, f * (a[5] || 0) * D).multiply(qx.setFromAxisAngle(X, -(a[4] || 0) * D)); } }
  for (const [k, i, f] of [["l", 10, 1], ["r", 13, -1]]) { const F = P[k + "F"], a = P[k + "l"]; if (F) { const pi = F[3] * D, y = F[4] * D, piv = F[3] >= 0 ? G.ball + G.tip * min(1, F[3] / 45) : -G.heel, cx = cos(pi), sx = sin(pi), ry = G.ankle * cx + piv * sx, rz = piv + G.ankle * sx - piv * cx, t = V(F[0] + sin(y) * rz, F[1] + ry, F[2] + cos(y) * rz), K = P[k + "K"], hp = OFF[i].clone().applyQuaternion(Wq[0]).add(Wp[0]); two(hp, t, G.thigh, G.shin, v4.set(...K).clone(), Wq[i], Wq[i + 1], true); S.L[i].copy(inv.copy(Wq[0]).invert()).multiply(Wq[i]); S.L[i + 1].copy(inv.copy(Wq[i]).invert()).multiply(Wq[i + 1]); q1.setFromAxisAngle(Y, y).multiply(qx.setFromAxisAngle(X, pi)); S.L[i + 2].copy(inv.copy(Wq[i + 1]).invert()).multiply(q1); }
    else { S.L[i].setFromAxisAngle(X, -a[0] * D).multiply(qz.setFromAxisAngle(Z, f * a[1] * D)).multiply(qy.setFromAxisAngle(Y, f * a[2] * D)); S.L[i + 1].setFromAxisAngle(X, a[3] * D); S.L[i + 2].setFromAxisAngle(X, a[4] * D); } }
  return S;
}
/* every joint's place; and how far the lowest part is above the ground */
const PARTS = [[12, 0, -G.ankle, .175], [12, 0, -G.ankle, -.065], [15, 0, -G.ankle, .175], [15, 0, -G.ankle, -.065], [12, -.044, -.05, .1], [12, .044, -.05, .1], [15, -.044, -.05, .1], [15, .044, -.05, .1], [11, 0, 0, 0, .058], [14, 0, 0, 0, .058], [0, 0, -.03, -.03, .09], [2, 0, .1, 0, .1], [3, 0, .17, 0, .11], [5, 0, 0, 0, .043], [8, 0, 0, 0, .043], [6, 0, -.07, 0, .022], [9, 0, -.07, 0, .022]].map(([b, x, y, z, r = 0]) => ({b, v: V(x, y, z), r}));
export function joints(S, P = Wp, Q = Wq) { P[0].copy(S.p); Q[0].copy(S.L[0]); for (let i = 1; i < 16; i++) { const u = UP[i]; P[i].copy(OFF[i]).applyQuaternion(Q[u]).add(P[u]); Q[i].copy(Q[u]).multiply(S.L[i]); } return P; }
export const lowest = (S) => { joints(S); let y = 9; for (const {b, v, r} of PARTS) y = min(y, v1.copy(v).applyQuaternion(Wq[b]).add(Wp[b]).y - r); return y; };
/* somewhere between two poses */
/* how high and how far to the side it reaches, seen from the front after turning by `yaw`: raised hands, or the top of the head */
export const extent = (S, yaw = 0) => { joints(S); const cy = cos(yaw), sy = sin(yaw); let top = Wp[3].y + .24, out = 0; for (const {b, v, r} of PARTS) { const q = v1.copy(v).applyQuaternion(Wq[b]).add(Wp[b]), e = r + (b === 6 || b === 9 ? .07/* fingers */ : 0); top = max(top, q.y + e); out = max(out, Math.abs(q.x * cy + q.z * sy) + e); } return [top, out]; };
export const between = (A, B, k, S = blank()) => { S.p.lerpVectors(A.p, B.p, k); for (let i = 0; i < 16; i++) S.L[i].copy(A.L[i]).slerp(B.L[i], k); return S; };
export {blank};

/* ── the figure itself ── one mesh, one drawing */
const shapes = {};
export function figure(colour) {
  const gold = new Array(16).fill(0), goldTo = new Array(16).fill(0), g = shapes[colour] ||= shape(colour), bones = BONES.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = false; return b; }), o = new T.Group(), m = new T.SkinnedMesh(g, glaze(gold, colour)); for (const b of bones) o.add(b); o.add(m); m.bind(new T.Skeleton(bones, HOME.map((h) => new T.Matrix4().makeTranslation(-h.x, -h.y, -h.z))), new T.Matrix4()); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true;
  const one = V(1, 1, 1); let any = true; return {o, m, bones, wear: (S) => { joints(S); for (let i = 0; i < 16; i++) { bones[i].matrix.compose(Wp[i], Wq[i], one); bones[i].matrixWorldNeedsUpdate = true; } },
    /* which parts are gold, and gliding there */ shine: (L) => { for (let i = 0; i < 16; i++) goldTo[i] = L && L.includes(i) ? 1 : 0; any = true; }, step: (dt) => { if (!any) return; any = false; for (let i = 0; i < 16; i++) { const d = goldTo[i] - gold[i]; if (abs(d) > .004) { gold[i] += d * (1 - Math.exp(-dt * 5)); any = true; } else gold[i] = goldTo[i]; } }, now: () => { for (let i = 0; i < 16; i++) gold[i] = goldTo[i]; any = false; }};
}
