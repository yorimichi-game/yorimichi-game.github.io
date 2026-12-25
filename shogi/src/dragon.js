/* 龍。漆黒の体に金の鱗、炎のたてがみ。頭は右向きで、s が大きさ(後頭部から鼻先まで約2.5s) */
const DRAGON = (() => {
  const FIRE = { base: '#0d070b', hi: '#4a2018', mid: '#231014', belly1: '#d8902c', belly2: '#b06a1a', shade: 'rgba(60,16,4,.5)', plate: '#4a1c06', fin1: '#c41c08', fin2: '#ff9a24', scale: 'rgba(255,190,74,.85)', line: '#ffc24a', rim: 'rgba(255,236,190,.75)' };
  const VOLT = { base: '#070916', hi: '#2c3f92', mid: '#121a44', belly1: '#b8c8ea', belly2: '#8296cc', shade: 'rgba(16,14,70,.5)', plate: '#1c2350', fin1: '#4a2ad8', fin2: '#7ad8ff', scale: 'rgba(150,215,255,.8)', line: '#a4e6ff', rim: 'rgba(240,250,255,.85)' };
  const TAU = Math.PI * 2, C = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const GOLD = '#ffc24a', PALE = '#fff0c0', INK = '#070408';
  const bez = (p, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u; return [p[0][0] * a + p[1][0] * b + p[2][0] * c + p[3][0] * d, p[0][1] * a + p[1][1] * b + p[2][1] * c + p[3][1] * d]; };
  // 先細りの曲線(角・ひげ・毛)
  function taper(g, p, w0, w1 = 0, n = 14, bulge = 0) {
    const L = [], R = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, [x, y] = bez(p, u), [x2, y2] = bez(p, Math.min(1, u + 0.02)), [x3, y3] = bez(p, Math.max(0, u - 0.02)), dx = x2 - x3, dy = y2 - y3, l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * u) * (bulge ? Math.min(1, 0.15 + u * 5) : 1) + bulge * Math.sin(u * Math.PI);
      L.push([x - dy / l * w, y + dx / l * w]); R.push([x + dy / l * w, y - dx / l * w]);
    }
    g.beginPath(); for (const q of L) g.lineTo(q[0], q[1]); for (const q of R.reverse()) g.lineTo(q[0], q[1]); g.closePath();
  }
  const shape = (g, d) => { g.beginPath(); for (const c of d) c.length === 2 ? g.lineTo(...c) : c.length === 4 ? g.quadraticCurveTo(...c) : g.bezierCurveTo(...c); g.closePath(); };

  function horn(g, dark) {
    const parts = [
      [[[-0.34, -0.6], [-0.72, -1.2], [-1.45, -1.2], [-2.25, -1.72]], 0.13],
      [[[-0.86, -1.09], [-1.0, -1.45], [-0.95, -1.7], [-1.16, -2.02]], 0.085],
      [[[-1.42, -1.3], [-1.62, -1.62], [-1.62, -1.8], [-1.86, -2.12]], 0.065],
      [[[-1.2, -1.2], [-1.5, -1.12], [-1.7, -1.16], [-1.95, -1.05]], 0.05],
    ];
    const gr = g.createLinearGradient(-0.3, -0.7, -2.1, -1.8);
    if (dark) { gr.addColorStop(0, '#3a1c10'); gr.addColorStop(1, '#a8703a'); } else { gr.addColorStop(0, '#6a3410'); gr.addColorStop(0.35, '#e2a040'); gr.addColorStop(1, '#fffbe6'); }
    g.lineJoin = 'round';
    for (const [p, w] of parts) { g.strokeStyle = INK; g.lineWidth = 0.07; taper(g, p, w, 0.004); g.stroke(); }
    for (const [p, w] of parts) { g.fillStyle = gr; taper(g, p, w, 0.004); g.fill(); }
    if (!dark) { // 節
      g.strokeStyle = 'rgba(70,30,6,.75)'; g.lineWidth = 0.022;
      for (let i = 1; i < 9; i++) { const u = i * 0.055, [x, y] = bez(parts[0][0], u), [x2, y2] = bez(parts[0][0], u + 0.03), a = Math.atan2(y2 - y, x2 - x), w = 0.13 * (1 - u); g.beginPath(); g.moveTo(x - Math.sin(a) * w, y + Math.cos(a) * w); g.quadraticCurveTo(x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, x + Math.sin(a) * w, y - Math.cos(a) * w); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,240,.8)'; g.lineWidth = 0.025; g.beginPath(); for (let i = 1; i < 12; i++) { const [x, y] = bez(parts[0][0], i / 12); g.lineTo(x, y - 0.06 * (1 - i / 12)); } g.stroke();
    }
  }

  // 炎のたてがみ
  function mane(g, t, layer) {
    const cols = [['#5a0604', '#c41c08'], ['#d83008', '#ff7a14'], ['#ff8a1c', '#ffe27a']][layer], n = [13, 11, 8][layer];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), w = Math.sin(t * 7 + i * 1.3 + layer * 2), w2 = Math.sin(t * 9.5 + i * 1.9 + layer);
      const x = [-0.42, -0.5, -0.66][layer] - f * 0.5 + (f > 0.6 ? (f - 0.6) * 0.75 : 0), y = -0.66 + f * 1.25, a = Math.PI + 0.5 - f * 0.95 + w * 0.09, L = ([2.5, 2.0, 1.35][layer]) * (0.78 + 0.3 * Math.sin(i * 2.7 + layer) + (f < 0.7 ? 0.15 : -0.2));
      const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, q = 0.24 + w * 0.12;
      const p = [[x + 0.1, y], [x + dx * L * 0.33 + nx * q, y + dy * L * 0.33 + ny * q], [x + dx * L * 0.66 - nx * (0.26 + w2 * 0.15), y + dy * L * 0.66 - ny * (0.26 + w2 * 0.15)], [x + dx * L + nx * w * 0.25, y + dy * L + ny * w * 0.25]];
      const gr = g.createLinearGradient(x, y, p[3][0], p[3][1]); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]);
      g.fillStyle = gr; taper(g, p, 0.12 - layer * 0.02, 0, 16, 0.075); g.fill();
    }
  }

  const tooth = (g, x, y, l, w, lean = 0) => { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.5 + lean * 0.4, y + l * 0.55, x + lean, y + l); g.quadraticCurveTo(x + w * 1.15 + lean * 0.3, y + l * 0.45, x + w, y); g.closePath(); g.fill(); g.stroke(); };

  function head(g, s, o = {}) {
    const t = o.t || 0, jaw = C(o.jaw ?? 0.3, 0, 1) * 0.62, lod = o.lod ?? 1, up = -jaw * 0.32;
    g.save(); g.scale(s, s); g.lineJoin = g.lineCap = 'round';
    mane(g, t, 0);
    g.save(); g.rotate(up); g.save(); g.translate(0.16, -0.05); g.rotate(-0.16); horn(g, true); g.restore(); g.restore();
    mane(g, t, 1);
    // ほおの棘
    for (let i = 0; i < 4; i++) { const y = -0.08 + i * 0.17, a = Math.sin(t * 5 + i) * 0.04; g.fillStyle = '#1a0c10'; g.strokeStyle = GOLD; g.lineWidth = 0.03; taper(g, [[-0.42, y], [-0.8, y - 0.02 + a], [-1.05, y + 0.02 + i * 0.05], [-1.42 + i * 0.09, y - 0.16 + i * 0.13 + a]], 0.105, 0, 10); g.fill(); g.stroke(); }
    // 下あご
    g.save(); g.translate(-0.42, 0.16); g.rotate(jaw); g.translate(0.42, -0.16);
    if (lod) for (let i = 0; i < 6; i++) { const x = 1.12 - i * 0.24, w = Math.sin(t * 8 + i) * 0.08; g.fillStyle = i % 2 ? '#ff7a14' : '#c41c08'; taper(g, [[x, 0.5 + Math.sin(i) * 0.03], [x - 0.12, 0.72 + w], [x - 0.42, 0.82 - w], [x - 0.72, 1.02 + w + (i % 2) * 0.12]], 0.075, 0, 9, 0.03); g.fill(); }
    let gr = g.createLinearGradient(0, 0.2, 0, 0.66); gr.addColorStop(0, '#3c1c18'); gr.addColorStop(0.45, '#150a0e'); gr.addColorStop(1, '#050305');
    g.fillStyle = gr; g.strokeStyle = GOLD; g.lineWidth = 0.034;
    shape(g, [[-0.66, 0.12], [-0.2, 0.27, 0.1, 0.27], [0.55, 0.27, 0.86, 0.3], [1.16, 0.3, 1.3, 0.12], [1.5, 0.22, 1.42, 0.38], [1.22, 0.6, 0.82, 0.58], [0.3, 0.66, -0.1, 0.6], [-0.55, 0.56, -0.8, 0.32]]); g.fill(); g.stroke();
    g.fillStyle = '#7a0f12'; shape(g, [[-0.3, 0.24], [0.4, 0.28, 0.9, 0.31], [1.2, 0.28, 1.27, 0.17], [1.0, 0.2, 0.7, 0.19], [0.2, 0.16, -0.3, 0.24]]); g.fill();
    if (jaw > 0.12) { g.fillStyle = '#d8323a'; g.beginPath(); g.moveTo(-0.15, 0.2); g.bezierCurveTo(0.3, 0.02, 0.7, 0.22, 1.12, -0.02 + Math.sin(t * 13) * 0.05); g.bezierCurveTo(0.8, 0.3, 0.3, 0.3, -0.15, 0.26); g.fill(); }
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#4a1c10'; g.lineWidth = 0.016;
    for (const [x, l, w] of [[1.2, -0.36, 0.06], [1.04, -0.17, 0.042], [0.88, -0.14, 0.04], [0.71, -0.17, 0.042], [0.54, -0.13, 0.036], [0.37, -0.12, 0.034], [0.2, -0.1, 0.03]]) tooth(g, x, 0.29 - (x > 1.1 ? 0.06 : 0), l, w, -0.03);
    if (lod) { g.strokeStyle = 'rgba(255,194,74,.55)'; g.lineWidth = 0.02; for (let i = 0; i < 6; i++) { const x = -0.45 + i * 0.25; g.beginPath(); g.arc(x, 0.44, 0.09, 0.2, 2.6); g.stroke(); } }
    g.restore();
    // のどの奥の火
    if (jaw > 0.1) { g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(0.1, 0.22, 0, 0.1, 0.22, 0.8); q.addColorStop(0, `rgba(255,230,150,${0.9 * jaw / 0.62})`); q.addColorStop(0.35, `rgba(255,110,10,${0.7 * jaw / 0.62})`); q.addColorStop(1, 'rgba(255,40,0,0)'); g.fillStyle = q; g.beginPath(); g.arc(0.1, 0.22, 0.8, 0, TAU); g.fill(); g.restore(); }

    g.save(); g.rotate(up);
    // 上あごの歯
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#4a1c10'; g.lineWidth = 0.016;
    for (const [x, l, w] of [[1.4, 0.56, 0.085], [1.2, 0.3, 0.052], [1.03, 0.27, 0.046], [0.85, 0.36, 0.058], [0.66, 0.27, 0.044], [0.5, 0.24, 0.04], [0.35, 0.21, 0.036], [0.2, 0.2, 0.034]]) tooth(g, x, -0.08 + (x < 0.5 ? 0.06 : 0), l, w, -0.05);
    // 頭骨
    gr = g.createLinearGradient(0.2, -0.85, 0.05, 0.35); gr.addColorStop(0, '#6a3222'); gr.addColorStop(0.3, '#2a1216'); gr.addColorStop(0.68, '#0e070b'); gr.addColorStop(1, '#2c0e0c');
    const skull = [[-0.98, -0.3], [-0.86, -0.66, -0.5, -0.74], [-0.2, -0.86, 0.08, -0.79], [0.26, -0.78, 0.4, -0.62], [0.56, -0.5, 0.78, -0.5], [1.0, -0.52, 1.14, -0.62], [1.36, -0.76, 1.52, -0.56], [1.72, -0.44, 1.7, -0.2], [1.7, 0.04, 1.54, 0.06], [1.42, -0.04, 1.24, 0.0], [1.06, 0.06, 0.9, -0.02], [0.72, -0.08, 0.56, 0.03], [0.36, 0.1, 0.16, 0.08], [-0.02, 0.14, -0.2, 0.3], [-0.5, 0.42, -0.72, 0.26], [-0.98, 0.1, -0.98, -0.3]];
    g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 0.1; shape(g, skull); g.stroke(); g.fill();
    g.save(); shape(g, skull); g.clip();
    // ほおの鱗と、下からの炎の照り返し
    if (lod) for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { const x = -0.98 + c * 0.17 + (r % 2) * 0.085, y = -0.42 + r * 0.13; if (x > 0.12 - r * 0.02) continue; g.fillStyle = 'rgba(255,170,60,.10)'; g.strokeStyle = 'rgba(255,194,74,.62)'; g.lineWidth = 0.017; g.beginPath(); g.moveTo(x - 0.085, y - 0.05); g.quadraticCurveTo(x - 0.08, y + 0.08, x, y + 0.1); g.quadraticCurveTo(x + 0.08, y + 0.08, x + 0.085, y - 0.05); g.fill(); g.stroke(); }
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,90,20,.30)'; shape(g, [[-0.7, 0.4], [-0.1, 0.14, 0.2, 0.0], [0.9, -0.14, 1.75, -0.02], [1.75, 0.3], [-0.7, 0.5]]); g.fill();
    g.fillStyle = 'rgba(255,190,110,.28)'; shape(g, [[0.5, -0.56], [0.9, -0.44, 1.2, -0.56], [1.4, -0.7, 1.6, -0.5], [1.4, -0.56, 1.2, -0.46], [0.9, -0.34, 0.55, -0.42]]); g.fill();
    g.globalCompositeOperation = 'source-over';
    // 鼻すじの皺
    g.strokeStyle = 'rgba(255,194,74,.75)'; g.lineWidth = 0.024;
    for (let i = 0; i < 4; i++) { const x = 0.62 + i * 0.14; g.beginPath(); g.moveTo(x, -0.46); g.quadraticCurveTo(x + 0.1, -0.32, x + 0.02, -0.14 + (i % 2) * 0.03); g.stroke(); }
    g.restore();
    g.strokeStyle = GOLD; g.lineWidth = 0.034; shape(g, skull); g.stroke();
    // 鼻すじの角質
    g.fillStyle = '#e8a83c'; g.strokeStyle = INK; g.lineWidth = 0.022;
    for (let i = 0; i < 5; i++) { const x = 0.42 + i * 0.155, y = [-0.6, -0.52, -0.5, -0.53, -0.61][i], h = 0.15 - Math.abs(i - 2) * 0.012; g.beginPath(); g.moveTo(x - 0.075, y + 0.02); g.quadraticCurveTo(x - 0.06, y - h * 0.8, x - 0.13, y - h); g.quadraticCurveTo(x + 0.05, y - h * 0.75, x + 0.085, y + 0.01); g.closePath(); g.fill(); g.stroke(); }
    // 鼻の穴
    g.fillStyle = '#020102'; g.strokeStyle = PALE; g.lineWidth = 0.026; g.beginPath(); g.moveTo(1.36, -0.3); g.quadraticCurveTo(1.4, -0.5, 1.57, -0.42); g.quadraticCurveTo(1.63, -0.3, 1.5, -0.28); g.quadraticCurveTo(1.46, -0.38, 1.36, -0.3); g.fill(); g.stroke();
    horn(g, false);
    // 目のくぼみ→目→眉の甲
    g.fillStyle = '#020102'; shape(g, [[-0.12, -0.44], [0.12, -0.62, 0.44, -0.56], [0.6, -0.42, 0.52, -0.3], [0.3, -0.18, 0.08, -0.24], [-0.06, -0.3, -0.12, -0.44]]); g.fill();
    g.save(); g.shadowColor = o.eye || '#ff2a10'; g.shadowBlur = Math.min(40, s * 0.35); g.fillStyle = '#ffe34a'; shape(g, [[0.02, -0.4], [0.2, -0.47, 0.5, -0.4], [0.44, -0.26, 0.26, -0.25], [0.1, -0.27, 0.02, -0.4]]); g.fill(); g.fill(); g.restore();
    g.fillStyle = '#e01c08'; g.beginPath(); g.ellipse(0.31, -0.355, 0.085, 0.088, 0, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(0.325, -0.355, 0.024, 0.088, 0.12, 0, TAU); g.fill();
    gr = g.createLinearGradient(-0.3, -0.8, 0.5, -0.4); gr.addColorStop(0, '#8a4a18'); gr.addColorStop(1, '#ffcf5a'); g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 0.03;
    shape(g, [[-0.42, -0.62], [-0.1, -0.8, 0.22, -0.68], [0.5, -0.56, 0.68, -0.34], [0.46, -0.44, 0.26, -0.45], [0.02, -0.48, -0.12, -0.4], [-0.2, -0.52, -0.42, -0.62]]); g.fill(); g.stroke();
    if (lod) for (let i = 0; i < 4; i++) { const w = Math.sin(t * 8 + i * 1.4) * 0.05; g.fillStyle = i % 2 ? '#ffe27a' : '#ff8a1c'; taper(g, [[0.12 - i * 0.12, -0.7], [-0.1 - i * 0.12, -0.92 + w], [-0.38 - i * 0.1, -0.9 - w], [-0.66 - i * 0.12, -1.12 + i * 0.09 + w]], 0.06, 0, 9, 0.02); g.fill(); }
    g.restore();
    mane(g, t, 2);
    // 長いひげ
    for (const d of [0, 1]) {
      const w = Math.sin(t * 4.4 + d * 1.7), p = d ? [[1.5, -0.14], [2.3, 0.5 + w * 0.2], [1.2, 1.35 - w * 0.2], [-0.5, 1.2 + w * 0.35]] : [[1.46, -0.44], [2.5, -1.05 - w * 0.2], [1.6, -1.95 + w * 0.2], [0.35, -1.62 - w * 0.35]];
      g.save(); g.rotate(d ? 0 : up); g.strokeStyle = INK; g.lineWidth = 0.05; taper(g, p, 0.045, 0.003, 26, 0.006); g.stroke(); g.fillStyle = d ? GOLD : PALE; g.fill(); g.restore();
    }
    g.restore();
  }

  /* 胴。pts: 尾→首の順の [x, y]、r(f): その位置の半径(f=0 尾 → 1 首) */
  function body(g, pts, rad, o = {}) {
    const n = pts.length, t = o.t || 0, lod = o.lod ?? 1, c = o.pal || FIRE; if (n < 3) return;
    const N = [], q = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; N.push([-dy / l, dx / l, dx / l, dy / l]); return p; });
    const side = o.side || 1; // 腹がどちら側か
    const at = (i, v) => { const r = rad(i / (n - 1)); return [q[i][0] + N[i][0] * r * v * side, q[i][1] + N[i][1] * r * v * side]; };
    const strip = (i, a, b, col) => { const j = Math.min(n - 1, i + 1), k = Math.min(n - 1, i + 2); g.fillStyle = col; g.beginPath(); g.moveTo(...at(i, a)); g.lineTo(...at(j, a)); g.lineTo(...at(k, a)); g.lineTo(...at(k, b)); g.lineTo(...at(j, b)); g.lineTo(...at(i, b)); g.closePath(); g.fill(); };
    g.save(); g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < n - 1; i++) {
      const f = i / (n - 1), r = rad(f), [nx, ny, tx, ty] = N[i], j = i + 1;
      // 背びれ(炎のようになびく)
      if (i % 2 === 0) { const [x, y] = at(i, -0.86), h = r * (0.95 + 0.35 * Math.sin(i * 1.7)) , w = Math.sin(t * 9 - i * 0.7) * r * 0.22, ux = -nx * side, uy = -ny * side; for (const [m, col] of [[1, c.fin1], [0.62, c.fin2]]) { g.fillStyle = col; g.beginPath(); g.moveTo(x + tx * r * 0.62, y + ty * r * 0.62); g.quadraticCurveTo(x + ux * h * m * 0.7, y + uy * h * m * 0.7, x + ux * h * m * 1.35 - tx * (r * 1.25 * m + w), y + uy * h * m * 1.35 - ty * (r * 1.25 * m + w)); g.quadraticCurveTo(x - tx * r * 0.1, y - ty * r * 0.1, x - tx * r * 0.62, y - ty * r * 0.62); g.fill(); } }
      // 縁
      g.strokeStyle = INK; g.lineWidth = r * (o.edge ? o.edge * 3 : 0.34); for (const v of [-1, 1]) { g.beginPath(); g.moveTo(...at(i, v)); g.lineTo(...at(j, v)); g.stroke(); }
      strip(i, -1, 1, c.base); strip(i, -0.96, -0.55, c.hi); strip(i, -0.6, -0.1, c.mid);
      // 腹の板
      strip(i, 0.42, 1, i % 2 ? c.belly1 : c.belly2); strip(i, 0.8, 1, c.shade);
      g.strokeStyle = c.plate; g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(...at(i, 0.42)); g.lineTo(...at(i, 1)); g.stroke();
      // 鱗
      if (lod) { g.strokeStyle = c.scale; g.lineWidth = Math.max(0.7, r * (o.edge ? o.edge * 0.55 : 0.06)); const rows = o.rows || 3; for (let q = 0; q < rows; q++) { const v = -0.72 + q * (1.26 / rows) + (i % 2) * 0.21; if (v > 0.36) continue; const [x, y] = at(i, v), z = r * 0.72 / rows; g.beginPath(); g.moveTo(x + nx * z - tx * z * 0.1, y + ny * z - ty * z * 0.1); g.quadraticCurveTo(x + nx * z * 0.7 - tx * z * 1.5, y + ny * z * 0.7 - ty * z * 1.5, x - tx * z * 1.55, y - ty * z * 1.55); g.quadraticCurveTo(x - nx * z * 0.7 - tx * z * 1.5, y - ny * z * 0.7 - ty * z * 1.5, x - nx * z - tx * z * 0.1, y - ny * z - ty * z * 0.1); g.stroke(); } }
      // 金の輪郭と背の光
      g.strokeStyle = c.line; g.lineWidth = Math.max(1, r * (o.edge || 0.1)); for (const v of [-1, 1]) { g.beginPath(); g.moveTo(...at(i, v)); g.lineTo(...at(j, v)); g.stroke(); }
      g.strokeStyle = c.rim; g.lineWidth = r * (o.edge || 0.09); g.beginPath(); g.moveTo(...at(i, -0.78)); g.lineTo(...at(j, -0.78)); g.stroke();
      if (o.legs && o.legs.includes(i)) leg(g, at(i, 0.5), Math.atan2(ty, tx), r, t + i, side);
    }
    g.restore();
  }
  // 前脚と鉤爪
  function leg(g, [x, y], a, r, t, side) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(r, r * side); const k = Math.sin(t * 3) * 0.12; g.rotate(k);
    for (const [p, w0, w1] of [[[[0, 0], [0.5, 0.9], [0.4, 1.5], [1.15, 1.75]], 0.62, 0.34]]) { g.strokeStyle = INK; g.lineWidth = 0.32; taper(g, p, w0, w1); g.stroke(); g.fillStyle = '#1b0c10'; g.fill(); g.strokeStyle = GOLD; g.lineWidth = 0.1; g.stroke(); }
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#ff9a24' : '#c41c08'; taper(g, [[0.35 - i * 0.05, 1.1 + i * 0.16], [-0.3, 1.3 + i * 0.2], [-0.8, 1.2 + i * 0.25], [-1.5, 1.05 + i * 0.35 + k]], 0.17, 0, 8); g.fill(); }
    for (let i = 0; i < 4; i++) { const b = -0.75 + i * 0.5, cx = 1.2, cy = 1.78, dx = Math.cos(b), dy = Math.sin(b); g.strokeStyle = INK; g.lineWidth = 0.26; g.fillStyle = '#2a1216'; taper(g, [[cx, cy], [cx + dx * 0.4, cy + dy * 0.4 - 0.12], [cx + dx * 0.7, cy + dy * 0.7 - 0.1], [cx + dx * 0.95, cy + dy * 0.95]], 0.24, 0.16, 6); g.stroke(); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 0.08; g.stroke();
      g.fillStyle = '#fff2c4'; g.strokeStyle = '#3a1608'; g.lineWidth = 0.06; taper(g, [[cx + dx * 0.9, cy + dy * 0.9], [cx + dx * 1.35, cy + dy * 1.3 - 0.1], [cx + dx * 1.7, cy + dy * 1.6 + 0.05], [cx + dx * 1.72, cy + dy * 1.7 + 0.45]], 0.17, 0, 8); g.fill(); g.stroke(); }
    g.restore();
  }
  /* ---------- 龍馬: 龍の血を引く雷の馬。右向き ---------- */
  const ICE = '#a4e6ff', SNOW = '#f2fbff';
  let jag = [], jagT = -1; // 稲妻のたてがみは細かく形を変える
  const noise = t => { const n = Math.floor(t * 18); if (n !== jagT) { jagT = n; jag = Array.from({ length: 160 }, () => Math.random() * 2 - 1); } return jag; };
  // 折れ曲がった稲妻形の毛・角
  function bolt(g, p, w, amp, seed, n = 7, J = null) {
    const L = [], R = [];
    for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = bez(p, u), [x2, y2] = bez(p, Math.min(1, u + 0.03)), [x3, y3] = bez(p, Math.max(0, u - 0.03)), l = Math.hypot(x2 - x3, y2 - y3) || 1, nx = -(y2 - y3) / l, ny = (x2 - x3) / l, o = i && i < n ? (J ? J[(seed * 13 + i) % 160] : (i % 2 ? 1 : -1)) * amp : 0, q = w * (1 - u) * Math.min(1, 0.3 + u * 6); L.push([x + nx * (o + q), y + ny * (o + q)]); R.push([x + nx * (o - q), y + ny * (o - q)]); }
    g.beginPath(); for (const a of L) g.lineTo(...a); for (const a of R.reverse()) g.lineTo(...a); g.closePath();
  }
  function maneV(g, t, layer, J) {
    const cols = [['#0e0b4a', '#4426c8'], ['#2a2cc8', '#5f9cff'], ['#58c8ff', '#f4feff']][layer], n = [13, 12, 9][layer];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), w = Math.sin(t * 8 + i * 1.3 + layer * 2), w2 = Math.sin(t * 10 + i * 1.9 + layer), x = [-0.4, -0.46, -0.52][layer] - f * 0.62, y = -0.8 + f * 1.5;
      const a = Math.PI + 0.62 - f * 0.72 + w * 0.07, L = [2.7, 2.2, 1.7][layer] * (0.8 + 0.28 * Math.sin(i * 2.7 + layer) + (f < 0.6 ? 0.12 : -0.05)), dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, q = 0.2 + w * 0.1;
      const p = [[x + 0.12, y], [x + dx * L * 0.33 + nx * q, y + dy * L * 0.33 + ny * q], [x + dx * L * 0.66 - nx * (0.24 + w2 * 0.12), y + dy * L * 0.66 - ny * (0.24 + w2 * 0.12)], [x + dx * L + nx * w * 0.2, y + dy * L + ny * w * 0.2]];
      const gr = g.createLinearGradient(x, y, p[3][0], p[3][1]); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); g.fillStyle = gr;
      if (layer === 2) { bolt(g, p, 0.085, 0.075, i + 3, 8, J); g.save(); g.shadowColor = '#4ab8ff'; g.shadowBlur = 12; g.fill(); g.restore(); } else { taper(g, p, 0.12 - layer * 0.02, 0, 14, 0.07); g.fill(); }
    }
  }
  function hornV(g, dark) { // 刀のように反った主角と、稲妻形の枝
    const main = [[-0.12, -0.72], [-0.5, -1.35], [-1.2, -1.62], [-2.15, -2.2]], side = [[[-0.62, -1.24], [-0.7, -1.6], [-0.95, -1.85], [-1.0, -2.3]], [[-1.12, -1.6], [-1.5, -1.6], [-1.8, -1.55], [-2.3, -1.62]], [[-0.36, -1.02], [-0.25, -1.3], [-0.35, -1.5], [-0.22, -1.78]]];
    const gr = g.createLinearGradient(-0.1, -0.7, -2.0, -2.1); if (dark) { gr.addColorStop(0, '#141a44'); gr.addColorStop(1, '#5a7ac8'); } else { gr.addColorStop(0, '#26337a'); gr.addColorStop(0.35, '#8fc4ff'); gr.addColorStop(1, '#ffffff'); }
    g.lineJoin = 'miter'; g.miterLimit = 6; g.strokeStyle = INK; g.lineWidth = 0.075; g.fillStyle = gr;
    for (const [i, p] of side.entries()) { bolt(g, p, 0.085 - i * 0.012, 0.075, 0, 5); g.stroke(); } taper(g, main, 0.15, 0.004, 18); g.stroke();
    if (!dark) { g.shadowColor = '#4ab8ff'; g.shadowBlur = 14; } for (const [i, p] of side.entries()) { bolt(g, p, 0.085 - i * 0.012, 0.075, 0, 5); g.fill(); } taper(g, main, 0.15, 0.004, 18); g.fill(); g.shadowBlur = 0;
    if (!dark) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 0.022; g.beginPath(); for (let i = 1; i < 16; i++) { const [x, y] = bez(main, i / 16); g.lineTo(x - 0.02, y - 0.09 * (1 - i / 16)); } g.stroke(); g.strokeStyle = 'rgba(20,24,80,.7)'; g.beginPath(); for (let i = 1; i < 13; i++) { const [x, y] = bez(main, i / 16); g.lineTo(x + 0.03, y + 0.045 * (1 - i / 16)); } g.stroke(); }
    g.lineJoin = 'round';
  }
  function horse(g, s, o = {}) {
    const t = o.t || 0, open = C(o.jaw ?? 0.2, 0, 1), jaw = open * 0.5, up = -jaw * 0.3, lod = o.lod ?? 1, J = noise(t); let gr;
    g.save(); g.scale(s, s); g.lineJoin = g.lineCap = 'round';
    maneV(g, t, 0, J);
    g.save(); g.rotate(up); g.save(); g.translate(0.22, 0.02); g.rotate(-0.14); hornV(g, true); g.restore(); g.restore();
    maneV(g, t, 1, J);
    // 頬から後ろへ伸びる刃
    for (let i = 0; i < 4; i++) { const y = -0.1 + i * 0.2, a = Math.sin(t * 5 + i) * 0.03; g.fillStyle = '#0d1230'; g.strokeStyle = ICE; g.lineWidth = 0.028; shape(g, [[-0.5, y - 0.1], [-0.95, y - 0.12 + a], [-1.62 + i * 0.12, y - 0.3 + i * 0.17 + a], [-1.05, y + 0.06 + a], [-0.5, y + 0.12]]); g.fill(); g.stroke(); }
    // 下あご
    g.save(); g.translate(0.0, 0.3); g.rotate(jaw); g.translate(0, -0.3);
    if (lod) for (let i = 0; i < 5; i++) { const x = 1.2 - i * 0.2; g.fillStyle = i % 2 ? '#7ad8ff' : '#4a2ad8'; bolt(g, [[x, 0.5], [x - 0.1, 0.68], [x - 0.34, 0.76], [x - 0.62, 0.96 + (i % 2) * 0.12]], 0.05, 0.035, i + 20, 6, J); g.fill(); }
    gr = g.createLinearGradient(0, 0.2, 0, 0.62); gr.addColorStop(0, '#23306e'); gr.addColorStop(0.5, '#0c1028'); gr.addColorStop(1, '#04050c'); g.fillStyle = gr; g.strokeStyle = ICE; g.lineWidth = 0.032;
    shape(g, [[-0.3, 0.2], [0.2, 0.3, 0.55, 0.27], [0.95, 0.29, 1.28, 0.28], [1.44, 0.2, 1.52, 0.24], [1.62, 0.36, 1.48, 0.46], [1.3, 0.56, 1.02, 0.5], [0.6, 0.5, 0.3, 0.6], [-0.1, 0.72, -0.4, 0.5]]); g.fill(); g.stroke();
    g.fillStyle = '#3a1468'; shape(g, [[0.1, 0.28], [0.7, 0.3, 1.3, 0.3], [1.42, 0.24, 1.44, 0.26], [1.1, 0.2, 0.7, 0.19], [0.3, 0.18, 0.1, 0.28]]); g.fill();
    if (jaw > 0.1) { g.fillStyle = '#a04ae0'; g.beginPath(); g.moveTo(0.3, 0.22); g.bezierCurveTo(0.6, 0.08, 0.95, 0.2, 1.24, 0.1 + Math.sin(t * 13) * 0.03); g.bezierCurveTo(1.0, 0.32, 0.6, 0.32, 0.3, 0.28); g.fill(); }
    g.fillStyle = '#f8fdff'; g.strokeStyle = '#1a2050'; g.lineWidth = 0.015; for (const [x, l, w] of [[1.4, -0.3, 0.05], [1.26, -0.13, 0.036], [1.12, -0.12, 0.036], [0.98, -0.15, 0.036], [0.84, -0.11, 0.032], [0.71, -0.1, 0.03]]) tooth(g, x, 0.28, l, w, -0.02);
    g.restore();
    // 口の奥にたまる雷
    if (jaw > 0.08) { g.save(); g.globalCompositeOperation = 'lighter'; const a = open, q = g.createRadialGradient(0.62, 0.24, 0, 0.62, 0.24, 0.75); q.addColorStop(0, `rgba(235,250,255,${0.95 * a})`); q.addColorStop(0.3, `rgba(90,170,255,${0.75 * a})`); q.addColorStop(1, 'rgba(70,30,220,0)'); g.fillStyle = q; g.beginPath(); g.arc(0.62, 0.24, 0.75, 0, TAU); g.fill(); g.restore(); }

    g.save(); g.rotate(up);
    g.fillStyle = '#f8fdff'; g.strokeStyle = '#1a2050'; g.lineWidth = 0.015; for (const [x, l, w] of [[1.5, 0.42, 0.065], [1.34, 0.2, 0.04], [1.2, 0.18, 0.038], [1.05, 0.25, 0.044], [0.9, 0.17, 0.034], [0.76, 0.15, 0.032]]) tooth(g, x, 0.08, l, w, -0.04);
    // 頭: 馬の長い鼻すじと、鎧のような角ばり
    const skull = [[-0.86, -0.34], [-0.82, -0.7, -0.5, -0.8], [-0.2, -0.92, 0.06, -0.8], [0.3, -0.68, 0.52, -0.56], [0.9, -0.44, 1.2, -0.38], [1.42, -0.42, 1.58, -0.3], [1.82, -0.18, 1.8, 0.04], [1.78, 0.22, 1.6, 0.2], [1.42, 0.1, 1.26, 0.13], [1.02, 0.2, 0.84, 0.13], [0.66, 0.1, 0.5, 0.24], [0.3, 0.46, 0.06, 0.58], [-0.34, 0.72, -0.64, 0.46], [-0.9, 0.2, -0.86, -0.34]];
    gr = g.createLinearGradient(0.3, -0.9, 0.0, 0.6); gr.addColorStop(0, '#4a62c4'); gr.addColorStop(0.28, '#18225a'); gr.addColorStop(0.65, '#080b1e'); gr.addColorStop(1, '#1a1450');
    g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 0.1; shape(g, skull); g.stroke(); g.fill();
    g.save(); shape(g, skull); g.clip();
    if (lod) for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) { const x = -0.92 + c * 0.155 + (r % 2) * 0.078, y = -0.5 + r * 0.125; if (x > 0.02 + Math.max(0, r - 3) * 0.04) continue; g.fillStyle = 'rgba(110,170,255,.12)'; g.strokeStyle = 'rgba(150,215,255,.6)'; g.lineWidth = 0.016; g.beginPath(); g.moveTo(x - 0.078, y - 0.04); g.quadraticCurveTo(x - 0.06, y + 0.06, x, y + 0.11); g.quadraticCurveTo(x + 0.06, y + 0.06, x + 0.078, y - 0.04); g.fill(); g.stroke(); }
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(90,60,255,.38)'; shape(g, [[-0.7, 0.72], [0.0, 0.42, 0.5, 0.06], [1.0, 0.0, 1.8, 0.1], [1.8, 0.4], [-0.7, 0.9]]); g.fill();
    g.fillStyle = 'rgba(140,215,255,.22)'; shape(g, [[0.62, -0.2], [1.0, -0.12, 1.36, -0.16], [1.5, -0.06, 1.4, 0.02], [1.0, 0.06, 0.62, -0.2]]); g.fill(); g.globalCompositeOperation = 'source-over';
    // 頬骨と筋の線
    g.strokeStyle = 'rgba(164,230,255,.8)'; g.lineWidth = 0.024; g.beginPath(); g.moveTo(0.5, -0.16); g.quadraticCurveTo(0.9, -0.1, 1.26, -0.12); g.stroke(); g.beginPath(); g.moveTo(0.12, -0.12); g.quadraticCurveTo(0.42, 0.02, 0.38, 0.3); g.stroke();
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(1.22 + i * 0.09, -0.02 + i * 0.01); g.quadraticCurveTo(1.2 + i * 0.09, 0.06, 1.26 + i * 0.09, 0.12); g.stroke(); }
    g.restore();
    g.strokeStyle = ICE; g.lineWidth = 0.034; shape(g, skull); g.stroke();
    // 額から鼻先への鎧
    gr = g.createLinearGradient(-0.2, -0.8, 1.4, -0.3); gr.addColorStop(0, '#5a78d8'); gr.addColorStop(0.45, '#dcefff'); gr.addColorStop(1, '#7aa4f0'); g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 0.028;
    for (const d of [[[-0.3, -0.84], [0.06, -0.86, 0.4, -0.62], [0.46, -0.5], [0.24, -0.6, -0.02, -0.64], [-0.2, -0.7, -0.3, -0.84]], [[0.38, -0.64], [0.62, -0.56, 0.86, -0.46], [0.84, -0.32], [0.62, -0.42, 0.46, -0.48]], [[0.82, -0.48], [1.02, -0.42, 1.22, -0.4], [1.2, -0.27], [1.0, -0.3, 0.86, -0.34]], [[1.18, -0.42], [1.36, -0.46, 1.5, -0.36], [1.42, -0.27], [1.3, -0.3, 1.2, -0.28]]]) { shape(g, d); g.fill(); g.stroke(); }
    g.fillStyle = SNOW; for (const [x, y] of [[0.44, -0.6], [0.86, -0.46], [1.22, -0.4]]) { g.beginPath(); g.moveTo(x - 0.02, y + 0.03); g.lineTo(x - 0.14, y - 0.17); g.lineTo(x + 0.13, y + 0.03); g.closePath(); g.fill(); g.stroke(); }
    // 鼻の穴
    g.fillStyle = '#010108'; g.strokeStyle = SNOW; g.lineWidth = 0.024; g.beginPath(); g.moveTo(1.46, -0.08); g.quadraticCurveTo(1.48, -0.24, 1.66, -0.16); g.quadraticCurveTo(1.72, -0.04, 1.6, -0.02); g.quadraticCurveTo(1.56, -0.12, 1.46, -0.08); g.fill(); g.stroke();
    // 耳
    for (const [dx, c] of [[0.1, '#18225a'], [0, '#2c3f92']]) { g.fillStyle = c; g.strokeStyle = ICE; g.lineWidth = 0.028; shape(g, [[-0.5 + dx, -0.72], [-0.72 + dx, -0.98, -1.12 + dx, -1.2], [-1.0 + dx, -0.88, -0.76 + dx, -0.62]]); g.fill(); g.stroke(); }
    hornV(g, false);
    // 目
    g.fillStyle = '#010108'; shape(g, [[-0.02, -0.46], [0.22, -0.56, 0.48, -0.44], [0.66, -0.3, 0.52, -0.2], [0.3, -0.12, 0.12, -0.2], [0.0, -0.28, -0.02, -0.46]]); g.fill();
    g.save(); g.shadowColor = '#30b8ff'; g.shadowBlur = Math.min(46, s * 0.4); g.fillStyle = '#c8f6ff'; shape(g, [[0.08, -0.4], [0.26, -0.46, 0.54, -0.33], [0.46, -0.21, 0.3, -0.21], [0.14, -0.24, 0.08, -0.4]]); g.fill(); g.fill(); g.restore();
    g.fillStyle = '#2a50ff'; g.beginPath(); g.ellipse(0.33, -0.32, 0.075, 0.082, 0, 0, TAU); g.fill(); g.fillStyle = '#00020a'; g.beginPath(); g.ellipse(0.34, -0.32, 0.02, 0.082, 0.15, 0, TAU); g.fill();
    gr = g.createLinearGradient(-0.3, -0.6, 0.6, -0.3); gr.addColorStop(0, '#24357e'); gr.addColorStop(1, '#d4ecff'); g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 0.028; shape(g, [[-0.34, -0.58], [0.0, -0.66, 0.3, -0.52], [0.54, -0.42, 0.72, -0.24], [0.5, -0.33, 0.3, -0.37], [0.1, -0.41, -0.04, -0.35], [-0.12, -0.46, -0.34, -0.58]]); g.fill(); g.stroke();
    // 目から尾を引く光
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(80,200,255,.75)'; bolt(g, [[0.2, -0.36], [-0.4, -0.5], [-1.1, -0.42], [-2.1, -0.75]], 0.045, 0.05, 40, 9, J); g.fill(); g.restore();
    g.restore();
    maneV(g, t, 2, J);
    g.restore();
  }
  return { head, body, leg, taper, bez, horse, bolt, shape, tooth, FIRE, VOLT };
})();
