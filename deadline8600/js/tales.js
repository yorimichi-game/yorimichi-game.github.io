// 山ごとの物語と手記をまとめる
import * as A from './story.js';
import { S2, S3 } from './story2.js';
import { NOTES } from './notes.js';
import { NOTES2, NOTES3 } from './notes2.js';
import { M } from './peaks.js';
const T = { 1: { OPENING: A.OPENING, TRACES: A.TRACES, PHOTOS: A.PHOTOS, ending: A.ending }, 2: S2, 3: S3 }, N = { 1: NOTES, 2: NOTES2, 3: NOTES3 };
export const tale = () => T[M.n], notes = () => N[M.n];
// 道標に書く短い名前
export const SHORT = { 2: { inn: 'グラオドルフ村', saw: '製材小屋', cross: '遭難碑', damh: 'ダム', tongue: '氷河の舌', refuge: 'グラウ氷河小屋', col: '灰の鞍部', bivy: '西稜ビバーク', summit: '山頂', cog: '山麓駅', kleine: '峠の駅', portal: 'トンネル北口', wallf: '北壁', icest: '氷の駅', obs: '天文台', cat: '氷河の奥', film: 'キャンプ跡', mine: '水晶の坑道', cave1: '岩穴', shut: '南の無人小屋', passo: '国境の峠', sanat: '療養所', hunter: '猟師小屋', alm: '夏の牧場', chapel: '教会' },
  3: { inn: 'ベースキャンプ', ifall: '氷瀑の入口', c1: '第一キャンプ', c2: '第二キャンプ', c3: '第三キャンプ', c4: '第四キャンプ', berg: '氷壁の下', old2: '古いキャンプ', icecave: '氷の洞穴', wsh: '西稜の肩', kala: '順応の丘', pass: 'ソナ・ラ', heli: '北の氷河', nbc: '北のキャンプ跡', ncol: '北のコル', chorten: '祈りの石塔', lodge: '最後のロッジ', monast: '石の僧院', cave1: '岩穴', lake: '鏡の湖', balc: 'バルコニー', summit: '山頂' } };
