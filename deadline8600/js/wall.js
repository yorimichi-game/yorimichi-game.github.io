// 壁を登る：ピッケルを左右交互に打つ。握力が尽きる前にハーケンを打って休む
import * as THREE from 'three';
import { slopeAt, ground, clamp } from './world.js';
import { deg } from './climb.js';
import { Kit, beam, cyl, C, getMats, noise, reseed } from './cabin.js';
import { litAll } from './terrain.js';
const $ = s => document.querySelector(s);
// x: { G, me, scene, cam, fx, env, fall, audio, say, touch, yaw, pitch, setLook, hurt(n,文), gauges, done() }
export function initWall(x) {
  const w = { on: false, grip: 100, anchors: [], last: null }; let ux = 0, uz = 0, go = 0, since = 9, hand = '', placing = 0, resting = false, path = [], y0 = 0, base = 0, t = 0, swing = { L: 9, R: 9 }, down = false, msgT = 0;
  // 手元のピッケル
  const hands = {}; { reseed(701); for (const s of ['L', 'R']) { const k = new Kit(); k.add('metal', beam(.44, .024, .017, C(s === 'L' ? 0xc4502e : 0x2f6a98), .007), 0, -.2, 0, 0, 0, Math.PI / 2); k.add('iron', beam(.075, .034, .024, C(0x9aa2ab), .006), 0, .03, .0, 0, Math.PI / 2, 0);
    let py = .035, pz = -.035; for (let i = 0; i < 6; i++) { const a = -.08 - i * .13, l = .034, h = .026 - i * .0034; k.add('iron', beam(l + .006, h, .011 - i * .0008, C(0xc3c9d0), .002), 0, py + Math.sin(a) * l / 2, pz - Math.cos(a) * l / 2, 0, Math.PI / 2, a); py += Math.sin(a) * l; pz -= Math.cos(a) * l; if (i > 1) k.add('iron', beam(.008, .012, .009, C(0x8c939c), .001), 0, py - h * .55, pz + .01, 0, Math.PI / 2, a); }
    k.add('iron', beam(.07, .01, .05, C(0xaab1b9), .002), 0, .028, .07, 0, Math.PI / 2, -.35);
    k.add('cloth', beam(.17, .034, .028, C(0x22262c), .011), 0, -.33, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 4; i++) k.add('cloth', beam(.07, .025, .034, C(s === 'L' ? 0x39424d : 0x3b4450), .011), 0, -.265 - i * .027, -.024, 0, 0, 0); k.add('cloth', beam(.1, .085, .055, C(0x333b46), .022), 0, -.305, .036, 0, 0, Math.PI / 2); k.add('cloth', beam(.34, .095, .095, C(0x35566f), .036), 0, -.43, .15, 0, Math.PI / 2, .75); const g = litAll(k.build(getMats())); g.traverse(m => { m.castShadow = false; m.frustumCulled = false; }); g.visible = false; x.scene.add(g); hands[s] = g; } }
  const pins = new THREE.Group(); x.scene.add(pins); const pin = (px, pz) => { const k = new Kit(), y = ground(px, pz); k.add('iron', cyl(.02, .012, .24, 6, C(0xb4bac2)), 0, 0, 0, 1.2); k.add('cloth', beam(.16, .03, .02, C(0xe2a12c), .006), 0, -.09, .08, 0, 0, Math.PI / 2); const g = litAll(k.build(getMats())); g.position.set(px, y + .1, pz); g.rotation.y = Math.atan2(-ux, -uz) + Math.PI; pins.add(g); while (pins.children.length > 60) pins.remove(pins.children[0]); };
  const grad = () => { const g = slopeAt(x.me.x, x.me.z), l = g[2] || 1e-3; return [g[0] / l, g[1] / l, g[2]]; }, brittle = () => noise(x.me.x * .32 + 9, x.me.z * .32 + x.me.y * .21) < .33;
  const msg = m => { if (t > msgT) { msgT = t + 3.5; x.say('', m, 2600); } };
  // 目の前が、歩いては登れない斜面か
  w.can = yaw => { if (w.on || x.fall.on || !x.G.gear?.axes) return false; const fx = -Math.sin(yaw), fz = -Math.cos(yaw); for (const d of [.5, .9, 1.7, 2.5]) { const g = slopeAt(x.me.x + fx * d, x.me.z + fz * d), a = deg(g[2]); if (a > 43 && (g[0] * fx + g[1] * fz) / (g[2] || 1) > .45) return true; } return false; };
  w.start = () => { const f = [-Math.sin(x.yaw), -Math.cos(x.yaw)]; for (let i = 0; i < 9 && deg(slopeAt(x.me.x, x.me.z)[2]) < 42; i++) { x.me.x += f[0] * .22; x.me.z += f[1] * .22; } x.me.y = ground(x.me.x, x.me.z); [ux, uz] = grad(); w.on = true; w.anchors = []; path = [[x.me.x, x.me.z]]; w.grip = 100; go = placing = 0; since = 9; hand = ''; resting = down = false; y0 = x.me.y; t = msgT = 0; base = Math.atan2(-ux, -uz); x.setLook(base, .42); ui(true); if (!x.G.taught) { x.G.taught = true; x.say('壁を登る', x.touch ? '左右のボタンを交互に押す。輪が重なったときに打つと、強く刺さる。' : 'A と D を交互に押す。輪が重なったときに打つと、強く刺さる。', 7000); } };
  w.stop = () => { w.on = false; hands.L.visible = hands.R.visible = false; ui(false); };
  const ui = v => { $('#wall').hidden = !v; document.body.classList.toggle('climbing', v); };
  w.strike = s => {
    if (!w.on || go > .05) return; if (placing > 0) placing = 0; resting = false; if (hand === s) { w.grip -= 5; msg('左右を交互に打つ。'); x.audio.pick(.3); return; }
    const f = x.fx(), al = 1 + (x.high.toil() - 1) * .48, k = f.arm * al * (x.weak ? 1.5 : 1) * (x.G.inj ? 1.4 : 1) * (f.heavy ** .7); const fast = since < .5, hit = since >= .55 && since <= .98, bad = brittle(); hand = s; swing[s] = 0; x.wearDown('axes', .035); x.wearDown('gloves', .012);
    if (fast) { w.grip -= 5 * k; go = .22; if (Math.random() < (bad ? .5 : .18)) { go = -.5; w.grip -= 6 * k; msg('浅い。ピッケルが抜けた。'); x.audio.pick(.2); } else x.audio.pick(.5); flash('早い'); }
    else if (hit) { w.grip -= (bad ? 1.7 : 1.1) * k; go = .68; x.audio.pick(1); flash('よし'); } else { w.grip -= (bad ? 3.2 : 2) * k; go = bad ? .38 : .5; x.audio.pick(.7); flash(bad ? 'もろい氷' : ''); }
    x.G.sta = Math.max(1, x.G.sta - .2 * f.heavy); since = 0;
  };
  let flT; const flash = s => { const e = $('#wallMsg'); e.textContent = s; clearTimeout(flT); flT = setTimeout(() => e.textContent = '', 700); };
  w.anchor = () => { if (!w.on || placing > 0 || go) return; if (resting) return; const l = w.anchors.at(-1); if (l && Math.hypot(l[0] - x.me.x, l[1] - x.me.z) < .7) { resting = true; return; } if (!(x.G.it.piton > 0)) return msg('ハーケンがない。'); placing = 1.7; };
  Object.defineProperties(w, { rest: { get: () => resting }, busy: { get: () => placing > 0 || !!go } });
  w.lower = v => down = v;
  const drop = () => { const l = w.anchors.at(-1); if (l && x.G.it.rope > 0) { const d = Math.max(0, x.me.y - ground(l[0], l[1])); x.me.x = l[0]; x.me.z = l[1]; x.me.y = ground(l[0], l[1]); w.grip = 45; go = 0; resting = true; hand = ''; x.audio.thud(.8); x.hurt(4 + d * .8, `約${Math.round(d)}m落ちて、ロープで止まった。`); if (d > 5) x.injure(d > 14 ? 'break' : 'sprain', Math.round(d)); } else { w.stop(); x.say('', '手が、離れた。', 2500); x.fall.begin(-ux * 1.8, -uz * 1.8, true); } };
  w.step = dt => {
    t += dt; since += dt; swing.L += dt; swing.R += dt; const me = x.me; let [gx, gz, s] = grad(); ux += (gx - ux) * Math.min(1, dt * 3); uz += (gz - uz) * Math.min(1, dt * 3); const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l; base = Math.atan2(-ux, -uz); const c = 1 / Math.sqrt(1 + s * s);
    if (down && !go) { go = -.02; w.grip -= dt * 1.5 * x.fx().arm; resting = false; }
    if (go) { const d = Math.sign(go) * Math.min(Math.abs(go), dt * (down ? .75 : 2.3)); go = Math.abs(go - d) < 1e-3 ? 0 : go - d; const side = d > 0 ? clamp(Math.sin(x.yaw - base), -.7, .7) : 0; me.x += (ux * Math.sqrt(1 - side * side) + uz * side) * d * c; me.z += (uz * Math.sqrt(1 - side * side) - ux * side) * d * c; const p = path.at(-1); if (d > 0 && Math.hypot(p[0] - me.x, p[1] - me.z) > .55) path.push([me.x, me.z]); }
    me.y = ground(me.x, me.z); const wind = Math.max(0, x.env.v - 9) * .09;
    if (placing > 0) { placing -= dt; if (Math.floor(placing / .4) !== Math.floor((placing + dt) / .4)) x.audio.pick(.9, true); if (placing <= 0) { x.G.it.piton--; w.anchors.push([me.x, me.z]); pin(me.x + ux * .25, me.z + uz * .25); resting = true; msg(x.G.it.rope > 0 ? 'ハーケンが効いた。ここで休める。' : 'ハーケンが効いた。休めるが、ロープがないので落ちれば止まらない。'); } }
    w.grip = clamp(w.grip + dt * (resting ? 15 : placing > 0 ? -.5 : -(.6 + wind) * x.fx().arm), 0, 100); if (resting) x.G.sta = Math.min(x.G.cap, x.G.sta + dt * .8);
    if (w.grip <= 0) return drop();
    if (w.grip < 28 && !resting) msg('腕がもたない。ハーケンを打って休むか、降りる。');
    const a = [.9, 1.8, 2.8].map(q => deg(slopeAt(me.x + ux * q, me.z + uz * q)[2])), top = a[0] < 40 && a[1] < 42 && go >= 0, foot = down && deg(slopeAt(me.x - ux * 1.1, me.z - uz * 1.1)[2]) < 38 && deg(slopeAt(me.x - ux * 2, me.z - uz * 2)[2]) < 38;
    if (top || foot) { const k = top ? 1 : -1; for (let i = 0; i < 12 && deg(slopeAt(me.x, me.z)[2]) > 36; i++) { me.x += ux * .2 * k; me.z += uz * .2 * k; } me.y = ground(me.x, me.z); const up = Math.round(me.y - y0); w.stop(); if (top) { x.G.wallM = (x.G.wallM || 0) + Math.max(0, up); w.last = w.anchors.length > 1 && path.length > 6 ? { pts: path.filter((_, i) => i % 2 === 0 || i === path.length - 1), x: me.x, z: me.z } : null; const back = x.G.it.rope > 0 ? Math.ceil(w.anchors.length * .7) : 0; if (back) x.G.it.piton = (x.G.it.piton || 0) + back; if (up > 4) x.say(up > 40 ? '登りきった' : '', `${up}mの壁を登った。${back ? `ハーケンを${back}本、回収した。` : ''}`, 4500); } x.done(); }
  };
  // カメラと手元、画面の表示
  const q0 = new THREE.Vector3(), v = new THREE.Vector3();
  w.view = cam => { const s = slopeAt(x.me.x, x.me.z), l = Math.sqrt(1 + s[2] * s[2]); cam.position.set(x.me.x - s[0] / l * .72, x.me.y + 1 / l * .72 + .8, x.me.z - s[1] / l * .72); cam.rotation.set(x.pitch, x.yaw, Math.sin(t * 1.1) * .008, 'YXZ'); for (const h of ['L', 'R']) { const g = hands[h], d = h === 'L' ? -1 : 1, a = swing[h], k = a < .12 ? a / .12 : a < .3 ? 1 : 1, lift = hand && hand !== h ? Math.min(1, Math.max(0, since - .1) / .5) : 0; const asp = Math.min(1, Math.max(.5, cam.aspect)); g.visible = true; g.scale.setScalar(.55 + .45 * asp); v.set(d * .2 * asp, .02 + lift * .08, -.56 + (a < .12 ? .2 * (1 - k) : 0) + lift * .12).applyQuaternion(cam.quaternion); g.position.copy(cam.position).add(v); g.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.12 + lift * .55 + (a < .12 ? .5 * (1 - k) : 0), d * .1, d * .08))); } };
  w.hud = () => { const r = $('#wallRing'), k = clamp(2.35 - since * 1.76, .72, 2.35), good = since >= .55 && since <= .98; r.style.transform = `scale(${hand ? k : 1})`; r.className = good || !hand ? 'ok' : ''; r.style.opacity = hand && since > 1.6 ? .35 : 1; $('#wallGrip i').style.width = w.grip + '%'; $('#wallGrip').classList.toggle('low', w.grip < 28); $('#wL').classList.toggle('next', hand !== 'L'); $('#wR').classList.toggle('next', hand !== 'R'); $('#wA').textContent = placing > 0 ? '打っている…' : resting ? '休んでいる' : `ハーケン ${x.G.it.piton || 0}`; $('#wallUp').textContent = `登った高さ ${Math.max(0, Math.round(x.me.y - y0))}m　斜度 ${Math.round(deg(slopeAt(x.me.x, x.me.z)[2]))}°`; };
  return w;
}
