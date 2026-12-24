/* 一生つんどく：重心と本のルール（画面を使わない部分）
   座標は x が右向き、y が下向き。机の上面が y=0。長さの目安は 128 = 単行本1冊ぶん */
(function (root) {
  'use strict';
  const TOL = 2.5;               // これだけなら、はみ出していてもギリギリで止める
  const GOLD = 14;               // 「ギリギリ」と認める幅

  // 本の種類。w=横幅 h=厚み d=重さの濃さ
  const KINDS = {
    bunko:  { w: 100, h: 16, d: 1.0 },
    tanko:  { w: 128, h: 21, d: 1.0 },
    zukan:  { w: 164, h: 25, d: 1.1 },
    jiten:  { w: 122, h: 37, d: 1.25 },
    ehon:   { w: 172, h: 12, d: 0.9 }
  };
  // 書名と著者。どれも架空（著者名は、製本や組版の言葉から）
  const TITLES = {
    bunko: [['栞のない夜', '折原 束'], ['三階の貸出係', '小口 天'], ['ゲラと珈琲と猫', '花布 綴'], ['返却期限は昨日', '背戸 溝男'], ['雨宿りの書庫', '見返 遊'], ['余白に注意', '柱 のど子'], ['背文字を読む人', '面付 九郎']],
    tanko: [['積む人、読む人', '花布 綴'], ['帯の裏に書いたこと', '小口 天'], ['再校、戻しました', '折原 束'], ['初校までの三日間', '面付 九郎'], ['ノンブルを数えて', '柱 のど子'], ['本棚の右下のほう', '見返 遊'], ['刷り上がりを待つ', '束見 本子'], ['校了のあとの朝', '背戸 溝男']],
    zukan: [['かたむく塔の図鑑', '重心研究会 編'], ['書庫の虫 観察図鑑', '紙魚の会 編'], ['日本の本棚 大全', '棚板書房 編'], ['ひもの結びかた図鑑', '古紙回収部 編']],
    jiten: [['積読語辞典', '第四版'], ['言い訳用例辞典', '増補'], ['重心大辞典', '普及版'], ['帯文類語辞典', '新版']],
    ehon: [['もういっさつだけ', ''], ['おちないおちない', ''], ['つみきとほん', ''], ['くもまでつむ', '']]
  };
  // 装丁：c=地の色 t=文字の色 o=帯の色 k=cloth（布張り）/ paper（紙のカバー）
  const INKS = [
    { c: '#27405a', t: '#e9dfc2', k: 'cloth' }, { c: '#eeebe1', t: '#2b2b2e', o: '#c3402f', k: 'paper' }, { c: '#8c2f27', t: '#f0dfb4', k: 'cloth' },
    { c: '#d9cfb4', t: '#3a2f25', k: 'cloth' }, { c: '#3e5a48', t: '#e8dfc4', o: '#e9e2cf', k: 'paper' }, { c: '#f0eee8', t: '#27405a', o: '#3f6f8f', k: 'paper' },
    { c: '#2c2c30', t: '#e6e0d0', o: '#d8a838', k: 'paper' }, { c: '#b98a3e', t: '#2f2116', k: 'cloth' }, { c: '#8fa9b0', t: '#22313a', o: '#f1ede1', k: 'paper' },
    { c: '#6b3b4f', t: '#eedfd2', k: 'cloth' }, { c: '#e6ddd0', t: '#7a2b22', o: '#54705c', k: 'paper' }, { c: '#c9694a', t: '#fbf3e2', o: '#efe9da', k: 'paper' }
  ];

  const mass = b => b.w * b.h * b.d;

  function makeBook(kind, rnd, prevInk) {
    const k = KINDS[kind], T = TITLES[kind];
    let ink = Math.floor(rnd() * INKS.length);
    if (ink === prevInk) ink = (ink + 1) % INKS.length;
    const t = T[Math.floor(rnd() * T.length)], v = rnd();
    // face: 0=背が手前 1=小口が手前 2=天が手前
    return { kind, w: k.w, h: k.h, d: k.d, x: 0, ink, title: t[0], by: t[1], face: v < 0.64 ? 0 : v < 0.84 ? 1 : 2, flip: rnd() < 0.5, seed: Math.floor(rnd() * 1e6) };
  }

  // 積んだ冊数に合わせて、次の本の種類を選ぶ
  function pickKind(n, rnd) {
    if (n < 2) return 'tanko';
    const r = rnd();
    if (n < 6) return r < 0.6 ? 'tanko' : r < 0.85 ? 'zukan' : 'bunko';
    return r < 0.34 ? 'tanko' : r < 0.56 ? 'bunko' : r < 0.73 ? 'zukan' : r < 0.88 ? 'jiten' : 'ehon';
  }

  /* 本と本の「つなぎ目」を上から順に調べる。
     i 番目の本より上ぜんぶの重心 c が、下の本と触れている範囲 [L,R] の中にあれば崩れない */
  function joints(books, desk) {
    const out = new Array(books.length);
    let M = 0, S = 0;
    for (let i = books.length - 1; i >= 0; i--) {
      const b = books[i], m = mass(b);
      M += m; S += m * b.x;
      const lo = i ? books[i - 1] : null;
      const L = Math.max(b.x - b.w / 2, lo ? lo.x - lo.w / 2 : desk.l);
      const R = Math.min(b.x + b.w / 2, lo ? lo.x + lo.w / 2 : desk.r);
      const c = S / M;
      out[i] = { i, M, S, L, R, c, margin: Math.min(c - L, R - c) };
    }
    return out;
  }

  // 次の本の中心を置いても崩れない範囲。byTop は、端を決めているのが真下の本かどうか
  function safeRange(books, desk, b) {
    const m = mass(b), js = joints(books, desk), top = books[books.length - 1];
    let lo = top ? top.x - top.w / 2 : desk.l, hi = top ? top.x + top.w / 2 : desk.r;
    let loTop = true, hiTop = true;
    for (const j of js) {
      const a = (j.L * (j.M + m) - j.S) / m, z = (j.R * (j.M + m) - j.S) / m;
      if (a > lo + 1e-6) { lo = a; loTop = false; }
      if (z < hi - 1e-6) { hi = z; hiTop = false; }
    }
    return { lo, hi, loTop, hiTop, ok: hi - lo > -1e-6 };
  }

  /* 本を x に落とした結果。
     stay: 積めた / fall: 崩れた（joint より上が落ちる） / miss: 塔に当たらなかった */
  function drop(books, desk, b, x) {
    const top = books[books.length - 1], s = safeRange(books, desk, b);
    const tl = top ? top.x - top.w / 2 : desk.l, tr = top ? top.x + top.w / 2 : desk.r;
    if (s.ok) {
      if (x < s.lo && x > s.lo - TOL) x = s.lo;
      if (x > s.hi && x < s.hi + TOL) x = s.hi;
    }
    if (x + b.w / 2 <= tl + 2 || x - b.w / 2 >= tr - 2) return { r: 'miss', x };
    const js = joints(books.concat([Object.assign({}, b, { x })]), desk);
    let bad = null;
    for (const j of js) if (j.margin < -1e-4 && (!bad || j.margin < bad.margin)) bad = j;
    if (bad) return { r: 'fall', x, joint: bad.i, dir: bad.c > (bad.L + bad.R) / 2 ? 1 : -1 };
    const shift = top ? Math.abs(x - top.x) : 0, half = top ? top.w / 2 : 1;
    const ratio = Math.min(1, shift / half);
    const edge = Math.min(x - s.lo, s.hi - x);
    const gold = !!top && edge <= GOLD && ratio >= 0.2;
    return { r: 'stay', x, ratio, gold, half: gold && ratio >= 0.78, margin: Math.min.apply(null, js.map(j => j.margin)) };
  }

  // しおり：塔ぜんたいのずれを、崩れなくなるまで少しずつ戻す
  function straighten(books, desk) {
    const x0 = Math.max(desk.l + 20, Math.min(desk.r - 20, books[0].x));
    for (let f = 0.9; f >= 0; f -= 0.1) {
      const t = books.map(b => Object.assign({}, b, { x: x0 + (b.x - books[0].x) * f }));
      if (joints(t, desk).every(j => j.margin > 9)) return t.map(b => b.x);
    }
    return books.map(() => x0);
  }

  // 同じ本 n 冊で、机の端から伸ばせる長さの限界（本の横幅を1とする）= 1/2 + 1/4 + 1/6 + …
  const limit = n => { let s = 0; for (let k = 1; k <= n; k++) s += 1 / (2 * k); return s; };

  const points = r => 10 + Math.round(90 * r.ratio) + (r.gold ? 100 : 0);

  // 難しさ（n は積んだ冊数）
  const period = n => 1.45 + 1.75 * Math.exp(-n / 26);           // フクロウが1往復する秒数
  const swing = (top, b) => (top ? top.w / 2 : 64) + b.w * 0.32 + 20; // 左右に動く幅
  const swayAmp = n => Math.min(44, Math.max(0, n - 7) * 0.95);   // 塔のてっぺんの揺れ幅
  const swayHz = 0.36;
  const FALL = 0.27;                                              // 落ちるのにかかる秒数

  const api = { TOL, GOLD, KINDS, INKS, mass, makeBook, pickKind, joints, safeRange, drop, straighten, limit, points, period, swing, swayAmp, swayHz, FALL };
  if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(typeof self !== 'undefined' ? self : this);
