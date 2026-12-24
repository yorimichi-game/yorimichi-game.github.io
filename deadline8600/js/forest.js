// 森：近くは枝のある木、中くらいは簡単な木、遠くは絵の板。場所は乱数の種で決まるので、いつ来ても同じ木が立つ
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { W, SIZE, HALF, sm, treeAt, ground, slopeAt, pathAt, iceAt, hBil } from './world.js';
import { noise, snowy, boulder, C, reseed, getMats, Kit, beam } from './cabin.js';
import { lit, mtn } from './terrain.js';
import { M } from './peaks.js';
const CS = 64, hash = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2246822519); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function tree(s, tiers, seg) {
  const gs = [], c = new THREE.Color(), put = (g, hex, dark) => { g = g.toNonIndexed(); g.computeVertexNormals(); const p = g.attributes.position, a = []; for (let i = 0; i < p.count; i++) { c.setHex(hex); const k = dark ? .5 + .8 * sm(0, 1.6, Math.hypot(p.getX(i), p.getZ(i))) : 1; a.push(c.r * k, c.g * k, c.b * k); } g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); g.deleteAttribute('uv'); gs.push(g); };
  put(new THREE.CylinderGeometry(.05, .19, 3.4, seg > 9 ? 7 : 4, 1, true).translate(0, 1.2, 0), 0x4a3528);
  for (let i = 0; i < tiers; i++) { const t = i / tiers, r = 1.75 * Math.pow(1 - t, .85) + .16, g = new THREE.ConeGeometry(r, (1.35 - t * .5) * 9 / tiers, seg, seg > 9 ? 2 : 1, true), p = g.attributes.position; g.translate(0, 1.15 + i * 6.12 / tiers + (9 / tiers - 1) * .4, 0);
    for (let v = 0; v < p.count; v++) { const x = p.getX(v), z = p.getZ(v), q = Math.hypot(x, z); if (q > .1) { const a = Math.atan2(z, x), k = 1 + .34 * (noise(a * 2.6 + s * 9 + i * 3 + 20, i + s) - .5) + (seg > 9 ? (Math.round((a + Math.PI) / (Math.PI * 2) * seg) % 2 ? -.2 : .12) * (q / r) : 0); p.setXYZ(v, x * k, p.getY(v) - q * q / r * .22 * k, z * k); } } put(g, 0x2c4238, true); }
  return mergeGeometries(gs);
}
function bare() { // 葉の落ちたカラマツ
  reseed(5); const gs = []; const add = (r0, r1, l, m) => { const g = new THREE.CylinderGeometry(r1, r0, l, 5, 1, true).translate(0, l / 2, 0).toNonIndexed(); g.deleteAttribute('uv'); g.applyMatrix4(m); g.computeVertexNormals(); const a = []; for (let i = 0; i < g.attributes.position.count; i++) a.push(.09, .065, .05); g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); gs.push(g); };
  add(.15, .02, 7.4, new THREE.Matrix4()); for (let i = 0; i < 26; i++) { const y = 1.6 + i * .21, a = i * 2.4, l = (7.6 - y) * .27 + .25; add(.035, .008, l, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, a, -1.25 - .2 * Math.sin(i * 7), 'YXZ')).setPosition(0, y, 0)); } return mergeGeometries(gs);
}
export function initForest(renderer, scene, lite) {
  const R0 = lite ? 48 : 85, R1 = lite ? 170 : 285;
  const cells = new Map();
  const cell = (cx, cz) => { const k = cx * 4096 + cz; let c = cells.get(k); if (c) return c; c = []; for (let i = 0; i < 118; i++) { const x = (cx + hash(cx, cz, i * 5)) * CS, z = (cz + hash(cx, cz, i * 5 + 1)) * CS; if (Math.abs(x) > HALF - 8 || Math.abs(z) > HALF - 8) continue; const f = treeAt(x, z), r = hash(cx, cz, i * 5 + 2); if (r > f || pathAt(x, z) > .25) continue; const q = hash(cx, cz, i * 5 + 3), al = sm(M.c.tree[0], M.c.tree[1], hBil(x, z)); c.push({ x, z, y: hBil(x, z) - .35, s: (.65 + q * q * 1.35) * (.5 + .62 * al) * (i % 13 === 0 ? 1.25 : 1), r: hash(cx, cz, i * 5 + 4), t: r < .06 ? 2 : i & 1 }); } cells.set(k, c); return c; };
  const m0 = lit(snowy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), .52, .8, .95)), m2 = lit(snowy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), .7, 1, .8));
  const G0 = [tree(0, 9, 15), tree(1, 9, 15), bare()], G1 = [tree(0, 5, 7), tree(1, 5, 7), G0[2]];
  const inst = (g, m, n, sh) => { const x = new THREE.InstancedMesh(g, m, n); x.count = 0; x.frustumCulled = false; x.castShadow = sh; x.receiveShadow = true; x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(x); return x; };
  const L0 = G0.map((g, i) => inst(g, i < 2 ? m0 : m2, 900, true)), L1 = G1.map((g, i) => inst(g, i < 2 ? m0 : m2, 5200, false));
  // 遠くの木の絵
  const rt = new THREE.WebGLRenderTarget(512, 512, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), ts = new THREE.Scene(), tc = new THREE.OrthographicCamera(-4, 4, 8, 0, -20, 20); tc.position.set(0, 0, 0);
  const bm = snowy(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), .52, .8, .95); [0, 1].forEach(i => { const m = new THREE.Mesh(G0[i], bm); m.position.x = i ? 2 : -2; ts.add(m); }); ts.add(new THREE.HemisphereLight(0xffffff, 0x8890a0, 3.1)); lit(bm);
  const oc = renderer.getClearColor(new THREE.Color()).clone(), oa = renderer.getClearAlpha(); renderer.setClearColor(0x55666a, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(ts, tc); renderer.setRenderTarget(null); renderer.setClearColor(oc, oa);
  const MAXB = 60000, bg = new THREE.InstancedBufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); bg.setIndex([0, 1, 2, 0, 2, 3]); const ba = new THREE.InstancedBufferAttribute(new Float32Array(MAXB * 4), 4), bb = new THREE.InstancedBufferAttribute(new Float32Array(MAXB), 1); ba.setUsage(THREE.DynamicDrawUsage); bg.setAttribute('a', ba); bg.setAttribute('t', bb); bg.instanceCount = 0;
  const BU = { map: { value: rt.texture }, mt: mtn, sun: { value: new THREE.Color() }, sky: { value: new THREE.Color() }, fogC: { value: new THREE.Color() }, fd: { value: 0 } };
  const bill = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: BU, vertexShader: `attribute vec4 a;attribute float t;varying vec2 v;varying float D,l;varying vec2 m;void main(){vec3 d=cameraPosition-a.xyz;vec2 r=normalize(vec2(d.z,-d.x));float s=a.w*8.;vec3 p=a.xyz+vec3(r.x,0.,r.y)*position.x*s*.5+vec3(0.,position.y*s,0.);v=vec2((position.x+.5+step(.5,t))*.5,position.y);m=a.xz/${SIZE}.+.5;D=distance(cameraPosition,p);l=fract(t*7.13);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D map,mt;uniform vec3 sun,sky,fogC;uniform float fd;varying vec2 v;varying float D,l;varying vec2 m;void main(){vec4 c=texture2D(map,v);if(c.a<.42)discard;vec3 o=c.rgb/max(c.a,.5)*(.75+.4*l)*(sky+sun*texture2D(mt,m).r*(.45+.55*v.y));float f=1.-exp(-fd*fd*D*D);gl_FragColor=vec4(mix(o,fogC,f),1.);}` })); bill.frustumCulled = false; scene.add(bill);
  // 岩
  reseed(77); const mt = getMats(), rk = [boulder(1.7, 1.15, 1.4, C(0xb3aca6), .5), boulder(1.2, 1.35, 1.5, C(0x9c999a), .5)].map(g => inst(g, mt.stone, 500, true));
  const o = new THREE.Object3D(); let px = 1e9, pz = 1e9, bx = 1e9, bz = 1e9;
  const place = (m, t, y) => { if (m.count >= m.instanceMatrix.count) return; o.position.set(t.x, y, t.z); o.rotation.set((t.r - .5) * .09, t.r * 40, (t.r * 7 % 1 - .5) * .09, 'YXZ'); o.scale.set(t.s, t.s * (1 + (t.r * 13 % 1) * .28), t.s); o.updateMatrix(); m.setMatrixAt(m.count++, o.matrix); };
  function update(p, force) {
    if (force || Math.hypot(p.x - px, p.z - pz) > 9) {
      px = p.x; pz = p.z; for (const m of [...L0, ...L1, ...rk]) m.count = 0; const R = 300, c0 = Math.floor((p.x - R) / CS), c1 = Math.floor((p.x + R) / CS), d0 = Math.floor((p.z - R) / CS), d1 = Math.floor((p.z + R) / CS);
      for (let i = c0; i <= c1; i++) for (let j = d0; j <= d1; j++) { for (const t of cell(i, j)) { const d = Math.hypot(t.x - p.x, t.z - p.z); if (d < R0) place(L0[t.t], t, t.g ??= ground(t.x, t.z) - .3); else if (d < R1) place(L1[t.t], t, t.y); }
        for (let q = 0; q < 5; q++) { const x = (i + hash(i, j, 900 + q * 3)) * CS, z = (j + hash(i, j, 901 + q * 3)) * CS, w = hash(i, j, 902 + q * 3); if (Math.abs(x) > HALF - 9 || Math.abs(z) > HALF - 9 || pathAt(x, z) > .05 || iceAt(x, z) > .85 || Math.hypot(x - p.x, z - p.z) > 240) continue; if (w > .22 + sm(M.c.rock[0], M.c.rock[1], hBil(x, z)) * .5 || W.pads.some(a => Math.hypot(a[0] - x, a[1] - z) < a[2] * 1.5)) continue; place(rk[q & 1], { x, z, r: w * 3 % 1, s: .5 + w * w * 9 }, hBil(x, z) - .22 - w * w * 2.6); } }
      for (const m of [...L0, ...L1, ...rk]) m.instanceMatrix.needsUpdate = true;
    }
    if (force || Math.hypot(p.x - bx, p.z - bz) > 45) {
      bx = p.x; bz = p.z; let n = 0; const R = 1750, a = ba.array, b = bb.array, c0 = Math.floor((p.x - R) / CS), c1 = Math.floor((p.x + R) / CS), d0 = Math.floor((p.z - R) / CS), d1 = Math.floor((p.z + R) / CS);
      for (let i = c0; i <= c1; i++) for (let j = d0; j <= d1; j++) { const d = Math.hypot((i + .5) * CS - p.x, (j + .5) * CS - p.z); if (d > R || d < R1 - 110) continue; const th = d > 1100 ? 4 : d > 650 ? 3 : d > 420 ? 2 : 1, k = 1 + (th - 1) * .16; const c = cell(i, j); for (let q = 0; q < c.length; q++) { const t = c[q]; if (t.t === 2 || q % th || n >= MAXB) continue; const D = Math.hypot(t.x - p.x, t.z - p.z); if (D < R1) continue; a[n * 4] = t.x; a[n * 4 + 1] = t.y - .3; a[n * 4 + 2] = t.z; a[n * 4 + 3] = t.s * k; b[n++] = t.t + t.r * .4; } }
      ba.needsUpdate = bb.needsUpdate = true; bg.instanceCount = n;
    }
  }
  // 幹とのぶつかり
  const hit = (x, z) => { const i = Math.floor(x / CS), j = Math.floor(z / CS); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { if ((a < i && x - i * CS > 1) || (a > i && (i + 1) * CS - x > 1) || (b < j && z - j * CS > 1) || (b > j && (j + 1) * CS - z > 1)) continue; for (const t of cell(a, b)) if (Math.abs(t.x - x) < .8 && Math.hypot(t.x - x, t.z - z) < .26 + .17 * t.s) return true; } return false; };
  // 太陽の方向に木があるか（0:日なた 〜 1:木かげ）
  const shade = (x, z, y, d) => { const l = Math.hypot(d.x, d.z) || 1e-3, ux = d.x / l, uz = d.z / l, t = d.y / l, i = Math.floor(x / CS), j = Math.floor(z / CS); let s = 0; for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const q of cell(a, b)) { const dx = q.x - x, dz = q.z - z, L = dx * ux + dz * uz; if (L < .3 || L > 34) continue; const h = y + 1.5 + L * t - q.y, H = 7.4 * q.s; if (h < 0 || h > H) continue; if (Math.abs(dx * uz - dz * ux) < (q.t === 2 ? .25 : 1.5 * (1 - h / H) + .2) * q.s) s += q.t === 2 ? .3 : .8; if (s >= 1) return 1; } return Math.min(1, s); };
  return { shade, update, hit, BU, info: () => [L0.map(m => m.count), L1.map(m => m.count), bg.instanceCount] };
}
