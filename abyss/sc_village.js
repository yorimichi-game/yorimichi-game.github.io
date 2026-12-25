/* 深淵ノ七日間 ― 中級：山の集落（5つ） */
window.K7=window.K7||{};
(function(K){
const MB=K.MB,T=K.T,{rect,ob,deco,st,gt}=MB;
/* 共通の道具 */
const RM=(id,name,w,h,floor,top,face,opt)=>MB.room(id,name,w,h,floor,Object.assign({wallTop:top,wallFace:face},opt||{}));
const EX=(m,x)=>MB.exit(m,x,0,0);
function link(w,rooms){for(const b of w.build){if(!b.to)continue;const m=rooms.find(r=>r.id===b.to);if(!m)continue;const wp=m.objs.find(o=>o.t==='warp'&&o.to==='world');if(wp){wp.tx=b.door;wp.ty=b.y+b.h;wp.dir=0}}}
const ROADS=[T.PATH,T.PLAZA,T.ROAD,T.BRIDGE,T.DOCK,T.CONC,T.WALKW];
const site=(m,s,x,y,o)=>ob(m,Object.assign({t:'site',site:s,x,y,s:'site'},o||{}));
const hide=(m,h,x,y,s)=>ob(m,{t:'hide',hid:h,x,y,s:s||'hatch',solid:1});
const doc=(m,d,x,y,s,o)=>ob(m,Object.assign({t:'doc',doc:d,x,y,s:s||'desk',solid:1},o||{}));
const stock=(m,x,y,s,o)=>ob(m,Object.assign({t:'stock',x,y,s,solid:1},o));
const pzl=(m,x,y,s,o)=>ob(m,Object.assign({t:'puzzle',x,y,s,solid:1},o));
const pal=(skin,hair,top,leg,o)=>Object.assign({skin,hair,top,leg},o||{});
const nk=['ド','レ','ミ','ファ','ソ','ラ','シ'];
const melody=rnd=>{let m;do{m=Array.from({length:5},()=>nk[rnd(7)])}while(new Set(m).size<3);return m};
const timeAns=(rnd,kj,pre)=>{const h=1+rnd(11),mi=5*rnd(12);return{v:`${h}:${String(mi).padStart(2,'0')}`,k:`${pre||'午前'}${kj(h)}時${mi?kj(mi)+'分':'ちょうど'}`}};
const md=(rnd,kj)=>{const m=1+rnd(12),d=1+rnd(28);return{v:String(m).padStart(2,'0')+String(d).padStart(2,'0'),k:`${kj(m)}月${kj(d)}日`}};
K.VH={RM,EX,link,ROADS,site,hide,doc,stock,pzl,pal,melody,timeAns,md};

/* ================================================================
   中級1　水底村（みなそこむら）― ダム湖に沈んだ村
   ================================================================ */
const MS_FAM={柏:'木村',井桁:'井上',藤:'藤原',巴:'巴田',鷹の羽:'鷹野',橘:'橘'};
const MS_WATER=['tsathoggua','shuddemell','cthugha','color'];
K.addSC({id:'minasoko',tier:2,no:1,name:'水底村',kana:'みなそこむら',sub:'ダム湖に沈んだ村',
 blurb:'干ばつで干上がったダム湖の底から、半世紀前に沈んだ村が姿を現した。記録を頼まれて訪れた夜、土砂崩れで道が消える。',
 place:'村',folk:'村人',homeName:'湖畔荘',host:'chiyo',
 intro:['この夏、日本じゅうで雨が降らなかった。','緑ヶ淵ダムの水位は、観測史上もっとも低くなった。干上がった湖の底から、半世紀前に沈んだ村――旧水底村の屋根と鳥居が、姿を現した。','ニュースを見てまもなく、あなたのもとに一通の手紙が届いた。差出人は、ダム管理所の所長・沼田。「沈んだ村の記録を、外の方の目でまとめていただきたい」','手紙を届けに来たのは、灰色の背広を着た、物腰のやわらかい男だった。「あなたが、いちばんふさわしい」と、男は言った。','村に着いたその夜、山が崩れた。たった一本の峠道は、土砂の下に消えた。\n\n――復旧まで、七日。'],
 greet:[['chiyo','おはようございます。ゆうべの土砂崩れ、えらいことになったねえ。峠が開くまで七日はかかるって。'],['chiyo','湖の底の村なら、昼間に見に行けばいいよ。……夜は、だめだけど。']],
 items:{charm:{n:'水神の札',d:'古い木の札。眷属に捕まったとき、一度だけ退けてくれる。'},mirror:{n:'水鏡',d:'水神社の御神体の銅鏡。淵祭りの祭具。'},lidstone:{n:'石蓋の欠片',d:'湖の底の淵をふさいでいた石蓋の欠片。ひんやりと濡れている。'},dkey:{n:'所長の鍵',d:'沼田から預かった鍵。所長室の引き出しと、沼田家の蔵の鍵。'}},
 stock:{gas:6,lime:6,pest:4,ext:4,flood:3,dyn:10,shells:20,can:5},
 build(){
  const w=MB.world('world','水底村',72,54,T.MTN,'autumn');w.rockGround=1;
  MB.ell(w,36,22,33,21,T.GRASS,.06);
  MB.ell(w,34,42,26,11,T.SEA,.04);
  for(let y=30;y<=37;y++)for(let x=0;x<72;x++)if(gt(w,x,y)===T.SEA)st(w,x,y,T.MUD);
  rect(w,22,0,2,38,T.WATER);rect(w,22,19,2,1,T.BRIDGE);
  rect(w,59,30,2,22,T.CONC);
  rect(w,6,8,14,8,T.FIELD);
  rect(w,0,11,6,7,T.CLIFF);st(w,3,17,T.MOUTH);
  const P=T.PATH;
  MB.path(w,[[5,19],[21,19]],P);MB.path(w,[[24,19],[58,19]],P);MB.path(w,[[12,19],[12,9]],P);MB.path(w,[[3,18],[5,18],[5,19]],P);
  MB.path(w,[[34,19],[34,7]],P);MB.path(w,[[30,19],[30,30]],P);
  MB.path(w,[[58,19],[58,12],[64,12],[64,7],[70,7]],P);for(let x=66;x<72;x++)for(let y=5;y<=9;y++)st(w,x,y,T.ROCK);
  MB.path(w,[[58,19],[58,28],[59,30]],P);
  rect(w,43,25,9,5,T.PLAZA);
  rect(w,48,38,1,3,T.DOCK);
  const B=(o)=>MB.bld(w,o);
  B({id:'hunter',x:3,y:21,w:4,h:3,door:4,wall:'#7a6a52',roof:'#4a3a2a',to:'hunter',name:'猟師小屋'});
  B({id:'coop',x:12,y:21,w:6,h:3,door:14,wall:'#8a8a80',roof:'#4a5a6a',to:'coop',name:'農協倉庫',mark:'ware'});
  B({id:'kura',x:16,y:26,w:4,h:3,door:17,wall:'#e2ddd0',roof:'#3a3632',to:'kura',name:'沼田家の蔵',mark:'kura',lock:{flag:'kuraOpen',key:'dkey',txt:'沼田家の蔵。重い錠前がかかっている。',theft:10}});
  B({id:'inn',x:26,y:22,w:6,h:3,door:28,wall:'#8d7b60',roof:'#5a3a2a',to:'inn',name:'湖畔荘',mark:'inn'});
  B({id:'shop',x:26,y:14,w:5,h:3,door:28,wall:'#a39274',roof:'#5b4a2c',to:'shop',name:'よしの屋',mark:'shop'});
  B({id:'clinic',x:36,y:14,w:6,h:3,door:38,wall:'#d2cdbd',roof:'#3f6b70',to:'clinic',name:'診療所',mark:'clinic'});
  B({id:'police',x:44,y:14,w:4,h:3,door:45,wall:'#b9b3a2',roof:'#2e3c5e',to:'police',name:'駐在所',mark:'police'});
  B({id:'fire',x:50,y:14,w:4,h:3,door:51,wall:'#b84a3a',roof:'#5a2a22',to:'fire',name:'消防団詰所'});
  B({id:'hall',x:36,y:22,w:6,h:3,door:39,wall:'#7d6a55',roof:'#2f2a26',to:'hall',name:'公民館',mark:'hall'});
  B({id:'school',x:44,y:21,w:7,h:3,door:47,wall:'#c8bca0',roof:'#6a4a3a',to:'school',name:'分校',mark:'school'});
  B({id:'dam',x:53,y:24,w:5,h:3,door:55,wall:'#a8aca8',roof:'#3a4a4a',to:'dam',name:'ダム管理所',flat:1});
  B({id:'shrine',x:33,y:4,w:3,h:2,door:34,wall:'#7a2b22',roof:'#33261f',name:'水神社',mark:'shrine',txt:'小さな社だ。ダム建設のとき、湖の底の淵から移されたと聞いた。'});
  B({id:'sunken',x:24,y:32,w:5,h:3,door:26,wall:'#5a5248',roof:'#3a3530',to:'sunken',name:'湖底の家',broken:1,ground:T.MUD});
  B({id:'fuchi',x:40,y:32,w:4,h:3,door:41,wall:'#5a4a40',roof:'#2a2420',to:'fuchi',name:'淵の社',mark:'shrine',broken:1,ground:T.MUD});
  MB.link(w,ROADS.concat([T.MUD]),P);
  ob(w,{t:'warp',x:3,y:17,to:'kodo',tx:7,ty:12,dir:3});
  ob(w,{t:'vehicle',x:33,y:24,s:'truck',solid:1,col:'#c8c8c0'});ob(w,{t:'vehicle',x:34,y:24,solid:1});
  site(w,'well',41,20,{s:'well',solid:1});
  site(w,'field',12,12);site(w,'bridge',22,19);site(w,'pass',65,7);site(w,'mine',4,18);site(w,'water',48,40);site(w,'school',50,28);site(w,'shrine',34,7);
  ob(w,{t:'relic',item:'mirror',x:31,y:6,s:'shrinebox',solid:1,txt:'水神社の御神体、水鏡を納めた小さな祠だ。',takeLbl:'水鏡を持ち出す',takeTxt:'水鏡を懐に入れた。……ずしりと冷たい。',note:'水神社から水鏡を持ち出した',theft:20});
  doc(w,'yuisho',37,7,'sign');hide(w,'shrine_under',36,6,'hatch');
  doc(w,'monument',57,28,'monument');
  deco(w,33,36,'torii','湖の底にあった鳥居だ。半世紀ぶりに、日の光を浴びている。');deco(w,35,36,'post','湖の底にあった鳥居だ。');
  for(const[x,y]of[[12,33],[16,34],[50,33],[54,34]])deco(w,x,y,'grave','泥に半分埋もれた墓石。旧水底村の墓だ。');
  MB.area(w,24,30,58,38,'干上がった湖底');MB.area(w,0,30,72,54,'緑ヶ淵ダム湖');MB.area(w,52,22,62,32,'ダム管理所');MB.area(w,42,25,52,30,'分校の校庭');
  MB.area(w,56,4,72,13,'峠道');MB.area(w,28,2,40,10,'水神社');MB.area(w,5,7,21,16,'段々畑');MB.area(w,0,10,8,22,'古い坑道の入口');MB.area(w,0,17,21,30,'川の西');MB.area(w,21,17,25,21,'吊り橋');MB.area(w,24,10,58,30,'新水底の集落');
  MB.decorate(w,{trees:(x,y)=>y<12||x<6||x>62?.5:.05,rocks:.02,keep:[[42,24,52,30],[24,29,58,40],[30,2,38,9]],seed:11});
  const R=[];let m;
  // 湖畔荘
  m=RM('inn','湖畔荘',16,11,T.WOOD,'#2a2320','#7a6650');rect(m,1,1,6,4,T.TATAMI);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,8);
  ob(m,{t:'futon',x:3,y:2,s:'futon',solid:1});for(const x of[10,11])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  doc(m,'letter',5,1,'table');deco(m,3,7,'table','ちゃぶ台。湯呑みの底に、細かい泥が沈んでいる。');deco(m,14,1,'shelf','古い写真。湖に沈む前の水底村だ。棚田と、淵と、小さな社。');deco(m,14,8,'plant','鉢植え。葉が、湖のほうへ向かって伸びている。');R.push(m);
  // よしの屋
  m=RM('shop','よしの屋',14,9,T.WOOD,'#2a241e','#8a7558');EX(m,7);for(const x of[5,6,7,8])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  stock(m,1,1,'shelfcan',{item:'can',pool:'can',own:'yoshino',giveTxt:'持っていきな。ツケにしとくよ。'});stock(m,12,1,'shelf',{item:'light',once:1,own:'yoshino',giveTxt:'懐中電灯かい？ 夜の湖は真っ暗だからね、持っていきな。'});
  deco(m,1,6,'barrel','味噌樽。');deco(m,12,6,'barrel','漬物樽。');R.push(m);
  // 診療所
  m=RM('clinic','診療所',16,9,T.TILE,'#2b3134','#b9c3c2');EX(m,8);deco(m,3,2,'desk','診察机。');deco(m,4,2,'desk','書きかけのカルテ。');doc(m,'karte',1,1,'bookcase');
  for(const x of[10,12,14])deco(m,x,1,'bed','患者が眠っている。濡れた髪が、枕に貼りついている。');deco(m,12,6,'bench','待合の長椅子。');R.push(m);
  // 駐在所
  m=RM('police','駐在所',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'駐在所の無線機。壊れていて、雑音しか出ない。',ok:'雑音の向こうに、本署の声が聞こえた。……直った。駐在に頼めば、防災ヘリを呼べる。',note:'駐在所の無線を直した。駐在に頼めば防災ヘリを呼べる（5日目まで）'});
  doc(m,'notice',4,1,'board');stock(m,9,1,'locker',{item:'pistol',once:1,perk:'cop',check:'鍵開け',theft:15,txt:'鍵のかかったロッカー。中に拳銃があるはずだ。',stealTxt:'こじ開けて持ち出す'});R.push(m);
  // 消防団詰所
  m=RM('fire','消防団詰所',12,8,T.CONC,'#1d1f20','#7a5a52');EX(m,6);
  stock(m,2,1,'gascan',{item:'ext',pool:'ext',n:1,own:'takeuchi',giveTxt:'消火器か？ 持ってけ。どうせ、火事が出ても誰も来ねえ。'});
  ob(m,{t:'repair',x:9,y:1,s:'pump',solid:1,flag:'pumpFixed',sk:['機械修理'],txt:'消防団の可搬ポンプ。エンジンがかからない。',ok:'エンジンが唸りを上げた。沢から水を吸い上げて、遠くまで飛ばせそうだ。',note:'消防団の可搬ポンプを直した'});
  stock(m,10,5,'crate',{item:'tire',once:1,own:'takeuchi',giveTxt:'タイヤ？ 軽トラのか。裏に一本あったな、持ってけ。'});deco(m,1,5,'locker','法被と、ヘルメットが掛かっている。');R.push(m);
  // 公民館
  m=RM('hall','公民館',18,10,T.TATAMI,'#211a17','#5b4a3c');EX(m,9);
  doc(m,'roster',2,1,'bookcase');doc(m,'photo',6,1,'board');doc(m,'f1',15,1,'chest',{check:'図書館',ctxt:'古文書の箱がある。中を調べてみる。'});
  deco(m,9,1,'shrinealtar','小さな神棚。水神社の御札が祀られている。');deco(m,12,6,'table','座卓。区の寄り合いの書類が積まれている。');R.push(m);
  // 分校
  m=RM('school','分校',18,10,T.WOOD,'#2a2420','#b8a888');EX(m,9);
  pzl(m,4,1,'organ',{key:'mel',mode:'notes',n:5,done:'organDone',title:'オルガンを弾く（5音）',txt:'古い足踏みオルガン。湖に沈んだ分校から運ばれてきたものらしい。',lbl:'弾いてみる',ok:'最後の音が消えると、オルガンの脚元の板が、ことりと外れた。小さな木箱が隠されている。',reward:{items:{charm:1}},note:'分校のオルガンで校歌を弾き、水神の札を手に入れた'});
  doc(m,'song',2,1,'board');hide(m,'school_store',16,1,'locker');for(const[x,y]of[[6,5],[9,5],[12,5],[6,7],[9,7],[12,7]])deco(m,x,y,'desk','小さな机。いまは避難所として使われている。');R.push(m);
  // 農協倉庫
  m=RM('coop','農協倉庫',16,9,T.CONC,'#1d1f20','#6a6e68');EX(m,8);
  stock(m,2,1,'crate',{item:'lime',pool:'lime',n:2,theft:4,txt:'消石灰の袋が積まれている。'});stock(m,4,1,'shelfpaint',{item:'pest',pool:'pest',n:1,theft:4,txt:'農薬の瓶が並んでいる。ドクロの印がついたものもある。'});
  stock(m,13,1,'gascan',{item:'gas',pool:'gas',n:1,theft:4});stock(m,8,1,'crate',{item:'battery',once:1,theft:4,txt:'農機用のバッテリーがある。軽トラにも使えそうだ。'});
  ob(m,{t:'craft',x:11,y:6,s:'labdesk',solid:1,r:['igniter'],txt0:'作業台だ。工具がそろっている。'});R.push(m);
  // 猟師小屋
  m=RM('hunter','猟師小屋',10,7,T.WOOD,'#231c16','#6a5642');EX(m,5);
  stock(m,1,1,'locker',{item:'rifle',once:1,own:'gonzo',perm:'gunOK',perk:'farm',giveTxt:'……持ってけ。弾は自分で込めろ。'});stock(m,8,1,'crate',{item:'shells',pool:'shells',n:10,own:'gonzo',perm:'gunOK',giveTxt:'弾か。無駄撃ちするなよ。'});
  deco(m,4,1,'shelf','熊の毛皮と、干した薬草。');R.push(m);
  // ダム管理所
  m=RM('dam','ダム管理所',22,12,T.CONC,'#1c2022','#8a9294');EX(m,4);
  rect(m,12,6,9,1,T.WALL);rect(m,12,7,1,4,T.WALL);
  ob(m,{t:'door',x:16,y:6,s:'door',pad:1,solid:1,flag:'magOpen',col:'#5a6058',pz:{key:'dam',mode:'digits',n:4,title:'火薬庫のテンキー（4桁）',txt:'火薬庫の鉄扉。テンキー式の錠がついている。',ok:'ピッ――錠が外れた。',ng:'ブー、と低い音が鳴った。',note:'管理所の火薬庫を開けた'}});
  ob(m,{t:'script',fn:'numdesk',x:2,y:1,s:'desk',solid:1});ob(m,{t:'script',fn:'drawer',x:3,y:1,s:'drawer',solid:1});
  doc(m,'memo',6,1,'board');doc(m,'oplog',8,1,'bookcase');
  ob(m,{t:'script',fn:'gate',x:11,y:1,s:'console',solid:1});
  ob(m,{t:'rescue',x:14,y:1,s:'phone',solid:1,perm:null,txt2:'管理所の衛星電話だ。外とつながっている。',useSk:['電子工学','図書館','説得']});
  ob(m,{t:'repair',x:17,y:1,s:'gen',solid:1,flag:'genFixed',sk:['電気修理','機械修理'],txt:'非常用の発電機。止まっている。',ok:'発電機が力強く回りはじめた。大きな照明も使えそうだ。',note:'管理所の発電機を直した'});
  stock(m,19,1,'crate',{item:'flood',pool:'flood',own:'numata',giveTxt:'投光器ですか。……ええ、どうぞ。夜の湖は暗いですからね。'});
  stock(m,20,3,'gascan',{item:'fuel2',once:1,own:'numata',giveTxt:'ガソリンですか？ 公用車の予備です。どうぞ。'});
  stock(m,19,9,'milred',{item:'dyn',pool:'dyn',n:2,theft:8,txt:'保守工事用のダイナマイトの木箱だ。'});stock(m,15,9,'gascan',{item:'gas',pool:'gas',n:1,theft:4});hide(m,'dam_pass',20,7,'hatch');R.push(m);
  // 沼田家の蔵
  m=RM('kura','沼田家の蔵',14,9,T.WOOD,'#1c1a18','#d8d2c2',{dark:1});EX(m,7);site(m,'kura',7,4);
  pzl(m,2,1,'chest',{key:'out',mode:'digits',n:2,done:'nagaDone',title:'長持のダイヤル錠（2桁）',txt:'古い長持。真鍮のダイヤル錠がついている。蓋に、墨で「村を出た家の数」と書かれている。',ok:'カチリ、と錠が外れた。中に、古い巻物が入っていた。',reward:{docs:['f3']},note:'蔵の長持を開けた'});
  hide(m,'kura_under',11,6,'hatch');deco(m,6,1,'shelf','古い漁具と、湖に沈んだ家の表札が並んでいる。表札には「沼田」。');R.push(m);
  // 湖底の家
  m=RM('sunken','湖底の家',14,8,T.MUD,'#14120f','#4a4036',{dark:1});EX(m,6);
  pzl(m,6,1,'clock',{key:'fill',mode:'time',done:'clockDone',title:'柱時計の針を合わせる',txt:'泥をかぶった柱時計。針は止まっている。文字盤の下に、小さな引き出しがあるようだ。',ok:'カチリ――時計がひとつだけ鳴り、文字盤の下の引き出しが開いた。',reward:{docs:['f2','wet']},note:'湖底の家の柱時計を合わせた'});
  hide(m,'sunken_oshi',12,1,'drawer');deco(m,2,1,'shrinealtar','泥に埋もれた仏壇。位牌が、きれいに拭かれている。……誰が、拭いたのだろう。');deco(m,9,5,'table','ちゃぶ台。泥の上に、湯呑みが五つ並んでいる。どれも、水で満たされている。');R.push(m);
  // 淵の社
  m=RM('fuchi','淵の社',16,12,T.CAVEF,'#16130f','#3e3832',{dark:1});EX(m,8);
  rect(m,6,6,4,3,T.WATER);rect(m,1,4,14,1,T.WALL);
  ob(m,{t:'door',x:8,y:4,s:'door',solid:1,flag:'fuchiOpen',col:'#6a655c',pz:{key:'mon',mode:'symbols',n:4,opts:['柏','井桁','藤','巴','鷹の羽','橘'],title:'石扉に嵌める紋を、順番に選ぶ',txt:'巨大な石の扉。表面に四つの窪みがあり、家紋を嵌めこむようになっている。足もとに、六つの紋石が転がっている。',ok:'地響きとともに、石の扉が沈んでいった。奥から、冷たい水の匂いが吹いてくる。',ng:'扉はびくともしない。',note:'淵の社の石扉を開いた'}});
  ob(m,{t:'relic',item:'lidstone',x:3,y:8,s:'stonebox',solid:1,theft:0,txt:'淵のほとりに、割れた石蓋が転がっている。欠片のひとつが、手で持てるくらいの大きさだ。',takeLbl:'欠片を持っていく',takeTxt:'石蓋の欠片を手に入れた。……濡れていないのに、ひどく冷たい。',note:'淵の社で石蓋の欠片を拾った'});
  ob(m,{t:'galtar',x:8,y:1,s:'altar',solid:1});site(m,'altar',10,2);deco(m,12,8,'skull','白骨。……いや、泥でできた、人の形だ。');R.push(m);
  // 古い坑道
  m=MB.mk('kodo','古い坑道',16,14,T.CAVEW,{dark:1,fl:T.CAVEF,wallTop:'#16130f',wallFace:'#3e3832'});
  rect(m,7,9,2,5,T.CAVEF);rect(m,2,8,12,2,T.CAVEF);rect(m,2,2,2,7,T.CAVEF);rect(m,2,2,11,2,T.CAVEF);
  st(m,7,13,T.CAVEF);ob(m,{t:'warp',x:7,y:13,to:'world',tx:3,ty:18,dir:0});m.entry=[7,12];
  hide(m,'kodo_deep',12,2,'nook');deco(m,12,8,'crate','錆びたつるはしと、壊れたカンテラ。');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'inn',x:8,y:8,dir:3},wake:{map:'inn',x:3,y:3,dir:0},mobZone:[24,12,58,30],
 npcs:[
  {id:'chiyo',name:'女将・千代子',role:'女将',slots:['host'],map:'inn',x:11,y:2,pal:pal('#e8c6a4','#3a2a22','#5a6a7a','#3a4048'),food:1,foodTxt:'握り飯じゃなくて悪いけど、缶詰でも持っていきな。',
   l:['湖畔荘へようこそ。峠がふさがっちまって、災難だったねえ。部屋は奥の座敷を使っておくれ。','夜はね、湖のほうへ行っちゃいけないよ。……母さんが、よくそう言ってた。','最近、夜中に、宿の前を濡れた足音が通るの。……あんたも、聞いた？','今日で七日目だね。……どうか、無事に帰っておくれ。'],cold:'……あんたのことを、村の人たちが噂してるよ。あんたが来てから、おかしなことばかりだって。',
   topics:[{id:'old',label:'湖に沈んだ村のことを聞く',run:async(G,n)=>{await G.say(n.name,'母さんは旧水底村の生まれでね。ダムができる前の年に、この新しい集落へ越してきたんだって。');await G.say(n.name,'母さん、よく言ってたよ。「七つの家は、水の底で番をしてる。だから湖に近づいちゃいけない」って。何の番なんだか、とうとう教えてくれなかったけど。');G.note('chiyo_old','女将の話：「七つの家は、水の底で番をしている」')}},
    {id:'truck',label:'軽トラを借りられないか聞く',run:async(G,n)=>{await G.say(n.name,'裏の軽トラかい？ 動くなら、好きに使っていいよ。でもね、バッテリーは上がってるし、タイヤもぺしゃんこ。ガソリンも空っぽさ。');await G.say(n.name,'バッテリーなら農協の倉庫、タイヤは消防の竹内さんとこにあるかもね。ガソリンは……ダムの管理所なら、公用車の予備があるはずだよ。');G.note('truck','軽トラの修理：バッテリー（農協倉庫）・タイヤ（消防団詰所）・ガソリン（ダム管理所）')}}]},
  {id:'takamura',name:'医師・高村',role:'医師',slots:['medic'],map:'clinic',x:5,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#cfcac0','#e6e4dc','#555555',{inner:'#2f4466',coat:1}),
   l:['診療所の高村です。もう四十年、この村で医者をやっとります。具合が悪くなったら、いつでも。','ずぶ濡れで運ばれてくる人が増えた。……みな、湖へは行っていないと言うんだがね。','湖の底を歩く人影を見た、と言う患者が多い。集団でそういう夢を見るものかね。','私は最後まで、ここにいますよ。'],cold:'……すまんが、今は手が離せない。',
   topics:[{id:'kar',label:'湖から上がった遺体のことを聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'先代の医者の記録が、そこの棚にあります。ダムに水が溜まった翌年のものだ。');await G.say(n.name,'……溺れたはずの遺体の肺に、水が入っていなかった。先代は、それを「あがる必要がない」と書いた。私には、その意味がまだわからんのです。')}}]},
  {id:'iwase',name:'駐在・岩瀬',role:'駐在',slots:['law'],map:'police',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['駐在の岩瀬です。峠は七日後に復旧の見込みです。それまで、村から出ないでください。','無線が壊れてしまって……直せる人がいれば、防災ヘリを呼べるんですが。','湖の底の家に灯りが見えるって届けが、もう十一件です。……自分も、見ました。','七日目ですね。……自分は最後まで、ここの駐在です。'],cold:'……よそから来た人が、あちこち嗅ぎ回ってると苦情が来てます。おとなしくしていてください。',
   topics:[{id:'light',label:'懐中電灯を借りる',when:(G,S)=>!S.items.light,run:async(G,n)=>{G.give('light');await G.say(n.name,'夜の湖は真っ暗です。これを持っていってください。');await G.say('','懐中電灯を手に入れた。')}}]},
  {id:'yoshino',name:'店主・芳野',role:'店主',slots:['shop'],map:'shop',x:7,y:2,pal:pal('#e0b893','#5a5a5a','#7a5a3a','#4a4036'),present:S=>S.min<1200,
   l:['いらっしゃい。峠が開くまで、品物も入ってこないねえ。要るものがあったら棚から持っていきな。','あんまり買い占めないでくれよ。','うちの婆さんがね、湖の底の妹に会いに行くって、夜中に出ていこうとするんだ。','……店は閉めるよ。持っていけるもんは、持っていきな。'],cold:'……あんたに売るもんはないよ。'},
  {id:'mizuno',name:'区長・水野',role:'区長',slots:['elder'],map:'hall',x:9,y:3,pal:pal('#cfa985','#e0ddd4','#2a2a33','#22222a'),
   l:['区長の水野です。外の方に村の記録を残していただけるのは、ありがたいことです。','湖の底へは、昼間だけになさい。','……湖のことは、そっとしておいてくだされ。','今宵は、どこにも出ずに。'],cold:'よそ者が。村をかき回しおって。',
   topics:[{id:'roster',label:'「残留」の七戸のことを問う',when:(G,S)=>S.docs.includes('roster'),run:async(G,n)=>{await G.say(n.name,'……名簿を見なさったか。');await G.say(n.name,'あの七戸は、移転を拒んで、湖の底に残ったんです。淵の蓋の番としてな。国がダムを造ったのは、水の重さで淵に蓋をするためじゃった。');await G.say(n.name,'七戸の中には、管理所の沼田さんの家も入っとります。あの人の婆さまは、水の底じゃ。');G.note('mizuno','区長の話：残留の七戸は「淵の蓋の番」として湖の底に残った。沼田の祖母もその一人')}},
    {id:'mirror',label:'水鏡を貸してほしいと頼む（言いくるめ）',when:(G,S)=>!S.items.mirror&&!S.F.took_mirror&&(S.items.lidstone||S.known),run:async(G,n)=>{const r=await G.check('言いくるめ');if(r.ok){G.give('mirror');G.S.F.mirrorLent=1;await G.say(n.name,'……淵祭りを、やりなさるつもりか。ならば、これを。必ず、淵に還してくだされ。');await G.say('','水鏡を手に入れた。')}else{G.hostile(15,'村人の目が厳しくなった');await G.say(n.name,'たわけたことを。御神体を、よそ者に渡せるものか。')}}}]},
  {id:'numata',name:'所長・沼田',role:'ダム所長',slots:['guard'],map:'dam',x:5,y:3,present:S=>S.min<1260&&!S.F.numataGone,pal:pal('#dcb592','#2a2a2a','#5a6a5a','#3a4a3a',{hat:'#e0e0d8'}),
   l:['ようこそ、お越しくださいました。所長の沼田です。記録のほう、どうぞよろしくお願いします。','湖底は昼のうちに。足もとが悪いですから。','……記録は、進んでいますか。','七日目ですね。今夜は……家族が、帰ってくるんです。'],cold:'……記録係の方にしては、ずいぶん余計なところまで調べていらっしゃる。',
   topics:[{id:'conf',label:'放流記録と、濡れた手紙のことを問いただす',when:(G,S)=>S.docs.includes('log')&&S.docs.includes('wet'),run:async(G,n)=>{
     await G.say(n.name,'……読んだんですね。');await G.say(n.name,'祖母から手紙が届くようになったのは、去年の春です。濡れたままの手紙が、毎朝、管理所の郵便受けに入っている。「上へあがりたい」と。');
     await G.say(n.name,'灰色の背広の方が、教えてくれました。湖を干せば、みんな帰ってこられると。……五十年ですよ。水の底で、五十年。それを助けて、何が悪いんです。');
     const c=await G.choose(['湖の底には、蓋をされたものがいる。やめるよう説得する','……手を貸す']);
     if(c===0){const r=await G.check(G.best(['説得','心理学']),G.S.docs.includes('f1')?20:0);if(r.ok){G.S.F.numataStop=1;G.give('dkey');await G.say(n.name,'……わかっていたんです。手紙の字が、少しずつ、祖母の字じゃなくなっていくのを。');await G.say(n.name,'ゲートは、もう開けません。これを。所長室の引き出しと、うちの蔵の鍵です。');await G.say('','所長の鍵を手に入れた。');G.note('numata','沼田を説得した。もう放流はしない。所長の鍵を預かった')}else{G.hostile(15,'');await G.say(n.name,'あなたに、何がわかるんですか。……帰ってください。')}}
     else{G.S.F.numataHelp=1;await G.say(n.name,'……ありがとう。七日目の朝、最後のゲートを開けます。あなたにも、見届けてほしい。');G.note('numata','沼田に、手を貸すと約束した')}}}]},
  {id:'takeuchi',name:'消防団・竹内',role:'消防団の分団長',slots:['worker'],map:'fire',x:6,y:2,pal:pal('#d9b38c','#222','#2a3a5a','#2a2a3a',{hat:'#c8a030'}),
   l:['消防団の竹内だ。土砂崩れの後片づけで手いっぱいでな。','車の修理なら、まあ、少しはわかる。','ポンプが壊れたままなんだ。直せるやつがいりゃあな。','……出るなら今日しかねえぞ。'],cold:'よそ者の相手してる暇はねえ。',
   topics:[{id:'pump',label:'壊れたポンプのことを聞く',run:async(G,n)=>{await G.say(n.name,'可搬ポンプか。沢の水を吸い上げて、百メートル先まで飛ばせる代物なんだが、エンジンがいかれちまった。機械に強いやつなら、直せるかもしれねえ。');G.note('pump','消防団詰所の可搬ポンプは壊れている（機械修理で直せる）')}}]},
  {id:'gonzo',name:'猟師・権蔵',role:'猟師',slots:['odd'],map:'hunter',x:5,y:2,hint:'hide',hintTxt:'……昔な、村の者は、いざとなったら「{H}」に逃げこんだもんだ。覚えとけ。',pal:pal('#c99a6e','#8a8680','#5a4a30','#3c3828',{hat:'#6a5a3a',brim:1}),
   l:['……なんだ。猟師の小屋に、何の用だ。','湖には近づくな。あそこはもう、湖じゃねえ。','夜、鉄砲を抱いて寝てる。……何かが、戸の外で息をしてやがる。','……七日目か。'],cold:'……帰れ。',
   topics:[{id:'1970',label:'五十年前のことを聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'……わしは十のとき、ダムに水が溜まるのを見た。');await G.say(n.name,'水が二階の窓まで来たとき、残った七つの家の窓に、いっせいに灯りがついた。中で、みんなが手を振ってた。笑ってな。……それきりだ。');G.note('gonzo','権蔵の話：水が窓まで来たとき、七つの家に灯りがともり、皆が笑って手を振っていた')}},
    {id:'gun',label:'猟銃を貸してほしいと頼む（説得）',when:(G,S)=>!S.F.gunOK&&!S.items.rifle,run:async(G,n)=>{const r=await G.check('説得',G.S.day>=5?20:0);if(r.ok){G.S.F.gunOK=1;await G.say(n.name,'……ちっ。棚のを持ってけ。弾もだ。ただし、人には向けるな。')}else await G.say(n.name,'鉄砲は貸せねえ。')}}]},
  {id:'otoki',name:'おとき婆',role:'湖を見つめる老婆',slots:['odd'],map:'world',x:32,y:29,dir:0,present:S=>S.day<6&&S.min<1140,pal:pal('#d6b08c','#d2cec3','#5a5a6a','#4c483f'),
   l:['……あんた、よそのひとかい。湖の底の村を、見に来たんだね。','妹がね、あそこにおるんよ。橘の家に嫁いで、残ったんよ。','ゆうべ、妹が窓から手を振っとった。……あたしも、もうすぐ行くよ。','……'],cold:'……',
   topics:[{id:'sis',label:'妹さんのことを聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'残った七つの家はね、淵の蓋の番をしとるんよ。淵には、眠っとるもんがおる。水が重しになって、蓋が開かんようにしとるの。');await G.say(n.name,'蓋を閉じるにはね、四つの家の紋を、順番どおりに嵌めるんだって。公民館の古い写真に、その順番が写っとるよ。');G.note('otoki','おとき婆の話：淵の蓋の石扉は、四家の紋を順に嵌めて開く。順番は公民館の古写真に')}}]}
 ],
 docs:{
  letter:{t:'依頼の手紙',x:'拝啓　突然のお便り、失礼いたします。緑ヶ淵ダム管理所の沼田と申します。\n\nこの夏の渇水で、湖の底から旧水底村が姿を現しました。村がまだ地上にあったころを知る者は、年々少なくなっております。外の方の目で、村の記録をまとめていただけないでしょうか。\n\nあなた様のことは、ある方からご紹介いただきました。灰色の背広の、物静かな方です。湖畔荘に部屋を取ってございます。　沼田 浩'},
  monument:{t:'ダムの竣工記念碑',x:'緑ヶ淵ダム\n昭和四十五年{DAMK}竣工\n\nこの湖の底に眠る、わがふるさと旧水底村に捧ぐ。'},
  memo:{t:'管理所の掲示',x:'【所員各位】\n火薬庫の暗証番号は、ダムの竣工記念碑に刻まれた月日の四桁とする。部外者に口外せぬこと。\n――所長 沼田'},
  roster:{t:'旧水底村　移転者名簿',x:'旧水底村　移転者名簿（昭和四十五年）\n\n全{ALLK}戸。\n\n最後の頁に、七つの家の名が朱で囲まれ、「残留」と書き添えてある。木村、井上、藤原、巴田、鷹野、橘、沼田。\n\n欄外に、震える字で一行。「七戸、移転を拒む。淵の蓋の番として、村に残ると」'},
  photo:{t:'公民館の古写真',x:'公民館の壁に掛かった古い写真。裏書きにこうある。\n\n「昭和四十五年　淵祭り　最後の奉納。淵の蓋の前に立つ、蓋の番の四家。左から――{MONF}。この並びは、蓋を閉じる順である」'},
  f1:{t:'淵祭りの祭文（一）',x:'水の底に、眠れるものあり。四家の紋をもって錠とし、水の重さをもって蓋とす。\n\n地の底より来るもの、火をまとうもの、星より落ちたる色。これらはみな、水を厭う。湖の水満つれば、ふたたび眠る。'},
  f2:{t:'淵祭りの祭文（二）',x:'眠れるものの名を知り、水鏡にその名を映せ。石蓋の欠片を淵に還し、名を三たび、水に沈めよ。'},
  f3:{t:'淵祭りの祭文（三）',x:'祈りは、蓋の番の血でなくともよい。名を知る者の祈りであれば、淵はそれを聞く。\n\nただし、祈りは一度きり。二度目の祈りは、淵の底へ引かれる。'},
  oplog:{t:'ダムの古い運転日誌',x:'緑ヶ淵ダム　運転日誌　昭和四十五年十一月一日\n\n{FILLK}、湛水開始。\n\n旧村に残留の七戸、最後まで戸を開けず。水が窓に届くころ、七つの家の窓に、いっせいに灯りがともった。誰も、逃げようとはしなかった。\n\n――記録係、ここに書くのを、ためらう。'},
  log:{t:'放流記録の写し',x:'公表されている放流量と、ゲートの開度の記録が、まるで合わない。\n\nこの半年、毎晩午前二時から四時まで、ゲートが全開になっている。操作者の欄には、毎回同じ判子。――沼田。\n\n渇水ではなかった。誰かが、湖を干していた。'},
  wet:{t:'濡れた手紙の束',x:'引き出しの奥から、濡れた手紙の束が出てきた。水に浸かったままなのに、字はにじんでいない。\n\n「ひろしへ。そろそろ上へあがりたいよ。水を、もう少し減らしておくれ」\n「ひろしへ。灰色の背広の方が、やり方を教えてくださるそうだ。ありがたいことだね」\n「ひろしへ。もうすぐだよ。七日目に、みんなで帰るからね」\n\n差出人は、沼田トメ。管理所の所長・沼田浩の、祖母の名前だ。'},
  karte:{t:'先代の医師の検案記録',x:'ダムに水が溜まった翌年。湖から上がった遺体の検案記録。\n\n「肺に水なし。にもかかわらず、死後、長く水中にあった形跡あり。皮膚に、うろこ状の変化」\n\n欄外に、先代の医師の走り書き。「残留の七戸の者、遺体あがらず。……あがってこないのではなく、あがる必要がないのではないか」'},
  song:{t:'分校の校歌の楽譜',x:'水底分校の校歌。湖に沈んだ分校から、楽譜だけが引き継がれた。\n\n「みなそこの　しずくはひかり　ふちの神　ねむれ　ねむれと　うたうなり」\n\n最初の小節に、旋律が書きこまれている。――{MEL}'},
  notice:{t:'駐在所の届け出の綴り',x:'この一か月で、同じ届けが十一件。\n\n「湖の底の家に、夜、灯りが見える」\n「湖底を、ずぶ濡れの人が歩いていた。声をかけると、旧水底の言葉で返事をした」\n「死んだはずの祖母を見た」'},
  yuisho:{t:'水神社の由緒書き',x:'水神社由緒\n\n旧水底村の淵にあった水神の社を、ダム建設にあたりこの地に移した。御神体の水鏡は、淵祭りに用いる祭具でもある。\n\n淵の社の本殿と石蓋は移すことができず、いまも湖の底に残されている。'},
  gray:{t:'灰色の頁（二）',x:'引き出しの奥に、灰色の便箋が一枚。\n\n「沼田様　放流記録の書き換えの手順は、お伝えしたとおりで結構です。湖の底のご家族も、きっとお喜びでしょう。\n\nなお、七日目を見届ける方を、お一人お送りします。記録の得意な方を選びました。どうぞよしなに。　灰谷」\n\n――あなたは、記録係として招かれたのではなかった。見届け役として、送りこまれたのだ。'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),all=31+rnd(15),t=timeAns(rnd,kj);return{dam:d.v,damK:d.k,all,allK:kj(all),out:String(all-7),mon:shuf(['柏','井桁','藤','巴','鷹の羽','橘']).slice(0,4),fill:t.v,fillK:t.k,mel:melody(rnd)}},
 vars(S){const z=S.pz;return{DAMK:z.damK,ALLK:z.allK,MONF:z.mon.map(c=>`${c}の紋の${MS_FAM[c]}家`).join('、'),FILLK:z.fillK,MEL:z.mel.join('　')}},
 hides:{kodo_deep:['古い坑道の奥','坑道の奥は落盤でふさがれていて、入れない。'],kura_under:['沼田家の蔵の地下','地下には水が溜まっている。ここは無理だ。'],sunken_oshi:['湖底の家の押し入れ','押し入れの中は、泥と水でいっぱいだ。'],school_store:['分校の用具室','用具室の扉は、内側から何かで押さえられている。'],shrine_under:['水神社の床下','床下には、誰かの古い寝床がある。……ここは、もう誰かが使っている。'],dam_pass:['管理所の点検通路','点検通路は、ゲートの水音がひどくて、とても長くはいられない。']},
 sites:{pass:'峠道の崩落地点',well:'村の古井戸',shrine:'水神社の前',mine:'古い坑道の入口',field:'段々畑',bridge:'吊り橋',school:'分校の校庭',kura:'沼田家の蔵',water:'湖の船着き場',altar:'淵の社の祭壇'},
 vehicle:{name:'軽トラック',short:'林道',parts:['battery','tire','fuel2'],helper:'takeuchi',goal:'軽トラで林道を抜ける',hint:'湖畔荘の軽トラを直せば、7日目に林道から峠を越えられる（バッテリー・タイヤ・ガソリン）。',txt:'湖畔荘の古い軽トラだ。バッテリーは上がり、タイヤはぺしゃんこ、燃料も空っぽだ。',ok:'エンジンが咳きこむように動き出した。……林道なら、峠を抜けられる。',depart:'あなたは軽トラに乗りこみ、崩れかけた林道へハンドルを切った。'},
 rescue:{name:'防災ヘリ',place:'分校の校庭',zone:[43,25,51,29],spot:[45,26],site:'school',perm:'iwase',need:'radioFixed',hint:'駐在所の無線を直して駐在に頼むか、ダム管理所の衛星電話で、5日目までに要請する。7日目の12時〜15時に分校の校庭へ。',okTxt:'「了解。七日目の正午、分校の校庭に防災ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['mirror','lidstone'],txt:'淵の社の奥。黒い水をたたえた淵を見下ろす、古い祭壇がある。',lbl:'水鏡に名を映し、石蓋の欠片を淵に還して祈る',pray:'水鏡を淵にかざし、石蓋の欠片を黒い水に沈めた。祭文を、低く唱える。',fragName:'淵祭りの祭文',hint:'「眠れるものの名」を知ったうえで、湖底の淵の社の祭壇で祈る。祈りは一度きり。'},
 T:{oldbook:'蔵の片づけをしてたら、こんな古い本が出てきたのよ。母さんのだと思うんだけど、あたしには読めなくてね。',notice:'{I}がなくなったって、区長さんがえらい剣幕でね。……まさか、あんたじゃないだろうね？',deadline:'防災無線が鳴った。「……防災ヘリの要請は、本日まで……」',caught:'玄関の前で倒れてたんだよ。ずぶ濡れで、震えて……いったい、何に会ったの？'},
 async morning(G,d){const S=G.S;
  if(d===2){await G.say(G.NPC.chiyo.name,'ゆうべ、湖の方に灯りが見えたって、みんな言ってるよ。湖の底の、沈んだ家にさ。');G.note('lights','湖の底の沈んだ家に、夜、灯りが見えるという')}
  if(d===3){await G.say('','夜明け前、窓の外を管理所の車が通っていった。ダムのほうから、戻ってくるところだった。');G.note('numata_car','夜明け前、管理所の車がダムから戻ってきた')}
  if(d===5){await G.say('','湖の水位が、また下がった。干上がった湖底が、きのうより広がっている。雨は、一滴も降っていないのに。');if(!S.F.numataStop)G.note('drop','雨も降らないのに、湖の水位が下がり続けている')}
  if(d===6){await G.say('','宿の玄関に、濡れた足跡が点々と続いていた。……外から中へ。あなたの部屋の前で止まって、また外へ。');await G.sanLoss(1,'部屋の前で止まった足跡')}},
 async after(G,d){const S=G.S;if(d!==7)return;
  if(S.F.numataHelp){await G.say('','夜明け。ダムのほうで、サイレンが長く鳴った。最後のゲートが、開いていく。');return G.ending('okaeri')}
  if(S.F.gateClosed){await G.say('','夜のうちに、湖は満ちていた。七日ぶりの雨が、干上がっていた湖底を、すっかり水の下に沈めていた。');if(MS_WATER.includes(S.boss))return G.ending('mantan');await G.say('','……だが、気配は消えない。それは、水を恐れるものではなかった。');G.note('mantan_ng','湖は満ちた。だが、それは水を恐れるものではなかった')}},
 async night(G,d){const S=G.S;if(d===6&&S.F.gateClosed&&!S.F.numataStop){await G.say('','夜中、ダムのほうでサイレンが鳴った。……閉じたはずのゲートが、また開いていく音がする。');S.F.gateClosed=0;G.note('reopen','閉じたゲートを、誰かが夜中に開け直した')}},
 timer(G,d,min){const S=G.S;if(d>=5&&min>=1200&&S.map==='world'&&!S.F.feast&&!G.S.F.numataHelp){const P=G.P;if(P.x>=22&&P.x<=32&&P.y>=34&&P.y<=37)return async()=>{S.F.feast=1;await G.scare('deep',900);await G.say('','湖底の家の窓に、灯りがともっていた。中から、笑い声と、椀を鳴らす音が聞こえる。');await G.say('???','「よう来なさった。さあ、上がって。冷えたろう」');const c=await G.choose(['戸を開けて、中に入る','走って逃げる']);if(c===0)return G.ending('minasoko');await G.sanLoss(2,'湖底の宴');await G.say('','振り返ると、窓の灯りは消えていた。ただ、戸の隙間から、濡れた手が一本、こちらへ伸びていた。')}}return null},
 use:{
  async numdesk(G){const S=G.S,n=G.NPC.numata;if(G.present(n)&&n.map==='dam'&&!S.F.numataStop){await G.say(n.name,'あ、そこは私の机です。……書類が散らかっていて、お恥ずかしい。');return}await G.readDoc('log')},
  async drawer(G){const S=G.S;if(S.docs.includes('gray')){await G.say('','空の引き出しだ。');return}if(!S.items.dkey&&!S.F.drawerOpen){await G.say('','所長の机の引き出し。鍵がかかっている。');const c=await G.choose(['鍵開けを試す','やめておく']);if(c)return;const n=G.NPC.numata;if(G.present(n)&&n.map==='dam'&&!S.F.numataStop){await G.say(n.name,'……何をしているんです？');G.hostile(10,'村人の目が厳しくなった');return}await G.spend(30);const r=await G.check('鍵開け');if(!r.ok){await G.say('','開かない。');return}S.F.drawerOpen=1}await G.readDoc('gray')},
  async gate(G){const S=G.S,n=G.NPC.numata;
   if(S.F.gateClosed){await G.say('','放流ゲートは閉じてある。窓の外は雨だ。水位計の針が、ゆっくりと上がっていく。');return}
   await G.say('','ダムの操作盤。放流ゲートの開度を示すランプが、四つとも点いている。……ゲートが開いたままだ。');
   if(!S.docs.includes('log')){await G.say('','（なぜ開いているのか、わからない。記録を調べたほうがよさそうだ）');return}
   if(G.present(n)&&n.map==='dam'&&!S.F.numataStop){await G.say(n.name,'触らないでください。……それは、私の仕事です。');return}
   if(S.day>=7){await G.say('','……今から閉じても、もう間に合わない。');return}
   const c=await G.choose(['放流ゲートを閉じる（機械修理）','やめておく']);if(c)return;
   await G.spend(30);const r=await G.check(G.best(['機械修理','電子工学']),20);
   if(r.ok){S.F.gateClosed=1;await G.say('','重い音とともに、ゲートが閉じていく。外では、七日ぶりの雨が降りはじめていた。……湖は、満ちるだろうか。');G.note('gate','ダムの放流ゲートを閉じた。湖が満ちれば、水を厭うものは封じられる？')}else await G.say('','操作の手順がわからない。')}
 },
 endings:[
  {id:'mantan',t:'満水',k:'生還',x:'閉じたゲートの向こうで、七日ぶりの雨が、干上がった湖を埋めていった。\n\n地の底から這い上がろうとしていたものは、押し寄せる水に呑まれ、悲鳴のような泡を残して沈んでいった。淵の祭文は、正しかった。\n\n峠が開いた日、あなたは村を出た。湖の底の家々は、もう見えない。ただ、満々とたたえた湖面に、ときどき七つの灯りが揺れるという。'},
  {id:'okaeri',t:'おかえり',k:'人怖',x:'「ありがとう。あなたのおかげで、みんな帰ってこられる」\n\n沼田が最後のゲートを開いた。夜明けの湖底から、ずぶ濡れの人々が上がってくる。木村、井上、藤原、巴田、鷹野、橘、そして沼田。みな、五十年前と同じ顔で笑っていた。\n\n彼らの後ろから、もっと大きなものが上がってきた。蓋の番が、蓋を離れたのだ。\n\n沼田は、祖母の濡れた手を握って泣いていた。それが、あなたの見た最後の光景だった。'},
  {id:'minasoko',t:'水の底の村',k:'変異',x:'湖底の家の戸を開けると、座敷に膳が並んでいた。ずぶ濡れの家族たちが、あなたを手招きする。\n\n椀の汁は、湖の水の味がした。飲み干すと、胸が楽になった。息をしなくても、平気になった。\n\n翌朝、宿の女将はあなたの部屋を片づけた。湖のほうから、楽しげな笑い声が聞こえたという。'}
 ],
 endTx:{
  escape:'軽トラは、崩れかけた林道を這うように登っていった。峠の上で車を止め、振り返る。\n\n眼下の湖に、無数の灯りがともっていた。湖の底の家々の窓だ。そのひとつで、誰かが手を振っている。……あなたは、見なかったことにした。',
  heli:'ヘリが分校の校庭を離れた。窓の下で、干上がった湖が黒く口を開けている。\n\n湖の底を、ずぶ濡れの人々が列をなして歩いていた。七つの家の家族たち。その先頭に、管理所の作業服を着た男が一人。\n\n「あそこで、何があったんです？」隊員に聞かれても、あなたは答えられなかった。',
  hide:'長い夜だった。隠れ家の暗闇で、あなたは息を殺し続けた。外を、濡れた足音がいくつも通り過ぎていく。\n\n八日目の朝。外へ出ると、村は静かだった。湖のほうへ、濡れた足跡が無数に続いている。村人の半分が、いなくなっていた。',
  slay:'それは、ゆっくりと湖の底へ崩れ落ちていった。\n\n夜明け。干上がった湖底に、雨が降りはじめた。七日ぶりの雨だった。三か月後、湖は満水になり、旧水底村は、ふたたび水の底へ沈んだ。',
  seal:'水鏡に名を映し、石蓋の欠片を淵に還す。祭文を唱え終えると、淵の底から、長いため息のような泡が昇ってきた。\n\n空が暗くなり、雨が降りはじめた。湖が満ちていく。湖底の家々の灯りが、ひとつ、またひとつと水に沈んでいく。\n\n最後の灯りが消える直前、窓の中で、誰かが深くお辞儀をした。',
  doom:'七日目の夜、湖の底から、すべてが上がってきた。\n\n翌年の地図から、水底村の名は消えた。緑ヶ淵ダムは「堤体の老朽化」を理由に立ち入り禁止になった。湖は、いまも干上がったままだという。'
 }
});

/* ================================================================
   中級2　黒鉄沢（くろがねさわ）― 閉山した銅山の町
   ================================================================ */
const KG_NAMES=['佐藤','辰巳','高橋','加納','森','岩田'];
const KG_GUARD=pal('#dcb592','#222','#2a3a4a','#22303a',{hat:'#e8c030'});
K.addSC({id:'kurogane',tier:2,no:2,name:'黒鉄沢',kana:'くろがねさわ',sub:'閉山六十年の慰霊祭',
 blurb:'六十六人が死んだ落盤事故から六十年。慰霊祭の記録係として招かれた閉山の町で、夜ごと、地の底から石を叩く音がする。',
 place:'町',folk:'町の人',homeName:'銅山館',host:'mitsu',
 intro:['昭和四十年九月、黒鉄鉱山の八番坑で落盤が起き、六十六人の坑夫が死んだ。','鉱山はその五年後に閉山し、町は、山あいに取り残された。','六十年目の慰霊祭に、記録係として来てほしい――町内会長・堀井からの手紙を届けたのは、灰色の背広の男だった。「実行委員会の者です」と、男は名乗った。','町に着いた夜、山の向こうで、腹に響く爆発音がした。地熱を掘っている会社の発破だという。\n\nその直後、山が崩れた。町へ通じるただ一本の道は、土砂の下に消えた。','――復旧まで、七日。\n\nその夜、あなたは夢うつつに、地の底から石を叩く音を聞いた。'],
 greet:[['mitsu','おはようさん。ゆうべの崩れで、道がふさがっちまったよ。七日は出られないってさ。'],['mitsu','慰霊祭は七日目だからね、ちょうどいいじゃないか。……ゆうべ、何か聞こえなかったかい？ 聞こえたなら、忘れちまいな。']],
 items:{charm:{n:'山神の御守',d:'古い御守。眷属に捕まったとき、一度だけ退けてくれる。'},ore:{n:'黒い鉱石',d:'山神社の御神体。黒く、ずしりと重い。叩くと、鐘のような音がする。'},lamp:{n:'初代坑長の安全灯',d:'百年前の坑内用カンテラ。灯すと、青白く光る。'},brake:{n:'ブレーキシュー',d:'保線用モーターカーのブレーキ部品。'},hkey:{n:'町内会長の鍵',d:'堀井から預かった机の鍵。'}},
 stock:{gas:6,lime:6,pest:4,ext:4,flood:3,dyn:12,shells:20,can:5},
 build(){
  const w=MB.world('world','黒鉄沢',72,54,T.MTN,'def');w.rockGround=1;w.conifer=1;
  MB.ell(w,38,27,21,27,T.GRASS,.06);MB.ell(w,60,10,8,7,T.GRASS,.05);
  rect(w,52,0,2,54,T.WATER);rect(w,48,2,1,52,T.RAIL);rect(w,52,10,2,1,T.BRIDGE);
  rect(w,22,2,10,6,T.CLIFF);st(w,26,7,T.MOUTH);
  MB.ell(w,27,46,5,3,T.SEA,.05);rect(w,20,38,8,4,T.FIELD);rect(w,46,34,2,5,T.CONC);
  const P=T.PATH;MB.path(w,[[36,4],[36,52]],P);MB.path(w,[[26,8],[36,8]],P);MB.path(w,[[36,10],[51,10]],P);MB.path(w,[[54,10],[60,10]],P);
  MB.path(w,[[36,26],[24,26],[24,30]],P);MB.path(w,[[36,32],[46,32],[46,34]],P);
  for(let y=47;y<=50;y++)for(let x=30;x<=44;x++)if(gt(w,x,y)!==T.SEA)st(w,x,y,T.ROCK);
  rect(w,38,43,9,4,T.PLAZA);
  const B=o=>MB.bld(w,o);
  B({id:'senko',x:28,y:10,w:7,h:4,door:31,wall:'#5a5248',roof:'#3a3530',name:'選鉱場跡',broken:1,txt:'選鉱場の跡だ。崩れた屋根の下に、錆びた機械が眠っている。'});
  B({id:'shrine',x:20,y:14,w:3,h:2,door:21,wall:'#7a2b22',roof:'#33261f',name:'山神社',mark:'shrine',txt:'坑夫たちが入坑の前に拝んだ、山の神の社だ。'});
  B({id:'company',x:55,y:5,w:8,h:4,door:58,wall:'#c8ccc8',roof:'#3a6a4a',to:'company',name:'グリーンジオ作業所',flat:1,sign:'#3a8a5a'});
  B({id:'shop',x:29,y:17,w:5,h:3,door:31,wall:'#a39274',roof:'#5b4a2c',to:'shop',name:'美代商店',mark:'shop'});
  B({id:'inn',x:38,y:16,w:7,h:3,door:41,wall:'#8a6a52',roof:'#4a2a22',to:'inn',name:'銅山館',mark:'inn'});
  B({id:'hall',x:28,y:21,w:6,h:3,door:30,wall:'#7d6a55',roof:'#2f2a26',to:'hall',name:'公民館',mark:'hall'});
  B({id:'clinic',x:38,y:22,w:5,h:3,door:40,wall:'#d2cdbd',roof:'#3f6b70',to:'clinic',name:'診療所',mark:'clinic'});
  B({id:'police',x:43,y:22,w:4,h:3,door:44,wall:'#b9b3a2',roof:'#2e3c5e',to:'police',name:'駐在所',mark:'police'});
  B({id:'hospital',x:19,y:22,w:5,h:3,door:21,wall:'#9a968a',roof:'#3a4a4a',to:'hospital',name:'鉱山病院跡',mark:'hospital',broken:1});
  B({id:'museum',x:37,y:28,w:5,h:3,door:39,wall:'#8a7a62',roof:'#3a3a3a',to:'museum',name:'鉱山資料館'});
  B({id:'fire',x:43,y:28,w:4,h:3,door:44,wall:'#b84a3a',roof:'#5a2a22',to:'fire',name:'消防団詰所'});
  B({id:'nagaya',x:21,y:31,w:7,h:3,door:23,wall:'#7a6a56',roof:'#4a3e30',to:'nagaya',name:'鉱山長屋',mark:'apt'});
  B({id:'nagaya2',x:28,y:34,w:7,h:3,door:30,wall:'#6a5c4a',roof:'#3e342a',name:'空き長屋',mark:'apt',broken:1,txt:'空き家になった長屋だ。戸が釘で打ちつけてある。'});
  B({id:'kura',x:37,y:35,w:4,h:3,door:38,wall:'#d8d2c2',roof:'#3a3632',to:'kura',name:'資料館の石蔵',mark:'kura',lock:{flag:'kuraOpen',okFlag:'kugaOK',txt:'資料館の石蔵。重い錠がかかっている。',theft:8}});
  B({id:'school',x:39,y:39,w:7,h:3,door:42,wall:'#c8bca0',roof:'#6a4a3a',to:'school',name:'分校',mark:'school'});
  MB.link(w,ROADS,P);
  ob(w,{t:'door',x:26,y:7,s:'gate',solid:1,flag:'aditOpen',pz:{key:'raku',mode:'digits',n:4,title:'坑口の鉄扉の錠（4桁）',txt:'坑口をふさぐ鉄の扉。数字の錠前がかかっている。扉に、釘で引っかいた文字。「あの日を忘れるな」',ok:'ガチャリ――錠が落ちた。扉の向こうから、冷たい風と、湿った土の匂いが流れてくる。',ng:'錠はびくともしない。',note:'坑口の鉄扉を開けた'}});
  ob(w,{t:'warp',x:26,y:7,to:'adit',tx:9,ty:14,dir:3});
  ob(w,{t:'vehicle',x:48,y:36,s:'car',solid:1,col:'#c8a030'});ob(w,{t:'vehicle',x:49,y:36,solid:1});
  site(w,'well',26,28,{s:'well',solid:1});site(w,'field',23,40);site(w,'bridge',52,10);site(w,'pass',36,46);site(w,'mine',27,8);site(w,'water',27,42);site(w,'school',45,45);site(w,'shrine',21,17);
  ob(w,{t:'relic',item:'ore',x:19,y:17,s:'shrinebox',solid:1,txt:'山神社の御神体、黒い鉱石を納めた祠だ。',takeLbl:'鉱石を持ち出す',takeTxt:'黒い鉱石を懐に入れた。……遠くで、石を叩く音がした気がした。',note:'山神社から黒い鉱石を持ち出した',theft:20});
  doc(w,'yamagami',23,17,'sign');doc(w,'ireihi',33,9,'monument');hide(w,'senko_pit',34,14,'hatch');
  deco(w,60,12,'drill','地熱の試掘やぐら。昼も夜も、低い唸りを上げて地面を掘り続けている。');deco(w,61,12,'drill','やぐらの足もとから、生ぬるい湯気が上がっている。');
  for(const[x,y]of[[34,6],[35,6]])deco(w,x,y,'crate','錆びたトロッコ。');
  MB.area(w,46,0,72,20,'作業所のあたり');MB.area(w,18,0,36,12,'坑口');MB.area(w,18,12,26,20,'山神社');MB.area(w,18,36,35,52,'長屋の裏');MB.area(w,36,38,48,47,'分校');MB.area(w,30,45,46,54,'峠道の崩落');MB.area(w,44,30,52,54,'廃線');MB.area(w,18,12,52,40,'黒鉄沢の町');
  MB.decorate(w,{trees:(x,y)=>x<22||x>55||y<4?.55:.04,rocks:.03,keep:[[37,42,47,47],[18,36,36,44],[44,30,50,40]],seed:13});
  const R=[];let m;
  // 銅山館
  m=RM('inn','銅山館',18,11,T.WOOD,'#231c18','#6a4a3a');rect(m,1,1,6,4,T.TATAMI);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,9);
  ob(m,{t:'futon',x:3,y:2,s:'futon',solid:1});for(const x of[12,13])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  pzl(m,16,1,'piano',{key:'mel',mode:'notes',n:5,done:'pianoDone',title:'ピアノを弾く（5音）',txt:'鉱山クラブ時代の古いピアノ。何十年も、誰も弾いていない。',lbl:'弾いてみる',ok:'最後の音が消えると、ピアノの蓋の裏から、何かがことりと落ちた。古い御守だ。',reward:{items:{charm:1}},note:'銅山館のピアノで黒鉄音頭を弾き、山神の御守を手に入れた'});
  doc(m,'letter',5,1,'table');doc(m,'club',10,1,'shelf');deco(m,3,8,'table','卓袱台。灰皿に、両切りの煙草の吸い殻が残っている。');R.push(m);
  // 美代商店
  m=RM('shop','美代商店',14,9,T.WOOD,'#2a241e','#8a7558');EX(m,7);for(const x of[5,6,7,8])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  stock(m,1,1,'shelfcan',{item:'can',pool:'can',own:'miyo',giveTxt:'持ってって。お代は、道が開いてからでいいよ。'});stock(m,3,1,'shelfpaint',{item:'pest',pool:'pest',own:'miyo',giveTxt:'農薬？ 庭の虫でも出た？ ……まあ、いいけど。'});
  stock(m,12,1,'shelf',{item:'light',once:1,own:'miyo'});stock(m,12,6,'gascan',{item:'fuel2',once:1,own:'miyo',giveTxt:'ガソリンの携行缶？ 裏の倉庫のを持ってって。'});R.push(m);
  // 公民館
  m=RM('hall','公民館',18,10,T.TATAMI,'#211a17','#5b4a3c');EX(m,9);
  ob(m,{t:'script',fn:'hdesk',x:2,y:1,s:'desk',solid:1});doc(m,'program',6,1,'board');deco(m,12,1,'shelf','慰霊祭の供花と、六十六本の線香の束。');for(const x of[5,9,13])deco(m,x,6,'table','慰霊祭の準備の机。');R.push(m);
  // 診療所
  m=RM('clinic','診療所',14,9,T.TILE,'#2b3134','#b9c3c2');EX(m,7);deco(m,3,2,'desk','診察机。');doc(m,'karte',1,1,'bookcase');for(const x of[9,11])deco(m,x,1,'bed','患者が眠っている。口が、かすかに歌を口ずさんでいる。');R.push(m);
  // 駐在所
  m=RM('police','駐在所',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'駐在所の無線機。壊れていて、雑音しか出ない。',ok:'雑音の向こうに、本署の声が聞こえた。……直った。駐在に頼めば、防災ヘリを呼べる。',note:'駐在所の無線を直した。駐在に頼めば防災ヘリを呼べる（5日目まで）'});
  doc(m,'kajifile',4,1,'board');stock(m,9,1,'locker',{item:'pistol',once:1,perk:'cop',check:'鍵開け',theft:15,txt:'鍵のかかったロッカー。',stealTxt:'こじ開けて持ち出す'});R.push(m);
  // 鉱山病院跡
  m=RM('hospital','鉱山病院跡',18,10,T.TILE,'#141618','#7a8282',{dark:1});EX(m,9);rect(m,1,5,16,1,T.WALL);st(m,4,5,T.TILE);st(m,13,5,T.TILE);rect(m,9,1,1,4,T.WALL);
  doc(m,'touchoku',3,7,'desk');for(const x of[11,13,15])deco(m,x,7,'bed','錆びたベッド。シーツに、黒い指の跡が残っている。');
  pzl(m,6,1,'clock',{key:'call',mode:'time',done:'hclockDone',title:'院長室の時計の針を合わせる',txt:'院長室の壁掛け時計。針は止まっている。文字盤の下に、小さな引き出しがある。',ok:'カチリ――引き出しが開いた。中に、院長の日誌と、古い巻物が入っていた。',reward:{docs:['incho','f3']},note:'鉱山病院跡の院長室の時計を合わせた'});
  hide(m,'hosp_morgue',16,1,'drawer');deco(m,14,1,'drawer','霊安室の引き出し。……どれも、空っぽだ。');R.push(m);
  // 鉱山資料館
  m=RM('museum','鉱山資料館',16,9,T.WOOD,'#231c18','#8a7a62');EX(m,8);
  doc(m,'signal',2,1,'board');doc(m,'kakocho',4,1,'bookcase');doc(m,'f1',13,1,'chest',{check:'歴史',ctxt:'古い文書の箱がある。中を調べてみる。'});doc(m,'song',6,1,'board');
  ob(m,{t:'relic',item:'lamp',x:9,y:1,s:'lamp',solid:1,own:'koga',txt:'ガラスケースの中に、初代坑長の安全灯が飾られている。',ownTxt:'それは、うちのいちばん大事な展示品でね。勝手に触らないでくれよ。',takeLbl:'ケースを開けて持ち出す',theft:15});
  deco(m,11,5,'crate','坑夫の弁当箱と、すり減った地下足袋が展示されている。');R.push(m);
  // 資料館の石蔵
  m=RM('kura','資料館の石蔵',14,9,T.CONC,'#161412','#c8c2b2',{dark:1});EX(m,7);site(m,'kura',7,4);
  stock(m,2,1,'crate',{item:'brake',once:1,theft:5,txt:'廃線になった保線用モーターカーの予備部品が、箱に詰めてある。'});stock(m,11,1,'crate',{item:'lime',pool:'lime',n:2,theft:3,txt:'選鉱に使っていた石灰の袋が残っている。'});
  deco(m,5,1,'shelf','坑内図の青焼きが、棚いっぱいに詰まっている。八番坑の図面だけが、抜き取られている。');R.push(m);
  // 消防団詰所
  m=RM('fire','消防団詰所',12,8,T.CONC,'#1d1f20','#7a5a52');EX(m,6);
  stock(m,2,1,'gascan',{item:'ext',pool:'ext',n:1,theft:3});stock(m,4,1,'gascan',{item:'gas',pool:'gas',n:1,theft:3});
  ob(m,{t:'repair',x:9,y:1,s:'pump',solid:1,flag:'pumpFixed',sk:['機械修理'],txt:'消防団の可搬ポンプ。エンジンがかからない。',ok:'エンジンが唸りを上げた。沢から水を吸い上げて、遠くまで飛ばせそうだ。',note:'消防団の可搬ポンプを直した'});
  ob(m,{t:'craft',x:9,y:5,s:'labdesk',solid:1,r:['igniter'],txt0:'作業台だ。工具がそろっている。'});R.push(m);
  // 鉱山長屋（辰じいの家）
  m=RM('nagaya','辰じいの長屋',12,8,T.TATAMI,'#211a17','#6a5a4a');EX(m,6);
  pzl(m,2,1,'shrinealtar',{key:'ihai',mode:'symbols',n:4,opts:KG_NAMES,done:'ihaiDone',title:'仏壇の引き出しに、位牌の名を順に合わせる',txt:'小さな仏壇。下の引き出しに、名字を刻んだ駒が四つ並ぶ錠がついている。',lbl:'駒を合わせてみる',ok:'カタン、と引き出しが開いた。古い巻物が一本、入っていた。',reward:{docs:['f2']},note:'辰じいの仏壇の引き出しを開けた'});
  stock(m,9,1,'locker',{item:'rifle',once:1,own:'tatsu',perm:'gunOK',perk:'farm',giveTxt:'……持ってけ。熊撃ちの銃だ。'});stock(m,10,1,'crate',{item:'shells',pool:'shells',n:10,own:'tatsu',perm:'gunOK'});
  doc(m,'brother',5,1,'shelf');hide(m,'nagaya_oshi',10,5,'drawer');R.push(m);
  // 分校
  m=RM('school','分校',16,9,T.WOOD,'#2a2420','#b8a888');EX(m,8);hide(m,'school_store',14,1,'locker');for(const[x,y]of[[4,4],[7,4],[10,4],[4,6],[7,6],[10,6]])deco(m,x,y,'desk','慰霊祭の会場に使う、古い机。');doc(m,'children',2,1,'board');R.push(m);
  // 坑道
  m=MB.mk('adit','黒鉄鉱山 本坑',22,16,T.CAVEW,{dark:1,fl:T.CAVEF,wallTop:'#16130f',wallFace:'#3e3832'});
  rect(m,9,3,2,13,T.CAVEF);rect(m,2,3,18,2,T.CAVEF);rect(m,2,5,2,6,T.CAVEF);rect(m,16,5,2,8,T.CAVEF);rect(m,12,11,6,2,T.CAVEF);
  st(m,9,15,T.CAVEF);ob(m,{t:'warp',x:9,y:15,to:'world',tx:26,ty:8,dir:0});m.entry=[9,14];
  ob(m,{t:'script',fn:'cwall',x:2,y:10,s:'stonedoor',solid:1});
  pzl(m,19,3,'lift',{key:'knock',mode:'digits',n:4,done:'liftOK',title:'巻き上げ機の操作盤（4桁）',txt:'八番坑へ下りるケージの巻き上げ機。操作盤に、合図の数を四つ打ちこむようになっている。',lbl:'合図を打ちこむ',ok:'ガコン――巻き上げ機が唸りを上げた。ケージが、闇の底へ下りていく。',again:'liftGo',reward:{fn:'liftGo'},note:'八番坑へのケージを動かした'});
  doc(m,'miner',13,12,'crate');hide(m,'adit_rest',17,12,'nook');deco(m,6,3,'crate','坑夫の弁当箱。蓋に「辰巳　勝」と彫ってある。');R.push(m);
  // 八番坑の大空洞
  m=MB.mk('deep','八番坑の大空洞',24,16,T.CAVEW,{dark:1,fl:T.CAVEF,wallTop:'#0e0c0a',wallFace:'#2e2a26'});
  rect(m,2,2,20,12,T.CAVEF);MB.ell(m,12,9,6,3,T.WATER);
  ob(m,{t:'warp',x:20,y:13,to:'adit',tx:18,ty:4,dir:2,s:'lift'});m.entry=[19,13];
  ob(m,{t:'galtar',x:12,y:2,s:'altar',solid:1});site(m,'altar',14,3);
  for(const[x,y]of[[3,3],[5,12],[21,6]])deco(m,x,y,'skull','坑夫の作業着。中身は、どこにもない。名札には「八番坑」とある。');deco(m,8,3,'carving','壁一面に彫られた模様。坑夫たちが彫ったのではない。もっと、ずっと古い。');R.push(m);
  // 作業所
  m=RM('company','グリーンジオ作業所',22,13,T.CONC,'#1a1e1c','#9aa4a0');EX(m,11);
  rect(m,1,6,20,1,T.WALL);st(m,5,6,T.CONC);st(m,16,6,T.CONC);rect(m,11,1,1,5,T.WALL);
  doc(m,'plan',3,1,'desk');ob(m,{t:'rescue',x:6,y:1,s:'phone',solid:1,perm:null,txt2:'作業所の衛星電話だ。',useSk:['電子工学','図書館','説得']});doc(m,'gray',8,1,'drawer',{check:'鍵開け',ctxt:'監督の机の引き出し。鍵がかかっている。こじ開けてみる。'});
  stock(m,14,1,'crate',{item:'battery',once:1,theft:6,txt:'重機用のバッテリーが並んでいる。'});stock(m,16,1,'milred',{item:'dyn',pool:'dyn',n:2,theft:8,txt:'発破用のダイナマイトの木箱だ。'});stock(m,18,1,'gascan',{item:'gas',pool:'gas',n:1,theft:4});
  ob(m,{t:'repair',x:2,y:11,s:'gen',solid:1,flag:'genFixed',sk:['電気修理','機械修理'],txt:'予備の発電機。止まっている。',ok:'発電機が回りはじめた。',note:'作業所の発電機を直した'});stock(m,4,11,'crate',{item:'flood',pool:'flood',theft:6});
  hide(m,'company_pit',19,11,'hatch');deco(m,13,11,'console','掘削の監視盤。深度の数字が、少しずつ増えていく。');
  m.patrols=[[[2,8],[19,8]],[[13,4],[19,4]]];R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'inn',x:9,y:8,dir:3},wake:{map:'inn',x:3,y:3,dir:0},mobZone:[20,14,47,40],
 guard:{name:'作業所の警備員',stop:'おい、ここで何をしている！',caught:'警備員たちに引きずられていった先で、監督の氷室が待っていた。「慰霊祭の記録係さんか。……ちょうどいい。六十六人の、六十七人目になってもらおう」'},guardPal:KG_GUARD,
 guardOK:S=>!!S.F.himuroGone,
 npcs:[
  {id:'mitsu',name:'女将・ミツ',role:'女将',slots:['host'],map:'inn',x:13,y:2,food:1,foodTxt:'缶詰だけど、持ってきな。慰霊祭までに倒れられちゃ困るよ。',pal:pal('#e2c0a0','#cfcac0','#6a4a5a','#4a3640'),
   l:['銅山館へようこそ。ここは昔、鉱山の倶楽部だったんだよ。坑夫たちが、夜通し飲んで歌ってね。','夜中に音が聞こえても、窓を開けちゃいけないよ。','あの音がね、年々近くなってくるんだよ。……今年は、すぐ下で叩いてる。','今日が慰霊祭だね。……六十年。長かったよ。'],cold:'……あんた、町のことを嗅ぎ回ってるそうだね。'},
  {id:'horii',name:'町内会長・堀井',role:'町内会長',slots:['elder'],map:'hall',x:9,y:3,pal:pal('#d8b08a','#bcb8b0','#2a2a33','#22222a'),
   l:['町内会長の堀井です。遠いところを、ようこそ。慰霊祭の記録、よろしくお願いします。','記録は、慰霊祭の式次第どおりにまとめてくだされば結構です。','……昔のことを、あれこれ掘り返されるのは困ります。','いよいよ今日ですな。'],cold:'記録係の仕事以外のことには、首を突っ込まんでもらいたい。',
   topics:[{id:'conf',label:'六十年前の本当のことを問いただす',when:(G,S)=>S.docs.includes('incho')&&S.docs.includes('plan'),run:async(G,n)=>{await G.say(n.name,'……院長の日誌まで、見つけましたか。');await G.say(n.name,'父は坑長でした。会社の命令で、八番坑をふさいだ。中に、まだ六十六人いるのを知りながら。父は死ぬまで、夜中に跳ね起きては、石を叩く音がすると言っていました。');await G.say(n.name,'私はね、その会社から金をもらって、町を守ってきたつもりだった。……今度の会社も同じです。あの空洞を、もう一度開けようとしている。');G.give('hkey');await G.say(n.name,'机の鍵です。父の遺品が入っています。……持っていってください。');await G.say('','町内会長の鍵を手に入れた。');G.note('horii','堀井の話：父の坑長が、会社の命令で66人ごと八番坑をふさいだ')}}]},
  {id:'konno',name:'看護師・紺野',role:'看護師',slots:['medic'],map:'clinic',x:5,y:3,doc:1,sed:1,medTxt:'……奥の薬なら、使ってください。',pal:pal('#efd0b0','#5a3a24','#d6e1e8','#d6e1e8',{hat:'#f2f1ea'}),
   l:['看護師の紺野です。先生は道が開くまで来られなくて。わたしひとりで、なんとかやってます。','歌が聞こえる、っていう患者さんが増えてるんです。みんな、同じ歌。','眠っている患者さんが、みんな同じ節で歌うの。……黒鉄音頭です。','わたしは、ここに残ります。'],cold:'すみません、今は手が離せなくて。'},
  {id:'kaji',name:'駐在・梶',role:'駐在',slots:['law'],map:'police',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['駐在の梶だ。道が開くまで七日。それまで、おとなしくしててくれ。','無線が壊れてる。直せりゃ、防災ヘリを呼べるんだがな。','作業所の連中、夜中に何人も坑口のほうへ行ってる。……何を掘ってやがるんだ。','七日目か。……慰霊祭の警備は、おれ一人だ。'],cold:'あんたのことで、町内会長から苦情が来てる。'},
  {id:'miyo',name:'店主・美代',role:'商店の娘',slots:['shop'],map:'shop',x:6,y:2,present:S=>S.min<1200,pal:pal('#efd0b0','#3a2a22','#c86a5a','#4a4a5a'),
   l:['いらっしゃい！ 東京から戻ってきて、店を継いだばっかりなの。品物は好きに持ってって。','ねえ、夜中の音、聞いた？ じいちゃんは「山の神さまが怒ってる」って。','うちのじいちゃんも、八番坑で死んだの。……会ったこと、ないけど。','今日で、六十年なんだね。'],cold:'……ごめん、あんたに売るなって、町内会長が。'},
  {id:'kenta',name:'作業員・健太',role:'作業所の作業員',slots:['worker'],map:'world',x:46,y:10,present:S=>S.min<1140,pal:pal('#dcb592','#222','#5a6a4a','#3a4a3a',{hat:'#e8c030'}),
   l:['……あ、ども。作業所の健太っす。地元のもんなんで、雇ってもらって。','作業所には近づかないほうがいいっすよ。警備が、やたら厳しいんで。','掘ってる穴の底から、歌が聞こえるんすよ。監督は「地熱の音だ」って言うけど……','……おれ、今日はもう、作業所に戻らないっす。'],cold:'……監督に、あんたと話すなって言われてるんで。',
   topics:[{id:'drill',label:'作業所で何を掘っているのか聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'地熱って話っすけど……掘ってる方向、地図で見たら、昔の八番坑の真下なんすよ。');await G.say(n.name,'監督の氷室さんが、夜中に誰かと電話してて。「灰谷さん、七日目には空洞に届きます」って。……灰谷って、誰なんすかね。');G.note('kenta','健太の話：試掘は八番坑の真下を狙っている。監督は「灰谷さん」に報告している')}}]},
  {id:'tatsu',name:'元坑夫・辰じい',role:'元坑夫',slots:['odd'],map:'nagaya',x:6,y:3,hint:'hide',hintTxt:'……坑夫はな、いざとなったら「{H}」に潜りこんだもんだ。覚えとけ。',pal:pal('#c99a6e','#d2cec3','#4a4a3a','#3c3828'),
   l:['……記録係か。何を書いても、本当のことは書けんぞ。','夜の音が聞こえるか。……あれは、山の神の音じゃねえ。','わしは、毎晩、坑口へ行って叩き返しとる。……そうしねえと、眠れんのだ。','……慰霊祭か。わしは、行かん。'],cold:'……帰れ。',
   topics:[{id:'conf',label:'八番坑で、本当は何があったのか聞く',when:(G,S)=>S.docs.includes('incho')||S.docs.includes('touchoku'),run:async(G,n)=>{
     await G.say(n.name,'……コンクリートを流したのは、わしだ。十九だった。坑長に言われて、会社の言うとおりにした。');await G.say(n.name,'壁の向こうで、六十六人が石を叩いてた。七日間、ずっとな。その中に、兄貴がいた。辰巳勝。……わしは、兄貴を、生き埋めにしたんだ。');
     await G.say(n.name,'あいつらは、毎晩同じ順に叩く。六十年前も、今もな。……『{K}』。それが、八番坑の巻き上げ機の合図だ。'.replace('{K}',G.S.pz.knockK));G.S.F.tatsuConf=1;G.note('tatsu','辰じいの話：コンクリートを流したのは辰じい。中に兄・辰巳勝がいた。巻き上げ機の合図は「'+G.S.pz.knockK+'」')}},
    {id:'with',label:'七日目、八番坑へ一緒に来てほしいと頼む',when:(G,S)=>S.F.tatsuConf&&S.day===7&&S.follow!=='tatsu',once:false,run:async(G,n)=>{await G.say(n.name,'……ああ。兄貴に、謝りにいかにゃならん。連れてってくれ。');G.follow('tatsu');G.S.F.tatsuWith=1}},
    {id:'gun',label:'猟銃を貸してほしいと頼む（説得）',when:(G,S)=>!S.F.gunOK&&!S.items.rifle,run:async(G,n)=>{const r=await G.check('説得',G.S.day>=5?20:0);if(r.ok){G.S.F.gunOK=1;await G.say(n.name,'……熊撃ちの銃だ。持ってけ。')}else await G.say(n.name,'銃は貸せん。')}},
    {id:'car',label:'廃線のモーターカーのことを聞く',run:async(G,n)=>{await G.say(n.name,'保線のモーターカーか。わしが動かしとったんだ。廃線のトンネルは、まだ崩れとらん。下の町まで、線路伝いに抜けられる。');await G.say(n.name,'バッテリーと、ブレーキシューと、ガソリンがありゃあ動く。直すときは、わしが手を貸す。');G.note('car','廃線のモーターカーを直せば、トンネルを抜けて町を出られる（バッテリー・ブレーキシュー・ガソリン）')}}]},
  {id:'himuro',name:'監督・氷室',role:'作業所の監督',slots:['guard'],map:'company',x:3,y:3,present:S=>!S.F.himuroGone,pal:pal('#d8b08a','#1a1a1a','#e8e8e0','#3a3a40',{hat:'#e8c030'}),
   l:['グリーンジオの氷室です。地熱の試掘をしております。ご迷惑をおかけしますね。','作業所は危険ですので、立ち入りはご遠慮ください。','……記録係の方が、こんなところまで。','いよいよ今日、目標深度に届きます。'],cold:'記録係さん。余計なものを記録すると、あなたが記録されることになりますよ。'},
  {id:'koga',name:'館長・古賀',role:'資料館の館長',slots:['odd'],map:'museum',x:8,y:3,pal:pal('#e6c3a0','#8a8680','#5a5a6a','#3a3a44'),
   l:['資料館の古賀です。坑夫の暮らしを、少しでも残しておきたくてね。','八番坑の資料は、なぜか会社が持っていってしまって、ここにはほとんど残っていないんです。','夜な夜な、石蔵の中で何かが鳴るんです。展示品の鐘が、勝手に。','今日は、慰霊祭ですね。'],cold:'……すみません、今日は閉館です。',
   topics:[{id:'lamp',label:'安全灯と石蔵を貸してほしいと頼む（説得）',when:(G,S)=>!S.items.lamp&&!S.F.took_lamp,run:async(G,n)=>{const r=await G.check(G.best(['説得','歴史']));if(r.ok){G.give('lamp');G.S.F.kugaOK=1;await G.say(n.name,'……あなたは、本当のことを知ろうとしてくれている。持っていってください。石蔵も、自由に使ってかまいません。');await G.say('','初代坑長の安全灯を手に入れた。')}else await G.say(n.name,'それは、お貸しできません。')}}]}
 ],
 docs:{
  letter:{t:'慰霊祭への招待状',x:'記録係様\n\n黒鉄鉱山八番坑殉職者・六十年慰霊祭を、来る七日目に執り行います。町の高齢化が進み、当時を知る者もわずかとなりました。外の方の目で、慰霊祭の記録をお残しいただきたく存じます。\n\nなお、あなた様をご推薦くださったのは、実行委員の灰谷様です。　町内会長 堀井'},
  club:{t:'銅山倶楽部の古写真',x:'鉱山倶楽部の前に並ぶ坑夫たちの写真。昭和四十年の春。前列の端で、二人の若者が肩を組んで笑っている。裏に「辰巳兄弟」とある。'},
  ireihi:{t:'殉職者慰霊碑',x:'黒鉄鉱山殉職者慰霊碑\n\n昭和四十年{RAKUK}　八番坑落盤事故　六十六名ここに眠る\n\n碑の裏に、誰かが釘で刻んだ文字がある。「坑口の扉の番号は、あの日だ。忘れるな」'},
  yamagami:{t:'山神社の由緒',x:'山の神は女神にして、山の底の眠れるものの番人なり。坑夫は入坑のたびに神を拝み、出坑のたびに礼を述べた。\n\n御神体の黒い鉱石は、八番坑の最深部より掘り出されたもの。叩けば鐘の音を発し、山の底のものを鎮めるという。'},
  program:{t:'慰霊祭の式次第',x:'黒鉄鉱山八番坑殉職者　六十年慰霊祭\n\n七日目　正午　坑口前にて\n一、黙祷　二、祝詞奏上　三、献花\n四、記念掘削式（株式会社グリーンジオ）'},
  signal:{t:'坑夫の合図表',x:'坑内で使われた、石を叩く合図。\n\n一つ＝止めろ　二つ＝巻け　三つ＝下ろせ　四つ＝人がいる　五つ＝助けてくれ\n\n八番坑の巻き上げ機は、坑夫たちの合図を四つ続けて打ちこむと動いた。'},
  kakocho:{t:'八番坑殉職者名簿',x:'八番坑殉職者　六十六名。\n\n名簿の最後に、救助隊の記録が貼りつけてある。「最後まで壁を叩いていた四人の名は、音の主の順に――{IHAI}」\n\nその中に、「辰巳　勝（十九）」の名がある。'},
  song:{t:'黒鉄音頭の譜面',x:'黒鉄音頭。坑夫たちが、倶楽部で夜通し歌った歌だ。\n\n「黒鉄の　山の底から　呼ぶ声は　あれは兄ちゃん　石叩き」\n\n最初の小節の旋律。――{MEL}'},
  touchoku:{t:'鉱山病院の当直日誌',x:'昭和四十年{RAKUK}\n\n{CALLK}、八番坑より非常電話。「空洞を掘り当てた。中に黒い湖がある。……歌が、聞こえる」\n\nその後、会社より「八番坑にて落盤」との連絡。救護班の出動を、会社が止めた。'},
  incho:{t:'院長の日誌',x:'七日間、八番坑の壁の向こうで、石を叩く音が続いた。会社は救出を禁じた。坑長は青い顔で、「あれは、もう人ではない」とだけ言った。\n\n七日目の夜、音がやんだ。代わりに、歌が聞こえた。六十六人分の、黒鉄音頭だった。\n\n私は、医者として、壁を壊せと言うべきだった。'},
  plan:{t:'社外秘：掘削計画書',x:'株式会社グリーンジオ　社外秘\n\n目標：旧黒鉄鉱山・八番坑大空洞。地熱開発は名目とする。空洞内の「資源」を確保すること。\n\n最終掘削は、慰霊祭当日（七日目）。地元の注意が式典に向いているあいだに行う。\n\n旧鉱山会社の記録は、灰谷氏より入手した。'},
  kajifile:{t:'駐在所の捜索願',x:'作業所の作業員が三人、行方不明。いずれも、夜間に坑口付近で目撃されたのが最後。\n\n三人とも、いなくなる前の晩に、家族にこう言っていたという。「兄ちゃんたちが、下で呼んでる」'},
  karte:{t:'診療所のカルテ',x:'受診者の訴え。「頭の中で、歌が聞こえる」「夜中に、床の下から石を叩く音がする」\n\n共通して、眠っているあいだに同じ旋律を口ずさむ。家族の話では、昔の黒鉄音頭とのこと。'},
  children:{t:'分校の黒板',x:'黒板に、子どもの字で落書きがある。\n\n「よるになると　じめんのしたで　おじさんたちが　うたってる」\n「いっしょにうたおうって　いわれた」'},
  brother:{t:'辰巳兄弟の写真',x:'色あせた写真。坑夫姿の兄弟が、坑口の前で笑っている。\n\n裏に、震える字。「兄ちゃん、ごめん。おれが流した。おれが、流したんだ」'},
  miner:{t:'坑夫の手帳',x:'泥にまみれた手帳。最後の頁。\n\n「空洞の奥の湖で、誰かが歌っている。勝が、湖に入っていこうとする。止めても止めても、笑っている」\n「壁がふさがれた。叩いても、誰も来ない」\n「……もう、叩かなくていいと、湖が言う」'},
  f1:{t:'山神祝詞（一）',x:'かけまくもかしこき山の神の御前に申す。山の底に眠れるものあり。黒き石をもって鐘となし、その名を知る者の声をもって、ふたたび眠らせたまえ。'},
  f2:{t:'山神祝詞（二）',x:'坑の灯をかかげ、黒き石を三たび打ち鳴らせ。眠れるものの名を、地の底へ告げよ。'},
  f3:{t:'山神祝詞（三）',x:'祝詞は、山の者の声でなくともよし。ただし、一度きり。二度目の声は、山の底へ呼ばれる。'},
  gray:{t:'灰色の頁（三）',x:'引き出しの奥に、古い写真が一枚。昭和四十年九月、坑口の前。\n\n坑長・堀井善造と並んで、灰色の背広の男が立っている。裏書きは「本社監査役　灰谷氏と」。\n\n――その顔は、あなたに招待状を届けた男と、寸分違わなかった。六十年前と、同じ顔だった。'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),t=timeAns(rnd,kj,'午後'),kn=Array.from({length:4},()=>1+rnd(5));return{raku:d.v,rakuK:d.k,call:t.v,callK:t.k,knock:kn.join(''),knockK:kn.map(n=>'コン'.repeat(n)).join('、'),ihai:shuf(KG_NAMES.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{RAKUK:z.rakuK,CALLK:z.callK,IHAI:z.ihai.join('、'),MEL:z.mel.join('　')}},
 hides:{senko_pit:['選鉱場跡の地下室','地下室は、崩れた機械でふさがっている。'],hosp_morgue:['鉱山病院跡の霊安室','霊安室の引き出しは、内側から何かが押さえている。'],nagaya_oshi:['辰じいの長屋の押し入れ','押し入れは、辰じいの布団と兄の遺品でいっぱいだ。'],school_store:['分校の用具室','用具室には、慰霊祭の道具が詰めこまれていて入れない。'],adit_rest:['本坑の休憩所の横穴','横穴の奥から、歌が聞こえる。ここはだめだ。'],company_pit:['作業所の点検ピット','点検ピットには、生ぬるい湯が溜まっている。']},
 sites:{pass:'峠道の崩落現場',well:'長屋の共同井戸',shrine:'山神社の前',mine:'坑口の前',field:'長屋の裏の畑',bridge:'沢の吊り橋',school:'分校の校庭',kura:'資料館の石蔵',water:'鉱滓だまりの水際',altar:'八番坑の大空洞の祭壇'},
 vehicle:{name:'保線用モーターカー',short:'線路',parts:['battery','brake','fuel2'],helper:'tatsu',goal:'モーターカーで廃線を下る',hint:'廃線の駅のモーターカーを直せば、7日目に線路伝いにトンネルを抜けられる（バッテリー・ブレーキシュー・ガソリン）。',txt:'廃線の駅に残された、保線用のモーターカーだ。錆びてはいるが、線路はまだ下の町まで続いている。',ok:'エンジンが、乾いた音を立てて回りはじめた。……線路伝いに、トンネルを抜けられる。',depart:'あなたはモーターカーに乗りこみ、錆びた線路を、トンネルの闇へ向かって走らせた。'},
 rescue:{name:'防災ヘリ',place:'分校の校庭',zone:[38,43,46,46],spot:[39,43],site:'school',perm:'kaji',need:'radioFixed',hint:'駐在所の無線を直して駐在に頼むか、作業所の衛星電話で、5日目までに要請する。7日目の12時〜15時に分校の校庭へ。',okTxt:'「了解。七日目の正午、分校の校庭に防災ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['ore','lamp'],txt:'大空洞の奥、黒い湖のほとりに、石を積んだ祭壇がある。誰が積んだのかは、わからない。',lbl:'安全灯をかかげ、黒い鉱石を三たび打ち鳴らして祈る',pray:'安全灯をかかげ、黒い鉱石を、祭壇の石に三たび打ちつけた。鐘のような音が、空洞いっぱいに響く。',fragName:'山神祝詞',hint:'「眠れるものの名」を知ったうえで、八番坑の大空洞の祭壇で祈る。祈りは一度きり。'},
 T:{oldbook:'倶楽部の物置から出てきたんだよ。坑長さんの持ち物だったらしい。あたしには、さっぱりでね。',notice:'{I}がなくなったって、町内会長さんがえらい剣幕でね。……まさか、あんたじゃないだろうね？',deadline:'町内放送が鳴った。「……防災ヘリの要請は、本日まで……」',caught:'玄関で倒れてたんだよ。泥だらけで、震えて……いったい、何に会ったの？',glare:'銅山館の外で、町の人たちがこちらをじっと見ている。'},
 async night(G,d){const S=G.S;if(d>=2&&d<=5){const n=+S.pz.knock[d-2];await G.say('','夜更け。床の下、ずっと深いところから、石を叩く音が聞こえた。');await G.say('',Array(n).fill('コン').join('、')+'……');await G.say('','音は、そこで途切れた。');G.note('knock'+d,`${d}日目の夜、地の底から石を叩く音：${['','一','二','三','四','五'][n]}つ`)}},
 async morning(G,d){const S=G.S;
  if(d===2){await G.say(G.NPC.mitsu.name,'ゆうべの音、聞いたかい？ 毎晩、同じ数ずつ叩くんだよ。……数えちゃいけないって、母さんが言ってた。');}
  if(d===3){await G.say('','作業所のほうから、夜通し掘削機の唸りが響いていた。地面が、かすかに温かい。')}
  if(d===6){await G.say('','玄関の土間に、泥まみれの地下足袋の足跡が残っていた。古い型の、坑夫の地下足袋だ。');await G.sanLoss(1,'坑夫の足跡')}},
 async after(G,d){if(d===7){await G.say('','慰霊祭の朝。坑口の前に、紅白の幕が張られた。……作業所の掘削機の音が、ぴたりと止んだ。')}},
 onEnter(G,mid,from){const S=G.S;if(mid==='company'&&S.F.himuroGone)return null;return null},
 use:{
  async hdesk(G){const S=G.S;if(!S.items.hkey){await G.say('','町内会長の机。引き出しには鍵がかかっている。');return}await G.say('','堀井から預かった鍵で、引き出しを開けた。');await G.readDoc('gray')},
  async liftGo(G){await G.say('','あなたはケージに乗りこんだ。ワイヤーが軋み、闇の底へ、どこまでも下りていく。');G.warp('deep',19,12,3)},
  async cwall(G){const S=G.S;await G.say('','坑道の突き当たり。分厚いコンクリートの壁が、八番坑への道をふさいでいる。表面に、無数の引っかき傷。');
   if(S.min>=1140&&S.day>=5){await G.say('','壁の向こうから、石を叩く音がする。コン、コン、コン……。誰かが、こちらを呼んでいる。');const c=await G.choose(['叩き返す','耳をふさいで、離れる']);if(c===0){await G.say('','あなたは石を拾い、壁を叩いた。コン、コン、コン。\n\n壁の向こうで、六十六人分の歓声が上がった。');return G.ending('ishi')}await G.sanLoss(2,'壁の向こうの声');return}
   await G.say('','壁に耳を当てると、ずっと遠くで、水の滴る音がした。')}
 },
 endings:[
  {id:'ishi',t:'石叩き',k:'変異',x:'壁が、内側から崩れた。崩れたコンクリートの向こうに、坑夫たちが並んでいた。六十年前の作業着のまま、ずぶ濡れで、笑っていた。\n\n「よう来た。待っとった」\n\nあなたは、彼らと一緒に、黒い湖のほうへ歩いていった。湖の歌は、とても懐かしい節だった。\n\n慰霊祭の朝、坑口の前に、真新しい地下足袋が一足、そろえて置かれていたという。'},
  {id:'rokujuroku',t:'六十六の名',k:'真エンド',base:['seal'],cond:S=>!!S.F.tatsuWith,x:'祝詞の最後の一節を唱え終えたとき、黒い湖の上に、六十六の灯がともった。\n\n「兄貴」辰じいが、湖に向かって歩き出した。「遅くなった。……おれも、そっちへ行く」\n\n止める間もなかった。辰じいの背中は、六十六の灯のあいだに消えていった。最後に聞こえたのは、二人分の笑い声だった。\n\n眠れるものは、ふたたび眠りについた。慰霊祭の碑には、翌年、六十七番目の名が刻まれた。'}
 ],
 endTx:{
  escape:'モーターカーは、錆びた線路を軋ませながら、トンネルの闇を抜けた。\n\n振り返ると、山あいの町に、紅白の幕が揺れていた。坑口の前に、黒い人影がいくつも並んでいる。六十六人。……いや、それより多い。\n\n下の町の駅で、あなたは駅員に聞かれた。「黒鉄沢から？ あそこに、まだ人が住んでたんですか」',
  heli:'ヘリが分校の校庭を離れた。眼下の山肌に、坑口が黒く口を開けている。\n\nその周りに、作業着姿の人影が並んでいた。みな、こちらを見上げて、手を振っていた。\n\nローターの音の向こうで、確かに、黒鉄音頭が聞こえた。',
  hide:'長い夜だった。床の下で、石を叩く音が、一晩じゅう続いた。だんだん、近くなっていった。\n\n八日目の朝。外へ出ると、町はひどく静かだった。坑口の前に、慰霊祭の幕が引き裂かれて落ちていた。町の人の半分が、いなくなっていた。',
  slay:'それは、地の底へ崩れ落ちていった。山が、長いため息をついたように揺れた。\n\n夜明け。作業所の掘削機は、二度と動かなかった。氷室の姿は、どこにもなかった。\n\nその年の慰霊祭は、一日遅れで行われた。黙祷のあいだ、地の底は、静かだった。',
  seal:'鉱石を打ち鳴らす音が、空洞の奥へ吸いこまれていく。祝詞を唱え終えると、黒い湖が、ゆっくりと凪いだ。\n\n地の底の歌が、やんだ。\n\n地上に戻ると、慰霊祭の黙祷が始まるところだった。六十年ぶりに、石を叩く音のしない朝だった。',
  doom:'慰霊祭の正午、作業所の掘削機が空洞を貫いた。\n\n地の底から上がってきたものに、町は呑まれた。黒鉄沢の名前は、翌年の地図から消えた。いまも、その谷を通る登山者は、地の底から聞こえる歌と、石を叩く音を聞くという。'
 }
});

/* ================================================================
   中級3　白縫村（しらぬいむら）― 豪雪と山の神
   ================================================================ */
const SN_WORDS=['イタズ','セタ','ワッカ','クサノミ','ナガサ','ササ'];
K.addSC({id:'shiranui',tier:2,no:3,name:'白縫村',kana:'しらぬいむら',sub:'山の神の祠が壊された冬',
 blurb:'十二月。スキー場の開発に揺れる豪雪の村で、雪崩が道を断つ。夜ごと、雪の上に白い女が立つ。',
 place:'村',folk:'村人',homeName:'ペンション・アルペン',host:'sayaka',
 intro:['十二月十二日は、山の神の日。この日、マタギは山に入らない。山の神が、木を数える日だからだ。','その日、白縫村の山の上で、山の神の祠が重機で壊された。新しいスキー場の、リフト乗り場を造るためだった。','あなたは、開発会社の社長・御堂から頼まれて、地元説明会の「外部の立会人」として村へ来た。依頼を取り次いだのは、灰色の背広を着た、御堂の「相談役」だという男だった。','村に着いた夜、山が鳴った。雪崩が、国道を埋めた。\n\n――除雪が終わるまで、七日。','窓の外の雪の上に、白い着物の女が立っていた。女は、まっすぐに、こちらを見ていた。'],
 greet:[['sayaka','おはようございます！ ペンション・アルペンの管理人、さやかです。ゆうべの雪崩、大変でしたね……。国道は七日は開かないそうです。'],['sayaka','社長から、ゆっくりしていただくように言われています。……あ、それと。山の上の工事現場には、近づかないでくださいね。']],
 items:{charm:{n:'山の神の守り札',d:'古い守り札。眷属に捕まったとき、一度だけ退けてくれる。'},okoze:{n:'オコゼの干物',d:'マタギが山の神に供える魚。山の神は、自分より醜いオコゼを見て喜ぶという。'},gohei:{n:'山の神の御幣',d:'白い紙を切った御幣。ウメ婆の家に伝わる祭具。'},fuel2:{n:'軽油の携行缶',d:'雪上車の燃料。'},pin:{n:'履帯のピン',d:'雪上車のキャタピラをつなぐピン。'}},
 stock:{gas:6,lime:6,pest:4,ext:4,flood:3,dyn:12,shells:20,can:5},
 build(){
  const w=MB.world('world','白縫村',72,54,T.MTN,'snow');w.rockGround=1;w.conifer=1;
  MB.ell(w,36,30,31,22,T.GRASS,.06);MB.ell(w,36,10,12,8,T.GRASS,.05);
  MB.path(w,[[18,0],[18,30],[12,40],[12,53]],T.WATER,2);rect(w,18,24,2,1,T.BRIDGE);
  rect(w,60,24,8,6,T.CLIFF);st(w,62,29,T.MOUTH);MB.ell(w,52,42,5,3,T.SEA,.05);rect(w,22,36,10,6,T.FIELD);
  rect(w,28,5,12,7,T.CONC);
  const P=T.PATH;MB.path(w,[[8,24],[17,24]],P);MB.path(w,[[20,24],[62,24]],P);MB.path(w,[[36,24],[36,12]],P);MB.path(w,[[62,24],[62,30]],P);
  MB.path(w,[[44,24],[44,33]],P);MB.path(w,[[36,24],[36,44]],P);MB.path(w,[[62,24],[66,24],[66,14],[71,14]],T.ROAD,2);for(let y=11;y<=18;y++)for(let x=68;x<72;x++)st(w,x,y,T.ROCK);
  rect(w,46,30,8,5,T.PLAZA);
  const B=o=>MB.bld(w,o);
  B({id:'office',x:41,y:6,w:6,h:3,door:43,wall:'#d8dce0',roof:'#3a5a8a',to:'office',name:'白嶺リゾート開発事務所',flat:1,sign:'#2a6ab0'});
  B({id:'pension',x:38,y:18,w:7,h:3,door:41,wall:'#a88a6a',roof:'#6a2a2a',to:'pension',name:'ペンション・アルペン',mark:'inn'});
  B({id:'shop',x:28,y:18,w:5,h:3,door:30,wall:'#a39274',roof:'#4a4a4a',to:'shop',name:'フミ商店',mark:'shop'});
  B({id:'clinic',x:46,y:18,w:5,h:3,door:48,wall:'#d2cdbd',roof:'#3f6b70',to:'clinic',name:'診療所',mark:'clinic'});
  B({id:'police',x:52,y:18,w:4,h:3,door:53,wall:'#b9b3a2',roof:'#2e3c5e',to:'police',name:'駐在所',mark:'police'});
  B({id:'hall',x:28,y:26,w:6,h:3,door:30,wall:'#7d6a55',roof:'#2f2a26',to:'hall',name:'公民館',mark:'hall'});
  B({id:'school',x:46,y:26,w:7,h:3,door:49,wall:'#c8bca0',roof:'#6a4a3a',to:'school',name:'分校',mark:'school'});
  B({id:'fire',x:56,y:26,w:4,h:3,door:57,wall:'#b84a3a',roof:'#5a2a22',to:'fire',name:'消防団詰所'});
  B({id:'coop',x:38,y:30,w:5,h:3,door:40,wall:'#8a8a80',roof:'#4a5a6a',to:'coop',name:'農協倉庫',mark:'ware'});
  B({id:'kura',x:28,y:31,w:4,h:3,door:29,wall:'#e2ddd0',roof:'#3a3632',to:'kura',name:'村長の家の蔵',mark:'kura',lock:{flag:'kuraOpen',txt:'村長の家の蔵。錠前がかかっている。',theft:10}});
  B({id:'mataghi',x:6,y:20,w:5,h:3,door:8,wall:'#6a5642',roof:'#3a2e22',to:'mataghi',name:'マタギ小屋'});
  B({id:'ume',x:6,y:28,w:4,h:3,door:7,wall:'#5a4a3a',roof:'#2a2420',to:'umehouse',name:'ウメ婆の家'});
  B({id:'yuki',x:22,y:12,w:4,h:3,door:23,wall:'#c8ccd0',roof:'#8a9098',to:'yukimuro',name:'雪室'});
  B({id:'jinja',x:52,y:36,w:3,h:2,door:53,wall:'#7a2b22',roof:'#33261f',name:'十二山神社',mark:'shrine',txt:'村の鎮守、十二山神社だ。十二様と呼ばれる山の神を祀っている。'});
  B({id:'sumi',x:24,y:44,w:4,h:2,door:25,wall:'#4a4038',roof:'#2a2420',name:'炭焼き小屋',broken:1,txt:'雪に半ば埋もれた炭焼き小屋。窯はもう冷えきっている。'});
  MB.link(w,ROADS,P);
  ob(w,{t:'warp',x:62,y:29,to:'iwaya',tx:7,ty:10,dir:3});
  ob(w,{t:'vehicle',x:30,y:10,s:'truck',solid:1,col:'#d84a20'});ob(w,{t:'vehicle',x:31,y:10,solid:1});
  ob(w,{t:'galtar',x:33,y:6,s:'altar',solid:1});site(w,'altar',35,7);
  deco(w,29,6,'drill','リフトの支柱の基礎工事。凍った土の中から、折れた木の柱がのぞいている。……祠の柱だ。');deco(w,38,10,'truck','黄色い重機。爪の先に、白い紙垂が絡みついている。');
  site(w,'well',33,23,{s:'well',solid:1});site(w,'field',27,39);site(w,'bridge',18,24);site(w,'pass',67,18);site(w,'mine',62,30);site(w,'water',52,39);site(w,'school',52,33);site(w,'shrine',53,38);
  doc(w,'shimenawa',24,16,'sign');hide(w,'sumi_kiln',27,45,'hatch');
  MB.area(w,26,2,48,13,'スキー場の工事現場');MB.area(w,0,14,20,34,'谷の西');MB.area(w,17,22,21,26,'吊り橋');MB.area(w,56,20,72,34,'岩屋のあたり');MB.area(w,60,8,72,20,'国道の雪崩');MB.area(w,44,28,56,40,'分校の校庭');MB.area(w,20,34,36,48,'雪の田んぼ');MB.area(w,20,14,62,34,'白縫村');
  MB.decorate(w,{trees:(x,y)=>x<22||x>58||y<14?.5:.06,rocks:.02,keep:[[26,2,48,13],[44,28,56,36],[20,34,36,48],[48,34,58,42]],seed:17});
  const R=[];let m;
  // ペンション
  m=RM('pension','ペンション・アルペン',18,11,T.WOOD,'#2a2018','#a88a6a');rect(m,1,1,6,4,T.CARPET);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,9);m.carpet='#4a5a6a';
  ob(m,{t:'bed',x:3,y:2,s:'bed',solid:1,txt:'ふかふかのベッドだ。'});for(const x of[12,13])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  doc(m,'letter',5,1,'table');doc(m,'brochure',10,1,'board');deco(m,15,1,'tv','テレビ。天気予報が、繰り返し大雪を告げている。');deco(m,3,8,'sofa','暖炉の前のソファ。');deco(m,16,8,'plant','鉢植えのモミの木。');R.push(m);
  // フミ商店
  m=RM('shop','フミ商店',14,9,T.WOOD,'#2a241e','#8a7558');EX(m,7);for(const x of[5,6,7,8])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  stock(m,1,1,'shelfcan',{item:'can',pool:'can',own:'fumi'});stock(m,12,1,'shelf',{item:'light',once:1,own:'fumi'});stock(m,3,1,'shelfpaint',{item:'pest',pool:'pest',own:'fumi',giveTxt:'殺鼠剤かい？ 冬は鼠が多いからねえ。'});R.push(m);
  // 診療所
  m=RM('clinic','診療所',14,9,T.TILE,'#2b3134','#b9c3c2');EX(m,7);deco(m,3,2,'desk','診察机。凍傷の症例写真が貼ってある。');doc(m,'karte',1,1,'bookcase');for(const x of[9,11])deco(m,x,1,'bed','凍傷の患者が眠っている。足の裏だけが、黒く凍えている。');R.push(m);
  // 駐在所
  m=RM('police','駐在所',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'駐在所の無線機。寒さで壊れたのか、雑音しか出ない。',ok:'雑音の向こうに、県警の声が聞こえた。……直った。駐在に頼めば、防災ヘリを呼べる。',note:'駐在所の無線を直した。駐在に頼めば防災ヘリを呼べる（5日目まで）'});
  doc(m,'missing',4,1,'board');stock(m,9,1,'locker',{item:'pistol',once:1,perk:'cop',check:'鍵開け',theft:15,txt:'鍵のかかったロッカー。',stealTxt:'こじ開けて持ち出す'});R.push(m);
  // 公民館
  m=RM('hall','公民館',18,10,T.TATAMI,'#211a17','#5b4a3c');EX(m,9);doc(m,'f1',15,1,'chest',{check:'図書館',ctxt:'古文書の箱がある。中を調べてみる。'});doc(m,'setsumei',3,1,'board');deco(m,9,1,'shrinealtar','神棚。十二様の御札が祀られている。');for(const x of[5,9,13])deco(m,x,6,'table','説明会の机。資料が配られたまま、誰も手をつけていない。');R.push(m);
  // 分校
  m=RM('school','分校',18,10,T.WOOD,'#2a2420','#b8a888');EX(m,9);
  pzl(m,4,1,'organ',{key:'mel',mode:'notes',n:5,done:'organDone',title:'オルガンを弾く（5音）',txt:'古い足踏みオルガン。鍵盤のいくつかが、指の脂で黒ずんでいる。',lbl:'弾いてみる',ok:'最後の音が消えると、オルガンの脚元の板が、ことりと外れた。古い守り札が隠されていた。',reward:{items:{charm:1}},note:'分校のオルガンで山の子守唄を弾き、山の神の守り札を手に入れた'});
  doc(m,'song',2,1,'board');doc(m,'stopclock',12,1,'clock');hide(m,'school_store',16,1,'locker');for(const[x,y]of[[6,5],[9,5],[12,5],[6,7],[9,7]])deco(m,x,y,'desk','小さな机。');R.push(m);
  // 消防団詰所
  m=RM('fire','消防団詰所',12,8,T.CONC,'#1d1f20','#7a5a52');EX(m,6);stock(m,2,1,'gascan',{item:'ext',pool:'ext',theft:3});stock(m,4,1,'gascan',{item:'gas',pool:'gas',theft:3});
  ob(m,{t:'repair',x:9,y:1,s:'pump',solid:1,flag:'pumpFixed',sk:['機械修理'],txt:'消防団の可搬ポンプ。凍りついて動かない。',ok:'エンジンが唸りを上げた。溜め池の水を吸い上げられそうだ。',note:'消防団の可搬ポンプを直した'});
  ob(m,{t:'craft',x:9,y:5,s:'labdesk',solid:1,r:['igniter'],txt0:'作業台だ。'});R.push(m);
  // 農協倉庫
  m=RM('coop','農協倉庫',14,9,T.CONC,'#1d1f20','#6a6e68');EX(m,7);stock(m,2,1,'crate',{item:'lime',pool:'lime',n:2,theft:4,txt:'融雪用の消石灰の袋が積まれている。'});stock(m,11,1,'gascan',{item:'gas',pool:'gas',theft:4});stock(m,6,1,'crate',{item:'battery',once:1,theft:4,txt:'除雪機用のバッテリーがある。'});R.push(m);
  // 村長の家の蔵
  m=RM('kura','村長の家の蔵',14,9,T.WOOD,'#1c1a18','#d8d2c2',{dark:1});EX(m,7);site(m,'kura',7,4);doc(m,'bribe',2,1,'chest');hide(m,'kura_under',11,6,'hatch');deco(m,11,1,'shelf','真新しい桐の箱がいくつも。中身は、高い酒と、商品券だ。');R.push(m);
  // マタギ小屋
  m=RM('mataghi','マタギ小屋',12,8,T.WOOD,'#231c16','#6a5642');EX(m,6);
  stock(m,1,1,'locker',{item:'rifle',once:1,own:'tetsuzo',perm:'gunOK',perk:'farm',giveTxt:'……熊撃ちの村田銃だ。大事に使え。'});stock(m,3,1,'crate',{item:'shells',pool:'shells',n:10,own:'tetsuzo',perm:'gunOK'});
  ob(m,{t:'relic',item:'okoze',x:10,y:1,s:'shelf',own:'tetsuzo',theft:15,txt:'神棚に、オコゼの干物が供えてある。山の神への供物だ。',ownTxt:'それに触るな。山の神さまのもんだ。'});doc(m,'kuma',6,1,'board');R.push(m);
  // ウメ婆の家
  m=RM('umehouse','ウメ婆の家',12,8,T.TATAMI,'#1a1410','#5a4a3a',{dark:1});EX(m,6);
  pzl(m,2,1,'chest',{key:'words',mode:'symbols',n:4,opts:SN_WORDS,done:'gobox',title:'箱の駒を、山言葉の順に合わせる',txt:'古い漆塗りの箱。蓋に、山言葉を刻んだ駒が四つ並ぶ錠がついている。',lbl:'駒を合わせてみる',ok:'カタン、と蓋が開いた。中に、真っ白な紙の御幣が納められていた。',reward:{items:{gohei:1}},note:'ウメ婆の家の箱を開け、山の神の御幣を手に入れた'});
  doc(m,'tonae',9,1,'shelf');deco(m,6,5,'candle','蝋燭が一本。炎が、ずっと山のほうへなびいている。');R.push(m);
  // 雪室
  m=RM('yukimuro','雪室',14,10,T.CONC,'#1a2026','#b8c4cc',{dark:1});EX(m,7);rect(m,1,4,12,1,T.WALL);
  ob(m,{t:'door',x:7,y:4,s:'door',solid:1,flag:'yukiOpen',col:'#8a98a4',pz:{key:'nadare',mode:'time',title:'奥の扉の時計の針を合わせる',txt:'雪室の奥へ続く扉。扉に古い時計が埋めこまれ、「あの夜の時刻に」と刻まれている。',ok:'カチリ――扉の錠が外れた。奥から、凍てつく冷気が流れ出してくる。',ng:'何も起きない。',note:'雪室の奥の扉を開けた'}});
  doc(m,'f2',11,1,'chest');for(const[x,y]of[[2,2],[4,1],[8,2]])deco(m,x,y,'snowman','凍りついた人の形。……雪像ではない。四十九年前の村人だ。目を開けたまま、山を見ている。');doc(m,'frozen',3,6,'board');hide(m,'yuki_corner',12,7,'hatch');R.push(m);
  // 開発事務所
  m=RM('office','白嶺リゾート開発事務所',18,10,T.CARPET,'#1a1e22','#c8ccd0');m.carpet='#3a4a5a';EX(m,9);
  pzl(m,2,1,'safe',{key:'kowashi',mode:'digits',n:4,done:'safeOpen',title:'金庫のダイヤル（4桁）',txt:'社長室の金庫。四桁の番号錠だ。',ok:'重い扉が開いた。中に、古い巻物と、工事の書類が入っていた。',reward:{docs:['f3','plan']},note:'開発事務所の金庫を開けた'});
  doc(m,'nippo',5,1,'board');ob(m,{t:'rescue',x:8,y:1,s:'phone',solid:1,perm:null,txt2:'事務所の衛星電話だ。',useSk:['電子工学','図書館','説得']});
  ob(m,{t:'repair',x:12,y:1,s:'gen',solid:1,flag:'genFixed',sk:['電気修理','機械修理'],txt:'現場用の発電機。凍りついて止まっている。',ok:'発電機が回りはじめた。',note:'事務所の発電機を直した'});stock(m,14,1,'crate',{item:'flood',pool:'flood',theft:6});
  stock(m,16,1,'milred',{item:'dyn',pool:'dyn',n:2,theft:8,txt:'発破用のダイナマイトの箱だ。'});stock(m,16,6,'crate',{item:'pin',once:1,theft:5,txt:'雪上車の予備部品の箱。履帯のピンが入っている。'});stock(m,2,6,'gascan',{item:'fuel2',once:1,own:'midou',giveTxt:'軽油？ どうぞ。困ったときはお互いさまです。'});
  doc(m,'gray',6,6,'drawer',{check:'鍵開け',ctxt:'社長の机の引き出し。鍵がかかっている。こじ開けてみる。'});R.push(m);
  // 岩屋
  m=MB.mk('iwaya','岩屋',16,12,T.CAVEW,{dark:1,fl:T.CAVEF,wallTop:'#16141a',wallFace:'#4a4a56'});rect(m,6,4,3,8,T.CAVEF);rect(m,2,3,12,2,T.CAVEF);
  st(m,7,11,T.CAVEF);ob(m,{t:'warp',x:7,y:11,to:'world',tx:62,ty:30,dir:0});m.entry=[7,10];hide(m,'iwaya_deep',13,3,'nook');deco(m,3,3,'skull','熊の骨。爪の跡が、岩壁に残っている。');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'pension',x:9,y:8,dir:3},wake:{map:'pension',x:3,y:3,dir:0},mobZone:[22,16,60,34],
 npcs:[
  {id:'sayaka',name:'管理人・さやか',role:'ペンションの管理人',slots:['host'],map:'pension',x:13,y:2,food:1,foodTxt:'非常食ですけど、どうぞ！',pal:pal('#efd0b0','#5a3a24','#c84a4a','#3a3a4a'),
   l:['ペンション・アルペンへようこそ！ 何かあったら、なんでも言ってくださいね。','社長が、工事現場には近づかないでって……。危ないからだそうです。','夜、窓の外に白い人が立ってるって、お客さんが……。わたし、怖くて。','……社長と、連絡がとれないんです。'],cold:'……すみません。社長から、あなたとはあまり話すなって。',
   topics:[{id:'shiro',label:'白い女のことを聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'白い女の人……村のお年寄りは「山の神さま」だって言うんです。でも、会った人は、みんな凍えて死ぬって。');await G.say(n.name,'……ウメおばあちゃんだけは違うことを言ってました。「白い女について行け。逃げるな」って。')}}]},
  {id:'inukai',name:'村長・犬養',role:'村長',slots:['elder'],map:'hall',x:9,y:3,pal:pal('#cfa985','#9a9690','#2a2a33','#22222a'),
   l:['村長の犬養です。開発の件では、村もようやく前を向けます。立会人、よろしく頼みますよ。','祠のことは、もう済んだ話です。','……ウメ婆の言うことなど、真に受けんでください。','今夜は、家から出んように。'],cold:'立会人の仕事以外のことには、首を突っ込まんでもらいたい。'},
  {id:'asakura',name:'医師・朝倉',role:'医師',slots:['medic'],map:'clinic',x:5,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#cfcac0','#e6e4dc','#555555',{inner:'#2f4466',coat:1}),
   l:['朝倉です。雪の村の医者は、凍傷と骨折ばかりでね。','妙な凍傷の患者が来た。足の裏だけ、凍っている。','……四十九年前にも、同じ患者を診たと、先代のカルテにある。','私は、ここに残るよ。'],cold:'……すまんが、今は手が離せない。'},
  {id:'oba',name:'駐在・大場',role:'駐在',slots:['law'],map:'police',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['駐在の大場です。国道は七日後に開く見込みです。','無線が寒さでいかれちまって。直せる人がいれば、防災ヘリを呼べるんですが。','行方不明の届けが三件。みんな、夜中に雪の中へ出ていったきりです。','七日目ですね。……自分は、ここにいます。'],cold:'……苦情が来ています。おとなしくしていてください。',
   topics:[{id:'guard',label:'御堂に脅されたことを話す',when:(G,S)=>S.F.domuThreat&&!S.F.obaGuard,run:async(G,n)=>{await G.say(n.name,'……あの社長が、そんなことを。わかりました。今夜は、自分がペンションの前に立ちます。');G.S.F.obaGuard=1;G.note('oba','駐在の大場が、夜のあいだ守ってくれることになった')}}]},
  {id:'fumi',name:'店主・フミ',role:'商店の婆さん',slots:['shop'],map:'shop',x:6,y:2,present:S=>S.min<1200,pal:pal('#e0b893','#d2cec3','#6a4a5a','#4a4036'),
   l:['いらっしゃい。雪で品物が入らんけど、あるもんは持ってきな。','十二月十二日に祠を壊すなんて、罰当たりもいいとこだよ。','山の神さまが、木を数えに来とる。……数え間違えると、人を数えるんだよ。','……店は閉めるよ。'],cold:'……あんたに売るもんはないよ。'},
  {id:'kenji',name:'重機オペレーター・健二',role:'重機の運転手',slots:['worker'],map:'world',x:36,y:13,present:S=>S.min<1140,pal:pal('#dcb592','#222','#e8a030','#3a3a3a',{hat:'#e8c030'}),
   l:['……どうも。祠を壊したのは、おれっす。社長に言われて、仕方なく。','あの日から、重機の爪に、白い紙が絡みついて取れないんすよ。','夜な夜な、夢に白い女が出てくるんす。怒ってるんじゃなくて……泣いてるんす。','……もう、何も壊したくないっす。'],cold:'……社長に、あんたと話すなって。',
   topics:[{id:'snow',label:'雪上車のことを聞く',run:async(G,n)=>{await G.say(n.name,'工事現場の雪上車なら、国道を通らずに尾根を越えられるっす。でも、バッテリーが上がってて、履帯のピンが一本抜けてて、軽油もないんす。');await G.say(n.name,'バッテリーは農協、ピンは事務所の部品箱、軽油は社長の部屋っす。直すときは、手を貸すっすよ。');G.note('snowcat','雪上車：バッテリー（農協倉庫）・履帯のピン（開発事務所）・軽油（社長室）')}},
    {id:'shrine',label:'壊した祠の中に何があったか聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'祠の床下から、古い箱が出てきたんす。巻物が入ってて。社長が「価値があるかもしれない」って、事務所の金庫に。');await G.say(n.name,'金庫の番号っすか？ 社長、なんでも祠を壊した日にするんすよ。「記念日だ」って。');G.note('kenji','健二の話：祠の床下の巻物は事務所の金庫に。番号は祠を壊した日')}}]},
  {id:'ume',name:'ウメ婆',role:'山の神の巫女',slots:['odd'],map:'umehouse',x:6,y:3,hint:'hide',hintTxt:'……いざとなったら、「{H}」へ行け。山の神さまが、そこへ導いてくださる。',pal:pal('#d6b08c','#e8e8e0','#e8e8e0','#c8c8c0'),
   l:['……出ていけ。よそ者が来たから、山が怒っとる。','白い女を見たか。逃げるでないぞ。……あれは、おまえを喰うもんではない。','山の神さまは、山の底のもんを、ずっと押さえてこられた。祠がなくなって、もう、もたん。','……祈るんじゃ。おまえが。'],cold:'……',
   topics:[{id:'truth',label:'山の神のことを聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'山の神さまはな、女の神さまじゃ。山の底に眠っとる、ひどく古いもんの上に座って、何百年も押さえてこられた。');await G.say(n.name,'あの祠は、山の神さまの腰掛けじゃった。それを、あの社長が壊した。……白い女は、山の神さまご自身じゃ。人を逃がそうとしておられる。');await G.say(n.name,'祈りなおすには、オコゼと御幣が要る。御幣は、わしの箱の中じゃ。箱の駒は、唱え言の順に合わせろ。');G.note('ume','ウメ婆の話：白い女は山の神。人を逃がそうとしている。祈りにはオコゼと御幣が要る')}}]},
  {id:'tetsuzo',name:'マタギの頭領・鉄蔵',role:'マタギの頭領',slots:['odd'],map:'mataghi',x:6,y:3,pal:pal('#c99a6e','#5a5650','#4a3a2a','#3c3828',{hat:'#8a7a5a',brim:1}),
   l:['……マタギの鉄蔵だ。十二月十二日に山を荒らしたやつらの仲間か。','山の神さまが怒っとる。熊も冬眠から起きてきた。','岩屋の熊が、何かから逃げるように里へ下りてきた。','……今日は、山に入らん。'],cold:'……帰れ。',
   topics:[{id:'gun',label:'猟銃を貸してほしいと頼む（説得）',when:(G,S)=>!S.F.gunOK&&!S.items.rifle,run:async(G,n)=>{const r=await G.check('説得',G.S.day>=5?20:0);if(r.ok){G.S.F.gunOK=1;await G.say(n.name,'……持ってけ。ただし、山の神さまには向けるな。')}else await G.say(n.name,'村田銃は、よそ者には貸せん。')}},
    {id:'okoze',label:'オコゼを分けてほしいと頼む',when:(G,S)=>S.docs.includes('tonae')&&!S.items.okoze&&!S.F.took_okoze,run:async(G,n)=>{await G.say(n.name,'……ウメ婆に言われたか。山の神さまに祈りなおすつもりなら、持っていけ。');G.give('okoze');G.S.F.took_okoze=1;G.S.F.ntc_okoze=1;await G.say('','オコゼの干物を手に入れた。')}}]},
  {id:'midou',name:'社長・御堂',role:'リゾート会社の社長',slots:['guard'],map:'office',x:4,y:3,present:S=>S.min<1200&&!S.F.midouGone,pal:pal('#e0c0a0','#2a2a2a','#2a2a3a','#2a2a3a',{inner:'#e8e8e8',coat:1}),
   l:['ようこそ、白縫村へ。社長の御堂です。この村は、日本一のスキーリゾートに生まれ変わりますよ。','祠ですか？ 古い木の小屋でした。村の皆さんも、納得してくださいましたよ。','雪崩は自然現象です。祟りなんて、非科学的だ。','……私の相談役が言うには、今日がいちばん「いい日」だそうでね。'],cold:'立会人さん。あなたの仕事は、黙って座っていることですよ。',
   topics:[{id:'conf',label:'工事日報と、村長への謝礼のことを問いただす',when:(G,S)=>S.docs.includes('nippo')&&S.docs.includes('bribe'),run:async(G,n)=>{await G.say(n.name,'……ずいぶん、熱心に調べましたね。');await G.say(n.name,'あの祠の位置にリフトを置けと言ったのは、私の相談役でしてね。灰色の背広の、物静かな方です。「あそこがいちばん、人が集まる」と。');
     const c=await G.choose(['金を受け取って黙る','すべて公表すると告げる']);if(c===0){G.give('cash',2);G.S.F.bribed=1;await G.say(n.name,'賢明ですね。');await G.say('','現金を手に入れた。……胸の奥が、冷たくなった。')}else{G.S.F.domuThreat=1;await G.say(n.name,'……そうですか。雪の村では、事故が多いんですよ。とくに、夜はね。');G.note('domu','御堂に脅された。「雪の村では、夜は事故が多い」')}}}]},
  {id:'shiro',name:'白い女',role:'白い女',slots:['none'],rumor:false,map:'world',x:36,y:15,present:S=>S.day>=3&&S.min>=1140,pal:pal('#f4f4f0','#101010','#f0f0ec','#e8e8e4'),
   talk:async(G,n)=>{const S=G.S;await G.say('','白い着物の女が、雪の上に立っている。足もとに、足跡がない。');if(S.use.shiro){await G.say('','女は、黙って山のほうを見ている。');return false}
    S.use.shiro=1;S.F.shiroN=(S.F.shiroN||0)+1;await G.say('','女は、ゆっくりと腕を上げ、山の斜面を指さした。その先に――「'+G.hide()+'」。');await G.say('','あなたが瞬きをすると、女の姿は消えていた。不思議と、寒くなかった。');G.note('shiro'+S.day,'白い女が「'+G.hide()+'」を指さした（'+S.F.shiroN+'度目）');S.R.hide=1;return false}}
 ],
 docs:{
  letter:{t:'説明会の立会人の依頼状',x:'前略　白嶺リゾートの御堂でございます。\n\n白縫村スキーリゾート開発の地元説明会に、外部の立会人としてご出席いただきたく、お願い申し上げます。\n\nあなた様は、当社の相談役・灰谷より強くご推薦いただきました。「この村の七日間に、ぜひ立ち会っていただくべき方だ」とのことです。'},
  brochure:{t:'リゾートのパンフレット',x:'白嶺スノーリゾート　来冬オープン！\n\n山頂リフト乗り場は、かつて村の祠があった絶景ポイント。「山の神の見晴らし台」として、新たな観光名所に生まれ変わります。'},
  shimenawa:{t:'雪室の前の立て札',x:'雪室\n\nこの中のものを、出してはならぬ。四十九年前の冬を、忘れてはならぬ。\n\n――白縫村'},
  setsumei:{t:'説明会の議事録',x:'地元説明会議事録\n\n反対意見：ウメ（巫女）「祠を壊せば、山の底のものが起きる」\n村長回答：「迷信である。開発は村の総意」\n\n議事録の余白に、誰かの走り書き。「十二月十二日に壊すとは。わざとだ」'},
  karte:{t:'先代の医師のカルテ',x:'四十九年前の冬のカルテ。\n\n「足の裏のみの凍傷。患者いわく『空を歩かされた』」\n「行方不明者七名。雪室にて発見。凍結のまま、生きているかのごとし。家族の希望により、雪室に安置」'},
  missing:{t:'駐在所の捜索願',x:'行方不明　三名。いずれも、夜中に雪の中へ出ていったきり。\n\n家族の証言。「白い女が来た、と言って出ていった」「山が呼んでいる、と言って出ていった」'},
  song:{t:'山の子守唄の譜面',x:'白縫の子守唄。\n\n「ねんねしな　山の神さま　木を数え　数え終わらにゃ　眠られぬ」\n\n最初の小節の旋律。――{MEL}'},
  stopclock:{t:'分校の止まった時計',x:'分校の壁の古い時計。四十九年前の雪崩の夜から、針が止まったままだという。\n\n針は、{NADAREK}を指している。'},
  kuma:{t:'熊撃ちの記録',x:'マタギの猟の記録。\n\n今年の冬、岩屋の熊が、冬眠から起きて里へ下りてきた。熊は何かから逃げるように、村を素通りして、谷の向こうへ消えた。\n\n「熊が山を捨てた。こんなことは、四十九年前の冬以来だ」'},
  tonae:{t:'山の神への唱え言',x:'ウメ婆の家に伝わる唱え言。\n\n「{WORDS}――山の神さま、これをお受けくだされ」\n\n山言葉を、この順に唱えて、御幣の箱を開ける。'},
  frozen:{t:'雪室の記録',x:'四十九年前、山の底のものが目を覚ましかけた冬。祠の前で祈った七人の村人が、朝、凍りついて見つかった。\n\n七人は、眠れるものを押さえるために、山の神と一緒に座り続けているのだという。'},
  f1:{t:'山の神の祭文（一）',x:'山の神は、山の底に眠れるものの上に座す。祠は、その腰掛けなり。\n\n腰掛け失われしときは、名を知る者が、オコゼと御幣をささげ、祠の跡にて祈るべし。'},
  f2:{t:'山の神の祭文（二）',x:'眠れるものの名を、御幣に向かって三たび唱えよ。オコゼを供え、山の神の笑うを待て。山の神笑わば、眠れるものはふたたび眠る。'},
  f3:{t:'山の神の祭文（三）',x:'祈りは、巫女の血でなくともよし。ただし一度きり。二度目の祈りは、山の神ではなく、山の底のものが聞く。'},
  nippo:{t:'工事日報',x:'白嶺リゾート工事日報\n\n{KOWASHIK}　山頂の祠を解体。地元の反対は村長が抑える（謝礼済）。\n祠の床下より古い箱（巻物）が出土。社長が保管。\n\n作業員より「重機の爪に紙垂が絡んで取れない」との報告あり。'},
  plan:{t:'社長の手帳',x:'御堂の手帳。\n\n「相談役・灰谷氏の助言。リフト乗り場は祠の位置に。解体は十二月十二日に。そうすれば、来年の冬には、この村は日本でいちばん有名になる」\n\n「七日目に、何が起きるのか。灰谷氏は、笑って教えてくれない」'},
  bribe:{t:'村長への謝礼の目録',x:'白嶺リゾートより、村長・犬養様への謝礼の目録。\n\n「祠の解体にかかる地元調整の件。金五百万円」'},
  gray:{t:'灰色の頁（四）',x:'引き出しの奥に、灰色の封筒。中には、四十九年前の新聞の切り抜きが一枚。\n\n「白縫村で雪崩　七名不明」――記事の写真の端に、救助隊に混じって、灰色の背広の男が写っている。\n\n切り抜きには、万年筆で一言。「前回は、少し早すぎました。今回は、ちょうどよい頃合いです。　灰谷」'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),t=timeAns(rnd,kj,'午前');return{kowashi:d.v,kowashiK:d.k,nadare:t.v,nadareK:t.k,words:shuf(SN_WORDS.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{KOWASHIK:z.kowashiK,NADAREK:z.nadareK,WORDS:z.words.join('、'),MEL:z.mel.join('　')}},
 hides:{sumi_kiln:['炭焼き小屋の窯の中','窯の中には、まだ灰が熱く残っている。'],kura_under:['村長の家の蔵の地下','蔵の地下には、謝礼の箱がぎっしり詰まっていて入れない。'],school_store:['分校の用具室','用具室は、雪かきの道具でいっぱいだ。'],yuki_corner:['雪室の奥の隅','雪室の隅は、凍った人たちの視線が集まる場所だ。とても、いられない。'],iwaya_deep:['熊の岩屋の奥','岩屋の奥には、まだ熊の匂いが残っている。……熊は、何から逃げたのだろう。']},
 sites:{pass:'国道の雪崩現場',well:'村の井戸',shrine:'十二山神社の前',mine:'熊の岩屋の入口',field:'雪の田んぼ',bridge:'谷の吊り橋',school:'分校の校庭',kura:'村長の家の蔵',water:'凍った溜め池',altar:'山の神の祠の跡'},
 vehicle:{name:'雪上車',short:'尾根',parts:['battery','pin','fuel2'],helper:'kenji',goal:'雪上車で尾根を越える',hint:'工事現場の雪上車を直せば、7日目に国道を通らず尾根を越えられる（バッテリー・履帯のピン・軽油）。',txt:'工事現場の雪上車だ。バッテリーが上がり、履帯のピンが一本抜けている。燃料も空っぽだ。',ok:'エンジンがうなりを上げ、履帯が雪を噛んだ。……尾根を越えられる。',depart:'あなたは雪上車に乗りこみ、吹雪の尾根へ向かって走らせた。'},
 rescue:{name:'防災ヘリ',place:'分校の校庭',zone:[46,30,53,34],spot:[47,30],site:'school',perm:'oba',need:'radioFixed',hint:'駐在所の無線を直して駐在に頼むか、開発事務所の衛星電話で、5日目までに要請する。7日目の12時〜15時に分校の校庭へ。',okTxt:'「了解。七日目の正午、分校の校庭に防災ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['okoze','gohei'],txt:'工事現場の真ん中。壊された祠の礎石が、雪の下からのぞいている。',lbl:'オコゼを供え、御幣をかかげて祈る',pray:'礎石の上にオコゼを供え、御幣をかかげた。祭文を唱えると、吹雪が、ふっと止んだ。',fragName:'山の神の祭文',hint:'「眠れるものの名」を知ったうえで、工事現場の祠の跡で祈る。祈りは一度きり。'},
 T:{oldbook:'事務所の倉庫を片づけてたら、こんな古い本が出てきたんです。祠の箱と一緒に出てきたものだって……わたしには読めなくて。',notice:'{I}がなくなったって、村の人たちがすごく怒ってて……。まさか、あなたじゃないですよね？',deadline:'村の防災無線が鳴った。「……防災ヘリの要請は、本日まで……」',caught:'玄関で倒れてたんですよ！ 雪まみれで、震えて……いったい、何に会ったんですか？',glare:'ペンションの外で、村人たちがこちらをじっと見ている。',late:'急に、ひどい眠気が襲ってきた。あなたは這うようにペンションへ戻り、倒れこんだ。'},
 async morning(G,d){const S=G.S;
  if(d===2){await G.say(G.NPC.sayaka.name,'ゆうべ、窓の外に白い女の人が立ってたって、お客さんが……。足跡、なかったんですって。');G.note('shiro0','夜、雪の上に足跡のない白い女が立つという')}
  if(d===3){await G.say('','雪の上に、裸足の小さな足跡が、山のほうへ点々と続いていた。途中で、ふっと途切れている。')}
  if(d===6){await G.say('','ペンションの窓が、外側から凍りついていた。霜の模様が、ゆっくりと文字になっていく。「やまへ」');await G.sanLoss(1,'窓の霜文字')}},
 async night(G,d){const S=G.S;if(S.F.domuThreat&&!S.F.jikoDone&&!S.F.obaGuard){S.F.jikoDone=1;await G.say('','深夜。ペンションの裏口が、そっと開く音がした。');await G.say('','雪を踏む、いくつもの足音。懐中電灯の光。……御堂の会社の、作業着だ。');return G.ending('jiko')}
  if(S.F.domuThreat&&S.F.obaGuard&&!S.F.obaSaved){S.F.obaSaved=1;await G.say('','深夜、表で、男たちの怒鳴り声がした。「駐在だ！ 何をしてる！」……足音が、雪の中を逃げていった。')}},
 endings:[
  {id:'shiroi',t:'白い女',k:'生還',base:['hide','found'],cond:S=>(S.F.shiroN||0)>=2,x:'隠れ家の戸が、外から開いた。立っていたのは、白い着物の女だった。\n\n女はあなたの手を取り、吹雪の中へ連れ出した。不思議と、寒くなかった。背後で、何かが村を呑みこんでいく音がした。女は一度も振り返らず、あなたを山の奥へ、さらに奥へと導いた。\n\n八日目の朝、あなたは峠の向こうの集落で目を覚ました。足の裏に、凍傷ひとつなかった。\n\nその冬、白縫村の祠の跡に、誰かがオコゼを供えていったという。'},
  {id:'jiko',t:'事故',k:'人怖',x:'「雪の村では、事故が多いんですよ」\n\n翌朝、あなたの姿は、ペンションのどこにもなかった。三日後、雪崩の跡から見つかったあなたの体には、雪崩ではつかない痣がいくつもあった。\n\n報告書には「立会人、夜間に外出し雪崩に巻きこまれる」とだけ書かれた。御堂は記者会見で、沈痛な顔で頭を下げた。その後ろに、灰色の背広の男が立っていた。'}
 ],
 endTx:{
  escape:'雪上車は、吹雪の尾根を這うように越えていった。\n\n振り返ると、白縫村は、渦を巻く雪に呑まれていた。吹雪の中に、白い着物の女が立っているのが見えた。女は、村のほうを向いて、深く頭を下げていた。\n\n翌春、白嶺リゾートは開発を中止した。理由は、誰も説明しなかった。',
  heli:'ヘリが分校の校庭を離れた。眼下の山頂で、壊された祠の跡に、吹雪が渦を巻いている。\n\nその渦の中心に、白い人影が座っていた。山の神は、まだ、山の底のものを押さえていた。たったひとりで。',
  hide:'長い夜だった。吹雪の唸りが、一晩じゅう、隠れ家の戸を叩き続けた。\n\n八日目の朝。外に出ると、村は雪に埋もれていた。雪の上に、村人たちの足跡が、山のほうへ続いている。誰も、戻ってこなかった。',
  slay:'それは、雪の中へ崩れ落ちていった。山が、長く、深く息を吐いた。\n\n夜明けの雪の上に、白い着物の女が立っていた。女はあなたを見て、かすかに笑った。そして、壊された祠の跡に、静かに腰を下ろした。',
  seal:'オコゼを供え、御幣をかかげ、祭文を唱え終えたとき――吹雪の向こうで、誰かが笑った。\n\n白い女が、祠の跡に座っていた。オコゼを見て、声を立てて笑っていた。山の底の気配が、すうっと遠のいていく。\n\n春になって、村人たちは祠を建てなおした。リフト乗り場の計画は、白紙になった。',
  doom:'七日目の夜、山の底のものが、山の神を押しのけて這い出した。\n\n白縫村は、その冬の雪の下に消えた。春になって雪が解けても、村は見つからなかった。山の斜面に、白い着物が一枚、落ちていたという。'
 }
});

/* ================================================================
   中級4　星降の里（ほしふりのさと）― 隕石と幸せな村
   ================================================================ */
const HS_MARK=['星','月','雫','穂','花','雲'];
K.addSC({id:'hoshifuri',tier:2,no:4,name:'星降の里',kana:'ほしふりのさと',sub:'幸せすぎる村の移住体験',
 blurb:'七年前に隕石が落ちてから、作物はよく実り、村人はいつも笑っている。移住体験に当選したあなたは、毎朝、おいしい朝ごはんを出される。',
 place:'里',folk:'村人',homeName:'ほしふり荘',host:'yoko',
 intro:['七年前の夏の夜、山あいの小さな村に、星が落ちた。','落ちた跡には池ができた。人々はそれを「星の池」と呼んだ。その年から、村の作物は驚くほどよく実るようになり、村人は、病気ひとつしなくなった。','「幸せすぎる村」――星降の里は、テレビや雑誌で何度も紹介された。名産の「星降りトマト」は、全国のスーパーに並んでいる。','あなたのもとに、「移住体験七日間・当選のお知らせ」が届いた。申しこんだ覚えはなかった。封筒を手渡したのは、灰色の背広の男だった。「おめでとうございます」と、男は言った。','村に着いた夜、大雨で県道が崩れた。\n\n――復旧まで、七日。\n\n翌朝、宿の女将は、満面の笑みで朝ごはんを運んできた。'],
 greet:[['yoko','おはようございます！ ようこそ星降の里へ。県道が崩れちゃったけど、心配いりませんよ。七日間、ゆっくり村の暮らしを楽しんでくださいね。'],['yoko','朝ごはんは毎朝お持ちしますからね。星の池の湧き水で炊いたご飯、ほんとにおいしいんですよ。']],
 items:{charm:{n:'星のお守り',d:'古い星形のお守り。眷属に捕まったとき、一度だけ退けてくれる。'},meteor:{n:'隕石の欠片',d:'七年前に落ちた隕石の欠片。いつまでも、ほのかに温かい。'},kagami:{n:'星鏡',d:'三百年前に落ちた隕石を磨いて作った鏡。星宮神社の御神体。'},key2:{n:'配送トラックの鍵',d:'加工場の冷凍トラックの鍵。'}},
 stock:{gas:6,lime:6,pest:4,ext:4,flood:3,dyn:12,shells:20,can:5},
 build(){
  const w=MB.world('world','星降の里',72,54,T.MTN,'def');w.rockGround=1;
  MB.ell(w,36,27,32,23,T.GRASS,.06);
  MB.ell(w,46,14,7,5,T.SEA,.04);MB.ell(w,46,14,2,1.5,T.GRASS,0);rect(w,46,16,1,3,T.BRIDGE);
  MB.path(w,[[10,0],[10,28],[4,53]],T.WATER,2);rect(w,10,30,2,1,T.BRIDGE);
  rect(w,16,36,12,8,T.FIELD);rect(w,30,38,8,6,T.FIELD);w.crop='#c83a2a';
  rect(w,58,4,8,6,T.CLIFF);st(w,61,9,T.MOUTH);
  const P=T.PATH;MB.path(w,[[13,30],[60,30]],P);MB.path(w,[[36,30],[36,20],[46,20],[46,19]],P);MB.path(w,[[36,30],[36,46]],P);MB.path(w,[[60,30],[60,10],[61,10]],P);MB.path(w,[[4,30],[9,30]],P);
  MB.path(w,[[36,46],[36,53]],T.ROAD,2);for(let y=48;y<=52;y++)for(let x=33;x<=40;x++)st(w,x,y,T.ROCK);
  rect(w,44,34,9,5,T.PLAZA);
  const B=o=>MB.bld(w,o);
  B({id:'minshuku',x:26,y:24,w:7,h:3,door:29,wall:'#e8dcc8',roof:'#5a7a9a',to:'inn',name:'ほしふり荘',mark:'inn'});
  B({id:'shop',x:38,y:24,w:6,h:3,door:41,wall:'#e8e0c8',roof:'#c84a3a',to:'shop',name:'直売所',mark:'store',awn:'#c84a3a'});
  B({id:'clinic',x:46,y:24,w:5,h:3,door:48,wall:'#e8e4d8',roof:'#3f8a90',to:'clinic',name:'星野医院',mark:'clinic'});
  B({id:'police',x:52,y:24,w:4,h:3,door:53,wall:'#b9b3a2',roof:'#2e3c5e',to:'police',name:'駐在所',mark:'police'});
  B({id:'museum',x:38,y:16,w:5,h:3,door:40,wall:'#d8d4e8',roof:'#4a4a8a',to:'museum',name:'隕石記念館'});
  B({id:'kansoku',x:50,y:10,w:4,h:3,door:51,wall:'#c8c8c0',roof:'#6a6a6a',to:'kansoku',name:'観測小屋'});
  B({id:'hall',x:18,y:24,w:6,h:3,door:20,wall:'#7d6a55',roof:'#2f2a26',to:'hall',name:'公民館',mark:'hall'});
  B({id:'school',x:44,y:31,w:7,h:3,door:47,wall:'#e8dcc0',roof:'#6a8a4a',to:'school',name:'分校',mark:'school'});
  B({id:'factory',x:16,y:31,w:8,h:4,door:19,wall:'#e0e4e8',roof:'#7a8a9a',to:'factory',name:'星降食品の加工場',mark:'factory',flat:1,sign:'#c84a3a'});
  B({id:'farm',x:54,y:31,w:6,h:3,door:56,wall:'#d8dcd0',roof:'#3a7a4a',to:'farm',name:'星降ファーム事務所',flat:1,sign:'#3a8a4a'});
  B({id:'fire',x:26,y:31,w:4,h:3,door:27,wall:'#b84a3a',roof:'#5a2a22',to:'fire',name:'消防団詰所'});
  B({id:'coop',x:56,y:18,w:5,h:3,door:58,wall:'#8a8a80',roof:'#4a5a6a',to:'coop',name:'農協倉庫',mark:'ware'});
  B({id:'jinja',x:24,y:14,w:3,h:2,door:25,wall:'#7a2b22',roof:'#33261f',name:'星宮神社',mark:'shrine',txt:'星宮神社。三百年前にも、この村に星が落ちたと伝わる。'});
  MB.link(w,ROADS,P);
  ob(w,{t:'warp',x:61,y:9,to:'quarry',tx:7,ty:10,dir:3});
  ob(w,{t:'vehicle',x:21,y:36,s:'truck',solid:1,col:'#e8e8e8'});ob(w,{t:'vehicle',x:22,y:36,solid:1});
  ob(w,{t:'galtar',x:46,y:13,s:'altar',solid:1});site(w,'altar',47,14);
  site(w,'well',32,22,{s:'well',solid:1});site(w,'field',22,40);site(w,'bridge',10,30);site(w,'pass',36,47);site(w,'mine',61,10);site(w,'water',45,19);site(w,'school',51,37);site(w,'shrine',25,17);
  ob(w,{t:'relic',item:'kagami',x:22,y:17,s:'shrinebox',solid:1,own:'hinata',txt:'星宮神社の御神体、星鏡を納めた祠だ。',takeLbl:'星鏡を持ち出す',theft:20,note:'星宮神社から星鏡を持ち出した'});
  doc(w,'shrinestone',27,17,'sign',{check:'目星',ctxt:'神社の石段の脇に、苔むした石碑がある。字を読み取ってみる。'});
  for(const[x,y]of[[62,22],[64,22],[66,22],[62,25],[64,25]])deco(w,x,y,'grave','墓石。供えられた骨壺の中は、灰色の砂だけだ。');
  doc(w,'grave',66,25,'grave');deco(w,40,12,'sign','「星の池　立入禁止」の看板。');
  MB.area(w,38,6,56,22,'星の池');MB.area(w,56,0,72,14,'採石場');MB.area(w,60,20,70,28,'墓地');MB.area(w,14,34,40,46,'星降りトマトの畑');MB.area(w,42,32,54,40,'分校');MB.area(w,30,46,44,54,'県道の崩落');MB.area(w,0,0,13,54,'谷の西');MB.area(w,14,12,62,34,'星降の里');
  MB.decorate(w,{trees:(x,y)=>x<8||x>64||y<6?.5:.05,rocks:.02,keep:[[38,6,56,22],[14,34,40,46],[42,32,56,40]],seed:19});
  const R=[];let m;
  // ほしふり荘
  m=RM('inn','ほしふり荘',18,11,T.WOOD,'#2a2420','#c8b8a0');rect(m,1,1,6,4,T.TATAMI);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,9);
  ob(m,{t:'futon',x:3,y:2,s:'futon',solid:1});for(const x of[12,13])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});doc(m,'letter',5,1,'table');doc(m,'pamph',10,1,'board');
  deco(m,3,8,'table','卓袱台。ポットの中の湯が、かすかに光っている気がした。');deco(m,16,1,'plant','鉢植えのトマト。人の頭ほどもある実が、ぶら下がっている。');R.push(m);
  // 直売所
  m=RM('shop','直売所',14,9,T.WOOD,'#2a241e','#c8b890');EX(m,7);for(const x of[5,6,7,8])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  stock(m,1,1,'shelfcan',{item:'can',pool:'can',own:'minori',giveTxt:'どうぞどうぞ！ 星降りトマトの缶詰、おいしいですよ！'});stock(m,12,1,'shelf',{item:'light',once:1,own:'minori'});deco(m,1,6,'crate','山積みの星降りトマト。ひとつ持ち上げると、驚くほど軽い。');R.push(m);
  // 星野医院
  m=RM('clinic','星野医院',16,9,T.TILE,'#2b3134','#c8d0d0');EX(m,8);deco(m,3,2,'desk','診察机。カルテはどれも「異常なし」。');
  pzl(m,14,1,'locker',{key:'dead',mode:'digits',n:3,done:'lockerOpen',title:'古いロッカーのダイヤル（3桁）',txt:'先代の院長のロッカー。三桁のダイヤル錠がついている。扉に、マジックで「あの夜の数」。',ok:'カチリ、と扉が開いた。中に、古いカルテの束と、巻物が一本。',reward:{docs:['oldrec','f3']},note:'星野医院の古いロッカーを開けた'});
  for(const x of[9,11])deco(m,x,1,'bed','誰も寝ていないベッド。この村では、誰も病気にならない。');R.push(m);
  // 駐在所
  m=RM('police','駐在所',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'駐在所の無線機。壊れていて、雑音しか出ない。',ok:'雑音の向こうに、本署の声が聞こえた。……直った。駐在に頼めば、防災ヘリを呼べる。',note:'駐在所の無線を直した。駐在に頼めば防災ヘリを呼べる（5日目まで）'});
  doc(m,'komatsu',4,1,'board');stock(m,9,1,'locker',{item:'pistol',once:1,perk:'cop',check:'鍵開け',theft:15,txt:'鍵のかかったロッカー。',stealTxt:'こじ開けて持ち出す'});R.push(m);
  // 隕石記念館
  m=RM('museum','隕石記念館',16,9,T.CARPET,'#1a1a2a','#c8c8e0');m.carpet='#2a2a4a';EX(m,8);
  pzl(m,8,2,'monument',{key:'fall',mode:'digits',n:4,done:'caseOpen',title:'展示ケースの暗証番号（4桁）',txt:'隕石の欠片が展示されたガラスケース。暗証番号の錠がついている。「星の落ちた日」と、小さな札。',ok:'ケースが開いた。欠片は、手のひらにのせると、ほのかに温かかった。',reward:{items:{meteor:1}},note:'隕石記念館のケースを開け、隕石の欠片を手に入れた'});
  doc(m,'panel',3,1,'board');doc(m,'news',12,1,'board');deco(m,6,6,'monument','巨大な隕石の模型。表面に、見たことのない色が塗られている。');R.push(m);
  // 観測小屋
  m=RM('kansoku','観測小屋',12,8,T.WOOD,'#231c16','#8a8478');EX(m,6);
  pzl(m,3,1,'telescope',{key:'falltime',mode:'time',done:'scopeDone',title:'望遠鏡の記録時計を合わせる',txt:'古い望遠鏡。架台に記録用の時計がついていて、「観測開始時刻」を合わせると記録が再生される仕組みらしい。',ok:'カチリ――架台の引き出しが開き、観測日誌と、古い巻物が出てきた。',reward:{docs:['hakaselog','f2']},note:'観測小屋の望遠鏡の記録を開いた'});
  deco(m,8,1,'books','天文学の本が山積みになっている。');hide(m,'kansoku_floor',10,5,'hatch');R.push(m);
  // 公民館
  m=RM('hall','公民館',18,10,T.TATAMI,'#211a17','#5b4a3c');EX(m,9);doc(m,'f1',15,1,'chest',{check:'図書館',ctxt:'古文書の箱がある。中を調べてみる。'});doc(m,'program',3,1,'board');deco(m,9,1,'shrinealtar','神棚。星形の御札が祀られている。');for(const x of[5,9,13])deco(m,x,6,'table','「星見の宴」の準備の机。');R.push(m);
  // 分校
  m=RM('school','分校',18,10,T.WOOD,'#2a2420','#e8dcc0');EX(m,9);
  pzl(m,4,1,'organ',{key:'mel',mode:'notes',n:5,done:'organDone',title:'オルガンを弾く（5音）',txt:'足踏みオルガン。子どもたちが、毎朝これで「ほしふりのうた」を歌うという。',lbl:'弾いてみる',ok:'最後の音が消えると、オルガンの脚元の板が外れた。古い星形のお守りが隠されていた。',reward:{items:{charm:1}},note:'分校のオルガンでほしふりのうたを弾き、星のお守りを手に入れた'});
  doc(m,'song',2,1,'board');doc(m,'drawing',12,1,'board');hide(m,'school_store',16,1,'locker');for(const[x,y]of[[6,5],[9,5],[12,5],[6,7],[9,7]])deco(m,x,y,'desk','小さな机。どの机にも、同じ絵が描いてある。星と、池と、笑う人。');R.push(m);
  // 加工場
  m=RM('factory','星降食品の加工場',22,12,T.TILE,'#1a1e20','#c8d0d4');EX(m,4);rect(m,10,1,1,10,T.WALL);
  ob(m,{t:'door',x:10,y:6,s:'door',solid:1,flag:'labOpen',col:'#8a9498',pad:1,pz:{key:'marks',mode:'symbols',n:4,opts:HS_MARK,title:'調合室の扉の記号錠',txt:'調合室の扉。記号を四つ選ぶ錠がついている。「出荷指示書の順に」と貼り紙。',ok:'ピッ――扉が開いた。中から、甘い匂いが流れてくる。',ng:'ブー、と低い音。',note:'加工場の調合室を開けた'}});
  doc(m,'shipping',3,1,'board');stock(m,7,1,'crate',{item:'key2',once:1,own:'tadokoro',giveTxt:'トラックの鍵？ 配送はしばらく止まってるからね、どうぞ。'});
  ob(m,{t:'script',fn:'tank',x:16,y:2,s:'tank',solid:1});doc(m,'secret',19,1,'desk');site(m,'kura',15,8);hide(m,'factory_cold',20,9,'hatch');for(const x of[3,5,7])deco(m,x,9,'crate','出荷を待つ星降りトマトの箱。宛先は、全国のスーパーだ。');R.push(m);
  // 星降ファーム事務所
  m=RM('farm','星降ファーム事務所',16,9,T.CARPET,'#1a1e22','#c8ccd0');m.carpet='#3a4a3a';EX(m,8);
  ob(m,{t:'rescue',x:2,y:1,s:'phone',solid:1,perm:null,txt2:'事務所の衛星電話だ。',useSk:['電子工学','図書館','説得']});doc(m,'contract',5,1,'desk');doc(m,'gray',7,1,'drawer',{check:'鍵開け',ctxt:'担当者の机の引き出し。鍵がかかっている。こじ開けてみる。'});
  ob(m,{t:'repair',x:11,y:1,s:'gen',solid:1,flag:'genFixed',sk:['電気修理','機械修理'],txt:'ハウス栽培用の発電機。止まっている。',ok:'発電機が回りはじめた。',note:'ファーム事務所の発電機を直した'});stock(m,13,1,'crate',{item:'flood',pool:'flood',own:'kujo',giveTxt:'投光器？ ハウス用の予備です。どうぞ。'});stock(m,13,6,'crate',{item:'battery',once:1,theft:5,txt:'トラクター用のバッテリーがある。'});hide(m,'farm_house',2,6,'locker');R.push(m);
  // 消防団詰所
  m=RM('fire','消防団詰所',12,8,T.CONC,'#1d1f20','#7a5a52');EX(m,6);stock(m,2,1,'gascan',{item:'ext',pool:'ext',theft:3});stock(m,4,1,'gascan',{item:'gas',pool:'gas',theft:3});stock(m,9,5,'crate',{item:'tire',once:1,theft:3,txt:'予備のタイヤがある。'});
  ob(m,{t:'repair',x:9,y:1,s:'pump',solid:1,flag:'pumpFixed',sk:['機械修理'],txt:'消防団の可搬ポンプ。エンジンがかからない。',ok:'エンジンが唸りを上げた。',note:'消防団の可搬ポンプを直した'});ob(m,{t:'craft',x:2,y:5,s:'labdesk',solid:1,r:['igniter'],txt0:'作業台だ。'});stock(m,5,5,'locker',{item:'rifle',once:1,theft:12,perk:'farm',txt:'消防団長のロッカーに、猟友会の猟銃がしまわれている。'});stock(m,7,5,'crate',{item:'shells',pool:'shells',n:6,theft:4,txt:'猟銃の弾の箱がある。'});R.push(m);
  // 農協倉庫
  m=RM('coop','農協倉庫',14,9,T.CONC,'#1d1f20','#6a6e68');EX(m,7);stock(m,2,1,'crate',{item:'lime',pool:'lime',n:2,theft:4});stock(m,4,1,'shelfpaint',{item:'pest',pool:'pest',theft:4});stock(m,11,1,'gascan',{item:'gas',pool:'gas',theft:4});R.push(m);
  // 採石場
  m=MB.mk('quarry','採石場の坑道',16,12,T.CAVEW,{dark:1,fl:T.CAVEF,wallTop:'#16130f',wallFace:'#4e4842'});rect(m,6,3,3,9,T.CAVEF);rect(m,2,3,12,2,T.CAVEF);st(m,7,11,T.CAVEF);ob(m,{t:'warp',x:7,y:11,to:'world',tx:61,ty:10,dir:0});m.entry=[7,10];
  stock(m,2,3,'milred',{item:'dyn',pool:'dyn',n:2,theft:6,txt:'発破用のダイナマイトの箱が残っている。'});hide(m,'quarry_deep',13,3,'nook');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'inn',x:9,y:8,dir:3},wake:{map:'inn',x:3,y:3,dir:0},mobZone:[14,14,60,34],
 npcs:[
  {id:'yoko',name:'女将・陽子',role:'女将',slots:['host'],map:'inn',x:13,y:2,food:1,foodTxt:'星降りトマトの缶詰、どうぞ！',pal:pal('#f0d0b0','#3a2a22','#e8a0a0','#5a4a5a'),
   l:['ほしふり荘へようこそ！ なんでも言ってくださいね。','この村、ほんとにいいところでしょう？ だれも病気にならないし、だれも悲しまないの。','お客さん、まだお茶を飲んでくれないの？ ……飲めば、ぜんぶ楽になるのに。','今夜は星見の宴ですよ！ 村じゅうで、お祝いするの。'],cold:'……お客さん、村の人たちが心配してますよ。お茶を飲まないから。'},
  {id:'hinata',name:'村長代理・日向',role:'村長代理',slots:['elder'],map:'hall',x:9,y:3,pal:pal('#e8c8a8','#3a3a3a','#e8e8e0','#4a4a4a'),
   l:['村長代理の日向です。移住体験へようこそ！ 七日目には「星見の宴」がありますから、楽しみにしていてくださいね。','この村は、七年前に生まれ変わったんです。星のおかげで。','あなたも、きっとこの村が好きになりますよ。','星見の宴は今夜です。……あなたのための宴ですよ。'],cold:'……あなたは、この村の幸せが、気に入らないようですね。',
   topics:[{id:'why',label:'なぜ移住者を集めるのか聞く',when:(G,S)=>S.docs.includes('oldrec'),run:async(G,n)=>{await G.say(n.name,'……星野先生の古いカルテを、見たんですね。');await G.say(n.name,'あの夜、村の全員の心臓が、七分間止まりました。目を覚ましたとき、みんな、とても幸せだった。怖いものが、何もなくなっていた。');await G.say(n.name,'でもね、幸せな人は、だんだん軽くなるんです。そして、ある日、さらさらと崩れる。村は、毎年少しずつ減っている。だから、新しい人が要るんです。');await G.say(n.name,'星見の宴で、星の池の水を飲み干せば、あなたも家族になれる。……何も、怖くなくなりますよ。');G.note('hinata','日向の話：七年前、村の全員の心臓が七分止まった。村人は少しずつ軽くなり、崩れる。移住者は「新しい家族」として集められている')}}]},
  {id:'hoshino',name:'医師・星野',role:'医師',slots:['medic'],map:'clinic',x:5,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#3a3330','#e6e4dc','#555555',{inner:'#4a8a4a',coat:1}),
   l:['星野医院へようこそ！ ……といっても、この村では、だれも病気にならないんですけどね。','健康診断の結果も、全員「異常なし」です。……体重が、少しずつ減っている以外は。','父のロッカーですか？ 鍵は……父は「あの夜の数」とだけ。','今夜は宴ですね。'],cold:'……あなたも、早く楽になればいいのに。'},
  {id:'komatsu',name:'駐在・小松',role:'駐在',slots:['law'],map:'police',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['駐在の小松だ。……あんた、移住体験の人か。悪いことは言わねえ、宿の茶は飲むな。','おれは赴任して二年だが、ここの水は一滴も飲んでねえ。酒しか飲まねえことにしてる。','この村の連中、葬式で一度も泣かねえんだ。骨壺の中は、灰色の砂だけでな。','……今夜の宴には、行くなよ。'],cold:'……あんた、もう飲んじまったのか？',
   topics:[{id:'old',label:'七年前のことを聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'前任の記録だとな、隕石の夜、村じゅうから救急要請が来て……救急車が着いたときには、みんなけろっとしてたらしい。死者の数を数えてた先代の医者は、翌月に村を出ていった。');await G.say(n.name,'記念館の新聞に、その夜のことが少し載ってる。死んだはずの数がな。');G.note('komatsu','小松の話：隕石の夜の「死者の数」が記念館の新聞に載っている')}}]},
  {id:'minori',name:'店員・みのり',role:'直売所の店員',slots:['shop'],map:'shop',x:6,y:2,present:S=>S.min<1200,pal:pal('#f0d0b0','#5a3a24','#7ab06a','#4a4a3a'),
   l:['いらっしゃいませ！ 星降りトマト、いかがですか！','このトマト、全国のスーパーで売ってるんですよ！ みんなに、この村の幸せを届けたいの！','わたし、最近、体が軽いんです。スキップすると、ふわって。','今夜は宴ですね！'],cold:'……どうしてそんな怖い顔をするんですか？'},
  {id:'tadokoro',name:'工場長・田所',role:'加工場の工場長',slots:['worker'],map:'factory',x:5,y:5,pal:pal('#e0b893','#5a5a5a','#e8e8e8','#4a4a4a',{hat:'#e8e8e8'}),
   l:['工場長の田所です！ 星降りトマトの加工、見ていきますか！','調合室は、衛生上の理由で立ち入り禁止です。','出荷量は、去年の三倍になりました！ 全国の皆さんに、幸せを！','今日も、出荷ですよ！'],cold:'……工場の中を、勝手にうろつかないでください。'},
  {id:'hakase',name:'天文マニア・ハカセ',role:'観測小屋の主',slots:['odd'],map:'kansoku',x:6,y:3,hint:'hide',hintTxt:'……いいか、いざとなったら「{H}」だ。あそこには、星の光が届かない。',pal:pal('#e6c3a0','#8a8680','#5a5a3a','#3a3a2a',{hat:'#3a3a3a'}),
   l:['ハカセと呼んでくれ。七年前の夜、星が落ちるのを、この小屋から見たのはわしだけだ。','わしは星の池の水は飲まん。あれは、水ではない。','池の上の空が、ときどき、色を変える。名前のない色にな。','……今夜、空が開くぞ。'],cold:'……',
   topics:[{id:'night',label:'隕石が落ちた夜のことを聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'あの夜、空に穴が開いたんだ。そこから、星が落ちてきた。落ちたあとも、穴はしばらく閉じなかった。');await G.say(n.name,'観測の記録は、望遠鏡の記録時計に残してある。落ちた時刻に合わせれば、再生できる。……時刻は、記念館の説明板に書いてあったはずだ。');G.note('hakase','ハカセの話：観測記録は、望遠鏡の時計を隕石の落ちた時刻に合わせると出てくる')}},
    {id:'truck',label:'配送トラックのことを相談する',run:async(G,n)=>{await G.say(n.name,'加工場の冷凍トラックか。あれなら崩れた県道を避けて、林道を抜けられる。鍵は工場長、バッテリーはファーム、タイヤは消防の詰所だ。直すときは、わしも手を貸そう。');G.note('truck','配送トラック：鍵（加工場）・バッテリー（ファーム事務所）・タイヤ（消防団詰所）')}}]},
  {id:'kujo',name:'担当者・九条',role:'農業法人の担当者',slots:['guard'],map:'farm',x:4,y:3,present:S=>S.min<1200,pal:pal('#e0c0a0','#2a2a2a','#3a4a3a','#2a2a2a',{inner:'#e8e8e8',coat:1}),
   l:['星降ファームの九条です。東京の本社から来ています。この村の農産物は、我が社の主力商品でしてね。','出荷のペースを、もっと上げたいと思っています。','……この村の人たちは、本当に幸せそうだ。うらやましい。','今日の出荷が、全国に届く日です。'],cold:'……本社に報告しますよ。移住者が、出荷の邪魔をしていると。'},
  {id:'hikari',name:'分校の子・ひかり',role:'分校の子ども',slots:['none'],rumor:false,map:'school',x:9,y:3,present:S=>S.min<1080,pal:pal('#f4d8c0','#3a2a22','#f0c040','#3a5a8a'),
   l:['おねえさん、だあれ？ ……あ、いじゅうのひと？','ママはね、まえはもっとおもかったんだよ。だっこしてもらうと、いまはふわってするの。','ひかりもね、もうすぐ、かるくなるんだって。','きょうは、おほしさまのおまつりだよ！'],cold:'……'},
  {id:'aizawa',name:'移住体験者・相沢',role:'もう一人の移住体験者',slots:['none'],rumor:false,map:'inn',x:15,y:6,present:S=>S.day<6,pal:pal('#e0c0a0','#4a3a2a','#5a7aa0','#3a3a4a'),
   l:['やあ、あなたも当選したんですか？ 相沢です。いい村ですよね。','朝ごはん、おいしかったなあ。あのお茶を飲むと、仕事の悩みなんか、ぜんぶどうでもよくなるんですよ。','……最近、体が軽いんです。夜、天井に頭がつきそうになる。ははは。','……'],cold:'……'}
 ],
 docs:{
  letter:{t:'移住体験の当選通知',x:'このたびは、星降の里「移住体験七日間」にご当選、まことにおめでとうございます。\n\n宿泊・お食事はすべて村が負担いたします。七日目の夜には、村をあげての「星見の宴」で、あなた様を歓迎いたします。\n\nご推薦人：灰谷様'},
  pamph:{t:'村のパンフレット',x:'ようこそ、星降の里へ！\n\n・星の池の湧き水で炊いた、ふっくらご飯\n・全国で大人気の「星降りトマト」\n・病気知らずの、笑顔あふれる村\n\nあなたも、この村の「家族」になりませんか？'},
  panel:{t:'記念館の説明板',x:'星降の里の隕石\n\n落下日時：七年前の{FALLK}　{FALLTK}\n\n落下地点には直径三十メートルの池ができた。村ではこれを「星の池」と名づけ、立入を禁じている。展示ケースの欠片は、池の縁で採取されたもの。'},
  news:{t:'七年前の新聞記事',x:'「星降の里に隕石　村民多数が一時心肺停止」\n\n隕石の衝撃波により、村民{DEADK}名が一時心肺停止となった。しかし救急隊の到着時には全員が回復しており、医師は「集団的な一過性の症状」と説明している。\n\n記事の余白に、鉛筆で一言。「七分間。全員」'},
  oldrec:{t:'先代院長のカルテ',x:'隕石の夜。心肺停止の村民を、一人ずつ診た。全員、きっかり七分後に息を吹き返した。\n\n翌月から、村民の体重が、月に一キロずつ減りはじめた。食べる量は変わらないのに。\n\n最初に亡くなった老人の遺体は、通夜の晩に崩れて、灰色の砂になった。私は、この村を出る。'},
  hakaselog:{t:'ハカセの観測日誌',x:'七年前の夜。\n\nこと座の方角の空に、穴が開いた。穴の向こうに、色があった。名前のない色だ。そこから、星が落ちてきた。\n\n落ちたあとも、穴は閉じなかった。わしは今でも、池の上の空に、あの穴が開いているのを見る。七日目の夜、穴が、また大きく開く。'},
  program:{t:'星見の宴の式次第',x:'星見の宴　七日目の夜　星の池にて\n\n一、星の池の水を汲む\n二、移住者を「家族」に迎える\n三、星を見上げる'},
  shipping:{t:'出荷指示書',x:'星降りトマト・特製ソース　調合手順\n\n調合室の扉の記号は、出荷ラベルの順に――{MARKS}。\n\n※隠し味は、毎日必ず規定量を加えること。'},
  secret:{t:'調合室の記録',x:'「隠し味」：星の池の水。全製品に一パーセント混入。\n\n出荷先：全国二千三百店舗。\n\n本社（星降ファーム）の指示。「全国の皆さんに、この村の幸せを」'},
  contract:{t:'星降ファームの契約書',x:'農産物供給契約\n\n星降食品の全製品を、当社が独占的に買い取り、全国に流通させる。\n\n特記事項：製品には、必ず星の池の水を一定量加えること。\n\n仲介人：灰谷'},
  komatsu:{t:'駐在所の記録',x:'この二年で、村の人口は二百十二人から百八十八人に減った。死亡届は二十四件。いずれも「老衰」。\n\n遺体の引き取りに来た葬儀社の男が、真っ青な顔で言った。「骨が、ないんです」'},
  grave:{t:'新しい墓石',x:'新しい墓石。刻まれた名前の下に、小さな字。\n\n「さらさらと、星へ還る」'},
  shrinestone:{t:'星宮神社の石碑',x:'三百年前、この地に星落つ。村人、星を祀り、星の池の水を飲みて幸いを得る。されど人みな軽くなり、砂となりて絶ゆ。\n\n生き残りし者、星を鏡に磨きて祠に封ず。星の鏡は、星の穴を閉じる鍵なり。'},
  song:{t:'ほしふりのうたの楽譜',x:'分校の子どもたちが、毎朝歌う歌。\n\n「ほしふり　ほしふり　かるくなれ　かるくなったら　そらへいこ」\n\n最初の小節の旋律。――{MEL}'},
  drawing:{t:'子どもたちの絵',x:'教室の壁に、子どもたちの絵が貼ってある。どの絵にも、星の池と、空に浮かぶ人たちが描かれている。\n\n空に浮かぶ人たちは、みんな笑っている。足が、地面についていない。'},
  f1:{t:'星祭りの祭文（一）',x:'三百年前の星祭りの祭文。\n\n星の穴より来たるもの、名を知る者の祈りにて退く。星鏡と星の欠片をそろえ、池の中島の石祠にて祈るべし。'},
  f2:{t:'星祭りの祭文（二）',x:'星の欠片を池に還し、星鏡に空を映せ。眠れるものの名を三たび唱え、穴の閉じるを待て。'},
  f3:{t:'星祭りの祭文（三）',x:'祈る者、池の水を口にしてはならぬ。水を飲みし者の祈りは、星に届かず。祈りは一度きり。'},
  gray:{t:'灰色の頁（五）',x:'引き出しの奥に、灰色の封筒。中に、写真が一枚。\n\n七年前の夜、星が落ちる瞬間の村。空の穴を見上げる村人たちの中に、ひとりだけ、カメラのほうを向いて微笑んでいる男がいる。灰色の背広。\n\n裏に、万年筆で。「出荷は順調です。来年は、この国のすべての食卓が、少しずつ軽くなるでしょう。　灰谷」'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),t=timeAns(rnd,kj,'午後'),dead=180+rnd(60);return{fall:d.v,fallK:d.k,falltime:t.v,falltimeK:t.k,dead:String(dead),deadK:kj(dead),marks:shuf(HS_MARK.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{FALLK:z.fallK,FALLTK:z.falltimeK,DEADK:z.deadK,MARKS:z.marks.join('、'),MEL:z.mel.join('　')}},
 hides:{kansoku_floor:['観測小屋の床下','床下は、望遠鏡の機材でいっぱいだ。'],school_store:['分校の用具室','用具室の中から、子どもたちの歌声がする。ここはだめだ。'],factory_cold:['加工場の冷凍室','冷凍室の扉は、内側から開かないつくりだ。……閉じこめられたら、終わりだ。'],quarry_deep:['採石場の坑道の奥','坑道の奥は、崩れかけていて危険だ。'],farm_house:['ファーム事務所の用具ロッカー','ロッカーの中は、甘い匂いのする肥料袋でいっぱいだ。']},
 sites:{pass:'県道の崩落地点',well:'村の井戸',shrine:'星宮神社の前',mine:'採石場の坑口',field:'星降りトマトの畑',bridge:'谷の吊り橋',school:'分校の校庭',kura:'加工場の倉庫',water:'星の池の岸',altar:'星の池の中島の石祠'},
 vehicle:{name:'冷凍トラック',short:'林道',parts:['key2','battery','tire'],helper:'hakase',goal:'冷凍トラックで林道を抜ける',hint:'加工場の冷凍トラックを直せば、7日目に林道から村を出られる（鍵・バッテリー・タイヤ）。',txt:'加工場の冷凍トラックだ。鍵がなく、バッテリーは上がり、タイヤが一本パンクしている。',ok:'エンジンがかかった。荷台の冷凍庫が、低く唸りはじめる。……林道なら、抜けられる。',depart:'あなたは冷凍トラックに乗りこみ、林道へ向かってハンドルを切った。'},
 rescue:{name:'防災ヘリ',place:'分校の校庭',zone:[44,34,52,38],spot:[45,34],site:'school',perm:'komatsu',need:'radioFixed',hint:'駐在所の無線を直して駐在に頼むか、星降ファームの衛星電話で、5日目までに要請する。7日目の12時〜15時に分校の校庭へ。',okTxt:'「了解。七日目の正午、分校の校庭に防災ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['meteor','kagami'],txt:'星の池の中島。苔むした小さな石祠が、池の水面を見下ろしている。',lbl:'隕石の欠片を池に還し、星鏡に空を映して祈る',pray:'隕石の欠片を池に沈め、星鏡を空にかざした。鏡の中で、空の穴が、ゆっくりと渦を巻いた。',fragName:'星祭りの祭文',hint:'「眠れるものの名」を知ったうえで、星の池の中島の石祠で祈る。祈りは一度きり。池の水を飲んだ者の祈りは届かない。'},
 T:{oldbook:'神社の蔵から、こんな古い本が出てきたんですって。三百年前の星祭りの本だとか。読めます？',notice:'{I}がなくなったって、日向さんが……。ねえ、どうしてそんなことをするの？',deadline:'村の放送が、明るい声で告げた。「……防災ヘリの受付は、本日まで、でーす」',caught:'玄関で倒れてたのよ！ ……ほら、お茶を飲んで。飲めば、怖いのなんて、ぜんぶ消えるから。',glare:'宿の外で、村人たちがにこにこしながら、こちらを見ている。……誰も、瞬きをしない。'},
 async morning(G,d){const S=G.S;
  if(d>=2&&d<=6){await G.say(G.NPC.yoko.name,'朝ごはんですよ！ 星の池の湧き水で炊いたご飯と、星降りトマトのお味噌汁。お茶もどうぞ！');
   const c=await G.choose(['食べる（お茶も飲む）','食べない']);
   if(c===0){S.F.star=(S.F.star||0)+1;const v=2+G.rnd(2);G.gainSan(v);await G.say('',`……おいしい。胸の奥が、ふわりと軽くなった。不安が、すうっと消えていく。（SAN +${v}）`);
    if(S.F.star===3){await G.say('','階段を上るとき、体がふわりと浮いた気がした。……体重計に乗ると、三キロ減っていた。');G.note('star3','星の池の水を飲み続けている。体が、軽くなってきた')}
    if(S.F.star>=5){await G.say('','あなたは、笑っていた。何がおかしいのかわからないまま、ずっと笑っていた。');return G.ending('shiawase')}}
   else{G.hostile(3,'');await G.say(G.NPC.yoko.name,'……あら。そう。……もったいない。')}}
  if(d===6&&(S.talked.aizawa||0)>0){await G.say('','相沢の部屋の戸が、開いていた。布団の上に、灰色の砂が、人の形に積もっていた。');await G.scare('color',900);await G.sanLoss(3,'人の形の砂');G.note('aizawa','相沢が、灰色の砂になった')}},
 use:{
  async tank(G){const S=G.S;if(S.F.tankBurned){await G.say('','焼け焦げたタンクだ。甘い匂いは、もうしない。');return}
   await G.say('','巨大なステンレスのタンク。中で、淡く光る水が揺れている。ラベルには「隠し味」。');
   if(!S.F.labOpen){await G.say('','（調合室の扉が閉まっていて、近づけない）');return}
   const O=[];if((S.items.gas||0)>=2&&S.items.igniter)O.push(['ガソリンをまいて、タンクごと焼く（ガソリン2・発火装置）',async()=>{G.take('gas',2);G.take('igniter');S.F.tankBurned=1;G.hostile(30,'村人の目が厳しくなった');await G.say('','火柱が上がった。タンクが裂け、光る水が炎の中で蒸発していく。工場じゅうに、警報が鳴り響いた。');G.note('tank','加工場の「隠し味」のタンクを焼いた。出荷は止まる')}]);
   if(!O.length){await G.say('','（ガソリンと発火装置があれば、焼き払えるかもしれない）');return}await G.menuChoice(O)}
 },
 endings:[
  {id:'shiawase',t:'幸せな村',k:'変異',x:'あなたは、星降の里に住むことにした。\n\n毎朝、星の池の水で炊いたご飯を食べる。何も怖くない。何も悲しくない。体は、日に日に軽くなっていく。\n\n七日目の夜、星見の宴で、村人たちはあなたを「家族」と呼んだ。空に開いた穴を、みんなで見上げた。とても、きれいだった。\n\n一年後、あなたはさらさらと崩れて、灰色の砂になった。骨壺の中には、何も残らなかった。'},
  {id:'teishi',t:'出荷停止',k:'生還',base:['escape','heli','hide'],cond:S=>!!S.F.tankBurned,x:'あなたは、星降の里を生きて出た。\n\n翌月、星降食品の全製品が、突然店頭から消えた。「加工場の火災のため」と報じられた。星降ファームは、まもなく倒産した。\n\n全国で、ほんの一時、体が軽くなる奇病が流行り、そして、ぴたりと止んだ。原因は誰にもわからなかった。あなただけが、知っている。'}
 ],
 endTx:{
  escape:'冷凍トラックは、林道を抜けて、峠の向こうへ出た。\n\nバックミラーの中で、星降の里の上の空に、穴が開いていた。名前のない色の光が、村に降りそそいでいる。村人たちは、それを見上げて、笑っていた。\n\n町のスーパーで、星降りトマトの缶詰を見かけた。あなたは、目をそらした。',
  heli:'ヘリが分校の校庭を離れた。眼下の星の池が、空の穴と同じ色に光っている。\n\n村人たちが、池のまわりに輪になって、空を見上げていた。何人かの足が、地面から離れて、ゆっくりと浮かび上がっていくのが見えた。',
  hide:'長い夜だった。外で、村人たちの笑い声が、一晩じゅう続いた。\n\n八日目の朝。外に出ると、村は静かだった。家々の戸口に、灰色の砂が、人の形に積もっていた。',
  slay:'それは、光の粒になって崩れ、空の穴へ吸いこまれていった。穴が、ゆっくりと閉じていく。\n\n夜明けの村で、村人たちが、ぽかんと空を見上げていた。やがて、ひとりの老人が、声を上げて泣き出した。七年ぶりに、この村で人が泣いた。',
  seal:'星鏡の中で、空の穴が渦を巻き、細くなり、そして閉じた。\n\n池の水が、ただの水の色に戻っていく。村のあちこちで、すすり泣く声が聞こえはじめた。恐れと悲しみが、村に帰ってきたのだ。\n\n峠が開いた日、日向が駅まで見送りに来た。「……ありがとう、と言うべきなんでしょうね」と、日向は泣きながら笑った。',
  doom:'七日目の夜、空の穴が大きく開いた。星見の宴の村人たちは、みんな笑いながら、空へ浮かび上がっていった。\n\n翌朝、星降の里には、誰もいなかった。家々の中に、灰色の砂が積もっていた。星降りトマトは、いまも全国のスーパーで売られている。'
 }
});

/* ================================================================
   中級5　天輪会の里（てんりんかいのさと）― 新興宗教の共同体
   ================================================================ */
const TR_SIG=['日','月','星','火','水','輪'];
const TR_GUARD={skin:'#e0bc98',hair:'#1a1a1a',top:'#e8e4da',leg:'#d8d4ca'};
K.addSC({id:'tenrin',tier:2,no:5,name:'天輪会の里',kana:'てんりんかいのさと',sub:'幼なじみを連れ戻す七日間',
 blurb:'新興宗教に入った幼なじみの遥が、連絡を絶った。体験入会を装って山奥の共同体に入ったあなたは、七日目の「輪祭り」の花嫁が、遥だと知る。',
 place:'里',folk:'信徒',homeName:'宿坊',host:'megumi',
 intro:['幼なじみの遥から、最後の手紙が届いたのは、半年前だった。「いいところを見つけたの。もう、ひとりじゃないよ」','遥が入ったのは「天輪会」。山奥の廃村を買い取って、百人あまりの信徒が共同生活をしている新しい宗教だった。電話はつながらず、手紙は戻ってきた。','あなたは「体験入会・七日間」に申しこんだ。受付の書類には、紹介者の欄があった。そこにはもう、「灰谷」と書きこまれていた。','里に着いた夜、谷の林道が崩れた。\n\n――復旧まで、七日。\n\n翌朝、宿坊の窓から、山の上に石の輪が見えた。'],
 greet:[['megumi','おはようございます。世話係の慈（いつく）と申します。体験入会、ようこそ。林道が崩れてしまって……七日間は、ここでゆっくりお過ごしください。'],['haruka','……なんで、来たの。'],['megumi','遥さんのお友だちでしたね。……遥さん、きょうはお祈りの日ですから、またあとで。']],
 items:{charm:{n:'天輪の護符',d:'鐘楼に隠されていた古い護符。眷属に捕まったとき、一度だけ退けてくれる。'},rinsho:{n:'輪の書',d:'天城が灰谷から買った古書の原本。天輪の祈りが記されている。'},suzu:{n:'天輪の古鈴',d:'旧天輪村の社に伝わる、青銅の鈴。'},key3:{n:'マイクロバスの鍵',d:'天輪会のマイクロバスの鍵。'},akey:{n:'館の鍵',d:'天城から預かった、教祖の館の鍵。'}},
 stock:{gas:6,lime:6,pest:4,ext:4,flood:3,dyn:12,shells:20,can:5},
 build(){
  const w=MB.world('world','天輪の里',72,54,T.MTN,'autumn');w.rockGround=1;w.conifer=1;
  MB.ell(w,36,28,32,24,T.GRASS,.06);MB.ell(w,36,5,7,4,T.GRASS,.04);
  MB.path(w,[[0,38],[71,40]],T.WATER,2);for(let y=34;y<=44;y++)if(gt(w,36,y)===T.WATER)st(w,36,y,T.BRIDGE);
  rect(w,44,31,14,5,T.FIELD);w.crop='#c8a83a';MB.ell(w,62,25,4,3,T.SEA,.03);
  rect(w,59,3,9,7,T.CLIFF);st(w,63,9,T.MOUTH);
  rect(w,30,16,11,3,T.PLAZA);
  const P=T.PATH;MB.path(w,[[36,53],[36,5]],P);MB.path(w,[[12,20],[60,20]],P);MB.path(w,[[12,29],[60,29]],P);MB.path(w,[[14,46],[58,46]],P);MB.path(w,[[58,20],[58,10],[63,10]],P);MB.path(w,[[20,20],[20,10],[22,10]],P);MB.path(w,[[12,20],[10,20],[10,15]],P);
  for(let y=49;y<=53;y++)for(let x=33;x<=40;x++)if(y>49||x!==36)st(w,x,y,T.ROCK);st(w,36,51,T.ROCK);st(w,36,52,T.ROCK);st(w,36,53,T.ROCK);
  const B=o=>MB.bld(w,o);
  B({id:'honden',x:30,y:12,w:11,h:4,door:35,wall:'#e8e0cc',roof:'#7a2b22',to:'honden',name:'本殿（旧天輪分校）',mark:'temple'});
  B({id:'shoro',x:44,y:12,w:3,h:3,door:45,wall:'#8a6a4a',roof:'#3a2a22',to:'shoro',name:'鐘楼'});
  B({id:'yakata',x:54,y:13,w:8,h:4,door:58,wall:'#f0ece0',roof:'#2a2a2e',to:'yakata',name:'天城の館',lock:{flag:'yakataOpen',key:'akey',txt:'天城の館。玄関には鍵がかかっている。「教祖さまの許しなく立ち入るべからず」',theft:15}});
  B({id:'iori',x:8,y:12,w:4,h:3,door:10,wall:'#8a7a5a',roof:'#4a3a2a',to:'iori',name:'慈の庵'});
  B({id:'yashiro',x:20,y:6,w:4,h:3,door:22,wall:'#6a3a2a',roof:'#2a2420',to:'yashiro',name:'旧天輪村の社',mark:'shrine'});
  B({id:'inn',x:12,y:22,w:8,h:3,door:16,wall:'#d8ccb0',roof:'#4a4a3a',to:'inn',name:'宿坊',mark:'inn'});
  B({id:'shokudo',x:24,y:22,w:7,h:3,door:27,wall:'#e0d4b8',roof:'#6a5a3a',to:'shokudo',name:'食堂'});
  B({id:'office',x:40,y:22,w:6,h:3,door:43,wall:'#e8e8e0',roof:'#4a5a6a',to:'office',name:'天輪会 事務所',flat:1});
  B({id:'clinic',x:48,y:22,w:5,h:3,door:50,wall:'#e8e4d8',roof:'#3f8a90',to:'clinic',name:'医務室',mark:'clinic'});
  B({id:'kobo',x:14,y:31,w:8,h:3,door:17,wall:'#8a7a62',roof:'#3a3632',to:'kobo',name:'工房',mark:'ware'});
  B({id:'shop',x:26,y:31,w:6,h:3,door:28,wall:'#e0d8c0',roof:'#3a6a8a',to:'shop',name:'売店',mark:'store'});
  B({id:'police',x:14,y:42,w:4,h:3,door:15,wall:'#9a948a',roof:'#2e3c5e',to:'police',name:'旧天輪駐在所',mark:'police',broken:1});
  B({id:'haioku',x:24,y:42,w:5,h:3,door:26,wall:'#7a6e5e',roof:'#3a3430',to:'haioku',name:'廃屋',broken:1});
  B({id:'haioku2',x:41,y:42,w:5,h:3,door:43,wall:'#7a6e5e',roof:'#3a3430',name:'廃屋',broken:1,txt:'崩れかけた廃屋。戸は、内側から板で打ちつけられている。'});
  B({id:'hemmi',x:50,y:42,w:4,h:3,door:51,wall:'#6a5a48',roof:'#2a2a26',to:'hemmi',name:'辺見の小屋'});
  MB.link(w,ROADS,P);
  ob(w,{t:'warp',x:63,y:9,to:'ana',tx:7,ty:10,dir:3});
  ob(w,{t:'vehicle',x:40,y:27,s:'truck',solid:1,col:'#e8e4d8'});ob(w,{t:'vehicle',x:41,y:27,solid:1});
  ob(w,{t:'galtar',x:36,y:3,s:'altar',solid:1});site(w,'altar',37,4);
  for(const[x,y]of[[33,2],[39,2],[32,4],[40,4],[33,6],[39,6],[36,1]])deco(w,x,y,'stones','天輪の立石。人の背丈ほどの石が、輪の形に並んでいる。表面に、渦のような模様。');
  deco(w,35,34,'gate','天輪会の門。「俗世の穢れを持ちこむべからず」と札が下がっている。');deco(w,37,34,'gate','門柱に、白い紙垂が下がっている。');
  site(w,'well',33,45,{s:'well',solid:1});site(w,'field',50,33);site(w,'bridge',36,41);site(w,'pass',36,48);site(w,'mine',63,10);site(w,'water',57,25);site(w,'school',39,17);site(w,'shrine',23,10);
  doc(w,'ishibumi',22,11,'sign');deco(w,34,16,'bell','本殿前の大太鼓。');
  for(const[x,y]of[[20,48],[22,48],[24,48]])deco(w,x,y,'grave','旧天輪村の墓。どの墓にも、女の名前ばかりが刻まれている。');doc(w,'grave',26,48,'grave');
  MB.area(w,28,0,44,9,'天輪');MB.area(w,56,1,70,12,'旧砕石場');MB.area(w,30,47,42,54,'林道の崩落');MB.area(w,0,36,72,41,'沢');MB.area(w,8,41,64,52,'旧天輪村');MB.area(w,44,30,58,36,'里の田んぼ');MB.area(w,6,9,66,36,'天輪会の里');
  MB.decorate(w,{trees:(x,y)=>x<8||x>64||y<4?.5:y>47?.15:.05,rocks:.02,keep:[[28,0,44,9],[44,30,58,36],[29,15,41,19]],seed:23});
  const R=[];let m;
  // 宿坊
  m=RM('inn','宿坊',18,11,T.WOOD,'#2a2420','#b8a88a');rect(m,1,1,6,4,T.TATAMI);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,9);
  ob(m,{t:'futon',x:3,y:2,s:'futon',solid:1});doc(m,'letter',5,1,'table');doc(m,'kaiho',10,1,'board');doc(m,'rules',14,1,'board');
  for(const x of[11,13,15])deco(m,x,6,'futon','きちんと畳まれた布団。信徒は全員、夜九時に眠り、朝四時に起きる。');R.push(m);
  // 食堂
  m=RM('shokudo','食堂',16,9,T.WOOD,'#2a2420','#c8b898');EX(m,8);for(const x of[6,7,8,9])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  stock(m,1,1,'shelfcan',{item:'can',pool:'can',own:'megumi',giveTxt:'どうぞ。畑で採れたものばかりですよ。'});stock(m,14,1,'gascan',{item:'ext',pool:'ext',theft:3,txt:'壁に消火器が並んでいる。'});
  for(const[x,y]of[[3,6],[7,6],[11,6]])deco(m,x,y,'table','長机。全員、同じ献立を、同じ時刻に、黙って食べる。');R.push(m);
  // 本殿
  m=RM('honden','本殿',20,12,T.WOOD,'#1e1a18','#d8ccb0');rect(m,2,1,16,3,T.TATAMI);EX(m,10);
  deco(m,10,1,'shrinealtar','祭壇。中央に、輪の形をした鏡が祀られている。');doc(m,'tenjo',6,6,'monument',{solid:1});doc(m,'meibo',2,1,'board');doc(m,'fu',17,1,'board');
  doc(m,'f1',18,10,'chest',{check:'図書館',ctxt:'書庫の古い長持だ。旧分校のころからあるらしい。中を調べてみる。'});
  ob(m,{t:'repair',x:1,y:10,s:'gen',solid:1,flag:'genFixed',sk:['電気修理','機械修理'],txt:'本殿の非常用発電機。止まっている。',ok:'発電機が、低い唸りを上げて回りはじめた。',note:'本殿の発電機を直した'});
  hide(m,'honden_attic',15,10,'hatch');for(const[x,y]of[[4,8],[7,8],[13,8],[16,8]])deco(m,x,y,'mat','座布団。勤行のとき、信徒が座る。');R.push(m);
  // 鐘楼
  m=RM('shoro','鐘楼',10,7,T.WOOD,'#231c16','#6a5440');EX(m,5);
  pzl(m,5,2,'bell',{key:'mel',mode:'notes',n:5,done:'bellDone',title:'鐘を打つ（5音）',txt:'鐘楼の中に、大小七つの小鐘が吊られている。勤行の始まりに、決まった順に打つらしい。',lbl:'打ってみる',ok:'最後の鐘の余韻が消えると、梁の上から、古い護符がひらりと落ちてきた。',reward:{items:{charm:1}},note:'鐘楼の小鐘を打ち、天輪の護符を手に入れた'});
  hide(m,'shoro_top',8,1,'hatch');R.push(m);
  // 天城の館
  m=RM('yakata','天城の館',20,12,T.CARPET,'#1a1a20','#e8e4dc');m.carpet='#5a2a2a';EX(m,10);rect(m,12,1,1,7,T.WALL);rect(m,13,7,6,1,T.WALL);st(m,12,4,T.CARPET);
  pzl(m,16,1,'safe',{key:'seitan',mode:'digits',n:4,done:'safeOpen',title:'金庫の暗証番号（4桁）',txt:'書斎の金庫。四桁の暗証番号。扉に金文字で「聖なる日」。',ok:'重い扉が開いた。中に、和綴じの古書と、札束と、震える字の日記。',reward:{items:{rinsho:1},docs:['rinbook','amagidiary']},note:'天城の金庫を開け、輪の書を手に入れた'});
  doc(m,'gray',18,3,'drawer',{check:'鍵開け',ctxt:'書斎の机の引き出し。鍵がかかっている。こじ開けてみる。'});
  ob(m,{t:'rescue',x:14,y:1,s:'phone',solid:1,perm:null,txt2:'書斎の衛星電話だ。教祖だけが、外と話せる。',useSk:['電子工学','図書館','説得']});
  deco(m,3,2,'sofa','白い革張りのソファ。');deco(m,6,1,'tv','大型テレビ。録画の一覧は、ニュースと競馬ばかりだ。');deco(m,9,1,'books','本棚。自己啓発書と、セールスの指南書が並んでいる。');
  m.patrols=[[[2,9],[17,9]],[[2,5],[10,5]]];R.push(m);
  // 慈の庵
  m=RM('iori','慈の庵',12,8,T.TATAMI,'#231c16','#7a6a52');EX(m,6);
  pzl(m,2,1,'shrinebox',{key:'wa',mode:'symbols',n:4,opts:TR_SIG,done:'boxOpen',title:'漆の文箱の印',txt:'漆塗りの文箱。蓋に、六つの印を選んで押す仕掛けがある。蓋の裏に「天の輪の順に」。',ok:'カタリ、と蓋が開いた。中に、古い帳面と、巻物が一本。',reward:{docs:['brides','f2']},note:'慈の庵の文箱を開けた'});
  deco(m,6,1,'shrinealtar','小さな仏壇。位牌が、ずらりと並んでいる。すべて、女の名前だ。');deco(m,9,1,'mask','壁に、古い面がかけてある。目の穴が、輪の形をしている。');hide(m,'iori_cellar',10,5,'hatch');R.push(m);
  // 旧天輪村の社
  m=RM('yashiro','旧天輪村の社',14,9,T.WOOD,'#1a1614','#5a3a2a',{dark:1});rect(m,1,4,12,1,T.WALL);EX(m,7);
  ob(m,{t:'door',x:7,y:4,s:'door',solid:1,flag:'okuOpen',col:'#5a3a2a',pz:{key:'matsuri',mode:'time',title:'奥の院のからくり錠',txt:'奥の院の扉。古いからくり時計の錠がついている。「祭りの刻に、扉はひらく」',ok:'時計の針が止まると、奥でからくりが外れる音がした。扉が、ゆっくりと開く。',ng:'ガチン、と鈍い音。',note:'旧天輪村の社の奥の院を開けた'}});
  ob(m,{t:'relic',item:'suzu',x:4,y:1,s:'shrinebox',solid:1,txt:'奥の院の祭壇に、青銅の鈴が祀られている。',takeLbl:'鈴をいただく',takeTxt:'鈴を手に取った。……鳴らしていないのに、鈴の中で、何かが小さく鳴った。',note:'旧天輪村の社で、天輪の古鈴を手に入れた'});
  doc(m,'f3',9,1,'chest');deco(m,2,6,'shrinealtar','荒れた拝殿。床に、白い紙垂が散らばっている。');R.push(m);
  // 事務所
  m=RM('office','天輪会 事務所',16,9,T.CARPET,'#1a1e22','#c8ccd0');m.carpet='#3a3a4a';EX(m,8);
  pzl(m,14,1,'locker',{key:'members',mode:'digits',n:3,done:'lockerOpen',title:'会計室のロッカー（3桁）',txt:'会計室の鍵付きロッカー。三桁のダイヤル錠。扉に、事務長の字で「信徒の数を忘れぬこと」。',ok:'カチリ。中に、分厚い帳簿が何冊も入っていた。',reward:{docs:['ledger']},note:'事務所の会計ロッカーを開け、帳簿を見つけた'});
  stock(m,2,1,'locker',{item:'key3',once:1,own:'saeki',theft:8,txt:'壁の鍵掛けに、マイクロバスの鍵がかかっている。',giveTxt:'バスの鍵？ ……まあ、林道が開くまで、どうせ動かせませんしね。'});
  doc(m,'oath',6,1,'desk');deco(m,10,1,'pc','パソコン。画面に「寄付金管理」の表が開いたままだ。');R.push(m);
  // 医務室
  m=RM('clinic','医務室',14,8,T.TILE,'#2b3134','#c8d0d0');EX(m,7);deco(m,3,2,'desk','診察机。');doc(m,'karte',5,1,'board');for(const x of[9,11])deco(m,x,1,'bed','白いシーツのベッド。');R.push(m);
  // 工房
  m=RM('kobo','工房',16,9,T.CONC,'#1d1f20','#7a6a5a');EX(m,8);
  stock(m,2,1,'gascan',{item:'gas',pool:'gas',theft:3,txt:'農機用のガソリン缶が並んでいる。'});stock(m,4,1,'crate',{item:'battery',once:1,theft:4,txt:'耕運機のバッテリーがある。'});stock(m,6,1,'crate',{item:'flood',pool:'flood',own:'otsuki',giveTxt:'投光器か。夜の作業用だ、持っていけ。'});
  ob(m,{t:'craft',x:10,y:1,s:'labdesk',solid:1,r:['igniter'],txt0:'作業台だ。'});
  ob(m,{t:'repair',x:13,y:1,s:'pump',solid:1,flag:'pumpFixed',sk:['機械修理'],txt:'古い可搬消防ポンプ。エンジンがかからない。',ok:'ポンプのエンジンが、咳きこみながら回りはじめた。',note:'工房の消防ポンプを直した'});
  site(m,'kura',2,6);hide(m,'kobo_pit',13,6,'hatch');R.push(m);
  // 売店
  m=RM('shop','売店',14,8,T.WOOD,'#2a241e','#c8b890');EX(m,7);for(const x of[5,6,7,8])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  stock(m,1,1,'crate',{item:'lime',pool:'lime',n:2,own:'saeki',giveTxt:'消石灰ですか？ 畑で使うものですから、どうぞ。'});stock(m,3,1,'shelfpaint',{item:'pest',pool:'pest',own:'saeki',giveTxt:'殺虫剤ですね。どうぞどうぞ。'});stock(m,12,1,'shelf',{item:'light',once:1,own:'saeki'});
  deco(m,10,1,'shelf','「輪の水」と書かれたペットボトルが、一本三千円で売られている。');R.push(m);
  // 旧天輪駐在所
  m=RM('police','旧天輪駐在所',12,8,T.TILE,'#22262e','#7e8693');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'駐在所に残された古い無線機。宮下巡査が持ちこんだ予備の部品で、直せるかもしれない。',ok:'雑音の向こうから、本署の声が返ってきた。……直った。宮下巡査に頼めば、防災ヘリを呼べる。',note:'旧駐在所の無線を直した。宮下巡査に頼めば防災ヘリを呼べる（5日目まで）'});
  doc(m,'nisshi',9,1,'desk');doc(m,'sosaku',4,1,'board');R.push(m);
  // 廃屋
  m=RM('haioku','廃屋',12,8,T.TATAMI,'#1e1a16','#5a4e42',{dark:1});EX(m,6);stock(m,9,1,'crate',{item:'tire',once:1,theft:0,txt:'土間に、軽トラの予備タイヤが転がっている。'});hide(m,'haioku_oshi',2,1,'locker');deco(m,5,1,'shrinealtar','埃をかぶった神棚。輪の形の鏡が、割れている。');R.push(m);
  // 辺見の小屋
  m=RM('hemmi','辺見の小屋',12,8,T.WOOD,'#231c16','#6a5a48');EX(m,6);
  stock(m,1,1,'locker',{item:'rifle',once:1,own:'hemmi',perm:'gunOK',perk:'farm',giveTxt:'……持っていけ。弾は、自分で込めろ。'});stock(m,3,1,'crate',{item:'shells',pool:'shells',n:10,own:'hemmi',perm:'gunOK'});
  doc(m,'kana',9,1,'board');deco(m,6,5,'table','卓の上に、双眼鏡と、山頂の天輪を写した写真が何十枚も。');R.push(m);
  // 旧砕石場の坑
  m=MB.mk('ana','旧砕石場の坑',16,12,T.CAVEW,{dark:1,fl:T.CAVEF,wallTop:'#16130f',wallFace:'#4e4842'});rect(m,6,3,3,9,T.CAVEF);rect(m,2,3,12,2,T.CAVEF);st(m,7,11,T.CAVEF);ob(m,{t:'warp',x:7,y:11,to:'world',tx:63,ty:10,dir:0});m.entry=[7,10];
  stock(m,2,3,'milred',{item:'dyn',pool:'dyn',n:2,theft:6,txt:'砕石用のダイナマイトの木箱が残っている。'});hide(m,'quarry_deep',13,3,'nook');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'inn',x:9,y:8,dir:3},wake:{map:'inn',x:3,y:3,dir:0},mobZone:[10,10,62,34],
 npcs:[
  {id:'haruka',name:'遥',role:'幼なじみ',slots:['none'],rumor:false,warm:1,coldOK:1,map:'shokudo',x:5,y:6,at:S=>S.day===7?['iori',4,5,3]:S.day>=4?['honden',14,6,3]:['shokudo',5,6,3],pal:pal('#f4d8c0','#2a1e18','#e8e4da','#d8d4ca'),
   l:['……','……','……','……'],
   ld:['……なんで来たの。わたし、帰らないよ。','ここの人たちは、わたしに「ありがとう」って言ってくれるの。お母さんが死んでから、だれも言ってくれなかったのに。','覚えてる？ 小学校の修学旅行で、おそろいのお守り買ったよね。……まだ、持ってるんだ。','わたし、花嫁に選ばれたの。……輪の向こうに嫁ぐんだって。すごく名誉なことなんだよ。','慈さんがね、花嫁は、輪の向こうで、みんなの幸せを祈りつづけるんだって。……わたしにも、できることがあったんだ。','……ねえ。花嫁って、そのあと、どうなるのかな。','（白無垢の遥は、黙ってあなたを見つめている）'],
   topics:[
    {id:'show',label:'見つけた証拠を、遥に見せる',when:(G,S)=>!S.F.haruOK&&['ledger','brides','amagiConf'].filter(k=>k==='amagiConf'?S.F.amagiConf:S.docs.includes(k)).length>=2,once:false,run:async(G,n)=>{const S=G.S,ev=['ledger','brides','amagiConf'].filter(k=>k==='amagiConf'?S.F.amagiConf:S.docs.includes(k));
     if(S.docs.includes('ledger'))await G.say('','あなたは、帳簿を遥に見せた。寄付金は、天城の口座と、競馬と、灰谷という男への支払いに消えていた。');
     if(S.F.amagiConf)await G.say('','あなたは、天城の告白を話した。教祖は詐欺師で、自分の祈りが本物になってしまったことに、誰より怯えている。');
     if(S.docs.includes('brides'))await G.say('','あなたは、慈の庵の帳面を見せた。三百年のあいだ、七年ごとに、花嫁はひとりも帰ってこなかった。七年前の花嫁・加奈も。');
     const r=await G.check('説得',ev.length>=3?30:0);
     if(r.ok){S.F.haruOK=1;await G.say(n.name,'……うそ。');await G.say(n.name,'…………ほんとは、ね。こわかったの。輪の向こうなんて、行きたくなかった。でも、ここにいたら、行かなきゃいけないと思ってた。');await G.say(n.name,'……連れて帰って。七日目、わたし、ちゃんと待ってるから。');G.note('haruOK','遥が、里を出ることを決めた。七日目に迎えに行く')}
     else{await G.say(n.name,'……やめて。そんなの、作り話だよ。慈さんは、そんな人じゃない。');G.hostile(3,'')}}},
    {id:'run',label:'「一緒に逃げよう」と手を差し出す',when:(G,S)=>S.F.haruOK&&S.day===7&&G.S.follow!=='haruka',once:false,run:async(G,n)=>{G.S.follow='haruka';G.S.F.haruWith=1;await G.say(n.name,'……うん。');await G.say('','遥が、白無垢の袖をたくし上げて、あなたの手を握った。小さいころと同じ、冷たい手だった。');G.note('haruWith','遥がついてくる。一緒に、ここを出る')}},
    {id:'past',label:'昔の話をする',when:(G,S)=>S.day>=2&&S.day<=6,run:async(G,n)=>{await G.say(n.name,'……覚えてるよ。川で溺れかけたわたしを、引っぱり上げてくれたよね。');await G.say(n.name,'あのとき、「遥は、いなくなっちゃだめだ」って泣いてた。……変なの。泣いてたの、そっちなのに。');G.gainSan(2)}}]},
  {id:'megumi',name:'世話係・慈',role:'宿坊の世話係',slots:['host'],map:'shokudo',x:8,y:2,food:1,foodTxt:'畑のお芋の煮っころがし、持っていってくださいな。',pal:pal('#f0d4b8','#3a2a22','#8a7a9a','#4a4a5a'),
   l:['お困りのことがあったら、なんでも言ってくださいね。','天城先生はお忙しいから、里のことはわたしが見ているんです。','遥さんは、とてもいい子です。輪にも、よく好かれている。','今夜は、輪祭りですね。'],cold:'……あなたは、輪を怖がっているのね。かわいそうに。',
   topics:[
    {id:'truth',label:'花嫁の帳面のことを問いただす',when:(G,S)=>S.docs.includes('brides'),run:async(G,n)=>{await G.say(n.name,'……見たのですね。');await G.say(n.name,'わたしの家は、三百年、天輪の巫（かんなぎ）でした。七年ごとに花嫁を送らなければ、輪の向こうのものが、谷ごと持っていってしまう。祖母も、母も、そう言っていました。');await G.say(n.name,'村がなくなって、輪は三十年眠っていました。それを、天城さんが起こしてしまった。あの本を、百人の前で読み上げて。……だから、わたしが戻ってきたんです。正しいやり方で、鎮めるために。');G.note('megumi','慈は旧天輪村の巫の家の最後のひとり。七年ごとに花嫁を送らないと、輪の向こうのものが谷ごと持っていくと信じている')}},
    {id:'f3',label:'奥の院の巻物を見せる',when:(G,S)=>S.docs.includes('f3')&&S.F['tp_megumi_truth']&&!S.F.noBride,run:async(G,n)=>{const S=G.S;await G.say('','あなたは、奥の院で見つけた巻物を、慈に見せた。初代の巫の書いたものだ。');await G.say(n.name,'……「花嫁を送るは、輪をひらくことなり」……');await G.say('','慈の手から、巻物が落ちた。');await G.say(n.name,'では……わたしの祖母は。母は。三百年の花嫁たちは。……加奈ちゃんは。');await G.say(n.name,'…………輪祭りは、とりやめます。遥さんは、もう花嫁ではありません。');await G.say(n.name,'あれの名前を、教えます。わたしの家が、三百年、口にしなかった名前です。鈴と書と、その名があれば、輪は閉じる。……どうか。');S.F.noBride=1;S.known=true;G.note('noBride','慈が輪祭りをとりやめた。眠れるものの名を教えてくれた：'+G.B.n)}}]},
  {id:'amagi',name:'教祖・天城',role:'天輪会の教祖',slots:['elder'],map:'honden',x:10,y:3,present:S=>S.min<1140,pal:pal('#e0c0a0','#3a3a3a','#f0ece0','#e8e4da',{inner:'#c8a040',coat:1}),
   l:['ようこそ、天輪会へ！ 天の輪は、あなたを歓迎していますよ！','心配はいりません。輪を信じる者に、不幸は訪れません！','……あなた、夜、空の上から声がするのを、聞いたことはありますか？ ……いや、なんでもない。','輪祭りです。……輪祭り、なんですよ。'],cold:'……あなたに話すことは、何もありません。',
   topics:[{id:'confront',label:'帳簿のことで天城を問いつめる',when:(G,S)=>S.docs.includes('ledger')&&!S.F.amagiConf,run:async(G,n)=>{const r=await G.check(G.best(['説得','心理学','言いくるめ']));
     if(r.ok){const S=G.S;S.F.amagiConf=1;S.F.guardOff=1;await G.say(n.name,'…………。');await G.say(n.name,'そうですよ。わたしは浄水器のセールスマンでした。宗教なんて、売り物のひとつだった。あの灰色の男から、古い本を三百万で買って、それらしく読み上げた。それだけだったんだ。');await G.say(n.name,'なのに、返事が来たんだ。空の上から。毎晩、毎晩。……慈さんが来てから、祈りは本物になった。もう、わたしには止められない。');await G.say(n.name,'館の鍵です。金庫に、あの本がある。……燃やすなり、なんなり、好きにしてくれ。守り手たちには、館から離れるよう言っておく。');G.give('akey');await G.say('','館の鍵を手に入れた。');G.note('amagi','天城は詐欺師だった。灰谷から買った「輪の書」が本物になり、怯えている。館の鍵を預かった')}
     else{await G.say(n.name,'な、何を言っているんです！ 剛田さん、この人を部屋へ！');G.hostile(15,'信徒の目が厳しくなった')}}}]},
  {id:'gouda',name:'守り手・剛田',role:'守り手の長',slots:['guard'],map:'world',x:57,y:19,present:S=>S.min<1140&&!S.F.guardOff,pal:TR_GUARD,
   l:['守り手の剛田だ。館のまわりをうろつくな。','教祖さまの館に近づく者は、だれであろうと止める。','……夜の天輪には近づくな。あそこで何を見ても、おれたちは助けない。','今夜は輪祭りだ。邪魔をするなよ。'],cold:'……次は、ないぞ。'},
  {id:'saeki',name:'事務長・佐伯',role:'売店と事務の係',slots:['shop'],map:'shop',x:6,y:2,present:S=>S.min<1140,pal:pal('#e6c3a0','#4a3a2a','#6a7a8a','#3a3a44'),
   l:['いらっしゃいませ。売店と事務を兼ねております、佐伯です。','「輪の水」、いかがです？ 一本三千円。ご利益がありますよ。……ええ、ただの湧き水ですけどね。','帳簿？ わたしはつけているだけです。お金がどこへ行くかは、先生がお決めになる。','輪祭りの日は、売店はお休みです。'],cold:'……何もお売りできません。'},
  {id:'nagao',name:'看護師・長尾',role:'医務室の看護師',slots:['medic'],map:'clinic',x:5,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#3a3330','#e6e4dc','#555555',{inner:'#e8a0a0',coat:1}),
   l:['医務室の長尾です。具合が悪いときは、いつでも。','花嫁に選ばれた人は、七日間、水しか口にしない「潔斎」をするの。……遥さん、もう三日、何も食べていないわ。','夜中に、信徒が何人も、同じ寝言を言うの。知らない言葉。みんな、同じ言葉。','……今夜は、ここにいるわ。'],cold:'……ごめんなさい。いまは、話せないの。'},
  {id:'miyashita',name:'巡査・宮下',role:'駐在',slots:['law'],map:'police',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['巡査の宮下です。捜索願の件で来たら、林道が崩れて、このざまです。','七年前に、ここで若い女性がいなくなってるんです。名前は辺見加奈。教団は「自分の意思で出ていった」と言っている。','……夜、山の上の石の輪が光るのを、見ました。報告書には、書けませんけどね。','今夜、何か起きるなら、自分も行きます。'],cold:'……あまり、教団を刺激しないでください。',
   topics:[{id:'kana',label:'加奈の捜索願のことを聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'辺見加奈、当時二十歳。七年前の輪祭りの夜を最後に、姿が見えない。父親の辺見さんは、それからずっと、里の下の廃村に住みついて、山の上を見張っています。');await G.say(n.name,'……今度の輪祭りの「花嫁」が、あなたのお友だちだと聞きました。七年前の花嫁も、加奈さんだったそうです。');G.note('kana','七年前の輪祭りの夜、花嫁だった辺見加奈が消えた')}}]},
  {id:'otsuki',name:'工房長・大槻',role:'工房の職人',slots:['worker'],map:'kobo',x:8,y:4,pal:pal('#e0b893','#6a6a6a','#5a5048','#3a3a34',{hat:'#3a3a3a'}),
   l:['工房の大槻だ。元は大工でな。ここの建物は、ほとんどおれが直した。','教団のことは、よくわからん。ただ、ここには仕事がある。それで十分だった。','……最近、夜中に、本殿の床下から、何かを擦る音がする。','輪祭りか。……おれは、工房にいる。'],cold:'……悪いが、仕事中だ。',
   topics:[{id:'bus',label:'マイクロバスのことを相談する',run:async(G,n)=>{await G.say(n.name,'あのバスか。林道は崩れたが、峠の旧道なら、まだ抜けられるかもしれん。鍵は事務所、バッテリーはおれの工房、タイヤは下の廃屋に軽トラのがある。');await G.say(n.name,'……あの娘を連れて出るつもりなら、直すときは手を貸すぞ。');G.note('bus','マイクロバス：鍵（事務所）・バッテリー（工房）・タイヤ（廃屋）')}}]},
  {id:'hemmi',name:'辺見',role:'廃村の男',slots:['odd'],map:'hemmi',x:6,y:3,hint:'hide',hintTxt:'……いざとなったら、「{H}」に逃げこめ。あそこには、輪の声が届かない。',pal:pal('#d8b08a','#7a7670','#4a4a3a','#2a2a26'),
   l:['……教団の人間じゃないな。','おれは、七年前に娘をあそこへやった。止められなかった。','夜になると、山の上の輪が光る。七年前の夜も、そうだった。','……今夜だ。'],cold:'……帰れ。',
   topics:[
    {id:'kana',label:'娘さんのことを聞く',run:async(G,n)=>{await G.say(n.name,'加奈は、母親を亡くしてから、ふさぎこんでいた。天輪会の人たちは、加奈に居場所をくれた。おれは、仕事ばかりで、何もしてやれなかった。');await G.say(n.name,'七年前の輪祭りの夜、白無垢の加奈が、輪の真ん中で、空へ消えた。袖だけが、落ちてきた。……あんたの友だちを、同じ目にあわせるな。');G.note('hemmi','辺見の娘・加奈は、七年前の輪祭りで「空へ消えた」')}},
    {id:'gun',label:'猟銃を貸してほしいと頼む（説得）',when:(G,S)=>!S.F.gunOK&&!S.items.rifle,run:async(G,n)=>{const r=await G.check('説得',G.S.day>=5?20:0);if(r.ok){G.S.F.gunOK=1;await G.say(n.name,'……あの輪の向こうのものを撃つなら、使え。弾もだ。')}else await G.say(n.name,'銃は貸せん。')}}]}
 ],
 docs:{
  letter:{t:'遥の最後の手紙',x:'元気？ わたしは元気です。\n\nいいところを見つけたの。山の中の、みんなで暮らす里。朝は四時に起きて、畑を耕して、お祈りをする。みんな、わたしに「ありがとう」って言ってくれる。\n\nもう、ひとりじゃないよ。\n\nだから、心配しないでね。　遥'},
  kaiho:{t:'天輪会 会報',x:'天輪会報　第百二十号\n\n・今年も教祖・天城先生の聖誕祭（{SEITANK}）を盛大にお祝いしました。\n・七年に一度の「輪祭り」が近づいています。花嫁に選ばれる方は、輪に愛された方です。\n・「輪の水」の頒布価格を改定しました。'},
  rules:{t:'里のきまり',x:'一、朝四時に起き、夜九時に眠ること\n一、俗世の家族と連絡をとらぬこと\n一、私財はすべて天輪に捧げること\n一、夜の天輪に近づかぬこと\n一、輪の声を聞いた者は、世話係に申し出ること'},
  meibo:{t:'信徒名簿',x:'天輪会　信徒名簿\n\n信徒数　{MEMK}名（本年度）\n\n名簿の最後の頁に、赤い字で「花嫁　遥」とある。その上の行、七年前の欄に「花嫁　加奈」。'},
  tenjo:{t:'本殿の天井画',x:'旧分校の講堂の天井に、輪の絵が描かれている。輪の上に、四つの印が並んでいる。右回りに――{WA}。\n\n輪の真ん中に、白い着物の女が、両手を広げて浮かんでいる。'},
  fu:{t:'勤行の譜',x:'勤行の始まりに、鐘楼の小鐘を打つ順。\n\n――{MEL}\n\n「この音を聞いて、輪は目を覚ます」'},
  ledger:{t:'会計帳簿',x:'天輪会　会計帳簿\n\n信徒からの献金・私財　年間二億四千万円\n\n支出：教祖個人口座へ　一億八千万円／競走馬購入費　四千万円／古書代金（灰谷古書店）　三百万円……\n\n「輪の水」原価：一本二円（沢の水）'},
  oath:{t:'入会誓約書の束',x:'誓約書。「私は、私財のすべてを天輪に捧げ、俗世の家族との縁を断ちます」\n\n束の中に、遥の署名がある。日付は、遥の母親の四十九日の翌日だった。'},
  karte:{t:'医務室の記録',x:'花嫁候補・遥　潔斎四日目。体重減少。意識清明。\n\n本人の言。「夜、輪の向こうから、名前を呼ばれる。やさしい声。行ってもいいかなって、思う」\n\n※七年前の花嫁候補・加奈も、同じことを言っていた。'},
  rinbook:{t:'輪の書',x:'和綴じの古書。表紙に「天輪」とだけある。\n\n「天に輪あり。輪の向こうに、眠れるものあり。七つの印を唱えて、輪をひらけ。花嫁を送れば、輪はひらききる」\n\n最後の頁に、鉛筆の書きこみ。「声に出して読むこと。人が多いほどよい」――灰谷の字だ。'},
  amagidiary:{t:'天城の日記',x:'三月。本を百人の前で読み上げた。信者たちは泣いて喜んだ。チョロいもんだ。\n\n四月。夜、空の上から、返事が来た。わたしの読んだ言葉を、そっくりそのまま、何倍も大きな声で。\n\n五月。慈という女が来た。「正しく鎮めます」と言う。任せた。わたしには、もう何もわからない。\n\n七年後。花嫁は、遥という娘になった。わたしは、何も知らないことにする。'},
  brides:{t:'天輪の巫の帳面',x:'代々の天輪の巫が書き継いだ、花嫁の帳面。\n\n七年ごとに、ひとりずつ。江戸のころから、四十三人の名前が並んでいる。「帰らず」「帰らず」「帰らず」……\n\n最後の二行は、慈の字だった。\n「七年前　加奈　帰らず」\n「本年　遥」'},
  nisshi:{t:'旧駐在所の日誌',x:'昭和の駐在の日誌。\n\n「本日、天輪村の輪祭り。毎回、{MATK}に社の鐘が鳴り、花嫁が山へ上がる。村の者は、誰も止めない。止めれば、谷が呑まれると言う」\n\n「花嫁がまた帰らなかった。本署に報告したが、取り合ってもらえない」'},
  sosaku:{t:'捜索願の写し',x:'捜索願\n\n辺見加奈（当時二十歳）\n\n七年前、宗教団体「天輪会」の施設にて所在不明。最後の目撃は、輪祭りの夜。白い着物姿。\n\n届出人：父・辺見'},
  kana:{t:'加奈の写真',x:'壁に、若い女の写真が貼ってある。白無垢姿で、少し困ったように笑っている。\n\n裏に、父親の字。「加奈。必ず、見つける」'},
  ishibumi:{t:'社の石碑',x:'旧天輪村の社の前の石碑。\n\n「天輪の巫、輪を鎮む。花嫁を送るは古き誤りなり。鈴と書と、眠れるものの名をもって、輪を閉ずべし」\n\n――後の世の誰かが、この行を鑿で削ろうとした跡がある。'},
  grave:{t:'旧天輪村の墓',x:'墓石に、女の名前ばかりが刻まれている。没年は、どれも七年おき。骨壺はない。\n\n墓の裏に、「花嫁之墓」。'},
  f1:{t:'天輪祭文（一）',x:'旧分校の書庫にあった、古い祭文の写し。\n\n天の輪の向こうに、眠れるものあり。輪を閉じるには、天輪の古鈴と、輪の書と、眠れるものの名を要す。山頂の立石の輪にて祈るべし。'},
  f2:{t:'天輪祭文（二）',x:'鈴を七たび振り、書の最後の頁を逆さに唱えよ。ひらく言葉を、閉じる言葉に。眠れるものの名を三たび呼び、輪の閉じるを待て。'},
  f3:{t:'天輪祭文（三）・初代の巫の書',x:'初代の巫、これを記す。\n\n花嫁を送るは、輪をひらくことなり。輪を閉じるには、鈴と書と名のみにて足る。\n\n後の世の巫よ、花嫁を送るなかれ。たとえ、それが楽であろうとも。\n\n祈りは一度きり。'},
  gray:{t:'灰色の頁（六）',x:'引き出しの奥に、灰色の領収書が一枚。\n\n「古書『輪の書』一冊　代金　金三百万円也　灰谷古書店」\n\n但し書きの欄に、万年筆で。\n「ご購入、ありがとうございます。百人の前で読み上げれば、売り上げは十倍になりますよ。――輪の向こうの方も、大変お喜びです」'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),t=timeAns(rnd,kj,'午前'),mem=100+rnd(80);return{seitan:d.v,seitanK:d.k,matsuri:t.v,matsuriK:t.k,members:String(mem),memK:kj(mem),wa:shuf(TR_SIG.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{SEITANK:z.seitanK,MATK:z.matsuriK,MEMK:z.memK,WA:z.wa.join('、'),MEL:z.mel.join('　')}},
 hides:{haioku_oshi:['廃屋の押し入れ','押し入れの中に、誰かの白い着物が押しこめられている。……ここはだめだ。'],kobo_pit:['工房の床下','床下には、材木がぎっしり詰めこまれている。'],shoro_top:['鐘楼の梁の上','梁の上は、風が吹き抜けて、身を隠せない。'],iori_cellar:['慈の庵の床下','床下から、女たちの囁き声がする。ここはだめだ。'],honden_attic:['本殿の天井裏','天井裏の板が、ぎしぎしと鳴る。見つかってしまう。'],quarry_deep:['旧砕石場の坑の奥','坑の奥は崩れかけていて、危険だ。']},
 sites:{pass:'林道の崩落地点',well:'廃村の共同井戸',shrine:'旧天輪村の社の前',mine:'旧砕石場の坑口',field:'里の田んぼ',bridge:'沢の橋',school:'本殿前の校庭',kura:'工房の資材置き場',water:'溜め池の岸',altar:'山頂の天輪'},
 vehicle:{name:'マイクロバス',short:'旧道',parts:['key3','battery','tire'],helper:'otsuki',goal:'マイクロバスで峠の旧道を抜ける',hint:'天輪会のマイクロバスを直せば、7日目に峠の旧道から里を出られる（鍵・バッテリー・タイヤ）。',txt:'事務所の前に停まった、天輪会のマイクロバスだ。鍵がなく、バッテリーは上がり、タイヤが一本パンクしている。',ok:'エンジンがかかった。……峠の旧道なら、抜けられる。',depart:'あなたはマイクロバスに乗りこみ、峠の旧道へハンドルを切った。'},
 rescue:{name:'防災ヘリ',place:'本殿前の校庭',zone:[30,16,40,18],spot:[31,16],site:'school',perm:'miyashita',need:'radioFixed',hint:'旧駐在所の無線を直して宮下巡査に頼むか、天城の館の衛星電話で、5日目までに要請する。7日目の12時〜15時に本殿前の校庭へ。',okTxt:'「了解。七日目の正午、天輪会の校庭に防災ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['suzu','rinsho'],txt:'山頂の天輪。七つの立石が輪になって並び、その真ん中に、平たい石の祭壇がある。',lbl:'天輪の古鈴を七たび振り、輪の書を逆さに唱える',pray:'鈴を七たび振った。輪の書の最後の頁を、逆さに唱える。立石の輪の上の空が、ゆっくりと渦を巻きはじめた。',fragName:'天輪祭文',hint:'「眠れるものの名」を知ったうえで、山頂の天輪で祈る。慈なら、その名を知っているかもしれない。祈りは一度きり。'},
 T:{oldbook:'旧分校の書庫を片づけていたら、こんな古い本が出てきたんです。天輪村のころのものらしくて。読めますか？',notice:'{I}がなくなったと、天城先生がたいへんお怒りで……。あなたではありませんよね？',deadline:'本殿のスピーカーが鳴った。「……本署より。防災ヘリの要請は、本日までとのことです……」',caught:'宿坊の前で倒れていたんですよ。……輪の声を、聞いてしまったのですね。',glare:'宿坊の外で、白い作務衣の信徒たちが、黙ってこちらを見ている。'},
 async morning(G,d){const S=G.S,M=G.NPC.megumi.name;
  if(d>=2&&d<=6){await G.say(M,'おはようございます。朝の勤行が始まりますよ。一緒に、手を合わせませんか？');
   const c=await G.choose(['勤行に出る','部屋に残る']);
   if(c===0){S.F.faith=(S.F.faith||0)+1;G.hostile(-8);G.gainSan(2);await G.say('','本殿に、百人あまりの信徒が並んで座る。天城の声に合わせて、皆が同じ言葉を唱える。……声を合わせていると、不思議と、胸の奥が静かになった。（SAN +2）');
    if(S.F.faith===2)await G.say('','唱えた言葉が、頭の中でいつまでも響いている。意味のわからない言葉なのに、なぜか、懐かしい。');
    if(S.F.faith>=3&&!S.F.initAsk){S.F.initAsk=1;await G.say(M,'……あなたは、とても筋がいい。輪のほうも、あなたを気に入ったみたい。');await G.say(M,'入信の儀を、受けてみませんか？ 天輪の水を一杯、飲むだけです。そうすれば、もう何も怖くなくなる。遥さんとも、ずっと一緒にいられますよ。');
     const c2=await G.choose(['入信の儀を受ける','断る']);if(c2===0)return G.ending('shinja');await G.say(M,'……そうですか。気が変わったら、いつでも。')}}
   else G.hostile(4,'信徒たちの目が冷たくなった')}
  if(d===4){await G.say('','本殿のほうから、太鼓の音が響いた。');await G.say(G.NPC.amagi.name,'皆さん、お知らせです。七日目の「輪祭り」の花嫁は――遥さんに決まりました！');await G.say('','拍手が起こる。人垣の向こうで、白い着物の遥が、静かに頭を下げていた。');G.note('bride','遥が、七日目の「輪祭り」の花嫁に選ばれた')}
  if(d===6){if(S.F.haruOK)await G.say(G.NPC.haruka.name,'……明日、だね。わたし、ちゃんと待ってるから。');
   else{await G.say('','枕元に、小さなお守りが置いてあった。小学校の修学旅行で、遥とおそろいで買ったものだ。');await G.say('','裏に、遥の字。「来てくれて、うれしかった。でも、もう大丈夫だから。ごめんね」');G.note('omamori','遥が、おそろいのお守りを返しにきた')}}},
 async after(G,d){if(d===7){const S=G.S;if(S.F.noBride)await G.say('','七日目の朝。本殿の前の「輪祭り」の幟が、すべて下ろされていた。信徒たちが、ざわざわと顔を見合わせている。');else await G.say('','七日目の朝。山頂の天輪に、白い幟が立った。……今夜、輪祭りが行われる。')}},
 async night(G,d){if(d===3){await G.say('','夜更け。本殿から、夜の祈りの声が聞こえる。天城の声だ。');await G.say('','……その声に、空の上から、もうひとつの声が答えた。天城の言葉を、そっくりそのまま、何倍も大きな声で。');await G.sanLoss(1,'空の上の声')}
  if(d===5){await G.say('','窓の外が明るい。見上げると、山頂の天輪の上に、輪の形の光が浮かんでいた。');G.note('ring5','五日目の夜、天輪の上の空に、光の輪が浮かんだ')}},
 timer(G,d,min){const S=G.S;
  if(d===7&&min>=1080&&!S.F.haruMoved&&S.follow!=='haruka'&&!S.F.noBride){S.F.haruMoved=1;G.move('haruka','world',38,5,3)}
  if(d===7&&min>=1080&&!S.F.cere&&!S.F.noBride&&S.follow!=='haruka'&&S.map==='world'){const P=G.P;if(P.y<=9&&P.x>=29&&P.x<=43)return async()=>{S.F.cere=1;const H=G.NPC.haruka.name,M=G.NPC.megumi.name;
   await G.say('','天輪の立石のあいだに、松明が焚かれていた。白い作務衣の信徒たちが輪になって座り、低い声で唱えている。');
   await G.say('','輪の真ん中に、白無垢の遥が立っていた。その隣で、慈が古い面をつけている。天城は輪の外で、青い顔をして震えていた。');
   await G.say(M,'……来てしまったのですね。');
   const go=async()=>{S.follow='haruka';S.F.haruWith=1;await G.say(H,'……うん。行こう。');await G.say('','あなたは遥の手を引いて、輪の外へ駆け出した。背後で、唱和が乱れ、悲鳴に変わった。');G.hostile(30,'信徒たちが追ってくる');G.spawnChaser('mob');G.spawnChaser('mob')};
   const O=[];
   if(S.F.haruOK)O.push(['遥の手を取って、逃げる',go]);
   else O.push(['遥の名前を叫ぶ（説得）',async()=>{const r=await G.check('説得',-20);if(r.ok)await go();else{await G.say(H,'……ごめんね。わたしが行かないと、みんなが困るの。');await G.say('','遥は、あなたのほうを見ずに、輪の真ん中へ戻っていった。')}}]);
   O.push(['「花嫁なら、わたしがなる」と申し出る',async()=>G.ending('hanayome')]);
   O.push(['何もできずに、見ている',async()=>{S.F.haruGone=1;G.move('haruka',null);await G.say('','慈が鈴を振った。空に、輪がひらいた。\n\n次の瞬間、輪の真ん中には、誰もいなかった。白無垢の袖だけが、ゆっくりと舞い落ちてきた。');await G.sanLoss(5,'花嫁が消えた')}]);
   await G.menuChoice(O)}}
  return null},
 guard:{name:'守り手',stop:'そこで何をしている！ ここは教祖さまの館だぞ！',caught:'守り手たちに両腕をつかまれ、本殿の地下へ連れていかれた。\n\n暗い板の間で、慈が待っていた。「輪の声を、乱してはいけません」\n\n翌朝から、あなたは白い作務衣を着せられ、朝四時に起き、皆と同じ言葉を唱えるようになった。七日目の夜、輪の真ん中で、白無垢の遥の隣に、もうひとり、白無垢の花嫁が立っていた。'},guardPal:TR_GUARD,
 guardOK:S=>!!S.F.guardOff,
 endings:[
  {id:'futari',t:'ふたりで',k:'真エンド',base:['escape','heli','hide','seal','slay'],cond:S=>!!S.F.haruWith,x:'夜が明けた。あなたと遥は、峠の向こうの町の、小さなバス停のベンチに座っていた。\n\n遥は白無垢のまま、あなたのコートを羽織って、ずっと黙っていた。始発のバスが来たとき、遥はようやく口をひらいた。\n\n「……おなか、すいた」\n\n二人で、駅前の食堂に入った。遥は、潔斎で七日ぶりの味噌汁を、泣きながら飲んだ。\n\n修学旅行のお守りは、いまも二つ、遥の部屋の窓辺に並んでいる。'},
  {id:'hanayome',t:'花嫁',k:'犠牲',x:'「花嫁なら、わたしがなる」\n\n信徒たちがざわめいた。慈が、面の奥であなたを見つめ、やがて、静かにうなずいた。\n\n遥が泣き叫ぶのが聞こえた。誰かが、遥を輪の外へ連れ出していく。あなたは白無垢の袖に腕を通した。思ったより、軽かった。\n\n鈴が鳴った。空に、輪がひらいた。輪の向こうから、とてもやさしい声が、あなたの名前を呼んだ。\n\n――一年後。遥は、里を出て、町で働いている。毎年、輪祭りの夜になると、窓を開けて、山のほうの空を見上げる。そこに、輪が見えるような気がするのだという。'},
  {id:'shinja',t:'新しい信者',k:'変異',x:'天輪の水は、ほんのりと甘かった。\n\n飲み干したとたん、胸の奥の重たいものが、すうっと消えた。遥のことも、林道のことも、どうでもよくなった。\n\nあなたは白い作務衣を着て、朝四時に起き、皆と同じ言葉を唱えるようになった。輪の声は、毎晩、とてもやさしかった。\n\n七日目の夜、輪祭りで、遥が空へのぼっていくのを、あなたは皆と一緒に、手を合わせて見送った。とても、幸せな気持ちだった。\n\n半年後。あなたの家族のもとに、一通の手紙が届いた。「いいところを見つけたの。もう、ひとりじゃないよ」'}
 ],
 endTx:{
  escape:'マイクロバスは、峠の旧道を、軋みながら下っていった。\n\nバックミラーの中で、山頂の天輪の上の空に、光の輪がひらいていくのが見えた。輪の真ん中に、小さな白い点が浮かんでいた。\n\nあなたは、アクセルを踏みこんだ。振り返らなかった。振り返れなかった。',
  heli:'ヘリが校庭を離れた。眼下の山頂で、立石の輪が、松明の光に照らされている。\n\n輪の上の空が、ゆっくりとひらいていく。ローターの音にかき消されて、唱和の声は、もう聞こえなかった。',
  hide:'長い夜だった。山の上から、唱和の声が、一晩じゅう降ってきた。やがて、その声が、ひとつ、またひとつと途切れていった。\n\n八日目の朝。外に出ると、里は静まり返っていた。本殿にも、宿坊にも、白い作務衣だけが、人の形に脱ぎ捨てられていた。',
  slay:'それは、空の輪の中へ、引きずりこまれるように崩れていった。輪が、音を立てて閉じた。\n\n夜明け。立石の輪のまわりで、信徒たちが、ぼんやりと座りこんでいた。天城は、子どものように泣いていた。慈は、面を外して、ずっと空を見上げていた。',
  seal:'鈴の七つ目の音が消えると、空の輪が、ゆっくりと閉じていった。\n\n慈が、面を外した。「……三百年、待っていた気がします」\n\n林道が開いた日、宮下巡査が、天城を連れて山を下りた。慈は里に残り、四十三人の花嫁の名前を、ひとつずつ石に刻んでいるという。',
  doom:'七日目の夜、天輪の上の空が、ひらききった。\n\n輪の向こうから降りてきたものに、里は呑まれた。翌朝、捜索隊が見つけたのは、百あまりの白い作務衣と、山頂の立石の輪の真ん中に落ちていた、白無垢の袖だけだった。'
 }
});

})(window.K7);
