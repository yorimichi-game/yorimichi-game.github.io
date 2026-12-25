// 相手と味方（NPC）：見つける・道を選ぶ・隠れる・ねらって投げる・拾いに行く
import * as THREE from 'three';
import * as PH from './phys.js?v=2c604064';
import { clamp, mix } from './anim.js?v=2c604064';
const r = Math.random, a1 = new THREE.Vector3(), b1 = new THREE.Vector3();
export const LV = { easy: { see: 16, re: [.8, 1.7], er: 7.0, gap: [1.8, 3.6], run: 3.3 }, mid: { see: 21, re: [.55, 1.2], er: 5.4, gap: [1.4, 3.0], run: 4.0 }, hard: { see: 27, re: [.22, .55], er: 2.9, gap: [.7, 1.6], run: 4.7 } };
export const head = c => c.pr > .5 ? .30 : mix(1.52, .98, c.cr);
export function brain(c, G) { c.ai = { st: 'go', path: null, i: 0, t: 0, re: 1 + r(), foe: null, see: 0, wait: 0, stuck: 0, strafe: 1, last: 0, scan: r() * .3, duck: 0 }; c.ammo = 10; }
function goal(c, G) { // 行き先：相手側の通路や棚のかげ。弾がなければ果物の台
  if (c.ammo <= 1) { let b = null, d = 1e9; for (const s of PH.supplies()) { if ((s.k === 'tomato') !== (c.team === 0)) continue; const e = Math.hypot(s.x - c.pos.x, s.z - c.pos.z) + r() * 4; if (e < d) { d = e; b = s; } } const a = r() * 6.28; return { x: b.x + Math.cos(a) * 1.5, z: b.z + Math.sin(a) * 1.3, sup: b }; }
  const s = c.team === 0 ? 1 : -1, foe = r() < .45 && G.chars.filter(o => o.team !== c.team && o.mode === 'live'); if (foe && foe.length) { const f = foe[r() * foe.length | 0]; return { x: clamp(f.pos.x + (r() - .5) * 9, -34, 34), z: clamp(f.pos.z + (r() - .5) * 9, -12, 12) }; } return { x: clamp(s * (r() * 26 - 12), -19, 19), z: (r() - .5) * 24 };
}
const eye = (c, o) => o.set(c.pos.x, c.pos.y + head(c), c.pos.z);
export function see(c, o) { eye(c, a1); eye(o, b1); if (!PH.ray(a1, b1, .02, 2)) return true; b1.y = o.pos.y + head(o) * .55; return !PH.ray(a1, b1, .02, 2); }
export function think(c, dt, G) {
  const A = c.ai, K = LV[G.level], P = c.pos; A.t += dt; A.scan -= dt; let mvx = 0, mvz = 0, sp = 0, face = c.yaw, look = 0, cr = 0, pr = A.prone > 0 ? 1 : 0; A.prone = Math.max(0, (A.prone || 0) - dt);
  if (G.calm) { if (!G.dummyWalk) { c.vx = c.vz = 0; c.tcr = c.duck || 0; c.tpr = c.dpr || 0; return; } }
  if (A.scan <= 0) { A.scan = .22 + r() * .12; let best = null, bd = 1e9; for (const o of G.chars) { if (o.team === c.team || o.mode !== 'live' || o.safe > 0) continue; const dx = o.pos.x - P.x, dz = o.pos.z - P.z, d = Math.hypot(dx, dz); if (d > K.see) continue; const an = Math.abs(((Math.atan2(dx, dz) - c.yaw + 9.4248) % 6.2832) - 3.1416); if (an > 1.15 && d > 3.5 && A.foe !== o) continue; const q = d * (o.isMe ? .92 : 1) * (A.foe === o ? .8 : 1); if (q < bd && see(c, o)) { bd = q; best = o; } } if (best !== A.foe) { A.foe = best; A.re = mix(...K.re, r()); } if (best) { A.lx = best.pos.x; A.lz = best.pos.z; A.seen = 1.6; } else A.seen = (A.seen || 0) - .25; }
  const foe = A.foe && A.foe.mode === 'live' ? A.foe : null; A.wait -= dt;
  if (!A.path || A.i >= A.path.length) { if (A.sup && Math.hypot(A.sup.x - P.x, A.sup.z - P.z) < 2.4 && c.ammo < 10) { A.fill = (A.fill || 0) + dt; face = Math.atan2(A.sup.x - P.x, A.sup.z - P.z); cr = .25; if (A.fill > 1.3) { c.ammo = 10; A.fill = 0; A.sup = null; } } else if (G.plan > 0 && (A.wait <= 0 || foe && r() < .02)) { G.plan--; const g = goal(c, G); A.sup = g.sup || null; A.path = PH.path(P, g); A.i = 1; A.wait = .4 + r() * 1.6; A.stuck = 0; if (!A.path) A.wait = .5; } }
  if (A.path && A.i < A.path.length) { const q = A.path[A.i], dx = q.x - P.x, dz = q.z - P.z, d = Math.hypot(dx, dz); if (d < .35) A.i++; else { mvx = dx / d; mvz = dz / d; sp = K.run * (foe ? .62 : 1); face = Math.atan2(dx, dz); } }
  if (foe) { const dx = foe.pos.x - P.x, dz = foe.pos.z - P.z, d = Math.hypot(dx, dz) || 1; face = Math.atan2(dx, dz); look = Math.atan2(foe.pos.y + head(foe) * .7 - (P.y + head(c)), d); A.re -= dt; if (d < 9 && !A.sup) { A.sw = (A.sw || 0) - dt; if (A.sw <= 0) { A.sw = .5 + r() * .9; A.strafe = r() < .5 ? -1 : 1; } mvx = dz / d * A.strafe - dx / d * (d < 4.5 ? .6 : 0); mvz = -dx / d * A.strafe - dz / d * (d < 4.5 ? .6 : 0); sp = K.run * .55; }
    if (!c.th && A.re <= 0 && c.ammo > 0) { const an = Math.abs(((face - c.yaw + 9.4248) % 6.2832) - 3.1416); if (an < .35) { const low = foe.pr > .5; const k = r(); c.th = { type: low ? (k < .6 ? 'sub' : 'over') : k < .62 ? 'over' : k < .85 ? 'side' : 'sub', w: 0, g: 0, go: false, hold: .28 + r() * .35 }; if (c.th.type === 'side') c.th.cv = r() < .5 ? 1 : -1; } } }
  else if (A.seen > 0 && A.lx != null) { face = Math.atan2(A.lx - P.x, A.lz - P.z); }
  if (c.th) { sp *= .55; if (!c.th.go) { c.th.w = Math.min(1, c.th.w + dt / .32); c.th.hold -= dt; if (c.th.hold <= 0 && c.th.w >= 1) { if (foe) { c.th.go = true; } else if (c.th.hold < -.8) c.th = null; } } }
  A.duck -= dt; if (foe && !c.th && A.re > .25 && A.duck <= 0 && r() < .012) { A.duck = .7 + r() * .9; if (r() < .12) A.prone = 1.6 + r() * 1.5; } if (A.duck > 0 && !c.th) cr = 1; if (pr) { sp = Math.min(sp, .9); cr = 0; }
  if (cr > .5) sp *= .5; // 足止まりの検出
  const v = Math.hypot(P.x - (A.px ?? P.x), P.z - (A.pz ?? P.z)) / dt; A.px = P.x; A.pz = P.z; if (sp > 1 && v < sp * .2) { A.stuck += dt; if (A.stuck > .7) { A.path = null; A.wait = 0; A.stuck = 0; } } else A.stuck = Math.max(0, A.stuck - dt);
  // 仲間とぶつからないように少し離れる
  for (const o of G.chars) { if (o === c || o.mode !== 'live') continue; const dx = P.x - o.pos.x, dz = P.z - o.pos.z, d2 = dx * dx + dz * dz; if (d2 < .8 && d2 > 1e-4) { const d = Math.sqrt(d2); mvx += dx / d * .7; mvz += dz / d * .7; if (sp < .8) sp = .8; } }
  const m = Math.hypot(mvx, mvz) || 1; const tx = mvx / m * sp, tz = mvz / m * sp; c.wx = mix(c.wx || 0, tx, 1 - Math.exp(-dt * 9)); c.wz = mix(c.wz || 0, tz, 1 - Math.exp(-dt * 9)); let dy = ((face - c.yaw + 9.4248) % 6.2832) - 3.1416; c.yaw += clamp(dy, -dt * 7, dt * 7); c.tl = look; c.tcr = cr; c.tpr = pr;
}
export function aim(c, G, TP) { // 相手の動きを見こして、少しぶれた「届かせたい所」を返す
  const K = LV[G.level], o = c.ai.foe; if (!o) return null; const T = TP[c.pr > .5 ? 'prone' : c.th.type], d = Math.hypot(o.pos.x - c.pos.x, o.pos.z - c.pos.z) || 1, t = d / T.v, x = o.pos.x + (o.wx || 0) * t * .75, z = o.pos.z + (o.wz || 0) * t * .75, y = o.pos.y + head(o) * (o.pr > .5 ? .5 : .62), e = K.er * Math.PI / 180 * d, ga = () => (r() + r() + r() - 1.5) * .9, k = ga() * e, ux = (x - c.pos.x) / d, uz = (z - c.pos.z) / d; return { x: x + uz * k, y: y + ga() * e * .7, z: z - ux * k, yaw: Math.atan2(x - c.pos.x, z - c.pos.z) };
}
