/* 囲いの守り神たち。龍と同じく、漆黒の体・金属色の線・月と雲でそろえる。
   どれも原点中心、sが大きさ。t=時間、a=動きの進み(0→1)、r=吼える強さ(0→1) */
const GUARD = (() => {
  const TAU = Math.PI * 2, INK = '#070408', { taper, shape, tooth, bolt } = DRAGON;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k;
  const lin = (g, x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
  const rad = (g, x, y, r, ...c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
  const put = (g, fill, line, w = 0.03) => { if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } };
  // 左右対称に描く
  const both = (g, f) => { for (const d of [1, -1]) { g.save(); g.scale(d, 1); f(d); g.restore(); } };
  const begin = (g, s) => { g.save(); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; };
  const glowEye = (g, d, col, core, blur) => { g.save(); g.shadowColor = col; g.shadowBlur = blur; shape(g, d); g.fillStyle = core; g.fill(); g.fill(); g.restore(); };

  // 毛の束を輪に並べる(熊・獅子・狐)
  function fur(g, n, r0, r1, a0, a1, w, cols, t, sq = 1, curl = 0.3) {
    for (let i = 0; i < n; i++) { const f = i / (n - 1), a = mix(a0, a1, f), m = Math.sin(t * 6 + i * 1.7) * 0.05, l = mix(r0, r1, 1) * (0.86 + 0.2 * Math.abs(Math.sin(i * 2.3))), c = Math.cos(a), s = Math.sin(a) * sq, k = curl * (i % 2 ? 1 : -1) * 0.5 + m; const p = [[c * r0, s * r0], [c * mix(r0, l, 0.4) - s * k, s * mix(r0, l, 0.4) + c * k], [c * mix(r0, l, 0.75) - s * k * 0.6, s * mix(r0, l, 0.75) + c * k * 0.6], [c * l + s * k * 0.5, s * l - c * k * 0.5]]; g.fillStyle = lin(g, ...p[0], ...p[3], cols[0], cols[1]); taper(g, p, w, 0, 9, w * 0.35); g.fill(); if (cols[2]) { g.strokeStyle = cols[2]; g.lineWidth = 0.014; g.stroke(); } }
  }

  /* 熊(正面) */
  function bear(g, s, o) {
    const { t, r = 0, c1 = '#b77bff', c2 = '#4a1f8a', hot = '#e0b8ff' } = o; begin(g, s);
    // 肩と盛り上がる背中
    for (let k = 0; k < 2; k++) fur(g, 26, 0.9, 2.05 - k * 0.32, Math.PI * 0.86, Math.PI * 2.14, 0.17, k ? ['#1a0f2a', '#33204e', c1 + '66'] : ['#0c0714', c2, c1 + '40'], t + k, 0.92, 0.22);
    both(g, () => { g.beginPath(); g.arc(0.82, -0.9, 0.42, 0, TAU); put(g, lin(g, 0.5, -1.2, 1, -0.5, '#3a2456', '#0c0714'), c1, 0.04); g.beginPath(); g.arc(0.8, -0.86, 0.23, 0, TAU); put(g, c2, INK, 0.03); });
    fur(g, 34, 0.7, 1.24, 0.1, Math.PI - 0.1, 0.12, ['#120a1e', '#3a2456', c1 + '70'], t, 1);
    fur(g, 30, 0.7, 1.16, Math.PI + 0.15, TAU - 0.15, 0.12, ['#120a1e', '#4a3070', c1 + '90'], t, 1);
    // 顔
    const face = [[-0.92, -0.2], [-0.9, -0.72, -0.42, -0.94], [0, -1.05, 0.42, -0.94], [0.9, -0.72, 0.92, -0.2], [1.02, 0.2, 0.74, 0.52], [0.5, 0.92, 0, 0.96], [-0.5, 0.92, -0.74, 0.52], [-1.02, 0.2, -0.92, -0.2]];
    shape(g, face); put(g, rad(g, 0, -0.35, 1.35, '#4a3266', '#1d1130', '#08040e'), INK, 0.1); shape(g, face); put(g, null, c1, 0.032);
    g.save(); shape(g, face); g.clip(); // 毛並みの線
    g.strokeStyle = c1 + '55'; g.lineWidth = 0.02; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, q = 0.62 + (i % 3) * 0.1; g.beginPath(); g.moveTo(Math.cos(a) * q, Math.sin(a) * q); g.quadraticCurveTo(Math.cos(a + 0.08) * (q + 0.12), Math.sin(a + 0.08) * (q + 0.12), Math.cos(a) * (q + 0.22), Math.sin(a) * (q + 0.22)); g.stroke(); }
    g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 0, 1.1, 1.1, hot + '88', c2 + '55', '#00000000'); g.fillRect(-1.2, -0.2, 2.4, 1.6); g.restore();
    // 口(吼えると大きく開く)
    const op = r * 0.62;
    if (op > 0.03) { shape(g, [[-0.44, 0.34], [0, 0.22, 0.44, 0.34], [0.56, 0.5 + op * 0.5, 0.34, 0.5 + op], [0, 0.66 + op * 1.1, -0.34, 0.5 + op], [-0.56, 0.5 + op * 0.5, -0.44, 0.34]]); put(g, rad(g, 0, 0.5, 0.75, hot, '#a01838', '#1a0208'), INK, 0.05); g.beginPath(); g.ellipse(0, 0.52 + op * 0.72, 0.24, 0.16 + op * 0.14, 0, 0, TAU); put(g, '#d8506a'); }
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#2a1020'; g.lineWidth = 0.016;
    if (op > 0.03) { both(g, () => { tooth(g, 0.3, 0.33, 0.36, 0.075, -0.03); tooth(g, 0.15, 0.32, 0.13, 0.05); tooth(g, 0.05, 0.31, 0.11, 0.045); tooth(g, 0.27, 0.55 + op, -0.32, 0.07, -0.02); tooth(g, 0.12, 0.6 + op, -0.11, 0.045); }); }
    // 鼻づら
    shape(g, [[-0.52, 0.2], [-0.44, -0.18, 0, -0.2], [0.44, -0.18, 0.52, 0.2], [0.5, 0.46, 0.2, 0.42], [0.06, 0.4, 0, 0.32], [-0.06, 0.4, -0.2, 0.42], [-0.5, 0.46, -0.52, 0.2]]); put(g, lin(g, 0, -0.2, 0, 0.45, o.muz || '#9a7ac0', '#2a1844'), c1, 0.03);
    shape(g, [[-0.24, -0.04], [0, -0.14, 0.24, -0.04], [0.26, 0.12, 0, 0.2], [-0.26, 0.12, -0.24, -0.04]]); put(g, '#050308', '#f0e0ff', 0.024); g.strokeStyle = INK; g.lineWidth = 0.04; g.beginPath(); g.moveTo(0, 0.2); g.lineTo(0, 0.33); g.stroke();
    g.strokeStyle = c1 + 'cc'; g.lineWidth = 0.026; both(g, () => { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0.1 + i * 0.09, -0.2 - i * 0.05); g.quadraticCurveTo(0.24 + i * 0.08, -0.16, 0.3 + i * 0.08, -0.02); g.stroke(); } });
    both(g, () => { shape(g, [[0.16, -0.24], [0.34, -0.5, 0.74, -0.52], [0.7, -0.22, 0.42, -0.16], [0.24, -0.14, 0.16, -0.24]]); put(g, '#030106'); glowEye(g, [[0.24, -0.26], [0.42, -0.42, 0.66, -0.44], [0.6, -0.24, 0.42, -0.22], [0.3, -0.2, 0.24, -0.26]], c1, '#fff3c0', Math.min(44, s * 0.4)); g.beginPath(); g.arc(0.46, -0.32, 0.062, 0, TAU); put(g, '#e02040'); g.beginPath(); g.arc(0.46, -0.32, 0.026, 0, TAU); put(g, '#000');
      shape(g, [[0.08, -0.3], [0.3, -0.62, 0.86, -0.68], [0.8, -0.52, 0.7, -0.48], [0.36, -0.48, 0.18, -0.2]]); put(g, lin(g, 0.1, -0.3, 0.8, -0.7, '#2a1840', c1), INK, 0.028); });
    // 額の三日月
    shape(g, [[-0.3, -0.72], [0, -0.5, 0.3, -0.72], [0, -0.62, -0.3, -0.72]]); put(g, '#fff6d8', INK, 0.02);
    // 前脚と爪
    both(g, d => { const y = 1.12 - r * 0.1, x = 1.18 + r * 0.1; g.save(); g.translate(x, y); fur(g, 9, 0.1, 0.62, -2.7, -0.45, 0.16, ['#120a1e', '#3a2456', c1 + '70'], t); shape(g, [[-0.46, 0.2], [-0.52, -0.36, 0, -0.42], [0.52, -0.36, 0.46, 0.2], [0.2, 0.36, -0.46, 0.2]]); put(g, lin(g, 0, -0.4, 0, 0.3, '#4a3266', '#0c0714'), c1, 0.035); for (let i = 0; i < 5; i++) { const cx = -0.36 + i * 0.18; g.fillStyle = lin(g, cx, 0.1, cx, 0.75, '#ffffff', hot, c1); g.strokeStyle = INK; g.lineWidth = 0.022; taper(g, [[cx, 0.08], [cx * 1.1, 0.34], [cx * 1.15 + 0.02, 0.5], [cx * 1.0 - 0.06, 0.78 + (i === 2 ? 0.08 : 0)]], 0.09, 0, 8); g.fill(); g.stroke(); } g.restore(); });
    g.restore();
  }

  /* 黄金の獅子(正面) */
  function lion(g, s, o) {
    const { t, r = 0 } = o, G = '#ffd84a'; begin(g, s);
    // 渦を巻くたてがみ
    for (const [n, R, q, c] of [[15, 1.52, 0.4, ['#7a3c04', '#c87a10']], [14, 1.2, 0.36, ['#a85c08', '#f0a820']], [12, 0.93, 0.3, ['#d08a14', '#ffe88a']]]) for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (R > 1.4 ? 0.1 : R > 1 ? 0.3 : 0) + Math.sin(t * 3 + i) * 0.03, x = Math.cos(a) * R, y = Math.sin(a) * R * 0.98 - 0.02; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + (i % 2 ? 0.3 : -0.3)); g.scale(i % 2 ? 1 : -1, 1);
      shape(g, [[-q, q * 0.7], [-q * 1.15, -q * 0.9, 0, -q * 1.2], [q * 1.1, -q * 1.2, q * 0.85, -q * 0.1], [q * 0.9, q * 0.8, 0, q * 0.9], [-q * 0.5, q, -q, q * 0.7]]); put(g, lin(g, 0, -q * 1.2, 0, q, c[1], c[0]), INK, 0.045); g.strokeStyle = '#fff3b8'; g.lineWidth = 0.03; g.beginPath(); for (let k = 0; k < 11; k += 0.4) { const w = q * 0.8 * (1 - k / 12); g.lineTo(Math.cos(k + 2.4) * w, Math.sin(k + 2.4) * w - q * 0.12); } g.stroke(); g.restore(); }
    both(g, () => { shape(g, [[0.6, -0.62], [0.72, -1.06, 1.14, -1.06], [1.16, -0.62, 0.82, -0.44]]); put(g, lin(g, 0.6, -1, 1, -0.5, '#ffd84a', '#8a4a08'), INK, 0.04); });
    const face = [[-0.8, -0.34], [-0.72, -0.78, -0.3, -0.84], [0, -0.92, 0.3, -0.84], [0.72, -0.78, 0.8, -0.34], [0.92, 0.1, 0.66, 0.46], [0.4, 0.86, 0, 0.88], [-0.4, 0.86, -0.66, 0.46], [-0.92, 0.1, -0.8, -0.34]];
    shape(g, face); put(g, rad(g, 0, -0.3, 1.25, '#5a3208', '#241004', '#0a0402'), INK, 0.09); shape(g, face); put(g, null, G, 0.035);
    const op = r * 0.6; shape(g, [[-0.5, 0.3], [0, 0.18, 0.5, 0.3], [0.62, 0.5 + op * 0.5, 0.36, 0.48 + op], [0, 0.62 + op * 1.1, -0.36, 0.48 + op], [-0.62, 0.5 + op * 0.5, -0.5, 0.3]]); put(g, rad(g, 0, 0.45, 0.8, '#fff0a0', '#e0480c', '#200402'), INK, 0.05);
    if (op > 0.05) { g.beginPath(); g.ellipse(0, 0.5 + op * 0.7, 0.26, 0.14 + op * 0.14, 0, 0, TAU); put(g, '#e0502a'); }
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#3a1804'; g.lineWidth = 0.016; both(g, () => { tooth(g, 0.34, 0.27, 0.3 + op * 0.2, 0.075, -0.02); for (const x of [0.2, 0.1, 0.02]) tooth(g, x, 0.26, 0.13, 0.05); tooth(g, 0.3, 0.52 + op, -0.26 - op * 0.1, 0.07); tooth(g, 0.14, 0.58 + op, -0.11, 0.05); });
    shape(g, [[-0.4, 0.14], [-0.44, -0.12, 0, -0.16], [0.44, -0.12, 0.4, 0.14], [0.44, 0.36, 0.2, 0.34], [0, 0.36, 0, 0.24], [0, 0.36, -0.2, 0.34], [-0.44, 0.36, -0.4, 0.14]]); put(g, lin(g, 0, -0.16, 0, 0.36, '#ffe07a', '#a8600c'), INK, 0.035);
    shape(g, [[-0.3, -0.06], [0, -0.22, 0.3, -0.06], [0.3, 0.1, 0.1, 0.1], [0, 0.16, -0.1, 0.1], [-0.3, 0.1, -0.3, -0.06]]); put(g, '#2a1004', '#fff3b8', 0.026); both(g, () => { g.beginPath(); g.arc(0.14, 0.02, 0.05, 0, TAU); put(g, '#000'); });
    both(g, () => { shape(g, [[0.1, -0.26], [0.3, -0.52, 0.68, -0.5], [0.66, -0.2, 0.4, -0.14], [0.2, -0.14, 0.1, -0.26]]); put(g, '#050200'); glowEye(g, [[0.17, -0.27], [0.36, -0.44, 0.6, -0.42], [0.56, -0.22, 0.38, -0.2], [0.24, -0.19, 0.17, -0.27]], '#ffb000', '#ffffff', Math.min(44, s * 0.4)); g.beginPath(); g.arc(0.4, -0.31, 0.066, 0, TAU); put(g, '#e02a08'); g.beginPath(); g.arc(0.4, -0.31, 0.028, 0, TAU); put(g, '#000');
      shape(g, [[0.04, -0.34], [0.12, -0.7, 0.5, -0.66], [0.86, -0.78, 0.94, -0.94], [0.94, -0.56, 0.68, -0.48], [0.36, -0.5, 0.14, -0.24]]); put(g, lin(g, 0.1, -0.3, 0.9, -0.9, '#e88a10', '#fff0a0'), INK, 0.03);
      for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#c87a10' : '#8a4a08'; taper(g, [[0.12 + i * 0.16, 0.68 + op * 0.9 - i * 0.08], [0.16 + i * 0.2, 0.9 + op], [0.1 + i * 0.26, 1.06 + op], [0.26 + i * 0.22, 1.26 + op - i * 0.08 + Math.sin(t * 6 + i) * 0.04]], 0.1, 0, 8, 0.03); g.fill(); } });
    shape(g, [[0, -0.98], [0.15, -0.72, 0, -0.5], [-0.15, -0.72, 0, -0.98]]); put(g, rad(g, 0, -0.76, 0.22, '#ffffff', '#ff5a30', '#a01004'), '#fff3b8', 0.03);
    g.restore();
  }

  /* 銀の兜(面頬つき) */
  function kabuto(g, s, o) {
    const { t, a = 1, r = 0 } = o, SV = '#e6f2ff', BL = '#6aa8ff'; begin(g, s);
    both(g, () => { // しころ・吹返し
      for (let i = 4; i >= 0; i--) { const w = 0.96 + i * 0.13, y = -0.06 + i * 0.2; shape(g, [[0.42, y - 0.16], [w * 0.9, y - 0.2, w, y + 0.12], [w * 0.75, y + 0.26, 0.4, y + 0.14]]); put(g, lin(g, 0.4, y - 0.2, w, y + 0.2, '#0d1220', '#3a4a70', '#10162a'), SV, 0.026); g.strokeStyle = '#d83048'; g.lineWidth = 0.03; for (let k = 0; k < 5; k++) { const x = 0.5 + k * 0.105 + i * 0.012; g.beginPath(); g.moveTo(x, y - 0.1); g.lineTo(x + 0.012, y + 0.08); g.stroke(); } }
      shape(g, [[0.66, -0.3], [1.12, -0.62, 1.34, -0.34], [1.3, 0.0, 0.96, 0.02], [0.8, -0.06, 0.66, -0.3]]); put(g, lin(g, 0.7, -0.5, 1.3, 0, '#f4faff', '#7a90b8'), INK, 0.035); g.beginPath(); g.arc(1.06, -0.26, 0.12, 0, TAU); put(g, '#16203a', SV, 0.025); });
    // 面頬: 闇の中に目が光る
    shape(g, [[-0.56, -0.24], [0, -0.36, 0.56, -0.24], [0.6, 0.3, 0.36, 0.66], [0, 0.94, -0.36, 0.66], [-0.6, 0.3, -0.56, -0.24]]); put(g, '#04050a', INK, 0.06);
    both(g, () => { shape(g, [[0, 0.14], [0.16, 0.06, 0.34, 0.12], [0.54, 0.04, 0.58, -0.06], [0.6, 0.34, 0.36, 0.66], [0.18, 0.84, 0, 0.88]]); put(g, lin(g, 0, 0.1, 0.5, 0.8, '#4a5c86', '#131a2e'), SV, 0.028); g.strokeStyle = SV + 'aa'; g.lineWidth = 0.022; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0.16 + i * 0.1, 0.24 + i * 0.02); g.quadraticCurveTo(0.34 + i * 0.05, 0.34, 0.3 + i * 0.05, 0.52); g.stroke(); }
      shape(g, [[0, 0.42], [0.2, 0.38, 0.32, 0.5], [0.16, 0.58, 0, 0.56]]); put(g, '#020205', '#d83048', 0.022); for (const x of [0.06, 0.15, 0.24]) { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 0.012; tooth(g, x, 0.42, 0.09, 0.03); }
      for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#dfeaff' : '#9ab0d8'; taper(g, [[0.04 + i * 0.06, 0.36], [0.2 + i * 0.08, 0.34], [0.32 + i * 0.09, 0.42 + i * 0.02], [0.5 + i * 0.1, 0.62 + i * 0.05 + Math.sin(t * 5 + i) * 0.03]], 0.04, 0, 8, 0.01); g.fill(); }
      glowEye(g, [[0.12, -0.08], [0.28, -0.22, 0.48, -0.2], [0.42, -0.04, 0.28, -0.03], [0.18, -0.02, 0.12, -0.08]], BL, '#e8f8ff', Math.min(50, s * (0.4 + r * 0.4))); });
    if (r > 0.05) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= r; both(g, () => { g.fillStyle = BL + 'aa'; bolt(g, [[0.3, -0.12], [0.8, -0.2], [1.3, -0.12], [2.0, -0.4]], 0.05, 0.05, 1, 7); g.fill(); }); g.restore(); }
    // 鉢: 筋が並ぶ
    shape(g, [[-0.84, -0.24], [-0.92, -1.0, 0, -1.12], [0.92, -1.0, 0.84, -0.24], [0, -0.52, -0.84, -0.24]]); put(g, lin(g, -0.8, -1, 0.8, -0.2, '#8aa0cc', '#1a2238', '#dcecff', '#26304c', '#8aa0cc'), INK, 0.07); g.strokeStyle = SV; g.lineWidth = 0.028; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 0.03, -1.1); g.quadraticCurveTo(i * 0.16, -0.95, i * 0.155, -0.46 + Math.abs(i) * 0.036); g.stroke(); } g.fillStyle = SV; for (let i = -5; i <= 5; i++) for (const q of [0.35, 0.6, 0.82]) { g.beginPath(); g.arc(i * 0.15 * q + i * 0.014, -1.08 + q * 0.62 + Math.abs(i) * 0.02, 0.018, 0, TAU); g.fill(); }
    shape(g, [[-0.98, -0.1], [-0.5, -0.44, 0, -0.44], [0.5, -0.44, 0.98, -0.1], [0.5, -0.26, 0, -0.26], [-0.5, -0.26, -0.98, -0.1]]); put(g, lin(g, 0, -0.44, 0, -0.1, '#f8fcff', '#5a70a0'), INK, 0.035); g.beginPath(); g.arc(0, -1.13, 0.085, 0, TAU); put(g, '#ffd84a', INK, 0.025);
    // 前立て: 三日月と剣
    const q = a; both(g, () => { taper(g, [[0.02, -0.52], [0.9 * q, -0.62], [1.36 * q, -1.2], [1.06 * q, -2.0]], 0.15, 0.0, 22, 0.02); put(g, lin(g, 0, -0.5, 1.1, -2, '#8aa8e0', '#ffffff', '#cfe4ff'), INK, 0.035); g.strokeStyle = '#fff'; g.lineWidth = 0.02; g.beginPath(); for (let i = 1; i < 10; i++) { const [x, y] = DRAGON.bez([[0.02, -0.52], [0.9 * q, -0.62], [1.36 * q, -1.2], [1.06 * q, -2.0]], i / 10); g.lineTo(x + 0.03, y); } g.stroke(); });
    shape(g, [[-0.1, -0.52], [-0.055, -1.62 * q], [0, -1.86 * q], [0.055, -1.62 * q], [0.1, -0.52]]); put(g, lin(g, -0.1, 0, 0.1, 0, '#a8c4f0', '#ffffff', '#7a94c8'), INK, 0.03); g.beginPath(); g.arc(0, -0.52, 0.17, 0, TAU); put(g, rad(g, -0.04, -0.57, 0.18, '#ffffff', '#5aa0ff', '#12256a'), '#ffd84a', 0.04);
    g.save(); g.globalCompositeOperation = 'lighter'; const gl = (t * 0.7) % 1; for (const [x, y, k] of [[1.06, -2.0, 0], [-1.06, -2.0, 0.5], [0, -1.86, 0.25]]) { const z = Math.max(0, Math.sin((gl + k) * TAU)) * 0.34; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const A = i / 8 * TAU, w = i % 2 ? z * 0.12 : z; g.lineTo(x * q + Math.cos(A) * w, y * q + Math.sin(A) * w); } g.fill(); } g.restore();
    g.restore();
  }

  /* 城(矢倉) */
  function castle(g, s, o) {
    const { t, a = 1, r = 0 } = o, GL = '#ffc24a'; begin(g, s);
    // 石垣
    const wall = [[-1.42, 1.3], [-1.12, 0.9, -0.96, 0.34], [0.96, 0.34], [1.12, 0.9, 1.42, 1.3]]; shape(g, wall); put(g, lin(g, 0, 0.3, 0, 1.3, '#3a2e30', '#120c10'), INK, 0.08); g.save(); shape(g, wall); g.clip(); for (let y = 0; y < 6; y++) for (let x = -7; x < 8; x++) { const w = 0.24, h = 0.17, px = x * w + (y % 2) * w * 0.5 + Math.sin(x * 7 + y * 3) * 0.03, py = 0.36 + y * h; shape(g, [[px + 0.015, py + 0.03], [px + w * 0.5, py - 0.01, px + w - 0.02, py + 0.02], [px + w, py + h * 0.5, px + w - 0.03, py + h - 0.02], [px + w * 0.5, py + h + 0.01, px + 0.02, py + h - 0.025], [px - 0.01, py + h * 0.5, px + 0.015, py + 0.03]]); put(g, ['#4c3c3e', '#3a2c30', '#58464a', '#2e2428'][Math.abs(x * 3 + y * 5) % 4], '#a87a3a55', 0.012); } g.fillStyle = lin(g, 0, 0.3, 0, 1.2, '#00000000', '#000000aa'); g.fillRect(-2, 0.3, 4, 1.2); g.restore(); shape(g, wall); put(g, null, GL, 0.026);
    // 反った屋根
    const roof = (y, w, h, top) => { shape(g, [[-w, y + 0.1], [-w * 0.98, y - 0.02, -w * 1.1, y - 0.12], [-w * 0.82, y - 0.04, -top, y - h], [top, y - h], [w * 0.82, y - 0.04, w * 1.1, y - 0.12], [w * 0.98, y - 0.02, w, y + 0.1], [0, y + 0.0, -w, y + 0.1]]); put(g, lin(g, 0, y - h, 0, y + 0.1, '#46506e', '#12141f'), INK, 0.06); g.save(); g.clip(); g.strokeStyle = '#8a9ac455'; g.lineWidth = 0.022; for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(i / 12 * top, y - h); g.quadraticCurveTo(i / 12 * w * 0.8, y - 0.05, i / 12 * w * 1.02, y + 0.1); g.stroke(); } g.restore(); g.strokeStyle = GL; g.lineWidth = 0.035; g.beginPath(); g.moveTo(-w * 1.1, y - 0.12); g.quadraticCurveTo(-w * 0.98, y - 0.02, -w, y + 0.1); g.quadraticCurveTo(0, y, w, y + 0.1); g.quadraticCurveTo(w * 0.98, y - 0.02, w * 1.1, y - 0.12); g.stroke(); };
    const gable = (y, w, h) => { shape(g, [[-w, y], [-w * 0.35, y - h * 0.35, 0, y - h], [w * 0.35, y - h * 0.35, w, y], [w * 0.3, y - h * 0.12, 0, y - h * 0.12], [-w * 0.3, y - h * 0.12, -w, y]]); put(g, lin(g, 0, y - h, 0, y, '#566290', '#1a1d2c'), GL, 0.03); g.beginPath(); g.arc(0, y - h * 0.42, h * 0.13, 0, TAU); put(g, GL, INK, 0.015); };
    const floor = (y, w, h, n) => { g.beginPath(); g.rect(-w, y - h, w * 2, h); put(g, lin(g, -w, 0, w, 0, '#b8a080', '#fff4dc', '#a08868'), INK, 0.04); g.beginPath(); g.rect(-w, y - h * 0.36, w * 2, h * 0.36); put(g, '#1c1418', GL, 0.018); for (let i = 0; i < n; i++) { const x = mix(-w, w, (i + 0.5) / n), ww = w / n * 0.62, f = 0.75 + 0.25 * Math.sin(t * 9 + i * 2 + y * 5); g.beginPath(); g.rect(x - ww, y - h * 0.9, ww * 2, h * 0.5); put(g, rad(g, x, y - h * 0.65, ww * 1.5, '#fffbd0', `rgba(255,${150 + f * 50 | 0},50,1)`, '#a83808'), INK, 0.025); g.strokeStyle = '#3a1808'; g.lineWidth = 0.02; for (const q of [-0.4, 0, 0.4]) { g.beginPath(); g.moveTo(x + q * ww, y - h * 0.9); g.lineTo(x + q * ww, y - h * 0.4); g.stroke(); } } };
    const up = i => (1 - clamp(a * 2.2 - i * 0.28)) * -2.4; // 階が上から順に積み上がる
    for (const [i, [y, w, h, n, rw, rh, top]] of [[0.34, 0.86, 0.3, 5, 1.16, 0.26, 0.72], [-0.16, 0.66, 0.28, 4, 0.94, 0.25, 0.55], [-0.62, 0.48, 0.26, 3, 0.74, 0.24, 0.4], [-1.05, 0.33, 0.25, 2, 0.6, 0.34, 0.24]].entries()) { const e = up(i); if (e < -2.3) continue; g.save(); g.translate(0, e); floor(y, w, h, n); roof(y - h, rw, rh, top); if (i === 0) { both(g, () => { g.save(); g.translate(0.62, 0); gable(y - h + 0.03, 0.3, 0.26); g.restore(); }); } if (i === 1) gable(y - h + 0.04, 0.4, 0.34); if (i === 2) both(g, () => { g.save(); g.translate(0.36, 0); gable(y - h + 0.02, 0.2, 0.19); g.restore(); });
      if (i === 3) { g.beginPath(); g.rect(-0.27, y - h - rh - 0.05, 0.54, 0.08); put(g, '#2a2c3c', GL, 0.022); both(g, () => { // しゃちほこ
        const by = y - h - rh - 0.04, w = Math.sin(t * 4) * 0.02; g.fillStyle = lin(g, 0.2, by, 0.4, by - 0.5, '#e08a10', '#fff6b8'); taper(g, [[0.24, by], [0.42, by - 0.12], [0.36, by - 0.34], [0.2 + w, by - 0.5]], 0.09, 0.02, 12, 0.03); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.02; g.stroke(); shape(g, [[0.2 + w, by - 0.46], [0.06, by - 0.6, 0.04, by - 0.72], [0.18, by - 0.64, 0.22, by - 0.6], [0.28, by - 0.72, 0.4, by - 0.74], [0.34, by - 0.56, 0.22 + w, by - 0.46]]); put(g, '#ffe07a', INK, 0.02); }); }
      g.restore(); }
    // のぼり旗
    both(g, d => { for (let i = 0; i < 2; i++) { const x = 1.22 + i * 0.32, y0 = 1.24, y1 = -0.35 - i * 0.12; g.strokeStyle = '#2a1408'; g.lineWidth = 0.045; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); const w = k => Math.sin(t * 7 + k * 3 + i) * 0.05; g.beginPath(); g.moveTo(x, y1); g.lineTo(x + 0.26, y1 + w(0)); for (let k = 0; k <= 6; k++) g.lineTo(x + 0.26 + w(k / 2), y1 + k * 0.13); g.lineTo(x, y1 + 0.78); g.closePath(); put(g, lin(g, x, 0, x + 0.3, 0, '#e02a12', '#7a0a04'), GL, 0.022); g.beginPath(); g.arc(x + 0.14, y1 + 0.26, 0.075, 0, TAU); put(g, '#fff0c0', INK, 0.014); } });
    g.restore();
  }

  // 羽根を並べた翼。右向きに広がる
  function wing(g, t, open, cols, line, n = 11, len = 2.2) {
    for (const [layer, L, c] of [[0, 1, cols[0]], [1, 0.72, cols[1]], [2, 0.46, cols[2]]]) for (let i = 0; i < n; i++) { const f = i / (n - 1), a = mix(-1.36, 0.62, f) * open + Math.sin(t * 7 - f * 2) * 0.07, l = len * L * (1 - 0.42 * Math.abs(f - 0.28)), x = 0.12 + (1 - f) * 0.34 * open, y = -(1 - f) * 0.3 * open, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx; g.fillStyle = lin(g, x, y, x + dx * l, y + dy * l, c[0], c[1]); const p = [[x, y], [x + dx * l * 0.35 - nx * 0.1, y + dy * l * 0.35 - ny * 0.1], [x + dx * l * 0.75 - nx * 0.08, y + dy * l * 0.75 - ny * 0.08], [x + dx * l + nx * 0.16, y + dy * l + ny * 0.16]]; taper(g, p, 0.1, 0.02, 10, 0.07); g.fill(); g.strokeStyle = layer ? line : INK; g.lineWidth = layer ? 0.018 : 0.03; g.stroke(); }
  }

  /* 鷹(高美濃): 翼を広げて急降下してくる */
  function hawk(g, s, o) {
    const { t, a = 1, r = 0 } = o, L = '#a8ffd0'; begin(g, s); const C = [['#062418', '#1f9a68'], ['#0d4a34', '#4ad89a'], ['#1a7a56', '#d8ffe8']];
    for (let i = -3; i <= 3; i++) { g.fillStyle = lin(g, 0, 0.7, i * 0.2, 1.9, '#0a3a28', '#5ae0a8'); taper(g, [[i * 0.08, 0.7], [i * 0.14, 1.1], [i * 0.2, 1.5], [i * 0.27, 1.95 - Math.abs(i) * 0.07]], 0.1, 0.03, 8, 0.05); g.fill(); g.strokeStyle = L + '88'; g.lineWidth = 0.02; g.stroke(); }
    both(g, () => { g.save(); g.translate(0.2, -0.1); wing(g, t, a, C, L + 'aa', 12, 2.35); g.restore(); });
    shape(g, [[-0.5, -0.2], [-0.56, 0.6, 0, 1.02], [0.56, 0.6, 0.5, -0.2], [0, -0.62, -0.5, -0.2]]); put(g, lin(g, 0, -0.3, 0, 1, '#eafff4', '#2a8a62', '#0a2a1c'), INK, 0.06); g.fillStyle = '#0d3a28'; for (let y = 0; y < 6; y++) for (let x = -2; x <= 2; x++) { const px = x * 0.17 + (y % 2) * 0.085, py = 0 + y * 0.14; if (Math.abs(px) > 0.42 - y * 0.05) continue; shape(g, [[px - 0.05, py], [px, py + 0.12], [px + 0.05, py], [px, py + 0.03]]); g.fill(); }
    // 爪
    both(g, () => { g.save(); g.translate(0.34, 0.86 + r * 0.06); g.rotate(-0.12); g.strokeStyle = INK; g.lineWidth = 0.05; taper(g, [[0, -0.2], [0.03, 0], [0.02, 0.12], [0, 0.24]], 0.12, 0.09, 6); g.stroke(); put(g, '#ffb82a'); for (let i = 0; i < 4; i++) { const b = 0.5 + i * 0.62; taper(g, [[0, 0.24], [Math.cos(b) * 0.2, 0.24 + Math.sin(b) * 0.16], [Math.cos(b) * 0.36, 0.3 + Math.sin(b) * 0.24], [Math.cos(b) * 0.3, 0.44 + Math.sin(b) * 0.34]], 0.07, 0, 9, 0.015); put(g, lin(g, 0, 0.2, 0, 0.8, '#ffb82a', '#1a0e04'), INK, 0.02); } g.restore(); });
    // 頭
    g.save(); g.translate(0, -0.52); shape(g, [[-0.44, 0.08], [-0.5, -0.46, 0, -0.52], [0.5, -0.46, 0.44, 0.08], [0.24, 0.42, 0, 0.44], [-0.24, 0.42, -0.44, 0.08]]); put(g, lin(g, 0, -0.5, 0, 0.45, '#f4fff9', '#3aa87a', '#0a2a1c'), INK, 0.06);
    both(g, () => { shape(g, [[0.06, 0.02], [0.2, -0.16, 0.46, -0.16], [0.42, 0.06, 0.22, 0.1]]); put(g, '#02100a'); g.save(); g.shadowColor = '#ffd020'; g.shadowBlur = Math.min(36, s * 0.35); g.beginPath(); g.arc(0.25, -0.02, 0.085, 0, TAU); g.fillStyle = '#ffd020'; g.fill(); g.fill(); g.restore(); g.beginPath(); g.arc(0.25, -0.02, 0.04, 0, TAU); put(g, '#000'); shape(g, [[0.02, -0.02], [0.16, -0.24, 0.56, -0.3], [0.44, -0.12, 0.3, -0.12], [0.14, -0.08, 0.02, -0.02]]); put(g, lin(g, 0, 0, 0.5, -0.3, '#0a3a28', '#eafff4'), INK, 0.024); });
    if (r > 0.05) { shape(g, [[-0.09, 0.2], [0, 0.5 + r * 0.24], [0.09, 0.2]]); put(g, '#a81830', INK, 0.02); } shape(g, [[-0.13, 0.02], [0, -0.1, 0.13, 0.02], [0.13, 0.22, 0.04, 0.32], [0.01, 0.44, 0, 0.5], [-0.01, 0.44, -0.04, 0.32], [-0.13, 0.22, -0.13, 0.02]]); put(g, lin(g, 0, -0.05, 0, 0.5, '#ffe07a', '#f09a10', '#1a0e04'), INK, 0.03); g.restore(); g.restore();
  }

  /* 鳳凰(美濃囲い): 尾羽が扇のように広がる */
  function phoenix(g, s, o) {
    const { t, a = 1, r = 0 } = o, GL = '#ffe28a'; begin(g, s);
    const n = 13; for (let i = 0; i < n; i++) { const f = i / (n - 1), b = mix(-Math.PI * 0.98, -Math.PI * 0.02, f), w = Math.sin(t * 3 + i * 0.7) * 0.05, l = (2.05 + 0.18 * Math.sin(i * 1.9)) * a, c = Math.cos(b + w), q = Math.sin(b + w), k = (f - 0.5) * 0.5; const p = [[0, 0.5], [c * l * 0.35 - q * k, 0.5 + q * l * 0.35 + c * k], [c * l * 0.7 - q * k, 0.5 + q * l * 0.7 + c * k], [c * l, 0.5 + q * l]]; g.fillStyle = lin(g, 0, 0.5, ...p[3], '#0a4a5a', i % 2 ? '#2ad8c8' : '#e83a78'); taper(g, p, 0.08, 0.1, 14, 0.07); g.fill(); g.strokeStyle = GL + '99'; g.lineWidth = 0.02; g.stroke();
      const [x, y] = p[3]; g.save(); g.translate(x, y); g.rotate(b + w + Math.PI / 2); shape(g, [[0, 0.3], [-0.3, 0.05, -0.17, -0.2], [0, -0.42, 0.17, -0.2], [0.3, 0.05, 0, 0.3]]); put(g, lin(g, 0, 0.3, 0, -0.4, '#e83a78', '#ffb86a'), INK, 0.03); g.beginPath(); g.ellipse(0, -0.07, 0.13, 0.17, 0, 0, TAU); put(g, '#0f8a8a', GL, 0.028); g.beginPath(); g.arc(0, -0.05, 0.065, 0, TAU); put(g, '#10104a', '#fff', 0.014); g.restore(); }
    const C = [['#0a3a4a', '#1fc0b8'], ['#a81850', '#ff8a7a'], ['#e85a30', '#fff0a8']]; both(g, () => { g.save(); g.translate(0.16, 0.28); g.rotate(0.12); wing(g, t, a * 0.86, C, GL + 'aa', 10, 1.65); g.restore(); });
    shape(g, [[-0.32, 0.16], [-0.42, 0.72, 0, 1.12], [0.42, 0.72, 0.32, 0.16], [0, -0.1, -0.32, 0.16]]); put(g, lin(g, 0, 0, 0, 1.1, '#e83a50', '#c02458', '#4a0a3a'), INK, 0.055); g.strokeStyle = GL + 'bb'; g.lineWidth = 0.02; for (let y = 0; y < 6; y++) for (let x = -1; x <= 1; x++) { const px = x * 0.16 + (y % 2) * 0.08 - 0.03, py = 0.2 + y * 0.13; g.beginPath(); g.arc(px, py, 0.07, 0.1, Math.PI - 0.1); g.stroke(); }
    // 首と頭
    g.strokeStyle = INK; g.lineWidth = 0.06; const nk = [[0, 0.34], [-0.36, -0.1], [0.3, -0.42], [0.02, -0.98]]; taper(g, nk, 0.2, 0.085, 18); g.stroke(); put(g, lin(g, 0, 0.4, 0, -0.95, '#e83a50', '#ff8a3a', '#ffe08a')); for (let i = 0; i < 7; i++) { const [x, y] = DRAGON.bez(nk, 0.08 + i * 0.12), w = 0.19 - i * 0.016; g.fillStyle = i % 2 ? '#ffcf5a' : '#e83a78'; for (const d of [-1, 0, 1]) { shape(g, [[x + d * w * 0.55 - w * 0.36, y], [x + d * w * 0.55, y + 0.17, x + d * w * 0.55 + w * 0.36, y], [x + d * w * 0.55, y - 0.03, x + d * w * 0.55 - w * 0.36, y]]); g.fill(); } } g.save(); g.translate(0.03, -1.05); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#ffcf5a' : '#e83a78'; const w = Math.sin(t * 5 + i) * 0.04; taper(g, [[-0.04, -0.1], [-0.16 - i * 0.05, -0.3], [-0.1 - i * 0.12, -0.52], [-0.34 - i * 0.12 + w, -0.72 + i * 0.13]], 0.035, 0.01, 9, 0.02); g.fill(); g.beginPath(); g.arc(-0.34 - i * 0.12 + w, -0.72 + i * 0.13, 0.05, 0, TAU); put(g, '#2ad8c8', GL, 0.018); }
    shape(g, [[-0.2, 0.04], [-0.22, -0.2, 0.02, -0.22], [0.2, -0.2, 0.26, -0.04], [0.16, 0.14, -0.04, 0.16], [-0.18, 0.14, -0.2, 0.04]]); put(g, lin(g, 0, -0.2, 0, 0.16, '#fff0a8', '#ff9a30'), INK, 0.035); shape(g, [[0.2, -0.13], [0.44, -0.12, 0.54, 0.1 + r * 0.02], [0.36, 0.0, 0.22, 0.03]]); put(g, '#ffd84a', INK, 0.022); if (r > 0.05) { shape(g, [[0.18, 0.05], [0.34, 0.1 + r * 0.06, 0.4, 0.16 + r * 0.12], [0.24, 0.16, 0.14, 0.1]]); put(g, '#e08a10', INK, 0.02); } glowEye(g, [[-0.02, -0.05], [0.07, -0.13, 0.17, -0.07], [0.08, -0.02, -0.02, -0.05]], '#ff2a50', '#d01030', 14); g.fillStyle = '#e02040'; taper(g, [[0.12, 0.1], [0.16, 0.2], [0.12, 0.28], [0.18, 0.36]], 0.04, 0.02, 6); g.fill(); g.restore();
    g.restore();
  }

  /* 九尾の狐(左美濃) */
  function fox(g, s, o) {
    const { t, a = 1, r = 0 } = o, L = '#cfe0ff'; begin(g, s);
    for (let i = 0; i < 9; i++) { const f = i / 8, b = mix(-Math.PI * 1.04, 0.04 * Math.PI, f), w = Math.sin(t * 2.6 + i * 0.8) * 0.1, l = (2.1 - 0.2 * Math.abs(f - 0.5)) * a, c = Math.cos(b + w), q = Math.sin(b + w), k = (f - 0.5) * 1.1; const p = [[0, 0.4], [c * l * 0.4 - q * k, 0.4 + q * l * 0.4 + c * k], [c * l * 0.75 + q * k * 0.5, 0.4 + q * l * 0.75 - c * k * 0.5], [c * l - q * k * 0.35, 0.4 + q * l + c * k * 0.35]]; g.strokeStyle = INK; g.lineWidth = 0.07; taper(g, p, 0.06, 0, 18, 0.27); g.stroke(); g.fillStyle = lin(g, 0, 0.4, ...p[3], '#141a4a', '#4a5ad0', '#dfe8ff', '#ffffff'); g.fill(); g.strokeStyle = L + '99'; g.lineWidth = 0.022; g.stroke(); const [x, y] = p[3]; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, x, y, 0.36, '#ffffffcc', '#5a8affaa', '#00000000'); g.beginPath(); g.arc(x, y, 0.36, 0, TAU); g.fill(); g.restore(); }
    both(g, () => { shape(g, [[0.3, -0.5], [0.5, -1.2, 0.96, -1.52], [1.02, -0.9, 0.78, -0.26]]); put(g, lin(g, 0.3, -1.4, 0.9, -0.3, '#ffffff', '#3a4ab8', '#10143c'), INK, 0.06); shape(g, [[0.44, -0.56], [0.6, -1.06, 0.88, -1.28], [0.9, -0.86, 0.72, -0.42]]); put(g, '#2a0a3a', '#ff8ad0', 0.02); });
    both(g, () => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#b8c8ff'; taper(g, [[0.62, -0.06 + i * 0.13], [0.9, 0.04 + i * 0.13], [1.0, 0.16 + i * 0.13], [1.26 - i * 0.12, 0.3 + i * 0.16 + Math.sin(t * 6 + i) * 0.03]], 0.12, 0, 8, 0.03); g.fill(); g.strokeStyle = '#3a4ab8'; g.lineWidth = 0.016; g.stroke(); } });
    const face = [[-0.8, -0.34], [-0.5, -0.72, 0, -0.7], [0.5, -0.72, 0.8, -0.34], [0.78, 0.1, 0.42, 0.36], [0.22, 0.6, 0.12, 0.84], [0, 0.94, -0.12, 0.84], [-0.22, 0.6, -0.42, 0.36], [-0.78, 0.1, -0.8, -0.34]]; shape(g, face); put(g, lin(g, 0, -0.7, 0, 0.9, '#ffffff', '#c4d2ff', '#5a68c0'), INK, 0.08); shape(g, face); put(g, null, L, 0.028);
    if (r > 0.05) { shape(g, [[-0.2, 0.62], [0, 0.7, 0.2, 0.62], [0.12, 0.96 + r * 0.24, 0, 1.0 + r * 0.26], [-0.12, 0.96 + r * 0.24, -0.2, 0.62]]); put(g, rad(g, 0, 0.8, 0.4, '#bfe0ff', '#5a1a9a', '#14041e'), INK, 0.03); g.fillStyle = '#fff'; g.strokeStyle = '#1a1040'; g.lineWidth = 0.012; both(g, () => { tooth(g, 0.12, 0.66, 0.2, 0.034); tooth(g, 0.08, 0.98 + r * 0.2, -0.13, 0.028); }); }
    shape(g, [[-0.1, 0.62], [0, 0.56, 0.1, 0.62], [0.06, 0.74, 0, 0.76], [-0.06, 0.74, -0.1, 0.62]]); put(g, '#0a0616', '#fff', 0.016);
    both(g, () => { g.fillStyle = '#e0204a'; taper(g, [[0.16, 0.0], [0.4, -0.02], [0.6, -0.18], [0.8, -0.44]], 0.05, 0, 9, 0.02); g.fill(); shape(g, [[0.1, 0.04], [0.28, -0.26, 0.66, -0.34], [0.54, -0.02, 0.32, 0.06], [0.18, 0.1, 0.1, 0.04]]); put(g, '#0a0418'); glowEye(g, [[0.17, 0.02], [0.32, -0.18, 0.56, -0.25], [0.46, -0.03, 0.3, 0.02], [0.22, 0.05, 0.17, 0.02]], '#5aa0ff', '#c8f0ff', Math.min(40, s * 0.38)); g.beginPath(); g.ellipse(0.35, -0.08, 0.028, 0.085, 0.3, 0, TAU); put(g, '#0a0a40'); g.fillStyle = '#e0204a'; for (let i = 0; i < 2; i++) { taper(g, [[0.36, 0.28 + i * 0.1], [0.5, 0.24 + i * 0.1], [0.6, 0.18 + i * 0.1], [0.72, 0.06 + i * 0.12]], 0.028, 0, 7); g.fill(); } });
    shape(g, [[0, -0.6], [0.12, -0.38, 0, -0.2], [-0.12, -0.38, 0, -0.6]]); put(g, '#e0204a', '#fff', 0.018); both(g, () => { shape(g, [[0.09, -0.52], [0.24, -0.42, 0.2, -0.24], [0.12, -0.34, 0.09, -0.52]]); put(g, '#e0204a'); });
    // 狐火
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const b = t * 1.3 + i * TAU / 5, x = Math.cos(b) * 1.75, y = Math.sin(b) * 0.5 + 0.9; for (let k = 0; k < 4; k++) { g.fillStyle = rad(g, x, y - k * 0.12, 0.2 - k * 0.035, '#ffffff', '#4a8aff', '#00000000'); g.beginPath(); g.arc(x + Math.sin(t * 9 + k + i) * 0.03, y - k * 0.12, 0.2 - k * 0.035, 0, TAU); g.fill(); } } g.restore(); g.restore();
  }

  /* 雁(1羽、右向き) */
  function goose(g, s, flap, line) {
    begin(g, s); const f = Math.sin(flap), W = (d, c, w) => { for (let i = 0; i < 7; i++) { const q = i / 6, l = (1.5 - q * 0.75), a = (-1.75 - q * 0.5) * (0.55 + 0.45 * f) * d + (d > 0 ? -0.1 : 0.2); g.fillStyle = lin(g, 0, 0, Math.cos(a) * l, Math.sin(a) * l, c[0], c[1]); taper(g, [[0.1 - q * 0.45, 0], [0.1 - q * 0.5 + Math.cos(a) * l * 0.4, Math.sin(a) * l * 0.4], [-q * 0.5 + Math.cos(a) * l * 0.75 - 0.1, Math.sin(a) * l * 0.75], [-q * 0.55 + Math.cos(a) * l - 0.25, Math.sin(a) * l]], 0.1, 0.01, 8, w); g.fill(); g.strokeStyle = line; g.lineWidth = 0.025; g.stroke(); } };
    W(1, ['#1a0c04', '#7a4a1c'], 0.05); shape(g, [[-1.0, -0.06], [-0.5, -0.24, 0.1, -0.2], [0.6, -0.22, 0.95, -0.36], [1.12, -0.46, 1.26, -0.34], [1.5, -0.26], [1.24, -0.2], [0.9, -0.14, 0.5, 0.1], [-0.1, 0.32, -0.6, 0.1], [-1.2, 0.14]]); put(g, lin(g, 0, -0.3, 0, 0.3, '#5a3a1c', '#1a0c04'), line, 0.035); shape(g, [[1.22, -0.36], [1.52, -0.27], [1.22, -0.22]]); put(g, '#ff9a20', INK, 0.015); g.beginPath(); g.arc(1.1, -0.34, 0.035, 0, TAU); put(g, '#ffe08a'); W(1, ['#3a200c', '#ffcf7a'], 0.06); g.restore();
  }

  /* 大波と軍船(舟囲い) */
  function ship(g, s, o) {
    const { t } = o, GL = '#ffd84a'; begin(g, s); g.rotate(Math.sin(t * 2.2) * 0.06);
    g.strokeStyle = '#2a1408'; g.lineWidth = 0.09; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -1.62); g.stroke(); const b = Math.sin(t * 2) * 0.05; shape(g, [[-0.62, -1.5], [0, -1.58, 0.62, -1.5], [0.86 + b, -1.0, 0.7, -0.42], [0, -0.3, -0.7, -0.42], [-0.44 + b, -1.0, -0.62, -1.5]]); put(g, lin(g, -0.7, 0, 0.8, 0, '#c8b898', '#fffaf0', '#d8c8a8'), INK, 0.05); g.strokeStyle = '#8a705055'; g.lineWidth = 0.02; for (const x of [-0.36, -0.12, 0.14, 0.4]) { g.beginPath(); g.moveTo(x, -1.52); g.quadraticCurveTo(x + 0.12 + b, -1, x + 0.02, -0.38); g.stroke(); } g.beginPath(); g.arc(0.06, -0.96, 0.27, 0, TAU); put(g, '#1b62d8', '#0a2a6a', 0.03); g.save(); g.beginPath(); g.arc(0.06, -0.96, 0.2, 0, TAU); g.clip(); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0.06, -0.72 + i * 0.02, 0.24 - i * 0.075, 0.24 - i * 0.075, 0, 0, TAU); g.fillStyle = i % 2 ? '#1b62d8' : '#fff'; g.fill(); } g.restore(); g.strokeStyle = '#2a1408'; g.lineWidth = 0.07; g.beginPath(); g.moveTo(-0.72, -1.5); g.lineTo(0.72, -1.5); g.stroke();
    both(g, d => { for (let i = 0; i < 3; i++) { const x = 0.52 + i * 0.22; g.strokeStyle = '#2a1408'; g.lineWidth = 0.03; g.beginPath(); g.moveTo(x, -0.1); g.lineTo(x, -0.78); g.stroke(); g.beginPath(); g.moveTo(x, -0.78); for (let k = 0; k <= 4; k++) g.lineTo(x + 0.16, -0.78 + k * 0.1 + Math.sin(t * 9 + k + i) * 0.02); g.lineTo(x, -0.38); g.closePath(); put(g, i % 2 ? '#e8f0ff' : '#1b62d8', GL, 0.014); } });
    g.beginPath(); g.rect(-0.86, -0.3, 1.72, 0.32); put(g, lin(g, 0, -0.3, 0, 0, '#4a2410', '#1c0c04'), GL, 0.03); for (let i = 0; i < 7; i++) { g.beginPath(); g.rect(-0.76 + i * 0.23, -0.22, 0.13, 0.14); put(g, `rgba(255,${190 + Math.sin(t * 8 + i) * 40 | 0},80,1)`, INK, 0.02); }
    shape(g, [[-1.32, -0.22], [-1.16, 0.02, -1.02, 0.02], [1.02, 0.02], [1.3, -0.02, 1.62, -0.42], [1.5, 0.3, 0.92, 0.56], [0, 0.66, -0.9, 0.52], [-1.24, 0.28, -1.32, -0.22]]); put(g, lin(g, 0, -0.2, 0, 0.6, '#7a3c18', '#2a1006'), INK, 0.06); shape(g, [[-1.32, -0.22], [-1.16, 0.02, -1.02, 0.02], [1.02, 0.02], [1.3, -0.02, 1.62, -0.42]].concat([[1.54, -0.2], [1.26, 0.12, 1.02, 0.12], [-1.02, 0.12], [-1.2, 0.1, -1.3, -0.12]])); put(g, GL, INK, 0.02); g.restore();
  }
  // 指のように砕ける波がしら
  function wave(g, x, y, w, h, c, lean = 1, t = 0) {
    g.save(); g.translate(x, y); g.scale(lean, 1); g.lineJoin = 'round';
    const top = [[-w, h * 0.6], [-w * 0.72, -h * 0.35, -w * 0.12, -h * 0.82], [w * 0.28, -h * 1.12, w * 0.66, -h * 0.7], [w * 0.3, -h * 0.72, w * 0.22, -h * 0.36], [w * 0.2, h * 0.1, w * 0.9, h * 0.3], [w * 1.1, h * 0.6]]; shape(g, top); g.fillStyle = lin(g, 0, -h, 0, h * 0.6, c[0], c[1], c[2]); g.fill(); g.strokeStyle = '#f0fbff'; g.lineWidth = Math.max(1.5, w * 0.022); g.stroke(); g.save(); g.clip(); g.strokeStyle = '#dff4ff66'; g.lineWidth = Math.max(1, w * 0.02); for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-w + i * w * 0.18, h * 0.6); g.quadraticCurveTo(-w * 0.7 + i * w * 0.17, -h * 0.3 + i * h * 0.06, -w * 0.08 + i * w * 0.07, -h * 0.8 + i * h * 0.1); g.stroke(); } g.restore();
    for (let i = 0; i < 9; i++) { const f = i / 8, px = mix(-w * 0.2, w * 0.68, f), py = -h * (0.84 + 0.17 * Math.sin(f * Math.PI)) + f * h * 0.12, l = w * (0.16 + 0.07 * Math.sin(i * 2.2 + t * 5)); g.fillStyle = '#f4fcff'; g.beginPath(); g.arc(px, py, w * 0.065, 0, TAU); g.fill(); taper(g, [[px, py], [px + l * 0.5, py - l * 0.3], [px + l, py + l * 0.1], [px + l * 0.95, py + l * 0.75]], w * 0.05, 0, 7); g.fill(); g.beginPath(); g.arc(px + l * 1.3 + Math.sin(t * 4 + i) * 4, py + l * 0.2, w * 0.018, 0, TAU); g.fill(); } g.restore();
  }
  return { bear, lion, kabuto, castle, hawk, phoenix, fox, goose, ship, wave };
})();
