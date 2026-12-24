// 山域のデータ（高さ・道・森・氷）と、地面の高さの計算
import { noise } from './cabin.js';
import { M } from './peaks.js';
export const SIZE = 8192, HALF = 4096, N = 2048, CELL = 4;
export const W = { H: null, path: null, tree: null, ice: null, info: null, pads: [], bld: [] };
export const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

// 8bitグレーPNGを、色の補正を受けない形で読む
async function gray(buf) {
  const v = new DataView(buf); let p = 8, w = 0, h = 0; const parts = [];
  while (p < buf.byteLength) { const l = v.getUint32(p), t = v.getUint32(p + 4); if (t === 0x49484452) { w = v.getUint32(p + 8); h = v.getUint32(p + 12); } if (t === 0x49444154) parts.push(new Uint8Array(buf, p + 8, l)); p += 12 + l; }
  const raw = new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), out = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) out.set(raw.subarray(j * (w + 1) + 1, (j + 1) * (w + 1)), j * w);
  return out;
}
export async function loadWorld(onProg) {
  const dir = M.c.dir; padGrid.clear(); bg.clear(); W.bld = [];
  const sizes = { 'height.png': 3.19e6, 'path.png': 4e4, 'masks.png': 1.3e5 }, got = {}, tot = 3.36e6;
  const get = async n => { const r = await fetch(dir + n); if (!r.ok) throw new Error(n + ' ' + r.status); const rd = r.body.getReader(), ch = []; let l = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); got[n] = l += value.length; onProg(Math.min(1, Object.values(got).reduce((a, b) => a + b, 0) / tot)); } return new Response(new Blob(ch)).arrayBuffer(); };
  const [info, hb, pb, mb] = await Promise.all([fetch(dir + 'world.json').then(r => r.json()), ...Object.keys(sizes).map(get)]);
  W.info = info; const [hr, pa, ma] = await Promise.all([gray(hb), gray(pb), gray(mb)]);
  const n = N * N, H = new Float32Array(n), q = new Int32Array(n);
  for (let j = 0, o = 0; j < N; j++) for (let i = 0; i < N; i++, o++) { const z = hr[o] << 8 | hr[n + o], r = z & 1 ? -((z + 1) >> 1) : z >> 1, p = i && j ? q[o - 1] + q[o - N] - q[o - N - 1] : i ? q[o - 1] : j ? q[o - N] : 0; q[o] = (p + r) & 65535; H[o] = info.h0 + q[o] * info.dh; }
  initCrev(info.crev || []); W.H = H; W.path = pa; W.tree = ma.subarray(0, 1 << 20); W.ice = ma.subarray(1 << 20);
  W.B = Object.fromEntries(info.pois.map(p => [p.id, p])); W.pads = [...info.pois.filter(p => p.type !== 'bridge'), ...info.houses].map(p => [p.x, p.z, p.r]);
}
// ---------- 参照 ----------
const bl = (a, n, x, z) => { const s = n / SIZE; let u = (x + HALF) * s - (n === N ? 0 : .5), v = (z + HALF) * s - (n === N ? 0 : .5); u = clamp(u, 0, n - 1.001); v = clamp(v, 0, n - 1.001); const i = u | 0, j = v | 0, f = u - i, g = v - j, o = j * n + i; return (a[o] * (1 - f) + a[o + 1] * f) * (1 - g) + (a[o + n] * (1 - f) + a[o + n + 1] * f) * g; };
export const hBil = (x, z) => bl(W.H, N, x, z);
export const pathAt = (x, z) => bl(W.path, N, x, z) / 255;
export const treeAt = (x, z) => bl(W.tree, 1024, x, z) / 240;
export const iceAt = (x, z) => bl(W.ice, 1024, x, z) / 240;
// なめらかな補間（B-spline）
export function hCub(x, z) {
  let u = clamp((x + HALF) / CELL, 1, N - 3.001), v = clamp((z + HALF) / CELL, 1, N - 3.001); const i = u | 0, j = v | 0; u -= i; v -= j; const H = W.H;
  const a0 = (1 - u) ** 3 / 6, a1 = (3 * u * u * u - 6 * u * u + 4) / 6, a3 = u * u * u / 6, a2 = 1 - a0 - a1 - a3, b0 = (1 - v) ** 3 / 6, b1 = (3 * v * v * v - 6 * v * v + 4) / 6, b3 = v * v * v / 6, b2 = 1 - b0 - b1 - b3;
  const r = o => H[o - 1] * a0 + H[o] * a1 + H[o + 1] * a2 + H[o + 2] * a3, o = j * N + i; return r(o - N) * b0 + r(o) * b1 + r(o + N) * b2 + r(o + 2 * N) * b3;
}
const padGrid = new Map(), pk = (x, z) => Math.floor(x / 64) * 1000 + Math.floor(z / 64);
export function initPads() { for (const p of W.pads) for (let a = -64; a <= 64; a += 64) for (let b = -64; b <= 64; b += 64) { const k = pk(p[0] + a, p[1] + b); (padGrid.get(k) || padGrid.set(k, []).get(k)).push(p); } }
const padF = (x, z) => { const l = padGrid.get(pk(x, z)); if (!l) return 1; let m = 1; for (const p of l) m = Math.min(m, sm(p[2] * .75, p[2] * 1.5, Math.hypot(x - p[0], z - p[1]))); return m; };
// 建物のまわりの吹きだまり。中の床より雪が高くならないようにする
function bldAdj(b, x, z, h) {
  const dx = x - b.x, dz = z - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, d = b.d; if (!d.W) return h;
  const ax = Math.abs(lx), w = Math.hypot(Math.max(0, ax - d.W - .2), Math.max(0, Math.abs(lz) - d.L - .2)); if (w > 9) return h;
  if (d.DECK) {
    if (!(lz > d.L - .1 && ax < d.W + .3)) h += .4 * Math.exp(-w * 1.5) * (.6 + .8 * noise(lx * .6 + b.x, lz * .6));
    const e = Math.hypot(Math.max(0, ax - d.W + .1), Math.max(0, lz - d.DECK + .2, d.L - lz)); h += .38 * Math.exp(-e * e * .9) * sm(.8, 1.7, ax + (lz < d.DECK - .1 ? 2 : 0));
    if (lz > d.L && lz < d.DECK + .1 && ax < d.W + .1) h = Math.min(h, b.y + .3);
  } else h += .35 * Math.exp(-w * 1.4) * (.5 + noise(lx * .5 + b.x, lz * .5));
  if (ax < d.W + .05 && Math.abs(lz) < d.L + .05) h = Math.min(h, b.y + (d.low ?? .22)); return h;
}
const bg = new Map(); export function addBld(b) { b.c = Math.cos(b.ry); b.s = Math.sin(b.ry); W.bld.push(b); const R = b.d.reach || 64; for (let a = -R; a <= R; a += 64) for (let c = -R; c <= R; c += 64) { const k = pk(b.x + a, b.z + c); (bg.get(k) || bg.set(k, []).get(k)).push(b); } }
export const near = (x, z) => bg.get(pk(x, z)) || [];
export const toLocal = (b, x, z) => { const dx = x - b.x, dz = z - b.z; return [dx * b.c - dz * b.s, dx * b.s + dz * b.c]; };
export const toWorld = (b, x, z) => [b.x + x * b.c + z * b.s, b.z - x * b.s + z * b.c];
// ---------- クレバス：細長い割れ目。b の区間は雪の橋で、割れるまでは浅いくぼみにしか見えない ----------
let CG = null; export const CREV = [];
function initCrev(l) {
  CREV.length = 0; CG = l.length ? [] : null; l.forEach((c, id) => { const p = c.p, s = [0]; for (let i = 2; i < p.length; i += 2) s.push(s.at(-1) + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])); const o = { ...c, id, s, L: s.at(-1), open: false }; CREV.push(o);
    for (let i = 0; i < s.length - 1; i++) { const m = c.w + 1.5, a = i * 2, x0 = Math.min(p[a], p[a + 2]) - m, x1 = Math.max(p[a], p[a + 2]) + m, z0 = Math.min(p[a + 1], p[a + 3]) - m, z1 = Math.max(p[a + 1], p[a + 3]) + m; for (let u = x0 + HALF >> 5; u <= x1 + HALF >> 5; u++) for (let v = z0 + HALF >> 5; v <= z1 + HALF >> 5; v++) (CG[v * 256 + u] ||= []).push(o, i); } });
}
// いちばん近い割れ目：{ c, q:中心からの距離, s:端からの長さ, hw:幅の半分 }
const near0 = { c: null, q: 0, s: 0, hw: 0, br: false };
export function crevAt(x, z) {
  const l = CG && CG[(z + HALF >> 5) * 256 + (x + HALF >> 5)]; if (!l) return null; let b = 1e9; for (let k = 0; k < l.length; k += 2) { const c = l[k], i = l[k + 1], p = c.p, a = i * 2, dx = p[a + 2] - p[a], dz = p[a + 3] - p[a + 1], t = clamp(((x - p[a]) * dx + (z - p[a + 1]) * dz) / (dx * dx + dz * dz), 0, 1), q = Math.hypot(x - p[a] - dx * t, z - p[a + 1] - dz * t); if (q < b) { b = q; near0.c = c; near0.s = c.s[i] + (c.s[i + 1] - c.s[i]) * t; } }
  const c = near0.c, e = Math.min(near0.s, c.L - near0.s); near0.q = b; near0.hw = c.w / 2 * Math.min(1, .35 + e / 9) * (.8 + .4 * noise(near0.s * .16 + c.id * 7, 3)); near0.br = !c.open && c.b.some(r => near0.s >= r[0] && near0.s <= r[1]); return near0;
}
export function cutAt(x, z) { const n = crevAt(x, z); if (!n || n.q > n.hw + .4) return 0; const t = 1 - sm(n.hw * .5, n.hw + .3, n.q); return n.br ? .34 * t : n.c.d * Math.min(1, Math.min(n.s, n.c.L - n.s) / 20) * t; }
// 雪面の高さ（細かい起伏つき）
export function ground(x, z) {
  let h = hCub(x, z); const p = pathAt(x, z), f = padF(x, z), ic = iceAt(x, z), k = f * (1 - .85 * sm(.8, .98, ic));
  h += ((noise(x * .11, z * .11) - .5) * .9 * (1 - p * .8) + (noise(x * .37 + 5, z * .37) - .5) * .3 * (1 - p * .6) + (noise(x * 1.3, z * 1.3) - .5) * .06) * k;
  if (p > .5) h -= .16 * sm(.55, .95, p) * f;
  if (CG && CG[(z + HALF >> 5) * 256 + (x + HALF >> 5)]) h -= cutAt(x, z);
  const l = bg.get(pk(x, z)); if (l) for (const b of l) h = bldAdj(b, x, z, h);
  return h;
}
export const slopeAt = (x, z) => { const e = 1.2, a = (ground(x + e, z) - ground(x - e, z)) / (2 * e), b = (ground(x, z + e) - ground(x, z - e)) / (2 * e); return [a, b, Math.hypot(a, b)]; };
