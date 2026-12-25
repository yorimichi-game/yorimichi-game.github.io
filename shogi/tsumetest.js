// 詰め将棋100問の点検。ゲーム本体のルール(engine.js)だけを使って、もう一度たしかめる
global.E=require('./src/engine.js');global.CASTLE=require('./src/castle.js');global.DOJO=require('./src/lessons.js');const T=require('./src/tsume.js');
let bad=0,slow=0,worst=0;const ng=(n,m)=>{bad++;console.log('NG',n,m)};
const chk=p=>p.legal().filter(m=>{const u=p.make(m),r=p.inCheck(1);p.unmake(u);return r;});
const full=(p,d)=>{for(const m of chk(p)){const u=p.make(m);let ok=true;const es=p.legal();if(es.length){ok=d>1;for(const e of es){if(!ok)break;const v=p.make(e);if(!full(p,d-2))ok=false;p.unmake(v);}}p.unmake(u);if(ok)return true;}return false;};
// 正解の手だけをたどり、どう受けても詰むことをたしかめる
const proof=(p,d,n)=>{const m=T.solve(p,d);if(!m||!p.legal().includes(m)){ng(n,'正解の手がない・反則');return;}const u=p.make(m);if(!p.inCheck(1))ng(n,'王手でない');const es=p.legal();if(es.length&&d<=1)ng(n,'詰んでいない');else for(const e of es)  {const v=p.make(e);proof(p,d-2,n);p.unmake(v);}p.unmake(u);};
const keys=new Set();const lens=[];
T.DATA.forEach(([s,N],i)=>{const n=i+1,p=T.load(s);lens.push(N);if(keys.has(s))ng(n,'同じ問題');keys.add(s);
 const c=new Array(9).fill(0);for(const x of p.b)if(x)c[(x&15)===8?8:E.rawType(x&15)]++;for(const h of p.h)for(let t=1;t<8;t++){if(h[t]<0)ng(n,'駒が多すぎる');c[t]+=h[t];}[0,18,4,4,4,4,2,2,1].forEach((m,t)=>{if(c[t]!==m)ng(n,`駒${t}が${c[t]}枚`)});
 for(let s2=0;s2<2;s2++)for(let q=0;q<9;q++){let k=0;for(let r=0;r<9;r++)if(p.b[r*9+q]===E.mk(1,s2))k++;if(k>1)ng(n,'二歩');}if(p.inCheck(1))ng(n,'はじめから王手');
 const L=T.attack(p,N);if(L!==N)ng(n,'手数 '+L+'≠'+N);proof(p,N,n);
 // 正解は1つか(成・不成のちがいは同じとみなす)
 const q=p.clone();let d=N;while(d>0){const ok=new Set(chk(q).filter(m=>T.judge(q,m,d).ok).map(m=>m&16383));if(ok.size!==1)ng(n,`残り${d}手で正解が${ok.size}通り`);for(const m of chk(q)){const t0=performance.now();T.judge(q,m,d);const dt=performance.now()-t0;worst=Math.max(worst,dt);if(dt>150){slow++;console.log('  おそい',n,N+'手',Math.round(dt)+'ms');}}const m=T.solve(q,d),J=T.judge(q,m,d);q.make(m);if(J.mate){if(q.hasLegal())ng(n,'詰みでない');if(T.left(q))ng(n,'駒が余る');break;}q.make(J.reply);d=J.left;}
 if(N<=5&&(process.argv[2]!=='quick')){if(N>1&&full(p.clone(),N-2))ng(n,'もっと短く詰む');}
 if(n%10===0){const cs=CASTLE.completed(p,1).map(c=>c.id);const want=['funagakoi','mino','hidarimino','takamino','gangi','kinmusou','ginkan','furianaguma','anaguma','yagura'][i/10|0];if(!cs.includes(want))ng(n,'囲いの形でない '+cs);}
});
console.log(bad?bad+'件の問題':'すべて合格',T.DATA.length+'問','手数',[1,3,5,7,9,11].map(k=>k+'手:'+lens.filter(x=>x===k).length).join(' '),'判定の最長',Math.round(worst)+'ms','おそい',slow);
