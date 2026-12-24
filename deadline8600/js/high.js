// 高い所の体：順応、高山病、酸素ボンベ
import { M } from './peaks.js';
import { clamp } from './world.js';
import { V, q, cond } from './gear.js';
const FULL = 720; // ボンベ1本＝低い流量で12時間（分）。高い流量は2倍の速さで減る
export function initHigh(x) {
  const h = {}, G = () => x.G, on = () => !!M.c.hi, mask = () => V('o2', G().gear?.o2), told = {};
  h.on = on; h.has = () => on() && !!mask(); h.flow = () => h.has() && G().o2m > 0 ? G().o2f || 0 : 0;
  // 体が感じる標高
  h.eff = (y = x.me.y) => { const f = on() ? h.flow() : 0; return f && y > 5000 ? Math.max(5000, y - [0, 1300, 2100][f] * mask().eff / 100 * q(cond(G(), 'o2'))) : y; };
  const over = () => Math.max(0, (h.eff() - G().acc - 500) / 1000);
  h.speed = () => on() ? clamp(1 - .055 * Math.max(0, h.eff() - 4000) / 1000 - .1 * over() - (G().ams > 55 ? .12 : 0), .42, 1) : 1;
  h.toil = () => { const y = h.eff(); return 1 + .25 * clamp((y - 1500) / 1000, 0, 1.5) + .12 * Math.max(0, y - 3000) / 1000; };
  h.rest = () => on() ? 1 / (1 + Math.max(0, h.eff() - 4500) / 1000 * .24) : 1;
  h.cap = () => !on() ? 1 : G().ams >= 80 ? .5 : G().ams >= 55 ? .7 : G().ams >= 30 ? .88 : 1;
  h.sick = () => on() && G().ams >= 55;
  h.state = () => { const a = on() ? G().ams : 0; return a >= 80 ? '重い高山病' : a >= 55 ? '高山病' : a >= 30 ? '頭痛' : ''; };
  h.set = f => { const g = G(); if (!h.has()) return; if (f && !(g.o2m > 0) && !swap()) { g.o2f = 0; return x.say('', M.c.team ? 'つなぐボンベがない。シェルパから受け取れる。' : 'つなぐボンベがない。', 4000); } g.o2f = f; x.audio.step(true); x.say('', ['酸素を止めた。', '酸素を低い流量で吸う。', '酸素を高い流量で吸う。減りは2倍になる。'][f], 3200); ui(); x.save(); };
  h.cycle = () => h.set(((G().o2f || 0) + 1) % 3);
  const swap = () => { const g = G(); if (!(g.it.o2b > 0)) return false; g.it.o2b--; g.o2m = FULL * mask().save / 100; x.say('', `ボンベを換えた。手元に残り${g.it.o2b}本。`, 4500); return true; }; h.swap = swap;
  h.left = () => { const g = G(), m = mask(); return m ? g.o2m / (FULL * m.save / 100) : 0; };
  const once = (k, c, t, hd = '') => { if (c && !told[k]) { told[k] = 1; x.say(hd, t, 7500); } else if (!c) told[k] = 0; };
  h.tick = (min, sleep, effort) => {
    if (!on()) return 0; const g = G(), H = min / 60, y = x.me.y, f = h.flow(); let hurt = 0;
    if (f) { g.o2m = Math.max(0, g.o2m - min * f); x.wearDown('o2', H * .5); if (g.o2m <= 0 && !swap()) { g.o2f = 0; x.say('酸素が切れた', '息を吸っても、吸った気がしない。', 7000); } }
    const ye = h.eff(), d = ye - g.acc; g.acc = Math.min(7300, g.acc + clamp(d, 0, 1500) * (sleep ? .1 : .035) * H);
    if (d > 450) g.ams = Math.min(100, g.ams + (d - 450) / 1000 * 9 * (effort ? 1.2 : 1) * H); else if (d < 300) g.ams = Math.max(0, g.ams - (sleep ? 9 : 4.5) * H * (1 + clamp(-d / 800, 0, 1)));
    once('a1', g.ams >= 30, '頭が痛む。体が、この高さに慣れていない。眠るか、下りるかで治る。'); once('a2', g.ams >= 55, '吐き気がする。食べても力にならない。これ以上は、上がらないほうがいい。', '高山病'); once('a3', g.ams >= 80, '胸の奥で、水の音がする。いますぐ下りないと、命が危ない。', '重い高山病');
    if (g.ams >= 80) hurt += 7; if (y > 7900 && !f) { hurt += 2.5; once('dz', true, '酸素なしでは、立っているだけで体が壊れていく。', '八千メートル'); }
    return hurt;
  };
  h.pill = () => { G().it.pill--; G().ams = Math.max(0, G().ams - 32); x.say('', '薬を飲んだ。頭の痛みが、少し引いていく。', 4000); };
  const ui = h.ui = () => { const b = document.querySelector('#bO2'), g = G(); b.hidden = !h.has(); if (b.hidden) return; b.textContent = '酸素 ' + ['止', '低', '高'][h.flow()] + (g.it.o2b ? `・予備${g.it.o2b}` : ''); b.setAttribute('aria-pressed', !!h.flow()); };
  document.querySelector('#bO2').onclick = e => { e.currentTarget.blur(); if (!x.paused) h.cycle(); };
  return h;
}
