/* 深淵ノ七日間 ― 上級：都市（5つ） */
window.K7=window.K7||{};
(function(K){
const MB=K.MB,T=K.T,{rect,ob,deco,st,gt}=MB;
const {RM,EX,link,site,hide,doc,stock,pzl,pal,melody,timeAns,md}=K.VH;
const CROADS=[T.ROAD,T.WALKW,T.CONC,T.PLAZA,T.BRIDGE,T.PATH,T.DOCK];
const FW=['#c8c4bc','#b8b4aa','#d8d2c4','#a8aaa8','#c0b8a8','#9a9c9e','#d0ccc0'],FR=['#5a5e62','#4a4e52','#6a6a66','#3e4448','#5a5650','#4e5458'];
/* 街の土台：コンクリートの地面に、道路（2マス幅）と歩道を引く */
function city(name,pal,rx,ry){const w=MB.world('world',name,72,54,T.CONC,pal||'city');
 for(const y of ry)rect(w,0,y,72,2,T.ROAD);for(const x of rx)rect(w,x,0,2,54,T.ROAD);return w}
function walks(w){const W=w.w,H=w.h,s=w.t.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(s[y*W+x]!==T.CONC)continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<W&&yy<H&&s[yy*W+xx]===T.ROAD){w.t[y*W+x]=T.WALKW;break}}}}
/* 入れないビルを詰める */
function filler(w,x0,y0,x1,y1,seed){let y=y0,i=0;
 while(y1-y+1>=3){const h=Math.min(y1-y+1,3+((seed+i)%2));let x=x0;
  while(x1-x+1>=3){let bw=4+((seed*7+x*3+y)%4);if(x1-x+1-bw<3)bw=x1-x+1;MB.bld(w,{id:'f'+x+'_'+y,x,y,w:bw,h,door:-99,nolink:1,wall:FW[(x+y+seed)%FW.length],roof:FR[(x*3+y+seed)%FR.length],flat:1,fh:Math.min(2,h-1),lit:1,txt:'閉ざされたビルだ。窓の奥は、暗い。'});x+=bw}
  y+=h+1;i++}}
const bar=(w,x,y,t)=>deco(w,x,y,'gate',t||'封鎖線のバリケード。鉄柵の向こうに、防護服の隊員が立っている。');
const lift=(m,x,y,to,tx,ty)=>ob(m,{t:'warp',x,y,to,tx,ty,dir:3,s:'elevator'});
K.CH={city,walks,filler,bar,lift,CROADS};

/* ================================================================
   上級1　新浜ニュータウン（しんはま）― 湾岸の埋立地
   ================================================================ */
const SH_MON=['錨','波','櫓','星','桜','菱'];
K.addSC({id:'shinhama',tier:3,no:1,name:'新浜ニュータウン',kana:'しんはま',sub:'存在しない感染症の七日間',
 blurb:'湾岸の埋立地に越してきて三日目、街は「新浜熱」の感染拡大で封鎖された。けれど、病院には一人の患者もいない。',
 place:'新浜',folk:'住人',homeName:'シーサイドタワー新浜',host:'toda',
 intro:['東京湾の埋立地に造られた、人口三万人のニュータウン。海の見えるタワーマンションの、格安の一室。不動産屋の灰谷という男は、「今だけの特別価格です」と笑った。','引っ越して三日目の朝、防災無線が鳴った。「新浜地区において、新型の感染症『新浜熱』の発生が確認されました。地区全域を、本日より七日間、封鎖します」','橋は閉ざされ、道路には鉄柵が並んだ。防護服の隊員たちが、街の出口を固めている。','テレビは、感染者の数を毎日伝えた。けれど、病院の前に救急車は一台も来なかった。\n\n――封鎖の解除まで、七日。'],
 greet:[['toda','おはようございます。管理人の戸田です。……大変なことになりましたねえ。外出は控えるように、だそうですよ。'],['toda','でもねえ、変なんですよ。この街で熱を出した人なんて、わたし、一人も知らないんです。']],
 items:{charm:{n:'海堡の護符',d:'公民館のオルガンに隠されていた、古い護符。眷属に捕まったとき、一度だけ退けてくれる。'},kaname:{n:'海堡の要石',d:'明治の海堡に据えられていた要石。表面に、古い封じの紋。'},gofu:{n:'海堡神社の御符',d:'海堡から遷された神社の御神体。'},prop:{n:'スクリュー',d:'作業船の予備のスクリュー。'},fuel2:{n:'軽油の携行缶',d:'作業船の燃料。'}},
 stock:{gas:6,c4:14,plaster:6,spray:6,n2:4,flood:4,shells:16,can:6,ext:4},
 build(){
  const w=city('新浜ニュータウン','city',[10,30,48],[8,24,40]);
  rect(w,62,0,10,54,T.SEA);rect(w,60,0,2,54,T.DOCK);
  rect(w,14,28,14,10,T.GRASS);MB.ell(w,24,34,3,2,T.WATER,0);
  walks(w);
  const B=o=>MB.bld(w,o);
  B({id:'honbu',x:14,y:1,w:10,h:4,door:18,wall:'#d8d0b8',roof:'#6a5a4a',to:'honbu',name:'対策室 現地本部（旧新浜小学校）',mark:'school',fh:2});
  B({id:'fudosan',x:34,y:2,w:4,h:3,door:35,wall:'#c8ccd0',roof:'#3a4048',to:'fudosan',name:'灰谷不動産',flat:1,sign:'#8a8a8a'});
  B({id:'tower',x:54,y:2,w:3,h:3,door:55,wall:'#e6e2d6',roof:'#a8342a',tower:1,name:'防災無線塔',txt:'防災無線塔。てっぺんのスピーカーが、海のほうを向いている。'});
  B({id:'koban',x:2,y:12,w:4,h:3,door:3,wall:'#b9b3a2',roof:'#2e3c5e',to:'koban',name:'新浜交番',mark:'police'});
  B({id:'mansion',x:14,y:11,w:8,h:6,door:17,wall:'#d8dce0',roof:'#4a5058',to:'mansion',name:'シーサイドタワー新浜',mark:'apt',flat:1,fh:4,lit:1});
  B({id:'konbini',x:23,y:13,w:5,h:3,door:25,wall:'#f0f0ec',roof:'#3a7a4a',to:'konbini',name:'コンビニ',mark:'store',flat:1,awn:'#2a8a5a'});
  B({id:'kominkan',x:14,y:19,w:6,h:3,door:16,wall:'#d8ccb0',roof:'#6a4a3a',to:'kominkan',name:'新浜公民館',mark:'hall'});
  B({id:'hospital',x:34,y:11,w:10,h:6,door:38,wall:'#ecebe6',roof:'#4a8a90',to:'hospital',name:'新浜総合病院',mark:'hospital',flat:1,fh:4,lit:1});
  B({id:'homec',x:34,y:19,w:7,h:3,door:37,wall:'#e0d8c0',roof:'#c86a2a',to:'homec',name:'ホームセンター',mark:'ware',flat:1});
  B({id:'port',x:54,y:18,w:5,h:3,door:56,wall:'#8a8a80',roof:'#3a4a5a',to:'port',name:'港湾作業員詰所',flat:1});
  B({id:'hall',x:34,y:28,w:8,h:4,door:37,wall:'#d8d4cc',roof:'#5a3a3a',to:'hall',name:'新浜市民ホール',mark:'theater',flat:1,fh:2});
  B({id:'jinja',x:43,y:28,w:4,h:3,door:44,wall:'#7a2b22',roof:'#33261f',to:'jinja',name:'海堡神社',mark:'shrine'});
  B({id:'koji',x:34,y:34,w:6,h:3,door:36,wall:'#8a8478',roof:'#4a4640',to:'koji',name:'埋立工事事務所（閉鎖）',flat:1,broken:1});
  B({id:'kinenkan',x:52,y:28,w:6,h:3,door:54,wall:'#d8d0c0',roof:'#2a4a6a',to:'kinenkan',name:'海堡記念館'});
  B({id:'station',x:20,y:44,w:6,h:3,door:22,wall:'#c8ccd0',roof:'#5a6a7a',to:'subway',name:'地下鉄 新浜駅',mark:'station',flat:1});
  filler(w,0,0,8,6,1);filler(w,25,0,28,6,2);filler(w,39,0,46,6,3);filler(w,0,16,8,22,5);filler(w,0,32,8,38,6);
  filler(w,13,43,19,53,7);filler(w,27,43,28,53,8);filler(w,33,43,46,49,9);filler(w,0,43,8,53,10);filler(w,41,34,46,38,11);
  MB.link(w,CROADS,T.WALKW);
  for(const[x,y]of[[0,8],[0,9],[0,24],[0,25],[0,40],[0,41],[10,0],[11,0],[30,0],[31,0],[48,0],[49,0],[10,53],[11,53],[48,53],[49,53]])bar(w,x,y);
  bar(w,30,53,'新浜大橋の検問所。防護服の隊員が、道をふさいでいる。');bar(w,31,53,'検問所の鉄柵。「この先、立入禁止」');
  ob(w,{t:'warp',x:5,y:29,to:'sewer',tx:2,ty:2,dir:0,s:'manhole'});
  for(const[x,y]of[[53,13],[55,13],[57,13]])stock(w,x,y,'pump',{item:'gas',pool:'gas',theft:3,txt:'ガソリンスタンドの給油機。停電していても、手回しで少しなら汲み出せそうだ。'});
  ob(w,{t:'vehicle',x:61,y:44,s:'boat',solid:1});
  ob(w,{t:'galtar',x:57,y:50,s:'monument',solid:1});site(w,'altar',56,51);doc(w,'hi',58,32,'monument');
  site(w,'tower',53,6);site(w,'cross',29,42);site(w,'park',20,31);site(w,'bay',60,34);
  for(const[x,y]of[[15,29],[26,29],[15,37],[18,36],[26,37],[22,29]])deco(w,x,y,'bench','公園のベンチ。');for(const[x,y]of[[17,32],[25,31],[16,35],[27,34]])st(w,x,y,T.TREE);
  deco(w,33,26,'vending','自動販売機。明かりだけが、ついている。');deco(w,12,26,'bin','ごみ箱。「新浜熱　感染予防のお願い」のチラシが詰めこまれている。');
  MB.area(w,13,27,28,38,'新浜中央公園');MB.area(w,59,0,72,54,'岸壁');MB.area(w,50,44,61,54,'埋立地の突端');MB.area(w,0,0,72,54,'新浜ニュータウン');
  w.patrols=[[[38,52],[46,52]]];
  const R=[];let m;
  // シーサイドタワー新浜（ロビーと、あなたの部屋）
  m=RM('mansion','シーサイドタワー新浜',18,11,T.TILE,'#2a2e32','#c8ccd0');rect(m,1,1,6,4,T.WOOD);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,9);
  ob(m,{t:'bed',x:3,y:2,s:'bed',solid:1});doc(m,'contract',5,1,'table');deco(m,2,4,'tv','テレビ。どのチャンネルも、新浜熱の感染者数を伝えている。');
  for(const x of[12,13])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});doc(m,'notice',10,1,'board');lift(m,16,1,'roof',6,6);R.push(m);
  // 屋上
  m=RM('roof','タワーマンションの屋上',14,9,T.CONC,'#1c1e20','#6a6e72');lift(m,6,7,'mansion',15,2);
  site(m,'roof',3,3);hide(m,'roof_tank',11,2,'tank');deco(m,8,1,'tank','給水タンク。');deco(m,2,1,'helipad','非常用のヘリポートの印。');R.push(m);
  // 新浜交番
  m=RM('koban','新浜交番',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'交番の無線機。封鎖のあと、なぜか本署との回線が切られている。',ok:'配線をつなぎ直すと、本署の声が返ってきた。……林巡査に頼めば、救助ヘリを呼べる。',note:'交番の無線を直した。林巡査に頼めば救助ヘリを呼べる（5日目まで）'});
  doc(m,'musen',9,1,'desk');R.push(m);
  // コンビニ
  m=RM('konbini','コンビニ',14,8,T.TILE,'#2a2e2e','#e0e4e0');EX(m,7);for(const x of[9,10,11])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  stock(m,1,1,'shelfcan',{item:'can',pool:'can',own:'oka',giveTxt:'持っていって。どうせ、もう売り物にならないし。'});stock(m,3,1,'shelfpaint',{item:'spray',pool:'spray',own:'oka',giveTxt:'燻煙剤？ みんな買っていくのよね。どうぞ。'});stock(m,5,1,'shelf',{item:'light',once:1,own:'oka'});stock(m,12,5,'gascan',{item:'ext',pool:'ext',theft:2,txt:'消火器が置いてある。'});
  doc(m,'news',7,1,'shelf');R.push(m);
  // 公民館
  m=RM('kominkan','新浜公民館',16,9,T.WOOD,'#211a17','#8a7a62');EX(m,8);
  pzl(m,3,1,'organ',{key:'mel',mode:'notes',n:5,done:'organDone',title:'電子オルガンを弾く（5音）',txt:'公民館の電子オルガン。譜面台に、夕方のチャイムの楽譜が立てかけてある。',lbl:'弾いてみる',ok:'最後の音を弾き終えると、オルガンの椅子の座面がかたりと浮いた。中に、古い護符が隠されていた。',reward:{items:{charm:1}},note:'公民館のオルガンでチャイムを弾き、海堡の護符を手に入れた'});
  doc(m,'chime',6,1,'board');hide(m,'kominkan_stage',13,6,'hatch');for(const x of[4,7,10])deco(m,x,5,'table','長机。避難所として使われる予定だったらしい。');R.push(m);
  // 新浜総合病院（1階）
  m=RM('hospital','新浜総合病院',20,10,T.TILE,'#2b3134','#d8dcdc');EX(m,10);rect(m,13,1,1,4,T.WALL);rect(m,14,4,5,1,T.WALL);
  ob(m,{t:'door',x:16,y:4,s:'door',solid:1,flag:'karteOpen',col:'#7a8a90',pad:1,pz:{key:'shi',mode:'time',title:'カルテ庫の時計錠',txt:'カルテ庫の電子錠。時刻を合わせる方式らしい。貼り紙に「最初の記録の時刻」。',ok:'ピッ、と錠が外れた。',ng:'ブー、と低い音。',note:'病院のカルテ庫を開けた'}});
  doc(m,'karte',15,1,'medshelf');doc(m,'f3',17,1,'chest');for(const x of[3,5,7])deco(m,x,1,'bed','空のベッド。この病院に、新浜熱の患者は一人もいない。');
  ob(m,{t:'warp',x:1,y:7,to:'b1',tx:2,ty:2,dir:3,s:'stairsD'});R.push(m);
  // 病院の地下
  m=RM('b1','病院の地下',16,10,T.CONC,'#1a1e20','#5a6266',{dark:1});ob(m,{t:'warp',x:1,y:1,to:'hospital',tx:2,ty:7,dir:0,s:'stairsU'});
  site(m,'hospital',8,5);stock(m,13,1,'tank',{item:'n2',pool:'n2',theft:4,txt:'皮膚科の液体窒素のタンクがある。'});
  ob(m,{t:'repair',x:3,y:8,s:'gen',solid:1,flag:'genFixed',sk:['電気修理','機械修理'],txt:'病院の非常用発電機。燃料はあるが、起動装置が壊れている。',ok:'発電機が、低い唸りを上げて回りはじめた。',note:'病院の非常用発電機を直した'});
  hide(m,'b1_morgue',14,8,'locker');deco(m,10,1,'bed','霊安室の台。白い布の下は、空っぽだ。');R.push(m);
  // ホームセンター
  m=RM('homec','ホームセンター',18,9,T.CONC,'#1d1f20','#d8c8a8');EX(m,9);
  stock(m,1,1,'crate',{item:'plaster',pool:'plaster',n:2,theft:2,txt:'速乾石膏の袋が積まれている。'});stock(m,3,1,'gascan',{item:'gas',pool:'gas',theft:2});stock(m,5,1,'crate',{item:'battery',once:1,theft:3,txt:'カーバッテリーがある。'});
  stock(m,7,1,'crate',{item:'flood',pool:'flood',theft:2,txt:'工事用の投光器が並んでいる。'});ob(m,{t:'craft',x:12,y:1,s:'labdesk',solid:1,r:['igniter'],txt0:'工具の実演台だ。'});deco(m,15,1,'shelf','園芸用品の棚。');R.push(m);
  // 港湾作業員詰所
  m=RM('port','港湾作業員詰所',14,8,T.CONC,'#1d1f20','#7a7e80');EX(m,7);
  stock(m,1,1,'gascan',{item:'fuel2',once:1,own:'okuma',giveTxt:'軽油か。作業船用だ、持っていけ。'});stock(m,11,1,'locker',{item:'shotgun',once:1,own:'okuma',perm:'gunOK',perk:'farm',giveTxt:'……鴨撃ちの散弾銃だ。人には向けるなよ。'});stock(m,12,5,'crate',{item:'shells',pool:'shells',n:8,own:'okuma',perm:'gunOK'});
  doc(m,'kiroku',5,1,'board');R.push(m);
  // 市民ホール
  m=RM('hall','新浜市民ホール',20,11,T.CARPET,'#1a1418','#8a6a6a');m.carpet='#5a2a2a';EX(m,10);rect(m,2,1,16,3,T.WOOD);
  site(m,'hall',10,2);hide(m,'hall_pit',17,2,'hatch');stock(m,2,2,'crate',{item:'flood',pool:'flood',theft:2,txt:'舞台照明の予備が置いてある。'});for(const x of[4,7,10,13,16])deco(m,x,7,'bench','客席。');R.push(m);
  // 海堡神社
  m=RM('jinja','海堡神社',12,8,T.WOOD,'#1e1612','#6a3a2a');EX(m,6);
  ob(m,{t:'relic',item:'gofu',x:6,y:1,s:'shrinebox',solid:1,own:'okawara',txt:'海堡から遷された御神体を納めた箱だ。',takeLbl:'御符を持ち出す',theft:20,note:'海堡神社から御符を持ち出した'});
  doc(m,'f1',2,1,'chest',{check:'図書館',ctxt:'社殿の古い長持がある。中を調べてみる。'});doc(m,'engi',9,1,'board');R.push(m);
  // 埋立工事事務所
  m=RM('koji','埋立工事事務所',14,8,T.CONC,'#1a1a1a','#6a6660',{dark:1});EX(m,7);
  pzl(m,11,1,'safe',{key:'fune',mode:'digits',n:3,done:'kojiOpen',title:'事務所の金庫（3桁）',txt:'錆びた金庫。三桁のダイヤル。扉に、マジックで「航海の数」。',ok:'金庫が開いた。中に、黄ばんだ土砂の記録と、もうひとつ封筒。',reward:{docs:['dosha']},note:'埋立工事事務所の金庫を開けた'});
  stock(m,2,1,'crate',{item:'prop',once:1,theft:0,txt:'作業船の予備のスクリューが転がっている。'});deco(m,6,1,'desk','埃をかぶった机。');R.push(m);
  // 海堡記念館
  m=RM('kinenkan','海堡記念館',16,9,T.CARPET,'#1a1a22','#c8c8d0');m.carpet='#2a3a4a';EX(m,8);
  pzl(m,8,2,'monument',{key:'mon',mode:'symbols',n:4,opts:SH_MON,done:'caseOpen',title:'展示ケースの紋の錠',txt:'海堡の要石を納めた展示ケース。四つの紋を押す錠がついている。札に「第一から第四まで、海堡の紋の順に」。',ok:'カチリ。ケースの蓋が上がった。',reward:{items:{kaname:1},docs:['f2']},note:'海堡記念館のケースを開け、要石を手に入れた'});
  doc(m,'panel',3,1,'board');doc(m,'photo',13,1,'board');R.push(m);
  // 対策室 現地本部
  m=RM('honbu','対策室 現地本部',22,12,T.WOOD,'#1e1c18','#c8c0a8');EX(m,11);rect(m,14,1,1,7,T.WALL);rect(m,15,7,6,1,T.WALL);st(m,14,5,T.WOOD);
  pzl(m,19,1,'safe',{key:'op',mode:'digits',n:4,done:'safeOpen',title:'本部の金庫（4桁）',txt:'作戦書類の金庫。四桁の暗証番号。「作戦番号」と札がある。',ok:'金庫が開いた。いちばん上に、赤い判の押された計画書。',reward:{docs:['plan']},note:'対策本部の金庫から計画書を見つけた'});
  stock(m,16,1,'milred',{item:'c4',pool:'c4',n:4,theft:15,txt:'「焼却作業用」と書かれた木箱。中に、工業用の爆薬が詰まっている。'});
  ob(m,{t:'rescue',x:2,y:1,s:'phone',solid:1,perm:null,txt2:'本部の衛星電話だ。',useSk:['電子工学','図書館','説得']});
  for(const x of[4,7,10])deco(m,x,5,'table','作戦机。地図の上に、街を囲む赤い線が引かれている。');for(const x of[3,6,9])deco(m,x,9,'barrel','ドラム缶。中身は、燃料だ。');
  m.patrols=[[[2,3],[10,3]],[[16,9],[20,9]]];R.push(m);
  // 灰谷不動産
  m=RM('fudosan','灰谷不動産',12,8,T.CARPET,'#1a1a1e','#b8bcc0');m.carpet='#3a3a3a';EX(m,6);
  doc(m,'gray',9,1,'drawer',{check:'鍵開け',ctxt:'事務机の引き出し。鍵がかかっている。こじ開けてみる。'});doc(m,'chirashi',3,1,'board');deco(m,6,1,'sofa','応接ソファ。誰かが、ついさっきまで座っていたように、くぼんでいる。');R.push(m);
  // 地下鉄 新浜駅
  m=RM('subway','地下鉄 新浜駅',20,10,T.TILE,'#1a1e22','#8a9098',{dark:1});EX(m,10);rect(m,1,6,18,1,T.RAIL);rect(m,1,7,18,2,T.CONC);
  site(m,'subway',4,4);hide(m,'subway_room',17,1,'locker');deco(m,9,1,'board','路線図。新浜駅から先の線路が、黒く塗りつぶされている。');R.push(m);
  // 下水道
  m=MB.mk('sewer','下水道',16,10,T.CAVEW,{dark:1,fl:T.CONC,wallTop:'#141614',wallFace:'#3a403a'});rect(m,1,1,14,8,T.CONC);rect(m,1,4,14,2,T.WATER);rect(m,7,4,2,2,T.BRIDGE);
  ob(m,{t:'warp',x:2,y:1,to:'world',tx:5,ty:30,dir:0,s:'stairsU'});m.entry=[2,2];site(m,'sewer',12,7);hide(m,'sewer_nook',14,1,'nook');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'mansion',x:4,y:3,dir:0},wake:{map:'mansion',x:4,y:3,dir:0},mobZone:[12,10,58,46],
 npcs:[
  {id:'toda',name:'管理人・戸田',role:'マンションの管理人',slots:['host'],map:'mansion',x:13,y:2,food:1,foodTxt:'買い置きの缶詰、少し分けますね。',pal:pal('#f0d0b0','#8a8680','#6a7a5a','#4a4a3a'),
   l:['管理人の戸田です。困ったことがあったら、言ってくださいね。','このマンション、建ってまだ二年なのに、もう三回も入居者が入れ替わってるんですよ。','屋上の給水タンクの水が、ときどき、しょっぱいんです。……海の水みたいに。','今日で、封鎖が解けるんですよね？'],cold:'……ごめんなさい。いまは、話したくないの。'},
  {id:'okawara',name:'自治会長・大河原',role:'自治会長',slots:['elder'],map:'jinja',x:4,y:4,pal:pal('#e8c8a8','#e8e8e0','#3a3a3a','#2a2a2a'),
   l:['自治会長の大河原です。こういうときこそ、落ち着いて、お上の指示に従いましょう。','この街は、明治の海堡の跡を埋め立てて造ったんです。神社も、海堡からお遷ししたんですよ。','……海堡は、砲台ではなかったという言い伝えがあるのです。海から来るものを、止めるための砦だったと。','今日で、封鎖が解けるはずですな。'],cold:'……自治会として、あなたの行動は看過できません。'},
  {id:'kusumi',name:'医師・久住',role:'新浜総合病院の医師',slots:['medic'],map:'hospital',x:9,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#3a3330','#e6e4dc','#555555',{inner:'#4a6a8a',coat:1}),
   l:['医師の久住です。……正直に言います。この病院に、新浜熱の患者は一人もいません。','テレビの感染者数は、どこから出ているんでしょうね。少なくとも、うちではない。','カルテ庫の記録を、対策室の人間が持っていこうとしました。……最初の「記録」だけは、渡しませんでしたが。','今夜が、山です。'],cold:'……すみません、診療中です。',
   topics:[{id:'first',label:'最初の記録のことを聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'封鎖の一週間前、救急で運ばれてきた男性がいました。港湾の作業員です。');await G.say(n.name,'死因は、溺死でした。……陸の上の、自宅の布団の中で。肺の中に、海の水と、緑色の砂が詰まっていた。');await G.say(n.name,'カルテ庫の錠は、その人の死亡時刻に合わせてあります。コンビニの新聞に、小さく載っていたはずです。');G.note('kusumi','久住医師：封鎖前、布団の中で「溺死」した作業員がいた。カルテ庫の錠はその死亡時刻')}}]},
  {id:'hayashi',name:'巡査・林',role:'交番の巡査',slots:['law'],map:'koban',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['巡査の林です。……本署との無線が、封鎖の日に切られたんです。上からの命令で。','対策室って、どこの役所なんでしょうね。名刺には、省庁の名前がないんです。','夜中に、岸壁で魚みたいな顔の連中を見たって通報が、何件も。','……今日で、終わるんですよね？'],cold:'……公務執行の妨害になりますよ。'},
  {id:'oka',name:'店長・岡',role:'コンビニの店長',slots:['shop'],map:'konbini',x:10,y:2,present:S=>S.min<1200,pal:pal('#e6c3a0','#4a3a2a','#2a8a5a','#3a3a44'),
   l:['いらっしゃいませ……って、もう配送も来ないんですけどね。','燻煙剤と殺虫剤が、封鎖の日から飛ぶように売れたんです。なんでだろう。','夜になると、店の前の道を、ずぶ濡れの人が歩いてくの。海のほうから来て、海のほうへ帰ってく。','今日で最後、ですよね。'],cold:'……もう、閉めますから。'},
  {id:'okuma',name:'港湾作業員・大熊',role:'港湾作業員',slots:['worker'],map:'port',x:7,y:3,pal:pal('#d8a878','#2a2a2a','#3a5a7a','#2a3a4a',{hat:'#e8c040'}),
   l:['大熊だ。港の作業船の面倒を見てる。','死んだ仲間の村瀬はな、埋め立ての土を運ぶ船に乗ってたんだ。……あの土は、どこから持ってきたんだかな。','沖のほうに、夜な夜な、緑色の明かりが見える。海の中からだ。','……今日、出るのか？'],cold:'……仕事の邪魔だ。',
   topics:[{id:'boat',label:'作業船のことを相談する',run:async(G,n)=>{await G.say(n.name,'あのタグボートか。封鎖の日に、燃料を抜かれちまった。軽油はここにある。あとはバッテリーと、曲がったスクリューの換えだな。');await G.say(n.name,'スクリューなら、閉鎖した埋立工事の事務所に予備があったはずだ。……対岸まで出るつもりなら、直すときは手を貸すぞ。');G.note('boat','作業船：軽油（詰所）・バッテリー（ホームセンター）・スクリュー（埋立工事事務所）')}},
    {id:'gun',label:'散弾銃を貸してほしいと頼む（説得）',when:(G,S)=>!S.F.gunOK&&!S.items.shotgun,run:async(G,n)=>{const r=await G.check('説得',G.S.day>=5?20:0);if(r.ok){G.S.F.gunOK=1;await G.say(n.name,'……ロッカーの散弾銃だ。弾も持っていけ。ただし、人には向けるな。')}else await G.say(n.name,'銃は貸せねえよ。')}}]},
  {id:'gen',name:'源さん',role:'埋立地の古株',slots:['odd'],map:'world',x:16,y:36,present:S=>S.min<1260,hint:'hide',hintTxt:'……いいか、いざとなったら「{H}」だ。あそこなら、海の声が届かねえ。',pal:pal('#c89a70','#8a8680','#5a5040','#3a3428'),
   l:['……源だ。この埋立地を造った人夫のひとりさ。いまは、この公園が家だ。','おれたちが運んだ土はな、第二海堡の跡の、海の底から浚ったんだ。緑色の、妙に重たい砂だった。','砂の中から、石の欠片がいくつも出た。角度が、どこか狂ってた。','……今夜、海が来るぞ。'],cold:'……'},
  {id:'sanada',name:'保健所職員・真田',role:'保健所の職員',slots:['guard'],map:'honbu',x:7,y:3,at:S=>S.day===7?['world',32,51,1]:null,pal:pal('#e6c3a0','#2a2a2a','#e8e8e8','#3a3a4a',{inner:'#e8e8e8',coat:1}),
   l:['保健所の真田です。ご不便をおかけしています。……体調に、変わりはありませんか？','封鎖は、あと数日の辛抱です。どうか、指示に従ってください。','……あなたは、引っ越してきたばかりでしたね。運が、悪かった。','（真田は、検問所の前で、じっと街を見ている）'],cold:'……あまり、本部のまわりをうろつかないでください。お願いです。',
   topics:[
    {id:'plan',label:'焼却計画のことを問いただす',when:(G,S)=>S.docs.includes('plan'),run:async(G,n)=>{await G.say(n.name,'…………見たんですね。');await G.say(n.name,'新浜熱なんて、ありません。埋め立ての土に、海堡が封じていたものが混じっていた。それが、目を覚ましかけている。');await G.say(n.name,'対策室は、七日目の夜八時に、この区域を焼きます。燃料も、爆薬も、もう配置してある。住人ごと、です。……それが、いちばん確実だから。');await G.say(n.name,'わたしは、点火の役です。……明日の夜までに、なんとかして、ここを出てください。');G.note('sanada','真田：七日目の夜八時、対策室は区域を住人ごと焼却する。それまでに出るか、止めるか')}},
    {id:'pass',label:'「検問を通してほしい」と頼む',when:(G,S)=>S.day===7&&S.docs.includes('plan')&&S.docs.includes('karte'),run:async(G,n)=>{const S=G.S;await G.say('','あなたは、計画書と、「陸の上で溺れた男」のカルテを真田に突きつけた。');const r=await G.check('説得',S.docs.includes('dosha')?30:10);
     if(r.ok){await G.say(n.name,'…………。');await G.say(n.name,'わたしにも、娘がいるんです。この街の、小学校に通うはずだった。');await G.say(n.name,'行ってください。……振り返らずに。');return G.ending('fusasen')}
     await G.say(n.name,'……できません。命令なんです。');G.hostile(10,'')}}]},
  {id:'miwa',name:'記者・三輪',role:'閉じこめられた記者',slots:['none'],rumor:false,warm:1,coldOK:1,map:'kominkan',x:11,y:3,pal:pal('#f0d0b0','#2a1e18','#8a5a3a','#3a3a44'),
   l:['週刊誌の三輪です。新浜熱の取材に入ったら、出られなくなっちゃって。','衛星回線のモバイル機材は持ってる。足りないのは、証拠だけ。','対策室の本部、旧小学校の体育館よ。夜は見張りが減るらしいわ。','……今日、何か起きるのね。'],cold:'……取材の邪魔、しないで。',
   topics:[{id:'leak',label:'集めた証拠を三輪に渡す',when:(G,S)=>!S.F.leak&&S.docs.includes('plan')&&(S.docs.includes('karte')||S.docs.includes('dosha')),run:async(G,n)=>{const S=G.S;await G.say('','あなたは、焼却計画書と、集めた記録を三輪に渡した。');await G.say(n.name,'……これ、本物ね。');
     if(S.day===7&&S.min>=1080){await G.say(n.name,'でも、もう間に合わない。いまから流しても、八時には……');return}
     S.F.leak=1;await G.say(n.name,'すぐに流すわ。テレビ局の知り合いにも送る。何万人が見てる前で、街を焼けるものなら、焼いてみなさいよ。');G.note('leak','三輪が焼却計画を全国に流した。焼却は中止になるはずだ')}}]}
 ],
 docs:{
  contract:{t:'賃貸契約書',x:'シーサイドタワー新浜　十七階　一七〇三号室\n\n賃料：月額三万円（相場の五分の一）\n\n特記事項：入居後七日間は、退去できないものとする。\n\n仲介：灰谷不動産　担当　灰谷'},
  notice:{t:'マンションの掲示',x:'【お知らせ】\n新浜熱の感染拡大防止のため、不要不急の外出はお控えください。\n\n屋上の給水タンクの水質について、異常が報告されています。飲用はお控えください。　管理人'},
  musen:{t:'防災無線の記録',x:'交番の無線で傍受した、対策室の通信。\n\n「本部より各隊。作戦番号{OPK}。予定どおり、七日目二〇〇〇に点火」\n「住民の扱いは」\n「計画どおりだ」'},
  news:{t:'封鎖前の新聞',x:'新浜で男性死亡　自宅で「溺死」か\n\n新浜ニュータウンの港湾作業員の男性（52）が、自宅の布団の中で死亡しているのが見つかった。死亡時刻は{SHIK}ごろ。死因は溺死とみられ、警察が詳しい状況を調べている。'},
  chime:{t:'夕方のチャイムの楽譜',x:'新浜ニュータウンの防災無線で、毎日夕方五時に流れるチャイム。\n\n最初の小節――{MEL}'},
  karte:{t:'カルテ庫の記録',x:'患者：村瀬（港湾作業員・52歳）\n\n死因：溺死。肺内に海水、および緑色の砂状物質。発見場所は自宅の寝室で、浴室も水場もない。\n\n備考：同様の症例、封鎖までに十一件。すべて、埋立地の東側の住民。いずれも「海の底の、緑色の街の夢」を見たと家族に話していた。\n\n※新浜熱の患者：〇名'},
  dosha:{t:'埋立土砂の記録',x:'新浜埋立事業　土砂採取記録\n\n採取地：第二海堡跡　周辺海底\n運搬：計{FUNEK}航海\n\n備考：海底より、加工された緑色の石材が多数出土。工事の遅れを避けるため、すべて埋立土砂に混入した。\n\n――土砂の調達先を提案したのは、コンサルタントの灰谷氏である。'},
  kiroku:{t:'詰所の工事記録',x:'詰所の壁に、色あせた記録表が貼ってある。\n\n「土砂運搬船・第七新浜丸　第二海堡跡より　{FUNEK}航海　無事故」\n\n余白に、誰かの字。「無事故なもんか。毎晩、船倉から歌が聞こえた」'},
  hi:{t:'海堡の記念碑',x:'東京湾海堡記念碑\n\n明治の世、湾口に四つの海堡を築く。第一より第四まで、それぞれ紋を掲ぐ――{MON}。\n\n砲台の名を借りたれど、まことは海より来たるものを止むる砦なり。'},
  panel:{t:'記念館の説明',x:'海堡の要石\n\n第二海堡の基礎の中心に据えられていた石。明治の工事記録には「要石を動かすべからず。動かせば、海が来る」とある。\n\n関東大震災で海堡が崩れたのち、この石だけが引き揚げられた。'},
  photo:{t:'記念館の古写真',x:'明治二十年代、第二海堡の竣工式の写真。\n\n軍人たちの列の端に、灰色の背広の男が写っている。……どこかで見た顔だ。'},
  engi:{t:'海堡神社の由緒',x:'海堡神社\n\n明治の海堡に祀られていた社を、埋め立てとともにこの地へ遷す。御神体は、海堡の御符。\n\n「海より来たるもの、御符と要石をそろえ、名をもって祈れば、ふたたび眠る」'},
  plan:{t:'焼却計画書',x:'特殊事案対策室　極秘\n\n新浜地区　汚染区域処理計画\n\n一、「新浜熱」を名目として、区域を七日間封鎖する\n二、七日目二〇〇〇、区域内に配置した燃料および爆薬に点火し、汚染源を住民ごと焼却する\n三、報道には「感染拡大防止のための大規模火災」と発表する\n\n点火担当：真田'},
  chirashi:{t:'灰谷不動産のチラシ',x:'海の見える新生活！\nシーサイドタワー新浜　入居者募集\n\n月額三万円〜　敷金・礼金なし\n※ただし、ご入居は「お一人さま」に限ります'},
  f1:{t:'海堡祝詞（一）',x:'社殿の長持にあった古い祝詞。\n\n海より来たるもの、海堡の要石と、海堡の御符をそろえ、海と陸の境にて祈るべし。'},
  f2:{t:'海堡祝詞（二）',x:'要石を海と陸の境に据え、御符を胸に抱け。眠れるものの名を、三たび海へ告げよ。'},
  f3:{t:'海堡祝詞（三）',x:'カルテ庫の奥に、なぜか紛れこんでいた古い紙。\n\n祈りは一度きり。陸の上で溺れる者が出はじめたら、もう時はない。'},
  gray:{t:'灰色の頁（七）',x:'引き出しの奥に、灰色のファイル。「新浜ニュータウン　入居者名簿（第七期）」\n\n入居者は、すべて単身者。どの名前の横にも、赤い丸がついている。あなたの名前の横にも。\n\n最後の頁に、万年筆で。\n「埋め立てた土の上に、人を住まわせる。土が目を覚ますには、それがいちばん早い。　灰谷」'}
 },
 pz(rnd,shuf,kj){const op=String(1000+rnd(9000)),t=timeAns(rnd,kj,'午前'),fune=100+rnd(800);return{op,opK:op.split('').map(c=>'〇一二三四五六七八九'[+c]).join(''),shi:t.v,shiK:t.k,fune:String(fune),funeK:kj(fune),mon:shuf(SH_MON.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{OPK:z.opK,SHIK:z.shiK,FUNEK:z.funeK,MON:z.mon.join('、'),MEL:z.mel.join('　')}},
 hides:{roof_tank:['屋上の給水タンクの陰','タンクの水が、しょっぱい匂いをさせている。ここはだめだ。'],kominkan_stage:['公民館の舞台の下','舞台の下は、避難用の物資でふさがっている。'],b1_morgue:['病院の地下の霊安室','霊安室の引き出しから、海の匂いがする。'],hall_pit:['市民ホールの奈落','奈落の底に、海水が溜まっている。'],subway_room:['地下鉄の駅員室','駅員室の扉は、外から鍵がかけられている。'],sewer_nook:['下水道の点検口','点検口の奥から、潮が満ちてくる音がする。']},
 sites:{tower:'防災無線塔の下',subway:'地下鉄 新浜駅のホーム',sewer:'下水道の合流点',cross:'新浜中央交差点',hall:'市民ホールの舞台',bay:'岸壁',hospital:'病院の地下',park:'新浜中央公園',roof:'タワーマンションの屋上',altar:'埋立地の突端'},
 vehicle:{name:'作業船',short:'海',parts:['fuel2','battery','prop'],helper:'okuma',goal:'作業船で湾を渡り、対岸へ出る',hint:'岸壁のタグボートを直せば、7日目に海から対岸へ渡れる（軽油・バッテリー・スクリュー）。',txt:'岸壁につながれたタグボートだ。燃料は抜かれ、バッテリーは外され、スクリューが曲がっている。',ok:'エンジンが咳きこみ、やがて力強く回りはじめた。……対岸まで、渡れる。',depart:'あなたはタグボートのもやいを解き、夜明け前の湾へ漕ぎ出した。',go:'作業船で湾へ出る'},
 rescue:{name:'救助ヘリ',place:'新浜中央公園',zone:[14,28,27,37],spot:[19,30],site:'park',perm:'hayashi',need:'radioFixed',hint:'交番の無線を直して林巡査に頼むか、対策本部の衛星電話で、5日目までに要請する。7日目の12時〜15時に新浜中央公園へ。',okTxt:'「了解。……封鎖区域に？ 対策室の許可は……いや、いい。七日目の正午、中央公園に降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['kaname','gofu'],txt:'埋立地の突端。岸壁の先に、明治の海堡の石垣の一部が、記念碑として残されている。台座の真ん中が、四角く窪んでいる。',lbl:'要石を台座に据え、御符を抱いて祈る',pray:'要石を台座の窪みに据えた。ぴたりと嵌まった。御符を胸に抱き、海に向かって、その名を三たび告げる。',fragName:'海堡祝詞',hint:'「眠れるものの名」を知ったうえで、埋立地の突端の台座で祈る。祈りは一度きり。'},
 T:{oldbook:'神社の倉庫を片づけてたら、こんな古い本が出てきたんですって。海堡のころのものだとか。読めます？',notice:'{I}がなくなったって、自治会長さんがかんかんで……。まさか、あなたじゃないですよね？',deadline:'防災無線が鳴った。「……救助の要請受付は、本日までとなります……」',caught:'玄関で倒れていたんですよ。ずぶ濡れで……。何があったんですか？',glare:'マンションのロビーの外で、住人たちが、黙ってこちらを見ている。',late:'夜が来た。防災無線が、明日の感染者数を、明るい声で読み上げている。'},
 async morning(G,d){const S=G.S,num=[0,0,12,48,203,1120,4870,0][d];
  if(d>=2&&d<=6){await G.say('',`防災無線が鳴った。「本日の新浜熱の感染者は、${num}名となりました。引き続き、外出はお控えください」`);if(d===3)await G.say('','……新浜総合病院の駐車場には、きょうも救急車は一台もいない。')}
  if(d===5){await G.say('','窓の外を、自衛隊のトラックが何台も通っていく。荷台に、ドラム缶が積まれている。');G.note('drum','自衛隊のトラックが、ドラム缶を街の中へ運びこんでいる')}
  if(d===6&&!S.F.leak){await G.say('','マンションの郵便受けに、メモが一枚入っていた。几帳面な字だった。');await G.say('','「明日の夜八時までに、この街を出てください。どうか。　真田」');G.note('sanadamemo','真田のメモ：明日の夜八時までに街を出ろ')}
  if(d===7&&S.F.leak){await G.say('','テレビが、三輪の記事を報じていた。「新浜熱は存在しなかった」「政府、住民ごと区域を焼却か」。国会前に、人が集まりはじめている。');await G.say('','防災無線が、短く告げた。「……本日予定されていた作業は、中止となりました」')}},
 timer(G,d,min){const S=G.S;if(d===7&&min>=1200&&!S.F.leak&&!S.F.burned){S.F.burned=1;return async()=>{await G.say('','夜八時。防災無線から、長いサイレンが鳴った。');await G.say('','街のあちこちで、ドラム缶が火を噴いた。炎が、通りを走ってくる。');return G.ending('shokyaku')}}return null},
 guard:{name:'防護服の隊員',stop:'そこの住民！ 止まれ！ ここは立入禁止区域だ！',caught:'防護服の隊員たちに両腕をつかまれ、体育館の奥の、窓のない部屋に入れられた。\n\n「感染の疑いあり。隔離」\n\n誰も、検査には来なかった。七日目の夜八時、扉の外から、何かが燃える匂いが流れこんできた。'},
 endings:[
  {id:'shokyaku',t:'焼却',k:'人怖',x:'炎は、一晩じゅう燃えつづけた。\n\n翌朝のニュースは、「新浜熱の感染拡大を防ぐための、やむをえない措置」と伝えた。死者数は、発表されなかった。\n\n焼け跡には、緑色の石の欠片が、いくつも転がっていた。炎の中でも、それだけは焼けなかったという。\n\n一年後、新浜の跡地に、新しいタワーマンションの建設が始まった。仲介は、灰谷不動産。'},
  {id:'kokuhatsu',t:'告発',k:'真エンド',base:['escape','heli','hide','seal','slay'],cond:S=>!!S.F.leak,x:'三輪の記事は、国じゅうを揺るがせた。\n\n「新浜熱は存在しなかった」「政府、住民ごと区域の焼却を計画」――特殊事案対策室という組織の名前が、はじめて新聞に載った。国会で、大臣が何度も頭を下げた。\n\n真田は、自分から記者会見に出て、すべてを話した。その日のうちに、行方がわからなくなった。\n\n対策室は、解体されたと発表された。……三輪は、一年後の記事にこう書いている。「名前を変えて、まだどこかにある」'},
  {id:'fusasen',t:'封鎖線の向こう',k:'生還',x:'真田が、検問の鉄柵を、ほんの少しだけ開けた。\n\n新浜大橋を歩いて渡った。背後で、夜八時のサイレンが鳴った。振り返らなかった。橋の上には、ほかに誰もいなかった。\n\n対岸の駅のベンチで、夜明けを待った。湾の向こうの空が、一晩じゅう赤かった。\n\n一年後、あなたのもとに、差出人のない手紙が届いた。几帳面な字で、一行だけ。「娘は、元気です」'}
 ],
 endTx:{
  escape:'タグボートは、黒い湾を渡っていった。\n\n振り返ると、新浜ニュータウンの灯が、ひとつ、またひとつと消えていく。沖のほうで、緑色の光が、海の底からゆっくりと昇ってきていた。\n\n対岸の岸壁に船をつけたとき、空が白みはじめた。あなたは、海を見ないようにして、陸へ上がった。',
  heli:'救助ヘリが、中央公園を離れた。眼下の埋立地を、防護服の隊員たちの灯りが取り囲んでいる。\n\n湾の沖で、海が、ゆっくりと盛り上がっていくのが見えた。',
  hide:'長い夜だった。窓の外を、ずぶ濡れの足音が、一晩じゅう行き来した。\n\n八日目の朝。外へ出ると、街は水びたしだった。道という道に、緑色の砂が積もっていた。住人の姿は、ほとんどなかった。',
  slay:'それは、海へ崩れ落ちていった。湾の水が、ゆっくりと、ただの海の色に戻っていく。\n\n夜明け。防護服の隊員たちが、呆然と海を見ていた。真田が、防護マスクを外して、声を上げずに泣いていた。',
  seal:'要石が、低く鳴った。海の底から、長いため息のような泡が上がってきた。\n\n沖の緑色の光が、ゆっくりと消えていく。湾は、静かになった。\n\n夜明け。防災無線が、短く告げた。「……封鎖は、解除されました」',
  doom:'七日目の夜、海が来た。\n\n新浜ニュータウンは、一晩で湾に呑まれた。翌年の地図では、そこはふたたび海になっていた。沖の霧の中に、ときどき、緑色の石の塔が見えるという。'
 }
});

/* ================================================================
   上級2　宵町（よいまち）― 繁華街と黄色い芝居
   ================================================================ */
const YM_SIGN=['王','仮面','星','湖','塔','印'];
const YM_LINES=S=>['カシルダ「あなたは、仮面をおつけになっていないのですね」',`見知らぬ者「鐘が${S.pz.bellK}を打つとき、王は来る」`,'カミラ「仮面を、おとりなさい」――見知らぬ者「わたしは、仮面などつけていない」','王「カルコサの塔の上に、黒い星が昇る。ハリの湖が、雲を映す」','王「七日目の夜、幕が上がる。席は、空けてある。――作者の席だ」'];
K.addSC({id:'yoimachi',tier:3,no:2,name:'宵町',kana:'よいまち',sub:'黄色い芝居の七日間',
 blurb:'劇団の新作『黄衣の王』の初演に、「原作者」として招かれた。書いた覚えはない。その夜、繁華街はガス漏れで封鎖される。',
 place:'宵町',folk:'住人',homeName:'ホテル宵月',host:'chigusa',
 intro:['ある日、劇団「黄昏座」から、初演の招待状が届いた。演目は『黄衣の王』。宛名の横に、「原作者様」とあった。','そんな戯曲を書いた覚えはない。けれど、同封されていた台本の最初の頁の字は――あなたの筆跡に、よく似ていた。','初演の夜、宵町の劇場の幕は、上がらなかった。開演の直前、街の地下でガス管が破裂したのだという。繁華街は、ガス会社の作業員たちによって封鎖された。','――復旧まで、七日。\n\nその夜、ホテルの部屋で手帳を開くと、白い頁に、書いた覚えのない台詞が一行、増えていた。'],
 greet:[['chigusa','おはようございます。ホテル宵月の千草です。……ガス漏れで、しばらく街から出られないそうですよ。'],['chigusa','黄昏座の初演にいらしたんですってね。原作者の先生だなんて。……お若いのに。']],
 items:{charm:{n:'カシルダの護符',d:'スナックのピアノに隠されていた、古い護符。眷属に捕まったとき、一度だけ退けてくれる。'},genpon:{n:'『黄衣の王』原本',d:'劇場の金庫にあった、手書きの原本。作者の欄に、あなたの名前。'},copy:{n:'台本の写し',d:'『黄衣の王』の台本の写し。'},mask:{n:'蒼白の仮面',d:'劇団の小道具の仮面。裏側に、カルコサの文字が刻まれている。'},key4:{n:'ワゴンの鍵',d:'劇団の機材ワゴンの鍵。'}},
 stock:{gas:6,c4:14,plaster:6,spray:6,n2:4,flood:4,shells:16,can:6,ext:4},
 build(){
  const w=city('宵町','night',[14,36,56],[10,28]);
  rect(w,0,48,72,6,T.WATER);rect(w,0,47,72,1,T.DOCK);
  rect(w,39,13,16,14,T.GRASS);
  walks(w);
  const B=o=>MB.bld(w,o);
  B({id:'tower',x:18,y:3,w:3,h:3,door:19,wall:'#e6e2d6',roof:'#a8342a',tower:1,name:'宵町タワー',txt:'宵町タワー。てっぺんの赤い灯が、ゆっくりと明滅している。'});
  B({id:'shoten',x:24,y:4,w:4,h:3,door:25,wall:'#6a5a48',roof:'#2a2420',to:'shoten',name:'灰谷書房',mark:'shop',lock:{flag:'shotenOpen',txt:'古書店「灰谷書房」。シャッターが半分下りて、錠がかかっている。',theft:10}});
  B({id:'gunshop',x:40,y:4,w:4,h:3,door:41,wall:'#5a5e62',roof:'#2a2e32',to:'gunshop',name:'ガンショップ鷹野',flat:1,lock:{flag:'gunOpen',txt:'射撃用品店。「臨時休業」の札。錠がかかっている。',theft:15}});
  B({id:'drug',x:46,y:4,w:6,h:3,door:48,wall:'#f0f0ec',roof:'#2a6aa8',to:'drug',name:'ドラッグストア',mark:'store',flat:1,awn:'#2a6aa8'});
  B({id:'zakkyo',x:60,y:2,w:6,h:5,door:62,wall:'#a8a49c',roof:'#4a4a4a',to:'zakkyo',name:'宵町第三ビル',flat:1,fh:3,lit:1});
  B({id:'koban',x:2,y:13,w:4,h:3,door:3,wall:'#b9b3a2',roof:'#2e3c5e',to:'koban',name:'宵町交番',mark:'police'});
  B({id:'station',x:2,y:20,w:6,h:3,door:4,wall:'#c8ccd0',roof:'#5a6a7a',to:'subway',name:'地下鉄 宵町駅',mark:'station',flat:1});
  B({id:'theater',x:18,y:13,w:10,h:5,door:22,wall:'#3a2a2a',roof:'#1a1414',to:'theater',name:'宵町劇場「黄昏座」',mark:'theater',flat:1,fh:3,lit:1});
  B({id:'gakuya',x:29,y:13,w:5,h:3,door:31,wall:'#4a3a3a',roof:'#1a1414',to:'gakuya',name:'黄昏座 楽屋口',flat:1});
  B({id:'snack',x:18,y:21,w:5,h:3,door:20,wall:'#3a2a3a',roof:'#6a2a5a',to:'snack',name:'スナック「ヒアデス」',mark:'shop',lit:1});
  B({id:'hotel',x:25,y:20,w:8,h:5,door:28,wall:'#d8d0c0',roof:'#3a3a4a',to:'hotel',name:'ホテル宵月',mark:'inn',flat:1,fh:3,lit:1});
  B({id:'sento',x:59,y:13,w:6,h:4,door:61,wall:'#d8ccb0',roof:'#2a4a6a',to:'sento',name:'銭湯「宵の湯」',fh:2});
  B({id:'clinic',x:66,y:13,w:6,h:3,door:68,wall:'#e8e4d8',roof:'#3f8a90',to:'clinic',name:'宵町夜間診療所',mark:'clinic',flat:1,lit:1});
  B({id:'inari',x:60,y:21,w:3,h:2,door:61,wall:'#a8342a',roof:'#2a1e1a',name:'宵町稲荷',mark:'shrine',txt:'ビルの谷間の、小さな稲荷。狐の像の首に、黄色い布が巻かれている。'});
  B({id:'kouji',x:2,y:31,w:8,h:4,door:5,wall:'#8a8478',roof:'#4a4640',to:'kouji',name:'再開発工事の資材置き場',flat:1});
  filler(w,0,0,12,8,21);filler(w,29,0,34,8,22);filler(w,39,0,54,2,23);filler(w,67,0,71,8,24);filler(w,8,13,12,26,25);
  filler(w,0,37,12,46,26);filler(w,17,38,27,46,27);filler(w,39,31,54,46,28);filler(w,59,31,71,42,29);
  MB.link(w,CROADS,T.WALKW);
  for(const[x,y]of[[0,10],[0,11],[0,28],[0,29],[71,10],[71,11],[71,28],[71,29],[14,0],[15,0],[36,0],[37,0],[56,0],[57,0],[0,47],[71,47]])bar(w,x,y,'ガス会社の封鎖柵。「ガス漏れ　立入禁止」の黄色いテープが張られている。');
  ob(w,{t:'warp',x:31,y:40,to:'sewer',tx:2,ty:2,dir:0,s:'manhole'});
  for(const x of[18,20,22])stock(w,x,32,'pump',{item:'gas',pool:'gas',theft:3,txt:'ガソリンスタンドの給油機。手回しで、少しなら汲み出せる。'});stock(w,24,32,'crate',{item:'tire',once:1,theft:2,txt:'スタンドの店先に、タイヤが積まれている。'});
  ob(w,{t:'vehicle',x:27,y:34,s:'truck',solid:1,col:'#d8d4cc'});ob(w,{t:'vehicle',x:28,y:34,solid:1});
  ob(w,{t:'galtar',x:65,y:23,s:'altar',solid:1});site(w,'altar',66,24);for(const[x,y]of[[63,22],[67,22]])deco(w,x,y,'statue','狐の像。首に、黄色い布が巻かれている。');
  site(w,'tower',21,7);site(w,'cross',35,30);site(w,'park',45,18);site(w,'bay',64,47);doc(w,'poster',29,18,'sign');
  for(const[x,y]of[[40,14],[53,14],[40,25],[53,25],[46,24]])deco(w,x,y,'bench','公園のベンチ。');for(const[x,y]of[[42,16],[50,16],[42,22],[51,22],[47,13]])st(w,x,y,T.TREE);
  deco(w,34,26,'vending','自動販売機。黄色いボタンだけが、ぼんやり光っている。');
  MB.area(w,39,13,54,26,'宵町公園');MB.area(w,0,46,72,54,'運河の岸');MB.area(w,59,19,71,27,'宵町稲荷');MB.area(w,0,0,72,54,'宵町');
  w.patrols=[[[40,47],[54,47]]];
  const R=[];let m;
  // ホテル宵月
  m=RM('hotel','ホテル宵月',18,11,T.CARPET,'#1e1a1e','#c8c0b0');m.carpet='#4a3a4a';rect(m,1,1,6,4,T.WOOD);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,9);
  ob(m,{t:'bed',x:3,y:2,s:'bed',solid:1});doc(m,'techo',5,1,'desk');doc(m,'letter',2,4,'table');for(const x of[12,13])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});deco(m,16,1,'plant','観葉植物。葉の先が、黄色く枯れている。');R.push(m);
  // 宵町劇場（客席と舞台）
  m=RM('theater','宵町劇場「黄昏座」',22,12,T.CARPET,'#140e10','#5a3a3a');m.carpet='#5a1a1a';EX(m,11);rect(m,2,1,18,4,T.WOOD);
  site(m,'hall',11,3);hide(m,'theater_pit',19,4,'hatch');stock(m,2,2,'crate',{item:'flood',pool:'flood',theft:2,txt:'舞台照明の予備が置いてある。'});
  stock(m,4,1,'crate',{item:'key4',once:1,own:'sagawa',giveTxt:'ワゴンの鍵？ ……まあ、いいだろう。どうせ、この芝居は二度と幕を上げない。'});
  ob(m,{t:'relic',item:'mask',x:16,y:1,s:'chest',solid:1,own:'sagi',txt:'小道具の箱。蒼白い仮面が、ひとつ入っている。',takeLbl:'仮面を持ち出す',theft:15,note:'劇場から蒼白の仮面を持ち出した'});
  for(const x of[3,6,9,12,15,18])for(const y of[7,9])deco(m,x,y,'bench','客席。どの座席にも、黄色い布がかけてある。……ひとつだけ、布のかかっていない席がある。');R.push(m);
  // 楽屋・事務所
  m=RM('gakuya','黄昏座 楽屋・事務所',18,9,T.WOOD,'#1e1a18','#6a5a4a');EX(m,9);
  pzl(m,15,1,'safe',{key:'shoen',mode:'digits',n:4,done:'safeOpen',title:'事務所の金庫（4桁）',txt:'劇団事務所の金庫。四桁の暗証番号。扉に、鷺沼の字で「初日」。',ok:'金庫が開いた。中に、黄ばんだ紙の束。表紙に『黄衣の王』。作者の欄に――あなたの名前。',reward:{items:{genpon:1},docs:['genpon']},note:'劇場の金庫から『黄衣の王』の原本を手に入れた'});
  stock(m,6,1,'shelf',{item:'copy',once:1,theft:3,txt:'稽古用の台本の写しが、一冊残っている。'});doc(m,'kokuban',9,1,'board');doc(m,'daihon',3,1,'desk');deco(m,12,5,'mirror','楽屋の鏡。黄色い口紅で「カルコサ」と書かれている。');R.push(m);
  // 灰谷書房
  m=RM('shoten','灰谷書房',14,9,T.WOOD,'#1e1a16','#5a4a3a',{dark:1});EX(m,7);
  pzl(m,2,1,'shrinebox',{key:'sign',mode:'symbols',n:4,opts:YM_SIGN,done:'shotenBox',title:'鍵つきの書見台',txt:'奥の書見台に、黄色い印の錠がついている。四つの印を選ぶ仕掛けだ。',ok:'書見台の天板が開いた。中に、台本の写しと、売り上げの帳面と、古い巻物。',reward:{items:{copy:1},docs:['urichou','f1']},note:'灰谷書房の書見台を開けた'});
  doc(m,'gray',11,1,'drawer',{check:'鍵開け',ctxt:'帳場の引き出し。鍵がかかっている。こじ開けてみる。'});for(const x of[5,7,9])deco(m,x,1,'bookcase','古書の棚。どの本も、背表紙が黄色く日焼けしている。');R.push(m);
  // ガンショップ
  m=RM('gunshop','ガンショップ鷹野',12,8,T.TILE,'#1e2024','#5a5e62');EX(m,6);stock(m,2,1,'locker',{item:'shotgun',once:1,theft:15,txt:'ガラスケースに、クレー射撃用の散弾銃が飾られている。'});stock(m,5,1,'crate',{item:'shells',pool:'shells',n:8,theft:5,txt:'散弾の箱が並んでいる。'});R.push(m);
  // ドラッグストア
  m=RM('drug','ドラッグストア',14,8,T.TILE,'#2a2e2e','#e0e4e0');EX(m,7);stock(m,1,1,'shelfpaint',{item:'spray',pool:'spray',theft:2,txt:'燻煙剤の棚。'});stock(m,3,1,'shelf',{item:'light',once:1,theft:2,txt:'懐中電灯がある。'});stock(m,12,1,'gascan',{item:'ext',pool:'ext',theft:2,txt:'消火器が置いてある。'});stock(m,8,1,'shelfcan',{item:'can',pool:'can',theft:1,txt:'保存食の棚。'});R.push(m);
  // 宵町第三ビル（エレベーター）と屋上
  m=RM('zakkyo','宵町第三ビル',12,8,T.TILE,'#1e2024','#9a968e');EX(m,6);lift(m,9,1,'roof',6,6);ob(m,{t:'rescue',x:2,y:1,s:'phone',solid:1,perm:null,txt2:'管理会社の非常用の衛星電話だ。',useSk:['電子工学','図書館','説得']});deco(m,5,1,'board','テナントの案内板。三階から上は、すべて空室だ。');R.push(m);
  m=RM('roof','雑居ビルの屋上',14,9,T.CONC,'#1c1e20','#6a6e72');lift(m,6,7,'zakkyo',8,2);site(m,'roof',3,3);hide(m,'roof_tank',11,2,'tank');deco(m,8,1,'tank','給水タンク。');R.push(m);
  // 交番
  m=RM('koban','宵町交番',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'交番の無線機。ガス会社の作業員が、何かの部品を抜いていったらしい。',ok:'代わりの配線をつなぐと、本署の声が返ってきた。……堂島巡査部長に頼めば、救助ヘリを呼べる。',note:'交番の無線を直した。堂島に頼めば救助ヘリを呼べる（5日目まで）'});doc(m,'tsuho',9,1,'desk');R.push(m);
  // スナック「ヒアデス」
  m=RM('snack','スナック「ヒアデス」',14,8,T.CARPET,'#1a1018','#4a2a3a');m.carpet='#3a1a2a';EX(m,7);for(const x of[3,4,5,6])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  pzl(m,11,1,'piano',{key:'mel',mode:'notes',n:5,done:'pianoDone',title:'ピアノを弾く（5音）',txt:'店の隅のアップライトピアノ。蓋の上に「カシルダの歌は弾かないで」と貼り紙。',lbl:'弾いてみる',ok:'最後の音が消えると、ピアノの中で何かが外れる音がした。蓋の裏に、古い護符が貼りつけてあった。',reward:{items:{charm:1}},note:'スナックのピアノでカシルダの歌を弾き、護符を手に入れた'});
  doc(m,'news',8,1,'shelf');R.push(m);
  // 銭湯「宵の湯」
  m=RM('sento','銭湯「宵の湯」',16,10,T.TILE,'#1e2a2e','#c8d8d8');EX(m,8);rect(m,1,4,14,1,T.WALL);
  ob(m,{t:'door',x:12,y:4,s:'door',solid:1,flag:'boilerOpen',col:'#5a5a5a',pz:{key:'bell',mode:'time',title:'釜場のからくり錠',txt:'釜場への扉。古い柱時計と錠が、からくりでつながっている。「鐘の刻に合わせよ」と彫られている。',ok:'柱時計の鐘が鳴り、錠が外れた。',ng:'ガチン、と鈍い音。',note:'銭湯の釜場を開けた'}});
  ob(m,{t:'script',fn:'kama',x:8,y:1,s:'tank',solid:1});doc(m,'f3',3,1,'chest');hide(m,'sento_boiler',14,1,'hatch');for(const x of[3,6,9])deco(m,x,7,'bench','脱衣所の長椅子。');R.push(m);
  // 夜間診療所（1階と地下）
  m=RM('clinic','宵町夜間診療所',16,9,T.TILE,'#2b3134','#c8d0d0');EX(m,8);deco(m,3,2,'desk','診察机。');
  pzl(m,13,1,'locker',{key:'fumin',mode:'digits',n:3,done:'lockerOpen',title:'カルテ棚のロッカー（3桁）',txt:'カルテを入れたロッカー。三桁のダイヤル錠。札に「今週の不眠の数」。',ok:'カチリ。中のカルテの束の下に、古い巻物が挟まっていた。',reward:{docs:['karte','f2']},note:'夜間診療所のロッカーを開けた'});
  ob(m,{t:'warp',x:1,y:7,to:'cb1',tx:2,ty:2,dir:3,s:'stairsD'});R.push(m);
  m=RM('cb1','診療所の地下',14,8,T.CONC,'#1a1e20','#5a6266',{dark:1});ob(m,{t:'warp',x:1,y:1,to:'clinic',tx:2,ty:7,dir:0,s:'stairsU'});site(m,'hospital',7,4);stock(m,11,1,'tank',{item:'n2',pool:'n2',theft:4,txt:'皮膚科で使う液体窒素のタンクがある。'});
  ob(m,{t:'repair',x:3,y:6,s:'gen',solid:1,flag:'genFixed',sk:['電気修理','機械修理'],txt:'非常用の発電機。止まっている。',ok:'発電機が唸りを上げた。',note:'診療所の地下の発電機を直した'});R.push(m);
  // 再開発工事の資材置き場
  m=RM('kouji','再開発工事の資材置き場',18,10,T.CONC,'#1d1f20','#8a8478');EX(m,9);
  stock(m,1,1,'milred',{item:'c4',pool:'c4',n:4,theft:15,txt:'「解体用」と書かれた爆薬の木箱。'});stock(m,4,1,'crate',{item:'plaster',pool:'plaster',n:2,theft:2,txt:'速乾石膏の袋。'});stock(m,7,1,'crate',{item:'battery',once:1,theft:3,txt:'重機のバッテリーがある。'});stock(m,10,1,'gascan',{item:'gas',pool:'gas',theft:2});
  ob(m,{t:'craft',x:14,y:1,s:'labdesk',solid:1,r:['igniter'],txt0:'現場の作業台だ。'});hide(m,'kouji_container',16,7,'locker');m.patrols=[[[2,5],[15,5]]];R.push(m);
  // 地下鉄 宵町駅
  m=RM('subway','地下鉄 宵町駅',20,10,T.TILE,'#1a1e22','#8a9098',{dark:1});EX(m,10);rect(m,1,6,18,1,T.RAIL);rect(m,1,7,18,2,T.CONC);site(m,'subway',4,4);hide(m,'subway_room',17,1,'locker');deco(m,9,1,'board','路線図。宵町駅の名前の上に、黄色い印が描き殴られている。');R.push(m);
  // 下水道
  m=MB.mk('sewer','下水道',16,10,T.CAVEW,{dark:1,fl:T.CONC,wallTop:'#141614',wallFace:'#3a403a'});rect(m,1,1,14,8,T.CONC);rect(m,1,4,14,2,T.WATER);rect(m,7,4,2,2,T.BRIDGE);
  ob(m,{t:'warp',x:2,y:1,to:'world',tx:31,ty:41,dir:0,s:'stairsU'});m.entry=[2,2];site(m,'sewer',12,7);hide(m,'sewer_nook',14,1,'nook');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'hotel',x:4,y:3,dir:0},wake:{map:'hotel',x:4,y:3,dir:0},mobZone:[14,8,58,46],
 npcs:[
  {id:'chigusa',name:'女将・千草',role:'ホテルの女将',slots:['host'],map:'hotel',x:13,y:2,food:1,foodTxt:'厨房の残りもの、包んでおきましたよ。',pal:pal('#f0d0b0','#2a1e18','#6a3a5a','#3a2a3a'),
   l:['ホテル宵月の千草です。何かあったら、フロントへどうぞ。','この街の夜はね、昔から、芝居と酒と、少しの狂気でできてるのよ。','お客さん、夜中にうなされてましたよ。……知らない台詞を、ずっと。','今夜、劇場の幕が上がるんですって？ ガス漏れなのに、変よねえ。'],cold:'……ごめんなさいね。いまは、お部屋に戻ってくださる？'},
  {id:'tsuruoka',name:'理事長・鶴岡',role:'商店街振興組合の理事長',slots:['elder'],map:'world',x:30,y:26,present:S=>S.min<1200,pal:pal('#e8c8a8','#e8e8e0','#4a3a2a','#2a2a2a'),
   l:['振興組合の鶴岡だ。ガス漏れとは、とんだ災難だね。','昔、この街の劇場で、あの戯曲を上演しようとした劇団があった。初日の幕が上がったきり、誰も出てこなかった。','組合の金で劇場を建て直したのは、灰谷という古本屋の旦那の口ききでね。','……今夜は、劇場には近づかんことだ。'],cold:'……組合として、あんたの行動は見過ごせんよ。'},
  {id:'usami',name:'医師・宇佐美',role:'夜間診療所の医師',slots:['medic'],map:'clinic',x:5,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#3a3330','#e6e4dc','#555555',{inner:'#6a4a8a',coat:1}),
   l:['夜間診療所の宇佐美です。……眠れない人ばかり来るんです。この一週間で、町内の半分くらい。','患者さんたちは、みんな同じ夢を見ると言います。湖のほとりの、塔の街の夢。','ガス漏れ？ 一酸化炭素中毒の患者なんて、一人も来ていませんよ。','今夜は、ここを開けておきます。'],cold:'……すみません、手が離せないの。'},
  {id:'dojima',name:'巡査部長・堂島',role:'交番の巡査部長',slots:['law'],map:'koban',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['堂島だ。……ガス会社の連中、身分証を見せろと言っても見せやしない。','劇団の役者がひとり消えた。楽屋の鏡に、黄色い口紅で何か書いてあった。','この一週間、通報が妙なんだ。「黄色い服の男が、窓の外に立っている」――十七階の窓の外にな。','今夜、劇場の前は、おれが立つ。'],cold:'……あんたも、取り調べを受けたいのか？',
   topics:[{id:'tsuho',label:'通報の記録を見せてもらう',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'……ほら。交番の机の上だ。読むなら勝手に読め。黄色い服の男の通報は、毎晩、同じ時刻に来る。');G.note('dojima','堂島：黄色い服の男の通報は、毎晩、同じ時刻に来る（交番の記録）')}}]},
  {id:'ranko',name:'ママ・蘭子',role:'スナックのママ',slots:['shop'],map:'snack',x:4,y:2,food:1,foodTxt:'おつまみの残り、持っていきなさいな。',pal:pal('#f0d0b0','#4a2a1a','#8a2a5a','#2a1a2a'),
   l:['いらっしゃい。……あら、原作者の先生じゃない。黄昏座の子たちから聞いてるわよ。','うちのピアノでね、劇団の子が「カシルダの歌」を弾いたの。その晩から、あの子、帰ってこないのよ。','新聞、読んだ？ 不眠の人が、この街だけで何百人もいるんですって。','今夜は、店を開けておくわ。'],cold:'……今日は、もう閉店よ。'},
  {id:'sagawa',name:'照明係・佐川',role:'劇団の照明係',slots:['worker'],map:'theater',x:6,y:6,pal:pal('#d8a878','#2a2a2a','#2a2a2a','#1a1a1a',{hat:'#3a3a3a'}),
   l:['照明の佐川だ。……初日が飛んで、正直ほっとしてる。','稽古のたびに、照明の色が勝手に黄色く変わるんだ。フィルターなんか入れてないのに。','主宰の鷺沼さんは、最終稽古の夜に消えた。客席のどこかで、拍手だけが聞こえた。','……今夜、誰が幕を上げるっていうんだ。'],cold:'……悪いが、舞台に上がらないでくれ。',
   topics:[{id:'wagon',label:'機材ワゴンのことを相談する',run:async(G,n)=>{await G.say(n.name,'劇団のワゴンか。スタンドの駐車場に停めてある。鍵は小道具の箱、バッテリーは工事現場から借りてこい。パンクしたタイヤは、スタンドに換えがある。');await G.say(n.name,'封鎖の柵は、首都高の高架下の搬入路だけ、穴があいてる。……出るつもりなら、直すときは手を貸すよ。');G.note('wagon','機材ワゴン：鍵（劇場の小道具の箱）・バッテリー（工事現場）・タイヤ（スタンド）')}}]},
  {id:'saku',name:'詩人・朔',role:'路上の詩人',slots:['odd'],map:'world',x:47,y:20,present:S=>S.min<1260,hint:'hide',hintTxt:'……王が来たら、「{H}」に隠れなさい。あそこには、黄色い印が届かない。',pal:pal('#e0c0a0','#1a1a1a','#3a3a2a','#2a2a22'),
   l:['……あなたが、作者ですね。顔を見れば、わかります。','わたしは、第二幕を読んでしまった。だから、もう詩しか書けない。','「カルコサの岸辺に、雲の波は砕け、双子の太陽は湖に沈む」……ほら、また。','今夜、幕が上がります。あなたの席は、空いています。'],cold:'……',
   topics:[{id:'act2',label:'第二幕のことを聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'第一幕は、ただの芝居です。美しい、退屈な宮廷劇。……でも、第二幕を読んだ者は、もう元には戻れない。');await G.say(n.name,'あの戯曲は、読まれることで、書かれていくんです。読んだ人の数だけ、王は近づく。原本と、写しを、すべて火にくべなさい。それしかない。');G.note('saku','朔：原本と写しを、すべて燃やすしかない')}}]},
  {id:'fushimi',name:'作業員・伏見',role:'ガス会社の作業員',slots:['guard'],map:'world',x:6,y:36,present:S=>S.min<1200,pal:pal('#e0c0a0','#2a2a2a','#3a5a8a','#2a3a5a',{hat:'#e8c040'}),
   l:['ガス会社の伏見です。ご不便をおかけします。この区域は危険ですので。','……あなた、劇場の招待客でしたね。','台本を、お持ちではないですか？ 回収するよう、言われているんです。','今夜で、すべて終わります。'],cold:'……資材置き場には、近づかないでください。'},
  {id:'kamira',name:'女優・カミラ',role:'黄昏座の主演女優',slots:['none'],rumor:false,map:'gakuya',x:12,y:6,pal:pal('#f4dcc8','#e8c870','#e8d888','#c8a848'),
   l:['……作者の先生。お待ちしていました。','わたし、カミラの役なんです。毎晩、台詞を言わないと、眠れないの。','「仮面を、おとりなさい」……先生、あの台詞の続きを、書いてくださったんでしょう？','今夜、幕が上がります。わたしは、舞台に立ちます。'],cold:'……先生は、わたしたちの芝居が、お嫌いなのね。',
   topics:[{id:'copy',label:'台本の写しを渡してほしいと頼む（説得）',when:(G,S)=>!S.F.kamiraCopy,run:async(G,n)=>{const r=await G.check(G.best(['説得','言いくるめ','心理学']),G.S.docs.includes('genpon')?20:0);if(r.ok){G.S.F.kamiraCopy=1;G.give('copy');await G.say(n.name,'……先生が、そうおっしゃるなら。');await G.say(n.name,'でも、覚えておいて。もう、台詞は全部、わたしの頭の中にあるの。');await G.say('','台本の写しを手に入れた。')}else await G.say(n.name,'だめ。これは、わたしの台本よ。')}}]},
  {id:'sagi',name:'主宰・鷺沼',role:'黄昏座の主宰',slots:['none'],rumor:false,map:'theater',x:11,y:2,present:S=>S.day>=3,pal:pal('#e8e4dc','#2a2a2a','#c8a830','#8a7018'),
   l:['……おや。作者の先生。','わたしは、ずっとここにいましたよ。客席の、いちばん後ろに。','この仮面ですか？ ……仮面では、ありません。','席は、空けてありますよ。'],cold:'……',
   topics:[{id:'who',label:'台本をどこで手に入れたか聞く',run:async(G,n)=>{await G.say(n.name,'灰谷書房の旦那が、譲ってくれたんですよ。「この作者は、まだ生きておいでです。初日には、必ずお呼びなさい」とね。');await G.say(n.name,'作者の欄の名前を頼りに、あなたを探しました。……驚きましたよ。字が、そっくりだったんですから。あなたが、まだ書いていないはずの字と。');G.note('sagi','鷺沼：台本は灰谷書房から。「作者は生きている。初日に呼べ」と言われた')}}]}
 ],
 docs:{
  techo:{t:'あなたの手帳',f:(S)=>{if(!S)return'あなたの手帳。夜ごと、書いた覚えのない台詞が増えていく。';const L=YM_LINES(S),got=[2,3,4,5,6].filter(d=>S.F['line'+d]).map(d=>L[d-2]);return got.length?'手帳の白い頁に、あなたの筆跡で、書いた覚えのない台詞が並んでいる。\n\n'+got.join('\n\n'):'あなたの手帳。いまのところ、自分で書いたことしか書かれていない。'}},
  letter:{t:'黄昏座からの招待状',x:'『黄衣の王』初演のご案内\n\n原作者様\n\n劇団黄昏座は、先生の傑作『黄衣の王』を、宵町劇場にて初演いたします。先生のお席は、客席の中央に空けてございます。\n\n劇団主宰　鷺沼\n（ご紹介：灰谷書房様）'},
  poster:{t:'劇場のポスター',x:'劇団黄昏座　旗揚げ公演\n『黄衣の王』\n\n初日　{SHOENK}\n宵町劇場にて\n\n「仮面を、おとりなさい」'},
  kokuban:{t:'稽古場の黒板',x:'稽古場の黒板に、チョークで黄色い印が描かれている。何度も描き直した跡。\n\n横に、鷺沼の字。「印の描き順――{SIGN}。間違えるな。間違えると、王が怒る」'},
  daihon:{t:'稽古用の台本',x:'『黄衣の王』第一幕。\n\nカシルダの歌の楽譜が、余白に書きこまれている。\n\n「雲の波は砕け、双子の太陽は湖に沈む」――{MEL}\n\n第二幕の頁は、すべて糊で貼りあわされている。'},
  genpon:{t:'『黄衣の王』原本',x:'黄ばんだ原稿用紙の束。題は『黄衣の王』。作者の欄に、あなたの名前。\n\n筆跡も、あなたのものだった。インクは古く、少なくとも百年は経っている。\n\n第二幕の最後の頁だけが、白紙のままだ。'},
  urichou:{t:'灰谷書房の売り上げ帳',x:'灰谷書房　売り上げ帳\n\n『黄衣の王』（写し）　黄昏座　鷺沼様\n『黄衣の王』（写し）　宵町劇場（明治三十九年）\n『黄衣の王』（写し）　パリ某劇団（一八九五年）\n\n……どの行にも、同じ筆跡で、「作者へ連絡済み」と書き添えてある。'},
  tsuho:{t:'交番の通報記録',x:'通報記録（抜粋）\n\n「黄色い服の男が、窓の外に立っている」――十七階。午前二時。\n「黄色い服の男が、劇場の屋根の上にいる」――午前二時。\n「劇場から拍手が聞こえる」――午前二時。\n\n毎晩、同じ時刻。'},
  news:{t:'夕刊の記事',x:'宵町で不眠の訴え急増　夜間診療所に{FUMINK}人\n\nガス漏れ事故で封鎖中の宵町で、不眠を訴える住民が急増している。患者の多くが「湖のほとりの街の夢」を見ると話しており、医師は「集団的な心因反応」とみている。'},
  karte:{t:'夜間診療所のカルテ',x:'不眠外来の患者たちが、診察室で、同じ文を紙に書いた。\n\n「仮面ではない」\n\n全員、劇場の半径五百メートル以内の住人。黄昏座の稽古が始まった週から、受診が始まっている。'},
  f1:{t:'カルコサ祓詞（一）',x:'書見台の中の巻物。\n\n黄なる王を退けるには、王の仮面と、王の書の原本をそろえ、狐の社にて名を告ぐべし。'},
  f2:{t:'カルコサ祓詞（二）',x:'仮面を社に伏せ、原本の白き頁に、王の名を書きて破るべし。書かれぬ幕は、上がらず。'},
  f3:{t:'カルコサ祓詞（三）',x:'祈りは一度きり。原本を焼きたる者は、祈ること能わず。焼くか、祈るか、ひとつを選べ。'},
  gray:{t:'灰色の頁（八）',x:'引き出しの奥に、灰色の封筒。中に、あなたに届いたものとそっくりの招待状の、下書きが入っていた。\n\n宛名の欄に、あなたの名前。その下に、何十もの名前が線で消されている。どれも、別の時代の、別の国の名前だった。\n\n最後に、万年筆で。\n「作者は、いつの時代にもひとりいる。今回は、あなたです。　灰谷」'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),t=timeAns(rnd,kj,'午前'),fm=100+rnd(800);return{shoen:d.v,shoenK:d.k,bell:t.v,bellK:t.k,fumin:String(fm),fuminK:kj(fm),sign:shuf(YM_SIGN.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{SHOENK:z.shoenK,BELLK:z.bellK,FUMINK:z.fuminK,SIGN:z.sign.join('、'),MEL:z.mel.join('　')}},
 hides:{theater_pit:['劇場の奈落','奈落の底から、拍手の音がする。ここはだめだ。'],sento_boiler:['銭湯の釜場','釜場の火が、ひとりでに燃えあがっている。'],subway_room:['地下鉄の駅員室','駅員室の扉は、外から鍵がかけられている。'],sewer_nook:['下水道の点検口','点検口の奥に、黄色い布が詰まっている。'],roof_tank:['雑居ビルの屋上の給水タンクの陰','屋上の上空に、黒い星が見える。ここはだめだ。'],kouji_container:['資材置き場のコンテナ','コンテナの扉は、外から閉められている。']},
 sites:{tower:'宵町タワーの下',subway:'地下鉄 宵町駅のホーム',sewer:'下水道の合流点',cross:'宵町交差点',hall:'劇場の舞台',bay:'運河の船着き場',hospital:'診療所の地下',park:'宵町公園',roof:'雑居ビルの屋上',altar:'宵町稲荷'},
 vehicle:{name:'機材ワゴン',short:'高架下',parts:['key4','battery','tire'],helper:'sagawa',goal:'機材ワゴンで高架下の搬入路を抜ける',hint:'劇団の機材ワゴンを直せば、7日目に首都高の高架下の搬入路から街を出られる（鍵・バッテリー・タイヤ）。',txt:'スタンドの駐車場に停められた、劇団の機材ワゴンだ。鍵がなく、バッテリーは上がり、タイヤが一本パンクしている。',ok:'エンジンがかかった。……高架下の搬入路なら、抜けられる。',depart:'あなたは機材ワゴンに乗りこみ、高架下の暗い搬入路へハンドルを切った。'},
 rescue:{name:'救助ヘリ',place:'宵町公園',zone:[39,13,54,26],spot:[44,14],site:'park',perm:'dojima',need:'radioFixed',hint:'交番の無線を直して堂島巡査部長に頼むか、宵町第三ビルの衛星電話で、5日目までに要請する。7日目の12時〜15時に宵町公園へ。',okTxt:'「了解。七日目の正午、宵町公園に救助ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['mask','genpon'],txt:'ビルの谷間の宵町稲荷。狐の像のあいだに、小さな石の台がある。',lbl:'仮面を伏せ、原本の白い頁に名を書いて破る',pray:'蒼白の仮面を、石の台に伏せた。原本の最後の白い頁に、王の名を書き、破りとる。',fragName:'カルコサ祓詞',hint:'「眠れるものの名」を知ったうえで、宵町稲荷で祈る。原本を燃やしてしまうと、祈れない。祈りは一度きり。'},
 T:{oldbook:'古いお客さんの忘れものなんですけどね、こんな古い本。外国の字も混じってて。先生なら、読めます？',notice:'{I}がなくなったって、劇団の人がえらい剣幕で……。先生じゃ、ありませんよね？',deadline:'街頭スピーカーが鳴った。「……救助の要請受付は、本日までです……」',caught:'ホテルの前で倒れてたんですよ。手帳を握りしめて……。何があったんです？',glare:'ホテルの外の通りで、住人たちが、黄色い布を手に、こちらを見ている。'},
 async night(G,d){const S=G.S;if(d>=2&&d<=6&&!S.F.funsho){S.F['line'+d]=1;const L=YM_LINES(S)[d-2];await G.say('','手帳を開くと、白い頁に、書いた覚えのない台詞が一行、増えていた。あなたの筆跡だった。');await G.say('',L);G.note('line'+d,`${d}日目の夜、手帳に増えた台詞：${L}`);G.addDoc('techo');await G.sanLoss(1,'自分の筆跡の台詞')}},
 async morning(G,d){const S=G.S;
  if(d===2)await G.say('','街頭スピーカーが鳴った。「ガス漏れの復旧作業が続いています。住民の皆さまは、引き続き……」……ガスの匂いは、どこにもしない。');
  if(d===3)await G.say('','劇場の前に、人だかりができていた。消えた主宰の鷺沼が、劇場に戻ってきたらしい。白い仮面をつけて。');
  if(d===5)await G.say('','街じゅうの壁に、黄色い印が描かれていた。一晩のうちに、誰が描いたのか。');
  if(d===7&&!S.F.funsho)await G.say('','ホテルのドアの下に、一枚の紙が差しこまれていた。「本日、二十時開演。作者の席は、空けてございます」')},
 use:{
  async kama(G){const S=G.S;if(S.F.funsho){await G.say('','釜の火は、静かに燃えている。もう、黄色い煙は上がらない。');return}
   await G.say('','銭湯の大釜の焚き口。薪が、赤々と燃えている。');
   const n=S.items.copy||0,g=!!S.items.genpon;
   if(!g&&!n){await G.say('','……ここなら、何でも燃やせそうだ。');return}
   if(!g||n<3){await G.say('',`（原本と、台本の写し三冊を、すべて集めてから燃やしたほうがいい。いま持っているのは、原本${g?'1':'0'}冊、写し${n}冊）`);return}
   const c=await G.choose(['原本と写しを、すべて火にくべる','やめておく']);if(c)return;
   G.take('genpon');G.take('copy',n);S.F.funsho=1;await G.say('','原稿用紙の束を、焚き口に放りこんだ。炎が、黄色く燃えあがる。');await G.say('','炎の中で、紙が身をよじった。悲鳴のような音を立てて、台詞が一行ずつ、灰になっていく。');await G.say('','……手帳を開くと、書いた覚えのない台詞が、すべて消えていた。');G.gainSan(5);G.note('funsho','銭湯の釜で、『黄衣の王』の原本と写しをすべて燃やした')}
 },
 timer(G,d,min){const S=G.S;if(d===7&&min>=1200&&!S.F.curtain&&!S.F.funsho&&S.map==='theater'){S.F.curtain=1;return async()=>{
   await G.say('','二十時。客席の明かりが、ひとりでに落ちた。');await G.say('','満席だった。黄色い布をかぶった観客が、何百人も、身じろぎもせずに座っている。中央の席が、ひとつだけ空いている。');await G.say('','舞台の上で、鷺沼とカミラが、あなたを待っていた。');
   const c=await G.choose(['舞台に上がる','客席を抜けて、逃げる']);if(c===0)return G.ending('shumaku');
   await G.say('','背中で、何百人分のため息が聞こえた。');await G.sanLoss(4,'満席の客席')}}return null},
 guard:{name:'ガス会社の作業員',stop:'おい、そこで何をしてる！ ガス漏れの区域だぞ！',caught:'作業員たちに両腕をつかまれ、資材置き場の奥のコンテナに押しこめられた。\n\n「台本は、どこだ」\n\n答えられずにいると、男たちは顔を見合わせ、コンテナの扉を閉めた。外から、何かを流しこむ音がした。ガスの匂いがした。初めて、本物のガスの匂いだった。'},
 endings:[
  {id:'shumaku',t:'終幕',k:'変異',x:'あなたは、舞台に上がった。\n\nスポットライトが当たる。台詞は、すべて覚えていた。当然だ。書いたのは、あなたなのだから。\n\n第二幕の最後の頁――白紙だったはずの頁の台詞を、あなたは口にした。客席の何百人が、一斉に、黄色い布を取った。その下には、何もなかった。\n\n「仮面を、おとりなさい」とカミラが言った。\n\nあなたは、仮面などつけていなかった。\n\n――宵町劇場の『黄衣の王』は、いまも上演中だという。主演の王の名は、どこにも書かれていない。'},
  {id:'funsho',t:'焚書',k:'真エンド',base:['escape','heli','hide','slay'],cond:S=>!!S.F.funsho,x:'七日目の夜、劇場の幕は上がらなかった。\n\n封鎖が解けた朝、宵町の壁から、黄色い印が消えていた。不眠を訴える人は、一人もいなくなった。カミラは、自分がなぜ女優になったのかを、思い出せなくなっていた。\n\nあなたの手帳は、白いままだ。\n\n――ただ、ときどき、夢を見る。古い原稿用紙に、あなたの手が、何かを書いている夢。何を書いているのかは、目が覚めると忘れている。'}
 ],
 endTx:{
  escape:'機材ワゴンは、高架下の搬入路を抜けた。\n\nバックミラーの中で、宵町の空に、黒い星が昇っていた。劇場の屋根の上で、黄色い人影が、こちらに向かって、ゆっくりと一礼した。\n\n手帳を開くと、新しい台詞が一行、増えていた。「作者は、いずれ戻ってくる」',
  heli:'救助ヘリが、宵町公園を離れた。眼下で、劇場のネオンが黄色く瞬いている。\n\n劇場のまわりの通りを、黄色い布をかぶった人々が、列をなして入っていくのが見えた。',
  hide:'長い夜だった。どこか遠くで、拍手が一晩じゅう鳴りやまなかった。\n\n八日目の朝。外へ出ると、宵町は静まり返っていた。劇場の扉が開いていて、客席には、黄色い布だけが、何百枚も残されていた。',
  slay:'炎と硝煙の中で、黄衣の王は崩れ落ちた。仮面が、舞台の上で二つに割れた。\n\n夜明け。宵町の空から、黒い星が消えていた。壁の黄色い印は、雨で流れたように薄れていった。',
  seal:'原本の白い頁を破りとった瞬間、宵町じゅうの黄色い印が、一斉に色を失った。\n\n「書かれない幕は、上がらない」\n\n劇場の扉は、その夜、開かなかった。夜明け、稲荷の狐の首から、黄色い布が、風にさらわれて消えていった。',
  doom:'七日目の夜、宵町劇場の幕が上がった。\n\n観客は、宵町の住人すべてだった。翌朝、封鎖が解かれたとき、街には誰もいなかった。劇場の客席には、満員の黄色い布と、空いたままの席がひとつ。'
 }
});

/* ================================================================
   上級3　天見台学園都市（あまみだい）― 大学と天文台
   ================================================================ */
const AM_SEI=['白鳥','琴','鷲','蠍','射手','蛇'];
const AM_NOTES=['note1','note2','note3','note4','note5'];
K.addSC({id:'amami',tier:3,no:3,name:'天見台学園都市',kana:'あまみだい',sub:'失われた三年間の七日間',
 blurb:'目を覚ますと、知らない寮の部屋にいた。最後の記憶は三年前の春。学園都市は「集団健忘症」で封鎖されている。後輩だという青年が、あなたを「先輩」と呼ぶ。',
 place:'天見台',folk:'住人',homeName:'天見台学生寮',host:'komachi',
 intro:['目を覚ますと、知らない部屋の、知らないベッドの上にいた。','窓の外に、大きな白いドームが見える。机の上の身分証には、あなたの顔写真と、「天見台大学　天文学研究科　研究員」の文字。','最後に覚えているのは、三年前の春だ。それから先の記憶が、まるごと、ない。','テレビが言っている。天見台学園都市で、原因不明の「集団健忘症」が広がっている。都市は、七日間、封鎖される。\n\n――ドアの外で、誰かが叫んでいた。「先輩！ 先輩、戻ったんですか！」'],
 greet:[['sugiura','先輩……ですよね？ よかった、ちゃんと目を覚ました。……おれのこと、わかりますか？'],['sugiura','……そっか。わからないんだ。杉浦です。先輩の研究室の、後輩です。三年間、ずっと一緒に観測してたんですよ。'],['komachi','あら、目が覚めたのね。寮母の小町です。あなた、三年もこの寮にいたのよ。……一度も笑わない人だったけど。']],
 items:{charm:{n:'星図の護符',d:'講堂のオルガンに隠されていた、古い護符。眷属に捕まったとき、一度だけ退けてくれる。'},tape:{n:'原信号のテープ',d:'三年前に天文台が受信した「信号」を記録した磁気テープ。'},mirror:{n:'天見の主鏡',d:'天文台の最初の反射望遠鏡の主鏡。'},key5:{n:'四駆の鍵',d:'天文台の観測用の四輪駆動車の鍵。'}},
 stock:{gas:6,c4:14,plaster:6,spray:6,n2:6,flood:4,shells:16,can:6,ext:4},
 build(){
  const w=city('天見台学園都市','city',[36],[26]);
  rect(w,0,0,72,25,T.GRASS);rect(w,0,28,72,26,T.GRASS);
  const P=T.WALKW;MB.path(w,[[6,12],[66,12]],P,2);MB.path(w,[[6,40],[66,40]],P,2);MB.path(w,[[6,12],[6,52]],P,2);MB.path(w,[[64,12],[64,52]],P,2);MB.path(w,[[20,12],[20,40]],P);MB.path(w,[[52,12],[52,40]],P);MB.path(w,[[36,12],[36,4]],P,2);
  MB.ell(w,58,47,6,4,T.SEA,.04);MB.ell(w,36,34,7,3,T.PLAZA,0);
  walks(w);
  const B=o=>MB.bld(w,o);
  B({id:'tenmon',x:31,y:2,w:8,h:5,door:35,wall:'#ecebe6',roof:'#d8d8d8',to:'tenmon',name:'天見台天文台',fh:2});
  B({id:'kodo',x:10,y:14,w:9,h:4,door:14,wall:'#d8ccb0',roof:'#5a3a3a',to:'kodo',name:'大講堂',mark:'hall',fh:2});
  B({id:'honkan',x:22,y:15,w:7,h:4,door:25,wall:'#c8c0b0',roof:'#4a4a4a',to:'honkan',name:'管理棟',flat:1,fh:2});
  B({id:'library',x:42,y:14,w:9,h:4,door:46,wall:'#b8a890',roof:'#3a4a3a',to:'library',name:'附属図書館',flat:1,fh:2});
  B({id:'kouji',x:56,y:15,w:7,h:4,door:59,wall:'#8a8478',roof:'#4a4640',to:'kouji',name:'新研究棟の工事現場',flat:1});
  B({id:'dorm',x:8,y:29,w:9,h:6,door:12,wall:'#d8d0c0',roof:'#5a5a5a',to:'dorm',name:'天見台学生寮',mark:'apt',flat:1,fh:4,lit:1});
  B({id:'kenkyu',x:22,y:31,w:3,h:6,door:23,wall:'#c8ccd0',roof:'#4a5058',to:'kenkyu',name:'理学研究棟',flat:1,fh:4,lit:1});
  B({id:'hospital',x:50,y:29,w:11,h:6,door:55,wall:'#ecebe6',roof:'#4a8a90',to:'hospital',name:'天見台大学病院',mark:'hospital',flat:1,fh:4,lit:1});
  B({id:'coop',x:10,y:42,w:7,h:3,door:13,wall:'#f0ece0',roof:'#3a7a4a',to:'coop',name:'大学生協',mark:'store',flat:1,awn:'#2a8a5a'});
  B({id:'koban',x:22,y:43,w:4,h:3,door:23,wall:'#b9b3a2',roof:'#2e3c5e',to:'koban',name:'学園都市交番',mark:'police'});
  B({id:'garage',x:29,y:43,w:6,h:3,door:31,wall:'#8a8a80',roof:'#3a4a5a',to:'garage',name:'大学の車庫',mark:'ware',flat:1});
  B({id:'station',x:40,y:43,w:6,h:3,door:42,wall:'#c8ccd0',roof:'#5a6a7a',to:'subway',name:'新交通 天見台駅',mark:'station',flat:1});
  MB.link(w,CROADS,T.WALKW);
  for(const[x,y]of[[0,26],[0,27],[71,26],[71,27],[36,0],[37,0],[36,53],[37,53]])bar(w,x,y,'検疫のための封鎖柵。白い防護服の検疫官が、柵の向こうからこちらを見ている。');
  deco(w,46,6,'tower','電波望遠鏡。巨大な白い皿が、空のある一点を向いたまま、止まっている。');site(w,'tower',45,9);
  ob(w,{t:'warp',x:4,y:47,to:'sewer',tx:2,ty:2,dir:0,s:'manhole'});
  ob(w,{t:'vehicle',x:32,y:48,s:'car',solid:1,col:'#e8e4d8'});
  site(w,'cross',35,28);site(w,'park',30,33);site(w,'bay',58,42);doc(w,'plaque',41,9,'monument');
  for(const[x,y]of[[27,31],[44,31],[27,36],[44,36]])deco(w,x,y,'bench','中央緑地のベンチ。');for(const[x,y]of[[3,3],[8,5],[14,4],[60,4],[66,7],[3,20],[68,20],[2,38],[69,36],[48,50],[24,50],[68,50]])st(w,x,y,T.TREE);
  MB.area(w,26,0,50,11,'天文台の丘');MB.area(w,26,29,46,38,'中央緑地');MB.area(w,50,42,66,52,'調整池');MB.area(w,0,0,72,54,'天見台学園都市');
  MB.decorate(w,{trees:(x,y)=>x<4||x>67||y<3||y>50?.4:.04,rocks:0,keep:[[26,0,50,11],[26,29,46,38],[50,42,66,52],[28,46,36,50]],seed:31});
  const R=[];let m;
  // 学生寮（307号室と、寮の廊下）
  m=RM('dorm','天見台学生寮',18,11,T.WOOD,'#2a2420','#c8c0b0');rect(m,1,1,6,4,T.TATAMI);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,9);
  ob(m,{t:'bed',x:3,y:2,s:'bed',solid:1});doc(m,'idcard',2,4,'table');
  pzl(m,5,1,'drawer',{key:'sig',mode:'digits',n:4,done:'deskOpen',title:'机の引き出しの錠（4桁）',txt:'307号室の机。引き出しに、四桁の番号錠。小さな紙に、あなたの字で「あの日」。',ok:'引き出しが開いた。中に、大学ノートが一冊と、磁気テープ。ノートの表紙に、あなたの字で「1」。',reward:{items:{tape:1},docs:['note1','oki']},note:'307号室の机の引き出しを開け、ノートとテープを見つけた'});
  for(const x of[12,13])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});doc(m,'board',10,1,'board');R.push(m);
  // 天見台天文台（制御室と受信機室）
  m=RM('tenmon','天見台天文台',20,11,T.TILE,'#1a1e22','#c8ccd0');EX(m,10);rect(m,12,1,1,5,T.WALL);rect(m,13,5,6,1,T.WALL);
  ob(m,{t:'door',x:15,y:5,s:'door',solid:1,flag:'roomOpen',col:'#7a8a90',pad:1,pz:{key:'arrive',mode:'time',title:'受信機室の時計錠',txt:'受信機室の扉。電子錠の表示に「信号受信時刻を入力」。',ok:'ピッ――扉が開いた。中から、低い機械の唸りが聞こえる。',ng:'ブー、と低い音。',note:'天文台の受信機室を開けた'}});
  ob(m,{t:'script',fn:'device',x:16,y:2,s:'console',solid:1});doc(m,'note3',18,1,'desk');doc(m,'log',3,1,'board');
  ob(m,{t:'galtar',x:6,y:7,s:'telescope',solid:1});site(m,'altar',7,8);
  ob(m,{t:'relic',item:'mirror',x:9,y:1,s:'chest',solid:1,own:'mikuriya',txt:'天文台の最初の望遠鏡の主鏡が、ガラスケースに収められている。',takeLbl:'主鏡を持ち出す',theft:15,note:'天文台から天見の主鏡を持ち出した'});
  stock(m,1,4,'crate',{item:'flood',pool:'flood',own:'hoshina',giveTxt:'観測用の照明か？ 使ってくれ。'});hide(m,'tenmon_dome',1,9,'hatch');R.push(m);
  // 大講堂
  m=RM('kodo','大講堂',20,11,T.WOOD,'#1e1a18','#c8b898');EX(m,10);rect(m,2,1,16,3,T.WOOD);
  pzl(m,3,1,'organ',{key:'mel',mode:'notes',n:5,done:'organDone',title:'パイプオルガンを弾く（5音）',txt:'大講堂のパイプオルガン。譜面台は空っぽだ。',lbl:'弾いてみる',ok:'最後の音が講堂に響くと、パイプの一本から、古い護符がすべり落ちてきた。',reward:{items:{charm:1}},note:'講堂のオルガンで信号の旋律を弾き、護符を手に入れた'});
  site(m,'hall',10,2);stock(m,16,2,'crate',{item:'flood',pool:'flood',theft:2,txt:'舞台照明の予備がある。'});for(const x of[3,6,9,12,15])for(const y of[6,8])deco(m,x,y,'bench','講堂の座席。');R.push(m);
  // 管理棟
  m=RM('honkan','管理棟',16,9,T.CARPET,'#1a1a20','#c8c0b0');m.carpet='#3a3a4a';EX(m,8);
  doc(m,'gray',13,1,'drawer',{check:'鍵開け',ctxt:'学長代行の机の引き出し。鍵がかかっている。こじ開けてみる。'});doc(m,'grant',9,1,'desk');
  ob(m,{t:'rescue',x:2,y:1,s:'phone',solid:1,perm:null,txt2:'管理棟の衛星電話だ。',useSk:['電子工学','図書館','説得']});deco(m,5,1,'books','学長室の本棚。天文学の本に混じって、古いラテン語の本が一冊。');R.push(m);
  // 附属図書館
  m=RM('library','附属図書館',20,11,T.CARPET,'#1a1a1a','#b8a890');m.carpet='#3a4a3a';EX(m,10);
  pzl(m,17,1,'shrinebox',{key:'sei',mode:'symbols',n:4,opts:AM_SEI,done:'carrelOpen',title:'個人閲覧室のキャビネット',txt:'閉架書庫の奥の、あなたの名札のついた閲覧席。キャビネットに、星座を選ぶ錠がついている。',ok:'キャビネットが開いた。中に、ノートが一冊。表紙に、あなたの字で「2」。それと、古い巻物。',reward:{docs:['note2','f2']},note:'図書館の閲覧席のキャビネットを開けた'});
  doc(m,'news',3,1,'board');doc(m,'f1',8,1,'chest',{check:'図書館',ctxt:'貴重書の棚に、古い天文書の写本がある。読んでみる。'});hide(m,'library_stack',1,9,'bookcase');for(const x of[4,8,12])for(const y of[5,8])deco(m,x,y,'bookcase','書架。');R.push(m);
  // 理学研究棟（研究室とエレベーター）
  m=RM('kenkyu','理学研究棟',18,10,T.TILE,'#1e2024','#c8ccd0');EX(m,9);
  pzl(m,2,1,'locker',{key:'cyc',mode:'digits',n:3,done:'lockerOpen',title:'あなたのロッカー（3桁）',txt:'研究室のロッカー。あなたの名札がついている。三桁のダイヤル錠。',ok:'カチリ。中に、ノートが一冊。表紙に、あなたの字で「4」。巻物も一本、挟まっていた。',reward:{docs:['note4','f3']},note:'研究室のあなたのロッカーを開けた'});
  stock(m,6,1,'tank',{item:'n2',pool:'n2',theft:4,txt:'実験用の液体窒素のタンクがある。'});stock(m,9,1,'crate',{item:'plaster',pool:'plaster',n:2,theft:2,txt:'工作室の速乾石膏。'});ob(m,{t:'craft',x:12,y:1,s:'labdesk',solid:1,r:['igniter'],txt0:'工作室の作業台だ。'});
  doc(m,'kokuban',4,5,'board',{solid:1});lift(m,16,1,'roof',6,6);hide(m,'kenkyu_cold',16,7,'locker');R.push(m);
  m=RM('roof','研究棟の屋上',14,9,T.CONC,'#1c1e20','#6a6e72');lift(m,6,7,'kenkyu',15,2);site(m,'roof',3,3);deco(m,9,2,'telescope','学生用の小型望遠鏡。ドームの上の空に向けたまま。');R.push(m);
  // 大学病院
  m=RM('hospital','天見台大学病院',20,10,T.TILE,'#2b3134','#d8dcdc');EX(m,10);for(const x of[3,5,7,9])deco(m,x,1,'bed','健忘症の患者のベッド。患者は、天井の一点を見つめている。');
  ob(m,{t:'warp',x:1,y:7,to:'hb1',tx:2,ty:2,dir:3,s:'stairsD'});doc(m,'karte',16,1,'medshelf');m.patrols=[[[12,6],[18,6]]];R.push(m);
  m=RM('hb1','病院の地下',16,10,T.CONC,'#1a1e20','#5a6266',{dark:1});ob(m,{t:'warp',x:1,y:1,to:'hospital',tx:2,ty:7,dir:0,s:'stairsU'});site(m,'hospital',8,5);
  ob(m,{t:'repair',x:3,y:8,s:'gen',solid:1,flag:'genFixed',sk:['電気修理','機械修理'],txt:'病院の非常用発電機。止まっている。',ok:'発電機が唸りを上げた。',note:'大学病院の発電機を直した'});hide(m,'hb1_morgue',14,8,'locker');R.push(m);
  // 大学生協
  m=RM('coop','大学生協',14,8,T.TILE,'#2a2e2e','#e0e4e0');EX(m,7);for(const x of[9,10,11])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  stock(m,1,1,'shelfcan',{item:'can',pool:'can',own:'rina',giveTxt:'持っていってください。もう、配送も来ないし。'});stock(m,3,1,'shelfpaint',{item:'spray',pool:'spray',own:'rina',giveTxt:'燻煙剤ですか？ 寮の人がみんな買っていくんです。'});stock(m,5,1,'shelf',{item:'light',once:1,own:'rina'});stock(m,12,5,'gascan',{item:'ext',pool:'ext',theft:2,txt:'消火器が置いてある。'});R.push(m);
  // 交番
  m=RM('koban','学園都市交番',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'交番の無線機。検疫官が、回線を切っていったらしい。',ok:'配線をつなぎ直すと、本署の声が返ってきた。……新井巡査に頼めば、救助ヘリを呼べる。',note:'交番の無線を直した。新井に頼めば救助ヘリを呼べる（5日目まで）'});R.push(m);
  // 大学の車庫
  m=RM('garage','大学の車庫',16,9,T.CONC,'#1d1f20','#7a7e80');EX(m,8);
  stock(m,1,1,'gascan',{item:'gas',pool:'gas',theft:2});stock(m,3,1,'crate',{item:'battery',once:1,theft:3,txt:'予備のバッテリーがある。'});stock(m,5,1,'crate',{item:'tire',once:1,theft:2,txt:'四駆の予備タイヤがある。'});stock(m,7,1,'locker',{item:'key5',once:1,own:'hoshina',giveTxt:'四駆の鍵か。……ああ、いいよ。'});
  stock(m,13,1,'locker',{item:'shotgun',once:1,theft:15,txt:'射撃部の部室のロッカーに、クレー射撃用の散弾銃が保管されている。'});stock(m,13,5,'crate',{item:'shells',pool:'shells',n:8,theft:4,txt:'射撃部の散弾の箱。'});R.push(m);
  // 新研究棟の工事現場
  m=RM('kouji','新研究棟の工事現場',18,10,T.CONC,'#1d1f20','#8a8478');EX(m,9);stock(m,1,1,'milred',{item:'c4',pool:'c4',n:4,theft:15,txt:'「発破用」の木箱。工業用の爆薬だ。'});stock(m,4,1,'crate',{item:'plaster',pool:'plaster',n:2,theft:2});deco(m,10,1,'drill','止まったままのボーリングマシン。');m.patrols=[[[2,6],[15,6]]];R.push(m);
  // 新交通 天見台駅
  m=RM('subway','新交通 天見台駅',20,10,T.TILE,'#1a1e22','#8a9098',{dark:1});EX(m,10);rect(m,1,6,18,1,T.RAIL);rect(m,1,7,18,2,T.CONC);site(m,'subway',4,4);hide(m,'subway_room',17,1,'locker');R.push(m);
  // 下水道
  m=MB.mk('sewer','下水道',16,10,T.CAVEW,{dark:1,fl:T.CONC,wallTop:'#141614',wallFace:'#3a403a'});rect(m,1,1,14,8,T.CONC);rect(m,1,4,14,2,T.WATER);rect(m,7,4,2,2,T.BRIDGE);
  ob(m,{t:'warp',x:2,y:1,to:'world',tx:4,ty:48,dir:0,s:'stairsU'});m.entry=[2,2];site(m,'sewer',12,7);hide(m,'sewer_nook',14,1,'nook');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'dorm',x:3,y:3,dir:0},wake:{map:'dorm',x:3,y:3,dir:0},mobZone:[6,10,66,50],
 npcs:[
  {id:'sugiura',name:'院生・杉浦',role:'研究室の後輩',slots:['none'],rumor:false,warm:1,coldOK:1,map:'dorm',x:12,y:6,at:S=>S.day===1?['dorm',12,6,1]:['kenkyu',8,6,3],pal:pal('#f0d0b0','#2a1e18','#5a7aa0','#3a3a4a'),
   l:['……','……','……','……'],
   ld:['先輩……おかえりなさい、って言っていいのかな。','先輩は、三年前の春に、天文台で「信号」を解いたんです。その夜から、先輩は……少し、変わった。','先輩、あの三年間のこと、本当に何も覚えてないんですか？ 一緒に、毎晩、空を見てたのに。','研究室のロッカー、先輩の好きな数字です。……あ、覚えてないか。黒板の式の答えですよ。先輩、いつもそうしてた。','先輩のノートが、どこかにあと何冊かあるはずです。先輩は、何でもノートに書く人だったから。','……先輩。おれ、ずっと言えなかったことがあるんです。','今夜、天文台の受信機が、また動くって。……先輩、行かないでくださいね。'],
   topics:[{id:'note5',label:'「わたしのことを教えて」と頼む',when:(G,S)=>['note1','note2','note3','note4'].filter(k=>S.docs.includes(k)).length>=3,run:async(G,n)=>{await G.say(n.name,'……先輩のこと、ですか。');await G.say(n.name,'三年前の春の先輩は、よく笑う人でした。信号を受けた夜、先輩は受信機室にこもって、朝まで出てこなかった。出てきた先輩は、笑わなくなっていた。');await G.say(n.name,'その夜、先輩がおれに渡したものがあります。「もし、私が私じゃなくなったら、これを読ませて」って。……三年間、ずっと持ってた。');await G.say('','杉浦は、色あせたノートを差し出した。表紙に、あなたの字で「5」。');await G.readDoc('note5')}}]},
  {id:'komachi',name:'寮母・小町',role:'学生寮の寮母',slots:['host'],map:'dorm',x:13,y:2,food:1,foodTxt:'食堂の残りもの、おにぎりにしておいたわよ。',pal:pal('#f0d0b0','#8a8680','#8a6a5a','#4a4a3a'),
   l:['寮母の小町よ。困ったことがあったら、何でも言いなさい。','あなた、三年間、毎晩二時に出かけて、四時に帰ってきてたのよ。天文台のほうへ。','健忘症の子たちね、みんな、ある朝ふっと「戻ってくる」の。まるで、長い旅から帰ってきたみたいに。','……今日は、どこにも行かないでね。'],cold:'……ごめんなさいね。いまは、話す気分じゃないの。'},
  {id:'mikuriya',name:'学長代行・御厨',role:'学長代行・天文台長',slots:['elder'],map:'honkan',x:7,y:3,pal:pal('#e8c8a8','#e8e8e0','#3a3a3a','#2a2a2a',{inner:'#c8c8c8',coat:1}),
   l:['学長代行の御厨です。……君が「戻った」と聞いて、驚いたよ。','三年前、君が解いた信号は、人類の歴史を変える発見だった。……そのはずだった。','信号の送り主は、時間の向こう側にいる。彼らは、学びに来るのだ。人の体を借りて。','今夜、信号が、もう一度届く。'],cold:'……君に話すことは、もう何もない。'},
  {id:'serizawa',name:'医師・芹沢',role:'大学病院の医師',slots:['medic'],map:'hospital',x:12,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#3a3330','#e6e4dc','#555555',{inner:'#4a8a6a',coat:1}),
   l:['医師の芹沢です。健忘症の患者は、もう二百人を超えました。','奇妙なのは、患者がみな、自分の筆跡が変わっていると訴えることです。三年分のノートの字が、自分の字じゃないと。','患者たちが、同じ夢の話をするんです。巨大な図書館と、円錐形の司書たち。','今夜は、病院を開けておきます。'],cold:'……すみません、患者さんが待っているので。'},
  {id:'arai',name:'巡査・新井',role:'学園都市の巡査',slots:['law'],map:'koban',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['新井です。……検疫官の人たちが、交番の無線を勝手に切っていったんです。','健忘症が伝染るなんて、聞いたことないですよ。','夜中の二時になると、何人もの学生が、天文台のほうへ歩いていくんです。目を開けたまま、眠ってるみたいに。','今夜で、封鎖が終わるはずです。'],cold:'……あまり、出歩かないでください。'},
  {id:'rina',name:'店員・リナ',role:'生協の店員',slots:['shop'],map:'coop',x:10,y:2,present:S=>S.min<1200,pal:pal('#f4d8c0','#5a3a24','#2a8a5a','#3a3a44'),
   l:['いらっしゃいませ。生協、開けてますよ。……ほかにやることないし。','わたしも、半年ぶんくらい、記憶が飛んでるんです。気づいたら、知らないレシートがいっぱい。','レシートの字が、わたしの字じゃないの。……こわくない？','今日で、封鎖が解けるんですよね。'],cold:'……もう、閉めますね。'},
  {id:'hoshina',name:'技官・保科',role:'天文台の技官',slots:['worker'],map:'tenmon',x:6,y:3,pal:pal('#d8a878','#3a3a3a','#4a5a6a','#2a3a4a',{hat:'#3a3a3a'}),
   l:['技官の保科です。君の三年間の観測は、全部、おれが手伝ったんだ。','受信機室の錠は、信号を受けた時刻に合わせてある。君が自分で設定したんだぞ。','あの皿は、三年前から、空のある一点を向いたまま動かない。……動かせないんだ。','今夜、受信機が、また動く。'],cold:'……悪いが、いまは観測中だ。',
   topics:[{id:'car',label:'四駆のことを相談する',run:async(G,n)=>{await G.say(n.name,'観測用の四駆か。車庫にある。鍵は車庫のロッカー、バッテリーとタイヤも車庫に換えがある。');await G.say(n.name,'検疫の柵は、山側の観測道路だけ、手薄なんだ。……出るつもりなら、直すときは手を貸すよ。');G.note('car','観測用の四駆：鍵・バッテリー・タイヤは大学の車庫')}}]},
  {id:'yasaka',name:'学生・八坂',role:'「戻ってきた」学生',slots:['odd'],map:'world',x:30,y:36,present:S=>S.min<1260,hint:'hide',hintTxt:'……あいつらが来たら、「{H}」に隠れな。あそこは、信号が届かない。',pal:pal('#e0c0a0','#1a1a1a','#8a3a3a','#2a2a2a'),
   l:['おれ？ おれも「戻ってきた」組だよ。一年半ぶんな。','覚えてるんだ、少しだけ。おれの体を使ってたやつは、すごく静かで、すごく賢かった。おれの代わりに、論文を三本も書いてた。','そいつらは、自分たちの本当の時代では、円錐形の体をしてるらしい。夢で見たんだ。','……今夜、あいつらが、一斉に戻ってくる。'],cold:'……'},
  {id:'hikawa',name:'検疫官・氷川',role:'厚生省の検疫官',slots:['guard'],map:'world',x:36,y:24,present:S=>S.min<1200,pal:pal('#e0c0a0','#2a2a2a','#e8e8e8','#d8d8d8',{inner:'#e8e8e8',coat:1}),
   l:['検疫官の氷川です。病院と工事現場には、近づかないでください。','……あなたが、最初の「健忘症患者」ですね。三年前の。','記録によれば、あなたは自分の意思で、体を貸した。','今夜、すべて終わります。'],cold:'……隔離の対象になりますよ。'}
 ],
 docs:{
  idcard:{t:'あなたの身分証',x:'天見台大学　理学研究科（天文学）　研究員\n\n顔写真は、たしかにあなただ。けれど、写真のあなたは、見たことのない、静かな顔をしている。\n\n発行日は、三年前の春。'},
  board:{t:'寮の掲示板',x:'【寮生の皆さんへ】\n集団健忘症の発生にともない、天見台学園都市は七日間封鎖されます。\n\n夜間の外出は控えてください。とくに、深夜二時以降に天文台へ向かう寮生を見かけたら、寮母まで。'},
  plaque:{t:'天文台の記念碑',x:'天見台天文台　電波望遠鏡\n\n三年前の{SIGK}、本望遠鏡は、白鳥座の方向より、人工的なものと思われる信号を受信した。\n\n信号の解読は、当時の研究員によってなされた。'},
  log:{t:'天文台の観測日誌',x:'三年前の{SIGK}。\n\n{ARRK}、受信機が異常な信号をとらえる。信号は{CYCK}秒の周期で繰り返された。\n\n担当の研究員が、徹夜で解読にあたる。朝、研究員は受信機室から出てきて、「彼らは、来たがっている」とだけ言った。'},
  news:{t:'三年前の新聞',x:'天見台天文台、宇宙からの信号を受信か\n\n天見台天文台は、白鳥座の方向から周期的な電波信号を受信したと発表した。研究チームによると、信号の発信源は「空の上を、星座から星座へ、ゆっくりと移動していった」という。\n\n移動の順――{SEI}。'},
  kokuban:{t:'研究室の黒板',x:'黒板に、あなたの字で式が書いてある。三年間、誰も消さなかったらしい。\n\n「信号の周期 T = {CYCK} 秒」\n\nその下に、別の字で。「先輩のロッカーは、この数字」――杉浦の字だ。'},
  karte:{t:'健忘症患者のカルテ',x:'集団健忘症　患者一覧（抜粋）\n\n失われた期間は、患者によって半年から三年。\n全員、失った期間に書いたノートの筆跡が、本人のものと一致しない。\n全員、失った期間の終わりに、深夜の天文台で目撃されている。\n\n最初の患者：三年前の春。天文学研究科の研究員。――あなたの名前。'},
  grant:{t:'研究助成の書類',x:'天見台天文台　信号解読プロジェクト\n\n助成：灰谷財団\n\n「解読者の安全については、財団は一切の責任を負わない。解読者の体は、解読の対価として、先方にお貸しするものとする」'},
  oki:{t:'書き置き',x:'引き出しの奥の、一枚の紙。あなたの筆跡。\n\n「七日目に、私は戻ってくる。\n　この体は、よく馴染んだ。この街の仕事も、まだ終わっていない。\n　怖がらなくていい。あなたは、眠っているだけでいい」'},
  note1:{t:'研究ノート1',x:'三年前の春の、あなたの字。\n\n「信号を解いた。これは言葉だ。時間の向こう側から、『学びたい』と言っている。\n　彼らは、体を借りて、この時代を学ぶ。借りられた者は、そのあいだ、彼らの時代の図書館で暮らす。\n　……面白い。私は、応えてみようと思う」'},
  note2:{t:'研究ノート2',x:'あなたの字だが、少し筆跡が違う。\n\n「この時代の空は、狭い。けれど、美しい。\n　信号を音にすると、こうなる――{MEL}\n　この街の地下で、何かが目を覚ましかけている。私は、それを見張るために来た」'},
  note3:{t:'研究ノート3',x:'受信機室に置かれていたノート。筆跡は、もう完全に、あなたの字ではない。\n\n「三年かけて、装置は完成した。七日目の夜、私は仲間たちとともに戻り、この街の地下のものを、ふたたび眠らせる。\n　そのためには、この体が要る。持ち主には、申し訳ないと思っている」'},
  note4:{t:'研究ノート4',x:'ロッカーのノート。あなたの字と、別の字が、交互に書かれている。\n\n「（あなたの字）返して。私の体を、返して」\n「（別の字）すまない。あと少しだけ」\n「（あなたの字）杉浦くんが、泣いていた」\n「（別の字）……彼には、よくしてもらった」'},
  note5:{t:'研究ノート5',x:'色あせたノート。表紙の字は、三年前の、あなた自身の字だ。\n\n「杉浦くんへ。\n　もし私が私じゃなくなったら、これを読ませて。\n\n　私は、自分で選んだ。怖くなかったと言えば嘘になる。でも、知りたかった。\n　戻ってきた私が、この三年間を取り戻したいと思ったら、受信機室の装置を使って。装置は、記憶も運べる。\n　それから――ありがとう。ずっと、言えなかったから」'},
  f1:{t:'星界祓詞（一）',x:'貴重書の棚の、古い天文書の写本。\n\n空の向こうより来たるものは、空を映す鏡と、空の声を記したる物とをそろえ、星を見る場所にて祈れば、還る。'},
  f2:{t:'星界祓詞（二）',x:'鏡に空を映し、空の声を逆さに鳴らせ。眠れるものの名を三たび告げ、星の還るを待て。'},
  f3:{t:'星界祓詞（三）',x:'祈りは一度きり。体を貸したる者の祈りは、よく届く。'},
  gray:{t:'灰色の頁（九）',x:'引き出しの奥に、灰色の写真立て。三年前の春の夜、天文台の受信機室の前で撮られた写真。\n\nまだ笑っている、三年前のあなた。その隣に、灰色の背広の男が立って、あなたの肩に手を置いている。\n\n裏に、万年筆で。\n「ご案内しました。いい旅を。――お帰りの際には、またお迎えにあがります。　灰谷」'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),t=timeAns(rnd,kj,'午前'),cyc=100+rnd(800);return{sig:d.v,sigK:d.k,arrive:t.v,arriveK:t.k,cyc:String(cyc),cycK:kj(cyc),sei:shuf(AM_SEI.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{SIGK:z.sigK,ARRK:z.arriveK,CYCK:z.cycK,SEI:z.sei.join('、'),MEL:z.mel.join('　')}},
 hides:{tenmon_dome:['天文台のドームの回転台の下','回転台の下から、受信機の唸りが響いてくる。ここはだめだ。'],library_stack:['図書館の閉架書庫','閉架書庫の奥で、誰かがページをめくる音がする。'],kenkyu_cold:['研究棟の低温室','低温室は、液体窒素の霧で満ちている。息ができない。'],hb1_morgue:['病院の地下の霊安室','霊安室の引き出しの中で、誰かが寝返りを打った。'],subway_room:['新交通の駅員室','駅員室の扉は、外から鍵がかけられている。'],sewer_nook:['下水道の点検口','点検口の奥は、ぬるい水であふれている。']},
 sites:{tower:'電波望遠鏡の下',subway:'新交通 天見台駅のホーム',sewer:'下水道の合流点',cross:'学園中央交差点',hall:'大講堂の舞台',bay:'調整池の岸',hospital:'大学病院の地下',park:'中央緑地',roof:'研究棟の屋上',altar:'天文台の旧望遠鏡'},
 vehicle:{name:'観測用の四駆',short:'観測道路',parts:['key5','battery','tire'],helper:'hoshina',goal:'観測用の四駆で、山側の観測道路を抜ける',hint:'大学の車庫の前の四駆を直せば、7日目に山側の観測道路から街を出られる（鍵・バッテリー・タイヤ）。',txt:'天文台の観測用の四輪駆動車だ。鍵がなく、バッテリーは上がり、タイヤが一本パンクしている。',ok:'エンジンがかかった。……山側の観測道路なら、抜けられる。',depart:'あなたは四駆に乗りこみ、山側の観測道路へハンドルを切った。'},
 rescue:{name:'救助ヘリ',place:'中央緑地',zone:[26,29,46,38],spot:[34,30],site:'park',perm:'arai',need:'radioFixed',hint:'交番の無線を直して新井巡査に頼むか、管理棟の衛星電話で、5日目までに要請する。7日目の12時〜15時に中央緑地へ。',okTxt:'「了解。七日目の正午、学園都市の中央緑地に救助ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['mirror','tape'],txt:'天文台の床に据えられた、明治の反射望遠鏡の架台。鏡を据える台座が、空っぽになっている。',lbl:'主鏡を架台に据え、信号のテープを逆さに鳴らす',pray:'主鏡を架台に据えた。鏡に、ドームの隙間の夜空が映る。テープを逆さに回すと、三年前の信号が、逆向きに鳴りはじめた。',fragName:'星界祓詞',hint:'「眠れるものの名」を知ったうえで、天文台の旧望遠鏡の架台で祈る。祈りは一度きり。'},
 T:{oldbook:'図書館の除籍本の山から、こんな古い本が出てきたんですって。ラテン語かしら。あなた、読める？',notice:'{I}がなくなったって、学長代行がたいへんな剣幕で……。あなたじゃないわよね？',deadline:'学内放送が鳴った。「……救助の要請受付は、本日までです……」',caught:'寮の玄関で倒れてたのよ。……また、知らない字で何か書いてたわ。',glare:'寮の窓の外で、学生たちが、無表情にこちらを見上げている。'},
 async morning(G,d){const S=G.S;
  if(d>=2&&d<=6){const n=[0,0,214,260,341,455,612][d];await G.say('',`学内放送が鳴った。「集団健忘症の患者は、${n}名となりました……」`)}
  if(d===3)await G.say('','寮の食堂で、学生がひとり、急に箸を落とした。「……ここ、どこだ？」――また一人、「戻ってきた」らしい。');
  if(d===6){await G.say('','洗面所の鏡に映ったあなたの顔が、一瞬、知らない静かな表情を浮かべた。');await G.sanLoss(2,'鏡の中の、静かな顔')}},
 async night(G,d){if(d===3){await G.say('','夜中に目を覚ますと、机の上に、見覚えのないメモがあった。あなたの筆跡だった。');await G.say('','「怖がらなくていい。七日目に、私は戻る」');G.note('n3','あなたの筆跡のメモ：「七日目に、私は戻る」')}
  if(d===5){await G.say('','夢を見た。巨大な図書館。本棚のあいだを、円錐形の司書たちが行き交っている。ひとりが、あなたに気づいて、こちらを向いた。……懐かしい、と思った。');G.note('n5','夢の中の図書館で、円錐形の司書が、あなたを知っているようだった')}},
 use:{
  async device(G){const S=G.S,all=AM_NOTES.every(k=>S.docs.includes(k));
   await G.say('','受信機室の奥に、見たことのない装置があった。真空管と銅線と、名前のわからない部品。三年間、誰かが――あなたの体が――組み上げたものだ。');
   const O=[];
   if(all&&!S.F.memory)O.push(['装置を使って、三年分の記憶を取り戻す',async()=>{S.F.memory=1;await G.say('','ヘッドホンをつけ、スイッチを入れた。');await G.say('','――図書館。円錐形の司書たち。この時代の新聞を読む、静かな日々。杉浦の笑い声。毎晩の観測。地下で目を覚ましかけているものへの、深い恐れ。');await G.say('','それは、あなたの三年間だった。あなたではない誰かが、あなたの体で過ごした三年間。……いまは、あなたのものだ。');G.gainSan(8);S.known=true;G.note('memory','装置で、三年分の記憶を取り戻した。地下のものの名も知った：'+G.B.n)}]);
   if(S.day===7&&S.min>=1080)O.push(['信号に応え、旅人を迎え入れる',async()=>G.ending('kikan')]);
   if(!O.length){await G.say('','装置は、低く唸っている。……いまは、どう使えばいいのかわからない。');if(!all)await G.say('','（あなたのノートを、ぜんぶ読めば、わかるかもしれない）');return}
   O.push(['何もしない',async()=>{}]);await G.menuChoice(O)}
 },
 guard:{name:'検疫官',stop:'そこのあなた！ 動かないで！ 隔離区域です！',caught:'白い防護服の検疫官たちに囲まれ、病院の隔離病棟に入れられた。\n\n「最初の患者が、自分から来てくれるとは」\n\nベッドに縛りつけられ、頭に金属の輪をはめられた。七日目の夜、輪が低く唸りはじめた。頭の中で、誰かがページをめくった。'},
 endings:[
  {id:'kikan',t:'旅人の帰還',k:'変異',x:'あなたは、装置のヘッドホンをつけた。\n\n「ありがとう」と、頭の中で、静かな声がした。「あなたは、眠っているだけでいい」\n\n――七日目の夜、天見台学園都市の地下で目を覚ましかけていたものは、ふたたび眠りについた。円錐形の司書たちは、仕事をきちんと終えたのだ。\n\n八日目の朝、杉浦は、研究室で「先輩」に会った。先輩は、静かに微笑んで言った。「おはよう、杉浦くん。今日も、観測をしよう」\n\n杉浦は、笑い返そうとして、できなかった。'},
  {id:'sannen',t:'三年分の私',k:'真エンド',base:['escape','heli','hide','seal','slay'],cond:S=>!!S.F.memory,x:'封鎖が解けた朝、あなたは研究室の窓を開けた。\n\n三年分の記憶は、まだ少し、他人の日記のようだ。けれど、夜空を見上げる癖も、杉浦の淹れるまずいコーヒーの味も、ちゃんと、あなたの中にある。\n\n「先輩」と、杉浦が言った。\n\n「……ただいま」と、あなたは言った。三年ぶりに、笑って。\n\n電波望遠鏡の白い皿が、ゆっくりと、別の空へ向きを変えはじめた。'}
 ],
 endTx:{
  escape:'四駆は、山側の観測道路を登りきった。\n\n峠から振り返ると、天見台の白いドームが、月明かりの中に浮かんでいた。電波望遠鏡の皿が、ゆっくりと、こちらを向いた気がした。\n\nポケットの中で、身分証の写真のあなたが、知らない顔で微笑んでいた。',
  heli:'救助ヘリが、中央緑地を離れた。眼下の学園都市で、何百人もの学生が、天文台へ向かって、ゆっくりと歩いていくのが見えた。\n\nその中に、杉浦の姿があった気がした。',
  hide:'長い夜だった。外を、たくさんの静かな足音が、天文台のほうへ通りすぎていった。\n\n八日目の朝。学園都市は静かだった。健忘症の患者は、一晩で千人を超えた。誰も、自分が何を忘れたのかを、覚えていなかった。',
  slay:'それは、地の底へ崩れ落ちていった。受信機の唸りが、ぴたりと止んだ。\n\n夜明け。電波望遠鏡の皿が、三年ぶりに、軋みながら向きを変えた。杉浦が、ドームの前で、空を見上げて泣いていた。',
  seal:'逆さに鳴らした信号が、ドームの中で、長く尾を引いて消えていった。\n\n鏡の中の夜空から、何かが、遠ざかっていく。\n\n夜明け、学内放送が告げた。「本日、健忘症の新しい患者は、確認されませんでした」',
  doom:'七日目の夜、天見台学園都市の地下で、それが目を覚ました。\n\n翌朝、封鎖が解かれたとき、学園都市の住人は、ひとり残らず「健忘症」になっていた。誰も、自分の名前を覚えていなかった。電波望遠鏡だけが、空の一点を向いたまま、信号を送りつづけていた。'
 }
});

/* ================================================================
   上級4　月見台団地（つきみだい）― 団地の魔法陣
   ================================================================ */
const TM_IN=['円','十字','三角','四角','渦','点'];
K.addSC({id:'tsukimi',tier:3,no:4,name:'月見台団地',kana:'つきみだい',sub:'四十九号棟の七日間',
 blurb:'昭和四十年に建った四十八棟の巨大団地。陥没事故で孤立したその夜から、あなたの泊まる「四十九号棟」は、住人の誰にも見えていないらしい。',
 place:'月見台団地',folk:'住人',homeName:'四十九号棟',host:'tabata',
 intro:['昭和四十年、郊外の丘に、四十八棟の巨大な団地が建った。月見台団地。設計したのは、若い建築家・瀬尾黎二だった。','六十年後のいま、住人の多くは年老い、空き部屋が増えた。あなたは、灰谷という男の仲介で、その一室を一週間だけ借りることになった。「四十九号棟の、十二階です。眺めがいいですよ」','その夜、団地へ通じる四本の道路が、同時に陥没した。団地は、丘の上で孤立した。\n\n――復旧まで、七日。','翌朝、エレベーターの階数表示を見て、あなたは首をかしげた。１から１２までのボタンの上に、何も書かれていない、もうひとつのボタンがあった。'],
 greet:[['tabata','おはようございます。四十九号棟の管理人の、田畑です。……道路が、陥没したそうですね。'],['tabata','ここの暮らしには、ちょっとした決まりがあります。朝六時半のラジオ体操と、夕方の団地の歌。……それだけ守っていれば、何も起きませんよ。']],
 items:{charm:{n:'団地の護符',d:'集会所のオルガンに隠されていた、古い護符。眷属に捕まったとき、一度だけ退けてくれる。'},compass:{n:'黎二のコンパス',d:'設計者・瀬尾黎二が使っていた製図用のコンパス。'},teiso:{n:'定礎の銘板',d:'給水塔の礎石にはめこまれていた銅の銘板。裏に、印が刻まれている。'}},
 stock:{gas:6,c4:14,plaster:6,spray:6,n2:4,flood:4,shells:16,can:6,ext:4},
 build(){
  const w=MB.world('world','月見台団地',72,54,T.GRASS,'city');
  rect(w,0,24,72,2,T.ROAD);rect(w,34,0,2,54,T.ROAD);
  const P=T.WALKW;for(const y of[9,19,35,47])MB.path(w,[[1,y],[70,y]],P);for(const x of[11,21,46,56])MB.path(w,[[x,1],[x,52]],P);
  for(const[x,y]of[[0,24],[70,24],[34,0],[34,52]])rect(w,x,y,2,2,T.VOID);
  rect(w,38,27,19,12,T.GRASS);MB.ell(w,63,33,4,3,T.SEA,.04);
  {const s=w.t.slice(),W=72;for(let y=0;y<54;y++)for(let x=0;x<72;x++){if(s[y*W+x]!==T.GRASS)continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<72&&yy<54&&s[yy*W+xx]===T.ROAD){w.t[y*W+x]=T.WALKW;break}}}}
  const B=o=>MB.bld(w,o);let num=2;
  const apt=(x,y,o)=>B(Object.assign({id:'a'+x+'_'+y,x,y,w:8,h:4,door:-99,nolink:1,wall:'#d8d4c8',roof:'#8a8a80',mark:'apt',flat:1,fh:3,lit:1,txt:`${num++}号棟。窓の明かりが、規則正しく並んでいる。`},o||{}));
  B({id:'chizuru',x:3,y:3,w:8,h:4,door:6,wall:'#d8d4c8',roof:'#8a8a80',mark:'apt',flat:1,fh:3,lit:1,to:'chizuru',name:'1号棟'});
  apt(13,3);apt(23,3);
  B({id:'b49',x:38,y:1,w:8,h:6,door:41,wall:'#3a3a42',roof:'#18181c',mark:'apt',flat:1,fh:5,lit:1,to:'b49',name:'四十九号棟'});
  apt(48,3);apt(58,3);
  B({id:'sudo',x:3,y:13,w:8,h:4,door:6,wall:'#d8d4c8',roof:'#8a8a80',mark:'apt',flat:1,fh:3,lit:1,to:'sudo',name:'23号棟'});
  apt(13,13);
  B({id:'clinic',x:23,y:13,w:6,h:3,door:25,wall:'#e8e4d8',roof:'#3f8a90',to:'clinic',name:'団地診療所',mark:'clinic',flat:1});
  B({id:'koban',x:23,y:18,w:4,h:3,door:24,wall:'#b9b3a2',roof:'#2e3c5e',to:'koban',name:'月見台交番',mark:'police'});
  B({id:'office',x:38,y:13,w:6,h:3,door:40,wall:'#c8c4b8',roof:'#4a4a4a',to:'office',name:'団地管理事務所',flat:1});
  B({id:'shukai',x:48,y:13,w:8,h:4,door:51,wall:'#d8ccb0',roof:'#6a4a3a',to:'shukai',name:'月見台集会所',mark:'hall',fh:2});
  B({id:'kyusui',x:60,y:13,w:3,h:3,door:61,wall:'#d8d8d0',roof:'#8a8a80',tower:1,to:'kyusui',name:'給水塔'});
  B({id:'nikuya',x:3,y:28,w:5,h:3,door:5,wall:'#e8e0c8',roof:'#c84a3a',to:'nikuya',name:'月見台商店街・肉の菊屋',mark:'store',awn:'#c84a3a'});
  B({id:'drug',x:9,y:28,w:5,h:3,door:11,wall:'#f0f0ec',roof:'#2a6aa8',to:'drug',name:'月見台薬局',mark:'store',awn:'#2a6aa8'});
  apt(16,28);apt(25,28);apt(3,40);
  B({id:'koji',x:13,y:40,w:8,h:4,door:16,wall:'#8a8478',roof:'#4a4640',to:'koji',name:'陥没補修の資材置き場',flat:1});
  apt(23,40);apt(38,40);apt(48,40);apt(58,40);
  B({id:'kyodo',x:27,y:48,w:4,h:3,door:28,wall:'#8a8e90',roof:'#4a4e52',to:'kyodo',name:'共同溝の入口',flat:1});
  MB.link(w,[T.ROAD,T.WALKW,T.PLAZA],T.WALKW);
  for(const[x,y]of[[2,24],[2,25],[69,24],[69,25],[34,2],[35,2],[34,51],[35,51]])bar(w,x,y,'道路の陥没。穴の底が見えない。');
  ob(w,{t:'warp',x:31,y:37,to:'sewer',tx:2,ty:2,dir:0,s:'manhole'});
  ob(w,{t:'vehicle',x:16,y:33,s:'truck',solid:1,col:'#e8e4d8'});ob(w,{t:'vehicle',x:17,y:33,solid:1});
  ob(w,{t:'galtar',x:47,y:32,s:'monument',solid:1});site(w,'altar',48,33);
  site(w,'tower',62,17);site(w,'cross',33,23);site(w,'park',42,30);site(w,'bay',58,33);doc(w,'teisoban',59,17,'sign');doc(w,'keiji',37,27,'board');
  for(const[x,y]of[[40,28],[54,28],[40,37],[54,37]])deco(w,x,y,'bench','広場のベンチ。');deco(w,44,36,'gate','ブランコ。誰も乗っていないのに、ゆっくり揺れている。');
  MB.area(w,38,27,56,38,'中央広場');MB.area(w,58,29,68,37,'調整池');MB.area(w,37,0,46,8,'四十九号棟');MB.area(w,0,0,72,54,'月見台団地');
  w.dark=0;
  const R=[];let m;
  // 四十九号棟（ロビーと、あなたの部屋）
  m=RM('b49','四十九号棟',18,11,T.TILE,'#18181c','#5a5a62');rect(m,1,1,6,4,T.WOOD);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,9);
  ob(m,{t:'futon',x:3,y:2,s:'futon',solid:1});doc(m,'keiyaku',5,1,'table');deco(m,2,4,'tv','ブラウン管のテレビ。どのチャンネルも、昭和四十年のニュースを流している。');
  for(const x of[12,13])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});ob(m,{t:'script',fn:'lift49',x:16,y:1,s:'elevator',solid:1});deco(m,10,1,'board','集合ポスト。名札は、あなたの部屋の分しかない。');R.push(m);
  // 十三階
  m=RM('f13','四十九号棟　十三階',26,7,T.CARPET,'#0e0e12','#3a3a44',{dark:1});m.carpet='#2a1a1a';
  ob(m,{t:'warp',x:1,y:3,to:'b49',tx:15,ty:2,dir:3,s:'elevator'});ob(m,{t:'script',fn:'d1301',x:24,y:3,s:'door',solid:1});
  for(const x of[5,9,13,17,21])deco(m,x,1,'door','鉄の扉。表札は、どれも空白だ。');for(const x of[7,11,15,19])deco(m,x,5,'lamp','廊下の電灯。昭和の型だ。');R.push(m);
  // 1号棟（千鶴の部屋）と屋上
  m=RM('chizuru','1号棟　瀬尾家',16,9,T.TATAMI,'#211a17','#8a7a62');EX(m,8);
  ob(m,{t:'relic',item:'compass',x:2,y:1,s:'desk',solid:1,own:'chizuru',txt:'製図机の上に、古いコンパスが置かれている。六十年、誰も動かしていないらしい。',takeLbl:'コンパスを持ち出す',theft:15,note:'千鶴の部屋から黎二のコンパスを持ち出した'});
  pzl(m,6,1,'shrinebox',{key:'in',mode:'symbols',n:4,opts:TM_IN,done:'boxOpen',title:'黎二の文箱',txt:'黎二の遺した文箱。蓋に、六つの印を押す仕掛けがある。千鶴は「開け方は、あの人しか知らないの」と言っていた。',ok:'カタリ。蓋が開いた。中に、千鶴あての封筒と、巻物が一本。',reward:{docs:['reiji','f2']},note:'黎二の文箱を開けた'});
  deco(m,10,1,'shrinealtar','仏壇。遺影はない。花だけが、新しい。');lift(m,14,1,'okujo',6,6);R.push(m);
  m=RM('okujo','1号棟の屋上',14,9,T.CONC,'#1c1e20','#6a6e72');lift(m,6,7,'chizuru',13,2);site(m,'roof',3,3);hide(m,'okujo_tank',11,2,'tank');deco(m,8,1,'tank','給水タンク。');R.push(m);
  // 23号棟（須藤の部屋）
  m=RM('sudo','23号棟　須藤の部屋',12,8,T.TATAMI,'#211a17','#7a6a52');EX(m,6);
  stock(m,1,1,'locker',{item:'shotgun',once:1,own:'sudo',perm:'gunOK',perk:'farm',giveTxt:'……猟友会のころの散弾銃だ。持っていけ。'});stock(m,3,1,'crate',{item:'shells',pool:'shells',n:8,own:'sudo',perm:'gunOK'});
  doc(m,'kazoe',7,1,'desk');hide(m,'sudo_oshi',10,5,'locker');R.push(m);
  // 団地管理事務所
  m=RM('office','団地管理事務所',16,9,T.TILE,'#1e2024','#c8c4b8');EX(m,8);
  pzl(m,13,1,'safe',{key:'tei',mode:'digits',n:4,done:'safeOpen',title:'図面庫の金庫（4桁）',txt:'図面庫の古い金庫。四桁の番号。「定礎の日」と札が下がっている。',ok:'金庫が開いた。中に、黄ばんだ青焼きの図面と、古い巻物。',reward:{docs:['zumen','f1']},note:'管理事務所の図面庫を開けた'});
  doc(m,'gray',10,1,'drawer',{check:'鍵開け',ctxt:'事務長の机の引き出し。鍵がかかっている。こじ開けてみる。'});ob(m,{t:'rescue',x:2,y:1,s:'phone',solid:1,perm:null,txt2:'事務所の非常用の衛星電話だ。',useSk:['電子工学','図書館','説得']});R.push(m);
  // 集会所
  m=RM('shukai','月見台集会所',20,11,T.WOOD,'#1e1a18','#c8b898');EX(m,10);rect(m,2,1,16,3,T.WOOD);
  pzl(m,3,1,'organ',{key:'mel',mode:'notes',n:5,done:'organDone',title:'オルガンを弾く（5音）',txt:'集会所の足踏みオルガン。夕方の「団地の歌」は、これで録音したらしい。',lbl:'弾いてみる',ok:'最後の音が消えると、オルガンの裏板が外れた。古い護符が、貼りつけてあった。',reward:{items:{charm:1}},note:'集会所のオルガンで団地の歌を弾き、護符を手に入れた'});
  site(m,'hall',10,2);hide(m,'shukai_stage',17,2,'hatch');doc(m,'danchika',7,1,'board');doc(m,'sekkei',14,1,'board');stock(m,1,8,'crate',{item:'flood',pool:'flood',theft:2,txt:'盆踊り用の投光器がある。'});for(const x of[4,8,12,16])deco(m,x,7,'table','長机。');R.push(m);
  // 給水塔
  m=RM('kyusui','給水塔',14,9,T.CONC,'#1a1c1e','#8a8a80');EX(m,7);rect(m,1,4,12,1,T.WALL);
  ob(m,{t:'door',x:7,y:4,s:'door',solid:1,flag:'tankOpen',col:'#6a6e72',pz:{key:'kyu',mode:'time',title:'機械室のタイマー錠',txt:'給水塔の機械室の扉。給水タイマーと錠が連動している。「給水の刻に開く」',ok:'タイマーが回り、錠が外れた。',ng:'ガチン、と鈍い音。',note:'給水塔の機械室を開けた'}});
  ob(m,{t:'relic',item:'teiso',x:3,y:1,s:'monument',solid:1,txt:'礎石に、銅の銘板がはめこまれている。裏に、何かの印が刻まれているようだ。',takeLbl:'銘板を外す',takeTxt:'銘板を外した。……給水塔の中で、水の音が、一瞬止まった。',note:'給水塔から定礎の銘板を外した'});
  ob(m,{t:'script',fn:'charge',x:10,y:1,s:'tank',solid:1});R.push(m);
  // 団地診療所と地下
  m=RM('clinic','団地診療所',16,9,T.TILE,'#2b3134','#c8d0d0');EX(m,8);deco(m,3,2,'desk','診察机。');
  pzl(m,13,1,'locker',{key:'yuku',mode:'digits',n:3,done:'lockerOpen',title:'カルテ棚のロッカー（3桁）',txt:'古いカルテのロッカー。三桁のダイヤル。札に「いなくなった人の数」。',ok:'カチリ。中のカルテの束に、古い巻物が挟まっていた。',reward:{docs:['karte','f3']},note:'診療所のロッカーを開けた'});
  ob(m,{t:'warp',x:1,y:7,to:'cb1',tx:2,ty:2,dir:3,s:'stairsD'});R.push(m);
  m=RM('cb1','診療所の地下',14,8,T.CONC,'#1a1e20','#5a6266',{dark:1});ob(m,{t:'warp',x:1,y:1,to:'clinic',tx:2,ty:7,dir:0,s:'stairsU'});site(m,'hospital',7,4);stock(m,11,1,'tank',{item:'n2',pool:'n2',theft:4,txt:'液体窒素のタンクがある。'});
  ob(m,{t:'repair',x:3,y:6,s:'gen',solid:1,flag:'genFixed',sk:['電気修理','機械修理'],txt:'非常用発電機。止まっている。',ok:'発電機が唸りを上げた。',note:'診療所の発電機を直した'});hide(m,'cb1_morgue',12,6,'locker');R.push(m);
  // 交番
  m=RM('koban','月見台交番',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'交番の無線機。陥没のとき、アンテナの線が切れたらしい。',ok:'線をつなぎ直すと、本署の声が返ってきた。……高木巡査に頼めば、救助ヘリを呼べる。',note:'交番の無線を直した。高木に頼めば救助ヘリを呼べる（5日目まで）'});doc(m,'kiroku',9,1,'desk');R.push(m);
  // 肉の菊屋と薬局
  m=RM('nikuya','肉の菊屋',12,8,T.TILE,'#2a2420','#e0d8c8');EX(m,6);for(const x of[4,5,6,7])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});stock(m,1,1,'shelfcan',{item:'can',pool:'can',own:'kikue',giveTxt:'持っておいき。コロッケもあるよ。'});stock(m,10,1,'gascan',{item:'fuel2',once:1,own:'kikue',giveTxt:'移動販売の軽トラの燃料かい？ 持っていきな。'});R.push(m);
  m=RM('drug','月見台薬局',12,8,T.TILE,'#2a2e2e','#e0e4e0');EX(m,6);stock(m,1,1,'shelfpaint',{item:'spray',pool:'spray',theft:2,txt:'燻煙剤の棚。'});stock(m,3,1,'shelf',{item:'light',once:1,theft:2,txt:'懐中電灯がある。'});stock(m,10,1,'gascan',{item:'ext',pool:'ext',theft:2,txt:'消火器が置いてある。'});R.push(m);
  // 陥没補修の資材置き場
  m=RM('koji','陥没補修の資材置き場',18,10,T.CONC,'#1d1f20','#8a8478');EX(m,9);
  stock(m,1,1,'milred',{item:'c4',pool:'c4',n:4,theft:15,txt:'「発破用」と書かれた爆薬の木箱。'});stock(m,4,1,'crate',{item:'plaster',pool:'plaster',n:2,theft:2});stock(m,7,1,'crate',{item:'battery',once:1,theft:3,txt:'重機のバッテリーがある。'});stock(m,9,1,'crate',{item:'tire',once:1,theft:2,txt:'軽トラのタイヤがある。'});stock(m,11,1,'gascan',{item:'gas',pool:'gas',theft:2});
  ob(m,{t:'craft',x:15,y:1,s:'labdesk',solid:1,r:['igniter'],txt0:'現場の作業台だ。'});m.patrols=[[[2,6],[15,6]]];R.push(m);
  // 共同溝
  m=RM('kyodo','共同溝',20,9,T.CONC,'#141614','#4a4e52',{dark:1});EX(m,10);rect(m,1,4,18,1,T.RAIL);site(m,'subway',4,2);hide(m,'kyodo_nook',17,1,'nook');deco(m,9,6,'board','壁一面に、チョークで団地の配置図が描かれている。四十八の四角と、真ん中に、ひとつ。');R.push(m);
  // 下水道
  m=MB.mk('sewer','下水道',16,10,T.CAVEW,{dark:1,fl:T.CONC,wallTop:'#141614',wallFace:'#3a403a'});rect(m,1,1,14,8,T.CONC);rect(m,1,4,14,2,T.WATER);rect(m,7,4,2,2,T.BRIDGE);
  ob(m,{t:'warp',x:2,y:1,to:'world',tx:31,ty:38,dir:0,s:'stairsU'});m.entry=[2,2];site(m,'sewer',12,7);hide(m,'sewer_nook',14,1,'nook');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'b49',x:4,y:3,dir:0},wake:{map:'b49',x:4,y:3,dir:0},mobZone:[2,2,68,50],
 npcs:[
  {id:'chizuru',name:'自治会長・瀬尾千鶴',role:'自治会長',slots:['elder'],warm:1,map:'chizuru',x:8,y:5,pal:pal('#f0d8c0','#e8e8e0','#6a4a6a','#3a2a3a'),
   l:['自治会長の瀬尾です。……あら、よその方。めずらしいわね。','この団地は、主人が設計したのよ。昭和四十年。主人は、翌年いなくなったけれど。','主人はね、「十三階で待っている」と書き残していったの。……この団地に、十三階建ての棟なんて、ひとつもないのに。','（千鶴は、古い白い着物を着て、窓の外を見ている）'],cold:'……あなたも、主人の団地を、壊しに来たの？',
   topics:[
    {id:'reiji',label:'黎二さんのことを聞く',when:(G,S)=>S.docs.includes('zumen'),run:async(G,n)=>{await G.say(n.name,'……図面を見たのね。');await G.say(n.name,'主人は、建物の配置で、大きな印を描いたの。四十八の棟と、毎朝の体操と、夕方の歌と、給水の時刻で。');await G.say(n.name,'「千鶴、この印はね、扉なんだ。扉の向こうに、ぼくらの知らない広い場所がある。灰谷さんが、教えてくれた」……そう言って、あの人は、ある晩、帰ってこなかった。');await G.say(n.name,'それから六十年、わたしは、この団地の決まりを守ってきた。体操も、歌も。……扉を開けておけば、あの人が帰ってこられると思って。');G.note('chizuru','千鶴：黎二は団地の配置で「扉」の印を描き、1966年に消えた。千鶴は扉を開けておくために決まりを守ってきた')}},
    {id:'msg',label:'黎二さんの伝言を伝える',when:(G,S)=>S.F.reijiMsg&&S.day===7&&G.S.follow!=='chizuru',once:false,run:async(G,n)=>{await G.say('','あなたは、十三階で会った男の言葉を、そのまま伝えた。「待たせてすまない。千鶴」');await G.say(n.name,'…………。');await G.say(n.name,'あの人の声で、言ったのね。');await G.say(n.name,'連れていってちょうだい。十三階へ。……六十年分の、文句を言わなくちゃ。');G.S.follow='chizuru';G.S.F.chizuruWith=1;G.note('chizuruWith','千鶴がついてくる。今夜、十三階へ')}}]},
  {id:'tabata',name:'管理人・田畑',role:'四十九号棟の管理人',slots:['host'],map:'b49',x:13,y:2,food:1,foodTxt:'これ、どうぞ。昭和の缶詰ですけどね。まだ食べられますよ。',pal:pal('#e0c8a8','#3a3a3a','#5a5a4a','#3a3a32',{hat:'#3a3a3a'}),
   l:['管理人の田畑です。何でもお申しつけください。','この棟の住人は、あなた一人です。……ほかの方は、みんな十三階に越していかれました。','団地の決まりを、守ってくださいね。体操と、歌と。','今夜は、十三階に、灯りがつきますよ。'],cold:'……規則を守れない方は、困ります。'},
  {id:'mori',name:'医師・森',role:'団地診療所の医師',slots:['medic'],map:'clinic',x:5,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#8a8680','#e6e4dc','#555555',{inner:'#4a6a8a',coat:1}),
   l:['団地診療所の森です。患者さんは、お年寄りばかりですけどね。','この団地の住人は、なぜか、ここを離れられないんです。引っ越しても、半年以内に戻ってくる。','四十九号棟？ ……そんな棟は、ありませんよ。団地は四十八棟です。','今夜は、ここにいます。'],cold:'……すみません、往診の時間で。'},
  {id:'takagi',name:'巡査・高木',role:'交番の巡査',slots:['law'],map:'koban',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['巡査の高木です。陥没で、本署とも連絡がとれなくて。','この団地、行方不明の届けが、昭和四十一年から、ずっと絶えないんです。','いなくなった人は、みんな、前の晩に「十三階に呼ばれた」と言っていたそうです。','今夜は、見回りに出ます。'],cold:'……あまり、出歩かないでください。'},
  {id:'kikue',name:'おかみ・菊江',role:'肉屋のおかみ',slots:['shop'],map:'nikuya',x:5,y:2,food:1,foodTxt:'コロッケ、揚げたてだよ。持っておいき。',pal:pal('#f0d0b0','#4a3a2a','#e8e0d0','#4a4a4a'),
   l:['いらっしゃい！ 菊屋のコロッケは、昭和四十年から同じ味だよ。','四十九号棟？ 何言ってんだい、あんた。団地は四十八棟だよ。','夕方の団地の歌、毎日流れるだろう。あれ、誰が流してるのか、誰も知らないんだよ。管理事務所も知らないって。','今日も、店は開けてるよ。'],cold:'……今日は、もう店じまいだよ。'},
  {id:'miyake',name:'水道局・三宅',role:'給水塔の保守係',slots:['worker'],map:'world',x:63,y:18,present:S=>S.min<1140,pal:pal('#d8a878','#2a2a2a','#3a5a8a','#2a3a5a',{hat:'#3a5a8a'}),
   l:['水道局の三宅です。給水塔の点検で来たら、閉じこめられちまって。','この給水塔、変なんですよ。給水の時刻を一分でもずらそうとすると、ポンプが止まる。','塔の礎石に、銅の銘板がはまってるんです。裏に、妙な印が彫ってある。','……今夜、なにか起きるんですか。'],cold:'……点検中です。',
   topics:[{id:'truck',label:'移動販売の軽トラのことを相談する',run:async(G,n)=>{await G.say(n.name,'菊屋さんの移動販売の軽トラか。陥没してない畦道なら、抜けられるかもしれない。燃料は菊屋さん、バッテリーとタイヤは資材置き場にあるはずだ。');await G.say(n.name,'直すときは、手を貸しますよ。');G.note('truck','移動販売の軽トラ：燃料（菊屋）・バッテリーとタイヤ（資材置き場）')}},
    {id:'demo',label:'給水塔を壊せば、どうなるか聞く',when:(G,S)=>S.docs.includes('zumen'),run:async(G,n)=>{await G.say(n.name,'給水塔を？ ……あの図面を見たんですね。');await G.say(n.name,'給水塔は、配置図の「要」です。あれが崩れれば、印は、ただの団地になる。機械室の圧力タンクに爆薬を四つも仕掛ければ、塔ごと倒れるでしょう。');await G.say(n.name,'……ただし、扉の向こうにいる人たちは、二度と帰ってこられなくなる。');G.note('miyake','三宅：給水塔の機械室のタンクに爆薬を4つ仕掛ければ、塔が倒れ、印が崩れる')}}]},
  {id:'sudo',name:'須藤',role:'棟を数える男',slots:['odd'],map:'sudo',x:6,y:4,hint:'hide',hintTxt:'……あいつが来たら、「{H}」に隠れろ。あそこは、印の外だ。',pal:pal('#d8b08a','#7a7670','#4a4a3a','#2a2a26'),
   l:['……数えてるんだ。毎朝、棟を。四十六、四十七、四十八。','おとといから、四十九になった。北の端に、黒い棟が増えてる。……あんた、あそこに泊まってるのか。','おれは昔、猟友会にいた。散弾銃も、まだある。','……今夜は、五十になるかもしれん。'],cold:'……',
   topics:[{id:'gun',label:'散弾銃を貸してほしいと頼む（説得）',when:(G,S)=>!S.F.gunOK&&!S.items.shotgun,run:async(G,n)=>{const r=await G.check('説得',G.S.day>=5?20:0);if(r.ok){G.S.F.gunOK=1;await G.say(n.name,'……持っていけ。弾もだ。')}else await G.say(n.name,'銃は貸せん。')}}]},
  {id:'gondo',name:'夜回り隊長・権藤',role:'自治会の夜回り隊長',slots:['guard'],map:'world',x:52,y:20,present:S=>S.min<1200,pal:pal('#e0b893','#2a2a2a','#3a3a3a','#2a2a2a',{hat:'#c8c040'}),
   l:['自治会の夜回り隊長、権藤だ。団地の決まりは守ってもらうぞ。','体操に出ない者、歌のときに外を歩く者は、夜回り隊が見つける。','資材置き場には、近づくな。あそこは、自治会の管理だ。','今夜は、全員、家にいろ。'],cold:'……次は、ないぞ。'},
  {id:'yuta',name:'団地の子・ユウタ',role:'団地の子ども',slots:['none'],rumor:false,map:'world',x:43,y:34,present:S=>S.min<1080,pal:pal('#f4d8c0','#2a1e18','#e8c040','#3a5a8a'),
   l:['おにいさん、四十九号棟のひと？','四十九号棟はね、夜だけ見えるんだよ。ぼくは、昼も見えるけど。','十三階にはね、おじいちゃんがいるの。ずうっと、だれかを待ってるんだって。','きょうは、おまつりなの？'],cold:'……'},
  {id:'reiji',name:'設計者・瀬尾黎二',role:'十三階の男',slots:['none'],rumor:false,map:'f13',x:20,y:3,pal:pal('#e0d0c0','#2a2a2a','#3a3a44','#2a2a30'),
   l:['……やあ。ここまで、上がってこられたんだね。','ぼくは、瀬尾黎二。この団地を設計した。','扉の向こうは、広い。とても広い。……でも、ひとりでは、広すぎた。','……千鶴は、まだ、待っているかい。'],cold:'……',
   talk:async(G,n)=>{const S=G.S;await G.say(n.name,'……やあ。ここまで、上がってこられたんだね。');await G.say(n.name,'ぼくは、瀬尾黎二。この団地を設計した。灰谷という男が、扉の描き方を教えてくれた。扉の向こうには、ぼくらの知らない、広い場所があるって。');await G.say(n.name,'嘘じゃなかった。でも、扉の向こうには、ぼくより先に、あれがいたんだ。');if(!S.F.reijiMsg){await G.say(n.name,'……千鶴に、伝えてくれないか。「待たせてすまない。千鶴」と。');S.F.reijiMsg=1;G.note('reijiMsg','十三階の黎二の伝言：「待たせてすまない。千鶴」')}else await G.say(n.name,'千鶴は、来てくれるだろうか。');return false}}
 ],
 docs:{
  keiyaku:{t:'賃貸契約書',x:'月見台団地　四十九号棟　一二〇五号室\n\n期間：七日間\n\n特記事項：退去の際は、十三階の管理人室にて手続きのこと。\n\n仲介：灰谷'},
  teisoban:{t:'定礎の碑',x:'定礎\n\n昭和四十年{TEIK}\n\n月見台団地　設計　瀬尾黎二'},
  keiji:{t:'団地の掲示板',x:'月見台団地自治会より\n\n・朝のラジオ体操　六時三十分　中央広場\n・給水　毎日{KYUK}\n・夕方の団地の歌　十七時\n\n「決まりを守って、明るい団地」'},
  danchika:{t:'団地の歌の楽譜',x:'月見台団地の歌（作曲：瀬尾黎二）\n\n「月見の丘に　四十八の　窓のあかりが　輪をえがく」\n\n最初の小節――{MEL}'},
  sekkei:{t:'設計者のメモ',x:'集会所の壁に、額に入った古いメモが飾られている。設計者の字だ。\n\n「配置の基本となる印――{IN}。この順に棟を並べれば、扉は描ける」'},
  zumen:{t:'団地の配置図',x:'黄ばんだ青焼きの図面。月見台団地の全体配置図。\n\n四十八の棟は、ただ並んでいるのではなかった。上から見ると、巨大な印の形になっている。\n\n印の中心――中央広場の空き地に、鉛筆で、小さな四角がひとつ描き足されている。「49」。その横に、「十三階」と。'},
  reiji:{t:'黎二の手紙',x:'千鶴へ。\n\nぼくは、扉の向こうへ行ってみる。灰谷さんの言うとおりなら、そこには、ぼくらの知らない広い場所がある。\n\n十三階で、待っている。必ず、迎えに戻る。\n\n――昭和四十一年　黎二'},
  kazoe:{t:'須藤の帳面',x:'毎朝の棟の数。\n\n四十八、四十八、四十八、四十八……（何年分も続いている）\n\n……四十九。四十九。\n\n最後の行。「北の端の黒い棟に、灯りがついた。十三階まで」'},
  kiroku:{t:'交番の記録',x:'月見台団地　行方不明者の届け出（昭和四十一年以降）\n\n合計　{YUKUK}名\n\nいずれも、届け出の前夜、家族に「十三階に呼ばれた」と話している。'},
  karte:{t:'診療所のカルテ',x:'住人たちの訴え。\n\n「夢の中で、長い廊下を歩く。昭和の電灯。鉄の扉が並んでいる。いちばん奥の扉の前で、目が覚める」\n\n訴えた住人のうち、何人かは、その後、行方不明になっている。'},
  f1:{t:'扉閉じの祝詞（一）',x:'図面庫の古い巻物。\n\n印の扉を閉じるには、印を描いた者の道具と、印の要の銘とをそろえ、印の中心にて祈るべし。'},
  f2:{t:'扉閉じの祝詞（二）',x:'道具をもって、印の中心に最後の線を引き、銘を伏せよ。眠れるものの名を三たび告げ、扉の閉じるを待て。'},
  f3:{t:'扉閉じの祝詞（三）',x:'祈りは一度きり。扉の向こうに待つ者があるなら、閉じる前に、迎えに行け。'},
  gray:{t:'灰色の頁（十）',x:'引き出しの奥に、灰色の封筒。昭和三十九年の、団地の設計の依頼書が入っていた。\n\n「設計監修：灰谷」\n\n余白に、万年筆で。\n「よい扉が描けました。住人の皆さまには、六十年かけて、少しずつ向こうへ越していただきます。――四十九号棟の入居者さまは、あなたが最後です。　灰谷」'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),t=timeAns(rnd,kj,'午後'),yk=100+rnd(800);return{tei:d.v,teiK:d.k,kyu:t.v,kyuK:t.k,yuku:String(yk),yukuK:kj(yk),in:shuf(TM_IN.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{TEIK:z.teiK,KYUK:z.kyuK,YUKUK:z.yukuK,IN:z.in.join('、'),MEL:z.mel.join('　')}},
 hides:{okujo_tank:['1号棟の屋上の給水タンクの陰','屋上から、四十九号棟の窓が全部見える。向こうからも、こちらが見える。'],shukai_stage:['集会所の舞台の下','舞台の下から、団地の歌が聞こえる。ここはだめだ。'],cb1_morgue:['診療所の地下の霊安室','霊安室の引き出しの中に、十三階の鍵が入っていた。……ここはだめだ。'],sudo_oshi:['須藤の部屋の押し入れ','押し入れの中は、棟を数えた帳面でいっぱいだ。'],kyodo_nook:['共同溝の点検口','点検口の壁に、印の線が続いている。ここは印の中だ。'],sewer_nook:['下水道の点検口','点検口の奥から、水の流れる音がしない。']},
 sites:{tower:'給水塔の下',subway:'共同溝',sewer:'下水道の合流点',cross:'団地中央の交差点',hall:'集会所の舞台',bay:'調整池の岸',hospital:'診療所の地下',park:'中央広場',roof:'1号棟の屋上',altar:'中央広場の空き地'},
 vehicle:{name:'移動販売の軽トラ',short:'畦道',parts:['fuel2','battery','tire'],helper:'miyake',goal:'移動販売の軽トラで、丘の下の畦道を抜ける',hint:'肉屋の移動販売の軽トラを直せば、7日目に丘の下の畦道から団地を出られる（燃料・バッテリー・タイヤ）。',txt:'商店街の前に停まった、肉屋の移動販売の軽トラだ。燃料は空、バッテリーは上がり、タイヤが一本パンクしている。',ok:'エンジンがかかった。スピーカーから、団地の歌が流れだした。……あわてて切った。',depart:'あなたは軽トラに乗りこみ、丘の下の畦道へハンドルを切った。'},
 rescue:{name:'救助ヘリ',place:'中央広場',zone:[38,27,56,38],spot:[42,28],site:'park',perm:'takagi',need:'radioFixed',hint:'交番の無線を直して高木巡査に頼むか、管理事務所の衛星電話で、5日目までに要請する。7日目の12時〜15時に中央広場へ。',okTxt:'「了解。七日目の正午、月見台団地の中央広場に救助ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['compass','teiso'],txt:'中央広場の空き地。「四十九号棟予定地」と彫られた古い石が、ぽつんと立っている。',lbl:'黎二のコンパスで最後の線を引き、銘板を伏せる',pray:'黎二のコンパスで、空き地の土に最後の線を引いた。銘板を、線の真ん中に伏せる。',fragName:'扉閉じの祝詞',hint:'「眠れるものの名」を知ったうえで、中央広場の空き地で祈る。祈りは一度きり。'},
 T:{oldbook:'管理人室の奥から、こんな古い本が出てきましてね。昭和三十九年の日付が入ってます。……お読みになれますか？',notice:'{I}がなくなったと、自治会長さんが……。あなたでは、ありませんよね？',deadline:'団地のスピーカーが鳴った。「……救助の要請受付は、本日までです……」',caught:'四十九号棟の玄関で倒れていらしたんですよ。……十三階の夢を、ご覧になりましたか？',glare:'窓の外で、住人たちが、こちらを見上げている。……四十九号棟の窓を、見ている。'},
 async morning(G,d){const S=G.S;
  if(d>=2&&d<=6){await G.say('','六時三十分。団地じゅうのスピーカーから、ラジオ体操の音楽が流れはじめた。中央広場に、住人たちが集まっていく。');const c=await G.choose(['体操に加わる','部屋に残る']);
   if(c===0){G.gainSan(1);G.hostile(-5);await G.say('','号令に合わせて、腕を回す。……数え方が、どこか違う。「いち、に、さん、し」ではない。知らない言葉で、数えている。皆、それを当たり前のように唱えている。')}
   else G.hostile(5,'自治会の目が厳しくなった')}
  if(d===3){await G.say('','郵便受けに、須藤の字の紙が入っていた。「けさも、四十九だった」')}
  if(d===5){await G.say('','エレベーターの、何も書かれていないボタンが、一瞬、赤く光った。数字が浮かんでいた。「13」');G.note('b13','エレベーターのボタンに「13」が浮かんだ。夜なら、行けるかもしれない')}},
 async night(G,d){if(d>=2&&d<=6){const n=[0,0,8,16,26,38,48][d];await G.say('',`窓の外で、団地の窓の明かりが、ひとつずつ消えていく。消えずに残った明かりが、何かの線を描いている。……${n}棟分の線。`);G.note('night'+d,`${d}日目の夜、団地の明かりが印を描いた（${n}棟分）`)}},
 use:{
  async lift49(G){const S=G.S;await G.say('','古いエレベーター。１から１２までのボタンの上に、何も書かれていないボタンがひとつ。');
   if(S.day>=5&&S.min>=1080){await G.say('','何も書かれていないボタンが、赤く光っている。「13」');const c=await G.choose(['十三階へ上がる','やめておく']);if(c)return;await G.say('','扉が閉まった。階数表示が、１２を過ぎて、さらに上がっていく。');G.warp('f13',2,3,1);return}
   await G.say('','押してみても、何も起きない。……夜になれば、何か違うのかもしれない。')},
  async d1301(G){const S=G.S;await G.say('','廊下のいちばん奥の、鉄の扉。表札に、かすれた字で「管理人室」。扉の隙間から、広い、広い場所の風が吹いてくる。');
   if(S.follow==='chizuru'){await G.say(G.NPC.chizuru.name,'……あなた。');return G.ending('saikai')}
   const c=await G.choose(['扉を開けて、中に入る','引き返す']);if(c===0)return G.ending('yonjukyu');await G.sanLoss(2,'十三階の扉')},
  async charge(G){const S=G.S;if(S.F.demolish){await G.say('','仕掛けた爆薬の導線が、タンクに巻きついている。');return}
   await G.say('','給水塔の圧力タンク。団地じゅうの水が、ここを通っている。');
   if((S.items.c4||0)<4){await G.say('','（工業用爆薬が四つあれば、塔ごと倒せるかもしれない）');return}
   const c=await G.choose(['爆薬を四つ仕掛けて、給水塔を倒す','やめておく']);if(c)return;
   G.take('c4',4);S.F.demolish=1;G.hostile(30,'住人たちが騒ぎはじめた');await G.say('','導線をつなぎ、外へ走った。');await G.say('','轟音。給水塔が、ゆっくりと傾き、中央広場のほうへ倒れていった。噴き上がった水が、団地じゅうに降りそそぐ。');await G.say('','……北の端を見た。四十九号棟が、なかった。');G.note('demolish','給水塔を倒した。印が崩れ、四十九号棟が消えた')}
 },
 guard:{name:'自治会の夜回り隊',stop:'おい！ そこで何をしている！ 自治会の管理地だぞ！',caught:'夜回り隊に両腕をつかまれ、四十九号棟のエレベーターに押しこまれた。\n\n「決まりを守れない人には、越してもらう決まりでね」\n\n誰かが、何も書かれていないボタンを押した。扉が閉まる。階数表示が、１２を過ぎて、上がっていく。'},
 endings:[
  {id:'yonjukyu',t:'四十九号棟',k:'変異',x:'扉の向こうは、広い部屋だった。昭和の家具。ちゃぶ台。窓の外には、見たことのない、どこまでも続く団地。\n\n「おかえりなさい」と、田畑が言った。「お部屋は、ご用意してあります」\n\n――月見台団地の住人は、今朝も棟を数えている。四十八、四十九。北の端の黒い棟の十二階に、新しい明かりがひとつ、灯るようになった。'},
  {id:'saikai',t:'再会',k:'真エンド',x:'扉が開いた。広い風の中に、背広姿の若い男が立っていた。\n\n「千鶴」\n\n千鶴は、一歩、また一歩と、扉の向こうへ歩いていった。歩くたびに、白い着物の背中が、若くなっていく。\n\n「六十年よ」と、千鶴が言った。「六十年、待たせて」\n\n扉が閉まった。もう、二度と開かなかった。\n\n翌朝、団地じゅうの窓の明かりが、ばらばらに灯っていた。もう、何の線も描いていなかった。須藤が数えると、棟は、四十八だった。'},
  {id:'torikowashi',t:'取り壊し',k:'生還',base:['escape','heli','hide','slay'],cond:S=>!!S.F.demolish,x:'給水塔が倒れたあの日から、月見台団地の印は、ただの団地の配置に戻った。\n\n翌年、月見台団地は、老朽化を理由に、すべての棟の取り壊しが決まった。最後の棟が崩されたとき、中央広場の空き地から、昭和の背広を着た男の白骨が見つかった。そばに、白い着物の女が、ひざを抱えて座っていたという。\n\n女は、警察が来る前に、どこかへいなくなっていた。'}
 ],
 endTx:{
  escape:'軽トラは、丘の下の畦道を抜けた。\n\nバックミラーの中で、月見台団地の窓の明かりが、巨大な印を描いていた。その真ん中に、北の端の黒い棟が、すっと移動していくのが見えた。\n\nカーラジオから、聞き覚えのある歌が流れた。「月見の丘に　四十八の」――あなたは、ラジオを切った。',
  heli:'救助ヘリが、中央広場を離れた。眼下で、団地の窓の明かりが、巨大な印を描いていく。\n\n印の真ん中に、四十九本目の線が引かれるのが見えた。',
  hide:'長い夜だった。団地の歌が、一晩じゅう、どこかで流れていた。\n\n八日目の朝。須藤が棟を数えた。「四十八……四十九……五十」。部屋のいくつかが、空っぽになっていた。',
  slay:'それは、扉の向こうへ崩れ落ちていった。団地じゅうの窓の明かりが、一斉に消えた。\n\n夜明け。中央広場の空き地で、千鶴が、ひとりで空を見上げていた。「……あの人の扉は、閉じたのね」',
  seal:'コンパスで引いた最後の線が、土の上で、青白く光った。団地じゅうの窓の明かりが、ひとつ、またひとつと、ばらばらに消えていく。\n\n印が、閉じた。\n\n翌朝、須藤が棟を数えた。四十八だった。北の端には、何もない空き地が広がっていた。',
  doom:'七日目の夜、印が完成した。扉が、ひらききった。\n\n翌朝、陥没した道路の復旧作業員が丘を登ると、月見台団地には、誰もいなかった。四十九棟の団地の窓という窓に、昭和の電灯が、いつまでも灯っていた。'
 }
});

/* ================================================================
   上級5　霞ヶ丘（かすみがおか）― 官庁街と対策室（最後の舞台）
   ================================================================ */
const KS_BUN=['甲','乙','丙','丁','戊','己'];
const KS_GRAY=meta=>Object.keys((meta&&meta.docs)||{}).filter(k=>/:gray$/.test(k)).length;
K.addSC({id:'kasumi',tier:3,no:5,name:'霞ヶ丘',kana:'かすみがおか',sub:'すべての七日間が、記録されている場所',
 blurb:'特殊事案対策室から、出頭の要請が届いた。あなたは「複数の特殊事案の関係者」だという。その夜、首都は大停電に陥り、官庁街に戒厳令が敷かれる。',
 place:'霞ヶ丘',folk:'職員',homeName:'合同庁舎の宿直室',host:'sakuma',
 intro:['封筒は、灰色だった。差出人は「特殊事案対策室」。聞いたことのない役所だった。','「あなたは、当室が把握する複数の特殊事案の関係者です。事情聴取のため、霞ヶ丘合同庁舎まで出頭されたし」','出頭したその夜、首都の電気が、すべて消えた。','官庁街・霞ヶ丘に戒厳令が敷かれた。装甲車がお濠の橋をふさぎ、兵士たちが通りを固めた。\n\n――戒厳の解除まで、七日。\n\n合同庁舎の宿直室で、あなたは眠れずに、自分の名前が書かれた灰色の封筒を見つめていた。'],
 greet:[['sakuma','おはようございます。守衛の佐久間です。……とんだ日にいらっしゃいましたな。'],['sakuma','対策室の聴取は、戒厳が明けるまで延期だそうです。それまで、この宿直室をお使いください。……地下の書庫には、近づかんほうがよろしい。']],
 items:{charm:{n:'閉店の護符',d:'地下街のピアノに隠されていた、古い護符。眷属に捕まったとき、一度だけ退けてくれる。'},inju:{n:'初代の印章',d:'特殊事案対策室の初代の印章。大正十二年の刻印。'},pen:{n:'灰色の万年筆',d:'国会図書館の記帳台にあった、灰色の万年筆。インクは、いつまでも乾かない。'},key7:{n:'公用車の鍵',d:'対策室の公用車の鍵。'}},
 stock:{gas:6,c4:14,plaster:6,spray:6,n2:4,flood:4,shells:16,can:6,ext:4},
 build(){
  const w=city('霞ヶ丘','night',[20,50],[7,28]);
  rect(w,0,0,72,5,T.WATER);for(const x of[20,21,50,51])rect(w,x,0,1,5,T.BRIDGE);
  rect(w,23,31,26,14,T.GRASS);MB.ell(w,42,38,3,2,T.WATER,0);
  walks(w);
  const B=o=>MB.bld(w,o);
  B({id:'kokkai',x:3,y:11,w:13,h:7,door:9,wall:'#d8d0c0',roof:'#6a7a6a',to:'kokkai',name:'議事堂',mark:'hall',fh:4,lit:1});
  B({id:'chosha',x:26,y:11,w:16,h:7,door:33,wall:'#b8b4ac',roof:'#3a3a40',to:'chosha',name:'霞ヶ丘合同庁舎',flat:1,fh:5,lit:1});
  B({id:'tower',x:44,y:12,w:3,h:3,door:45,wall:'#e6e2d6',roof:'#a8342a',tower:1,name:'霞ヶ丘通信鉄塔',txt:'官庁街の通信鉄塔。赤い航空障害灯だけが、停電の夜にも明滅している。'});
  B({id:'toshokan',x:55,y:11,w:12,h:5,door:60,wall:'#c8c0b0',roof:'#4a4a4a',to:'toshokan',name:'国会図書館',flat:1,fh:3});
  B({id:'keishi',x:55,y:19,w:6,h:4,door:57,wall:'#b9b3a2',roof:'#2e3c5e',to:'keishi',name:'警視庁 霞ヶ丘分室',mark:'police',flat:1,fh:2});
  B({id:'eisei',x:63,y:19,w:6,h:4,door:65,wall:'#e8e4d8',roof:'#3f8a90',to:'eisei',name:'戒厳衛生所',mark:'clinic',flat:1,fh:2});
  B({id:'shirei',x:2,y:32,w:10,h:5,door:6,wall:'#6a6a5a',roof:'#3a3a2a',to:'shirei',name:'戒厳司令部',flat:1,fh:3});
  B({id:'hendensho',x:2,y:40,w:8,h:4,door:5,wall:'#8a8a80',roof:'#3a4a5a',to:'hendensho',name:'霞ヶ丘変電所',mark:'power',flat:1});
  B({id:'chikagai',x:24,y:46,w:6,h:3,door:26,wall:'#c8ccd0',roof:'#5a6a7a',to:'chikagai',name:'霞ヶ丘地下街',mark:'station',flat:1});
  B({id:'station',x:33,y:46,w:6,h:3,door:35,wall:'#c8ccd0',roof:'#5a6a7a',to:'subway',name:'地下鉄 霞ヶ丘駅',mark:'station',flat:1});
  filler(w,0,46,18,53,51);filler(w,40,46,48,53,52);filler(w,53,36,71,53,53);filler(w,13,32,18,44,54);filler(w,0,10,1,26,55);filler(w,62,31,71,34,56);
  MB.link(w,CROADS,T.WALKW);
  for(const[x,y]of[[0,7],[0,8],[0,28],[0,29],[71,7],[71,8],[71,28],[71,29],[20,53],[21,53],[50,53],[51,53],[20,0],[21,0],[50,0],[51,0]])bar(w,x,y,'戒厳の検問。装甲車と、銃を持った兵士。');
  ob(w,{t:'warp',x:31,y:51,to:'sewer',tx:2,ty:2,dir:0,s:'manhole'});
  ob(w,{t:'vehicle',x:55,y:32,s:'car',solid:1,col:'#1a1a1e'});
  site(w,'tower',47,16);site(w,'cross',52,30);site(w,'park',35,35);site(w,'bay',35,6);doc(w,'meiban',36,19,'monument');
  for(const[x,y]of[[25,32],[46,32],[25,43],[46,43]])deco(w,x,y,'bench','公園のベンチ。');for(const[x,y]of[[28,34],[44,34],[29,41],[38,42]])st(w,x,y,T.TREE);
  MB.area(w,23,31,48,44,'霞ヶ丘公園');MB.area(w,0,0,72,6,'お濠');MB.area(w,0,0,72,54,'霞ヶ丘');
  w.patrols=[[[3,30],[16,30]]];
  const R=[];let m;
  // 霞ヶ丘合同庁舎（宿直室とロビー）
  m=RM('chosha','霞ヶ丘合同庁舎',20,11,T.TILE,'#1e2024','#b8b4ac');rect(m,1,1,6,4,T.WOOD);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,10);
  ob(m,{t:'bed',x:3,y:2,s:'bed',solid:1});doc(m,'yobidashi',5,1,'table');for(const x of[12,13])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  ob(m,{t:'script',fn:'lift',x:18,y:1,s:'elevator',solid:1});ob(m,{t:'warp',x:18,y:8,to:'shoko',tx:2,ty:2,dir:3,s:'stairsD'});deco(m,10,1,'board','庁舎の案内板。地下二階の欄だけが、黒いテープで隠されている。');R.push(m);
  // 室長室
  m=RM('shitsucho','対策室　室長室',16,9,T.CARPET,'#14141a','#8a8a90');m.carpet='#2a2a3a';ob(m,{t:'warp',x:1,y:7,to:'chosha',tx:17,ty:2,dir:0,s:'elevator'});
  pzl(m,13,1,'safe',{key:'bun',mode:'symbols',n:4,opts:KS_BUN,done:'safeOpen',title:'室長の金庫',txt:'室長の机の後ろの金庫。分類記号を四つ選ぶ錠。札に「対策室の分類の順」。',ok:'金庫が開いた。中に、セピア色の写真と、古い巻物。',reward:{docs:['founder','f2']},note:'室長室の金庫を開けた'});
  deco(m,6,1,'desk','室長の机。書類が、几帳面に揃えられている。');deco(m,9,1,'books','歴代室長の写真が並ぶ。初代の額だけが、裏返されている。');R.push(m);
  // 屋上
  m=RM('okujo','合同庁舎の屋上',14,9,T.CONC,'#1c1e20','#6a6e72');ob(m,{t:'warp',x:6,y:7,to:'chosha',tx:17,ty:2,dir:0,s:'elevator'});site(m,'roof',3,3);hide(m,'okujo_tank',11,2,'tank');deco(m,8,1,'helipad','ヘリポートの印。');R.push(m);
  // 地下書庫
  m=RM('shoko','対策室　地下書庫',22,12,T.CONC,'#121416','#4a4e52',{dark:1});ob(m,{t:'warp',x:1,y:1,to:'chosha',tx:17,ty:8,dir:0,s:'stairsU'});rect(m,1,5,20,1,T.WALL);
  ob(m,{t:'door',x:10,y:5,s:'door',solid:1,flag:'shokoOpen',col:'#5a5e62',pad:1,pz:{key:'setsu',mode:'digits',n:4,title:'書庫の扉の暗証番号（4桁）',txt:'地下書庫の重い扉。四桁の暗証番号。「設立の日」と、刻まれている。',ok:'重い扉が、ゆっくりと開いた。冷たい空気と、古い紙の匂い。',ng:'ブー、と低い音。',note:'地下書庫の扉を開けた'}});
  for(const x of[3,6,13,16])deco(m,x,2,'bookcase','事案の記録の棚。背表紙に、場所の名前が並んでいる。');doc(m,'bunrui',8,2,'board');
  doc(m,'kiroku_all',3,7,'bookcase');doc(m,'dossier',7,7,'desk');doc(m,'f1',11,7,'chest');doc(m,'gray',19,10,'desk');
  ob(m,{t:'relic',item:'inju',x:16,y:7,s:'shrinebox',solid:1,own:'shinonome',txt:'ガラスケースに、古い印章が収められている。「特殊事案対策室　初代」。',takeLbl:'印章を持ち出す',theft:20,note:'書庫から初代の印章を持ち出した'});
  ob(m,{t:'galtar',x:14,y:10,s:'altar',solid:1});site(m,'altar',13,10);R.push(m);
  // 議事堂
  m=RM('kokkai','議事堂　委員会室',22,11,T.CARPET,'#1a1614','#8a7a62');m.carpet='#5a2a2a';EX(m,11);rect(m,2,1,18,3,T.WOOD);
  site(m,'hall',11,2);ob(m,{t:'script',fn:'iinkai',x:6,y:2,s:'desk',solid:1});for(const x of[3,6,9,12,15,18])for(const y of[6,8])deco(m,x,y,'bench','委員の席。');hide(m,'kokkai_back',20,9,'hatch');R.push(m);
  // 国会図書館
  m=RM('toshokan','国会図書館',20,11,T.CARPET,'#1a1a1a','#b8a890');m.carpet='#3a3a2a';EX(m,10);rect(m,1,5,18,1,T.WALL);
  ob(m,{t:'door',x:10,y:5,s:'door',solid:1,flag:'kitakuOpen',col:'#6a5a4a',pz:{key:'teiden',mode:'time',title:'特別閲覧室の時計錠',txt:'特別閲覧室の扉。停電で止まった時計と、錠がつながっている。「止まった刻を、思い出せ」',ok:'錠が外れた。',ng:'ガチン、と鈍い音。',note:'国会図書館の特別閲覧室を開けた'}});
  ob(m,{t:'relic',item:'pen',x:4,y:2,s:'desk',solid:1,txt:'特別閲覧室の記帳台。灰色の万年筆が、一本、置き忘れられている。インクが、まだ濡れている。',takeLbl:'万年筆を持っていく',takeTxt:'万年筆を手に取った。……記帳台の名簿の、いちばん新しい行の名前は、「灰谷」だった。',note:'国会図書館で、灰色の万年筆を手に入れた'});
  doc(m,'kicho',8,2,'counterbook');doc(m,'news',16,7,'board');for(const x of[3,7,13,17])deco(m,x,9,'bookcase','書架。');hide(m,'tosho_stack',17,2,'bookcase');R.push(m);
  // 警視庁分室
  m=RM('keishi','警視庁 霞ヶ丘分室',14,8,T.TILE,'#22262e','#8e96a3');EX(m,7);for(const x of[5,6,7])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'分室の無線機。戒厳司令部が、周波数を封じている。',ok:'古い周波数に合わせると、本庁の声が返ってきた。……神崎警部に頼めば、救助ヘリを呼べる。',note:'分室の無線を直した。神崎警部に頼めば救助ヘリを呼べる（5日目まで）'});R.push(m);
  // 戒厳衛生所と地下
  m=RM('eisei','戒厳衛生所',16,9,T.TILE,'#2b3134','#c8d0d0');EX(m,8);deco(m,3,2,'desk','診察机。');
  pzl(m,13,1,'locker',{key:'kosoku',mode:'digits',n:3,done:'lockerOpen',title:'記録のロッカー（3桁）',txt:'衛生所の記録ロッカー。三桁のダイヤル。札に「拘束者の数」。',ok:'カチリ。記録の束の下に、古い巻物が挟まっていた。',reward:{docs:['karte','f3']},note:'衛生所のロッカーを開けた'});
  ob(m,{t:'warp',x:1,y:7,to:'eb1',tx:2,ty:2,dir:3,s:'stairsD'});R.push(m);
  m=RM('eb1','衛生所の地下',14,8,T.CONC,'#1a1e20','#5a6266',{dark:1});ob(m,{t:'warp',x:1,y:1,to:'eisei',tx:2,ty:7,dir:0,s:'stairsU'});site(m,'hospital',7,4);stock(m,11,1,'tank',{item:'n2',pool:'n2',theft:4,txt:'液体窒素のタンクがある。'});
  ob(m,{t:'repair',x:3,y:6,s:'gen',solid:1,flag:'genFixed',sk:['電気修理','機械修理'],txt:'非常用発電機。止まっている。',ok:'発電機が唸りを上げた。',note:'衛生所の発電機を直した'});hide(m,'eb1_morgue',12,6,'locker');R.push(m);
  // 戒厳司令部
  m=RM('shirei','戒厳司令部',20,11,T.CONC,'#1a1c18','#6a6a5a');EX(m,10);
  stock(m,2,1,'milred',{item:'c4',pool:'c4',n:4,theft:20,txt:'「工兵用」と書かれた爆薬の木箱。'});stock(m,5,1,'locker',{item:'shotgun',once:1,theft:20,txt:'武器庫の棚に、散弾銃がある。'});stock(m,7,1,'crate',{item:'shells',pool:'shells',n:8,theft:8,txt:'散弾の箱。'});stock(m,16,1,'crate',{item:'key7',once:1,theft:8,txt:'壁の鍵掛けに、公用車の鍵がかかっている。'});
  for(const x of[4,9,14])deco(m,x,5,'table','作戦机。地図の上に、官庁街を囲む赤い線。');m.patrols=[[[2,8],[17,8]],[[10,3],[15,3]]];R.push(m);
  // 霞ヶ丘変電所
  m=RM('hendensho','霞ヶ丘変電所',16,9,T.CONC,'#1d1f20','#7a7e80');EX(m,8);
  stock(m,1,1,'crate',{item:'flood',pool:'flood',own:'minami',giveTxt:'投光器ですか？ 復旧作業用の予備です。どうぞ。'});stock(m,3,1,'crate',{item:'battery',once:1,theft:3,txt:'作業車のバッテリーがある。'});stock(m,5,1,'gascan',{item:'gas',pool:'gas',theft:2});stock(m,7,1,'crate',{item:'plaster',pool:'plaster',n:2,theft:2,txt:'ケーブル補修用の速乾石膏。'});stock(m,9,1,'crate',{item:'tire',once:1,theft:2,txt:'作業車の予備タイヤ。'});
  ob(m,{t:'craft',x:13,y:1,s:'labdesk',solid:1,r:['igniter'],txt0:'変電所の作業台だ。'});deco(m,8,5,'gen','巨大な変圧器。停電の原因は、ここではないらしい。');R.push(m);
  // 霞ヶ丘地下街
  m=RM('chikagai','霞ヶ丘地下街',20,10,T.TILE,'#1a1a1e','#8a8a90',{dark:1});EX(m,10);for(const x of[3,4,5])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  pzl(m,16,1,'piano',{key:'mel',mode:'notes',n:5,done:'pianoDone',title:'ストリートピアノを弾く（5音）',txt:'地下街の広場のストリートピアノ。停電の夜にも、ときどき、誰も弾いていないのに鳴るという。',lbl:'弾いてみる',ok:'最後の音が地下街に響くと、ピアノの屋根の裏から、古い護符が落ちてきた。',reward:{items:{charm:1}},note:'地下街のピアノで閉店のメロディを弾き、護符を手に入れた'});
  stock(m,2,1,'shelfcan',{item:'can',pool:'can',own:'harue',giveTxt:'持っていきな。どうせ電気がなきゃ、売れやしないよ。'});stock(m,8,1,'shelfpaint',{item:'spray',pool:'spray',own:'harue',giveTxt:'燻煙剤かい？ どうぞ。'});stock(m,10,1,'gascan',{item:'ext',pool:'ext',theft:2,txt:'消火器が置いてある。'});stock(m,12,1,'shelf',{item:'light',once:1,own:'harue'});doc(m,'melody',14,1,'board');R.push(m);
  // 地下鉄 霞ヶ丘駅
  m=RM('subway','地下鉄 霞ヶ丘駅',20,10,T.TILE,'#1a1e22','#8a9098',{dark:1});EX(m,10);rect(m,1,6,18,1,T.RAIL);rect(m,1,7,18,2,T.CONC);site(m,'subway',4,4);hide(m,'subway_room',17,1,'locker');R.push(m);
  // 下水道
  m=MB.mk('sewer','下水道',16,10,T.CAVEW,{dark:1,fl:T.CONC,wallTop:'#141614',wallFace:'#3a403a'});rect(m,1,1,14,8,T.CONC);rect(m,1,4,14,2,T.WATER);rect(m,7,4,2,2,T.BRIDGE);
  ob(m,{t:'warp',x:2,y:1,to:'world',tx:31,ty:52,dir:0,s:'stairsU'});m.entry=[2,2];site(m,'sewer',12,7);hide(m,'sewer_nook',14,1,'nook');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'chosha',x:4,y:3,dir:0},wake:{map:'chosha',x:4,y:3,dir:0},mobZone:[20,8,52,46],
 npcs:[
  {id:'sakuma',name:'守衛・佐久間',role:'合同庁舎の守衛',slots:['host'],map:'chosha',x:13,y:2,food:1,foodTxt:'非常食の乾パンです。どうぞ。',pal:pal('#e0c8a8','#8a8680','#3a4a5a','#2a3a4a',{hat:'#2a3a4a'}),
   l:['守衛の佐久間です。この庁舎に、四十年勤めております。','地下の書庫には、近づかんほうがよろしい。わたしは四十年、一度も降りたことがありません。','四十年のあいだ、対策室には、何人も「出頭」してきました。……帰っていった人を、わたしは見たことがない。','今日で、戒厳が明けますな。'],cold:'……規則ですので、お引き取りを。'},
  {id:'shinonome',name:'室長・東雲',role:'特殊事案対策室長',slots:['elder'],map:'shitsucho',x:6,y:3,pal:pal('#e6c3a0','#4a4a4a','#2a2a30','#1e1e24',{inner:'#e8e8e8',coat:1}),
   l:['対策室長の東雲です。……あなたの聴取は、戒厳が明けてからにしましょう。','当室は、大正十二年に設立されました。この国で起きた「説明のつかない七日間」を、記録し、処理するために。','初代の室長ですか？ ……記録には、名前が残っていないのです。写真も、裏返したまま。','今夜、すべての記録が、ひとつに閉じる。'],cold:'……あなたは、記録の対象です。それ以上でも、以下でもない。'},
  {id:'kiryu',name:'衛生官・桐生',role:'戒厳衛生所の衛生官',slots:['medic'],map:'eisei',x:5,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#3a3330','#e6e4dc','#555555',{inner:'#4a6a4a',coat:1}),
   l:['衛生官の桐生です。……戒厳令で、民間人を「拘束」した数を、毎日報告させられています。','拘束された人たちは、みな同じことを言うんです。「七日目に、幕が下りる」と。','停電の夜、官庁街の上空に、黒い、顔のない影が見えたという報告が、百件を超えました。','今夜は、ここにいます。'],cold:'……すみません、報告書の締め切りが。'},
  {id:'kanzaki',name:'警部・神崎',role:'警視庁の警部',slots:['law'],map:'keishi',x:6,y:2,pal:pal('#dfba94','#151515','#3a3a3a','#2a2a2a'),
   l:['警視庁の神崎だ。……戒厳司令部の連中、警察の無線まで封じやがった。','対策室って役所は、予算書のどこにも載ってない。おれは、二十年それを追ってる。','奴らの記録には、日本じゅうの「七日間」がある。島、山の村、街……。どれも、表向きは災害か事故だ。','今夜で、戒厳が明ける。……明けるはずだ。'],cold:'……あんたも、取り調べ室に入りたいのか？'},
  {id:'harue',name:'売店・春江',role:'地下街の売店のおばちゃん',slots:['shop'],map:'chikagai',x:4,y:2,food:1,foodTxt:'おにぎり、持っていきな。',pal:pal('#f0d0b0','#8a8680','#c84a3a','#3a3a3a'),
   l:['いらっしゃい。停電でも、うちは開けてるよ。ろうそくでね。','地下街のピアノが、夜中にひとりでに鳴るんだよ。閉店のメロディをね。','灰色の背広の人がね、毎晩、ピアノの前に座ってるんだよ。弾かないで、ただ座ってる。','今日で、おしまいかねえ。'],cold:'……今日は、もう店じまいだよ。'},
  {id:'minami',name:'保守員・南',role:'電力会社の保守員',slots:['worker'],map:'hendensho',x:8,y:3,pal:pal('#d8a878','#2a2a2a','#3a5a8a','#2a3a5a',{hat:'#e8c040'}),
   l:['電力会社の南です。……停電の原因が、わからないんです。設備は、全部生きてる。','電気が、どこかへ吸いこまれていくんです。官庁街の地下の、どこかへ。','戒厳司令部の公用車なら、地下の公用車専用トンネルを通れますよ。検問のない道です。','今夜、電気が戻るといいんですが。'],cold:'……作業中です。',
   topics:[{id:'car',label:'公用車のことを相談する',run:async(G,n)=>{await G.say(n.name,'司令部の前に停まってる黒い公用車ですか？ 鍵は司令部の鍵掛け、バッテリーとタイヤは、ここの作業車のを使えます。');await G.say(n.name,'地下の専用トンネルを抜ければ、検問を通らずに外へ出られます。……直すときは、手伝いますよ。');G.note('car','公用車：鍵（戒厳司令部）・バッテリーとタイヤ（変電所）')}}]},
  {id:'mikoshiba',name:'司書・御子柴',role:'国会図書館の司書',slots:['odd'],map:'toshokan',x:12,y:8,hint:'hide',hintTxt:'……幕が下りるときは、「{H}」にいなさい。あそこは、記録の外だから。',pal:pal('#e0c0a0','#1a1a1a','#5a4a3a','#3a3428'),
   l:['司書の御子柴です。……あなたの名前を、記帳台の名簿で見たことがあります。何度も。','この図書館には、対策室の古い記録の写しが、少しだけあります。どれも、同じ男の名前が出てくる。','特別閲覧室の時計は、停電の瞬間で止まっています。新聞にも、時刻が載っていましたよ。','今夜は、ここにいます。本と一緒に。'],cold:'……閲覧時間は、終わりました。'},
  {id:'kuga',name:'一尉・久我',role:'戒厳司令部の一尉',slots:['guard'],map:'world',x:8,y:38,present:S=>S.min<1200,pal:pal('#e0b893','#1a1a1a','#4a5a3a','#3a4a2a',{hat:'#4a5a3a'}),
   l:['戒厳司令部の久我一尉だ。民間人は、指定の場所から出るな。','司令部に近づく者は、拘束する。','……命令書の署名欄に、知らない名前があった。灰谷、と。','今夜で、作戦は終わる。'],cold:'……次に会ったら、拘束する。'},
  {id:'miwa',name:'記者・三輪',role:'週刊誌の記者',slots:['none'],rumor:false,warm:1,coldOK:1,map:'chikagai',x:12,y:6,pal:pal('#f0d0b0','#2a1e18','#8a5a3a','#3a3a44'),
   l:['……あら。あなた、どこかで会わなかった？ 新浜で……いえ、気のせいね。','対策室を、ずっと追ってるの。ある埋立地の事件の、続きよ。','証拠さえあれば、国会の委員会で証言させてあげられる。知り合いの議員がいるの。','今日、何かが起きる気がする。'],cold:'……取材の邪魔、しないで。',
   topics:[{id:'hearing',label:'書庫の記録を見せる',when:(G,S)=>!S.F.hearing&&S.docs.includes('dossier')&&S.docs.includes('kiroku_all'),run:async(G,n)=>{await G.say('','あなたは、地下書庫で見た記録のことを、三輪に話した。');await G.say(n.name,'……十四の七日間。全部、ひとつの役所が、記録して、処理してきた。');await G.say(n.name,'七日目の朝、議事堂の委員会室で、秘密会が開かれる。わたしが、証人として、あなたをねじこむ。記録を持って、来て。九時から、三時まで。');G.S.F.hearing=1;G.note('hearing','三輪：七日目の9時〜15時、議事堂の委員会室で証言できる。記録（調書・事案一覧・初代の写真）を持っていく')}}]},
  {id:'haitani',name:'灰色の背広の男',role:'灰谷',slots:['none'],rumor:false,map:'shitsucho',x:10,y:5,present:S=>S.day>=6,pal:pal('#e0d4c4','#3a3a3a','#6a6a6e','#5a5a5e',{inner:'#c8c8c8',coat:1}),
   l:['……','……','……','……'],
   talk:async(G,n)=>{const S=G.S,g=KS_GRAY(G.meta());await G.say(n.name,'ようこそ、霞ヶ丘へ。お待ちしておりました。');await G.say(n.name,'灰谷と申します。……もう、ご存じでしたね。島で、山の村で、街で、何度もお会いしました。招待状を書いたのも、鍵を渡したのも、わたしです。');
    if(g>=10)await G.say(n.name,`灰色の頁を、${g}枚も。……熱心な観客だ。わたしの手帳の切れ端を、そこまで拾い集めた方は、あなたが初めてですよ。`);else await G.say(n.name,`灰色の頁は、まだ${g}枚ですか。わたしの手帳の切れ端です。……すべて集めたら、あなたにも、舞台の裏が見えるかもしれませんね。`);
    await G.say(n.name,'人は、閉じこめられると、物語を始める。七日間あれば、どんな人間も、一幕ぶんの物語になる。わたしは、それを見るのが好きなのです。');
    const c=await G.choose(['「あなたは、何者だ」','「次の舞台に、わたしを使え」','黙って、立ち去る']);
    if(c===0){await G.say(n.name,'千の名前があります。黒い男、顔のない者、這い寄るもの。……ただの演出家ですよ。主役は、いつもあなたがただ。');return false}
    if(c===1){await G.say(n.name,'……ほう。');await G.say(n.name,'では、こちらに、署名を。');return G.ending('juroku')}
    return false}}
 ],
 docs:{
  yobidashi:{t:'出頭要請書',x:'特殊事案対策室\n\n出頭要請\n\nあなたは、当室が把握する複数の特殊事案の関係者である。事情聴取のため、霞ヶ丘合同庁舎まで出頭されたし。\n\n担当：灰谷'},
  meiban:{t:'庁舎前の銘板',x:'霞ヶ丘合同庁舎\n\n特殊事案対策室　設立　大正十二年{SETK}\n\n「記録せよ。そして、忘れよ」'},
  bunrui:{t:'事案の分類表',x:'特殊事案対策室　事案分類\n\n事案の重さの順――{BUN}\n\n最も重い分類の事案は、「区域ごとの処理」を許可する。'},
  kiroku_all:{t:'特殊事案一覧',x:'特殊事案対策室　事案一覧（抜粋）\n\n鳴潮島事案／潜女島事案／白檀島事案／七度島事案／雛流島事案\n水底村事案／黒鉄沢事案／白縫村事案／星降の里事案／天輪会の里事案\n新浜事案／宵町事案／天見台事案／月見台事案\n\nいずれも七日間。いずれも、表向きは災害、事故、感染症。\n\nすべての事案の「関係者」欄に、同じ名前がある。――灰谷。'},
  dossier:{t:'あなたの調書',f:(S,meta)=>{const ids=K.SCORDER.filter(id=>id!=='kasumi'),pl=ids.filter(id=>Object.keys((meta&&meta.end)||{}).some(k=>k.indexOf(id+':')===0));
   const g=KS_GRAY(meta);
   return '特殊事案対策室　関係者調書\n\n氏名：あなたの名前\n\n'+(pl.length?`関与した事案（${pl.length}件）\n`+pl.map(id=>'・'+K.SCN[id].name+'事案').join('\n'):'関与した事案：記録なし\n\n――ただし、十四の事案すべての「関係者候補」の欄に、あなたの名前が鉛筆で書きこまれている。')+`\n\n回収された灰色の頁：${g}枚\n\n備考（万年筆）：「いつも、いい観客でいてくださる」`}},
  founder:{t:'初代室長の写真',x:'セピア色の写真。大正十二年、特殊事案対策室の設立の日。\n\n中央に、灰色の背広の男が立っている。\n\n――灰谷だった。今と、寸分違わない顔で。'},
  kicho:{t:'特別閲覧室の名簿',x:'特別閲覧室の記帳名簿。明治から続いている。\n\nどの頁にも、同じ筆跡で、同じ名前がある。「灰谷」。\n\nいちばん新しい行の閲覧資料の欄には、あなたの名前が書かれていた。'},
  news:{t:'停電の号外',x:'首都大停電　官庁街に戒厳令\n\n{TEIK}、首都圏全域で電力が途絶した。政府は霞ヶ丘一帯に戒厳令を布告し、原因の調査を進めている。\n\n停電の直前、官庁街の上空に「黒い人影のようなもの」を見たという通報が相次いだ。'},
  karte:{t:'衛生所の拘束記録',x:'戒厳令下　民間人拘束記録\n\n拘束者数　{KOSOKUK}名\n\n全員、拘束時に同じ言葉を口にしている。「七日目に、幕が下りる」\n\n全員、どこかの島、村、街の「七日間」の、生き残りだった。'},
  melody:{t:'閉店のメロディの楽譜',x:'地下街の閉店のメロディ。\n\n最初の小節――{MEL}'},
  f1:{t:'終幕の祝詞（一）',x:'書庫の最奥の、古い巻物。\n\n千の貌もつものの舞台を閉じるには、記録の印と、記す者の筆とをそろえ、記録の底にて祈るべし。'},
  f2:{t:'終幕の祝詞（二）',x:'筆をもって、記録の最後の頁に「終」と記し、印を捺せ。眠れるものの名を三たび告げ、幕の下りるを待て。'},
  f3:{t:'終幕の祝詞（三）',x:'祈りは一度きり。舞台の裏を見た者の祈りは、演出家に届く。'},
  gray:{t:'灰色の頁（十五）',x:'書庫の最奥の机に、灰色の便箋が一枚、置かれていた。あなたあてだった。\n\n「十五の七日間を、ご覧いただき、ありがとうございました。\n　島で、山の村で、街で、あなたはいつも、いい観客でいてくださった。\n　ときどき、舞台に上がってしまわれたのは、ご愛嬌です。\n\n　さて。最後の幕は、あなたの手で下ろしてみませんか。\n\n　――灰谷」'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),t=timeAns(rnd,kj,'午後'),ks=100+rnd(800);return{setsu:d.v,setsuK:d.k,teiden:t.v,teidenK:t.k,kosoku:String(ks),kosokuK:kj(ks),bun:shuf(KS_BUN.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{SETK:z.setsuK,TEIK:z.teidenK,KOSOKUK:z.kosokuK,BUN:z.bun.join('、'),MEL:z.mel.join('　')}},
 hides:{okujo_tank:['合同庁舎の屋上の給水タンクの陰','屋上の上空に、顔のない影が浮かんでいる。ここはだめだ。'],kokkai_back:['委員会室の裏の小部屋','小部屋の中に、速記者が座ったまま、動かない。'],tosho_stack:['国会図書館の書架の奥','書架の奥で、誰かが記帳している。'],eb1_morgue:['衛生所の地下の霊安室','霊安室の引き出しは、すべて埋まっている。'],subway_room:['地下鉄の駅員室','駅員室の扉は、外から鍵がかけられている。'],sewer_nook:['下水道の点検口','点検口の奥から、拍手の音が聞こえる。']},
 sites:{tower:'通信鉄塔の下',subway:'地下鉄 霞ヶ丘駅のホーム',sewer:'下水道の合流点',cross:'霞ヶ丘交差点',hall:'議事堂の委員会室',bay:'お濠の岸',hospital:'衛生所の地下',park:'霞ヶ丘公園',roof:'合同庁舎の屋上',altar:'地下書庫の最奥'},
 vehicle:{name:'公用車',short:'専用トンネル',parts:['key7','battery','tire'],helper:'minami',goal:'公用車で、地下の専用トンネルを抜ける',hint:'戒厳司令部の前の公用車を直せば、7日目に地下の公用車専用トンネルから官庁街を出られる（鍵・バッテリー・タイヤ）。',txt:'黒塗りの公用車だ。鍵がなく、バッテリーは上がり、タイヤが一本パンクしている。',ok:'エンジンがかかった。……地下の専用トンネルなら、検問はない。',depart:'あなたは公用車に乗りこみ、地下の専用トンネルへ滑りこんだ。'},
 rescue:{name:'救助ヘリ',place:'霞ヶ丘公園',zone:[23,31,48,44],spot:[27,32],site:'park',perm:'kanzaki',need:'radioFixed',hint:'警視庁分室の無線を直して神崎警部に頼むか、5日目までに要請する。7日目の12時〜15時に霞ヶ丘公園へ。',okTxt:'「了解。……戒厳区域だが、構うもんか。七日目の正午、霞ヶ丘公園に救助ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['inju','pen'],txt:'地下書庫の最奥。すべての事案の記録の、最後の頁を綴じるための、古い石の台。',lbl:'灰色の万年筆で「終」と記し、初代の印章を捺す',pray:'灰色の万年筆で、記録の最後の頁に「終」と記した。初代の印章を、その上に捺す。',fragName:'終幕の祝詞',hint:'「眠れるものの名」を知ったうえで、地下書庫の最奥で祈る。祈りは一度きり。'},
 T:{oldbook:'書庫の階段に、こんな古い本が落ちていたんですよ。……誰が置いたんでしょうな。お読みになれますか？',notice:'{I}がなくなったと、室長がたいへんな剣幕で……。あなたでは、ありませんな？',deadline:'庁舎の非常放送が鳴った。「……救助の要請受付は、本日までです……」',caught:'庁舎の玄関で倒れておられましたよ。……何を見たんです？',glare:'庁舎の窓の外で、兵士たちが、こちらを見上げている。'},
 async morning(G,d){const S=G.S;
  if(d===2)await G.say('','非常放送が鳴った。「戒厳令は継続中です。民間人は、指定の建物から出ないでください」……停電の原因は、まだわからないという。');
  if(d===3)await G.say('','地下街のほうから、ピアノの音が聞こえた。閉店のメロディだった。誰も、弾いていないはずなのに。');
  if(d===5)await G.say('','庁舎の案内板の、黒いテープが剥がされていた。地下二階の欄に、「記録室」と書かれている。');
  if(d===6)await G.say('','庁舎の廊下で、灰色の背広の男とすれ違った。男は、帽子を軽く持ち上げて、会釈した。振り返ると、誰もいなかった。')},
 async night(G,d){if(d>=2&&d<=6){const P=['鳴潮島','水底村','黒鉄沢','白縫村','星降の里','天輪会の里','新浜','宵町','天見台','月見台'];const a=P[(d-2)*2],b=P[(d-2)*2+1];await G.say('','夜更け。止まっているはずのラジオから、男の声が流れた。');await G.say('',`「……${a}。七日間。……${b}。七日間。……ご覧いただき、ありがとうございました」`);G.note('radio'+d,`${d}日目の夜、ラジオが事案の名を読み上げた：${a}、${b}`)}},
 use:{
  async lift(G){const c=await G.choose(['上の階（室長室）へ','屋上へ','やめておく']);if(c===0)G.warp('shitsucho',2,7,0);else if(c===1)G.warp('okujo',6,6,0)},
  async iinkai(G){const S=G.S;await G.say('','委員会室の証人席。');
   if(!S.F.hearing){await G.say('','（ここで話す機会があれば、誰かが聞いてくれるかもしれない）');return}
   if(S.day!==7||S.min<540||S.min>=900){await G.say('','（委員会は、七日目の九時から十五時までだ）');return}
   const ev=['dossier','kiroku_all','founder'].filter(k=>S.docs.includes(k)).length;if(ev<3){await G.say('','（調書と、事案の一覧と、初代の写真。三つの記録がそろわなければ、誰も信じないだろう）');return}
   const c=await G.choose(['証人席に座り、すべてを話す','やめておく']);if(c)return;return G.ending('shogen')},
  async sealed(G){const S=G.S;if(KS_GRAY(G.meta())>=10){S.F.audience=1;await G.say('','印章を捺した瞬間、書庫の奥の暗がりで、ひとりぶんの拍手が鳴った。')}}
 },
 guard:{name:'戒厳司令部の兵士',stop:'止まれ！ 民間人の立ち入りは禁止されている！',caught:'兵士たちに銃口を向けられ、地下の拘束室に連れていかれた。\n\n「関係者を、一名確保」\n\n無線の向こうで、穏やかな声が答えた。「ご苦労さま。その方は、わたしの大切なお客さまです。……記録室へ、お通しして」'},
 endings:[
  {id:'kankyaku',t:'観客席',k:'真エンド',base:['seal'],cond:S=>!!S.F.audience,x:'拍手は、ゆっくりと近づいてきた。\n\n書庫の暗がりから、灰色の背広の男が歩み出た。灰谷は、あなたの捺した印章の跡を見下ろし、満足そうにうなずいた。\n\n「お見事。十五の七日間、最後まで、よくご覧になりました」\n\n「今回は、あなたの勝ちです。わたしは、しばらく別の国の、別の舞台を見に行くことにしましょう」\n\n男は帽子を取り、深々と一礼した。顔を上げたとき、そこには、顔がなかった。\n\n――翌朝、首都に電気が戻った。特殊事案対策室の書庫には、記録がひとつ増えていた。表紙には、あなたの名前と、「終」の一文字。\n\nもう、灰色の封筒が届くことはない。たぶん。'},
  {id:'shogen',t:'証言',k:'生還',x:'あなたは、証人席で、すべてを話した。\n\n島の七日間。山の村の七日間。街の七日間。十四の場所で、ひとつの役所が、災害の名前で、何を処理してきたのか。そして、そのすべての始まりに、灰色の背広の男がいたことを。\n\n秘密会のはずの委員会の記録は、翌朝、三輪の記事で全文が公開された。特殊事案対策室は、その日のうちに解体が決まった。\n\n――あなたの証言のあと、委員会室の傍聴席で、ひとりの男が、静かに拍手をしていたという。誰も、その顔を覚えていない。'},
  {id:'juroku',t:'十六人目',k:'人怖',x:'あなたは、差し出された書類に署名した。\n\n灰谷は、満足そうに微笑んで、あなたに灰色の背広を差し出した。袖を通すと、驚くほど、ぴったりだった。\n\n「十五人の観客のうち、舞台の裏にまで来てくださったのは、あなたが初めてです。――今日から、あなたは十六人目の、案内人です」\n\n――翌年。ある島の診療所に、灰色の封筒が届いた。「着任のご案内」。差出人の欄には、あなたの字で、あなたではない名前が書かれていた。'}
 ],
 endTx:{
  escape:'公用車は、地下の専用トンネルを抜けた。\n\n地上に出ると、首都の灯が、ひとつずつ戻りはじめていた。バックミラーの中で、霞ヶ丘の官庁街だけが、暗いままだった。\n\n助手席に、灰色の封筒が置かれていた。「またのお越しを」',
  heli:'救助ヘリが、霞ヶ丘公園を離れた。眼下の官庁街は、停電の闇の中に沈んでいる。\n\n合同庁舎の屋上に、灰色の背広の男が立って、こちらに帽子を振っていた。',
  hide:'長い夜だった。暗闇の中で、ずっと、誰かが拍手をしていた。\n\n八日目の朝、首都に電気が戻った。特殊事案対策室の記録は、ひとつ増えていた。「霞ヶ丘事案」。関係者の欄に、あなたの名前があった。',
  slay:'それは、官庁街の闇の中で崩れ落ちた。首都じゅうの電灯が、一斉に灯った。\n\n夜明け。合同庁舎の前で、東雲室長が、裏返しの写真の額を、黙って見つめていた。',
  seal:'「終」の一文字に、初代の印章が重なった。書庫じゅうの記録が、一斉に、静かになった。\n\n翌朝、首都に電気が戻った。地下書庫の扉は、二度と開かなかったという。',
  doom:'七日目の夜、霞ヶ丘の闇が、首都じゅうへ広がった。\n\n翌朝、電気は戻らなかった。次の朝も、その次の朝も。……特殊事案対策室の記録は、そこで終わっている。記録する者が、いなくなったからだ。'
 }
});

})(window.K7);
