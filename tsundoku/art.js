/* 一生つんどく：絵。背景は img/bg の画像（図書館から天の川銀河まで縦に1枚）、本とひもはここで描く */
(function () {
  'use strict';
  const TAU = Math.PI * 2, INK = '#1f2228', PAPER = '#f4f2ea', RED = '#c5372c', K = 3;
  const GOTHIC = '"TD Gothic","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif', MIN = '"TD Mincho","Hiragino Mincho ProN","Yu Mincho",serif', ANT = '"TD Antique","Hiragino Mincho ProN",serif', PEN = '"TD Pen","Klee",cursive';
  const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rgb = (a, al) => `rgba(${a.map(v => Math.round(Math.max(0, Math.min(255, v)))).join()},${al == null ? 1 : al})`;
  const mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), WHITE = [255, 252, 240], DARK = [22, 16, 20];
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  /* ---------- 紙と布の質感 ---------- */
  let grain, weave;
  function textures() {
    const r = rng(77); grain = mk(256, 256); weave = mk(96, 96);
    let c = grain.getContext('2d'), d = c.createImageData(256, 256);
    for (let i = 0; i < 65536; i++) { const v = r(), u = r() < 0.5 ? 0 : 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = u; d.data[i * 4 + 3] = v * v * 34; }
    c.putImageData(d, 0, 0);
    c = weave.getContext('2d'); d = c.createImageData(96, 96);
    for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const i = (y * 96 + x) * 4, u = ((x >> 1) + (y >> 1)) % 2; d.data[i] = d.data[i + 1] = d.data[i + 2] = u ? 255 : 0; d.data[i + 3] = 10 + r() * 26; }
    c.putImageData(d, 0, 0);
  }

  /* ---------- 本 ----------
     日本語の縦組みの本を寝かせると、背文字は右（天）から左（地）へ、横倒しで並ぶ */
  function vtext(c, s, x, y, size, gap) {                    // 縦組みで1字ずつ
    for (const ch of s) {
      if (ch === ' ') { y += size * 0.45; continue; }
      if (ch === '、') { c.fillText(ch, x + size * 0.56, y + size * 0.02); y += size * 0.62 + gap; continue; }
      c.fillText(ch, x, y + size / 2); y += size + gap;
    }
    return y;
  }
  const vlen = (s, size, gap) => [...s].reduce((a, ch) => a + (ch === ' ' ? size * 0.45 : ch === '、' ? size * 0.62 + gap : size + gap), 0);

  function sprite(b) {
    if (b.cv) return b.cv;
    if (!grain) textures();
    const { w, h } = b, r = rng((b.seed || 1) + 5), J = Core.INKS[b.ink], base = hex(J.c), cv = mk((w + 8) * K, (h + 8) * K), c = cv.getContext('2d');
    c.scale(K, K); c.translate(w / 2 + 4, h / 2 + 4);
    const L = -w / 2, T = -h / 2, hard = b.kind !== 'bunko', cloth = J.k === 'cloth';
    const box = (x, y, bw, bh, q) => { c.beginPath(); c.roundRect(x, y, bw, bh, q); };
    const tex = (pat, al) => { c.save(); c.globalAlpha = al; c.fillStyle = c.createPattern(pat, 'repeat'); c.scale(1 / K, 1 / K); c.fillRect(-w * K, -h * K, w * 2 * K, h * 2 * K); c.restore(); };
    if (b.face === 0) {
      c.save(); box(L, T, w, h, hard ? [2.2] : [1]); c.clip();
      let g = c.createLinearGradient(0, T, 0, -T);           // 背の丸み
      const lo = hard ? 0.42 : 0.22; g.addColorStop(0, rgb(mixc(base, DARK, lo * 0.55))); g.addColorStop(0.13, rgb(mixc(base, WHITE, 0.10))); g.addColorStop(0.36, rgb(mixc(base, WHITE, 0.20))); g.addColorStop(0.62, rgb(base)); g.addColorStop(1, rgb(mixc(base, DARK, lo)));
      c.fillStyle = g; c.fillRect(L, T, w, h); if (cloth) tex(weave, 0.8);
      c.save(); if (b.flip && (b.kind === 'zukan' || b.kind === 'ehon')) c.rotate(-Math.PI / 2); else c.rotate(Math.PI / 2);   // 図鑑や絵本には左開きもある
      const top = -w / 2, end = w / 2; c.textAlign = 'center'; c.textBaseline = 'middle';
      const obi = J.o && b.kind !== 'ehon' ? w * (0.27 + r() * 0.05) : 0, room = w - obi - 14 - (hard ? 6 : 0);
      if (cloth) { c.fillStyle = rgb(hex(J.t), 0.75); for (const yy of [top + 5, top + 6.6, end - 5.6, end - 7.2]) c.fillRect(-h / 2, yy, h, 0.7); if (h > 30) for (const yy of [top + w * 0.33, end - w * 0.24]) { c.fillRect(-h / 2, yy, h, 1); c.fillRect(-h / 2, yy + 2, h, 0.5); } }
      const tl = b.title, by = b.by, bs = Math.min(h * 0.30, 6.6), need = by && h > 14 ? vlen(by, bs, 0.3) + 7 : 0;
      let fs = Math.min(h * (h > 30 ? 0.46 : 0.60), 17), gap = fs * 0.04; while (vlen(tl, fs, gap) > room - need && fs > 4) { fs *= 0.96; gap = fs * 0.04; }
      c.fillStyle = J.t; const font = [MIN, ANT, GOTHIC][b.kind === 'jiten' ? 0 : b.kind === 'ehon' ? 1 : b.seed % 3]; c.font = `700 ${fs}px ${font}`;
      const y0 = top + (hard ? 11 : 8), y1 = vtext(c, tl, 0, y0, fs, gap);
      if (need) { c.font = `500 ${bs}px ${MIN}`; vtext(c, by, 0, Math.max(y1 + 5, end - obi - (obi ? 4 : 17) - need + 4), bs, 0.3); }
      if (obi) {
        c.fillStyle = J.o; c.fillRect(-h / 2, end - obi, h, obi); c.fillStyle = 'rgba(20,16,20,.28)'; c.fillRect(-h / 2, end - obi - 0.6, h, 0.6);
        const oc = hex(J.o), dk = oc[0] * 0.3 + oc[1] * 0.6 + oc[2] * 0.1 > 150; c.fillStyle = dk ? '#2a2626' : '#fbf6e8'; const q = ['たちまち重版', '書き下ろし', '話題の新刊', '第二刷出来', '完全保存版'][b.seed % 5]; let os = Math.min(h * 0.34, 6.4); while (vlen(q, os, 0.2) > obi - 6) os *= 0.95; c.font = `700 ${os}px ${GOTHIC}`; vtext(c, q, 0, end - obi + (obi - vlen(q, os, 0.2)) / 2, os, 0.2);
      } else {                                               // 版元のしるし
        c.strokeStyle = c.fillStyle = J.t; c.lineWidth = 0.7; const m = Math.min(3.3, h * 0.2), yy = end - (hard ? 13 : 9), v = b.seed % 4; c.beginPath();
        if (v === 0) { c.arc(0, yy, m, 0, TAU); c.moveTo(-m * 0.5, yy); c.lineTo(m * 0.5, yy); } else if (v === 1) { c.moveTo(-m, yy + m); c.lineTo(0, yy - m); c.lineTo(m, yy + m); c.closePath(); } else if (v === 2) c.rect(-m * 0.8, yy - m * 0.8, m * 1.6, m * 1.6); else { c.moveTo(-m, yy - m); c.quadraticCurveTo(0, yy, m, yy - m); c.moveTo(-m, yy + m * 0.4); c.quadraticCurveTo(0, yy + m, m, yy + m * 0.4); }
        c.stroke();
      }
      c.restore();
      if (hard) { c.fillStyle = 'rgba(15,10,15,.26)'; c.fillRect(L, T + h * 0.115, w, 0.8); c.fillRect(L, -T - h * 0.135, w, 0.9); c.fillStyle = 'rgba(255,250,235,.20)'; c.fillRect(L, T + h * 0.115 + 0.9, w, 0.6); c.fillRect(L, -T - h * 0.135 + 1, w, 0.5); }
      c.fillStyle = 'rgba(255,252,240,.30)'; c.fillRect(L + 1, T, w - 2, 0.6);
      g = c.createLinearGradient(L, 0, -L, 0); g.addColorStop(0, 'rgba(15,10,15,.20)'); g.addColorStop(0.03, 'rgba(15,10,15,0)'); g.addColorStop(0.97, 'rgba(15,10,15,0)'); g.addColorStop(1, 'rgba(15,10,15,.24)'); c.fillStyle = g; c.fillRect(L, T, w, h);
      tex(grain, 0.8); c.restore();
    } else {
      const e = hard ? Math.max(1.6, h * 0.085) : 0.9, ins = hard ? 3 : 0.4, sp = b.face === 2 ? h * 0.30 : 0, dir = b.flip ? -1 : 1;
      c.save(); c.scale(dir, 1);
      let g = c.createLinearGradient(0, T, 0, -T); g.addColorStop(0, '#cfc6ad'); g.addColorStop(0.1, '#efe8d3'); g.addColorStop(0.5, '#f3eddb'); g.addColorStop(0.86, '#ddd3ba'); g.addColorStop(1, '#a89c82');
      c.fillStyle = g; c.fillRect(L + ins + sp * 0.4, T + e, w - ins * 2 - sp * 0.4, h - e * 2);
      c.lineWidth = 0.28; for (let y = T + e + 0.6; y < -T - e; y += 0.72 + r() * 0.35) { c.strokeStyle = `rgba(96,78,52,${0.12 + r() * 0.30})`; const a = L + ins + sp * 0.4 + r() * w * 0.16, z = -L - ins - r() * w * 0.16; c.beginPath(); c.moveTo(r() < 0.5 ? L + ins + sp * 0.4 : a, y); c.lineTo(r() < 0.5 ? -L - ins : z, y + (r() - 0.5) * 0.3); c.stroke(); }
      if (b.kind === 'jiten' && b.face === 1) { c.fillStyle = '#4a3a34'; for (let i = 0; i < 10; i++) c.fillRect(L + ins + 6, T + e + 2 + i * (h - e * 2 - 4) / 10, 5.5, (h - e * 2 - 4) / 10 * 0.62); }
      const cov = rgb(mixc(base, WHITE, 0.10)), cod = rgb(mixc(base, DARK, 0.30)); c.fillStyle = cov; box(L, T, w, e, [0.8]); c.fill(); c.fillStyle = cod; box(L, -T - e, w, e, [0.8]); c.fill();
      if (J.o && b.kind !== 'ehon') { c.fillStyle = J.o; const q = w * 0.30, a = b.face === 1 ? -L - q - 2 : L + w * 0.3; if (b.face === 1) { c.fillRect(a, T - 0.35, q, e + 0.7); c.fillRect(a, -T - e - 0.35, q, e + 0.7); } }
      c.fillStyle = 'rgba(30,20,20,.35)'; c.fillRect(L + ins, T + e, w - ins * 2, 0.9);
      if (sp) {                                              // 天から見た背の丸みと花布
        g = c.createLinearGradient(L, 0, L + sp, 0); g.addColorStop(0, rgb(mixc(base, WHITE, 0.16))); g.addColorStop(1, rgb(mixc(base, DARK, 0.25))); c.fillStyle = g; c.beginPath(); c.moveTo(L + sp * 0.62, T); c.quadraticCurveTo(L - sp * 0.34, 0, L + sp * 0.62, -T); c.lineTo(L + sp * 0.62 + e, -T); c.quadraticCurveTo(L - sp * 0.34 + e * 1.5, 0, L + sp * 0.62 + e, T); c.closePath(); c.fill();
        if (hard) for (let i = 0; i < 9; i++) { const t = i / 8, y = T + e + (h - e * 2) * t, x = L + sp * 0.62 + e - (1 - (2 * t - 1) ** 2) * sp * 0.47; c.fillStyle = i % 2 ? RED : '#f0e6cc'; c.fillRect(x, y - 0.1, 2.2, (h - e * 2) / 8.4); }
      }
      if (hard && b.seed % 3 === 0) { c.strokeStyle = b.seed % 2 ? '#9c2f28' : '#2f4d6a'; c.lineWidth = 1.1; const x = w * 0.18; c.beginPath(); c.moveTo(x, -T - e - h * 0.3); c.quadraticCurveTo(x + 3, 0, x + 1, T + e); c.stroke(); }
      c.beginPath(); c.rect(L, T, w, h); c.clip(); tex(grain, 0.7); c.restore();
    }
    return b.cv = cv;
  }
  function book(c, b, x, y, a, sq) {
    const s = sprite(b); c.save(); c.translate(x, y); c.rotate(a || 0);
    if (sq) { c.translate(0, b.h / 2); c.scale(1 + sq * 0.02, 1 - sq * 0.10); c.translate(0, -b.h / 2); }
    c.drawImage(s, -b.w / 2 - 4, -b.h / 2 - 4, b.w + 8, b.h + 8); c.restore();
  }
  function shade(c, x0, x1, y) { const g = c.createLinearGradient(0, y, 0, y + 7); g.addColorStop(0, 'rgba(18,10,14,.42)'); g.addColorStop(1, 'rgba(18,10,14,0)'); c.fillStyle = g; c.fillRect(x0, y, x1 - x0, 7); }

  /* ---------- 本をつるす、ひも ---------- */
  function twine(c, p, w) {
    c.lineCap = 'round'; c.lineJoin = 'round'; const go = () => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); };
    go(); c.strokeStyle = 'rgba(40,26,14,.75)'; c.lineWidth = w + 1.1; c.stroke(); go(); c.strokeStyle = '#d8bf8c'; c.lineWidth = w; c.stroke(); c.save(); c.setLineDash([1.5, 2.3]); c.lineCap = 'butt'; go(); c.strokeStyle = 'rgba(122,84,40,.75)'; c.lineWidth = w; c.stroke(); c.restore();
  }
  function sling(c, b, x, y, lean, up, front) {              // y は本の上面
    const kx = x + lean * 46, ky = y - 46, d = b.w * 0.27;
    if (!front) { twine(c, [[x - d, y + 1], [kx, ky]], 1.5); twine(c, [[x + d, y + 1], [kx, ky]], 1.5); twine(c, [[kx, ky], [kx + lean * 260, up]], 2); c.fillStyle = '#c9ab74'; c.strokeStyle = 'rgba(40,26,14,.75)'; c.lineWidth = 0.9; for (const [ox, oy, r] of [[-3, 1, 3], [3, 1, 3], [0, -1, 2.6]]) { c.beginPath(); c.ellipse(kx + ox, ky + oy, r, r * 0.8, ox * 0.2, 0, TAU); c.fill(); c.stroke(); } }
    else for (const s of [-1, 1]) twine(c, [[x + s * d, y - 0.5], [x + s * d, y + b.h + 0.8]], 1.5);
  }

  /* ---------- 背景 ---------- */
  const U = 1.5, TILE = 750, BOT = -300, TOP = 7700, N = 16, XW = 750, pics = [];
  // t=何冊目で着くか f=そのとき画面の上のほうに来る高さ。名前と説明は絵のわきに出る
  const STAGES = [
    { t: 0, f: 0, n: '図書館' },
    { t: 5, f: 735, n: 'ビル', s: '高いもので およそ100m', x: -186, y: 815 },
    { t: 10, f: 1070, n: '東京都庁', s: '243m', x: -186, y: 1190, l: [-128, 1150] },
    { t: 15, f: 1500, n: '東京スカイツリー', s: '634m', x: 20, y: 1585, l: [174, 1614] },
    { t: 20, f: 1880, n: '雲', s: '低い雲で およそ2,000m', x: -186, y: 2076, k: 1 },
    { t: 25, f: 2265, n: '富士山', s: '3,776m', x: 40, y: 2372, l: [-40, 2334] },
    { t: 31, f: 2790, n: 'エベレスト', s: '8,848m', x: 44, y: 2892, l: [-50, 2842] },
    { t: 37, f: 3215, n: '空', s: '旅客機が飛ぶのは およそ1万m', x: -186, y: 3322, w: 1 },
    { t: 43, f: 3650, n: '成層圏', s: 'およそ11kmから50kmまで', x: -186, y: 3705, w: 1 },
    { t: 49, f: 4060, n: '宇宙', s: '100kmより上。国際宇宙ステーションは およそ400km', x: -186, y: 4195, w: 1 },
    { t: 55, f: 4560, n: '月', s: '地球から およそ38万km', x: -186, y: 4752, w: 1 },
    { t: 62, f: 5130, n: '木星', s: '直径は地球の およそ11倍', x: -186, y: 5366, w: 1 },
    { t: 69, f: 5700, n: '土星', s: '直径は地球の およそ9倍', x: -186, y: 5880, w: 1 },
    { t: 76, f: 6260, n: '太陽系', s: '太陽と8つの惑星', x: -186, y: 6440, w: 1 },
    { t: 84, f: 6980, n: '天の川銀河', s: '直径 およそ10万光年。太陽系も、この中にある', x: -186, y: 7165, w: 1 }
  ];
  const stageAt = n => { let i = 0; while (i < STAGES.length - 1 && STAGES[i + 1].t <= n) i++; return i; };
  function altAt(n, a0, max) {                               // n 冊のとき、画面の上のほうに来る高さ
    const f = i => i ? STAGES[i].f : a0, i = stageAt(n), z = STAGES.length - 1;
    if (i === z) return Math.min(max, f(z) + (n - STAGES[z].t) * 14);
    const k = (n - STAGES[i].t) / (STAGES[i + 1].t - STAGES[i].t); return f(i) + (f(i + 1) - f(i)) * k;
  }
  function pic(i) { if (i < 0 || i >= N) return null; if (!pics[i]) { const m = pics[i] = new Image(); m.decoding = 'async'; m.src = 'img/bg/' + String(i).padStart(2, '0') + '.webp'; } return pics[i]; }
  const ready = i => { const m = pic(i); return m && m.complete && m.naturalWidth; };
  const SKY = [[-300, [58, 38, 24]], [420, [150, 140, 120]], [600, [205, 210, 190]], [1200, [169, 198, 198]], [2350, [106, 160, 182]], [3250, [50, 108, 146]], [3800, [20, 54, 90]], [4350, [10, 21, 40]], [7700, [8, 11, 23]]];
  const skyAt = a => { let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] < a) i++; const k = Math.max(0, Math.min(1, (a - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]))); return mixc(SKY[i][1], SKY[i + 1][1], k); };
  /* a=画面の縦36%に来る高さ、s=1単位の画素数、ox=横のずれ */
  function backdrop(c, W, H, a, s, ox) {
    const z = Math.max(s, W / (XW * 2 - 24)), Y = q => H * 0.36 - (q - a) * z, hi = a + H * 0.36 / z, lo = a - H * 0.64 / z, u = TILE / U;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgb(skyAt(hi))); g.addColorStop(1, rgb(skyAt(lo))); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const i0 = Math.floor((lo - BOT) / u), i1 = Math.floor((hi - BOT) / u);
    for (let i = i0; i <= i1; i++) if (ready(i)) c.drawImage(pics[i], W / 2 - XW * z + ox, Math.floor(Y(BOT + (i + 1) * u)), XW * 2 * z, Math.ceil(u * z) + 1);
    pic(i1 + 1); if (i1 < 6 || i1 > 9) pic(i1 + 2);
    return { z, Y, hi, lo, X: q => W / 2 + q * z + ox };
  }
  function captions(c, v, hide) {                            // hide=[右, 下]：左上のラベルに重なるところは薄くする
    // 図鑑の説明文。絵のわきに小さく組む
    for (const q of STAGES) {
      if (!q.s || q.y < v.lo - 40 || q.y > v.hi + 40) continue;
      const x = v.X(q.x), y = v.Y(q.y), al = x < hide[0] ? Math.max(0, Math.min(1, (y - hide[1]) / 26)) : 1; if (!al) continue; c.globalAlpha = al; const col = q.w ? '#f1ede0' : INK, z = Math.min(1.15, Math.max(0.86, v.z)); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      if (q.l) { c.strokeStyle = col; c.lineWidth = 1; c.globalAlpha = al * 0.75; c.beginPath(); const lx = v.X(q.l[0]), ly = v.Y(q.l[1]), right = lx > x + 60; const ex = right ? x + 100 * z : x - 5; c.moveTo(ex, y + 8); c.lineTo(lx, ly); c.stroke(); c.beginPath(); c.arc(lx, ly, 1.8, 0, TAU); c.fillStyle = col; c.fill(); c.globalAlpha = al; }
      if (!q.w) { c.strokeStyle = 'rgba(244,242,234,.72)'; c.lineWidth = 3.5; c.lineJoin = 'round'; }
      const put = (t, yy, f) => { c.font = f; if (!q.w) c.strokeText(t, x, yy); c.fillStyle = col; c.fillText(t, x, yy); };
      put(q.n, y, `700 ${17 * z}px ${GOTHIC}`);
      const max = Math.min(260, v.X(196) - x) , f = `500 ${13 * z}px ${GOTHIC}`; c.font = f; let ln = '', yy = y + 19 * z; for (const ch of q.s) { if (c.measureText(ln + ch).width > max || (ln && ch !== ' ' && ln.endsWith('。'))) { put(ln, yy, f); ln = ''; yy += 17 * z; } if (ln || ch !== ' ') ln += ch; } put(ln, yy, f); c.globalAlpha = 1;
    }
  }

  /* ---------- 机 ---------- */
  const wood = new Image(); wood.src = 'img/table.webp';
  function table(c, x0, x1, edge, y1) {                      // edge=右端の位置（なければ画面いっぱい）
    const w = 750, R = edge == null ? x1 : edge; if (!(wood.complete && wood.naturalWidth)) { c.fillStyle = '#6d4528'; c.fillRect(x0, 0, R - x0, 200); return; }
    if (edge != null) {                                      // 机の端が見えるとき：幕板と脚
      const lit = (x, y, bw, bh, k) => { c.save(); c.beginPath(); c.rect(x, y, bw, bh); c.clip(); c.drawImage(wood, 60, 10, 1200, 36, x, y, bw, bh); c.fillStyle = `rgba(24,12,8,${k})`; c.fillRect(x, y, bw, bh); c.restore(); };
      lit(x0 - 20, 30, R - 40 - x0 + 20, 42, 0.45); c.save(); c.translate(R - 34, 30); c.rotate(Math.PI / 2); c.drawImage(wood, 60, 10, 900, 36, 0, 0, 420, 40); c.fillStyle = 'rgba(24,12,8,.22)'; c.fillRect(0, 0, 420, 40); c.fillStyle = 'rgba(24,12,8,.4)'; c.fillRect(0, 0, 420, 9); c.fillStyle = 'rgba(255,225,180,.16)'; c.fillRect(0, 36, 420, 2); c.restore();
      c.fillStyle = 'rgba(255,225,180,.12)'; c.fillRect(x0 - 20, 70, R - 74 - x0 + 20, 1.6); const g = c.createLinearGradient(0, 30, 0, 50); g.addColorStop(0, 'rgba(12,6,6,.7)'); g.addColorStop(1, 'rgba(12,6,6,0)'); c.fillStyle = g; c.fillRect(x0 - 20, 30, R - 34 - x0 + 20, 20);
    }
    c.save(); if (edge != null) { c.beginPath(); c.roundRect(x0 - 50, 0, R - x0 + 50, 30, [0, 3, 5, 0]); c.clip(); } else { c.fillStyle = '#2a1a11'; c.fillRect(x0, 238, x1 - x0, Math.max(0, y1 - 238)); }
    for (let i = Math.floor(x0 / w); i * w < R; i++) { c.save(); c.translate(i * w, 0); if (i & 1) { c.translate(w, 0); c.scale(-1, 1); } c.drawImage(wood, 0, 0, w + 0.6, 240); c.restore(); }
    if (edge != null) { const g = c.createLinearGradient(R - 9, 0, R, 0); g.addColorStop(0, 'rgba(20,10,8,0)'); g.addColorStop(1, 'rgba(20,10,8,.5)'); c.fillStyle = g; c.fillRect(R - 9, 0, 9, 30); }
    c.restore();
  }
  // 赤えんぴつの丸
  function circle(c, w, h, k, seed) { const r = rng(seed); c.beginPath(); const n = 44, a0 = -2.2, dr = (r() - 0.5) * 0.08; for (let i = 0; i <= n * k; i++) { const t = i / n, a = a0 + t * 6.75, q = 1 + dr + t * 0.05 + Math.sin(a * 2 + seed) * 0.018; c.lineTo(Math.cos(a) * w * q, Math.sin(a) * h * q); } c.stroke(); }

  window.Art = { book, sprite, shade, twine, sling, backdrop, captions, table, circle, pic, ready, STAGES, stageAt, altAt, TOP, INK, PAPER, RED, GOTHIC, MIN, ANT, PEN, rng, grain: () => { if (!grain) textures(); return grain; } };
})();
