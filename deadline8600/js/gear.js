// 装備と持ち物：一つずつの性能、体感温度の計算、傷みとぬれ
import { M } from './peaks.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export const yen = n => '¥' + Math.round(n).toLocaleString();
// ---------- ウェア [名前, 値段, 重さkg, 防寒℃, 防風%, 防水%, 透湿%, 耐久, 説明] ----------
const wear = (id, n, must, t, l) => ({ id, n, must, t, g: 'wear', v: l.map(([n, p, w, warm, wind, water, br, dur, t]) => ({ n, p, w, warm, wind, water, br, dur, t })) });
const tool = (id, n, must, t, k, l) => ({ id, n, must, t, g: 'tool', v: l.map(a => { const o = { n: a[0], p: a[1], w: a[2], dur: a[3], t: a.at(-1) }; k.forEach((x, i) => o[x] = a[4 + i]); return o; }) });
export const CAT = [
  wear('base', 'ベースレイヤー', 1, '肌に着る。汗を外へ逃がす役目', [
    ['綿の肌着上下', 2500, .45, 1.5, 0, 0, 20, 40, '安い。汗を吸うと乾かず、体を冷やす'], ['化繊ベースレイヤー', 6000, .3, 2, 5, 10, 85, 65, '汗がすぐ乾く。よく動く日に向く'], ['メリノウール中厚', 14000, .4, 3.2, 5, 15, 72, 45, '暖かい。擦れには弱い'], ['二層構造ベースレイヤー', 24000, .32, 3.6, 10, 25, 92, 70, '暖かさと乾きやすさを両立する']]),
  wear('down', '防寒着', 0, '中に着る。暑いときは脱いで、ザックにしまえる', [
    ['フリース', 7000, .5, 3, 10, 5, 90, 85, 'よく蒸れを逃がす。歩きながら着られる'], ['化繊中綿ジャケット', 15000, .55, 4.6, 35, 40, 60, 65, 'ぬれにくく、扱いやすい'], ['軽量ダウン', 26000, .3, 5.6, 40, 10, 45, 35, '軽くて暖かい。ぬれに弱い'], ['厚手ダウンパーカ', 46000, .65, 8.6, 55, 20, 38, 50, 'とても暖かい。歩くと暑すぎることがある']]),
  wear('outer', 'アウター上下', 1, '風と雪を防ぐ', [
    ['ウインドシェル', 14000, .45, .8, 60, 15, 78, 35, '軽くて蒸れない。雪や雨は通す'], ['レインウェア', 22000, .7, 1.2, 75, 75, 45, 45, '雨に強い。冬山では風をやや通す'], ['ハードシェル', 38000, 1, 2, 90, 88, 58, 75, '冬山の標準'], ['厳冬期用ハードシェル', 72000, 1.15, 3, 97, 96, 74, 95, '吹雪の中でも動ける']]),
  wear('gloves', '手袋', 0, 'ないと手から冷え、壁での握力も落ちる', [
    ['毛糸の手袋', 1500, .08, .5, 10, 5, 80, 30, '安い。ぬれるとすぐ冷える'], ['化繊の二重手袋', 6000, .2, 1.1, 60, 50, 55, 55, 'ひととおり使える'], ['冬用グローブ', 14000, .25, 1.9, 85, 85, 60, 75, '指が動かしやすく、壁に向く'], ['厳冬期用ミトン', 22000, .35, 3, 96, 92, 40, 85, 'いちばん暖かい。指先の作業は苦手']]),
  wear('socks', 'ソックス', 0, '靴の中の汗を吸う', [
    ['綿のソックス', 500, .07, .3, 0, 0, 20, 30, '汗でぬれたままになる'], ['化繊ソックス', 1800, .07, .7, 0, 10, 88, 60, '乾きが早い'], ['厚手ウールソックス', 3200, .12, 1.2, 0, 15, 70, 50, '冬の定番'], ['二枚重ねウールソックス', 5800, .2, 1.8, 5, 25, 62, 70, 'いちばん暖かい']]),
  wear('boots', '登山靴', 1, '足の冷えと、滑りやすさが変わる', [
    ['夏用登山靴', 18000, 1.2, .7, 50, 50, 65, 50, '軽い。雪の上では冷えて、滑りやすい'], ['三季用登山靴', 28000, 1.6, 1.4, 70, 72, 52, 65, '短い日程ならつかえる'], ['冬用登山靴', 42000, 1.9, 2.6, 90, 90, 42, 85, '保温材入り。アイゼンがしっかり付く'], ['二重靴', 78000, 2.3, 4.2, 100, 96, 36, 95, '夜を越す登山向き。重い']]),
  tool('pack', 'ザック', 1, '楽に背負える重さが変わる', ['cf'], [
    ['30Lデイパック', 9800, .8, 40, 10, '小さい。日帰り向き'], ['45L登山ザック', 18000, 1.8, 65, 14, '冬の小屋泊まりに足りる'], ['50L軽量ザック', 32000, 1.1, 40, 15, '軽いが、生地が薄い'], ['70L遠征ザック', 42000, 2.2, 95, 18, '重い荷物でも腰で支えられる']]),
  tool('tent', 'テント', 0, '小屋のない所でも眠れる。平らな場所に張る', ['warm', 'lim', 'time'], [
    ['ツェルト', 12000, .4, 35, 2, 9, 10, '布一枚の簡易テント。非常用'], ['三季用テント', 24000, 1.6, 50, 4, 14, 20, '森や谷でなら十分'], ['山岳テント', 42000, 1.9, 80, 6, 21, 15, '稜線でも張れる'], ['冬山用テント', 68000, 2.6, 100, 9, 30, 25, '吹雪の中でも張れる。重い']]),
  tool('bag', '寝袋', 0, '眠るときの体感温度を上げる', ['warm'], [
    ['化繊三季用', 12000, 1.6, 75, 8, 'かさばる。小屋でなら足りる'], ['ダウン三季用', 22000, 1, 50, 12, '軽い。真冬の外では寒い'], ['冬用ダウン', 47000, 1.3, 55, 20, '冬のテント泊向き'], ['厳冬期用ダウン', 78000, 1.7, 65, 28, '稜線の夜も眠れる']]),
  tool('spikes', 'アイゼン', 0, '登れる雪の角度が変わる', ['ang', 'hold'], [
    ['6本爪', 6000, .5, 50, 42, 1, '登山道だけなら使える'], ['10本爪', 12000, 1, 65, 50, 1, '尾根の道に足りる'], ['12本爪', 20000, .9, 75, 52, .95, '急な雪にも強い'], ['縦爪12本', 34000, 1, 85, 54, .86, '前の爪が氷に刺さり、壁で腕が楽になる']]),
  tool('axes', 'ピッケル2本', 0, '壁を登れる。滑ったときに体を止める', ['arm', 'brake'], [
    ['縦走用ピッケル', 22000, 1.1, 70, 1, .14, '頑丈で、壁もひととおり登れる'], ['軽量アルミピッケル', 27000, .6, 30, 1.12, .1, 'とても軽い。硬い氷ではすぐ傷む'], ['登攀用アックス', 40000, 1.2, 85, .84, .17, '曲がった柄で、氷に深く刺さる'], ['カーボンアックス', 58000, .8, 60, .74, .18, '軽くて、腕が疲れにくい']]),
  tool('poles', 'トレッキングポール', 0, '登りの体力を節約する', ['ease'], [
    ['アルミポール', 6000, .5, 65, 13, '曲がっても使える'], ['カーボンポール', 12000, .3, 35, 18, '軽い。折れやすい'], ['強化ポール', 18000, .45, 95, 24, '体重をしっかり預けられる']]),
  tool('lamp', 'ヘッドライト', 0, '夜と暗い所を照らす', ['far'], [
    ['小型ライト', 4000, .06, 50, 32, '足もとが見える程度'], ['登山用ライト', 10000, .1, 70, 65, '夜の道でも先が読める'], ['高出力ライト', 17000, .16, 90, 105, '吹雪の夜でも頼れる']]),
  tool('stove', 'バーナー', 0, '外で雪を溶かし、温かい物を作れる', ['time', 'lim'], [
    ['アルコールバーナー', 4000, .15, 60, 25, 5, '軽くて安い。風に弱い'], ['ガスバーナー', 9000, .35, 65, 15, 9, '扱いやすい'], ['風防付きガスバーナー', 16000, .45, 75, 8, 15, '風の中でも早く沸く'], ['液体燃料バーナー', 24000, .7, 95, 6, 24, '寒さにも風にも強い']])];
export const WEAR = ['base', 'down', 'outer', 'gloves', 'socks', 'boots'], C = Object.fromEntries(CAT.map(c => [c.id, c]));
// 高い山だけの物。m は、いくつ目の山から選べるか
CAT.push(Object.assign(tool('har', 'ハーネス一式', 0, '固定ロープを速く登る。シェルパとロープを結べば、クレバスでも止まる', ['up'], [
  ['簡易ハーネス', 7000, .5, 50, 15, 'ヘルメットつき。ロープに体をつなぐだけ'], ['登攀用ハーネス', 16000, .7, 75, 30, '腰と太ももで支える。長い登りでも痛くない'], ['登高器つきハーネス', 32000, 1.1, 90, 55, 'ロープをつかんで引き上げる道具つき。急な所ほど差が出る']]), { m: 2 }),
Object.assign(tool('o2', '酸素マスク', 0, 'ボンベとつないで吸う。体が感じる標高が下がる', ['eff', 'save'], [
  ['中古のマスク', 45000, .9, 50, 75, 100, '安い。すきまから漏れる'], ['標準マスク', 80000, .8, 75, 100, 100, '遠征でいちばん使われている'], ['呼吸連動マスク', 140000, .9, 70, 100, 145, '吸ったときだけ流れる。ボンベが長もちする']]), { m: 3 }));
for (const c of CAT) C[c.id] = c;
const add = (id, o) => CAT.find(c => c.id === id).v.push({ ...o, m: 3 });
add('down', { n: 'ダウンスーツ', p: 150000, w: 2.1, warm: 12.5, wind: 88, water: 45, br: 45, dur: 70, t: '上下がつながった服。八千メートルの夜でも動ける。低い所では暑すぎる' }); add('gloves', { n: '高所用ミトン', p: 40000, w: .5, warm: 4.4, wind: 98, water: 94, br: 40, dur: 85, t: '指を凍傷から守る。細かい作業はできない' });
add('boots', { n: '高所靴', p: 150000, w: 2.9, warm: 6.4, wind: 100, water: 98, br: 35, dur: 95, t: '三重の靴。ひざ下までおおう。重いが、足の指を失わずにすむ' }); add('bag', { n: '高所用ダウン', p: 110000, w: 2, dur: 65, warm: 34, t: 'マイナス四十度の夜でも眠れる' });
// ---------- 数で持つ物：e は効果。hot は湯がいる物 ----------
export const ITEMS = [
  { id: 'bar', n: '行動食', g: 'food', p: 600, w: .2, max: 20, e: { food: 20, stress: -1 } }, { id: 'yokan', n: 'ようかん', g: 'food', p: 250, w: .06, max: 12, e: { food: 7, stress: -3 }, t: '凍りにくい' }, { id: 'choco', n: '板チョコ', g: 'food', p: 300, w: .05, max: 12, e: { food: 10, stress: -5 } }, { id: 'nuts', n: 'ナッツ', g: 'food', p: 700, w: .1, max: 10, e: { food: 20, water: -3 }, t: '軽くて腹にたまる。のどが渇く' },
  { id: 'rice', n: 'アルファ米', g: 'food', p: 500, w: .1, max: 10, hot: 1, e: { food: 26, water: 6, warm: 6, stress: -6 } }, { id: 'soup', n: 'みそ汁', g: 'food', p: 150, w: .02, max: 12, hot: 1, e: { food: 3, water: 16, warm: 8, stress: -6 } },
  { id: 'coffee', n: 'コーヒー', g: 'food', p: 200, w: .02, max: 12, hot: 1, e: { water: 14, warm: 8, stress: -16 }, t: '気持ちがいちばん落ち着く' }, { id: 'cocoa', n: 'ココア', g: 'food', p: 250, w: .04, max: 12, hot: 1, e: { food: 7, water: 14, warm: 11, stress: -10 } },
  { id: 'fuel', n: '燃料（1回分）', g: 'gear', p: 500, w: .1, max: 15, t: 'バーナー1回分' }, { id: 'piton', n: 'ハーケン', g: 'gear', p: 1500, w: .12, max: 30, t: '壁で打つと休める' }, { id: 'rope', n: 'ロープ50m', g: 'gear', p: 18000, w: 3.2, max: 3, t: 'ハーケンとつなぐと、落ちても止まる。壁に張り残せる' },
  { id: 'aid', n: '救急セット', g: 'gear', p: 5000, w: .4, max: 3, t: 'ライフ＋40。足のけがの治りも早まる' }, { id: 'kit', n: '修理キット', g: 'gear', p: 3000, w: .2, max: 5, t: '山の中で、装備1つの耐久を35戻す' },
  { id: 'bell', n: '熊鈴', g: 'guard', p: 1500, w: .05, max: 1, t: '歩くと鳴り、熊のほうから離れていく。狼にはあまり効かない' }, { id: 'spray', n: '熊よけスプレー', g: 'guard', p: 8000, w: .35, max: 3, t: 'カプサイシンの刺激で、熊も狼も逃げる。1本で1回、届くのは約8m。向かい風だと自分にかかる' }, { id: 'bang', n: '爆竹', g: 'guard', p: 900, w: .03, max: 6, t: '音で獣を散らす。熊には効かないことがある。吹雪では湿りやすい' }, { id: 'flare', n: '発炎筒', g: 'guard', p: 2500, w: .2, max: 4, t: '火をきらって、獣が近寄れなくなる。約1分半燃える' },
  { id: 'wood', n: '木', g: 'find', p: 0, w: .4, max: 9, t: '3本で固定具を作れる' }, { id: 'splint', n: '固定具', g: 'find', p: 0, w: .8, max: 2, t: '足のけがに使うと、歩く速さが75%まで戻る' },
  { id: 'o2b', n: '酸素ボンベ', g: 'gear', p: 80000, w: 4, max: 8, m: 3, sup: 1, t: '低い流量で12時間、高い流量で6時間もつ。シェルパが運ぶので、荷物の重さには入らない' }, { id: 'pill', n: '高山病の薬', g: 'gear', p: 2500, w: .02, max: 5, m: 2, t: '頭痛と吐き気をやわらげる。治すには、下りるしかない' }, { id: 'beacon', n: '雪崩装備', g: 'gear', p: 35000, w: 1.6, max: 1, m: 2, t: '電波の発信機とスコップ。雪崩に埋まったとき、見つけてもらえる' },
  { id: 'fore', n: '天気予報の契約', g: 'svc', p: [0, 12000, 50000], w: 0, max: 1, m: 2, t: '山のどこにいても、無線で予報と雪崩の危険度を聞ける' }, { id: 'resc', n: '救助の契約', g: 'svc', p: [0, 40000, 100000], w: 0, max: 1, m: 2, t: '力尽きたとき、一度だけ助けが来る。装備を持ったまま、ふもとからやり直せる' }, { id: 'meal', n: '食堂の契約', g: 'svc', p: 30000, w: 0, max: 1, m: 3, t: 'ベースキャンプと第二キャンプで、温かい食事が何度でもとれる' },
  { id: 'bino', n: '双眼鏡', g: 'gear', p: 8000, w: .3, max: 1, t: '斜面の角度と距離を調べ、印をつける' }, { id: 'cam', n: 'カメラ', g: 'gear', p: 25000, w: .6, max: 1, t: '撮影の依頼が資金になる' }];
export const I = Object.fromEntries(ITEMS.map(i => [i.id, i])), have = (G, k) => (k === 'bar' ? G.bars : G.it[k]) || 0, give = (G, k, n) => { if (k === 'bar') G.bars += n; else G.it[k] = (G.it[k] || 0) + n; };
const sg = (v, u = '') => (v > 0 ? '＋' : '−') + Math.abs(v) + u;
export const effects = i => { const e = i.e || {}, l = []; if (e.food) l.push('空腹 ' + sg(e.food)); if (e.water) l.push('水分 ' + sg(e.water)); if (e.warm) l.push('体温 ' + sg(e.warm)); if (e.stress) l.push('ストレス ' + sg(e.stress)); if (i.hot) l.push('湯が必要'); if (i.w) l.push(i.w + 'kg'); return l.join('　') + (i.t ? (l.length ? '。' : '') + i.t : ''); };
// ---------- 性能の取り出し ----------
export const price = i => Array.isArray(i.p) ? i.p[M.n - 1] : i.p, cats = () => CAT.filter(c => (c.m || 1) <= M.n), vars = c => c.v.filter(v => (v.m || 1) <= M.n), items = g => ITEMS.filter(i => i.g === g && (i.m || 1) <= M.n), tentOf = G => G.camp?.n || G.gear.tent;
export const V = (s, n) => n ? C[s].v[n - 1] : null, cond = (G, s, n = G.gear[s]) => G.own?.[s]?.[n] ?? 100, q = c => c >= 60 ? 1 : .4 + .6 * c / 60; // 耐久が60を切ると性能が落ち、0で4割
const on = (G, s) => G.gear[s] && !G.off?.[s];
export const wearDown = (G, s, k) => { const n = G.gear?.[s]; if (!n || !(k > 0)) return; const o = (G.own[s] ||= {}); o[n] = Math.max(0, (o[n] ?? 100) - k * 60 / V(s, n).dur); }; // k：耐久60の物が減る量
export const weightOf = (G, it, cups = 4) => CAT.reduce((w, c) => { const v = c.id === 'tent' && G.camp && !G.camp.fix ? null : V(c.id, G.gear[c.id]); return w + (v ? v.w * (c.g === 'wear' && !G.off?.[c.id] ? .5 : 1) : 0); }, 0) + ITEMS.reduce((w, i) => w + (i.sup && it.shop ? 0 : (it[i.id] || 0) * i.w), 0) + cups * .5;
export const kg = G => weightOf(G, { ...G.it, bar: G.bars }, G.cups);
export function fx(G) {
  if (!G.gear) G = { gear: {}, it: {}, bars: 0, cups: 0, own: {} }; const v = s => V(s, G.gear[s]), Q = s => q(cond(G, s)), k = kg(G), cf = v('pack') ? v('pack').cf * (.6 + .4 * Q('pack')) : 8, o = Math.max(0, k - cf), hv = Math.max(0, o - 7), ax = v('axes'), sp = v('spikes'), po = v('poles'), la = v('lamp'), st = v('stove'), te = v('tent'), gl = on(G, 'gloves') ? [1.18, 1, .82, 1.06, 1.16][G.gear.gloves - 1] * (1 + .25 * (G.wet?.gloves || 0)) : 1.35;
  return { kg: k, comfort: Math.round(cf * 10) / 10, asc: v('har') ? 1 + v('har').up / 100 * Q('har') : 1, deg: [0, -1, 0, 1, 2, 1][G.gear.boots || 0] + (G.worn && sp ? sp.ang - 50 - 5 * (1 - Q('spikes')) : 0), poles: po ? 1 - po.ease / 100 * Q('poles') : 1, arm: gl * (ax ? ax.arm * (1 + .5 * (1 - Q('axes'))) : 1.3) * (sp && G.worn ? sp.hold : 1.15), brake: ax ? ax.brake * Q('axes') : 0, lamp: la ? la.far * Q('lamp') : 0, burn: st ? Math.round(st.time / Q('stove')) : 0, burnLim: st ? st.lim * Q('stove') : 0, tentLim: te ? te.lim * Q('tent') : 0, slow: Math.max(.45, 1 - .015 * Math.min(o, 7) - .03 * hv), heavy: 1 + .03 * Math.min(o, 7) + .06 * hv };
}
// ---------- 体感温度 ＝ 外気温 ＋ 風冷え ＋ 服 ＋ 汗冷え ----------
export const airAt = (y, night, cloud, fall, rain) => M.c.air[1] - (y - M.c.air[0]) * .0065 - night * (10 - 4 * sm(.6, 1, cloud)) + (rain ? 5 * rain : -7 * sm(.3, 1, fall));
// 風冷え：気象で使う体感温度の式（JAG/TI）。v は m/s
export const windChill = (T, v) => { const f = V => { const p = V ** .16; return 13.12 + .6215 * T - 11.37 * p + .3965 * T * p - T; }, V = v * 3.6; return Math.min(0, V < 5 ? f(5) * V / 5 : f(V)); };
const part = (G, s) => { const v = on(G, s) && V(s, G.gear[s]); if (!v) return null; const k = q(cond(G, s)), w = clamp(G.wet?.[s] || 0, 0, 1); return { warm: v.warm * k * (1 - .95 * w), wind: v.wind / 100 * k, water: v.water / 100 * k, br: v.br / 100 * (1 - .3 * w), wet: w, full: v.warm }; };
export function clothes(G) {
  const p = Object.fromEntries(WEAR.map(s => [s, part(G, s)])), w = (s, k = 1) => 1 - (p[s]?.wind || 0) * k, b = s => p[s] ? p[s].br : 1;
  return { p, warm: WEAR.reduce((a, s) => a + (p[s]?.warm || 0), 0), wind: 1 - (.78 * w('outer') * w('down', .6) * w('base', .3) + .1 * w('gloves') + .12 * w('boots') * w('socks', .5)), br: .85 * b('base') ** .3 * b('down') ** .3 * b('outer') ** .4 + .15 * Math.sqrt(b('boots') * b('socks')) };
}
// a: { air, v, moving, extra(寝袋の℃) }
export function feel(G, a, c = clothes(G)) { const chill = windChill(a.air, a.v) * (1 - c.wind), cloth = c.warm + (a.extra || 0), sweat = -14 * (G.sweat || 0) * (a.moving ? .4 : 1) * (1 + .5 * Math.min(1, a.v / 15) * (1 - c.wind)); return { air: a.air, chill, cloth, sweat, felt: a.air + chill + cloth + sweat }; }
// ぬれと汗。e: { rain, snow, ground, work, felt, dry, heavy }  h: 時間
export function soak(G, e, h) {
  const c = clothes(G), p = c.p, wet = (G.wet ||= {}), S = G.sweat || 0, prod = e.work * clamp(.55 + e.felt / 25, .3, 2) * (e.heavy || 1), ev = .15 + .9 * c.br; G.sweat = clamp(S + (prod * (1 - S) - ev * S) * h, 0, 1);
  const add = (s, v) => { if (p[s]) wet[s] = clamp((wet[s] || 0) + (v - e.dry * (.35 + p[s].br)) * h, 0, 1); }, nb = (s, k = .75) => 1 - k * (p[s]?.br || 0), ext = e.rain * 1.1 + e.snow * .42;
  let f = ext; const into = {}; for (const s of ['outer', 'down', 'base']) if (p[s]) { into[s] = f * (1 - p[s].water); f = into[s] * (.3 + .7 * p[s].wet); }
  add('outer', (into.outer || 0) + S * .15 * nb('outer')); add('down', (into.down || 0) + S * .5 * nb('outer') * (p.outer ? 1 : .4)); add('base', (into.base || 0) + S * nb('base'));
  const g = (e.ground * .3 + ext * .3) * (1 - (p.boots?.water || 0)); add('boots', g + S * .15 * nb('boots')); add('socks', g * (.3 + .7 * (p.boots?.wet ?? 1)) + S * .8 * nb('socks')); add('gloves', (ext * .8 + e.ground * .1) * (1 - (p.gloves?.water || 0)) + S * .15);
  for (const s of WEAR) if (!p[s] && wet[s]) wet[s] = Math.max(0, wet[s] - e.dry * .3 * h);
}
// ---------- 組み合わせと、以前の記録の引き継ぎ ----------
export const budget = G => M.c.money + (G.prize || 0), presets = () => [PRESET, PRESET2, PRESET3][M.n - 1];
const PRESET2 = {
  ice: { n: '氷河をまわる', gear: { base: 3, down: 2, outer: 3, gloves: 3, socks: 3, boots: 3, pack: 4, tent: 3, bag: 3, spikes: 3, axes: 1, poles: 2, lamp: 2, stove: 3, har: 1 }, it: { bar: 8, choco: 4, rice: 3, soup: 3, coffee: 3, fuel: 8, piton: 4, aid: 1, pill: 2, beacon: 1, bang: 2, bino: 1, cam: 1 } },
  rail: { n: 'トンネルを抜ける', gear: { base: 3, down: 3, outer: 3, gloves: 2, socks: 3, boots: 3, pack: 3, tent: 1, bag: 3, spikes: 3, axes: 1, poles: 2, lamp: 3, stove: 2, har: 2 }, it: { bar: 7, nuts: 3, choco: 4, soup: 2, coffee: 3, fuel: 6, aid: 1, pill: 3, beacon: 1, bino: 1, cam: 1 } },
  wall: { n: '北壁に挑む', gear: { base: 3, down: 2, outer: 3, gloves: 3, socks: 3, boots: 3, pack: 3, tent: 1, bag: 3, spikes: 4, axes: 3, poles: 0, lamp: 2, stove: 3, har: 2 }, it: { bar: 7, choco: 5, nuts: 3, rice: 2, coffee: 3, fuel: 6, piton: 24, rope: 1, aid: 1, pill: 2, bino: 1, cam: 1 } } };
const PRESET3 = {
  oxy: { n: '酸素を使って登る', gear: { base: 4, down: 5, outer: 3, gloves: 5, socks: 4, boots: 5, pack: 4, tent: 0, bag: 5, spikes: 4, axes: 1, poles: 2, lamp: 3, stove: 3, har: 3, o2: 2 }, it: { bar: 10, nuts: 4, choco: 6, rice: 3, soup: 4, coffee: 4, cocoa: 3, fuel: 8, aid: 2, pill: 3, o2b: 4, beacon: 1, fore: 1, meal: 1, bino: 1, cam: 1 } },
  safe: { n: '備えを厚くする', gear: { base: 3, down: 5, outer: 3, gloves: 5, socks: 4, boots: 5, pack: 4, tent: 1, bag: 5, spikes: 3, axes: 1, poles: 1, lamp: 2, stove: 3, har: 2, o2: 1 }, it: { bar: 10, nuts: 4, choco: 6, rice: 3, soup: 4, coffee: 4, fuel: 8, aid: 2, pill: 4, o2b: 5, beacon: 1, fore: 1, resc: 1, bino: 1 } },
  west: { n: '西稜から登る', gear: { base: 4, down: 5, outer: 3, gloves: 5, socks: 4, boots: 5, pack: 3, tent: 4, bag: 4, spikes: 4, axes: 4, poles: 0, lamp: 3, stove: 3, har: 2, o2: 1 }, it: { bar: 9, nuts: 5, choco: 6, rice: 2, coffee: 4, cocoa: 3, fuel: 9, piton: 24, rope: 2, aid: 1, pill: 4, o2b: 3, bino: 1, cam: 1 } } };
export const PRESET = {
  ridge: { n: '尾根をじっくり', gear: { base: 2, down: 2, outer: 3, gloves: 2, socks: 3, boots: 3, pack: 2, tent: 3, bag: 2, spikes: 2, axes: 0, poles: 1, lamp: 1, stove: 2 }, it: { bar: 5, choco: 2, rice: 2, soup: 2, coffee: 3, fuel: 6, bino: 1, cam: 1, aid: 1, bell: 1, spray: 1 } },
  wall: { n: '正面の壁に挑む', gear: { base: 2, down: 1, outer: 3, gloves: 3, socks: 3, boots: 3, pack: 2, tent: 1, bag: 2, spikes: 2, axes: 1, poles: 0, lamp: 1, stove: 2 }, it: { bar: 5, choco: 3, rice: 1, soup: 1, coffee: 2, fuel: 4, piton: 12, rope: 1, bino: 1, cam: 1, bell: 1, bang: 2 } },
  light: { n: '軽さで押す', gear: { base: 2, down: 3, outer: 3, gloves: 2, socks: 2, boots: 2, pack: 3, tent: 1, bag: 2, spikes: 2, axes: 0, poles: 2, lamp: 1, stove: 1 }, it: { bar: 4, nuts: 3, choco: 3, coffee: 2, fuel: 4, bino: 1, cam: 1, bell: 1, spray: 1 } } };
export const total = p => CAT.reduce((s, c) => s + (V(c.id, p.gear[c.id])?.p || 0), 0) + ITEMS.reduce((s, i) => s + (p.it[i.id] || 0) * price(i), 0);
const OLD = { boots: [0, 3, 4], outer: [0, 3, 4], pack: [0, 2, 4], spikes: [0, 2, 3], axes: [0, 1, 3], base: [0, 2, 3], down: [0, 2, 4], gloves: [0, 2, 3], bag: [0, 2, 3], poles: [0, 1, 2], lamp: [0, 1, 2], stove: [0, 2, 3] };
export const GV = 3;
export function migrate(G) {
  if (G.gv === GV) return G; if (G.gv !== 2) toV2(G);
  delete G.hurt; Object.assign(G.it, { bell: 1, spray: (G.it.spray || 0) + 1 }); return Object.assign(G, { gv: GV, money: 0, inj: null, climb: 1, prize: 0, news: 1 });
}
function toV2(G) { const gear = {}, own = {}; for (const c of CAT) { const o = OLD[c.id], g = o ? o[G.gear ? G.gear[c.id] || 0 : 1] : c.id === 'tent' ? 2 : 3; gear[c.id] = g; own[c.id] = g ? { [g]: 100 } : {}; const w = o && o[G.own?.[c.id] || 0]; if (w) own[c.id][w] = 100; }
  const it = G.gear ? { ...G.it } : { fuel: 3, piton: 10, rope: 1, bino: 1, cam: 1, aid: 1 }; delete it.tent; it.coffee = (it.coffee || 0) + 3; it.soup = (it.soup || 0) + 2; const st = { ...(G.stash || {}) }; delete st.tent; if (!G.gear) G.money = 40000; for (const c of G.caches || []) delete c.it.tent; return Object.assign(G, { gear, own, it, stash: st, gv: 2, begun: true, spikes: !!gear.spikes, news: 1 });
}
