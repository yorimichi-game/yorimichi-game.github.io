// できた問題から100問を選び、src/tsume.js に書きこむ
global.E=require('../src/engine.js');global.CASTLE=require('../src/castle.js');global.DOJO=require('../src/lessons.js');const T=require('../src/tsume.js');
const fs=require('fs'),path=require('path');const read=f=>{try{return fs.readFileSync(path.join(__dirname,f),'utf8').trim().split('\n').filter(Boolean).map(l=>{const [s,N,sac,alt,fin,drops,main]=l.split('\t');return{s,N:+N,sac:+sac,alt:+alt,fin:+fin,drops:+drops,main:main.split(',').map(Number)}})}catch(e){return[]}};
let seed=20261225;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const seen=new Set(),shapes=new Set(),firsts={};
function feat(q){if(q.f)return q.f;const p=T.load(q.s),k=p.king[1],kr=k/9|0,kc=k%9;let bn=0,junk=0,foeProm=0,att=0,def=0,far=0;const shape=[];for(let i=0;i<81;i++){const x=p.b[i];if(!x)continue;bn++;const t=x&15,s=x>>4,r=i/9|0,c=i%9;if(!s){att++;if(t>8&&t<13)junk++;}else if(t!==8){def++;if(t>8)foeProm++;}if(Math.max(Math.abs(r-kr),Math.abs(c-kc))>4)far++;if(t!==8)shape.push(t+'.'+s+'.'+(r-kr)+'.'+(c-kc));}
 // 左右を裏返した形も同じとみなす
 const mir=shape.map(z=>{const a=z.split('.');a[3]=-a[3];return a.join('.')});let hand='',hn=0;for(let t=1;t<8;t++){hn+=p.h[0][t];if(p.h[0][t])hand+=t+'x'+p.h[0][t];}
 const canon=[shape.sort().join('|'),mir.sort().join('|')].sort()[0]+'/'+hand;const mv=[];const g=p.clone();q.main.forEach((m,i)=>{const f=m&127,to=m>>7&127,K=g.king[1];if(i%2===0){const t=f>=81?f-80:g.b[f]&15;mv.push((f>=81?'*':'')+t+'@'+((to/9|0)-(K/9|0))+','+Math.abs(to%9-K%9)+(m>>14?'+':''));}g.make(m);});
 const m0=q.main[0],f0=m0&127,t0=f0>=81?f0-80:p.b[f0]&15;return q.f={bn,junk,foeProm,att,def,far,hn,canon,sig:mv.join(' '),t0,drop:f0>=81,prom:m0>>14,cap:f0<81&&!!p.b[m0>>7&127],k,edge:kr===0||kc===8||kc===0};}
function pick(list,n,ok,score,o={}){const C=list.filter(q=>{const f=feat(q);return !seen.has(f.canon)&&ok(q,f)}).map(q=>[score(q,feat(q))+rnd()*(o.noise??0.6),q]).sort((a,b)=>b[0]-a[0]);const out=[],types={},local=new Set();for(const [,q] of C){if(out.length>=n)break;const f=feat(q),key=q.N+f.sig;if(shapes.has(key)||local.has(f.sig))continue;const ty=(f.drop?'*':'')+f.t0+(f.prom?'+':'');if((types[ty]||0)>=(o.same??3))continue;types[ty]=(types[ty]||0)+1;shapes.add(key);seen.add(f.canon);out.push(q);}if(out.length<n)console.log('たりない',o.name,out.length,'/',n,'候補',C.length);return out.sort((a,b)=>hard(a)-hard(b));}
const hard=q=>q.alt*0.5+q.sac*2+feat(q).bn*0.4+(feat(q).drop?0:1.2);
const clean=f=>f.junk<=1&&f.foeProm===0&&f.far===0;
const t1=read('u1.txt'),t3=read('t3.txt'),t5=read('t5.txt'),t7=read('t7.txt'),t9=read('t9.txt'),t11=read('t11.txt');const S=[];const put=(i,a)=>a.forEach((q,k)=>S[i*10+k]=q);
// 一の国：金でとどめ。二の国：いろいろな駒。三の国：盤の駒を動かす、成る
const basic=t1;
// 第1問は、いちばん有名な「頭金」の形
const kihon={s:'4k4/9/4P4/9/9/9/9/9/9 b G',N:1,sac:0,alt:5,fin:5,drops:1,main:[85|13<<7]};seen.add(feat(kihon).canon);shapes.add('1'+feat(kihon).sig);
put(0,[kihon,...pick(basic,8,(q,f)=>clean(f)&&f.bn<=7&&q.alt>=2&&q.alt<=7&&(f.t0===5||f.t0===9||(f.t0===1&&f.prom)),(q,f)=>-Math.abs(q.alt-3.6)*0.7-Math.abs(f.bn-4.6)*0.6+(f.drop?1.1:0)-f.junk*0.4,{same:4,name:'国1'})]);
put(1,pick(basic,9,(q,f)=>clean(f)&&f.junk===0&&f.bn>=4&&f.bn<=7&&q.alt>=3&&q.alt<=8&&[1,2,3,4,6,7].includes(f.t0),(q,f)=>-Math.abs(q.alt-5)*0.4+(f.t0===3||f.t0===4?1.4:0)+(f.t0<3?0.8:0),{same:2,name:'国2'}));
put(2,pick(basic,9,(q,f)=>clean(f)&&f.bn>=5&&f.bn<=9&&q.alt>=7&&q.alt<=16&&!f.cap,(q,f)=>q.alt*0.12+(f.prom?1:0)+(f.drop?0:0.8)+f.def*0.15,{same:2,name:'国3'}));
put(3,pick(t3,9,(q,f)=>clean(f)&&f.bn<=8&&q.alt<=16&&q.alt>=5&&f.hn>=1,(q,f)=>-Math.abs(q.alt-10)*0.2+(q.sac?0.6:0)-Math.max(0,f.bn-6)*0.5+f.hn*0.4,{same:3,name:'国4'}));
put(4,pick(t3,9,(q,f)=>clean(f)&&f.bn<=9&&q.sac>=1&&q.alt>=9&&q.alt<=22,(q,f)=>q.sac*1.5-Math.abs(q.alt-15)*0.1-Math.max(0,f.bn-7)*0.3,{same:3,name:'国5'}));
put(5,pick(t3,9,(q,f)=>clean(f)&&f.bn<=11&&q.sac>=1&&q.alt>=16,(q,f)=>q.sac*1.2+Math.min(q.alt,34)*0.06-Math.max(0,f.bn-8)*0.3+(f.cap?-0.8:0),{same:3,name:'国6'}));
put(6,pick(t5,9,(q,f)=>clean(f)&&f.bn<=9&&q.alt<=40,(q,f)=>q.sac*1.0-Math.max(0,f.bn-7)*0.4-q.alt*0.02,{same:3,name:'国7'}));
put(7,pick(t5,9,(q,f)=>clean(f)&&f.bn<=12&&q.sac>=1,(q,f)=>q.sac*1.6+Math.min(q.alt,60)*0.02-Math.max(0,f.bn-9)*0.3+(f.cap?-0.8:0),{same:3,name:'国8'}));
put(8,pick(t7,9,(q,f)=>f.junk<=2&&f.foeProm<=1&&f.bn<=12&&q.alt<=90,(q,f)=>q.sac-Math.max(0,f.bn-9)*0.3-q.alt*0.012,{same:4,name:'国9'}));
put(9,pick(t7,9,(q,f)=>f.junk<=2&&f.foeProm<=1&&f.bn<=13,(q,f)=>q.sac*1.6+Math.min(q.alt,100)*0.008-Math.max(0,f.bn-10)*0.2,{same:4,name:'国10'}));
// 主：囲いの形
const BN=(process.env.BOSS||'1,1,3,3,3,5,5,7,7,9').split(',').map(Number);
for(let i=0;i<10;i++){let L=read(`${BN[i]===1?'d':'c'}${i}_${BN[i]}.txt`);if(!L.length){console.log('主',i+1,'の',BN[i],'手がまだない');L=read(`c${i}_${BN[i]-2}.txt`);}const r=pick(L,1,(q,f)=>f.junk<=1&&f.foeProm===0&&f.bn<=14&&(BN[i]>1||q.alt>=3)&&!f.cap,(q,f)=>q.sac*1.5+Math.min(q.alt,BN[i]*9)*0.04-f.junk-Math.max(0,f.bn-10)*0.25,{name:'主'+(i+1)});if(r[0])S[i*10+9]=r[0];}
let miss=0;for(let i=0;i<100;i++)if(!S[i]){miss++;S[i]=S.find(Boolean);}console.log('空き',miss);
const body=S.map(q=>`["${q.s}",${q.N}]`);let out='';for(let i=0;i<100;i+=10)out+='\n    '+body.slice(i,i+10).join(', ')+',';
const F=path.join(__dirname,'../src/tsume.js');let js=fs.readFileSync(F,'utf8');js=js.replace(/\/\*DATA\*\/[\s\S]*?\/\*END\*\//,()=>'/*DATA*/'+out+'\n  /*END*/');fs.writeFileSync(F,js);
for(let i=0;i<10;i++)console.log(i+1,S.slice(i*10,i*10+10).map(q=>q.N+'手/捨'+q.sac+'/候補'+q.alt+'/駒'+feat(q).bn).join('  '));
