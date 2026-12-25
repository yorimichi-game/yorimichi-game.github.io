// 骨組みと動き。目標の位置（手・足・腰）を決めて、関節を逆算する
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion(), X = V(1), Y = V(0, 1), Z = V(0, 0, 1);
export const BN = ['hip', 'sp', 'ch', 'nk', 'hd', 'aR', 'fR', 'hR', 'gR', 'uR', 'aL', 'fL', 'hL', 'gL', 'uL', 'tR', 'sR', 'oR', 'tL', 'sL', 'oL'], BI = Object.fromEntries(BN.map((b, i) => [b, i]));
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const m4 = new THREE.Matrix4(), bx = V(), by = V(), bz = V(), t1 = V(), t2 = V(), t3 = V(), q1 = Qn(), q2 = Qn(), q3 = Qn();
function basis(d, pole, out) { bx.copy(d).normalize(); bz.crossVectors(bx, pole); if (bz.lengthSq() < 1e-6) bz.crossVectors(bx, Math.abs(bx.y) < .9 ? Y : X); bz.normalize(); by.crossVectors(bz, bx); m4.makeBasis(bx, by, bz); return out.setFromRotationMatrix(m4); }
export class Rig {
  constructor(J) {
    this.J = {}; for (const k in J) this.J[k] = V(...J[k]); this.P = BN.map(() => V()); this.Q = BN.map(() => Qn()); this.L = {}; for (const s of ['R', 'L']) for (const [a, b, c, pole] of [['a', 'f', 'h', V(0, 0, -1)], ['t', 's', 'o', V(0, 0, 1)]]) { const A = this.J[a + s], B = this.J[b + s], C = this.J[c + s], d1 = B.clone().sub(A), d2 = C.clone().sub(B); this.L[a + s] = { l1: d1.length(), l2: d2.length(), r1: basis(d1, pole, Qn()).invert(), r2: basis(d2, pole, Qn()).invert(), i: [BI[a + s], BI[b + s], BI[c + s]] }; }
    this.sc = this.J.hd.y / 1.53;
  }
  child(b, p, dq) { const i = BI[b], k = BI[p]; this.P[i].copy(this.J[b]).sub(this.J[p]).applyQuaternion(this.Q[k]).add(this.P[k]); this.Q[i].copy(this.Q[k]); if (dq) this.Q[i].multiply(dq); }
  limb(n, tgt, pole) { // 2本の骨の逆算
    const L = this.L[n], [a, b, c] = L.i, A = this.P[a], d = t1.copy(tgt).sub(A), D = Math.max(.05, Math.min(d.length(), (L.l1 + L.l2) * .998)); d.normalize(); const ca = clamp((L.l1 * L.l1 + D * D - L.l2 * L.l2) / (2 * L.l1 * D), -1, 1), sa = Math.sqrt(1 - ca * ca); const po = t2.copy(pole).addScaledVector(d, -pole.dot(d)); if (po.lengthSq() < 1e-6) po.set(0, 0, 1).addScaledVector(d, -d.z); po.normalize(); this.P[b].copy(A).addScaledVector(d, ca * L.l1).addScaledVector(po, sa * L.l1); this.P[c].copy(A).addScaledVector(d, D);
    basis(t3.copy(this.P[b]).sub(A), po, this.Q[a]).multiply(L.r1); basis(t3.copy(this.P[c]).sub(this.P[b]), po, this.Q[b]).multiply(L.r2);
  }
  hand(s, wrist, curl, thumb) { const h = BI['h' + s], f = BI['f' + s], k = s === 'R' ? 1 : -1; this.Q[h].copy(this.Q[f]); if (wrist) this.Q[h].multiply(wrist); this.child('g' + s, 'h' + s, q1.setFromAxisAngle(Z, k * curl)); this.child('u' + s, 'h' + s, q1.setFromAxisAngle(Z, k * thumb * .5)); }
}
const E = new THREE.Euler(), qe = (x, y, z, o = 'YXZ') => q2.setFromEuler(E.set(x, y, z, o));
// 投げ方ごとの右手の軌道（肩から見た位置。xは左が正）と体の使い方
export const TH = {
  over: { k: [[-.16, -.34, .26], [-.30, .26, -.30], [-.10, .44, .36], [.26, -.22, .46]], tw: [-.95, .35, .85], roll: [-.10, .22, .10], fwd: [-.12, .30, .55], cr: [.10, .05, .12] },
  side: { k: [[-.16, -.34, .26], [-.46, -.02, -.34], [-.50, .02, .36], [.30, .02, .44]], tw: [-1.15, .30, 1.05], roll: [.16, .30, .05], fwd: [.10, .28, .35], cr: [.22, .20, .15] },
  sub: { k: [[-.16, -.34, .26], [-.28, -.34, -.46], [-.26, -.50, .34], [.12, .16, .52]], tw: [-.95, .15, .70], roll: [.30, .55, .20], fwd: [.65, .85, .55], cr: [.62, .66, .50] },
  prone: { k: [[-.16, -.10, .30], [-.40, .16, -.06], [-.18, .24, .46], [.10, -.08, .50]], tw: [-.50, .15, .40], roll: [-.18, .05, .10], fwd: [0, 0, 0], cr: [0, 0, 0] }
};
export const REL = .42, DUR = .46; // 振りの中で手を離す時点と、振りの長さ(秒)
const tri = (k, u) => u < REL ? mix(k[0], k[1], ss(0, REL, u)) : mix(k[1], k[2], ss(REL, 1, u));
const H = V(), F = V(), P0 = V(), pl = V(), cq = Qn(), iv = Qn();
// c: { pos, yaw, vx, vz(向き基準の速さ), cr, pr, look, ph, th:{type,w,g}, hold, mode, q, t }
export function pose(r, c, time) {
  const J = r.J, s = r.sc, B = BI, seed = c.seed || 0; const live = c.mode === 'live' || c.mode === 'push' || c.mode === 'toss' || c.mode === 'cheer'; let cr = c.cr || 0, pr = c.pr || 0, tw = 0, roll = 0, fwd = 0, bob = 0; const sp = Math.hypot(c.vx || 0, c.vz || 0), run = ss(1.4, 4.6, sp), mv = ss(.1, .9, sp);
  let hand = null, T = null, u = 0, w = 0; if (c.th && live) { T = TH[pr > .5 ? 'prone' : c.th.type]; w = ss(0, 1, c.th.w); u = c.th.g; const e = u > 0 ? 1 - ss(.80, 1.0, u) : 1, a = i => (u > 0 ? tri(T[i], u) : T[i][0] * w) * e; tw = a('tw'); roll = a('roll'); fwd = a('fwd'); cr = Math.max(cr, a('cr')); const k = T.k, f = i => u > 0 ? (u < REL ? mix(k[1][i], k[2][i], Math.pow(u / REL, 1.6)) : u < .72 ? mix(k[2][i], k[3][i], ss(REL, .72, u)) : mix(k[3][i], k[0][i], ss(.72, 1, u))) : mix(k[0][i], k[1][i], w); hand = [f(0), f(1), f(2)]; }
  // 腰と背骨
  const Ph = r.P[0], Qh = r.Q[0]; const st = .5 + .5 * Math.sin(time * 1.6 + seed);
  if (live) {
    bob = mv * (Math.abs(Math.sin(c.ph * Math.PI * 2)) * .045 * (1 + run) - .02) * (1 - pr); const hy = mix(J.hip.y * (1 - .40 * cr) - .015 * s + bob - .03 * run, .17 * s + .02 * Math.sin(c.ph * 12.566) * mv, pr); Ph.set(-(c.vx || 0) * .0, hy, mix(-.10 * cr - .02, -.05, pr));
    const pit = mix(.05 + .16 * run * Math.sign((c.vz || 0) + .01) + .34 * cr + fwd * .55, 1.50, pr); Qh.copy(qe(pit * .55 + pr * pit * .45, tw * .35 + mv * .14 * Math.sin(c.ph * 6.283) * (1 - pr) + pr * mv * .16 * Math.sin(c.ph * 6.283), roll * .45 - (c.vx || 0) * .02));
    r.child('sp', 'hip', qe(pit * .22 * (1 - pr) - .16 * pr + .012 * st, tw * .30, roll * .3)); r.child('ch', 'sp', qe(pit * .23 * (1 - pr) - .34 * pr + .02 * st, tw * .35 - mv * .20 * Math.sin(c.ph * 6.283) * (1 - pr), roll * .25));
    // 頭は見ている向きへ
    const lk = c.look || 0, up = mix(-(pit + fwd * .0) + .05 - lk, -.88 - lk * .7, pr); r.child('nk', 'ch', qe(up * .4, -tw * .5, -roll * .5)); r.child('hd', 'nk', qe(up * .5, -tw * .5 + .10 * Math.sin(time * .7 + seed * 3) * (1 - mv), -roll * .4));
  } else {
    Ph.copy(c.hip); Qh.copy(c.q); const b = c.bend || [0, 0, 0]; r.child('sp', 'hip', qe(b[0] * .5, b[1] * .4, b[2] * .5)); r.child('ch', 'sp', qe(b[0] * .5, b[1] * .4, b[2] * .5)); const n = c.neck || [0, 0, 0]; r.child('nk', 'ch', qe(n[0] * .5, n[1] * .5, n[2] * .5)); r.child('hd', 'nk', qe(n[0] * .5, n[1] * .5, n[2] * .5));
  }
  for (const k of ['aR', 'aL']) r.child(k, 'ch'); for (const k of ['tR', 'tL']) r.child(k, 'hip'); const Qc = r.Q[B.ch];
  if (!live) { // 吹っ飛び・寝姿など：手足の目標をそのまま使う
    for (const [k, i] of [['R', 0], ['L', 1]]) { const h = c.hands[i], f = c.feet[i]; r.limb('a' + k, H.set(...h).multiplyScalar(c.abs ? 1 : s).applyQuaternion(c.abs ? iv.identity() : Qc).add(c.abs ? P0.set(0, 0, 0) : r.P[B['a' + k]]), pl.set(k === 'R' ? -.6 : .6, -.2, -1).applyQuaternion(Qc)); r.hand(k, null, c.curl ?? .35, .2); r.limb('t' + k, F.set(...f).multiplyScalar(c.abs ? 1 : s).applyQuaternion(c.abs ? iv.identity() : Qh).add(c.abs ? P0.set(0, 0, 0) : r.P[B['t' + k]]), pl.set(k === 'R' ? -.25 : .25, c.abs ? .7 : .1, 1).applyQuaternion(c.abs ? iv.identity() : Qh)); r.Q[B['o' + k]].copy(r.Q[B['s' + k]]).multiply(qe(.55, 0, 0)); }
    return finish(r, c);
  }
  // 足
  const T_ = mix(.92, .62, run) / Math.max(.6, 1); const du = mix(.60, .40, run), vz = c.vz || 0, vx = c.vx || 0, per = 1 / Math.max(.2, c.cad || 1);
  for (const [k, i] of [['R', 0], ['L', 1]]) {
    const sg = i ? 1 : -1, p = ((c.ph + i * .5) % 1 + 1) % 1, S = du * per; let a, h = 0, rl = 0; if (p < du) { a = .5 - p / du; rl = ss(.75, 1, p / du) * .5; } else { const q = (p - du) / (1 - du); a = -.5 + ss(0, 1, q); h = Math.sin(q * Math.PI) * mix(.10, .26, run); rl = (1 - q) * .75 * run + .25 * (1 - q) - .25 * ss(.7, 1, q); }
    const sy = J['o' + k].y, wide = .095 + .05 * cr; let fx = sg * wide * s + vx * S * a * mv, fz = -.02 + vz * S * a * mv + (T ? (i ? .22 : -.16) * (u > 0 ? 1 : w) * (1 - mv) : 0) + (cr * (i ? .16 : -.14)) * (1 - mv), fy = sy + h * mv; const cw = Math.sin((c.ph + i * .5) * 6.283) * mv; // 匍匐
    F.set(mix(fx, sg * (.15 + .10 * Math.max(0, cw)), pr), mix(fy, .075, pr), mix(fz, -.80 * s + .20 * cw, pr)); pl.set(mix(sg * (.12 + .35 * cr), sg * 1.0, pr), mix(0, -.05, pr), mix(1, .25, pr)); r.limb('t' + k, F, pl); r.Q[B['o' + k]].copy(qe(mix(rl * mv + (T && !i ? .5 * (u > 0 ? 1 : w) * (1 - mv) : 0) + (i ? 0 : cr * .55 * (1 - mv)), 1.25, pr), sg * mix(.14, .5, pr), 0));
  }
  // 腕
  const sw = Math.sin(c.ph * 6.283) * mv; for (const [k, i] of [['R', 0], ['L', 1]]) {
    const sg = i ? 1 : -1, A = r.P[B['a' + k]]; let q; const cw = Math.sin((c.ph + (i ? 0 : .5)) * 6.283) * mv;
    if (c.mode === 'push') { q = [-sg * .02, -.32, .42]; H.set(...q).multiplyScalar(s).add(A); pl.set(sg * .5, -1, -.4); }
    else if (c.mode === 'toss') { const t = c.tt || 0; q = [sg * -.02, mix(-.42, .18, ss(.45, .75, t)) - .10 * ss(.1, .4, t), mix(.38, .52, ss(.45, .75, t)) - .25 * ss(.15, .42, t) * (1 - ss(.45, .6, t))]; H.set(...q).multiplyScalar(s).applyQuaternion(Qc).add(A); pl.set(sg * .6, -1, -.4); }
    else if (c.mode === 'cheer') { H.set(sg * .16, .40 + .10 * Math.abs(Math.sin(time * 7 + seed)), .12).multiplyScalar(s).add(A); pl.set(sg, -.2, -.5); }
    else if (!i && hand) { H.set(...hand).multiplyScalar(s).applyQuaternion(T === TH.sub || T === TH.side ? cq.copy(Qc).slerp(iv.identity(), .35) : Qc).add(A); if (pr > .5) H.y = Math.max(H.y, .09); const hi = hand[1] > .1 && T !== TH.side; pl.set(-1, hi ? -.35 : -.25, u > REL ? -.2 : -.55).applyQuaternion(Qc); }
    else if (i && T && !(pr > .5)) { const e = u > 0 ? 1 - ss(.0, .5, u) : w; H.set(mix(.16, -.02, e), mix(-.36, .02, e), mix(.16, .46, e)).multiplyScalar(s).applyQuaternion(Qc).add(A); pl.set(1, -.8, -.2).applyQuaternion(Qc); }
    else { // ふだん：走りの腕ふり、しゃがみ、匍匐
      const a = i ? -sw : sw; H.set(sg * mix(.10, .05, run) + (c.hold && !i ? .0 : 0), mix(mix(-.46, -.30, run), -.32, cr) + Math.max(0, a) * .12 * run + (c.hold && !i ? .10 : 0), mix(.06, .10, run) + a * mix(.14, .30, run) + .16 * cr + (c.hold && !i ? .12 : 0)).multiplyScalar(s).applyQuaternion(cq.copy(Qc).slerp(iv.identity(), .6)).add(A); pl.set(sg * .45, -.35, -1);
      if (pr > 0) { t3.set(sg * (.20 + .04 * cw), .055, r.P[B.ch].z + .34 + .18 * cw); H.lerp(t3, pr); pl.lerp(t3.set(sg * 1.2, .15, -.35), pr); }
    }
    r.limb('a' + k, H, pl); const snap = !i && T && u > 0 ? ss(REL - .16, REL + .06, u) * (1 - ss(.7, 1, u)) : 0; r.hand(k, qe(0, 0, 0).multiply(q3.setFromAxisAngle(Z, (i ? -1 : 1) * (snap * .7 - (T && !i ? .35 * w * (1 - snap) : 0) + (pr > .5 ? -.5 * pr : 0)))), i ? (pr > .5 ? .15 : .55) : c.hold && !(u > REL) ? .62 : .12 + .3 * (1 - snap), .5);
  }
  finish(r, c);
}
function finish(r, c) { // 体の向きと場所を掛けて世界の座標にする
  cq.setFromAxisAngle(Y, c.yaw || 0); for (let i = 0; i < 21; i++) { r.P[i].applyQuaternion(cq).add(c.pos); r.Q[i].premultiply(cq); }
}
const a = new THREE.Matrix4(); const o1 = V();
export function writeBones(r, D, row, W) { // 骨の行列（3行4列）を表に書く
  for (let i = 0; i < 21; i++) { const q = r.Q[i], p = r.P[i], j = r.J[BN[i]], o = row * W * 4 + i * 12; const { x, y, z, w } = q, x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2; const m0 = 1 - yy - zz, m1 = xy - wz, m2 = xz + wy, m3 = xy + wz, m4_ = 1 - xx - zz, m5 = yz - wx, m6 = xz - wy, m7 = yz + wx, m8 = 1 - xx - yy; D[o] = m0; D[o + 1] = m1; D[o + 2] = m2; D[o + 3] = p.x - (m0 * j.x + m1 * j.y + m2 * j.z); D[o + 4] = m3; D[o + 5] = m4_; D[o + 6] = m5; D[o + 7] = p.y - (m3 * j.x + m4_ * j.y + m5 * j.z); D[o + 8] = m6; D[o + 9] = m7; D[o + 10] = m8; D[o + 11] = p.z - (m6 * j.x + m7 * j.y + m8 * j.z); }
}
// 倒れた姿（腰の高さ・向き・手足の位置）。床からの座標
export const LIE = [
  { hip: [0, .44, -.10], pitch: 2.12, bend: [.10, .15, .1], neck: [-.35, 1.0, .1], hands: [[-.26, .05, 1.05], [.40, .05, .02]], feet: [[-.17, .08, -.52], [.21, .08, -.46]] }, // うつぶせで腰だけ高い
  { hip: [0, .14, 0], pitch: -1.57, bend: [-.12, .1, .05], neck: [.25, .6, 0], hands: [[-.72, .05, -.62], [.55, .05, -.95]], feet: [[-.34, .08, .72], [.22, .30, .52]] }, // 大の字
  { hip: [0, .16, 0], pitch: 1.50, bend: [-.05, .35, .2], neck: [-.2, -.9, .1], hands: [[-.62, .05, .62], [.30, .05, .98]], feet: [[-.30, .08, -.80], [.42, .08, -.50]] } // うつぶせ
];
export function lie(c, k, t = 1) { const L = LIE[k]; c.mode = 'lie'; c.abs = true; c.hip = (c.hip || V()).set(...L.hip); c.q = (c.q || Qn()).setFromEuler(E.set(L.pitch, 0, k === 2 ? .15 : 0, 'YXZ')); c.bend = L.bend; c.neck = L.neck; c.hands = L.hands; c.feet = L.feet; c.curl = .5; }
export function flail(c, time, k = 1) { const s = Math.sin, o = c.seed * 5; c.abs = false; c.bend = [-.45 + .25 * s(time * 9 + o), .3 * s(time * 7 + o), .2]; c.neck = [-.3 + .3 * s(time * 11 + o), .3 * s(time * 8), 0]; c.hands = [[-.42 + .1 * s(time * 13 + o), .10 + .28 * s(time * 11 + o), .22 + .15 * s(time * 9)], [.42, .10 + .28 * s(time * 12 + o + 2), .22 + .15 * s(time * 10 + 1)]]; c.feet = [[-.20, -.62 + .12 * s(time * 10 + o), .30 + .25 * s(time * 9 + o)], [.20, -.62 + .12 * s(time * 11 + 2 + o), .30 + .25 * s(time * 8 + 2 + o)]]; c.curl = .15; }
