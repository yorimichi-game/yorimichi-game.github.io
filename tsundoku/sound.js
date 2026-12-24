/* 一生つんどく：音。効果音もBGMも、その場で合成する（音源ファイルなし） */
(function () {
  'use strict';
  let ac, out, fx, mus, noise, on = true, timer, step = 0, nextT = 0, level = 0, playing = false;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    fx = ac.createGain(); fx.gain.value = on ? 0.9 : 0; fx.connect(out);
    mus = ac.createGain(); mus.gain.value = on ? 0.3 : 0; mus.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(m, t, len, vol, type, dest, slide) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(hz(m), t); if (slide) o.frequency.exponentialRampToValueAtTime(hz(m + slide), t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(dest || fx); o.start(t); o.stop(t + len + 0.03);
  }
  function hiss(t, len, vol, f, q, type, dest, f2) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + len); b.Q.value = q || 0.8;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(dest || fx); s.start(t, Math.random() * 0.5, len + 0.05);
  }
  const go = f => (...a) => { if (ac && on) try { f(ac.currentTime, ...a); } catch (e) { /* 音が出なくても遊べる */ } };
  const S = {
    init,
    set(v) { on = v; if (ac) { fx.gain.value = v ? 0.9 : 0; mus.gain.value = v ? 0.3 : 0; } },
    level(n) { level = n; },
    ui: go(t => tone(79, t, 0.07, 0.16, 'triangle')),
    release: go(t => hiss(t, 0.22, 0.12, 900, 1, 'bandpass', null, 2600)),
    land: go((t, m) => { const k = Math.min(1, m / 5000); tone(50 - k * 8, t, 0.16 + k * 0.1, 0.55 + k * 0.3, 'sine', null, -9); hiss(t, 0.09, 0.35, 420 - k * 150, 0.7, 'lowpass'); hiss(t + 0.02, 0.13, 0.1, 3200, 0.6); }),
    gold: go((t, n) => { const r = [0, 4, 7, 12, 16]; for (let i = 0; i < 4; i++) tone(77 + (n % 3) * 2 + r[i], t + i * 0.055, 0.34, 0.15, 'triangle'); }),
    mark: go(t => { [72, 76, 79, 84, 88].forEach((m, i) => tone(m, t + i * 0.07, 0.5, 0.13, 'triangle')); }),
    save: go(t => { hiss(t, 0.4, 0.2, 500, 1.5, 'bandpass', null, 5000); [65, 72, 77, 81, 84].forEach((m, i) => tone(m, t + 0.05 + i * 0.05, 0.6, 0.14, 'triangle')); }),
    tens: go(t => { hiss(t, 0.18, 0.12, 2600, 0.7, 'bandpass', null, 5200); [65, 72, 76, 81].forEach((m, i) => { tone(m, t + 0.06 + i * 0.10, 0.9, 0.12, 'sine'); tone(m + 12, t + 0.06 + i * 0.10, 0.4, 0.035, 'triangle'); }); }),
    creak: go((t, d) => { tone(41 + Math.random() * 4, t, 0.22, 0.05 * d, 'sawtooth', null, 3); hiss(t, 0.2, 0.05 * d, 700, 9); }),
    crash: go(t => { hiss(t, 0.7, 0.3, 260, 0.5, 'lowpass'); tone(38, t, 0.7, 0.5, 'sine', null, -10); [70, 66, 63, 58].forEach((m, i) => tone(m, t + i * 0.13, 0.26, 0.1, 'triangle')); }),
    hit: go((t, v) => { v = Math.min(1, v); tone(46 + Math.random() * 10, t, 0.1, 0.35 * v, 'sine', null, -8); hiss(t, 0.06, 0.3 * v, 500 + Math.random() * 500, 0.7, 'lowpass'); }),
    page: go(t => { hiss(t, 0.16, 0.16, 2600, 0.7, 'bandpass', null, 5200); hiss(t + 0.13, 0.2, 0.12, 1500, 0.6, 'bandpass', null, 700); }),
    clear: go(t => { [65, 69, 72, 77, 72, 77, 81, 84].forEach((m, i) => { tone(m, t + i * 0.11, 0.42, 0.14, 'triangle'); tone(m - 12, t + i * 0.11, 0.42, 0.08, 'square'); }); }),
    music(p) { playing = p; if (!ac) return; clearInterval(timer); if (p) { step = 0; nextT = ac.currentTime + 0.1; timer = setInterval(sched, 90); } }
  };
  // BGM：このゲーム用に作った8小節。高く積むほど、楽器が増えて少し速くなる
  const CH = [[41, 57, 60, 65], [38, 57, 62, 65], [43, 58, 62, 67], [36, 55, 60, 64], [41, 57, 60, 65], [38, 57, 62, 65], [46, 58, 62, 65], [36, 55, 60, 64]];
  const ME = [72, 0, 69, 0, 72, 74, 72, 0, 69, 0, 65, 0, 69, 70, 69, 0, 67, 0, 70, 0, 74, 0, 72, 70, 72, 0, 67, 0, 64, 0, 67, 0, 72, 0, 69, 0, 72, 74, 77, 0, 74, 0, 69, 0, 74, 72, 69, 0, 70, 0, 74, 0, 72, 0, 70, 67, 69, 67, 64, 0, 65, 0, 0, 0];
  function sched() {
    if (!playing || !ac || document.hidden) { if (ac) nextT = Math.max(nextT, ac.currentTime + 0.1); return; }
    if (nextT < ac.currentTime - 0.3) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.25) {
      const e = 60 / Math.min(138, 104 + level * 0.5) / 2, i = step % 64, c = CH[i >> 3], b = i & 7;
      if (on) {
        if (b === 0 || b === 4) tone(c[0] + (b ? 7 : 0), nextT, 0.34, 0.5, 'triangle', mus);
        if (b === 2 || b === 6) for (let k = 1; k < 4; k++) tone(c[k], nextT, 0.13, 0.15, 'triangle', mus);
        if (level >= 5 && ME[i]) { tone(ME[i], nextT, 0.24, 0.22, 'triangle', mus); tone(ME[i] + 12, nextT, 0.1, 0.05, 'sine', mus); }
        if (level >= 15) hiss(nextT, 0.035, b % 2 ? 0.1 : 0.05, 7000, 1, 'highpass', mus);
        if (level >= 30) tone(c[1 + (i * 2) % 3] + 12, nextT + e / 2, 0.1, 0.09, 'square', mus);
      }
      nextT += e; step++;
    }
  }
  window.Snd = S;
})();
