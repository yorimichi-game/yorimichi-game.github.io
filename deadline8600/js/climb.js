// 斜面を登れる角度、アイゼン、滑落と落下
import * as THREE from 'three';
import { W, ground, slopeAt, clamp } from './world.js';
import { Kit, beam, stone, cyl, C, getMats, reseed } from './cabin.js';
import { litAll } from './terrain.js';
export const deg = t => Math.atan(t) * 180 / Math.PI;
// safe をこえると滑りやすくなり、max をこえると登れない（度）。踏み固めた道は少しだけ登りやすい
export const LIMIT = { off: { safe: 27, max: 35 }, on: { safe: 41, max: 50 }, path: 8, rope: { off: 45, on: 72 } };
let bonus = 0; export const setBonus = d => bonus = d; // 靴やアイゼンの良さ
const ropes = [], RW = 1.5; // [x,z]の並び

export function fixedRopes(scene) { // 登山道のうち急な所にロープを張る
  reseed(601); const k = new Kit();
  for (const t of W.info.trails) { const p = t.p, pt = []; for (let i = 0; i < p.length - 2; i += 2) for (let j = 0; j < 8; j++) { const u = j / 8, x = p[i] + (p[i + 2] - p[i]) * u, z = p[i + 1] + (p[i + 3] - p[i + 1]) * u; pt.push([x, z, deg(slopeAt(x, z)[2]) > 39]); }
    let a = -1, last = -99; const cut = () => { if (a >= 0) { const q = pt.slice(Math.max(0, a - 5), Math.min(pt.length, last + 6)); if (q.length > 3) add(q); } a = -1; }; pt.forEach((q, i) => { if (!q[2]) { if (a >= 0 && i - last > 9) cut(); return; } if (a < 0) a = i; last = i; }); cut(); }
  function add(l) { ropes.push(l); drawRope(k, l); }
  if (ropes.length) scene.add(litAll(k.build(getMats()))); return ropes;
}
function drawRope(k, l) { let pr = null; l.forEach((q, i) => { if (i % 3 && i !== l.length - 1) return; const c = l[Math.min(l.length - 1, i + 1)], b = l[Math.max(0, i - 1)], d = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, x = q[0] - (c[1] - b[1]) / d * .75, z = q[1] + (c[0] - b[0]) / d * .75, y = ground(x, z); k.add('iron', cyl(.028, .034, 1.35, 7, C(0x9aa0a8)), x, y + .45, z); k.add('iron', cyl(.06, .06, .05, 8, C(0xb23a26)), x, y + 1.12, z);
      if (pr) { const n = 5, D = Math.hypot(x - pr[0], z - pr[2]), hh = Math.atan2(-(z - pr[2]), x - pr[0]); for (let j = 0; j < n; j++) { const at = u => [pr[0] + (x - pr[0]) * u, pr[1] + (y - pr[1]) * u + 1.0 - .8 * u * (1 - u), pr[2] + (z - pr[2]) * u], A = at(j / n), B = at((j + 1) / n), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]); k.add('cloth', beam(L + .02, .035, .035, C(0xd8662c), .008), (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, 0, hh, Math.atan2(B[1] - A[1], D / n)); } } pr = [x, y, z]; });
}
const mine = []; // 自分で張ったロープ
export function playerRope(scene, l) { ropes.push(l); reseed(620 + ropes.length); const k = new Kit(); drawRope(k, l); const g = litAll(k.build(getMats())); scene.add(g); mine.push([l, g]); }
export function clearPlayerRopes(scene) { for (const [l, g] of mine) { ropes.splice(ropes.indexOf(l), 1); scene.remove(g); } mine.length = 0; }
export const resetRopes = () => { ropes.length = mine.length = 0; };
export const roped = (x, z) => { for (const l of ropes) { if (Math.abs(l[0][0] - x) > 260 || Math.abs(l[0][1] - z) > 260) continue; for (const q of l) if (Math.hypot(q[0] - x, q[1] - z) < RW) return true; } return false; };
export function limits(x, z, on, path) { const l = LIMIT[on ? 'on' : 'off']; if (roped(x, z)) return { safe: LIMIT.rope[on ? 'on' : 'off'], max: LIMIT.rope[on ? 'on' : 'off'], rope: true }; const b = (path > .5 ? LIMIT.path : 0) + bonus; return { safe: l.safe + b, max: l.max + b, rope: false }; }

// x: { me, floorAt, blocked, on():アイゼン, brake():踏んばり, audio, end(結果) }
export function initFall(x) {
  const f = { on: false, roll: 0, speed: 0 }; let vx = 0, vy = 0, vz = 0, air = false, E = 0, y0 = 0, calm = 0, t = 0, snd = 0;
  const hit = v => { if (v > 2.5) { E += v * v; f.roll += (Math.random() - .5) * Math.min(1.2, v * .09); x.audio.thud(Math.min(1, v / 13)); } };
  f.begin = (dx, dz, fly) => { if (f.on) return; f.on = true; vx = dx; vz = dz; vy = 0; air = !!fly; E = 0; y0 = x.me.y; calm = t = 0; x.audio.thud(.25); };
  f.cancel = () => { f.on = false; f.roll = f.speed = 0; };
  f.step = dt => {
    t += dt; const me = x.me, n = Math.ceil(dt / .02), h = dt / n;
    for (let i = 0; i < n && f.on; i++) {
      if (air) vy -= 9.8 * h; else {
        const g = slopeAt(me.x, me.z), q = 1 + g[2] * g[2], sp = Math.hypot(vx, vz), mu = (x.on() ? .5 : .3) + (x.brake() ? (x.on() ? .4 : .3) + (x.axe?.() || 0) : 0) + (g[2] < .35 ? .25 : 0);
        vx -= g[0] / q * 9.8 * h; vz -= g[1] / q * 9.8 * h; const s2 = Math.hypot(vx, vz), fr = Math.min(s2, mu * 9.8 / Math.sqrt(q) / Math.sqrt(q) * h * (1 + s2 * .012)); if (s2 > 1e-4) { vx -= vx / s2 * fr; vz -= vz / s2 * fr; } vy = g[0] * vx + g[1] * vz;
        if (sp < .7 && deg(g[2]) < deg(mu) + 1) { calm += h; if (calm > .35) return done(); } else calm = 0;
      }
      const sp = Math.hypot(vx, vy, vz); if (sp > 27) { vx *= 27 / sp; vy *= 27 / sp; vz *= 27 / sp; }
      const nx = me.x + vx * h, nz = me.z + vz * h; if (x.blocked(nx, nz)) { hit(Math.hypot(vx, vz) * .8); vx *= -.12; vz *= -.12; } else { me.x = nx; me.z = nz; }
      const gy = x.floorAt(me.x, me.z, me.y)[0], py = me.y + vy * h;
      if (air ? py <= gy : py - 4.9 * h * h <= gy + .1) { // 接地：斜面に垂直な速さぶんの衝撃を受ける
        const g = slopeAt(me.x, me.z), l = Math.sqrt(1 + g[2] * g[2]), a = [-g[0] / l, 1 / l, -g[1] / l], vn = vx * a[0] + vy * a[1] + vz * a[2]; if (vn < 0) { if (air || vn < -3) hit(-vn); vx -= vn * a[0]; vy -= vn * a[1]; vz -= vn * a[2]; if (air) { vx *= .8; vz *= .8; } } me.y = gy; air = false;
      } else { if (!air) vy -= 9.8 * h; air = true; me.y = Math.max(gy, me.y + vy * h); }
      if (sp > 11) E += (sp - 11) * 9 * h; f.speed = sp; if (t > 40 || (E >= 190 && t > 1.2)) return done();
    }
    f.roll += (Math.sin(t * 3.1) * Math.min(.55, f.speed * .045) - f.roll) * Math.min(1, dt * 4); if (!air && (snd -= dt) < 0) { snd = .16; x.audio.step(false, true); }
  };
  const done = () => { f.on = false; f.speed = 0; x.end({ E, drop: Math.max(0, y0 - x.me.y) }); };
  return f;
}
