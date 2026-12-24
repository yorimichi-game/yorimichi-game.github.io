// その場の風と日当たり。風は、地形・森・建物のかげで弱まり、尾根で強まる
import { hBil, treeAt, near, toLocal, sm, clamp, cutAt } from './world.js';
import { noise } from './cabin.js';
export function initEnv(x) {
  // v:風速(m/s) x,z:風が吹いていく向き expo:吹きさらしの度合い sun:日当たり(0〜1) toil:向かい風で余分に減る体力
  const e = { v: 0, x: 1, z: 0, expo: 1, sun: 0, toil: 0, told: false }; let t = Math.random() * 99, acc = 9, expo = 1, sun = 0, lit = 1;
  const shelter = () => { const { me } = x, y = me.y; let lee = -1; for (const d of [12, 25, 45, 80, 130, 200]) lee = Math.max(lee, (hBil(me.x - e.x * d, me.z - e.z * d) - y) / d); let f = 1.25 - .3 * sm(-.25, .02, lee) - .65 * sm(.08, .5, lee); f *= 1 - .55 * Math.min(1, treeAt(me.x, me.z) * 1.2);
    for (const b of near(me.x, me.z)) { if (!b.d.W) continue; const dx = b.x - me.x, dz = b.z - me.z, up = -(dx * e.x + dz * e.z), side = Math.abs(dx * e.z - dz * e.x); if (up > 0 && up < 12 && side < Math.max(b.d.W, b.d.L) + .6) f *= .35; } return Math.max(.12, f); };
  const shine = () => { const { me, S, sky } = x, D = S.dir, day = sm(.0, .22, S.el) * sky.c.sun; lit = 0; if (day < .01) return 0; const l = Math.hypot(D.x, D.z) || 1e-3, ux = D.x / l, uz = D.z / l, k = D.y / l, y = me.y + 1.5; for (let d = 18; d < 5200; d *= 1.09) if (hBil(me.x + ux * d, me.z + uz * d) > y + k * d + 1) return 0;
    for (const b of near(me.x, me.z)) { const d = b.d; if (!d.H) continue; for (let q = .5; q < 26; q += .8) { const [lx, lz] = toLocal(b, me.x + ux * q, me.z + uz * q); if (Math.abs(lx) < d.W + .5 && Math.abs(lz) < d.L + .8 && y + k * q < b.y + d.H + (d.top - d.H) * Math.max(0, 1 - Math.abs(lx) / (d.W + .5))) return 0; } }
    lit = 1 - x.forest.shade(me.x, me.z, me.y, D); return day * lit; };
  e.update = (dt, sdt) => { t += Math.max(dt, Math.min(sdt, .2)); acc += dt; const { S, sky } = x, a = sky.w.a + (noise(t * .05, 3) - .5) * .7; e.x = Math.cos(a); e.z = Math.sin(a); if (acc > .25) { acc = 0; const pit = cutAt(x.me.x, x.me.z) > 2.5; expo = pit ? .1 : shelter(); sun = x.inside > .5 || pit ? 0 : shine(); }
    e.expo += (expo - e.expo) * Math.min(1, dt * 1.5); e.sun += (sun - e.sun) * Math.min(1, dt * 2); const base = 1 + S.wind * 1.9, gust = .72 + .5 * noise(t * .21, 1) + .5 * Math.max(0, noise(t * .09, 7) - .55) * 2.2; e.v = base * gust * e.expo * (1 - .97 * sm(.2, .8, x.inside)); S.drift = e.v; };
  // 進む向き(ux,uz)に対する速さの倍率
  e.along = (ux, uz) => { const c = ux * e.x + uz * e.z, k = Math.max(0, e.v - 3); e.toil = c < 0 ? -c * Math.max(0, e.v - 8) * .018 : 0; return c > 0 ? 1 + c * Math.min(.25, k * .02) : 1 + c * Math.min(.6, k * .03); };
  // 横に流される速さ。歩いているときは進む向きに直角な成分だけ、止まっているあいだや、向かい風で押し戻されることはない
  e.push = (rx, rz, moving) => { if (moving) { const s = rx * e.x + rz * e.z, f = Math.min(1.1, Math.max(0, e.v - 5) * .042) * s; return [rx * f, rz * f, Math.abs(f)]; } return [0, 0, 0]; };
  e.label = yaw => { if (x.inside > .5) return ['', 0, 0]; const f = -Math.sin(yaw) * e.x - Math.cos(yaw) * e.z, r = Math.cos(yaw) * e.x - Math.sin(yaw) * e.z, ang = Math.atan2(r, f) * 180 / Math.PI, st = e.v < 3 ? 0 : e.v < 7 ? 1 : e.v < 12 ? 2 : e.v < 19 ? 3 : 4, q = Math.abs(ang), day = x.S.el > .03 && x.sky.c.sun > .55 ? (e.sun > .12 ? '　日なた' : '　日かげ') : ''; return [(st ? (q < 45 ? '追い風' : q > 135 ? '向かい風' : '横風') + ' ' + ['', '弱い', 'やや強い', '強い', '猛烈'][st] : '風はほとんどない') + day, ang, st]; };
  return e;
}
