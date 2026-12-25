/* 駒ごとの動きの必殺技。
   1つの技は「当たる瞬間までの動き」を go(c) で演じ、当たった後の決まり方(着弾)を返す。
   c: 技の舞台(位置・向き・距離・駒の描画・時間の区切り) */
const MOVES = (() => {
  const { rand, clamp, easeOut, easeIn, back } = FX;
  const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k;
  const lastPick = {};
  // 同じ技が続かないように選ぶ
  function pick(key, list) {
    if (list.length < 2) return list[0];
    let x; do x = list[(Math.random() * list.length) | 0]; while (x === lastPick[key]);
    return (lastPick[key] = x);
  }
  const perp = c => [-c.uy, c.ux];
  // まっすぐな道の上の点
  const P = (c, q, off = 0) => { const [nx, ny] = perp(c); return [c.x0 + (c.x1 - c.x0) * q + nx * off * c.U, c.y0 + (c.y1 - c.y0) * q + ny * off * c.U]; };
  const lightDot = (g, x, y, r, col, a = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; FX.dot(g, x, y, r, col, a); g.restore(); };
  // 溜め: 震えながら力を集める
  const gather = (c, dur, col, o = {}) => c.seg(dur, (g, k, t) => {
    const [x, y] = P(c, -(o.pull ?? 0.16) / Math.max(1, c.n) * easeOut(k) * (o.pull === 0 ? 0 : 1.4));
    lightDot(g, x, y, c.U * (0.7 + k * 1.1), col, 0.5 + k * 0.5);
    if (Math.random() < 0.9) { const a = rand(0, TAU), r = c.U * rand(1.2, 2.4); FX.burst(x + Math.cos(a) * r, y + Math.sin(a) * r, { n: 1, angle: a + Math.PI, spread: 0.05, v0: 5, v1: 9, g: 0, drag: 1, l0: 0.16, l1: 0.24, color: ['#fff', col], kind: 'spark', r0: 0.03, r1: 0.07 }); }
    c.draw(g, x + rand(-1, 1) * k * 2.5, y + rand(-1, 1) * k * 2.5, { s: 1 + k * 0.28, h: k * 0.1 });
  });
  const ghosts = (g, c, f, q, n, gap, o = {}) => { for (let i = n; i > 0; i--) { const u = q - i * gap; if (u > -0.05) { const [x, y] = f(u); c.draw(g, x, y, { ...o, alpha: 0.05 + (n - i) * 0.05, shadow: false }); } } };

  // 電撃の線(毎回ちがう形に折れる)
  function zigzag(x0, y0, x1, y1, amp, n = 9) {
    const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l, p = [[x0, y0]];
    for (let i = 1; i < n; i++) { const o = rand(-amp, amp); p.push([lerp(x0, x1, i / n) + nx * o, lerp(y0, y1, i / n) + ny * o]); }
    p.push([x1, y1]); return p;
  }
  function strokeBolt(g, p, w, col) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round';
    for (const [m, s, a] of [[3.4, col, 0.28], [1.4, col, 0.9], [0.5, '#fff', 1]]) { g.globalAlpha = a; g.strokeStyle = s; g.lineWidth = w * m; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); }
    g.restore();
  }
  const VOLT = '#8f7bff', VOLT2 = '#ffe95a';
  const arcs = (g, c, x, y, r, n = 4, col = VOLT) => { for (let i = 0; i < n; i++) { const a = rand(0, TAU), b = a + rand(-1.2, 1.2), d = r * rand(0.9, 1.7); strokeBolt(g, zigzag(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, x + Math.cos(b) * d, y + Math.sin(b) * d, r * 0.24, 5), c.U * 0.035, i % 3 ? col : VOLT2); } };

  const TECH = {
    /* ===== 歩 ===== */
    ayumi: { name: '踏み込み', for: 'step', async go(c) {
      await c.seg(0.2, (g, k) => { const [x, y] = P(c, easeOut(k)); c.draw(g, x, y, { h: Math.sin(k * Math.PI) * 0.5 }); });
      return { kind: 'step' };
    } },
    suriashi: { name: 'すり足', for: 'step', async go(c) {
      SND.swish(0, 0.7);
      await c.seg(0.2, (g, k) => { const f = u => P(c, easeOut(u)); ghosts(g, c, f, k, 4, 0.12); const [x, y] = f(k); c.draw(g, x, y); if (Math.random() < 0.6) FX.dust(x, y + c.U * 0.35, 1, { r1: 0.3, v1: 1 }); });
      return { kind: 'step', dust: 8 };
    } },
    chuugaeri: { name: '宙返り', for: 'step', async go(c) {
      SND.swish(0, 0.8);
      await c.seg(0.3, (g, k) => { const [x, y] = P(c, k); c.draw(g, x, y, { h: Math.sin(k * Math.PI) * 1.1, rot: k * TAU }); });
      return { kind: 'step', dust: 10, p: 0.5 };
    } },
    hyakuretsu: { name: '百裂突き', for: 'cap', async go(c) {
      FX.dim(0.35, 0.65);
      for (let i = 0; i < 5; i++) {
        const o = rand(-0.22, 0.22);
        SND.jab(i);
        await c.seg(0.085, (g, k) => { const q = k < 0.5 ? easeOut(k * 2) * 0.62 : 0.62 - 0.4 * (k - 0.5); const [x, y] = P(c, 1 - (1 - q) / Math.max(1, c.n), o); ghosts(g, c, u => P(c, u, o), 1 - (1 - q) / Math.max(1, c.n), 3, 0.1 / c.n); c.draw(g, x, y, { s: 1.12, rot: o * 0.6 });
          c.vic = { dx: c.ux * c.U * 0.13 * Math.sin(k * Math.PI), dy: c.uy * c.U * 0.13 * Math.sin(k * Math.PI), rot: rand(-0.12, 0.12) }; });
        const [hx, hy] = [c.x1 - c.ux * c.U * 0.35 + rand(-0.3, 0.3) * c.U, c.y1 - c.uy * c.U * 0.35 + rand(-0.3, 0.3) * c.U];
        FX.star(hx, hy, 0.75, '#fff', '#ffb020', 0.13); FX.sparks(hx, hy, 6); FX.shake(5);
      }
      SND.charge(0.16);
      await c.seg(0.16, (g, k) => { const [x, y] = P(c, 1 - (0.6 + 0.5 * easeOut(k)) / c.n); c.draw(g, x + rand(-2, 2), y + rand(-2, 2), { s: 1 + k * 0.35 }); lightDot(g, x, y, c.U * 1.1, '#ffb020', k); });
      await c.seg(0.07, (g, k) => { const [x, y] = P(c, 1 - 1.1 * (1 - easeIn(k)) / c.n); c.draw(g, x, y, { s: 1.35 }); });
      return { kind: 'hit', p: 1, fling: ['star', 'pinball'] };
    } },
    kachiage: { name: '昇り突き', for: 'cap', async go(c) {
      SND.leap();
      await c.seg(0.2, (g, k) => { const [x, y] = P(c, k * (1 - 0.35 / c.n)); c.draw(g, x, y + c.U * 0.25 * Math.sin(k * Math.PI / 2), { s: 1 - 0.18 * Math.sin(k * Math.PI), rot: -0.3 * k }); });
      FX.ring(c.x1, c.y1, c.U * 1.3, '#ffd070', 0.3);
      await c.seg(0.1, (g, k) => { const [x, y] = P(c, 1 - 0.35 * (1 - k) / c.n); c.draw(g, x, y - c.U * 0.5 * k, { s: 1 + k * 0.4, rot: -0.3 + k * 0.9 }); c.vic = { dx: 0, dy: -c.U * 0.55 * k, rot: k * 0.5 }; });
      return { kind: 'hit', p: 1, fling: ['sky'], up: true };
    } },
    taiatari: { name: '大車輪', for: 'cap', async go(c) {
      SND.swish(); SND.swish(0.12); SND.swish(0.22, 1.2);
      await c.seg(0.36, (g, k) => { const q = easeIn(k), f = u => P(c, u); for (let i = 4; i > 0; i--) { const [a, b] = f(q - i * 0.05); if (q > i * 0.05) c.draw(g, a, b, { h: Math.sin(q * Math.PI) * 1.5, rot: (k - i * 0.04) * TAU * 2, alpha: 0.12, shadow: false }); } const [x, y] = f(q); c.draw(g, x, y, { h: Math.sin(q * Math.PI) * 1.5, rot: k * TAU * 2, s: 1 + k * 0.4 }); });
      return { kind: 'hit', p: 1.05, fling: ['pinball', 'screen'] };
    } },

    /* ===== 香車 ===== */
    jiretsu: { name: '地裂突進', for: 'dash', async go(c) {
      FX.dim(0.38, 0.75);
      SND.charge(0.34); FX.zoom((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, 1.12, { in: 0.34, hold: 0.06 * c.n + 0.1, out: 0.4 });
      await gather(c, 0.34, '#ffb14a');
      const tr = FX.trench(c.x0, c.y0, c.x1, c.y1, { w: 0.3, hot: '#ff6a10' });
      FX.streaks(c.ang, 0.1 + 0.07 * c.n, '#ffe2b0', 0.4); FX.rocks(c.x0, c.y0, 14); FX.dust(c.x0, c.y0, 12);
      let n = 0;
      await c.seg(0.16 + 0.065 * c.n, (g, k) => {
        const q = 0.35 * k + 0.65 * k * k; tr.head = q;
        while (n < q * c.n * 2) { // 半マスごとに ドッ
          SND.dodo(n); FX.shake(6 + n * 0.8); const [a, b] = P(c, n / (c.n * 2));
          for (const d of [-1, 1]) { FX.rocks(a, b, 4, { angle: c.ang + d * 1.9, spread: 0.6, v1: 12 }); FX.dust(a, b, 3, { angle: c.ang + d * 1.8, spread: 0.5, v1: 5 }); }
          FX.quake(a, b, 0.35); n++;
        }
        const [x, y] = P(c, q); ghosts(g, c, u => P(c, u), q, 4, 0.35 / c.n, { s: 1.25 });
        lightDot(g, x, y, c.U * 1.35, '#ff8a20'); c.draw(g, x + rand(-2, 2), y + rand(-2, 2), { s: 1.28 });
        if (Math.random() < 0.9) FX.sparks(x, y, 3, undefined, { angle: c.ang + Math.PI, spread: 0.7 });
      });
      tr.done();
      return { kind: 'hit', p: c.cap ? 1.5 : 0.9, fling: ['star', 'screen', 'pinball'], ahead: true, hot: '#ff6a10' };
    } },
    ryusei: { name: '流星落とし', for: 'dive', async go(c) {
      FX.dim(0.4, 0.75);
      SND.leap(); FX.ring(c.x0, c.y0, c.U * 1.5, '#ffd9a0', 0.35); FX.dust(c.x0, c.y0, 12); FX.rocks(c.x0, c.y0, 6); FX.shake(5);
      const H = 4.2;
      await c.seg(0.3, (g, k) => { const [x, y] = P(c, easeOut(k)); c.draw(g, x, y, { h: H * easeOut(k), rot: easeOut(k) * TAU }); });
      SND.charge(0.2); FX.zoom(c.x1, c.y1, 1.22, { in: 0.2, hold: 0.16, out: 0.45, r: 0.02 });
      await c.seg(0.2, (g, k) => { target(g, c, k); const y = c.y1; lightDot(g, c.x1, y - H * c.U, c.U * (1 + k * 1.4), '#ff9a30', k); c.draw(g, c.x1 + rand(-2, 2), y, { h: H + k * 0.25 }); });
      SND.dive(0.13); FX.streaks(Math.PI / 2, 0.2, '#ffd9a0', 0.5);
      await c.seg(0.13, (g, k) => {
        const q = easeIn(k), h = H * (1 - q), y = c.y1 - h * c.U; g.save(); g.globalCompositeOperation = 'lighter';
        const l = c.U * 3.4, gr = g.createLinearGradient(0, y - l, 0, y + c.U * 0.6); gr.addColorStop(0, 'rgba(255,60,0,0)'); gr.addColorStop(0.7, '#ff7a10'); gr.addColorStop(1, '#fff3c0'); g.fillStyle = gr; g.beginPath(); g.moveTo(c.x1, y - l); g.quadraticCurveTo(c.x1 - c.U * 1.1, y, c.x1, y + c.U * 0.85); g.quadraticCurveTo(c.x1 + c.U * 1.1, y, c.x1, y - l); g.fill(); g.restore();
        c.draw(g, c.x1, c.y1, { h, sy: 1.15 });
      });
      return { kind: 'crater', p: c.cap ? 1.5 : 1.0, fling: ['pinball', 'star', 'sky', 'screen'], hot: '#ff6a10', wild: true };
    } },
    senkou: { name: '螺旋穿ち', for: 'dash', async go(c) {
      FX.dim(0.42, 0.7);
      SND.charge(0.26);
      await c.seg(0.26, (g, k, t) => { const [x, y] = P(c, -0.12 / c.n * k); c.draw(g, x, y, { sx: Math.cos(t * t * 160), s: 1 + k * 0.2 }); lightDot(g, x, y, c.U * 1.1 * k, '#a8f0ff'); });
      const T = 0.24 + 0.06 * c.n, tr = FX.trench(c.x0, c.y0, c.x1, c.y1, { w: 0.2, hot: '#5ad8ff' }); SND.drill(T);
      await c.seg(T, (g, k, t) => {
        const q = 0.4 * k + 0.6 * k * k, [x, y] = P(c, q); tr.head = q; FX.shake(6);
        g.save(); g.translate(x, y); g.rotate(c.ang); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        for (let i = 0; i < 9; i++) { const f = i / 8, r = c.U * (0.95 - f * 0.8), a = -t * 40 + i * 0.7; g.strokeStyle = i % 2 ? '#fff' : '#5ad8ff'; g.globalAlpha = 0.9 - f * 0.25; g.lineWidth = c.U * 0.07; g.beginPath(); g.ellipse(c.U * (f * 1.35 - 0.4), 0, r * 0.32, r, 0, a, a + 3.6); g.stroke(); }
        g.restore(); c.draw(g, x, y, { sx: Math.cos(t * 55), s: 1.1 });
        FX.rocks(x, y, 2, { angle: c.ang + Math.PI, spread: 1.1 }); FX.sparks(x, y, 3, ['#fff', '#5ad8ff', '#ffe08a'], { angle: c.ang + Math.PI, spread: 1.2 }); FX.dust(x, y, 1);
        if (c.cap && k > 0.8) c.vic = { dx: rand(-3, 3), dy: rand(-3, 3), rot: (k - 0.8) * 9 };
      });
      tr.done();
      return { kind: 'hit', p: c.cap ? 1.35 : 0.8, fling: ['dust', 'screen', 'star'], ahead: true, hot: '#5ad8ff' };
    } },

    /* ===== 桂馬 ===== */
    tenma: { name: '天馬跳び', for: 'step dive', async go(c) {
      SND.gallop(); FX.dust(c.x0, c.y0, 10); const H = c.cap ? 2.6 : 1.8;
      await c.seg(c.cap ? 0.4 : 0.32, (g, k, t) => { const [x, y] = P(c, k), h = Math.sin(Math.pow(k, 0.85) * Math.PI) * H; FX.wings(g, x, y - h * c.U, c.U * 0.95, Math.sin(k * Math.PI), '#b8ffd0', '#39c98a', t); c.draw(g, x, y, { h, rot: Math.sin(k * TAU) * 0.2 }); if (Math.random() < 0.5) FX.burst(x, y - h * c.U, { n: 1, color: '#c8ffe0', v1: 1.5, kind: 'petal' }); });
      return { kind: c.cap ? 'crater' : 'step', p: c.cap ? 1.1 : 0.6, dust: 14, fling: ['pinball', 'star', 'sky'], hot: '#39c98a', wild: true };
    } },
    nidan: { name: '二段踏み', for: 'dive', async go(c) {
      SND.gallop(); const [px, py] = [c.x1, c.y1];
      await c.seg(0.28, (g, k) => { const [x, y] = P(c, k); c.draw(g, x, y, { h: Math.sin(k * Math.PI) * 1.7 + k * 0.25 }); });
      SND.impact(0.5); FX.star(px, py, 0.9, '#fff', '#7affb0', 0.15); FX.shake(9); FX.quake(px, py, 0.5); FX.dust(px, py, 8); FX.hitstop(0.04);
      await c.seg(0.42, (g, k, t) => { const h = 0.25 + Math.sin(k * Math.PI) * 3.3; c.vic = { sx: 1 + 0.35 * Math.exp(-t * 5) * Math.cos(t * 40), sy: 0.62 + 0.38 * Math.min(1, k * 2) }; c.draw(g, px, py, { h, rot: easeOut(k) * TAU }); if (k > 0.7) lightDot(g, px, py - h * c.U, c.U * 1.2, '#7affb0', k); });
      return { kind: 'crater', p: 1.35, fling: ['dust', 'screen', 'pinball'], hot: '#39c98a', wild: true };
    } },
    hayate: { name: '疾風蹴り', for: 'cap', async go(c) {
      FX.dim(0.45, 0.6);
      SND.wind(0.45);
      const pts = [[c.x0, c.y0]]; for (let i = 1; i < 4; i++) pts.push(P(c, i / 4, (i % 2 ? 1 : -1) * 1.1)); pts.push([c.x1, c.y1]);
      for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [d, e] = pts[i]; SND.swish(0, 0.8); FX.slash((a + d) / 2, (b + e) / 2, Math.atan2(e - b, d - a), Math.hypot(d - a, e - b) * 1.3, '#9dffc8', 0, 0.22);
        await c.seg(0.085, (g, k) => { const f = u => [lerp(a, d, u), lerp(b, e, u)]; ghosts(g, c, f, k, 4, 0.2); const [x, y] = f(k); c.draw(g, x, y, { s: 1.15, rot: (i % 2 ? 1 : -1) * 0.4, h: 0.3 }); }); FX.dust(d, e, 5); FX.sparks(d, e, 6, ['#fff', '#9dffc8']); }
      return { kind: 'hit', p: 1.1, fling: ['pinball', 'star'], hot: '#39c98a' };
    } },

    /* ===== 銀将 ===== */
    zanei: { name: '残影', for: 'step', async go(c) {
      SND.warp();
      await c.seg(0.2, (g, k) => { const f = u => P(c, u); for (let i = 0; i < 6; i++) { const [x, y] = f(i / 5); c.draw(g, x, y, { alpha: Math.max(0, Math.sin(clamp(k * 1.6 - i * 0.1) * Math.PI)) * 0.5, shadow: false }); } if (k > 0.6) c.draw(g, c.x1, c.y1, { alpha: (k - 0.6) * 2.5 }); });
      return { kind: 'step', col: '#dbeaff' };
    } },
    shunshin: { name: '瞬身乱れ斬り', for: 'cap', async go(c) {
      FX.dim(0.6, 0.7);
      SND.warp(); FX.burst(c.x0, c.y0, { n: 16, color: ['#fff', '#a8c8ff'], v1: 5 });
      await c.seg(0.12, (g, k) => c.draw(g, c.x0, c.y0, { sx: 1 - k, sy: 1 + k * 0.6, alpha: 1 - k }));
      FX.zoom(c.x1, c.y1, 1.25, { in: 0.12, hold: 0.36, out: 0.35 });
      for (let i = 0; i < 6; i++) {
        const a = i * 2.2 + rand(-0.3, 0.3), l = c.U * 1.7; if (i % 2 === 0) SND.zing(0, 0.8); else SND.swish(0, 0.9);
        FX.slash(c.x1, c.y1, a, c.U * 3.8, i % 2 ? '#a8c8ff' : '#fff', 0, 0.2); FX.sparks(c.x1, c.y1, 6, ['#fff', '#a8c8ff']); FX.shake(5);
        await c.seg(0.062, (g, k) => { const x = c.x1 + Math.cos(a) * lerp(-l, l, k), y = c.y1 + Math.sin(a) * lerp(-l, l, k); c.draw(g, x, y, { alpha: 0.75, rot: a, shadow: false }); c.vic = { dx: rand(-3, 3), dy: rand(-3, 3), rot: rand(-0.15, 0.15) }; });
      }
      await c.seg(0.14, (g, k) => c.draw(g, c.x0 + (c.x1 - c.x0) * 1, c.y1, { alpha: k, sx: k, h: 0.25 * (1 - k) }));
      return { kind: 'slash', p: 1.15, fling: ['halves', 'dust'], hot: '#a8c8ff' };
    } },
    ginrin: { name: '銀輪', for: 'cap', async go(c) {
      SND.drill(0.42); SND.zing();
      await c.seg(0.42, (g, k, t) => {
        const q = easeIn(k) * 0.9 + k * 0.1, [x, y] = P(c, q, Math.sin(q * Math.PI) * 1.2); lightDot(g, x, y, c.U * 1.2, '#a8c8ff', 0.8);
        g.save(); g.translate(x, y); g.rotate(-t * 38); g.fillStyle = 'rgba(225,240,255,.85)'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = c.U * (i % 2 ? 0.55 : 0.98); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore();
        c.draw(g, x, y, { rot: t * 38, s: 0.85, shadow: false }); FX.sparks(x, y, 2, ['#fff', '#a8c8ff', '#ffe08a']);
      });
      return { kind: 'slash', p: 1.1, fling: ['pinball', 'halves', 'star'], hot: '#a8c8ff' };
    } },

    /* ===== 金将・成駒 ===== */
    omoashi: { name: '重い一歩', for: 'step', async go(c) {
      await c.seg(0.24, (g, k) => { const [x, y] = P(c, easeOut(k * 1.4)); c.draw(g, x, y, { h: Math.sin(Math.pow(k, 0.6) * Math.PI) * 0.7 }); });
      return { kind: 'step', p: 0.75, dust: 14, col: '#ffd23a', quake: 0.35 };
    } },
    kongou: { name: '金剛落とし', for: 'dive', async go(c) {
      FX.dim(0.42, 0.6);
      SND.leap();
      await c.seg(0.26, (g, k) => { const [x, y] = P(c, easeOut(k)); c.draw(g, x, y, { h: 2.7 * easeOut(k), s: 1 + k * 0.5 }); });
      SND.aura(0.22); FX.zoom(c.x1, c.y1, 1.18, { in: 0.2, hold: 0.12, out: 0.4 });
      await c.seg(0.22, (g, k, t) => { target(g, c, k, '#ffd23a'); const y = c.y1 - 2.7 * c.U; g.save(); g.translate(c.x1, y); g.rotate(t * 3); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffd23a'; g.globalAlpha = 0.5 * k; for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(c.U * 2.6, -c.U * 0.2); g.lineTo(c.U * 2.6, c.U * 0.2); g.fill(); } g.restore(); c.draw(g, c.x1, c.y1, { h: 2.7, s: 1.5 + k * 0.35 }); });
      await c.seg(0.09, (g, k) => c.draw(g, c.x1, c.y1, { h: 2.7 * (1 - easeIn(k)), s: 1.85 - 0.5 * k }));
      return { kind: 'crater', p: 1.45, fling: ['sky', 'screen', 'star'], hot: '#ffc020', coins: c.type > 8, wild: true };
    } },
    harite: { name: '黄金張り手', for: 'cap', async go(c) {
      FX.dim(0.4, 0.5);
      SND.charge(0.26);
      await gather(c, 0.26, '#ffd23a');
      SND.whoosh(0, 1.3); FX.focus(c.x1, c.y1, 0.25, '#ffe9a0', 0.6);
      await c.seg(0.1, (g, k) => { // 大きな掌
        const q = easeIn(k), [x, y] = P(c, q); c.draw(g, x, y, { s: 1.25 });
        g.save(); g.translate(x + c.ux * c.U * 0.5, y + c.uy * c.U * 0.5); g.rotate(c.ang + Math.PI / 2); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffc020'; g.globalAlpha = 0.85; const s = c.U * (0.9 + k * 0.7);
        g.beginPath(); g.roundRect(-s * 0.5, -s * 0.35, s, s * 0.8, s * 0.25); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-s * 0.5 + i * s * 0.255, -s * (0.95 + (i % 3 ? 0.12 : 0)), s * 0.22, s * 0.75, s * 0.11); g.fill(); } g.save(); g.translate(s * 0.55, s * 0.1); g.rotate(0.7); g.beginPath(); g.roundRect(-s * 0.1, -s * 0.5, s * 0.22, s * 0.6, s * 0.11); g.fill(); g.restore(); g.restore();
      });
      return { kind: 'hit', p: 1.4, fling: ['star', 'screen', 'pinball'], hot: '#ffc020', coins: c.type > 8, ahead: true };
    } },

    /* ===== 角行: 電撃 ===== */
    raisou: { name: '雷走', for: 'dash', async go(c) {
      FX.dim(0.62, 0.75);
      SND.charge(0.26); SND.zap(0.05, 0.5); SND.zap(0.16, 0.7);
      await c.seg(0.26, (g, k) => { arcs(g, c, c.x0, c.y0, c.U * (0.5 + k * 0.5), 3 + k * 4); lightDot(g, c.x0, c.y0, c.U * (0.6 + k), VOLT); c.draw(g, c.x0 + rand(-2, 2), c.y0 + rand(-2, 2), { s: 1 + k * 0.15 }); });
      // マスごとに折れながら走る
      const n = Math.max(2, Math.min(7, c.n + 1)), pts = [[c.x0, c.y0]]; for (let i = 1; i < n; i++) pts.push(P(c, i / n, (i % 2 ? 1 : -1) * rand(0.45, 0.9))); pts.push([c.x1, c.y1]);
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = pts[i - 1], [d, e] = pts[i]; SND.zap(0, 0.9); FX.lightning(a, b, d, e, VOLT, 0.55); FX.lightning(a, b, d, e, VOLT2, 0.3);
        await c.seg(0.05, (g, k) => { const x = lerp(a, d, k), y = lerp(b, e, k); lightDot(g, x, y, c.U * 1.3, VOLT); lightDot(g, x, y, c.U * 0.6, '#ffffff'); c.draw(g, x, y, { alpha: 0.55, s: 1.1, shadow: false }); });
        FX.sparks(d, e, 10, ['#fff', VOLT, VOLT2]); FX.ring(d, e, c.U * 0.9, VOLT, 0.25); FX.shake(5);
      }
      return { kind: 'volt', p: c.cap ? 1.35 : 0.85, fling: ['star', 'pinball', 'dust'], hot: VOLT };
    } },
    shiden: { name: '紫電一閃', for: 'dash', async go(c) {
      FX.dim(0.68, 0.75);
      SND.charge(0.3);
      await c.seg(0.3, (g, k) => { arcs(g, c, c.x0, c.y0, c.U * (0.5 + k * 0.7), 3 + k * 6); lightDot(g, c.x0, c.y0, c.U * (0.6 + k * 1.3), VOLT); c.draw(g, c.x0, c.y0, { h: k * 0.4, s: 1 + k * 0.1 }); });
      // 体が雷球になり、放電しながら一直線に走る
      SND.thunder(); FX.flash('#cfc4ff', 0.35, 0.2); let last = 0;
      await c.seg(0.16 + 0.02 * c.n, (g, k, t) => {
        const q = easeIn(k) * 0.6 + k * 0.4, [x, y] = P(c, q);
        for (let i = 0; i < 3; i++) strokeBolt(g, zigzag(c.x0, c.y0, x, y, c.U * (0.3 + i * 0.28), 5 + c.n * 2), c.U * (0.13 - i * 0.03), i === 1 ? VOLT2 : VOLT);
        lightDot(g, x, y, c.U * 2.1, VOLT); lightDot(g, x, y, c.U * 0.95, '#ffffff'); arcs(g, c, x, y, c.U * 1.1, 5);
        if (t - last > 0.03) { last = t; const [nx, ny] = perp(c), s = Math.random() < 0.5 ? -1 : 1; FX.lightning(x, y, x + nx * s * c.U * rand(1.2, 2.6), y + ny * s * c.U * rand(1.2, 2.6), VOLT, 0.28); FX.sparks(x, y, 5, ['#fff', VOLT, VOLT2]); FX.shake(8); }
      });
      const tr = FX.trench(c.x0, c.y0, c.x1, c.y1, { w: 0.09, hot: VOLT, life: 1.5 }); tr.done();
      return { kind: 'volt', p: c.cap ? 1.5 : 1.0, fling: ['dust', 'screen', 'star'], hot: VOLT };
    } },
    tenrai: { name: '天雷', for: 'dash', async go(c) {
      FX.dim(0.66, 0.9);
      SND.warp(); SND.zap(0, 0.8); FX.lightning(c.x0, c.y0, c.x0 + rand(-1, 1) * c.U, -20, VOLT, 0.35); FX.burst(c.x0, c.y0, { n: 20, color: ['#fff', VOLT], v1: 7 });
      await c.seg(0.1, (g, k) => c.draw(g, c.x0, c.y0 - k * c.U * 3, { alpha: 1 - k, sx: 1 - k * 0.8, sy: 1 + k * 2, shadow: false }));
      // 通り道に順に雷が落ちていき、最後の一発に乗って降りる
      const n = Math.min(6, Math.max(2, c.n));
      for (let i = 1; i < n; i++) { const [x, y] = P(c, i / n); SND.zap(0, 1); SND.dodo(i); FX.lightning(x + rand(-1.5, 1.5) * c.U, -20, x, y, i % 2 ? VOLT : VOLT2, 0.32); FX.sparks(x, y, 10, ['#fff', VOLT, VOLT2]); FX.ring(x, y, c.U, VOLT, 0.25); FX.shake(8); FX.quake(x, y, 0.35); await c.seg(0.065, () => {}); }
      await c.seg(0.1, (g, k) => target(g, c, k, VOLT));
      return { kind: 'volt', p: c.cap ? 1.5 : 1.05, fling: ['screen', 'sky', 'dust'], hot: VOLT, bolt: true };
    } },

    /* ===== 飛車: レーザー ===== */
    kousen: { name: '光線一条', for: 'dash', async go(c) {
      FX.dim(0.62, 0.85);
      SND.charge(0.34); FX.zoom((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, 1.1, { in: 0.34, hold: 0.2, out: 0.4 });
      await c.seg(0.34, (g, k, t) => { // 照準の細い光 → 収束
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ff3a4a'; g.globalAlpha = 0.5 + 0.4 * Math.sin(t * 60); g.lineWidth = 1.5 + k; g.beginPath(); g.moveTo(c.x0, c.y0); g.lineTo(c.x1, c.y1); g.stroke(); g.restore();
        charge(g, c, k, '#ff4a5a'); c.draw(g, c.x0 + rand(-1, 1) * k * 2, c.y0 + rand(-1, 1) * k * 2, { s: 1 + k * 0.15 }); });
      SND.beam(0.45); FX.beam(c.x0, c.y0, ...edge(c), '#ff3048', 0.95, 0.5); FX.flash('#ffb0b8', 0.3, 0.18); FX.shake(12);
      const tr = FX.trench(c.x0, c.y0, c.x1, c.y1, { w: 0.12, hot: '#ff3048', life: 1.7 });
      await c.seg(0.13 + 0.012 * c.n, (g, k) => { const q = easeOut(k); tr.head = q; const [x, y] = P(c, q); FX.sparks(x, y, 5, ['#fff', '#ff5a6a', '#ffd0a0']); lightDot(g, x, y, c.U * 1.7, '#ff5a6a'); c.draw(g, x, y, { alpha: 0.85, s: 1.1, shadow: false }); });
      tr.done();
      return { kind: 'laser', p: c.cap ? 1.5 : 0.95, fling: ['star', 'dust', 'screen'], hot: '#ff4a5a', ahead: true };
    } },
    tajuu: { name: '多重光線', for: 'dash', async go(c) {
      FX.dim(0.62, 0.85);
      SND.charge(0.24); const [nx, ny] = perp(c), cols = ['#ff3a5a', '#ffd23a', '#4affc0', '#4aa8ff', '#c06aff'];
      const from = i => [c.x0 + nx * c.U * (i - 2) * 1.0 - c.ux * c.U * 0.3 * Math.abs(i - 2), c.y0 + ny * c.U * (i - 2) * 1.0 - c.uy * c.U * 0.3 * Math.abs(i - 2)];
      await c.seg(0.24, (g, k) => { for (let i = 0; i < 5; i++) { const [x, y] = from(i); lightDot(g, x, y, c.U * 0.55 * k, cols[i]); } c.draw(g, c.x0, c.y0, { h: k * 0.25 }); });
      for (let i = 0; i < 5; i++) { const j = [0, 4, 1, 3, 2][i]; SND.zap(0, 0.8); SND.jab(i); FX.beam(...from(j), c.x1, c.y1, cols[j], 0.34, 0.3); FX.sparks(c.x1, c.y1, 8, ['#fff', cols[j]]); FX.shake(6); FX.star(c.x1 + rand(-0.3, 0.3) * c.U, c.y1 + rand(-0.3, 0.3) * c.U, 0.6, '#fff', cols[j], 0.12);
        await c.seg(0.06, (g, k) => { c.draw(g, c.x0, c.y0, { h: 0.25 }); if (c.cap) c.vic = { dx: rand(-4, 4), dy: rand(-4, 4), rot: rand(-0.2, 0.2) }; }); }
      SND.beam(0.35); FX.beam(c.x0, c.y0, c.x1, c.y1, '#fff0c0', 0.8, 0.35);
      await c.seg(0.1, (g, k) => { const [x, y] = P(c, easeIn(k)); ghosts(g, c, u => P(c, u), easeIn(k), 5, 0.12); c.draw(g, x, y, { s: 1.15 }); lightDot(g, x, y, c.U * 1.4, '#fff0c0'); });
      return { kind: 'laser', p: c.cap ? 1.45 : 0.95, fling: ['screen', 'sky', 'dust'], hot: '#ffd23a' };
    } },
    hansha: { name: '反射光線', for: 'dash', async go(c) {
      FX.dim(0.66, 0.85);
      SND.charge(0.22);
      await c.seg(0.22, (g, k) => { charge(g, c, k, '#3ae0ff'); c.draw(g, c.x0, c.y0, { rot: Math.sin(k * 40) * 0.05 }); });
      // 盤の端で跳ね返りながら届く
      const b = c.board, [nx] = perp(c), vert = Math.abs(c.uy) > Math.abs(c.ux), s = Math.random() < 0.5 ? -1 : 1, m = Math.max(3, Math.min(5, c.n)), pts = [[c.x0, c.y0]];
      for (let i = 1; i < m; i++) { const [x, y] = P(c, i / m), lo = (i % 2 ? s : -s) < 0; pts.push(vert ? [lo ? b.x : b.x + b.w, y] : [x, lo ? b.y : b.y + b.h]); } pts.push([c.x1, c.y1]);
      for (let i = 1; i < pts.length; i++) { const [a, d] = pts[i - 1], [e, f] = pts[i]; SND.zap(0, 1); FX.beam(a, d, e, f, i % 2 ? '#3ae0ff' : '#ff4ad0', 0.42, 0.5); FX.shake(7); FX.sparks(e, f, 12, ['#fff', '#3ae0ff', '#ff4ad0']); FX.star(e, f, 0.8, '#fff', '#3ae0ff', 0.14);
        await c.seg(0.06, (g, k) => { const x = lerp(a, e, k), y = lerp(d, f, k); lightDot(g, x, y, c.U * 1.3, '#aef4ff'); c.draw(g, x, y, { alpha: 0.6, shadow: false }); }); }
      SND.beam(0.3);
      return { kind: 'laser', p: c.cap ? 1.4 : 0.9, fling: ['pinball', 'star', 'dust'], hot: '#3ae0ff' };
    } },

    /* ===== 角・飛の1マス ===== */
    kobashiri: { name: '小走り', for: 'step', async go(c) {
      const v = c.type === 6 || c.type === 14, col = v ? VOLT : '#ff5a6a'; v ? SND.zap(0, 0.6) : SND.swish(0, 0.9);
      await c.seg(0.17, (g, k) => { const f = u => P(c, easeOut(u)), [x, y] = f(k); ghosts(g, c, f, k, 5, 0.12); lightDot(g, x, y, c.U * 1.1, col, 0.8); if (v) arcs(g, c, x, y, c.U * 0.5, 2); c.draw(g, x, y); });
      return { kind: 'step', p: 0.6, col };
    } },

    /* ===== 玉将 ===== */
    oufu: { name: '王の歩み', for: 'step', async go(c) {
      await c.seg(0.26, (g, k) => { const [x, y] = P(c, easeOut(k)); lightDot(g, x, y, c.U * 1.1 * Math.sin(k * Math.PI), '#ffcf6a', 0.7); c.draw(g, x, y, { h: Math.sin(k * Math.PI) * 0.35 }); });
      return { kind: 'step', p: 0.6, dust: 8, col: '#ffcf6a', quake: 0.25 };
    } },
    haki: { name: '覇王の気', for: 'cap', async go(c) {
      FX.dim(0.6, 0.65);
      SND.aura(0.5); FX.zoom(c.x0, c.y0, 1.2, { in: 0.4, hold: 0.15, out: 0.4 });
      await c.seg(0.5, (g, k, t) => { // 触れずに震わせる
        for (let i = 0; i < 4; i++) { const q = (t * 2.4 + i / 4) % 1; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = i % 2 ? '#ff5a20' : '#ffd23a'; g.globalAlpha = (1 - q) * k; g.lineWidth = c.U * 0.12; g.beginPath(); g.arc(c.x0, c.y0, c.U * 2.6 * q, 0, TAU); g.stroke(); g.restore(); }
        flames(g, c.x0, c.y0, c.U * (0.9 + k), t, k); c.draw(g, c.x0, c.y0, { s: 1 + k * 0.3 }); c.vic = { dx: rand(-1, 1) * k * 6, dy: rand(-1, 1) * k * 6, rot: rand(-0.2, 0.2) * k }; FX.shake(3 + k * 5);
      });
      return { kind: 'hit', p: 1.5, fling: ['star', 'screen'], hot: '#ff8a20', ahead: true, glide: 0.2 };
    } },
    tettsui: { name: '王の鉄槌', for: 'dive', async go(c) {
      FX.dim(0.45, 0.55);
      SND.leap();
      await c.seg(0.34, (g, k, t) => { const [x, y] = P(c, easeOut(k)), h = 3 * easeOut(k); flames(g, x, y - h * c.U, c.U * 1.2, t, k); target(g, c, k); c.draw(g, x, y, { h, s: 1 + k * 0.4 }); });
      SND.dive(0.12);
      await c.seg(0.12, (g, k) => c.draw(g, c.x1, c.y1, { h: 3 * (1 - easeIn(k)), s: 1.4 }));
      return { kind: 'crater', p: 1.6, fling: ['sky', 'screen', 'pinball'], hot: '#ff8a20', wild: true };
    } },

    /* ===== 龍馬 ===== */
    souyoku: { name: '蒼雷急襲', for: 'dive dash', async go(c) {
      FX.dim(0.6, 0.85); SND.leap(); SND.charge(0.4); const H = 3.6, D = c.U * 1.25;
      await c.seg(0.4, (g, k, t) => { // 雷をまとって舞い上がり、龍馬の姿が重なる
        const [x, y] = P(c, easeOut(k) * 0.45), h = H * easeOut(k), yy = y - h * c.U, f = c.x1 >= c.x0 ? 1 : -1; lightDot(g, x, yy, c.U * (1 + k * 1.4), '#3a7aff', 0.9); arcs(g, c, x, yy, c.U * (0.7 + k * 0.6), 5, '#6ad0ff'); c.draw(g, x, y, { h });
        if (k > 0.3) { g.save(); g.globalAlpha = (k - 0.3) / 0.7; g.translate(x, yy); g.scale(f, 1); g.rotate(0.35 * k); DRAGON.horse(g, D * 0.8, { t, jaw: k, lod: c.U > 40 ? 1 : 0 }); g.restore(); } });
      SND.neigh(); SND.dive(0.2); FX.zoom(c.x1, c.y1, 1.2, { in: 0.2, hold: 0.1, out: 0.4 });
      const [ax, ay0] = P(c, 0.45), ay = ay0 - H * c.U, a = Math.atan2(c.y1 - ay, c.x1 - ax);
      await c.seg(0.2, (g, k, t) => { const q = easeIn(k), x = lerp(ax, c.x1, q), y = lerp(ay, c.y1, q); target(g, c, k, '#6ad0ff'); for (let i = 0; i < 3; i++) strokeBolt(g, zigzag(ax, ay, x, y, c.U * (0.3 + i * 0.3), 9), c.U * (0.12 - i * 0.03), i % 2 ? VOLT : '#6ad0ff'); lightDot(g, x, y, c.U * 2, '#3a7aff'); c.draw(g, x, y, { s: 1.1, shadow: false }); g.save(); g.translate(x - Math.cos(a) * D * 0.7, y - Math.sin(a) * D * 0.7); g.rotate(a); if (Math.cos(a) < 0) g.scale(1, -1); DRAGON.horse(g, D * 0.8, { t, jaw: 1, lod: c.U > 40 ? 1 : 0 }); g.restore(); });
      return { kind: 'crater', p: c.cap ? 1.55 : 1.0, fling: ['star', 'sky', 'screen'], hot: '#4ab8ff', wild: true, bolt: true };
    } },
    /* ===== 龍王 ===== */
    ryujin: { name: '龍神喰らい', for: 'dive dash', async go(c) {
      FX.dim(0.6, 0.9);
      SND.roar(); SND.fire(0.75); const R = c.U * 2.3, a0 = c.ang + Math.PI, x1 = c.x1, y1 = c.y1;
      // 龍がとぐろを巻いて目標に食らいつく
      const path = u => { const v = clamp(u); if (v < 0.35) { const q = v / 0.35, sx = x1 + Math.cos(a0) * R, sy = y1 + Math.sin(a0) * R; return [lerp(c.x0, sx, q), lerp(c.y0, sy, q) + Math.sin(q * Math.PI) * c.U * 0.8]; } const q = (v - 0.35) / 0.65, r = R * (1 - easeIn(q)); return [x1 + Math.cos(a0 + q * TAU * 1.15) * r, y1 + Math.sin(a0 + q * TAU * 1.15) * r]; };
      FX.serpent(path, 0.95, { size: 1.35, len: 0.6 }); FX.zoom(x1, y1, 1.16, { in: 0.4, hold: 0.3, out: 0.4 });
      await c.seg(0.62, (g, k, t) => { const [x, y] = path(Math.max(0, k * 0.97)); c.draw(g, x, y, { alpha: k < 0.15 ? 1 - k * 5 : 0.25, s: 1.05, shadow: false }); if (c.cap) c.vic = { dx: rand(-1, 1) * k * 5, dy: rand(-1, 1) * k * 5, rot: rand(-0.15, 0.15) * k }; FX.shake(3 + k * 6); });
      return { kind: 'crater', p: c.cap ? 1.7 : 1.1, fling: ['dust', 'screen', 'sky'], hot: '#ff5a10', blast: true };
    } },
    enryu: { name: '炎龍突破', for: 'dash', async go(c) {
      FX.dim(0.5, 0.85);
      SND.charge(0.26); await gather(c, 0.26, '#ff6a10'); SND.roar(); const T = 0.24 + 0.035 * c.n; SND.fire(T + 0.2);
      const tr = FX.trench(c.x0, c.y0, c.x1, c.y1, { w: 0.27, hot: '#ff5a10', life: 3 }); let n = 0;
      await c.seg(T, (g, k, t) => { const q = 0.3 * k + 0.7 * k * k, [x, y] = P(c, q); tr.head = q; while (n < q * c.n * 1.5) { SND.dodo(n); FX.shake(9); FX.rocks(x, y, 5); n++; } FX.burst(x, y, { n: 5, color: ['#fff0a0', '#ff8a10', '#ff3a08'], v1: 5, g: -5, area: c.U * 0.3, r1: 0.3 });
        for (let i = 7; i > 0; i--) { const u = q - i * 0.09; if (u > 0) { const [a, b] = P(c, u, Math.sin(t * 24 + i) * 0.16); lightDot(g, a, b, c.U * (1.1 - i * 0.09), '#ff6a10', 0.85); } }
        g.save(); g.translate(x + c.ux * c.U * 0.25, y + c.uy * c.U * 0.25); g.rotate(c.ang); if (Math.cos(c.ang) < 0) g.scale(1, -1); DRAGON.head(g, c.U * 0.85, { t, jaw: 0.75 + Math.sin(t * 30) * 0.2, lod: c.U > 40 ? 1 : 0 }); g.restore(); });
      tr.done();
      return { kind: 'hit', p: c.cap ? 1.6 : 1.0, fling: ['star', 'screen', 'pinball'], hot: '#ff5a10', ahead: true, blast: true };
    } },

    /* ===== 打つ ===== */
    inseki: { name: '隕石打ち', for: 'drop', async go(c) {
      FX.dim(0.45, 0.7);
      const sx = c.x1 + (c.x1 > FX.W / 2 ? 1 : -1) * c.U * 4, sy = -c.U * 2;
      SND.swish(); await c.seg(0.16, (g, k) => { const x = lerp(c.x0, sx, easeIn(k)), y = lerp(c.y0, sy, easeIn(k)); c.draw(g, x, y, { s: 1 + k, shadow: false }); });
      SND.dive(0.36); FX.zoom(c.x1, c.y1, 1.14, { in: 0.36, hold: 0.08, out: 0.4 });
      await c.seg(0.36, (g, k, t) => { target(g, c, k, '#ff7a20'); const q = easeIn(k), x = lerp(sx, c.x1, q), y = lerp(sy, c.y1, q); for (let i = 9; i > 0; i--) lightDot(g, x + (sx - c.x1) * i * 0.035, y + (sy - c.y1) * i * 0.035, c.U * (1.25 - i * 0.1), i > 5 ? '#ff3a08' : '#ff9a20', 0.85); c.draw(g, x, y, { s: 2.1 - q, rot: t * 16, shadow: false }); });
      return { kind: 'crater', p: 1.15, hot: '#ff6a10', blast: true };
    } },
    raikou: { name: '落雷打ち', for: 'drop', async go(c) {
      FX.dim(0.6, 0.6);
      FX.seal(c.x1, c.y1, 1.2, VOLT, 0.5); SND.aura(0.24);
      await c.seg(0.24, (g, k) => { c.draw(g, c.x0, c.y0 - easeIn(k) * c.U, { alpha: 1 - k, sx: 1 - k, shadow: false }); target(g, c, k, VOLT); });
      return { kind: 'volt', p: 1.05, hot: VOLT, bolt: true };
    } },
    monshou: { name: '召喚の紋', for: 'drop', async go(c) {
      FX.dim(0.45, 0.6);
      SND.shimmer(); SND.aura(0.4); FX.seal(c.x1, c.y1, 1.5, c.color, 0.75);
      await c.seg(0.14, (g, k) => c.draw(g, c.x0, c.y0, { alpha: 1 - k, s: 1 + k, shadow: false }));
      await c.seg(0.26, (g, k) => { const p = easeOut(k); g.save(); g.beginPath(); g.rect(c.x1 - c.U * 2, c.y1 - c.U * 5, c.U * 4, c.U * 5.5); g.clip(); c.draw(g, c.x1, c.y1 + c.U * (1 - p) * 0.9, { h: p * 1.3, sx: Math.cos((1 - k) * 9), s: 1.1, shadow: false }); g.restore(); lightDot(g, c.x1, c.y1, c.U * 1.4, c.color, 1 - k * 0.5); });
      await c.seg(0.08, (g, k) => c.draw(g, c.x1, c.y1, { h: 1.3 * (1 - easeIn(k)), s: 1.1 }));
      return { kind: 'crater', p: 0.8, hot: c.color, small: true };
    } },
    taketombo: { name: '旋回打ち', for: 'drop', async go(c) {
      SND.swish(); SND.swish(0.1); SND.swish(0.2);
      await c.seg(0.32, (g, k, t) => { const q = easeIn(k), x = lerp(c.x0, c.x1, easeOut(k)), y = lerp(c.y0, c.y1, easeOut(k)); target(g, c, k, c.color); for (let i = 3; i > 0; i--) c.draw(g, x, y, { h: Math.sin(Math.pow(k, 0.7) * Math.PI) * 2.6, rot: t * 30 - i * 0.4, alpha: 0.13, shadow: false }); c.draw(g, x, y, { h: Math.sin(Math.pow(k, 0.7) * Math.PI) * 2.6, rot: t * 30 }); });
      return { kind: 'crater', p: 0.7, hot: c.color, small: true };
    } },

    /* ===== 演出「短め」用 ===== */
    quick: { name: '', for: '', async go(c) {
      if (c.drop) { SND.whoosh(0, 0.6); await c.seg(0.2, (g, k) => c.draw(g, lerp(c.x0, c.x1, easeOut(k)), lerp(c.y0, c.y1, easeOut(k)), { h: Math.sin(k * Math.PI) * 1.4 })); return { kind: 'step', p: 0.7, dust: 8 }; }
      const v = [6, 14].includes(c.type), l = [7, 15].includes(c.type), ky = c.type === 2; if (c.cap || c.n > 1) SND.swish(0, 0.9);
      if (c.n > 2) { if (v) { SND.zap(); FX.lightning(c.x0, c.y0, c.x1, c.y1, VOLT, 0.35); } if (l) { SND.beam(0.25); FX.beam(c.x0, c.y0, c.x1, c.y1, '#ff3048', 0.5, 0.3); } if (ky) { const t = FX.trench(c.x0, c.y0, c.x1, c.y1, { w: 0.22, hot: '#ff6a10', life: 1.2 }); t.done(); [0, 1, 2].forEach(i => FX.at(i * 0.05, () => SND.dodo(i))); } }
      await c.seg(c.cap ? 0.2 : 0.16, (g, k) => { const f = u => P(c, c.cap ? easeIn(u) : easeOut(u)), [x, y] = f(k); ghosts(g, c, f, k, 4, 0.1); c.draw(g, x, y, { h: Math.sin(k * Math.PI) * 0.35, s: c.cap ? 1.2 : 1 }); });
      return { kind: c.cap ? 'hit' : 'step', p: c.cap ? 0.8 : 0.4, fling: ['halves', 'star'] };
    } },
  };

  function target(g, c, k, col = '#ff5a20') { // 落下点の影と照準
    g.save(); g.translate(c.x1, c.y1); g.fillStyle = 'rgba(20,6,0,.45)'; g.beginPath(); g.ellipse(0, c.U * 0.12, c.U * (0.35 + k * 0.4), c.U * (0.25 + k * 0.25), 0, 0, TAU); g.fill();
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.lineWidth = c.U * 0.07; g.rotate(k * 2.4); const r = c.U * (1.7 - k * 0.85); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.beginPath(); g.arc(0, 0, r, -0.5, 0.5); g.stroke(); } g.restore();
  }
  function charge(g, c, k, col) { // 光を一点に集める
    lightDot(g, c.x0, c.y0, c.U * (0.7 + k * 1.3), col, 0.6 + k * 0.4); g.save(); g.translate(c.x0, c.y0); g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.lineWidth = c.U * 0.05;
    for (let i = 0; i < 3; i++) { const q = (k * 2.2 + i / 3) % 1; g.globalAlpha = q; g.beginPath(); g.arc(0, 0, c.U * 2.2 * (1 - q), 0, TAU); g.stroke(); } g.restore();
  }
  function flames(g, x, y, r, t, a) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 13; i++) { const s = i * 0.51 - 3.3, q = (t * 2.6 + i * 0.37) % 1; FX.dot(g, x + Math.sin(s) * r * 0.7, y + r * 0.45 - q * r * 1.9, r * 0.52 * (1 - q), i % 2 ? '#ff5a10' : '#ffb02e', a * 0.9); } g.restore(); }
  function edge(c) { const f = Math.hypot(FX.W, FX.H); return [c.x1 + c.ux * f, c.y1 + c.uy * f]; }

  // 駒ごとの持ち技
  const SET = {
    1: { step: ['ayumi', 'suriashi', 'chuugaeri'], cap: ['hyakuretsu', 'kachiage', 'taiatari'] },
    2: { step: ['suriashi', 'ayumi'], dash: ['jiretsu', 'senkou', 'ryusei'], near: ['ryusei', 'hyakuretsu', 'kachiage'], cap: ['jiretsu', 'ryusei', 'senkou'] },
    3: { step: ['tenma'], cap: ['nidan', 'tenma', 'hayate'] },
    4: { step: ['zanei', 'ayumi'], cap: ['shunshin', 'ginrin', 'taiatari'] },
    5: { step: ['omoashi', 'ayumi'], cap: ['kongou', 'harite', 'kachiage'] },
    6: { step: ['kobashiri'], dash: ['raisou', 'shiden', 'tenrai'], near: ['tenrai', 'raisou'], cap: ['raisou', 'shiden', 'tenrai'] },
    7: { step: ['kobashiri'], dash: ['kousen', 'tajuu', 'hansha'], near: ['tajuu', 'kousen'], cap: ['kousen', 'tajuu', 'hansha'] },
    8: { step: ['oufu'], cap: ['haki', 'tettsui'] },
    14: { step: ['kobashiri'], dash: ['shiden', 'souyoku', 'raisou'], near: ['souyoku', 'tettsui'], cap: ['souyoku', 'shiden', 'tenrai'] },
    15: { step: ['kobashiri'], dash: ['enryu', 'kousen', 'ryujin'], near: ['ryujin', 'tettsui'], cap: ['ryujin', 'enryu', 'kousen'] },
  };
  for (const t of [9, 10, 11, 12]) SET[t] = { step: ['omoashi', 'chuugaeri'], cap: ['kongou', 'harite', 'taiatari'] };
  const DROPS = { small: ['taketombo', 'monshou', 'raikou'], big: ['inseki', 'raikou', 'monshou'] };

  function choose(c, short) {
    if (short) return 'quick';
    if (c.drop) return pick('d' + (c.type >= 5 ? 1 : 0), c.type >= 5 ? DROPS.big : Math.random() < 0.18 ? DROPS.big : DROPS.small);
    const s = SET[c.type], far = c.type === 3 ? false : c.n >= 2;
    if (c.cap) return pick(c.type + 'c', far || !s.near ? s.cap : s.near);
    return far && s.dash && c.n >= (c.type === 2 ? 2 : 3) ? pick(c.type + 'l', s.dash) : pick(c.type + 's', s.step);
  }

  // 当たった瞬間から後
  function land(c, r) {
    const { x1: x, y1: y, U, color } = c, hot = r.hot || color, combo = Math.min(4, c.combo || 0), p = (r.p ?? 0.4) * (1 + combo * 0.08) * (c.major ? 1.18 : 1);
    if (r.kind === 'step') {
      SND.step(p); FX.dust(x, y + U * 0.3, r.dust || 5); FX.ring(x, y, U * 0.95, r.col || color, 0.35); FX.shake(2 + p * 4); FX.quake(x, y, r.quake || p * 0.25); FX.rocks(x, y + U * 0.2, Math.round(p * 6), { v1: 6 });
      return 0;
    }
    if (r.bolt) { FX.lightning(x + rand(-2, 2) * U, -30, x, y, VOLT, 0.7); FX.lightning(x + rand(-2, 2) * U, -30, x, y, VOLT2, 0.5); FX.pillar(x, y, VOLT, 0.5, 1.6); }
    // 音
    if (r.kind === 'volt') { SND.thunder(); SND.impact(p); } else if (r.kind === 'slash') { SND.slash(0, 1.1); SND.impact(p * 0.8, 0.05); }
    else if (r.kind === 'laser') { r.blast = r.blast || c.cap; SND.impact(p); } else SND.impact(p);
    if (r.blast) SND.explosion(p); if (r.kind === 'crater') { SND.crack(0.04); } if (r.coins) SND.coins();
    SND.clack();
    // 絵
    FX.hitstop(c.cap ? 0.07 + p * 0.045 : 0.03); FX.shake(7 + p * 11); FX.quake(x, y, r.small ? 0.5 : 0.45 + p * 0.55);
    FX.star(x, y, c.cap ? 1.4 + p * 0.75 : 1.1, '#fff', hot, 0.2 + p * 0.03);
    FX.ring(x, y, U * (1.8 + p * 1.8), hot, 0.5, 0.36); if (p > 0.9) FX.ring(x, y, U * (1.2 + p * 1.3), '#fff', 0.42, 0.2, 0.06);
    FX.rocks(x, y, Math.round(9 + p * 13)); FX.dust(x, y, Math.round(6 + p * 9), { v1: 3 + p * 3 }); FX.sparks(x, y, Math.round(12 + p * 18), ['#fff', hot, '#ffe08a'], r.ahead ? { angle: c.ang, spread: 1.0, v1: 26 } : {});
    if (r.kind === 'crater') FX.crater(x, y, r.small ? 0.85 : 0.8 + p * 0.55, { hot, life: r.small ? 1.6 : 2.6 });
    else if (c.cap) FX.crater(x, y, 0.65 + p * 0.3, { hot, life: 1.7 });
    if (r.kind === 'volt') { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rand(-0.3, 0.3), d = U * rand(1.6, 3.2) * p; FX.lightning(x, y, x + Math.cos(a) * d, y + Math.sin(a) * d, i % 3 ? VOLT : VOLT2, 0.45); } }
    if (r.kind === 'slash') { const a = c.ang + 0.8; FX.slash(x, y, a, U * 8 * p, '#fff', 0, 0.45); FX.slash(x, y, a + 1.5, U * 7 * p, hot, 0.07, 0.4); }
    if (r.kind === 'laser') { const [ex, ey] = edge(c); if (r.ahead) FX.beam(x, y, ex, ey, hot, 0.5, 0.35); FX.pillar(x, y, hot, 0.5, 1.4); }
    if (r.blast) { FX.burst(x, y, { n: 40, color: ['#fff3b0', '#ff9a20', '#ff3a08'], v1: 9, g: -3, r0: 0.12, r1: 0.42 }); FX.burst(x, y, { n: 7, kind: 'smoke', color: ['#6a5550', '#3a2c2e'], v0: 1.5, v1: 5, g: -2, r0: 0.35, r1: 0.7, l0: 0.6, l1: 1.3 }); }
    if (r.coins) FX.burst(x, y, { n: 24, kind: 'petal', color: ['#ffd54a', '#fff0a8', '#e0a010'], v0: 4, v1: 12, g: 20, r0: 0.12, r1: 0.18, l1: 1.2 });
    if (!c.cap) return 0;
    if (p > 1) FX.focus(x, y, 0.32, '#fff', 0.55); if (p > 1.25) FX.invert(0.06);
    FX.zoom(x, y, 1.05 + p * 0.07, { in: 0.03, hold: 0.05, out: 0.35, r: rand(-0.022, 0.022) });
    // 取った駒を弾き飛ばす
    const kind = c.fling || pick('fling', r.fling || ['star']);
    const ang = r.up ? -Math.PI / 2 : r.wild ? rand(0, TAU) : c.ang + rand(-0.28, 0.28);
    if (kind === 'star' || kind === 'sky') SND.ko(0.9);
    return FX.FLING[kind]({ ...c.victim, x, y, ang, color, land: () => SND.thud() });
  }

  const LIST = Object.entries(TECH).filter(([id]) => id !== 'quick').map(([id, t]) => ({ id, ...t }));
  return { TECH, SET, DROPS, LIST, choose, land, pick };
})();
