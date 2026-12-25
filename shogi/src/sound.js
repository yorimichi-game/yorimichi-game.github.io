/* 効果音はすべてその場で合成する。
   流れ: 各音 →(歪み)→ まとめ → 軽い飽和 → 圧縮 → 出力。残響は別の道で足す */
const SND = (() => {
  const VOL = 0.95;
  let ac = null, bus = null, crunch = null, rev = null, master = null, noiseBuf = null, muted = false;
  const strings = new Map();
  const R = (a, b) => a + Math.random() * (b - a);

  function curve(drive) {
    const n = 1024, c = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(x * drive) / Math.tanh(drive); }
    return c;
  }
  function build(ctx) {
    ac = ctx; strings.clear();
    master = ac.createGain(); master.gain.value = muted ? 0 : VOL; master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -15; comp.knee.value = 10; comp.ratio.value = 5; comp.attack.value = 0.002; comp.release.value = 0.16;
    const sat = ac.createWaveShaper(); sat.curve = curve(1.7);
    const low = ac.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 130; low.gain.value = -7;
    const mid = ac.createBiquadFilter(); mid.type = 'peaking'; mid.frequency.value = 1100; mid.Q.value = 0.5; mid.gain.value = 5;
    bus = ac.createGain(); bus.gain.value = 0.95; bus.connect(low); low.connect(mid); mid.connect(sat); sat.connect(comp); comp.connect(master);
    // 小さなスピーカーでも低音が聞こえるよう、歪ませて倍音を足す
    crunch = ac.createGain(); crunch.gain.value = 1.5;
    const hard = ac.createWaveShaper(); hard.curve = curve(5);
    const tame = ac.createBiquadFilter(); tame.type = 'lowpass'; tame.frequency.value = 6500;
    const back = ac.createGain(); back.gain.value = 0.7;
    crunch.connect(hard); hard.connect(tame); tame.connect(back); back.connect(bus);
    // 広い堂のような残響
    const len = Math.round(ac.sampleRate * 2.4), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch); let lp = 0;
      for (let i = 0; i < len; i++) { const t = i / len; lp += (Math.random() * 2 - 1 - lp) * (0.55 - 0.45 * t); d[i] = lp * Math.pow(1 - t, 3.2); }
    }
    const conv = ac.createConvolver(); conv.buffer = ir;
    rev = ac.createGain(); rev.gain.value = 1; const wet = ac.createGain(); wet.gain.value = 0.85;
    rev.connect(conv); conv.connect(wet); wet.connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function unlock() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    try { build(new (window.AudioContext || window.webkitAudioContext)()); } catch (e) { ac = null; }
  }
  function route(node, o) {
    let n = node;
    if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); n.connect(p); n = p; }
    n.connect(o.hard ? crunch : bus);
    if (o.rev) { const s = ac.createGain(); s.gain.value = o.rev; n.connect(s); s.connect(rev); }
  }
  function env(g, t, vol, attack, dur, hold = 0) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    if (hold) g.gain.setValueAtTime(vol, t + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + hold + 0.01));
  }
  function tone(freq, dur, o = {}) {
    if (!ac) return;
    const t = ac.currentTime + (o.at || 0), s = ac.createOscillator(), g = ac.createGain();
    s.type = o.type || 'sine'; s.frequency.setValueAtTime(freq, t);
    if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.sweep || dur));
    if (o.detune) s.detune.value = o.detune;
    env(g, t, o.vol ?? 0.3, o.attack ?? 0.004, dur, o.hold);
    let head = s;
    if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.lq ?? 1; f.frequency.setValueAtTime(o.lp, t); if (o.lpTo) f.frequency.exponentialRampToValueAtTime(o.lpTo, t + dur); s.connect(f); head = f; }
    if (o.trem) { const l = ac.createOscillator(), lg = ac.createGain(), tg = ac.createGain(); l.type = 'square'; l.frequency.value = o.trem; lg.gain.value = 0.45; tg.gain.value = 0.55; l.connect(lg); lg.connect(tg.gain); head.connect(tg); head = tg; l.start(t); l.stop(t + dur + 0.05); }
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib; lg.gain.value = o.vibAmt ?? 60; l.connect(lg); lg.connect(s.detune); l.start(t); l.stop(t + dur + 0.05); }
    head.connect(g); route(g, o); s.start(t); s.stop(t + dur + 0.05);
  }
  function noise(dur, o = {}) {
    if (!ac) return;
    const t = ac.currentTime + (o.at || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = o.type || 'bandpass'; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(o.freq ?? 2000, t);
    if (o.mid) { f.frequency.exponentialRampToValueAtTime(o.mid, t + dur * 0.5); f.frequency.exponentialRampToValueAtTime(o.to, t + dur); }
    else if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    env(g, t, o.vol ?? 0.3, o.attack ?? 0.002, dur, o.hold);
    s.connect(f); f.connect(g); route(g, o); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  // 弦をはじく音(三味線・琴)
  function pluck(freq, o = {}) {
    if (!ac) return;
    const key = Math.round(freq) + (o.koto ? 'k' : 's');
    let b = strings.get(key);
    if (!b) {
      const sr = ac.sampleRate, n = Math.round(sr / freq), len = Math.round(sr * (o.koto ? 1.6 : 0.8));
      b = ac.createBuffer(1, len, sr); const d = b.getChannelData(0), ring = new Float32Array(n);
      let p = 0; for (let i = 0; i < n; i++) { p += (Math.random() * 2 - 1 - p) * (o.koto ? 0.35 : 0.9); ring[i] = p; }
      const damp = o.koto ? 0.4985 : 0.494;
      for (let i = 0, j = 0; i < len; i++) { const v = ring[j], nx = ring[(j + 1) % n]; d[i] = v; ring[j] = (v + nx) * damp; j = (j + 1) % n; }
      for (let i = 0; i < 200 && i < len; i++) d[len - 1 - i] *= i / 200;
      strings.set(key, b);
    }
    const t = ac.currentTime + (o.at || 0), s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = b; g.gain.value = o.vol ?? 0.5; s.connect(g); route(g, { rev: 0.25, ...o }); s.start(t);
    if (!o.koto) noise(0.03, { freq: 1500, q: 1.5, vol: (o.vol ?? 0.5) * 0.6, at: o.at });
  }

  /* ---------- 部品 ---------- */
  const kick = (at = 0, p = 1, f = 150, pan = 0) => {
    tone(f, 0.34, { to: 36, sweep: 0.16, vol: 0.85 * p, at, hard: true, pan });
    tone(f * 0.7, 0.4, { to: 34, vol: 0.7 * p, at });
    noise(0.05, { freq: 1400, q: 0.7, vol: 0.5 * p, at, pan });
  };
  const gravel = (dur, at = 0, v = 1) => { for (let t = 0; t < dur; t += R(0.012, 0.04)) noise(R(0.02, 0.05), { freq: R(350, 1700), q: 2.5, vol: R(0.15, 0.5) * v, at: at + t, pan: R(-0.5, 0.5) }); };
  const debris = (n = 9, at = 0.1, span = 0.7, v = 1) => { for (let i = 0; i < n; i++) { const f = R(500, 1900); tone(f, 0.05, { type: 'triangle', to: f * 0.7, vol: R(0.08, 0.24) * v, at: at + Math.pow(Math.random(), 1.4) * span, pan: R(-0.8, 0.8), rev: 0.2 }); } };
  const metal = (f, dur, vol, at = 0, o = {}) => [1, 1.48, 2.09, 2.76, 3.42].forEach((m, i) => tone(f * m, dur * (1 - i * 0.14), { vol: vol / (1 + i * 0.7), at, rev: 0.35, ...o }));
  const wood = (f, vol, at = 0) => { tone(f, 0.07, { type: 'triangle', to: f * 0.8, vol, at, rev: 0.12 }); noise(0.02, { freq: f * 3, q: 2, vol: vol * 0.8, at }); };

  /* ---------- 盤の音 ---------- */
  const clack = () => { noise(0.035, { freq: 3100, q: 2, vol: 0.9 }); wood(980, 0.5); tone(240, 0.12, { to: 90, vol: 0.55, hard: true }); };
  const step = (p = 1) => { clack(); kick(0.004, 0.42 * p, 130); };
  const select = () => pluck(784, { koto: true, vol: 0.4 });
  const whoosh = (at = 0, p = 1) => noise(0.34, { freq: 350, mid: 3200, to: 700, q: 1.1, vol: 0.75 * p, at, attack: 0.14, rev: 0.25 });
  const swish = (at = 0, p = 1) => noise(0.16, { freq: 1200, mid: 6500, to: 2200, q: 1.6, vol: 0.6 * p, at, attack: 0.05, rev: 0.2 });
  const taiko = (at = 0, v = 0.9) => { tone(118, 0.55, { to: 62, sweep: 0.2, vol: v, at, hard: true, rev: 0.35 }); tone(190, 0.16, { to: 110, vol: v * 0.5, at }); noise(0.05, { freq: 700, q: 0.8, vol: v * 0.7, at, rev: 0.3 }); };
  const hyoshigi = (at = 0, v = 0.9) => { tone(1950, 0.09, { type: 'triangle', vol: v, at, rev: 0.7 }); tone(2830, 0.06, { vol: v * 0.5, at, rev: 0.6 }); noise(0.015, { freq: 4500, vol: v, at }); };
  const gong = (at = 0, v = 0.5) => { [1, 1.34, 1.79, 2.41, 3.1, 3.9, 5.1].forEach((m, i) => tone(98 * m, 2.8 - i * 0.28, { vol: v / (1.2 + i * 0.55), at, attack: 0.004 + i * 0.02, rev: 0.4, type: i < 2 ? 'triangle' : 'sine' })); noise(1.4, { freq: 2600, to: 900, q: 0.5, vol: v * 0.35, at, attack: 0.12, rev: 0.4 }); };
  const horn = (at = 0) => [0, 0.42].forEach((d, i) => { for (const dt of [-9, 0, 8]) tone(i ? 233 : 175, i ? 0.95 : 0.42, { type: 'sawtooth', detune: dt, vol: 0.2, at: at + d, attack: 0.09, hold: i ? 0.4 : 0.1, lp: 500, lpTo: 1500, rev: 0.6, vib: 5, vibAmt: 14 }); });
  const shimmer = (at = 0) => [1175, 1245, 1568, 1760, 2349, 2489].forEach((f, i) => { tone(f, 0.8, { vol: 0.12, at: at + i * 0.055, rev: 0.5 }); pluck(f / 2, { koto: true, vol: 0.2, at: at + i * 0.055 }); });

  /* ---------- 衝撃 ---------- */
  // p: 0.5=軽い 1=普通 1.6=特大
  const impact = (p = 1, at = 0) => {
    const v = Math.min(1.25, 0.6 + p * 0.45);
    kick(at, v, 165); tone(82, 0.5 + p * 0.6, { to: 27, vol: v, at: at + 0.01, hard: true, rev: 0.12 });
    noise(0.06, { freq: 3000, q: 0.5, vol: v * 0.9, at, type: 'highpass' });
    noise(0.22 + p * 0.22, { freq: 1100, to: 130, q: 0.6, vol: v, at, hard: true, rev: 0.3 });
    debris(Math.round(5 + p * 8), at + 0.08, 0.35 + p * 0.4, v);
  };
  const boom = (at = 0) => impact(1.1, at);
  const explosion = (p = 1, at = 0) => {
    impact(p, at);
    noise(0.7 + p * 0.7, { type: 'lowpass', freq: 2400, to: 55, q: 0.6, vol: 1.1, at, hard: true, rev: 0.45 });
    noise(1.0 + p * 0.6, { type: 'lowpass', freq: 170, to: 45, q: 0.8, vol: 0.9, at: at + 0.05 });
    debris(16, at + 0.2, 1.1, 1);
  };
  const crack = (at = 0, v = 1) => { for (let i = 0; i < 5; i++) noise(R(0.015, 0.05), { freq: R(1300, 3800), q: 1.6, vol: 0.85 * v, at: at + i * R(0.018, 0.04), hard: true, pan: R(-0.6, 0.6), rev: 0.2 }); };
  // ドドドドッ: 1発ずつ。iが進むほど重く速く
  const dodo = (i = 0) => { const p = Math.min(1, 0.62 + i * 0.05); kick(0, p, 135 + (i % 2) * 24, (i % 2 ? 0.25 : -0.25)); noise(0.12, { freq: 1000, to: 210, q: 0.6, vol: 1.3 * p, hard: true, rev: 0.12 }); gravel(0.08, 0, 1.3); };
  const jab = (i = 0) => { swish(0, 0.5); kick(0.01, 0.62, 200 + i * 30); noise(0.07, { freq: 1700, to: 500, q: 0.9, vol: 0.9, hard: true, at: 0.01 }); };

  /* ---------- 弾き飛ばし ---------- */
  const ko = (p = 1) => { // カキーン! と飛んでいく
    metal(2250, 0.55, 0.24 * p); noise(0.03, { freq: 5200, vol: 0.9 }); impact(0.9 * p);
    tone(760, 0.75, { to: 2900, vol: 0.12, at: 0.07, attack: 0.03, vib: 13, vibAmt: 40, rev: 0.4 });
    noise(0.6, { freq: 900, to: 4500, q: 1.4, vol: 0.32, at: 0.05, attack: 0.05, rev: 0.3 });
  };
  const twinkle = (at = 0) => { tone(3136, 0.6, { vol: 0.17, at, rev: 0.8 }); tone(4186, 0.7, { vol: 0.15, at: at + 0.06, rev: 0.8 }); };
  const bounce = (i = 0) => { kick(0, 0.6, 210 + i * 40); metal(1100 + i * 240, 0.25, 0.16); };
  const glass = (p = 1) => { noise(0.3, { type: 'highpass', freq: 3600, vol: 0.9 * p, rev: 0.4 }); for (let i = 0; i < 16; i++) tone(R(2200, 7200), R(0.1, 0.4), { type: 'triangle', vol: R(0.05, 0.14) * p, at: Math.pow(Math.random(), 1.6) * 0.5, pan: R(-0.8, 0.8), rev: 0.4 }); };
  const shatter = () => { glass(); impact(0.8); };
  const thud = () => { kick(0, 0.7, 170); clack(); };

  /* ---------- 技 ---------- */
  const zing = (at = 0, v = 1) => { noise(0.1, { freq: 7500, to: 3500, q: 1.2, vol: 0.8 * v, at }); metal(1850, 0.75, 0.15 * v, at); };
  const slash = (at = 0, p = 1) => { swish(at, 1.2 * p); zing(at + 0.03, p); noise(0.18, { freq: 2600, to: 380, q: 0.8, vol: 0.95 * p, at: at + 0.03, hard: true, rev: 0.25 }); };
  const charge = (dur = 0.5) => { tone(70, dur, { type: 'sawtooth', to: 430, vol: 0.42, attack: dur * 0.85, lp: 300, lpTo: 4200, trem: 21 }); noise(dur, { freq: 260, to: 5200, q: 1.5, vol: 0.5, attack: dur * 0.88, rev: 0.2 }); tone(38, dur, { to: 62, vol: 0.6, attack: dur * 0.6, hard: true }); };
  const leap = () => { tone(180, 0.28, { to: 720, vol: 0.3, type: 'triangle' }); noise(0.4, { freq: 500, to: 3800, q: 1.2, vol: 0.7, attack: 0.05, rev: 0.3 }); kick(0, 0.6, 180); };
  const dive = (dur = 0.3) => { tone(2500, dur, { to: 260, vol: 0.26, attack: 0.03, vib: 18, vibAmt: 30, rev: 0.3 }); noise(dur, { freq: 5200, to: 420, q: 1, vol: 0.9, attack: dur * 0.75 }); tone(320, dur, { type: 'sawtooth', to: 70, vol: 0.4, attack: dur * 0.7, hard: true }); };
  const drill = (dur = 0.5) => { tone(150, dur, { type: 'sawtooth', to: 520, vol: 0.38, attack: 0.05, hold: dur * 0.7, trem: 34, hard: true, lp: 3000 }); noise(dur, { freq: 2400, to: 5200, q: 2.4, vol: 0.5, attack: 0.06, hold: dur * 0.7 }); gravel(dur, 0, 0.8); };
  const fire = (dur = 0.6) => { noise(dur, { type: 'lowpass', freq: 380, to: 2600, vol: 0.95, attack: dur * 0.3, hard: true, rev: 0.25 }); noise(dur, { freq: 900, to: 2400, q: 0.7, vol: 0.55, attack: 0.04 }); for (let i = 0; i < 9; i++) noise(0.02, { freq: R(1800, 4200), vol: R(0.2, 0.6), at: R(0, dur) }); };
  const wind = (dur = 0.6) => { noise(dur, { freq: 320, mid: 1900, to: 420, q: 3.2, vol: 1.1, attack: dur * 0.35, rev: 0.4 }); noise(dur, { freq: 800, mid: 3600, to: 700, q: 2, vol: 0.5, attack: dur * 0.4, pan: 0.5 }); };
  const beam = (dur = 0.5) => { for (const d of [-14, 0, 13]) tone(233, dur, { type: 'sawtooth', detune: d, to: 208, vol: 0.32, hold: dur * 0.5, lp: 5200, lpTo: 700, hard: d === 0, rev: 0.3 }); tone(1864, dur * 0.8, { to: 932, vol: 0.18, rev: 0.4 }); noise(dur, { freq: 3800, to: 900, q: 0.8, vol: 0.6 }); kick(0, 0.9, 180); };
  const zap = (at = 0, v = 1) => { tone(2600, 0.16, { type: 'sawtooth', to: 90, vol: 0.8 * v, at, hard: true }); noise(0.1, { type: 'highpass', freq: 2800, vol: 0.9 * v, at, rev: 0.35 }); };
  const thunder = (at = 0) => { zap(at, 1.1); zap(at + 0.07, 0.8); crack(at, 1.2); noise(1.7, { type: 'lowpass', freq: 1300, to: 48, q: 0.6, vol: 1.1, at: at + 0.05, hard: true, rev: 0.5 }); tone(58, 1.4, { to: 29, vol: 0.9, at: at + 0.04, hard: true }); for (let i = 0; i < 5; i++) noise(0.25, { type: 'lowpass', freq: R(120, 420), vol: R(0.4, 0.8), at: at + 0.3 + i * R(0.12, 0.2) }); };
  const gallop = (at = 0) => [[0, 640], [0.075, 760], [0.15, 560]].forEach(([d, f]) => { wood(f, 0.6, at + d); kick(at + d, 0.28, 140); });
  const warp = () => { tone(1400, 0.24, { type: 'triangle', to: 180, vol: 0.6, rev: 0.5 }); noise(0.26, { freq: 6000, to: 700, q: 1.4, vol: 1.1, attack: 0.03, rev: 0.4 }); };
  const chain = (at = 0) => { for (let i = 0; i < 9; i++) metal(R(1500, 2600), 0.1, 0.3, at + i * 0.028, { pan: R(-0.6, 0.6) }); };
  const coins = () => { for (let i = 0; i < 12; i++) metal(R(2300, 3400), 0.3, 0.07, i * 0.045 + R(0, 0.03), { pan: R(-0.7, 0.7) }); };
  const roar = (at = 0) => {
    for (const [f, v] of [[74, 0.5], [111, 0.34], [149, 0.24]]) tone(f, 1.4, { type: 'sawtooth', to: f * 0.72, vol: v, at, attack: 0.18, hold: 0.4, hard: true, vib: 27, vibAmt: 170, lp: 700, lpTo: 1900, lq: 3, rev: 0.4 });
    noise(1.35, { freq: 420, mid: 1500, to: 380, q: 1.1, vol: 0.85, at, attack: 0.22, hard: true, rev: 0.45 });
  };
  const neigh = (at = 0) => { // 雷鳴まじりのいななき
    for (const [f, v] of [[640, 0.34], [646, 0.26], [320, 0.3]]) { tone(f, 0.38, { type: 'sawtooth', to: f * 1.9, vol: v, at, attack: 0.05, hard: true, vib: 19, vibAmt: 130, lp: 2600, lq: 2, rev: 0.5 }); tone(f * 1.9, 0.95, { type: 'sawtooth', to: f * 0.72, vol: v, at: at + 0.3, attack: 0.03, hold: 0.2, hard: true, vib: 14, vibAmt: 210, lp: 3400, lpTo: 900, lq: 2, rev: 0.5 }); }
    noise(1.2, { freq: 900, mid: 2600, to: 600, q: 1.2, vol: 0.6, at, attack: 0.12, rev: 0.4 }); tone(82, 1.2, { type: 'sawtooth', to: 58, vol: 0.4, at, attack: 0.15, hard: true, vib: 24, vibAmt: 150, lp: 900 });
  };
  const cry = (at = 0, p = 1) => { // 鳥や狐の鋭い鳴き声
    for (const [m, v] of [[1, 0.36], [1.5, 0.16], [2.01, 0.12]]) { tone(1150 * p * m, 0.16, { type: 'sawtooth', to: 2350 * p * m, vol: v, at, attack: 0.02, lp: 5200, rev: 0.5 }); tone(2350 * p * m, 0.8, { type: 'sawtooth', to: 1250 * p * m, vol: v, at: at + 0.14, attack: 0.02, hold: 0.15, lp: 5600, lpTo: 1500, vib: 23, vibAmt: 70, rev: 0.6 }); }
    noise(0.8, { freq: 3400, to: 1500, q: 1.6, vol: 0.4, at: at + 0.05, attack: 0.05, rev: 0.4 }); swish(at, 1.2);
  };
  const heart = (at = 0, v = 1) => { kick(at, 0.8 * v, 95); kick(at + 0.13, 0.55 * v, 80); }; // ドクン
  const aura = (dur = 0.7) => { tone(55, dur, { type: 'sawtooth', to: 82, vol: 0.55, attack: dur * 0.5, lp: 400, lpTo: 1600, hard: true, trem: 14 }); noise(dur, { freq: 200, to: 1400, q: 1, vol: 0.6, attack: dur * 0.7, rev: 0.3 }); };

  /* ---------- 見せ場の曲 ---------- */
  const hitChord = (at = 0, v = 1) => { // ジャンッ!
    for (const [f, k] of [[73.4, 1], [110, 0.8], [146.8, 0.8], [220, 0.6], [293.7, 0.6], [349.2, 0.5], [440, 0.45], [587.3, 0.35]]) tone(f, 0.95, { type: 'sawtooth', detune: R(-7, 7), vol: 0.17 * k * v, at, hold: 0.12, lp: 4200, lpTo: 500, rev: 0.5 });
    taiko(at, 1.1 * v); gong(at, 0.3 * v);
  };
  const riff = (kind = 0) => { // 三味線の早弾き(都節)
    const S = [293.7, 311.1, 392, 440, 466.2, 587.3, 622.3, 784];
    const P = [[0, 0, 3, 4, 5, 4, 3, 5], [5, 4, 3, 2, 3, 4, 5, 7], [0, 2, 3, 5, 3, 5, 6, 7], [7, 5, 4, 3, 5, 4, 3, 0]][kind % 4];
    P.forEach((n, i) => { pluck(S[n], { at: i * 0.075, vol: 0.62, pan: i % 2 ? 0.2 : -0.2 }); if (i % 2 === 0) pluck(S[n] / 2, { at: i * 0.075, vol: 0.45 }); });
    taiko(0, 0.7); taiko(0.3, 0.8); taiko(0.45, 0.9);
  };
  const fanfare = () => {
    [[293.7, 0], [440, 0.13], [587.3, 0.26], [784, 0.39], [880, 0.6]].forEach(([f, a], i) => { for (const d of [-6, 6]) tone(f, i === 4 ? 1.4 : 0.35, { type: 'sawtooth', detune: d, vol: 0.17, at: a, attack: 0.015, hold: i === 4 ? 0.5 : 0.1, lp: 900, lpTo: 3800, rev: 0.4 }); taiko(a, 0.7); });
    gong(0.6, 0.45); shimmer(0.7);
  };
  const lose = () => { gong(0, 0.5); [[440, 0.1], [392, 0.55], [311.1, 1.0], [293.7, 1.45]].forEach(([f, a]) => { tone(f, 0.8, { vol: 0.26, at: a, attack: 0.08, vib: 5, vibAmt: 25, rev: 0.6 }); noise(0.6, { freq: f * 2, q: 6, vol: 0.12, at: a, attack: 0.06 }); }); };
  const start = () => { horn(0); taiko(0.95, 1.2); taiko(1.12, 0.8); taiko(1.24, 1.3); gong(0.95, 0.5); };

  const setMuted = m => { muted = m; if (master) master.gain.value = m ? 0 : VOL; };
  return { unlock, setMuted, build, clack, step, select, whoosh, swish, taiko, hyoshigi, gong, horn, shimmer, impact, boom, explosion, crack, dodo, jab, ko, twinkle, bounce, glass, shatter, thud,
    zing, slash, charge, leap, dive, drill, fire, wind, beam, zap, thunder, gallop, warp, chain, coins, roar, neigh, cry, heart, aura, hitChord, riff, fanfare, lose, start, gravel };
})();
