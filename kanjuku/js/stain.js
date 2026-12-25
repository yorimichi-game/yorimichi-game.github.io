// 果汁の汚れ。当たった場所を格子に登録し、面の計算の中で重ねる（棚・商品・床のどこでも染まる）
import * as THREE from 'three';
import { U, Q } from './gfx.js?v=2c604064';
const NX = 144, NZ = 56, NY = 12, MAX = 1000;
let D, G, tD, tG, head = 0, cells = [], dirty = new Set(), dD = false; export let count = 0;
export function init() {
  D = new Float32Array(MAX * 4 * 4); tD = new THREE.DataTexture(D, MAX * 4, 1, THREE.RGBAFormat, THREE.FloatType); tD.needsUpdate = true; U.uStD.value = tD; cells = Array.from({ length: MAX }, () => []); head = 0; count = 0;
  G = [0, 1].map(() => new Float32Array(NX * NZ * NY * 4)); tG = G.map(a => { const t = new THREE.DataArrayTexture(a, NX, NZ, NY); t.format = THREE.RGBAFormat; t.type = THREE.FloatType; t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; }); U.uGridA.value = tG[0]; U.uGridB.value = tG[1];
}
export function clear() { D.fill(0); G.forEach(g => g.fill(0)); cells.forEach(c => c.length = 0); count = 0; head = 0; tD.needsUpdate = true; tG.forEach(t => { t.clearLayerUpdates(); t.needsUpdate = true; }); }
const T = new THREE.Vector3(), N = new THREE.Vector3();
export function add(p, n, r, type, time) {
  const id = head; head = (head + 1) % MAX; count++;
  for (const c of cells[id]) { for (const g of G) for (let k = 0; k < 4; k++) if (g[c + k] === id + 1) { for (let q = k; q < 3; q++) g[c + q] = g[c + q + 1]; g[c + 3] = 0; } dirty.add(Math.floor(c / 4 / (NX * NZ))); } cells[id].length = 0;
  N.copy(n).normalize(); if (Math.abs(N.y) > .7) { const a = Math.random() * 6.283; T.set(Math.cos(a), 0, Math.sin(a)); } else T.set(0, 1, 0); T.addScaledVector(N, -T.dot(N)).normalize();
  const o = id * 16; D.set([p.x, p.y, p.z, r, N.x, N.y, N.z, type + Math.floor(Math.random() * 8) / 16 + .001, T.x, T.y, T.z, time, 0, 0, 0, 0], o); dD = true;
  // かかわる格子に登録（壁は下へたれる分も）
  const vert = Math.abs(N.y) < .5, e = [0, 1, 2].map(i => { const a = N.getComponent(i); return r * Math.sqrt(Math.max(0, 1 - a * a)) + .10 * Math.abs(a) + .04; }), dn = vert ? r * 1.3 : 0;
  const x0 = Math.max(0, Math.floor((p.x - e[0] + 36) * 2)), x1 = Math.min(NX - 1, Math.floor((p.x + e[0] + 36) * 2)), z0 = Math.max(0, Math.floor((p.z - e[2] + 14) * 2)), z1 = Math.min(NZ - 1, Math.floor((p.z + e[2] + 14) * 2)), y0 = Math.max(0, Math.floor((p.y - e[1] - dn) * 2)), y1 = Math.min(NY - 1, Math.floor((p.y + e[1]) * 2));
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const c = ((y * NZ + z) * NX + x) * 4; let a = id + 1; const g = G[0]; // 新しい順に並べ、あふれた古い物は2枚目へ
    const old = g[c + 3]; g[c + 3] = g[c + 2]; g[c + 2] = g[c + 1]; g[c + 1] = g[c]; g[c] = a; if (old && Q.st > 4) { const h = G[1]; h[c + 3] = h[c + 2]; h[c + 2] = h[c + 1]; h[c + 1] = h[c]; h[c] = old; } cells[id].push(c); dirty.add(y); }
}
export function flush() { if (dD) { tD.needsUpdate = true; dD = false; } if (dirty.size) { for (const t of tG) { for (const y of dirty) t.addLayerUpdate(y); t.needsUpdate = true; } dirty.clear(); } }
