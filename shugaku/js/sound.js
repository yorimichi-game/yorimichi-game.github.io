// 音。sounds/ の中の MP3 を同じ名前で置きかえれば、自分で録音した音に差しかわる
const NAMES = ['boom', 'breath', 'closet', 'cough', 'creak1', 'creak2', 'door_close', 'door_close_soft', 'door_next', 'door_open', 'door_slam', 'found', 'futon1', 'futon2', 'heart', 'hum', 'knock1', 'knock2', 'knockbig', 'morning', 'night', 'numb', 'page', 'pencil', 'pu', 'ringing', 'safe', 'sleep', 'stamp', 'switch', 'shutter', 'snack', 'phone', 'alarm', 'he', 'niku', 'taiko', 'ibiki', 'komori', 'mado', 'tenjo', ...['slipper', 'heavy', 'shoe'].flatMap(k => [1, 2, 3, 4].map(i => `step_${k}${i}`))];
export const S = { on: true, voiceOn: true, buf: {}, ready: false };
let ac, master, out, outLP, outRev, inn, nightG, nightSrc, noiseBuf;
export function unlock() {
  if (ac) { ac.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = S.ac = new AC();
  master = ac.createGain(); const cp = ac.createDynamicsCompressor(); cp.threshold.value = -10; cp.ratio.value = 6; master.connect(cp); cp.connect(ac.destination); master.gain.value = S.on ? 1 : 0;
  // 廊下の音：扉ごしにこもって、ひびく
  out = ac.createGain(); outLP = ac.createBiquadFilter(); outLP.type = 'lowpass'; outLP.frequency.value = 1100; out.connect(outLP); outLP.connect(master); const n = ac.sampleRate * 1.5 | 0, ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * .35; d[i] = lp * Math.exp(-i / ac.sampleRate / .32) * (i < 400 ? i / 400 : 1); } } const cv = ac.createConvolver(); cv.buffer = ir; outRev = ac.createGain(); outRev.gain.value = .9; outLP.connect(cv); cv.connect(outRev); outRev.connect(master);
  inn = ac.createGain(); inn.connect(master); nightG = ac.createGain(); nightG.gain.value = 0; nightG.connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; load();
}
async function get(k, u) { try { const b = await (await fetch(u)).arrayBuffer(); S.buf[k] = await new Promise((a, r) => ac.decodeAudioData(b, a, r)); } catch (e) { /* 音がなくても遊べる */ } }
// 声のファイル名を、よく使う順にならべる（『明けない夜』だけの声は最後）
function voiceIds() {
  const T = window.TEACHERS, K = window.TRICKS, a = [], b = [], c = [], each = (t, l, to) => l && t.forEach((w, i) => (i ? b : to).push(l[0] + (i ? '_' + w : ''))), rest = f => [f, ...K.everyone.filter(w => w !== f)];
  for (const t of Object.values(T)) a.push(...[...t.open, ...t.leave, t.huh, t.pre, t.rage].map(l => l[0])); for (const l of Object.values(K.fakeLeave)) a.push(...l.map(v => v[0]));
  for (const o of [...K.tempt, ...K.must]) each(o.t, o.v, o.lv > 3 ? c : a); for (const o of K.hold) o.v.forEach(l => each(o.t, l, o.lv > 3 ? c : a)); for (const k of ['asa', 'komori']) K[k].v.forEach(l => each(K[k].t, l, a));
  for (const k of ['mimic', 'next', 'morning', 'fifth', 'fifthMiss']) a.push(...K[k].map(l => l[0])); for (const [k, f] of [['light', 'iwata'], ['stay', 'kito'], ['kuchi', 'kito'], ['wasure', 'iwata'], ['seiza', 'kito']]) K[k].forEach(l => each(rest(f), l, a)); for (const k of ['closet', 'closetMiss']) K[k].forEach(l => each(['kito', 'okawara'], l, a));
  for (const k of ['tenjo', 'mado', 'futari', 'mikoshi', 'soine']) K[k].v.forEach(l => each(K[k].t, l, c)); c.push(...K.kaigi.v.map(v => v[1][0])); return [...a, ...b, ...c];
}
async function load() { await Promise.all(NAMES.map(n => get(n, `sounds/${n}.mp3?v=4f70bf12`))); S.ready = true; night(true); const q = voiceIds(); await Promise.all([1, 2, 3, 4, 5, 6].map(async () => { while (q.length) { const id = q.shift(); await get('v_' + id, `sounds/voice/${id}.mp3?v=4f70bf12`); } })); S.voices = true; }
export function night(on, v = .30) { if (!ac || !S.buf.night) return; if (!nightSrc) { nightSrc = ac.createBufferSource(); nightSrc.buffer = S.buf.night; nightSrc.loop = true; nightSrc.loopStart = .5; nightSrc.loopEnd = 6.5; nightSrc.connect(nightG); nightSrc.start(); } nightG.gain.setTargetAtTime(on ? v : 0, ac.currentTime, .25); }
// bus: 'hall'（扉の外） / 'room'（部屋の中）
export function play(k, o = {}) {
  if (!ac || !S.buf[k]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = S.buf[k]; s.playbackRate.value = o.rate || 1; g.gain.value = o.vol ?? 1; let n = s; if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; n.connect(f); n = f; } n.connect(g); if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); p.connect(o.bus === 'hall' ? out : inn); } else g.connect(o.bus === 'hall' ? out : inn); if (o.loop) s.loop = true; s.start(ac.currentTime + (o.at || 0)); return { stop() { try { g.gain.setTargetAtTime(0, ac.currentTime, .03); s.stop(ac.currentTime + .2); } catch (e) { } }, dur: s.buffer.duration / s.playbackRate.value };
}
// 声は1人ずつ。前の声が残っていたら、止めてから話す
let vNow = null; export const cut = () => { if (vNow) vNow.stop(); vNow = null; };
export const voice = (id, o = {}) => { cut(); return vNow = S.voiceOn ? play('v_' + id, o) : null; };
export const vid = (id, who) => who && S.buf[`v_${id}_${who}`] ? `${id}_${who}` : id;   // その先生の声があれば、そちらを使う
export const vdur = id => S.buf['v_' + id] ? S.buf['v_' + id].duration : 0;
// 扉の開きぐあい（こもり方）と、自分たちの声の大きさ（外の音が聞こえにくくなる）
export function ears(door, loud, closed) { if (!ac) return; const t = ac.currentTime; outLP.frequency.setTargetAtTime(700 + door * 7000 + (closed ? 500 : 0), t, .08); out.gain.setTargetAtTime((1 - loud * .62) * (closed ? 1.45 : 1.05), t, .08); if (nightG && S.buf.night) nightG.gain.setTargetAtTime(closed ? .16 : .26, t, .4); }
export function quiet(sec) { if (!ac) return; const t = ac.currentTime; nightG.gain.cancelScheduledValues(t); nightG.gain.setValueAtTime(0, t); }
export function setOn(v) { S.on = v; if (master) master.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, .05); }
// ひそひそ声（1文字ごとに短く鳴らす）
const VO = [[760, 1250], [320, 2300], [360, 1300], [520, 1900], [520, 920]], PI = { mori: .86, imai: 1.12, fujii: .97, x: .72 };
export function whisper(id, vol = .5) { if (!ac) return; const t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), v = VO[Math.random() * 5 | 0], k = PI[id] || 1; s.buffer = noiseBuf; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * .55, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .085); for (const [i, f0] of v.entries()) { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = f0 * k; f.Q.value = 6; s.connect(f); f.connect(g); } const o = ac.createOscillator(), og = ac.createGain(); o.type = 'triangle'; o.frequency.value = 128 * k * (1 + Math.random() * .16); og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(vol * .10, t + .012); og.gain.exponentialRampToValueAtTime(.0008, t + .075); o.connect(og); og.connect(inn); o.start(t); o.stop(t + .1); g.connect(inn); s.start(t, Math.random() * .8, .1); }
export const suspend = () => ac && ac.suspend(), resume = () => ac && ac.resume();
