// 画面まわり：大きさ合わせ・スマホの横向き・棚・レシート・チラシ
const $ = i => document.getElementById(i);
// 機種によっては「細かい指し示しもできる」と答えるスマホがあるので、主な操作が指か、画面が小さいかで見分ける
export const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 600;
export const app = { W: innerWidth, H: innerHeight, rot: false, tall: false };
// スマホを縦に持っている時は、画面ごと90度回して横長にする（画面の回転を止めている人も、そのまま横にすれば遊べる）
export function layout() {
  const vw = innerWidth, vh = innerHeight, rot = touch && vh > vw && vw < 600, el = $('app'), st = el.style; Object.assign(app, { rot, W: rot ? vh : vw, H: rot ? vw : vh }); const { W, H: H0 } = app, H = H0 - ($('ga') ? 18 : 0); app.tall = W / H0 < 1.2; // 計測の案内文（GitHub版だけ）のぶんを空ける
  st.width = W + 'px'; st.height = H0 + 'px'; st.transform = rot ? `translate(${vw}px,0) rotate(90deg)` : ''; el.classList.toggle('rot', rot); el.classList.toggle('tall', app.tall);
  const px = (k, v) => st.setProperty(k, v.toFixed(3) + 'px'), LR = 1.2615; let s, lw, gw, a, lx, ly, hx, hy, gap;
  if (!app.tall) { // 左にロゴ、右に棚
    s = Math.min(H * .955 / 1080, W * .555 / 1200); const sw = 1200 * s; hx = W - sw - Math.max(10, W * .018); hy = (H - 1080 * s) / 2; lx = Math.max(8, W * .012); lw = hx - lx - 40 * s - 6; a = Math.min(lw / 404, H * .27 / 112, 1.75); gap = Math.max(4, H * .018); gw = Math.min(lw, (H * .955 - 112 * a - gap) * LR); ly = (H - gw / LR - gap - 112 * a) / 2;
  } else { // 上にロゴ、下に棚
    s = Math.min(W * .90 / 1200, H * .50 / 1080); a = Math.min(W / 430, H * .125 / 112, 1.5); gap = H * .008; gw = Math.min(W * .86, H * .31 * LR); lw = W; lx = 0; const tot = gw / LR + gap + 112 * a + H * .02 + 1080 * s; ly = Math.max(4, (H - tot) / 2); hx = (W - 1200 * s) / 2 + 14 * s; hy = ly + tot - 1080 * s;
  }
  px('--s', s); px('--a', a); px('--lx', lx); px('--ly', ly); px('--lw', lw); px('--gw', gw); px('--hx', hx); px('--hy', hy); st.setProperty('--gap', gap.toFixed(1));
  px('--r', app.tall ? Math.min(W / 490, H0 / 620, 1.5) : Math.min(H0 / (touch && document.fullscreenEnabled ? 452 : 414), W / 780, 1.6)); px('--f', Math.min(W * .965 / 1120, H0 * .955 / 600, 1.45)); px('--e', Math.max(.8, Math.min(H0 / 390, W / 700, 1.35))); if (editing()) refresh();
}
// 指の位置を、回した画面の中の位置に直す
export const pt = e => app.rot ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
// ---- 小物 ----
const bars = (n, seed) => { let s = seed, x = 0, o = []; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const w = 1 + s % 4; o.push([x, w]); s = (s * 16807) % 2147483647; x += w + 1 + s % 3; } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${x} 10' preserveAspectRatio='none'>${o.map(([a, w]) => `<rect x='${a}' width='${w}' height='10' fill='#1d1a1a'/>`).join('')}</svg>`)}") center/100% 100% no-repeat`; };
function burst(n, a, b) { const p = []; for (let i = 0; i < n * 2; i++) { const t = Math.PI * i / n + .07, k = i % 2 ? b : a; p.push((200 + Math.cos(t) * 196 * k).toFixed(1) + ',' + (110 + Math.sin(t) * 108 * k).toFixed(1)); } return p.join(' '); }
const mark = i => `<svg class="mk" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${['M150 12C96 2 22 10 9 44C-2 82 62 97 116 95C170 92 198 70 190 40C183 16 128 5 66 14', 'M40 18C92 -2 178 6 192 42C202 80 140 98 84 95C34 92 2 74 8 44C14 18 84 6 140 12', 'M168 20C120 0 34 4 12 36C-8 72 48 98 106 96C166 94 202 66 189 34C178 12 120 8 80 10'][i % 3]}"/></svg>`;
// ---- はじめの画面 ----
export function menu(O, change) {
  $('go').firstElementChild.innerHTML = `<polygon points="${burst(22, 1.02, .84)}" fill="#fff8e2"/><polygon points="${burst(22, .965, .80)}" fill="#ffd90a"/><polygon points="${burst(22, .90, .745)}" fill="#d6180f"/><ellipse cx="200" cy="110" rx="136" ry="70" fill="none" stroke="#ffd90a" stroke-width="3"/>`; $('bar').style.background = bars(46, 77);
  let n = 0; for (const [id, k] of [['team', 'team'], ['num_', 'num'], ['lv', 'lv']]) { const el = $(id), up = () => { for (const b of el.children) b.setAttribute('aria-pressed', String(O[k]) === b.dataset.v); $('lv').classList.toggle('off', !O.num); }; for (const b of el.children) { b.lastElementChild.insertAdjacentHTML('beforeend', mark(n++)); b.addEventListener('click', () => { O[k] = k === 'lv' ? b.dataset.v : +b.dataset.v; up(); change(k); }); } up(); }
}
export function loading(p) { const el = $('load'); if (p >= 1) { el.hidden = true; $('go').disabled = false; $('go').classList.add('in'); return; } el.style.setProperty('--p', (p * 100).toFixed(1) + '%'); $('lt').textContent = `読みこみ中 ${Math.min(99, Math.round(p * 100))}%`; }
export function failed() { $('bar').hidden = true; $('lt').textContent = '読みこめませんでした。ページを開き直してください'; }
// ---- レシート ----
export function settings(O, change) {
  document.querySelector('#slip .code').style.background = bars(70, 4242);
  for (const [id, k] of [['ql', 'q'], ['gd', 'gd']]) { const el = $(id), up = () => { for (const b of el.children) b.setAttribute('aria-pressed', String(O[k]) === b.dataset.v); }; for (const b of el.children) b.addEventListener('click', () => { O[k] = k === 'q' ? +b.dataset.v : b.dataset.v === 'true'; up(); change(k); }); up(); el._up = up; }
  const pct = v => v > .01 ? Math.round(v * 100) + '%' : 'なし', ST = { se: [.3, 2.5, .1, v => '×' + v.toFixed(1)], fv: [60, 95, 5, v => Math.round(v) + '度'], fx: [0, 1, .1, pct], mu: [0, 1, .1, pct] };
  for (const ln of document.querySelectorAll('[data-step]')) { const k = ln.dataset.step, [lo, hi, d, f] = ST[k], w = document.createElement('span'); w.className = 'step'; const mk = (t, s, l) => { const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-label', ln.firstElementChild.textContent + l); b.onclick = () => { O[k] = Math.min(hi, Math.max(lo, Math.round((O[k] + s * d) / d) * d)); o.textContent = f(O[k]); change(k); }; return b; }, o = document.createElement('output'); o.textContent = f(O[k]); w.append(mk('−', -1, 'を下げる'), o, mk('＋', 1, 'を上げる')); ln.append(w); }
  if (touch && document.fullscreenEnabled) { $('fsl').hidden = false; const up = () => { for (const b of $('fs').children) b.setAttribute('aria-pressed', String(!!document.fullscreenElement) === b.dataset.v); }; for (const b of $('fs').children) b.onclick = async () => { try { if (b.dataset.v === 'true') { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape').catch(() => { }); } else await document.exitFullscreen(); } catch { } up(); }; document.addEventListener('fullscreenchange', up); up(); }
}
const day = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日(${'日月火水木金土'[d.getDay()]}) ${z(d.getHours())}:${z(d.getMinutes())}`; };
const ln = (a, b, c = '') => `<div class="ln ${c}"><span>${a}</span><i></i><span>${b}</span></div>`;
export function slip(kind, r) { // kind: pause=ひと休み, set=はじめの画面から, over=結果
  const over = kind === 'over'; $('pt').textContent = { pause: 'ひと休み', set: '設定', over: '試合結果' }[kind]; $('when').textContent = day(); $('sets').hidden = over; $('res').hidden = !over; $('stamp').hidden = !over; $('cl').hidden = kind !== 'pause'; $('lb').hidden = over; $('qt').hidden = kind === 'set'; $('rs').textContent = { pause: 'つづける', set: '閉じる', over: 'もう一度' }[kind];
  if (over) { const [t, o] = r.sc; $('res').innerHTML = ln('トマト組', t + '点', 'big') + ln('オレンジ組', o + '点', 'big') + ln('差し引き', Math.abs(t - o) + '点') + '<hr>' + ln('あなたが投げた', r.me.n + '個') + ln('ダウンを取った', r.me.hit + '回') + ln('やられた', r.me.down + '回') + ln('命中', r.me.n ? Math.round(r.me.hit / r.me.n * 100) + '%' : '—'); $('stamp').textContent = r.win ? '勝ち' : '負け'; $('stamp').className = r.win ? '' : 'lose'; }
  $('pause').hidden = false; for (const id of ['slip', 'stamp']) { const e = $(id); e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
}
// ---- ボタンと表示の配置 ----
// 位置は、いちばん近い画面の端からの距離で覚える（ax,ay: 左右上下のどこから測るか。s: 大きさ）。画面の大きさが少し変わっても、端からの位置が保たれる
const IT = [['score', '得点と時計'], ['types', '投げ方の表示'], ['bag', '残りの弾'], ['feed', 'ダウンの記録'], ['stick', '移動', 1], ['bT', '投げる', 1], ['bK', '投げ方', 1], ['bC', 'しゃがむ', 1], ['bP', '伏せる', 1], ['bJ', 'とぶ', 1], ['bE', '補給', 1], ['gear', '設定', 1]].filter(i => touch || !i[2]);
const PR = ['left', 'right', 'top', 'bottom', 'margin', 'transform', 'transformOrigin'], SMIN = .5, SMAX = 2; let U = {}, cur = null, onChange = () => { };
export const editing = () => !$('edit').hidden, scaleOf = k => U[k]?.s || 1;
export function place(k) { // 覚えた位置と大きさを当てる。覚えがなければ元のまま
  const el = $(k), st = el.style, u = U[k]; for (const p of PR) st[p] = ''; el.classList.toggle('moved', !!u); el.dataset.ax = u ? u.ax : ''; if (!u) return;
  st.margin = 0; st.left = u.ax === 'r' ? 'auto' : u.ax === 'c' ? `calc(50% + ${u.x}px)` : u.x + 'px'; st.right = u.ax === 'r' ? u.x + 'px' : 'auto'; st.top = u.ay === 'b' ? 'auto' : u.ay === 'm' ? `calc(50% + ${u.y}px)` : u.y + 'px'; st.bottom = u.ay === 'b' ? u.y + 'px' : 'auto';
  st.transform = `translate(${u.ax === 'c' ? '-50%' : 0},${u.ay === 'm' ? '-50%' : 0}) scale(${u.s})`; st.transformOrigin = `${{ l: '0', c: '50%', r: '100%' }[u.ax]} ${{ t: '0', m: '50%', b: '100%' }[u.ay]}`; }
const box = el => { const r = el.getBoundingClientRect(); return app.rot ? { x: r.top, y: innerWidth - r.right, w: r.height, h: r.width } : { x: r.left, y: r.top, w: r.width, h: r.height }; };
export const side = () => { const b = box($('stick')); return b.w && b.x + b.w / 2 > app.W / 2 ? 1 : 0; }; // 移動の丸が画面のどちら側にあるか
function put(k, cx, cy, s) { // 中心と大きさを決める。画面の外へは出さない
  const el = $(k), { W, H } = app, w = el.offsetWidth * s, h = el.offsetHeight * s, x = w > W - 4 ? (W - w) / 2 : Math.min(W - w - 2, Math.max(2, cx - w / 2)), y = h > H - 4 ? (H - h) / 2 : Math.min(H - h - 2, Math.max(2, cy - h / 2)), mx = x + w / 2, my = y + h / 2, r = v => Math.round(v * 10) / 10;
  const ax = mx < W * .4 ? 'l' : mx > W * .6 ? 'r' : 'c', ay = my < H * .4 ? 't' : my > H * .6 ? 'b' : 'm'; U[k] = { ax, ay, s: r(s * 10) / 10, x: r(ax === 'l' ? x : ax === 'r' ? W - x - w : mx - W / 2), y: r(ay === 't' ? y : ay === 'b' ? H - y - h : my - H / 2) }; place(k); }
function refresh() { for (const [k] of IT) { const h = $('h_' + k), b = box($(k)), gx = Math.max(0, 44 - b.w) / 2, gy = Math.max(0, 40 - b.h) / 2, p = 4; h.style.cssText = `left:${b.x - gx - p}px;top:${b.y - gy - p}px;width:${b.w + 2 * (gx + p)}px;height:${b.h + 2 * (gy + p)}px`; h.classList.toggle('on', k === cur); } }
function pick(k) { cur = k; $('es').hidden = !k; $('eh').hidden = !!k; if (k) { $('en').textContent = IT.find(i => i[0] === k)[1]; $('eo').textContent = Math.round(scaleOf(k) * 100) + '%'; $('e1').disabled = !U[k]; } $('ea').disabled = !Object.keys(U).length; ask(0); refresh(); }
function dodge() { // 値札が、ボタンに重ならない所へ逃げる
  const t = $('tool'), w = t.offsetWidth, h = t.offsetHeight, { W, H } = app, R = IT.map(([k]) => ({ ...box($(k)), g: k === cur ? 6 : 1 })), o = { x: parseFloat(t.style.left) || (W - w) / 2, y: parseFloat(t.style.top) || (H - h) / 2 }; let best = 1e18, bx = o.x, by = o.y;
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 6; j++) { const x = 6 + (W - w - 12) * i / 12, y = 6 + (H - h - 12) * j / 6; let c = Math.hypot(x - o.x, y - o.y) * .4 + Math.hypot(x + w / 2 - W / 2, y + h / 2 - H / 2) * .4; for (const b of R) c += 12 * b.g * Math.max(0, Math.min(x + w, b.x + b.w) - Math.max(x, b.x)) * Math.max(0, Math.min(y + h, b.y + b.h) - Math.max(y, b.y)); if (c < best) { best = c; bx = x; by = y; } }
  t.style.left = bx + 'px'; t.style.top = by + 'px'; }
let askT = 0; const ask = v => { clearTimeout(askT); $('ea').classList.toggle('sure', !!v); $('ea').textContent = v ? '本当に戻す？' : '全部戻す'; if (v) askT = setTimeout(() => ask(0), 3000); };
function size(s) { const b = box($(cur)); put(cur, b.x + b.w / 2, b.y + b.h / 2, Math.min(SMAX, Math.max(SMIN, s))); pick(cur); }
export function openEdit() { $('edit').hidden = false; $('app').classList.add('ed'); $('eh').textContent = touch ? '動かしたい物を、指でずらしてください。2本の指で広げると大きくなります' : '動かしたい物を、マウスでずらしてください'; pick(null); dodge(); }
export function closeEdit() { $('edit').hidden = true; $('app').classList.remove('ed'); cur = null; }
export function arrange(O, change) {
  U = O.ui = O.ui && typeof O.ui === 'object' ? O.ui : {}; for (const k in U) { const u = U[k]; if (!IT.some(i => i[0] === k) || !u || !'lcr'.includes(u.ax) || !'tmb'.includes(u.ay) || ![u.x, u.y, u.s].every(Number.isFinite)) delete U[k]; } onChange = change; if (!touch) $('lb').textContent = '表示の配置と大きさ';
  for (const [k, n] of IT) { place(k); const h = document.createElement('div'); h.id = 'h_' + k; h.dataset.k = k; h.setAttribute('aria-label', n); $('hds').append(h); }
  // 1本目の指でずらし、2本目を置いたら広げる・縮める
  const P = new Map(); let g = null, dirty = false; const ed = $('edit'), tool = $('tool'), dist = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const start = (id, q, el) => { P.set(id, q); if (P.size === 1) { const k = el?.closest?.('[data-k]')?.dataset.k; if (k) { pick(k); const b = box($(k)); g = { m: 'move', id, q, x: b.x + b.w / 2, y: b.y + b.h / 2, s: scaleOf(k) }; ed.classList.add('drag'); } else g = null; } else if (P.size === 2 && cur) { g = { m: 'pinch', d: Math.max(20, dist()), s: scaleOf(cur) }; ed.classList.add('drag'); } };
  const move = (id, q) => { if (!P.has(id)) return; P.set(id, q); if (!g) return; if (g.m === 'move' && g.id === id) { const dx = q.x - g.q.x, dy = q.y - g.q.y; if (!g.go && Math.hypot(dx, dy) < 4) return; g.go = dirty = true; put(cur, g.x + dx, g.y + dy, g.s); refresh(); } else if (g.m === 'pinch' && P.size === 2) { dirty = true; size(Math.round(g.s * dist() / g.d * 20) / 20); } };
  const end = id => { P.delete(id); if (g && (g.m === 'pinch' || g.id === id)) g = null; if (P.size) return; ed.classList.remove('drag'); if (dirty) { dirty = false; pick(cur); dodge(); onChange(); } };
  const on = (n, f) => ed.addEventListener(n, e => { if (tool.contains(e.target)) return; e.preventDefault(); if (n === 'touchstart') { const ids = new Set([...e.touches].map(c => c.identifier)); for (const id of [...P.keys()]) if (!ids.has(id)) end(id); } for (const c of e.changedTouches) f(c.identifier, pt(c), c.target); }, { passive: false }); on('touchstart', start); on('touchmove', move); on('touchend', end); on('touchcancel', end);
  const ms = (n, f) => ed.addEventListener(n, e => { if (e.pointerType === 'touch' || n === 'pointerdown' && (tool.contains(e.target) || e.button)) return; if (n === 'pointerdown') try { ed.setPointerCapture(e.pointerId); } catch { } f('m', pt(e), e.target); }); ms('pointerdown', start); ms('pointermove', move); ms('pointerup', end); ms('pointercancel', end);
  const step = d => { if (!cur) return; size(Math.round((scaleOf(cur) + d) * 10) / 10); dodge(); onChange(); }; $('em').onclick = () => step(-.1); $('ep').onclick = () => step(.1); $('e1').onclick = () => { delete U[cur]; place(cur); pick(cur); dodge(); onChange(); };
  $('ea').onclick = () => { if (!$('ea').classList.contains('sure')) { ask(1); return; } for (const [k] of IT) { delete U[k]; place(k); } pick(null); dodge(); onChange(); };
}
// ---- チラシ ----
export function flyer() {
  const G = [['over', 'オーバースロー', 'いちばん速い。<br>遠くまで届く', 'top:0', 'M88 50C122 30 148 36 166 58M144 56L168 61L172 38', '--t:13%;--hh:64%'], ['side', 'サイドスロー', '横に曲がる。<br>棚の角の向こうへ', '', 'M30 96C44 36 118 26 158 74M136 70L160 78L166 52', '--t:22%;--hh:53%'], ['sub', 'サブマリン', 'ひざの高さから、<br>低く伸びる', '', 'M84 250C120 262 148 252 168 226M146 228L171 220L172 248', '--t:17%;--hh:56%'], ['prone', '伏せ投げ', '見つかりにくい。<br>近くまで届く', '', 'M112 132C126 92 150 92 160 128M142 122L161 134L172 112', '--t:36%;--hh:16.6%']];
  $('goods').innerHTML = G.map(([k, n, t, , d, st], i) => `<div class="gd"><img src="ui/p_${k}.webp" alt="" style="${st}"><svg viewBox="0 0 180 440" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>${touch || i > 2 ? '' : `<kbd>${i + 1}</kbd>`}<h3>${n}</h3><p><span>${t}</span></p></div>`).join('');
  const P = touch ? [['移動', '「移動」の丸を動かす。大きく動かすと走る'], ['ねらう', '「移動」の反対側をなぞる'], ['投げる', '果物を長押しして離す。押したまま動かすとねらえる'], ['姿勢', '伏せたまま動くと匍匐前進'], ['補給', '果物の台や屋台のそばで「補給」']] : [['移動', 'W A S D。Shiftで走る'], ['投げる', '左クリックを長押しして離す'], ['投げ方', '1・2・3 か ホイール'], ['しゃがむ', 'C'], ['伏せる', 'Z。動くと匍匐前進'], ['とぶ', 'スペース'], ['補給', '果物の台や屋台でE'], ['ひと休み', 'Esc']];
  $('ops').innerHTML = P.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('') + '<p>右へ動きながらのサイドスローは、逆に曲がる！</p>';
}
