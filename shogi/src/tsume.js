/* 詰め将棋：問題と、詰みを調べる計算。
   約束：攻め方は毎回王手をかける。玉方は、いちばん長く逃げる。玉方の持ち駒は「残り全部」 */
const TSUME = (() => {
  const DR = [-1, -1, -1, 0, 0, 1, 1, 1], DC = [-1, 0, 1, -1, 1, -1, 0, 1], TOTAL = [0, 18, 4, 4, 4, 4, 2, 2];
  const GOLD = 1 | 2 | 4 | 8 | 16 | 64, DIAG = 1 | 4 | 32 | 128, CROSS = 2 | 8 | 16 | 64;
  const step = [new Int32Array(16), new Int32Array(16)], slide = [new Int32Array(16), new Int32Array(16)];
  { const s = { 1: 2, 4: 1 | 2 | 4 | 32 | 128, 5: GOLD, 8: 255, 9: GOLD, 10: GOLD, 11: GOLD, 12: GOLD, 14: CROSS, 15: DIAG }, l = { 2: 2, 6: DIAG, 14: DIAG, 7: CROSS, 15: CROSS }, FL = [5, 6, 7, 3, 4, 0, 1, 2];
    for (let t = 1; t < 16; t++) { step[0][t] = s[t] || 0; slide[0][t] = l[t] || 0; for (let d = 0; d < 8; d++) { if (step[0][t] >> d & 1) step[1][t] |= 1 << FL[d]; if (slide[0][t] >> d & 1) slide[1][t] |= 1 << FL[d]; } } }
  const inb = (r, c) => r >= 0 && r < 9 && c >= 0 && c < 9;
  const must = (t, to, s) => { const rel = s ? 8 - (to / 9 | 0) : to / 9 | 0; return ((t === 1 || t === 2) && rel === 0) || (t === 3 && rel <= 1); };
  const zone = (f, t, s) => (s ? f >= 54 || t >= 54 : f < 27 || t < 27);

  function attacked(b, sq, by) {
    const r = sq / 9 | 0, c = sq % 9;
    for (let d = 0; d < 8; d++) { let nr = r + DR[d], nc = c + DC[d], k = 1; while (inb(nr, nc)) { const q = b[nr * 9 + nc]; if (q) { if (q >> 4 === by) { const bit = 1 << (7 - d), t = q & 15; if (slide[by][t] & bit || (k === 1 && step[by][t] & bit)) return true; } break; } nr += DR[d]; nc += DC[d]; k++; } }
    const kr = r + (by ? -2 : 2); if (kr >= 0 && kr < 9) { const ke = 3 | by << 4; if (c > 0 && b[kr * 9 + c - 1] === ke) return true; if (c < 8 && b[kr * 9 + c + 1] === ke) return true; }
    return false;
  }
  const nifu = (b, c, s) => { for (let r = 0; r < 9; r++) if (b[r * 9 + c] === (1 | s << 4)) return true; return false; };
  function from(b, f, s, out) {
    const x = b[f], t = x & 15, r = f / 9 | 0, c = f % 9, can = t <= 7 && t !== 5;
    const add = to => { const q = b[to]; if ((q && q >> 4 === s) || (q & 15) === 8) return; if (can && zone(f, to, s)) { out.push(f | to << 7 | 1 << 14); if (!must(t, to, s)) out.push(f | to << 7); } else out.push(f | to << 7); };
    for (let d = 0; d < 8; d++) { if (step[s][t] >> d & 1) { const nr = r + DR[d], nc = c + DC[d]; if (inb(nr, nc)) add(nr * 9 + nc); } if (slide[s][t] >> d & 1) { let nr = r + DR[d], nc = c + DC[d]; while (inb(nr, nc)) { add(nr * 9 + nc); if (b[nr * 9 + nc]) break; nr += DR[d]; nc += DC[d]; } } }
    if (t === 3) { const nr = r + (s ? 2 : -2); for (const nc of [c - 1, c + 1]) if (inb(nr, nc)) add(nr * 9 + nc); }
  }
  // 王手になる手
  function checks(p) {
    const b = p.b, a = [], out = [], k = p.king[1], r = k / 9 | 0, c = k % 9;
    for (let i = 0; i < 81; i++) if (b[i] && !(b[i] >> 4)) from(b, i, 0, a);
    for (const m of a) { const u = p.make(m); if (attacked(b, k, 0)) out.push(m); p.unmake(u); }
    for (let t = 7; t > 0; t--) {
      if (!p.h[0][t]) continue;
      if (t === 3) { for (const nc of [c - 1, c + 1]) if (inb(r + 2, nc) && !b[(r + 2) * 9 + nc]) out.push((80 + t) | ((r + 2) * 9 + nc) << 7); continue; }
      for (let d = 0; d < 8; d++) {
        const bit = 1 << (7 - d); let nr = r + DR[d], nc = c + DC[d]; if (!inb(nr, nc) || b[nr * 9 + nc]) continue;
        if (slide[0][t] & bit) { while (inb(nr, nc) && !b[nr * 9 + nc]) { if (!must(t, nr * 9 + nc, 0)) out.push((80 + t) | (nr * 9 + nc) << 7); nr += DR[d]; nc += DC[d]; } }
        else if (step[0][t] & bit) { const to = nr * 9 + nc; if (must(t, to, 0) || (t === 1 && nifu(b, nc, 0))) continue; if (t === 1) { const m = 81 | to << 7, u = p.make(m), e = evade(p, true).length; p.unmake(u); if (!e) continue; } out.push((80 + t) | to << 7); }
      }
    }
    return out;
  }
  // 王手をかけられた玉方の手
  function evade(p, first) {
    const b = p.b, k = p.king[1], r = k / 9 | 0, c = k % 9, out = [];
    for (let d = 0; d < 8; d++) { const nr = r + DR[d], nc = c + DC[d]; if (!inb(nr, nc)) continue; const t = nr * 9 + nc, q = b[t]; if (q && q >> 4 === 1) continue; const u = p.make(k | t << 7), ok = !attacked(b, t, 0); p.unmake(u); if (ok) { out.push(k | t << 7); if (first) return out; } }
    const ck = []; let line = [];
    for (let d = 0; d < 8; d++) { let nr = r + DR[d], nc = c + DC[d], s = 1; const tmp = []; while (inb(nr, nc)) { const i = nr * 9 + nc, x = b[i]; if (x) { if (!(x >> 4)) { const bit = 1 << (7 - d), t = x & 15; if (slide[0][t] & bit || (s === 1 && step[0][t] & bit)) { ck.push(i); line = tmp; } } break; } tmp.push(i); nr += DR[d]; nc += DC[d]; s++; } }
    if (r + 2 < 9) for (const nc of [c - 1, c + 1]) if (nc >= 0 && nc < 9 && b[(r + 2) * 9 + nc] === 3) ck.push((r + 2) * 9 + nc);
    if (ck.length !== 1) return out;
    if (b[ck[0]] === 3) line = [];
    const a = []; for (let i = 0; i < 81; i++) if (b[i] && b[i] >> 4 && i !== k) from(b, i, 1, a);
    for (const m of a) { const to = m >> 7 & 127; if (to !== ck[0] && !line.includes(to)) continue; const u = p.make(m), ok = !attacked(b, k, 0); p.unmake(u); if (ok) { out.push(m); if (first) return out; } }
    for (const to of line) for (let t = 1; t < 8; t++) { if (p.h[1][t] <= 0 || must(t, to, 1) || (t === 1 && nifu(b, to % 9, 1))) continue; out.push((80 + t) | to << 7); if (first) return out; }
    return out;
  }
  let memo = new Map();
  const keyOf = p => String.fromCharCode(...p.b, ...p.h[0]);
  // d手以内(奇数)で詰むなら、その最短の手数。詰まなければ 0
  function attack(p, d) {
    if (d <= 0) return 0;
    const key = keyOf(p); let e = memo.get(key); if (e) { if (e.yes) return e.yes <= d ? e.yes : 0; if (e.no >= d) return 0; } else { if (memo.size > 400000) memo.clear(); memo.set(key, e = { yes: 0, no: 0 }); }
    const ms = checks(p);
    for (let x = e.no + (e.no & 1 ? 2 : 1); x <= d; x += 2) { for (const m of ms) { const u = p.make(m), w = holds(p, x - 1); p.unmake(u); if (w) { e.yes = x; return x; } } e.no = x; }
    return 0;
  }
  // 玉方の番。d手以内で必ず詰むか
  function holds(p, d) { const es = evade(p, d === 0); if (!es.length) return true; if (d === 0) return false; for (const m of es) { const u = p.make(m), w = attack(p, d - 1); p.unmake(u); if (!w) return false; } return true; }
  const left = p => { let n = 0; for (let t = 1; t < 8; t++) n += p.h[0][t]; return n; };
  // 正しい手順の最後に、攻め方の駒が余らないか(受けを選ぶときに使う)
  function solve(p, d) { for (const m of checks(p)) { const u = p.make(m), w = holds(p, d - 1); p.unmake(u); if (w) return m; } return 0; }
  function endLeft(p, d) { const q = p.clone(); while (d > 0) { const m = solve(q, d); if (!m) return 9; q.make(m); if (d === 1) return left(q); const r = reply(q, d - 1, true); if (!r) return left(q); q.make(r.move); d = r.len; } return left(q); }
  // 玉方のいちばんねばる手。詰まないなら len=0(逃げきる手)
  function reply(p, d, quick) {
    const es = evade(p), k = p.king[1]; if (!es.length) return null; let best = null;
    for (const m of es) {
      const f = m & 127, to = m >> 7 & 127, cap = p.b[to] ? 1 : 0, u = p.make(m), len = attack(p, d - 1); let lf = 0; if (len && !quick && best && len === best.len) lf = endLeft(p, len); p.unmake(u);
      const kind = (cap ? 4 : 0) + (f === k ? 2 : f < 81 ? 1 : 0), r = { move: m, len, kind, lf };
      if (len === 0) { if (!best || best.len || kind > best.kind) best = r; continue; }
      if (best && best.len === 0) continue;
      if (!best || len > best.len) { r.lf = quick ? 0 : -1; best = r; continue; }
      if (len === best.len) { if (best.lf < 0) { const v = p.make(best.move); best.lf = endLeft(p, len); p.unmake(v); } if (lf < best.lf || (lf === best.lf && kind > best.kind)) best = r; }
    }
    return best;
  }
  // 指した手の判定。left=残り手数
  function judge(p, m, n) {
    const q = p.clone(); q.make(m); if (!attacked(q.b, q.king[1], 0)) return { ok: false, why: 'nocheck' };
    const r = reply(q, n - 1); if (!r) return { ok: true, mate: true };
    if (r.len) return { ok: true, reply: r.move, left: r.len };
    const to = r.move >> 7 & 127, f = r.move & 127; return { ok: false, reply: r.move, why: to === (m >> 7 & 127) ? 'taken' : f === q.king[1] ? 'escape' : 'block' };
  }
  function load(s) { const p = DOJO.pos(s), n = new Array(9).fill(0); for (const x of p.b) if (x) n[E.rawType(x & 15)]++; for (let t = 1; t < 8; t++) p.h[1][t] = TOTAL[t] - n[t] - p.h[0][t]; p.refresh(); return p; }
  // 玉のまわりが、なぜふさがっているか
  function why(p) {
    const k = p.king[1], r = k / 9 | 0, c = k % 9, out = [], b = p.b.slice(); b[k] = 0; const q = p.clone(); q.b[k] = 0;
    for (let d = 0; d < 8; d++) { const nr = r + DR[d], nc = c + DC[d]; if (!inb(nr, nc)) continue; const i = nr * 9 + nc; if (b[i] && b[i] >> 4) { out.push({ sq: i, wall: true }); continue; } out.push({ sq: i, by: q.attackers(i, 0).filter(f => f !== i) }); }
    return { king: k, by: q.attackers(k, 0), around: out };
  }
  // [局面, 手数]。問題は tsume/ の gen.c で作り、select.js で100問を選んだもの(手で直さない)
  const DATA = [/*DATA*/
    ["4k4/9/4P4/9/9/9/9/9/9 b G",1], ["9/6G1k/8l/9/9/9/9/9/9 b G",1], ["6Rgk/9/9/6N2/9/9/9/9/9 b G",1], ["9/9/6S1k/7N1/7BG/9/9/9/9 b -",1], ["7k1/6P2/7GP/9/9/9/9/9/9 b -",1], ["9/8s/6S1k/9/7G1/9/9/9/9 b -",1], ["7kg/9/5+P1G1/9/9/9/9/9/9 b -",1], ["7k1/8P/7P1/6+R2/8R/9/9/9/9 b -",1], ["9/9/4Pk3/7GR/5N3/9/9/9/9 b -",1], ["5gs2/4g1k2/9/6N+R1/9/9/9/9/9 b R",1],
    ["9/9/6bR1/8k/7R1/9/9/9/9 b N",1], ["6pk1/6g2/7G1/9/9/9/9/9/9 b S",1], ["9/7ss/8k/7s1/7+R1/9/9/9/9 b S",1], ["9/5+B3/6S2/8k/9/7S1/9/9/9 b -",1], ["9/3ps1+B2/4kS3/9/9/9/9/9/9 b -",1], ["9/6G2/7k1/7sN/7+R1/8R/9/9/9 b -",1], ["9/4ss1G1/5k3/8R/5N3/9/3N5/9/9 b -",1], ["9/9/3k5/1+Brp5/1N7/+B3L4/9/9/9 b -",1], ["9/3nl4/4kn3/8R/3S4+B/9/9/9/9 b -",1], ["3g5/1ks1g4/L3B4/rG+B6/9/9/9/9/9 b -",1],
    ["6R2/5G1k1/5b3/8L/5N3/9/9/9/9 b -",1], ["9/9/4kSR2/9/4+N4/2bL5/3R5/9/9 b -",1], ["9/3nl4/2S1k4/8R/4s3+B/2B1+R4/9/9/9 b -",1], ["3+R1s3/3R5/4kS3/6G2/9/1b7/9/9/9 b -",1], ["4n4/2+Rb1k3/6NN1/5+S3/3+B5/4L4/9/9/9 b -",1], ["9/3p5/1+RBlkS3/6G2/9/3+R5/9/9/9 b -",1], ["3R5/9/4kS1R1/2N6/2bs+N4/9/9/9/9 b -",1], ["4R1B2/1+R1g5/3k5/5g3/3S5/9/9/9/9 b -",1], ["9/4pkS2/9/8+B/3B+R1R2/9/9/9/9 b -",1], ["5g3/4g1skb/5+R3/9/9/9/9/9/9 b BS",3],
    ["7pk/9/6S2/6+B1r/9/9/9/9/9 b SN",3], ["7lk/9/6S2/8S/9/9/9/9/9 b SL",3], ["7gk/7n1/5+B2+B/9/9/9/9/9/9 b GS",3], ["7pk/6r2/7S1/5L3/9/9/9/9/9 b BG",3], ["5l1k1/6ln1/9/7N1/9/9/9/9/9 b RG",3], ["4k1p2/3sl4/6S2/9/9/9/9/9/9 b RS",3], ["5pks1/9/6S2/9/9/9/9/9/9 b SP",3], ["7lk/7n1/8g/7N1/9/9/9/9/9 b NL",3], ["4k4/3g1P3/6S2/6+B2/9/9/9/9/9 b S",3], ["1p1g5/1ks6/3g5/2+B6/9/9/9/9/9 b RB",3],
    ["7rk/9/9/7+R1/7N1/9/9/9/9 b G",3], ["5k3/5g3/6S2/6+B2/9/9/9/9/9 b SN",3], ["4lkg2/9/6S2/6+B2/9/9/9/9/9 b SN",3], ["7nk/7n1/7R1/6+B1g/7N1/9/9/9/9 b S",3], ["4sk3/9/5NS2/6+B2/9/9/9/9/9 b S",3], ["7l1/7k1/7gp/7N1/9/9/9/9/9 b BG",3], ["9/7G1/9/7gk/7sn/9/9/9/9 b RG",3], ["3Gsk3/9/5PS2/6+B2/9/9/9/9/9 b S",3], ["5kb2/6sS1/5P3/6+B2/9/9/9/9/9 b G",3], ["5k3/4g1g+B1/4ss3/4N4/9/9/9/9/9 b RN",3],
    ["5k1+P1/4l1g2/6S2/9/9/9/9/9/9 b RS",3], ["7lk/9/7P1/9/7N1/9/9/9/9 b RG",3], ["7pk/9/7L1/9/7N1/9/9/9/9 b RS",3], ["6pnk/9/6NP1/6+B2/9/9/9/9/9 b R",3], ["7+SB/8k/9/6Sr1/9/9/9/9/9 b R",3], ["8n/7GS/8k/7g1/7S1/9/9/9/9 b R",3], ["6gn1/8k/7L1/6+Bg1/9/9/9/9/9 b R",3], ["9/9/9/8k/9/7R1/9/9/9 b RP",3], ["6k2/3+RS4/9/9/9/9/9/9/9 b R",3], ["2s6/sskgg4/p1N6/1+BGb5/9/9/9/9/9 b SN",5],
    ["8k/7n1/6Ngn/9/9/9/9/9/9 b S2L",5], ["8k/7n1/6Ngp/9/9/9/9/9/9 b SLP",5], ["7lk/7n1/7g1/8S/9/9/9/9/9 b RSN",5], ["7gk/7ng/5+B2+B/9/9/9/9/9/9 b GSN",5], ["9/6g1k/6SNg/6+B2/9/9/9/9/9 b SN",5], ["7lk/7n1/7g1/6+B1g/7N1/9/9/9/9 b SNL",5], ["6lk1/9/6Sg1/9/7N1/9/9/9/9 b G2S",5], ["9/7GS/6g2/8k/7P1/6B2/9/9/9 b 2R",5], ["9/7G1/8p/7gk/9/8+B/9/9/9 b RGL",5], ["l8/skg6/1sNg5/1+P1B5/2R6/9/9/9/9 b GS",5],
    ["7rk/7n1/9/7R1/7N1/9/9/9/9 b GS",5], ["7+P1/6p1b/8k/7g1/9/7+R1/9/9/9 b G2S",5], ["6gnk/9/7L1/6+Bg1/9/9/9/9/9 b 2R",5], ["6gnk/9/7L1/6+Bg1/9/9/9/9/9 b RP",5], ["8s/9/6g2/6gk1/7N1/7+R1/9/9/9 b RS",5], ["6gnk/9/7L1/6+Bg1/9/9/9/9/9 b RL",5], ["9/6np1/8k/6pn1/9/7+R1/9/9/9 b RSL",5], ["8s/9/6b1k/9/7+P1/7+R1/9/9/9 b RS",5], ["8k/9/6G2/9/9/9/9/9/9 b RLP",5], ["k1g6/lsB+B5/n1S6/9/9/9/9/9/9 b SN",7],
    ["6gk1/7pR/7ll/6+B2/9/9/9/9/9 b 2SN",7], ["6sk1/7g1/7+Bp/9/9/9/9/9/9 b 2RNP",7], ["6sk1/7+p1/7+Bp/9/9/9/9/9/9 b 2RNL",7], ["9/7+pb/7pk/7s1/6+Rn1/8S/7N1/9/9 b SP",7], ["6+pkl/7n1/8B/6gN1/9/9/9/9/9 b 2RSN",7], ["7lk/5S3/7g1/6PNS/9/9/9/9/9 b NLP",7], ["8k/5+N1n1/7pN/9/7N1/9/9/9/9 b SL",7], ["7n1/6S1k/9/8s/7N1/9/9/9/9 b RGP",7], ["9/7Lk/7+p1/5B3/9/9/9/9/9 b RGN",7], ["6g1k/6Gsl/9/6+R2/9/9/9/9/9 b BG",7],
    ["9/8b/6s2/8k/6gN1/7+R1/9/9/9 b BS",7], ["6+pkn/9/5+RS2/9/9/9/9/9/9 b BGP",7], ["9/8b/6s1k/9/7+P1/6l+R1/9/9/9 b BS",7], ["6g1k/9/6pL1/6+Bg1/9/9/9/9/9 b RNP",7], ["7lk/9/6+S2/9/9/9/9/9/9 b R2SP",7], ["6l2/7kp/5+P3/9/6g2/9/9/9/9 b RGSN",7], ["7lk/9/6G2/9/9/9/9/9/9 b RBSP",7], ["9/7Lk/7+p1/5B+B2/9/9/9/9/9 b RG",7], ["4k1+N2/9/5g3/9/3+R5/9/9/9/9 b RSP",7], ["5n3/6gkS/4+Pgs1r/8P/9/9/9/9/9 b RB",9],
  /*END*/];
  return { load, checks, evade, attack, holds, reply, judge, solve, why, attacked, left, DATA };
})();
if (typeof module !== 'undefined') module.exports = TSUME;
