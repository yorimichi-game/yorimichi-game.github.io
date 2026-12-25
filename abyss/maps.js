/* 孤島の七日間 ― マップ（島全体と屋内） */
window.K7=window.K7||{};
(function(K){
const T={SEA:0,SAND:1,GRASS:2,PATH:3,DOCK:4,TREE:5,ROCK:6,CONC:7,WOOD:8,TILE:9,TATAMI:10,WALL:11,CAVEF:12,CAVEW:13,WATER:14,VOID:15,CLIFF:16,MOUTH:17,TRAIL:18,PLAZA:19};
K.T=T;
K.WALK=new Set([T.SAND,T.GRASS,T.PATH,T.DOCK,T.CONC,T.WOOD,T.TILE,T.TATAMI,T.CAVEF,T.MOUTH,T.TRAIL,T.PLAZA]);
K.hash=(x,y,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul((s||0)|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296};

const mk=(id,name,w,h,fill,opt)=>Object.assign({id,name,w,h,t:new Uint8Array(w*h).fill(fill),b:new Uint8Array(w*h),objs:[],indoor:true,dark:false},opt||{});
const st=(m,x,y,v)=>{if(x>=0&&y>=0&&x<m.w&&y<m.h)m.t[y*m.w+x]=v};
const gt=(m,x,y)=>x<0||y<0||x>=m.w||y>=m.h?(m.indoor?T.WALL:T.SEA):m.t[y*m.w+x];
const rect=(m,x,y,w,h,v)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)st(m,x+i,y+j,v)};
const ob=(m,o)=>{m.objs.push(o);if(o.solid)m.b[o.y*m.w+o.x]=1;return o};
const line=(m,x0,y0,x1,y1,v)=>{let x=x0,y=y0;for(;;){st(m,x,y,v);if(x===x1&&y===y1)break;if(x!==x1)x+=Math.sign(x1-x);else y+=Math.sign(y1-y)}};
K.mapGet=gt;

K.BUILD=[
 {id:'inn',x:34,y:21,w:6,h:3,door:36,wall:'#8d7b60',roof:'#6b3a30',to:'inn',name:'民宿しおさい'},
 {id:'clinic',x:24,y:21,w:7,h:3,door:27,wall:'#d2cdbd',roof:'#3f6b70',to:'clinic',name:'診療所'},
 {id:'police',x:44,y:21,w:4,h:3,door:45,wall:'#b9b3a2',roof:'#2e3c5e',to:'police',name:'交番'},
 {id:'shop',x:24,y:28,w:5,h:3,door:26,wall:'#a39274',roof:'#5b4a2c',to:'shop',name:'よろず屋'},
 {id:'hall',x:40,y:28,w:6,h:3,door:43,wall:'#7d6a55',roof:'#2f2a26',to:'hall',name:'集会所'},
 {id:'ware',x:27,y:38,w:6,h:3,door:30,wall:'#726d62',roof:'#3d4446',to:'ware',name:'組の倉庫'},
 {id:'shrine',x:34,y:8,w:3,h:2,door:35,wall:'#7a2b22',roof:'#33261f',name:'祠'},
 {id:'barrack',x:48,y:9,w:6,h:3,door:50,wall:'#5d6350',roof:'#3b4233',to:'barrack',name:'兵舎'},
 {id:'light',x:8,y:26,w:3,h:3,door:9,wall:'#e3e0d6',roof:'#a8342a',to:'light',name:'灯台',tower:1},
 {id:'power',x:14,y:33,w:4,h:3,door:15,wall:'#6b6f68',roof:'#3a3f3a',name:'発電所'},
 {id:'ruin',x:60,y:35,w:5,h:3,door:62,wall:'#5a5248',roof:'#3a3530',to:'ruin',name:'廃屋',broken:1}
];

K.buildWorld=function(){
 const W=72,H=54,m=mk('world','鳴潮島',W,H,T.SEA,{indoor:false});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const dx=(x-36)/31,dy=(y-27)/23;let v=dx**4+dy**4;
  v*=1+0.08*Math.sin(x*0.7+y*0.3)+0.06*Math.cos(y*1.1-x*0.45);
  m.t[y*W+x]=v>=1?T.SEA:v>0.66?T.SAND:T.GRASS;
 }
 rect(m,32,44,10,10,T.SEA);
 for(const b of K.BUILD)for(let j=-1;j<=b.h;j++)for(let i=-1;i<=b.w;i++)if(gt(m,b.x+i,b.y+j)===T.SEA)st(m,b.x+i,b.y+j,T.GRASS);
 const P=T.PATH;
 line(m,18,24,58,24,P);line(m,15,31,52,31,P);line(m,36,24,36,43,P);line(m,30,41,36,41,P);
 line(m,31,24,31,11,P);line(m,31,11,35,11,P);line(m,35,11,35,10,P);line(m,35,11,40,11,P);line(m,40,11,40,6,P);
 line(m,31,16,22,16,P);line(m,22,16,22,11,P);
 line(m,52,24,52,19,P);line(m,58,24,58,38,P);line(m,58,38,62,38,P);line(m,52,31,52,33,P);
 line(m,9,29,15,29,P);line(m,15,29,15,36,P);
 line(m,17,24,14,24,T.TRAIL);line(m,14,24,14,16,T.TRAIL);
 rect(m,48,33,8,6,T.PLAZA);
 for(let y=44;y<=50;y++)st(m,36,y,T.DOCK);
 m.fence=[];
 for(let y=7;y<=18;y++)for(let x=46;x<=60;x++){st(m,x,y,T.CONC);if((x===46||x===60||y===7||y===18)&&!(x===52&&y===18)){m.b[y*W+x]=1;m.fence.push([x,y])}}
 rect(m,19,7,7,4,T.CLIFF);st(m,22,10,T.MOUTH);
 for(const b of K.BUILD)for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++)m.b[(b.y+j)*W+b.x+i]=1;
 // shoreline sand
 const snap=m.t.slice();
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(snap[y*W+x]!==T.GRASS)continue;let s=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const xx=x+i,yy=y+j;if(xx<0||yy<0||xx>=W||yy>=H||snap[yy*W+xx]===T.SEA)s=1}if(s)m.t[y*W+x]=T.SAND}
 // objects
 ob(m,{t:'warp',x:22,y:10,to:'cave',tx:11,ty:14,dir:3});
 ob(m,{t:'boat',x:37,y:47,s:'boat',solid:1});ob(m,{t:'boat',x:38,y:47,solid:1});
 ob(m,{t:'netpile',x:33,y:43,s:'netpile',solid:1});
 ob(m,{t:'tower',x:58,y:9,s:'tower',solid:1});
 ob(m,{t:'gap',x:46,y:14,s:'gap'});
 ob(m,{t:'hide',hid:'bunker',x:14,y:15,s:'bunker',solid:1});
 ob(m,{t:'deco',x:30,y:14,s:'torii',solid:1,txt:'朱の剥げた鳥居だ。この先に、島の祠がある。'});
 ob(m,{t:'deco',x:32,y:14,s:'post',solid:1,txt:'朱の剥げた鳥居だ。この先に、島の祠がある。'});
 ob(m,{t:'deco',x:55,y:14,s:'helipad'});ob(m,{t:'deco',x:51,y:35,s:'hmark'});
 for(const[s,x,y]of[['dock',36,50],['north',40,6],['cavemouth',22,11],['plaza',51,36],['harborroad',36,38]])ob(m,{t:'site',site:s,x,y,s:'site'});
 // trees and rocks
 const ROAD=new Set([T.PATH,T.DOCK,T.TRAIL,T.PLAZA,T.CONC,T.MOUTH]);
 const RES=[[44,5,62,20],[17,5,27,13],[28,5,42,15],[37,3,43,9],[46,31,57,40],[58,25,65,34],[13,14,15,17],[26,36,42,44],[6,24,12,31],[12,31,19,38],[59,33,66,40]];
 const reserved=(x,y)=>RES.some(r=>x>=r[0]&&y>=r[1]&&x<=r[2]&&y<=r[3]);
 const npcs=(K.NPCS||[]).filter(n=>n.map==='world');
 const near=(x,y)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(ROAD.has(gt(m,x+i,y+j)))return true}for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const xx=x+i,yy=y+j;if(xx>=0&&yy>=0&&xx<W&&yy<H&&m.b[yy*W+xx])return true}return npcs.some(n=>Math.abs(n.x-x)<=1&&Math.abs(n.y-y)<=1)||m.objs.some(o=>Math.abs(o.x-x)<=1&&Math.abs(o.y-y)<=1)};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const t=m.t[y*W+x];if(reserved(x,y)||near(x,y))continue;
  if(t===T.GRASS&&(y<19?K.hash(x,y,5)>0.45:K.hash(x,y,7)>0.93))m.t[y*W+x]=T.TREE;
  else if(t===T.SAND&&K.hash(x,y,3)>0.955)m.t[y*W+x]=T.ROCK;
 }
 return m;
};

K.area=(x,y)=>{
 if(x>=46&&x<=60&&y>=7&&y<=18)return'基地';
 if(x>=17&&x<=27&&y<=13)return'洞窟の入口';
 if(x>=28&&x<=38&&y<=13)return'森の祠';
 if(x>=37&&x<=45&&y<=9)return'北の浜';
 if(y<=19&&x<=17)return'西の森';
 if(y<=19)return'北の森';
 if(x>=46&&x<=57&&y>=32&&y<=40)return'東の広場';
 if(x>=59&&y>=24&&y<=33)return'東の浜';
 if(x>=57&&y>=34)return'廃屋のあたり';
 if(x<=12)return'灯台の岬';
 if(x<=20&&y>=31)return'発電所';
 if(y>=36&&x>=24&&x<=44)return'港';
 if(y>=26)return'集落の南';
 return'集落';
};

function room(id,name,w,h,floor,opt){const m=mk(id,name,w,h,floor,Object.assign({fl:floor},opt||{}));rect(m,0,0,w,1,T.WALL);rect(m,0,h-1,w,1,T.WALL);rect(m,0,0,1,h,T.WALL);rect(m,w-1,0,1,h,T.WALL);return m}
function exit(m,x,tx,ty){st(m,x,m.h-1,m.fl);ob(m,{t:'warp',x,y:m.h-1,to:'world',tx,ty,dir:0,s:'mat'});m.entry=[x,m.h-2]}
const deco=(m,x,y,s,txt)=>ob(m,{t:'deco',x,y,s,solid:1,txt});

K.buildInteriors=function(){
 const out=[];let m;
 // 民宿
 m=room('inn','民宿しおさい',16,11,T.WOOD,{wallTop:'#2a2320',wallFace:'#7a6650'});
 rect(m,1,1,6,4,T.TATAMI);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);
 exit(m,8,36,24);
 ob(m,{t:'futon',x:3,y:2,s:'futon',solid:1});
 ob(m,{t:'counter',x:10,y:3,s:'counter',solid:1,pass:1});ob(m,{t:'counter',x:11,y:3,s:'counter',solid:1,pass:1});
 ob(m,{t:'doc',doc:'inn_book',x:12,y:3,s:'counterbook',solid:1});
 deco(m,3,7,'table','ちゃぶ台。湯呑みが冷めたまま置いてある。');
 deco(m,14,8,'plant','鉢植えの葉が、すべて海のほうを向いている。');
 deco(m,14,1,'shelf','古い写真が飾られている。七十年前の、島の祭りの写真だ。写っている全員が、海を見ている。');
 ob(m,{t:'clock',x:9,y:1,s:'clock',solid:1});
 ob(m,{t:'doc',doc:'lullaby',x:6,y:1,s:'shelf',solid:1});
 ob(m,{t:'doc',doc:'tsuru',x:1,y:1,s:'chest',solid:1});
 out.push(m);
 // 診療所
 m=room('clinic','診療所',20,12,T.TILE,{wallTop:'#2b3134',wallFace:'#b9c3c2'});
 rect(m,1,5,18,1,T.WALL);st(m,5,5,T.TILE);st(m,14,5,T.TILE);rect(m,9,1,1,4,T.WALL);
 exit(m,10,27,24);
 deco(m,3,2,'desk','診察机。聴診器と、書きかけのカルテ。');deco(m,4,2,'desk','診察机。消毒液の匂いがする。');
 deco(m,1,1,'bookcase','医学書が並んでいる。一冊だけ、背表紙のない古い本が混じっている。');
 for(const x of[11,13,15,17])deco(m,x,1,'bed','患者が眠っている。……うなされて、何かをつぶやいている。');
 ob(m,{t:'site',site:'ward',x:14,y:3,s:'site'});
 for(const x of[3,4,5])ob(m,{t:'counter',x,y:7,s:'counter',solid:1,pass:1});
 deco(m,12,8,'bench','待合の長椅子。');deco(m,13,8,'bench','待合の長椅子。');
 ob(m,{t:'warp',x:17,y:9,to:'clinicB',tx:2,ty:2,dir:0,s:'stairsD'});
 out.push(m);
 // 診療所 地下
 m=room('clinicB','診療所 地下',16,10,T.CONC,{dark:1,wallTop:'#1a1d1e',wallFace:'#4a5052'});
 rect(m,8,1,1,6,T.WALL);st(m,8,5,T.CONC);
 ob(m,{t:'warp',x:2,y:1,to:'clinic',tx:17,ty:8,dir:3,s:'stairsU'});
 for(const y of[4,5,6])ob(m,{t:'medshelf',x:1,y,s:'medshelf',solid:1});
 ob(m,{t:'lab',x:5,y:7,s:'labdesk',solid:1});
 ob(m,{t:'safe',x:3,y:7,s:'safe',solid:1});
 ob(m,{t:'doc',doc:'clinic_old',x:6,y:1,s:'chest',solid:1});
 ob(m,{t:'hide',hid:'morgue',x:13,y:1,s:'drawer',solid:1});deco(m,12,1,'drawer','霊安室の引き出し。冷たい。');deco(m,14,1,'drawer','霊安室の引き出し。中から、かすかに水の音がする。');
 ob(m,{t:'site',site:'basement',x:11,y:7,s:'site'});
 out.push(m);
 // 交番
 m=room('police','交番',12,8,T.TILE,{wallTop:'#22262e',wallFace:'#8e96a3'});
 exit(m,6,45,24);
 ob(m,{t:'counter',x:5,y:3,s:'desk',solid:1,pass:1});ob(m,{t:'counter',x:6,y:3,s:'desk',solid:1,pass:1});
 ob(m,{t:'radio',x:2,y:1,s:'radio',solid:1});
 ob(m,{t:'doc',doc:'oldmap',x:4,y:1,s:'board',solid:1});
 ob(m,{t:'doc',doc:'police_file',x:10,y:1,s:'bookcase',solid:1});
 ob(m,{t:'locker',x:9,y:1,s:'locker',solid:1});
 out.push(m);
 // よろず屋
 m=room('shop','よろず屋',14,9,T.WOOD,{wallTop:'#2a241e',wallFace:'#8a7558'});
 exit(m,7,26,31);
 for(const x of[5,6,7,8])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
 ob(m,{t:'shelfitem',item:'can',x:1,y:1,s:'shelfcan',solid:1});
 ob(m,{t:'shelfitem',item:'paint',x:12,y:1,s:'shelfpaint',solid:1});
 deco(m,1,6,'barrel','味噌樽。');deco(m,12,6,'barrel','醤油樽。');deco(m,2,1,'shelf','日用品が並んでいる。');
 out.push(m);
 // 集会所
 m=room('hall','集会所',18,10,T.TATAMI,{wallTop:'#211a17',wallFace:'#5b4a3c'});
 exit(m,9,43,31);
 ob(m,{t:'hallaltar',x:9,y:1,s:'shrinealtar',solid:1});
 for(const[x,y,sym]of[[3,1,'日'],[6,1,'海'],[12,1,'月'],[15,1,'山'],[9,6,'中']])ob(m,{t:'pcandle',x,y,sym,s:'pcandle',solid:1});
 ob(m,{t:'hide',hid:'hall_floor',x:2,y:7,s:'hatch',solid:1});
 out.push(m);
 // 組の倉庫
 m=room('ware','組の倉庫',16,9,T.CONC,{wallTop:'#1d1f20',wallFace:'#5f625e'});
 exit(m,8,30,41);
 for(const[x,y]of[[1,1],[2,1],[1,2],[13,6],[14,6],[14,5]])deco(m,x,y,'crate','組の木箱。中身は見ないほうがよさそうだ。');
 ob(m,{t:'gascan',x:2,y:5,s:'gascan',solid:1});
 ob(m,{t:'parts',x:13,y:1,s:'shelf',solid:1});
 ob(m,{t:'doc',doc:'ware_memo',x:7,y:1,s:'desk',solid:1});
 deco(m,4,1,'stonebox','黒い石の箱。ふたの隙間から、ずっと水の音がしている。');
 ob(m,{t:'site',site:'manhole',x:8,y:4,s:'manhole'});
 out.push(m);
 // 兵舎
 m=room('barrack','基地 兵舎',22,14,T.CONC,{wallTop:'#1c201a',wallFace:'#6a7160'});
 rect(m,1,5,20,1,T.WALL);st(m,5,5,T.CONC);st(m,16,5,T.CONC);rect(m,10,1,1,4,T.WALL);
 exit(m,11,50,12);
 ob(m,{t:'lockdoor',x:5,y:5,s:'lockdoor',solid:1});
 ob(m,{t:'mil',item:'launcher',x:2,y:1,s:'mil',solid:1});ob(m,{t:'mil',item:'ammo',x:4,y:1,s:'mil',solid:1});ob(m,{t:'mil',item:'tnt',x:6,y:1,s:'milred',solid:1});
 ob(m,{t:'comms',x:16,y:1,s:'comms',solid:1});
 ob(m,{t:'doc',doc:'base_secret',x:12,y:1,s:'desk',solid:1});
 ob(m,{t:'doc',doc:'memo_comms',x:18,y:1,s:'board',solid:1});
 ob(m,{t:'doc',doc:'abyss2',x:8,y:1,s:'desk',solid:1});
 ob(m,{t:'counter',x:3,y:9,s:'desk',solid:1,pass:1});ob(m,{t:'counter',x:4,y:9,s:'desk',solid:1,pass:1});
 deco(m,20,7,'locker','隊員のロッカー。');deco(m,20,8,'locker','隊員のロッカー。');
 m.patrols=[[[8,7],[19,7]],[[19,11],[6,11]]];
 out.push(m);
 // 海蝕洞
 m=mk('cave','海蝕洞',24,16,T.CAVEW,{dark:1,fl:T.CAVEF,wallTop:'#16130f',wallFace:'#3e3832'});
 rect(m,10,11,3,4,T.CAVEF);rect(m,4,9,16,3,T.CAVEF);rect(m,5,4,1,5,T.CAVEF);rect(m,4,2,16,3,T.CAVEF);rect(m,14,9,3,2,T.WATER);rect(m,20,10,2,1,T.CAVEF);
 st(m,11,15,T.CAVEF);ob(m,{t:'warp',x:11,y:15,to:'world',tx:22,ty:11,dir:0});m.entry=[11,14];
 ob(m,{t:'altar',x:12,y:2,s:'altar',solid:1});
 ob(m,{t:'stonedoor',x:5,y:6,s:'stonedoor',solid:1});
 ob(m,{t:'doc',doc:'frag2',x:8,y:8,s:'carving',solid:1});
 ob(m,{t:'hide',hid:'cave_nook',x:21,y:10,s:'nook',solid:1});
 deco(m,18,3,'skull','白骨。服の切れ端に、「昭和二十九年」と縫いとりがある。');
 out.push(m);
 // 灯台
 m=room('light','灯台',12,10,T.WOOD,{wallTop:'#26221e',wallFace:'#c9c3b4'});
 exit(m,6,9,29);
 ob(m,{t:'doc',doc:'keeper_log',x:3,y:2,s:'desk',solid:1});
 ob(m,{t:'doc',doc:'frag3',x:9,y:2,s:'chest',solid:1,check:'目星'});
 ob(m,{t:'coil',x:1,y:5,s:'shelf',solid:1});
 ob(m,{t:'hide',hid:'lh_cellar',x:9,y:7,s:'hatch',solid:1});
 deco(m,2,7,'spiral','灯室へ続く螺旋階段。上から、レンズの回る音がする。');
 out.push(m);
 // 廃屋
 m=room('ruin','廃屋',14,9,T.WOOD,{dark:1,wallTop:'#1c1a18',wallFace:'#4a4038'});
 exit(m,6,62,38);
 rect(m,9,3,2,2,T.VOID);
 ob(m,{t:'doc',doc:'girl_diary',x:2,y:1,s:'desk',solid:1});
 ob(m,{t:'engine',x:12,y:2,s:'engine',solid:1});
 ob(m,{t:'hide',hid:'ruin_floor',x:3,y:6,s:'hatch',solid:1});
 deco(m,6,1,'doll','首の取れた人形。……首は、どこにもない。');
 ob(m,{t:'organ',x:4,y:1,s:'organ',solid:1});
 out.push(m);
 return out;
};

/* ===== 共通のマップ作成の道具（集落・都市・追加の島で使う） ===== */
Object.assign(T,{FIELD:20,ROAD:21,WALKW:22,RAIL:23,BRIDGE:24,MTN:25,MUD:26,CARPET:27});
for(const k of['FIELD','ROAD','WALKW','RAIL','BRIDGE','MUD','CARPET'])K.WALK.add(T[k]);
const BLOCKED=new Set([T.SEA,T.WATER,T.MTN,T.CLIFF,T.WALL,T.CAVEW,T.VOID]);
K.MB={T,mk,st,gt,rect,ob,line,room,exit,deco,
 world(id,name,w,h,fill,pal){return mk(id,name,w,h,fill,{indoor:false,pal:pal||'def',build:[],areas:[]})},
 // 楕円（ゆらぎつき）で塗る
 ell(m,cx,cy,rx,ry,v,wob){for(let y=Math.floor(cy-ry-2);y<=cy+ry+2;y++)for(let x=Math.floor(cx-rx-2);x<=cx+rx+2;x++){let d=((x-cx)/rx)**2+((y-cy)/ry)**2;if(wob)d*=1+wob*Math.sin(x*.7+y*.3)+wob*.7*Math.cos(y*1.1-x*.45);if(d<1)st(m,x,y,v)}},
 // 折れ線を幅つきで塗る
 path(m,pts,v,wd){wd=wd||1;for(let i=0;i<pts.length-1;i++){let[x,y]=pts[i];const[x1,y1]=pts[i+1];for(;;){for(let j=0;j<wd;j++)for(let k=0;k<wd;k++)st(m,x+j,y+k,v);if(x===x1&&y===y1)break;if(x!==x1)x+=Math.sign(x1-x);else y+=Math.sign(y1-y)}}},
 // 建物を置く（足もとの地面も整える）
 bld(m,b){m.build.push(b);for(let j=-1;j<=b.h;j++)for(let i=-1;i<=b.w;i++){const t=gt(m,b.x+i,b.y+j);if(BLOCKED.has(t)&&t!==T.WALL)st(m,b.x+i,b.y+j,b.ground||T.GRASS)}for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++)m.b[(b.y+j)*m.w+b.x+i]=1;return b},
 // (x,y)から、いちばん近い道まで道を通す
 connect(m,x,y,road,v){const W=m.w,H=m.h,prev=new Int32Array(W*H).fill(-1),q=[y*W+x];prev[y*W+x]=y*W+x;const rs=new Set(road);let goal=-1;
  for(let h=0;h<q.length;h++){const c=q[h],cx=c%W,cy=(c/W)|0;if(c!==q[0]&&rs.has(m.t[c])){goal=c;break}
   for(const[dx,dy]of[[0,1],[1,0],[-1,0],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<1||ny<1||nx>=W-1||ny>=H-1)continue;const ni=ny*W+nx;if(prev[ni]!==-1||m.b[ni])continue;const t=m.t[ni];if(BLOCKED.has(t)&&!rs.has(t))continue;prev[ni]=c;q.push(ni)}}
  if(goal<0)return false;let c=prev[goal];while(c!==q[0]){if(!rs.has(m.t[c]))m.t[c]=v;c=prev[c]}if(!rs.has(m.t[q[0]]))m.t[q[0]]=v;return true},
 // 建物の入口の前から道へつなぐ
 link(m,road,v){for(const b of m.build){if(b.nolink)continue;const dy=b.y+b.h;if(!rs2(m,b.door,dy,road))st(m,b.door,dy,v);K.MB.connect(m,b.door,dy,road,v)}},
 // 木と岩を散らす
 decorate(m,o){const W=m.w,H=m.h,ROAD=new Set([T.PATH,T.DOCK,T.TRAIL,T.PLAZA,T.CONC,T.MOUTH,T.ROAD,T.WALKW,T.RAIL,T.BRIDGE,T.FIELD]),keep=o.keep||[],npcs=o.npcs||[];
  const reserved=(x,y)=>keep.some(r=>x>=r[0]&&y>=r[1]&&x<=r[2]&&y<=r[3]);
  const near=(x,y)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(ROAD.has(gt(m,x+i,y+j)))return true}for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const xx=x+i,yy=y+j;if(xx>=0&&yy>=0&&xx<W&&yy<H&&m.b[yy*W+xx])return true}return npcs.some(n=>Math.abs(n.x-x)<=1&&Math.abs(n.y-y)<=1)||m.objs.some(ob2=>Math.abs(ob2.x-x)<=1&&Math.abs(ob2.y-y)<=2)};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=m.t[y*W+x];if(reserved(x,y)||near(x,y))continue;
   if(t===T.GRASS){const d=typeof o.trees==='function'?o.trees(x,y):(o.trees||0);if(K.hash(x,y,o.seed||5)<d)m.t[y*W+x]=T.TREE;else if(o.rocks&&K.hash(x,y,(o.seed||5)+3)<o.rocks)m.t[y*W+x]=T.ROCK}
   else if(t===T.SAND&&o.sandRocks&&K.hash(x,y,3)<o.sandRocks)m.t[y*W+x]=T.ROCK}},
 // 海に面した草地を砂浜にする
 shore(m){const W=m.w,H=m.h,snap=m.t.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(snap[y*W+x]!==T.GRASS)continue;let s=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const xx=x+i,yy=y+j;if(xx<0||yy<0||xx>=W||yy>=H||snap[yy*W+xx]===T.SEA)s=1}if(s)m.t[y*W+x]=T.SAND}},
 area(m,x0,y0,x1,y1,name){m.areas.push([x0,y0,x1,y1,name])}
};
const rs2=(m,x,y,road)=>road.includes(gt(m,x,y));

})(window.K7);
