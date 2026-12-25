/* 指南役: 一手の意味・形勢の理由・ふり返りを、初心者向けの言葉にする。
   盤面の事実(利き・駒の数・詰み)から言えることだけを話す */
const COACH = (() => {
  const { mk, rawType } = E, V = AI.VAL;
  const PN = ['', '歩', '香車', '桂馬', '銀', '金', '角', '飛車', '玉', 'と金', '成香', '成桂', '成銀', '', '龍馬', '龍王'];
  const SN = ['', '歩', '香', '桂', '銀', '金', '角', '飛', '玉', 'と', '成香', '成桂', '成銀', '', '馬', '龍']; // 指し手の表記用
  const KAN = '一二三四五六七八九';
  const sqName = s => `${9 - s % 9}${KAN[(s / 9) | 0]}`;
  const T = pos => sq => pos.b[sq] & 15;
  const parts = m => ({ from: m & 127, to: (m >> 7) & 127, prom: m >> 14, drop: (m & 127) >= 81, dt: (m & 127) - 80 });
  const rel = (sq, side) => (side ? 80 - sq : sq);                 // 先手から見たマス
  const file = sq => 9 - sq % 9, rank = sq => ((sq / 9) | 0) + 1;
  const dist = (a, b) => Math.max(Math.abs(((a / 9) | 0) - ((b / 9) | 0)), Math.abs(a % 9 - b % 9));

  function moveName(pos, m, prevTo = -1) {
    const { to, prom, drop, dt, from } = parts(m), t = drop ? dt : pos.b[from] & 15;
    return (to === prevTo ? '同' : sqName(to)) + SN[t] + (prom ? '成' : drop && pos.b.some((p, i) => p === mk(t, pos.turn) && pos.targets(i).includes(to)) ? '打' : '');
  }
  const flipTurn = (pos, side) => { const p = pos.clone(); if (p.turn !== side) { p.turn = side; p.refresh(); } return p; };

  // sq の取り合いで、手番側が得する点数(安い駒から順に取り合う)
  function gain(pos, sq, depth = 0) {
    const cap = pos.b[sq] & 15; if (!cap || depth > 8) return 0;
    const s = pos.turn, at = pos.attackers(sq, s).sort((a, b) => (V[pos.b[a] & 15] || 9999) - (V[pos.b[b] & 15] || 9999));
    for (const f of at) {
      let m = f | (sq << 7); const legal = pos.legal(); if (!legal.includes(m)) { m |= 1 << 14; if (!legal.includes(m)) continue; }
      const u = pos.make(m), v = V[cap] - gain(pos, sq, depth + 1); pos.unmake(u); return Math.max(0, v);
    }
    return 0;
  }
  // 取られると損をする side の駒
  function hanging(pos, side, min = 200) {
    const p = flipTurn(pos, 1 - side), out = [];
    if (p.inCheck(side)) return out; // 王手中は、まず王手の話をする
    for (let sq = 0; sq < 81; sq++) { const x = p.b[sq]; if (!x || (x >> 4) !== side || (x & 15) === 8 || (x & 15) === 1) continue; if (!p.attacked(sq, 1 - side)) continue; const g = gain(p, sq); if (g >= min) out.push({ sq, t: x & 15, g, free: !p.attackers(sq, side).filter(f => f !== sq).length, by: p.attackers(sq, 1 - side)[0] }); }
    return out.sort((a, b) => V[b.t] - V[a.t]);
  }
  const owned = (pos, side) => { const n = new Array(8).fill(0); for (let i = 0; i < 81; i++) { const x = pos.b[i]; if (x && (x >> 4) === side && (x & 15) !== 8) n[rawType(x & 15)]++; } for (let t = 1; t < 8; t++) n[t] += pos.h[side][t]; return n; };

  // sq の駒が同時にねらっている相手の駒
  function forks(pos, sq) {
    const x = pos.b[sq], side = x >> 4, t = x & 15; if (!x || t === 8) return null;
    const p = flipTurn(pos, 1 - side); if (gain(p, sq) > 0) return null; // すぐ取られるなら両取りではない
    const hit = pos.targets(sq).filter(q => pos.b[q] && (pos.b[q] >> 4) !== side).filter(q => { const y = pos.b[q] & 15; return y === 8 || V[y] >= V[t] + 100 || (V[y] >= 300 && !pos.attackers(q, 1 - side).filter(f => f !== q).length); });
    if (hit.length >= 2) { const ts = hit.map(q => pos.b[q] & 15), big = hit.sort((a, b) => (V[pos.b[b] & 15] || 9999) - (V[pos.b[a] & 15] || 9999)).slice(0, 2); return { sqs: big, kind: ts.includes(8) && ts.some(y => y === 7 || y === 15) ? 'outebisha' : t === 3 ? 'fundoshi' : t === 4 && ts.every(y => y !== 8) && hit.every(q => (rel(q, side) / 9 | 0) > (rel(sq, side) / 9 | 0)) ? 'wariuchi' : 'ryotori' }; }
    if (t === 2) { // 串刺し
      const d = side ? 9 : -9, line = []; for (let q = sq + d; q >= 0 && q < 81; q += d) if (pos.b[q]) { if ((pos.b[q] >> 4) === side) break; line.push(q); if (line.length === 2) break; }
      if (line.length === 2 && line.every(q => (pos.b[q] & 15) === 8 || V[pos.b[q] & 15] >= 350)) return { sqs: line, kind: 'dengaku' };
    }
    return null;
  }
  const FORK = { outebisha: ['王手飛車', '王手と飛車取りを同時にかけています'], fundoshi: ['ふんどしの桂', ''], wariuchi: ['割り打ちの銀', ''], ryotori: ['両取り', ''], dengaku: ['田楽刺し', ''] };

  // 飛車の位置から戦法の名前
  const ROOK = { 8: ['向かい飛車', '相手の飛車と向かい合う、振り飛車の一つです。'], 7: ['三間飛車', '飛車を左から3筋目に振る、振り飛車の一つです。'], 6: ['四間飛車', '飛車を左から4筋目に振る、人気の振り飛車です。'], 5: ['中飛車', '飛車をまん中に置いて、中央からの突破をねらいます。'], 4: ['右四間飛車', '4筋に攻めの駒を集める、居飛車の攻め方です。'] };
  function style(pos, side) { let r = -1; for (let i = 0; i < 81; i++) if (pos.b[i] === mk(7, side)) r = rel(i, side); if (r < 0 || rank(r) < 8) return null; const f = file(r); return f === 2 || f === 3 ? '居飛車' : f in ROOK ? ROOK[f][0] : null; }

  function phase(pos, ply, prev = 0) {
    if (prev >= 2) return 2;
    const near = s => { const k = pos.king[1 - s]; if (k < 0) return 0; let n = 0; for (let i = 0; i < 81; i++) { const x = pos.b[i]; if (x && (x >> 4) === s && (x & 15) !== 1 && (x & 15) !== 8 && dist(i, k) <= 3) n++; } return n; };
    if (ply > 36 && Math.max(near(0), near(1)) >= 2) return 2;
    const o = owned(pos, 0), init = [0, 9, 2, 2, 2, 2, 1, 1]; let traded = pos.h[0].slice(2).some(n => n) || pos.h[1].slice(2).some(n => n) || o.some((n, t) => t > 1 && n !== init[t]);
    return prev >= 1 || traded || ply > 44 ? 1 : 0;
  }

  /* ---------- 実況 ---------- */
  // ctx: {human, said:Set, prev:{to,cap(raw)}|null, ply, phase}
  function remarks(before, m, after, ctx) {
    const { from, to, prom, drop, dt } = parts(m), side = before.turn, me = side === ctx.human, t = drop ? dt : before.b[from] & 15, now = after.b[to] & 15;
    const cap = drop ? 0 : before.b[to] & 15, raw = cap && rawType(cap), out = [], who = me ? 'あなた' : '相手', R = rel(to, side);
    const say = (pri, text, o = {}) => { if (o.once) { if (ctx.said.has(o.once)) return; } out.push({ pri, text, ...o }); };
    const opp = 1 - side, king = after.king[opp], replies = after.inCheck(opp) ? after.legal() : null;
    if (replies && !replies.length) say(100, '詰み！ 玉の逃げ道がありません。', { term: 'tsumi' });
    // 成る
    if (prom) {
      const big = t === 7 ? '龍王に進化！ ななめ1マスにも動けるようになりました。' : t === 6 ? '龍馬に進化！ たて・よこ1マスにも動けるようになりました。' : null;
      say(big ? 94 : 76, big ? `${me ? '' : '相手の'}${PN[t]}が${big}` : t === 1 ? `${me ? '' : '相手の'}歩が「と金」に！ 金と同じ動きになりました。` : `${me ? '' : '相手の'}${PN[t]}が成って、金と同じ動きになりました。`, { term: 'naru', marks: [{ ring: to }] });
    }
    // 両取り
    const fk = forks(after, to);
    if (fk) { const [n, extra] = FORK[fk.kind], names = fk.sqs.map(q => PN[after.b[q] & 15]); const ou = names.includes('玉') && fk.kind === 'ryotori', other = names.find(x => x !== '玉');
      say(92, ou ? (me ? `王手${other[0]}取り！ 王手をかけながら、${other}もねらっています。` : `王手${other[0]}取りをかけられました。${other}も同時にねらわれています。`) : me ? `${n}！ ${extra || (names[0] === names[1] ? `${names[0]}2枚` : names.join('と')) + 'を同時にねらっています'}。` : `${n}をかけられました。${names[0] === names[1] ? `${names[0]}2枚` : names.join('と')}がねらわれています。`, { term: fk.kind, marks: fk.sqs.map(q => ({ from: to, to: q })), good: me }); }
    // 王手
    if (replies && replies.length) say(88, me ? `王手！ 相手の防ぎ方は${replies.length}通りです。` : ctx.said.has('oute') ? `王手されています。防ぎ方は${replies.length}通りです。` : '王手されました。逃げる・取る・間に駒を入れる、のどれかで防ぎます。', { term: 'oute', key: me ? '' : 'oute', marks: after.attackers(king, side).map(f => ({ from: f, to: king })) });
    // 駒を取る
    if (cap) {
      const back = gain(after.clone(), to), was = ctx.prev && ctx.prev.to === to ? ctx.prev.cap : 0, lost = V[was] || 0;
      if (was) {
        const net = V[raw] - lost;
        if (raw === was && raw > 1) say(raw === 6 && !ctx.said.has('kakukoukan') ? 86 : 74, `${PN[raw]}の交換です。おたがいの持ち駒になりました。`, { term: 'koukan', key: raw === 6 ? 'kakukoukan' : '' });
        else if (raw > 1 || was > 1) say(78, `取り返しました。${PN[was]}と${PN[raw]}の交換で、${Math.abs(net) < 60 ? 'ほぼ互角です' : `${net > 0 ? who : me ? '相手' : 'あなた'}の得です`}。`, { term: 'komadoku', net: me ? net : -net });
        else say(26, `${who}が歩を取り返しました。`);
      } else if (raw > 1 && back === 0) say(84, me ? `相手の${PN[raw]}をただで取りました！ 大きな得です。` : `${PN[raw]}をただで取られました。`, { term: 'komadoku', good: me, bad: !me, marks: [{ ring: to }] });
      else if (raw > 1) { const net = V[raw] - (back ? V[now] || 0 : 0); say(72, back ? `${me ? '' : '相手が'}${PN[raw]}を取りました。${me ? 'このあと取り返される形です' : '取り返せる形です'}。${Math.abs(net) < 60 ? '' : net > 0 ? `それでも${who}の得です。` : ''}` : `${PN[raw]}を取りました。`, { term: 'koukan', marks: back ? after.attackers(to, opp).slice(0, 1).map(f => ({ from: f, to })) : [] }); }
      else if (raw === 1) say(30, me ? '歩を1枚手に入れました。持ち駒として打てます。' : '歩を1枚取られました。', { once: me ? 'fu1' : 'fu2', term: 'mochigoma' });
    }
    // 歩を打つ手筋
    if (drop && t === 1) {
      const d = side ? 9 : -9, fr = to + d, x = after.b[fr];
      if (x === mk(3, opp)) say(66, '桂馬の頭に歩。桂馬はうしろに下がれないので、次に取られそうです。', { term: 'tataki', marks: [{ from: to, to: fr }] });
      else if (x && (x >> 4) === opp && [4, 5, 6, 7].includes(x & 15)) say(66, `たたきの歩。${PN[x & 15]}の頭に打って、形をくずすねらいです。`, { term: 'tataki', marks: [{ from: to, to: fr }] });
      else if (!x && rank(R) === 4 && !after.attacked(to, opp)) say(66, '垂れ歩。次に進んで「と金」になるねらいです。', { term: 'tarefu', marks: [{ from: to, to: fr }] });
      else if (rank(R) === 9 && x === mk(5, side)) say(66, '金底の歩。横からの攻めにとても強い守りです。', { term: 'sokofu' });
    } else if (drop && !cap && out.length === 0) say(40, `持ち駒の${PN[t]}を打ちました。`, { once: 'drop' + side, term: 'mochigoma' });
    // 次のねらい・危ない駒
    if (!replies) {
      const th = hanging(after, opp).filter(h => !hanging(before, opp).some(b => b.sq === h.sq));
      if (th.length) { const h = th[0]; say(me ? 62 : 70, me ? `次に${PN[h.t]}を取るねらいです。` : `${PN[h.t]}がねらわれています。${h.free ? '守りの駒がいません。' : '取り合うと損をします。'}`, { term: h.free ? 'himo' : 'kazu', marks: [{ from: h.by, to: h.sq }] }); }
      const own = me ? hanging(after, side) : []; if (own.length && !cap) { const h = own[0]; say(64, `${PN[h.t]}が取られそうです。気をつけましょう。`, { term: 'himo', marks: [{ from: h.by, to: h.sq }], bad: true }); }
    }
    // 序盤の意味
    if (ctx.ply < 40 && !cap) {
      if (t === 7 && !drop && rank(R) === 8 && file(R) !== file(rel(from, side)) && ROOK[file(R)]) { const [n, d] = ROOK[file(R)]; say(80, `${me ? '' : '相手は'}${n}。${d}`, { term: file(R) === 4 ? 'ibisha' : 'furibisha', once: 'rook' + side }); }
      if (t === 1 && R === CASTLE.sq('76') && !ctx.said.has('kaku' + side)) say(58, me ? '角の通り道が開きました。角が遠くまで動けます。' : '相手も角の通り道を開けました。', { once: 'kaku' + side, term: 'kakumichi', marks: rays(after, side, 6) });
      if (t === 1 && R === CASTLE.sq('26')) say(56, me ? '飛車の前の歩を進めました。飛車で攻める準備です。' : '相手は飛車の前の歩を進めてきました。', { once: 'hisha' + side, term: 'hishasaki' });
      if (t === 4 && R === CASTLE.sq('26') && after.b[rel(CASTLE.sq('28'), side)] === mk(7, side)) say(80, `${me ? '' : '相手は'}棒銀。銀と飛車で、飛車先の突破をねらいます。`, { once: 'bougin' + side, term: 'bougin' });
      if (t === 8) say(44, me ? '玉が動きました。安全な場所へ移して守りを固めます。' : '相手は玉を安全な場所へ動かしています。', { once: 'gyoku' + side, term: 'kakoi' });
    }
    // 囲い
    for (const c of CASTLE.LIST) {
      const had = CASTLE.complete(before, c, side), has = CASTLE.complete(after, c, side);
      if (has && !had) say(87, `${me ? '' : '相手の'}${c.name}が完成！ ${INFO[c.id].one}`, { term: 'kakoi', once: 'c' + side + c.id, good: me });
      if (had && !has && !CASTLE.completed(after, side).length) say(50, `${me ? '' : '相手の'}${c.name}の形がくずれました。`, { term: 'kakoi' });
    }
    if (!me) for (const c of CASTLE.LIST) { const pl = CASTLE.plan(after, c, side); if (pl && pl.cost === 1 && pl.have >= pl.total - 1 && !ctx.said.has('aim')) say(48, `相手はあと一手で${c.name}です。`, { once: 'aim', term: 'kakoi' }); }
    // 局面の移り変わり
    const ph = phase(after, ctx.ply + 1, ctx.phase);
    if (ph > ctx.phase) say(ph === 2 ? 85 : 60, ph === 2 ? '終盤です。駒の損得より、先に玉を追いつめるスピードが大切です。' : '中盤に入りました。駒の取り合いで得をねらいましょう。', { once: 'ph' + ph, term: ph === 2 ? 'shuban' : 'chuban' });
    out.phase = ph;
    return Object.assign(out.sort((a, b) => b.pri - a.pri), { phase: ph });
  }
  function rays(pos, side, t) { const i = pos.b.indexOf(mk(t, side)); if (i < 0) return []; const q = pos.targets(i); let far = q[0], d = -1; for (const s of q) if (dist(i, s) > d) { d = dist(i, s); far = s; } return d > 1 ? [{ from: i, to: far }] : []; }

  /* おすすめの手の理由 */
  function reason(pos, m) {
    const { from, to, prom, drop, dt } = parts(m), side = pos.turn, t = drop ? dt : pos.b[from] & 15, cap = drop ? 0 : pos.b[to] & 15, p = pos.clone(); p.make(m);
    const n = PN[t], opp = 1 - side; if (p.inCheck(opp) && !p.legal().length) return { text: 'この手で詰みです！', term: 'tsumi' };
    if (pos.inCheck(side)) return { text: '王手を防ぐ手です。', term: 'oute' };
    const fk = forks(p, to); if (fk) return { text: `${FORK[fk.kind][0]}がかかります。`, term: fk.kind, marks: fk.sqs.map(q => ({ from: to, to: q })) };
    if (cap && rawType(cap) > 1) { const back = gain(p.clone(), to); if (!back) return { text: `${PN[rawType(cap)]}をただで取れます。`, term: 'komadoku' }; if (V[rawType(cap)] - V[t] > -60) return { text: V[rawType(cap)] - V[t] > 100 ? `${n}と${PN[rawType(cap)]}を交換できて、得をします。` : `${PN[rawType(cap)]}を取って、損のない交換ができます。`, term: 'koukan' }; }
    if (prom && (t === 6 || t === 7)) return { text: `${n}を成って、強くできます。`, term: 'naru' };
    const h0 = hanging(pos, side), h1 = hanging(p, side); if (h0.length && (!h1.length || V[h1[0].t] < V[h0[0].t])) return { text: `ねらわれている${PN[h0[0].t]}を助けられます。`, term: 'himo' };
    if (prom) return { text: `${n}を成って、金と同じ動きにできます。`, term: 'naru' };
    if (p.inCheck(opp)) return { text: '王手で、相手の玉にせまれます。', term: 'oute' };
    const th = hanging(p, opp).filter(h => !hanging(pos, opp).some(b => b.sq === h.sq)); if (th.length) return { text: `次に${PN[th[0].t]}を取るねらいができます。`, term: 'kazu', marks: [{ from: th[0].by, to: th[0].sq }] };
    if (cap) return { text: '歩を手に入れられます。', term: 'mochigoma' };
    const mob = s => { const i = s.b.findIndex((x, k) => x === mk(6, side)); return i < 0 ? 0 : s.targets(i).length; }; if (mob(p) - mob(pos) >= 3) return { text: '角がよく動けるようになります。', term: 'kakumichi' };
    if (t === 8) return { text: '玉をより安全な場所へ動かす手です。', term: 'kakoi' };
    if (((t === 4 || t === 5) && p.king[side] >= 0 && !drop && dist(to, p.king[side]) < dist(from, p.king[side]))) return { text: '玉の守りをかためる手です。', term: 'kakoi' };
    return { text: drop ? '持ち駒を使って、相手の動きをおさえる手です。' : rel(to, side) < rel(from, side) - 4 ? '駒を前へ進めて、働きをよくする手です。' : '駒の位置を整える手です。', term: drop ? 'mochigoma' : 'katsuyou' };
  }

  /* ---------- 戦況 ---------- */
  function verdict(s) { const a = Math.abs(s); return a < 150 ? ['互角', 0] : a < 450 ? ['やや有利', 1] : a < 1100 ? ['有利', 2] : a < 2600 ? ['優勢', 3] : ['勝勢', 4]; }
  const list = n => { const o = []; for (let t = 7; t > 0; t--) if (n[t] > 0) o.push(PN[t] + (n[t] > 1 ? `${n[t]}枚` : '')); return o; };
  function guard(pos, side) { const k = pos.king[side]; let g = 0, hot = 0; for (let i = 0; i < 81; i++) { const x = pos.b[i], t = x & 15; if (x && (x >> 4) === side && (t === 4 || t === 5) && dist(i, k) <= 2) g++; if (i !== k && dist(i, k) === 1 && pos.attacked(i, 1 - side)) hot++; } return { g, hot }; }
  function power(pos, side) { let n = 0; const names = []; for (let i = 0; i < 81; i++) { const x = pos.b[i], t = x & 15; if (x && (x >> 4) === side && (t === 6 || t === 7 || t === 14 || t === 15)) { n += pos.targets(i).length; } } const hand = pos.h[side][6] + pos.h[side][7]; if (hand) names.push(`持ち駒に${[pos.h[side][7] && '飛車', pos.h[side][6] && '角'].filter(Boolean).join('と')}`); return { n, hand, names }; }
  function attack(pos, side) { const k = pos.king[1 - side]; let n = 0; for (let i = 0; i < 81; i++) { const x = pos.b[i], t = x & 15; if (x && (x >> 4) === side && t !== 8 && t !== 1 && rank(rel(i, side)) <= 4) n++; } let h = 0; for (let t = 2; t < 8; t++) h += pos.h[side][t]; return { n, h, near: k }; }
  function situation(pos, human, score, ply, ph, hint) {
    const s = human ? -score : score, [v, lv] = verdict(s), foe = 1 - human, a = owned(pos, human), init = [0, 9, 2, 2, 2, 2, 1, 1];
    const plus = a.map((n, t) => Math.max(0, n - init[t])), minus = a.map((n, t) => Math.max(0, init[t] - n)), pv = plus.reduce((x, n, t) => x + n * V[t], 0), mv = minus.reduce((x, n, t) => x + n * V[t], 0);
    const g = guard(pos, human), h = guard(pos, foe), p = power(pos, human), q = power(pos, foe), A = attack(pos, human), B = attack(pos, foe), bar = (x, y) => (x + y ? x / (x + y) : 0.5), sq = x => Math.max(0.12, Math.min(0.88, x));
    const P = list(plus), M = list(minus), F = [
      { id: 'koma', name: '駒の得', v: sq(0.5 + (pv - mv) / 2600), text: !P.length && !M.length ? '駒の損得はありません。' : `${P.length ? `あなたの得：${P.join('・')}` : ''}${P.length && M.length ? '　' : ''}${M.length ? `相手の得：${M.join('・')}` : ''}`, term: 'komadoku' },
      { id: 'gyoku', name: '玉の守り', v: sq(bar(Math.max(0.3, g.g + 1 - g.hot * 0.5), Math.max(0.3, h.g + 1 - h.hot * 0.5))), text: `玉のそばの金銀：あなた${g.g}枚、相手${h.g}枚${g.hot >= 3 ? '。あなたの玉のまわりは危険です' : h.hot >= 3 ? '。相手の玉のまわりは手うすです' : ''}`, term: 'kakoi' },
      { id: 'oogoma', name: '飛車角の働き', v: sq(bar(p.n + p.hand * 9 + 2, q.n + q.hand * 9 + 2)), text: `動けるマス：あなた${p.n}、相手${q.n}${p.names.length ? `。${p.names[0]}があります` : q.names.length ? `。相手は${q.names[0]}があります` : ''}`, term: 'oogoma' },
      { id: 'seme', name: '攻めの駒', v: sq(bar(A.n + A.h * 0.8 + 1, B.n + B.h * 0.8 + 1)), text: `敵陣の近くにいる駒：あなた${A.n}枚、相手${B.n}枚。攻めの持ち駒：あなた${A.h}枚、相手${B.h}枚`, term: 'shuban' }];
    const hang = pos.turn === human ? hanging(pos, human) : [], hit = pos.turn === human ? hanging(pos, foe) : []; let advice, term;
    if (pos.inCheck(human)) [advice, term] = ['まず王手を防ぎましょう。', 'oute'];
    else if (s > 28000) [advice, term] = ['詰みがあります！ 王手をかけ続ける手を探しましょう。', 'tsumi'];
    else if (s < -28000) [advice, term] = ['玉がとても危険です。逃げ道を広げる手を考えましょう。', 'tsumero'];
    else if (hang.length) [advice, term] = [`${PN[hang[0].t]}がねらわれています。逃げるか、守りの駒を足しましょう。`, 'himo'];
    else if (hit.length) [advice, term] = [`相手の${PN[hit[0].t]}を取れるチャンスがあります。`, 'komadoku'];
    else if (ph === 0 && g.g < 2) [advice, term] = ['まだ戦いの前です。玉を囲いに入れましょう。', 'kakoi'];
    else if (ph === 0) [advice, term] = ['守りが整ってきました。飛車や銀で攻めの準備をしましょう。', 'joban'];
    else if (lv >= 2 && s > 0) [advice, term] = ['リードしています。駒をただで取られないことを大切に、じっくり攻めましょう。', 'komadoku'];
    else if (lv >= 2) [advice, term] = ['苦しい場面です。相手の守りがうすい所に、持ち駒を打つチャンスを探しましょう。', 'mochigoma'];
    else if (ph === 2) [advice, term] = ['終盤です。相手の玉の近くに、守られた駒を増やしましょう。', 'tsumero'];
    else [advice, term] = ['いい勝負です。守られていない相手の駒を探してみましょう。', 'himo'];
    return { score: s, verdict: v, level: lv, side: s >= 0 ? 'me' : 'foe', factors: F, advice, term, phase: ['序盤', '中盤', '終盤'][ph], why: hint ? { name: moveName(pos, hint), ...reason(pos, hint) } : null };
  }

  /* 囲いの特徴。up=上からの攻め side=横からの攻め easy=組みやすさ (1〜5) */
  const INFO = {
    yagura: { one: '上からの攻めに強い囲いです。', up: 5, side: 2, easy: 2, note: '金銀3枚でしっかり守ります。相手も居飛車のときによく使います。横からの攻めは苦手です。' },
    anaguma: { one: '玉が隅にもぐる、とても堅い囲いです。', up: 4, side: 5, easy: 1, note: '玉が遠く、王手がかかりにくいのが長所です。完成まで手数がかかり、端からの攻めに注意します。' },
    furianaguma: { one: '振り飛車で玉を隅にもぐらせた、堅い囲いです。', up: 4, side: 5, easy: 2, note: '玉が遠く、思い切って攻められます。端からの攻めに注意します。' },
    mino: { one: '横からの攻めに強く、少ない手数で組めます。', up: 2, side: 4, easy: 5, note: '振り飛車の定番で、最初に覚える囲いにおすすめです。上や端からの攻めは苦手です。' },
    takamino: { one: '美濃囲いより、上からの攻めに強くなりました。', up: 3, side: 4, easy: 3, note: '美濃囲いの金を一つ上げた形です。桂馬が使いやすくなり、銀冠にも発展できます。' },
    ginkan: { one: '玉の頭を銀が守る、上に強い囲いです。', up: 5, side: 3, easy: 1, note: '高美濃から発展します。上に広く、玉が逃げやすい囲いです。組みかえの途中は守りがうすくなります。' },
    funagakoi: { one: '数手で組める、早く攻めたいとき向きの囲いです。', up: 2, side: 2, easy: 5, note: '相手が振り飛車のときによく使います。すぐ攻められる反面、守りはうすめです。' },
    hidarimino: { one: '居飛車で組む美濃囲い。横からの攻めに強いです。', up: 2, side: 4, easy: 4, note: '相手が振り飛車のときに使いやすい囲いです。玉の頭からの攻めに注意します。' },
    gangi: { one: '銀が2枚並び、中央に強い構えです。', up: 4, side: 2, easy: 3, note: '守りの銀を攻めにも使いやすい形です。玉のまわりは少しうすめです。' },
    kinmusou: { one: '金が2枚並ぶ、上からの攻めに強い囲いです。', up: 4, side: 2, easy: 4, note: 'おたがいが振り飛車のときによく使います。玉の逃げ道がせまいのが弱点です。' },
  };

  /* ---------- ふり返り ---------- */
  // moves と evals(ply→先手から見た点数・おすすめ)から、一局の流れをまとめる
  function review(moves, human, evals, over) {
    const p = E.Pos.initial(), posAt = [p.clone()], log = [], said = new Set(); let prev = null, ph = 0; const phases = [0], stat = { badTrade: 0, freeLost: 0, freeGot: 0, forkGot: 0, forkLost: 0, castle: null, castlePly: 0, prom: 0, checks: 0, style: [null, null] };
    moves.forEach((m, i) => {
      const before = p.clone(), u = p.make(m), side = before.turn, r = remarks(before, m, p, { human, said, prev, ply: i, phase: ph }), top = r[0] || null; ph = r.phase; phases.push(ph);
      if (top) { if (top.once) said.add(top.once); if (top.key) said.add(top.key); }
      for (const x of r) { if (x.pri === 84) side === human ? stat.freeGot++ : stat.freeLost++; if (x.net <= -200) stat.badTrade++; if (x.pri === 92) side === human ? stat.forkGot++ : stat.forkLost++; }
      if (side === human && m >> 14) stat.prom++; if (side === human && p.inCheck(1 - side)) stat.checks++;
      if (side === human && !stat.castle) { const c = CASTLE.completed(p, human)[0]; if (c) { stat.castle = c.name; stat.castlePly = i + 1; } }
      if (i < 50) for (const s of [0, 1]) { const st = style(p, s); if (st) stat.style[s] = st; }
      log.push({ m, name: moveName(before, m, prev ? prev.to : -1), side, remark: top }); prev = { to: (m >> 7) & 127, cap: u.cap ? rawType(u.cap & 15) : 0 }; posAt.push(p.clone());
    });
    const sg = human ? -1 : 1, cl = v => Math.max(-3000, Math.min(3000, v * sg)), pts = []; for (let i = 0; i <= moves.length; i++) if (evals[i]) pts.push({ ply: i, s: cl(evals[i].s) });
    if (over && over.winner >= 0) pts.push({ ply: moves.length, s: over.winner === human ? 3000 : -3000 });
    // 自分の手のあとで大きく下がった所
    const drops = []; for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1]; if (posAt[a.ply].turn === human && a.ply < moves.length && evals[a.ply] && b.ply - a.ply <= 2) { const d = a.s - b.s; if (d > 260 && a.s > -2400) drops.push({ ply: a.ply, d, best: evals[a.ply].m, a: a.s, b: b.s }); } }
    for (let i = drops.length - 1; i >= 0; i--) if (drops[i].best === moves[drops[i].ply]) drops.splice(i, 1);
    drops.sort((x, y) => y.d - x.d);
    const good = log.map((l, i) => ({ ...l, ply: i })).filter(l => l.side === human && l.remark && (l.remark.good || l.remark.pri >= 92)).sort((x, y) => y.remark.pri - x.remark.pri || y.ply - x.ply)[0] || null;
    const tips = [];
    if (stat.freeLost >= 2) tips.push(['駒をただで取られた場面が' + stat.freeLost + '回ありました。指す前に「取られないかな？」と確かめましょう。', 'himo']);
    if (stat.freeLost < 2 && stat.badTrade + stat.freeLost >= 2) tips.push(['高い駒を安い駒で取られる場面が目立ちました。取り合う前に、駒の価値を比べてみましょう。', 'kachi']);
    if (!stat.castle && moves.length > 40) tips.push(['囲いが完成しませんでした。戦いの前に、まず玉を守りましょう。', 'kakou']);
    if (stat.forkLost) tips.push(['両取りをかけられました。同時にねらわれる形を覚えると防げます。', 'fundoshi']);
    if (!stat.prom && moves.length > 60) tips.push(['一度も駒を成りませんでした。敵陣に入ると強くなれます。', 'tarefu']);
    if (over && over.winner !== human && over.why === 'mate') tips.push(['玉が追いつめられました。詰みの形を知ると、守りにも役立ちます。', 'atamakin']);
    if (over && over.winner === human) tips.push(['いい勝ち方でした。次は一つ強い相手か、新しい囲いに挑戦しましょう。', 'bougin']);
    if (!tips.length) tips.push(['両取りやふんどしの桂など、駒を得する手筋を増やしましょう。', 'fundoshi']);
    return { posAt, log, pts, phases, drops, good, tips: tips.slice(0, 2), stat };
  }
  // 悪かった手の説明。reply は相手の最善の返し
  function blame(before, m, best, reply) {
    const p = before.clone(), side = p.turn, r = best ? reason(before, best) : null; p.make(m); let t = '';
    if (reply) { const q = parts(reply), cap = q.drop ? 0 : p.b[q.to] & 15, z = p.clone(); z.make(reply); if (z.inCheck(side) && !z.legal().length) t = `このあと${moveName(p, reply)}で詰まされる形でした。`; else if (cap && rawType(cap) > 1) t = `このあと${moveName(p, reply, (m >> 7) & 127)}と、${PN[rawType(cap)]}を取られる手がありました。`; else { const f = forks(z, q.to); if (f) t = `このあと${moveName(p, reply)}で、${FORK[f.kind][0]}をかけられる形でした。`; else if (z.inCheck(side)) t = `このあと${moveName(p, reply)}の王手がきびしい形でした。`; } }
    return { bad: t || 'この手のあと、形勢が相手に傾きました。', better: best ? `${moveName(before, best)}なら、${r.text}` : '', term: r ? r.term : null };
  }
  return { remarks, reason, situation, review, blame, moveName, sqName, hanging, forks, gain, phase, style, verdict, INFO, PN, parts, rel };
})();
if (typeof module !== 'undefined') module.exports = COACH;
