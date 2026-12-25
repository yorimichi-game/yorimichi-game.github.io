// 音：録音した素材から作った効果音（snd/*.mp3）を、必要なときだけ1つずつ鳴らす。鳴りっぱなしの環境音はなし
const AC = window.AudioContext || window.webkitAudioContext, L = { x: 0, z: 0, y: 1.6, yaw: 0 }; let C, FXB, MUB, MUF, playing, epoch = 0;
const SET = { splat: 6, hit: 4, thud: 3, whoosh: 4, step: 6, wet: 3, box: 4, can: 3, cart: 2, cloth: 3, pool: 2 }, ONE = ['hitme', 'pick', 'point', 'start', 'end', 'tap', 'peta'], FILES = [...ONE]; for (const k in SET) for (let i = 0; i < SET[k]; i++) FILES.push(k + i);
const raw = {}, buf = {}, last = {}, get = n => raw[n] ||= fetch('snd/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).catch(() => null);
const pre = () => FILES.forEach(get); if (document.readyState === 'complete') setTimeout(pre, 300); else addEventListener('load', () => setTimeout(pre, 300));
const dec = b => new Promise((ok, ng) => { const p = C.decodeAudioData(b, ok, ng); if (p?.catch) p.catch(ng); });
export const vol = { fx: .7, mu: .5 }; const LOOP = [.2, 61.935488];
export function start() {
  if (!AC) return; if (C) { if (C.state !== 'running' && !document.hidden) C.resume(); return; }
  C = new AC({ latencyHint: 'interactive' }); const lim = C.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 3; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .12; const out = C.createGain(); out.gain.value = .78; lim.connect(out); out.connect(C.destination);
  FXB = C.createGain(); FXB.connect(lim); MUF = C.createBiquadFilter(); MUF.type = 'lowpass'; MUF.frequency.value = 18000; MUB = C.createGain(); MUB.connect(MUF); MUF.connect(lim); level(); C.resume();
  for (const n of FILES) get(n).then(b => b && dec(b)).then(b => { if (b) buf[n] = b; }).catch(() => { });
  get('bgm').then(b => b && dec(b)).then(b => { if (b) { buf.bgm = b; music(); } }).catch(() => { });
}
function level() { if (!C) return; const t = C.currentTime; FXB.gain.setTargetAtTime(vol.fx * 1.25, t, .03); MUB.gain.setTargetAtTime(vol.mu * vol.mu * 1.1, t, .08); }
export const setVol = (fx, mu) => { vol.fx = fx; vol.mu = mu; level(); };
function music() { if (playing) return; const s = playing = C.createBufferSource(); s.buffer = buf.bgm; s.loop = true; s.loopStart = LOOP[0]; s.loopEnd = LOOP[0] + LOOP[1]; const g = C.createGain(); g.gain.setValueAtTime(0, C.currentTime); g.gain.linearRampToValueAtTime(1, C.currentTime + .6); s.connect(g); g.connect(MUB); s.start(0, LOOP[0]); }
// 画面を離れたら止め、戻ったら続ける。電話などで止められたときは、次にさわったときに戻す
document.addEventListener('visibilitychange', () => { if (C) document.hidden ? C.suspend() : C.resume(); }); for (const e of ['touchend', 'pointerup', 'keydown']) addEventListener(e, () => { if (C && C.state !== 'running' && !document.hidden) C.resume(); }, { passive: true, capture: true });
export const ear = (p, yaw) => { L.x = p.x; L.y = p.y; L.z = p.z; L.yaw = yaw; };
// ---------- 1つ鳴らす ----------
// 1種類ごとに［同時に鳴らす数, 最短の間隔（秒）］。大人数でも音の壁にならないよう、近くの大きい音を優先する
const V = [], MAX = 14, RULE = { step: [2, .15], whoosh: [2, .09], splat: [4, .05], hit: [2, .07], thud: [2, .13], box: [2, .09], can: [2, .09], cart: [1, .25], cloth: [1, .2], pool0: [2, .3], pool1: [1, .25] }, at_ = {};
export const count = { play: 0, drop: 0 };
function play(k, p, g, cut = 24, rate = 1, vary = .06, delay = 0) {
  if (!C || C.state !== 'running' || !vol.fx) return; let i = '', n = SET[k]; if (n) { i = Math.random() * n | 0; if (n > 1 && i === last[k]) i = (i + 1) % n; last[k] = i; } const b = buf[k + i]; if (!b) return;
  const t = C.currentTime; let d = 0, pan = 0, v = g; if (p) { const dx = p.x - L.x, dz = p.z - L.z; d = Math.hypot(dx, dz, (p.y || 0) - L.y); if (d > cut) return; v = g / (1 + (d / 3.2) ** 1.7) * Math.min(1, (cut - d) / (cut * .25)); const a = Math.atan2(dx, dz) - L.yaw; pan = -Math.sin(a) * Math.min(1, d / 2.5) * .8; } if (v < .012) { count.drop++; return; }
  for (let j = V.length; j--;) if (V[j].end < t) V.splice(j, 1); const h = k === 'wet' ? 'step' : k, r = RULE[h]; if (r && p) { if (t - (at_[h] || -9) < r[1]) { count.drop++; return; } let same = V.filter(x => x.k === h); if (same.length >= r[0]) { same = same.sort((a, b) => a.v - b.v)[0]; if (same.v >= v) { count.drop++; return; } kill(same); } at_[h] = t; }
  if (V.length >= MAX) { const w = V.reduce((a, b) => b.v < a.v ? b : a); if (w.v >= v) { count.drop++; return; } kill(w); }
  const s = C.createBufferSource(); s.buffer = b; const q = rate * (1 + (Math.random() * 2 - 1) * vary); s.playbackRate.value = q; const o = C.createGain(); o.gain.value = v; let e = s; if (d > 3) { const f = C.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .3; f.frequency.value = Math.max(900, 9000 / (1 + (d - 3) * .22)); e.connect(f); e = f; } e.connect(o); if (p && C.createStereoPanner) { const z = C.createStereoPanner(); z.pan.value = pan; o.connect(z); z.connect(FXB); } else o.connect(FXB); s.start(t + delay); V.push({ k: h, v, s, o, end: t + delay + b.duration / q }); count.play++; count[k] = (count[k] || 0) + 1;
}
function kill(x) { const t = C.currentTime; x.o.gain.setTargetAtTime(0, t, .008); try { x.s.stop(t + .05); } catch { } V.splice(V.indexOf(x), 1); }
// ---------- できごと → 音 ----------
export const whoosh = (p, k = 1) => play('whoosh', p, .85 * k, 13, 1, .1);
export const splat = (p, k = 1) => k > 1.4 ? play('hit', p, 1.15, 28, 1, .05) : play('splat', p, .85 * k, 22, 1, .09);
export const thud = (p, k = 1) => play('thud', p, .8 * k, 24);
export const clack = (p, k = 1, ty = 0) => ty === 1 || ty === 7 ? play('can', p, .75 * k, 20, 1, .1) : ty === 2 ? play('cart', p, .7 * k, 24) : play('box', p, .8 * k, 18, 1, .1);
export const step = (p, k = 1, wet = 0) => play(wet ? 'wet' : 'step', p, (p ? .5 : .36) * k, 6.5, 1, .07);
export const rustle = (p, k = 1) => play('cloth', p, .8 * k, 7, 1, .1);
export const bigsplash = (p, k = 1) => k > .8 ? play('pool0', p, 1.2, 22, 1, .04) : play('pool1', p, 1.1 * k, 16, 1, .1);
export const pick = () => play('pick', null, .8), point = () => play('point', null, .75, 0, 1, 0), tap = () => play('tap', null, .9), peta = () => play('peta', null, .9);
export const kaisen = () => play('start', null, .95, 0, 1, 0), owari = () => play('end', null, .95, 0, 1, 0);
// 自分に当たったとき：重い一撃のあと、耳がこもって、すっと戻る
export function hitme() { play('hitme', null, 1.25, 0, 1, 0); if (!C) return; const t = C.currentTime, f = MUF.frequency; f.cancelScheduledValues(t); f.setValueAtTime(420, t); f.setValueAtTime(420, t + .5); f.exponentialRampToValueAtTime(18000, t + 2.2); }
