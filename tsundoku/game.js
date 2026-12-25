/* 一生つんどく：ゲームの進行と画面 */
{
  const C = Core, $ = id => document.getElementById(id), cv = $('cv'), c = cv.getContext('2d');
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const DESK = { endless: { l: -6000, r: 6000 }, ten: { l: -6000, r: 0 } };
  const TEN = 10, KEY = 'tsundoku1', HOLD = 150;            // HOLD=本をつるす高さ
  let W = 0, H = 0, S = 1, dpr = 1, rnd = Math.random;

  /* ---------- 記録（この端末のブラウザの中だけ） ---------- */
  let rec = { n: 0, pts: 0, ten: 0, guide: true, snd: true, plays: 0 };
  try { Object.assign(rec, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* 保存できない環境でも遊べる */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) { /* 同上 */ } };

  /* ---------- 状態 ---------- */
  const G = { st: 'title', mode: 'endless', books: [], cur: null, next: null, t: 0, ph: 0, cx: 0, A: 120, ox: 0, oy: -300, sub: 'hold', wait: 0, fall: null, pts: 0, pip: 0, bm: 0, golds: 0, maxShift: 0, dang: 0, dangJ: null, shake: 0, slow: 1, crash: null, plan: null, creak: 0, bg: 380, stage: 0, lean: 0, snap: 0 };
  const cam = { x: 0, y: 0, z: 1 };
  let parts = [], texts = [];
  const dk = () => DESK[G.mode], height = () => G.books.reduce((s, b) => s + b.h, 0), n = () => G.books.length;
  // はじめの画面に置く本
  const SHOW = [['zukan', 3, 0, 1, 11], ['tanko', 0, 6, 0, 5], ['jiten', 2, -8, 0, 3], ['tanko', 5, 5, 1, 9], ['bunko', 6, -10, 0, 4]];

  /* ---------- 塔の見た目の位置。揺れと傾きを足す ---------- */
  function poses() {
    const B = G.books, Ht = height() || 1, sw = G.mode === 'ten' || G.st === 'title' ? 0 : C.swayAmp(n()) * Math.sin(TAU * C.swayHz * G.t);
    const out = []; let y = 0;
    const j = G.dangJ, k = j ? G.dang * 0.02 * (0.55 + 0.45 * Math.sin(G.t * 5)) * j.dir : 0;
    for (let i = 0; i < B.length; i++) {
      const b = B[i], cy = y + b.h / 2, f = cy / Ht;
      let px = b.x + (b.off || 0) + sw * Math.pow(f, 1.5), py = -cy, a = sw * 1.5 * Math.pow(f, 0.5) / Math.max(Ht, 200);
      if (k && i >= j.i) { const qx = j.dir > 0 ? j.R : j.L, qy = -j.y, dx = px - qx, dy = py - qy; px = qx + dx * Math.cos(k) - dy * Math.sin(k); py = qy + dx * Math.sin(k) + dy * Math.cos(k); a += k; }
      out.push({ x: px, y: py, a }); y += b.h;
    }
    return out;
  }
  const topOff = () => { if (!n()) return 0; const p = poses(); return p[n() - 1].x - G.books[n() - 1].x; };

  function weigh() {                                         // いちばん危ない、つなぎ目を探す
    const js = C.joints(G.books, dk()); let w = null, y = 0;
    js.forEach((j, i) => { j.y = y; y += G.books[i].h; if (n() > 1 && (!w || j.margin < w.margin)) w = j; });
    if (w) w.dir = w.c > (w.L + w.R) / 2 ? 1 : -1;
    G.dangJ = w; G.dangTo = w && !G.plan ? clamp(1 - w.margin / 24, 0, 1) : 0;
  }

  /* ---------- 本を用意する ---------- */
  function newBook() {
    const last = G.next || G.cur || G.books[n() - 1], ink = last ? last.ink : -1;
    if (G.mode === 'ten') { const b = C.makeBook('tanko', rnd, ink); if (b.face === 2) b.face = 0; return b; }
    return C.makeBook(C.pickKind(n() + (G.next ? 1 : 0), rnd), rnd, ink);
  }
  function swingTo() {
    const b = G.cur || G.next, top = G.books[n() - 1];
    if (G.mode === 'ten' && !top) return [-30, 105];
    return [top ? top.x : 0, C.swing(top, b)];
  }

  function start(mode, plan) {
    if (!plan && window.gtag) gtag('event', 'play_tsundoku', { mode });   // アクセス計測
    Snd.init(); Object.assign(G, { st: 'play', mode, books: [], cur: null, next: null, sub: 'hold', wait: 0.35, fall: null, pts: 0, pip: 0, bm: 0, golds: 0, maxShift: 0, dang: 0, dangTo: 0, dangJ: null, crash: null, slow: 1, plan: plan || null, ph: 0.25, labels: false });
    G.bg = home(); G.stage = 0; G.lean = 0; parts = []; texts = []; G.cur = newBook(); G.next = newBook(); G.cx = mode === 'ten' ? -30 : 0;
    Snd.level(0); Snd.music(true); Snd.page(); ui(); hint();
    if (document.activeElement) document.activeElement.blur();
  }
  function title() {
    G.st = 'title'; G.mode = 'endless'; G.crash = null; G.plan = null; G.dang = 0; G.dangJ = null; G.cur = null; parts = []; texts = [];
    G.books = SHOW.map(([k, ink, x, face, seed]) => Object.assign(C.makeBook(k, Art.rng(seed), -1), { x, ink, face, seed: seed * 37 + 2, flip: false })); G.bg = home();
    Snd.music(false); ui(); snapCam();
  }

  /* ---------- 落とす ---------- */
  function press() {
    if (G.st !== 'play' || G.plan || G.sub !== 'hold' || G.wait > 0) return;
    release(G.ox);
  }
  function release(x) {
    G.fall = { b: G.cur, x, y0: G.oy + G.cur.h / 2, k: 0 }; G.sub = 'fall'; G.cur = null; G.snap = 1; Snd.release();
  }
  function land() {
    const f = G.fall, b = f.b, off = topOff(), x = f.x - off, r = C.drop(G.books, dk(), b, x), topY = -height();
    G.fall = null; b.x = r.x; b.off = 0;
    if (r.r === 'stay') return settle(b, r, off);
    if (G.bm > 0 && G.mode === 'endless') {                  // しおりが助けてくれる
      G.bm--; const top = G.books[n() - 1], was = x; b.x = clamp(x, top.x - top.w / 2, top.x + top.w / 2); G.books.push(b);
      C.straighten(G.books, dk()).forEach((nx, i) => { const q = G.books[i], o = i === n() - 1 ? was : q.x; q.off = o - nx; q.x = nx; });
      G.pts += 10; say('しおりで、助かった', off + b.x, topY - 46, 25, 1); ribbon(off + b.x, topY); Snd.save(); G.shake = 5; after(); return;
    }
    G.books.push(b); crash(r, x + off, topY - b.h / 2);
  }
  function settle(b, r, off) {
    G.books.push(b); b.sq = 1; const y = -height(), X = b.x + off;
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1; parts.push({ x: X + s * b.w * 0.46, y: y + b.h, vx: s * (30 + rnd() * 80), vy: -10 - rnd() * 40, g: 60, life: 0.4, r: 1 + rnd() * 2.2, col: '#e9e0cc', a: 0.5 }); }
    Snd.land(C.mass(b)); G.shake = Math.min(4, C.mass(b) / 1600);
    G.maxShift = Math.max(G.maxShift, r.ratio);
    if (G.mode === 'endless') {
      const p = C.points(r); G.pts += p;
      if (r.gold) {
        G.golds++; Snd.gold(G.golds); say(r.half ? 'ぴったり半分' : 'ギリギリ', X, y - 62, 27, 2);
        if (G.bm < 3 && ++G.pip >= 3) { G.pip = 0; G.bm++; Snd.mark(); say('しおりを1本もらった', X, y - 108, 19); }
      }
      say('+' + p, X + b.w * 0.5 + 16, y + 2, r.gold ? 21 : 17);
      const st = Art.stageAt(n()); if (st !== G.stage) { G.stage = st; Snd.tens(); }
    }
    after();
  }
  function after() {
    weigh(); G.sub = 'land'; G.wait = 0.16; G.cur = G.next; G.next = newBook(); Snd.level(n());
    if (G.mode === 'ten' && n() >= TEN) { G.sub = 'done'; G.wait = 1.1; G.cur = null; }
    hud(); hint();
  }

  /* ---------- 崩れる ---------- */
  function crash(r, fx, fy) {
    const p = poses(); if (r.r === 'miss') { p[n() - 1].x = fx; p[n() - 1].y = fy; }
    G.st = 'crash'; G.crashT = 0; G.why = r; G.slow = calm || r.r === 'miss' ? 1 : r.joint === n() - 1 ? 0.75 : 0.3; G.shake = r.r === 'miss' ? 2 : 9; G.n = n() - 1;
    Snd.crash(); Snd.music(false);
    const M = window.Matter, d = dk(), from = r.r === 'miss' ? n() - 1 : r.joint;
    if (!M) { G.crash = { free: p.map((q, i) => ({ x: q.x, y: q.y, angle: q.a, on: i >= from, vx: (r.dir || 0) * (30 + rnd() * 90), vy: 0, va: (r.dir || 1) * (0.5 + rnd() * 2) })) }; return; }
    const en = M.Engine.create({ positionIterations: 10, velocityIterations: 8 }); en.gravity.y = 1.35;
    const fixed = { isStatic: true, friction: 0.8 };
    M.Composite.add(en.world, [M.Bodies.rectangle((d.l + d.r) / 2, 15 + (G.mode === 'ten' ? 0 : 185), d.r - d.l, G.mode === 'ten' ? 30 : 400, fixed), M.Bodies.rectangle(0, 176 + 200, 12000, 400, fixed)]);
    const bs = G.books.map((b, i) => {
      const q = M.Bodies.rectangle(p[i].x, p[i].y, b.w, b.h, { friction: 0.55, frictionStatic: 0.9, restitution: 0.06, density: 0.001 * b.d, slop: 0.02 });
      M.Body.setAngle(q, p[i].a); if (i < from) M.Body.setStatic(q, true); return q;
    });
    if (r.r === 'fall') { const y0 = p[from].y + G.books[from].h / 2; for (let i = from; i < bs.length; i++) { const w = r.dir * 0.007; M.Body.setAngularVelocity(bs[i], w); M.Body.setVelocity(bs[i], { x: -(p[i].y - y0) * w, y: 0 }); } }
    else M.Body.setVelocity(bs[from], { x: 0, y: 9 });
    M.Composite.add(en.world, bs); let lastHit = 0;
    M.Events.on(en, 'collisionStart', e => {
      for (const q of e.pairs) {
        const a = q.bodyA, b = q.bodyB, v = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
        if (v < 1.6) continue;
        for (const z of [a, b]) if (z.isStatic && bs.includes(z)) M.Body.setStatic(z, false);
        if (G.crashT - lastHit > 0.045) { lastHit = G.crashT; Snd.hit(v / 11); if (v > 6) for (let i = 0; i < 2; i++) parts.push({ x: q.collision.supports[0] ? q.collision.supports[0].x : a.position.x, y: a.position.y, vx: (rnd() - 0.5) * 160, vy: -40 - rnd() * 130, g: 170, life: 1.3, r: 5, col: '#efe8d3', paper: 1, rot: rnd() * 6, a: 1 }); }
      }
    });
    G.crash = { M, en, bs, acc: 0 };
  }
  function stepCrash(dt) {
    G.crashT += dt; G.slow = Math.min(1, G.slow + dt * 1.1); const d = dt * G.slow, k = G.crash;
    if (k.bs) { k.acc += d * 1000; while (k.acc >= 1000 / 120) { k.M.Engine.update(k.en, 1000 / 120); k.acc -= 1000 / 120; } }
    else for (const q of k.free) if (q.on) { q.vy += 1300 * d; q.x += q.vx * d; q.y += q.vy * d; q.angle += q.va * d; if (q.y > 0) { q.y = 0; q.vy *= -0.2; q.vx *= 0.8; q.va *= 0.5; } }
    if (G.st === 'crash' && G.crashT > (G.why.r === 'miss' ? 1.5 : 2.2)) finish(false);
  }

  /* ---------- 結果 ---------- */
  const RANK = [[84, '伝説館長'], [55, '館長'], [37, '司書長'], [20, '司書'], [10, '図書委員'], [0, '見習']];
  const RANK10 = [[0.95, '伝説館長'], [0.85, '館長'], [0.72, '司書長'], [0.58, '司書'], [0.4, '図書委員'], [0, '見習']];
  const reach = () => Math.max(0, ...G.books.map(b => (b.x + b.w / 2) / 128));
  const f2 = v => v.toFixed(2);
  function row(k, v, isNew) { return `<div><dt>${k}</dt><dd>${v}${isNew ? '<small>新記録</small>' : ''}</dd></div>`; }
  function finish(ok) {
    G.st = 'over'; G.endAt = performance.now(); const cnt = ok ? n() : G.n, lim = C.limit(TEN); let T, P, D, st = '';
    const why = G.why, last = n() - 1;
    const cause = ok ? '' : why.r === 'miss' ? '最後の本が、下の本に届きませんでした。' : why.joint === last ? (last ? '最後の本が、下の本の半分より外に出ました。' : '本の半分より多く、机の外に出ました。') : why.joint === 0 ? '塔ぜんたいの重心が、いちばん下の本の外に出ました。' : `下から${why.joint}冊目の上で、重心がはみ出しました。`;
    if (G.plan) {
      T = '下ほど、少しずつ'; P = `ずらす幅は、上から順に本の1/2、1/4、1/6、1/8……。下の本ほど小さくずらすと、上の重さを支えたまま伸ばせます。`;
      D = row('10冊で', f2(lim) + '冊ぶん') + row('2冊ぶん伸ばすには', '31冊') + row('3冊ぶん伸ばすには', '227冊');
    } else if (G.mode === 'endless') {
      const nn = cnt > rec.n, np = G.pts > rec.pts; rec.plays++; rec.n = Math.max(rec.n, cnt); rec.pts = Math.max(rec.pts, G.pts);
      keep();
      T = '崩れました'; P = cause; st = RANK.find(r => cnt >= r[0])[1];
      D = row('積んだ本', cnt + '冊', nn && cnt) + row('着いた高さ', Art.STAGES[Art.stageAt(cnt)].n) + row('点', G.pts.toLocaleString('ja-JP'), np && G.pts) + row('ギリギリ', G.golds + '回');
    } else {
      const v = ok ? reach() : 0, nw = v > rec.ten + 1e-9; rec.plays++; if (nw) rec.ten = v; keep();
      T = ok ? '積みきりました' : '崩れました'; st = ok ? RANK10.find(r => v / lim >= r[0])[1] : '';
      P = ok ? (v / lim > 0.9 ? 'ほとんど理論の限界です。' : '下の本ほど小さく、上の本ほど大きくずらすと、もっと伸ばせます。') : cause;
      D = row('はみ出し', ok ? f2(v) + '冊ぶん' : '記録なし', nw) + row('理論の限界', f2(lim) + '冊ぶん') + (ok ? row('限界に対して', Math.floor(v / lim * 100) + '%') : row('積めた本', cnt + '冊'));
    }
    $('eT').textContent = T; $('eP').textContent = P; $('eD').innerHTML = D; $('stamp').innerHTML = st.length > 3 ? st.slice(0, 2) + '<br>' + st.slice(2) : st; $('stamp').hidden = !st; const now = new Date(); $('eY').textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 第${rec.plays || 1}刷`; $('card').classList.toggle('wide', !st);
    $('again').textContent = G.plan ? '自分でやる' : 'もう一回'; ui(); if (ok) Snd.clear(); const q = $('card').getBoundingClientRect(); G.room = W >= 700 ? [(q.left) / 2, H * 0.9, 1] : [W / 2, Math.max(150, H - q.height - 34), 0];
    setTimeout(() => { if (G.st === 'over') $('again').focus({ preventScroll: true }); }, 500);
  }

  /* ---------- 飾り ---------- */
  function say(s, x, y, size, ring) { texts.push({ s, x: clamp(x, cam.x - 118, cam.x + 118), y, size, ring, t: 0, seed: Math.floor(rnd() * 99) }); }
  function ribbon(x, y) { for (let i = 0; i < 22; i++) parts.push({ x: x + (rnd() - 0.5) * 140, y: y + rnd() * 60, vx: (rnd() - 0.5) * 120, vy: -60 - rnd() * 150, g: 190, life: 1.1, r: 6, col: '#b9352b', paper: 1, rot: rnd() * 6, a: 1 }); }

  /* ---------- 時間を進める ---------- */
  function step(dt) {
    G.t += dt; G.dang += ((G.dangTo || 0) - G.dang) * Math.min(1, dt * 4); G.shake *= Math.exp(-dt * 7); G.snap = Math.max(0, G.snap - dt * 4);
    for (const b of G.books) { if (b.off) { b.off *= Math.exp(-dt * 9); if (Math.abs(b.off) < 0.05) b.off = 0; } if (b.sq) b.sq = Math.max(0, b.sq - dt * 5); }
    for (const p of parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.paper) { p.vx *= 0.985; p.vy *= 0.97; p.rot += dt * 5; } } parts = parts.filter(p => p.life > 0);
    for (const q of texts) q.t += dt; texts = texts.filter(q => q.t < 1.4);
    if (G.st === 'play') {
      const [cx, A] = swingTo(), e = Math.min(1, dt * 7), was = G.ox; G.cx = mix(G.cx, cx, e); G.A = mix(G.A, A, e);
      G.ph += dt / (G.plan ? 1.7 : G.mode === 'ten' ? 2.9 : C.period(n())); const p = G.ph % 1, tr = p < 0.5 ? 4 * p - 1 : 3 - 4 * p;
      G.ox = G.cx + G.A * (0.8 * tr + 0.2 * Math.sin(tr * Math.PI / 2)); G.lean = mix(G.lean, clamp((was - G.ox) / Math.max(dt, 0.004) / 900, -0.5, 0.5), Math.min(1, dt * 7));
      const hang = -height() - HOLD - (G.cur || G.next || { h: 20 }).h; G.oy = mix(G.oy, hang, Math.min(1, dt * 6));
      if (G.wait > 0) { G.wait -= dt; if (G.wait <= 0) { if (G.sub === 'land') G.sub = 'hold'; else if (G.sub === 'done') { G.labels = !!G.plan; finish(true); } } }
      if (G.plan && G.sub === 'hold' && G.wait <= 0) { const x = G.plan[n()]; if ((was - x) * (G.ox - x) <= 0) release(x); }
      if (G.fall) { G.fall.k += dt / C.FALL; if (G.fall.k >= 1) land(); }
      if (G.dang > 0.55 && (G.creak -= dt) < 0) { G.creak = 0.5 + rnd() * 0.5; Snd.creak(G.dang); }
    } else if (G.crash) stepCrash(dt);
    // 背景の高さ。積むたびに上り、崩れると地上まで落ちる
    const to = bgTo(), k = G.st === 'crash' || (G.st === 'over' && G.crash) ? 1.7 : 2.6; G.bg = mix(G.bg, to, 1 - Math.exp(-dt * k));
    moveCam(dt);
  }
  const home = () => 0.44 * H / S;                         // 机の上が高さ0にそろう位置
  const bgTo = () => G.mode === 'ten' || G.st !== 'play' ? home() : Art.altAt(n(), home(), Art.TOP - 0.36 * H / S - 30);
  function aim() {
    const top = -height(); let x = 0, y, z = 1;
    if (G.st === 'title') { const m = $('menu').getBoundingClientRect().top; y = (H * 0.6 - (m - 46 * S)) / S; return [0, y, 1]; }
    const low = -0.2 * H / S;
    if (G.st === 'over') {                                   // 結果の札に隠れないところへ、塔を寄せる
      const [px, bot] = G.room, h = height(), ten = G.mode === 'ten', under = ten ? 108 : 46;
      z = clamp(Math.min((bot - 20) / S / (h + under + (G.crash ? 40 : 90)), ten ? Math.min(W, px * 2) / S / 400 : 9), 0.3, 1); const k = S * z;
      return [(ten ? 42 : 0) + (W / 2 - px) / k, under - (bot - H * 0.6) / k, z];
    }
    if (G.st === 'play' || !G.crash) { y = Math.min(top, low); x = G.mode === 'ten' ? 42 : (G.books[n() - 1] || { x: 0 }).x * 0.6; }
    else { const h = height(); z = clamp((H * 0.62 / S) / (h + 90), 0.34, 1); y = Math.min(low / z, -h * 0.42); x = G.mode === 'ten' ? 42 : (G.why.dir || 0) * 34; }
    return [x, y, z];
  }
  function moveCam(dt) { const [x, y, z] = aim(), k = 1 - Math.exp(-dt * (G.st === 'crash' ? 2.6 : 4)); cam.x = mix(cam.x, x, k); cam.y = mix(cam.y, y, k); cam.z = mix(cam.z, z, k); }
  function snapCam() { [cam.x, cam.y, cam.z] = aim(); }

  /* ---------- 描く ---------- */
  function txt(s, x, y, size, o = {}) {
    c.font = (o.w || 700) + ' ' + size + 'px ' + (o.f || Art.GOTHIC); c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = o.edge || 'rgba(251,250,245,.92)'; c.lineWidth = o.lw || size * 0.24; c.strokeText(s, x, y); c.fillStyle = o.col || Art.INK; c.fillText(s, x, y);
  }
  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const z = S * cam.z, q = calm ? 0 : G.shake, sx = Math.sin(G.t * 71) * q, sy = Math.cos(G.t * 83) * q, title = G.st === 'title';
    const a = title ? home() + (0.8 * H - ((0 - cam.y) * z + H * 0.6)) / S * -1 : G.bg + (G.mode === 'ten' ? 0 : 0);
    const v = Art.backdrop(c, W, H, a, S, -cam.x * S * 0.12); if (!title && G.mode === 'endless') Art.captions(c, v, [136, 142]);
    c.save(); c.translate(W / 2 + sx, H * 0.6 + sy); c.scale(z, z); c.translate(-cam.x, -cam.y);
    const x0 = cam.x - W / 2 / z - 12, x1 = cam.x + W / 2 / z + 12, y0 = cam.y - H * 0.6 / z - 12, y1 = cam.y + H * 0.4 / z + 12, ten = G.mode === 'ten';
    if (y1 > -4) Art.table(c, x0, x1, ten ? 0 : null, y1);
    if (ten) ruler();
    // 本
    if (G.crash) { const bs = G.crash.bs || G.crash.free; G.books.forEach((b, i) => { const p = G.crash.bs ? bs[i].position : bs[i]; Art.book(c, b, p.x, p.y, bs[i].angle, 0); }); }
    else {
      const p = poses(); if (n() && y1 > 0) Art.shade(c, p[0].x - G.books[0].w / 2 - 3, p[0].x + G.books[0].w / 2 + 3, 0);
      G.books.forEach((b, i) => { if (p[i].y > y1 + 50) return; Art.book(c, b, p[i].x, p[i].y, p[i].a, b.sq); if (i) { const u = G.books[i - 1], l = Math.max(p[i].x - b.w / 2, p[i - 1].x - u.w / 2), r = Math.min(p[i].x + b.w / 2, p[i - 1].x + u.w / 2); c.save(); c.translate((l + r) / 2, p[i].y + b.h / 2 + (((l + r) / 2) - p[i].x) * p[i].a); c.rotate(p[i].a); Art.shade(c, (l - r) / 2, (r - l) / 2, 0); c.restore(); } });
    }
    if (G.labels) { let y = 0; G.books.forEach((b, i) => { const k = 2 * (n() - i); if (i >= n() - 5) txt('1/' + k, b.x + b.w / 2 + 8, -y - b.h / 2, 15, { al: 'left', col: Art.RED }); y += b.h; }); }
    if (title) cover();
    // つるした本
    if (G.st === 'play') {
      guide(); const up = y0 - 20, b = G.cur || G.next;
      if (G.cur) { const k = G.sub === 'land' ? clamp(1 - G.wait / 0.16, 0, 1) : 1, y = G.oy - (1 - k) * 60; c.globalAlpha = k; Art.sling(c, G.cur, G.ox, y, G.lean, up, false); Art.book(c, G.cur, G.ox, y + G.cur.h / 2, 0, 0); Art.sling(c, G.cur, G.ox, y, G.lean, up, true); c.globalAlpha = 1; }
      if (G.fall) { const f = G.fall, y2 = -height() - f.b.h / 2; Art.book(c, f.b, f.x, mix(f.y0, y2, f.k * f.k), 0, 0); if (G.snap > 0) { c.globalAlpha = G.snap; const r = 1 - G.snap; Art.twine(c, [[f.x + G.lean * 300, up], [f.x + G.lean * 46, f.y0 - 70 - r * 90], [f.x - 16 - r * 20, f.y0 - 44 - r * 60]], 2); Art.twine(c, [[f.x + G.lean * 46, f.y0 - 70 - r * 90], [f.x + 18 + r * 16, f.y0 - 38 - r * 70]], 1.6); c.globalAlpha = 1; } }
    }
    for (const p of parts) { c.save(); c.globalAlpha = Math.min(1, p.life * 2.4) * p.a; c.translate(p.x, p.y); c.fillStyle = p.col; if (p.paper) { c.rotate(p.rot); c.fillRect(-p.r, -p.r * 0.7, p.r * 2, p.r * 1.4 * Math.abs(Math.cos(p.rot * 1.7))); } else { c.beginPath(); c.arc(0, 0, p.r * (1.6 - p.life), 0, TAU); c.fill(); } c.restore(); }
    // 赤えんぴつの書きこみ
    for (const q of texts) {
      c.save(); c.globalAlpha = clamp((1.4 - q.t) * 3.5, 0, 1); c.translate(q.x, q.y - q.t * 8); c.rotate(-0.05); const show = Math.ceil(q.s.length * clamp(q.t * 9, 0, 1)); txt(q.s.slice(0, show), 0, 0, q.size, { f: Art.PEN, w: 400, col: Art.RED, lw: q.size * 0.26 });
      if (q.ring) { const w = q.s.length * q.size * 0.62, h = q.size * 1.05, k = clamp((q.t - 0.08) * 4.5, 0, 1); c.lineCap = 'round'; c.strokeStyle = 'rgba(251,250,245,.85)'; c.lineWidth = 6; Art.circle(c, w, h, k, q.seed); c.strokeStyle = Art.RED; c.lineWidth = 2.6; Art.circle(c, w, h, k, q.seed); }
      c.restore();
    }
    c.restore();
  }
  // はじめの画面：積んだ本の上に、この本の表紙を立てる
  const jacket = new Image(); jacket.src = 'img/cover.webp';
  function cover() {
    if (!(jacket.complete && jacket.naturalWidth)) return; const h = Math.min(330, (cam.y * -1 + 0) + H * 0.6 / S - 130 - 26), w = h * 0.7; if (h < 60) return;
    c.save(); c.translate(0, -height()); c.fillStyle = 'rgba(12,8,8,.38)'; c.beginPath(); c.ellipse(6, -1, w * 0.52, 5, 0, 0, TAU); c.fill(); c.rotate(-0.022);
    c.fillStyle = '#16304a'; c.fillRect(-w / 2 - 8, -h + 2, 8, h - 2); c.fillStyle = '#ded5bf'; c.fillRect(-w / 2 - 6, -h + 5, 7, h - 7); c.drawImage(jacket, -w / 2, -h, w, h); c.restore();
  }
  // 重心の目安：次の本の中心を、どこに置けば崩れないか
  function guide() {
    if (!rec.guide || G.plan || !G.cur) return; const b = G.cur, s = C.safeRange(G.books, dk(), b), top = G.books[n() - 1], y = -8, lo = top ? s.lo : -128, hi = top ? Math.max(s.hi, s.lo + 0.5) : 0;
    c.save(); c.lineCap = 'butt';
    if (top) { const p = poses()[n() - 1]; c.translate(p.x, p.y); c.rotate(p.a); c.translate(-top.x, -top.h / 2); }
    const bar = (a, z, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a, y); c.lineTo(z, y); c.stroke(); };
    if (s.ok && (top || G.mode === 'ten')) {
      bar(lo - 1.5, hi + 1.5, 'rgba(31,34,40,.85)', 6.5); bar(lo, hi, '#fbfaf5', 3.6);
      if (G.mode === 'endless' && top) { const w = Math.min(C.GOLD, hi - lo), m = top.w * 0.1; if (Math.abs(hi - top.x) >= m + 6) bar(Math.max(hi - w, hi > top.x ? top.x + m : -1e9), hi, Art.RED, 3.6); if (Math.abs(lo - top.x) >= m + 6) bar(lo, Math.min(lo + w, lo < top.x ? top.x - m : 1e9), Art.RED, 3.6); }
      for (const x of [lo, hi]) { c.strokeStyle = 'rgba(31,34,40,.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x, y + 6); c.stroke(); }
    } else if (top) { for (const [col, w] of [['#fbfaf5', 6], [Art.RED, 3]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(top.x - 9, y - 8); c.lineTo(top.x + 9, y + 7); c.moveTo(top.x + 9, y - 8); c.lineTo(top.x - 9, y + 7); c.stroke(); } }
    c.restore();
    const ya = G.oy + b.h + 3, yb = -height() - 15; for (const [col, w, d] of [['rgba(251,250,245,.6)', 3, []], [Art.INK, 1.3, [5, 4]]]) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(d); c.beginPath(); c.moveTo(G.ox, ya); c.lineTo(G.ox, yb); c.stroke(); } c.setLineDash([]);
    c.fillStyle = Art.INK; c.strokeStyle = '#fbfaf5'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(G.ox - 4.5, yb - 9); c.lineTo(G.ox + 4.5, yb - 9); c.lineTo(G.ox, yb + 3); c.closePath(); c.stroke(); c.fill();
  }
  function ruler() {
    const L = C.limit(TEN) * 128, R = G.crash ? 0 : reach() * 128, ln = (x, a, b, col, dash = []) => { for (const [k, w, d] of [['rgba(251,250,245,.62)', 3.2, []], [col, 1.6, dash]]) { c.setLineDash(d); c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x, a); c.lineTo(x, b); c.stroke(); } };
    ln(0, -262, -2, Art.INK, [6, 5]); ln(L, -262, 62, Art.RED, [6, 5]); c.setLineDash([]);
    txt('理論の限界', L, 77, 14, { col: Art.RED }); txt(f2(C.limit(TEN)) + '冊ぶん', L, 96, 14, { col: Art.RED });
    c.fillStyle = '#efe6cc'; c.strokeStyle = 'rgba(40,26,14,.8)'; c.lineWidth = 0.8; c.beginPath(); c.rect(0, 38, 226, 15); c.fill(); c.stroke();          // ものさし（1目もり＝本の1/10）
    c.fillStyle = Art.INK; for (let i = 0; i <= 17; i++) { const x = i * 12.8 + 0.2; c.fillRect(x, 38, 0.8, i % 10 === 0 ? 10 : i % 5 === 0 ? 7.5 : 4.5); }
    if (R > 1) { c.fillStyle = Art.RED; c.fillRect(0, 38, R, 2.6); ln(R, -2, 46, Art.RED); txt(f2(R / 128) + '冊ぶん', Math.max(34, Math.min(R / 2, 118)), 68, 17); }
  }

  /* ---------- 画面の部品 ---------- */
  function ui() {
    $('menu').hidden = G.st !== 'title'; $('hud').hidden = G.st === 'title' || G.st === 'over'; $('end').hidden = G.st !== 'over';
    $('best1').textContent = rec.n ? `${rec.n}冊 ${Art.STAGES[Art.stageAt(rec.n)].n}` : '始める'; $('best2').textContent = rec.ten ? `${f2(rec.ten)}冊ぶん` : '始める';
    $('guide').setAttribute('aria-pressed', rec.guide); $('snd').setAttribute('aria-pressed', rec.snd);
    hud();
  }
  function hud() {
    if (G.st === 'title') return; const e = G.mode === 'endless';
    $('num').textContent = n(); $('unit').textContent = e ? '冊' : '/' + TEN + '冊'; $('sub').textContent = e ? G.pts.toLocaleString('ja-JP') + '点' : f2(reach()) + '冊ぶん'; $('place').textContent = e ? Art.STAGES[Art.stageAt(n())].n : G.plan ? 'お手本' : 'はみ出し'; $('place').className = $('place').textContent.length > 7 ? 'long' : '';
    $('marks').hidden = !e; [...$('marks').children].forEach((m, i) => m.style.setProperty('--f', i < G.bm ? 1 : i === G.bm ? G.pip / 3 : 0)); $('marks').setAttribute('aria-label', `しおり ${G.bm}本`);
    $('next').hidden = !e; if (G.next && e) { const m = $('next').lastElementChild, sp = Art.sprite(G.next); m.width = sp.width; m.height = sp.height; m.style.width = sp.width / 3 * 0.55 + 'px'; m.getContext('2d').drawImage(sp, 0, 0); }
  }
  function hint() {
    let s = ''; const k = n();
    if (G.st === 'play' && !G.plan && G.mode === 'endless' && rec.plays < 3) s = k === 0 ? (matchMedia('(pointer:coarse)').matches ? '画面をタップして、本を落とす' : 'スペースキーかクリックで、本を落とす') : k === 1 ? '点線の先が白い線の上にあれば、崩れない' : k === 2 ? '線の端の赤いところは高得点。外に出ると崩れる' : k === 3 ? '赤いところに3回で、しおりが1本。崩れても1回助かる' : '';
    if (G.st === 'play' && !G.plan && G.mode === 'ten') s = k === 0 ? '10冊使って、机の右へ伸ばそう' : '';
    $('hint').textContent = s; $('hint').classList.toggle('up', G.mode === 'ten');
  }

  function demo() { const p = []; let e = 0; for (let k = TEN; k >= 1; k--) { e += 128 / (2 * k); p.push(e - 64 - 0.01); } start('ten', p); }
  $('go1').onclick = () => start('endless'); $('go2').onclick = () => start('ten'); $('demo').onclick = demo;
  $('guide').onclick = () => { rec.guide = !rec.guide; keep(); Snd.init(); Snd.ui(); ui(); };
  $('snd').onclick = () => { rec.snd = !rec.snd; keep(); Snd.set(rec.snd); Snd.init(); Snd.ui(); ui(); };
  const calmTap = f => () => { if (performance.now() - G.endAt > 450) f(); };   // 連打で結果を飛ばさない
  $('again').onclick = calmTap(() => start(G.mode)); $('home').onclick = calmTap(title); $('quit').onclick = title;
  cv.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
  addEventListener('keydown', e => { if (e.repeat) return; if ((e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'Enter') && G.st === 'play' && document.activeElement !== $('quit')) { e.preventDefault(); press(); } if (e.code === 'Escape' && G.st !== 'title') title(); });
  function size() { W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; S = Math.min(W / 400, H / 720, 1.35); snapCam(); if (G.st !== 'play') G.bg = home(); }
  addEventListener('resize', size);

  /* ---------- はじめる ---------- */
  Snd.set(rec.snd); title(); size();
  $('grain').style.backgroundImage = `url(${Art.grain().toDataURL()})`; for (let i = 0; i < 3; i++) Art.pic(i);
  // 書体が届いたら、背文字を描き直す
  if (document.fonts) Promise.all(['700 16px "TD Mincho"', '500 16px "TD Mincho"', '700 16px "TD Gothic"', '500 16px "TD Gothic"', '16px "TD Antique"', '16px "TD Pen"'].map(f => document.fonts.load(f, '一生つんどく'))).then(() => { for (const b of [...G.books, G.cur, G.next]) if (b) b.cv = null; if (G.st !== 'title') hud(); draw(); }).catch(() => { });
  // 新しい版に差しかわったとき、積みかけの塔を引きつぐ
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) {
    hot.snapshot(() => G.st === 'play' && !G.plan ? { mode: G.mode, books: G.books.map(b => Object.assign({}, b, { off: 0, sq: 0, cv: null })), pts: G.pts, bm: G.bm, pip: G.pip, golds: G.golds } : {});
    const back = d => { if (d && d.books && d.books.length) { start(d.mode); Object.assign(G, { books: d.books, pts: d.pts, bm: d.bm, pip: d.pip, golds: d.golds }); weigh(); G.stage = Art.stageAt(n()); hud(); hint(); } };
    if (hot.ready) hot.ready(back); else back(hot.data);
  }
  window.__g = { G, cam, rec, start, demo, title, press, step, draw, size, tick(s) { for (let k = 0; k < Math.round(s * 60); k++) step(1 / 60); draw(); }, seed(s) { rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; } };
  let last = 0;
  const loop = now => { const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; step(dt); draw(); requestAnimationFrame(loop); };
  if (location.hash === '#still') { step(0.016); draw(); } else requestAnimationFrame(loop);
}
