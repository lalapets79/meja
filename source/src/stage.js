/* light, shadows and the drawing loop, shared by the scenes */
import * as T from "three";
export function stage(cv, {fov = 28, dpr = 2, shadow = 1024, exposure = 1, env = .62, ss = 1} = {}) {
  const r = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance"});
  r.setPixelRatio(Math.min(devicePixelRatio || 1, dpr) * ss); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = exposure; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
  const s = new T.Scene(), c = new T.PerspectiveCamera(fov, 1, .1, 80);
  s.environment = studio(r); s.environmentIntensity = env;
  const key = new T.DirectionalLight("#fff0d8", 2.9); key.position.set(-5, 9, -3.4); key.castShadow = true; key.shadow.mapSize.set(shadow, shadow); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .02; Object.assign(key.shadow.camera, {left: -5.4, right: 5.4, top: 5.4, bottom: -5.4, near: 1, far: 24}); s.add(key, key.target);
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); };
  return {r, s, c, key, size};
}
/* a bright room to be reflected: a big window at the back left, soft light from above, a pale floor */
function studio(r) {
  const s = new T.Scene(), m = (c, i) => new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide});
  s.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({side: T.BackSide, vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 p;void main(){float h=p.y*.5+.5;gl_FragColor=vec4(mix(vec3(.62,.6,.55),vec3(.74,.86,.92),smoothstep(.35,.9,h))*.95,1.);}"})));
  const w = (x, y, z, a, b, i, c = "#ffffff") => { const q = new T.Mesh(new T.PlaneGeometry(a, b), m(c, i)); q.position.set(x, y, z); q.lookAt(0, 0, 0); s.add(q); };
  w(-9, 9, -8, 7, 6, 9, "#fff4e2"); w(3, 13, 1, 8, 5, 4.5); w(11, 5, 4, 4, 7, 2.4, "#e6f4ff"); w(-2, 4, 12, 9, 3, 1.6, "#ffeede");
  const g = new T.PMREMGenerator(r), t = g.fromScene(s, .03).texture; g.dispose(); return t;
}
/* a soft dark patch where something stands: the scene seen from below, blurred */
export function contact(st, size, y, {res = 512, blur = 2.2, dark = .42, colour = "#16302a", far = 1.1, skin = false} = {}) {
  const o = {format: T.RGBAFormat}, a = new T.WebGLRenderTarget(res, res, o), b = new T.WebGLRenderTarget(res, res, o); a.texture.generateMipmaps = b.texture.generateMipmaps = false;
  const cam = new T.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 0, far); cam.position.y = y; cam.rotation.x = Math.PI / 2;
  const depth = new T.ShaderMaterial({side: T.DoubleSide, uniforms: {f: {value: far}}, vertexShader: skin ? "#include <common>\n#include <skinning_pars_vertex>\nvarying float d;void main(){\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\nvec4 p=modelViewMatrix*vec4(transformed,1.);d=-p.z;gl_Position=projectionMatrix*p;}" : "varying float d;void main(){vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}", fragmentShader: "varying float d;uniform float f;void main(){float k=clamp(1.-d/f,0.,1.);gl_FragColor=vec4(0.,0.,0.,k*k);}", blending: T.CustomBlending, blendEquation: T.MaxEquation, depthTest: false, depthWrite: false});
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({uniforms: {t: {value: null}, d: {value: new T.Vector2()}}, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){float s=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)/18.);s+=texture2D(t,u+d*float(i)).a*w;}gl_FragColor=vec4(0.,0.,0.,s/6.95);}", depthTest: false, depthWrite: false, blending: T.NoBlending})); const qs = new T.Scene(); qs.add(q); const qc = new T.Camera();
  const plane = new T.Mesh(new T.PlaneGeometry(size, size), new T.ShaderMaterial({transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: {t: {value: a.texture}, c: {value: new T.Color(colour)}, k: {value: dark}}, vertexShader: "varying vec2 u;void main(){u=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;uniform sampler2D t;uniform vec3 c;uniform float k;void main(){gl_FragColor=vec4(c,clamp(texture2D(t,u).a*k*1.35,0.,.85));\n#include <colorspace_fragment>\n}"})); plane.rotation.x = -Math.PI / 2; plane.position.y = y + .004; plane.renderOrder = 1; st.s.add(plane);
  plane.userData.update = (roots) => { const {r, s} = st, bg = s.background, env = s.environment, hid = []; s.background = null; s.traverse((n) => { if (n.isMesh || n.isSprite || n.isPoints) { let p = n, ok = false; while (p) { if (roots.includes(p)) { ok = true; break; } p = p.parent; } if (!ok || n.material.transparent) { if (n.visible) { hid.push(n); n.visible = false; } } } }); s.overrideMaterial = depth; const au = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; r.setRenderTarget(a); r.setClearColor(0, 0); r.clear(); r.render(s, cam); s.overrideMaterial = null; hid.forEach((n) => n.visible = true); s.background = bg; s.environment = env;
    for (const k of [1, .45]) { q.material.uniforms.t.value = a.texture; q.material.uniforms.d.value.set(blur * k / res, 0); r.setRenderTarget(b); r.render(qs, qc); q.material.uniforms.t.value = b.texture; q.material.uniforms.d.value.set(0, blur * k / res); r.setRenderTarget(a); r.render(qs, qc); } r.setRenderTarget(null); r.shadowMap.needsUpdate = au; };
  return plane;
}
