/* CPU: 反復深化 + αβ探索。engine.js の後に読み込む */
const AI = (() => {
  const VAL = [0, 100, 300, 350, 500, 600, 850, 1000, 0, 600, 550, 560, 580, 0, 1150, 1350];
  const HANDVAL = [0, 115, 345, 400, 570, 680, 1000, 1150];
  const MATE = 30000;
  const dist = (a, b) => Math.max(Math.abs(((a / 9) | 0) - ((b / 9) | 0)), Math.abs(a % 9 - b % 9));

  let nodes = 0, deadline = 0, stop = false, goal = null, goalSide = -1;
  let tt = new Map(), killers = [], history = new Int32Array(1 << 15);

  // 手番から見た点数
  function evaluate(p) {
    const b = p.b, kg = p.king;
    let s0 = 0;
    const atk = [0, 0], def = [0, 0];
    for (let sq = 0; sq < 81; sq++) {
      const pc = b[sq];
      if (!pc) continue;
      const t = pc & 15, s = pc >> 4, sign = s ? -1 : 1;
      if (t === 8) continue;
      let v = VAL[t];
      const rel = s === 0 ? 8 - ((sq / 9) | 0) : (sq / 9) | 0; // 自陣=0
      if (t === 1) v += rel * rel;
      else if (t === 4 || t === 3) v += Math.min(rel, 5) * 7;
      const dOwn = dist(sq, kg[s]), dOpp = dist(sq, kg[1 - s]);
      const general = t === 4 || t === 5 || (t >= 9 && t <= 12);
      if (general && dOwn <= 2) def[s] += dOwn === 1 ? (t === 4 ? 45 : 55) : 25;
      if (dOpp <= 3 && t !== 2) atk[s] += (4 - dOpp) * (t === 1 ? 6 : 17);
      s0 += sign * v;
    }
    for (let s = 0; s < 2; s++) {
      const sign = s ? -1 : 1;
      let hv = 0, hn = 0;
      for (let t = 1; t <= 7; t++) { hv += p.h[s][t] * HANDVAL[t]; if (t > 1) hn += p.h[s][t]; }
      s0 += sign * hv;
      s0 += sign * (def[s] + atk[s] * (1 + Math.min(hn, 6) * 0.18));
      const k = kg[s];
      if (k >= 0) {
        const rel = s === 0 ? 8 - ((k / 9) | 0) : (k / 9) | 0;
        s0 -= sign * rel * rel * 9;             // 玉は前に出ない
        if (k % 9 === 4 && rel <= 1) s0 -= sign * 20; // 居玉は少し損
      }
    }
    if (goal) {
      const flip = goalSide ? i => 80 - i : i => i;
      let g = 0;
      for (const [t, sq] of goal) {
        const want = flip(sq), pc = t | (goalSide << 4);
        if (b[want] === pc) g += 75;
        else {
          let best = 8;
          for (let i = 0; i < 81; i++) if (b[i] === pc && !goal.some(([t2, s2]) => t2 === t && flip(s2) === i)) best = Math.min(best, dist(i, want));
          g -= best * 11;
        }
      }
      s0 += goalSide ? -g : g;
    }
    return p.turn ? -s0 : s0;
  }

  function order(p, moves, ttm, ply) {
    const b = p.b, k = killers[ply] || [];
    const sc = moves.map(m => {
      const from = m & 127, to = (m >> 7) & 127;
      let s = 0;
      if (m === ttm) s = 1e9;
      else if (b[to]) s = 1e7 + VAL[b[to] & 15] * 10 - (from < 81 ? VAL[b[from] & 15] : 0);
      else if (m >> 14) s = 9e6;
      else if (m === k[0] || m === k[1]) s = 8e6;
      else s = history[m & 32767];
      return [s, m];
    });
    sc.sort((a, c) => c[0] - a[0]);
    return sc.map(x => x[1]);
  }

  function quiesce(p, alpha, beta, depth) {
    nodes++;
    const stand = evaluate(p);
    if (stand >= beta || depth <= 0) return stand;
    if (stand > alpha) alpha = stand;
    const s = p.turn;
    let best = stand;
    for (const m of order(p, p.pseudo(true), 0, 63)) {
      const to = (m >> 7) & 127, q = p.b[to];
      if (q && stand + VAL[q & 15] * 2 + 250 < alpha) continue;
      const u = p.make(m);
      if (p.inCheck(s)) { p.unmake(u); continue; }
      const v = -quiesce(p, -beta, -alpha, depth - 1);
      p.unmake(u);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }

  function search(p, depth, alpha, beta, ply, qd) {
    if ((++nodes & 1023) === 0 && Date.now() > deadline) stop = true;
    if (stop) return 0;
    const s = p.turn, check = p.inCheck(s);
    if (check && ply < 10) depth++;
    if (depth <= 0) return quiesce(p, alpha, beta, qd);
    const e = tt.get(p.h1);
    let ttm = 0;
    if (e && e.h2 === p.h2) {
      ttm = e.m;
      if (ply > 0 && e.d >= depth) {
        if (e.f === 0) return e.v;
        if (e.f === 1 && e.v >= beta) return e.v;
        if (e.f === 2 && e.v <= alpha) return e.v;
      }
    }
    const a0 = alpha;
    let best = -Infinity, bm = 0, count = 0;
    for (const m of order(p, p.pseudo(false), ttm, ply)) {
      const u = p.make(m);
      if (p.inCheck(s) || ((m & 127) === 81 && p.inCheck(1 - s) && !p.hasLegal())) { p.unmake(u); continue; }
      count++;
      let v;
      if (count === 1) v = -search(p, depth - 1, -beta, -alpha, ply + 1, qd);
      else {
        const quiet = !u.cap && !(m >> 14) && !check;
        const red = quiet && depth >= 3 && count > 6 ? (count > 24 ? 2 : 1) : 0;
        v = -search(p, depth - 1 - red, -alpha - 1, -alpha, ply + 1, qd);
        if (v > alpha && (red || v < beta)) v = -search(p, depth - 1, -beta, -alpha, ply + 1, qd);
      }
      p.unmake(u);
      if (stop) return 0;
      if (v > best) { best = v; bm = m; }
      if (v > alpha) alpha = v;
      if (alpha >= beta) {
        if (!u.cap) {
          const k = killers[ply] || (killers[ply] = [0, 0]);
          if (k[0] !== m) { k[1] = k[0]; k[0] = m; }
          history[m & 32767] += depth * depth;
        }
        break;
      }
    }
    if (!count) return -MATE + ply;
    if (tt.size > 400000) tt.clear();
    tt.set(p.h1, { h2: p.h2, d: depth, v: best, f: best >= beta ? 1 : best <= a0 ? 2 : 0, m: bm });
    return best;
  }

  // opt: {depth, time, noise, qd, goal:[[type,sq]...], avoid:[key...]}
  function think(pos, opt) {
    const p = pos.clone();
    nodes = 0; stop = false; tt = new Map(); killers = []; history = new Int32Array(1 << 15);
    goal = opt.goal || null; goalSide = p.turn;
    const start = Date.now();
    deadline = start + (opt.time || 1000);
    let moves = p.legal();
    if (!moves.length) return { move: 0, score: -MATE };
    const avoid = new Set(opt.avoid || []);
    const noise = {};
    for (const m of moves) noise[m] = Math.random() * (opt.noise || 0);
    let ranked = order(p, moves, 0, 0).map(m => ({ m, v: 0 }));
    let done = ranked.slice(), reached = 0;
    for (let d = 1; d <= (opt.depth || 3); d++) {
      let best = -Infinity;
      const next = [];
      for (const r of ranked) {
        const u = p.make(r.m);
        const margin = opt.noise || 0;
        let v = -search(p, d - 1, -Infinity, -(best - margin - 1), 1, opt.qd ?? 4);
        if (avoid.has(p.key())) v -= 400;
        p.unmake(u);
        if (stop && d > 1) break;
        next.push({ m: r.m, v, s: v + noise[r.m] });
        if (v > best) best = v;
      }
      if (stop && d > 1) break;
      next.sort((a, b) => b.s - a.s);
      ranked = next; done = next; reached = d;
      if (Math.abs(best) > MATE - 100) break;
      if (Date.now() - start > (opt.time || 1000) * 0.55) break;
    }
    let top = done[0];
    // 作戦の手があれば、損が小さいときはそれを指す
    if (opt.prefer && moves.includes(opt.prefer)) {
      stop = false; deadline = Date.now() + 1500;
      const d = Math.max(2, Math.min(reached, 4));
      const value = m => { const u = p.make(m); const v = -search(p, d - 1, -Infinity, Infinity, 1, opt.qd ?? 4); p.unmake(u); return v; };
      const best = value(top.m), pv = value(opt.prefer);
      if (best - pv <= (opt.margin ?? 180)) { goal = null; return { move: opt.prefer, score: pv, depth: reached, nodes, book: true }; }
    }
    goal = null;
    return { move: top.m, score: top.v, depth: reached, nodes };
  }

  // 形勢の目安(先手から見た点数)
  function judge(pos, time) {
    const r = think(pos, { depth: 4, time: time || 350, qd: 4 });
    return { score: pos.turn ? -r.score : r.score, move: r.move };
  }

  return { think, judge, evaluate, VAL, MATE };
})();
if (typeof module !== 'undefined') module.exports = AI;
