global.E=require('./src/engine.js');global.AI=require('./src/ai.js');global.CASTLE=require('./src/castle.js');global.COACH=require('./src/coach.js');const D=require('./src/lessons.js');
let bad=0;const ng=(l,m)=>{bad++;console.log('NG',l.id,m);};const nm=(p,m)=>COACH.moveName(p,m);
const mates=p=>{const o=[];for(const m of p.legal()){const u=p.make(m);if(p.inCheck(1)&&!p.hasLegal())o.push(m);p.unmake(u);}return o;};
for(const l of D.LESSONS){let p=null;
 for(const [i,s] of l.steps.entries()){
  try{ if(s.sfen){p=D.pos(s.sfen); const n=new Array(9).fill(0);for(const x of p.b)if(x)n[(x&15)===8?8:E.rawType(x&15)]++;for(const h of p.h)for(let t=1;t<8;t++)n[t]+=h[t]; [0,18,4,4,4,4,2,2,2].forEach((m,t)=>{if(n[t]>m)ng(l,`step${i} 駒${t}が${n[t]}枚`);}); for(let s2=0;s2<2;s2++)for(let c=0;c<9;c++){let k=0;for(let r=0;r<9;r++)if(p.b[r*9+c]===E.mk(1,s2))k++;if(k>1)ng(l,`step${i} 二歩 side${s2} 筋${9-c}`);} if(p.inCheck(1-p.turn))ng(l,`step${i} 手番と王手が矛盾`); }
  D.marks(s.marks);D.marks(s.okMarks);
  const go=str=>{for(const w of str.split(' ')){const m=D.move(w);if(!p.legal().includes(m)){ng(l,`step${i} 反則 ${w} turn${p.turn}`);return;}p.make(m);if(l.solo){p.turn=0;p.refresh();}}};
  if(s.play)go(s.play);
  if(s.mate){const r=mates(p);if(s.mate===1){if(!r.length)ng(l,'詰まない');console.log('  ',l.id,'詰み手',r.map(m=>nm(p,m)).join(' '));}
   else{if(r.length)ng(l,'1手で詰む');const ok=[];for(const m of p.legal()){const u=p.make(m);if(p.inCheck(1)){const rs=p.legal();if(rs.length&&rs.every(q=>{const v=p.make(q);const g=mates(p).length;p.unmake(v);return g;}))ok.push([m,rs.map(q=>{const a=nm(p,q);const v=p.make(q);const g=mates(p).map(z=>nm(p,z)).join('/');p.unmake(v);return a+'→'+g;})]);}p.unmake(u);}
    if(ok.length!==1)ng(l,'初手が'+ok.length+'通り');console.log('  ',l.id,ok.map(([m,r])=>nm(p,m)+' | '+r.join(', ')).join(' ; '));}}
  else if(s.ask){const as=s.ans.split(' ');for(const a of as)if(!p.legal().includes(D.move(a)))ng(l,`step${i} 答えが反則 ${a}`);
   if(l.best&&!l.solo){const r=AI.think(p,{depth:5,time:2500,qd:6});const ok=as.some(a=>D.move(a)===r.move);const q=p.clone();q.make(D.move(as[0]));const v=-AI.think(q,{depth:4,time:1500,qd:6}).score;console.log('  ',l.id,'AIの最善',nm(p,r.move),Math.round(r.score),'答えの点',Math.round(v),ok?'一致':'');if(!ok&&r.score-v>150)ng(l,'最善でない');}
   const b=p.clone();const m=D.move(as[0]);p.make(m);if(l.fork&&i<=2){const f=COACH.forks(p,(m>>7)&127);if(!f||f.kind!==l.fork)ng(l,'手筋の判定 '+(f&&f.kind));}
   const R=COACH.remarks(b,m,p,{human:0,said:new Set(),prev:null,ply:50,phase:1});console.log('  ',l.id,nm(b,m),'実況:',R[0]&&R[0].text); if(l.solo){p.turn=0;p.refresh();}}
  if(s.castle&&!CASTLE.completed(p,0).some(c=>c.id===s.castle))ng(l,'囲い未完成');
  }catch(e){ng(l,`step${i} ${e.message}`);} }
 if(['bougin','shiken','nakabisha','fundoshi','wariuchi','outebisha','tarefu','tataki','kazu','dengaku'].includes(l.id)){const j=AI.think(p,{depth:4,time:1500,qd:6});console.log('  ',l.id,'最後の形勢(先手から)',Math.round(p.turn?-j.score:j.score));}
}
for(const [,x] of D.TERMS)for(const [id,,,le] of x)if(le&&!D.BY[le])ng({id},'レッスンなし '+le);
const src=require('fs').readFileSync('./src/coach.js','utf8');for(const m of src.matchAll(/term: '(\w+)'/g))if(!D.TERM[m[1]])ng({id:m[1]},'用語なし');
for(const m of src.matchAll(/', '(\w+)'\]/g))if(!D.TERM[m[1]]&&!D.BY[m[1]])console.log('参照?',m[1]);
console.log(bad?bad+'件の問題':'すべて合格',D.LESSONS.length,'レッスン',Object.keys(D.TERM).length,'用語');
