/* one picture of every move, for the lists and for phones that can't draw in 3D */
import * as T from "three";
import {stage} from "../src/stage.js";
import {figure, joints, blank} from "../src/body.js";
import {DRILLS, pose, golden} from "../src/drills.js";
const S = 176, COLS = 8, names = Object.keys(DRILLS), ROWS = Math.ceil(names.length / COLS), X = 3, cv = document.createElement("canvas"); cv.style.cssText = `width:${S}px;height:${S}px`; document.body.append(cv);
const st = stage(cv, {fov: 20, dpr: 1, shadow: 2048}), {r, s, c, key} = st; r.setPixelRatio(X); r.setSize(S, S, false); Object.assign(key.shadow.camera, {left: -1.8, right: 1.8, top: 2, bottom: -1.8}); key.shadow.camera.updateProjectionMatrix(); key.position.set(-1.1, 9, 1.9);
const ground = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShadowMaterial({color: "#0b3b2e", opacity: .2})); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground); const f = figure("#0fa36b"), spin = new T.Group(); spin.add(f.o); s.add(spin);
const out = document.createElement("canvas"); out.width = COLS * S; out.height = ROWS * S; const g = out.getContext("2d"); g.imageSmoothingQuality = "high"; const PAD = [[3, 0, .2, 0, .15], [12, 0, -.02, .1, .1], [15, 0, -.02, .1, .1], [6, 0, -.1, 0, .06], [9, 0, -.1, 0, .06], [0, 0, 0, 0, .13], [2, 0, .1, 0, .16], [5, 0, 0, 0, .05], [8, 0, 0, 0, .05], [11, 0, 0, 0, .06], [14, 0, 0, 0, .06]];
names.forEach((n, i) => { const d = DRILLS[n], P = pose(d, d.show); f.shine(golden(d)); f.now(); f.wear(P); spin.rotation.y = -(d.yaw || 0) * Math.PI / 180; spin.updateMatrixWorld(true); const tilt = (d.on === "stand" ? 9 : 18) * Math.PI / 180, D = 9; c.position.set(0, Math.sin(tilt) * D, Math.cos(tilt) * D); c.lookAt(0, 0, 0); c.updateMatrixWorld();
  /* fit it into the picture, but never larger than somebody standing would be by much */
  const R = new T.Vector3(1, 0, 0).applyQuaternion(c.quaternion), U = new T.Vector3(0, 1, 0).applyQuaternion(c.quaternion); let a = 9, b = -9, e = 9, h = -9; const v = new T.Vector3(); for (const [k, x, y, z, m] of PAD) { v.set(x, y, z).applyMatrix4(f.bones[k].matrixWorld); const px = v.dot(R), py = v.dot(U); a = Math.min(a, px - m); b = Math.max(b, px + m); e = Math.min(e, py - m); h = Math.max(h, py + m); }
  const size = Math.max(1.42, b - a, h - e) * 1.06, half = Math.tan(10 * Math.PI / 180) * D * 2; c.position.addScaledVector(R, (a + b) / 2).addScaledVector(U, h - e < size / 1.06 ? e + size / 2 - .05 : (e + h) / 2); c.zoom = half / size; c.aspect = 1; c.updateProjectionMatrix(); r.shadowMap.needsUpdate = true; r.setClearColor(0, 0); r.render(s, c); g.drawImage(cv, i % COLS * S, Math.floor(i / COLS) * S, S, S); });
window.moves = {webp: out.toDataURL("image/webp", .86), names, cols: COLS, rows: ROWS};
