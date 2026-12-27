// ゲームの進行：会話・見回り・見つかる・結果
import * as M from './world.js?v=e856c30b';
import * as A from './sound.js?v=ac02837a';
const { W, clamp, lerp } = M, { S } = A;
const $ = id => document.getElementById(id), rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], chance = p => Math.random() < p, shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SEC = window.SECRETS, TT = window.TEACHERS, K = window.TRICKS, TOTAL = SEC.reduce((a, s) => a + s.items.length, 0);
const RB = { mori: '森', imai: '今井', fujii: '藤井' }, IDS = ['mori', 'imai', 'fujii'];
const SHARE_URL = 'https://yorimichi-game.github.io/shugaku/';   // Xの投稿文に付くURL
const track = (n, o) => window.gtag?.('event', n, o);   // アクセス計測（公開ページだけ。gtag がないところでは何もしない）

/* ---------- 記録 ---------- */
const KEY = 'shugaku_v1'; let save = { heard: {}, best: {}, clear: 0, plays: 0, opt: {} };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.heard) save = Object.assign(save, s); } catch (e) { }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } };
const heard = id => save.heard[id] || (save.heard[id] = []), nHeard = () => Object.values(save.heard).reduce((a, h) => a + h.length, 0), has = (id, i) => heard(id).includes(i);

/* ---------- 難しさ（夜ごと） ----------
   arr 来かた / inn 部屋の中 / out 帰りかた は、出やすさの割合。lv は使う手口の段階、mash は連打のきつさ、win は「演技」のボタンを押せる秒数 */
const END = 4, NIGHTS = [null,
  { name: '1日目', sub: '岩田先生と春日先生', len: 185, gap: [13, 9.5], walk: 4.6, who: ['iwata', 'iwata', 'kasuga'], arr: { walk: 5, dash: 1.4 }, inn: { look: 2.4, near: 1.8, tempt: 1.8, hold: 1, must: 1 }, out: { real: 5, reopen: 1.6, back: 1.4 }, sp: { next: .14 }, multi: 0, lv: 1, mash: .30, win: 3.4, squint: 1, wasure: 0 },
  { name: '2日目', sub: '教頭と鬼頭先生も', len: 215, gap: [11.5, 7.8], walk: 4.2, who: ['iwata', 'kasuga', 'hosokawa', 'kito', 'kito'], arr: { walk: 4, dash: 2, sneak: 1.6, peek: 1.2 }, inn: { look: .8, near: 1.4, flick: 1, tempt: 3, hold: 2.2, must: 1.8, asa: .7, komori: .8 }, out: { real: 3, reopen: 2, back: 2, stay: 1.4, mimic: 2 }, sp: { next: .12, fifth: .10 }, multi: .35, lv: 2, mash: .38, win: 2.9, squint: 1, wasure: 0 },
  { name: '3日目', sub: 'ついに校長まで来る', len: 240, gap: [10, 6.4], walk: 3.4, who: ['iwata', 'kito', 'hosokawa', 'okawara', 'okawara', 'kasuga'], arr: { walk: 2.2, dash: 2.4, sneak: 2, closet: 1.6, peek: 1.5 }, inn: { look: .4, near: 1.2, flick: 1.1, tempt: 3.2, hold: 2.8, must: 2.2, asa: .9, komori: .9 }, out: { real: 1.6, reopen: 2, back: 2, stay: 2, mimic: 2.2, kuchi: 1.6 }, sp: { next: .10, fifth: .13 }, multi: .75, lv: 3, mash: .44, win: 2.5, squint: 1, wasure: .14 },
  { name: '明けない夜', sub: '朝は来ない。先生は来る' }];
// 明けない夜：h は22時からの時間。1時間（約26秒）ごとに、手口も速さもきつくなる
const HOUR = 26, ramp = (h, from, m) => h < from ? 0 : m * Math.min(1, .35 + (h - from) / 6);
function level(h) {
  const who = ['iwata', 'kasuga', 'iwata', 'kasuga']; if (h >= 2) who.push('kito', 'kito'); if (h >= 3) who.push('hosokawa', 'hosokawa'); if (h >= 5) who.push('okawara', 'okawara'); if (h >= 6.5) who.push('kubodera');
  return { name: NIGHTS[END].name, who, lv: h < 1.6 ? 1 : h < 3.5 ? 2 : h < 5 ? 3 : 4, gap: lerp(13.5, 4.2, 1 - Math.exp(-h / 7)), walk: lerp(5, 2.2, 1 - Math.exp(-h / 9)),
    arr: { walk: .8 + 5 * Math.exp(-h / 8), dash: ramp(h, 1.6, 2.6), sneak: ramp(h, 2.5, 2.2), peek: ramp(h, 2, 1.5), closet: ramp(h, 5, 1), mado: ramp(h, 4, 2), tenjo: ramp(h, 5, 2.2), futari: ramp(h, 4.5, 1.7) },
    inn: { look: .2 + 4 * Math.exp(-h / 3), near: .5 + 1.6 * Math.exp(-h / 7), flick: ramp(h, 1.6, 1), tempt: ramp(h, .8, 3), hold: ramp(h, 1.2, 2.6), must: ramp(h, 1, 2.1), asa: ramp(h, 3, .8), komori: ramp(h, 2.6, .8), mikoshi: ramp(h, 4.6, 1.5), soine: ramp(h, 6, 1.3) },
    out: { real: .9 + 5 * Math.exp(-h / 6), reopen: ramp(h, 1.5, 1.8), back: ramp(h, 2, 1.8), stay: ramp(h, 3, 1.8), mimic: ramp(h, 2.5, 1.9), kuchi: ramp(h, 4, 1.7) },
    multi: Math.min(1.7, h / 7), sp: { next: .11, fifth: h > 3 ? .10 : 0 }, wasure: h < 4 ? 0 : Math.min(.32, h * .022), mash: Math.min(.66, .30 + h * .018), win: Math.max(1.2, 3.4 - h * .11), squint: 1 + Math.min(1, h * .05) };
}
const hours = () => (G.min - 1320) / 60;
const TITLES = [[2, '早寝のよい子'], [4, 'ふつうの夜ふかし'], [6, '夜ふかし係'], [8, '消し忘れの蛍光灯'], [11, '朝をあきらめた班長'], [14, '見回りの天敵'], [18, '旅館の座敷わらし'], [24, '先生より夜に強い人'], [999, '明けない夜のぬし']], titleOf = h => TITLES.find(q => h < q[0])[1];
const wpick = o => { let t = 0; for (const k in o) t += o[k]; t *= Math.random(); for (const k in o) if ((t -= o[k]) <= 0) return k; return Object.keys(o)[0]; };

/* ---------- 状態 ---------- */
let G = null; const input = { talk: false, squint: false };
function fresh(n) { return { n, end: n === END, N: n === END ? level(0) : NIGHTS[n], vo: 0, last: {}, used: [], phase: 'play', t: 0, min: 1320, score: 0, heat: 0, loud: 0, got: [], lamp: true, futon: false, eye: 'open', hideAt: -9, watch: 0, grace: 0, sus: 0, drowsy: 0, visit: null, next: 8.5, vn: 0, trap: null, laugh: 0, laughOn: 0, tl: null, who: 'iwata', beat: null, beatT: 0, shown: 0, lastKinds: [], safe: 0, near: 0, tut: save.plays === 0 && n === 1, fifthOn: 0, slept: 0, foot: 0 }; }
const hidden = () => !G.lamp && G.futon && G.eye !== 'open';

/* ---------- 文字の効果（足音・まぶた・集中線） ---------- */
const fx = $('fx'), fc = fx.getContext('2d'); let FW = 0, FH = 0; const words = [];
function fxSize() { const d = Math.min(2, devicePixelRatio || 1); FW = innerWidth; FH = innerHeight; fx.width = FW * d; fx.height = FH * d; fc.setTransform(d, 0, 0, d, 0, 0); }
function word(t, x, y, size, o = {}) { if (words.length > 14) words.shift(); words.push(Object.assign({ t, x, y, size, l: 0, life: .75, rot: rand(-.16, .16), col: '#fff' }, o)); }
// 扉のあたり（目をつぶっているときは、聞こえる方向）に出す
function sfx(t, size, pan = 0, o = {}) { const shut = G && G.eye !== 'open'; let x, y; if (shut || !G) { x = FW * (.5 + pan * .36) + rand(-16, 16); y = FH * (o.y ? .5 + o.y * .3 : .565) + rand(-14, 14); } else { const p = M.project(clamp(-.18 + pan * 1.6, -1.0, 1.0), .55, -3.0); x = clamp(p[0], 50, FW - 50) + rand(-12, 12); y = p[1] - rand(0, 30); } const mask = G && !shut ? 1 - G.loud * .62 : 1; word(t, x, y, size * (shut ? 1.15 : 1) * lerp(.75, 1, mask), Object.assign({ a: mask }, o, { y })); }
let lid = 1, lidT = 1, glow = 0; const bl = Array.from({ length: 7 }, () => [Math.random(), Math.random(), rand(.1, .3), rand(.2, .7), Math.random() * 6]);
function drawFx(dt) {
  const c = fc; c.clearRect(0, 0, FW, FH); lid = lerp(lid, lidT, 1 - Math.exp(-dt * (lidT > lid ? 13 : 20)));
  if (lid < .012) lid = Math.max(0, lid - dt); if (lid < .985) {
    const g = lid * FH * .62, cy = FH * (.40 + .02 * Math.sin(W.t * 2)), up = cy - g * .95, dn = cy + g * 1.05, k = clamp(glow); glow = lerp(glow, G ? G.glow || 0 : 0, 1 - Math.exp(-dt * 7)); const col = (m) => `rgb(${7 + 92 * k * m | 0},${5 + 24 * k * m | 0},${10 + 6 * k * m | 0})`;
    const gr = c.createRadialGradient(FW / 2, FH * .36, 10, FW / 2, FH * .36, Math.max(FW, FH) * .72); gr.addColorStop(0, col(1.25)); gr.addColorStop(1, col(.25)); c.fillStyle = gr;
    const bend = FH * .10 * (lid > .02 ? 1 : lid * 50); c.beginPath(); c.moveTo(-5, -5); c.lineTo(FW + 5, -5); c.lineTo(FW + 5, up + bend); c.quadraticCurveTo(FW / 2, up - bend, -5, up + bend); c.closePath(); c.fill(); if (lid < .02) c.fillRect(0, 0, FW, FH); c.beginPath(); c.moveTo(-5, FH + 5); c.lineTo(FW + 5, FH + 5); c.lineTo(FW + 5, dn - bend * .8); c.quadraticCurveTo(FW / 2, dn + bend * .8, -5, dn - bend * .8); c.closePath(); c.fill();
    if (lid > .012 && lid < .6) { c.strokeStyle = '#050308'; c.lineCap = 'round'; for (let i = 0; i <= 26; i++) { const u = i / 26, x = u * FW, q = 1 - (2 * u - 1) ** 2, y = up + bend - q * bend; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y - 3); c.quadraticCurveTo(x + (u - .5) * 14, y + 12, x + (u - .5) * 34, y + 17 + q * 7); c.stroke(); } }
    if (lid < .08) { for (const b of bl) { const x = (b[0] + Math.sin(W.t * .13 * b[3] + b[4]) * .16) * FW, y = (b[1] + Math.cos(W.t * .11 * b[3] + b[4]) * .12) * FH, r = b[2] * FW; const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${50 + 80 * k},${40 + 10 * k},${84 - 50 * k},.15)`); q.addColorStop(1, 'rgba(40,30,60,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } }
  }
  for (let i = words.length - 1; i >= 0; i--) { const w = words[i]; w.l += dt; const u = w.l / w.life; if (u >= 1) { words.splice(i, 1); continue; } c.save(); c.translate(w.x, w.y - u * 8); c.rotate(w.rot); const z = u < .12 ? .6 + u / .12 * .5 : 1.1 - Math.min(.1, u - .12); c.scale(z, z); c.globalAlpha = (w.a ?? 1) * (u > .65 ? (1 - u) / .35 : 1); c.font = `${w.size}px ReggaeS, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(4, w.size * .20); c.strokeStyle = '#160d1a'; c.strokeText(w.t, 0, 0); c.fillStyle = w.col; c.fillText(w.t, 0, 0); c.restore(); }
  if (W.mode === 'rage' && W.rt > .06) { const n = 74, cx = FW / 2, cy = FH * .54, R = Math.hypot(FW, FH), a = Math.min(1, 3.2 - W.rt); if (a > 0) { c.globalAlpha = a; for (let i = 0; i < n; i++) { const th = i / n * 6.283 + Math.random() * .07, w = .006 + Math.random() * .024, r0 = Math.max(FW * .50, FH * .40) * (1 + Math.random() * .42); c.fillStyle = i % 5 ? '#080204' : '#e8431e'; c.beginPath(); c.moveTo(cx + Math.cos(th) * r0, cy + Math.sin(th) * r0); c.lineTo(cx + Math.cos(th - w) * R, cy + Math.sin(th - w) * R); c.lineTo(cx + Math.cos(th + w) * R, cy + Math.sin(th + w) * R); c.fill(); } c.globalAlpha = 1; } }
  if (flash > 0) { c.fillStyle = `rgba(${flashC},${flash})`; c.fillRect(0, 0, FW, FH); flash = Math.max(0, flash - dt * flashV); }
  if (G && G.phase === 'play' && G.sus > .02 && G.eye === 'squint') { const v = G.sus; c.strokeStyle = `rgba(216,40,28,${.35 + v * .65})`; c.lineWidth = 6 + v * 26; c.strokeRect(0, 0, FW, FH); }
}
let flash = 0, flashC = '255,255,255', flashV = 3; const doFlash = (c, a = 1, v = 3) => { flash = a; flashC = c; flashV = v; };

/* ---------- 画面の文字 ---------- */
const esc = s => s;
function pop(t, cls = '') { const e = document.createElement('span'); e.textContent = t; e.className = cls; const p = $('pop'); while (p.children.length > 2) p.firstChild.remove(); p.append(e); setTimeout(() => e.remove(), 1900); }
function say(text, fs = 24, sec = 2, sub) { const p = document.createElement('p'); p.style.setProperty('--fs', fs + 'px'); p.textContent = text; if (sub) { const s = document.createElement('small'); s.textContent = sub; p.prepend(s); } const b = $('say'); while (b.children.length > 1) b.firstChild.remove(); b.append(p); setTimeout(() => p.remove(), sec * 1000); return p; }
function bubble(o) {
  const b = $('bubble'); if (!o) { b.hidden = true; return; } b.hidden = false; b.className = (o.cls || '') + ' in'; void b.offsetWidth; $('bname').textContent = o.name; $('bfuri').textContent = o.furi || ''; $('bochi').textContent = o.ochi || ''; $('bfuri').hidden = !o.furi; $('bochi').hidden = !o.ochi; $('btail').hidden = !o.by;
  if (o.by) { const q = M.BOYS[o.by], p = M.project(q.x, .4, q.z), r = b.getBoundingClientRect(); $('btail').style.left = clamp(p[0] - r.left - 11, 26, r.width - 48) + 'px'; }
}
// 「明けない夜」は、25時、26時……と数える
const hOf = m => { const h = Math.floor(m / 60); return G && G.end ? h : h % 24; }, clockText = (m) => `${hOf(m)}:${String(Math.floor(m % 60)).padStart(2, '0')}`, clockName = (m) => { const h = hOf(m), q = Math.floor(m % 60); return (h >= 22 ? '夜' : h < 4 ? '深夜' : '明け方') + `${h}時${q ? q + '分' : ''}`; };
function hud() {
  $('ctime').textContent = clockText(G.min); $('pts').textContent = Math.round(G.score).toLocaleString('ja-JP'); $('nsec').textContent = G.got.length; const m = 1 + G.heat * 2; $('multi').textContent = m > 1.15 ? `盛り上がり ×${m.toFixed(1)}` : ''; $('loud').style.width = G.loud * 100 + '%';
  const aw = G.eye === 'open'; $('awake').hidden = !aw; $('asleep').hidden = aw; const st = [[!G.lamp, 'blamp'], [G.futon, 'bfuton'], [false, 'beye']]; let nx = !G.lamp ? (G.futon ? 2 : 1) : 0; st.forEach(([d, id], i) => { const e = $(id); e.classList.toggle('done', d); e.classList.toggle('next', i === nx); }); $('steps').classList.toggle('alarm', G.foot > 0);
}

/* ---------- 会話 ---------- */
const chains = []; SEC.forEach((s, si) => { if (s.group) for (let i = 0; i < s.items.length; i += s.group) chains.push({ si, from: i, to: i + s.group, name: s.groupNames[i / s.group] }); else if (s.serial) chains.push({ si, from: 0, to: s.items.length }); else for (let i = 0; i < s.items.length; i++) { let j = i + 1; while (j < s.items.length && s.items[j].dep) j++; if (j > i + 1) { chains.push({ si, from: i, to: j }); for (let k = i; k < j; k++) s.items[k].linked = 1; i = j - 1; } } });
const chainNext = c => { const s = SEC[c.si]; for (let i = c.from; i < c.to; i++) if (!has(s.id, i)) return i; return -1; };
const un0 = () => SEC.some(s => !s.serial && s.items.some((q, k) => !q.linked && !has(s.id, k)));
const INTRO = ['なあなあ、知ってる？', 'ここだけの話なんだけど', 'ぜったい誰にも言うなよ？', 'そういえばさ', 'ちょっと待って、もっとやばい話ある', '俺、聞いちゃったんだけど', 'まだ起きてるよな？', '小さい声で言うけど'], CONT = ['で、続きなんだけど', 'まだあるんだよ', 'しかもさ', 'こっからがすごくて', 'いや、ここからなんだって'], RESUME = ['……で、さっきの続き', 'どこまで話したっけ。あ、そうだ', '危なかった……で、続きな'];
let cur = null, lastSpk = 'mori'; const recent = [];
function nextTopic() {
  let c = null, si, ii; const live = chains.filter(q => chainNext(q) >= 0);
  if (cur && cur.chain && chainNext(cur.chain) >= 0 && chance(.72)) { c = cur.chain; }
  else if (live.length && chance(un0() ? .52 : 1)) { const start = live.filter(q => chainNext(q) > q.from); c = start.length && chance(.55) ? pick(start) : pick(live); }
  if (c) { si = c.si; ii = chainNext(c); } else { const flat = SEC.map((s, i) => [s, i]).filter(([s]) => !s.serial), un = flat.filter(([s]) => s.items.some((q, k) => !q.linked && !has(s.id, k))); if (un.length) { const [s, i] = pick(un); si = i; const l = s.items.map((_, k) => k).filter(k => !s.items[k].linked && !has(s.id, k)); ii = pick(l); } else { const q = pick(SEC); si = SEC.indexOf(q); ii = Math.random() * q.items.length | 0; c = null; } }
  const s = SEC[si], it = s.items[ii], txt = it.furi + it.ochi; const cont = cur && c && cur.chain === c, named = IDS.filter(k => txt.includes(RB[k])); let sp = cont && !named.includes(cur.sp) && chance(.8) ? cur.sp : pick(IDS.filter(k => !named.includes(k) && k !== lastSpk)) || pick(IDS); let tk = s.id === 'aruaru' ? pick(IDS.filter(k => k !== sp)) : named[0] || pick(IDS.filter(k => k !== sp)); if (/藤井/.test(it.tuk) && tk === 'fujii') tk = 'imai'; if (/班長|べ、べつに|ドライアイ/.test(it.tuk)) tk = 'imai'; if (tk === sp) sp = pick(IDS.filter(k => k !== tk)); lastSpk = sp;
  cur = { si, ii, chain: c, sp, tk, it, isNew: !has(s.id, ii), beats: [] }; if (!cont && chance(.42)) cur.beats.push('intro'); else if (cont && chance(.38)) cur.beats.push('cont'); cur.beats.push('furi', 'ochi', 'tuk'); G.beat = null;
}
function gain(n) { const q = n * (1 + G.heat * 2) * (G.foot > 0 ? 1.6 : 1); G.score += q; return q; }
function face(id, e, m) { const f = M.BOYS[id].f; f.expr = e; if (m !== undefined) f.mouthT = m; }
function showBeat() {
  if (!cur || !cur.beats.length) nextTopic(); const b = G.beat = cur.beats[0], q = M.BOYS, sp = cur.sp, it = cur.it; let len = 0; for (const k of IDS) { face(k, k === 'fujii' ? 'sleepy' : 'open', 0); q[k].f.look = k === sp ? [0, -.05] : [clamp((q[sp].x - q[k].x) * .9, -.5, .5), -.02]; q[k].turn = k === sp ? 0 : clamp((q[sp].x - q[k].x) * .5, -.35, .35); }
  if (b === 'intro' || b === 'cont' || b === 'resume') { const t = pick(b === 'intro' ? INTRO : b === 'cont' ? CONT : RESUME); bubble({ name: RB[sp], furi: t, by: sp }); len = t.length; gain(5); }
  if (b === 'furi') { bubble({ name: RB[sp], furi: it.furi + (it.ochi ? '……' : ''), by: sp }); len = it.furi.length; if (!cur.redo) gain(10); }
  if (b === 'ochi') { bubble({ name: RB[sp], furi: it.furi, ochi: it.ochi, by: sp }); len = it.ochi.length; const p = gain(cur.isNew ? 100 : 30); if (G.foot > 0 && G.nebari !== G.vn) { G.nebari = G.vn; pop('ねばった！ 得点 ×1.6'); } learn(); }
  if (b === 'tuk') { const t = cur.tk; bubble({ name: RB[t], furi: it.tuk, by: t, cls: 'tuk' }); len = it.tuk.length; gain(20); q[sp].turn = clamp((q[t].x - q[sp].x) * .5, -.35, .35); face(t, chance(.5) ? 'wide' : 'smile', 3); for (const k of IDS) if (k !== t) face(k, 'smile', 3); M.BOYS[t].talk = len * .055 + .2; }
  if (b !== 'tuk') { M.BOYS[sp].talk = len * .055 + .25; if (b === 'ochi') for (const k of IDS) if (k !== sp) face(k, chance(.4) ? 'wide' : 'open', 1); }
  G.beatLen = .40 + len * .056 + (b === 'ochi' ? .30 : 0); G.beatT = 0; G.chars = len; G.charT = 0; G.voiceBy = b === 'tuk' ? cur.tk : sp; G.heat = clamp(G.heat + .035);
}
function learn() { const s = SEC[cur.si]; if (cur.isNew) { heard(s.id).push(cur.ii); G.got.push([cur.si, cur.ii]); A.play('pencil', { vol: .5 }); if (s.group) { if ((cur.ii + 1) % s.group === 0) { pop('真相がわかった！ +300', 'new'); G.score += 300; A.play('found', { vol: .6 }); } } else if (s.serial && heard(s.id).length === s.items.length) { pop(`「${s.title}」ぜんぶ聞いた！ +500`, 'new'); G.score += 500; A.play('found', { vol: .7 }); } store(); } }
function talkTick(dt) {
  const can = G.eye === 'open' && input.talk && G.phase === 'play' && !G.rise; if (G.rise) { G.rise -= dt; if (G.rise <= 0) { G.rise = 0; } }
  if (input.talk && G.eye === 'open' && (!G.lamp || G.futon) && !G.rise) { riseUp(); return; }
  if (can) { G.loud = clamp(G.loud + dt * (.20 + G.heat * .22)); G.beatT += dt; if (!G.beat) { if (cur && cur.beats.length && G.broke) { if (cur.beats[0] === 'ochi' || cur.beats[0] === 'furi') { cur.redo = cur.beats[0] === 'ochi'; cur.beats = ['resume', 'furi', 'ochi', 'tuk']; } G.broke = false; } showBeat(); } else if (G.beatT > G.beatLen) { cur.beats.shift(); showBeat(); } if (G.chars > 0) { G.charT -= dt; if (G.charT <= 0) { G.charT = .062; G.chars--; A.whisper(G.voiceBy, .34 + G.loud * .5); } } }
  else { G.loud = clamp(G.loud - dt * 3.4); if (G.eye === 'open') G.heat = clamp(G.heat - dt * .05); G.chars = 0; for (const k of IDS) M.BOYS[k].talk = Math.min(M.BOYS[k].talk, .05); if (G.beat) { G.quietT = (G.quietT || 0) + dt; } } if (can) G.quietT = 0;
}
function tapTalk() { if (G && G.beat && G.beatT > .28 && G.eye === 'open' && !G.rise) { cur.beats.shift(); showBeat(); } }
function riseUp() { G.rise = .42; G.lamp = true; G.futon = false; W.pullT = 0; A.play('switch', { vol: .9 }); A.play('futon1', { vol: .6, at: .06 }); W.swv += 2.2; for (const k of IDS) { M.BOYS[k].upT = 1; face(k, 'open', 0); } }
function hush() { bubble(null); if (G.beat) G.broke = true; G.beat = null; G.loud = 0; G.chars = 0; }

/* ---------- 隠れる3つの操作 ---------- */
const no = id => { const e = $(id); e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); };
function doLamp() { if (!G || G.phase !== 'play' || G.eye !== 'open') return; if (!G.lamp) return; G.lamp = false; hush(); A.play('switch', { vol: 1 }); W.swv += 3; for (const k of IDS) { M.BOYS[k].upT = 0; face(k, k === 'mori' ? 'tight' : 'closed', k === 'mori' ? 5 : 0); M.BOYS[k].f.look = [0, 0]; } hud(); }
function doFuton() { if (!G || G.phase !== 'play' || G.eye !== 'open') return; if (G.lamp) { no('bfuton'); pop('布団に入ると、ひもに手が届かない！'); return; } if (G.futon) return; G.futon = true; W.pullT = 1; A.play('futon' + (1 + (Math.random() * 2 | 0)), { vol: .75 }); hud(); }
function doEye() { if (!G || G.phase !== 'play' || G.eye !== 'open') return; if (G.lamp || !G.futon) { no('beye'); pop(G.lamp ? '電気がついたまま！' : '布団をかけていない！'); return; } hush(); G.eye = 'closed'; G.hideAt = G.t; G.sus = 0; G.drowsy = 0; G.heat *= .7; hud(); }
function doWake() { if (!G || G.phase !== 'play' || G.eye === 'open' || G.laughOn || G.must) return; if (G.trap) { const r = G.trap; G.trap = null; caught(r, 'burst'); return; } G.eye = 'open'; G.sus = 0; input.squint = false; hud(); }
function doTempt() { if (G && G.tl) caught(G.tl.why); }
function doHold() { if (G && G.laughOn) { G.laugh = Math.max(0, G.laugh - .115); word(pick(G.holdT || ['ぐっ', 'んっ', 'うぐ', 'むっ']), FW * rand(.25, .75), FH * rand(.5, .68), 26, { life: .4 }); } }
function doMust() { if (G && G.must) G.must.ok = 1; }

/* ---------- 見回り（台本を1つずつ進める） ---------- */
const PANW = x => clamp((x + .18) / 3.2, -1, 1);
let side = 1;
const T = () => M.teacher(G.who), D = () => TT[G.who];
function step(kind, d, pan, inside) { const big = D().step === 'heavy', v = inside ? 1 : Math.pow(1 - d, 1.7); if (v < .03) return; const n = 1 + (Math.random() * 4 | 0); A.play(`step_${kind || D().step}${n}`, { vol: v * (inside ? .8 : 1.05), pan, bus: inside ? 'room' : 'hall', rate: rand(.94, 1.06) }); const w = { slipper: ['ペタ', 'ペタ', 'パタ'], heavy: ['ドス', 'ドス', 'ズン'], shoe: ['コツ', 'コツ', 'カツ'] }[kind || D().step]; sfx(pick(w), 17 + v * 27, pan, { life: .6 }); }
// 声は、かならず言い終わるまで待つ。G.vo は、いまの声の残り秒数
function voiceOut(l, o = {}) { const id = A.vid(l[0], o.who === undefined ? G.who : o.who); A.voice(id, o); return G.vo = Math.max(A.vdur(id) + (o.at || 0), l[1].replace(/[\s…！？。、「」]/g, '').length * .10) + .12; }
function* vend(more = .1) { while (G.vo > 0) yield 0; if (more > 0) yield more; }
function speak(l, o = {}) { const inside = o.inside ?? (G.watch > 0), d = voiceOut(l, { vol: o.vol ?? 1, pan: o.pan || 0, bus: inside ? 'room' : 'hall', lp: o.lp }); say(l[1].replace(/\n/g, ''), o.fs || (o.near ? 30 : 24), Math.max(1.5, d + .5), o.sub); if (G.who && !o.ghost) M.teacher(G.who).talk = d - .1; return d; }
function* tell(l, o = {}) { yield* vend(0); speak(l, o); yield* vend(o.gap); }
// 同じセリフ・同じ手口が続かないように選ぶ
function pickF(list, key) { const c = list.length > 1 ? list.filter(q => q !== G.last[key]) : list; return G.last[key] = pick(c); }
function pickK(list, key) { const L = G.N.lv, c = list.filter(o => o.lv <= L && o.t.includes(G.who)); if (!c.length) return null; let f = c.filter(o => !G.used.includes(o)); if (!f.length) { G.used = G.used.filter(o => !c.includes(o)); f = c.length > 1 ? c.filter(o => o !== G.last[key]) : c; } const sp = L > 3 && chance(.5) ? f.filter(o => o.lv > 3) : [], o = pick(sp.length ? sp : f); G.used.push(o); return G.last[key] = o; }
const loops = []; const ring = (k, o) => { const n = A.play(k, o); if (n) loops.push(n); return n; }, hushAll = () => { while (loops.length) loops.pop().stop(); };
// 廊下を歩く（影と足音）。x は扉に対する位置
function* hall(x0, x1, dur, o = {}) { const t = T(); let e = 0, st = 0, x = x0; const gap = (o.gap || D().gap); const w = { okawara: 1.2, iwata: 1.12 }[G.who] || 1; while (e < dur) { const dt = yield 0; e += dt; st += dt; x = lerp(x0, x1, Math.min(1, e / dur)); const d = clamp(Math.abs(x - .2) / 5.4); W.sil = Math.abs(x - .2) < 2.1 ? { x, far: .22 + clamp(Math.abs(x - .2) / 3) * .5, a: 1, w, moke: G.who === 'kubodera' } : null; G.foot = o.away ? 0 : 1; if (st >= gap) { st = 0; if (!o.mute) { step(o.kind, d, PANW(x)); if (o.duo) A.play(`step_${o.duo}${1 + (Math.random() * 4 | 0)}`, { vol: Math.pow(1 - d, 1.7) * .8, pan: PANW(x - .3), bus: 'hall', at: gap * .45 }); } else if (chance(.34) || !G.crk) { G.crk = 1; A.play('creak' + (1 + (Math.random() * 2 | 0)), { vol: .30 + .55 * (1 - d), pan: PANW(x), bus: 'hall' }); sfx('ギシ…', 19 + 9 * (1 - d), PANW(x), { life: 1 }); } } } G.hx = x1; }
function setIn(on) { const t = T(); if (on) { W.sil = null; t.g.visible = true; t.x = .22; t.z = -2.95; t.y = 0; t.lean = 0; t.yaw = 0; t.walk = 0; t.armUp = 0; t.turn = 0; t.tilt = 0; t.nod = 0; t.wig = 0; t.flip = 0; t.lie = 0; t.look = [0, .1]; W.torchBy = G.who; W.torchOn = 1; W.torchAt.set(.3, .3, -1.6); W.underOn = 0; } else { t.g.visible = false; W.torchOn = 0; W.underOn = 0; W.torchBy = null; G.glow = 0; t.flip = 0; t.lie = 0; M.prop(G.who); } }
function* open(o = {}) { W.doorSp = o.slam ? 30 : 13; W.doorT = 1; A.play(o.slam ? 'door_slam' : 'door_open', { vol: o.slam ? 1 : .85 }); sfx(o.slam ? 'バァン！' : 'ガラッ', o.slam ? 56 : 38, .05); if (o.slam) W.shake = .35; setIn(true); G.foot = 0; yield o.slam ? .07 : .17; G.watch = 1; checkEdge(); }
function checkEdge() { if (hidden() && G.t - G.hideAt < .75 && G.t - G.hideAt >= 0) { G.score += 200; G.edge = 1; } }
function* shut(latch = true) { W.doorSp = 11; W.doorT = 0; A.play(latch ? 'door_close' : 'door_close_soft', { vol: latch ? .85 : .6 }); sfx(latch ? 'ガラガラ…カチャ' : 'ガラガラ…', 27, .05, { life: 1.1 }); yield .38; }
function* sweep(dur) { const pts = [[-.44, .2, -1.1], [.44, .2, -1.1], [0, .2, -1.7], [0, .42, .5]]; let e = 0, i = 0; pts.sort(() => Math.random() - .5); while (e < dur) { const p = pts[i++ % pts.length]; W.torchAt.set(...p); const f = p[2] > 0; T().look = [clamp(p[0] * -.4, -.3, .3), .2]; T().turn = clamp(p[0] * .6, -.4, .4); const w = Math.min(dur - e, rand(.55, .95)); let q = 0; while (q < w) { q += yield 0; G.glow = lerp(G.glow || 0, f ? .85 : .10, .1); G.face = f; } e += w; } G.face = false; }
function* walkIn(to, dur, o = {}) { const t = T(), x0 = t.x, z0 = t.z, y0 = t.y; let e = 0, st = 0; t.yaw = o.back ? (to[1] < z0 ? Math.PI * .92 : 0) : 0; while (e < dur) { const dt = yield 0; e += dt; st += dt; const k = M.ease(Math.min(1, e / dur)); t.x = lerp(x0, to[0], k); t.z = lerp(z0, to[1], k); t.y = lerp(y0, to[2] || 0, k); t.walk = 1; t.step += dt / D().gap; if (st > D().gap * .95) { st = 0; step(null, 0, t.x * .4, true); } } t.walk = 0; }
function* lookNear(dur, o = {}) { const t = T(); G.watch = 2; t.yaw = 0; t.lean = .95; W.torchAt.set(0, .46, .72); W.underOn = 1.4; A.play('breath', { vol: .75 }); sfx('スゥ…', 24, 0, { y: .3, life: 1.2 }); let e = 0; G.face = true; while (e < dur) { e += yield 0; G.glow = lerp(G.glow || 0, 1, .12); t.tilt = Math.sin(e * 1.1) * .22; t.look = [Math.sin(e * 2) * .1, .12]; } t.tilt = 0; }
function* standUp() { const t = T(); t.lean = 0; W.underOn = 0; G.face = false; yield .25; G.watch = 1; yield* walkIn([.22, -2.9, 0], 1.7, { back: true }); t.yaw = 0; }

// 連打でこらえる。o.sleep のときは眠気。o.q は、そのあいだに先生たちがしゃべるセリフ
function* holdOn(o) {
  G.laughOn = 1; G.laugh = .34; G.holdT = o.w; $('hlabel').textContent = o.b || '笑いをこらえる！'; $('bhold').hidden = false; $('asleep').classList.add('hold'); const gag = !o.b; if (gag) { word('プッ', FW * .5, FH * .5, 40); A.play('pu', { vol: .5 }); }
  let e = 0; const dur = o.dur || 3.6, q = o.q ? o.q.slice() : [], W3 = o.w || ['ププッ', 'くくっ', 'ふふっ'];
  while (e < dur || q.length || G.vo > 0) {
    const dt = yield 0; e += dt; G.laugh += dt * G.N.mash * (o.k || 1); $('laugh').style.width = clamp(G.laugh) * 100 + '%'; o.each && o.each(e, dt);
    if (q.length && G.vo <= 0) { const l = q.shift(); if (Array.isArray(l[1])) { G.who = l[0]; W.torchBy = l[0]; speak(l[1], { fs: 26 }); } else speak(l, { fs: 28, near: 1 }); }
    if (chance(dt * 1.5)) { word(pick(W3), FW * rand(.2, .8), FH * rand(.42, .6), 24, { life: .5 }); if (!o.sleep) A.whisper('mori', .3); }
    if (G.laugh >= 1) { if (o.sleep) asleep(); else { A.play('pu', { vol: 1, rate: gag ? 1.1 : 1.35 }); caught(o.why || '先生のギャグに、ふきだした'); } yield 99; }
  }
  endLaugh(); G.score += 150;
}
// 押したら負けのボタン（黄色）
function* lure(b, why, sec) { G.tl = { why }; $('btempt').textContent = b; $('btempt').hidden = false; $('asleep').classList.add('tempt'); if (!save.sawT) { save.sawT = 1; store(); hint('黄色いボタンは、先生のさそい。押したら負け！', 3); } yield sec ?? rand(2.1, 3.1); endTempt(); }
// 急いで押すボタン（みどり）。寝たふりの演技
function* act(o) {
  const m = G.must = { ok: 0 }, first = !save.sawM; $('mlabel').textContent = o.b; $('msmall').textContent = o.s; $('bmust').hidden = false; $('asleep').classList.add('must'); if (first) { save.sawM = 1; store(); hint('みどりは、寝たふりの演技。急いで押す！', 3); } A.play('heart', { vol: .9 });
  const lim = G.N.win + (first ? 2 : 0); let e = 0; while (!m.ok && e < lim) { e += yield 0; $('mbar').style.width = clamp(1 - e / lim) * 100 + '%'; } endMust(); if (!m.ok) { caught(o.why); yield 99; }
  say(o.b.replace(/！$/, ''), 22, 1.4, 'じぶんの声'); for (let i = 0; i < 4; i++) { A.whisper('x', .55); yield .08; } G.score += 120; pop('いい演技！ +120', 'safe');
}
const near = function* (dur = 1.5) { yield* walkIn([.02, -.60, -.40], dur); G.watch = 2; T().lean = .85; W.torchAt.set(0, .46, .72); W.underOn = 1.5; G.glow = .8; };
const FX = {
  photo: { pre: function* () { yield* near(); M.prop(G.who, 'photo'); }, mid: function* () { yield .9; A.play('shutter', { vol: 1 }); doFlash('255,90,60', .85, 3.4); sfx('パシャ', 34, 0, { y: .1 }); yield rand(1.2, 1.8); }, post: function* () { yield* standUp(); } },
  snack: { pre: function* () { yield* near(1.3); M.prop(G.who, 'snack'); A.play('snack', { vol: .9 }); sfx('ガサガサ', 26, 0, { y: .2, life: .9 }); yield 1.35; sfx('パリッ', 38, .1, { y: .1 }); yield .95; }, mid: function* () { yield .7; A.play('snack', { vol: .6 }); yield rand(1.5, 2.1); }, post: function* () { yield* standUp(); } },
  phone: { pre: function* () { M.prop(G.who, 'phone'); for (let i = 0; i < 2; i++) { A.play('phone', { vol: .9, pan: -.3 }); sfx('ピロン♪', 32, -.3, { y: .3, life: .9 }); yield .95; } }, mid: function* () { yield .8; A.play('phone', { vol: .7, pan: -.3 }); sfx('ピロン♪', 26, -.3, { y: .3 }); yield rand(1.3, 2); } },
  alarm: { pre: function* () { yield* near(1.3); M.prop(G.who, 'alarm'); A.play('alarm', { vol: .8 }); sfx('ジリリリリ！', 42, 0, { y: .1, life: 1.6 }); yield 2.35; }, mid: function* () { A.play('alarm', { vol: .9 }); sfx('ジリリリリ！', 42, 0, { y: .1, life: 1.6 }); yield 2.5; }, post: function* () { yield* standUp(); } },
  niku: { pre: function* () { W.grill.visible = true; yield* near(1.3); ring('niku', { vol: .9, loop: true, pan: .3 }); sfx('ジュゥゥ…', 32, .3, { y: .3, life: 1.6 }); yield 1.1; }, post: function* () { hushAll(); W.grill.visible = false; yield* standUp(); } },
};
const exitDoor = function* () { W.doorSp = 14; W.doorT = 1; A.play('door_open', { vol: .75 }); sfx('ガラッ', 30, .05); yield .5; yield* shut(true); };
const IN = {
  *look() { yield* sweep(rand(1.4, 2.6)); },
  *near() { yield* sweep(.7); yield* walkIn([.02, -.60, -.40], 1.7); yield* lookNear(rand(1.8, 3.2)); if (G.eye !== 'open' && chance(.5)) yield* tell(chance(.6) ? D().huh : K.light[1], { near: 1 }); yield* standUp(); },
  *flick() { const n = 3 + (Math.random() * 3 | 0); yield* tell(K.light[0]); for (let i = 0; i < n; i++) { G.tlamp = 1; G.glow = 1; A.play('switch', { vol: .9, pan: .1 }); sfx('カチッ', 30, 0, { y: .16 }); yield rand(.22, .6); G.tlamp = 0; G.glow = .1; A.play('switch', { vol: .8, pan: .1 }); yield rand(.2, .5); } if (chance(.7)) yield* tell(chance(.5) ? K.light[2] : K.light[1]); },
  *tempt(o) { o = o || pickK(K.tempt, 'tempt'); if (!o) return yield* IN.look(); const f = FX[o.fx] || {}; if (f.pre) yield* f.pre(); else yield* sweep(.5); yield* tell(o.v, { fs: 27 }); yield* both(lure(o.b, o.why, f.mid ? 3 : undefined), f.mid && f.mid()); if (chance(.4)) { say('……', 26, 1); yield .7; } M.prop(G.who); if (f.post) yield* f.post(); },
  *hold(o) {
    o = o || pickK(K.hold, 'hold'); if (!o) return yield* IN.look(); yield* near(1.3); if (o.prop) M.prop(G.who, o.prop); if (o.wig) T().wig = 0; if (o.taiko) W.drum.visible = true;
    if (o.v[0]) yield* tell(o.v[0], { fs: 28, near: 1 }); if (o.sfx) { A.play(o.sfx, { vol: 1 }); if (o.word) sfx(o.word, 44, 0, { y: .3, life: 1.5 }); yield 1.15; } if (o.wig) T().wig = .42; if (o.taiko) { ring('taiko', { vol: .9, loop: true, pan: -.3 }); sfx('ドドン！', 44, -.3, { y: .3 }); W.shake = .12; }
    yield* tell(o.v[1], { fs: 34, near: 1, gap: 0 }); yield* holdOn({ b: o.b, w: o.w, why: o.why, dur: o.taiko ? 4.4 : 3.6, q: o.b ? [o.v[1]] : null }); T().wig = 0; M.prop(G.who); hushAll(); W.drum.visible = false; yield* standUp();
  },
  *must(o) { o = o || pickK(K.must, 'must'); if (!o) return yield* IN.look(); yield* near(1.3); yield* tell(o.v, { fs: 27, near: 1 }); if (o.fx === 'peel') { W.pullT = .2; A.play('futon2', { vol: 1 }); sfx('バサッ', 44, 0, { y: .2 }); } if (o.fx === 'tilt') { W.tiltT = side * .34; A.play('tenjo', { vol: .6 }); sfx('グググ…', 34, side * .5, { y: .2, life: 1.4 }); } if (o.fx) G.peep = 1; yield* act(o); G.peep = 0; if (o.fx === 'peel') { W.pullT = 1; A.play('futon1', { vol: .8 }); } W.tiltT = 0; yield .6; yield* standUp(); },
  // にせの朝：時計を見れば、まだ夜
  *asa() { const o = K.asa; if (!o.t.includes(G.who)) return yield* IN.tempt(); G.tlamp = 1; G.glow = 1; A.play('switch', { vol: .9 }); sfx('カチッ', 28, 0, { y: .1 }); ring('morning', { vol: .7 }); sfx('チュン チュン', 26, -.6, { y: -.3, life: 1.8 }); yield 1.3; yield* tell(o.v[0], { fs: 28 }); yield* lure(o.b, o.why, rand(2.4, 3.4)); hushAll(); G.tlamp = 0; G.glow = .1; A.play('switch', { vol: .8 }); yield .3; yield* tell(o.v[1]); },
  // 子守唄：連打で眠気をこらえる
  *komori() { const o = K.komori; if (!o.t.includes(G.who)) return yield* IN.hold(); yield* near(1.5); yield* tell(o.v[0], { fs: 26, near: 1 }); ring('komori', { vol: .75 }); sfx('♪〜', 32, 0, { y: -.2, life: 1.8 }); yield .5; yield* holdOn({ b: '寝るな！', w: ['すぅ…', 'うと…', 'むにゃ', 'ねむ…'], sleep: 1, dur: 5, each: (e, dt) => { if (chance(dt * .8)) sfx(pick(['♪', '♪〜']), 24, rand(-.8, .8), { y: rand(-.6, .1), life: 1.4 }); } }); hushAll(); yield* tell(o.v[1], { near: 1 }); yield* standUp(); },
  /* ---- ここから「明けない夜」だけ ---- */
  *mikoshi() {
    const o = K.mikoshi; if (!o.t.includes(G.who)) return yield* IN.hold(); const b = pick(['kasuga', 'hosokawa', 'iwata', 'kito'].filter(w => w !== G.who)), a = G.who; yield* near(1.2); yield* tell(o.v[0], { fs: 28, near: 1 }); T().lean = 0; W.underOn = 0; M.place(a, -.33, -.80, .30, { y: -.42 }); M.place(b, .33, -.80, -.30, { y: -.42 }); M.teacher(a).arm2 = M.teacher(b).arm2 = -1.3; W.torchAt.set(.2, .5, .2);
    W.liftT = .30; W.bob = 1; G.peep = 1; W.underOn = 1.8; A.play('futon2', { vol: 1 }); sfx('フワッ', 40, 0, { y: .3 }); yield .5; yield* holdOn({ b: o.b, w: o.w, why: o.why, dur: 5.2, k: .95, q: [o.v[1], o.v[1]], each: (e, dt) => { if (chance(dt * 1.6)) sfx(pick(['わっしょい！', 'そいや！', 'わっしょい！']), 30, rand(-.8, .8), { y: rand(-.7, .2) }); } });
    W.liftT = 0; W.bob = 0; G.peep = 0; W.underOn = 0; yield .35; W.shake = .35; A.play('futon2', { vol: 1 }); sfx('ドサッ', 46, 0, { y: .3 }); yield .5; M.teacher(b).g.visible = false; M.teacher(a).arm2 = M.teacher(b).arm2 = undefined; M.place(a, .22, -2.9, 0); G.watch = 1; yield* tell(o.v[2]);
  },
  *soine() {
    const o = K.soine; if (!o.t.includes(G.who)) return yield* IN.near(); yield* near(1.5); yield* tell(o.v[0], { fs: 27, near: 1 }); const t = T(); W.underOn = .5; W.torchOn = .25; W.torchAt.set(-.6, .1, -.8); A.play('futon1', { vol: .9 }); sfx('ゴロン', 36, .1, { y: .3 }); t.lean = 0; t.lie = 1; t.x = 1.55; t.y = .40; t.z = -.16; G.whyX = o.why; G.watch = 1; yield .9;
    const n = 2 + (Math.random() * 2 | 0); for (let i = 0; i < n; i++) { A.play('ibiki', { vol: .9 }); sfx(pick(['ぐおぉ…', 'ぐごぉ…', 'ふがっ']), 30, .1, { y: .3, life: 1.8 }); G.glow = .1; yield rand(2.9, 3.4); } if (chance(.5)) yield rand(.8, 1.8); yield* tell(o.v[1], { fs: 30, near: 1 }); G.whyX = null; t.lie = 0; t.x = .02; t.z = -.60; t.y = -.40; W.torchOn = 1; G.score += 150; pop('添い寝をやりすごした +150', 'safe'); yield* standUp();
  },
};
// 2つの動きを同時に進める（b は途中で終わってもよい）
function* both(a, b) { let wa = 0, wb = 0, da = false, db = !b; while (!da) { const dt = yield 0; wa -= dt; wb -= dt; if (wa <= 0) { const r = a.next(dt); da = r.done; wa = r.value > 0 ? r.value : 0; } if (!db && wb <= 0) { const r = b.next(dt); db = r.done; wb = r.value > 0 ? r.value : 0; } } }
let hintT = 0; function hint(t, sec) { const h = $('hint'); h.textContent = t; h.hidden = false; clearTimeout(hintT); hintT = setTimeout(() => { h.hidden = true; }, sec * 1000); }
function endTempt() { G.tl = null; $('btempt').hidden = true; $('asleep').classList.remove('tempt'); }
function endLaugh() { G.laughOn = 0; G.laugh = 0; G.holdT = null; $('bhold').hidden = true; $('asleep').classList.remove('hold'); }
function endMust() { G.must = null; $('bmust').hidden = true; $('asleep').classList.remove('must'); }
function* goodbye(fake) { const l = fake && K.fakeLeave[G.who] && chance(.6) ? pickF(K.fakeLeave[G.who], 'fl' + G.who) : pickF(D().leave, 'lv' + G.who); W.torchAt.set(.3, .1, -2.2); yield* tell(l); }
function* away(full = true) { const s = side; setIn(false); G.watch = 0; G.glow = 0; yield* hall(.2, .2 + s * (full ? 5.4 : 1.9), full ? 3.6 : 1.5, { away: 1 }); W.sil = null; }
// 本当に帰る：となりの部屋の扉が開く音がしたら、もう安全
function* reallyGone(walk = true) {
  if (walk) yield* away(true); else { setIn(false); G.watch = 0; yield 1.1; } yield* vend(0); if (chance(.45)) { A.play('knock1', { vol: .35, bus: 'hall', pan: side * .8, lp: 700 }); sfx('コンコン', 18, side * .8, { life: .9 }); yield .7; }
  A.play('door_next', { vol: 1, bus: 'hall', pan: side * .85 }); sfx('ガラッ（となり）', 21, side * .62, { life: 1.4 }); G.visitDone = 1; yield .55; if (chance(.4)) { const l = pick(K.next); voiceOut(l, { who: null, vol: .55, bus: 'hall', pan: side * .8, lp: 520 }); if (G.eye !== 'open') say(l[1], 17, G.vo, 'となりの部屋から'); yield* vend(.2); } else yield .7;
  if (G.eye !== 'open' && chance(.72)) { const b = pick(IDS); const t = pick([`${D().call}、行ったぞ`, `……${D().call}、もういないよな？`, `${D().call}、となりに行った`]); say(t, 20, 2.2, 'だれかの声'); for (let i = 0; i < 6; i++) { A.whisper(b, .5); yield .07; } }
}
const OUT = {
  *real() { yield* goodbye(); yield* shut(true); yield* reallyGone(); },
  *reopen() { yield* goodbye(chance(.4)); yield* shut(false); G.watch = 0; setIn(false); W.sil = { x: .22, far: .05, a: 1 }; yield rand(.45, 1.25); yield* open({ slam: true }); yield* sweep(rand(.9, 1.6)); yield* OUT.real(); },
  *back() { yield* goodbye(true); yield* shut(true); yield* away(false); yield rand(.8, 2.0); G.foot = 1; yield* hall(.2 + side * 1.9, .2, .85, { gap: .20 }); yield* open({ slam: true }); yield* sweep(rand(.9, 1.7)); yield* OUT.real(); },
  *stay() { yield* goodbye(true); yield* shut(true); G.whyX = '帰ったと思った先生が、まだ部屋にいた'; W.torchOn = 0; G.glow = 0; T().x = -.62; T().z = -2.55; T().yaw = .2; W.hallOn = 1; yield rand(1.2, 2.0); A.play('breath', { vol: .5, pan: -.2 }); sfx('フゥ…', 19, -.2, { y: .3, life: 1.2 }); yield rand(1.3, 2.4); W.torchOn = 1; W.torchAt.set(0, .45, .6); G.glow = .8; yield* tell(pickF(K.stay, 'stay'), { fs: 26 }); yield .4; G.whyX = null; yield* exitDoor(); yield* reallyGone(); },
  *mimic() { yield* goodbye(true); yield* shut(true); setIn(false); G.watch = 0; W.sil = { x: .30, far: .06, a: 1 }; yield .35; step(null, .55, side * .3); yield .75; const l = pickF(K.mimic, 'mimic'); G.trap = '先生の声まねにだまされた'; const d = voiceOut(l, { who: null, vol: .8, bus: 'hall', pan: .1 }); say(l[1], 20, d + 1, 'だれかの声'); yield* vend(rand(1.2, 2.4)); G.trap = null; if (G.eye !== 'open') { say('……ちっ', 20, 1.2); G.score += 200; pop('声まねを見やぶった +200', 'safe'); } yield .5; yield* reallyGone(); },
  // となりの扉の音を、口で言う
  *kuchi() { yield* goodbye(true); yield* shut(true); setIn(false); G.watch = 0; yield* hall(.2, .2 + side * 1.4, 1.2, { away: 1 }); W.sil = null; yield rand(.6, 1.2); G.trap = '口で言った「ガラッ」に、だまされた'; const l = K.kuchi[0], d = voiceOut(l, { vol: .95, bus: 'hall', pan: side * .4 }); say(l[1], 24, d + 1.2, 'となりの部屋から？'); yield* vend(rand(1.6, 2.8)); const ok = G.eye !== 'open'; G.trap = null; if (ok) { yield* tell(K.kuchi[1], { inside: false, fs: 20 }); G.score += 200; pop('口まねを見やぶった +200', 'safe'); } yield .3; yield* reallyGone(); },
};
/* ---------- 来かた ---------- */
const ARR = {
  // すきまから、だまって見ている
  *peek(x0) { yield* hall(x0, .2, G.N.walk * rand(.9, 1.1), {}); yield rand(.5, .9); W.doorSp = 2.4; W.doorT = .22; A.play('door_close_soft', { vol: .28 }); sfx('スゥ…', 22, .1, { life: 1.4 }); setIn(true); const t = T(); t.x = .52; t.z = -3.38; t.tilt = -.2; W.torchAt.set(.1, .2, -1.2); G.foot = 0; yield .35; G.watch = 1; checkEdge(); yield* sweep(rand(2.6, 4.4)); t.tilt = 0; if (chance(.45)) { W.doorSp = 30; W.doorT = 1; A.play('door_slam', { vol: 1 }); sfx('バァン！', 52, .05); W.shake = .3; t.x = .22; t.z = -2.95; yield .3; return true; } W.doorSp = 9; W.doorT = 0; A.play('door_close', { vol: .7 }); sfx('…カチャ', 26, .05, { life: 1.1 }); yield .4; yield* reallyGone(); return false; },
  // 窓から
  *mado() { const o = K.mado; if (!o.t.includes(G.who)) G.who = pick(o.t); G.foot = 1; A.play('mado', { vol: 1, pan: -.85 }); sfx('ガタガタッ', 32, -.75, { life: 1.3 }); yield .85; W.winT = 1; sfx('スーッ', 26, -.75, { life: 1.1 }); yield lerp(1.7, 1.0, clamp(hours() / 16)); setIn(true); const t = M.place(G.who, -1.80, -1.55, 1.2, { y: -.75 }); let e = 0; G.watch = 1; G.foot = 0; checkEdge(); while (e < .5) { e += yield 0; t.y = lerp(-.75, 0, M.ease(clamp(e / .5))); } A.play('step_heavy1', { vol: .9, pan: -.6 }); sfx('ドスッ', 38, -.6); yield* tell(o.v[0], { fs: 26 }); W.winT = 0; yield* walkIn([.02, -.60, -.40], 1.7); yield* lookNear(rand(1.4, 2.2)); yield* tell(o.v[1], { near: 1 }); yield* standUp(); G.tough = true; return true; },
  // 天井から、さかさまに
  *tenjo() {
    const o = K.tenjo; if (!o.t.includes(G.who)) G.who = pick(o.t); G.foot = 1; A.play('tenjo', { vol: 1 }); sfx('ミシッ…', 28, 0, { y: -1.1, life: 1.2 }); yield 1.0; sfx('ガコッ', 40, 0, { y: -1.0 }); W.shake = .1; yield lerp(1.5, .9, clamp(hours() / 16)); setIn(true); const t = M.place(G.who, .03, -.40, 0, { y: 4.1 }); t.flip = 1; W.torchAt.set(0, .5, .7); G.foot = 0; G.watch = 2; checkEdge(); let e = 0; while (e < .8) { e += yield 0; t.y = lerp(4.1, 2.28, M.ease(clamp(e / .8))); }
    W.underOn = 1.2; G.glow = .9; G.face = true; yield* tell(o.v[0], { fs: 30, near: 1 }); e = 0; const n = rand(1.8, 3); while (e < n) { e += yield 0; t.tilt = Math.sin(e * 1.4) * .16; t.y = 2.28 + Math.sin(e * 1.1) * .03; } t.tilt = 0; yield* tell(o.v[1], { near: 1 }); G.face = false; W.underOn = 0; e = 0; while (e < .7) { e += yield 0; t.y = lerp(2.28, 4.1, M.ease(clamp(e / .7))); } G.watch = 1; A.play('tenjo', { vol: .8 }); sfx('ガコッ', 34, 0, { y: -1.0 }); yield .9; setIn(false); G.tough = true; yield* reallyGone(false); return false;
  },
  // 2人で来て、1人だけ帰る
  *futari(x0) {
    const o = K.futari, a = o.t.includes(G.who) ? G.who : pick(o.t), b = pick(o.t.filter(w => w !== a)); G.who = a; yield* hall(x0, .2, G.N.walk * 1.15, { duo: TT[b].step }); A.play('knock2', { vol: .9, bus: 'hall' }); sfx('コンコン', 34, 0, { life: .9 }); yield .6; yield* open(); M.place(b, -.62, -2.72, .15); yield* tell(o.v[0]); yield* sweep(rand(1, 1.8)); if (chance(.7)) { yield* IN[chance(.5) ? 'tempt' : 'look'](); G.watch = 1; }
    G.who = a; W.torchAt.set(.3, .1, -2.2); yield* tell(o.v[1]); yield* shut(true); T().g.visible = false; W.torchOn = 0; G.glow = 0; G.watch = 1; G.whyX = 'もう一人、先生が残っていた'; yield* hall(.2, .2 + side * 5.4, 3.6, { away: 1 }); W.sil = null; A.play('door_next', { vol: 1, bus: 'hall', pan: side * .85 }); sfx('ガラッ（となり）', 21, side * .62, { life: 1.4 }); yield rand(2.2, 3.8);
    G.who = b; W.torchBy = b; W.torchOn = 1; W.torchAt.set(0, .45, .6); G.glow = .8; yield* tell(o.v[2], { fs: 26 }); G.whyX = null; G.score += 200; pop('足音は一人ぶんだった +200', 'safe'); G.tough = true; yield* exitDoor(); yield* reallyGone(); return false;
  },
};
function* visit() {
  const E = G.end, h = E ? hours() : 0; if (E) { G.N = level(h); if (G.min >= 1800 && !G.dawned) { G.dawned = 1; yield* falseDawn(); return; } }
  const N = G.N, prog = E ? clamp(h / 14, 0, 1.5) : (G.min - 1320) / 480; G.vn++; side = chance(.5) ? 1 : -1; const again = G.forget; G.forget = 0; if (!again) G.who = pick(N.who.filter(w => w !== G.prev || N.who.length < 3)); G.visitDone = 0; G.edge = 0; G.crk = 0; G.whyX = null; G.tough = false; const first = G.vn === 1;
  if (first && (G.n === 1 || E)) G.who = 'iwata'; G.prev = G.who; const x0 = .2 - side * 5.4;
  if (again) { yield* hall(x0, .2, 1.9, { gap: .17, kind: 'heavy' }); yield* open({ slam: true }); yield* tell(K.wasure[0], { fs: 28 }); if (chance(.5)) { yield* IN.near(); G.watch = 1; } else yield* sweep(rand(.6, 1.2)); G.tough = true; yield* OUT.real(); yield* finish(); return; }
  if (!E && !first && G.n >= 2 && heard('mokeko').length >= 10 && !G.mokeDone && prog > .3 && chance(.55)) { G.mokeDone = 1; G.who = 'kubodera'; yield* moke(); yield* finish(); return; }
  if (E && h >= (G.kaigi ?? 8.6)) { G.kaigi = h + 8; yield* kaigi(); yield* finish(); return; }
  if (G.vn > 2 && chance(N.sp.next)) { yield* neighbor(); return; }
  if ((E ? h > 3 : G.n >= 2 && prog > .35) && G.vn > 3 && !G.fifthDone && G.eye === 'open' && chance(N.sp.fifth * 2)) { G.fifthDone = 1; yield* fifth(); return; }
  let arr = first ? 'walk' : wpick(N.arr); if (arr === G.lastArr && arr !== 'walk') arr = wpick(N.arr); if (arr === 'closet' && ((G.closetDone && G.vn - G.closetDone < 9) || !E && G.closetDone || G.vn < 4 || G.eye !== 'open')) arr = 'dash'; if (G.who === 'kito' && arr === 'walk' && chance(.45) && !E) arr = 'sneak'; if (G.who === 'okawara' && arr === 'dash') arr = 'walk'; G.lastArr = arr;
  if (arr === 'closet') { G.closetDone = G.vn; yield* closet(); yield* finish(); return; }
  if (ARR[arr]) { const stayIn = yield* ARR[arr](x0); if (!stayIn) { yield* finish(); return; } }
  if (G.who === 'hosokawa' && (arr === 'walk' || arr === 'dash')) { A.play('cough', { vol: .5, bus: 'hall', pan: PANW(x0) }); sfx('ゴホン', 20, PANW(x0) * .7, { life: 1 }); yield 1.1; }
  if (arr === 'walk') { let d = N.walk * rand(.9, 1.12) * (first && (G.n === 1 || E) ? 1.5 : 1); if (G.tut && first) { $('hint').textContent = '足音だ！　電気 → 布団 → 目'; $('hint').hidden = false; } yield* hall(x0, .2, d, {}); if (G.tut && first) { let e = 0; while (!hidden() && e < 14) { W.sil = { x: .2, far: .03, a: 1, w: 1.12 }; e += yield 0; } $('hint').hidden = true; } if (G.loud > .3) sfx('！', 46, 0); else { A.play(chance(.5) ? 'knock1' : 'knock2', { vol: .9, bus: 'hall' }); sfx('コンコン', 34, 0, { life: .9 }); yield rand(.55, .95); } yield* open(); }
  if (arr === 'dash') { A.play('step_heavy1', { vol: .2, bus: 'hall', pan: PANW(x0) }); yield* hall(x0, .2, lerp(2.7, 1.9, prog) * (G.n === 3 ? .92 : 1.05), { gap: .17, kind: 'heavy' }); if (chance(.4)) { A.play('knockbig', { vol: 1, bus: 'hall' }); sfx('ドンドンドン！', 40, 0); yield .35; } yield* open({ slam: true }); }
  if (arr === 'sneak') { if (G.who === 'kito') { A.play('hum', { vol: .22, bus: 'hall', pan: PANW(x0 * .6) }); sfx('♪〜', 21, PANW(x0) * .6, { life: 1.6 }); yield 1.1; } yield* hall(x0 * .6, .2, 3.9, { mute: 1 }); yield .35; yield* open(); }
  if (arr !== 'mado' && (!first && chance(.8) || G.n === 1 || first)) yield* tell(pickF(D().open, 'op' + G.who));
  const kinds = [], pool = Object.assign({}, N.inn); if (G.vn < 3 && (E || G.n === 1)) for (const k in pool) if (k !== 'look' && k !== 'near') pool[k] = 0; if (first) pool.near = 0; if (G.lastIn && pool[G.lastIn] && G.lastIn !== 'look') pool[G.lastIn] *= E ? .5 : .25;
  let n = E ? 1 + Math.floor(N.multi + Math.random() * .99) : 1 + (chance(N.multi) ? 1 : 0) + (G.n === 3 && chance(.25) ? 1 : 0); if (arr === 'mado') n = Math.max(0, n - 1); while (n-- > 0) { const k = wpick(pool); pool[k] *= E && 'tempt hold must'.includes(k) ? .45 : 0; kinds.push(k); if (!Object.values(pool).some(v => v > 0)) break; }
  for (const k of kinds) { G.lastIn = k; yield* IN[k](); G.watch = 1; }
  let ok = Object.assign({}, N.out); if (first) ok = { real: 1 }; if (G.who === 'kasuga') ok.reopen = (ok.reopen || 0) * 2; if (G.lastOut && G.lastOut !== 'real') ok[G.lastOut] *= .3; const o = G.lastOut = wpick(ok); G.tough = G.tough || o !== 'real'; yield* OUT[o](); yield* finish(); if (chance(N.wasure)) { G.forget = 1; G.soon = rand(2.2, 3.8); }
}
function* finish() { G.watch = 0; G.glow = 0; G.whyX = null; setIn(false); W.sil = null; const p = (G.end ? 100 + Math.round(hours()) * 20 : 100 * G.n) + (G.tough ? 100 : 0); G.score += p; G.safe++; if (G.eye !== 'open') { let e = 0; while (G.eye !== 'open' && e < 5) e += yield 0; } pop(G.edge ? `ギリギリセーフ！ +${p + 200}` : `セーフ +${p}`, 'safe'); A.play('safe', { vol: .5 }); }
function* neighbor() { const x0 = .2 - side * 5.4; yield* hall(x0, x0 * .42, 2.6, {}); W.sil = null; G.foot = 0; A.play('door_next', { vol: 1.2, bus: 'hall', pan: -side * .8 }); sfx('ガラッ（となり）', 24, -side * .6, { life: 1.2 }); yield .5; const l = pickF(K.next, 'next'); voiceOut(l, { who: null, vol: .8, bus: 'hall', pan: -side * .7, lp: 620 }); say(l[1], 20, G.vo + .5, 'となりの部屋から'); if (G.eye === 'open') for (const k of IDS) face(k, 'wide', 1); yield* vend(.3); yield* hall(x0 * .42, x0, 2.4, { away: 1 }); if (G.eye === 'open') pop('となりの部屋だった……'); }
function* closet() { G.who = G.who === 'okawara' ? 'okawara' : 'kito'; A.play('closet', { vol: .55, pan: .5 }); W.closetSp = 1.6; W.closetT = .22; W.cloE = 1; if (G.eye === 'open') { const p = M.project(1.0, 1.3, -3); word('スッ…', clamp(p[0], 60, FW - 60), p[1], 24, { life: 1.4 }); } yield 3.4; W.closetSp = 16; W.closetT = .92; A.play('door_slam', { vol: 1, pan: .4 }); sfx('バァン！', 54, .5); W.shake = .3; W.cloE = 0; const t = T(); setIn(true); t.x = 1.02; t.z = -2.9; G.watch = 1; G.foot = 0; checkEdge(); yield* tell(K.closet[0], { fs: 26 }); yield* walkIn([.02, -.60, -.40], 1.8); yield* lookNear(2.0); yield* tell(K.closetMiss[0], { near: 1 }); W.closetT = 0; W.closetSp = 6; yield* standUp(); G.tough = true; yield* exitDoor(); yield* reallyGone(); }
function* fifth() { // 5人目
  G.who = 'hosokawa'; let e = 0; W.fifth.visible = true; W.fifth.position.y = 0; while (e < 7 && !(G.beat === 'ochi')) e += yield 0; if (G.eye !== 'open') { W.fifth.visible = false; return; } yield 1.0; const l = pick(K.fifth); hush(); G.rise = 2.2; bubble({ name: '？？？', furi: l[1], cls: 'odd' }); voiceOut(l, { who: null, vol: .8, pan: .45 }); A.play('ringing', { vol: .8 }); for (const k of IDS) { face(k, 'wide', 1); M.BOYS[k].f.look = [.4, 0]; M.BOYS[k].turn = .3; } G.foot = 1; e = 0; const lim = [0, 4, 4.4, 3.7, 3.7][G.n]; while (e < lim) e += yield 0; bubble(null); W.fifth.visible = false; const t = T(); setIn(true); t.x = 1.0; t.z = -1.95; W.torchAt.set(0, .5, .5); G.watch = 1; G.foot = 0; G.whyX = '5人目が先生だと気づかなかった'; sfx('ガバッ', 50, .5); A.play('futon2', { vol: 1 }); W.shake = .25; checkEdge(); yield* walkIn([.02, -.60, -.40], 1.3); yield* lookNear(1.8); yield* tell(K.fifthMiss[0], { near: 1 }); G.whyX = null; yield* standUp(); G.tough = true; yield* exitDoor(); yield* reallyGone(); yield* finish(); }
function* moke() { const x0 = .2 - side * 5.4; yield* hall(x0, .2, 4.6, {}); A.play('knock1', { vol: .8, bus: 'hall' }); sfx('コンコン', 32, 0); yield .8; yield* open(); yield* tell(D().open[0], { fs: 25 }); yield* IN.hold(K.hold.find(o => o.v[0] && o.v[0][0] === 'gg_moke')); G.watch = 1; yield* tell(D().leave[0]); G.tough = true; yield* shut(true); yield* reallyGone(); }
// 部屋で職員会議（「明けない夜」だけ。先生が全員来る）
function* kaigi() {
  const o = K.kaigi, V = o.v; G.who = 'hosokawa'; const x0 = .2 - side * 5.4; yield* hall(x0, .2, 3.6, { duo: 'heavy', gap: .24 }); yield .3; yield* open({ slam: true }); M.place('hosokawa', -.12, -2.30, 0); M.place('iwata', -.86, -2.45, .35); M.place('kasuga', .72, -2.55, -.25); M.place('kito', -1.45, -1.95, .7); M.place('okawara', 1.42, -2.0, -.7); M.place('kubodera', .30, -2.88, 0); W.torchAt.set(0, .3, -1.2); sfx('ゾロゾロ…', 32, 0, { life: 1.6 }); yield .8;
  for (let i = 0; i < 3; i++) { G.who = W.torchBy = V[i][0]; yield* tell(V[i][1], { fs: 26 }); yield .25; } yield* holdOn({ b: o.b, w: o.w, why: o.why, q: V.slice(3, 6), dur: 4, k: .74 }); G.who = W.torchBy = 'hosokawa'; yield .4; yield* tell(V[6][1], { fs: 26 }); G.score += 500; pop('職員会議をやりすごした +500', 'new'); W.doorSp = 14; W.doorT = 1; A.play('door_open', { vol: .75 }); sfx('ガラッ', 30, .05); for (const w of ['kasuga', 'kubodera', 'iwata', 'okawara', 'kito']) { yield .28; M.teacher(w).g.visible = false; step(TT[w].step, 0, .1, true); } yield .3; G.tough = true; yield* shut(true); yield* reallyGone();
}
// 朝6時。……にならない
function* falseDawn() { let e = 0; const n = ring('morning', { vol: .8 }); say('朝 6:00……', 38, 3); while (e < 2.6) { e += yield 0; W.dawn = clamp(e / 2.6) * .85; } if (G.eye === 'open') for (const k of IDS) face(k, 'smile', 3); yield .5; hushAll(); A.play('ringing', { vol: .8 }); A.play('switch', { vol: .8 }); e = 0; while (e < .35) { e += yield 0; W.dawn = .85 * (1 - clamp(e / .35)); } W.dawn = 0; if (G.eye === 'open') for (const k of IDS) face(k, 'wide', 1); say('……に、ならない', 32, 2.6); yield 1.8; pop('朝が来なかった +500', 'new'); G.score += 500; G.soon = 3; }

/* ---------- 1こまごとの進行 ---------- */
function runVisit(dt) { if (!G.visit) return; if (G.wait > 0) { G.wait -= dt; if (G.wait > 0) return; dt = Math.max(0, -G.wait); G.wait = 0; } const r = G.visit.next(dt); if (!G || G.phase !== 'play') return; if (r.done) { G.visit = null; G.foot = 0; G.trap = null; const [a, b] = [].concat(G.N.gap, 0), p = (G.min - 1320) / 480; G.next = G.soon || (G.end ? level(hours()).gap : lerp(a, b, p)) * rand(.72, 1.28); G.soon = 0; } else if (r.value > 0) G.wait = r.value; }
let hb = 0;
function play(dt) {
  G.t += dt; if (G.end) { const h = G.min / 60 | 0; G.min += dt * 60 / HOUR; const q = G.min / 60 | 0; if (q > h && q !== 30) pop(`夜${q}時`, 'hr'); } else { const rate = 480 / G.N.len; if (G.min < 1799 || !G.visit) G.min = Math.min(1800, G.min + dt * rate); if (G.min >= 1800 && !G.visit) { morning(); return; } }
  talkTick(dt); if (G.phase !== 'play') return;
  if (!G.visit) { G.next -= dt * (1 + G.loud * .35); if (G.next <= 0 && (G.end || G.min < 1770)) { G.visit = visit(); G.wait = 0; } } else runVisit(dt); if (G.phase !== 'play') return;
  G.eye = G.eye === 'open' ? 'open' : input.squint && !G.laughOn && !G.tl && !G.must ? 'squint' : 'closed';
  if (G.watch > 0) { if (!hidden()) { G.grace += dt; if (G.grace > .10) { const talking = input.talk && G.lamp; caught(G.whyX ? G.whyX : talking ? '先生の目の前で、しゃべっていた' : G.lamp ? '電気がついていた' : !G.futon ? '布団をかけていなかった' : '目が開いていた'); return; } } else G.grace = 0;
    if (G.eye === 'squint') { const r = (G.watch === 2 ? .85 : G.face ? .75 : .20) * G.N.squint; const b = G.sus; G.sus += dt * r; if (b < .5 && G.sus >= .5 && G.vo <= 0) speak(D().huh, { fs: 26 }); if (G.sus >= 1) { caught('薄目がバレた'); return; } } else G.sus = Math.max(0, G.sus - dt * .22); hb -= dt; if (hb <= 0) { hb = G.watch === 2 ? .62 : .85; A.play('heart', { vol: G.watch === 2 ? .8 : .45 }); } } else { G.sus = Math.max(0, G.sus - dt * .4); G.grace = 0; }
  // 寝落ち
  const calm = G.eye !== 'open' && (!G.visit || G.visitDone); if (calm) { const b = G.drowsy; G.drowsy += dt / 10; if (b < .45 && G.drowsy >= .45) { A.play('sleep', { vol: .7 }); say('……眠くなってきた', 22, 2); } if (b < .78 && G.drowsy >= .78) { A.play('sleep', { vol: .9 }); say('起きないと、本当に寝る……', 24, 2); } if (G.drowsy >= 1) { asleep(); return; } } else G.drowsy = Math.max(0, G.drowsy - dt * .5);
  W.min = G.min; W.lampOn = G.lamp || G.tlamp ? 1 : 0; hud();
}
function frame(dt) {
  if (G && G.vo > 0) G.vo -= dt;
  if (G) { if (G.phase === 'play') play(dt); else if (G.seq) { if (G.sw > 0) G.sw -= dt; else { const r = G.seq.next(dt); if (r.done) G.seq = null; else if (r.value > 0) G.sw = r.value; } } }
  else titleTick(dt);
  const cs = G && G.phase === 'caught' && W.mode === 'room' && G.track; W.track = !!(cs || G && G.phase === 'play' && G.eye === 'squint'); W.trackBy = G && G.who; W.trackOff = cs ? .10 : .13; const eo = !G || G.eye === 'open' || G.phase !== 'play' && G.phase !== 'sleep'; lidT = G && G.phase === 'sleep' ? 0 : eo ? 1 : G.eye === 'squint' ? .135 : G.peep ? .20 + .07 * Math.sin(W.t * 5.8) : 0; const bl = G && G.phase === 'play' && G.eye === 'squint' ? 'blur(1.6px)' : ''; if ($('gl').style.filter !== bl) $('gl').style.filter = bl;
  A.ears(W.door, G ? G.loud : 0, G && G.eye !== 'open' && G.phase === 'play');
}

/* ---------- 見つかった ---------- */
function clearVisit() { endTempt(); endLaugh(); endMust(); hushAll(); G.peep = 0; G.trap = null; G.whyX = null; G.visit = null; M.calm(); W.dawn = 0; for (const k of M.TK) M.prop(k); G.tlamp = 0; G.wait = 0; $('hint').hidden = true; bubble(null); $('say').textContent = ''; }
function caught(why, mode) { if (G.phase !== 'play') return; const eyes = G.eye; clearVisit(); G.phase = 'caught'; G.why = why; G.loud = 0; $('pad').hidden = true; $('hud').hidden = true; input.talk = input.squint = false; unpress(); G.seq = caughtSeq(eyes, mode); G.sw = 0; words.length = 0; W.lookT = [0, 0]; }
function* caughtSeq(eyes, mode) {
  const t = T(), d = D(); W.sil = null; W.fifth.visible = false; A.quiet(); A.cut(); G.vo = 0; t.flip = 0; t.lie = 0; t.wig = 0; for (const k of M.TK) { const o = M.teacher(k); if (k !== G.who && o.z > -1.6) o.g.visible = false; }
  if (mode === 'burst') { W.doorSp = 30; W.doorT = 1; A.play('door_slam', { vol: 1 }); word('バァン！', FW * .5, FH * .3, 64, { life: .5 }); setIn(true); W.shake = .4; yield .45; }
  if (!t.g.visible) setIn(true); W.lampOn = G.lamp ? 1 : 0; for (const k of IDS) { face(k, G.lamp ? 'wide' : 'tight', G.lamp ? 1 : 5); M.BOYS[k].f.look = [0, -.1]; M.BOYS[k].turn = 0; }
  G.track = !(G.lamp || eyes === 'open'); if (!G.track) { // 起きているところを見られた：無言で近づいてくる
    A.play('ringing', { vol: 1 }); t.yaw = 0; t.look = [0, .05]; yield .75; const x0 = t.x, z0 = t.z; let e = 0, st = 0; const dur = .62; while (e < dur) { const dt = yield 0; e += dt; st += dt; const k = (e / dur) ** 1.6; t.x = lerp(x0, 0, k); t.z = lerp(z0, -.45, k); t.y = lerp(0, W.pullT ? -.40 : -.18, k); t.walk = 1; t.step += dt * 7; if (st > .12) { st = 0; G.track = 1; A.play('step_heavy' + (1 + (Math.random() * 4 | 0)), { vol: 1 }); W.shake = .15; } } t.walk = 0;
  } else { A.play('ringing', { vol: 1 }); t.x = 0; t.z = -.52; t.y = -.40; t.yaw = 0; t.lean = .98; t.up.rotation.x = .98; }
  t.lean = W.pullT ? .98 : .72; W.torchBy = G.who; W.torchOn = .5; W.torchAt.set(0, .5, .6); W.underOn = 2.6; t.look = [0, .10]; t.tilt = 0; yield .45; speak(d.pre, { fs: 30, inside: true }); A.play('heart', { vol: 1 }); yield .7; A.play('heart', { vol: 1 }); yield .4; yield* vend(.15); $('say').textContent = '';
  // 激怒
  M.startRage(G.who); A.play('boom', { vol: 1 }); voiceOut(d.rage, { vol: 1.15, at: .04 }); doFlash('255,255,255', .9, 7); const r = $('ragetext'); r.textContent = d.rage[1]; { const n = Math.max(...d.rage[1].split('\n').map(x => x.length)); r.style.fontSize = Math.min(FW * .155, FW * .90 / n, FH * .115) + 'px'; } r.hidden = false; r.classList.add('go'); if (navigator.vibrate) try { navigator.vibrate([60, 30, 400]); } catch (e) { } yield .7; (G.pics = {}).rage = M.snap(); yield 2.05; yield* vend(.05); r.hidden = true; r.classList.remove('go'); doFlash('0,0,0', 1, 1.6);
  // 廊下で正座
  M.startSeiza(G.who); W.lampOn = 1; W.min = G.min; $('hud').hidden = true; A.night(true, .12); yield .7; say('── 廊下で正座 ──', 27, 3.2); A.play('numb', { vol: .5 }); yield 1.9; const q = pick([['森', 'おまえの声がでかいんだよ……'], ['今井', '班長の俺の立場が……'], ['藤井', '……ぐぅ'], ['森', '足、もう感覚ない……'], ['今井', 'だから寝ようって言ったのに'], ['藤井', 'で、さっきの話の続きは？']]); bubble({ name: q[0], furi: q[1], cls: 'whis' }); for (let i = 0; i < 8; i++) { A.whisper(q[0] === '森' ? 'mori' : 'imai', .5); yield .07; } A.play('numb', { vol: .4 }); yield 1.9; bubble(null); if (G.pics) G.pics.seiza = M.snap(); G.skip = 1; speak(pick(K.seiza), { inside: true, fs: 24 }); yield* vend(.35); result('seiza');
}
function asleep() { clearVisit(); G.phase = 'sleep'; A.cut(); $('pad').hidden = true; $('hud').hidden = true; A.play('sleep', { vol: 1 }); G.seq = (function* () { say('すぅ……', 30, 2); yield 2.2; say('……気づいたら、朝だった', 24, 2.4); yield 1.2; A.play('morning', { vol: .8 }); yield 1.4; result('sleep'); })(); G.sw = 0; }
function morning() { clearVisit(); G.phase = 'morning'; $('pad').hidden = true; $('hud').hidden = true; G.eye = 'open'; G.min = W.min = 1800; W.pullT = 0; G.score += 1000 * G.n; for (const k of IDS) { M.BOYS[k].upT = 1; face(k, 'sleepy', 4); } W.lampOn = 0; G.seq = (function* () { let e = 0; A.play('morning', { vol: .9 }); while (e < 1.6) { e += yield 0; W.dawn = clamp(e / 1.6); } A.play('morning', { vol: .7, at: 1.2 }); say('朝 6:00', 40, 2.4); yield 1.3; G.who = 'iwata'; setIn(true); W.torchOn = 0; W.doorSp = 26; W.doorT = 1; A.play('door_slam', { vol: .8 }); T().arm2 = -1.9; speak(K.morning[0], { inside: true, fs: 34 }); for (const k of IDS) M.BOYS[k].f.look = [0, .2]; yield 1.4; yield* vend(.3); T().arm2 = undefined; bubble({ name: '森', furi: '……一睡もしてない', by: 'mori' }); yield 2.2; bubble(null); if (G.n > save.clear) { save.clear = G.n; G.unlocked = G.n < 3; } result('morning'); })(); G.sw = 0; }

/* ---------- 結果（反省文） ---------- */
const KN = '〇一二三四五六七八九', kan = n => n === 0 ? '〇' : n < 10 ? KN[n] : n < 20 ? '十' + (n % 10 ? KN[n % 10] : '') : n < 100 ? KN[n / 10 | 0] + '十' + (n % 10 ? KN[n % 10] : '') : n < 200 ? '百' + (n % 100 ? kan(n % 100) : '') : KN[n / 100 | 0] + '百' + (n % 100 ? kan(n % 100) : '');
const kclock = m => { const h = hOf(m), q = Math.floor(m % 60); return (h >= 22 ? '夜の' : h < 4 ? '深夜' : '明け方') + kan(h === 0 ? 0 : h) + '時' + (q ? kan(q) + '分' : ''); };
/* 日記・反省文（文章は js/diary.js） */
const DI = window.DIARY, SIGNS = { '*': 'h3', '#': 'h4' }, HORI = { yoko: 1, test: 1, form: 1, memo: 1, log: 1 };
const inq = t => t.replace(/「/g, '『').replace(/」/g, '』');
function pickDoc(kind) { // 同じ種類は、全部出るまで出てこない
  const m = save.dia || (save.dia = { seen: [], bag: [] }), can = DI.docs.filter(d => d.when === kind && (!d.who || d.who === G.who) && (!d.min || (save.fails || 0) >= d.min) && (!d.end || G.end) && (!d.pic || (d.pic === 'now' ? true : G.pics && G.pics[d.pic])));
  let p = can.filter(d => !m.bag.includes(d.id)); if (!p.length) { const last = m.bag[m.bag.length - 1]; m.bag = m.bag.filter(id => !can.some(d => d.id === id)); p = can.filter(d => d.id !== last); }
  if (G.end && chance(.65)) { const q = p.filter(d => d.end); if (q.length) p = q; } const d = save.plays <= 1 && kind === 'seiza' ? can[0] : pick(p); m.bag.push(d.id); if (!m.seen.includes(d.id)) m.seen.push(d.id); store(); return d;
}
// 今夜聞いた話から、それだけ読んでも意味がわかるものを1つ引用する
function quote() {
  const L = G.got.slice(-12).map(([a, b]) => SEC[a].items[b]), full = i => (i.furi.replace(/[、。？！]+$/, '') + (/[」』]$/.test(i.furi) ? '' : '、') + i.ochi).replace(/[？！。]+$/, ''); if (!L.length) return '';
  const g = L.filter(i => !i.dep && full(i).length <= 32); return g.length ? full(pick(g)) : pick(L).ochi.replace(/[？！。]+$/, '');
}
function writeDoc(doc, kind) {
  const c = G.got.length, sec = quote(), d = D(), m = Math.max(1, Math.round(1800 - G.min)), hh = m / 60 | 0;
  const wy = DI.why[G.why] || DI.why['目が開いていた'], ex = pick(wy.ex), kus = shuffle(DI.ku[kind].slice()), why = (G.why || '').replace('5人目', '五人目').replace('3たす5', '三たす五').replace('10数え', '十数え').replace('3倍', '三倍');
  const v = { d: kan(G.n) + '日目', D: `${G.n}日目`, clk: kclock(G.min), CLK: clockName(G.min), t: d.name, y: d.call.replace('先生', ''), why, ex, exq: inq(ex).replace(/。$/, ''), le: pick(wy.le), hk: pick(wy.hk), ku: kus[0], ku2: kus[1], ku3: kus[2], n: kan(c), sec: inq(sec), safe: kan(G.safe), dur: G.end ? '朝が来るまで' : hh ? kan(hh) + '時間' + (m % 60 >= 30 ? '半' : '') : kan(m) + '分', f: kan(save.fails || 1) };
  const ok = t => { const k = t.slice(0, 2); return k === 'c:' ? c > 0 : k === '0:' ? !c : k === 's:' ? G.safe > 0 : true; }, h = $('htext'), pad = doc.paper; h.textContent = '';
  for (const b of doc.body) {
    const l = [].concat(b).filter(o => ok(Array.isArray(o) ? o[0] : o)); if (!l.length) continue;
    for (let t of [].concat(pick(l))) {
      t = t.replace(/^[c0s]:/, ''); const k = t[0]; if ('*#^>'.includes(k)) t = t.slice(1);
      const p = document.createElement(SIGNS[k] || 'p'); if (k === '^') p.className = 'sig'; if (k === '>') p.className = 'ans'; if (pad === 'tan' && !SIGNS[k]) p.className = 'ku'; p.textContent = t.replace(/\{(\w+)\}/g, (a, q) => v[q] ?? a); h.append(p);
    }
  }
  const rl = doc.r || DI.red[kind === 'seiza' ? G.who : kind]; let red = pick(rl); if (kind === 'seiza' && !/　[^　]+$/.test(red)) red += `　${v.y}`; if (!HORI[pad]) red = red.replace(/\d+/g, n => kan(+n)); { const m = red.match(/^(.*)　([^　]+)$/), e = $('hred'), b = document.createElement('span'); e.textContent = m ? m[1] + '　' : red; if (m) { b.textContent = m[2]; b.style.whiteSpace = 'nowrap'; e.append(b); } }
  const pc = $('hpic'), src = doc.pic && (doc.pic === 'now' ? M.snap() : G.pics && G.pics[doc.pic]); pc.hidden = !src; if (src) crayon(src, pc);
  $('hansei').className = 'p-' + pad + (HORI[pad] ? ' yo' : ''); return sec;
}
// 写した場面を、クレヨンで描いたような絵にする
function crayon(src, out) {
  const w = out.width, h = out.height, a = src.getContext('2d').getImageData(0, 0, w, h).data, x = out.getContext('2d'), o = x.createImageData(w, h), b = o.data, L = new Float32Array(w * h); let sum = 0;
  for (let i = 0; i < w * h; i++) sum += L[i] = (a[i * 4] * .3 + a[i * 4 + 1] * .59 + a[i * 4 + 2] * .11) / 255; const gain = clamp(.52 / (sum / (w * h) + .02), .9, 3.2);
  const N = new Float32Array(4096); for (let i = 0; i < 4096; i++) N[i] = Math.random(); const n = (u, v) => N[((u & 63) << 6) | (v & 63)];
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    const jx = clamp(i + Math.round((n(y >> 2, i >> 3) - .5) * 4), 1, w - 2), jy = clamp(y + Math.round((n(i >> 2, y >> 3) - .5) * 4), 1, h - 2), q = jy * w + jx, k = q * 4, e = Math.abs(L[q + 1] - L[q - 1]) + Math.abs(L[q + w] - L[q - w]);
    const u = i + y, t = i - y, hatch = .5 + .5 * n(u >> 1, t >> 4) , grain = n(i * 7 + y * 3, y * 5 + i), al = clamp(hatch * .75 + grain * .45 + (e > .1 ? .2 : 0)); const m = (a[k] + a[k + 1] + a[k + 2]) / 3;
    for (let c = 0; c < 3; c++) { let z = (m + (a[k + c] - m) * 1.5) * gain; z = Math.round(clamp(z / 255) * 5) / 5 * 235 + 14; if (e * gain > .22) z = z * .35 + [52, 30, 34][c] * .65; b[(y * w + i) * 4 + c] = 253 * (1 - al) + z * al; } b[(y * w + i) * 4 + 3] = 255;
  }
  x.putImageData(o, 0, 0);
}
// 紙からはみ出さず、赤ペンが文字にかぶらない大きさまで、字を小さくする
function fitPaper() {
  const p = $('hansei'), h = $('htext'), r = $('hred'), R = document.createRange(); p.classList.add('meas'); let best = 0;
  for (let k = p.classList.contains('yo') ? 1.24 : p.classList.contains('p-e') ? 1 : 1.12; k > .65; k -= .03) {
    p.style.setProperty('--k', k.toFixed(2)); if (h.scrollWidth > h.clientWidth + 1 || h.scrollHeight > h.clientHeight + 1) continue; if (!best) best = k;
    R.selectNodeContents(h); const s = r.getBoundingClientRect(); if ([...R.getClientRects()].every(q => q.right < s.left - 1 || q.left > s.right + 1 || q.bottom < s.top - 1 || q.top > s.bottom + 1)) { best = k; break; } if (k < .77) break;
  }
  p.style.setProperty('--k', (best || .66).toFixed(2)); p.classList.remove('meas'); return best;
}
function result(kind) {
  if (!G || G.done) return; G.done = 1; G.phase = 'result'; G.seq = null; $('hud').hidden = true; bubble(null); $('say').textContent = ''; const n = G.n, sc = Math.round(G.score), best = save.best[n] || 0, rec = sc > best && sc > 0; if (rec) save.best[n] = sc; const late = G.end && G.min > (save.late || 0); if (late) save.late = G.min; save.plays++; if (kind === 'seiza') save.fails = (save.fails || 0) + 1; store();
  const c = G.got.length, d = D(), doc = pickDoc(kind), fq = writeDoc(doc, kind);
  const nm = G.end ? '明けない夜' : `${G.N.name}の夜`, ck = clockName(G.min), tl = titleOf(hours()); $('rhead').textContent = { seiza: `${nm}　${ck}に正座`, morning: `${nm}　朝まで生きのびた！`, sleep: G.end ? `${nm}　${ck}に寝たら、朝が来た` : `${nm}　寝落ち` }[kind]; $('rscore').firstChild.textContent = sc.toLocaleString('ja-JP'); $('rscore').lastChild.textContent = rec ? '最高記録！' : '';
  const dl = $('rdl'); dl.textContent = ''; for (const [a, b] of [...(G.end ? [['起きていた', ck + (late ? '（最長！）' : `（最長 ${clockName(save.late)}）`)], ['称号', tl]] : []), ['聞いた秘密', `${c}個（ぜんぶで ${nHeard()}/${TOTAL}）`], ['やりすごした', `${G.safe}回`], ...(kind === 'seiza' ? [['見つかった理由', G.why], ['怒った人', d.name]] : []), ['最高記録', (save.best[n] || 0).toLocaleString('ja-JP') + '点'], ['出た日記', `${save.dia.seen.length}/${DI.docs.length}種類`]]) { const x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = a; y.textContent = b; dl.append(x, y); }
  const nw = $('rnew'); nw.textContent = ''; nw.hidden = !c; for (const [s, i] of G.got.slice(-12).reverse()) { const p = document.createElement('p'); p.textContent = SEC[s].items[i].furi + '、' + SEC[s].items[i].ochi; nw.append(p); }
  const line = G.end ? `「明けない夜」で、${ck}まで起きていた。\n称号：${tl}${kind === 'seiza' ? `\n敗因：${G.why}` : '\n最後は、本当に寝た。'}` : { seiza: `${nm}、秘密を${c}個聞いて、${ck}に正座。\n敗因：${G.why}`, morning: `${nm}、秘密を${c}個聞いて、朝まで生きのびた。`, sleep: `${nm}、秘密を${c}個聞いたところで、本当に寝た。` }[kind]; G.share = `${line}\n${sc.toLocaleString('ja-JP')}点${fq ? `\n\n今夜の秘密「${fq}」` : ''}\n\n#先生もう寝てます`; $('rpost').href = 'https://x.com/intent/post?text=' + encodeURIComponent(G.share + (SHARE_URL ? '\n' + SHARE_URL : '')); $('rnext').hidden = !(kind === 'morning' && n < 3); $('rcopy').textContent = '結果をコピー'; $('result').hidden = false; $('result').scrollTop = 0; fitPaper(); A.play('page', { vol: .7 }); A.play('stamp', { vol: .8, at: 1.05 }); refresh();
}

/* ---------- 始める・もどる ---------- */
function reset() { hushAll(); A.cut(); $('hint').hidden = true; M.resetSeiza(); W.mode = 'room'; W.doorT = 0; W.door = 0; W.closetT = 0; W.closet = 0; W.cloE = 0; W.pullT = 0; W.pull = 0; W.sleep = 0; W.dawn = 0; W.sil = null; W.torchBy = null; W.torchOn = 0; W.underOn = 0; W.fifth.visible = false; W.hallOn = 1; W.lookT = [0, 0]; W.shake = 0; for (const k of IDS) { const b = M.BOYS[k]; b.turn = 0; b.talk = 0; b.f.look = [0, 0]; } lid = 1; words.length = 0; flash = 0; $('say').textContent = ''; $('ragetext').hidden = true; bubble(null); }
function start(n) { A.unlock(); reset(); G = fresh(n); cur = null; for (const k of IDS) { M.BOYS[k].upT = 1; face(k, 'open', 0); } $('cnight').textContent = G.end ? G.N.name : G.N.name + 'の夜'; for (const i of ['title', 'result', 'book', 'how', 'set']) $(i).hidden = true; $('hud').hidden = false; $('pad').hidden = false; for (const i of ['bhold', 'btempt', 'bmust']) $(i).hidden = true; $('asleep').className = ''; W.min = 1320; W.lampOn = 1; hud(); doFlash('0,0,0', 1, 1.4); A.play('switch', { vol: .6 }); setTimeout(() => G && G.phase === 'play' && G.t < 4 && say('先生が来るまで、しゃべろう', 24, 2.6), 500); track('play_shugaku', { mode: n === END ? 'endless' : 'night' + n }); }
function toTitle() { reset(); G = null; for (const k of IDS) { M.BOYS[k].upT = 0; face(k, 'closed', 0); } W.lampOn = 0; W.lamp = 0; W.min = 1320; $('result').hidden = true; $('hud').hidden = true; $('pad').hidden = true; $('title').hidden = false; refresh(); }
let tt = 1.2, tm = null; function titleTick(dt) { W.lampOn = 0; if (tm) { tm.x += tm.v * dt; tm.st += dt; if (tm.st > .5) { tm.st = 0; if (S.ready && tm.x > -3 && tm.x < 3) A.play('step_slipper' + (1 + (Math.random() * 4 | 0)), { vol: .5 * (1 - Math.abs(tm.x) / 4), bus: 'hall', pan: PANW(tm.x) }); } if (tm.stop && Math.abs(tm.x - .2) < .05) { tm.hold -= dt; if (tm.hold > 0) tm.x = .2; else tm.stop = 0; } W.sil = Math.abs(tm.x - .2) < 2 ? { x: tm.x, far: .2, a: 1, w: tm.w } : null; if (Math.abs(tm.x) > 5) { tm = null; W.sil = null; tt = rand(2, 5); } } else { tt -= dt; if (tt <= 0) { const s = chance(.5) ? 1 : -1; tm = { x: .2 - s * 2.4, v: s * .95, st: 0, stop: chance(.6), hold: 2.2, w: pick([1, 1.12, 1.2]) }; } }
  const peek = Math.sin(W.t * .5) > .4; M.BOYS.mori.f.expr = tm && tm.stop ? 'tight' : peek ? 'open' : 'closed'; M.BOYS.fujii.f.expr = 'closed'; M.BOYS.imai.f.expr = !tm && peek ? 'sleepy' : 'closed'; }
function refresh() {
  const b = $('nights'); b.textContent = ''; for (let n = 1; n <= 3; n++) { const e = document.createElement('button'), ok = n <= save.clear + 1; e.disabled = !ok; const t = document.createElement('b'), s = document.createElement('small'), r = document.createElement('em'); t.textContent = NIGHTS[n].name; s.textContent = ok ? NIGHTS[n].sub : `${NIGHTS[n - 1].name}を朝まで生きのびると開く`; r.textContent = save.best[n] ? `${save.best[n].toLocaleString('ja-JP')}点` + (save.clear >= n ? ' 済' : '') : ok ? '消灯 22:00' : ''; e.append(t, s, r); e.onclick = () => { A.unlock(); if (save.plays === 0 && !seenHow) { seenHow = true; howNext = n; $('how').hidden = false; } else start(n); }; b.append(e); } { const e = document.createElement('button'), t = document.createElement('b'), s = document.createElement('small'), r = document.createElement('em'); e.className = 'end'; t.textContent = NIGHTS[END].name; s.textContent = NIGHTS[END].sub; r.textContent = save.late ? `最長 ${Math.floor(save.late / 60)}時` : 'エンドレス'; e.append(t, s, r); e.onclick = () => { A.unlock(); if (save.plays === 0 && !seenHow) { seenHow = true; howNext = END; $('how').hidden = false; } else start(END); }; b.append(e); } $('mcount').textContent = `${nHeard()}/${TOTAL}`;
}
let seenHow = false, howNext = 0;

/* ---------- 秘密ノート ---------- */
const MEMO = { iwata: '本当に帰るときは、となりの部屋の扉が開く音がする。足音が途中で止まったら、まだ近くにいる。', kito: '見回り中に鼻歌が出たら、近くにいる。しのび足のときは、床が「ギシ」と鳴る。', kasuga: '扉をそっと閉めて、もう一度のぞくくせがある。「カチャ」と鳴らないうちは、起きてはいけない。', hosokawa: '来る前に、かならずせきをする。あまい言葉には、返事をしない。', okawara: '足音がおそい。笑わせに来るので、心の準備をしておく。', kubodera: 'モケ子さんの話をぜんぶ聞くと、2日目からの夜に、本人を連れてくるらしい。' };
let tab = 0; function book() { $('book').hidden = false; $('bookn').textContent = `${nHeard()} / ${TOTAL}`; const t = $('tabs'); t.textContent = ''; SEC.forEach((s, i) => { const e = document.createElement('button'); e.style.background = s.color; e.textContent = `${s.title.replace(/先生（.*）|（.*）/, m => m[0] === '先' ? '先生' : '')} ${heard(s.id).length}/${s.items.length}`; e.className = i === tab ? 'on' : ''; e.onclick = () => { tab = i; A.play('page', { vol: .5 }); book(); }; t.append(e); if (i === tab) setTimeout(() => { t.scrollLeft = e.offsetLeft - t.offsetLeft - (t.clientWidth - e.offsetWidth) / 2; }, 0); }); page(); }
function page() { const s = SEC[tab], p = $('page'), h = heard(s.id), add = (tg, tx, c) => { const e = document.createElement(tg); e.textContent = tx; if (c) e.className = c; p.append(e); }; p.textContent = ''; p.scrollTop = 0; add('h3', s.title); const tx = i => s.items[i].furi + '、' + s.items[i].ochi; if (s.group) { for (let g = 0; g < s.items.length; g += s.group) { const any = h.some(i => i >= g && i < g + s.group); add('p', any ? `事件：${s.groupNames[g / s.group]}` : '事件：？？？', 'case'); for (let i = g; i < g + s.group; i++) if (h.includes(i)) add('p', tx(i), 'n'); else if (any) add('p', i === g + s.group - 1 ? '？？？（真相）' : '？？？', 'q'); } } else if (s.serial) { s.items.forEach((_, i) => h.includes(i) ? add('p', tx(i), 'n') : add('p', i === s.items.length - 1 ? '？？？（オチ）' : '？？？', 'q')); } else { [...h].reverse().forEach(i => add('p', tx(i), 'n')); const r = s.items.length - h.length; if (r) add('p', `？？？　あと${r}本`, 'q'); } if (MEMO[s.id]) add('p', h.length >= 3 ? '見やぶりメモ：' + MEMO[s.id] : `見やぶりメモ：あと${3 - h.length}本聞くと読める`, 'memo'); }

/* ---------- 操作 ---------- */
const unpress = () => { for (const i of ['btalk', 'bsquint']) $(i).classList.remove('down'); };
function hold(id, key, dn) { const e = $(id); e.addEventListener('pointerdown', ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) { } A.resume(); input[key] = true; e.classList.add('down'); dn && dn(); }); const up = () => { input[key] = false; e.classList.remove('down'); }; for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(k, up); e.addEventListener('contextmenu', ev => ev.preventDefault()); }
hold('btalk', 'talk', tapTalk); hold('bsquint', 'squint'); const press = (id, f) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); f(); }); press('blamp', doLamp); press('bfuton', doFuton); press('beye', doEye); press('bwake', doWake); press('btempt', doTempt); press('bhold', doHold); press('bmust', doMust); for (const [i, f] of [['bmust', doMust], ['blamp', doLamp], ['bfuton', doFuton], ['beye', doEye], ['bwake', doWake], ['btempt', doTempt], ['bhold', doHold]]) $(i).addEventListener('click', e => { if (e.detail === 0) f(); });
const sheetOpen = () => ['how', 'set', 'book', 'result'].some(i => !$(i).hidden);
addEventListener('keydown', e => { if (e.key === 'Escape') { if (paused) resumeGame(); else if (!$('book').hidden) $('book').hidden = true; else if (G && G.phase === 'play') pauseGame(); return; } if (!G || G.phase !== 'play' || paused || sheetOpen()) return; const k = e.key; if (k === ' ') { e.preventDefault(); if (e.repeat) return; if (G.laughOn) doHold(); else if (G.must) doMust(); else if (G.eye === 'open') { input.talk = true; $('btalk').classList.add('down'); tapTalk(); } else { input.squint = true; $('bsquint').classList.add('down'); } } else if (e.repeat) return; else if (k === '1') doLamp(); else if (k === '2') doFuton(); else if (k === '3') doEye(); else if (k === 'Enter') { e.preventDefault(); if (G.laughOn) doHold(); else if (G.must) doMust(); else if (G.tl) doTempt(); else doWake(); } });
addEventListener('keyup', e => { if (e.key === ' ') { input.talk = input.squint = false; unpress(); } });
// 画面をなぞって、あたりを見回す
let drag = null; $('gl').addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; }); addEventListener('pointermove', e => { if (!drag || !G || G.phase !== 'play') return; W.lookT = [clamp((e.clientX - drag[0]) / innerWidth * 1.3, -.62, .62), clamp((e.clientY - drag[1]) / innerHeight * .9, -.28, .34)]; }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { drag = null; W.lookT = [0, 0]; });
let paused = false; function pauseGame() { if (!G || G.phase !== 'play') return; paused = true; input.talk = input.squint = false; unpress(); A.suspend(); $('seth').textContent = 'ひとやすみ'; $('squit').hidden = false; $('sclose').textContent = 'つづける'; $('set').hidden = false; } function resumeGame() { paused = false; A.resume(); $('set').hidden = true; $('squit').hidden = true; last = 0; }
$('bpause').onclick = pauseGame; $('sclose').onclick = () => { if (paused) resumeGame(); else $('set').hidden = true; }; $('squit').onclick = () => { paused = false; A.resume(); $('set').hidden = true; $('squit').hidden = true; clearVisit(); toTitle(); };
$('mhow').onclick = () => { howNext = 0; $('how').hidden = false; }; $('how').querySelector('.close').onclick = () => { $('how').hidden = true; if (howNext) { const n = howNext; howNext = 0; start(n); } }; $('mbook').onclick = () => { A.unlock(); book(); }; $('rbook').onclick = book; $('book').querySelector('.close').onclick = () => $('book').hidden = true; $('mset').onclick = () => { A.unlock(); $('seth').textContent = 'せってい'; $('squit').hidden = true; $('sclose').textContent = 'とじる'; $('set').hidden = false; };
$('ragain').onclick = () => start(G.n); $('rnext').onclick = () => start(G.n + 1); $('rtitle').onclick = toTitle; $('rcopy').onclick = async () => { try { await navigator.clipboard.writeText(G.share + (SHARE_URL ? '\n' + SHARE_URL : '')); $('rcopy').textContent = 'コピーしました'; } catch (e) { $('rcopy').textContent = 'コピーできませんでした'; } };
const opt = (id, k, def, f) => { const e = $(id), v = save.opt[k] ?? def; e.checked = v; f(v); e.onchange = () => { save.opt[k] = e.checked; store(); f(e.checked); }; };
opt('osnd', 'snd', true, v => A.setOn(v)); opt('ovoi', 'voi', true, v => S.voiceOn = v); opt('oshk', 'shk', !matchMedia('(prefers-reduced-motion:reduce)').matches, v => { W.noShake = !v; document.body.classList.toggle('still', !v); }); opt('olow', 'low', false, v => { W.lowq = v; if (W.r) { W.r.shadowMap.enabled = !v; W.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); M.resize(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G && G.phase === 'play' && !paused) pauseGame(); else A.suspend(); } else if (!paused) { A.resume(); last = 0; } }); addEventListener('resize', () => { if (!$('result').hidden) fitPaper(); if (W.r) M.resize(); fxSize(); });

/* ---------- ループ ---------- */
let last = 0, slow = 0, stage = 0; function loop(now) { requestAnimationFrame(loop); if (paused) { last = 0; return; } const raw = last ? (now - last) / 1000 : .016; last = now; const dt = Math.min(.05, raw); advance(dt); if (W.t > 6 && stage < 2 && save.opt.low === undefined && !document.hidden) { slow = raw > .042 ? slow + 1 : Math.max(0, slow - .5); if (slow > 50) { slow = 0; if (++stage === 1) { W.lowq = true; M.resize(); } else { W.r.shadowMap.enabled = false; W.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); } } } }
function advance(dt) { frame(dt); if (W.noShake) W.shake = 0; M.tick(dt); drawFx(dt); }
$('ga').hidden = !window.gtag; fxSize(); $('title').classList.add('loading'); refresh();
(async () => { try { await Promise.all(['YuseiS', 'ReggaeS', 'YomogiS', 'AntiqueS', 'GothicS'].map(f => document.fonts.load(`20px ${f}`, 'あ消先').catch(() => 0))); await M.init($('gl'), p => { $('loadbar').style.width = p * 100 + '%'; }); if (W.lowq) W.r.shadowMap.enabled = false; toTitle(); $('load').hidden = true; $('title').classList.remove('loading'); window.__g = { get G() { return G; }, W, M, A, input, start, advance, caught, morning, asleep, doLamp, doFuton, doEye, doWake, doTempt, doHold, doMust, save, K, level, ARR, kaigi, falseDawn, both, holdOn, act, tell, titleOf, NIGHTS, writeDoc, fitPaper, result, book, toTitle, visitWith: f => { G.visit = f; G.wait = 0; }, IN, OUT, open, hall, closet, fifth, moke, neighbor, finish, setIn, setWho: w => G.who = w, hidden }; if (!window.__manual) requestAnimationFrame(loop); document.title = '先生、もう寝てます'; window.__ready = 1; } catch (e) { console.error(e); $('loadtx').textContent = '3Dの表示を始められませんでした。別のブラウザで開いてみてください。'; } })();
