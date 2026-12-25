// カメラと描画の順番：床の映りこみ → 本番 → 仕上げ
import * as THREE from 'three';
import { U, Q, Post } from './gfx.js?v=2c604064';
import { L, loadLevel, hidden, OPT } from './level.js?v=2c604064';
import * as ST from './stain.js?v=2c604064';
export let R, cam, scene, post, reflT, occT, sunT, occCam, dynRoot = new THREE.Group(), fpRoot = new THREE.Group(), fx = new THREE.Group(); let rw = 0, rh = 0; export const occRoot = new THREE.Group();
const hs = THREE.HalfFloatType;
export async function init(el, w, h, dpr, prog = () => { }) {
  R = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false }); R.autoClear = true; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.info.autoReset = false; el.appendChild(R.domElement); L.maxAn = R.capabilities.getMaxAnisotropy();
  cam = new THREE.PerspectiveCamera(72, w / h, .04, 400); scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = true; post = new Post(R); ST.init();
  occCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 20); const ot = () => new THREE.WebGLRenderTarget(512, 400, { type: hs, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); occT = ot(); sunT = ot(); U.uOcc.value = occT.texture; U.uSunOcc.value = sunT.texture;
  const dummy = new THREE.WebGLCubeRenderTarget(4, { type: hs }); U.uEnv0.value = U.uEnv1.value = U.uEnv2.value = dummy.texture;
  reflT = new THREE.WebGLRenderTarget(4, 4, { type: hs }); U.uRefl.value = reflT.texture;
  await loadLevel(prog); scene.add(L.root, L.flat, L.clear, dynRoot, fpRoot, fx); size(w, h, dpr); envs(); prog();
}
export function size(w, h, dpr) { R.setPixelRatio(1); const W = Math.max(2, Math.round(w * dpr)), H = Math.max(2, Math.round(h * dpr)); R.setSize(W, H, false); R.domElement.style.width = w + 'px'; R.domElement.style.height = h + 'px'; cam.aspect = w / h; cam.updateProjectionMatrix(); post.size(W, H); U.uRes.value.set(W, H); rw = Math.max(2, Math.round(W * .5)); rh = Math.max(2, Math.round(H * .5)); reflT.dispose(); reflT = new THREE.WebGLRenderTarget(rw, rh, { type: hs, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); U.uRefl.value = reflT.texture; }
// 映りこみ用の全方位の写真を3か所で撮る
function envs() {
  dynRoot.visible = fpRoot.visible = fx.visible = false; U.uPass.value = 1; const old = U.uReflOn.value; const pts = [[-24.5, 2.4, 3], [0, 2.1, 1.8], [24.5, 2.4, 3]], ts = [];
  for (let it = 0; it < 2; it++) pts.forEach((p, i) => { const t = new THREE.WebGLCubeRenderTarget(256, { type: hs, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); const c = new THREE.CubeCamera(.05, 400, t); c.position.set(...p); U.uCam.value.set(...p); c.update(R, scene); if (ts[i]) { ts[i].dispose(); } ts[i] = t; if (it === 1 || i === 2) ts.forEach((q, k) => { U['uEnv' + k].value = q.texture; }); });
  dynRoot.visible = fpRoot.visible = fx.visible = true; U.uPass.value = 0; U.uReflOn.value = old;
}
export function occlusion(cx, cz) { // 動く物を真上から（影用）
  if (!occRoot.children.length) return; const C = U.uOccC.value; C.set(cx, cz, 30, 24); for (const [t, k] of [[occT, 0], [sunT, 1]]) { occCam.left = -15; occCam.right = 15; occCam.top = 12; occCam.bottom = -12; occCam.position.set(cx, 10, cz); occCam.up.set(0, 0, -1); occCam.lookAt(cx, 0, cz); occCam.updateProjectionMatrix(); occCam.updateMatrixWorld(); occRoot.userData.sun?.(k); R.setRenderTarget(t); R.setClearColor(0x000000, 0); R.clear(); R.render(occRoot, occCam); }
}
export { OPT }; const MP = new THREE.Vector3();
export function render(out = null) {
  ST.flush(); cam.updateMatrixWorld(); const p = cam.position;
  // 山積みと商品：棚の裏に隠れた区画は描かない。遠い区画は分割の少ない形
  const groups = [[L.heaps, 6], [L.goods, 7]];
  for (const [list, near] of groups) for (const [hi, lo, s, box] of list) { const see = !OPT.on || !hidden(p, box), d = s.center.distanceTo(p) - s.radius, far = d >= near && (OPT.on || list === L.heaps); hi.visible = see && !far; lo.visible = see && far; }
  if (Q.refl && p.y > 0) { // 鏡うつしの世界を描く
    const keep = []; MP.set(p.x, -p.y, p.z); for (const [list] of groups) for (const [hi, lo, , box] of list) { keep.push(hi, hi.visible, lo, lo.visible); const lod = OPT.on || list === L.heaps; hi.visible = !lod; lo.visible = lod; if (OPT.on && hidden(MP, box)) hi.visible = lo.visible = false; } L.flat.visible = fpRoot.visible = false; for (const g of [L.root, L.clear, dynRoot, fx]) { g.scale.y = -1; g.updateMatrixWorld(true); } U.uCam.value.set(p.x, -p.y, p.z); U.uPass.value = 1; const fl = scene.children; R.setRenderTarget(reflT); R.setClearColor(0x000000, 1); R.clear(); mirrorCull(true); R.render(scene, cam); mirrorCull(false); for (const g of [L.root, L.clear, dynRoot, fx]) { g.scale.y = 1; g.updateMatrixWorld(true); } L.flat.visible = fpRoot.visible = true; for (let i = 0; i < keep.length; i += 2) keep[i].visible = keep[i + 1];
  }
  U.uPass.value = 0; U.uCam.value.copy(p); R.setRenderTarget(post.main); R.setClearColor(0x000000, 1); R.clear(); R.render(scene, cam); post.run(out);
}
function mirrorCull() { }
