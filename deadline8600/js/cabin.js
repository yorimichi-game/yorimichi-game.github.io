// 建物づくりの部品と、丸太小屋の生成。すべてコードで形を作ります。
// 単位はメートル。原点は建物の中心・地面の高さ。正面（ドア）は +z 側。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------- 乱数とノイズ ----------
let seed = 7; export const reseed = n => { seed = n; };
export const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const rr = (a, b) => a + (b - a) * R();
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (h2(i, j) * (1 - f) + h2(i + 1, j) * f) * (1 - g) + (h2(i, j + 1) * (1 - f) + h2(i + 1, j + 1) * f) * g; };
export const sstep = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// ---------- 筆で描いたようなテクスチャ ----------
export function canvasTex(size, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const wrapStroke = (g, s, f) => { for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { g.save(); g.translate(dx, dy); f(); g.restore(); } };
export const woodTex = () => canvasTex(512, (g, s) => {
  g.fillStyle = '#c9c4bd'; g.fillRect(0, 0, s, s); g.lineCap = 'round';
  for (let i = 0; i < 420; i++) {
    const x = R() * s, y = R() * s, l = rr(60, 260), v = Math.round(rr(105, 250)), w = rr(2, 11), b = rr(-5, 5);
    g.strokeStyle = `rgba(${v},${v - 5},${v - 12},${rr(.12, .42)})`; g.lineWidth = w;
    wrapStroke(g, s, () => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + b, x + l, y + b * .4); g.stroke(); });
  }
  for (let i = 0; i < 70; i++) {
    const x = R() * s, y = R() * s, l = rr(80, 320), b = rr(-4, 4);
    g.strokeStyle = `rgba(48,34,26,${rr(.25, .6)})`; g.lineWidth = rr(.8, 2.4);
    wrapStroke(g, s, () => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + b, x + l, y); g.stroke(); });
  }
  for (let i = 0; i < 6; i++) { const x = rr(40, s - 40), y = rr(20, s - 20), r = rr(5, 10); for (let k = 3; k > 0; k--) { g.fillStyle = `rgba(58,38,26,${.22 * (4 - k)})`; g.beginPath(); g.ellipse(x, y, r * k * .75, r * k * .36, 0, 0, 7); g.fill(); } }
});
export const stoneTex = () => canvasTex(512, (g, s) => {
  g.fillStyle = '#bdbbb8'; g.fillRect(0, 0, s, s); g.lineCap = 'round';
  for (let i = 0; i < 900; i++) {
    const x = R() * s, y = R() * s, a = rr(-.9, .5), l = rr(10, 60), v = Math.round(rr(90, 248));
    g.strokeStyle = `rgba(${v},${v - 2},${v - 6 + rr(0, 12)},${rr(.12, .4)})`; g.lineWidth = rr(4, 20);
    wrapStroke(g, s, () => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); });
  }
  for (let i = 0; i < 40; i++) { let x = R() * s, y = R() * s; g.strokeStyle = 'rgba(40,40,48,.35)'; g.lineWidth = rr(.8, 2); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x += rr(-22, 22), y += rr(4, 22)); g.stroke(); }
});
export const snowTex = () => canvasTex(512, (g, s) => {
  g.fillStyle = '#f1f3f6'; g.fillRect(0, 0, s, s); g.lineCap = 'round';
  for (let i = 0; i < 500; i++) {
    const x = R() * s, y = R() * s, l = rr(30, 130), c = R() < .5 ? '255,255,255' : '208,218,232';
    g.strokeStyle = `rgba(${c},${rr(.08, .28)})`; g.lineWidth = rr(6, 26); const b = rr(-10, 10);
    wrapStroke(g, s, () => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + b, x + l, y); g.stroke(); });
  }
});

// ---------- 材質：上を向いた面に雪が積もる ----------
export const snowU = { uSnow: { value: 1 } };
export function snowy(mat, lo = .55, hi = .85, amt = 1) {
  mat.onBeforeCompile = s => {
    s.uniforms.uSnow = snowU.uSnow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        mat4 mm=modelMatrix;
        #ifdef USE_INSTANCING
        mm=modelMatrix*instanceMatrix;
        #endif
        vWP=(mm*vec4(transformed,1.)).xyz; vWN=normalize(mat3(mm)*objectNormal);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWP;varying vec3 vWN;uniform float uSnow;
        float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float sn=vn(vWP.xz*2.3+vWP.y*vec2(1.7,3.1))*.55+vn(vWP.xz*8.+vWP.y*vec2(-9.,13.))*.45;
        float sm=smoothstep(${lo.toFixed(2)},${hi.toFixed(2)},vWN.y+(sn-.5)*.7)*${amt.toFixed(2)}*uSnow;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.95),sm);`);
  };
  mat.customProgramCacheKey = () => 'snowy' + lo + hi + amt;
  return mat;
}

// ---------- 形の部品 ----------
export const C = (hex, j = .1) => { const c = new THREE.Color(hex), k = 1 + rr(-j, j); return c.multiplyScalar(k); };
export function paint(g, col, fn) {
  if (g.index) g = g.toNonIndexed();
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const k = fn ? fn(g.attributes.position, g.attributes.normal, i) : 1; a[i * 3] = col.r * k; a[i * 3 + 1] = col.g * k; a[i * 3 + 2] = col.b * k; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
// 面取りした角材（x方向に長い）。木口は明るくする
export function beam(len, h, t, col, ch = .03, wob = 0, end = 1.25) {
  const y = h / 2, z = t / 2, P = [[-y + ch, z], [y - ch, z], [y, z - ch], [y, -z + ch], [y - ch, -z], [-y + ch, -z], [-y, -z + ch], [-y, z - ch]];
  const seg = wob ? Math.max(1, Math.round(len / .7)) : 1, pos = [], nor = [], uv = [], cl = [], u0 = R() * 5, v0 = R();
  const off = [...Array(seg + 1)].map(() => [rr(-wob, wob), rr(-wob, wob)]);
  const pt = (i, k) => [-len / 2 + len * i / seg, P[k][0] + off[i][0], P[k][1] + off[i][1]];
  const push = (p, n, u, v, k) => { pos.push(...p); nor.push(...n); uv.push(u, v); cl.push(col.r * k, col.g * k, col.b * k); };
  let per = 0;
  for (let k = 0; k < 8; k++) {
    const q = (k + 1) % 8, dy = P[q][0] - P[k][0], dz = P[q][1] - P[k][1], d = Math.hypot(dy, dz), n = [0, -dz / d, dy / d];
    const e = d < ch * 1.6 ? 1.12 : 1;
    for (let i = 0; i < seg; i++) {
      const a = pt(i, k), b = pt(i + 1, k), c = pt(i + 1, q), f = pt(i, q);
      const ua = u0 + a[0] / 1.6, ub = u0 + b[0] / 1.6, va = v0 + per / 1.1, vb = v0 + (per + d) / 1.1;
      for (const [p, u, v] of [[a, ua, va], [b, ub, va], [c, ub, vb], [a, ua, va], [c, ub, vb], [f, ua, vb]]) push(p, n, u, v, e);
    }
    per += d;
  }
  for (const [i, s] of [[0, -1], [seg, 1]]) for (let k = 1; k < 7; k++) {
    const tri = s > 0 ? [0, k + 1, k] : [0, k, k + 1];
    for (const m of tri) { const p = pt(i, m); push(p, [s, 0, 0], p[1] * .8, p[2] * .8, end); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  return fixWinding(g);
}
// 法線と面の向きをそろえる
function fixWinding(g) {
  const p = g.attributes.position, n = g.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), m = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); m.fromBufferAttribute(n, i);
    if (b.sub(a).cross(c.sub(a)).dot(m) < 0) for (const at of Object.values(g.attributes)) for (let k = 0; k < at.itemSize; k++) { const o = (i + 1) * at.itemSize + k, q = (i + 2) * at.itemSize + k, t = at.array[o]; at.array[o] = at.array[q]; at.array[q] = t; }
  }
  return g;
}
// 角の丸い、でこぼこの石
export function stone(w, h, d, col, rough = .07) {
  const g = new THREE.BoxGeometry(w, h, d, 3, 2, 2), p = g.attributes.position, s = R() * 99, m = Math.min(w, h, d);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ex = Math.abs(x) / (w / 2), ey = Math.abs(y) / (h / 2), ez = Math.abs(z) / (d / 2), e = Math.max(0, ex + ey + ez - 1.6) * .13 * m;
    const q = (a) => (h2(x * 7.3 + a + s, y * 9.1 + z * 5.7) - .5) * 2 * rough * m * 1.8;
    p.setXYZ(i, x - Math.sign(x) * e + q(1), y - Math.sign(y) * e + q(2), z - Math.sign(z) * e + q(3));
  }
  const f = g.toNonIndexed(); f.computeVertexNormals();
  const u = f.attributes.uv, o = R(); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w * .9 + o, u.getY(i) * h * .9 + o * 3);
  return paint(f, col);
}
// 大きな岩：球をゆがめて面を立てる
export function boulder(w, h, d, col, rough = .3) {
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, s = R() * 99, cut = [...Array(4)].map(() => { const a = R() * 6.3, e = rr(-.35, .9), c = Math.cos(e); return [Math.cos(a) * c, Math.sin(e), Math.sin(a) * c, rr(.62, .9)]; });
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + rough * (noise(x * 1.5 + s, z * 1.5 + y * 1.1) - .5) + rough * .5 * (noise(x * 3.4 + s + 9, z * 3.4 - y * 2.9) - .5); x *= k; y *= k; z *= k; for (const c of cut) { const q = x * c[0] + y * c[1] + z * c[2] - c[3]; if (q > 0) { x -= c[0] * q * .85; y -= c[1] * q * .85; z -= c[2] * q * .85; } } p.setXYZ(i, x * w * .56, y * h * .56, z * d * .56); }
  const f = g.index ? g.toNonIndexed() : g; f.computeVertexNormals(); const u = f.attributes.uv, q = f.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, (q.getX(i) + q.getZ(i) * .7) * .34 + s, q.getY(i) * .4 + s); return paint(f, col);
}
// ふっくらした雪のかたまり
export function pillow(w, h, d, sx = 10, sz = 6) {
  const g = new THREE.PlaneGeometry(1, 1, sx, sz); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, s = R() * 50;
  const e = t => Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.7));
  for (let i = 0; i < p.count; i++) {
    const a = e(p.getX(i) * 2), b = e(p.getZ(i) * 2), k = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(a), 5))) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(b), 5)));
    p.setXYZ(i, a * w / 2, k * h * (.7 + .6 * noise(a * w * 2.2 + s, b * d * 2.2)) - .015, b * d / 2 + (noise(a * w * 2 + s, 3) - .5) * .05 * d);
  }
  g.computeVertexNormals(); return paint(g, new THREE.Color(1, 1, 1));
}
export const cyl = (r1, r2, h, n, col, open = false) => paint(new THREE.CylinderGeometry(r1, r2, h, n, 1, open), col, (p, nn, i) => Math.abs(nn.getY(i)) > .9 ? 1.35 : 1);

export class Kit {
  constructor() { this.b = {}; }
  add(m, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed();
    g.applyMatrix4(x.isMatrix4 ? x : new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)));
    (this.b[m] ||= []).push(g); return this;
  }
  into(kit, M) { for (const k in this.b) for (const g of this.b[k]) kit.add(k, g, M); }
  build(mats) {
    const G = new THREE.Group();
    for (const k in this.b) { const m = new THREE.Mesh(mergeGeometries(this.b[k]), mats[k]); m.name = k; m.castShadow = !/glass|pane|glow|ice/.test(k); m.receiveShadow = !/glass|pane|glow/.test(k); G.add(m); }
    return G;
  }
}

// ---------- 色 ----------
const LOG0 = [0x7a5136, 0x6d472f, 0x85593a, 0x634230, 0x76503a], TRIM = 0x4b3225, PLANK = [0x6b4a36, 0x5d4131, 0x775440], RED = 0x8e2f27, STONE = [0x7d7f86, 0x6a6d76, 0x8f8d8a, 0x5d616b, 0x857c74], INN = [0x9a6c45, 0x8d6240, 0xa5764c];
const pick = a => a[Math.floor(R() * a.length)];

let MATS;
export function getMats() {
  if (MATS) return MATS; seed = 7;
  const wt = woodTex(), st = stoneTex(), sn = snowTex(), std = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, ...o });
  const pt = paneTex(), paneMat = new THREE.MeshBasicMaterial({ vertexColors: true, map: pt });
  return MATS = {
    wood: snowy(std({ map: wt, bumpMap: wt, bumpScale: 1.6 }), .72, 1.0),
    deck: snowy(std({ map: wt, bumpMap: wt, bumpScale: 1.6 }), .98, 1.3, .8),
    stone: snowy(std({ map: st, bumpMap: st, bumpScale: 2 }), .62, .95),
    shake: snowy(std({ map: wt, bumpMap: wt, bumpScale: 1.6 }), .72, 1.02, .85),
    mortar: std({ map: st }), snow: std({ map: sn, roughness: .8 }),
    inn: std({ map: wt, bumpMap: wt, bumpScale: 1.2, color: 0xc8c8c8 }), iron: std({ roughness: .55, metalness: .5 }), cloth: std({ map: sn, roughness: 1 }),
    ice: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .12, transparent: true, opacity: .62 }),
    concrete: snowy(std({ map: st }), .7, 1), metal: snowy(std({ map: sn, roughness: .45, metalness: .35 }), .7, 1),
    pane: paneMat, paneOff: new THREE.MeshStandardMaterial({ vertexColors: true, map: pt, color: 0x39465a, roughness: .25 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
    inpane: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .28, depthWrite: false })
  };
}
// o: 大きさと内容の指定
export function buildCabin(o = {}) {
  const { W = 3.5, L = 4, K = .9, sd = 7, shut = 0x8e2f27, sign: signTxt = null, props = false, refuge = false, interior = true, lamp = true, log = LOG0 } = o;
  const FLOOR = .55, BASE = 1.15, H = 3.3, ZF = L + 1.2, ZB = -L - .7, DECK = L + 2.1;
  const A = Math.atan(K), SL = (W + 0.8) / Math.cos(A), RY = H + W * K + 0.14, CH = { x: W - 1.4, z: -L * .3 };
  seed = sd; const mats = getMats(), k = new Kit(), LOG = log, SH = shut, SH2 = new THREE.Color(shut).multiplyScalar(.62).getHex(), acts = [], fx = W - 1.45;

  // ===== 石積みの土台 =====
  const doorHole = (x0, x1, y1) => y1 > FLOOR + .05 && x1 > -.68 && x0 < .68;
  function stoneWall(len, M, holed) {
    let y = -.35; const hs = [.3, .27, .24, .25, .23, .21];
    hs.forEach((h, r) => {
      let x = -len / 2;
      while (x < len / 2 - .01) {
        let w = Math.min(rr(.3, .74), len / 2 - x); if (len / 2 - x - w < .22) w = len / 2 - x;
        let a = x, b = x + w;
        if (holed && doorHole(a, b, y + h)) { if (a < -.68) b = -.68; else if (b > .68) a = .68; else { x += w; continue; } }
        if (b - a > .08) { const kk = new Kit(); kk.add('stone', stone(b - a - .018, h - .016, .27, C(pick(STONE), .14)), (a + b) / 2, y + h / 2, rr(.035, .07)); kk.into(k, M); }
        x += w;
      }
      y += h;
    });
  }
  const T = (x, y, z, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
  stoneWall(2 * W + .36, T(0, 0, L + .02), true); stoneWall(2 * W + .36, T(0, 0, -L - .02, Math.PI));
  stoneWall(2 * L + .1, T(W + .02, 0, 0, Math.PI / 2)); stoneWall(2 * L + .1, T(-W - .02, 0, 0, -Math.PI / 2));
  const core = (x0, x1, y0, y1, z0, z1, m = 'mortar', c = 0x3a3a3e) => k.add(m, paint(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), new THREE.Color(c)), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  for (const s of [-1, 1]) { core(s > 0 ? W - .12 : -W - .1, s > 0 ? W + .1 : -W + .12, -.4, BASE, -L, L); }
  core(-W, W, -.4, BASE, -L - .1, -L + .12); core(-W, -.62, -.4, BASE, L - .12, L + .1); core(.62, W, -.4, BASE, L - .12, L + .1); core(-.62, .62, -.4, FLOOR, L - .12, L + .1);

  // ===== 丸太の壁 =====
  const N = 8, lh = (H - BASE) / N, WY0 = BASE + lh, WY1 = BASE + lh * 5, WH = WY1 - WY0;
  const sz1 = L > 3.6 ? L * .475 : 0, zs = sz1 ? [-sz1, sz1] : [0], frontO = [[-.62, .62, 0, WY1], [-fx - .55, -fx + .55, WY0, WY1], [fx - .55, fx + .55, WY0, WY1]], sideO = zs.map(z => [z - .55, z + .55, WY0, WY1]), backO = [[-.55, .55, WY0, WY1]];
  function courses(len, y0, y1, n, opens, M, piece) {
    const h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) {
      const y = y0 + h * (i + .5); let segs = [[-len / 2, len / 2]];
      for (const [a, b, o0, o1] of opens) if (y > o0 && y < o1) segs = segs.flatMap(([s, e]) => b <= s || a >= e ? [[s, e]] : [[s, a], [b, e]].filter(q => q[1] - q[0] > .03));
      for (const [s, e] of segs) { const q = new Kit(); piece(q, (s + e) / 2, y, e - s, h, i); q.into(k, M); }
    }
  }
  const logP = (q, x, y, l, h, i) => q.add('wood', beam(l, h - .008, .25, C(pick(LOG), .12), .055, .007, 1.5), x, y, 0);
  const OV = .3;
  courses(2 * W + 2 * OV, BASE, H, N, frontO, T(0, 0, L), logP); courses(2 * W + 2 * OV, BASE, H, N, backO, T(0, 0, -L, Math.PI), logP);
  courses(2 * L + 2 * OV, BASE, H, N, sideO.map(([a, b, c, d]) => [-b, -a, c, d]), T(W, 0, 0, Math.PI / 2), logP); courses(2 * L + 2 * OV, BASE, H, N, sideO, T(-W, 0, 0, -Math.PI / 2), logP);
  // 内張り
  const inP = (q, x, y, l, h) => q.add('inn', beam(l, h - .006, .05, C(pick(INN), .08), .012), x, y, 0);
  const lining = (len, op, M) => { courses(len, FLOOR, BASE, 2, op, M, inP); courses(len, BASE, H, N, op, M, inP); };
  lining(2 * W - .3, frontO, T(0, 0, L - .155)); lining(2 * W - .3, backO, T(0, 0, -L + .155)); lining(2 * L - .3, sideO, T(W - .155, 0, 0, -Math.PI / 2)); lining(2 * L - .3, sideO.map(([a, b, c, d]) => [a, b, c, d]), T(-W + .155, 0, 0, -Math.PI / 2));

  // ===== 妻壁（縦板） =====
  for (const s of [-1, 1]) {
    for (let x = -W + .02; x < W - .03; x += .235) {
      const w = .225, g = new THREE.BoxGeometry(w, 1, .07), p = g.attributes.position, cx = x + w / 2;
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) > 0 ? H + (W - Math.abs(cx + p.getX(i))) * K + .02 : H - .06);
      const u = g.attributes.uv; for (let i = 0; i < u.count; i++) { const a = p.getY(i) / 1.6 + x * 3.1; u.setXY(i, a, (p.getX(i) + p.getZ(i)) + x * 1.7); }
      k.add('wood', paint(g, C(pick(PLANK), .16)), cx, 0, s * (L + rr(0, .025)));
    }
    k.add('wood', beam(2 * W + .7, .24, .34, C(TRIM), .03), 0, H + .02, s * (L + .04));
  }

  // ===== 窓 =====
  function windowKit(w, h, shut = true) {
    const q = new Kit(), f = .09, c = () => C(TRIM, .08);
    q.add('wood', beam(w + .2, f + .03, .16, c()), 0, h / 2, .1); q.add('wood', beam(w + .32, f, .26, c()), 0, -h / 2, .14);
    for (const s of [-1, 1]) q.add('wood', beam(h, f, .15, c()), s * w / 2, 0, .1, 0, 0, Math.PI / 2);
    q.add('wood', beam(h, .045, .06, c(), .01), 0, 0, .05, 0, 0, Math.PI / 2); q.add('wood', beam(w, .045, .06, c(), .01), 0, .06, .05);
    q.add('pane', paint(new THREE.PlaneGeometry(w, h), new THREE.Color(1, 1, 1)), 0, 0, .02);
    q.add('inpane', paint(new THREE.PlaneGeometry(w, h), new THREE.Color(1, 1, 1)), 0, 0, -.03, 0, Math.PI);
    for (const y of [-h / 2, h / 2]) q.add('inn', beam(w + .2, .09, .06, C(0x6b472e)), 0, y, -.2); for (const s of [-1, 1]) q.add('inn', beam(h + .1, .09, .06, C(0x6b472e)), s * (w / 2 + .03), 0, -.2, 0, 0, Math.PI / 2);
    q.add('inn', beam(h, .04, .05, C(0x6b472e), .01), 0, 0, -.06, 0, 0, Math.PI / 2);
    q.add('snow', pillow(w + .26, .11, .2), 0, -h / 2 + .045, .17);
    if (shut) for (const s of [-1, 1]) {
      const cx = s * (w / 2 + .33), t = rr(-.05, .1);
      for (let i = 0; i < 3; i++) q.add('wood', beam(h + .04, .155, .035, C(SH, .16), .012), cx + (i - 1) * .16, 0, .155 + (i - 1) * t * .2, 0, 0, Math.PI / 2);
      for (const y of [-.34, .34]) q.add('wood', beam(.47, .08, .035, C(SH2), .01), cx, y * h, .19);
      q.add('wood', beam(.78, .07, .03, C(SH2), .01), cx, 0, .188, 0, 0, s * .95);
    }
    return q;
  }
  const wy = (WY0 + WY1) / 2;
  for (const x of [-fx, fx]) windowKit(1.1, WH).into(k, T(x, wy, L));
  for (const z of zs) { windowKit(1.1, WH).into(k, T(W, wy, z, Math.PI / 2)); windowKit(1.1, WH).into(k, T(-W, wy, z, -Math.PI / 2)); }
  windowKit(1.1, WH).into(k, T(0, wy, -L, Math.PI));
  windowKit(.85, .85, false).into(k, T(0, H + W * K * .36, L + .05)); windowKit(.7, .7, false).into(k, T(0, H + W * K * .36, -L - .05, Math.PI));

  // ===== 屋根 =====
  const roofM = (s, d, z, lift, tilt = 0) => { const a = s > 0 ? -A : A; return new THREE.Matrix4().makeRotationZ(a + s * tilt).setPosition(s * d * Math.cos(A) + s * Math.sin(A) * lift, RY - d * Math.sin(A) + Math.cos(A) * lift, z); };
  const zm = (ZF + ZB) / 2, zl = ZF - ZB;
  for (const s of [-1, 1]) {
    k.add('wood', paint(new THREE.BoxGeometry(SL, .06, zl), new THREE.Color(0x3d2a20)), roofM(s, SL / 2, zm, -.03));
    for (let z = ZB + .25; z < ZF; z += .78) k.add('wood', beam(SL + .06, .17, .12, C(0x573a29), .02), roofM(s, SL / 2 + .03, z, -.14));
    for (const z of [ZB, ZF]) k.add('wood', beam(SL + .1, .3, .06, C(0x5a3a28), .02), roofM(s, SL / 2, z, -.05));
    const rows = 20;
    for (let r = 0; r < rows; r++) for (let z = ZB - .05; z < ZF + .02;) {
      const w = rr(.15, .32); if (r > 9 || (z < ZB + .4 || z > ZF - .4) || r > 0) {
        const l = rr(.42, .54); k.add('shake', beam(l, .035, w - .012, C(pick([0x5f5048, 0x6d5a4c, 0x51463f, 0x75665a]), .14), .008), roofM(s, SL + .06 - r * (SL / rows) - l / 2 + rr(-.03, .04), z + w / 2, .035 + rr(0, .012), .045));
      } z += w;
    }
  }
  k.add('wood', beam(zl + .15, .2, .2, C(0x4d3324)), 0, RY - .2, zm, 0, Math.PI / 2);
  for (const x of [-W, -W / 2, W / 2, W]) k.add('wood', beam(ZF - L + .3, .22, .2, C(0x573a29)), x, RY - Math.abs(x) * K - .34, (ZF + L) / 2 - .1, 0, Math.PI / 2);
  for (const s of [-1, 1]) k.add('wood', beam(1.15, .13, .13, C(TRIM)), s * W, 2.85, L + .5, 0, -Math.PI / 2, .78);

  // 屋根の雪（棟をまたぐ1枚の厚い面）
  {
    const ns = 72, nz = 90, D0 = SL - .42, pos = [], uv = [], idx = [], e = t => Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.8));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= ns; i++) {
      const b = e(j / nz * 2 - 1), tz = i / ns * 2 - 1, q = Math.sign(tz) * Math.pow(Math.abs(e(tz)), .9), z = zm + b * (zl / 2 + .03);
      const D = D0 + (noise(z * 1.1, q > 0 ? 3 : 9) - .45) * .9, d = Math.abs(q) * D, s = Math.tanh(q * 9);
      let t = .4 * (.72 + .6 * noise(z * .7 + 5, q * 4)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(q), 14))) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(b), 22)));
      const x0 = Math.sign(q) * d * Math.cos(A), cd = Math.hypot(x0 - CH.x, z - CH.z); t *= .12 + .88 * sstep(.55, 1.35, cd + noise(x0 * 3, z * 3) * .25);
      const nx = Math.sin(A) * s, ny = Math.sqrt(1 - nx * nx);
      pos.push(x0 + nx * t, RY - d * Math.sin(A) + ny * t + .045 - .12 * Math.exp(-d * 5) * 0, z); uv.push(d * Math.sign(q) * .3, z * .3);
      if (i < ns && j < nz) { const a = j * (ns + 1) + i, c = a + ns + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    k.add('snow', paint(g, new THREE.Color(1, 1, 1)));
  }
  // つらら
  for (const s of [-1, 1]) for (let z = ZB + .1; z < ZF; z += rr(.07, .3)) { if (noise(z * .9, s * 7) < .38) continue; const l = rr(.08, .5) * (noise(z * .9, s * 7) + .25), g = new THREE.ConeGeometry(rr(.014, .03), l, 5); g.rotateX(Math.PI); k.add('ice', paint(g, new THREE.Color(.8, .9, 1)), s * (SL * Math.cos(A) + .03), RY - SL * Math.sin(A) - l / 2, z); }

  // ===== 煙突 =====
  const CT = RY + .48; for (let y = 3.6, r = 0; y < CT; r++) {
    const h = rr(.2, .27), a = r % 2 ? .02 : -.02;
    for (let i = 0; i < 4; i++) { const q = new Kit(), w = rr(.36, .5); q.add('stone', stone(w - .012, h - .014, .28, C(pick(STONE), .14)), -.44 + w / 2 + a, y + h / 2, .3); q.add('stone', stone(.88 - w - .012, h - .014, .28, C(pick(STONE), .14)), .44 - (.88 - w) / 2 + a, y + h / 2, .3); q.into(k, T(CH.x, 0, CH.z, i * Math.PI / 2)); }
    y += h;
  }
  core(CH.x - .32, CH.x + .32, 3.4, CT - .07, CH.z - .32, CH.z + .32);
  k.add('stone', stone(1.12, .12, 1.12, C(0x74767c), .04), CH.x, CT + .07, CH.z);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.add('stone', stone(.2, .24, .2, C(0x63666e)), CH.x + a * .38, CT + .23, CH.z + b * .38);
  k.add('stone', stone(1.16, .09, 1.16, C(0x6c6f76), .04), CH.x, CT + .39, CH.z); k.add('snow', pillow(1.14, .24, 1.14, 10, 10), CH.x, CT + .42, CH.z);

  // ===== テラス =====
  for (let x = -W - .1; x < W + .05; x += .21) k.add('deck', beam(DECK - L - .1, .05, .2, C(pick([0x7d6350, 0x6e5747, 0x8a6e59]), .12), .01), x + .1, FLOOR - .025, (DECK + L) / 2 + .05, 0, Math.PI / 2, 0);
  for (const z of [L + .4, DECK - .05]) k.add('wood', beam(2 * W + .24, .17, .13, C(TRIM)), 0, FLOOR - .14, z);
  for (const x of [-W, -1.2, 1.2, W]) { k.add('stone', stone(.42, .5, .42, C(pick(STONE))), x, .02, DECK - .1); }
  const post = (x, z, h = 1.02) => { k.add('wood', beam(h, .13, .13, C(LOG[1])), x, FLOOR + h / 2, z, 0, 0, Math.PI / 2); k.add('snow', pillow(.17, .11, .17, 6, 6), x, FLOOR + h, z); };
  const rail = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), ry = -Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; k.add('wood', beam(l, .09, .14, C(LOG[2])), cx, FLOOR + .93, cz, 0, ry); k.add('wood', beam(l, .11, .05, C(LOG[0])), cx, FLOOR + .5, cz, 0, ry); k.add('snow', pillow(l - .12, .1, .16, Math.round(l * 7), 5), cx, FLOOR + .97, cz, 0, ry); };
  const dz = DECK - .1, PX = (W + .9) / 2;
  for (const s of [-1, 1]) { post(s * W, dz); post(s * PX, dz); post(s * .85, dz); post(s * W, L + .5, .98); rail(s * W, dz, s * PX, dz); rail(s * PX, dz, s * .85, dz); rail(s * W, dz, s * W, L + .5); }
  for (let i = 0; i < 3; i++) for (const o of [0, .16]) k.add('deck', beam(1.55, .055, .15, C(0x7d6350, .12), .01), 0, FLOOR - .16 * (i + 1), DECK + .1 + i * .32 + o);
  for (let i = 0; i < 4; i++) k.add('wood', beam(1.55, .15, .03, C(TRIM, .08), .006), 0, FLOOR - .1 - .16 * i, DECK + .02 + i * .32);
  for (const s of [-1, 1]) k.add('wood', beam(1.25, .24, .06, C(TRIM)), s * .8, .16, DECK + .45, 0, -Math.PI / 2, -.46);
  for (const s of [-1, 1]) k.add('snow', pillow(1.2, .24, .75), s * (W - .8), FLOOR - .02, dz - .28);

  const extra = [];
  // ===== ドアまわり =====
  k.add('wood', beam(1.5, .16, .3, C(TRIM)), 0, WY1 + .04, L + .06); for (const s of [-1, 1]) k.add('wood', beam(WY1 - FLOOR, .13, .32, C(TRIM)), s * .62, (WY1 + FLOOR) / 2, L + .02, 0, 0, Math.PI / 2);
  k.add('stone', stone(1.3, .1, .5, C(0x77797f), .03), 0, FLOOR - .02, L + .05);
  const door = new Kit(), DW = 1.1, DH = WY1 - FLOOR - .1;
  for (let i = 0; i < 5; i++) door.add('inn', beam(DH, DW / 5 - .006, .06, C(pick([0x6b3f28, 0x75482e, 0x5f3823]), .1), .012), DW / 5 * (i + .5), DH / 2, 0, 0, 0, Math.PI / 2);
  for (const y of [.3, DH - .3]) { door.add('iron', beam(.8, .06, .02, C(0x24262b), .005), .42, y, .042); door.add('inn', beam(DW - .1, .13, .04, C(0x57331f), .01), DW / 2, y, -.045); }
  door.add('inn', beam(.4, .4, .02, C(0x4b2c1b), .01), DW / 2, DH * .72, .035); door.add('glow', paint(new THREE.BoxGeometry(.28, .28, .1), new THREE.Color(1.5, .75, .28)), DW / 2, DH * .72, 0);
  for (const r of [0, Math.PI / 2]) door.add('iron', beam(.3, .025, .03, C(0x24262b), .004), DW / 2, DH * .72, .05, 0, 0, r);
  door.add('iron', paint(new THREE.TorusGeometry(.055, .012, 6, 14), C(0x3a3c42)), DW - .12, DH * .47, .06); door.add('iron', beam(.16, .07, .02, C(0x24262b), .005), DW - .12, DH * .5, .038, 0, 0, Math.PI / 2);
  // 看板
  if (signTxt) {
    const signT = canvasTex(1024, (g, s) => {
      g.fillStyle = '#5a3a26'; g.fillRect(0, 0, s, s); g.globalAlpha = .5; for (let i = 0; i < 260; i++) { g.strokeStyle = R() < .5 ? '#6d4830' : '#472c1c'; g.lineWidth = rr(2, 10); const y = R() * s, x = R() * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(80, 400), y + rr(-4, 4)); g.stroke(); } g.globalAlpha = 1;
      g.setTransform(1, 0, 0, 3.6, 0, 0); g.fillStyle = '#ecdcbc'; g.textAlign = 'center'; g.font = '700 104px Georgia, "Times New Roman", serif'; g.fillText(signTxt[0], s / 2, 148, 940); g.font = '600 84px Georgia, "Times New Roman", serif'; g.fillText(signTxt[1], s / 2, 246);
    }, false);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .52), new THREE.MeshStandardMaterial({ map: signT, roughness: .9 })); sign.position.set(0, 3.12, L + .285); sign.receiveShadow = true; extra.push(sign);
    k.add('wood', beam(2.04, .64, .08, C(TRIM), .02), 0, 3.12, L + .235);
  }
  // ランタン
  const lantern = (q, x, y, z) => { q.add('iron', cyl(.075, .085, .03, 8, C(0x26282c)), x, y - .12, z); q.add('iron', cyl(.02, .1, .07, 8, C(0x26282c)), x, y + .13, z); q.add('glow', cyl(.055, .06, .2, 8, new THREE.Color(1.8, .85, .27)), x, y, z); for (let i = 0; i < 4; i++) q.add('iron', beam(.22, .012, .012, C(0x26282c), .002), x + Math.cos(i * 1.57 + .78) * .072, y, z + Math.sin(i * 1.57 + .78) * .072, 0, 0, Math.PI / 2); };
  k.add('iron', beam(.36, .03, .03, C(0x26282c), .005), .95, 2.5, L + .3, 0, Math.PI / 2); k.add('iron', beam(.1, .012, .012, C(0x26282c), .002), .95, 2.45, L + .44, 0, 0, Math.PI / 2); lantern(k, .95, 2.22, L + .44);

  // ===== 小物 =====
  // 薪の山（右の壁ぎわ）
  const NW = Math.round((L - .55) / .205); for (let r = 0; r < 6; r++) for (let i = 0; i < NW; i++) {
    const z = -L + .45 + i * .205 + (r % 2) * .1, y = .13 + r * .178, x = W + .52 + rr(-.04, .05), t = R(), c = C(pick([0x7a5c44, 0x6a4c38, 0x8a6b50]), .15);
    const g = t < .5 ? cyl(rr(.085, .105), .1, .5, 9, c) : cyl(.115, .115, .5, 3, c); g.rotateY(R() * 6); g.rotateZ(Math.PI / 2); k.add('wood', g, x, y, z);
  }
  for (const z of [-L + .28, -L + .42 + NW * .205]) k.add('wood', beam(1.5, .1, .1, C(TRIM)), W + .55, .55, z, 0, 0, Math.PI / 2);
  k.add('snow', pillow(NW * .205, .2, .42, 22, 6), W + .62, 1.1, -L + .35 + NW * .1025, 0, Math.PI / 2);
  const QX = W + 2.1;
  // 薪割り台と斧
  k.add('wood', cyl(.3, .34, .5, 12, C(0x6d5040)), QX, .28, 2.6); k.add('snow', pillow(.36, .1, .3, 6, 6), QX - .1, .52, 2.5);
  k.add('wood', beam(.78, .045, .035, C(0xa27b52), .012), QX + .28, .82, 2.62, 0, 0, .72); k.add('iron', beam(.22, .13, .035, C(0x8c939c), .01), QX + .04, .6, 2.62, 0, 0, -.85);
  for (const [x, z, a] of [[QX + .7, 2.2, .4], [QX + .55, 3.1, 1.7], [QX - .5, 3.3, 2.6]]) { const g = cyl(.12, .12, .45, 3, C(0x9a7a58)); g.rotateZ(1.57); k.add('wood', g, x, .15, z, 0, a); }
  const BX = -W - .75;
  // スキー、スコップ、ベンチ、樽
  if (props) {
  for (const o of [0, .13]) { k.add('wood', beam(1.85, .09, .025, C(0xb0482f, .05), .006), -3.05 + o, FLOOR + .93, L + .33 - .0, -.12, 0, Math.PI / 2 + .05); k.add('wood', beam(.2, .085, .02, C(0xb0482f, .05), .006), -3.1 + o, FLOOR + 1.93, L + .27, .5, 0, Math.PI / 2 + .05); }
  k.add('wood', beam(1.3, .035, .035, C(0x9a7a58), .01), 3.18, FLOOR + .75, L + .33, -.1, 0, Math.PI / 2 - .06); k.add('iron', beam(.4, .3, .02, C(0x59626e), .01), 3.13, FLOOR + .2, L + .4, -.1, 0, Math.PI / 2 - .06);
  }
  k.add('wood', beam(1.25, .06, .34, C(LOG[2]), .02), -fx, FLOOR + .44, L + .5); for (const s of [-1, 1]) k.add('wood', beam(.42, .08, .3, C(TRIM)), -fx + s * .48, FLOOR + .21, L + .5, 0, 0, Math.PI / 2);
  k.add('wood', cyl(.3, .27, .8, 14, C(0x6b4a34)), BX, .35, 3.2); for (const y of [.12, .6]) k.add('iron', cyl(.305, .305, .045, 14, C(0x33363b), true), BX, y, 3.2); k.add('snow', pillow(.6, .2, .6, 8, 8), BX, .74, 3.2);
  // ===== 室内 =====
  const sx = CH.x + .35, sz = CH.z, tx0 = -W + 1.5, tz0 = L - 2.1;
  if (interior) {
  const IX = W - .18, IZ = L - .18;
  for (let x = -IX; x < IX - .02; x += .24) k.add('inn', beam(2 * IZ, .05, .235, C(pick([0x7a5638, 0x6d4c32, 0x85603f]), .08), .008), x + .12, FLOOR - .02, 0, 0, Math.PI / 2);
  k.add('inn', paint(new THREE.BoxGeometry(2 * IX, .05, 2 * IZ), new THREE.Color(0x6e4d34)), 0, H - .1, 0);
  for (const z of [-.75, -.375, 0, .375, .75].map(q => q * L)) k.add('inn', beam(2 * IX, .2, .18, C(0x5c3d28)), 0, H - .22, z);
  // ストーブ
  const IR = 0x2b2c30;
  k.add('mortar', stone(1.15, .1, 1.15, C(0x66686d), .02), sx, FLOOR + .04, sz); k.add('iron', beam(.62, .58, .56, C(IR), .05), sx, FLOOR + .5, sz); k.add('iron', beam(.72, .05, .66, C(0x3a3b40), .01), sx, FLOOR + .82, sz);
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.add('iron', cyl(.03, .02, .16, 6, C(IR)), sx + a * .24, FLOOR + .16, sz + b * .2);
  k.add('glow', paint(new THREE.BoxGeometry(.03, .2, .3), new THREE.Color(1.7, .42, .06)), sx - .31, FLOOR + .5, sz); for (let i = -2; i <= 2; i++) k.add('iron', beam(.22, .02, .03, C(IR), .003), sx - .33, FLOOR + .5, sz + i * .07, 0, 0, Math.PI / 2);
  k.add('iron', cyl(.075, .075, H - FLOOR - .9, 10, C(0x34363b), true), sx + .1, (H + FLOOR + .75) / 2, sz);
  { const kx = sx - .08, ky = FLOOR + .93; k.add('iron', cyl(.09, .13, .16, 12, C(0x7c2a22)), kx, ky, sz + .1); k.add('iron', cyl(.02, .02, .05, 6, C(IR)), kx, ky + .1, sz + .1); k.add('iron', cyl(.012, .022, .14, 6, C(0x7c2a22)), kx - .15, ky + .03, sz + .1, 0, 0, .8); }
  // 二段ベッド
  const bunk = (x, z, ry) => { const q = new Kit(); for (const a of [-.95, .95]) for (const b of [-.4, .4]) q.add('inn', beam(1.95, .09, .09, C(0x74502f)), a, FLOOR + .97, b, 0, 0, Math.PI / 2);
    for (const [y, c] of [[.42, 0x7d2f28], [1.4, 0x3f566e]]) { q.add('inn', beam(1.95, .14, .84, C(0x855d38), .02), 0, FLOOR + y, 0); const m = pillow(1.86, .2, .8, 14, 8); q.add('cloth', paint(m, C(0xc9bfae, .03)), 0, FLOOR + y + .07, 0); q.add('cloth', paint(pillow(1.3, .27, .86, 14, 8), C(c, .05)), .27, FLOOR + y + .07, 0); q.add('cloth', paint(pillow(.36, .27, .6, 8, 8), C(0xe4ddd0, .03)), -.7, FLOOR + y + .14, 0); } q.into(k, T(x, 0, z, ry)); };
  bunk(-W + 1.3, -L + .68, 0); if (L > 3.6) bunk(-W + .68, -L + 2.7, Math.PI / 2);
  // 机と椅子
  const tx = -W + 1.5, tz = L - 2.1; k.add('inn', beam(1.6, .06, .8, C(0x8d6440), .015), tx, FLOOR + .74, tz); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add('inn', beam(.72, .08, .08, C(0x74502f)), tx + a * .68, FLOOR + .36, tz + b * .3, 0, 0, Math.PI / 2);
  k.add('inn', beam(1.4, .05, .3, C(0x8d6440), .015), tx, FLOOR + .43, tz - .68); for (const a of [-1, 1]) k.add('inn', beam(.4, .06, .26, C(0x74502f)), tx + a * .55, FLOOR + .2, tz - .68, 0, 0, Math.PI / 2);
  lantern(k, tx + .1, FLOOR + .91, tz); k.add('iron', cyl(.045, .04, .09, 10, C(0xb9bcc0)), tx - .4, FLOOR + .815, tz - .1); k.add('iron', cyl(.045, .04, .09, 10, C(0x3f6a86)), tx + .5, FLOOR + .815, tz - .15);
  // 棚と缶詰
  for (const y of [1.35, 1.75]) { k.add('inn', beam(1.0, .04, .24, C(0x74502f), .01), W - 1.15, FLOOR + y, -L + .34); for (let i = 0; i < 6; i++) k.add('iron', cyl(.05, .05, rr(.1, .16), 10, C(pick([0x9b3328, 0xc7a14a, 0x4d6b58, 0xb9b3a6, 0x48607c]))), W - 1.55 + i * .15 + rr(-.02, .02), FLOOR + y + .09, -L + .34); }
  // 敷物
  k.add('cloth', paint(new THREE.BoxGeometry(2, .015, 1.3), C(0x7b342b)), .4, FLOOR + .015, .3); for (const s of [-.45, .45]) k.add('cloth', paint(new THREE.BoxGeometry(2.0, .017, .1), C(0xd4c39c)), .4, FLOOR + .016, .3 + s);
  // 壁の地図
  const mapT = canvasTex(512, (g, s) => { g.fillStyle = '#e3d6b6'; g.fillRect(0, 0, s, s); for (let l = 0; l < 11; l++) { g.strokeStyle = l % 4 ? 'rgba(122,82,48,.6)' : 'rgba(96,56,30,.95)'; g.lineWidth = l % 4 ? 2 : 3.5; for (const [cx, cy, m] of [[190, 200, 24], [370, 330, 17]]) { g.beginPath(); for (let a = 0; a <= 6.3; a += .1) { const r = (l + .6) * m * .62 * (.75 + .6 * noise(Math.cos(a) * 1.4 + cx, Math.sin(a) * 1.4 + l * .12)); g[a ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.stroke(); } } g.setLineDash([9, 7]); g.strokeStyle = '#a8261d'; g.lineWidth = 5; g.beginPath(); g.moveTo(420, 480); g.bezierCurveTo(360, 380, 260, 380, 192, 204); g.stroke(); }, false);
  const map = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .8), new THREE.MeshStandardMaterial({ map: mapT, roughness: 1, color: 0xc8c8c8 })); map.position.set(-IX + .06, FLOOR + 1.62, L > 3.6 ? .15 : L - .8); map.rotation.y = Math.PI / 2; extra.push(map);
  }

  // ===== 組み立て =====
  const g = k.build(mats); if (extra.length) g.add(...extra);
  const pivot = door.build(mats); pivot.name = 'door'; pivot.position.set(-DW / 2, FLOOR + .03, L + .02); g.add(pivot);
  const w = W + .2, l = L + .2, walls = [[-w, -W + .2, -l, l], [W - .2, w, -l, l], [-w, w, -l, -L + .25], [-w, -.56, L - .25, l], [.56, w, L - .25, l],
    [-W - .1, -.8, DECK - .2, DECK], [.8, W + .1, DECK - .2, DECK], [-W - .1, -W + .08, L + .2, DECK], [W - .08, W + .1, L + .2, DECK], [-.95, -.78, DECK, DECK + 1], [.78, .95, DECK, DECK + 1],
    [W + .2, W + .9, -L + .2, -L + .45 + NW * .205], [QX - .35, QX + .35, 2.3, 2.95], [BX - .35, BX + .35, 2.9, 3.5], [-fx - .65, -fx + .65, L + .2, L + .7]];
  if (interior) walls.push([sx - .4, W - .1, sz - .5, sz + .5], [-W + .2, -W + 2.3, -L + .2, -L + 1.15], [tx0 - .8, tx0 + .8, tz0 - .85, tz0 + .4], [W - 1.7, W - .6, -L + .2, -L + .5]); if (interior && L > 3.6) walls.push([-W + .2, -W + 1.15, -L + 1.15, -L + 3.7]);
  return { g, d: { W, L, H, FLOOR, DECK, top: RY + .3, walls, door: interior, doorRect: [-.56, .56, L - .15, L + .15], floors: [[-W - .1, W + .1, -L, DECK, FLOOR]], steps: [DECK, DECK + 1],
    chimney: [CH.x, CT + .55, CH.z], stove: [sx - .95, FLOOR + .75, sz], table: [tx0 + .1, FLOOR + 1.25, tz0], porch: [.95, 2.2, L + .75], shelf: interior ? [W - 1.15, -L + 1] : null, bed: interior ? [-W + 1.3, -L + 1.4] : null } };
}
function paneTex() {
  return canvasTex(256, (g, s) => {
    const gr = g.createRadialGradient(s * .5, s * .62, 8, s * .5, s * .6, s * .75); gr.addColorStop(0, '#fff0c2'); gr.addColorStop(.45, '#ffc169'); gr.addColorStop(1, '#c9662a'); g.fillStyle = gr; g.fillRect(0, 0, s, s);
    g.globalAlpha = .35; for (let i = 0; i < 60; i++) { g.strokeStyle = R() < .5 ? '#ffe2a0' : '#b8551f'; g.lineWidth = rr(4, 16); const x = R() * s, y = R() * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-30, 30), y + rr(10, 60)); g.stroke(); }
    g.globalAlpha = .8; g.fillStyle = '#8f3f22'; for (const m of [0, 1]) { g.beginPath(); g.moveTo(m * s, 0); g.quadraticCurveTo(m ? s * .72 : s * .28, s * .4, m ? s * .9 : s * .1, s); g.lineTo(m * s, s); g.fill(); }
    g.globalAlpha = .75; g.strokeStyle = '#e8eef6'; for (let i = 0; i < 90; i++) { g.lineWidth = rr(2, 7); const e = R() * s, d = rr(0, 26), v = R() < .6; g.beginPath(); v ? g.moveTo(e, s - d) : g.moveTo(R() < .5 ? d : s - d, e); g.lineTo(v ? e + rr(-12, 12) : (R() < .5 ? d : s - d), v ? s : e + 12); if (v) g.stroke(); }
  }, false);
}
