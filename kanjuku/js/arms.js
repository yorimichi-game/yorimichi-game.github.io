// 1人称の腕の動き。目の前の座標（xは左が正・zは前）で手首の位置と向きを決める
import * as THREE from 'three';
import * as CH from './chars.js?v=2c604064';
import { writeBones, BI, BN, mix, ss, clamp, REL } from './anim.js?v=2c604064';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); let A = null; const m = new THREE.Matrix4(), bx = V(), by = V(), bz = V();
export async function initArms(root) { A = await CH.loadArms(root); for (const a of A) { const J = a.rig.J, s = a.s; a.fd = J['h' + s].clone().sub(J['f' + s]).normalize(); a.iF = bas(a.fd, a.pn, new THREE.Quaternion()).invert(); a.iH = bas(a.fw, a.pn, new THREE.Quaternion()).invert(); a.w = V(); a.f = V(); a.n = V(); } }
function bas(d, n, o) { bx.copy(d).normalize(); bz.crossVectors(bx, n).normalize(); by.crossVectors(bz, bx); m.makeBasis(bx, by, bz); return o.setFromRotationMatrix(m); }
// [手首, 指の向き, 手のひらの向き]
const K = {
  idle: [[-.200, -.235, .335], [.18, .42, .88], [.42, .70, -.50]],
  over: [[[-.300, .070, .040], [-.10, .80, -.25], [.10, .25, .95]], [[-.130, .075, .500], [.05, .15, .98], [.10, -.95, .20]], [[.150, -.330, .400], [.35, -.75, .55], [.20, -.55, -.80]]],
  side: [[[-.500, -.100, .060], [-.75, .25, .10], [.20, .30, .92]], [[-.330, -.080, .470], [.10, .05, .98], [.95, .10, .10]], [[.210, -.090, .420], [.90, .05, .40], [.30, -.10, -.94]]],
  sub: [[[-.330, -.430, -.020], [-.25, -.75, -.30], [.10, .35, .92]], [[-.190, -.315, .470], [.05, .22, .97], [.35, .92, -.10]], [[.020, -.060, .500], [.25, .75, .60], [.40, .40, -.80]]],
  prone: [[[-.310, -.020, .150], [-.05, .75, .05], [.10, .15, .95]], [[-.140, .030, .470], [.05, .20, .97], [.10, -.95, .25]], [[.090, -.180, .430], [.30, -.65, .65], [.20, -.60, -.75]]]
};
const L3 = (o, a, b, t) => o.set(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)); const t1 = V(), t2 = V(), sh = V(), pole = V(), qC = new THREE.Quaternion(), R = new THREE.Quaternion(0, 1, 0, 0), sm = { x: 0, y: 0, yaw: 0, pit: 0 }; const e = new THREE.Euler(); let gr = 0;
export function drawArms(on, c, cam, time, dt, o) {
  for (const a of A) a.m.visible = !!on; if (!on) return; const T = c.th, pr = c.pr, sp = Math.hypot(c.wx, c.wz), mv = clamp(sp / 3), run = ss(4, 5.4, sp), ph = c.ph * 6.283, bob = Math.sin(ph * 2) * .010 * mv, sway = Math.cos(ph) * .013 * mv;
  // 視点を振ったときの遅れ
  const yw = cam.rotation.y, dy = ((yw - (sm.yaw || yw) + 9.4248) % 6.2832) - 3.1416, dp = cam.rotation.x - sm.pit; sm.yaw = yw; sm.pit = cam.rotation.x; const k = Math.exp(-dt * 11); sm.x = clamp(sm.x * k + dy * .16, -.06, .06); sm.y = clamp(sm.y * k + dp * .14, -.05, .05); qC.copy(cam.quaternion).multiply(R);
  for (const a of A) {
    const rt = a.s === 'R', g = rt ? 1 : -1; const br = Math.sin(time * 1.5) * .003; let el = rt ? [-.6, -.75, -.3] : [.6, -.75, -.3];
    if (rt) {
      const I = pr > .5 ? [[-.165, -.150, .330], [.15, .50, .82], [.45, .62, -.55]] : K.idle; let W = 0, u = 0; if (T) { u = T.g; W = ss(0, 1, T.w); const S = K[T.type]; const [p, q, s, t, j] = u <= 0 ? [I, S[0], null, W, 0] : u < REL ? [S[0], S[1], null, Math.pow(u / REL, 1.7), 0] : u < .70 ? [S[1], S[2], null, ss(REL, .70, u), 0] : [S[2], I, null, ss(.70, 1, u), 0]; L3(a.w, p[0], q[0], t); L3(a.f, p[1], q[1], t); L3(a.n, p[2], q[2], t); if (u > .70) a.w.y -= .10 * Math.sin(Math.PI * ss(.70, 1, u)); if (T.type === 'over' || T.type === 'prone') el = u > 0 && u < .7 ? [-.9, -.1, -.4] : [-.95, -.25 - .5 * (1 - W), -.35]; else if (T.type === 'side') el = [-.7, -.6, -.5]; else el = [-.5, .1, -.85]; }
      else { a.w.set(...I[0]); a.f.set(...I[1]); a.n.set(...I[2]); if (run > 0) { a.w.y -= .05 * run - .035 * Math.sin(ph) * run; a.w.z += .05 * Math.sin(ph) * run; } }
      if (o.refill > 0) { const r = 1 - o.refill / .95, d = Math.sin(r * Math.PI); a.w.y -= .26 * d; a.w.z += .10 * d; a.f.lerp(t1.set(.1, -.6, .75), d); }
    } else { // 左手：ふだんは画面の外。ためている間は前へ伸ばしてねらいを定める
      a.w.set(.24, -.40, .22); a.f.set(-.1, .1, .98); a.n.set(-.5, -.8, .1); const wd = T ? (T.g > 0 ? 1 - ss(0, .45, T.g) : ss(.05, .9, T.w)) : 0; if (wd > 0 && pr < .5) { a.w.lerp(t1.set(.135, -.115, .440), wd); a.f.lerp(t1.set(-.12, .22, .96), wd); a.n.lerp(t1.set(-.45, -.85, .25), wd); } if (run > 0 && !T) { a.w.lerp(t1.set(.20, -.27 - .05 * Math.sin(ph), .30 - .07 * Math.sin(ph)), run); a.f.lerp(t1.set(-.25, .55, .75), run); a.n.lerp(t1.set(-.9, -.1, .1), run); }
    }
    if (pr > .02) { const cw = Math.sin(ph + (rt ? 0 : Math.PI)) * clamp(sp * 1.2), nt = T && rt ? 0 : pr * (rt ? clamp(sp * 1.6) : 1); t1.set(-g * (.17 + .02 * cw), -.235 + .02 * Math.max(0, cw), .36 + .12 * cw); a.w.lerp(t1, nt); a.f.lerp(t1.set(g * .15, -.05, 1), nt); a.n.lerp(t1.set(g * .15, -.98, -.1), nt * (rt && c.hold ? .55 : 1)); if (!rt || nt > .3) el = [-g * .9, -.5, -.2]; }
    a.w.x += -sm.x + sway; a.w.y += bob + br - sm.y; sh.set(-g * .185, -.205 - .03 * (1 - pr), -.075); if (T && rt) sh.y += .05 * ss(0, 1, T.w) * (T.type === 'over' ? 1 : 0);
    // 腕を逆算して、骨の表に書く
    const r = a.rig, i = BI['a' + a.s], j = BI['f' + a.s], h = BI['h' + a.s]; r.P[i].copy(sh); pole.set(...el); r.limb('a' + a.s, a.w, pole); a.f.normalize(); a.n.addScaledVector(a.f, -a.n.dot(a.f)).normalize(); bas(a.f, a.n, r.Q[h]).multiply(a.iH); const d = t2.copy(r.P[h]).sub(r.P[j]).normalize(); bas(d, a.n, r.Q[j]).multiply(a.iF);
    if (rt) { drawArms.ball.copy(a.ball).sub(r.J.hR).applyQuaternion(r.Q[h]).add(r.P[h]).applyQuaternion(qC).add(cam.position); drawArms.spin = 0; }
    for (const q of [i, j, h]) { r.P[q].applyQuaternion(qC).add(cam.position); r.Q[q].premultiply(qC); } for (let q = 0; q < 21; q++) if (q !== i && q !== j && q !== h) { r.P[q].copy(r.J[BN[q]]).sub(r.J['a' + a.s]).applyQuaternion(r.Q[i]).add(r.P[i]); r.Q[q].copy(r.Q[i]); } writeBones(r, CH.D, a.row, CH.BW); const x = a.row * CH.BW * 4 + 252; CH.D[x] = c.team; CH.D[x + 1] = c.juice * .8; CH.D[x + 2] = c.jt; CH.D[x + 3] = c.dmg * .8; CH.D[x + 4] = c.seed; CH.D[x + 5] = c.wet;
    const mo = rt ? (T && T.g > REL ? ss(REL, REL + .10, T.g) * (1 - ss(.85, 1, T.g) * (c.ammo > 0 ? 1 : 0)) : c.hold ? 0 : .55) : pr > .5 ? .9 : .7; a.mo = mix(a.mo ?? mo, mo, 1 - Math.exp(-dt * 30)); a.m.material.uniforms.uMo.value = a.mo;
  }
}
drawArms.ball = V(); drawArms.spin = 0;
