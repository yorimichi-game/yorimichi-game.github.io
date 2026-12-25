/* 画面と進行 */
(() => {
  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  const TAU = Math.PI * 2;
  const { rand, clamp, easeOut, easeIn, BRUSH } = FX;
  const lerp = (a, b, k) => a + (b - a) * k;
  const MINCHO = '"Ougi Mincho", "Shippori Mincho B1", serif';
  const NAME = ['', '歩兵', '香車', '桂馬', '銀将', '金将', '角行', '飛車', '玉将', 'と', '香', '桂', '銀', '', '龍馬', '龍王'];
  const MINE = '#3aa8ff', FOE = '#ff4a3a';
  const KEY = 'ougi-shogi-v1';
  const LEVELS = {
    easy: { depth: 2, time: 600, noise: 170, qd: 2, margin: 400 },
    mid: { depth: 4, time: 1100, noise: 25, qd: 4, margin: 180 },
    hard: { depth: 9, time: 2800, noise: 4, qd: 6, margin: 110 },
  };
  const CPU_PLANS = ['yagura', 'mino', 'anaguma', 'furianaguma', 'takamino', 'ginkan', 'funagakoi', 'kinmusou', 'gangi'];

  let store = { settings: { level: 'mid', human: 0, assist: 2, muted: false, short: false, talk: 1 }, found: {}, learn: {}, quest: { c: {} }, save: null, last: null };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) store = { ...store, ...s, settings: { ...store.settings, ...s.settings }, found: s.found || {}, learn: s.learn || {}, quest: s.quest && s.quest.c ? s.quest : { c: {} } }; } catch (e) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };

  let G = null;          // 対局
  let gen = 0;           // 古い非同期処理を捨てるための番号
  let L = null;          // 画面配置
  let sel = null;        // {from, moves}
  let chooser = null;    // 成り/不成
  let anim = null;       // 移動中の駒
  let drag = null;
  let demo = null;       // 演出帳の見本
  let clock = 0, last = 0;
  let settle = null;     // 着地した駒の弾み
  let pend = [];         // 飛んでいる途中で、まだ持ち駒に届いていない駒
  const bumps = new Map(); // 駒が落ちてくる・跳ねる動き
  let fast = false, introEnd = 0, quietAt = 0; // quietAt: 前の技が収まる時刻
  const sprites = new Map();

  /* ---------- CPU(別スレッド) ---------- */
  let worker = null, reqId = 0;
  const waiting = new Map();
  const workerMain = `
    onmessage = e => {
      const d = e.data, p = new E.Pos();
      p.b.set(d.b); p.h[0].set(d.h0); p.h[1].set(d.h1); p.turn = d.turn; p.refresh();
      postMessage({ id: d.id, r: d.kind === 'judge' ? AI.judge(p, d.opt.time) : AI.think(p, d.opt) });
    };`;
  function startWorker() {
    try {
      const url = URL.createObjectURL(new Blob([$('core').textContent + workerMain], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = e => { const w = waiting.get(e.data.id); if (w) { waiting.delete(e.data.id); w.res(e.data.r); } };
      worker.onerror = () => { worker = null; for (const [, w] of waiting) w.local(); waiting.clear(); };
    } catch (e) { worker = null; }
  }
  function ask(kind, pos, opt) {
    return new Promise(res => {
      const local = () => setTimeout(() => res(kind === 'judge' ? AI.judge(pos, opt.time) : AI.think(pos, opt)), 30);
      if (!worker) return local();
      const id = ++reqId;
      waiting.set(id, { res, local });
      worker.postMessage({ id, kind, opt, b: pos.b, h0: pos.h[0], h1: pos.h[1], turn: pos.turn });
    });
  }
  const restartWorker = () => { if (worker) worker.terminate(); waiting.clear(); startWorker(); };

  /* ---------- 駒の絵 ---------- */
  function sprite(type, side, size) {
    const px = Math.max(16, Math.round(size));
    const mine = side === viewSide();
    const key = type + ':' + side + ':' + mine + ':' + px;
    let c = sprites.get(key);
    if (c) return c;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    c = document.createElement('canvas'); c.width = c.height = Math.round(px * dpr);
    const g = c.getContext('2d'); g.scale(c.width / px, c.width / px);
    const s = px, m = s / 2;
    const scale = type === 8 || type === 7 || type === 6 || type === 14 || type === 15 ? 1 : type === 1 || type === 9 ? 0.88 : 0.94;
    g.translate(m, m); g.scale(scale, scale); g.translate(-m, -m);
    const shape = () => { g.beginPath(); g.moveTo(s * 0.5, s * 0.04); g.lineTo(s * 0.82, s * 0.2); g.lineTo(s * 0.92, s * 0.94); g.lineTo(s * 0.08, s * 0.94); g.lineTo(s * 0.18, s * 0.2); g.closePath(); };
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = s * 0.07; g.shadowOffsetY = s * 0.04;
    shape(); g.fillStyle = '#c99a55'; g.fill(); g.restore();
    const wood = g.createLinearGradient(0, 0, s, s);
    wood.addColorStop(0, '#ffe9b8'); wood.addColorStop(0.55, '#eec27a'); wood.addColorStop(1, '#d9a35a');
    shape(); g.fillStyle = wood; g.fill();
    g.save(); shape(); g.clip(); g.strokeStyle = 'rgba(140,90,30,.18)'; g.lineWidth = 1;
    for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(s * i / 13, 0); g.bezierCurveTo(s * i / 13 + s * 0.05, s * 0.3, s * i / 13 - s * 0.05, s * 0.6, s * i / 13 + s * 0.02, s); g.stroke(); }
    g.restore();
    shape(); g.lineWidth = s * 0.028; g.strokeStyle = mine ? '#1c6fb8' : '#b3261b'; g.stroke(); // 自分は青、相手は赤
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const red = type > 8;
    g.fillStyle = red ? '#b3160a' : '#1c0f06';
    const label = type === 8 ? (side === 0 ? '玉将' : '王将') : NAME[type];
    const write = (ch, y, f, sx = 1) => { g.save(); g.translate(s * 0.5, y); g.scale(sx, 1); g.font = `${f}px ${BRUSH}`; g.fillText(ch, 0, 0); g.restore(); };
    if (type >= 10 && type <= 12) { write('成', s * 0.36, s * 0.3); write(label, s * 0.68, s * 0.42); }
    else if ([...label].length === 1) write(label, s * 0.57, s * 0.6);
    else { const [a, b] = [...label]; write(a, s * 0.36, s * 0.4, 1.08); write(b, s * 0.71, s * 0.4, 1.08); }
    sprites.set(key, c);
    return c;
  }
  // 画面に向きを合わせて描く。相手の駒は逆さ
  function piece(type, side, x, y, size, o = {}) {
    ctx.save();
    ctx.translate(x, y);
    if (o.rot) ctx.rotate(o.rot);
    if (side !== viewSide()) ctx.rotate(Math.PI);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    ctx.drawImage(sprite(type, side, size), -size / 2, -size / 2, size, size);
    ctx.restore();
  }
  let viewOver = null; // ふり返りの小さな盤を描くとき用
  const viewSide = () => (viewOver != null ? viewOver : G ? G.human : 0);

  /* ---------- 画面配置 ---------- */
  function layout() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth, H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cssv = getComputedStyle(document.documentElement);
    const st = parseFloat(cssv.getPropertyValue('--st')) || 0, sb = parseFloat(cssv.getPropertyValue('--sb')) || 0;
    const les = !!(G && G.lesson), talk = !les && store.settings.talk > 0;
    const portrait = H > W * 1.02, top = (les ? 8 : 52) + st + (portrait && talk ? 52 : 0), bottom = H - sb - (portrait && les ? Math.min(210, H * 0.27) : 0);
    const RATIO = 1.09;
    let l = { W, H, dpr, top, portrait: H > W * 1.02 };
    if (l.portrait) {
      const gauge = 24, chip = les ? 0 : 40;
      const cw = Math.min((W - 14) / 9, (bottom - top - gauge - chip - 14) / (9 * RATIO + 2.3));
      const ch = cw * RATIO, hh = cw * 1.1;
      const total = hh * 2 + gauge + ch * 9 + 14;
      const y0 = top + Math.max(0, (bottom - chip - top - total) / 2);
      l.cw = cw; l.ch = ch;
      l.bx = (W - cw * 9) / 2; l.by = y0 + hh + gauge + 6;
      l.hands = [];
      const foeRect = { x: l.bx, y: y0, w: cw * 9, h: hh }, myRect = { x: l.bx, y: l.by + ch * 9 + 8, w: cw * 9, h: hh };
      l.handMine = myRect; l.handFoe = foeRect; l.handCols = 7;
      l.gauge = { x: l.bx + 4, y: y0 + hh + 4, w: cw * 9 - 8, h: 12 };
      l.chipY = Math.min(myRect.y + hh + 6, bottom - chip);
    } else {
      const gauge = 24;
      let cw = (bottom - top - gauge - 16) / (9 * RATIO);
      cw = Math.min(cw, les ? (W - 270) / (9 + 4.9) : W / (9 + 4.9));
      const ch = cw * RATIO;
      l.cw = cw; l.ch = ch;
      const pw = les ? Math.min(380, W - cw * 13.9 - 26) : 0; l.panelW = pw; // 道場では盤を右に寄せて、左に説明を置く
      l.bx = les ? pw + 20 + cw * 2.42 + Math.max(0, (W - pw - 26 - cw * 13.9) / 2) : (W - cw * 9) / 2; l.by = top + gauge + Math.max(0, (bottom - top - gauge - ch * 9) / 2) - 2;
      const hw = cw * 2.2, gap = cw * 0.22;
      l.handFoe = { x: l.bx - gap - hw, y: l.by, w: hw, h: ch * 4.6 };
      l.handMine = { x: l.bx + cw * 9 + gap, y: l.by + ch * 9 - ch * 4.6, w: hw, h: ch * 4.6 };
      l.handCols = 2;
      l.gauge = { x: l.bx + 4, y: l.by - 19, w: cw * 9 - 8, h: 12 };
      l.chipY = l.handFoe.y + l.handFoe.h + 10;
    }
    L = l;
    const T = $('talk').style, P = $('lesson').style, px = v => v + 'px';
    if (l.portrait) { Object.assign(T, { left: '8px', right: '8px', top: px(52 + st), width: 'auto', height: '50px' }); Object.assign(P, { left: '0', right: '0', top: px(bottom + 4), bottom: '0', width: 'auto', maxHeight: 'none' }); }
    else { const x = l.handMine.x, w = Math.min(W - x - 10, 300); Object.assign(T, { left: px(x), right: 'auto', top: px(l.by), width: px(w), height: px(Math.min(150, Math.max(64, l.handMine.y - l.by - 12))) }); Object.assign(P, { left: '10px', right: 'auto', width: px(l.panelW || 300), top: px(l.by), bottom: 'auto', height: 'auto', maxHeight: px(l.ch * 9) }); }
    sprites.clear();
    FX.resize(W, H, l.cw);
    const chipEl = $('chip');
    if (l.portrait) Object.assign(chipEl.style, { left: '50%', top: l.chipY + 'px', transform: 'translateX(-50%)', maxWidth: '96vw', width: 'max-content' });
    else Object.assign(chipEl.style, { left: (l.handFoe.x + l.handFoe.w / 2) + 'px', top: l.chipY + 'px', transform: 'translateX(-50%)', maxWidth: l.handFoe.w + 'px', width: 'auto' });
  }

  const vis = i => (viewSide() ? 80 - i : i);
  function center(sq) {
    const v = vis(sq);
    return [L.bx + (v % 9 + 0.5) * L.cw, L.by + (((v / 9) | 0) + 0.5) * L.ch];
  }
  const squareAt = (x, y) => {
    const c = Math.floor((x - L.bx) / L.cw), r = Math.floor((y - L.by) / L.ch);
    return c < 0 || c > 8 || r < 0 || r > 8 ? -1 : vis(r * 9 + c);
  };
  function handSlots(side) {
    const rect = side === viewSide() ? L.handMine : L.handFoe;
    const types = [7, 6, 5, 4, 3, 2, 1];
    const pos = G.pos;
    if (side && G.lesson && G.lesson.q) return [];
    const have = types.filter(t => pos.h[side][t] > 0);
    const size = L.cw * 0.96;
    return have.map((t, i) => {
      let x, y;
      if (L.handCols === 7) x = rect.x + (i + 0.5) * rect.w / 7, y = rect.y + rect.h / 2;
      else {
        const col = i % 2, row = (i / 2) | 0;
        x = rect.x + (col + 0.5) * rect.w / 2;
        y = side === viewSide() ? rect.y + rect.h - (row + 0.5) * L.ch * 1.1 : rect.y + (row + 0.5) * L.ch * 1.1;
      }
      return { t, x, y, size, n: pos.h[side][t] };
    });
  }
  function handPoint(side, type) {
    const s = handSlots(side).find(h => h.t === type);
    if (s) return [s.x, s.y];
    const r = side === viewSide() ? L.handMine : L.handFoe;
    return [r.x + r.w / 2, r.y + r.h / 2];
  }

  /* ---------- 対局の準備 ---------- */
  // 「遊びはじめた」の記録。計測のタグが入っている GitHub 版だけで動く
  const count = (mode, more) => { if (window.gtag) window.gtag('event', 'play_shogi', { mode, ...more }); };
  function newGame(opt, moves = []) {
    gen++; restartWorker(); FX.clear();
    count(moves.length ? 'resume' : 'match', { level: opt.level });
    const human = opt.human;
    G = {
      pos: E.Pos.initial(), human, level: opt.level, hist: [], over: null, busy: false,
      cpuPlan: opt.cpuPlan || CPU_PLANS[(Math.random() * CPU_PLANS.length) | 0], cpuIdx: 0,
      target: null, targetIdx: 0, lastMove: 0, score: 0, shown: 0.5, hint: 0, plan: null, danger: [], barriers: new Map(), celebrated: new Set(), keys: [], checks: [],
      said: new Set(), prev: null, phase: 0, log: [], evals: opt.evals || {}, marks: null, level: opt.level,
    };
    talkOff();
    sel = chooser = anim = drag = demo = settle = null; pend = []; quietAt = 0; bumps.clear(); fast = false; introEnd = 0;
    G.keys.push(G.pos.key());
    for (const m of moves) applySilent(m);
    syncBarriers(true);
    hideSheets();
    analyze();
    save();
    layout();
    if (!moves.length) {
      intro();
    }
    if (G.pos.turn !== G.human) setTimeout(() => { if (G && !G.busy) cpuTurn(); }, moves.length ? 200 : 2300);
    else afterTurnInfo();
  }
  // 駒が一斉に降ってきて、法螺貝と太鼓で始まる
  function intro() {
    const cy = L.by + L.ch * 4.5, my = gen;
    if (!store.settings.short) {
      introEnd = clock + 1.15;
      for (let q = 0; q < 81; q++) if (G.pos.b[q]) { const v = vis(q), col = v % 9, row = (v / 9) | 0; bumps.set(q, { t0: clock + 0.08 + Math.abs(col - 4) * 0.075 + (row < 4 ? row : 8 - row) * 0.09, h: 7, fall: true }); }
      for (let i = 0; i < 6; i++) FX.at(0.24 + i * 0.09, () => { SND.dodo(i); FX.shake(4 + i); });
    }
    const d = store.settings.short ? 0 : 0.95;
    SND.start();
    FX.at(d, () => {
      if (my !== gen) return;
      FX.stamp('開戦', L.W / 2, cy, L.cw * 2.6, '#fff4da', '#7a1408', 1.4);
      FX.slash(L.W / 2, cy, -0.25, L.W * 1.1, '#ffb050', 0.05, 0.5); FX.slash(L.W / 2, cy, 0.3, L.W * 1.1, '#ff5a30', 0.14, 0.4);
      FX.focus(L.W / 2, cy, 0.5, '#ffe9c0', 0.5, 3); FX.quake(L.W / 2, cy, 0.9); FX.shake(18); SND.impact(1.3);
      FX.sparks(L.W / 2, cy, 50); FX.dust(L.W / 2, cy, 20, { v1: 7 });
    });
  }
  function record(m) {
    const pos = G.pos, side = pos.turn;
    const u = pos.make(m);
    G.hist.push({ m, u, cpuIdx: G.cpuIdx, targetIdx: G.targetIdx, lastMove: G.lastMove, prev: G.prev, phase: G.phase });
    G.lastMove = m;
    G.keys.push(pos.key());
    G.checks.push(pos.inCheck(1 - side));
    return u;
  }
  function applySilent(m) {
    const side = G.pos.turn;
    if (!G.pos.legal().includes(m)) return;
    bookAdvance(side, m);
    const before = G.pos.clone();
    record(m); remark(before, m, true);
    for (let s = 0; s < 2; s++) for (const c of CASTLE.completed(G.pos, s)) G.celebrated.add(s + c.id);
    judgeEnd();
  }
  function bookAdvance(side, m) {
    if (G.lesson) return;
    if (side !== G.human) { const b = CASTLE.bookMove(G.pos, G.cpuPlan, side, G.cpuIdx); if (b && b.move && (b.move & 0x3fff) === (m & 0x3fff)) G.cpuIdx = b.index + 1; }
    else if (G.target) { const b = CASTLE.bookMove(G.pos, G.target, side, G.targetIdx); if (b && b.move && (b.move & 0x3fff) === (m & 0x3fff)) G.targetIdx = b.index + 1; }
  }
  function save() {
    if (!G || G.lesson) return;
    store.save = G.over ? null : { moves: G.hist.map(h => h.m), human: G.human, level: G.level, cpuPlan: G.cpuPlan, target: G.target, evals: G.evals };
    persist();
  }
  function judgeEnd() {
    const pos = G.pos;
    if (G.lesson && G.lesson.q && pos.turn === 0) return null; // 詰め将棋では、攻め方の手がなくなっても終わりにしない
    if (!pos.hasLegal()) return (G.over = { winner: 1 - pos.turn, why: 'mate' });
    const key = G.keys[G.keys.length - 1];
    const seen = [];
    G.keys.forEach((k, i) => { if (k === key) seen.push(i); });
    if (seen.length >= 4) {
      // 連続王手の千日手は王手した側の負け
      const from = seen[0];
      for (const s of [0, 1]) {
        let all = true;
        for (let i = from; i < G.checks.length; i++) if (i % 2 === s && !G.checks[i]) all = false;
        if (all) return (G.over = { winner: 1 - s, why: 'rep' });
      }
      return (G.over = { winner: -1, why: 'rep' });
    }
    return null;
  }

  /* ---------- 指し手の演出 ---------- */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // 技の舞台を用意して、当たるまで→盤の更新→着弾 を通しで演じる
  async function perform(o) {
    const { type, side, from, to, cap, drop } = o, [x1, y1] = center(to), [x0, y0] = drop ? o.start : center(from);
    const len = Math.hypot(x1 - x0, y1 - y0) || 1, mine = side === viewSide(), base = L.cw * 0.96, hi = L.cw * 2;
    const a = vis(from < 81 ? from : to), b = vis(to), raw = cap ? E.rawType(cap) : 0;
    const c = {
      type, side, from, to, cap, drop, x0, y0, x1, y1, len, ux: (x1 - x0) / len, uy: (y1 - y0) / len, ang: Math.atan2(y1 - y0, x1 - x0),
      n: drop ? 1 : Math.max(1, Math.abs(a % 9 - b % 9), Math.abs(((a / 9) | 0) - ((b / 9) | 0))), U: L.cw, color: mine ? MINE : FOE, combo: o.combo || 0,
      major: [6, 7, 14, 15].includes(cap), vic: null, board: { x: L.bx, y: L.by, w: L.cw * 9, h: L.ch * 9 },
      victim: cap && { img: sprite(cap, 1 - side, hi), img2: sprite(raw, side, hi), rot2: mine ? 0 : Math.PI, flip: mine, size: base, hand: handPoint(side, raw) },
      draw(g, x, y, d = {}) {
        const h = d.h || 0, s = base * (d.s ?? 1) * (1 + h * 0.14);
        g.save();
        if (d.shadow !== false && h > 0.05) { g.fillStyle = `rgba(20,8,0,${0.42 / (1 + h * 0.35)})`; g.beginPath(); g.ellipse(x + h * L.cw * 0.06, y + L.cw * 0.22, base * (0.44 + h * 0.05), base * (0.28 + h * 0.03), 0, 0, TAU); g.fill(); }
        g.globalAlpha = clamp(d.alpha ?? 1); g.translate(x, y - h * L.cw); g.rotate((d.rot || 0) + (mine ? 0 : Math.PI)); g.scale(d.sx ?? 1, d.sy ?? 1);
        g.drawImage(sprite(type, side, hi), -s / 2, -s / 2, s, s); g.restore();
      },
      seg(dur, fn) {
        if (!o.alive()) return new Promise(() => {}); // 対局がやり直されたら、ここで止める
        return new Promise(res => { anim = { c, from, side, hideHand: drop ? type : 0, t0: clock, dur, fn, res }; });
      },
    };
    let show = 0;
    if (c.major && !store.settings.short) { show = MOVES.pick('major', ['break', 'cut', 'bang']); c.fling = show === 'break' ? 'screen' : show === 'cut' ? 'halves' : null; }
    const r = await MOVES.TECH[o.tech || MOVES.choose(c, store.settings.short)].go(c);
    if (!o.alive()) return new Promise(() => {});
    o.commit();
    anim = null;
    settle = { sq: to, t0: clock, dur: r.glide || 0.22, dx: r.glide ? x0 - x1 : 0, dy: r.glide ? y0 - y1 : 0, p: r.kind === 'step' ? 0.12 : 0.34 };
    const T = MOVES.land(c, r);
    if (cap) pend.push({ side, type: raw, until: clock + T });
    quietAt = clock + Math.max(T, show === 'break' ? 1.35 : show ? 1.1 : 0) + (cap ? 0.05 : 0);
    if (show) {
      FX.stamp(cap === 7 || cap === 15 ? '飛車斬り' : '角斬り', L.W / 2, L.by + L.ch * 4.5, L.cw * 1.55, '#ffe9a8', '#5a0c02', 1.25, 0.12);
      SND.explosion(1.4); SND.hitChord(0.08);
      if (show === 'break') FX.at(0.3, () => { FX.screenBreak(L.W / 2, L.H * 0.45); SND.glass(1.4); });
      if (show === 'cut') FX.at(0.09, () => { FX.screenCut(x1, y1, rand(-0.6, 0.6), '#ff7a3a'); SND.slash(0, 1.3); });
      if (show === 'bang') FX.at(0.12, () => { FX.ring(x1, y1, L.cw * 7, '#ffcf4a', 0.8, 0.7); FX.burst(x1, y1, { n: 70, color: ['#fff', '#ffb040', '#ff4020'], v1: 16, r1: 0.3 }); SND.explosion(1.6); FX.quake(x1, y1, 1.6); FX.shake(26); });
    }
    return { c, r, T };
  }

  async function playMove(m) {
    const my = gen, pos = G.pos;
    const from = m & 127, to = (m >> 7) & 127, prom = m >> 14, side = pos.turn, drop = from >= 81;
    const type = drop ? from - 80 : pos.b[from] & 15;
    const cap = drop ? 0 : pos.b[to] & 15;
    const wasCheck = pos.inCheck(side);
    G.busy = true; sel = null; chooser = null; G.hint = 0; G.plan = null; G.danger = [];
    $('chip').hidden = true; if (!G.lesson) G.marks = null;
    bookAdvance(side, m);
    const before = pos.clone();
    G.combo = cap ? (G.combo || 0) + 1 : 0;
    await perform({ type, side, from, to, cap, drop, start: drop && handPoint(side, type), combo: G.combo - 1, commit: () => record(m), alive: () => my === gen });
    if (my !== gen) return;
    if (cap && (prom || !store.settings.short)) await wait(prom ? 480 : 220);
    if (my !== gen) return;

    if (prom) await promotion(to, type, side, () => my === gen);
    if (my !== gen) return;
    if (!G.lesson || G.lesson.castle) await castleEvents(side);
    if (my !== gen) return;
    if (!G.lesson) remark(before, m);

    const inCheck = pos.inCheck(pos.turn);
    const over = judgeEnd();
    if (inCheck && !over) check(to, pos.turn);
    else if (wasCheck && !inCheck) {
      const k = pos.king[side];
      if (k >= 0) { const [kx, ky] = center(k); FX.ring(kx, ky, L.cw * 1.8, '#9fe8ff', 0.7, 0.3); SND.shimmer(); }
    }
    G.busy = false; fast = false;
    if (G.lesson) { if (over) await lessonMate(over); return; }
    save();
    if (over) { await finale(over); return; }
    analyze();
    if (pos.turn !== G.human) cpuTurn(); else afterTurnInfo();
  }

  async function promotion(sq, from, side, alive = () => true) {
    const to = from + 8, [x, y] = center(sq);
    const big = from === 7 || from === 6;
    const info = from === 7 ? { text: '龍王', motif: 'ryu', color: '#ffb02e', color2: '#a51608', dur: 2.7, volt: false }
      : from === 6 ? { text: '龍馬', motif: 'uma', color: '#6ad0ff', color2: '#2a22a8', dur: 2.6, volt: true }
      : from === 1 ? { text: 'と金', motif: 'tokin', color: '#ffd23a', color2: '#8a4a00', dur: 1.7 }
      : from === 4 ? { text: '成銀', color: '#dbeaff', color2: '#3a5a8a', dur: 1.3 }
      : from === 3 ? { text: '成桂', color: '#8dffb0', color2: '#0f6a42', dur: 1.3 }
      : { text: '成香', color: '#ffb0d0', color2: '#8a1a4a', dur: 1.3 };
    // 同じ成りが2回目からは短く
    const again = G.celebrated.has(side + 'p' + from);
    G.celebrated.add(side + 'p' + from);
    const lite = store.settings.short;
    FX.pillar(x, y, info.color, 0.9, 1.6); FX.seal(x, y, big ? 2.4 : 1.6, info.color, 0.9);
    FX.burst(x, y, { n: 30, color: ['#fff', info.color], v1: 7, g: -2 });
    SND.aura(0.5); FX.dim(0.6, 0.6);
    if (!lite) {
      FX.zoom(x, y, big ? 1.35 : 1.2, { in: 0.4, hold: 0.15, out: 0.2, r: 0.03 });
      const pre = big ? '' : MOVES.pick('pro', ['bolt', 'wind', 'fire']);
      // 飛は縦横のレーザー、角は斜めの雷が駒に流れ込む
      if (big) for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + (from === 6 ? TAU / 8 : 0), fx = x + Math.cos(a) * L.cw * 13, fy = y + Math.sin(a) * L.cw * 13; FX.at(i * 0.09, () => { if (from === 6) { FX.lightning(fx, fy, x, y, '#8f7bff', 0.5); FX.lightning(fx, fy, x, y, '#6ad0ff', 0.35); SND.zap(0, 1.1); } else { FX.beam(fx, fy, x, y, '#ff3048', 0.55, 0.5); SND.zap(0, 1); } FX.sparks(x, y, 14, ['#fff', info.color]); FX.shake(8 + i * 3); FX.quake(x, y, 0.4); }); }
      if (pre === 'bolt') for (let i = 0; i < 3; i++) FX.at(i * 0.13, () => { FX.lightning(x + rand(-3, 3) * L.cw, -20, x, y, info.color, 0.4); SND.zap(0, 1.1); FX.shake(10); FX.sparks(x, y, 14, ['#fff', info.color]); });
      if (pre === 'wind') { FX.tornado(x, y + L.ch * 0.3, 4.5, 0.75, info.color); SND.wind(0.7); }
      if (pre === 'fire') { SND.fire(0.6); for (let i = 0; i < 9; i++) FX.at(i * 0.05, () => { const a = i / 9 * TAU; FX.pillar(x + Math.cos(a) * L.cw * 1.3, y + Math.sin(a) * L.cw * 1.3, info.color, 0.5, 0.6); }); }
    } else SND.shimmer();
    await wait(lite ? 240 : 540);
    if (!alive()) return;
    const evolve = !big || lite ? 0 : again ? 0.62 : 1.25;
    const during = (t, f) => FX.at(t, () => { if (FX.busy) f(); }); // 途中で飛ばされたら鳴らさない
    if (evolve) {
      SND.charge(evolve); SND.aura(evolve);
      for (const q of again ? [0.1, 0.5] : [0.05, 0.36, 0.6, 0.78, 0.9]) during(evolve * q, () => { SND.heart(0, 0.8 + q * 0.4); SND.crack(0.02, 0.7 + q * 0.5); FX.shake(5 + q * 16); if (from === 6) SND.zap(0.03, 0.9); });
    } else { SND.whoosh(); if (big) (from === 7 ? SND.roar : SND.neigh)(0.15); }
    if (!lite && !evolve) SND.riff((Math.random() * 4) | 0);
    await FX.cutin({
      text: info.text, color: info.color, color2: info.color2, edge: side === viewSide() ? MINE : FOE,
      motif: again || store.settings.short ? (big && !store.settings.short ? info.motif : null) : info.motif,
      dur: store.settings.short ? 1.1 : again ? Math.min(info.dur, 1.6) : info.dur,
      sprite: sprite(to, viewSide(), L.cw * 3.2), flipFrom: sprite(from, viewSide(), L.cw * (evolve ? 5 : 3.2)), evolve, volt: info.volt,
      onBurst: () => { SND.glass(1.4); SND.explosion(1.6); if (from === 6) SND.thunder(); FX.hitstop(0.05); during(0.25, () => SND.riff((Math.random() * 4) | 0)); during(again ? 0.35 : 0.78, () => { (from === 7 ? SND.roar : SND.neigh)(); if (from === 7) SND.fire(1); else SND.thunder(0.1); FX.shake(20); }); },
      onHit: () => { SND.explosion(1.1); SND.hitChord(); },
    });
    if (!alive()) return;
    SND.impact(1.2); FX.quake(x, y, big ? 1.4 : 0.9); FX.crater(x, y, big ? 1.7 : 1.1, { hot: info.color }); FX.star(x, y, big ? 2.6 : 1.8, '#fff', info.color, 0.24); FX.rocks(x, y, big ? 26 : 12); FX.dust(x, y, 14);
    if (big && !lite) {
      // 龍は盤のまわりをひと巡り、馬は羽を散らして駆け抜ける
      const bx = L.bx + L.cw * 4.5, by = L.by + L.ch * 4.5, a0 = Math.atan2(y - by, x - bx);
FX.dim(0.5, 1.5); const far = L.cw * 14;
      if (from === 7) { // 縦横にレーザーが走り、龍が盤を巡る
        SND.roar(); SND.fire(1.2); SND.beam(0.4); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; FX.beam(x, y, x + Math.cos(a) * far, y + Math.sin(a) * far, '#ff3048', 0.85, 0.6); }
        const turn = Math.PI * 1.5 - ((a0 % TAU) + TAU) % TAU + (((a0 % TAU) + TAU) % TAU > Math.PI * 0.7 ? TAU : 0); // 盤の上端まで回って
        FX.serpent(u => { const v = Math.min(1, u / 0.74), a = a0 + v * turn, e = Math.min(1, v * 5), px = lerp(x, bx + Math.cos(a) * L.cw * 4.1, e), py = lerp(y, by + Math.sin(a) * L.ch * 4.1, e), w = Math.max(0, (u - 0.74) / 0.26); // 右上の空へ抜けていく
          return [px + w * L.cw * 9, py - w * w * L.cw * 7]; }, 1.9, { size: 1.75, len: 0.5 });
      } else { // 斜めに雷が走り、龍馬が盤の端で跳ね返りながら駆け抜ける
        SND.neigh(); SND.thunder(); SND.gallop(0.2); SND.gallop(0.5); SND.gallop(0.8); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; for (const [c, d] of [['#8f7bff', 0.8], ['#6ad0ff', 0.65], ['#ffe95a', 0.4]]) FX.lightning(x, y, x + Math.cos(a) * far, y + Math.sin(a) * far, c, d); }
        const x0 = L.bx + L.cw * 0.6, x1 = L.bx + L.cw * 8.4, d = x < bx ? 1 : -1, h = y > by ? -1 : 1, pts = [[x, y]]; let px = x, py = y, dir = d, dv = h;
        for (let i = 0; i < 3; i++) { const tx = dir > 0 ? x1 : x0, run = Math.abs(tx - px); let ny = py + dv * run * 0.75; if (ny < L.by + L.ch * 0.5 || ny > L.by + L.ch * 8.5) { dv = -dv; ny = clamp(py + dv * run * 0.75, L.by + L.ch * 0.5, L.by + L.ch * 8.5); } px = tx; py = ny; pts.push([px, py]); dir = -dir; } pts.push([px + dir * L.cw * 7, py - L.cw * 15]);
        const ls = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = ls.reduce((a, b) => a + b, 0);
        FX.serpent(u => { let r = clamp(u) * all; for (let i = 0; i < ls.length; i++) { if (r <= ls[i] || i === ls.length - 1) { const q = r / ls[i]; return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; } r -= ls[i]; } }, 1.6, { size: 1.8, len: 0.3, beast: 'horse' });
        let acc = 0; for (let i = 1; i < 4; i++) { acc += ls[i - 1]; const p = pts[i]; FX.at(acc / all * 1.6 / 1.3, () => { SND.zap(0, 1); SND.dodo(i + 3); FX.lightning(p[0] + rand(-2, 2) * L.cw, -20, p[0], p[1], '#8f7bff', 0.4); FX.sparks(p[0], p[1], 16, ['#fff', '#6ad0ff', '#ffe95a']); FX.star(p[0], p[1], 1.3, '#fff', '#6ad0ff', 0.18); FX.shake(10); FX.quake(p[0], p[1], 0.6); }); }
      }
      quietAt = clock + 1.5;
    }
    FX.ring(x, y, L.cw * 2.4, info.color, 0.7, 0.4);
    FX.burst(x, y, { n: 45, color: ['#fff', info.color, info.color2], v1: 8 });
    FX.shake(9);
  }

  function rectOf(c, side) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [, s] of CASTLE.partsFor(c, side)) { const [x, y] = center(s); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const px = L.cw * 0.56, py = L.ch * 0.56;
    return { x: x0 - px, y: y0 - py, w: x1 - x0 + px * 2, h: y1 - y0 + py * 2 };
  }
  function syncBarriers(silent) {
    const gone = [];
    const nowSet = new Map();
    for (let s = 0; s < 2; s++) for (const c of CASTLE.completed(G.pos, s)) nowSet.set(s + c.id, { c, side: s });
    for (const [k, v] of G.barriers) if (!nowSet.has(k)) { gone.push(v); G.barriers.delete(k); }
    const made = [];
    for (const [k, v] of nowSet) if (!G.barriers.has(k)) { G.barriers.set(k, { ...v, born: silent ? clock - 5 : clock }); made.push({ ...v, key: k }); }
    return { made, gone };
  }
  async function castleEvents(mover) {
    const before = new Set(G.barriers.keys());
    const { made, gone } = syncBarriers(false);
    for (const b of gone) {
      // 上の囲いに進化したときは、割れずに消える
      if (made.some(m => m.side === b.side)) continue;
      FX.shatter(rectOf(b.c, b.side), b.c.color);
      SND.shatter(); FX.shake(8);
      const r = rectOf(b.c, b.side);
      FX.stamp('崩', r.x + r.w / 2, r.y + r.h / 2, L.cw * 1.6, '#ff8a70', '#240402', 1.0);
      await wait(420);
    }
    for (const v of made) {
      const r = rectOf(v.c, v.side), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      if (G.celebrated.has(v.key)) { FX.ring(cx, cy, r.w, v.c.color, 0.7, 0.3); SND.shimmer(); continue; }
      G.celebrated.add(v.key);
      if (v.side === G.human) { store.found[v.c.id] = true; persist(); }
      if (G.target === v.c.id && v.side === G.human) { G.target = null; G.targetIdx = 0; }
      await castleCutin(v.c, v.side);
    }
  }
  // 囲いの駒が順に ドン・ドン・ドン と踏み鳴らす
  async function formation(c, side) {
    if (store.settings.short) return;
    const ps = CASTLE.partsFor(c, side), gap = 0.1; FX.dim(0.42, ps.length * gap + 0.4);
    ps.forEach(([, s], i) => {
      bumps.set(s, { t0: clock + i * gap, h: 1.5 });
      const [x, y] = center(s);
      FX.at(i * gap + 0.2, () => { SND.dodo(i + 1); SND.taiko(0, 0.7 + i * 0.05); FX.star(x, y, 1.2, '#fff', c.color, 0.18); FX.ring(x, y, L.cw * 1.3, c.color, 0.4, 0.24); FX.dust(x, y + L.ch * 0.3, 6); FX.rocks(x, y, 4); FX.shake(5 + i * 2); });
    });
    await wait((ps.length * gap + 0.3) * 1000);
    const r = rectOf(c, side); FX.quake(r.x + r.w / 2, r.y + r.h / 2, 1.1); FX.focus(r.x + r.w / 2, r.y + r.h / 2, 0.3, c.color, 0.7, 2.6); SND.impact(1.2); FX.shake(16);
    await wait(180);
  }
  // 守り神の声。姿が吼える瞬間に合わせる
  const VOICE = { anaguma: () => SND.roar(), furianaguma: () => SND.roar(), kinmusou: () => { SND.roar(); SND.gong(0, 0.4); }, yagura: () => { SND.horn(); SND.taiko(0, 1); }, mino: () => { SND.cry(0, 0.8); SND.fire(0.9); }, takamino: () => SND.cry(0, 1.25), ginkan: () => { SND.zing(); SND.aura(0.6); SND.gong(0, 0.35); }, funagakoi: () => { SND.wind(1); SND.fire(0.8); SND.horn(0.1); }, hidarimino: () => { SND.cry(0, 1); SND.shimmer(); }, gangi: () => { SND.wind(0.9); for (let i = 0; i < 5; i++) SND.swish(i * 0.07); } };
  function voiceOf(c) { FX.at((store.settings.short ? 1.4 : 2.7) * 0.37, () => { if (FX.busy) VOICE[c.id](); }); }
  async function castleCutin(c, side) {
    await formation(c, side);
    SND.whoosh(0, 1.3); SND.riff(CASTLE.LIST.indexOf(c));
    voiceOf(c);
    await FX.cutin({
      text: c.name, motif: c.id, color: c.color, color2: c.color2, edge: side === viewSide() ? MINE : FOE, dur: store.settings.short ? 1.4 : 2.7,
      sprite: sprite(8, side, L.cw * 3), onHit: () => { SND.explosion(1.2); SND.hitChord(); SND.fanfare(); },
    });
    const r = rectOf(c, side), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const b = G.barriers.get(side + c.id);
    if (b) b.born = clock;
    FX.ring(cx, cy, Math.max(r.w, r.h) * 1.3, c.color, 0.8, 0.4);
    for (const [, s] of CASTLE.partsFor(c, side)) { const [x, y] = center(s); FX.pillar(x, y, c.color, 0.8, 0.7); }
    FX.burst(cx, cy, { n: 60, color: ['#fff', c.color], v1: 9, area: L.cw, g: -1.5, l1: 1.4 });
    SND.shimmer(0.05); SND.gong(0, 0.4); SND.impact(1.1); FX.quake(cx, cy, 1); FX.shake(14);
    await wait(500);
  }

  function check(fromSq, side) {
    const k = G.pos.king[side];
    const [kx, ky] = center(k);
    const atk = G.pos.attackers(k, 1 - side);
    const col = side === G.human ? '#ff4a30' : '#4ab8ff', U = L.cw;
    FX.dim(0.5, 0.75);
    const how = store.settings.short ? 'bolt' : MOVES.pick('check', ['bolt', 'chain', 'sword', 'claw']);
    if (how === 'bolt') { for (const a of atk) { const [x, y] = center(a); FX.lightning(x, y, kx, ky, col, 0.8); FX.lightning(x, y, kx, ky, '#ffe95a', 0.5); } SND.thunder(); }
    if (how === 'chain') { // 四方から鎖が伸びて玉を縛る
      SND.chain(); SND.chain(0.18); SND.impact(0.9, 0.24);
      const D = Math.hypot(L.W, L.H) * 0.7, as = Array.from({ length: 7 }, (_, i) => i / 7 * TAU + 0.3);
      FX.add(1.05, (g, k, t) => { const q = easeOut(k * 4.5), a1 = 1 - easeIn((k - 0.65) / 0.35); for (const a of as) { const n = Math.ceil(D / (U * 0.36)); for (let i = 0; i < n; i++) { const d = D * (1 - q) + U * 0.55 + i * U * 0.36; if (d > D) break; g.save(); g.globalAlpha = a1; g.translate(kx + Math.cos(a) * d, ky + Math.sin(a) * d); g.rotate(a); g.lineWidth = U * 0.1; g.strokeStyle = '#160a0c'; g.beginPath(); g.ellipse(0, 0, U * 0.24, i % 2 ? U * 0.05 : U * 0.13, 0, 0, TAU); g.stroke(); g.lineWidth = U * 0.055; g.strokeStyle = i % 2 ? '#fff' : col; g.stroke(); g.restore(); } } const w = U * (0.6 + 0.05 * Math.sin(t * 40)); g.globalAlpha = a1; g.strokeStyle = col; g.lineWidth = U * 0.1; if (q > 0.95) { g.beginPath(); g.arc(kx, ky, w, 0, TAU); g.stroke(); } });
      FX.at(0.24, () => { FX.shake(16); FX.sparks(kx, ky, 26, ['#fff', col]); });
    }
    if (how === 'sword') { // 光の剣が玉のまわりに突き立つ
      const n = 8; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2, d = i * 0.045; FX.at(d + 0.1, () => { SND.zing(0, 0.8); SND.jab(i % 4); FX.shake(7); FX.sparks(kx + Math.cos(a) * U * 0.8, ky + Math.sin(a) * U * 0.8, 6, ['#fff', col]); });
        FX.add(0.95 - d, (g, k, t) => { const q = easeIn(clamp(t / 0.1)), r = U * (0.72 + (1 - q) * 6); g.translate(kx + Math.cos(a) * r, ky + Math.sin(a) * r); g.rotate(a); g.globalAlpha = 1 - easeIn((k - 0.6) / 0.4); g.globalCompositeOperation = 'lighter'; FX.dot(g, U, 0, U * 1.1, col, 0.5); g.globalCompositeOperation = 'source-over'; g.fillStyle = col; FX.poly(g, [[-U * 0.12, 0], [U * 0.25, -U * 0.17], [U * 1.7, -U * 0.13], [U * 1.7, U * 0.13], [U * 0.25, U * 0.17]]); g.fill(); g.fillStyle = '#fff'; FX.poly(g, [[-U * 0.05, 0], [U * 0.3, -U * 0.07], [U * 1.65, -U * 0.05], [U * 1.65, U * 0.05], [U * 0.3, U * 0.07]]); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(U * 1.68, -U * 0.36, U * 0.13, U * 0.72); g.fillRect(U * 1.8, -U * 0.07, U * 0.5, U * 0.14); }, 'over', d); }
      SND.impact(1, 0.1);
    }
    if (how === 'claw') { // 巨大な爪
      SND.roar(); SND.slash(0.12, 1.3); SND.impact(1.1, 0.14);
      for (let i = -1; i <= 1; i++) FX.slash(kx + i * U * 0.9, ky, 1.9 + i * 0.08, U * 8, i ? col : '#fff', 0.1 + (i + 1) * 0.03, 0.55);
      FX.at(0.14, () => { FX.shake(18); FX.sparks(kx, ky, 30, ['#fff', col]); FX.rocks(kx, ky, 12); });
    }
    FX.focus(kx, ky, 0.55, side === G.human ? '#ffd0c0' : '#d0ecff', 0.55, 2.4); FX.zoom(kx, ky, 1.12, { in: 0.1, hold: 0.2, out: 0.35, r: 0.015 }); FX.quake(kx, ky, 0.6);
    SND.hitChord(0.1, 0.8); quietAt = Math.max(quietAt, clock + 0.95);
    FX.flash(side === G.human ? '#ff1500' : '#bfe4ff', 0.3, 0.45);
    FX.ring(kx, ky, L.cw * 2.2, '#ff5a3a', 0.6, 0.35);
    FX.stamp('王手', L.W / 2, L.by + L.ch * (vis(k) < 45 ? 6.4 : 2.6), L.cw * 2.1, '#fff1d8', side === G.human ? '#8c0f05' : '#0c3f7a', 1.05);
    FX.shake(9);
  }

  async function finale(over) {
    const my = gen;
    G.busy = true;
    store.save = null; store.last = { moves: G.hist.map(h => h.m), human: G.human, evals: G.evals, winner: over.winner, why: over.why, level: G.level }; persist(); talkOff();
    const loserSide = over.winner < 0 ? -1 : 1 - over.winner;
    const win = over.winner === G.human;
    if (over.winner >= 0 && G.pos.king[loserSide] >= 0) {
      const [kx, ky] = center(G.pos.king[loserSide]);
      const lite = store.settings.short || over.why === 'resign';
      SND.taiko(0, 1.1); SND.taiko(0.45, 1.2); SND.aura(0.9); FX.dim(0.62, lite ? 1 : 2.4);
      FX.zoom(kx, ky, 1.55, { in: 0.8, hold: lite ? 0.1 : 1.0, out: 0.35 });
      FX.ring(kx, ky, L.cw * 3, '#ff3a20', 0.45, 0.3); FX.ring(kx, ky, L.cw * 3, '#ff3a20', 0.45, 0.3, 0.45);
      await wait(900);
      if (my !== gen) return;
      if (!lite) { // 乱れ斬り → 静寂 → 画面ごと一刀両断
        for (let i = 0; i < 9; i++) { SND.zing(0, 0.9); SND.jab(i % 5); FX.slash(kx + rand(-0.4, 0.4) * L.cw, ky + rand(-0.4, 0.4) * L.cw, i * 2.3 + rand(-0.3, 0.3), L.cw * rand(5, 9), i % 2 ? '#ffd070' : '#fff', 0, 0.3); FX.sparks(kx, ky, 9); FX.shake(9); await wait(66); if (my !== gen) return; }
        await wait(330); SND.hyoshigi(); await wait(200);
        if (my !== gen) return;
        FX.screenCut(kx, ky, -0.5, '#ff5a2a', 0.9); FX.invert(0.07); SND.thunder();
      }
      SND.slash(0, 1.4); SND.explosion(1.6, 0.1);
      FX.slash(kx, ky, -0.5, Math.hypot(L.W, L.H) * 2, '#ff6a3a', 0, 0.9);
      FX.slash(kx, ky, 0.65, Math.hypot(L.W, L.H) * 2, '#ffd070', 0.14, 0.8);
      FX.flash('#fff', 0.45, 0.4, 0.1); FX.shake(26);
      FX.burst(kx, ky, { n: 120, color: ['#fff', '#ffb040', '#ff4020'], v1: 16, l1: 1.6 });
      FX.quake(kx, ky, 2); FX.crater(kx, ky, 2.4, { hot: '#ff6a10', life: 3 }); FX.rocks(kx, ky, 50, { v1: 18 }); FX.dust(kx, ky, 30, { v1: 9 });
      await wait(lite ? 520 : 760);
      if (my !== gen) return;
      if (!lite) { FX.screenBreak(kx, ky, 1.2); SND.glass(1.4); SND.impact(1.4); await wait(700); if (my !== gen) return; }
      if (over.why === 'mate') await FX.cutin({ text: '詰み', color: win ? '#ffd23a' : '#b8c4ff', color2: win ? '#9a1a06' : '#1a1a50', dur: 2.0, motif: win ? 'ryu' : null, sprite: sprite(8, loserSide, L.cw * 3), onHit: () => { SND.explosion(1.5); SND.hitChord(); } });
    }
    if (my !== gen) return;
    win ? SND.fanfare() : SND.lose();
    $('result-kanji').textContent = over.winner < 0 ? '引分' : win ? '勝利' : '敗北';
    $('result-sub').textContent = over.why === 'rep' ? (over.winner < 0 ? '千日手' : '連続王手の千日手') : over.why === 'resign' ? '投了' : `${G.hist.length}手で詰み`;
    $('result').dataset.win = over.winner < 0 ? 'draw' : win ? 'win' : 'lose';
    show('result');
    if (win) for (let i = 0; i < 10; i++) setTimeout(() => { if (my === gen) FX.burst(rand(0, L.W), rand(L.H * 0.1, L.H * 0.6), { n: 36, color: ['#ffd23a', '#ff6a8a', '#7ad8ff', '#fff'], v1: 8, l1: 1.3 }); }, i * 260);
  }

  /* ---------- CPUの番・分析 ---------- */
  async function cpuTurn() {
    if (!G || G.over || G.busy || G.pos.turn === G.human) return;
    const my = gen;
    G.thinking = true;
    const t0 = performance.now();
    const lv = LEVELS[G.level];
    const opt = { ...lv, avoid: G.keys.slice(-24) };
    if (G.hist.length < 60) {
      const bm = CASTLE.bookMove(G.pos, G.cpuPlan, G.pos.turn, G.cpuIdx);
      if (bm && bm.move) opt.prefer = bm.move;
      opt.goal = CASTLE.BY_ID[G.cpuPlan].parts;
    }
    const r = await ask('think', G.pos, opt);
    await wait(Math.max(0, 650 - (performance.now() - t0)));
    while (my === gen && (FX.busy || anyOpen() || demo || clock < quietAt)) await wait(60);
    if (my !== gen) return;
    G.thinking = false;
    if (r.move) playMove(r.move);
  }

  let anaId = 0;
  async function analyze() {
    // CPUが考えている間は待たせない
    if (!G || G.over || G.pos.turn !== G.human) return;
    const my = gen, id = ++anaId, ply = G.hist.length;
    const r = await ask('judge', G.pos, { time: 700 });
    if (my !== gen || id !== anaId || ply !== G.hist.length) return;
    G.score = r.score; G.hint = r.move;
    const was = G.evals[ply - 2]; G.evals[ply] = { s: Math.round(r.score), m: r.move }; save();
    if (was) { // 形勢が大きく動いたら知らせる
      const sg = G.human ? -1 : 1, cl = v => Math.max(-3000, Math.min(3000, v * sg)), d = cl(r.score) - cl(was.s), now = G.talk && G.talk.pri || 0;
      if (r.score * sg > 28000) { if (now < 95) speak({ pri: 95, text: '相手の玉に、詰みがありそうです！ 王手をかける手を探しましょう。', term: 'tsumi' }); }
      else if (d > 380 && now < 60) speak({ pri: 60, text: 'チャンスです！ 相手にすきができました。「戦況」にヒントがあります。', term: 'keisei' });
      else if (d < -380 && now < 60) speak({ pri: 60, text: '形勢が相手に傾きました。「戦況」で理由を見てみましょう。', term: 'keisei' });
    }
  }

  function threatened(pos, sq) {
    const p = pos.b[sq];
    if (!p) return false;
    const side = p >> 4, atk = pos.attackers(sq, 1 - side);
    if (!atk.length) return false;
    if ((p & 15) === 8) return true;
    const def = pos.attackers(sq, side).filter(f => f !== sq);
    if (!def.length) return true;
    return Math.min(...atk.map(f => AI.VAL[pos.b[f] & 15] || 9999)) < AI.VAL[p & 15];
  }
  function updatePlan() {
    if (!G) return;
    const pos = G.pos;
    let plan = null;
    if (G.target) {
      const c = CASTLE.BY_ID[G.target];
      const bm = CASTLE.bookMove(pos, c.id, G.human, G.targetIdx);
      plan = CASTLE.plan(pos, c, G.human) || { castle: c, steps: [], cost: 99, have: CASTLE.partsFor(c, G.human).filter(([t, s]) => pos.b[s] === E.mk(t, G.human)).length, total: c.parts.length };
      plan.book = bm;
    } else {
      const done = new Set([...G.celebrated].filter(k => k[0] == G.human).map(k => k.slice(1)));
      plan = CASTLE.suggest(pos, G.human, done, G.plan?.castle.id || G.lastPlan);
    }
    G.plan = plan; G.lastPlan = plan?.castle.id;
  }
  function afterTurnInfo() {
    updatePlan();
    const pos = G.pos;
    G.danger = [];
    for (let s = 0; s < 81; s++) { const p = pos.b[s]; if (p && (p >> 4) === G.human && ((p & 15) !== 1) && threatened(pos, s)) G.danger.push(s); }
    updateChip();
    const p = G.plan;
    if (store.settings.assist && p && p.cost === 1 && p.steps[0]) SND.shimmer();
  }
  function updateChip() {
    const el = $('chip'), p = G && G.plan;
    if (!p || !store.settings.assist || G.over) { el.hidden = true; return; }
    el.hidden = false;
    el.style.setProperty('--c', p.castle.color);
    el.querySelector('b').textContent = p.castle.name;
    el.querySelector('i').innerHTML = Array.from({ length: p.total }, (_, i) => `<s class="${i < p.have ? 'on' : ''}"></s>`).join('');
    el.querySelector('em').textContent = p.cost === 1 ? 'あと一手' : p.cost < 99 ? `あと${p.cost}手` : '';
    el.classList.toggle('near', p.cost === 1);
  }

  /* ---------- 操作 ---------- */
  const myTurn = () => G && !G.over && !G.busy && !demo && G.pos.turn === G.human && !anyOpen() && (!G.lesson || G.lesson.input);
  const commit = m => (G.lesson ? (G.lesson.q ? tsumeTry(m) : lessonTry(m)) : playMove(m));
  function select(from) {
    const moves = G.pos.legal().filter(m => (m & 127) === from);
    sel = { from, moves, info: new Map(), t0: clock };
    // 行き先の良し悪し
    const plan = G.plan;
    for (const m of moves) {
      const to = (m >> 7) & 127;
      const c = G.pos.clone(); c.make(m & 0x3fff);
      const made = CASTLE.completed(c, G.human).find(x => !G.barriers.has(G.human + x.id));
      const info = sel.info.get(to) || {};
      if (made) info.castle = made;
      if (threatened(c, to)) info.danger = true;
      if (c.inCheck(1 - G.human)) info.check = true;
      if (plan && plan.steps.some(s => s.from === from && s.path[1] === to && !s.blocked)) info.step = true;
      if (plan && plan.book && plan.book.move === (m & 0x3fff)) info.step = true;
      sel.info.set(to, info);
    }
    SND.select();
  }
  function tryMove(to) {
    const cands = sel.moves.filter(m => ((m >> 7) & 127) === to);
    if (!cands.length) return false;
    if (cands.length === 2 && G.lesson && lessonWants(cands)) { commit(lessonWants(cands)); return true; }
    if (cands.length === 2) { chooser = { to, plain: cands.find(m => !(m >> 14)), prom: cands.find(m => m >> 14), t0: clock }; SND.select(); }
    else commit(cands[0]);
    return true;
  }
  function chooserButtons() {
    const [x, y] = center(chooser.to), s = L.cw * 1.75;
    const cx = clamp(x, L.bx + s * 1.1, L.bx + L.cw * 9 - s * 1.1), cy = clamp(y, L.by + s * 0.6, L.by + L.ch * 9 - s * 0.6);
    return [{ x: cx - s * 0.56, y: cy, s, prom: true }, { x: cx + s * 0.56, y: cy, s, prom: false }];
  }
  function hit(x, y) {
    for (const h of handSlots(G.human)) if (Math.abs(x - h.x) < L.cw * 0.55 && Math.abs(y - h.y) < L.ch * 0.6) return { from: 80 + h.t };
    const sq = squareAt(x, y);
    if (sq < 0) return null;
    return { sq, from: G.pos.b[sq] && (G.pos.b[sq] >> 4) === G.human ? sq : -1 };
  }
  cv.addEventListener('pointerdown', ev => {
    SND.unlock();
    const x = ev.clientX, y = ev.clientY;
    if (FX.busy) { FX.skip(); return; }
    if (demo) { endDemo(); return; }
    if (anim && G && G.busy) { fast = true; return; } // 演出中に押すと早送り
    if (!myTurn()) return;
    if (chooser) {
      const b = chooserButtons().find(b => Math.abs(x - b.x) < b.s / 2 && Math.abs(y - b.y) < b.s / 2);
      const m = b && (b.prom ? chooser.prom : chooser.plain);
      chooser = null;
      if (m) commit(m); else sel = null;
      return;
    }
    const h = hit(x, y);
    if (!h) { sel = null; return; }
    if (sel && h.sq >= 0 && tryMove(h.sq)) return;
    if (h.from >= 0) {
      const same = sel && sel.from === h.from;
      select(h.from);
      drag = { from: h.from, x0: x, y0: y, x, y, moved: false, same };
      try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
    } else {
      if (sel && h.sq >= 0) FX.ring(...center(h.sq), L.cw * 0.6, '#ff6a50', 0.3);
      sel = null;
    }
  });
  cv.addEventListener('pointermove', ev => {
    if (!drag) return;
    drag.x = ev.clientX; drag.y = ev.clientY;
    if (Math.hypot(drag.x - drag.x0, drag.y - drag.y0) > 8) drag.moved = true;
  });
  const release = ev => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!sel || !myTurn()) return;
    if (d.moved) { const sq = squareAt(ev.clientX, ev.clientY); if (sq < 0 || !tryMove(sq)) sel = null; }
    else if (d.same) sel = null;
  };
  cv.addEventListener('pointerup', release);
  cv.addEventListener('pointercancel', () => { drag = null; });

  /* ---------- 描画 ---------- */
  const embers = Array.from({ length: 34 }, () => [Math.random(), Math.random(), Math.random(), Math.random()]);
  function background() {
    const { W, H } = L;
    if (G && G.lesson && G.lesson.q) { ctx.drawImage(landBack(G.lesson.land), -20, -20, W + 40, H + 40); return; }
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) * 0.6);
    g.addColorStop(0, '#241823'); g.addColorStop(1, '#0b0710');
    ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, H + 80);
    const p = G ? G.shown : 0.5;
    ctx.globalCompositeOperation = 'lighter';
    const aura = (y, color, v) => {
      const h = H * (0.16 + v * 0.5);
      const a = ctx.createLinearGradient(0, y, 0, y < H / 2 ? y + h : y - h);
      a.addColorStop(0, color); a.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.08 + Math.max(0, v - 0.35) * 0.75;
      ctx.fillStyle = a; ctx.fillRect(0, y < H / 2 ? y : y - h, W, h);
      const n = Math.round(clamp((v - 0.45) * 2) * embers.length);
      for (let i = 0; i < n; i++) {
        const [ex, sp, ph, sz] = embers[i];
        const t = (clock * (0.12 + sp * 0.22) + ph) % 1;
        const yy = y < H / 2 ? t * H * 0.45 : H - t * H * 0.45;
        FX.dot(ctx, ex * W + Math.sin(clock * 2 + i) * 12, yy, 3 + sz * 7, color, (1 - t) * 0.9);
      }
      ctx.globalAlpha = 1;
    };
    aura(H, '#1d8bff', p);
    aura(0, '#ff2e18', 1 - p);
    ctx.globalCompositeOperation = 'source-over';
  }

  function gauge() {
    const r = L.gauge, p = G.shown;
    const mid = r.x + r.w * p;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, r.h / 2); ctx.save(); ctx.clip();
    const a = ctx.createLinearGradient(r.x, 0, mid, 0); a.addColorStop(0, '#0b3d80'); a.addColorStop(1, '#5cc4ff');
    ctx.fillStyle = a; ctx.fillRect(r.x, r.y, mid - r.x, r.h);
    const b = ctx.createLinearGradient(mid, 0, r.x + r.w, 0); b.addColorStop(0, '#ff8a5a'); b.addColorStop(1, '#8c1408');
    ctx.fillStyle = b; ctx.fillRect(mid, r.y, r.x + r.w - mid, r.h);
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    for (let i = -1; i < r.w / 22 + 1; i++) {
      const x = r.x + i * 22 + (clock * 26) % 22; if (x < mid) ctx.fillRect(x, r.y, 6, r.h);
      const y = r.x + i * 22 - (clock * 26) % 22; if (y > mid) ctx.fillRect(y, r.y, 6, r.h);
    }
    ctx.restore();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#d9b26a'; ctx.stroke();
    ctx.fillStyle = '#d9b26a'; ctx.fillRect(r.x + r.w / 2 - 1, r.y - 3, 2, r.h + 6);
    ctx.globalCompositeOperation = 'lighter';
    FX.dot(ctx, mid, r.y + r.h / 2, r.h * (1.5 + Math.sin(clock * 11) * 0.25), '#ffe9a0');
    for (let i = 0; i < 4; i++) FX.dot(ctx, mid + rand(-9, 9), r.y + r.h / 2 + rand(-11, 11), rand(1, 4), '#fff', 0.9);
    ctx.restore();
  }

  function board(position) {
    const { bx, by, cw, ch } = L, w = cw * 9, h = ch * 9;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#7b4a1c'; ctx.beginPath(); ctx.roundRect(bx - 6, by - 6, w + 12, h + 12, 6); ctx.fill();
    ctx.shadowColor = 'transparent';
    const g = ctx.createLinearGradient(bx, by, bx + w, by + h);
    g.addColorStop(0, '#e8b766'); g.addColorStop(0.5, '#d9a250'); g.addColorStop(1, '#c78d3e');
    ctx.fillStyle = g; ctx.fillRect(bx, by, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(bx, by, w, h); ctx.clip();
    ctx.strokeStyle = 'rgba(120,70,20,.16)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 26; i++) { const x = bx + (i / 25) * w; ctx.beginPath(); ctx.moveTo(x, by); ctx.bezierCurveTo(x + cw * 0.5, by + h * 0.3, x - cw * 0.4, by + h * 0.65, x + cw * 0.2, by + h); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(46,24,6,.75)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 9; i++) {
      ctx.beginPath(); ctx.moveTo(bx + i * cw, by); ctx.lineTo(bx + i * cw, by + h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, by + i * ch); ctx.lineTo(bx + w, by + i * ch); ctx.stroke();
    }
    ctx.fillStyle = '#2e1806';
    for (const x of [3, 6]) for (const y of [3, 6]) { ctx.beginPath(); ctx.arc(bx + x * cw, by + y * ch, 2.5, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  function fillSq(sq, style, inset = 0) {
    const [x, y] = center(sq);
    ctx.fillStyle = style; ctx.fillRect(x - L.cw / 2 + inset, y - L.ch / 2 + inset, L.cw - inset * 2, L.ch - inset * 2);
  }

  function barrier(b) {
    const age = clamp((clock - b.born) / 0.8), r = rectOf(b.c, b.side);
    if (age <= 0) return;
    const rise = easeOut(age), y = r.y + r.h * (1 - rise), h = r.h * rise;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(r.x, y, r.w, h, L.cw * 0.45); ctx.save(); ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(r.x + r.w / 2, r.y + r.h / 2, L.cw * 0.2, r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, b.c.color2);
    ctx.fillStyle = g; ctx.globalAlpha = 0.75; ctx.fillRect(r.x, y, r.w, h);
    // 六角の結界
    ctx.strokeStyle = b.c.color; ctx.lineWidth = 1.2;
    const s = L.cw * 0.3;
    for (let row = 0; row * s * 1.5 < r.h + s; row++) for (let col = 0; col * s * 1.732 < r.w + s; col++) {
      const hx = r.x + col * s * 1.732 + (row % 2) * s * 0.866, hy = r.y + row * s * 1.5;
      const wave = 0.5 + 0.5 * Math.sin(clock * 2.4 - (col + row) * 0.6);
      ctx.globalAlpha = 0.06 + wave * wave * wave * 0.34;
      ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx.lineTo(hx + Math.cos(a) * s, hy + Math.sin(a) * s); } ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = b.c.color; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.75 + Math.sin(clock * 3) * 0.2; ctx.stroke();
    ctx.setLineDash([L.cw * 0.5, L.cw * 0.9]); ctx.lineDashOffset = -clock * L.cw * 1.6; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    if (Math.random() < 0.08) FX.burst(r.x + rand(0, r.w), r.y + r.h, { n: 1, color: b.c.color, v0: 0.2, v1: 0.8, angle: -Math.PI / 2, spread: 0.3, g: -1.5, l0: 0.7, l1: 1.3 });
  }

  function flowArrow(pts, color, width, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha; ctx.lineCap = ctx.lineJoin = 'round';
    const trace = () => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
    ctx.strokeStyle = 'rgba(10,4,12,.6)'; ctx.lineWidth = width * 2; trace(); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash([width * 2.2, width * 1.8]); ctx.lineDashOffset = -clock * width * 11; trace(); ctx.stroke(); ctx.setLineDash([]);
    const [x2, y2] = pts[pts.length - 1], [x1, y1] = pts[pts.length - 2], a = Math.atan2(y2 - y1, x2 - x1), s = width * 2.6;
    ctx.fillStyle = color; ctx.strokeStyle = 'rgba(10,4,12,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x2 + Math.cos(a) * s * 0.4, y2 + Math.sin(a) * s * 0.4); ctx.lineTo(x2 - Math.cos(a - 0.55) * s, y2 - Math.sin(a - 0.55) * s); ctx.lineTo(x2 - Math.cos(a + 0.55) * s, y2 - Math.sin(a + 0.55) * s); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.restore();
  }

  function assistUnder() {
    const p = G.plan;
    if (!store.settings.assist || !p || !myTurn() || clock < introEnd) return;
    const near = p.cost === 1;
    for (const [t, s] of CASTLE.partsFor(p.castle, G.human)) {
      const [x, y] = center(s);
      if (G.pos.b[s] === E.mk(t, G.human)) {
        ctx.globalCompositeOperation = 'lighter'; FX.dot(ctx, x, y, L.cw * 0.72, p.castle.color, 0.45 + Math.sin(clock * 3 + s) * 0.15); ctx.globalCompositeOperation = 'source-over';
      } else {
        if (!G.pos.b[s]) piece(t, G.human, x, y, L.cw * 0.9, { alpha: (near ? 0.55 : 0.28) + Math.sin(clock * (near ? 7 : 3)) * 0.12 });
        ctx.save(); ctx.translate(x, y); ctx.rotate(clock * (near ? 2.4 : 0.8));
        ctx.strokeStyle = p.castle.color; ctx.lineWidth = near ? 3.5 : 2; ctx.setLineDash([L.cw * 0.25, L.cw * 0.16]);
        ctx.beginPath(); ctx.arc(0, 0, L.cw * (near ? 0.56 + Math.sin(clock * 7) * 0.05 : 0.46), 0, TAU); ctx.stroke(); ctx.restore();
      }
    }
    if (near && p.steps[0]) {
      const [x, y] = center(p.steps[0].goal);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, y - L.ch * 3.2, 0, y); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, p.castle.color);
      ctx.fillStyle = g; ctx.globalAlpha = 0.72 + Math.sin(clock * 5) * 0.2; ctx.fillRect(x - L.cw * 0.45, y - L.ch * 3.2, L.cw * 0.9, L.ch * 3.2);
      for (let i = 0; i < 7; i++) { const t = (clock * 0.7 + i / 7) % 1; FX.dot(ctx, x + Math.sin(i * 2.4 + clock * 2) * L.cw * 0.4, y - t * L.ch * 2.8, L.cw * 0.14 * (1 - t) + 2, '#ffe9a0'); }
      ctx.restore();
    }
  }

  function assistOver() {
    if (!myTurn() || chooser || clock < introEnd) return;
    const a = store.settings.assist;
    if (!a) return;
    // 危ない駒
    for (const s of G.danger) {
      const [x, y] = center(s), r = L.cw * (0.46 + 0.04 * Math.sin(clock * 9));
      ctx.strokeStyle = '#ff2a1a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(x + dx * r, y + dy * r * 0.55); ctx.lineTo(x + dx * r, y + dy * r); ctx.lineTo(x + dx * r * 0.55, y + dy * r); ctx.stroke(); }
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const t = (clock * 1.4 + i / 3 + s) % 1; FX.dot(ctx, x + Math.sin(i * 3 + clock * 5) * L.cw * 0.3, y + L.ch * 0.4 - t * L.ch * 0.8, L.cw * 0.16 * (1 - t), '#ff3a20'); }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (sel) return;
    // 囲いの次の一手
    const p = G.plan;
    if (p) {
      if (p.book && p.book.move) flowArrow([center(p.book.from), center(p.book.to)], p.castle.color, L.cw * 0.11);
      else {
        const st = p.steps.find(s => !s.blocked) || p.steps[0];
        if (st && !st.blocked) flowArrow([center(st.path[0]), center(st.path[1])], p.castle.color, L.cw * (p.cost === 1 ? 0.14 : 0.09), 0.95);
        else if (st) { const [x, y] = center(st.goal); ctx.strokeStyle = p.castle.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - (clock * 20 % 8), L.cw * 0.5, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke(); }
      }
    }
    // おすすめの手
    if (a >= 2 && G.hint) {
      const from = G.hint & 127, to = (G.hint >> 7) & 127;
      const start = from >= 81 ? handPoint(G.human, from - 80) : center(from);
      const [x, y] = center(to);
      flowArrow([start, [x, y]], '#59ffe0', L.cw * 0.1, 0.9);
      ctx.save(); ctx.translate(x, y); ctx.rotate(-clock * 1.5); ctx.strokeStyle = '#59ffe0'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.arc(0, 0, L.cw * 0.54, -0.35, 0.35); ctx.stroke(); }
      ctx.restore();
      if (from < 81 && (G.hint >> 14)) { ctx.globalCompositeOperation = 'lighter'; FX.dot(ctx, x, y - L.ch * 0.4, L.cw * 0.3, '#ffd23a'); ctx.globalCompositeOperation = 'source-over'; }
    }
  }

  // 実況・道場の印: 矢印と丸
  function drawMarks() {
    const k = G.marks; if (!k || G.busy || chooser) return; if (k.until && clock > k.until) { G.marks = null; return; }
    const a = k.until ? clamp((k.until - clock) * 2) : 1;
    for (const m of k.list) {
      if (m.ring != null) { const [x, y] = m.ring >= 81 ? handPoint(G.human, m.ring - 80) : center(m.ring); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(clock * 1.4); for (const [w, c] of [[6, 'rgba(10,4,12,.65)'], [3, k.color]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash([L.cw * 0.32, L.cw * 0.17]); ctx.beginPath(); ctx.arc(0, 0, L.cw * (0.52 + 0.04 * Math.sin(clock * 6)), 0, TAU); ctx.stroke(); } ctx.restore(); }
      else { const p = m.from, st = p >= 81 ? handPoint(G.human, p - 80) : center(p), en = center(m.to), kn = G.pos.b[p] && (G.pos.b[p] & 15) === 3; flowArrow(kn ? [st, [en[0], st[1] + (en[1] - st[1]) * 0.55], en] : [st, en], k.color, L.cw * 0.1, a); }
    }
  }

  function selection() {
    if (!sel) return;
    if (sel.from < 81) {
      const [x, y] = center(sel.from);
      ctx.globalCompositeOperation = 'lighter';
      FX.dot(ctx, x, y, L.cw * 0.95, MINE, 0.85);
      for (let i = 0; i < 9; i++) { const t = (clock * 1.3 + i / 9) % 1; FX.dot(ctx, x + Math.sin(i * 2.1 + clock * 4) * L.cw * 0.42 * (1 - t * 0.5), y + L.ch * 0.35 - t * L.ch, L.cw * 0.2 * (1 - t) + 1, '#6ad0ff'); }
      ctx.globalCompositeOperation = 'source-over';
    }
    const grow = easeOut((clock - sel.t0) / 0.22);
    const assist = store.settings.assist;
    for (const [to, info] of sel.info) {
      const [x, y] = center(to), enemy = G.pos.b[to];
      const danger = assist && info.danger && !info.castle;
      const col = info.castle ? info.castle.color : danger ? '#ff3020' : assist && info.step ? (G.plan?.castle.color || '#ffd23a') : '#1f8fff';
      fillSq(to, info.castle ? 'rgba(255,220,90,.45)' : danger ? 'rgba(255,40,20,.20)' : 'rgba(40,150,255,.22)', 2);
      ctx.strokeStyle = col; ctx.lineWidth = 2.5;
      if (enemy) { ctx.beginPath(); ctx.arc(x, y, L.cw * 0.48 * grow, 0, TAU); ctx.stroke(); for (let i = 0; i < 4; i++) { const a = clock * 3 + i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * L.cw * 0.4, y + Math.sin(a) * L.cw * 0.4); ctx.lineTo(x + Math.cos(a) * L.cw * 0.62, y + Math.sin(a) * L.cw * 0.62); ctx.stroke(); } }
      else { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, L.cw * 0.13 * grow, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
      if (danger) { ctx.strokeStyle = '#8c0a00'; ctx.lineWidth = 3; const r = L.cw * 0.17; ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); }
      if (info.castle || (assist && info.step)) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(clock * 2.5); ctx.strokeStyle = col; ctx.lineWidth = info.castle ? 4 : 2.5; ctx.setLineDash([L.cw * 0.22, L.cw * 0.14]);
        ctx.beginPath(); ctx.arc(0, 0, L.cw * 0.52, 0, TAU); ctx.stroke(); ctx.restore();
      }
      if (info.castle) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const t = (clock + i / 5) % 1; FX.dot(ctx, x + Math.sin(i * 2.5) * L.cw * 0.35, y - t * L.ch * 1.6, L.cw * 0.18 * (1 - t) + 2, '#ffe070'); } ctx.globalCompositeOperation = 'source-over'; }
      if (assist && info.check) { ctx.strokeStyle = '#fff36a'; ctx.lineWidth = 2.5; ctx.beginPath(); const s = L.cw * 0.2, px = x + L.cw * 0.28, py = y - L.ch * 0.28; ctx.moveTo(px + s * 0.2, py - s); ctx.lineTo(px - s * 0.45, py + s * 0.1); ctx.lineTo(px + s * 0.1, py + s * 0.05); ctx.lineTo(px - s * 0.2, py + s); ctx.stroke(); }
    }
  }

  function pieces(position) {
    const size0 = L.cw * 0.96;
    const inCheck = !demo && !anim && position.inCheck(position.turn);
    for (let s = 0; s < 81; s++) {
      const p = position.b[s];
      if (!p) continue;
      if (anim && anim.from === s) continue;
      let [x, y] = center(s), size = size0, sx = 1, sy = 1, rot = 0;
      const type = p & 15, side = p >> 4;
      const hp = FX.hop(x, y); y -= hp[0] * L.cw; rot += hp[1]; size *= 1 + hp[0] * 0.14;
      const bp = bumps.get(s);
      if (bp) {
        const t = clock - bp.t0;
        if (bp.fall) { if (t < 0) continue; if (t < 0.2) { const h = (1 - easeIn(t / 0.2)) * bp.h; y -= h * L.cw * 0.6; size *= 1 + h * 0.12; } else bumps.delete(s); }
        else if (t >= 0.2) bumps.delete(s); else if (t > 0) { const h = Math.sin(Math.pow(t / 0.2, 0.7) * Math.PI) * bp.h; y -= h * L.cw * 0.5; size *= 1 + h * 0.2; }
      }
      if (settle && settle.sq === s) {
        const t = (clock - settle.t0) / settle.dur;
        if (t >= 1) settle = null; else { x += settle.dx * (1 - easeOut(t)); y += settle.dy * (1 - easeOut(t)); const w = Math.sin(t * Math.PI * 2.2) * (1 - t) * settle.p; sx = 1 + w; sy = 1 - w; size *= 1 + settle.p * 0.6 * (1 - easeOut(t)); }
      }
      if (anim && anim.c && anim.c.vic && anim.c.to === s) { const q = anim.c.vic; x += q.dx || 0; y += q.dy || 0; rot += q.rot || 0; sx *= q.sx || 1; sy *= q.sy || 1; }
      if (drag && drag.moved && drag.from === s) { piece(type, side, x, y, size, { alpha: 0.3 }); continue; }
      if (inCheck && type === 8 && side === position.turn) {
        ctx.globalCompositeOperation = 'lighter'; FX.dot(ctx, x, y, L.cw * (0.9 + Math.sin(clock * 8) * 0.15), '#ff2010'); ctx.globalCompositeOperation = 'source-over';
        x += Math.sin(clock * 34) * 1.2;
      }
      if (sel && sel.from === s) y -= L.ch * 0.12 + Math.sin(clock * 6) * 2;
      if (type === 14 || type === 15) { ctx.globalCompositeOperation = 'lighter'; FX.dot(ctx, x, y, L.cw * 0.75, type === 15 ? '#ff5a10' : '#2aa0ff', 0.55 + Math.sin(clock * 4 + s) * 0.2); ctx.globalCompositeOperation = 'source-over'; if (Math.random() < 0.09) FX.burst(x, y, { n: 1, color: type === 15 ? '#ff8a20' : '#60c8ff', v0: 0.3, v1: 1, angle: -Math.PI / 2, spread: 0.7, g: -2 }); }
      if (size === size0 && sx === 1 && sy === 1) piece(type, side, x, y, size, { rot });
      else { ctx.save(); ctx.translate(x, y); ctx.rotate(rot + (side !== viewSide() ? Math.PI : 0)); ctx.scale(sx, sy); ctx.drawImage(sprite(type, side, L.cw * 2), -size / 2, -size / 2, size, size); ctx.restore(); }
    }
  }

  function hands(position) {
    for (let side = 0; side < 2; side++) {
      if (side && G && G.lesson && G.lesson.q) continue;
      const r = side === viewSide() ? L.handMine : L.handFoe;
      ctx.fillStyle = 'rgba(122,78,34,.34)'; ctx.strokeStyle = side === viewSide() ? 'rgba(90,190,255,.5)' : 'rgba(255,100,80,.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill(); ctx.stroke();
      if (G.thinking && side !== G.human) for (let i = 0; i < 3; i++) { const a = clock * 4 - i * 0.7; ctx.globalCompositeOperation = 'lighter'; FX.dot(ctx, r.x + r.w - 20 - i * 15, r.y + r.h / 2, 7 + Math.sin(a) * 3, FOE, 0.5 + 0.4 * Math.sin(a)); ctx.globalCompositeOperation = 'source-over'; }
      if (demo) continue;
      for (const h of handSlots(side)) {
        const hidden = anim && anim.side === side && anim.hideHand === h.t;
        const n = h.n - (hidden ? 1 : 0) - pend.filter(q => q.side === side && q.type === h.t).length;
        if (n <= 0) continue;
        const on = sel && sel.from === 80 + h.t && side === G.human;
        if (on) { ctx.globalCompositeOperation = 'lighter'; FX.dot(ctx, h.x, h.y, L.cw * 0.9, MINE); ctx.globalCompositeOperation = 'source-over'; }
        piece(h.t, side, h.x, h.y - (on ? 4 : 0), h.size);
        if (n > 1) {
          ctx.fillStyle = '#14080a'; ctx.strokeStyle = '#d9b26a'; ctx.lineWidth = 1.5;
          const x = h.x + h.size * 0.34, y = h.y + h.size * 0.3;
          ctx.beginPath(); ctx.arc(x, y, h.size * 0.2, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff4da'; ctx.font = `700 ${h.size * 0.26}px ${MINCHO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), x, y + 1);
        }
      }
    }
  }

  function moving() {
    if (!anim) return;
    const a = anim, t = clock - a.t0, k = clamp(t / a.dur);
    ctx.save(); a.fn(ctx, k, t); ctx.restore();
    if (k >= 1 && a.res) { const res = a.res; a.res = null; res(); }
  }

  function chooserDraw() {
    if (!chooser) return;
    const k = FX.back((clock - chooser.t0) / 0.25);
    ctx.fillStyle = 'rgba(6,2,10,.55)'; ctx.fillRect(0, 0, L.W, L.H);
    const from = chooser.plain & 127, type = G.pos.b[from] & 15;
    for (const b of chooserButtons()) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.scale(k, k);
      if (b.prom) { ctx.globalCompositeOperation = 'lighter'; FX.dot(ctx, 0, 0, b.s * 0.9, '#ffb020', 0.9); for (let i = 0; i < 8; i++) { const a = clock * 2 + i * TAU / 8; FX.dot(ctx, Math.cos(a) * b.s * 0.55, Math.sin(a) * b.s * 0.55, 6, '#ffe9a0'); } ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = 'rgba(20,10,16,.9)'; ctx.strokeStyle = b.prom ? '#ffd23a' : '#8a8090'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, b.s * 0.5, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.restore();
      piece(b.prom ? type + 8 : type, G.human, b.x, b.y, b.s * 0.78 * k);
      ctx.fillStyle = b.prom ? '#ffe9a0' : '#cfc6d6'; ctx.font = `700 ${L.cw * 0.34}px ${MINCHO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 4; const t = b.prom ? '成る' : '不成'; ctx.strokeText(t, b.x, b.y + b.s * 0.56); ctx.fillText(t, b.x, b.y + b.s * 0.56);
    }
  }

  function frame(ts) {
    const dt = FX.scaleTime(Math.min(0.05, (ts - last) / 1000 || 0.016) * (fast && anim ? 3 : 1));
    last = ts; clock += dt;
    if (pend.length) pend = pend.filter(q => q.until > clock);
    FX.update(clock, dt); document.body.classList.toggle('cut', FX.busy); // カットインの間は、実況と囲いの札を隠す
    ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
    ctx.clearRect(0, 0, L.W, L.H);
    if (G) {
      const target = 1 / (1 + Math.exp(-(G.over ? (G.over.winner === 0 ? 30000 : G.over.winner === 1 ? -30000 : 0) : G.score) / 700));
      const mine = G.human ? 1 - target : target;
      G.shown += (clamp(mine, 0.04, 0.96) - G.shown) * Math.min(1, dt * 3);
    }
    const [ox, oy] = FX.offset;
    ctx.save(); ctx.translate(ox, oy);
    background();
    FX.applyCam(ctx);
    const position = demo ? demo.pos : G ? G.pos : null;
    if (position) {
      if (!(G && G.lesson)) gauge();
      board(position);
      if (G && !demo) {
        if (G.lastMove) { const f = G.lastMove & 127, t = (G.lastMove >> 7) & 127; if (f < 81) fillSq(f, 'rgba(255,240,180,.25)'); fillSq(t, 'rgba(255,230,120,.45)'); }
        for (const b of G.barriers.values()) barrier(b);
      }
      if (demo && demo.barrier) barrier(demo.barrier);
      FX.draw(ctx, 'under');
      if (G && !demo) assistUnder();
      if (G && !demo) selection();
      hands(position);
      pieces(position);
      if (G && !demo) { assistOver(); drawMarks(); drawWhy(); }
      FX.drawDim(ctx);
      moving();
    }
    FX.draw(ctx, 'over');
    ctx.restore();
    if (G && !demo) chooserDraw();
    FX.draw(ctx, 'top');
    requestAnimationFrame(frame);
  }

  /* ---------- メニューと演出帳 ---------- */
  const sheets = ['title', 'setup', 'quest', 'book', 'result', 'menu', 'sit', 'report', 'dojo'];
  const anyOpen = () => !$('term').hidden || sheets.some(id => !$(id).hidden);
  function show(id) { sheets.forEach(s => { $(s).hidden = s !== id; }); }
  function hideSheets() { sheets.forEach(s => { $(s).hidden = true; }); $('hud').hidden = false; }

  function openTitle() {
    talkOff(); $('t-last').hidden = !store.last; const nl = DOJO.LESSONS.filter(l => store.learn[l.id]).length, nq = Object.keys(store.quest.c).length, half = !!(store.save && store.save.moves.length);
    $('t-dojo-n').textContent = nl ? `${nl} / ${DOJO.LESSONS.length} 会得` : '用語・手筋・戦法を学ぶ'; $('t-quest-n').textContent = nq ? (nq >= 100 ? '全100ステージ 制覇' : `ステージ ${qNext()} / 100`) : '全100ステージ'; $('t-match-n').textContent = half ? '対局の途中です' : 'コンピューターと対局';
    $('resume').hidden = !half; $('start').textContent = half ? '新しく対局' : '開戦';
    syncOptions();
    show('title'); $('hud').hidden = true; $('chip').hidden = true; paintGates();
  }
  // 入り口の絵
  function paintGates() {
    const at = (id, f) => { const c = $(id).querySelector('canvas'), w = c.clientWidth, h = c.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2); if (!w) return; c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.scale(d, d); f(g, w, h, w > h * 1.6); };
    at('t-match', (g, w, h, wide) => { g.fillStyle = '#12050a'; g.fillRect(0, 0, w, h); g.save(); if (wide) { g.translate(w * 0.34, -h * 0.26); FX.motif(g, 'ryu', w * 0.72, h * 1.9, 0.6, '#ffb02e', '#a51608', 1.2); } else { g.translate(0, -h * 0.05); FX.motif(g, 'ryu', w, h * 1.05, 0.6, '#ffb02e', '#a51608', 1.2); } g.restore(); });
    at('t-quest', (g, w, h, wide) => { const i = Math.min(9, ((qNext() - 1) / 10) | 0), H = wide ? w * 1.25 : h * 1.7; g.save(); g.translate(0, wide ? -H * 0.075 : -h * 0.05); QUEST.paint(g, i, w, H, true); const S = Math.min(w, H * 0.62); QUEST.boss(g, i, wide ? w * 0.72 : w / 2, H * 0.2, S * (wide ? 0.3 : 0.4), 0.6, 2); g.restore(); });
    at('t-dojo', (g, w, h, wide) => QUEST.dojo(g, w, h, wide, (t, s, z) => sprite(t, s, z)));
  }
  function syncOptions() {
    const s = store.settings;
    document.querySelectorAll('[data-opt]').forEach(b => b.setAttribute('aria-pressed', String(s[b.dataset.opt]) === b.dataset.val));
    $('btn-assist').dataset.level = s.assist;
    $('assist-name').textContent = ['補助なし', '控えめ', 'しっかり'][s.assist];
    $('btn-sound').classList.toggle('off', s.muted);
  }
  document.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.opt, v = b.dataset.val;
    store.settings[k] = k === 'level' ? v : k === 'short' ? v === 'true' : +v;
    persist(); syncOptions(); SND.unlock(); SND.clack(); if (k === 'talk' && +v === 2) voice('実況を声でお伝えします。');
  }));
  $('t-match').addEventListener('click', () => { SND.unlock(); SND.select(); show('setup'); });
  $('s-back').addEventListener('click', openTitle);
  $('start').addEventListener('click', () => { SND.unlock(); newGame(store.settings); });
  $('resume').addEventListener('click', () => {
    SND.unlock();
    const s = store.save;
    if (!s) return;
    const target = s.target;
    newGame({ human: s.human, level: s.level, cpuPlan: s.cpuPlan, evals: s.evals }, s.moves);
    if (target) { G.target = target; afterTurnInfo(); }
    if (G.over) finale(G.over);
  });
  $('btn-assist').addEventListener('click', () => {
    store.settings.assist = (store.settings.assist + 1) % 3; persist(); syncOptions(); updateChip(); SND.unlock(); SND.select();
  });
  $('btn-sound').addEventListener('click', () => { store.settings.muted = !store.settings.muted; persist(); SND.unlock(); SND.setMuted(store.settings.muted); syncOptions(); SND.clack(); });
  $('btn-undo').addEventListener('click', () => {
    if (!G || !G.hist.length || FX.busy || anim || demo || (G.busy && !G.over)) return;
    gen++; restartWorker(); G.busy = false; G.thinking = false; G.over = null;
    let n = 0;
    do {
      const h = G.hist.pop(); G.pos.unmake(h.u); G.keys.pop(); G.checks.pop();
      G.cpuIdx = h.cpuIdx; G.targetIdx = h.targetIdx; G.lastMove = h.lastMove; G.prev = h.prev; G.phase = h.phase; G.log.length = G.hist.length; for (const k in G.evals) if (+k > G.hist.length) delete G.evals[k]; n++;
    } while (G.hist.length && G.pos.turn !== G.human);
    sel = chooser = null; G.hint = 0; G.plan = null; talkOff();
    for (const k of [...G.celebrated]) if (!k.includes('p') && !CASTLE.complete(G.pos, CASTLE.BY_ID[k.slice(1)], +k[0])) G.celebrated.delete(k);
    syncBarriers(true); save(); SND.whoosh(); FX.flash('#8fc8ff', 0.25, 0.4);
    if (G.pos.turn === G.human) { analyze(); afterTurnInfo(); } else cpuTurn();
  });
  $('btn-menu').addEventListener('click', () => { if (FX.busy) FX.skip(); show('menu'); });
  $('m-back').addEventListener('click', () => show(null));
  $('m-title').addEventListener('click', () => { gen++; restartWorker(); FX.clear(); openTitle(); });
  // 相手の手や演出の途中で押されたら、終わるのを待ってから動く
  const whenIdle = f => { if (!G) return; if (G.busy && !G.over) { if (FX.busy) FX.skip(); setTimeout(() => { if (!$('menu').hidden) whenIdle(f); }, 120); } else f(); };
  $('m-resign').addEventListener('click', () => whenIdle(() => {
    if (G.over) return;
    show(null); gen++; restartWorker(); G.thinking = false; G.over = { winner: 1 - G.human, why: 'resign' }; finale(G.over);
  }));
  $('r-again').addEventListener('click', () => { newGame(store.settings); });
  $('r-title').addEventListener('click', () => { openTitle(); });
  $('r-look').addEventListener('click', () => show(null));
  $('r-report').addEventListener('click', () => openReport(store.last, 'result'));

  /* ================= 実況 ================= */
  let talkT = 0;
  function talkOff() { $('talk').hidden = true; if (G) { G.talk = null; if (!G.lesson) G.marks = null; } try { speechSynthesis.cancel(); } catch (e) {} }
  function voice(text) { if (store.settings.muted) return; try { const u = new SpeechSynthesisUtterance(text.replace(/[「」]/g, '')); u.lang = 'ja-JP'; u.rate = 1.12; const v = speechSynthesis.getVoices().find(v => /ja/i.test(v.lang)); if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
  function speak(r) {
    G.talk = r; if (!store.settings.talk) return;
    const el = $('talk'); el.hidden = false; el.querySelector('span').textContent = r.text; el.dataset.mood = r.bad ? 'bad' : r.good ? 'good' : ''; el.querySelector('i').hidden = !DOJO.TERM[r.term];
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); talkT = clock;
    if (r.marks && r.marks.length) G.marks = { list: r.marks, until: clock + 3.6, color: r.bad ? '#ff6a4a' : '#ffe95a' };
    if (store.settings.talk > 1) voice(r.text);
  }
  function remark(before, m, silent) {
    const u = G.hist[G.hist.length - 1].u, R = COACH.remarks(before, m, G.pos, { human: G.human, said: G.said, prev: G.prev, ply: G.hist.length - 1, phase: G.phase }), r = R[0];
    G.phase = R.phase; G.prev = { to: (m >> 7) & 127, cap: u.cap ? E.rawType(u.cap & 15) : 0 }; G.log[G.hist.length - 1] = r || null;
    if (!r) { if (!silent && clock - talkT > 5) { $('talk').hidden = true; G.talk = null; } return; }
    if (r.once) G.said.add(r.once); if (r.key) G.said.add(r.key);
    if (!silent) speak(r);
  }
  // 用語の札
  let termFrom = null;
  function openTerm(id) {
    const t = DOJO.TERM[id]; if (!t) return; $('term-name').textContent = t.name; $('term-text').textContent = t.text; $('term-go').hidden = !t.lesson || !!(G && (G.busy || G.lesson));
    $('term-go').onclick = () => { $('term').hidden = true; startLesson(t.lesson); }; $('term').hidden = false;
  }
  $('term-close').addEventListener('click', () => { $('term').hidden = true; });
  $('talk').addEventListener('click', () => { SND.unlock(); if (G && G.talk && G.talk.term) openTerm(G.talk.term); });

  /* ================= 戦況 ================= */
  const termBtn = (id, label) => { const b = document.createElement('button'); b.className = 'tm'; b.textContent = label || DOJO.TERM[id].name; b.onclick = () => openTerm(id); return b; };
  $('btn-sit').addEventListener('click', () => {
    if (!G || G.over || G.lesson || G.stub) return; if (FX.busy) FX.skip();
    const mine = G.pos.turn === G.human, S = COACH.situation(G.pos, G.human, G.score, G.hist.length, G.phase, mine ? G.hint : 0);
    $('sit-phase').textContent = S.phase; const v = $('sit-verdict'); v.textContent = S.level === 0 ? '互角' : (S.side === 'me' ? 'あなたが' : '相手が') + S.verdict; v.dataset.side = S.level ? S.side : '';
    const box = $('sit-factors'); box.textContent = '';
    for (const f of S.factors) { const d = document.createElement('div'); d.className = 'factor'; d.innerHTML = '<div class="fh"><b></b></div><div class="fbar"><i></i></div><p></p>'; d.querySelector('b').textContent = f.name; d.querySelector('i').style.width = (f.v * 100).toFixed(0) + '%'; d.querySelector('p').textContent = f.text; d.querySelector('.fh').append(termBtn(f.term, '？')); box.append(d); }
    $('sit-advice').textContent = S.advice; $('sit-term').textContent = ''; if (DOJO.TERM[S.term]) $('sit-term').append(termBtn(S.term, '「' + DOJO.TERM[S.term].name + '」とは？'));
    const w = $('sit-why'); w.hidden = !S.why; if (S.why) { $('sit-move').textContent = S.why.name; $('sit-reason').textContent = S.why.text; }
    $('sit-show').onclick = () => { show(null); const m = G.hint, from = m & 127; speak({ pri: 50, text: `${S.why.name}。${S.why.text}`, term: S.why.term }); G.marks = { list: [from < 81 ? { from, to: (m >> 7) & 127 } : { ring: (m >> 7) & 127 }, ...(S.why.marks || [])], until: clock + 6, color: '#59ffe0' }; };
    show('sit');
  });
  $('sit-close').addEventListener('click', () => show(null));

  /* ================= ふり返り ================= */
  function drawBoard(c, pos, human, o = {}) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), W = c.clientWidth || 320, s = W / 9, ch = s * 1.06, hh = s * 0.95, H = ch * 9 + hh * 2; c.style.height = H + 'px'; c.width = W * dpr; c.height = H * dpr;
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); const at = q => { const v = human ? 80 - q : q; return [(v % 9 + 0.5) * s, hh + (((v / 9) | 0) + 0.5) * ch]; };
    viewOver = human; const pc = (t, side, x, y, z) => { g.save(); g.translate(x, y); if (side !== human) g.rotate(Math.PI); g.drawImage(sprite(t, side, 48), -z / 2, -z / 2, z, z); g.restore(); };
    g.fillStyle = '#d9a250'; g.fillRect(0, hh, W, ch * 9); if (o.last) { const f = o.last & 127, t = (o.last >> 7) & 127; g.fillStyle = 'rgba(255,245,170,.55)'; for (const q of [f, t]) if (q < 81) { const [x, y] = at(q); g.fillRect(x - s / 2, y - ch / 2, s, ch); } }
    g.strokeStyle = 'rgba(46,24,6,.75)'; g.lineWidth = 1; for (let i = 0; i <= 9; i++) { g.beginPath(); g.moveTo(i * s, hh); g.lineTo(i * s, hh + ch * 9); g.moveTo(0, hh + i * ch); g.lineTo(W, hh + i * ch); g.stroke(); }
    for (let q = 0; q < 81; q++) if (pos.b[q]) { const [x, y] = at(q); pc(pos.b[q] & 15, pos.b[q] >> 4, x, y, s * 0.96); }
    for (const side of [0, 1]) { const y = side === human ? H - hh / 2 : hh / 2; let x = s * 0.5; g.fillStyle = side === human ? 'rgba(58,168,255,.18)' : 'rgba(255,74,58,.18)'; g.fillRect(0, y - hh / 2, W, hh); for (let t = 7; t > 0; t--) if (pos.h[side][t]) { pc(t, side, x, y, s * 0.82); if (pos.h[side][t] > 1) { g.fillStyle = '#fff4da'; g.font = `700 ${s * 0.36}px ${MINCHO}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(pos.h[side][t], x + s * 0.38, y + s * 0.12); x += s * 0.3; } x += s * 0.9; } }
    viewOver = null;
    for (const [m, col] of o.arrows || []) { const f = m & 127, t = (m >> 7) & 127, [x2, y2] = at(t); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * 0.13; g.lineCap = 'round'; g.globalAlpha = 0.92; if (f >= 81) { g.beginPath(); g.arc(x2, y2, s * 0.5, 0, TAU); g.stroke(); viewOver = human; g.globalAlpha = 0.6; pc(f - 80, pos.turn, x2, y2, s * 0.8); viewOver = null; g.globalAlpha = 1; continue; } const [x1, y1] = at(f), a = Math.atan2(y2 - y1, x2 - x1), k = s * 0.34; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * k, y2 - Math.sin(a) * k); g.stroke(); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - 0.5) * k * 1.4, y2 - Math.sin(a - 0.5) * k * 1.4); g.lineTo(x2 - Math.cos(a + 0.5) * k * 1.4, y2 - Math.sin(a + 0.5) * k * 1.4); g.fill(); g.globalAlpha = 1; }
  }
  let rep = null, repBack = 'title';
  function openReport(last, back) {
    if (!last) return; repBack = back; const R = COACH.review(last.moves, last.human, last.evals || {}, { winner: last.winner, why: last.why }), win = last.winner === last.human; rep = { last, R, i: last.moves.length, arrows: [] };
    $('rep-kanji').textContent = last.winner < 0 ? '引分' : win ? '勝利' : '敗北'; $('report').dataset.win = win ? 'win' : 'lose';
    const st = R.stat, foe = 1 - last.human, line = [`${last.moves.length}手`]; if (st.style[last.human]) line.push(`あなた：${st.style[last.human]}${st.castle ? `・${st.castle}` : ''}`); if (st.style[foe]) line.push(`相手：${st.style[foe]}`); $('rep-sub').textContent = line.join('　');
    const cards = $('rep-cards'); cards.textContent = ''; const card = (cls, title, text, ply, arrows, better) => { const d = document.createElement('div'); d.className = 'rcard ' + cls; const h = document.createElement('b'), p = document.createElement('p'); h.textContent = title; p.textContent = text; d.append(h, p); if (better) { const q = document.createElement('p'); q.className = 'better'; q.textContent = better; d.append(q); } if (ply != null) { const b = document.createElement('button'); b.textContent = '盤で見る'; b.onclick = () => { goPly(ply, arrows); $('rep-board').scrollIntoView({ block: 'center', behavior: 'smooth' }); }; d.append(b); } return d; };
    if (R.good) cards.append(card('good', `よかった手：${R.good.ply + 1}手目 ${R.good.name}`, R.good.remark.text, R.good.ply + 1, []));
    const wait1 = document.createElement('p'); wait1.className = 'note'; wait1.textContent = '勝負の分かれ目を調べています…'; if (R.drops.length) cards.append(wait1);
    const tips = $('rep-tips'); tips.textContent = ''; for (const [t, id] of R.tips) { const d = document.createElement('div'); d.className = 'rcard tip'; const p = document.createElement('p'); p.textContent = t; d.append(p); if (DOJO.BY[id]) { const b = document.createElement('button'); b.textContent = `道場で練習：${DOJO.BY[id].name}`; b.onclick = () => startLesson(id, () => { openReport(last, repBack); }); d.append(b); } tips.append(d); }
    show('report'); $('hud').hidden = true; $('chip').hidden = true; $('report').scrollTop = 0; goPly(last.moves.length, []);
    const mine = rep; (async () => { // 深く読み直して、本当に差がついた手だけを出す
      let n = 0; for (const d of R.drops.slice(0, 5)) { if (n >= 3) break; const b = R.posAt[d.ply], m = last.moves[d.ply], a = b.clone(); a.make(m); if (!a.hasLegal()) continue; const x = await ask('think', b, { depth: 6, time: 800, qd: 6 }), y = await ask('think', a, { depth: 6, time: 800, qd: 6 }); if (rep !== mine) return; const cl = v => Math.max(-3000, Math.min(3000, v)); if (x.move === m || cl(x.score) + cl(y.score) < 220) continue; n++;
        const w = COACH.blame(b, m, x.move, y.move); cards.insertBefore(card('bad', `分かれ目：${d.ply + 1}手目 ${R.log[d.ply].name}`, w.bad, d.ply, [[m, '#ff5a3a'], [x.move, '#59ffe0']], w.better), wait1); mine.R.log[d.ply].better = x.move; }
      if (R.drops.length) { if (n) wait1.textContent = '赤い矢印が指した手、水色の矢印がおすすめの手です。'; else wait1.textContent = '大きなミスは見つかりませんでした。'; } })();
  }
  function goPly(i, arrows) {
    const { R, last } = rep; rep.i = i = clamp(i, 0, last.moves.length); rep.arrows = arrows || [];
    const l = i ? R.log[i - 1] : null, next = arrows && arrows.length; drawBoard($('rep-board'), R.posAt[i], last.human, { last: next ? 0 : i && last.moves[i - 1], arrows: rep.arrows });
    $('rep-ply').textContent = next ? `${i + 1}手目を指す前` : i ? `${i}手目 ${l.name}（${l.side === last.human ? 'あなた' : '相手'}）` : '開始の局面'; $('rep-say').textContent = next ? '赤が指した手、水色がおすすめの手です。' : l && l.remark ? l.remark.text : ''; drawGraph();
  }
  function drawGraph() {
    const c = $('rep-graph'), { R, last, i } = rep, dpr = Math.min(window.devicePixelRatio || 1, 2), W = c.clientWidth || 320, H = 120, n = Math.max(1, last.moves.length); c.width = W * dpr; c.height = H * dpr; const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const X = p => 6 + (W - 12) * p / n, Y = s => H / 2 - Math.tanh(s / 1100) * (H / 2 - 12); let p0 = 0; ['序盤', '中盤', '終盤'].forEach((nm, k) => { let e = R.phases.findIndex(v => v > k); if (e < 0) e = n; if (R.phases.includes(k) || k === 0) { if (e > p0) { g.fillStyle = ['rgba(90,190,120,.13)', 'rgba(255,200,80,.13)', 'rgba(255,90,60,.15)'][k]; g.fillRect(X(p0), 0, X(e) - X(p0), H); if (X(e) - X(p0) > 30) { g.fillStyle = 'rgba(255,244,218,.75)'; g.font = `700 11px ${MINCHO}`; g.textAlign = 'center'; g.fillText(nm, (X(p0) + X(e)) / 2, H - 5); } } p0 = Math.max(p0, e); } });
    const pts = [{ ply: 0, s: 0 }, ...R.pts.filter(p => p.ply > 0)]; for (const [up, col] of [[1, '#3aa8ff'], [0, '#ff4a3a']]) { g.save(); g.beginPath(); g.rect(0, up ? 0 : H / 2, W, H / 2); g.clip(); g.beginPath(); g.moveTo(X(0), H / 2); for (const p of pts) g.lineTo(X(p.ply), Y(p.s)); g.lineTo(X(pts[pts.length - 1].ply), H / 2); g.closePath(); g.globalAlpha = 0.5; g.fillStyle = col; g.fill(); g.globalAlpha = 1; g.restore(); }
    g.strokeStyle = '#fff4da'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); for (const p of pts) g.lineTo(X(p.ply), Y(p.s)); g.stroke(); g.strokeStyle = 'rgba(224,183,106,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
    g.fillStyle = '#9fd4ff'; g.font = `700 11px ${MINCHO}`; g.textAlign = 'left'; g.fillText('あなた', 6, 13); g.strokeStyle = '#ffe95a'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(i), 0); g.lineTo(X(i), H); g.stroke();
  }
  const scrub = ev => { if (!rep || (ev.type === 'pointermove' && !ev.buttons)) return; const r = $('rep-graph').getBoundingClientRect(); goPly(Math.round((ev.clientX - r.left - 6) / (r.width - 12) * rep.last.moves.length), []); };
  $('rep-graph').addEventListener('pointerdown', scrub); $('rep-graph').addEventListener('pointermove', scrub);
  $('rep-prev').addEventListener('click', () => goPly(rep.i - 1, [])); $('rep-next').addEventListener('click', () => goPly(rep.i + 1, []));
  $('rep-close').addEventListener('click', () => { rep = null; if (repBack === 'result' && G) { $('hud').hidden = false; show('result'); } else openTitle(); });
  $('t-last').addEventListener('click', () => { SND.unlock(); G = null; openReport(store.last, 'title'); });

  /* ================= 道場 ================= */
  let dojoTab = 'nyumon', dojoScroll = 0, dojoBack = 'title', stash = null, lessonBack = null;
  function openDojo(back) {
    if (back) dojoBack = back; const tabs = $('dojo-tabs'), list = $('dojo-list'); tabs.textContent = ''; list.textContent = '';
    for (const [id, name] of DOJO.CATS) { const b = document.createElement('button'); b.textContent = name; b.setAttribute('aria-pressed', String(id === dojoTab)); b.onclick = () => { SND.unlock(); SND.select(); dojoTab = id; dojoScroll = 0; openDojo(); }; tabs.append(b); }
    if (dojoTab === 'yougo') for (const [h, terms] of DOJO.TERMS) { const t = document.createElement('h3'); t.textContent = h; list.append(t); for (const [, name, text, les] of terms) { const d = document.createElement('div'); d.className = 'yougo'; const b = document.createElement('b'), p = document.createElement('p'); b.textContent = name; p.textContent = text; d.append(b, p); if (les) { const k = document.createElement('button'); k.textContent = '▶ 盤で見る'; k.onclick = () => { dojoScroll = $('dojo').scrollTop; startLesson(les); }; d.append(k); } list.append(d); } }
    else DOJO.LESSONS.filter(l => l.cat === dojoTab).forEach((l, i) => { const b = document.createElement('button'); b.className = 'les'; b.innerHTML = `<em>${i + 1}</em><span><b></b><small></small></span>${store.learn[l.id] ? '<i class="seal">会得</i>' : ''}`; b.querySelector('b').textContent = l.name; b.querySelector('small').textContent = l.lead; b.onclick = () => { dojoScroll = $('dojo').scrollTop; startLesson(l.id); }; list.append(b); });
    show('dojo'); $('hud').hidden = true; $('chip').hidden = true; $('talk').hidden = true; $('dojo').scrollTop = dojoScroll;
  }
  function closeDojo() { if (dojoBack === 'game' && G && !G.stub) { show(null); $('hud').hidden = false; updateChip(); } else openTitle(); }
  $('dojo-close').addEventListener('click', closeDojo);
  $('t-dojo').addEventListener('click', () => { SND.unlock(); G = null; dojoScroll = 0; openDojo('title'); });
  $('m-dojo').addEventListener('click', () => whenIdle(() => { dojoScroll = 0; openDojo('game'); }));

  function startLesson(id, back) {
    if (G && G.busy && !G.over && !G.lesson) return; SND.unlock(); const def = DOJO.BY[id]; count('dojo', { lesson: id }); if (!G || !G.lesson) { stash = G && !G.stub ? G : null; lessonBack = back || null; }
    gen++; restartWorker(); FX.clear(); bumps.clear(); rep = null; sel = chooser = anim = drag = demo = settle = null; pend = []; quietAt = introEnd = 0; fast = false;
    G = { pos: DOJO.pos(DOJO.START), human: 0, level: 'easy', hist: [], over: null, busy: false, cpuPlan: null, cpuIdx: 0, target: null, targetIdx: 0, lastMove: 0, score: 0, shown: 0.5, hint: 0, plan: null, danger: [], barriers: new Map(), celebrated: new Set([1, 2, 3, 4, 6, 7].flatMap(t => ['0p' + t, '1p' + t])), keys: [], checks: [], said: new Set(), prev: null, phase: 0, log: [], evals: {}, marks: null,
      lesson: { def, i: -1, input: false, miss: 0, castle: null } };
    hideSheets(); $('term').hidden = true; $('hud').hidden = true; $('chip').hidden = true; $('talk').hidden = true; $('lesson').hidden = false; $('l-name').textContent = def.name; $('l-quit').textContent = 'やめる'; $('l-hint').textContent = 'ヒント'; layout(); nextStep();
  }
  function endLesson(go) {
    gen++; FX.clear(); bumps.clear(); sel = chooser = anim = settle = null; $('lesson').hidden = true; const back = lessonBack; G = stash; stash = null; layout();
    if (G) { syncBarriers(true); G.thinking = false; }
    if (go) return go(); if (back) { lessonBack = null; return back(); } openDojo(); }
  const lesText = (t, mode) => { $('l-text').textContent = t; $('lesson').dataset.mode = mode || ''; };
  const lesMarks = str => { const l = typeof str === 'string' ? DOJO.marks(str) : str || []; G.marks = l.length ? { list: l, color: '#ffe95a' } : null; };
  function lesButtons(o) { for (const k of ['hint', 'next', 'again']) $('l-' + k).hidden = !o[k]; $('l-next').textContent = o.next || ''; }
  async function lesPlay(str) { const my = gen; G.marks = null; for (const w of str.split(' ')) { await playMove(DOJO.move(w)); if (my !== gen) return false; while (my === gen && (clock < quietAt || FX.busy)) await wait(60); await wait(260); if (my !== gen) return false; G.over = null; if (G.lesson.def.solo && G.pos.turn) { G.pos.turn = 0; G.pos.refresh(); } } return true; }
  async function nextStep() {
    const Q = G.lesson, my = gen, st = Q.def.steps; Q.i++; const s = st[Q.i]; Q.input = false; Q.miss = 0; sel = null;
    $('l-dots').innerHTML = st.map((_, i) => `<s class="${i <= Q.i ? 'on' : ''}"></s>`).join('');
    if (!s) return finishLesson(); Q.castle = s.castle || null;
    if (s.sfen) { G.pos = DOJO.pos(s.sfen); G.lastMove = 0; G.over = null; G.keys = [G.pos.key()]; G.barriers.clear(); for (let q = 0; q < 81; q++) if (G.pos.b[q]) bumps.set(q, { t0: clock + 0.04 + ((q * 7) % 11) * 0.02, h: 3, fall: true }); SND.clack(); }
    lesMarks(s.marks); lesButtons({});
    if (s.play) { lesText(s.say, 'say'); if (!(await lesPlay(s.play))) return; lesMarks(s.marks); }
    if (s.ask) { Q.left = s.mate || 0; Q.input = true; lesText(s.ask, 'ask'); if (s.show) lesMarks(s.hint); lesButtons({ hint: !s.show }); if (store.settings.talk > 1) voice(s.ask); }
    else { lesText(s.say, 'say'); lesButtons({ next: Q.i === st.length - 1 ? 'おわり' : 'つぎへ' }); if (store.settings.talk > 1) voice(s.say); }
    if (my !== gen) return;
  }
  const mates = p => p.legal().filter(m => { const u = p.make(m), r = p.inCheck(1 - G.human) && !p.hasLegal(); p.unmake(u); return r; });
  const lessonWants = c => { if (G.lesson.q) { const w = c.filter(m => TSUME.judge(G.pos, m, G.lesson.left).ok); return w.length === 2 ? w.find(m => m >> 14) : null; } const s = G.lesson.def.steps[G.lesson.i]; if (s.mate) { const w = c.filter(m => lesJudge(m).ok); return w[0] || c[1]; } const a = s.ans.split(' ').map(DOJO.move); return c.find(m => a.includes(m)) || c[0]; };
  // 指した手が正解か。ちがうときは、その理由
  function lesJudge(m) {
    const Q = G.lesson, s = Q.def.steps[Q.i]; if (!s.mate) return { ok: s.ans.split(' ').map(DOJO.move).includes(m), text: s.miss || 'おしい！ もう一度考えてみましょう。' };
    const p = G.pos.clone(), to = (m >> 7) & 127; p.make(m); if (!p.inCheck(1)) return { ok: false, text: '王手になっていません。玉に利きが届く手を探しましょう。' }; const rs = p.legal(); if (!rs.length) return { ok: true };
    if (Q.left > 1) { const bad = rs.find(r => { const u = p.make(r), n = mates(p).length; p.unmake(u); return !n; }); if (!bad) return { ok: true, replies: rs }; return { ok: false, ...lesEscape(p, bad, to) }; }
    return { ok: false, ...lesEscape(p, rs.find(r => ((r >> 7) & 127) === to) || rs[0], to) };
  }
  function lesEscape(p, r, to) { const f = r & 127, t = (r >> 7) & 127; return t === to ? { text: 'その駒は、取られてしまいます。', marks: [{ from: f, to: t }] } : f < 81 && (p.b[f] & 15) === 8 ? { text: 'おしい！ 玉がここに逃げられます。', marks: [{ from: f, to: t }] } : { text: '間に駒を入れて、防がれてしまいます。', marks: [{ ring: t }] }; }
  async function lessonTry(m) {
    const Q = G.lesson, s = Q.def.steps[Q.i], my = gen, r = lesJudge(m); sel = null;
    if (!r.ok) { Q.miss++; SND.bounce(); FX.ring(...center((m >> 7) & 127), L.cw * 0.8, '#ff6a50', 0.35); FX.shake(4); lesText(r.text, 'miss'); if (r.marks) lesMarks(r.marks); else if (Q.miss >= 2) lesMarks(s.hint); return; }
    Q.input = false; G.marks = null; lesButtons({}); await playMove(m); if (my !== gen) return; while (my === gen && (clock < quietAt || FX.busy)) await wait(60); if (my !== gen) return;
    if (s.mate && Q.left > 1) { await wait(350); if (my !== gen) return; const rp = r.replies.sort((a, b) => ((a & 127) < 81 ? 0 : 1) - ((b & 127) < 81 ? 0 : 1))[0]; await playMove(rp); if (my !== gen) return; while (my === gen && clock < quietAt) await wait(60); Q.left -= 2; Q.miss = 0; Q.input = true; lesText('相手が逃げました。とどめを刺しましょう！', 'ask'); lesButtons({ hint: true }); return; }
    G.over = null; if (Q.def.solo && G.pos.turn) { G.pos.turn = 0; G.pos.refresh(); }
    SND.shimmer(); lesText(s.ok, 'ok'); lesMarks(s.okMarks); lesButtons({ next: Q.i === Q.def.steps.length - 1 ? 'おわり' : 'つぎへ' }); if (store.settings.talk > 1) voice(s.ok);
  }
  async function lessonMate() { const k = G.pos.king[1]; if (k < 0) return; const [x, y] = center(k); FX.screenCut(x, y, -0.5, '#ff7a3a'); SND.slash(0, 1.3); SND.explosion(1.2, 0.05); FX.stamp('詰み', L.W / 2, L.by + L.ch * 5.4, L.cw * 2.4, '#ffe9a8', '#7a1408', 1.5, 0.35); FX.at(0.4, () => { SND.hitChord(); FX.burst(x, y, { n: 60, color: ['#fff', '#ffd23a', '#ff6a3a'], v1: 12 }); }); quietAt = clock + 1.6; }
  function finishLesson() {
    const Q = G.lesson, first = !store.learn[Q.def.id]; store.learn[Q.def.id] = true; persist(); G.marks = null; const n = DOJO.LESSONS.indexOf(Q.def), nx = DOJO.LESSONS[n + 1];
    FX.stamp('会得', L.W / 2, L.by + L.ch * 4.5, L.cw * 2.6, '#ffe9a8', '#a02010', 2.2); FX.focus(L.W / 2, L.by + L.ch * 4.5, 0.4, '#ffe9c0', 0.5, 3); SND.fanfare(); FX.sparks(L.W / 2, L.by + L.ch * 4.5, 40);
    lesText(first ? `「${Q.def.name}」を会得しました！` : 'おつかれさまでした！', 'ok'); lesButtons({ again: true, next: nx && !lessonBack ? `つぎ：${nx.name}` : 'もどる' }); Q.next = nx && !lessonBack ? nx.id : null; Q.done = true; }
  $('l-next').addEventListener('click', () => { const Q = G && G.lesson; if (!Q || G.busy) return; SND.unlock(); SND.select(); if (Q.q) return tsumeNext(); if (Q.done) { if (Q.next) { dojoTab = DOJO.BY[Q.next].cat; startLesson(Q.next); } else endLesson(); } else nextStep(); });
  $('l-again').addEventListener('click', () => { if (G && G.lesson && G.lesson.q) return tsumeAgain(); if (G && G.lesson) startLesson(G.lesson.def.id); });
  $('l-hint').addEventListener('click', () => { const Q = G && G.lesson; if (!Q || !Q.input) return; if (Q.q) return tsumeHint(); const s = Q.def.steps[Q.i]; if (s.mate) { const w = Q.left > 1 ? DOJO.marks(s.hint) : [{ ring: (mates(G.pos)[0] >> 7) & 127 }]; lesMarks(w); } else lesMarks(s.hint); SND.select(); });
  $('l-quit').addEventListener('click', () => { if (G && G.lesson) { if (G.lesson.q) openQuest(); else endLesson(); } });

  /* ================= 詰め将棋アドベンチャー ================= */
  // 一枚の歩が、国をわたるごとに強くなり、さいごは玉になる
  const TRAVEL = [1, 2, 3, 4, 5, 6, 7, 14, 15, 8];
  const qNext = () => { for (let n = 1; n <= 100; n++) if (!store.quest.c[n]) return n; return 101; };
  const qLand = n => Math.min(9, ((n - 1) / 10) | 0);
  let back = null; // 対局中のうしろの絵
  function landBack(i) { const { W, H } = L, k = i + '/' + W + '/' + H; if (!back || back.k !== k) { const c = document.createElement('canvas'), z = Math.min(1, 1100 / Math.max(W, H)); c.width = W * z; c.height = H * z; const g = c.getContext('2d'); g.scale(z, z); QUEST.paint(g, i, W, H, true); g.fillStyle = 'rgba(8,3,12,.5)'; g.fillRect(0, 0, W, H); back = c; c.k = k; } return back; }

  let map = null, walkId = 0;
  const KNUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  function buildMap() {
    const W = window.innerWidth, vh = window.innerHeight, H = Math.round(Math.max(vh * 0.98, W < vh ? 660 : 740)), box = $('q-map'); if (map) map.io.disconnect(); box.textContent = ''; box.style.height = H * 10 + 'px';
    map = { W, H, lands: [], nodes: [], dots: [], io: null };
    map.io = new IntersectionObserver(es => { for (const e of es) { const l = map.lands[+e.target.dataset.i]; l.seen = e.isIntersecting; if (e.isIntersecting) paintLand(l); else { l.bg.width = l.bg.height = 1; l.done = false; } } }, { root: $('q-scroll'), rootMargin: '45% 0px' });
    for (let i = 9; i >= 0; i--) {
      const el = document.createElement('div'), L0 = QUEST.LANDS[i]; el.className = 'land'; el.dataset.i = i; el.style.cssText = `top:${(9 - i) * H}px;height:${H}px;--c:${L0.c}`;
      const bg = document.createElement('canvas'), bs = document.createElement('canvas'); bg.className = 'bg'; bs.className = 'boss'; const S = Math.min(W, H * 0.62), z = Math.round(S * 1.2); bs.style.cssText = `width:${z}px;height:${z}px;left:${(W - z) / 2}px;top:${H * 0.2 - z / 2}px`; el.append(bg, bs);
      const nm = document.createElement('div'); nm.className = 'q-name'; nm.style.top = H * 0.1 + 'px'; nm.textContent = L0.name; const st = document.createElement('i'); nm.append(st); el.append(nm);
      const l = map.lands[i] = { i, el, bg, bs, S, z, st, seen: false, done: false };
      for (let k = 0; k < 10; k++) { const n = i * 10 + k + 1, [x, y] = QUEST.spot(i, k, W, H), b = document.createElement('button'), c = document.createElement('canvas'); b.className = 'q-node' + (k === 9 ? ' big' : ''); b.style.left = x + 'px'; b.style.top = y + 'px'; b.append(c); b.onclick = () => tapNode(n); el.append(b); map.nodes[n] = { b, c, state: -1 }; }
      box.append(el); map.io.observe(el);
    }
    const tk = document.createElement('canvas'); tk.id = 'q-token'; tk.width = tk.height = 150; box.append(tk); map.token = tk;
  }
  function paintLand(l) { if (l.done) return; l.done = true; const { W, H } = map, d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (W * H))); l.bg.width = W * d; l.bg.height = H * d; const g = l.bg.getContext('2d'); g.scale(d, d); QUEST.paint(g, l.i, W, H); drawBoss(l, 0.6); }
  function drawBoss(l, t) { const d = Math.min(window.devicePixelRatio || 1, 1.5), c = l.bs, w = Math.round(l.z * d); if (c.width !== w) c.width = c.height = w; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, w); g.setTransform(d, 0, 0, d, 0, 0); QUEST.boss(g, l.i, l.z / 2, l.z / 2, l.S * 0.42, t, l.mood); }
  function syncMap(now) {
    const at = Math.min(now, 100); let stars = 0, done = 0;
    for (let n = 1; n <= 100; n++) { const N = map.nodes[n], v = store.quest.c[n] || 0, s = v || (n === now ? 1 : 0); if (v) done++; if (v === 3) stars++; N.b.classList.toggle('now', n === now); N.b.setAttribute('aria-label', `ステージ${n}${v ? ' クリア' : n > now ? ' まだ行けません' : ''}`); if (N.state !== s) { N.state = s; N.c.width = N.c.height = n % 10 ? 112 : 172; QUEST.node(N.c, String(n), s, n % 10 === 0, QUEST.LANDS[qLand(n)].c, BRUSH); } }
    for (const l of map.lands) { const won = !!store.quest.c[l.i * 10 + 10], far = l.i > qLand(at); l.el.classList.toggle('far', far); l.el.classList.toggle('won', won); l.mood = far ? 0 : won ? 2 : 1; let k = 0; for (let n = 1; n <= 10; n++) if (store.quest.c[l.i * 10 + n] === 3) k++; l.st.textContent = k ? '★' + k : ''; if (l.done) drawBoss(l, 0.6); const old = l.el.querySelector('.q-seal'); if (won && !old) { const q = document.createElement('div'); q.className = 'q-seal'; q.textContent = '撃破'; q.style.left = map.W / 2 + 'px'; q.style.top = map.H * 0.27 + 'px'; l.el.append(q); } else if (!won && old) old.remove(); }
    $('q-map').classList.toggle('all', done === 100); if (done === 100) for (const l of map.lands) l.mood = 1; // 全部詰ましたら、主たちがまた動き出す
    $('q-n').innerHTML = `<b>${done}</b> / 100${stars ? `　★ ${stars}` : ''}`;
  }
  const nodeAt = n => { const i = qLand(n), [x, y] = QUEST.spot(i, (n - 1) % 10, map.W, map.H); return [x, (9 - i) * map.H + y]; };
  function setToken(x, y, type) { const c = map.token; c.style.left = x + 'px'; c.style.top = y + 'px'; if (type && map.tt !== type) { map.tt = type; const g = c.getContext('2d'); g.clearRect(0, 0, 150, 150); g.drawImage(sprite(type, 0, 150), 0, 0, 150, 150); } }
  const lookAt = y => { $('q-scroll').scrollTop = y - window.innerHeight * 0.56; };
  function openQuest(walk) {
    gen++; FX.clear(); G = null; sel = chooser = anim = drag = settle = null; bumps.clear(); $('lesson').hidden = true; $('hud').hidden = true; $('chip').hidden = true; talkOff(); layout();
    show('quest'); if (!map || map.W !== window.innerWidth || Math.abs(map.vh - window.innerHeight) > 90) { buildMap(); map.vh = window.innerHeight; }
    const now = qNext(), n = Math.min(now, 100), my = ++walkId, from = walk && walk !== n ? walk : 0; syncMap(now); const [x, y] = nodeAt(from || n); map.tt = 0; setToken(x, y, TRAVEL[qLand(n)]); map.token.className = from ? '' : 'idle'; lookAt(y);
    if (from) walkTo(from, n, my); if (!map.run) { map.run = true; map.last = 0; requestAnimationFrame(mapFrame); }
  }
  // 駒が道をはねて進む
  function walkTo(a, b, my) {
    const P = [nodeAt(a)]; if (qLand(a) !== qLand(b)) { const i = qLand(b), y = (9 - i) * map.H + map.H; P.push([map.W / 2, y - map.H * 0.03]); } P.push(nodeAt(b)); const l = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), all = l.reduce((x, y) => x + y, 0), hops = Math.max(3, Math.round(all / 58)), T = Math.min(3000, 420 + all * 3); let t0 = 0, hop = 0;
    const step = ts => { if (my !== walkId || $('quest').hidden) return; t0 = t0 || ts; const k = clamp((ts - t0) / T); let d = k * all, i = 0; while (i < l.length - 1 && d > l[i]) d -= l[i++]; const q = l[i] ? clamp(d / l[i]) : 1, x = lerp(P[i][0], P[i + 1][0], q), y = lerp(P[i][1], P[i + 1][1], q), h = k * hops; setToken(x, y - Math.abs(Math.sin(h * Math.PI)) * 26); lookAt(y); if (Math.floor(h) !== hop) { hop = Math.floor(h); SND.clack(); } if (k < 1) requestAnimationFrame(step); else { map.token.className = 'idle'; SND.shimmer(); } };
    setTimeout(() => requestAnimationFrame(step), 420);
  }
  function mapFrame(ts) {
    if ($('quest').hidden) { map.run = false; return; } requestAnimationFrame(mapFrame); if (ts - map.last < 40) return; const dt = Math.min(0.1, (ts - (map.last || ts)) / 1000); map.last = ts;
    const sc = $('q-scroll').scrollTop, vh = window.innerHeight, c = $('q-fx'); for (const l of map.lands) if (l.done && l.mood === 1) { const y = (9 - l.i) * map.H + map.H * 0.2; if (y > sc - l.z && y < sc + vh + l.z) drawBoss(l, ts / 1000); }
    if (c.width !== map.W || c.height !== vh) { c.width = map.W; c.height = vh; } const i = 9 - clamp(Math.floor((sc + vh * 0.5) / map.H), 0, 9); if (map.di !== i) { map.di = i; map.dots = []; } if (!FX.reduced) QUEST.drift(c.getContext('2d'), map.W, vh, QUEST.LANDS[i].fx, map.dots, dt, ts / 1000);
  }
  function tapNode(n) { SND.unlock(); if (n > qNext()) { SND.bounce(); const b = map.nodes[n].b; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; } SND.select(); startStage(n); }
  $('t-quest').addEventListener('click', () => { SND.unlock(); SND.select(); openQuest(); });
  $('q-back').addEventListener('click', () => { SND.select(); walkId++; openTitle(); });

  async function startStage(n) {
    const d = TSUME.DATA[n - 1]; if (!d) return; count('tsume', { stage: n }); walkId++; gen++; FX.clear(); sel = chooser = anim = drag = demo = settle = null; pend = []; quietAt = introEnd = 0; fast = false; bumps.clear(); const my = gen, land = qLand(n), boss = n % 10 === 0, c = CASTLE.BY_ID[QUEST.LANDS[land].castle];
    G = { pos: new E.Pos(), human: 0, level: 'easy', hist: [], over: null, busy: true, cpuPlan: null, cpuIdx: 0, target: null, targetIdx: 0, lastMove: 0, score: 0, shown: 0.5, hint: 0, plan: null, danger: [], barriers: new Map(), celebrated: new Set([1, 2, 3, 4, 6, 7].flatMap(t => ['0p' + t, '1p' + t])), keys: [], checks: [], said: new Set(), prev: null, phase: 0, log: [], evals: {}, marks: null,
      lesson: { q: n, d, land, boss, castle: null, def: { steps: [] }, left: d[1], input: false, used: false, hint: 0, miss: 0 } };
    hideSheets(); $('hud').hidden = true; $('chip').hidden = true; $('talk').hidden = true; $('lesson').hidden = false; $('l-name').textContent = `第${n}問`; $('l-quit').textContent = '地図'; lesText('', ''); lesButtons({}); layout();
    if (boss) { SND.whoosh(0, 1.3); SND.riff(land); await FX.cutin({ text: c.name, motif: c.id, color: c.color, color2: c.color2, edge: FOE, dur: 2.3, sprite: sprite(8, 1, L.cw * 3), onHit: () => { SND.explosion(1.2); SND.hitChord(); } }); if (my !== gen) return; }
    tsumeSet();
  }
  const say = (t, mode) => { lesText(t, mode); if (store.settings.talk > 1) voice(t); };
  const tsumeDots = () => { const Q = G.lesson; $('l-dots').innerHTML = Array.from({ length: Q.d[1] }, (_, i) => `<s class="${i < Q.d[1] - Q.left ? 'on' : ''}"></s>`).join(''); };
  function tsumeAsk() { const Q = G.lesson; Q.input = true; tsumeDots(); $('l-hint').textContent = ['ヒント', 'もう一つ', '答えを見る'][Q.hint]; lesButtons({ hint: true, again: Q.left < Q.d[1] }); }
  function tsumeSet() {
    const Q = G.lesson; Q.left = Q.d[1]; Q.hint = 0; G.pos = TSUME.load(Q.d[0]); G.over = null; G.busy = false; G.hist = []; G.checks = []; G.lastMove = 0; G.marks = G.why = null; G.keys = [G.pos.key()]; G.barriers.clear(); if (Q.boss) syncBarriers(false); bumps.clear();
    for (let q = 0; q < 81; q++) if (G.pos.b[q]) bumps.set(q, { t0: clock + 0.04 + ((q * 7) % 11) * 0.025, h: 4, fall: true }); SND.clack(); FX.at(0.24, () => SND.dodo(2));
    const n = Q.q, c = CASTLE.BY_ID[QUEST.LANDS[Q.land].castle]; say(n === 1 ? '1手詰です。王手をかけて、玉の逃げ道をなくしましょう。' : Q.boss ? `${c.name}をくずしましょう。${Q.d[1]}手詰です。` : Q.d[1] === 3 && n < 34 ? '3手詰です。自分、相手、自分の順に指します。' : `${Q.d[1]}手詰です。`, 'ask'); tsumeAsk();
  }
  const calm = async my => { while (my === gen && (clock < quietAt || FX.busy)) await wait(50); return my === gen; };
  const MISS = { taken: 'その駒は、取られてしまいます。', escape: '玉に逃げられます。', block: '間に駒を入れられます。' };
  async function tsumeTry(m) {
    const Q = G.lesson, my = gen, r = TSUME.judge(G.pos, m, Q.left); sel = null; G.marks = null;
    if (r.why === 'nocheck') { SND.bounce(); FX.ring(...center((m >> 7) & 127), L.cw * 0.8, '#ff6a50', 0.35); FX.shake(4); say('王手になっていません。', 'miss'); return; }
    Q.input = false; lesButtons({});
    if (!r.ok) { // 指してみせて、玉方がどう受けるかを見てから、もどす
      Q.used = true; Q.miss++; const keep = G.pos.clone(), n = G.hist.length, lm = G.lastMove; if (!(await tsumePlay(m, my))) return; const mk = { from: r.reply & 127, to: (r.reply >> 7) & 127 }; say(MISS[r.why], 'miss'); await playMove(r.reply); if (my !== gen) return; if (mk.from < 81) G.marks = { list: [mk], color: '#ff6a4a' }; else G.marks = { list: [{ ring: mk.to }], color: '#ff6a4a' }; if (!(await calm(my))) return; await wait(1250); if (my !== gen) return;
      rewind(keep, n, lm); say(Q.miss > 1 && !Q.hint ? '困ったら、ヒントを押してください。' : `もう一度。あと${Q.left}手です。`, 'ask'); tsumeAsk(); return;
    }
    if (!(await tsumePlay(m, my))) return; if (r.mate) return tsumeClear(my);
    await wait(240); if (my !== gen) return; await playMove(r.reply); if (!(await calm(my))) return; Q.left = r.left; Q.hint = 0; say(Q.left === 1 ? 'とどめの一手です。' : `あと${Q.left}手です。`, 'ask'); tsumeAsk();
  }
  async function tsumePlay(m, my) { const Q = G.lesson; await playMove(m); if (my !== gen) return false; if (Q.boss) { const { gone } = syncBarriers(false); for (const b of gone) { const r = rectOf(b.c, b.side); FX.shatter(r, b.c.color); SND.shatter(); FX.shake(10); FX.stamp('崩', r.x + r.w / 2, r.y + r.h / 2, L.cw * 1.6, '#ff8a70', '#240402', 0.9); } } return calm(my); }
  function rewind(p, n, lm) { const now = G.pos.b; for (let q = 0; q < 81; q++) if (p.b[q] && p.b[q] !== now[q]) bumps.set(q, { t0: clock, h: 1.4 }); G.pos = p; G.over = null; G.busy = false; G.hist.length = n; G.checks.length = n; G.keys.length = n + 1; G.lastMove = lm; G.marks = null; if (G.lesson.boss) syncBarriers(true); SND.whoosh(); FX.flash('#8fc8ff', 0.25, 0.35); }
  function tsumeHint() {
    const Q = G.lesson, m = TSUME.solve(G.pos, Q.left); if (!m) return; Q.used = true; SND.select(); const f = m & 127, to = (m >> 7) & 127;
    if (Q.hint === 0) { Q.hint = 1; G.marks = { list: [{ ring: f }], color: '#ffe95a' }; say('この駒を使います。', 'ask'); } else if (Q.hint === 1) { Q.hint = 2; G.marks = { list: [{ from: f, to }, { ring: to }], color: '#ffe95a' }; say(f < 81 && m >> 14 && (G.pos.b[f] & 15) !== 5 ? 'ここに動かして、成ります。' : 'ここに指します。', 'ask'); } else return tsumeAnswer(); tsumeAsk();
  }
  async function tsumeAnswer() {
    const Q = G.lesson, my = gen; Q.input = false; G.marks = null; lesButtons({}); say('手順をお見せします。', 'say');
    while (true) { const m = TSUME.solve(G.pos, Q.left), r = TSUME.judge(G.pos, m, Q.left); if (!(await tsumePlay(m, my))) return; if (r.mate) break; await wait(300); if (my !== gen) return; await playMove(r.reply); if (!(await calm(my))) return; Q.left = r.left; tsumeDots(); await wait(260); if (my !== gen) return; }
    G.why = { t0: clock, ...TSUME.why(G.pos) }; await wait(2300); if (my !== gen) return; tsumeSet(); say('今度は、自分で指してみましょう。', 'ask');
  }
  async function tsumeClear(my) {
    const Q = G.lesson, n = Q.q, best = !Q.used, old = store.quest.c[n] || 0; Q.first = !old; Q.left = 0; tsumeDots(); store.quest.c[n] = Math.max(old, best ? 3 : 2); persist(); G.why = { t0: clock, ...TSUME.why(G.pos) };
    if (best) { FX.stamp('一発', L.W / 2, L.by + L.ch * 7.2, L.cw * 1.7, '#fff4a8', '#c04a08', 1.3); FX.sparks(L.W / 2, L.by + L.ch * 7.2, 40); SND.fanfare(); } else SND.shimmer();
    if (Q.boss) { await wait(1500); if (my !== gen) return; }
    say(n <= 3 ? '詰みです！ ×は、玉が行けない場所です。' : best ? '一発で正解です！' : '詰みです！', 'ok'); lesButtons({ again: true, next: Q.boss ? 'とどめ！' : n < 100 ? 'つぎへ' : '地図へ' });
  }
  function tsumeAgain() { const Q = G.lesson; if (G.busy) return; if (Q.left === 0) { Q.used = false; Q.miss = 0; } tsumeSet(); }
  async function tsumeNext() {
    const Q = G.lesson, my = gen, n = Q.q; if (Q.left) return; if (!Q.boss) return n < 100 && n + 1 <= qNext() ? startStage(n + 1) : openQuest();
    G.busy = true; G.why = null; lesButtons({}); lesText('', ''); const c = CASTLE.BY_ID[QUEST.LANDS[Q.land].castle], x = L.W / 2, y = L.by + L.ch * 4; SND.whoosh(0, 1.4);
    FX.screenCut(x, y, -0.5, c.color); SND.slash(0, 1.4); FX.at(0.35, () => { FX.screenBreak(x, y); SND.glass(1.5); SND.explosion(1.6); FX.shake(30); FX.burst(x, y, { n: 90, color: ['#fff', c.color, c.color2], v1: 17 }); }); FX.stamp('撃破', x, y, L.cw * 3, '#fff4da', '#7a1408', 1.7, 0.4); await wait(2100); if (my !== gen) return;
    if (Q.first) {
      const a = TRAVEL[Q.land], b = TRAVEL[Math.min(9, Q.land + 1)]; if (n === 100) { SND.roar(); SND.riff(3); await FX.cutin({ text: '全局制覇', motif: 'ryu', color: '#ffd23a', color2: '#a51608', dur: 3.4, onHit: () => { SND.explosion(1.6); SND.hitChord(); SND.fanfare(); } }); }
      else { SND.riff(Q.land); await FX.cutin({ text: NAME[b], motif: b === 14 ? 'uma' : b === 15 ? 'ryu' : null, color: '#ffd86a', color2: '#8a3a08', edge: MINE, dur: 2.2, sprite: sprite(b, 0, L.cw * 3.2), flipFrom: sprite(a, 0, L.cw * 3.2), onHit: () => { SND.explosion(1.1); SND.hitChord(); SND.fanfare(); } }); } if (my !== gen) return;
    }
    openQuest(n < 100 ? n : 0);
  }
  // なぜ詰みなのか。玉のまわりの8マスを、だれが見張っているかで示す
  function drawWhy() {
    const w = G.why; if (!w || G.busy || chooser) return; const t = clock - w.t0 - 0.25; if (t < 0) return; const [kx, ky] = center(w.king), u = L.cw;
    const beam = (f, x, y, k, c) => { const [a, b] = center(f), X = lerp(a, x, k), Y = lerp(b, y, k); ctx.lineCap = 'round'; for (const [col, lw] of [['rgba(10,4,12,.55)', 0.12], [c, 0.06]]) { ctx.strokeStyle = col; ctx.lineWidth = u * lw; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(X, Y); ctx.stroke(); } };
    w.around.forEach((q, i) => { const k = clamp((t - i * 0.09) / 0.22); if (k <= 0) return; const [x, y] = center(q.sq); ctx.save();
      if (q.wall) { ctx.globalAlpha = 0.75 * k; ctx.strokeStyle = '#2a1408'; ctx.lineWidth = u * 0.07; ctx.setLineDash([u * 0.14, u * 0.1]); ctx.strokeRect(x - u * 0.42, y - L.ch * 0.42, u * 0.84, L.ch * 0.84); }
      else { ctx.globalAlpha = 0.9; for (const f of q.by.slice(0, 2)) beam(f, x, y, k, '#ff8a5a'); if (k >= 1) { const s = u * 0.24 * (1 + Math.max(0, 0.6 - (t - i * 0.09 - 0.22) * 4)); for (const [c, lw] of [['#2a0404', 0.17], ['#ff3a24', 0.095]]) { ctx.strokeStyle = c; ctx.lineWidth = u * lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke(); } } } ctx.restore(); });
    ctx.save(); for (const f of w.by) beam(f, kx, ky, clamp(t / 0.25), '#ffe95a'); ctx.restore();
  }


  let bookFrom = null, bookTab = 'castle', bookScroll = 0;
  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { const f = bookFrom; bookTab = b.dataset.tab; bookScroll = 0; openBook(); bookFrom = f; SND.unlock(); SND.select(); }));
  function openBook() {
    if (G && G.busy && !G.over && !G.stub) return;
    bookFrom = sheets.find(s => !$(s).hidden && s !== 'book') || null;
    const grid = $('cards');
    grid.textContent = '';
    document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === bookTab)));
    if (bookTab === 'tech') { techCards(grid); show('book'); $('book').scrollTop = bookScroll; return; }
    for (const c of CASTLE.LIST) {
      const el = document.createElement('div'); el.className = 'card'; el.style.setProperty('--c', c.color);
      const mini = document.createElement('canvas'); mini.width = 200; mini.height = 200;
      drawMini(mini, c);
      el.innerHTML = `<h3>${c.name}</h3>${store.found[c.id] ? '<span class="seal">会得</span>' : ''}`;
      el.prepend(mini);
      const inf = COACH.INFO[c.id], pt = n => '●'.repeat(n) + '○'.repeat(5 - n), d = document.createElement('div'); d.className = 'info'; d.innerHTML = `<p><span>上の攻めに</span>${pt(inf.up)}</p><p><span>横の攻めに</span>${pt(inf.side)}</p><p><span>組みやすさ</span>${pt(inf.easy)}</p><small></small>`; d.querySelector('small').textContent = inf.one + inf.note; el.append(d);
      const row = document.createElement('div'); row.className = 'row';
      const see = document.createElement('button'); see.textContent = '▶ 見る'; see.onclick = () => { bookScroll = $('book').scrollTop; playDemo(c); };
      row.append(see);
      if (G && !G.over && bookFrom !== 'title') {
        const aim = document.createElement('button'); aim.textContent = G.target === c.id ? '◉ 目標中' : '◎ 目指す';
        aim.onclick = () => {
          G.target = G.target === c.id ? null : c.id; G.targetIdx = 0; G.celebrated.delete(G.human + c.id);
          if (G.target && !store.settings.assist) store.settings.assist = 1;
          persist(); syncOptions(); show(null); $('hud').hidden = false; afterTurnInfo(); save();
        };
        row.append(aim);
      }
      el.append(row);
      grid.append(el);
    }
    show('book'); $('book').scrollTop = bookScroll;
  }
  function drawMini(c2, c) {
    const g = c2.getContext('2d');
    const parts = c.parts.map(([t, s]) => [t, s % 9, (s / 9) | 0]);
    const cols = parts.map(p => p[1]);
    const x0 = Math.min(...cols) <= 2 ? 0 : Math.max(...cols) >= 6 ? 5 : 2;
    const n = 4, size = 200 / n, y0 = 5;
    g.fillStyle = '#d9a250'; g.fillRect(0, 0, 200, 200);
    g.strokeStyle = '#3a2008';
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * size, 0); g.lineTo(i * size, 200); g.moveTo(0, i * size); g.lineTo(200, i * size); g.stroke(); }
    for (const [t, col, row] of parts) {
      const x = (col - x0) * size, y = (row - y0) * size;
      g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 2, y + 2, size - 4, size - 4);
      g.drawImage(sprite(t, 0, size * 2), x + 2, y + 2, size - 4, size - 4);
    }
  }
  // 駒ごとの技の一覧
  const TECH_ROWS = [2, 6, 7, 3, 4, 5, 1, 14, 15, 8];
  function techCards(grid) {
    for (const t of [...TECH_ROWS, 0]) {
      const ids = t ? [...new Set([...(MOVES.SET[t].dash || []), ...MOVES.SET[t].cap, ...MOVES.SET[t].step])] : [...new Set([...MOVES.DROPS.big, ...MOVES.DROPS.small])];
      const el = document.createElement('div'); el.className = 'card tech'; el.style.setProperty('--c', t === 6 || t === 14 ? '#a99bff' : t === 7 || t === 15 ? '#ff7a6a' : '#e0b76a');
      const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 120; cv2.getContext('2d').drawImage(sprite(t || 1, 0, L.cw * 2), 0, 0, 120, 120);
      const h = document.createElement('h3'); h.textContent = t ? NAME[t] : '打つ';
      el.append(cv2, h);
      const box = document.createElement('div'); box.className = 'row';
      for (const id of ids) { const b = document.createElement('button'); b.textContent = '▶ ' + MOVES.TECH[id].name; b.onclick = () => { bookScroll = $('book').scrollTop; playTech(id, t); }; box.append(b); }
      if (t === 6 || t === 7) { const b = document.createElement('button'); b.className = 'evo'; b.textContent = '▶ 進化 ' + (t === 6 ? '龍馬' : '龍王'); b.onclick = () => { bookScroll = $('book').scrollTop; playEvolve(t); }; box.prepend(b); }
      el.append(box); grid.append(el);
    }
  }
  async function playEvolve(t) {
    SND.unlock();
    const hadGame = !!G;
    if (!hadGame) G = { pos: new E.Pos(), human: 0, barriers: new Map(), shown: 0.5, score: 0, over: null, busy: true, stub: true, hist: [], celebrated: new Set() };
    const me = G.human, S = q => { const i = CASTLE.sq(q); return me ? 80 - i : i; }, p = new E.Pos(), at = S(t === 6 ? '33' : '53'), key = me + 'p' + t, had = G.celebrated.has(key), g = G;
    for (const q of ['47', '67', '57', '37', '77']) p.b[S(q)] = E.mk(1, me);
    for (const q of ['43', '63', '73', '23', '42', '62', '51']) p.b[S(q)] = E.mk(q === '51' ? 8 : q[1] === '2' ? 5 : 1, 1 - me);
    p.b[at] = E.mk(t + 8, me); p.refresh();
    demo = { pos: p, barrier: null, stub: !hadGame, from: bookFrom };
    const mine = demo;
    show(null); $('hud').hidden = true; $('chip').hidden = true; FX.clear();
    await wait(350);
    if (demo !== mine) return;
    G.celebrated.delete(key); // 見本はいつも初回の長さで見せる
    const done = promotion(at, t, me, () => demo === mine);
    if (had) g.celebrated.add(key); else g.celebrated.delete(key);
    await done; await wait(2300);
    if (demo === mine) endDemo();
  }
  const PATHS = { 1: ['56', '55'], 2: ['58', '53'], 3: ['57', '45'], 4: ['56', '55'], 5: ['56', '55'], 6: ['88', '33'], 7: ['58', '53'], 8: ['56', '55'], 14: ['88', '33'], 15: ['58', '53'] };
  async function playTech(id, t) {
    SND.unlock();
    const hadGame = !!G;
    if (!hadGame) G = { pos: new E.Pos(), human: 0, barriers: new Map(), shown: 0.5, score: 0, over: null, busy: true, stub: true, hist: [], celebrated: new Set() };
    const drop = !t, type = t || MOVES.pick('demo', [1, 4, 5, 6, 7]), me = G.human, S = q => { const i = CASTLE.sq(q); return me ? 80 - i : i; };
    const kind = MOVES.TECH[id].for, [f, g] = drop ? ['', '55'] : /step/.test(kind) && !/dive|cap/.test(kind) && t !== 3 ? ['56', '55'] : PATHS[t], cap = drop || kind === 'step' ? 0 : MOVES.pick('dv', [4, 5, 3, 1]);
    const p = new E.Pos();
    for (const q of ['47', '67', '46', '66', '36', '76']) if (q !== f) p.b[S(q)] = E.mk(1, me);
    for (const q of ['43', '63', '34', '74', '42', '62', '52']) if (q !== g) p.b[S(q)] = E.mk(q[1] === '2' ? 5 : 1, 1 - me);
    if (!drop) p.b[S(f)] = E.mk(type, me);
    if (cap) p.b[S(g)] = E.mk(cap, 1 - me);
    p.refresh();
    demo = { pos: p, barrier: null, stub: !hadGame, from: bookFrom };
    const mine = demo;
    show(null); $('hud').hidden = true; $('chip').hidden = true; FX.clear();
    await wait(380);
    if (demo !== mine) return;
    const from = drop ? 80 + type : S(f), to = S(g);
    const res = await perform({ type, side: me, from, to, cap, drop, tech: id, start: drop && handPoint(me, type), commit: () => { if (!drop) p.b[from] = 0; p.b[to] = E.mk(type, me); }, alive: () => demo === mine });
    await wait(1100 + res.T * 1000);
    if (demo === mine) endDemo();
  }
  // 演出帳の見本: 盤に囲いを並べて再生する
  async function playDemo(c) {
    SND.unlock();
    const hadGame = !!G;
    if (!hadGame) G = { pos: new E.Pos(), human: 0, barriers: new Map(), shown: 0.5, score: 0, over: null, busy: true, stub: true, hist: [], celebrated: new Set() };
    const p = new E.Pos();
    for (const [t, s] of CASTLE.partsFor(c, G.human)) p.b[s] = E.mk(t, G.human);
    p.refresh();
    demo = { pos: p, barrier: null, stub: !hadGame, from: bookFrom };
    const mine = demo;
    show(null); $('hud').hidden = true; $('chip').hidden = true; FX.clear();
    await wait(350);
    if (demo !== mine) return;
    await formation(c, G.human);
    if (demo !== mine) return;
    SND.whoosh(0, 1.3); SND.riff(CASTLE.LIST.indexOf(c));
    voiceOf(c);
    await FX.cutin({ text: c.name, motif: c.id, color: c.color, color2: c.color2, dur: 2.7, sprite: sprite(8, G.human, L.cw * 3), onHit: () => { SND.explosion(1.2); SND.hitChord(); SND.fanfare(); } });
    if (demo !== mine) return;
    mine.barrier = { c, side: G.human, born: clock };
    const r = rectOf(c, G.human);
    FX.ring(r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h) * 1.3, c.color, 0.8, 0.4);
    for (const [, s] of CASTLE.partsFor(c, G.human)) { const [x, y] = center(s); FX.pillar(x, y, c.color, 0.8, 0.7); }
    SND.shimmer();
    await wait(2200);
    if (demo === mine) endDemo();
  }
  function endDemo() {
    const d = demo;
    if (!d) return;
    demo = anim = settle = null; bumps.clear(); FX.clear();
    if (d.stub) G = null;
    bookFrom = d.from;
    if (d.from) { if (d.from !== 'title') $('hud').hidden = false; show(d.from); openBook(); }
    else { $('hud').hidden = false; openBook(); }
  }
  $('btn-book').addEventListener('click', openBook);
  $('t-book').addEventListener('click', () => { G = null; bookScroll = 0; openBook(); });
  $('b-close').addEventListener('click', () => { if (bookFrom) show(bookFrom); else show(null); if (bookFrom === 'title') openTitle(); });

  let resizeT = 0;
  window.addEventListener('resize', () => { layout(); clearTimeout(resizeT); resizeT = setTimeout(() => { if (!$('quest').hidden) { if (map.W !== window.innerWidth) openQuest(); } else if (!$('title').hidden) paintGates(); }, 220); if (G && !G.stub && !G.lesson) updateChip(); if (rep) goPly(rep.i, rep.arrows); });
  const carried = window.claude?.hot?.data?.save;
  if (carried) store.save = carried;
  FX.setCanvas(cv);
  layout();
  SND.setMuted(store.settings.muted);
  startWorker();
  openTitle();
  requestAnimationFrame(frame);
  (document.fonts ? Promise.all([document.fonts.load('32px "Ougi Brush"', '歩王'), document.fonts.load('700 16px "Ougi Mincho"', '歩')]) : Promise.resolve()).then(() => { sprites.clear(); if (!$('title').hidden) paintGates(); }).catch(() => {});

  // 公開し直しで画面が読み込み直されても、対局を続けられるようにする
  window.claude?.hot?.snapshot?.(() => ({ save: store.save }));
  // 動作確認用
  window.__ougi = { get G() { return G; }, get L() { return L; }, center, playMove, playTech, playEvolve, perform, newGame, store, playDemo, CASTLE, finale, promotion, castleCutin, check, startLesson, openReport, openDojo, commit, DOJO, COACH, get clock() { return clock; }, startStage, openQuest, qNext, TSUME, QUEST };
})();
