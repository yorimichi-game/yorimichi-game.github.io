/* 演出: 粒・斬撃・稲妻・必殺技カットイン */
const FX = (() => {
  const BRUSH = '"Ougi Brush", "Yuji Syuku", serif';
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
  const easeIn = k => Math.pow(clamp(k), 3);
  const back = k => { k = clamp(k) - 1; return 1 + k * k * (2.7 * k + 1.7); };
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  let now = 0, list = [], parts = [], shakeAmp = 0, W = 800, H = 600, U = 50;
  let cut = null;
  const glowCache = new Map();

  function glow(color) {
    let c = glowCache.get(color);
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      glowCache.set(color, c);
    }
    return c;
  }
  const dot = (ctx, x, y, r, color, a = 1) => {
    if (r <= 0 || a <= 0) return;
    ctx.globalAlpha = a; ctx.drawImage(glow(color), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1;
  };

  const add = (dur, draw, layer = 'over', delay = 0) => { list.push({ t0: now + delay, dur, draw, layer }); };
  const shake = a => { if (!reduced) shakeAmp = Math.max(shakeAmp, a); };

  function burst(x, y, o = {}) {
    const n = o.n || 20;
    for (let i = 0; i < n; i++) {
      const a = o.angle != null ? o.angle + rand(-o.spread, o.spread) : rand(0, TAU);
      const v = rand(o.v0 ?? 1, o.v1 ?? 6) * U;
      parts.push({ x: x + rand(-1, 1) * (o.area || 0), y: y + rand(-1, 1) * (o.area || 0),
        vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: (o.g ?? 3) * U, drag: o.drag ?? 2.2,
        life: rand(o.l0 ?? 0.3, o.l1 ?? 0.9), age: 0, r: rand(o.r0 ?? 0.05, o.r1 ?? 0.14) * U,
        color: Array.isArray(o.color) ? o.color[(Math.random() * o.color.length) | 0] : o.color || '#ffd070',
        kind: o.kind || 'glow', rot: rand(0, TAU), spin: rand(-6, 6) });
    }
    if (parts.length > 900) parts.splice(0, parts.length - 900);
  }

  function ring(x, y, r, color, dur = 0.5, width = 0.16, delay = 0) {
    add(dur, (ctx, k) => {
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = color; ctx.globalAlpha = 1 - k; ctx.lineWidth = U * width * (1 - k) + 1;
      ctx.beginPath(); ctx.arc(x, y, r * easeOut(k), 0, TAU); ctx.stroke();
    }, 'over', delay);
  }

  function flash(color, alpha = 0.6, dur = 0.3, delay = 0) {
    add(dur, (ctx, k) => {
      ctx.fillStyle = color; ctx.globalAlpha = alpha * (reduced ? 0.25 : 1) * (1 - k);
      ctx.fillRect(-50, -50, W + 100, H + 100);
    }, 'top', delay);
  }

  // 墨の飛び散り
  function ink(x, y, r, color = '#000', dur = 0.9) {
    const blobs = [];
    for (let i = 0; i < 16; i++) { const a = rand(0, TAU), d = rand(0.55, 1.35); blobs.push([Math.cos(a) * d, Math.sin(a) * d, rand(0.04, 0.17), a]); }
    add(dur, (ctx, k) => {
      const s = easeOut(k * 3.5);
      ctx.fillStyle = ctx.strokeStyle = color; ctx.globalAlpha = 0.5 * (1 - easeIn(k));
      for (const [dx, dy, br, a] of blobs) {
        ctx.beginPath(); ctx.arc(x + dx * r * s, y + dy * r * s, br * r, 0, TAU); ctx.fill();
        ctx.lineWidth = br * r * 0.7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.5 * s, y + Math.sin(a) * r * 0.5 * s); ctx.lineTo(x + dx * r * s, y + dy * r * s); ctx.stroke();
      }
    }, 'under');
  }

  function slashLine(ctx, x1, y1, x2, y2, w, color) {
    const nx = -(y2 - y1), ny = x2 - x1, l = Math.hypot(nx, ny) || 1;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx + nx / l * w, my + ny / l * w, x2, y2);
    ctx.quadraticCurveTo(mx - nx / l * w * 0.25, my - ny / l * w * 0.25, x1, y1);
    ctx.fill();
  }
  function slash(x, y, angle, len, color = '#9fe8ff', delay = 0, width = 0.28) {
    const dx = Math.cos(angle) * len / 2, dy = Math.sin(angle) * len / 2;
    add(0.42, (ctx, k) => {
      const head = easeOut(k * 3), tail = easeOut(k * 1.6 - 0.5);
      const x1 = x - dx + 2 * dx * tail, y1 = y - dy + 2 * dy * tail;
      const x2 = x - dx + 2 * dx * head, y2 = y - dy + 2 * dy * head;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1 - easeIn(k);
      slashLine(ctx, x1, y1, x2, y2, U * width, color);
      slashLine(ctx, x1, y1, x2, y2, U * width * 0.35, '#fff');
    }, 'over', delay);
  }

  function boltPath(x1, y1, x2, y2, jag) {
    let pts = [[x1, y1], [x2, y2]];
    let off = jag;
    for (let it = 0; it < 4; it++) {
      const n = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
        const l = Math.hypot(bx - ax, by - ay) || 1, d = rand(-off, off);
        n.push([(ax + bx) / 2 - (by - ay) / l * d, (ay + by) / 2 + (bx - ax) / l * d], pts[i]);
      }
      pts = n; off *= 0.55;
    }
    return pts;
  }
  function stroke(ctx, pts, w, color) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  }
  function lightning(x1, y1, x2, y2, color = '#ff5a4a', dur = 0.6) {
    let pts = boltPath(x1, y1, x2, y2, U * 1.1), last = 0;
    add(dur, (ctx, k, t) => {
      if (t - last > 0.06) { pts = boltPath(x1, y1, x2, y2, U * 1.1 * (1 - k * 0.6)); last = t; }
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - easeIn(k);
      const a = ctx.globalAlpha; ctx.globalAlpha = a * 0.4; stroke(ctx, pts, U * 0.42, color); ctx.globalAlpha = a; stroke(ctx, pts, U * 0.15, color); stroke(ctx, pts, U * 0.055, '#fff');
    });
  }

  function pillar(x, y, color, dur = 0.8, w = 1, delay = 0) {
    add(dur, (ctx, k) => {
      const wd = U * w * 0.62 * (k < 0.2 ? easeOut(k * 5) : 1 - easeIn((k - 0.2) / 0.8));
      if (wd <= 0) return;
      const g = ctx.createLinearGradient(x - wd / 2, 0, x + wd / 2, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, color); g.addColorStop(0.5, '#fff'); g.addColorStop(0.7, color); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.globalAlpha = 0.55;
      ctx.fillRect(x - wd / 2, -20, wd, y + 20);
      dot(ctx, x, y, U * w * 1.4 * (1 - k), color);
    }, 'over', delay);
  }

  // 筆文字をはんこのように打つ
  function stamp(text, x, y, size, color, edge = '#1a0b06', dur = 1.1, delay = 0) {
    add(dur, (ctx, k) => {
      const a = clamp(k * 6), s = 1 + (1 - back(clamp(k * 3.2))) * 1.6;
      ctx.translate(x, y); ctx.scale(Math.max(0.2, s), Math.max(0.2, s)); ctx.rotate(-0.05);
      ctx.globalAlpha = a * (1 - easeIn((k - 0.65) / 0.35));
      ctx.font = `${size}px ${BRUSH}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = edge; ctx.strokeText(text, 0, 0);
      ctx.fillStyle = color; ctx.fillText(text, 0, 0);
    }, 'top', delay);
  }

  // 取られた駒が真っ二つになる
  function halves(sprite, x, y, size, angle, flipped) {
    for (const dir of [-1, 1]) {
      add(0.75, (ctx, k) => {
        const nx = -Math.sin(angle) * dir, ny = Math.cos(angle) * dir;
        ctx.translate(x + nx * U * 1.3 * easeOut(k), y + ny * U * 1.3 * easeOut(k) + U * 1.5 * k * k);
        ctx.rotate(dir * k * 1.3);
        ctx.globalAlpha = 1 - easeIn(k);
        ctx.save(); ctx.rotate(angle); ctx.beginPath(); ctx.rect(-size, dir > 0 ? 0 : -size, size * 2, size); ctx.clip(); ctx.rotate(-angle);
        if (flipped) ctx.rotate(Math.PI);
        ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
        ctx.restore();
      });
    }
  }

  function shatter(rect, color) {
    const pieces = [];
    for (let i = 0; i < 34; i++) {
      const x = rect.x + rand(0, rect.w), y = rect.y + rand(0, rect.h);
      pieces.push({ x, y, vx: (x - rect.x - rect.w / 2) * rand(0.8, 2.4), vy: (y - rect.y - rect.h / 2) * rand(0.8, 2.4) - U * 2, r: rand(0.12, 0.38) * U, a: rand(0, TAU), s: rand(-8, 8) });
    }
    add(1.1, (ctx, k, t) => {
      ctx.fillStyle = color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
      for (const p of pieces) {
        ctx.save(); ctx.translate(p.x + p.vx * t, p.y + p.vy * t + U * 5 * t * t); ctx.rotate(p.a + p.s * t);
        ctx.globalAlpha = 0.65 * (1 - k);
        ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.lineTo(p.r * 0.8, p.r * 0.6); ctx.lineTo(-p.r * 0.6, p.r * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    });
  }

  /* ---------- 背景の見せ場(モチーフ) k:0→1 ---------- */
  const poly = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };

  function rays(ctx, cx, cy, color, t, a, n = 26) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.25); ctx.fillStyle = color; ctx.globalAlpha = a;
    const R = Math.hypot(W, H);
    for (let i = 0; i < n; i++) { ctx.rotate(TAU / n); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R, -R * 0.035); ctx.lineTo(R, R * 0.035); ctx.fill(); }
    ctx.restore();
  }

  // 和風の雲
  function cloud(ctx, x, y, r, line) {
    ctx.fillStyle = '#160609'; ctx.strokeStyle = line; ctx.lineWidth = Math.max(1.2, r * 0.045);
    ctx.beginPath(); ctx.moveTo(x - r * 2.6, y + r * 0.5); ctx.quadraticCurveTo(x - r * 1.9, y + r * 0.45, x - r * 1.5, y + r * 0.1); ctx.arc(x - r * 0.95, y - r * 0.05, r * 0.55, Math.PI * 0.95, Math.PI * 1.75); ctx.arc(x, y - r * 0.38, r * 0.78, Math.PI * 1.12, Math.PI * 1.88); ctx.arc(x + r * 1.0, y - r * 0.02, r * 0.55, Math.PI * 1.3, Math.PI * 2.1); ctx.quadraticCurveTo(x + r * 1.9, y + r * 0.45, x + r * 2.7, y + r * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const [dx, dy, q] of [[-0.9, 0, 0.3], [0, -0.3, 0.45], [0.95, 0.02, 0.3]]) { ctx.beginPath(); for (let a = 0; a < 9; a += 0.4) { const w = r * q * (1 - a / 10); ctx.lineTo(x + dx * r + Math.cos(a + 3) * w, y + dy * r + Math.sin(a + 3) * w); } ctx.stroke(); }
  }
  // 赤い月を背に、龍がとぐろを解いて吼える
  function dragon(ctx, k, c1, c2, t) {
    const S = Math.min(W, H * 0.66), cx = W / 2, cy = H * 0.33, a0 = ctx.globalAlpha;
    let g = ctx.createRadialGradient(cx, cy, S * 0.1, cx, cy, Math.max(W, H) * 0.75);
    g.addColorStop(0, '#e0401080'); g.addColorStop(0.45, '#7a100470'); g.addColorStop(1, '#0a020600'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const mr = S * 0.47 * back(clamp(k * 3)), mx = cx + S * 0.06, my = cy - S * 0.03;
    if (mr > 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; dot(ctx, mx, my, mr * 1.9, '#ff4a10', a0 * 0.6); ctx.restore(); g = ctx.createRadialGradient(mx - mr * 0.25, my - mr * 0.3, mr * 0.1, mx, my, mr); g.addColorStop(0, '#ffdc8a'); g.addColorStop(0.45, '#f4601a'); g.addColorStop(1, '#9a1404'); ctx.globalAlpha = a0; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill(); }
    cloud(ctx, cx - W * 0.42 + t * 14, cy - S * 0.44, S * 0.1, '#c8862e'); cloud(ctx, cx + W * 0.4 - t * 18, cy - S * 0.28, S * 0.13, '#c8862e');
    // 胴: 外から巻きながら入り、首は右を向いて止まる
    const px = cx - S * 0.13, py = cy + S * 0.16, at = u => { const a = -Math.PI / 2 - (1 - u) * TAU * 1.12, r = S * (0.27 + 0.36 * (1 - u)) + Math.sin(u * 21 - t * 5) * S * 0.018; return [px + Math.cos(a) * r * (W > H ? 1.5 : 1.05), py + Math.sin(a) * r * 0.98 + (1 - u) * S * 0.05]; };
    const go = easeOut(k * 1.9), N = 74, len = 0.92, pts = [], rush = 1 - go, roar = easeOut((k - 0.36) * 7) * (1 - 0.25 * Math.max(0, Math.sin(t * 22))), s = S * 0.205 * (0.82 + 0.18 * go + roar * 0.12);
    let first = 0; for (let i = 0; i <= N; i++) { const u = go - (1 - i / N) * len; if (u < -0.35) { first = i + 1; continue; } pts.push(at(u)); }
    const rad = f => { const q = (first + f * (pts.length - 1)) / N; return S * (0.012 + 0.074 * Math.pow(q, 0.55)); };
    DRAGON.body(ctx, pts, rad, { t, side: 1, legs: [Math.round(pts.length * 0.42), Math.round(pts.length * 0.74)] });
    const [hx, hy] = pts[pts.length - 1], [qx, qy] = pts[pts.length - 4], ang = Math.atan2(hy - qy, hx - qx) * (0.55 + rush * 0.45) - roar * 0.1;
    ctx.save(); ctx.translate(hx + s * 0.55 * Math.cos(ang) + rand(-1, 1) * roar * 2.5, hy + s * 0.55 * Math.sin(ang) + rand(-1, 1) * roar * 2.5); ctx.rotate(ang); DRAGON.head(ctx, s, { t, jaw: 0.12 + roar * 0.88 });
    // 炎の息
    if (roar > 0.15) { ctx.globalCompositeOperation = 'lighter'; ctx.rotate(0.2); for (let i = 0; i < 60; i++) { const q = (t * 1.9 + i * 0.6180339) % 1, sp = ((i * 0.7548776) % 1 - 0.5) * 2, d = s * (0.85 + q * 4.2), w = s * (0.06 + q * 0.95) * sp; dot(ctx, d, s * 0.1 + w + Math.sin(t * 14 + i) * s * 0.05, s * (0.2 + q * 0.62), q < 0.16 ? '#ffdf80' : q < 0.5 ? '#ff7a10' : '#c81c04', a0 * roar * Math.pow(1 - q, 0.8) * 0.5); } }
    ctx.restore();
    cloud(ctx, cx - W * 0.3 - t * 20, cy + S * 0.52, S * 0.17, '#ffc24a'); cloud(ctx, cx + W * 0.36 + t * 12, cy + S * 0.56, S * 0.15, '#ffc24a');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const q = (t * (0.35 + (i % 5) * 0.09) + i * 0.618) % 1; dot(ctx, W * ((i * 0.377) % 1) + Math.sin(t * 3 + i) * 12, H * (0.72 - q * 0.8), S * 0.013 * (1 - q) + 1.5, i % 3 ? '#ff8a20' : '#ffe08a', a0 * (1 - q)); } ctx.restore();
  }

  const boltAt = (ctx, x0, y0, x1, y1, w, color, jagged = 0.12) => { const l = Math.hypot(x1 - x0, y1 - y0), p = boltPath(x0, y0, x1, y1, l * jagged), a = ctx.globalAlpha; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.35; stroke(ctx, p, w * 3.2, color); ctx.globalAlpha = a; stroke(ctx, p, w, color); stroke(ctx, p, w * 0.4, '#fff'); ctx.restore(); };
  // 嵐の月を背に、雷をまとった龍馬が駆け込んで吼える(左向き)
  function thunderHorse(ctx, k, c1, c2, t) {
    const S = Math.min(W, H * 0.66), cx = W / 2, cy = H * 0.33, a0 = ctx.globalAlpha;
    let g = ctx.createRadialGradient(cx, cy, S * 0.1, cx, cy, Math.max(W, H) * 0.75); g.addColorStop(0, '#3a5cff80'); g.addColorStop(0.45, '#14127a80'); g.addColorStop(1, '#04020e00'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const mr = S * 0.46 * back(clamp(k * 3)), mx = cx - S * 0.06, my = cy - S * 0.04;
    if (mr > 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; dot(ctx, mx, my, mr * 1.9, '#3a6aff', a0 * 0.65); ctx.restore(); g = ctx.createRadialGradient(mx + mr * 0.25, my - mr * 0.3, mr * 0.1, mx, my, mr); g.addColorStop(0, '#f2faff'); g.addColorStop(0.4, '#7ab0ff'); g.addColorStop(1, '#2a22a8'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill(); }
    cloud(ctx, cx + W * 0.4 - t * 26, cy - S * 0.44, S * 0.12, '#6a9aff'); cloud(ctx, cx - W * 0.42 + t * 30, cy - S * 0.3, S * 0.13, '#6a9aff');
    // 背後に落ちる雷
    for (let i = 0; i < 4; i++) { const q = (t * 1.7 + i * 0.27) % 1, n = Math.floor(t * 1.7 + i * 0.27); if (q < 0.3) { const x = W * (((n * 0.618 + i * 0.37) % 1) * 1.1 - 0.05); ctx.globalAlpha = a0 * (1 - q / 0.3); boltAt(ctx, x + S * 0.1, -10, x, cy + S * 0.55, S * 0.013, i % 2 ? '#8f7bff' : '#6ad0ff', 0.09); ctx.globalAlpha = a0; } }
    const come = easeOut(k * 2.6), roar = easeOut((k - 0.3) * 7) * (1 - 0.2 * Math.max(0, Math.sin(t * 24))), s = S * 0.225 * (1.55 - 0.55 * come + roar * 0.1), run = 1 - easeOut((k - 0.12) * 4);
    ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); // 以下は右向きで描く
    const hx = cx - S * 0.02 - (1 - come) * S * 1.1 + rand(-1, 1) * roar * 2.5, hy = cy - S * 0.06 + Math.sin(t * 17) * S * 0.035 * run - roar * S * 0.03 + rand(-1, 1) * roar * 2.5, ang = 0.16 - roar * 0.3 + Math.sin(t * 17 + 1) * 0.05 * run;
    // 首
    const pts = [], bx = hx - s * 2.15, by = hy + s * 3.7; for (let i = 0; i <= 17; i++) { const u = i / 17, v = 1 - u; pts.push([bx * v * v + (hx - s * 2.5) * 2 * u * v + (hx - s * 0.42) * u * u, by * v * v + (hy + s * 1.1) * 2 * u * v + (hy + s * 0.12) * u * u]); }
    DRAGON.body(ctx, pts, f => s * (1.15 - 0.55 * f), { t, pal: DRAGON.VOLT, rows: 5, edge: 0.035 });
    ctx.translate(hx, hy); ctx.rotate(ang); DRAGON.horse(ctx, s, { t, jaw: 0.1 + roar * 0.9 });
    // 雷の咆哮
    if (roar > 0.15) {
      const mxx = s * 0.95, myy = s * 0.3; ctx.save(); ctx.globalCompositeOperation = 'lighter'; dot(ctx, mxx, myy, s * (0.75 + 0.2 * Math.sin(t * 40)), '#4a9aff', a0 * roar); dot(ctx, mxx, myy, s * 0.42, '#ffffff', a0 * roar); ctx.restore();
      ctx.globalAlpha = a0 * roar; for (let i = 0; i < 6; i++) { const a = -0.42 + i * 0.22 + rand(-0.09, 0.09), l = s * rand(2.2, 4.4); boltAt(ctx, mxx, myy, mxx + Math.cos(a) * l, myy + Math.sin(a) * l, s * 0.045, i % 3 === 0 ? '#ffe95a' : i % 2 ? '#8f7bff' : '#6ad0ff', 0.13); } ctx.globalAlpha = a0;
    }
    ctx.restore();
    // 体のまわりの放電
    ctx.globalAlpha = a0 * 0.85; for (let i = 0; i < 3; i++) { const a = rand(0, TAU), r = S * rand(0.2, 0.4); boltAt(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a + 0.6) * r * 1.2, cy + Math.sin(a + 0.6) * r * 1.2, S * 0.006, '#9fd8ff', 0.2); } ctx.globalAlpha = a0;
    cloud(ctx, cx + W * 0.3 + t * 22, cy + S * 0.53, S * 0.17, '#a4e6ff'); cloud(ctx, cx - W * 0.36 - t * 14, cy + S * 0.57, S * 0.15, '#a4e6ff');
  }

  /* 進化: 駒にひびが入り、光が漏れ、奥で目が開く。q:0→1 */
  const PENTA = [[0, -0.46], [0.32, -0.3], [0.42, 0.44], [-0.42, 0.44], [-0.32, -0.3]];
  function eggOf(o) { // ひびと破片は1回ごとに作る
    const cr = [], n = 9; for (let i = 0; i < n; i++) { let a = i / n * TAU + rand(-0.2, 0.2), x = 0, y = -0.02; const p = [[x, y]]; while (Math.abs(x) < 0.48 && Math.abs(y) < 0.5) { const d = rand(0.05, 0.1); a += rand(-0.5, 0.5); x += Math.cos(a) * d; y += Math.sin(a) * d; p.push([x, y]); if (p.length > 3 && Math.random() < 0.3) { const b = a + rand(0.6, 1.1) * (Math.random() < 0.5 ? -1 : 1); cr.push({ d: 0.3 + p.length * 0.07, p: [[x, y], [x + Math.cos(b) * 0.09, y + Math.sin(b) * 0.09], [x + Math.cos(b + 0.4) * 0.17, y + Math.sin(b + 0.4) * 0.17]] }); } } cr.push({ d: (i % 3) * 0.16, p }); }
    const sh = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, b = (i + 1) / 14 * TAU; for (const [r0, r1] of [[0, 0.26], [0.26, 0.8]]) sh.push({ p: [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(b) * r1, Math.sin(b) * r1], [Math.cos(b) * r0, Math.sin(b) * r0]], a: (a + b) / 2 + rand(-0.25, 0.25), v: rand(1.2, 3.4), s: rand(-9, 9), r: (r0 + r1) / 2 }); }
    return { cr, sh };
  }
  const penta = (ctx, P) => { ctx.beginPath(); PENTA.forEach(([x, y]) => ctx.lineTo(x * P, y * P)); ctx.closePath(); };
  function egg(ctx, q, t, o) {
    const c = cut, E = c.egg || (c.egg = eggOf(o)), P = Math.min(W, H) * 0.5 * (1 + 0.12 * easeIn(q) + 0.05 * Math.max(0, Math.sin(t * 15)) * q), cx = W / 2 + rand(-1, 1) * q * q * 7, cy = H * 0.42 + rand(-1, 1) * q * q * 7, a = clamp(t / 0.12), D = Math.hypot(W, H);
    ctx.save(); ctx.globalAlpha = 0.93 * a; ctx.fillStyle = '#050209'; ctx.fillRect(-60, -60, W + 120, H + 120); ctx.globalAlpha = a;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; rays(ctx, cx, cy, o.color2, t * 4, 0.55 * q, 16); rays(ctx, cx, cy, o.color, -t * 5, 0.4 * easeIn(q), 11); dot(ctx, cx, cy, P * (0.7 + q * 0.9), o.color, a * (0.4 + q * 0.6)); ctx.restore();
    // 力が流れ込む: 角は斜めの雷、飛は縦横のレーザー
    for (let i = 0; i < 4; i++) {
      const z = clamp((q - i * 0.13) * 5); if (z <= 0) continue; const ang = i * TAU / 4 + (o.volt ? TAU / 8 : 0), fx = cx + Math.cos(ang) * D * 0.7, fy = cy + Math.sin(ang) * D * 0.7, ex = cx + Math.cos(ang) * P * 0.36, ey = cy + Math.sin(ang) * P * 0.36;
      if (o.volt) { ctx.globalAlpha = a * (0.55 + 0.45 * Math.random()); boltAt(ctx, fx, fy, ex, ey, P * (0.018 + q * 0.016), i % 2 ? '#8f7bff' : '#6ad0ff', 0.1); if (Math.random() < 0.5) boltAt(ctx, fx, fy, ex, ey, P * 0.009, '#ffe95a', 0.15); ctx.globalAlpha = a; }
      else { ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter'; const h = P * (0.05 + 0.06 * q) * z * (1 + 0.16 * Math.sin(t * 80 + i)), g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, '#ff3048'); g.addColorStop(0.44, '#fff'); g.addColorStop(0.56, '#fff'); g.addColorStop(0.7, '#ff3048'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, -h, D * z, h * 2); dot(ctx, 0, 0, h * 2.6, '#ff6a50'); ctx.restore(); }
    }
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 46) * 0.028 * q); ctx.drawImage(o.flipFrom, -P / 2, -P / 2, P, P);
    penta(ctx, P); ctx.clip(); ctx.fillStyle = '#0a0208'; ctx.globalAlpha = a * 0.72 * easeOut((q - 0.35) * 2.4); ctx.fillRect(-P, -P, P * 2, P * 2); ctx.globalAlpha = a;
    // ひびと漏れる光
    ctx.lineJoin = ctx.lineCap = 'round'; const g0 = clamp(q * 1.45);
    for (const [w, col, al] of [[0.05, o.color, 0.4], [0.02, o.color, 1], [0.009, '#fff', 1]]) { ctx.globalAlpha = a * al; ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col; for (const e of E.cr) { const m = clamp((g0 - e.d) * 2.2) * (e.p.length - 1); if (m <= 0) continue; ctx.lineWidth = P * w * (0.5 + q); ctx.beginPath(); ctx.moveTo(e.p[0][0] * P, e.p[0][1] * P); for (let i = 1; i <= Math.ceil(m); i++) { const f = Math.min(1, m - i + 1), A = e.p[i - 1], B = e.p[i]; ctx.lineTo((A[0] + (B[0] - A[0]) * f) * P, (A[1] + (B[1] - A[1]) * f) * P); } ctx.stroke(); } }
    // 奥で目が開く
    const op = back(clamp((q - 0.6) * 5)); if (op > 0.02) {
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; const ew = P * 0.3, eh = P * 0.17 * op, eye = m => { ctx.beginPath(); ctx.moveTo(-ew * m, eh * 0.25); ctx.quadraticCurveTo(-ew * 0.2, -eh * 1.5 * m, ew * m, -eh * 0.35); ctx.quadraticCurveTo(ew * 0.25, eh * 1.45 * m, -ew * m, eh * 0.25); };
      ctx.translate(0, P * 0.03); eye(1.16); ctx.fillStyle = '#030106'; ctx.fill(); eye(1); ctx.save(); ctx.clip(); const ig = ctx.createRadialGradient(0, 0, 0, 0, 0, ew); if (o.volt) { ig.addColorStop(0, '#ffffff'); ig.addColorStop(0.3, '#7ae0ff'); ig.addColorStop(1, '#1a30c8'); } else { ig.addColorStop(0, '#fff6b0'); ig.addColorStop(0.3, '#ffb020'); ig.addColorStop(1, '#c01c04'); } ctx.fillStyle = ig; ctx.fillRect(-ew, -ew, ew * 2, ew * 2);
      ctx.strokeStyle = o.volt ? 'rgba(10,20,110,.5)' : 'rgba(110,14,0,.5)'; ctx.lineWidth = P * 0.006; for (let i = 0; i < 26; i++) { const b = i / 26 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(b) * ew * 0.12, Math.sin(b) * ew * 0.2); ctx.lineTo(Math.cos(b) * ew * 0.62, Math.sin(b) * ew * 0.62); ctx.stroke(); }
      ctx.fillStyle = '#020005'; ctx.beginPath(); ctx.ellipse(0, 0, ew * (0.05 + 0.07 * (1 - clamp((q - 0.75) * 5))), eh * 1.1, 0.06, 0, TAU); ctx.fill(); ctx.restore(); eye(1); ctx.strokeStyle = o.color; ctx.lineWidth = P * 0.012; ctx.stroke();
      ctx.globalCompositeOperation = 'lighter'; dot(ctx, 0, 0, ew * 1.7, o.color, a * 0.35);
    }
    ctx.restore(); ctx.restore();
  }
  // 砕けた殻が飛び散る
  function eggBurst(ctx, t, o) {
    const E = cut.egg; if (!E || t > 0.75) return; const P = Math.min(W, H) * 0.56, cx = W / 2, cy = H * 0.42;
    for (const s of E.sh) { const d = P * (s.v * t * 1.9), z = 1 + t * s.v * 1.1; ctx.save(); ctx.globalAlpha = 1 - easeIn(t / 0.75); ctx.translate(cx + Math.cos(s.a) * d, cy + Math.sin(s.a) * d + P * 1.6 * t * t); ctx.translate(Math.cos(s.a) * s.r * P, Math.sin(s.a) * s.r * P); ctx.rotate(s.s * t); ctx.scale(z, z); ctx.translate(-Math.cos(s.a) * s.r * P, -Math.sin(s.a) * s.r * P); ctx.beginPath(); s.p.forEach(([x, y]) => ctx.lineTo(x * P, y * P)); ctx.closePath(); ctx.clip(); ctx.drawImage(o.flipFrom, -P / 2, -P / 2, P, P); ctx.restore(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [r, w] of [[1.9, 0.14], [1.2, 0.08]]) { ctx.strokeStyle = o.color; ctx.globalAlpha = 1 - t / 0.75; ctx.lineWidth = P * w * (1 - t / 0.75); ctx.beginPath(); ctx.arc(cx, cy, P * r * easeOut(t / 0.6), 0, TAU); ctx.stroke(); } ctx.restore();
  }

  /* 囲いの見せ場。共通の背景(月・雲・火の粉)に、守り神が登場する */
  function stage(ctx, k, t, o, f) {
    const S = Math.min(W, H * 0.66), cx = W / 2, cy = H * 0.33, a0 = ctx.globalAlpha; let g = ctx.createRadialGradient(cx, cy, S * 0.1, cx, cy, Math.max(W, H) * 0.75);
    g.addColorStop(0, o.sky[0]); g.addColorStop(0.45, o.sky[1]); g.addColorStop(1, '#05020800'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (o.rays) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; rays(ctx, cx, cy, o.rays, t, 0.16 * a0); ctx.restore(); ctx.globalAlpha = a0; }
    const mr = S * (o.moonR || 0.45) * back(clamp(k * 3));
    if (o.moon && mr > 1) { const mx = cx + (o.mx || 0) * S, my = cy + (o.my ?? -0.03) * S; ctx.save(); ctx.globalCompositeOperation = 'lighter'; dot(ctx, mx, my, mr * 1.9, o.moon[1], a0 * 0.55); ctx.restore(); g = ctx.createRadialGradient(mx - mr * 0.25, my - mr * 0.3, mr * 0.1, mx, my, mr); o.moon.forEach((c, i) => g.addColorStop(i / 2, c)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill(); }
    if (!o.noCloud) { cloud(ctx, cx - W * 0.4 + t * 15, cy - S * 0.43, S * 0.1, o.line); cloud(ctx, cx + W * 0.4 - t * 18, cy - S * 0.27, S * 0.12, o.line); }
    const roar = easeOut((k - (o.at || 0.36)) * 7) * (1 - 0.2 * Math.max(0, Math.sin(t * 23))), q = roar * (o.shake ?? 2.2);
    ctx.save(); ctx.translate(cx + rand(-1, 1) * q, cy + rand(-1, 1) * q); f(S, roar, a0); ctx.restore(); ctx.globalAlpha = a0;
    if (!o.noCloud) { cloud(ctx, cx - W * 0.33 - t * 16, cy + S * 0.55, S * 0.16, o.line2 || o.line); cloud(ctx, cx + W * 0.36 + t * 12, cy + S * 0.58, S * 0.15, o.line2 || o.line); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) { const z = (t * (0.32 + (i % 5) * 0.08) + i * 0.618) % 1; dot(ctx, W * ((i * 0.377) % 1) + Math.sin(t * 3 + i) * 12, H * (0.72 - z * 0.8), S * 0.012 * (1 - z) + 1.4, i % 3 ? o.ember : '#ffffff', a0 * (1 - z)); } ctx.restore();
  }
  // 口や目から広がる衝撃の輪
  const roarRing = (ctx, x, y, S, roar, t, col, a0) => { if (roar < 0.1) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col; for (let i = 0; i < 4; i++) { const q = (t * 1.9 + i / 4) % 1; ctx.globalAlpha = a0 * roar * (1 - q) * 0.75; ctx.lineWidth = S * 0.028 * (1 - q); ctx.beginPath(); ctx.arc(x, y, S * (0.12 + q * 0.75), 0, TAU); ctx.stroke(); } ctx.restore(); };
  // 熊: 闇に目だけが灯り、身を乗り出して吼え、爪で画面を裂く
  function bear(ctx, k, c1, c2, t, o = {}) {
    stage(ctx, k, t, { sky: [c2 + 'b0', c2 + '60'], moon: o.moon || ['#f0e0ff', '#9a5ae8', '#3a1478'], line: c1, ember: c1, my: -0.08, at: 0.34 }, (S, roar, a0) => {
      const come = easeOut((k - 0.1) * 4), s = S * (0.2 + 0.05 * come + 0.022 * roar), y = S * (0.12 - 0.05 * come);
      ctx.save(); ctx.translate(0, y); ctx.globalAlpha = a0; GUARD.bear(ctx, s, { t, r: roar, c1, c2, hot: o.hot, muz: o.muz }); ctx.restore();
      if (come < 1) { ctx.globalAlpha = a0 * (1 - come); const g = ctx.createRadialGradient(0, y, 0, 0, y, S * 0.75); g.addColorStop(0, '#030106'); g.addColorStop(0.7, '#030106'); g.addColorStop(1, '#03010600'); ctx.fillStyle = g; ctx.fillRect(-S, -S, S * 2, S * 2); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * Math.min(1, k * 9) * (1 - come * 0.5); for (const d of [-1, 1]) { dot(ctx, d * s * 0.46, y - s * 0.32, s * 0.55, c1); ctx.fillStyle = '#fff6d0'; poly(ctx, [[d * s * 0.24, y - s * 0.26], [d * s * 0.66, y - s * 0.46], [d * s * 0.46, y - s * 0.2]]); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a0; }
      roarRing(ctx, 0, y + s * 0.6, S, roar, t, c1, a0);
      if (k > 0.5) for (let i = 0; i < 4; i++) { const q = easeOut((k - 0.5 - i * 0.018) * 7), x = -S * 0.62 + i * S * 0.24; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * (1 - easeIn((k - 0.62) * 4)); slashLine(ctx, x, -S * 0.52, x + q * S * 0.62, -S * 0.52 + q * S * 1.08, S * 0.05, c1); slashLine(ctx, x, -S * 0.52, x + q * S * 0.62, -S * 0.52 + q * S * 1.08, S * 0.02, '#ffffff'); ctx.globalCompositeOperation = 'source-over'; }
    });
  }
  // 矢倉: 天守が一層ずつ積み上がり、狼煙と雷を背にそびえる
  function tower(ctx, k, c1, c2, t) {
    stage(ctx, k, t, { sky: ['#e0501890', '#7a120470'], moon: ['#fff0b8', '#ff8a2a', '#a01c06'], line: '#c8862e', line2: '#ffc24a', ember: '#ff9a2a', rays: '#ff7a20', at: 0.5, shake: 1.2 }, (S, roar, a0) => {
      const s = S * 0.238; for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const q = (t * 0.45 + i / 9) % 1; dot(ctx, d * (S * 0.4 + Math.sin(t * 2 + i) * S * 0.03 + q * S * 0.1), S * 0.3 - q * S * 0.85, S * (0.05 + q * 0.11), q < 0.3 ? '#ff9a30' : '#5a2a20', a0 * (1 - q) * 0.6); } ctx.globalAlpha = a0;
      ctx.translate(0, S * 0.12); GUARD.castle(ctx, s, { t, a: clamp(k * 1.7), r: roar });
      if (roar > 0.1) { ctx.globalCompositeOperation = 'lighter'; for (const d of [-1, 1]) dot(ctx, d * s * 0.2, -s * 2.1, s * (0.4 + 0.15 * Math.sin(t * 20)), '#ffd060', a0 * roar); ctx.globalCompositeOperation = 'source-over'; }
    });
  }

  function petals(ctx, t, color, n = 40) {
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const x = ((i * 137.5 + t * (140 + (i % 5) * 40)) % (W + 80)) - 40, y = ((i * 89.3 + t * (60 + (i % 7) * 22)) % (H + 60)) - 30;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i); ctx.beginPath(); ctx.ellipse(0, 0, 9, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
  }

  const MOTIF = {
    ryu: dragon,
    uma: thunderHorse,
    anaguma: (ctx, k, c1, c2, t) => bear(ctx, k, c1, c2, t),
    furianaguma: (ctx, k, c1, c2, t) => { bear(ctx, k, '#ff7ac8', '#8a1450', t, { moon: ['#fff0f8', '#ff5aa0', '#7a0a3a'], hot: '#ffc0e0', muz: '#c0709a' }); petals(ctx, t, '#ffb0d8', 26); },
    yagura: tower,
    // 美濃: 鳳凰が炎から舞い上がり、尾羽が扇のように開く
    mino: (ctx, k, c1, c2, t) => stage(ctx, k, t, { sky: ['#1f9aa8a0', '#0a3a5a80'], moon: ['#fffbe0', '#ffb86a', '#c03a4a'], line: '#46e0d0', ember: '#ffb86a', at: 0.45, shake: 1 }, (S, roar, a0) => { const up = easeOut(k * 2.4); ctx.translate(0, S * (0.13 + (1 - up) * 0.7)); GUARD.phoenix(ctx, S * 0.212 * (0.6 + 0.4 * up), { t, a: 0.25 + 0.75 * back(clamp((k - 0.12) * 3)), r: roar }); roarRing(ctx, 0, -S * 0.1, S, roar, t, '#ffcf7a', a0); }),
    // 高美濃: 鷹が月から急降下し、翼を広げて爪を立てる
    takamino: (ctx, k, c1, c2, t) => stage(ctx, k, t, { sky: ['#1a9a6aa0', '#0a3a2a80'], moon: ['#f4fff0', '#7ae8a8', '#0f6a4a'], line: '#7cffb0', ember: '#a8ffd0', at: 0.42 }, (S, roar, a0) => { const q = easeIn(clamp(k * 3)), s = S * 0.205 * (0.22 + 0.78 * q + roar * 0.08); ctx.translate(0, -S * 0.42 * (1 - q) + S * 0.02); ctx.rotate((1 - q) * -0.5); GUARD.hawk(ctx, s, { t, a: 0.25 + 0.75 * back(clamp((k - 0.26) * 5)), r: roar }); roarRing(ctx, 0, -S * 0.02, S, roar, t, '#a8ffd0', a0); }),
    // 銀冠: 兜が舞い降り、前立てが開いて目に光が宿る
    ginkan: (ctx, k, c1, c2, t) => stage(ctx, k, t, { sky: ['#5a7ac0a0', '#1a285a80'], moon: ['#ffffff', '#9ac0f0', '#3a5aa0'], line: '#dfeaff', ember: '#9fd0ff', rays: '#9ac0ff', at: 0.45 }, (S, roar, a0) => { const d = back(clamp(k * 2.6)); ctx.translate(0, S * 0.1 - (1 - d) * S * 0.9); GUARD.kabuto(ctx, S * 0.25, { t, a: 0.1 + 0.9 * back(clamp((k - 0.26) * 5)), r: roar }); roarRing(ctx, 0, -S * 0.03, S, roar, t, '#9fd0ff', a0); }),
    // 舟囲い: 大波を割って軍船が進む
    funagakoi: (ctx, k, c1, c2, t) => stage(ctx, k, t, { sky: ['#2a6ad0a0', '#0a1f5a90'], moon: ['#fffbe8', '#ffc88a', '#d05a3a'], line: '#a8d8ff', ember: '#dff4ff', noCloud: true, my: -0.14, moonR: 0.36, at: 0.4, shake: 1 }, (S, roar, a0) => {
      const C = ['#8ad8ff', '#1b62d8', '#0a1a5a'], up = 1 - easeOut(k * 2.2), y = S * 0.36 + up * S * 0.8; cloud(ctx, -W * 0.36 + t * 12, -S * 0.42, S * 0.1, '#a8d8ff'); cloud(ctx, W * 0.38 - t * 15, -S * 0.34, S * 0.11, '#a8d8ff');
      const row = (oy, a, col, sp) => { ctx.fillStyle = col; ctx.strokeStyle = '#eaf8ff'; ctx.lineWidth = Math.max(1.5, S * 0.006); ctx.beginPath(); ctx.moveTo(-W, S * 1.6); for (let x = -W; x <= W; x += 10) ctx.lineTo(x, oy + Math.sin(x * 0.02 + t * sp) * a + Math.sin(x * 0.047 - t * sp * 1.4) * a * 0.4); ctx.lineTo(W, S * 1.6); ctx.closePath(); ctx.fill(); ctx.stroke(); };
      row(y - S * 0.1, S * 0.03, '#0a2a7a', 2); GUARD.wave(ctx, -S * 0.42, y - S * 0.06, S * 0.36, S * 0.42, C, 1, t); GUARD.wave(ctx, S * 0.52, y - S * 0.02, S * 0.3, S * 0.3, C, -1, t + 2);
      ctx.save(); ctx.translate(S * 0.03 - up * S * 0.5, y - S * 0.17 + Math.sin(t * 2.6) * S * 0.025); GUARD.ship(ctx, S * 0.235, { t }); ctx.restore(); row(y + S * 0.0, S * 0.035, '#1b56c0', 3); for (let i = 0; i < 16; i++) { const q = (t * 1.5 + i * 0.37) % 1; dot(ctx, S * 0.36 + q * S * 0.3 + Math.sin(i) * 14, y - Math.sin(q * Math.PI) * S * (0.14 + (i % 4) * 0.05), S * 0.022 * (1 - q) + 1, '#eaf8ff', a0 * (1 - q)); } ctx.globalAlpha = a0; row(y + S * 0.13, S * 0.03, '#0d3a9a', 4);
    }),
    // 左美濃: 九尾の狐が月を背に尾を広げる
    hidarimino: (ctx, k, c1, c2, t) => { stage(ctx, k, t, { sky: ['#3a4ac0a0', '#12145a90'], moon: ['#ffffff', '#c8d8ff', '#5a6ad0'], line: '#9fc0ff', ember: '#9fc0ff', at: 0.46 }, (S, roar, a0) => { const q = easeOut(k * 3); ctx.globalAlpha = a0 * q; ctx.translate(0, S * 0.06 + (1 - q) * S * 0.1); GUARD.fox(ctx, S * 0.225, { t, a: 0.12 + 0.88 * back(clamp((k - 0.14) * 3.4)), r: roar }); ctx.globalAlpha = a0; roarRing(ctx, 0, S * 0.2, S, roar, t, '#9fc0ff', a0); }); },
    // 雁木: 夕焼けの大月を雁の群れが切り裂く
    gangi: (ctx, k, c1, c2, t) => stage(ctx, k, t, { sky: ['#e88a2aa0', '#7a2a0a80'], moon: ['#fff8d0', '#ffb040', '#c8480a'], line: '#ffd98a', ember: '#ffd98a', moonR: 0.5, at: 0.5, shake: 1 }, (S, roar, a0) => {
      const go = easeOut(k * 1.5); for (let i = 8; i >= 0; i--) { const row = Math.ceil(i / 2), sd = i % 2 ? 1 : -1, q = clamp(go * 1.25 - row * 0.06), x = -S * 0.95 + q * S * (1.12 - row * 0.17), y = -S * 0.02 + (i ? sd * row * S * 0.125 : 0) - q * S * 0.05 + Math.sin(t * 3 + i) * S * 0.008, s = S * (i ? 0.115 - row * 0.008 : 0.2); ctx.save(); ctx.globalAlpha = a0 * 0.22; for (let j = 1; j < 4; j++) { ctx.save(); ctx.translate(x - j * S * 0.05 * (1 - go + 0.25), y + j * S * 0.008); GUARD.goose(ctx, s, t * 9 + i * 0.7 - j * 0.3, '#ffd98a'); ctx.restore(); } ctx.globalAlpha = a0; ctx.translate(x, y); ctx.rotate(-0.12); GUARD.goose(ctx, s, t * 9 + i * 0.7, '#ffe6b0'); ctx.restore(); }
      if (roar > 0.05) for (let i = 0; i < 5; i++) { const y = -S * 0.38 + i * S * 0.19, q = clamp((k - 0.5 - i * 0.02) * 6); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * (1 - easeIn((k - 0.62) * 4)); slashLine(ctx, -S * 0.7, y + S * 0.1, -S * 0.7 + q * S * 1.5, y - S * 0.1, S * 0.025, '#fff0c0'); ctx.globalCompositeOperation = 'source-over'; }
    }),
    // 金無双: 黄金の獅子が吼える
    kinmusou: (ctx, k, c1, c2, t) => stage(ctx, k, t, { sky: ['#e8a01ab0', '#7a3a0480'], line: '#ffd84a', ember: '#ffe88a', rays: '#ffc820', at: 0.4 }, (S, roar, a0) => { const d = easeIn(clamp(k * 4.5)), s = S * 0.262 * (2.4 - 1.4 * d + roar * 0.07); ctx.globalAlpha = a0 * clamp(k * 8); ctx.translate(0, -S * 0.01); ctx.rotate((1 - d) * 0.4); GUARD.lion(ctx, s, { t, r: roar }); ctx.globalAlpha = a0; roarRing(ctx, 0, S * 0.13, S, roar, t, '#ffe07a', a0); }),
    tokin: (ctx, k, c1, c2, t) => {
      rays(ctx, W / 2, H / 2, c1, t * 2, 0.3, 20);
      for (let i = 0; i < 34; i++) {
        const a = i * 2.39996, r = easeOut(k * 1.5 - (i % 5) * 0.03) * Math.min(W, H) * (0.25 + (i % 7) * 0.06);
        const x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r + k * k * H * 0.2;
        ctx.fillStyle = i % 2 ? '#ffd54a' : '#fff0a8'; ctx.strokeStyle = '#8a5b00'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(x, y, 13 * Math.abs(Math.cos(t * 6 + i)) + 2, 13, 0, 0, TAU); ctx.fill(); ctx.stroke();
      }
    },
  };


  /* ---------- 時間・カメラ・盤のゆれ ---------- */
  let freeze = 0, slowT = 0, slowS = 1, cam = null, quakes = [], canvas = null;
  // 当たった瞬間に時間を止める
  const hitstop = sec => { if (!reduced) freeze = Math.max(freeze, sec); };
  const slow = (scale, sec) => { if (!reduced) { slowS = scale; slowT = sec; } };
  function scaleTime(dt) {
    if (freeze > 0) { freeze -= dt; return dt * 0.03; }
    if (slowT > 0) { slowT -= dt; return dt * slowS; }
    return dt;
  }
  function camNow() {
    if (!cam) return { z: 1, r: 0, x: W / 2, y: H / 2 };
    const t = now - cam.t0; let q;
    if (t < cam.in) q = easeOut(t / cam.in); else if (t < cam.in + cam.hold) q = 1; else q = 1 - easeOut((t - cam.in - cam.hold) / cam.out);
    if (t > cam.in + cam.hold + cam.out) { cam = null; return { z: 1, r: 0, x: W / 2, y: H / 2 }; }
    const s = t < cam.in ? cam.from : { z: 1, r: 0 }, f = t < cam.in ? q : 1;
    return { z: s.z + (cam.z - s.z) * q, r: s.r + (cam.r - s.r) * q, x: cam.from.z > 1.01 ? cam.from.x + (cam.x - cam.from.x) * f : cam.x, y: cam.from.z > 1.01 ? cam.from.y + (cam.y - cam.from.y) * f : cam.y };
  }
  function zoom(x, y, z, o = {}) {
    if (reduced) return;
    cam = { from: camNow(), t0: now, x, y, z, r: o.r || 0, in: o.in ?? 0.25, hold: o.hold ?? 0.2, out: o.out ?? 0.3 };
  }
  const applyCam = ctx => { const c = camNow(); if (c.z === 1 && !c.r) return; ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y); };
  // 衝撃波が通ったところの駒が跳ねる
  const quake = (x, y, power = 1) => { if (!reduced) quakes.push({ x, y, p: power, t0: now }); };
  function hop(x, y) {
    let h = 0, r = 0;
    for (const q of quakes) {
      const d = Math.hypot(x - q.x, y - q.y) / U, t = now - q.t0 - d * 0.035, dur = 0.24 + q.p * 0.1;
      if (d < 0.3 || t <= 0 || t >= dur) continue;
      const a = q.p * Math.max(0.12, 1 - d / 11), s = Math.sin(t / dur * Math.PI);
      h += s * a * 0.62; r += Math.sin(t / dur * TAU) * a * 0.16 * (x < q.x ? -1 : 1);
    }
    return [h, r];
  }

  const puffCache = new Map();
  function puff(color) {
    let c = puffCache.get(color);
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d');
      for (let i = 0; i < 9; i++) { const a = i * 0.7, d = i ? 13 : 0, x = 32 + Math.cos(a) * d, y = 32 + Math.sin(a) * d, gr = g.createRadialGradient(x, y, 0, x, y, 18); gr.addColorStop(0, color); gr.addColorStop(1, color + '00'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
      puffCache.set(color, c);
    }
    return c;
  }
  const DUST = ['#d9bd92', '#b8935f', '#8a6a44'], WOOD = ['#f0cd8c', '#d9a250', '#b97b34'];
  const dust = (x, y, n = 10, o = {}) => burst(x, y, { n, kind: 'smoke', color: DUST, v0: 0.4, v1: 3.4, g: -0.5, drag: 3.4, r0: 0.2, r1: 0.5, l0: 0.4, l1: 1.0, ...o });
  const rocks = (x, y, n = 12, o = {}) => burst(x, y, { n, kind: 'rock', color: WOOD, v0: 3, v1: 11, g: 22, drag: 0.7, r0: 0.07, r1: 0.24, l0: 0.45, l1: 1.0, ...o });
  const sparks = (x, y, n = 18, color = ['#fff', '#ffe08a', '#ff9a30'], o = {}) => burst(x, y, { n, kind: 'spark', color, v0: 6, v1: 20, g: 6, drag: 3.6, r0: 0.03, r1: 0.09, l0: 0.18, l1: 0.55, ...o });

  // 地面をえぐった溝。head(0→1)を進めると伸びていく
  function trench(x0, y0, x1, y1, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / len, uy = (y1 - y0) / len, nx = -uy, ny = ux;
    const w = (o.w || 0.3) * U, n = Math.max(6, Math.round(len / (U * 0.17))), pts = [], cracks = [], life = o.life || 2.6;
    for (let i = 0; i <= n; i++) pts.push([i / n, rand(0.62, 1.25), rand(0.62, 1.25), rand(1.2, 1.75), rand(1.2, 1.75)]);
    for (let i = 0; i < n * 0.55; i++) {
      const u = rand(0.03, 0.98), d = Math.random() < 0.5 ? -1 : 1, seg = []; let a = rand(0.5, 1.25), px = 0, py = w * d;
      for (let j = 0; j < 4; j++) { seg.push([px, py]); px += Math.cos(a) * U * rand(0.12, 0.3); py += Math.sin(a) * U * rand(0.12, 0.3) * d; a += rand(-0.6, 0.6); }
      cracks.push([u, seg]);
    }
    const tr = { head: 0, end: 0 };
    const hot = o.hot;
    list.push({ t0: now, dur: 30, layer: 'under', live: () => !tr.end || now - tr.end < life, draw: ctx => {
      const fade = tr.end ? 1 - easeIn((now - tr.end) / life) : 1, cool = tr.end ? clamp(1 - (now - tr.end) / (life * 0.6)) : 1;
      const P = pts.filter(p => p[0] <= tr.head + 0.001); if (P.length < 2) return;
      const shape = (a, b, m) => { ctx.beginPath(); P.forEach((p, i) => { const s = w * p[a] * m * Math.min(1, i / 2 + 0.3); ctx.lineTo(x0 + ux * len * p[0] + nx * s, y0 + uy * len * p[0] + ny * s); }); for (let i = P.length - 1; i >= 0; i--) { const p = P[i], s = w * p[b] * m * Math.min(1, i / 2 + 0.3); ctx.lineTo(x0 + ux * len * p[0] - nx * s, y0 + uy * len * p[0] - ny * s); } ctx.closePath(); };
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#2a1204'; ctx.lineWidth = Math.max(1.2, U * 0.035); ctx.lineJoin = 'round';
      for (const [u, seg] of cracks) { if (u > tr.head) continue; const bx = x0 + ux * len * u, by = y0 + uy * len * u; ctx.beginPath(); for (const [a, b] of seg) ctx.lineTo(bx + ux * a + nx * b, by + uy * a + ny * b); ctx.stroke(); }
      ctx.fillStyle = '#f3d59a'; shape(3, 4, 1); ctx.fill();
      ctx.fillStyle = '#8a5522'; shape(3, 4, 0.82); ctx.fill();
      ctx.fillStyle = '#1c0b03'; shape(1, 2, 0.86); ctx.fill();
      if (hot && cool > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * cool * 0.95; ctx.fillStyle = hot; shape(2, 1, 0.52); ctx.fill(); ctx.fillStyle = '#fff'; ctx.globalAlpha *= 0.65; shape(1, 2, 0.2); ctx.fill(); }
    } });
    tr.done = () => { tr.head = 1; tr.end = now; };
    return tr;
  }

  // 着弾のくぼみと、めくれ上がった板
  function crater(x, y, r, o = {}) {
    const R = r * U, arms = [], plates = [], rim = [], life = o.life || 2.4, na = 11;
    for (let i = 0; i < na; i++) {
      let a = i / na * TAU + rand(-0.2, 0.2), d = R * 0.35; const seg = [[Math.cos(a) * d, Math.sin(a) * d]], L = rand(0.8, 1.75);
      while (d < R * L) { d += R * 0.2; a += rand(-0.17, 0.17); seg.push([Math.cos(a) * d, Math.sin(a) * d]); }
      arms.push(seg);
    }
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + rand(-0.15, 0.15); plates.push([a, rand(0.62, 0.95), rand(0.17, 0.3), rand(-0.5, 0.5)]); }
    for (let i = 0; i < 22; i++) rim.push(rand(0.46, 0.68));
    const hot = o.hot;
    add(life, (ctx, k, t) => {
      const g = easeOut(t / 0.1), fade = 1 - easeIn((k - 0.35) / 0.65), cool = clamp(1 - t / (life * 0.5));
      ctx.translate(x, y); ctx.globalAlpha = fade; ctx.lineJoin = ctx.lineCap = 'round';
      const blob = m => { ctx.beginPath(); rim.forEach((q, i) => { const a = i / rim.length * TAU; ctx.lineTo(Math.cos(a) * R * q * m * g, Math.sin(a) * R * q * m * g); }); ctx.closePath(); };
      const lines = (w, c) => { ctx.strokeStyle = c; for (const seg of arms) { const m = Math.max(2, Math.ceil(seg.length * g)); for (let i = 1; i < m; i++) { ctx.lineWidth = w * (1 - i / seg.length * 0.8); ctx.beginPath(); ctx.moveTo(...seg[i - 1]); ctx.lineTo(...seg[i]); ctx.stroke(); } } };
      lines(U * 0.13, '#f3d59a'); lines(U * 0.085, '#1c0b03');
      ctx.fillStyle = '#7c4a1c'; blob(1.12); ctx.fill(); ctx.fillStyle = '#1c0b03'; blob(0.95); ctx.fill();
      if (hot && cool > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * cool; lines(U * 0.04, hot); dot(ctx, 0, 0, R * 0.95, hot, fade * cool); ctx.restore(); }
      for (const [a, d, s, tilt] of plates) { // 板のかけら
        ctx.save(); ctx.rotate(a); ctx.translate(R * d * g, 0); ctx.rotate(tilt);
        const q = R * s; ctx.fillStyle = '#4a2509'; ctx.beginPath(); ctx.moveTo(-q * 0.5, -q); ctx.lineTo(q * 0.75, -q * 0.6); ctx.lineTo(q * 0.6, q * 0.9); ctx.lineTo(-q * 0.6, q * 0.8); ctx.fill();
        ctx.fillStyle = '#efc885'; ctx.beginPath(); ctx.moveTo(-q * 0.2, -q * 0.9); ctx.lineTo(q * 0.75, -q * 0.6); ctx.lineTo(q * 0.6, q * 0.75); ctx.lineTo(-q * 0.1, q * 0.7); ctx.fill(); ctx.restore();
      }
    }, 'under');
  }

  // 集中線
  function focus(x, y, dur = 0.4, color = '#fff', alpha = 0.8, r0 = 2.2) {
    let seed = 0, last = -1, L = [];
    add(dur, (ctx, k, t) => {
      if (reduced) return;
      if (t - last > 0.045) { last = t; seed++; L = Array.from({ length: 58 }, () => [rand(0, TAU), rand(0.006, 0.03), rand(0.9, 1.7)]); }
      const far = Math.hypot(W, H); ctx.fillStyle = color; ctx.globalAlpha = alpha * Math.min(1, k * 8) * (1 - easeIn(k));
      ctx.beginPath();
      for (const [a, w, r] of L) { const q = U * r0 * r; ctx.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); ctx.lineTo(x + Math.cos(a - w) * far, y + Math.sin(a - w) * far); ctx.lineTo(x + Math.cos(a + w) * far, y + Math.sin(a + w) * far); }
      ctx.fill();
    });
  }
  // 技の間だけ盤を暗くして、光を際立たせる
  let dark = null;
  const dim = (a, dur) => { dark = { a, t0: now, dur, from: dimNow() }; };
  function dimNow() { if (!dark) return 0; const t = now - dark.t0; if (t > dark.dur + 0.4) { dark = null; return 0; } return t < dark.dur ? dark.from + (dark.a - dark.from) * clamp(t / 0.12) : dark.a * (1 - (t - dark.dur) / 0.4); }
  function drawDim(ctx) { const a = dimNow(); if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#080312'; ctx.fillRect(-W * 0.3, -H * 0.3, W * 1.6, H * 1.6); ctx.restore(); }
  // 進む向きに流れる線
  function streaks(ang, dur = 0.4, color = '#fff', alpha = 0.6) {
    const n = 40, D = Math.hypot(W, H), a = Array.from({ length: n }, () => [rand(-0.5, 0.5), Math.random(), rand(0.1, 0.35), rand(1, 4), rand(2.5, 5)]);
    add(dur, (ctx, k, t) => {
      ctx.translate(W / 2, H / 2); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = color;
      for (const [y, p, l, w, v] of a) { const x = 0.7 - ((p + t * v) % 1.4); ctx.globalAlpha = alpha * Math.sin(clamp(k) * Math.PI); ctx.fillRect(x * D, y * D, l * D, w); }
    });
  }
  // 打撃の星形
  function star(x, y, r, c1 = '#fff', c2 = '#ffb020', dur = 0.2, delay = 0) {
    const n = 13, a = Array.from({ length: n * 2 }, (_, i) => (i % 2 ? rand(0.32, 0.46) : rand(0.8, 1.35))), rot = rand(0, TAU);
    add(dur, (ctx, k) => {
      const s = U * r * (0.55 + 0.45 * easeOut(k * 3)) * (1 - easeIn((k - 0.5) / 0.5) * 0.7);
      ctx.translate(x, y); ctx.rotate(rot);
      for (const [m, c] of [[1.16, '#14060a'], [1, c2], [0.66, c1]]) { ctx.fillStyle = c; ctx.beginPath(); a.forEach((q, i) => { const t = i / (n * 2) * TAU; ctx.lineTo(Math.cos(t) * s * q * m, Math.sin(t) * s * q * m); }); ctx.fill(); }
    }, 'over', delay);
  }
  // 一瞬だけ白黒が反転する
  function invert(dur = 0.07, delay = 0) { const f0 = freeze; if (!reduced) add(dur, ctx => { if (freeze < f0 * 0.5) return; ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = dark ? '#a4a4b4' : '#fff'; ctx.fillRect(0, 0, W, H); }, 'top', delay); }

  function snapshot() {
    const c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(H);
    if (canvas) c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
    return c;
  }
  // 画面ごと斬る
  function screenCut(x, y, ang, color = '#fff', dur = 0.72) {
    if (reduced) return;
    const shot = snapshot(), D = Math.hypot(W, H) * 1.2, nx = -Math.sin(ang), ny = Math.cos(ang), tx = Math.cos(ang), ty = Math.sin(ang);
    add(dur, (ctx, k) => {
      const open = k < 0.6 ? easeOut(k / 0.35) : 1 - easeIn((k - 0.6) / 0.4), gap = U * (0.55 + k * 0.35) * open, sl = U * (1.2 + k) * open;
      ctx.fillStyle = '#0a0208'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(ang); const g = ctx.createLinearGradient(0, -gap * 2, 0, gap * 2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, color); g.addColorStop(0.5, '#fff'); g.addColorStop(0.65, color); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(-D, -gap * 2, D * 2, gap * 4); ctx.restore();
      for (const s of [-1, 1]) {
        ctx.save(); ctx.translate(nx * gap * s + tx * sl * s, ny * gap * s + ty * sl * s);
        ctx.beginPath(); ctx.moveTo(x - tx * D, y - ty * D); ctx.lineTo(x + tx * D, y + ty * D); ctx.lineTo(x + tx * D + nx * D * s, y + ty * D + ny * D * s); ctx.lineTo(x - tx * D + nx * D * s, y - ty * D + ny * D * s); ctx.closePath(); ctx.clip();
        ctx.drawImage(shot, 0, 0, W, H); ctx.restore();
      }
    }, 'top');
  }
  // 画面がガラスのように砕ける
  function screenBreak(x, y, dur = 1.15) {
    if (reduced) return;
    const shot = snapshot(), far = Math.hypot(W, H), rings = [0, 0.1, 0.24, 0.46, 1.05], n = 11, off = Array.from({ length: n }, () => rand(-0.18, 0.18)), sh = [];
    const pt = (r, i) => { const a = (i / n) * TAU + off[i % n]; return [x + Math.cos(a) * far * rings[r], y + Math.sin(a) * far * rings[r]]; };
    for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) {
      const p = r ? [pt(r, i), pt(r + 1, i), pt(r + 1, i + 1), pt(r, i + 1)] : [pt(0, i), pt(1, i), pt(1, i + 1)];
      const cx = p.reduce((a, b) => a + b[0], 0) / p.length, cy = p.reduce((a, b) => a + b[1], 0) / p.length;
      const x0 = clamp(Math.min(...p.map(q => q[0])), 0, W), y0 = clamp(Math.min(...p.map(q => q[1])), 0, H), x1 = clamp(Math.max(...p.map(q => q[0])), 0, W), y1 = clamp(Math.max(...p.map(q => q[1])), 0, H);
      if (x1 - x0 < 1 || y1 - y0 < 1) continue;
      sh.push({ p, cx, cy, box: [x0, y0, x1 - x0, y1 - y0], vx: (cx - x) * rand(0.5, 1.3), vy: (cy - y) * rand(0.4, 1) - U * rand(1, 5), s: rand(-3, 3), w: r * 0.03 });
    }
    add(dur, (ctx, k, t) => {
      const hold = 0.16, tt = Math.max(0, t - hold);
      if (!tt) { ctx.drawImage(shot, 0, 0, W, H); }
      for (const s of sh) {
        const q = Math.max(0, tt - s.w), a = tt ? 1 - easeIn(q / (dur - hold - s.w)) : 1; if (a <= 0) continue;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(s.cx + s.vx * q, s.cy + s.vy * q + U * 19 * q * q); ctx.rotate(s.s * q); ctx.scale(1 + q * 0.4, 1 + q * 0.4); ctx.translate(-s.cx, -s.cy);
        ctx.beginPath(); s.p.forEach(([a, b]) => ctx.lineTo(a, b)); ctx.closePath();
        if (tt) { ctx.save(); ctx.clip(); ctx.drawImage(shot, ...s.box, ...s.box); ctx.restore(); }
        ctx.strokeStyle = 'rgba(235,250,255,.9)'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
      }
    }, 'top');
  }
  // 画面のひび
  function glassCrack(x, y, r, dur = 0.8) {
    const arms = Array.from({ length: 13 }, (_, i) => { let a = i / 13 * TAU + rand(-0.15, 0.15), d = 0; const s = [[0, 0]], L = rand(0.6, 1.5); while (d < L) { d += 0.2; a += rand(-0.13, 0.13); s.push([Math.cos(a) * d * r * U, Math.sin(a) * d * r * U]); } return s; });
    add(dur, (ctx, k) => {
      ctx.translate(x, y); ctx.globalAlpha = 1 - easeIn(k); ctx.lineJoin = 'round';
      for (const [w, c] of [[4, 'rgba(10,20,40,.55)'], [1.7, '#f4fbff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; for (const s of arms) { ctx.beginPath(); s.forEach(p => ctx.lineTo(...p)); ctx.stroke(); } for (const q of [2, 3, 5]) { ctx.beginPath(); arms.forEach(s => { const p = s[Math.min(q, s.length - 1)]; ctx.lineTo(...p); }); ctx.closePath(); ctx.stroke(); } }
    }, 'top');
  }

  // 竜巻
  function tornado(x, y, h, dur, color = '#bfe8ff', get) {
    add(dur, (ctx, k, t) => {
      const [cx, cy] = get ? get() : [x, y], a = Math.min(1, k * 6) * (1 - easeIn((k - 0.7) / 0.3));
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = color; ctx.lineCap = 'round';
      for (let i = 0; i < 17; i++) { const f = i / 16, r = U * (0.22 + f * 1.25), s = t * (17 - f * 6) + i * 0.9; ctx.globalAlpha = a * (0.75 - f * 0.35); ctx.lineWidth = U * (0.07 + f * 0.05); ctx.beginPath(); ctx.ellipse(cx + Math.sin(t * 5 + f * 4) * U * 0.22 * f, cy - f * h * U, r, r * 0.3, 0, s, s + 4.1); ctx.stroke(); }
    });
  }
  // 光線
  function beam(x0, y0, x1, y1, color, w = 0.7, dur = 0.5) {
    const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
    add(dur, (ctx, k, t) => {
      const q = (k < 0.15 ? easeOut(k / 0.15) : 1 - easeIn((k - 0.15) / 0.85)) * (1 + Math.sin(t * 90) * 0.1), h = U * w * q, l = len * easeOut(k * 7);
      if (h <= 0) return; ctx.translate(x0, y0); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, color); g.addColorStop(0.42, '#fff'); g.addColorStop(0.58, '#fff'); g.addColorStop(0.7, color); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, -h, l, h * 2); dot(ctx, 0, 0, h * 2.4, color); dot(ctx, l, 0, h * 1.8, color);
    });
  }
  // 盤に浮かぶ紋
  function seal(x, y, r, color, dur = 0.7) {
    add(dur, (ctx, k, t) => {
      const a = Math.min(1, k * 5) * (1 - easeIn((k - 0.6) / 0.4)), R = r * U * easeOut(k * 4);
      ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = color; ctx.globalAlpha = a; ctx.lineWidth = U * 0.05;
      for (const q of [1, 0.86, 0.5]) { ctx.beginPath(); ctx.arc(0, 0, R * q, 0, TAU); ctx.stroke(); }
      for (const d of [1, -1]) { ctx.save(); ctx.rotate(t * 3 * d); for (let i = 0; i < 2; i++) { ctx.rotate(TAU / 8); ctx.strokeRect(-R * 0.58, -R * 0.58, R * 1.16, R * 1.16); } ctx.restore(); }
      ctx.rotate(-t * 2); for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.fillStyle = color; ctx.fillRect(R * 0.89, -U * 0.03, R * 0.09, U * 0.06); }
      dot(ctx, 0, 0, R * 1.1, color, a * 0.6);
    }, 'under');
  }

  // 道に沿って泳ぐ龍。at(u):u=0..1 の位置
  function serpent(at, dur, o = {}) {
    const s = (o.size || 1) * U * 0.56, len = o.len || 0.5, N = 44;
    add(dur, (ctx, k, t) => {
      const head = k * (1 + len), pts = []; let first = -1;
      for (let i = 0; i <= N; i++) { const u = head - (1 - i / N) * len; if (u < 0 || u > 1.0001) continue; if (first < 0) first = i; const [x, y] = at(u), [x2, y2] = at(Math.min(1, u + 0.01)), a = Math.atan2(y2 - y, x2 - x), w = Math.sin(u * 34 - t * 15) * s * 0.2 * Math.min(1, (N - i) / 8); pts.push([x - Math.sin(a) * w, y + Math.cos(a) * w]); }
      if (pts.length > 3) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < pts.length; i += 4) dot(ctx, pts[i][0], pts[i][1], s * 1.05, o.beast ? '#3a7aff' : '#ff5a10', 0.3); ctx.restore();
        const volt = o.beast === 'horse'; DRAGON.body(ctx, pts, f => s * (0.05 + (volt ? 0.42 : 0.33) * Math.pow((first + f * (pts.length - 1)) / N, 0.6)), { t, side: o.side || 1, lod: s > 30 ? 1 : 0, pal: volt ? DRAGON.VOLT : null });
      }
      if (head <= 1.02) {
        const u = Math.min(1, head), [x, y] = at(u), [px, py] = at(Math.max(0, u - 0.02)), a = Math.atan2(y - py, x - px);
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (Math.cos(a) < 0) ctx.scale(1, -1); (o.beast ? DRAGON.horse : DRAGON.head)(ctx, s, { t, jaw: 0.35 + Math.abs(Math.sin(t * 7)) * 0.6, lod: s > 30 ? 1 : 0 }); ctx.restore();
        burst(x, y, { n: 3, color: o.beast ? ['#fff', '#7ad8ff', '#8f7bff'] : ['#ffc24a', '#ff5a10', '#fff0b0'], v1: 3, g: -2, area: s * 0.3, r1: 0.2 });
      }
    }, o.layer || 'over');
  }
  // 光の翼
  function wings(ctx, x, y, s, open, c1, c2, t) {
    ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
    for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { ctx.save(); ctx.scale(d, 1); ctx.rotate((-0.9 + i * 0.24) * open + Math.sin(t * 9 + i * 0.4) * 0.06); const l = s * (1.75 - i * 0.16); ctx.fillStyle = i % 2 ? c1 : c2; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(l * 0.6, -s * 0.24, l, s * 0.05); ctx.quadraticCurveTo(l * 0.5, s * 0.16, 0, s * 0.1); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }

  /* ---------- 取った駒を弾き飛ばす ----------
     v: { img, img2(持ち駒の絵), flip, x, y, size, ang(飛ぶ向き), hand:[x,y], color, land } 戻り値は持ち駒に届くまでの秒数 */
  const spr = (ctx, img, x, y, s, rot, a = 1, sx = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, 1); ctx.drawImage(img, -s / 2, -s / 2, s, s); ctx.restore(); };
  function dropToHand(v, delay, from, s0 = 2.4) {
    const [hx, hy] = v.hand, [fx, fy] = from || [hx, hy - U * 5];
    add(0.3, (ctx, k) => { const q = easeIn(k), x = fx + (hx - fx) * q, y = fy + (hy - fy) * q; ctx.save(); ctx.globalCompositeOperation = 'lighter'; dot(ctx, x, y, v.size * 0.9, v.color, 0.7); ctx.restore(); spr(ctx, v.img2, x, y, v.size * (s0 + (1 - s0) * q), (1 - q) * 9 + v.rot2, 1); }, 'over', delay);
    add(0.01, () => {}, 'over', delay + 0.3);
    at(delay + 0.3, () => { ring(hx, hy, U * 1.1, v.color, 0.35, 0.14); sparks(hx, hy, 9, ['#fff', v.color]); v.land && v.land(); });
    return delay + 0.3;
  }
  const timers = [];
  const at = (delay, fn) => timers.push({ t: now + delay, fn });
  const FLING = {
    // 画面の外へ吹っ飛び、キランと光る
    star(v) {
      const c = Math.cos(v.ang), s = Math.sin(v.ang);
      const tx = c > 0 ? (W - v.x) / c : c < 0 ? -v.x / c : 1e9, ty = s > 0 ? (H - v.y) / s : s < 0 ? -v.y / s : 1e9, d = Math.min(tx, ty), T = clamp(d / (U * 26), 0.2, 0.5);
      let px = v.x, py = v.y;
      add(T, (ctx, k, t) => {
        const q = d * (0.25 * k + 0.75 * k * k) * 1.12, x = v.x + c * q, y = v.y + s * q, z = 1 + Math.sin(Math.min(1, k * 1.3) * Math.PI) * 1.5;
        for (let i = 4; i > 0; i--) spr(ctx, v.img, x - c * U * i * 0.5, y - s * U * i * 0.5, v.size * z * (1 - i * 0.08), t * 34 - i * 0.5, 0.13);
        spr(ctx, v.img, x, y, v.size * z, t * 34); dust(x, y, 1, { r1: 0.4 }); if (Math.random() < 0.7) sparks(x, y, 2, ['#fff', v.color], { angle: v.ang + Math.PI, spread: 0.4 }); px = x; py = y;
      });
      const ex = clamp(v.x + c * d, U * 0.4, W - U * 0.4), ey = clamp(v.y + s * d, U * 0.4, H - U * 0.4);
      at(T, () => { shake(9); star(ex, ey, 1.3, '#fff', v.color, 0.16); });
      at(T + 0.1, () => { SND.twinkle(); add(0.5, (ctx, k) => { const r = U * 1.8 * Math.sin(k * Math.PI); ctx.translate(ex, ey); ctx.rotate(k * 1.2); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); poly(ctx, [[0, -r * 0.07], [r, 0], [0, r * 0.07]]); ctx.fill(); } dot(ctx, 0, 0, r * 0.7, '#ffe9a0'); }); });
      return dropToHand(v, T + 0.42);
    },
    // 画面のガラスに激突する
    screen(v) {
      const mx = W / 2 + rand(-1, 1) * U, my = clamp(H * 0.45, U * 3, H - U * 3), big = Math.min(W, H) * 0.62;
      add(0.26, (ctx, k, t) => { const q = easeIn(k); spr(ctx, v.img, v.x + (mx - v.x) * k, v.y + (my - v.y) * k - Math.sin(k * Math.PI) * U, v.size + (big - v.size) * q, t * 30); }, 'top');
      at(0.26, () => { SND.glass(1.2); SND.impact(1.3); shake(24); glassCrack(mx, my, Math.min(W, H) / U * 0.42, 0.85); hitstop(0.08); });
      const tilt = rand(-0.35, 0.35), [hx, hy] = v.hand;
      add(0.42, (ctx, k) => { const w = Math.sin(Math.min(1, k * 4) * Math.PI) * 0.12; ctx.translate(mx, my + easeIn(k) * U * 0.9); ctx.rotate(tilt); ctx.scale(1 + w, 1 - w); ctx.drawImage(v.img, -big / 2, -big / 2, big, big); }, 'top', 0.26);
      add(0.34, (ctx, k) => { const q = easeIn(k), y0 = my + U * 0.9; spr(ctx, k < 0.4 ? v.img : v.img2, mx + (hx - mx) * q, y0 + (hy - y0) * q - Math.sin(k * Math.PI) * U, big + (v.size - big) * easeOut(k), tilt + (v.rot2 - tilt) * q + q * TAU); }, 'top', 0.68);
      at(1.02, () => { ring(hx, hy, U * 1.1, v.color, 0.35, 0.14); v.land && v.land(); });
      return 1.02;
    },
    // 画面の端を跳ね回る
    pinball(v) {
      let x = v.x, y = v.y, vx = Math.cos(v.ang) * U * 30, vy = Math.sin(v.ang) * U * 30, n = 0, last = 0, T = 0.75; const [hx, hy] = v.hand, m = v.size * 0.5, tail = [];
      if (Math.abs(vx) < U * 9) vx = U * 13 * (Math.random() < 0.5 ? -1 : 1); if (Math.abs(vy) < U * 9) vy = U * 13 * (vy < 0 ? -1 : 1);
      add(T, (ctx, k, t) => {
        const dt = Math.min(0.05, t - last); last = t; x += vx * dt; y += vy * dt;
        const hit = () => { SND.bounce(n++); sparks(x, y, 14, ['#fff', v.color, '#ffe08a']); star(x, y, 1.15, '#fff', v.color, 0.16); shake(8); };
        if ((x < m && vx < 0) || (x > W - m && vx > 0)) { vx = -vx; x = clamp(x, m, W - m); hit(); } if ((y < m && vy < 0) || (y > H - m && vy > 0)) { vy = -vy; y = clamp(y, m, H - m); hit(); }
        tail.push([x, y]); if (tail.length > 7) tail.shift(); tail.forEach(([a, b], i) => spr(ctx, v.img, a, b, v.size * 1.25, t * 28 - (7 - i) * 0.4, 0.05 + i * 0.03)); spr(ctx, v.img, x, y, v.size * 1.35, t * 28);
      });
      let sx, sy; at(T, () => { sx = x; sy = y; });
      add(0.28, (ctx, k, t) => { const q = easeIn(k); if (sx == null) return; spr(ctx, v.img2, sx + (hx - sx) * q, sy + (hy - sy) * q, v.size * (1.35 - 0.35 * q), (1 - q) * 14 + v.rot2); }, 'over', T);
      at(T + 0.28, () => { ring(hx, hy, U * 1.1, v.color, 0.35, 0.14); sparks(hx, hy, 9, ['#fff', v.color]); v.land && v.land(); });
      return T + 0.28;
    },
    // 天高く打ち上げられて落ちてくる
    sky(v) {
      const [hx, hy] = v.hand, T = 0.62, side = rand(-1, 1) * U;
      add(T, (ctx, k, t) => { const q = easeOut(k), x = v.x + side * k, y = v.y - q * (v.y + U * 2), z = 1 + q * 2; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * (1 - k); ctx.fillStyle = v.color; ctx.fillRect(x - U * 0.24, y, U * 0.48, v.y - y); ctx.restore(); spr(ctx, v.img, x, y, v.size * z, t * 26, 1, Math.cos(t * 19)); if (Math.random() < 0.8) sparks(x, y, 2, ['#fff', v.color], { angle: Math.PI / 2, spread: 0.5 }); });
      return dropToHand(v, T + 0.04, [hx, -U * 2], 3);
    },
    // 粉々になり、持ち駒で組み直る
    dust(v) {
      const n = 6, q = [], [hx, hy] = v.hand, sw = v.img.width / n, g = v.size / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = Math.atan2(j - 2.5, i - 2.5) + rand(-0.4, 0.4), s = rand(2, 8) * U; q.push([i, j, Math.cos(a) * s + Math.cos(v.ang) * U * 4, Math.sin(a) * s + Math.sin(v.ang) * U * 4, rand(-14, 14), rand(0, 0.14)]); }
      add(0.95, (ctx, k, t) => {
        for (const [i, j, vx, vy, r, d] of q) {
          const e = (1 - Math.exp(-t * 3.4)) / 3.4, bx = v.x + (i - 2.5) * g * (v.flip ? -1 : 1) + vx * e, by = v.y + (j - 2.5) * g * (v.flip ? -1 : 1) + vy * e + U * 2.5 * t * t, m = easeIn((t - 0.38 - d) / 0.42);
          const x = bx + (hx + (i - 2.5) * g - bx) * m, y = by + (hy + (j - 2.5) * g - by) * m; ctx.save(); ctx.translate(x, y); ctx.rotate(r * t * (1 - m) + (v.flip ? Math.PI * (1 - m) : 0) + v.rot2 * m); ctx.drawImage(v.img, i * sw, j * sw, sw, sw, -g * 0.55, -g * 0.55, g * 1.1, g * 1.1); ctx.restore();
          if (m > 0.05 && m < 0.95 && Math.random() < 0.12) burst(x, y, { n: 1, color: v.color, v1: 0.5, g: 0, l1: 0.4 });
        }
      });
      at(0.95, () => { flashDot(hx, hy, v.color); v.land && v.land(); });
      return 0.95;
    },
    // 真っ二つ
    halves(v) {
      halves(v.img, v.x, v.y, v.size, v.cut ?? v.ang + 1.2, v.flip);
      add(0.5, (ctx, k) => { const q = easeIn(k), x = v.x + (v.hand[0] - v.x) * q, y = v.y + (v.hand[1] - v.y) * q - Math.sin(k * Math.PI) * U * 1.4; ctx.globalCompositeOperation = 'lighter'; dot(ctx, x, y, U * 0.7, v.color); burst(x, y, { n: 1, color: v.color, v1: 1, g: 0 }); }, 'over', 0.3);
      at(0.8, () => { flashDot(...v.hand, v.color); v.land && v.land(); });
      return 0.8;
    },
  };
  const flashDot = (x, y, color) => { ring(x, y, U * 1.1, color, 0.35, 0.14); add(0.25, (ctx, k) => { ctx.globalCompositeOperation = 'lighter'; dot(ctx, x, y, U * 1.2 * (1 - k), color); }); };

  /* ---------- カットイン ---------- */
  function cutin(o) {
    return new Promise(resolve => {
      if (cut) cut.done();
      const dur = o.dur || 2.4;
      cut = { o, t0: now, dur, hit: 0, done: () => { cut = null; resolve(); } };
    });
  }
  const skip = () => { if (!cut) return false; if (now - cut.t0 > 0.25) cut.done(); return true; };

  function drawCut(ctx) {
    const { o, t0, dur } = cut;
    const ev = o.evolve || 0, all = now - t0;
    if (all < ev) { egg(ctx, all / ev, all, o); return; }
    if (ev && !cut.burst) { cut.burst = 1; shake(34); flash('#fff', 0.6, 0.35); o.onBurst && o.onBurst(); }
    const t = all - ev, k = t / dur;
    if (k >= 1) { cut.done(); return; }
    const inK = ev ? easeOut((t - 0.3) / 0.25) : easeOut(k / 0.12), outK = easeIn((k - 0.86) / 0.14), a = (ev ? 1 : inK) * (1 - outK);
    const big = o.motif && MOTIF[o.motif];
    ctx.save();
    ctx.globalAlpha = (big ? (ev ? 0.93 : 0.82) : 0.6) * a; ctx.fillStyle = '#07030a'; ctx.fillRect(-60, -60, W + 120, H + 120);
    ctx.globalAlpha = 1;
    if (big) { ctx.save(); ctx.globalAlpha = a; MOTIF[o.motif](ctx, clamp(k * 1.15), o.color, o.color2, t); ctx.restore(); }
    // 斜めの帯
    const bh = Math.min(H * 0.24, W * 0.42, 250);
    const by = big ? H * 0.74 : H * 0.5;
    const off = (1 - inK) * -W * 1.3 + outK * W * 1.3;
    ctx.save(); ctx.translate(W / 2 + off, by); ctx.rotate(-0.09);
    const L = W * 1.4;
    ctx.beginPath(); ctx.rect(-L / 2, -bh / 2, L, bh); ctx.save(); ctx.clip();
    const g = ctx.createLinearGradient(-L / 2, 0, L / 2, 0); g.addColorStop(0, '#0d0508'); g.addColorStop(0.45, o.color2); g.addColorStop(1, '#0d0508');
    ctx.fillStyle = g; ctx.globalAlpha = 0.94; ctx.fillRect(-L / 2, -bh / 2, L, bh);
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = o.color;
    for (let i = 0; i < 46; i++) {
      const len = 40 + (i % 6) * 50, x = L / 2 - ((i * 193.7 + t * (1500 + (i % 9) * 240)) % (L + len)), y = -bh / 2 + ((i * 61.8) % bh);
      ctx.globalAlpha = 0.25 + (i % 4) * 0.14; ctx.fillRect(x, y, len, 1 + (i % 3));
    }
    ctx.restore();
    ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.fillRect(-L / 2, -bh / 2 - 5, L, 3); ctx.fillRect(-L / 2, bh / 2 + 2, L, 3);
    ctx.fillStyle = o.edge || o.color; ctx.fillRect(-L / 2, -bh / 2 - 12, L, 5); ctx.fillRect(-L / 2, bh / 2 + 7, L, 5);
    // 駒
    const chars = [...o.text];
    const sprite = chars.length <= 3 ? o.sprite : null;
    const ps = bh * 1.05;
    const fs = Math.min(bh * 0.74, (Math.min(W, 900) * 0.94 - (sprite ? ps * 0.85 : 0)) / chars.length);
    const total = (sprite ? ps * 0.9 : 0) + fs * chars.length;
    let x = -total / 2;
    if (sprite) {
      const s = ps * (1 + (1 - back(clamp((k - (ev ? 0.14 : 0.04)) * 5))) * 1.4);
      ctx.save(); ctx.translate(x + ps * 0.42, -bh * 0.04); ctx.rotate(0.09 - 0.14 + Math.sin(t * 3) * 0.02);
      ctx.globalCompositeOperation = 'lighter'; dot(ctx, 0, 0, ps * 0.95, o.color, 0.9); ctx.globalCompositeOperation = 'source-over';
      if (o.flipFrom && !ev && k < 0.3) { const q = clamp((k - 0.1) / 0.2); ctx.scale(Math.max(0.03, Math.abs(Math.cos(q * Math.PI))), 1); ctx.drawImage(q < 0.5 ? o.flipFrom : sprite, -s / 2, -s / 2, s, s); }
      else ctx.drawImage(sprite, -s / 2, -s / 2, s, s);
      ctx.restore();
      x += ps * 0.9;
    }
    // 文字
    ctx.font = `${fs}px ${BRUSH}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    chars.forEach((ch, i) => {
      const q = (k - (ev ? 0.26 : 0.16) - i * 0.055) / 0.09;
      if (q <= 0) return;
      const s = 1 + (1 - back(clamp(q))) * 2;
      ctx.save(); ctx.translate(x + fs * (i + 0.5), 0); ctx.scale(Math.max(0.3, s), Math.max(0.3, s)); ctx.globalAlpha = clamp(q * 2);
      ctx.lineWidth = fs * 0.2; ctx.strokeStyle = '#12060a'; ctx.strokeText(ch, 0, 0);
      ctx.lineWidth = fs * 0.06; ctx.strokeStyle = o.color; ctx.strokeText(ch, 0, 0);
      ctx.fillStyle = '#fffaf0'; ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
    ctx.restore();
    ctx.restore();
    if (ev) eggBurst(ctx, t, o);
    // 文字が出そろった瞬間
    const hitAt = (ev ? 0.26 : 0.16) + chars.length * 0.055 + 0.04;
    if (!cut.hit && k > hitAt) { cut.hit = 1; shake(16); flash(o.color, 0.45, 0.3); o.onHit && o.onHit(); }
  }

  function update(t, dt) {
    now = t;
    shakeAmp *= Math.pow(0.002, dt);
    for (let i = timers.length - 1; i >= 0; i--) if (timers[i] && now >= timers[i].t) { const f = timers.splice(i, 1)[0]; f.fn(); }
    if (quakes.length) quakes = quakes.filter(q => now - q.t0 < 1.2);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (p.age >= p.life) { parts.splice(i, 1); continue; }
      const d = Math.exp(-p.drag * dt);
      p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
    }
    list = list.filter(e => (e.live ? e.live() : now - e.t0 < e.dur));
  }

  function draw(ctx, layer) {
    for (const e of list) {
      if (e.layer !== layer || now < e.t0) continue;
      const t = now - e.t0;
      ctx.save(); e.draw(ctx, clamp(t / e.dur), t); ctx.restore();
    }
    if (layer === 'over') {
      ctx.save();
      for (const p of parts) {
        const k = p.age / p.life;
        if (p.kind === 'petal') {
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1 - k; ctx.fillStyle = p.color;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore();
        } else if (p.kind === 'smoke') {
          ctx.globalCompositeOperation = 'source-over'; const r = p.r * (1 + k * 2.6);
          ctx.globalAlpha = 0.62 * (1 - k) * Math.min(1, k * 8); ctx.drawImage(puff(p.color), p.x - r, p.y - r, r * 2, r * 2);
        } else if (p.kind === 'rock') {
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1 - easeIn(k);
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); const r = p.r;
          ctx.fillStyle = '#3a1c08'; ctx.beginPath(); ctx.moveTo(-r, -r * 0.3); ctx.lineTo(-r * 0.1, -r * 0.62); ctx.lineTo(r, -r * 0.2); ctx.lineTo(r * 0.7, r * 0.55); ctx.lineTo(-r * 0.6, r * 0.6); ctx.fill();
          ctx.fillStyle = p.color; ctx.beginPath(); ctx.moveTo(-r, -r * 0.3); ctx.lineTo(-r * 0.1, -r * 0.62); ctx.lineTo(r, -r * 0.2); ctx.lineTo(r * 0.5, r * 0.2); ctx.lineTo(-r * 0.7, r * 0.25); ctx.fill();
          ctx.restore();
        } else if (p.kind === 'spark') {
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k * k; ctx.strokeStyle = p.color; ctx.lineCap = 'round'; ctx.lineWidth = p.r * (1 - k * 0.6);
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045); ctx.stroke();
        } else {
          ctx.globalCompositeOperation = 'lighter';
          dot(ctx, p.x, p.y, p.r * (1.6 - k), p.color, 1 - k * k);
        }
      }
      ctx.restore();
    }
    if (layer === 'top' && cut) drawCut(ctx);
  }

  return {
    BRUSH, rand, clamp, easeOut, easeIn, back, dot, add, shake, burst, ring, flash, ink, slash, lightning, pillar, stamp, halves, shatter, cutin, skip, update, draw, petals, slashLine, poly,
    hitstop, dim, drawDim, slow, scaleTime, zoom, applyCam, quake, hop, dust, rocks, sparks, trench, crater, focus, streaks, star, invert, screenCut, screenBreak, glassCrack, tornado, beam, seal, serpent, wings, spr, at, FLING, DUST, WOOD,
    // 必殺技の絵を、小さな枠に描く(はじめの画面用)
    motif: (g, id, w, h, k, c1, c2, t) => { const o = [W, H, U]; W = w; H = h; U = w / 9; g.save(); MOTIF[id](g, k, c1, c2, t); g.restore(); [W, H, U] = o; },
    setCanvas: c => { canvas = c; }, get now() { return now; }, get U() { return U; }, get W() { return W; }, get H() { return H; }, reduced,
    resize: (w, h, u) => { W = w; H = h; U = u; },
    clear: () => { list = []; parts = []; timers.length = 0; quakes = []; cam = dark = null; freeze = slowT = 0; if (cut) cut.done(); },
    get busy() { return !!cut; },
    get offset() { return shakeAmp > 0.4 ? [rand(-1, 1) * shakeAmp, rand(-1, 1) * shakeAmp] : [0, 0]; },
  };
})();
