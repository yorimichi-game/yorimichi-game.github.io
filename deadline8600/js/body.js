// 体の状態：体温・空腹・水分・ライフ・ストレス(表示しない)・汗。数字はすべて「ゲーム内の1時間あたり」
import { clamp, sm } from './world.js';
import { airAt, clothes, feel, soak, wearDown, V, q, cond, tentOf } from './gear.js';
export function initBody(x) {
  let vs = null, ghost = 0; const body = { now: null };
  // いまの場所の体感温度。sleep なら寝袋も足す
  const here = (sleep, effort) => { const { S, me, sky, G } = x, c = sky.c, sh = x.shel, fl = c.rain > .5 ? 0 : c.fall, te = V('tent', tentOf(G)), tq = G.camp?.fix ? 1 : q(cond(G, 'tent')), bag = V('bag', G.gear.bag); let air = airAt(me.y, S.night, c.cloud, fl, c.rain * c.fall), v = vs ?? x.env.v; if (sh === 4 && te) { air += te.warm * tq; v *= .05 + .5 * (1 - tq); } else if (sh === 2) { air += 8; v = 0; } else if (sh === 1) { air += 5; v *= .3; } else if (sh === 3) { air = 18; v = 0; }
    return { air, v, moving: !!effort, extra: sleep && bag ? bag.warm * q(cond(G, 'bag')) : 0 }; };
  const rate = (f, effort) => f >= 0 ? Math.min(8, 1 + f * .6) : f * 1.3 * (effort ? .75 : 1) * (1 - .35 * x.env.sun);
  const gain = (k, n) => { const G = x.G; if (k === 'stress') return stress(n); G[k] = clamp(G[k] + (n > 0 && (G.mad || (k === 'food' && x.high.sick())) ? n * .6 : n), 0, 100); };
  const stress = n => { const G = x.G, o = G.stress; G.stress = clamp(o + n, 0, 100); if (G.mad) return; if (o < 45 && G.stress >= 45) x.say('', '息が浅い。風の音が、誰かの声に似てきた。', 6500); else if (o < 75 && G.stress >= 75) x.say('', '後ろに、誰かがいる気がする。', 6500); if (G.stress >= 100) { G.mad = true; x.say('発狂', '考えがまとまらない。もう、元には戻らない気がする。', 9000); } };
  let warned = {}; const once = (k, on, t) => { if (on && !warned[k]) { warned[k] = true; x.say('', t, 6500); } else if (!on) warned[k] = false; };
  function tick(min, sleep, effort) {
    const G = x.G, h = min / 60, sh = x.shel, c = x.sky.c, m = G.mad ? .6 : 1; vs = vs == null ? x.env.v : vs + (x.env.v - vs) * (1 - Math.exp(-min / .5));
    const cl = clothes(G), n = body.now = feel(G, here(sleep, effort), cl), _ = sleep && (n.felt = Math.min(n.felt, 24)), F = x.fx(), out = !sh, rain = out ? c.rain * c.fall : 0, snow = out ? (1 - c.rain) * c.fall : 0;
    // 服のぬれ・汗
    const uphill = effort ? x.up || 0 : 0; soak(G, { rain, snow, ground: out && effort ? x.deep : 0, work: effort === 2 ? 1.4 : effort ? .14 + .3 * uphill : .02, felt: n.felt, heavy: F.heavy, dry: sh === 3 ? .9 : sh === 2 ? .16 : sh === 4 ? .12 : (.1 + .1 * x.env.sun) * (c.fall > .3 ? .3 : 1) }, h);
    // 傷み
    if (out) { const k = h * (.55 + (effort ? .45 : 0)) * (1 + Math.max(0, x.env.v - 8) * .05); for (const s of ['outer', 'gloves']) if (!G.off[s]) wearDown(G, s, k); if (effort) { for (const s of ['base', 'down', 'socks']) if (!G.off[s]) wearDown(G, s, h * .55); wearDown(G, 'boots', h * .9); wearDown(G, 'pack', h * .4 * F.heavy); if (G.worn) wearDown(G, 'spikes', h * (x.deep ? .9 : 2.2)); wearDown(G, 'poles', h * .7); } } if (x.dark) wearDown(G, 'lamp', h * .6);
    if (G.camp && !G.camp.fix && x.env.v > F.tentLim) { wearDown(G, 'tent', h * 30 * (x.env.v / Math.max(1, F.tentLim) - .9)); once('tent', sh === 4, '幕が大きく揺れている。この風では、テントが傷んでいく。'); }
    // 体温：火のある小屋では上がる。それ以外は、体感温度が＋なら戻り、−なら下がる
    const r = sh === 3 ? 30 : rate(n.felt, effort); G.warm = clamp(G.warm + r * (r > 0 ? m : 1) * h, 0, 100);
    G.food = clamp(G.food - 4 * (sleep ? .6 : 1) * (sh === 3 ? 1 : 1 + .5 * sm(4, 26, -n.felt)) * h, 0, 100); G.water = clamp(G.water - 6 * (sleep ? .55 : 1) * (effort === 2 ? 1.4 : 1) * (1 + .5 * G.sweat) * h, 0, 100); G.belly = Math.max(0, G.belly - min);
    // 低体温：恐れ → 1時間で低体温症 → 3時間で凍傷
    if (G.warm <= 0) { const o = G.coldMin; G.coldMin += min; if (o < 180 && G.coldMin >= 180) { G.cap = Math.max(40, G.cap - 30); x.say('凍傷', '指先の感覚がない。体力の最大値が下がった。', 8000); } } else G.coldMin = Math.max(0, G.coldMin - min * (G.warm > 25 ? 3 : 1));
    // ストレス：夜の外、吹雪、寒さ、空腹で増える。眠る、火にあたる、温かい物を飲むと減る
    stress(h * (sleep ? -9 * m : (out && x.S.night > .5 ? 2.2 : 0) + (out && c.fall > .8 ? 4.5 : 0) + (G.warm < 25 ? 4 : 0) + (G.food < 20 ? 2.5 : 0) + (G.water < 20 ? 2.5 : 0) + (n.felt < -15 ? 1.5 : 0) + (x.high.sick() ? 2.5 : 0) + (sh === 3 ? -7 * m : sh ? -1.5 : out && x.env.sun > .4 ? -.8 : .3)));
    if (G.inj) { G.inj.left -= min * (sleep ? 2 : 1) * (G.inj.splint ? 1.5 : 1); if (G.inj.left <= 0) { x.say('', `${G.inj.k === 'break' ? '骨折' : '捻挫'}が治った。もう、ふつうに歩ける。`, 6000); G.inj = null; } }
    let d = -x.high.tick(min, sleep, effort); if (G.food <= 0) d -= 3; if (G.water <= 0) d -= 8; if (G.coldMin >= 60) d -= G.coldMin >= 180 ? 12 : 6; if (!d && G.food > 25 && G.water > 25 && G.warm > 25) d = sleep ? 5 : 1.5; G.life = clamp(G.life + d * h, 0, 100);
    once('warm', G.warm < 25 && !sh, '体が冷えてきた。風をよける場所を探そう。'); once('food', G.food < 20, '腹が減って、力が入らない。'); once('water', G.water < 20, 'のどが渇いた。'); once('cold', G.warm <= 0, '震えが止まらない。早く暖まらないと危ない。');
    once('sweat', G.sweat > .42, '汗をかいている。止まると冷える。1枚脱ぐか、歩く速さを落とそう。'); once('wet', cl.p.base?.wet > .5 || cl.p.down?.wet > .5, '中の服までぬれてきた。火のそばで乾かさないと、暖かさが戻らない。'); once('old', ['base', 'down', 'outer', 'gloves', 'boots', 'tent', 'spikes', 'axes'].some(s => G.gear[s] && cond(G, s) < 45), '傷んだ装備がある。「体と装備」で確かめよう。');
    if (!sleep && G.stress > 75 && out) { ghost -= min; if (ghost < 0) { ghost = 6 + Math.random() * 14; x.haunt(); } }
    if (G.life <= 0) x.die(G.coldMin >= 60 ? '寒さに、体が耐えられなかった。' : G.water <= 0 ? '水を取らないまま、歩きすぎた。' : G.food <= 0 ? '長い空腹に、体が耐えられなかった。' : '薄い空気に、体が耐えられなかった。');
  }
  const snow = () => { const G = x.G; gain('water', 10); G.sta = Math.max(1, G.sta - 8); G.warm = Math.max(0, G.warm - 3); if (Math.random() < .22) { G.belly = 150; G.water = Math.max(0, G.water - 6); x.say('', '腹が痛む。しばらく、体力が戻りにくい。', 6000); } };
  const state = () => { const G = x.G, l = []; if (G.mad) l.push('発狂'); if (G.inj) l.push((G.inj.k === 'break' ? '骨折' : '捻挫') + (G.inj.splint ? '（固定具）' : '')); if (G.coldMin >= 180) l.push('凍傷'); if (G.coldMin >= 60) l.push('低体温症'); else if (G.warm <= 0) l.push('低体温症の恐れ'); if (G.belly > 0) l.push('腹痛'); if (x.high.state()) l.push(x.high.state()); if (G.cap < 100 && G.coldMin < 180) l.push(`体力の上限 ${Math.round(G.cap)}`); return l.join('・'); };
  return Object.assign(body, { tick, snow, state, gain, stress, feel: (sleep, effort) => { const f = feel(x.G, here(sleep, effort)); if (sleep) f.felt = Math.min(f.felt, 24); return f; } });
}
