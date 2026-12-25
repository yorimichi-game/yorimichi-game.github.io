/* 囲いの定義・判定・「あと何手」 */
const CASTLE = (() => {
  // マスは将棋の表記(筋+段)。先手から見た形。後手は180度回転
  const sq = s => (+s[1] - 1) * 9 + (9 - +s[0]);
  const make = (id, name, parts, color, color2) => ({ id, name, color, color2,
    parts: parts.map(([t, s]) => [t, sq(s)]) });
  const { OU, KY, GI, KI } = E;
  const LIST = [
    make('yagura', '矢倉', [[OU,'88'],[GI,'77'],[KI,'78'],[KI,'67']], '#ffb640', '#d6381f'),
    make('anaguma', '穴熊', [[OU,'99'],[KY,'98'],[GI,'88'],[KI,'79']], '#b77bff', '#4a1f8a'),
    make('furianaguma', '振り飛車穴熊', [[OU,'19'],[KY,'18'],[GI,'28'],[KI,'39']], '#ff7bd0', '#7a1f6a'),
    make('mino', '美濃囲い', [[OU,'28'],[GI,'38'],[KI,'49'],[KI,'58']], '#46e0d0', '#0d6d9c'),
    make('takamino', '高美濃', [[OU,'28'],[GI,'38'],[KI,'49'],[KI,'47']], '#7cffb0', '#0f8a5f'),
    make('ginkan', '銀冠', [[OU,'28'],[GI,'27'],[KI,'38'],[KI,'47']], '#e6f2ff', '#5f7fb0'),
    make('funagakoi', '舟囲い', [[OU,'78'],[GI,'79'],[KI,'69'],[KI,'58']], '#5fb4ff', '#123f8f'),
    make('hidarimino', '左美濃', [[OU,'88'],[GI,'78'],[KI,'69'],[KI,'58']], '#9fc0ff', '#283a8a'),
    make('gangi', '雁木', [[GI,'67'],[GI,'57'],[KI,'78'],[KI,'58']], '#ffd98a', '#a85c12'),
    make('kinmusou', '金無双', [[OU,'38'],[GI,'28'],[KI,'48'],[KI,'58']], '#ffe45c', '#b08400'),
  ];
  const BY_ID = Object.fromEntries(LIST.map(c => [c.id, c]));
  const flip = (i, side) => (side ? 80 - i : i);
  const partsFor = (c, side) => c.parts.map(([t, s]) => [t, flip(s, side)]);
  const complete = (pos, c, side) => partsFor(c, side).every(([t, s]) => pos.b[s] === E.mk(t, side));
  const completed = (pos, side) => LIST.filter(c => complete(pos, c, side));

  // from の駒が goal まで何手で行けるか(経路つき)。味方の駒は通れない
  function path(pos, from, goal, max) {
    const pc = pos.b[from], side = pc >> 4, t = pc & 15;
    const tmp = pos.b;
    const b = tmp.slice();
    b[from] = 0;
    const prev = new Map([[from, -1]]);
    let frontier = [from];
    for (let d = 1; d <= max; d++) {
      const next = [];
      for (const cur of frontier) {
        const steps = E.stepTo[side][t][cur].slice();
        for (const ray of E.rays[side][t][cur]) for (const to of ray) { steps.push(to); if (b[to]) break; }
        for (const to of steps) {
          if (prev.has(to)) continue;
          if (to !== goal && b[to]) continue;
          prev.set(to, cur);
          if (to === goal) {
            const p = [to];
            let x = cur;
            while (x !== -1) { p.unshift(x); x = prev.get(x); }
            return p;
          }
          next.push(to);
        }
      }
      frontier = next;
    }
    return null;
  }

  // 完成までの手数と、次に動かす駒
  function plan(pos, c, side) {
    const parts = partsFor(c, side);
    const used = new Set();
    const missing = [];
    for (const [t, s] of parts) if (pos.b[s] === E.mk(t, side)) used.add(s); else missing.push([t, s]);
    const steps = [];
    let cost = 0;
    for (const [t, goal] of missing) {
      let best = null, bestFrom = -1;
      for (let i = 0; i < 81; i++) {
        if (used.has(i) || pos.b[i] !== E.mk(t, side)) continue;
        const pth = path(pos, i, goal, 4);
        if (pth && (!best || pth.length < best.length)) { best = pth; bestFrom = i; }
      }
      if (!best) return null;
      used.add(bestFrom);
      const blocked = pos.b[goal] && (pos.b[goal] >> 4) === side;
      cost += best.length - 1 + (blocked ? 1 : 0);
      steps.push({ type: t, from: bestFrom, goal, path: best, blocked });
    }
    return { castle: c, cost, steps, have: parts.length - missing.length, total: parts.length };
  }

  // いま目指していそうな囲い
  function suggest(pos, side, done, sticky) {
    const home = E.Pos.initial();
    let best = null, bs = 1e9;
    for (const c of LIST) {
      if (done.has(c.id) || complete(pos, c, side)) continue;
      const pl = plan(pos, c, side);
      if (!pl || pl.cost > 6 || !pl.cost) continue;
      const moved = partsFor(c, side).filter(([t, s]) => pos.b[s] === E.mk(t, side) && home.b[s] !== E.mk(t, side)).length;
      const score = pl.cost - moved * 1.3 - (sticky === c.id ? 0.7 : 0);
      if (score < bs) { bs = score; best = pl; }
    }
    return best;
  }

  // 組み方の手順(先手から見た「元-先」)。CPUの作戦と、目標を選んだときの案内に使う
  const mino = '77-76 67-66 28-68 59-48 48-38 38-28 39-38 69-58';
  const takamino = mino + ' 47-46 58-47';
  const BOOK = {
    yagura: '77-76 79-68 67-66 68-77 69-78 57-56 49-58 58-67 59-69 88-79 79-68 69-79 79-88',
    mino, takamino,
    ginkan: takamino + ' 27-26 38-27 49-38',
    anaguma: '77-76 67-66 88-77 59-68 68-78 78-88 99-98 88-99 79-88 69-79',
    furianaguma: '77-76 67-66 28-68 59-48 48-38 38-28 19-18 28-19 39-28 49-39',
    funagakoi: '77-76 59-68 68-78 49-58',
    hidarimino: '77-76 88-77 59-68 68-78 78-88 79-78 49-58',
    gangi: '77-76 67-66 79-68 68-67 39-48 57-56 48-57 69-78 49-58',
    kinmusou: '77-76 67-66 28-68 59-48 48-38 39-28 69-58 49-48',
  };
  // 次の一手。done は「ここまで済んだ」番号
  function bookMove(pos, id, side, done) {
    const steps = BOOK[id].split(' ').map(s => s.split('-').map(x => flip(sq(x), side)));
    for (let i = done; i < steps.length; i++) {
      const [f, t] = steps[i];
      const p = pos.b[f], q = pos.b[t];
      if (!p || (p >> 4) !== side) continue;            // もう動かした・取られた
      if (q && (q >> 4) === side) {                      // まだ味方がいる
        if ((q & 15) === (p & 15)) continue;
        return { index: i, move: 0, from: f, to: t };
      }
      return { index: i, move: f | (t << 7), from: f, to: t };
    }
    return null;
  }

  return { LIST, BY_ID, BOOK, bookMove, partsFor, complete, completed, plan, suggest, sq };
})();
if (typeof module !== 'undefined') module.exports = CASTLE;
