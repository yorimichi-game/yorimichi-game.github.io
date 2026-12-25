/* 将棋のルール。画面とCPU(Worker)の両方で使う */
const E = (() => {
  // 駒: 種類 | (手番<<4)。成り駒は +8
  const FU = 1, KY = 2, KE = 3, GI = 4, KI = 5, KA = 6, HI = 7, OU = 8;
  const TO = 9, NY = 10, NK = 11, NG = 12, UM = 14, RY = 15;
  const DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const GOLD = [0,1,2,3,4,6];
  const STEP = { [FU]:[1], [GI]:[0,1,2,5,7], [KI]:GOLD, [OU]:[0,1,2,3,4,5,6,7],
    [TO]:GOLD, [NY]:GOLD, [NK]:GOLD, [NG]:GOLD, [UM]:[1,3,4,6], [RY]:[0,2,5,7] };
  const SLIDE = { [KY]:[1], [KA]:[0,2,5,7], [HI]:[1,3,4,6], [UM]:[0,2,5,7], [RY]:[1,3,4,6] };

  const typeOf = p => p & 15;
  const sideOf = p => p >> 4;
  const mk = (t, s) => t | (s << 4);
  const rawType = t => (t > 8 ? t - 8 : t);

  const stepMask = [new Int32Array(16), new Int32Array(16)];
  const slideMask = [new Int32Array(16), new Int32Array(16)];
  const stepTo = [[], []], rays = [[], []], knightTo = [[], []];
  for (let s = 0; s < 2; s++) {
    for (let t = 0; t < 16; t++) {
      const flip = d => (s === 0 ? d : DIRS.findIndex(v => v[0] === -DIRS[d][0] && v[1] === DIRS[d][1]));
      const st = (STEP[t] || []).map(flip), sl = (SLIDE[t] || []).map(flip);
      for (const d of st) stepMask[s][t] |= 1 << d;
      for (const d of sl) slideMask[s][t] |= 1 << d;
      stepTo[s][t] = []; rays[s][t] = [];
      for (let sq = 0; sq < 81; sq++) {
        const r = (sq / 9) | 0, c = sq % 9;
        const steps = [];
        for (const d of st) {
          const nr = r + DIRS[d][0], nc = c + DIRS[d][1];
          if (nr >= 0 && nr < 9 && nc >= 0 && nc < 9) steps.push(nr * 9 + nc);
        }
        if (t === KE) {
          const nr = r + (s === 0 ? -2 : 2);
          for (const nc of [c - 1, c + 1]) if (nr >= 0 && nr < 9 && nc >= 0 && nc < 9) steps.push(nr * 9 + nc);
        }
        stepTo[s][t][sq] = steps;
        const rr = [];
        for (const d of sl) {
          const ray = [];
          let nr = r + DIRS[d][0], nc = c + DIRS[d][1];
          while (nr >= 0 && nr < 9 && nc >= 0 && nc < 9) { ray.push(nr * 9 + nc); nr += DIRS[d][0]; nc += DIRS[d][1]; }
          if (ray.length) rr.push(ray);
        }
        rays[s][t][sq] = rr;
      }
    }
  }

  // Zobrist
  let seed = 88675123;
  const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
  const table = n => { const a = new Int32Array(n); for (let i = 0; i < n; i++) a[i] = rnd(); return a; };
  const ZB1 = table(32 * 81), ZB2 = table(32 * 81), ZH1 = table(2 * 8 * 40), ZH2 = table(2 * 8 * 40);
  const ZS1 = rnd(), ZS2 = rnd();

  class Pos {
    constructor() {
      this.b = new Int8Array(81);
      this.h = [new Int8Array(9), new Int8Array(9)];
      this.turn = 0;
      this.king = [-1, -1];
      this.h1 = 0; this.h2 = 0;
    }
    static initial() {
      const p = new Pos();
      const back = [KY, KE, GI, KI, OU, KI, GI, KE, KY];
      for (let c = 0; c < 9; c++) {
        p.b[c] = mk(back[c], 1); p.b[72 + c] = mk(back[c], 0);
        p.b[18 + c] = mk(FU, 1); p.b[54 + c] = mk(FU, 0);
      }
      p.b[10] = mk(HI, 1); p.b[16] = mk(KA, 1);
      p.b[64] = mk(KA, 0); p.b[70] = mk(HI, 0);
      p.refresh();
      return p;
    }
    clone() {
      const p = new Pos();
      p.b.set(this.b); p.h[0].set(this.h[0]); p.h[1].set(this.h[1]);
      p.turn = this.turn; p.king = this.king.slice(); p.h1 = this.h1; p.h2 = this.h2;
      return p;
    }
    refresh() {
      let a = 0, c = 0;
      this.king = [-1, -1];
      for (let sq = 0; sq < 81; sq++) {
        const p = this.b[sq];
        if (!p) continue;
        a ^= ZB1[p * 81 + sq]; c ^= ZB2[p * 81 + sq];
        if ((p & 15) === OU) this.king[p >> 4] = sq;
      }
      for (let s = 0; s < 2; s++) for (let t = 1; t < 8; t++) for (let n = 1; n <= this.h[s][t]; n++) {
        const i = (s * 8 + t) * 40 + n; a ^= ZH1[i]; c ^= ZH2[i];
      }
      if (this.turn) { a ^= ZS1; c ^= ZS2; }
      this.h1 = a; this.h2 = c;
    }
    key() { return String.fromCharCode(...this.b) + String.fromCharCode(...this.h[0], ...this.h[1]) + this.turn; }

    attacked(sq, by) {
      const b = this.b, r = (sq / 9) | 0, c = sq % 9;
      for (let d = 0; d < 8; d++) {
        const dr = DIRS[d][0], dc = DIRS[d][1];
        let nr = r + dr, nc = c + dc, k = 1;
        while (nr >= 0 && nr < 9 && nc >= 0 && nc < 9) {
          const p = b[nr * 9 + nc];
          if (p) {
            if ((p >> 4) === by) {
              const bit = 1 << (7 - d), t = p & 15;
              if ((slideMask[by][t] & bit) || (k === 1 && (stepMask[by][t] & bit))) return true;
            }
            break;
          }
          nr += dr; nc += dc; k++;
        }
      }
      const kr = r + (by === 0 ? 2 : -2);
      if (kr >= 0 && kr < 9) {
        const ke = mk(KE, by);
        if (c > 0 && b[kr * 9 + c - 1] === ke) return true;
        if (c < 8 && b[kr * 9 + c + 1] === ke) return true;
      }
      return false;
    }
    attackers(sq, by) {
      const out = [];
      for (let f = 0; f < 81; f++) {
        const p = this.b[f];
        if (p && (p >> 4) === by && this.targets(f, true).includes(sq)) out.push(f);
      }
      return out;
    }
    // その駒が利いているマス (own=true なら味方のいるマスも含む)
    targets(from, own) {
      const p = this.b[from], t = p & 15, s = p >> 4, out = [];
      for (const to of stepTo[s][t][from]) { const q = this.b[to]; if (own || !q || (q >> 4) !== s) out.push(to); }
      for (const ray of rays[s][t][from]) for (const to of ray) {
        const q = this.b[to];
        if (!q) { out.push(to); continue; }
        if (own || (q >> 4) !== s) out.push(to);
        break;
      }
      return out;
    }
    inCheck(s) { return this.king[s] >= 0 && this.attacked(this.king[s], 1 - s); }

    // 王手放置を考えない指し手。onlyTactical は駒取りと成りだけ
    pseudo(onlyTactical) {
      const s = this.turn, b = this.b, out = [];
      for (let from = 0; from < 81; from++) {
        const p = b[from];
        if (!p || (p >> 4) !== s) continue;
        const t = p & 15, fr = (from / 9) | 0;
        const canP = t <= 7 && t !== KI;
        const add = to => {
          const q = b[to];
          if (q && ((q & 15) === OU)) return;
          const tr = (to / 9) | 0;
          const zone = canP && (s === 0 ? (tr <= 2 || fr <= 2) : (tr >= 6 || fr >= 6));
          if (zone) {
            out.push(from | (to << 7) | (1 << 14));
            const rel = s === 0 ? tr : 8 - tr;
            const must = ((t === FU || t === KY) && rel === 0) || (t === KE && rel <= 1);
            if (!must && !(onlyTactical && (!q || t === FU || t === KA || t === HI))) out.push(from | (to << 7));
          } else if (!onlyTactical || q) out.push(from | (to << 7));
        };
        for (const to of stepTo[s][t][from]) { const q = b[to]; if (!q || (q >> 4) !== s) add(to); }
        for (const ray of rays[s][t][from]) for (const to of ray) {
          const q = b[to];
          if (!q) { add(to); continue; }
          if ((q >> 4) !== s) add(to);
          break;
        }
      }
      if (!onlyTactical) {
        const h = this.h[s];
        let pawnFiles = 0;
        for (let sq = 0; sq < 81; sq++) if (b[sq] === mk(FU, s)) pawnFiles |= 1 << (sq % 9);
        for (let t = 1; t <= 7; t++) {
          if (!h[t]) continue;
          for (let to = 0; to < 81; to++) {
            if (b[to]) continue;
            const rel = s === 0 ? (to / 9) | 0 : 8 - ((to / 9) | 0);
            if ((t === FU || t === KY) && rel === 0) continue;
            if (t === KE && rel <= 1) continue;
            if (t === FU && (pawnFiles & (1 << (to % 9)))) continue;
            out.push((80 + t) | (to << 7));
          }
        }
      }
      return out;
    }
    make(m) {
      const from = m & 127, to = (m >> 7) & 127, prom = m >> 14, s = this.turn;
      const u = { m, cap: 0, moved: 0, h1: this.h1, h2: this.h2 };
      let a = this.h1, c = this.h2;
      if (from >= 81) {
        const t = from - 80, p = mk(t, s), i = (s * 8 + t) * 40 + this.h[s][t];
        a ^= ZH1[i]; c ^= ZH2[i];
        this.h[s][t]--; this.b[to] = p;
        a ^= ZB1[p * 81 + to]; c ^= ZB2[p * 81 + to];
      } else {
        const p = this.b[from], q = this.b[to], np = prom ? p + 8 : p;
        u.moved = p; u.cap = q;
        if (q) {
          a ^= ZB1[q * 81 + to]; c ^= ZB2[q * 81 + to];
          const ct = rawType(q & 15);
          if (ct !== OU) {
            this.h[s][ct]++;
            const i = (s * 8 + ct) * 40 + this.h[s][ct]; a ^= ZH1[i]; c ^= ZH2[i];
          }
        }
        a ^= ZB1[p * 81 + from] ^ ZB1[np * 81 + to]; c ^= ZB2[p * 81 + from] ^ ZB2[np * 81 + to];
        this.b[from] = 0; this.b[to] = np;
        if ((p & 15) === OU) this.king[s] = to;
      }
      this.turn = 1 - s;
      this.h1 = a ^ ZS1; this.h2 = c ^ ZS2;
      return u;
    }
    unmake(u) {
      const from = u.m & 127, to = (u.m >> 7) & 127;
      this.turn = 1 - this.turn;
      const s = this.turn;
      if (from >= 81) { this.h[s][from - 80]++; this.b[to] = 0; }
      else {
        this.b[from] = u.moved; this.b[to] = u.cap;
        if (u.cap && rawType(u.cap & 15) !== OU) this.h[s][rawType(u.cap & 15)]--;
        if ((u.moved & 15) === OU) this.king[s] = from;
      }
      this.h1 = u.h1; this.h2 = u.h2;
    }
    // 指してよい手か(自玉が取られない・打ち歩詰めでない)
    isLegalAfter(m) {
      const s = this.turn, u = this.make(m);
      let ok = !this.inCheck(s);
      if (ok && (m & 127) === 80 + FU && this.inCheck(1 - s) && !this.hasLegal()) ok = false;
      this.unmake(u);
      return ok;
    }
    legal() { return this.pseudo(false).filter(m => this.isLegalAfter(m)); }
    hasLegal() { return this.pseudo(false).some(m => this.isLegalAfter(m)); }
  }

  const perft = (p, d) => {
    if (!d) return 1;
    let n = 0;
    for (const m of p.legal()) { const u = p.make(m); n += perft(p, d - 1); p.unmake(u); }
    return n;
  };

  return { FU, KY, KE, GI, KI, KA, HI, OU, TO, NY, NK, NG, UM, RY, typeOf, sideOf, mk, rawType, Pos, perft, stepTo, rays };
})();
if (typeof module !== 'undefined') module.exports = E;
