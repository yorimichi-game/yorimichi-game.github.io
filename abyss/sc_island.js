/* 深淵ノ七日間 ― 初級：島（鳴潮島のほか4つ） */
window.K7=window.K7||{};
(function(K){
const MB=K.MB,T=K.T,{rect,ob,deco,st,gt}=MB;
const {RM,EX,link,site,hide,doc,stock,pzl,pal,melody,timeAns,md}=K.VH;
const IROADS=[T.PATH,T.DOCK,T.PLAZA,T.SAND,T.BRIDGE,T.TRAIL];

/* 島の怪異10体に、どの島でも使える噂（役割を汎用の8つに置きかえる） */
const RMAP={doctor:'medic',nurse:'medic',medic:'medic',police:'law',fisher:'worker',keeper:'odd',okami:'host',shop:'shop',elder:'elder',oldman:'odd',soldier:'guard',yakuza:'guard',street:'odd',seer:'odd',psy:'medic',para:'odd',ghost:'odd',doc:'medic',body:'worker',ship:'worker'};
const FIX=t=>t.replace(/基地の/g,'観測所の').replace(/基地/g,'観測所').replace(/見張り塔/g,'見張り台').replace(/うちの若いの/g,'若いの').replace(/取引の船/g,'沖の船').replace(/駐在のおれでも/g,'おれでも');
for(const k in K.BOSS){const B=K.BOSS[k];if(!B.og)B.og=B.om.map(o=>[RMAP[o[0]]||'odd',FIX(o[1]),o[2]])}
/* ロケットランチャーのない島での、父なるダゴンの倒し方 */
const DAGON={site:'dock',put:{tnt:12,gas:3},win:'桟橋の先にダゴンの頭が現れた瞬間、桟橋の下に積みあげたTNTとガソリンが、海ごと吹き飛んだ。燃える海の中で、父なる神は長い咆哮を上げ、泡となって海の底へ沈んでいった。'};

/* 島の共通部分：診療所（病室・地下）、倉庫（マンホール）、作業場、洞窟（祭壇） */
function kit(w,R,o){let m;
 m=RM('clinic',o.clinicName,16,10,T.TILE,'#2b3134','#c8d0d0');EX(m,8);
 deco(m,3,2,'desk','診察机。');for(const x of[9,11])deco(m,x,1,'bed','病室のベッド。');site(m,'ward',10,3);
 stock(m,6,1,'medshelf',{item:'med',pool:'med',n:2,own:o.medic,giveTxt:'薬品？ ……必要なら、持っていきなさい。',theft:4});
 ob(m,{t:'craft',x:13,y:1,s:'labdesk',solid:1,r:['acid','serum'],txt0:'調剤台だ。'});
 ob(m,{t:'warp',x:1,y:8,to:'cb1',tx:2,ty:2,dir:3,s:'stairsD'});if(o.clinic)o.clinic(m);R.push(m);
 m=RM('cb1',o.clinicName+'の地下',14,8,T.CONC,'#1a1e20','#5a6266',{dark:1});ob(m,{t:'warp',x:1,y:1,to:'clinic',tx:2,ty:8,dir:0,s:'stairsU'});site(m,'basement',7,4);hide(m,'cb1_store',12,6,'locker');R.push(m);
 m=RM('souko',o.soukoName,16,9,T.CONC,'#1d1f20','#7a7e80');EX(m,8);site(m,'manhole',8,4,{s:'manhole'});
 stock(m,2,1,'crate',{item:'net',pool:'net',theft:3,txt:'漁網が山積みになっている。'});stock(m,5,1,'milred',{item:'tnt',pool:'tnt',n:4,theft:10,txt:o.tntTxt||'港の工事で使う発破用のTNTの木箱。'});if(o.souko)o.souko(m);R.push(m);
 m=RM('kobo',o.koboName,16,9,T.WOOD,'#231c16','#7a6a52');EX(m,8);
 stock(m,1,1,'gascan',{item:'gas',pool:'gas',theft:2});stock(m,3,1,'crate',{item:'coil',pool:'coil',theft:2,txt:'銅線のコイルがある。'});stock(m,5,1,'crate',{item:'flood',pool:'flood',theft:2,txt:'漁火用の投光器がある。'});stock(m,7,1,'shelfpaint',{item:'paint',pool:'paint',theft:2,txt:'船塗り用のペンキ缶が並んでいる。'});
 ob(m,{t:'craft',x:12,y:1,s:'labdesk',solid:1,r:['igniter','shield'],txt0:'作業台だ。'});
 ob(m,{t:'repair',x:14,y:6,s:'gen',solid:1,flag:'powerFixed',sk:['電気修理','機械修理'],txt:'島の発電機。止まっていて、島じゅうの街灯が消えている。',ok:'発電機が回りはじめた。島の街灯が、ひとつずつ灯っていく。',note:'島の発電機を直した'});
 if(o.kobo)o.kobo(m);R.push(m);
 m=MB.mk('cave',o.caveName,18,14,T.CAVEW,{dark:1,fl:T.CAVEF,wallTop:'#16130f',wallFace:'#4e4842'});
 rect(m,7,6,4,8,T.CAVEF);rect(m,2,2,14,5,T.CAVEF);ob(m,{t:'warp',x:8,y:13,to:'world',tx:o.mouth[0],ty:o.mouth[1]+1,dir:0});m.entry=[8,12];
 ob(m,{t:'galtar',x:9,y:2,s:'altar',solid:1});site(m,'altar',10,3);hide(m,'cave_nook',15,2,'nook');if(o.cave)o.cave(m);R.push(m);
 st(w,o.mouth[0],o.mouth[1],T.MOUTH);ob(w,{t:'warp',x:o.mouth[0],y:o.mouth[1],to:'cave',tx:8,ty:12,dir:0});site(w,'cavemouth',o.mouth[0]+1,o.mouth[1]+1);
}
function island(id,name,pal,cx,cy,rx,ry){const w=MB.world(id,name,72,54,T.SEA,pal||'def');MB.ell(w,cx,cy,rx,ry,T.GRASS,.08);return w}
K.IK={kit,island,DAGON,IROADS};

/* ================================================================
   初級2　潜女島（かづきめじま）― 海女と、海の底の母
   ================================================================ */
const KZ_SIG=['セーマン','ドーマン','籠目','巴','波','貝'];
K.addSC({id:'kazukime',tier:1,no:2,name:'潜女島',kana:'かづきめじま',sub:'母の遺品を引き取りに',
 blurb:'三十年前、海女だった母は海で死んだ。三歳だったあなたは、父に連れられて島を出た。母の海女小屋を整理してほしいという手紙が届き、あなたは生まれた島へ戻る。',
 place:'島',folk:'島民',homeName:'民宿しおさい',host:'shiomi',
 intro:['三十年前、あなたの母・ミサキは、潜女島の海女だった。ある夏の朝、潜ったまま、上がってこなかった。','三歳だったあなたは、父に連れられて島を出た。父は、二度と島の話をしなかった。その父も、去年亡くなった。','手紙が届いた。差出人は、海女頭の磯辺トメ。「お母さまの海女小屋を、整理していただきたく。島の者は、皆、あなたのお帰りを待っております」','連絡船の船長は、灰色の背広の男だった。島に着いた夜、海が荒れた。\n\n――次の船は、七日後。\n\n夜通し、沖から、細く高い笛の音が聞こえていた。'],
 greet:[['shiomi','おはようございます。民宿しおさいの汐見です。……まあ。ミサキさんに、そっくり。'],['shiomi','トメさんが、お待ちかねですよ。海女組合の小屋にいらっしゃいます。……海は、しばらく荒れるそうです。']],
 items:{kaigara:{n:'母の貝の首飾り',d:'母ミサキが身につけていた、白い貝の首飾り。耳に当てると、海の音がする。'},kagami:{n:'海女神社の神鏡',d:'海女神社の御神体。海の底を映すと伝わる。'}},
 stock:{gas:6,tnt:24,med:12,net:4,flood:4,paint:4,coil:2,can:6},
 build(){
  const w=island('world','潜女島','def',36,26,30,21);
  rect(w,59,3,10,7,T.CLIFF);rect(w,29,3,12,6,T.CLIFF);
  rect(w,34,46,2,7,T.DOCK);
  MB.shore(w);for(const[x,y]of[[64,20],[65,22],[66,25],[65,28],[64,31],[63,17]])st(w,x,y,T.ROCK);
  rect(w,28,40,10,4,T.PLAZA);
  const P=T.PATH;MB.path(w,[[35,45],[35,36],[52,36]],P);MB.path(w,[[20,36],[35,36]],P);MB.path(w,[[35,36],[35,12]],P);MB.path(w,[[35,22],[60,22],[62,26]],P);MB.path(w,[[35,22],[10,22],[9,27]],P);MB.path(w,[[35,16],[26,16]],P);MB.path(w,[[48,22],[48,8]],P);MB.path(w,[[52,22],[60,14],[62,14]],P);
  const B=o=>MB.bld(w,o);
  B({id:'inn',x:26,y:32,w:7,h:3,door:29,wall:'#d8ccb0',roof:'#3a5a7a',to:'inn',name:'民宿しおさい',mark:'inn'});
  B({id:'shop',x:38,y:32,w:5,h:3,door:40,wall:'#e0d8c0',roof:'#c84a3a',to:'shop',name:'海野商店',mark:'store'});
  B({id:'clinic',x:44,y:32,w:6,h:3,door:46,wall:'#e8e4d8',roof:'#3f8a90',to:'clinic',name:'潜女島診療所',mark:'clinic'});
  B({id:'police',x:51,y:32,w:4,h:3,door:52,wall:'#b9b3a2',roof:'#2e3c5e',to:'police',name:'駐在所',mark:'police'});
  B({id:'kumiai',x:19,y:32,w:6,h:3,door:22,wall:'#8a7a62',roof:'#3a3430',to:'kumiai',name:'海女組合の小屋'});
  B({id:'souko',x:39,y:40,w:6,h:3,door:41,wall:'#8a8a80',roof:'#4a5a6a',to:'souko',name:'漁協の倉庫',mark:'ware'});
  B({id:'kobo',x:47,y:40,w:5,h:3,door:49,wall:'#7a6a52',roof:'#3a3430',to:'kobo',name:'船大工の作業場'});
  B({id:'koya',x:58,y:24,w:4,h:3,door:59,wall:'#6a5a48',roof:'#3a3028',to:'koya',name:'ミサキの海女小屋'});
  B({id:'koya2',x:58,y:18,w:4,h:3,door:59,wall:'#6a5a48',roof:'#3a3028',name:'海女小屋',txt:'ほかの海女の小屋。戸の前に、濡れた磯着が干してある。誰のものか、名札はない。'});
  B({id:'koya3',x:56,y:29,w:4,h:3,door:57,wall:'#6a5a48',roof:'#3a3028',name:'海女小屋',txt:'古い海女小屋。戸板に、星形と格子の魔除けが刻まれている。'});
  B({id:'jinja',x:23,y:12,w:4,h:3,door:24,wall:'#7a2b22',roof:'#33261f',to:'jinja',name:'海女神社',mark:'shrine'});
  B({id:'todai',x:8,y:24,w:3,h:3,door:9,wall:'#ecebe6',roof:'#a8342a',tower:1,to:'todai',name:'見張りの灯台'});
  MB.link(w,IROADS,P);
  const R=[];let m;
  K.IK.kit(w,R,{clinicName:'潜女島診療所',soukoName:'漁協の倉庫',koboName:'船大工の作業場',caveName:'潮音洞',medic:'katsuragi',mouth:[35,8],
   clinic(m){pzl(m,14,6,'locker',{key:'kazu',mode:'digits',n:3,done:'lockerOpen',title:'古いカルテのロッカー（3桁）',txt:'先代の医師のロッカー。三桁のダイヤル。札に「還らなかった海女の数」。',ok:'カチリ。古いカルテの束が出てきた。',reward:{docs:['karte']},note:'診療所の古いロッカーを開けた'});doc(m,'boshi',4,6,'medshelf')},
   souko(m){stock(m,11,1,'gascan',{item:'fuel',once:1,own:'teppei',giveTxt:'燃料缶か。持ってけ。',theft:3});m.patrols=[[[2,6],[13,6]]]},
   kobo(m){stock(m,9,1,'crate',{item:'plug',once:1,theft:2,txt:'漁船の点火プラグの予備がある。'})},
   cave(m){deco(m,5,4,'stones','岩壁に、星形と格子の印が、無数に刻まれている。');deco(m,14,5,'stones','潮だまりの底に、白い貝の首飾りが、いくつも沈んでいる。')}});
  ob(w,{t:'vehicle',x:36,y:50,s:'boat',solid:1});
  site(w,'dock',35,51);site(w,'harborroad',35,44);site(w,'plaza',30,41);site(w,'north',46,6);site(w,'shrine',63,14,{s:'shrinebox',solid:1});
  doc(w,'ireihi',27,16,'monument');deco(w,65,25,'stones','磯の岩。潮が引くと、岩の割れ目の奥に、白い腕のようなものが見える。');
  MB.area(w,56,14,70,34,'海女の磯');MB.area(w,26,0,46,10,'潮音洞の崖');MB.area(w,4,20,14,30,'見張りの岬');MB.area(w,30,44,40,54,'港');MB.area(w,0,0,72,54,'潜女島');
  MB.decorate(w,{trees:(x,y)=>y<14?.3:.06,rocks:.02,keep:[[26,30,56,46],[56,14,70,34],[30,44,40,54],[4,20,14,30]],seed:41});
  // 民宿しおさい
  m=RM('inn','民宿しおさい',18,11,T.WOOD,'#2a2420','#c8b8a0');rect(m,1,1,6,4,T.TATAMI);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,9);
  ob(m,{t:'futon',x:3,y:2,s:'futon',solid:1});doc(m,'letter',5,1,'table');for(const x of[12,13])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});deco(m,16,1,'plant','床の間の貝細工。');R.push(m);
  // 海野商店
  m=RM('shop','海野商店',14,8,T.WOOD,'#2a241e','#c8b890');EX(m,7);for(const x of[5,6,7,8])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  stock(m,1,1,'shelfcan',{item:'can',pool:'can',own:'maho',giveTxt:'持ってって。ミサキさんの子からお金は取れないよ。'});stock(m,3,1,'shelf',{item:'light',once:1,own:'maho'});stock(m,12,1,'crate',{item:'belt',once:1,own:'maho',giveTxt:'ベルト？ 船のなら、それしかないけど。'});R.push(m);
  // 駐在所
  m=RM('police','駐在所',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'駐在所の無線機。嵐で、アンテナの線がちぎれている。',ok:'線をつなぎ直すと、本署の声が返ってきた。……大浦巡査に頼めば、防災ヘリを呼べる。',note:'駐在所の無線を直した。大浦に頼めば防災ヘリを呼べる（5日目まで）'});
  stock(m,9,1,'locker',{item:'pistol',once:1,perk:'cop',check:'鍵開け',theft:15,txt:'鍵のかかったロッカー。'});R.push(m);
  // 海女組合の小屋
  m=RM('kumiai','海女組合の小屋',16,9,T.WOOD,'#231c16','#7a6a52');EX(m,8);
  pzl(m,13,1,'safe',{key:'majinai',mode:'symbols',n:4,opts:KZ_SIG,done:'safeOpen',title:'組合の帳場箱',txt:'海女組合の帳場箱。蓋に、六つの魔除けの印を押す仕掛けがある。',ok:'蓋が開いた。中に、古い証文と、巻物が一本。',reward:{docs:['yakujo','f2']},note:'海女組合の帳場箱を開けた'});
  doc(m,'shiomihyo',3,1,'board');doc(m,'meibo',6,1,'board');doc(m,'gray',10,1,'drawer',{check:'鍵開け',ctxt:'組合長の机の引き出し。鍵がかかっている。こじ開けてみる。'});
  ob(m,{t:'rescue',x:1,y:6,s:'phone',solid:1,perm:null,txt2:'組合の非常用の衛星電話だ。',useSk:['電子工学','図書館','説得']});for(const x of[5,8,11])deco(m,x,6,'bucket','磯桶。底に、まだ潮が残っている。');R.push(m);
  // ミサキの海女小屋
  m=RM('koya','ミサキの海女小屋',12,8,T.WOOD,'#231c16','#6a5a48');EX(m,6);
  pzl(m,2,1,'chest',{key:'tanjo',mode:'digits',n:4,done:'chestOpen',title:'母の行李の錠（4桁）',txt:'母の行李。四桁の番号錠。蓋の裏に、母の字で「あの子の生まれた日」。',ok:'行李が開いた。中に、白い貝の首飾りと、一冊の日記。',reward:{items:{kaigara:1},docs:['nikki']},note:'母の行李を開け、貝の首飾りと日記を見つけた'});
  doc(m,'tenugui',6,1,'board');deco(m,9,1,'bucket','母の磯桶。ノミと、磯笛が入っている。');hide(m,'koya_floor',10,5,'hatch');R.push(m);
  // 見張りの灯台
  m=RM('todai','見張りの灯台',12,9,T.CONC,'#1c1e20','#c8c8c0');EX(m,6);rect(m,1,4,10,1,T.WALL);
  ob(m,{t:'door',x:6,y:4,s:'door',solid:1,flag:'todaiOpen',col:'#6a6e72',pz:{key:'oshio',mode:'time',title:'灯室のからくり錠',txt:'灯室へ上がる扉。古い時計の錠がついている。「大潮の満ち潮の刻に開く」',ok:'錠が外れた。螺旋階段の上から、潮風が吹き下りてくる。',ng:'ガチン、と鈍い音。',note:'灯台の灯室を開けた'}});
  doc(m,'f3',3,1,'chest');hide(m,'todai_top',9,1,'hatch');deco(m,6,1,'telescope','見張りの望遠鏡。沖の一点を向いたまま、錆びついている。');R.push(m);
  // 海女神社
  m=RM('jinja','海女神社',14,9,T.WOOD,'#1e1612','#6a3a2a');EX(m,7);
  pzl(m,10,1,'shrinebox',{key:'mel',mode:'notes',n:5,done:'fueDone',title:'奉納の磯笛を吹く（5音）',txt:'拝殿に、奉納された古い磯笛が並んでいる。海女が潜る前に吹く、ひゅう、という息の音。',lbl:'吹いてみる',ok:'最後の音が拝殿に響くと、奉納箱の底板が外れた。古い護符が隠されていた。',reward:{items:{charm:1}},note:'海女神社で磯笛の調べを吹き、護符を手に入れた'});
  ob(m,{t:'relic',item:'kagami',x:7,y:1,s:'shrinebox',solid:1,own:'tome',txt:'海女神社の御神体を納めた箱。',takeLbl:'神鏡を持ち出す',theft:20,note:'海女神社から神鏡を持ち出した'});
  doc(m,'f1',3,1,'chest',{check:'図書館',ctxt:'拝殿の古い長持に、奉納帳がある。読んでみる。'});hide(m,'jinja_back',12,6,'hatch');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'inn',x:4,y:3,dir:0},wake:{map:'inn',x:4,y:3,dir:0},mobZone:[18,12,58,44],killAlt:{dagon:DAGON},
 npcs:[
  {id:'tome',name:'海女頭・磯辺トメ',role:'海女頭',slots:['elder'],map:'kumiai',x:8,y:4,pal:pal('#d8a878','#e8e8e0','#e8e4da','#3a3a44'),
   l:['……よう帰ってきたね。あんたが三つのときに、抱っこしたことがあるんだよ。','ミサキは、島でいちばんの海女だった。いちばん深く潜って、いちばん長く息が続いた。','海女はね、死なないんだよ。……海に還るだけさ。','今夜は、大潮だね。'],cold:'……あんたも、島を嫌うのかい。',
   topics:[{id:'truth',label:'母のことを問いただす',when:(G,S)=>S.docs.includes('nikki'),run:async(G,n)=>{await G.say(n.name,'……日記を読んだんだね。');await G.say(n.name,'潜女島の海女は、江戸のころから、海の底の方々と約定を交わしてきた。豊漁と、海女の命を守ってもらうかわりに、潮の血の濃い者は、いずれ海に還る。');await G.say(n.name,'ミサキは、死んじゃいない。海の底で、ずっとあんたを待ってる。……あんたにも、ミサキの血が流れてる。首筋の痣、もう出てきてるだろう。');await G.say(n.name,'あんたを島に呼んだのは、わたしだよ。ミサキに、あんたを会わせてやりたかった。……悪いことをしたとは、思ってない。');G.note('tome','トメ：母は死んでいない。海の底で待っている。あなたにも潮の血が流れている')}}]},
  {id:'shiomi',name:'女将・汐見',role:'民宿の女将',slots:['host'],map:'inn',x:13,y:2,food:1,foodTxt:'さざえの壺焼き、包んでおきましたよ。',pal:pal('#f0d0b0','#3a2a22','#5a7a9a','#4a4a5a'),
   l:['民宿しおさいの汐見です。ゆっくりしていってくださいね。','ミサキさんとは、子どものころ一緒に潜ってたんですよ。わたしは息が続かなくて、海女にはなれなかったけど。','夜中に、沖から笛の音がするでしょう？ 磯笛ですよ。海女が、息を吐く音。……海の上には、誰もいないのにね。','今夜は大潮。外に出ないでくださいね。'],cold:'……ごめんなさい。いまは、お部屋にいてください。'},
  {id:'katsuragi',name:'医師・葛城',role:'診療所の医師',slots:['medic'],map:'clinic',x:5,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#5a5a5a','#e6e4dc','#555555',{inner:'#4a6a8a',coat:1}),
   l:['葛城です。島に来て三年になります。','島の海女さんたちの首筋には、みんな同じ痣があるんです。年をとるほど、濃くなる。','三十年前の記録を見ました。海で亡くなった海女の遺体は、一体も上がっていないんです。一体も。','今夜は、診療所にいます。'],cold:'……すみません、診察中です。'},
  {id:'oura',name:'巡査・大浦',role:'駐在',slots:['law'],map:'police',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['駐在の大浦です。嵐で、本署との無線が切れてしまって。','この島では、海女の行方不明は「事故」で処理する決まりなんだそうです。前任者の申し送りにありました。','夜の磯に、白い磯着の女が立っていたって通報が。……見に行ったら、足跡が海へ続いてました。','今夜は、見回りに出ます。'],cold:'……あまり、磯に近づかないでください。'},
  {id:'maho',name:'海野真帆',role:'商店の娘',slots:['shop'],map:'shop',x:6,y:2,pal:pal('#f4d8c0','#3a2a22','#e8a060','#3a3a44'),
   l:['いらっしゃい！ ……あ、ミサキさんの。母から聞いてます。','わたし、海女にはならないんです。母に、絶対だめだって言われてて。','最近、環奈ちゃんが店に来ないんです。島でいちばん若い海女なんだけど……首を、スカーフで隠すようになって。','大潮の夜は、店を閉めるんです。島の決まりで。'],cold:'……ごめんなさい。もう、閉めますね。'},
  {id:'teppei',name:'漁師・鉄平',role:'漁師',slots:['worker'],map:'world',x:37,y:46,present:S=>S.min<1140,pal:pal('#d8a878','#2a2a2a','#3a5a7a','#2a3a4a',{hat:'#e8e8e8'}),
   l:['鉄平だ。この島で、海に潜らねえ男は漁師になる。','沖の海の底に、鳥居が立ってるんだ。網を入れると、ときどき引っかかる。','大潮の夜は、漁に出ちゃならねえ。海女たちが、帰ってくるからな。','……今夜は、海を見るなよ。'],cold:'……悪いが、網の手入れ中だ。',
   topics:[{id:'boat',label:'漁船のことを相談する',run:async(G,n)=>{await G.say(n.name,'おれの船か。嵐で点火プラグが割れて、燃料も流された。ベルトも切れてる。');await G.say(n.name,'プラグは船大工の作業場、燃料は漁協の倉庫、ベルトは海野商店にある。……島を出るつもりなら、直すときは手を貸す。');G.note('boat','漁船：点火プラグ（作業場）・燃料缶（漁協の倉庫）・ベルト（海野商店）')}},
    {id:'gun',label:'猟銃を貸してほしいと頼む（説得）',when:(G,S)=>!S.F.gunOK&&!S.items.rifle,run:async(G,n)=>{const r=await G.check('説得',G.S.day>=5?20:0);if(r.ok){G.S.F.gunOK=1;G.give('rifle');await G.say(n.name,'……鳥撃ちの猟銃だ。弾は少ねえぞ。');await G.say('','猟銃を手に入れた。')}else await G.say(n.name,'銃は貸せねえ。')}}]},
  {id:'jinpachi',name:'浜の老人・甚八',role:'浜の老人',slots:['odd'],map:'world',x:62,y:22,present:S=>S.min<1200,hint:'hide',hintTxt:'……いざとなったら、「{H}」に隠れろ。あそこには、潮が届かん。',pal:pal('#d6b08c','#d2cec3','#6b6458','#4c483f'),
   l:['……ミサキの子か。目が、そっくりだ。','わしは、海女の亭主だった。女房は四十年前に、海に還った。','大潮の夜、磯に立ってみろ。還った女たちが、浅瀬まで上がってくる。……わしは毎年、女房の顔を見に行く。','今夜は、大潮じゃ。'],cold:'……'},
  {id:'araiso',name:'若衆頭・荒磯',role:'漁協の若衆頭',slots:['guard'],map:'world',x:42,y:44,present:S=>S.min<1140,pal:pal('#d8a878','#1a1a1a','#2a3a5a','#1a2a3a'),
   l:['漁協の荒磯だ。よそ者は、倉庫に近づくな。','約定は、島の決まりだ。よそ者が口を出すことじゃない。','あんたは、よそ者じゃなかったな。……ミサキさんの子だ。','今夜は、島の者は家にこもる。'],cold:'……次に倉庫をうろついたら、海に放りこむぞ。'},
  {id:'kanna',name:'若い海女・環奈',role:'島でいちばん若い海女',slots:['none'],rumor:false,map:'world',x:60,y:28,present:S=>S.min<1080&&S.day<6,pal:pal('#f0d8c0','#2a1e18','#e8e4da','#3a3a44'),
   l:['……あなた、ミサキさんの子なんだってね。','わたし、海女になって二年。……最近、海の中で、息をしなくても平気なの。','首の痣、見る？ ……ほら。えらみたいでしょう。','……'],cold:'……'},
  {id:'misaki',name:'海から来た女',role:'母',slots:['none'],rumor:false,warm:1,coldOK:1,map:'world',x:66,y:27,present:S=>S.day>=5&&S.min>=1080,pal:pal('#c8d8d0','#1a2a2a','#e8eae4','#c8cac4'),
   l:['……','……','……','……'],
   talk:async(G,n)=>{const S=G.S;await G.say('','浅瀬に、白い磯着の女が立っていた。濡れた髪が、肩に張りついている。首筋に、深い裂け目がいくつも並んでいた。');await G.say(n.name,'……おかえり。大きくなったね。');
    if(S.F.hahaBless){await G.say(n.name,'陸の子に、なったんだね。……それでいいの。');return false}
    await G.say(n.name,'ずっと、海の底から、あなたの声を聞いてた。島を出ていった日の、泣き声も。……一緒においで。海の底は、静かで、あたたかいよ。');
    const c=await G.choose(['母と一緒に、海へ入る','「わたしは、陸で生きる」と答える','黙って、立ち去る']);
    if(c===0)return G.ending('umi');
    if(c===1){S.F.hahaBless=1;await G.say(n.name,'…………。');await G.say(n.name,'そう。お父さんに、似たのね。');await G.say(n.name,'なら、ひとつだけ教えてあげる。いま海の底で目を覚ましかけているものの、名前。……わたしたちも、あれは怖いの。');S.known=true;await G.say('',`母は、その名を、磯笛のような息で、あなたの耳にささやいた。――${G.B.n}。`);if(!S.items.kaigara){G.give('kaigara');await G.say(n.name,'これ、持っていきなさい。わたしの首飾り。');await G.say('','母の貝の首飾りを手に入れた。')}G.note('haha','海の母に「陸で生きる」と答えた。母は、眠れるものの名を教えてくれた');return false}
    await G.sanLoss(2,'海から来た母');return false}}
 ],
 docs:{
  letter:{t:'海女頭からの手紙',x:'前略\n\nお母さまの海女小屋を、そろそろ整理していただきたく、お便りいたしました。島の者は皆、あなたのお帰りを待っております。\n\n連絡船の手配は、灰谷さまが整えてくださいました。\n\n潜女島海女組合　磯辺トメ'},
  ireihi:{t:'海女の慰霊碑',x:'潜女島　海女之碑\n\n海に潜りて還らざる海女、これまで{KAZUK}名。その魂、海の底にて安らかならんことを。\n\n裏に、小さく彫られている。「還らざるにあらず。還りたるなり」'},
  boshi:{t:'母子手帳の写し',x:'診療所に保管されていた、三十年以上前の母子手帳の写し。\n\n母：ミサキ（海女）\n出生：{TANJOK}　潜女島診療所にて\n\n備考欄に、医師の字。「母子ともに健康。ただし、新生児の首筋に、母と同じ痣あり」'},
  nikki:{t:'母の日記',x:'あの子が三つになった。首筋の痣が、少しずつ濃くなっていく。わたしと同じだ。\n\n約定の海女は、いずれ海に還る。わたしも、もうすぐだ。夜になると、海の底から、母や祖母が呼ぶ。\n\nあの人に頼んだ。わたしが還ったら、あの子を島から連れて出て、と。陸の子にしてやって、と。\n\nあの子が泣いたら、この調べを吹いてやって。――{MEL}'},
  tenugui:{t:'海女の手拭い',x:'母の手拭い。端に、魔除けの印が刺繍されている。\n\n潜る前に、海女は額にこの印を描く。印の順――{SIG}。'},
  shiomihyo:{t:'潮見表',x:'今月の潮見表。\n\n大潮の日：七日目\n満潮の刻：{OSHIOK}\n\n赤い字で書きこみ。「この刻、海女は磯へ出ず。還った者が、上がってくる」'},
  meibo:{t:'海女の名簿',x:'潜女島海女組合　名簿\n\nトメ、ミサキ、……。ミサキの名の横に、朱で「還る」。日付は三十年前の夏。\n\n名簿のいちばん新しい行は、環奈。その下に、鉛筆で、まだ書かれていない名前のための空欄がひとつ。'},
  yakujo:{t:'海の底との証文',x:'潜女島と海の底の方々との約定\n\n一、海の底の方々は、島に豊漁と、潜る海女の命の守りを与う\n一、島は、潮の血の濃き海女を、七十年ごとに海へ還す\n\n――末尾に、昭和の書き添え。「約定の血を継ぐ者が島を出たる場合、必ず呼び戻すこと」'},
  karte:{t:'古いカルテの束',x:'先代医師の記録。\n\n海女の首筋の痣は、加齢とともに深い裂け目となり、呼吸の機能を持つに至る。\n\n「海で死んだ」とされる海女の家族は、全員、葬儀に出ていない。誰も、泣いていない。'},
  f1:{t:'海女の祓詞（一）',x:'拝殿の奉納帳に写された、古い祓詞。\n\n海の底の眠れるものを鎮むるには、海女神社の神鏡と、海に還りし海女の形見をそろえ、潮音洞の奥にて祈るべし。'},
  f2:{t:'海女の祓詞（二）',x:'形見を祭壇に供え、神鏡に海の底を映せ。眠れるものの名を三たび唱え、潮の引くを待て。'},
  f3:{t:'海女の祓詞（三）',x:'灯室に隠されていた紙片。\n\n祈りは一度きり。海に還りし者の声を聞きし者の祈りは、よく届く。'},
  gray:{t:'灰色の頁（十一）',x:'引き出しの奥に、灰色の封筒。三十年前の日付。\n\n「三歳の子を、本土へ連れ出す船の手配、承りました。お父上には、二度と島へ戻らぬよう、よくお伝えしておきます」\n\nその下に、万年筆の追記。\n「――そして三十年後、お戻りいただく船も、わたしが手配いたしましょう。　灰谷」'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),t=timeAns(rnd,kj,'午後'),kz=100+rnd(300);return{tanjo:d.v,tanjoK:d.k,oshio:t.v,oshioK:t.k,kazu:String(kz),kazuK:kj(kz),majinai:shuf(KZ_SIG.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{TANJOK:z.tanjoK,OSHIOK:z.oshioK,KAZUK:z.kazuK,SIG:z.majinai.join('、'),MEL:z.mel.join('　')}},
 hides:{cb1_store:['診療所の地下の物置','物置の床が、海水で濡れている。'],cave_nook:['潮音洞の岩の割れ目','割れ目の奥から、潮が満ちてくる。'],koya_floor:['母の海女小屋の床下','床下から、磯笛の音がする。ここはだめだ。'],todai_top:['灯台の灯室','灯室の窓から、沖の白い影がこちらを見上げている。'],jinja_back:['海女神社の拝殿の裏','拝殿の裏は、濡れた足跡でいっぱいだ。']},
 sites:{dock:'港の桟橋の先',altar:'潮音洞の祭壇',north:'北の浜',manhole:'漁協の倉庫のマンホール',shrine:'磯の祠',cavemouth:'潮音洞の入口',plaza:'港の広場',ward:'診療所の病室',basement:'診療所の地下',harborroad:'港へ下る坂道'},
 vehicle:{name:'鉄平の漁船',short:'海',parts:['plug','fuel','belt'],helper:'teppei',goal:'鉄平の漁船で島を出る',hint:'港の漁船を直せば、7日目に海から島を出られる（点火プラグ・燃料缶・ベルト）。',txt:'港につながれた鉄平の漁船だ。点火プラグが割れ、燃料は空、ベルトが切れている。',ok:'エンジンが、力強く唸りを上げた。',depart:'あなたは漁船に乗りこみ、港を離れた。'},
 rescue:{name:'防災ヘリ',place:'港の広場',zone:[28,40,37,43],spot:[30,40],site:'plaza',perm:'oura',need:'radioFixed',hint:'駐在所の無線を直して大浦巡査に頼むか、海女組合の衛星電話で、5日目までに要請する。7日目の12時〜15時に港の広場へ。',okTxt:'「了解。七日目の正午、潜女島の港の広場に防災ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['kaigara','kagami'],txt:'潮音洞の最奥。潮だまりの上に、平たい岩の祭壇がある。',lbl:'母の首飾りを供え、神鏡に海の底を映して祈る',pray:'母の首飾りを祭壇に供え、神鏡を潮だまりにかざした。鏡の中に、海の底の、白い鳥居が映った。',fragName:'海女の祓詞',hint:'「眠れるものの名」を知ったうえで、潮音洞の祭壇で祈る。海の母なら、その名を知っているかもしれない。祈りは一度きり。'},
 T:{oldbook:'神社の倉を片づけてたら、こんな古い本が出てきたんですって。海女の古い言い伝えだとか。読めます？',notice:'{I}がなくなったって、トメさんが……。まさか、ミサキさんの子が、ねえ。',deadline:'防災無線が鳴った。「……防災ヘリの要請受付は、本日までです……」',caught:'浜で倒れてたんですよ。ずぶ濡れで……。海に、入ったんですか？',glare:'民宿の外で、島の者たちが、黙ってあなたの首筋を見ている。'},
 async morning(G,d){const S=G.S;
  if(d===2)await G.say('','朝の浜に、海女たちが並んで潜っていくのが見えた。誰も、息つぎに上がってこない。……ずいぶん経ってから、全員が、平気な顔で上がってきた。');
  if(d===3)await G.say('','洗面所の鏡を見て、首筋に、薄い痣があるのに気づいた。……昨日まで、こんなものはなかった。');
  if(d===5){await G.say('','浜に、白い磯着が一枚、打ち上げられていた。襟に、刺繍の名前。「ミサキ」。');await G.sanLoss(2,'母の磯着');G.note('isogi','浜に母の名の磯着が打ち上げられた')}
  if(d===6){await G.say('','首筋の痣が、深くなっていた。指で触れると、ひらいた。……息が、そこから漏れた。');await G.sanLoss(3,'首筋の裂け目');G.note('era','首筋の痣が、えらのようにひらいた')}},
 async night(G,d){if(d===3){await G.say('','夜更け。沖から、磯笛の音が聞こえる。ひゅう……ひゅう……。ひとつではない。何十もの磯笛が、島をとりかこんでいる。');G.note('fue','夜の沖から、何十もの磯笛が聞こえた')}
  if(d===5)await G.say('','窓の外の磯に、白い人影が立っている。浅瀬の中に、膝まで浸かって、じっとこちらを見ている。')},
 endings:[
  {id:'umi',t:'母の海',k:'変異',x:'母の手は、冷たくて、やわらかかった。\n\n膝まで、腰まで、胸まで。海の水が、首筋の裂け目から、すうっと流れこんできた。息が、楽になった。\n\n海の底には、白い鳥居と、白い磯着の女たちがいた。母と、祖母と、その母と。みんな、あなたの顔を見て、笑っていた。\n\n――翌年の夏、潜女島の海女名簿の空欄に、あなたの名前が書きこまれた。朱で、「還る」と。'},
  {id:'oka',t:'陸の子',k:'真エンド',base:['ship','heli','hide','seal','slay'],cond:S=>!!S.F.hahaBless,x:'あなたは、陸で生きることにした。\n\n首筋の痣は、本土に戻ってから、少しずつ薄くなった。医者は、首をかしげていた。\n\n毎年、夏の大潮の夜になると、どこにいても、遠くから磯笛の音が聞こえる。ひゅう、と、ひとつだけ。\n\nあなたは窓を開けて、母の調べを、口笛で吹き返す。'}
 ],
 endTx:{
  ship:'漁船は、荒れた海へ出た。\n\n振り返ると、島の磯に、白い磯着の女たちが、ずらりと並んでいた。誰も、手を振らなかった。ただ、あなたの船を、じっと見送っていた。\n\n本土の港に着いたとき、首筋の痣が、ひりひりと痛んだ。',
  heli:'防災ヘリが、港の広場を離れた。眼下の海の中に、白い鳥居が透けて見えた。\n\n鳥居のまわりを、白い人影が、ゆっくりと泳いでいた。',
  hide:'長い夜だった。外を、濡れた足音が、一晩じゅう行き来した。磯笛の音が、戸のすぐ外で鳴った。\n\n八日目の朝。島の海女小屋は、どれも空っぽだった。浜に、磯着が何枚も脱ぎ捨てられていた。',
  slay:'それは、海の底へ崩れ落ちていった。島をとりかこんでいた磯笛の音が、ひとつ、またひとつと途切れていく。\n\n夜明けの磯で、トメが、海に向かって手を合わせていた。「……ミサキ。すまなかったね」',
  seal:'神鏡の中の白い鳥居が、ゆっくりと海の底へ沈んでいった。\n\n潮が引いていく。夜明けの磯で、海女たちが、首筋に手を当てて、顔を見合わせていた。痣が、薄くなっている。\n\n連絡船が来た日、トメが港まで見送りに来た。「……ミサキも、喜んでるよ」',
  doom:'七日目の夜、大潮の海が、島を呑んだ。\n\n翌朝、潜女島には、誰もいなかった。海の底に、白い鳥居と、ひとつ増えた鳥居の影が、ゆらゆらと揺れていた。'
 }
});
/* ================================================================
   初級3　白檀島（びゃくだんじま）― 研究所の高額短期バイト
   ================================================================ */
const BY_COL=['赤','青','黄','緑','白','黒'];
K.addSC({id:'byakudan',tier:1,no:3,name:'白檀島',kana:'びゃくだんじま',sub:'日給五万円の七日間',
 blurb:'「離島での生活モニター・七日間・日給五万円」。求人に応募したあなたは、白檀島の研究所に「モニター七号」として迎えられる。一号から六号は、どこへ行ったのか。',
 place:'島',folk:'島民',homeName:'モニター宿舎',host:'hino',
 intro:['求人は、灰色の封筒で届いた。「離島での生活モニター　七日間　日給五万円　経験不問」。応募した覚えは、なかった。','白檀島は、香木の白檀が自生する小さな島だ。島の北の半分を、白い研究所が占めている。「白檀生命科学研究所」。','主任研究員の朝霧は、やさしい声の女性だった。「あなたは、モニター七号です。この島で、ふつうに七日間暮らしてください。それだけでいいの」','その夜、島は嵐に包まれた。研究所の船も、島の船も、港から出られなくなった。\n\n――次の船は、七日後。\n\n宿舎のベッドは七つあった。一号から六号の名札は、ついたままだった。'],
 greet:[['hino','おはようございます。宿舎の世話係の日野です。七号さん、ですね。……朝ごはんの前に、検温をお願いします。'],['hino','一号さんから六号さんは……ええと、もう、お帰りになりました。たぶん。']],
 items:{hyohon:{n:'原標本',d:'研究所の地下で保管されていた、ガラス瓶入りの「原標本」。中身は、ゆっくり脈打っている。'},koboku:{n:'白檀の香木',d:'白檀神社の御神木から削られた香木。焚くと、悪いものが退くと伝わる。'},key8:{n:'高速艇のキー',d:'研究所の高速艇のキー。'}},
 stock:{gas:6,tnt:24,med:12,net:4,flood:4,paint:4,coil:2,can:6},
 build(){
  const w=island('world','白檀島','def',36,27,30,22);
  rect(w,6,16,6,5,T.CLIFF);rect(w,35,47,2,6,T.DOCK);MB.shore(w);
  rect(w,26,38,10,4,T.PLAZA);rect(w,26,6,22,12,T.CONC);
  const P=T.PATH;MB.path(w,[[36,46],[36,30],[50,30]],P);MB.path(w,[[18,30],[36,30]],P);MB.path(w,[[36,30],[36,18]],P);MB.path(w,[[26,22],[60,22],[60,24]],P);MB.path(w,[[26,22],[18,22],[18,17]],P);MB.path(w,[[18,22],[9,22],[9,21]],P);MB.path(w,[[48,18],[52,14]],P);MB.path(w,[[40,18],[40,6]],P);
  const B=o=>MB.bld(w,o);
  B({id:'kenkyu',x:28,y:7,w:16,h:6,door:35,wall:'#ecebe6',roof:'#c8ccd0',to:'kenkyu',name:'白檀生命科学研究所',flat:1,fh:4,lit:1});
  B({id:'shukusha',x:14,y:13,w:8,h:4,door:17,wall:'#e0dcd0',roof:'#5a6a7a',to:'shukusha',name:'モニター宿舎',flat:1,fh:2});
  B({id:'clinic',x:46,y:12,w:6,h:3,door:48,wall:'#ecebe6',roof:'#3f8a90',to:'clinic',name:'研究所の医務室',mark:'clinic',flat:1});
  B({id:'amimoto',x:16,y:32,w:6,h:3,door:18,wall:'#8a7a62',roof:'#3a3430',to:'amimoto',name:'網元の家'});
  B({id:'shop',x:24,y:32,w:5,h:3,door:26,wall:'#e0d8c0',roof:'#c84a3a',to:'shop',name:'島の売店',mark:'store'});
  B({id:'police',x:40,y:32,w:4,h:3,door:41,wall:'#b9b3a2',roof:'#2e3c5e',to:'police',name:'駐在所',mark:'police'});
  B({id:'school',x:46,y:32,w:7,h:3,door:49,wall:'#e8dcc0',roof:'#6a8a4a',to:'school',name:'白檀分校',mark:'school'});
  B({id:'souko',x:39,y:39,w:6,h:3,door:41,wall:'#8a8a80',roof:'#4a5a6a',to:'souko',name:'漁協の倉庫',mark:'ware'});
  B({id:'kobo',x:46,y:39,w:5,h:3,door:48,wall:'#7a6a52',roof:'#3a3430',to:'kobo',name:'網元の作業小屋'});
  B({id:'jinja',x:58,y:20,w:4,h:3,door:59,wall:'#7a2b22',roof:'#33261f',to:'jinja',name:'白檀神社',mark:'shrine'});
  MB.link(w,IROADS,P);
  const R=[];let m;
  K.IK.kit(w,R,{clinicName:'研究所の医務室',soukoName:'漁協の倉庫',koboName:'網元の作業小屋',caveName:'白檀の洞',medic:'mikage',mouth:[9,20],tntTxt:'岩礁の工事で使った発破用のTNT。',
   clinic(m){doc(m,'kenon',4,6,'board');pzl(m,14,6,'locker',{key:'taion',mode:'digits',n:3,done:'lockerOpen',title:'モニター記録のロッカー（3桁）',txt:'医務官のロッカー。三桁のダイヤル。札に「七号の最初の数値」。',ok:'カチリ。モニターたちの記録の束と、巻物が一本。',reward:{docs:['karte','f3']},note:'医務室のロッカーを開けた'})},
   souko(m){stock(m,11,1,'gascan',{item:'fuel',once:1,theft:3,txt:'船の燃料缶がある。'})},
   kobo(m){stock(m,9,1,'crate',{item:'battery',once:1,theft:2,txt:'船外機のバッテリーがある。'})},
   cave(m){deco(m,5,4,'stones','岩壁に、白い根のようなものが、びっしりと這っている。白檀の匂いがする。')}});
  ob(w,{t:'vehicle',x:37,y:50,s:'boat',solid:1});
  site(w,'dock',36,51);site(w,'harborroad',36,44);site(w,'plaza',28,39);site(w,'north',40,5);site(w,'shrine',61,17,{s:'shrinebox',solid:1});deco(w,63,17,'tree','白檀の御神木。幹に、注連縄が巻かれている。');
  doc(w,'kanban',34,19,'sign');
  MB.area(w,26,5,48,19,'研究所の敷地');MB.area(w,4,14,14,22,'白檀の洞の崖');MB.area(w,32,44,40,54,'港');MB.area(w,0,0,72,54,'白檀島');
  MB.decorate(w,{trees:(x,y)=>x>54||y<6?.3:.06,rocks:.02,keep:[[24,4,52,20],[14,28,54,44],[32,44,40,54],[4,14,14,24]],seed:43});
  // モニター宿舎
  m=RM('shukusha','モニター宿舎',20,11,T.TILE,'#22262a','#d8dcd8');EX(m,10);
  for(let i=0;i<7;i++)ob(m,i===6?{t:'bed',x:2+i*2,y:2,s:'bed',solid:1}:{t:'deco',x:2+i*2,y:2,s:'bed',solid:1,txt:`${i+1}号のベッド。名札がついたまま、シーツはきれいに整えられている。`});
  pzl(m,16,5,'locker',{key:'col',mode:'symbols',n:4,opts:BY_COL,done:'rokuOpen',title:'六号のロッカー',txt:'六号の名札のついたロッカー。四つの色を選ぶ錠がついている。扉の内側に、六号の字で「腕輪の色の順」。',ok:'ロッカーが開いた。中に、くしゃくしゃのノートと、巻物が一本。',reward:{docs:['rokugo','f2']},note:'六号のロッカーを開けた'});
  doc(m,'saiyo',3,5,'table');doc(m,'shokuin',8,5,'board');doc(m,'udewa',12,5,'board');for(const x of[14,15])ob(m,{t:'counter',x,y:8,s:'counter',solid:1,pass:1});hide(m,'shukusha_floor',18,9,'hatch');R.push(m);
  // 研究棟
  m=RM('kenkyu','白檀生命科学研究所',24,12,T.TILE,'#1e2024','#e0e4e4');EX(m,6);rect(m,11,1,1,10,T.WALL);rect(m,12,5,11,1,T.WALL);
  ob(m,{t:'door',x:11,y:8,s:'door',solid:1,flag:'labOpen',col:'#8a9498',pad:1,pz:{key:'id',mode:'digits',n:4,title:'研究区画のカードリーダー（4桁）',txt:'研究区画の扉。職員番号を入力する錠。主任研究員の番号なら、どの扉も開くらしい。',ok:'ピッ――扉が開いた。冷たい空気と、甘い木の匂い。',ng:'ブー、と低い音。',note:'研究区画に入った'}});
  ob(m,{t:'door',x:18,y:5,s:'door',solid:1,flag:'serverOpen',col:'#6a7a8a',pad:1,pz:{key:'bk',mode:'time',title:'サーバー室の時計錠',txt:'サーバー室の扉。「バックアップの時刻のみ開錠」と表示されている。',ok:'錠が外れた。サーバーの唸りが聞こえる。',ng:'ブー。',note:'サーバー室を開けた'}});
  ob(m,{t:'script',fn:'upload',x:20,y:1,s:'pc',solid:1});ob(m,{t:'rescue',x:14,y:1,s:'phone',solid:1,perm:null,txt2:'サーバー室の衛星回線の電話だ。',useSk:['電子工学','図書館','説得']});
  ob(m,{t:'relic',item:'hyohon',x:16,y:9,s:'tank',solid:1,txt:'冷却槽の中に、ガラス瓶が一本。「原標本」とラベル。中身が、ゆっくり脈打っている。',takeLbl:'原標本を持ち出す',theft:20,note:'研究所から原標本を持ち出した'});
  doc(m,'monitors',13,7,'desk');doc(m,'tochoku',21,7,'board');for(const x of[3,6,9])deco(m,x,1,'sofa','待合のソファ。');deco(m,13,9,'tank','培養槽。白い根のようなものが、液の中で揺れている。');
  m.patrols=[[[12,10],[22,10]],[[2,5],[9,5]]];R.push(m);
  // 網元の家
  m=RM('amimoto','網元の家',14,8,T.TATAMI,'#211a17','#7a6a52');EX(m,7);doc(m,'komoriuta',3,1,'board');doc(m,'gray',10,1,'drawer',{check:'鍵開け',ctxt:'網元の文机の引き出し。鍵がかかっている。こじ開けてみる。'});deco(m,6,1,'shrinealtar','神棚。白檀の香りが、強く漂っている。');R.push(m);
  // 島の売店
  m=RM('shop','島の売店',14,8,T.WOOD,'#2a241e','#c8b890');EX(m,7);for(const x of[5,6,7,8])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  stock(m,1,1,'shelfcan',{item:'can',pool:'can',own:'hana',giveTxt:'持っていきな。研究所のお客さんは、みんな痩せて帰るからね。'});stock(m,3,1,'shelf',{item:'light',once:1,own:'hana'});R.push(m);
  // 駐在所
  m=RM('police','駐在所',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'駐在所の無線機。研究所の人間が、何かの部品を「点検のため」と持っていったらしい。',ok:'代わりの部品でつなぐと、本署の声が返ってきた。……岡部巡査に頼めば、防災ヘリを呼べる。',note:'駐在所の無線を直した。岡部に頼めば防災ヘリを呼べる（5日目まで）'});R.push(m);
  // 白檀分校
  m=RM('school','白檀分校',18,10,T.WOOD,'#2a2420','#e8dcc0');EX(m,9);
  pzl(m,4,1,'piano',{key:'mel',mode:'notes',n:5,done:'pianoDone',title:'古いピアノを弾く（5音）',txt:'教室の隅のアップライトピアノ。',lbl:'弾いてみる',ok:'最後の音が消えると、ピアノの屋根の裏から、古い護符が落ちてきた。',reward:{items:{charm:1}},note:'分校のピアノで子守唄を弾き、護符を手に入れた'});
  hide(m,'school_store',16,1,'locker');for(const[x,y]of[[6,5],[9,5],[12,5]])deco(m,x,y,'desk','小さな机。いまは、子どもは三人しかいない。');R.push(m);
  // 白檀神社
  m=RM('jinja','白檀神社',14,9,T.WOOD,'#1e1612','#6a3a2a');EX(m,7);
  ob(m,{t:'relic',item:'koboku',x:7,y:1,s:'shrinebox',solid:1,own:'shiraishi',txt:'御神木から削られた香木を納めた箱だ。',takeLbl:'香木を持ち出す',theft:20,note:'白檀神社から香木を持ち出した'});
  doc(m,'f1',3,1,'chest',{check:'図書館',ctxt:'拝殿の古い長持に、島の古文書がある。読んでみる。'});hide(m,'jinja_back',12,6,'hatch');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'shukusha',x:14,y:3,dir:0},wake:{map:'shukusha',x:14,y:3,dir:0},mobZone:[14,20,58,44],killAlt:{dagon:DAGON},
 npcs:[
  {id:'asagiri',name:'主任研究員・朝霧',role:'主任研究員',slots:['none'],rumor:false,warm:1,map:'kenkyu',x:4,y:8,pal:pal('#f0d8c0','#2a1e18','#e8e8e8','#3a3a44',{inner:'#c8d8e8',coat:1}),
   l:['おはよう、七号さん。体調はどう？','この島の白檀にはね、不思議な力があるの。人の体を、少しだけ、長持ちさせる力。','あなたは、とても数値がいいの。……一号さんより、ずっと。','今日で、モニターは終わりね。'],cold:'……七号さん。困らせないで。',
   topics:[
    {id:'truth',label:'一号から六号のことを問いただす',when:(G,S)=>S.docs.includes('monitors'),run:async(G,n)=>{await G.say(n.name,'……記録を、見たのね。');await G.say(n.name,'あの人たちは、死んでいないわ。白檀の根に、つながっただけ。この島の地下には、ずっと昔から、根のように広がる「何か」がいるの。白檀は、その上に生えている。');await G.say(n.name,'その何かに触れた人間は、老いなくなる。病気もしなくなる。わたしたちは、それを人の役に立てたいの。……ただ、まだ少し、人の形が保てないだけ。');await G.say(n.name,'この研究を勧めてくれた灰谷さんは、言ったわ。「七人目で、きっとうまくいきます」って。');G.note('asagiri','朝霧：1〜6号は白檀の根の下の「何か」につながった。7人目で成功すると灰谷に言われた')}},
    {id:'kensa',label:'「最終検査」の話を聞く',when:(G,S)=>S.day>=4,run:async(G,n)=>{await G.say(n.name,'最終検査を、受けてくれないかしら。痛くはないわ。眠っているあいだに、終わる。');await G.say(n.name,'日給は、十倍にする。……それに、あなたはもう二度と、病気にも、老いにも、怯えなくていいのよ。');const c=await G.choose(['最終検査を受ける','断る']);if(c===0)return G.ending('hikensha');await G.say(n.name,'……そう。気が変わったら、いつでも。')}}]},
  {id:'kusaka',name:'研究員・日下',role:'若い研究員',slots:['none'],rumor:false,warm:1,coldOK:1,map:'world',x:22,y:24,present:S=>S.min<1200,pal:pal('#e6c3a0','#2a2a2a','#e8e8e8','#3a3a44',{inner:'#5a7a9a',coat:1}),
   l:['……あなた、七号さんですよね。少し、話せますか。研究所の外で。','ぼくは、ここに来て一年です。……最初は、すばらしい研究だと思ってた。','一号さんたちは、地下の培養槽の中にいます。まだ、意識がある。','……今日で、全部終わらせたい。'],cold:'……',
   topics:[{id:'leak',label:'外に知らせる方法を聞く',when:(G,S)=>S.day>=2,run:async(G,n)=>{await G.say(n.name,'研究所のサーバー室から、衛星回線でデータを外へ送れます。モニターの記録と、医務室の記録。その二つがあれば、誰も無視できない。');await G.say(n.name,'サーバー室の扉は、バックアップの時刻にしか開きません。時刻は、研究棟の当直表に。研究区画の扉は、朝霧さんの職員番号で開きます。宿舎の職員名簿に載ってるはずです。');G.note('kusaka','日下：サーバー室から、モニターの記録と医務室の記録を外へ送れば告発できる')}}]},
  {id:'hino',name:'世話係・日野',role:'宿舎の世話係',slots:['host'],map:'shukusha',x:14,y:7,food:1,foodTxt:'食堂の残りもの、包んでおきましたよ。',pal:pal('#f0d0b0','#4a3a2a','#8aa0b0','#4a4a5a'),
   l:['日野です。七号さんのお世話をさせていただきます。','モニターさんたちは、みんな、最後の日には笑ってらしたんですよ。とても、穏やかに。','夜中に、宿舎の床下から、何かが這うような音がするんです。……木の根っこかしら。','今日で、お別れですね。'],cold:'……規則ですので、お部屋にお戻りください。'},
  {id:'shiraishi',name:'網元・白石',role:'網元',slots:['elder'],map:'amimoto',x:6,y:4,pal:pal('#e0b893','#e8e8e0','#3a3a3a','#2a2a2a'),
   l:['網元の白石だ。……研究所の客人か。','研究所は、島に金を落としてくれる。わしらは、それで食っとる。','白檀の御神木の根は、島じゅうに張っとる。昔から、根を傷つけるなと言われてきた。','……今日は、家から出るな。'],cold:'……研究所の客人は、研究所におれ。'},
  {id:'mikage',name:'医務官・御影',role:'研究所の医務官',slots:['medic'],map:'clinic',x:5,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#3a3330','#e6e4dc','#555555',{inner:'#4a8a6a',coat:1}),
   l:['医務官の御影です。毎日の数値は、わたしが記録しています。','七号さんの体温は、毎日、少しずつ下がっています。……正常範囲ですよ。たぶん。','一号さんの最初の数値の記録、見ますか？ ……いえ、なんでもありません。','今日が、最後の検査ですね。'],cold:'……検査以外で、来ないでください。'},
  {id:'okabe',name:'巡査・岡部',role:'駐在',slots:['law'],map:'police',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['駐在の岡部です。研究所の人たちが、無線の部品を持っていっちまって。','この二年で、研究所のモニターが六人、島に来た。帰りの船に乗った人を、おれは一人も見てない。','夜中に、研究所の裏の林が、ざわざわ鳴るんです。風もないのに。','今夜は、見回りに出ます。'],cold:'……あまり、問題を起こさないでください。'},
  {id:'hana',name:'売店のハナ',role:'売店のおばあ',slots:['shop'],map:'shop',x:6,y:2,pal:pal('#e0c0a0','#e8e8e0','#7a6a8a','#4a4a3a'),
   l:['いらっしゃい。研究所のお客さんかい。','前のお客さんたちもね、みんな最初は元気だったよ。三日目くらいから、だんだん、白檀の匂いがしてきてね。','ほら、あんたも、ちょっと匂うよ。','今日は、店を閉めるよ。'],cold:'……今日は、もう閉めたよ。'},
  {id:'yajima',name:'操舵手・矢島',role:'研究所の船の操舵手',slots:['worker'],map:'world',x:38,y:46,present:S=>S.min<1140,pal:pal('#d8a878','#2a2a2a','#3a5a7a','#2a3a4a',{hat:'#e8e8e8'}),
   l:['研究所の高速艇の操舵手、矢島だ。','嵐で、艇は港につないだままだ。燃料も抜いちまった。','モニターを迎えに行くのは、いつもおれの仕事だ。……帰りに乗せたことは、一度もねえ。','……今日、出るか？'],cold:'……悪いが、艇には近づくな。',
   topics:[{id:'boat',label:'高速艇のことを相談する',run:async(G,n)=>{await G.say(n.name,'……乗せてやりてえが、キーは研究所に預けてる。いや、作業小屋の予備のがあったか。');await G.say(n.name,'燃料は漁協の倉庫、バッテリーは作業小屋だ。直すときは、手を貸す。……今度こそ、帰りの客を乗せてえ。');G.note('boat','高速艇：キーとバッテリー（作業小屋）・燃料缶（漁協の倉庫）')}},
    {id:'gun',label:'猟銃を貸してほしいと頼む（説得）',when:(G,S)=>!S.F.gunOK&&!S.items.rifle,run:async(G,n)=>{const r=await G.check('説得',G.S.day>=5?20:0);if(r.ok){G.S.F.gunOK=1;G.give('rifle');await G.say(n.name,'……持ってけ。鹿撃ちのだ。');await G.say('','猟銃を手に入れた。')}else await G.say(n.name,'銃は貸せねえ。')}}]},
  {id:'takanashi',name:'元モニター六号・高梨',role:'林に隠れる男',slots:['odd'],map:'world',x:60,y:30,present:S=>S.min<1260,hint:'hide',hintTxt:'……いいか、「{H}」に隠れろ。あそこには、根が届いてない。',pal:pal('#c8b090','#3a3a3a','#e8e8e8','#8a8a80'),
   l:['……七号か。おれは、六号だ。最終検査の前の晩に、逃げた。','おれのロッカーに、日記を残してきた。腕輪の色の順で開く。','白檀の根は、島じゅうに張ってる。夜になると、根が動く。','……今夜、根が、地上に出てくる。'],cold:'……'},
  {id:'kenmochi',name:'警備主任・剣持',role:'研究所の警備主任',slots:['guard'],map:'world',x:34,y:20,present:S=>S.min<1200,pal:pal('#e0b893','#1a1a1a','#2a2a30','#1e1e24',{hat:'#2a2a30'}),
   l:['警備主任の剣持だ。モニターは、研究区画に立ち入るな。','夜間の外出は禁止だ。宿舎にいろ。','……六号が逃げてから、警備が倍になった。','今日で、終わる。'],cold:'……次は、拘束する。'}
 ],
 docs:{
  saiyo:{t:'採用通知',x:'白檀生命科学研究所　生活モニター　採用通知\n\nモニター番号：七号\n\n期間中は、研究所の指示に従ってください。最終日に、最終検査を行います。\n\n人材紹介：灰谷人材センター'},
  shokuin:{t:'職員名簿',x:'白檀生命科学研究所　職員名簿（宿舎掲示用）\n\n主任研究員　朝霧　職員番号{IDK}\n研究員　日下\n医務官　御影\n警備主任　剣持'},
  udewa:{t:'モニターの腕輪の掲示',x:'モニターの皆さまへ\n\n腕輪の色で、モニターを識別しています。\n六号さんの腕輪は、四色の縞模様です。――{COL}'},
  kanban:{t:'研究所の看板',x:'白檀生命科学研究所\n\n「白檀の恵みを、人類の健康へ」\n\n出資：灰谷記念財団'},
  monitors:{t:'モニターの記録',x:'生活モニター　経過記録\n\n一号：三日目より体温低下。五日目、皮膚に白い根状の組織。最終検査にて「接続」。\n二号〜五号：同様。\n六号：最終検査の前夜、逃亡。\n七号：数値良好。一号から六号のどれよりも、根との親和性が高い。\n\n※接続後のモニターは、地下の培養槽にて生存中。意識あり。'},
  tochoku:{t:'研究棟の当直表',x:'研究棟　当直表\n\nサーバーのバックアップ：毎日{BKK}\n（この時刻のみ、サーバー室の扉は開錠される）'},
  karte:{t:'医務室の記録',x:'一号から六号は、いずれも最終日に体温が二十度を下回った。脈は止まらない。\n\n根との接続は、本人の同意を要する。……同意がなくとも、本人が眠っていれば、可能である。'},
  kenon:{t:'検温票',x:'生活モニター　検温票\n\n一号　初日の記録値　三百六十二\n……\n六号　初日の記録値　三百六十一\n七号　初日の記録値　{TAIONV}\n\n※記録値は、体温と脈拍から算出した、当研究所独自の数値。'},
  rokugo:{t:'六号の日記',x:'三日目。体から、白檀の匂いがする。\n四日目。夜、床下で根が動く音がする。一号さんの声がする。「こっちは、静かだよ」\n五日目。朝霧さんが、最終検査を勧めてきた。日給十倍。\n六日目。逃げる。島の東の林へ。誰か、これを読んだら、おれのことを――'},
  komoriuta:{t:'島の子守唄',x:'網元の家に貼られた、古い子守唄の楽譜。\n\n「ねんねん　しろき　根のしたで」\n\n最初の小節――{MEL}'},
  f1:{t:'白檀の祝詞（一）',x:'拝殿の古文書。\n\n根の下に眠るものを鎮むるには、御神木の香木と、根より取りし肉とをそろえ、白檀の洞の奥にて祈るべし。'},
  f2:{t:'白檀の祝詞（二）',x:'六号のロッカーにあった巻物。\n\n香木を焚き、その煙で根の肉を燻せ。眠れるものの名を三たび唱え、根の退くを待て。'},
  f3:{t:'白檀の祝詞（三）',x:'祈りは一度きり。根に触れられし者の祈りは、よく届く。'},
  gray:{t:'灰色の頁（十二）',x:'引き出しの奥に、灰色の封筒。研究所の誘致の契約書の控えが入っていた。\n\n「島の地下の資源につき、研究所の設立を許可する」\n\n網元の印の下に、万年筆の書き添え。\n「七人目のモニターには、特に感受性の強い方を選んでおきました。きっと、よい結果が出ます。　灰谷」'}
 },
 pz(rnd,shuf,kj){const id=String(1000+rnd(9000)),t=timeAns(rnd,kj,'午前'),tn=100+rnd(899);return{id,idK:id,bk:t.v,bkK:t.k,taion:String(tn),taionV:kj(tn),col:shuf(BY_COL.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{IDK:z.idK,BKK:z.bkK,TAIONV:z.taionV,COL:z.col.join('、'),MEL:z.mel.join('　')}},
 hides:{cb1_store:['医務室の地下の物置','物置の床から、白い根が突き出している。'],cave_nook:['白檀の洞の岩の割れ目','割れ目の奥に、白い根がびっしりと詰まっている。'],school_store:['分校の用具室','用具室の扉は、外から閉められている。'],jinja_back:['白檀神社の拝殿の裏','拝殿の裏は、御神木の根が盛り上がっていて、隠れる場所がない。'],shukusha_floor:['宿舎の床下','床下から、一号の声がする。「こっちは、静かだよ」']},
 sites:{dock:'港の桟橋の先',altar:'白檀の洞の祭壇',north:'北の浜',manhole:'漁協の倉庫のマンホール',shrine:'白檀の御神木',cavemouth:'白檀の洞の入口',plaza:'港の広場',ward:'医務室の病室',basement:'医務室の地下',harborroad:'港への坂道'},
 vehicle:{name:'研究所の高速艇',short:'海',parts:['key8','fuel','battery'],helper:'yajima',goal:'研究所の高速艇で島を出る',hint:'港の高速艇を直せば、7日目に海から島を出られる（キー・燃料缶・バッテリー）。',txt:'港につながれた研究所の高速艇だ。キーがなく、燃料は抜かれ、バッテリーが外されている。',ok:'エンジンが、甲高く唸った。',depart:'あなたは高速艇に乗りこみ、白檀島を離れた。'},
 rescue:{name:'防災ヘリ',place:'港の広場',zone:[26,38,35,41],spot:[28,38],site:'plaza',perm:'okabe',need:'radioFixed',hint:'駐在所の無線を直して岡部巡査に頼むか、研究所のサーバー室の電話で、5日目までに要請する。7日目の12時〜15時に港の広場へ。',okTxt:'「了解。七日目の正午、白檀島の港の広場に防災ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['koboku','hyohon'],txt:'白檀の洞の最奥。白い根に覆われた岩の祭壇がある。',lbl:'香木を焚き、その煙で原標本を燻して祈る',pray:'香木に火をつけた。白い煙が、原標本の瓶を包む。瓶の中の肉が、身をよじった。',fragName:'白檀の祝詞',hint:'「眠れるものの名」を知ったうえで、白檀の洞の祭壇で祈る。祈りは一度きり。'},
 T:{oldbook:'神社の倉を片づけてたら、古い本が出てきたんです。白檀の言い伝えだとか。読めます？',notice:'{I}がなくなったって、研究所の人がえらい剣幕で……。七号さんじゃ、ありませんよね？',deadline:'防災無線が鳴った。「……防災ヘリの要請受付は、本日までです……」',caught:'宿舎の前で倒れていたんですよ。……体温、また下がってますね。',glare:'宿舎の窓の外で、研究所の職員たちが、黙ってこちらを見ている。'},
 async morning(G,d){const S=G.S;
  if(d>=2&&d<=6){const tp=[0,0,'三十五・八','三十五・一','三十四・二','三十三・〇','三十一・五'][d];await G.say(G.NPC.hino.name,`検温の時間です。……${tp}度。はい、正常範囲ですよ。`);if(d===3)await G.say('','腕に鼻を近づけると、かすかに白檀の匂いがした。');if(d===5){await G.say('','腕の内側に、白い糸のようなものが、皮膚の下を這っているのが見えた。');await G.sanLoss(2,'皮膚の下の白い根')}}
  if(d===6)await G.say('','宿舎の七つ目のベッドの名札が、新しいものに替わっていた。あなたの名前が書いてある。下に、小さく「接続予定」。')},
 async night(G,d){if(d===4){await G.say('','夜更け。床下から、何かが這う音がする。……声がした。「こっちは、静かだよ」');G.note('n4','宿舎の床下から「こっちは、静かだよ」と声がした')}},
 use:{
  async upload(G){const S=G.S;await G.say('','サーバー室の端末。衛星回線の送信画面が開いている。');
   if(S.F.upload){await G.say('','データは、もう送った。');return}
   const ok=S.docs.includes('monitors')&&S.docs.includes('karte');
   if(!ok){await G.say('','（モニターの記録と、医務室の記録。その二つがそろえば、外に送れる）');return}
   const c=await G.choose(['記録を、外の報道機関へ送信する','やめておく']);if(c)return;
   const r=await G.check(G.best(['電子工学','図書館','機械修理']),10);
   if(!r.ok){await G.say('','送信がはじかれた。……もう一度、やりなおすしかない。');await G.spend(30);return}
   S.F.upload=1;G.hostile(25,'研究所の職員たちが騒ぎはじめた');await G.say('','送信中……送信完了。');await G.say('','サーバー室の外で、警報が鳴りはじめた。');G.note('upload','研究所の記録を、衛星回線で外へ送った')}
 },
 guard:{name:'研究所の警備員',stop:'そこのモニター！ 研究区画への立ち入りは禁止だ！',caught:'警備員たちに両腕をつかまれ、研究所の地下へ連れていかれた。\n\n「七号を、確保しました」\n\n朝霧が、悲しそうに微笑んだ。「予定より、少し早いけれど。……おやすみなさい、七号さん」\n\n注射の針が、腕に刺さった。'},
 endings:[
  {id:'hikensha',t:'被験者七号',k:'変異',x:'目を閉じると、白檀の匂いがした。\n\n眠っているあいだに、根が、あなたの体の中へ、静かに入ってきた。痛くはなかった。ただ、とても、静かだった。\n\n地下の培養槽の中で、あなたは目を覚ました。隣の槽に、一号から六号が浮かんでいた。みんな、穏やかな顔をしていた。\n\n――翌年、白檀生命科学研究所は、「老化を止める新薬」の臨床試験を発表した。原料の欄には、「白檀島産・七号株」とだけ書かれていた。'},
  {id:'kokuhatsu',t:'内部告発',k:'真エンド',base:['ship','heli','hide','seal','slay'],cond:S=>!!S.F.upload,x:'あなたが送った記録は、翌朝のニュースのトップになった。\n\n「離島の研究所で、人体実験か」「アルバイトの若者六人が行方不明」――白檀生命科学研究所は、警察の捜索を受けた。\n\n地下の培養槽から、六人が救出された。ひとりも、元の姿には戻らなかった。それでも、六号の高梨は、毎月、彼らの見舞いに通っているという。\n\n日下は、研究所の内部資料をすべて警察に渡した。資料の最後の頁に、出資者の名前があった。「灰谷記念財団」。財団の所在地には、空き地があるだけだった。'}
 ],
 endTx:{
  ship:'高速艇は、嵐の名残の海を走った。\n\n振り返ると、白檀島の研究所の白い建物が、朝日に光っていた。その屋上に、白衣の女が立って、こちらを見送っていた。\n\n本土の港に着いたとき、腕の内側の白い糸は、もう消えていた。……たぶん。',
  heli:'防災ヘリが、港の広場を離れた。眼下の白檀島の林が、風もないのに、ざわざわと波打っていた。\n\n根が、島じゅうで、何かを探しているように。',
  hide:'長い夜だった。床下を、根が這いまわる音が、一晩じゅう続いた。\n\n八日目の朝。研究所は静まり返っていた。職員たちの姿はなく、研究棟の床を、白い根が突き破っていた。',
  slay:'それは、根ごと崩れ落ちていった。島じゅうの白檀の木が、一斉に葉を落とした。\n\n夜明け。研究所の地下で、培養槽の液が、ただの水に変わっていた。中の六人は、静かに眠っていた。',
  seal:'白檀の煙の中で、原標本の瓶が、音を立てて割れた。中の肉は、灰になって崩れた。\n\n島じゅうの根が、地の底へ、ゆっくりと退いていく。\n\n夜明け、宿舎の床下は、静かだった。',
  doom:'七日目の夜、白檀の根が、島じゅうの地面を突き破った。\n\n翌朝、迎えの船が港に着くと、島には白い根の森があるだけだった。根のあいだに、人の形をした白い塊が、いくつも、いくつも、絡めとられていた。'
 }
});

/* ================================================================
   初級4　七度島（ななたびじま）― 時の檻
   ================================================================ */
const NT_ETO=['子','丑','寅','卯','辰','巳'];
const NT_PAST=meta=>{const H=(meta&&meta.hist)||[];const own=H.filter(h=>h.sc==='nanatabi'&&Array.isArray(h.notes)&&h.notes.length);const any=H.filter(h=>Array.isArray(h.notes)&&h.notes.length);return own.length?own[own.length-1]:any.length?any[any.length-1]:null};
K.addSC({id:'nanatabi',tier:1,no:4,name:'七度島',kana:'ななたびじま',sub:'七日目に、また会いましょう',
 blurb:'差出人のない手紙が届いた。「七日目に、また会いましょう」。筆跡は、あなた自身のものだった。島の巫女は、初めて会うはずのあなたに言う。「また会えたね」。',
 place:'島',folk:'島民',homeName:'民宿なぎさ',host:'yae',
 intro:['手紙には、切手も消印もなかった。便箋に一行だけ。「七日目に、また会いましょう」','筆跡は、あなたのものだった。書いた覚えは、なかった。','封筒の裏に、島の名前。七度島。地図で探すと、小さな島がひとつあった。連絡船の切符は、灰色の背広の男が窓口で手渡してくれた。「お帰りなさいませ」と、男は言った。','島に着いた夜、海が荒れた。次の船は、七日後。\n\n民宿の部屋の時計は、どれも違う時刻を指していた。'],
 greet:[['yae','いらっしゃいませ。民宿なぎさの八重です。……あら？ どこかで、お会いしましたっけ。'],['yae','この島の時計はね、みんな少しずつずれてるの。気にしないでくださいね。昔から、そうなんです。']],
 items:{kaichu:{n:'時子の懐中時計',d:'時子が肌身離さず持っていた、古い懐中時計。針が、逆向きに回っている。'},kagami:{n:'時籠めの鏡',d:'時籠めの社の御神体の鏡。覗くと、少し前の自分が映る。'}},
 stock:{gas:6,tnt:24,med:12,net:4,flood:4,paint:4,coil:2,can:6},
 build(){
  const w=island('world','七度島','autumn',36,27,30,22);
  rect(w,52,4,10,6,T.CLIFF);rect(w,35,47,2,6,T.DOCK);MB.shore(w);rect(w,28,40,8,3,T.PLAZA);
  const P=T.PATH;MB.path(w,[[36,46],[36,30],[54,30]],P);MB.path(w,[[16,30],[36,30]],P);MB.path(w,[[36,30],[36,14],[30,12]],P);MB.path(w,[[36,22],[58,22],[57,11]],P);MB.path(w,[[36,22],[14,22],[14,14]],P);MB.path(w,[[44,22],[44,8]],P);
  const B=o=>MB.bld(w,o);
  B({id:'inn',x:26,y:32,w:7,h:3,door:29,wall:'#d8ccb0',roof:'#7a4a2a',to:'inn',name:'民宿なぎさ',mark:'inn'});
  B({id:'tokeiya',x:38,y:32,w:5,h:3,door:40,wall:'#c8b898',roof:'#4a3a2a',to:'tokeiya',name:'針生時計店',mark:'shop'});
  B({id:'shashin',x:44,y:32,w:5,h:3,door:46,wall:'#a8a090',roof:'#3a3a3a',to:'shashin',name:'影山写真館'});
  B({id:'police',x:50,y:32,w:4,h:3,door:51,wall:'#b9b3a2',roof:'#2e3c5e',to:'police',name:'駐在所',mark:'police'});
  B({id:'clinic',x:18,y:32,w:6,h:3,door:20,wall:'#e8e4d8',roof:'#3f8a90',to:'clinic',name:'七度島診療所',mark:'clinic'});
  B({id:'school',x:10,y:24,w:7,h:3,door:13,wall:'#e8dcc0',roof:'#6a5a3a',to:'school',name:'七度分校',mark:'school'});
  B({id:'souko',x:39,y:39,w:6,h:3,door:41,wall:'#8a8a80',roof:'#4a5a6a',to:'souko',name:'漁協の倉庫',mark:'ware'});
  B({id:'kobo',x:46,y:39,w:5,h:3,door:48,wall:'#7a6a52',roof:'#3a3430',to:'kobo',name:'船大工の作業場'});
  B({id:'yashiro',x:27,y:9,w:5,h:3,door:29,wall:'#7a2b22',roof:'#33261f',to:'yashiro',name:'時籠めの社',mark:'shrine'});
  MB.link(w,IROADS,P);
  const R=[];let m;
  K.IK.kit(w,R,{clinicName:'七度島診療所',soukoName:'漁協の倉庫',koboName:'船大工の作業場',caveName:'刻の岩屋',medic:'mochizuki',mouth:[57,9],
   clinic(m){pzl(m,14,6,'locker',{key:'jumin',mode:'digits',n:3,done:'lockerOpen',title:'古いカルテのロッカー（3桁）',txt:'先代の医師のロッカー。三桁のダイヤル。札に「島の者の数」。',ok:'カチリ。昭和の日付のカルテの束が出てきた。',reward:{docs:['karte']},note:'診療所のロッカーを開けた'})},
   souko(m){stock(m,11,1,'gascan',{item:'fuel',once:1,own:'genta',giveTxt:'燃料缶か。持ってけ。……あれ、前にも同じこと言ったか？',theft:3})},
   kobo(m){stock(m,9,1,'crate',{item:'plug',once:1,theft:2,txt:'漁船の点火プラグの予備がある。'})},
   cave(m){deco(m,5,4,'stones','岩壁に、正の字がびっしりと刻まれている。数えきれない。いちばん新しい線だけ、まだ白い。');doc(m,'gray',13,4,'stones',{check:'目星',ctxt:'祭壇の脇の岩の隙間に、何か挟まっている。'})}});
  ob(w,{t:'vehicle',x:37,y:50,s:'boat',solid:1});
  site(w,'dock',36,51);site(w,'harborroad',36,44);site(w,'plaza',30,41);site(w,'north',40,6);site(w,'shrine',20,14,{s:'shrinebox',solid:1});
  doc(w,'hi',32,14,'monument');
  MB.area(w,24,6,36,16,'時籠めの社');MB.area(w,50,2,64,12,'刻の岩屋の崖');MB.area(w,32,44,40,54,'港');MB.area(w,0,0,72,54,'七度島');
  MB.decorate(w,{trees:(x,y)=>y<10||x>60?.3:.06,rocks:.02,keep:[[16,28,56,44],[24,6,36,16],[32,44,40,54],[50,2,64,14],[8,20,20,30]],seed:47});
  // 民宿なぎさ
  m=RM('inn','民宿なぎさ',18,11,T.WOOD,'#2a2420','#c8b8a0');rect(m,1,1,6,4,T.TATAMI);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,9);
  ob(m,{t:'futon',x:3,y:2,s:'futon',solid:1});doc(m,'letter',2,4,'table');doc(m,'techo',5,1,'desk');for(const x of[12,13])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});deco(m,16,1,'clock','柱時計。三時十二分を指したまま、振り子だけが揺れている。');R.push(m);
  // 針生時計店
  m=RM('tokeiya','針生時計店',14,9,T.WOOD,'#231c16','#8a7a62');EX(m,7);
  pzl(m,7,1,'clock',{key:'reset',mode:'time',done:'clockDone',title:'大時計の針を合わせる',txt:'店の奥の大時計。ガラス戸に、時計屋の字で「この時計だけは、あの刻に合わせておけ」。',ok:'針を合わせると、大時計が、一度だけ、重く鐘を打った。文字盤の裏の小窓が開き、古い紙片が出てきた。',reward:{docs:['tokeiya_note','f2']},note:'時計店の大時計を、あの刻に合わせた'});
  for(const x of[2,4,10,12])deco(m,x,1,'clock','壁掛け時計。どれも、違う時刻を指している。');R.push(m);
  // 影山写真館
  m=RM('shashin','影山写真館',16,10,T.WOOD,'#1e1a18','#6a5a4a',{dark:1});EX(m,8);rect(m,1,4,14,1,T.WALL);st(m,12,4,T.WOOD);
  pzl(m,3,1,'safe',{key:'kome',mode:'digits',n:4,done:'safeOpen',title:'暗室の金庫（4桁）',txt:'暗室の奥の金庫。四桁の番号。扉に、白墨で「時籠めの日」。',ok:'金庫が開いた。中に、古い写真の束と、巻物が一本。',reward:{docs:['photos','f1']},note:'写真館の金庫を開けた'});
  doc(m,'window',8,7,'board');deco(m,6,1,'camera','古い蛇腹のカメラ。');m.patrols=[[[2,7],[13,7]]];R.push(m);
  // 駐在所
  m=RM('police','駐在所',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'駐在所の古い無線機。真空管が一本、割れている。',ok:'真空管を差し替えると、本署の声が返ってきた。……梶巡査に頼めば、防災ヘリを呼べる。',note:'駐在所の無線を直した。梶に頼めば防災ヘリを呼べる（5日目まで）'});
  doc(m,'nisshi',9,1,'desk');doc(m,'jumin',4,1,'board');R.push(m);
  // 七度分校
  m=RM('school','七度分校',18,10,T.WOOD,'#2a2420','#e8dcc0');EX(m,9);
  pzl(m,4,1,'organ',{key:'mel',mode:'notes',n:5,done:'organDone',title:'足踏みオルガンを弾く（5音）',txt:'教室の足踏みオルガン。',lbl:'弾いてみる',ok:'最後の音が消えると、オルガンの脚元の板が外れた。古い護符が隠されていた。',reward:{items:{charm:1}},note:'分校のオルガンで時の歌を弾き、護符を手に入れた'});
  doc(m,'tokiuta',8,1,'board');hide(m,'school_store',16,1,'locker');for(const[x,y]of[[6,5],[9,5],[12,5]])deco(m,x,y,'desk','小さな机。教科書の奥付は、昭和五十一年。');R.push(m);
  // 時籠めの社
  m=RM('yashiro','時籠めの社',16,10,T.WOOD,'#1e1612','#6a3a2a');EX(m,8);
  pzl(m,12,1,'shrinebox',{key:'eto',mode:'symbols',n:4,opts:NT_ETO,done:'boxOpen',title:'祝詞箱の刻印',txt:'拝殿の祝詞箱。蓋に、十二支の刻印を選んで押す仕掛けがある。六つだけ、刻まれている。',ok:'蓋が開いた。中に、時籠めの次第を記した巻物。',reward:{docs:['tokikome','f3']},note:'時籠めの社の祝詞箱を開けた'});
  ob(m,{t:'relic',item:'kagami',x:8,y:1,s:'shrinebox',solid:1,own:'kuon',txt:'社の御神体を納めた箱。',takeLbl:'鏡を持ち出す',theft:20,note:'時籠めの社から鏡を持ち出した'});
  doc(m,'koyomi',4,1,'board');hide(m,'yashiro_back',14,7,'hatch');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'inn',x:4,y:3,dir:0},wake:{map:'inn',x:4,y:3,dir:0},mobZone:[10,10,58,44],killAlt:{dagon:DAGON},
 npcs:[
  {id:'tokiko',name:'巫女・時子',role:'時籠めの社の巫女',slots:['none'],rumor:false,warm:1,coldOK:1,map:'yashiro',x:8,y:5,pal:pal('#f4dcc8','#1a1a1a','#e8e4da','#b8342a'),
   l:['……','……','……','……'],
   talk:async(G,n)=>{const S=G.S,meta=G.meta(),c=((meta&&meta.hist)||[]).filter(h=>h.sc==='nanatabi').length;
    if(!S.F.tkMet){S.F.tkMet=1;if(c){await G.say(n.name,'……また会えたね。');await G.say(n.name,`これで、${c+1}回目。あなたは覚えてないだろうけど、わたしは、ぜんぶ覚えてる。`)}else{await G.say(n.name,'……はじめまして。');await G.say(n.name,'……ううん。なんでもない。あなたの顔を見ると、なんだか、なつかしい気がしたの。')}}
    else await G.say(n.name,['……ここの時間はね、七日でひと回りするの。','あなたは、毎回、少しずつ違うことをする。それを見てるのが、好き。','鏡を見て。少し前の、あなたが映るでしょう。','……七日目だね。'][Math.min(3,Math.floor((S.day-1)/2))]);
    return true},
   topics:[
    {id:'truth',label:'島の時間のことを問いただす',when:(G,S)=>S.docs.includes('photos')||S.docs.includes('tokikome'),run:async(G,n)=>{const S=G.S;S.F.tkTruth=1;await G.say(n.name,'……写真を、見たのね。');await G.say(n.name,'昭和五十一年の夏。岩屋の奥の門が、ひらきかけたの。母は巫女で、門を閉じる力がなかった。だから、わたしは、島ごと、時間を籠めた。七日目の夜明けが来るたびに、一日目の朝に戻るように。');await G.say(n.name,'門は、ひらききらない。七日目の夜に少しひらいて、また一日目に戻る。島の人は、何も覚えていない。年もとらない。……わたしだけが、ぜんぶ覚えてる。五十年ぶん。');await G.say(n.name,'あなたは、外から来て、輪に巻きこまれた人。何度死んでも、一日目の朝に戻ってくる。……ごめんね。');G.note('tokiko','時子：1976年に島ごと「時籠め」をした。島は7日ごとに巻き戻り、時子だけが覚えている')}},
    {id:'tokei',label:'「この輪を、終わらせたい」と言う',when:(G,S)=>S.F.tkTruth&&S.docs.includes('tokikome')&&!S.items.kaichu,run:async(G,n)=>{await G.say(n.name,'……終わらせたら、島の五十年が、いっぺんに来るよ。わたしも、おばあさんになる。島の人の何人かは、そのまま、死んでしまうかもしれない。');await G.say(n.name,'それでも、門は、閉じなきゃいけない。……わかってた。ずっと、誰かにそう言ってほしかった。');await G.say(n.name,'これ、持っていって。時籠めの懐中時計。輪の芯だよ。');G.give('kaichu');await G.say('','時子の懐中時計を手に入れた。');await G.say(n.name,'七日目になったら、迎えに来て。岩屋の奥で、一緒に、門を閉じよう。');G.note('kaichu','時子から懐中時計を預かった。七日目に迎えに行き、一緒に門を閉じる')}},
    {id:'come',label:'「一緒に、岩屋へ行こう」と手を差し出す',when:(G,S)=>S.day===7&&S.items.kaichu&&G.S.follow!=='tokiko',once:false,run:async(G,n)=>{G.S.follow='tokiko';G.S.F.tkWith=1;await G.say(n.name,'……うん。');await G.say('','時子の手は、五十年ぶんの夏の、温度がした。');G.note('tkWith','時子がついてくる')}},
    {id:'stay',label:'「このまま、輪の中にいよう」と言う',when:(G,S)=>S.day===7&&S.min>=1080&&G.S.follow==='tokiko',run:async(G,n)=>{await G.say(n.name,'……ほんとうに？');const c=await G.choose(['ここで、時子と七日間をくり返す','やっぱり、門を閉じに行く']);if(c===0)return G.ending('wanonaka');await G.say(n.name,'……うん。行こう。')}}]},
  {id:'kuon',name:'村長・久遠',role:'村長',slots:['elder'],map:'world',x:30,y:28,present:S=>S.min<1140,pal:pal('#e8c8a8','#3a3a3a','#4a4a3a','#2a2a2a'),
   l:['村長の久遠です。小さな島ですが、ゆっくりしていってください。','わしは、この島の村長を、もう……何年になるかな。思い出せん。','時籠めの社には、島の大事な鏡が祀ってあります。……触らんでくださいよ。','七日目ですな。……なぜだか、この日は、毎年、胸がざわつく。'],cold:'……よそ者は、島の決まりに従ってもらいたい。'},
  {id:'yae',name:'女将・八重',role:'民宿の女将',slots:['host'],map:'inn',x:13,y:2,food:1,foodTxt:'おにぎり、握っておきましたよ。……前にも、握った気がするけど。',pal:pal('#f0d0b0','#3a2a22','#8a5a3a','#4a3a3a'),
   l:['民宿なぎさの八重です。','お客さん、前にも泊まったこと、ありませんでした？ ……ないわよね。','この島の人はね、誰もお葬式を出したことがないの。不思議でしょう。','今日は、なんだか、一日が終わってほしくない気分ね。'],cold:'……ごめんなさいね。いまは、お部屋に戻ってくださる？'},
  {id:'mochizuki',name:'医師・望月',role:'診療所の医師',slots:['medic'],map:'clinic',x:5,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#3a3330','#e6e4dc','#555555',{inner:'#6a5a3a',coat:1}),
   l:['医師の望月です。……この島では、誰も病気が進行しないんですよ。','わたしの白衣の名札、見てください。「昭和五十一年採用」。……おかしいでしょう。わたし、まだ三十ですよ。','カルテの束の日付が、ぜんぶ同じ一週間なんです。何十冊あっても。','七日目ですね。'],cold:'……すみません、往診の時間です。'},
  {id:'kaji',name:'巡査・梶',role:'駐在',slots:['law'],map:'police',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['駐在の梶です。無線の真空管が、割れてしまって。','この島の駐在の日誌、毎週、同じことが書いてあるんですよ。わたしの字で。','住民名簿の人数が、何十年も、一人も増えも減りもしていないんです。','……今日は、見回りに出ます。'],cold:'……あまり、出歩かないでください。'},
  {id:'hario',name:'時計屋・針生',role:'時計屋の主人',slots:['shop'],map:'tokeiya',x:7,y:4,pal:pal('#e0c0a0','#e8e8e0','#5a4a3a','#3a3a32'),
   l:['針生時計店へ、ようこそ。この島の時計は、みんなずれてる。わしが直しても、すぐずれる。','時計がずれるのは、島の時間が、まっすぐ流れてないからだよ。','奥の大時計だけはな、ある刻に合わせてある。駐在の日誌に書いてある、あの刻にな。','今日は、店を閉めるよ。'],cold:'……今日は、もう閉めたよ。'},
  {id:'genta',name:'漁師・源太',role:'漁師',slots:['worker'],map:'world',x:38,y:46,present:S=>S.min<1140,pal:pal('#d8a878','#2a2a2a','#3a5a7a','#2a3a4a',{hat:'#e8e8e8'}),
   l:['源太だ。……あんた、前にも船のこと聞きに来なかったか？','嵐で、船の点火プラグが割れた。燃料も流された。ベルトも切れた。','沖に出ても、いつのまにか、島の港に戻ってるんだ。……おれだけか、そう感じるのは。','……今日、出るのか？'],cold:'……悪いが、網の手入れ中だ。',
   topics:[{id:'boat',label:'漁船のことを相談する',run:async(G,n)=>{await G.say(n.name,'プラグは作業場、燃料は漁協の倉庫、ベルトは時計屋の爺さんが持ってたはずだ。……直すときは、手を貸す。');await G.say(n.name,'……なんでだろうな。この話、もう何回もした気がするんだ。');G.note('boat','漁船：点火プラグ（作業場）・燃料缶（漁協の倉庫）・ベルト（時計店）')}},
    {id:'gun',label:'猟銃を貸してほしいと頼む（説得）',when:(G,S)=>!S.F.gunOK&&!S.items.rifle,run:async(G,n)=>{const r=await G.check('説得',G.S.day>=5?20:0);if(r.ok){G.S.F.gunOK=1;G.give('rifle');await G.say(n.name,'……持ってけ。弾は少ねえぞ。');await G.say('','猟銃を手に入れた。')}else await G.say(n.name,'銃は貸せねえ。')}}]},
  {id:'kageyama',name:'写真屋・影山',role:'写真館の主人',slots:['odd'],map:'world',x:47,y:36,present:S=>S.min<1260,hint:'hide',hintTxt:'……いざとなったら、「{H}」に隠れなさい。あそこは、時間の外だ。',pal:pal('#e0c0a0','#3a3a3a','#2a2a2a','#1a1a1a'),
   l:['写真屋の影山です。……あなたの写真、うちにありますよ。','五十年前の写真と、きのうの写真。同じ顔が、同じ場所に写ってる。','暗室の金庫に、いちばん古い写真をしまってあります。番号は、時籠めの日。','……今日は、いい写真が撮れそうだ。'],cold:'……'},
  {id:'iwao',name:'青年団長・巌',role:'青年団長',slots:['guard'],map:'world',x:44,y:28,present:S=>S.min<1200,pal:pal('#d8a878','#1a1a1a','#3a3a4a','#2a2a3a'),
   l:['青年団の巌だ。よそ者は、写真館の暗室に近づくな。','社の巫女さまに、迷惑をかけるなよ。','……七日目の夜は、島の者は家にこもる。昔から、そう決まってる。','今夜は、見回りだ。'],cold:'……次は、ないぞ。'}
 ],
 docs:{
  letter:{t:'差出人のない手紙',x:'七日目に、また会いましょう。\n\n――あなたの筆跡で。'},
  techo:{t:'あなたの手帳',f:(S,meta)=>{const h=NT_PAST(meta);if(!h)return'机の引き出しに、古びた手帳が入っていた。表紙の名前は、あなたの字だ。\n\n中は白紙だった。最後の頁にだけ、一行。\n「七日目に、また会いましょう」';return`机の引き出しに、古びた手帳が入っていた。表紙の名前は、あなたの字だ。書いた覚えは、ない。\n\n${(h.notes||[]).slice(-8).join('\n')}\n\n最後の頁に、震える字で。「${h.end||'……'}。――次は、うまくやって」`}},
  hi:{t:'時籠めの碑',x:'時籠めの碑\n\n昭和五十一年{KOMEK}　社の巫女、島の時を籠む\n\n「門のひらかぬよう、七日を一巡として、時を籠めおく」'},
  photos:{t:'古い写真の束',x:'昭和五十一年の写真。民宿の前で、女将の八重が笑っている。\n\n昨日の日付の写真。民宿の前で、女将の八重が笑っている。同じ顔、同じ着物、同じ笑い方。\n\nいちばん下の一枚。昭和五十一年の港で、連絡船から降りてくる旅行者。……あなただった。'},
  window:{t:'写真館の飾り窓',x:'飾り窓の写真。「七度島の夏　昭和五十一年」。\n\n島の人々の集合写真。最前列の端に、白い着物の少女。時子だ。いまと、少しも変わらない。'},
  nisshi:{t:'駐在の日誌',x:'駐在日誌（毎週、同じことが書かれている）\n\n一日目　嵐。連絡船欠航。旅行者一名、民宿なぎさに宿泊。\n……\n七日目　夜明け前、{RESETK}、島じゅうの時計が止まる。\n\n――日誌は、何百頁にもわたって、同じ一週間をくり返している。筆跡は、すべて梶巡査のものだ。'},
  jumin:{t:'住民名簿',x:'七度島　住民名簿\n\n住民数　{JUMINK}名\n\n名簿の更新日欄に、「昭和五十一年」の判が、何十回も押されている。'},
  karte:{t:'古いカルテの束',x:'昭和五十一年の日付のカルテ。患者の名前は、いま島にいる人たちと同じ。\n\n症状の欄に、先代の医師の書き添え。「何度診ても、一週間で元に戻る。病も、傷も、時も」'},
  tokeiya_note:{t:'大時計の裏の紙片',x:'時計屋の字で。\n\n「わしは時計屋だから、気づいた。この島の時間は、七日目の{RESETK}に、ぷつりと切れて、一日目の朝につながる。\n　巫女の娘が、ひとりで、輪を回している。誰か、あの子を楽にしてやってくれ」'},
  tokiuta:{t:'時の歌の楽譜',x:'分校の黒板の横に貼られた、古い楽譜。\n\n「ひとつ　ふたつ　ななつで　もどる」\n\n最初の小節――{MEL}'},
  koyomi:{t:'時の暦',x:'拝殿に掛けられた、時籠めの暦。\n\n「時籠めの印、刻の順――{ETO}」'},
  tokikome:{t:'時籠めの次第',x:'時籠めの次第\n\n一、巫女、懐中の時計を逆さに巻き、島の時をこれに籠む\n一、七日目の夜明け前、時計の止まるとき、島は一日目に還る\n\n時を解くには――\n巫女と、籠めの時計と、社の鏡をもって、門の前に立つべし。時計を正しく巻き戻せば、籠めし年月は、一度に島に還る。'},
  f1:{t:'時籠め祝詞（一）',x:'岩屋の奥の門を閉ずるには、社の鏡と、籠めの時計をそろえ、刻の岩屋の祭壇にて祈るべし。'},
  f2:{t:'時籠め祝詞（二）',x:'鏡に門を映し、時計の針を正しく巻け。眠れるものの名を三たび唱え、門の閉ずるを待て。'},
  f3:{t:'時籠め祝詞（三）',x:'祈りは一度きり。輪を何度もめぐりし者の祈りは、よく届く。'},
  gray:{t:'灰色の頁（十三）',x:'祭壇の脇の岩の隙間に、灰色の紙片が挟まっていた。\n\n「昭和五十一年の夏、巫女の娘に、時籠めのやり方をお教えしました。\n　七日を一巡に。……いい舞台になりました。同じ芝居を、何百回も観られるのですから。\n　あなたも、毎回、少しずつ違う演技をなさる。　灰谷」'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),t=timeAns(rnd,kj,'午前'),j=100+rnd(300);return{kome:d.v,komeK:d.k,reset:t.v,resetK:t.k,jumin:String(j),juminK:kj(j),eto:shuf(NT_ETO.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{KOMEK:z.komeK,RESETK:z.resetK,JUMINK:z.juminK,ETO:z.eto.join('、'),MEL:z.mel.join('　')}},
 hides:{cb1_store:['診療所の地下の物置','物置の中の時計が、いっせいに鳴りだした。'],cave_nook:['刻の岩屋の割れ目','割れ目の奥に、正の字が刻まれている。……いつかのあなたも、ここに隠れた。'],school_store:['分校の用具室','用具室の扉は、外から閉められている。'],yashiro_back:['時籠めの社の裏','社の裏には、隠れる場所がない。']},
 sites:{dock:'港の桟橋の先',altar:'刻の岩屋の祭壇',north:'北の浜',manhole:'漁協の倉庫のマンホール',shrine:'山の祠',cavemouth:'刻の岩屋の入口',plaza:'港の広場',ward:'診療所の病室',basement:'診療所の地下',harborroad:'港へ下る坂道'},
 vehicle:{name:'源太の漁船',short:'海',parts:['plug','fuel','belt'],helper:'genta',goal:'源太の漁船で島を出る',hint:'港の漁船を直せば、7日目に海から島を出られる（点火プラグ・燃料缶・ベルト）。',txt:'港につながれた源太の漁船だ。点火プラグが割れ、燃料は空、ベルトが切れている。',ok:'エンジンが唸りを上げた。',depart:'あなたは漁船に乗りこみ、七度島を離れた。'},
 rescue:{name:'防災ヘリ',place:'港の広場',zone:[28,40,35,42],spot:[30,40],site:'plaza',perm:'kaji',need:'radioFixed',hint:'駐在所の無線を直して梶巡査に頼み、5日目までに要請する。7日目の12時〜15時に港の広場へ。',okTxt:'「……七度島？ そんな島から、要請があるのは初めてだな。了解。七日目の正午、港の広場に防災ヘリを降ろす」'},
 seal:{frags:['f1','f2','f3'],relics:['kaichu','kagami'],txt:'刻の岩屋の最奥。岩壁に、ひらきかけた石の門。その前に、平たい祭壇がある。',lbl:'鏡に門を映し、懐中時計の針を正しく巻く',pray:'鏡に門を映した。懐中時計の針を、逆向きから、正しい向きへ、ゆっくりと巻いていく。',fragName:'時籠め祝詞',hint:'「眠れるものの名」を知ったうえで、刻の岩屋の祭壇で祈る。時子と一緒なら、輪そのものを解けるかもしれない。祈りは一度きり。'},
 T:{oldbook:'社の倉から、古い本が出てきたんですって。……前にも、同じ本をお渡ししたような気がするんだけど。読めます？',notice:'{I}がなくなったって、村長さんが……。お客さんじゃ、ないわよね？',deadline:'防災無線が鳴った。「……防災ヘリの要請受付は、本日までです……」',caught:'玄関で倒れてらしたのよ。……ねえ、前にも、こんなことがなかった？',glare:'民宿の外で、島の者たちが、黙ってこちらを見ている。'},
 async morning(G,d){const S=G.S;
  if(d===2)await G.say('','朝の新聞が、民宿の玄関に置かれていた。日付は、昭和五十一年の夏だった。……誰も、それを不思議がらない。');
  if(d===3)await G.say('','道ですれ違った漁師が、あなたに会釈した。「よう。今回も来たのか」……言ってから、漁師は首をかしげた。');
  if(d===5){await G.say('','写真館の飾り窓に、新しい写真が一枚、増えていた。昭和五十一年の港。連絡船から降りてくる、あなた。');await G.sanLoss(2,'昭和五十一年の自分の写真')}
  if(d===7)await G.say('','七日目の朝。島じゅうの時計の秒針が、いつもより、ほんの少しだけ、速く進んでいる気がした。')},
 async night(G,d){if(d===3){await G.say('','夜中に、島じゅうの時計が、一瞬、止まった。……そして、何事もなかったように、また動きだした。');G.note('n3','三日目の夜、島じゅうの時計が一瞬止まった')}
  if(d===5){const h=NT_PAST(G.meta());await G.say('','夢を見た。この島で、別のあなたが、同じ夜を過ごしている夢。');if(h&&h.notes&&h.notes.length)await G.say('',`夢の中のあなたが、手帳に書いている。「${String(h.notes[h.notes.length-1]).replace(/^\d+日目　/,'')}」`)}},
 endings:[
  {id:'tokitoki',t:'時解き',k:'真エンド',base:['seal'],cond:S=>!!S.F.tkWith,x:'懐中時計の針が、正しい向きに、ひと回りした。\n\n石の門が閉じた。その瞬間、島に、五十年が流れこんできた。\n\n時子の黒髪が、見るまに白くなっていく。頬に、しわが刻まれていく。時子は、あなたの手を握ったまま、笑っていた。「……ああ、やっと。やっと、おばあさんになれた」\n\n岩屋の外に出ると、島の家々の屋根が、五十年ぶん色あせていた。民宿の前で、腰の曲がった八重が、空を見上げて泣いていた。\n\n――次の船で、あなたは島を出た。もう、七日目に、何も戻ってこない。手帳の最後の頁には、時子の字で一行。「また会おうね。今度は、ふつうに」'},
  {id:'wanonaka',t:'輪の中で',k:'変異',x:'あなたは、時子の手を握ったまま、岩屋には行かなかった。\n\n七日目の夜明け前、島じゅうの時計が止まった。\n\n――一日目の朝。民宿の部屋で、あなたは目を覚ました。窓の外で、時子が手を振っていた。「おはよう。また会えたね」\n\nあなたは、覚えていた。時子と同じように、ぜんぶ。\n\n七日間を、何度も、何度も。門は、ひらききらない。島の人は、年をとらない。そして、時子は、もうひとりではない。'}
 ],
 endTx:{
  ship:'漁船は、荒れた海へ出た。\n\n振り返ると、七度島の社の前に、白い着物の時子が立っていた。手を振っていた。\n\n本土の港に着いた。……ポケットの中に、手紙が一通。「七日目に、また会いましょう」。あなたの筆跡だった。',
  heli:'防災ヘリが、港の広場を離れた。眼下の七度島が、朝もやの中に、ゆっくりと霞んでいく。\n\n島の時計台の針が、逆向きに回っているのが見えた。',
  hide:'長い夜だった。夜明け前、島じゅうの時計が止まる音がした。\n\n……目を覚ますと、民宿の部屋だった。窓の外は、一日目の朝だった。\n\n八日目は、来なかった。',
  slay:'それは、門の向こうへ崩れ落ちていった。島じゅうの時計が、一斉に正しい時刻を指した。\n\n夜明け。時子が、社の前で、ぽかんと空を見ていた。「……八日目の朝なんて、五十年ぶり」',
  seal:'石の門が閉じた。岩屋の奥が、静かになった。\n\nけれど、島の時計は、あいかわらずずれたままだった。……輪は、まだ回っている。門は閉じたが、時子の時籠めは、解けなかった。\n\n次の船で島を出るとき、時子が港まで見送りに来た。「次は、わたしも、連れていってね」',
  doom:'七日目の夜、門が、ひらききった。\n\n時籠めの輪が、内側から砕けた。翌朝、七度島には、誰もいなかった。島じゅうの時計が、同じ時刻を指して、止まっていた。'
 }
});

/* ================================================================
   初級5　雛流島（ひなながしじま）― 人形と、消えた九人の子ども
   ================================================================ */
const HN_HANA=['桃','菊','藤','桜','椿','梅'];
K.addSC({id:'hinanagashi',tier:1,no:5,name:'雛流島',kana:'ひなながしじま',sub:'あなたの顔をした人形',
 blurb:'島の人形師から、「祭りまでに人形を一体、引き取ってほしい」と頼まれた。届いた写真の人形は、あなたの顔をしていた。七年前、この島では九人の子どもが一夜で消えている。',
 place:'島',folk:'島民',homeName:'民宿ひいな',host:'sayo',
 intro:['手紙には、写真が一枚、同封されていた。','赤い着物を着た、等身大の人形。その顔は、あなたの顔だった。目尻の小さなほくろまで、そっくりに。','「雛流しの祭りまでに、この人形を引き取っていただきたい。夢の中で、あなたの顔を彫れと言われたのです」――人形師・雛屋宗玄。紹介者の欄には、灰谷とあった。','雛流島に着いた夜、海が荒れた。次の船は、七日後。\n\n港で、赤い着物の小さな女の子が、あなたを待っていた。「いらっしゃい。ひなが、案内してあげる」'],
 greet:[['sayo','いらっしゃいませ。民宿ひいなの小夜です。……宗玄さんのお客さまですね。'],['hina','おはよう！ ひなだよ。宗玄じいちゃんの孫なの。島のこと、なんでも教えてあげる。']],
 items:{hinabune:{n:'古い流し雛の舟',d:'保存会の蔵にしまわれていた、百年前の流し雛の舟。桟俵に、古い墨の字。'},migawari:{n:'あなたの顔の人形',d:'人形師・宗玄が彫った、あなたの顔の人形。抱くと、ほんのり温かい。'},oyabina:{n:'親雛',d:'雛流島の神社の御神体の、古い雛人形。'},kanzashi:{n:'宗玄の妻の簪',d:'宗玄の亡き妻の、銀の簪。'}},
 stock:{gas:6,tnt:24,med:12,net:4,flood:4,paint:4,coil:2,can:6},
 build(){
  const w=island('world','雛流島','def',36,27,30,22);
  rect(w,10,30,8,6,T.CLIFF);rect(w,35,47,2,6,T.DOCK);MB.shore(w);rect(w,28,40,8,3,T.PLAZA);
  const P=T.PATH;MB.path(w,[[36,46],[36,28],[54,28]],P);MB.path(w,[[20,28],[36,28]],P);MB.path(w,[[36,28],[36,10],[40,7]],P);MB.path(w,[[36,18],[58,18],[60,14]],P);MB.path(w,[[36,18],[22,18],[22,12]],P);MB.path(w,[[20,28],[20,37],[14,37]],P);
  const B=o=>MB.bld(w,o);
  B({id:'inn',x:27,y:30,w:7,h:3,door:30,wall:'#e8dcc8',roof:'#b84a4a',to:'inn',name:'民宿ひいな',mark:'inn'});
  B({id:'dagashi',x:38,y:30,w:5,h:3,door:40,wall:'#e0d8c0',roof:'#c86a3a',to:'dagashi',name:'駄菓子屋',mark:'store'});
  B({id:'clinic',x:44,y:30,w:6,h:3,door:46,wall:'#e8e4d8',roof:'#3f8a90',to:'clinic',name:'雛流島診療所',mark:'clinic'});
  B({id:'police',x:51,y:30,w:4,h:3,door:52,wall:'#b9b3a2',roof:'#2e3c5e',to:'police',name:'駐在所',mark:'police'});
  B({id:'ningyo',x:20,y:21,w:7,h:3,door:23,wall:'#8a6a5a',roof:'#3a2a2a',to:'ningyo',name:'雛屋人形工房'});
  B({id:'school',x:44,y:20,w:8,h:3,door:48,wall:'#e8dcc0',roof:'#6a8a4a',to:'school',name:'雛流分校',mark:'school'});
  B({id:'kura',x:28,y:20,w:5,h:3,door:30,wall:'#e8e4d8',roof:'#3a3a3a',to:'kura',name:'雛流し保存会の蔵',mark:'kura'});
  B({id:'jinja',x:18,y:9,w:4,h:3,door:19,wall:'#7a2b22',roof:'#33261f',to:'jinja',name:'雛神社',mark:'shrine'});
  B({id:'souko',x:39,y:39,w:6,h:3,door:41,wall:'#8a8a80',roof:'#4a5a6a',to:'souko',name:'漁協の倉庫',mark:'ware'});
  B({id:'kobo',x:46,y:39,w:5,h:3,door:48,wall:'#7a6a52',roof:'#3a3430',to:'kobo',name:'船小屋'});
  MB.link(w,IROADS,P);
  const R=[];let m;
  K.IK.kit(w,R,{clinicName:'雛流島診療所',soukoName:'漁協の倉庫',koboName:'船小屋',caveName:'雛の岩屋',medic:'mizuki',mouth:[14,35],
   clinic(m){pzl(m,14,6,'locker',{key:'nin',mode:'digits',n:3,done:'lockerOpen',title:'古いカルテのロッカー（3桁）',txt:'医師のロッカー。三桁のダイヤル。札に「人形師の作った数」。',ok:'カチリ。七年前の記録の束が出てきた。',reward:{docs:['karte']},note:'診療所のロッカーを開けた'})},
   souko(m){stock(m,11,1,'gascan',{item:'fuel',once:1,own:'daigo',giveTxt:'燃料缶か。持ってけ。',theft:3})},
   kobo(m){stock(m,9,1,'crate',{item:'plug',once:1,theft:2,txt:'漁船の点火プラグの予備がある。'});stock(m,10,5,'crate',{item:'belt',once:1,theft:2,txt:'ベルトの予備がある。'})},
   cave(m){deco(m,5,4,'stones','岩棚に、ずぶ濡れの雛人形が、何十体も並べられている。');deco(m,14,5,'stones','潮だまりの底に、小さな靴が九足、沈んでいる。')}});
  ob(w,{t:'vehicle',x:37,y:50,s:'boat',solid:1});
  site(w,'dock',36,51);site(w,'harborroad',36,44);site(w,'plaza',30,41);site(w,'north',40,6);site(w,'shrine',60,13,{s:'shrinebox',solid:1});
  ob(w,{t:'script',fn:'nagasu',x:42,y:6,s:'boat',solid:1});doc(w,'poster',35,27,'board');
  MB.area(w,34,2,48,9,'流し雛の浜');MB.area(w,8,28,20,38,'雛の岩屋の崖');MB.area(w,32,44,40,54,'港');MB.area(w,0,0,72,54,'雛流島');
  MB.decorate(w,{trees:(x,y)=>x>56||y<8?.3:.06,rocks:.02,keep:[[16,16,56,44],[34,2,48,10],[32,44,40,54],[8,28,22,40],[14,6,26,14]],seed:53});
  // 民宿ひいな
  m=RM('inn','民宿ひいな',18,11,T.WOOD,'#2a2420','#c8b8a0');rect(m,1,1,6,4,T.TATAMI);rect(m,7,1,1,3,T.WALL);rect(m,1,5,6,1,T.WALL);EX(m,9);
  ob(m,{t:'futon',x:3,y:2,s:'futon',solid:1});doc(m,'letter',5,1,'table');for(const x of[12,13])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});deco(m,16,1,'doll','雛段。七段飾りの、いちばん下の段だけが、空いている。');R.push(m);
  // 雛屋人形工房
  m=RM('ningyo','雛屋人形工房',16,10,T.WOOD,'#1e1612','#7a5a4a');EX(m,8);
  pzl(m,2,1,'chest',{key:'hi7',mode:'digits',n:4,done:'chestOpen',title:'宗玄の帳箪笥（4桁）',txt:'宗玄の帳箪笥。四桁の番号錠。札に、宗玄の字で「あの夜」。',ok:'箪笥が開いた。中に、帳面が一冊と、巻物が一本。',reward:{docs:['kiroku','f1']},note:'人形工房の帳箪笥を開けた'});
  ob(m,{t:'relic',item:'migawari',x:8,y:1,s:'doll',solid:1,txt:'あなたの顔をした、等身大の人形。赤い着物を着て、目を閉じている。',takeLbl:'人形を引き取る',takeTxt:'人形を抱き上げた。……思ったより軽く、ほんのりと温かかった。',note:'あなたの顔の人形を引き取った'});
  ob(m,{t:'relic',item:'kanzashi',x:12,y:1,s:'shrinebox',solid:1,own:'sogen',txt:'仏壇の前に、銀の簪が一本、供えてある。',takeLbl:'簪を持ち出す',theft:15,note:'宗玄の妻の簪を持ち出した'});
  doc(m,'kanban',5,7,'board');for(const x of[3,10,13])deco(m,x,5,'doll','作りかけの人形。顔だけが、まだ白い。');R.push(m);
  // 雛流分校
  m=RM('school','雛流分校',20,11,T.WOOD,'#2a2420','#e8dcc0');EX(m,10);
  pzl(m,10,1,'desk',{key:'hana',mode:'symbols',n:4,opts:HN_HANA,done:'kyotakuOpen',title:'教卓の引き出し',txt:'教卓の引き出し。六つの花の判子を押す仕掛けがある。「名札の花の順に」。',ok:'引き出しが開いた。中に、九人の子どもの作文と、巻物が一本。',reward:{docs:['names','f2']},note:'分校の教卓を開けた'});
  doc(m,'jikanwari',3,1,'board');for(let i=0;i<9;i++)deco(m,3+(i%5)*3,5+Math.floor(i/5)*3,'doll','机に座った人形。子どもの服を着て、ランドセルを背負っている。机に、名札が貼ってある。');hide(m,'school_store',18,1,'locker');R.push(m);
  // 保存会の蔵
  m=RM('kura','雛流し保存会の蔵',14,9,T.WOOD,'#1a1614','#7a7468',{dark:1});EX(m,7);rect(m,1,4,12,1,T.WALL);
  ob(m,{t:'door',x:7,y:4,s:'door',solid:1,flag:'kuraOpen',col:'#5a4a3a',pz:{key:'nagashi',mode:'time',title:'奥蔵のからくり錠',txt:'奥蔵の扉。からくり時計の錠。「雛を流す刻に開く」。',ok:'錠が外れた。奥から、古い木と、潮の匂い。',ng:'ガチン、と鈍い音。',note:'保存会の奥蔵を開けた'}});
  ob(m,{t:'relic',item:'hinabune',x:3,y:1,s:'boat',solid:1,txt:'奥蔵の棚に、古い流し雛の舟が一艘。桟俵に、墨で「身代わり」。',takeLbl:'流し雛の舟を持ち出す',takeTxt:'舟を持ち上げた。乾いた藁の舟が、かさりと鳴った。',note:'保存会の奥蔵から古い流し雛の舟を持ち出した'});
  doc(m,'f3',10,1,'chest');hide(m,'kura_oku',12,2,'hatch');doc(m,'hozonkai',3,6,'board');m.patrols=[[[1,6],[12,6]]];R.push(m);
  // 駄菓子屋
  m=RM('dagashi','駄菓子屋',14,8,T.WOOD,'#2a241e','#c8b890');EX(m,7);for(const x of[5,6,7,8])ob(m,{t:'counter',x,y:3,s:'counter',solid:1,pass:1});
  pzl(m,12,1,'shelf',{key:'mel',mode:'notes',n:5,done:'orgelDone',title:'古いオルゴールを鳴らす（5音）',txt:'店の棚に、古いオルゴール。櫛歯が何本か折れていて、自分で音を選んで鳴らすしかない。',lbl:'鳴らしてみる',ok:'最後の音が鳴ると、オルゴールの底が外れた。古い護符が隠されていた。',reward:{items:{charm:1}},note:'駄菓子屋のオルゴールで雛の唄を鳴らし、護符を手に入れた'});
  stock(m,1,1,'shelfcan',{item:'can',pool:'can',own:'tae',giveTxt:'持っていきな。子どもらがいたころは、毎日売り切れたんだけどねえ。'});stock(m,3,1,'shelf',{item:'light',once:1,own:'tae'});doc(m,'hinauta',8,1,'board');doc(m,'shinbun',10,6,'table');R.push(m);
  // 駐在所
  m=RM('police','駐在所',12,8,T.TILE,'#22262e','#8e96a3');EX(m,6);for(const x of[5,6])ob(m,{t:'counter',x,y:3,s:'desk',solid:1,pass:1});
  ob(m,{t:'rescue',x:2,y:1,s:'radio',solid:1,flag:'radioFixed',txt:'駐在所の無線機。嵐で、アンテナの線が切れている。',ok:'線をつなぎ直すと、本署の声が返ってきた。……堀巡査に頼めば、防災ヘリを呼べる。',note:'駐在所の無線を直した。堀に頼めば防災ヘリを呼べる（5日目まで）'});doc(m,'sosaku',9,1,'desk');R.push(m);
  // 雛神社
  m=RM('jinja','雛神社',14,9,T.WOOD,'#1e1612','#6a3a2a');EX(m,7);
  ob(m,{t:'relic',item:'oyabina',x:7,y:1,s:'shrinebox',solid:1,own:'tsurumi',txt:'雛神社の御神体、古い親雛を納めた箱。',takeLbl:'親雛を持ち出す',theft:20,note:'雛神社から親雛を持ち出した'});
  doc(m,'gray',11,1,'chest',{check:'鍵開け',ctxt:'拝殿の奥の、古い奉納箱。錠がかかっている。こじ開けてみる。'});hide(m,'jinja_back',12,6,'hatch');R.push(m);
  link(w,R);return[w,...R];
 },
 start:{map:'inn',x:4,y:3,dir:0},wake:{map:'inn',x:4,y:3,dir:0},mobZone:[16,10,58,44],killAlt:{dagon:DAGON},
 npcs:[
  {id:'hina',name:'ひな',role:'宗玄の孫',slots:['none'],rumor:false,warm:1,coldOK:1,map:'world',x:34,y:33,present:S=>S.min<1200,pal:pal('#f4e4dc','#1a1a1a','#c8342a','#8a2a2a'),
   l:['ひなはね、この島でいちばん、雛流しが好きなの。','学校のみんなはね、ずっと机に座ってるの。おしゃべりしないけど、ちゃんといるよ。','ひなの手、さわってみる？ ……つめたいでしょ。じいちゃんが作ったから。','きょうは、雛流しだね。'],cold:'……',
   topics:[{id:'who',label:'「ひなは、誰が作ったの？」と聞く',when:(G,S)=>S.docs.includes('kiroku'),run:async(G,n)=>{await G.say(n.name,'……知ってたの？');await G.say(n.name,'ひなはね、七年前の雛流しの夜に、みんなと一緒に、海に呼ばれたの。じいちゃんが泣いて、泣いて、ひなを作ったの。そしたら、ひな、動けるようになったの。');await G.say(n.name,'みんなも、作ってもらったよ。でも、みんなは動けないの。……ほんとのみんなは、まだ、海の底で待ってる。');await G.say(n.name,'ほんとの雛流しをすれば、みんな、帰ってこられるんだって。九人の名前と、古い舟と、身代わりの雛を流せば。……ひなは、帰れないけどね。ひなは、もう、雛だから。');G.note('hina','ひな：本当の雛流し（九人の名・古い流し雛の舟・身代わりの雛）をすれば、子どもたちは帰る。ひなは帰れない')}}]},
  {id:'sogen',name:'人形師・雛屋宗玄',role:'人形師',slots:['odd'],map:'ningyo',x:6,y:4,hint:'hide',hintTxt:'……いざとなったら、「{H}」に隠れなされ。あそこには、海の手が届かん。',pal:pal('#d8b08a','#e8e8e0','#3a3a3a','#2a2a2a'),
   l:['……よう来てくださった。人形は、そこじゃ。あんたの顔じゃろう。','わしは、夢で見た顔を彫る。七年前は、九人の子の顔を彫った。……その子らが消える、前の晩にな。','雛流しは、子の災いを、身代わりの雛に背負わせて流す祭りじゃ。……七年前、保存会は、本物の雛を流さなんだ。','今夜は、雛流しじゃ。'],cold:'……',
   topics:[{id:'migawari',label:'「わたしが、身代わりになれば」と言う',when:(G,S)=>S.day>=5&&S.docs.includes('kiroku'),run:async(G,n)=>{await G.say(n.name,'……あんたが、十人目の雛になると言うのか。');await G.say(n.name,'あんたが雛になって海へ行けば、九人は帰ってくる。……それは、まことじゃ。夢で見た。');const c=await G.choose(['身代わりの雛になる','やめておく']);if(c===0)return G.ending('migawari');await G.say(n.name,'……それでええ。人形は、人形に任せておきなされ。')}}]},
  {id:'tsurumi',name:'島長・鶴見',role:'島長',slots:['elder'],map:'jinja',x:5,y:5,pal:pal('#e8c8a8','#e8e8e0','#4a3a5a','#2a2a2a'),
   l:['島長の鶴見です。宗玄さんの客人ですな。','七年前のことは、島の者は口にしません。……どうか、お察しください。','雛神社の親雛は、島の宝です。お手を触れぬよう。','今夜は、雛流しです。……観光の方向けの、形だけのものですが。'],cold:'……島のことに、口を出さんでいただきたい。'},
  {id:'sayo',name:'女将・小夜',role:'民宿の女将',slots:['host'],map:'inn',x:13,y:2,food:1,foodTxt:'ちらし寿司、取っておきましたよ。',pal:pal('#f0d0b0','#3a2a22','#d88a9a','#4a3a4a'),
   l:['民宿ひいなの小夜です。ゆっくりしていってくださいね。','うちの娘もね、七年前に……。いまは、分校の机に座ってるの。毎朝、ランドセルを背負わせて送っていくのよ。','人形を引き取りにいらしたんですって？ ……あの人形、あなたに、そっくりね。','今夜は、雛流しですね。'],cold:'……ごめんなさい。いまは、ひとりにしてください。'},
  {id:'mizuki',name:'医師・水城',role:'診療所の医師',slots:['medic'],map:'clinic',x:5,y:3,doc:1,sed:1,pal:pal('#e6c3a0','#3a3330','#e6e4dc','#555555',{inner:'#8a5a6a',coat:1}),
   l:['医師の水城です。七年前の夜も、この島にいました。','九人の子どもの遺体は、ひとつも見つかっていません。海に流されたことになっていますが……浜には、小さな足跡が、海から上がってくる向きについていたんです。','宗玄さんの人形はね、夜中に、ほんの少しだけ、体温があるんですよ。','今夜は、ここにいます。'],cold:'……すみません、往診の時間です。'},
  {id:'hori',name:'巡査・堀',role:'駐在',slots:['law'],map:'police',x:6,y:2,pal:pal('#dfba94','#151515','#2b395c','#232d48',{hat:'#1d273f'}),
   l:['駐在の堀です。嵐で、無線が切れてしまって。','七年前の捜索願、九通。いまも、わたしの机の中にあります。','夜の浜を、小さな子どもの影が歩いてるって、何度も通報があるんです。行っても、誰もいない。','今夜は、浜の見回りに出ます。'],cold:'……あまり、出歩かないでください。'},
  {id:'tae',name:'駄菓子屋のタエ',role:'駄菓子屋のおばあ',slots:['shop'],map:'dagashi',x:6,y:2,pal:pal('#e0c0a0','#e8e8e0','#6a4a3a','#3a3a32'),
   l:['いらっしゃい。……子どもが来なくなって、七年だよ。','オルゴール、鳴らしてみるかい？ 雛の唄が入ってたんだけど、櫛歯が折れちまってね。','夜中にね、店の戸を叩く小さな手の音がするんだよ。開けても、誰もいない。','今日は、雛流しだね。'],cold:'……今日は、もう閉めたよ。'},
  {id:'daigo',name:'漁師・大吾',role:'漁師',slots:['worker'],map:'world',x:38,y:46,present:S=>S.min<1140,pal:pal('#d8a878','#2a2a2a','#3a5a7a','#2a3a4a',{hat:'#e8e8e8'}),
   l:['大吾だ。……息子の海斗も、七年前に消えた。','いまは、海斗の人形と、毎晩、晩飯を食ってる。……笑ってくれ。','沖で網を引くと、ときどき、小さな手が網をつかむんだ。','……今夜は、海を見てる。'],cold:'……悪いが、ひとりにしてくれ。',
   topics:[{id:'boat',label:'漁船のことを相談する',run:async(G,n)=>{await G.say(n.name,'おれの船か。プラグもベルトも、船小屋に予備がある。燃料は漁協の倉庫だ。');await G.say(n.name,'……直すときは、手を貸す。');G.note('boat','漁船：点火プラグとベルト（船小屋）・燃料缶（漁協の倉庫）')}},
    {id:'gun',label:'猟銃を貸してほしいと頼む（説得）',when:(G,S)=>!S.F.gunOK&&!S.items.rifle,run:async(G,n)=>{const r=await G.check('説得',G.S.day>=5?20:0);if(r.ok){G.S.F.gunOK=1;G.give('rifle');await G.say(n.name,'……持ってけ。');await G.say('','猟銃を手に入れた。')}else await G.say(n.name,'銃は貸せねえ。')}}]},
  {id:'kokonoe',name:'保存会長・九重',role:'雛流し保存会の会長',slots:['guard'],map:'world',x:31,y:25,present:S=>S.min<1200,pal:pal('#e0b893','#3a3a3a','#4a2a2a','#2a2a2a'),
   l:['保存会長の九重です。蔵には、近づかないでいただきたい。','雛流しは、島の大事な観光行事です。……観光客が減っては困る。','七年前？ ……事故でした。保存会に、責任はありません。','今夜は、雛流しです。'],cold:'……蔵に入ったら、警察を呼びますよ。'}
 ],
 docs:{
  letter:{t:'人形師からの手紙',x:'前略\n\n雛流しの祭りまでに、この人形を引き取っていただきたい。\n\n夢の中で、あなたの顔を彫れと言われたのです。七年前と、同じように。\n\n雛屋宗玄\n（ご紹介：灰谷様）'},
  poster:{t:'雛流しのポスター',x:'雛流島　雛流し祭り\n\n七日目の夕刻　流し雛の浜にて\n雛を流す刻　{NAGASHIK}\n\n「子らの災いを、雛に託して」\n主催：雛流し保存会'},
  shinbun:{t:'七年前の新聞',x:'雛流島で児童九人が行方不明\n\n{HI7K}夜、雛流し祭りの最中に、島の小学生九人が行方不明になった。海に流されたとみられ、捜索が続いている。\n\n祭りは観光向けに数年前から簡略化され、本来の流し雛は使われていなかった。'},
  kanban:{t:'工房の看板',x:'雛屋人形工房\n\n創業以来、彫りし人形　{NINK}体\n\n「人形は、人の身代わりなり」'},
  kiroku:{t:'宗玄の帳面',x:'七年前。夢で、九人の子の顔を見た。彫った。その翌晩、九人は海に呼ばれた。\n\n親たちに頼まれ、九人の人形を彫った。孫のひなも彫った。ひなだけが、動いた。\n\n今年、夢で、知らぬ者の顔を見た。彫った。……十人目の、身代わりの顔だ。\n\n本当の雛流しは、子の名を記した札と、古き流し雛の舟と、身代わりの雛をそろえて、七日目の夕刻、流し雛の浜より流すもの。保存会は、七年前、それをしなかった。'},
  jikanwari:{t:'分校の時間割',x:'雛流分校　時間割\n\n九人の名札には、それぞれ花の絵がついている。黒板の横の名札かけの並び――{HANA}。'},
  names:{t:'九人の作文',x:'教卓の引き出しに、九人の子どもの作文が入っていた。題は、どれも「わたしの島」。\n\n名前を、ひとつずつ、札に書き写した。\n\n海斗、美咲、陽向、凛、蒼、結衣、悠真、杏、颯。'},
  hinauta:{t:'雛の唄',x:'駄菓子屋の壁に貼られた、古い唄の楽譜。\n\n「ながれ　ながれて　かえりゃんせ」\n\n最初の小節――{MEL}'},
  karte:{t:'七年前の記録',x:'九人の子どもの診療記録。\n\n消える前の晩、九人とも、同じ夢を見たと親に話していた。「海の底のお雛さまが、手招きする夢」。\n\n消えたあと、浜に残った足跡は、海から陸へ向かっていた。'},
  sosaku:{t:'九通の捜索願',x:'七年前の捜索願、九通。\n\nどの届けにも、親の字で、同じ書き添え。「あの子は、まだ海の底で待っている気がします」'},
  hozonkai:{t:'保存会の記録',x:'雛流し保存会　議事録（七年前）\n\n「古い流し雛の舟は、奥蔵に保管し、祭りには観光用の舟を使う。本物は、流すと二度と戻らず、もったいない」\n\n――議事録の余白に、宗玄の字で。「本物を流さねば、本物が流される」'},
  f1:{t:'雛祭文（一）',x:'海の底に眠るものを鎮むるには、雛神社の親雛と、人形師の妻の形見をそろえ、雛の岩屋の祭壇にて祈るべし。'},
  f2:{t:'雛祭文（二）',x:'親雛を祭壇に据え、簪を海へ向けよ。眠れるものの名を三たび唱え、潮の引くを待て。'},
  f3:{t:'雛祭文（三）',x:'祈りは一度きり。身代わりを抱きし者の祈りは、よく届く。'},
  gray:{t:'灰色の頁（十四）',x:'奉納箱の底に、灰色の封筒。七年前の日付の、保存会あての手紙だった。\n\n「本物の流し雛は、もったいのうございます。観光用の舟で、十分でしょう」\n\n下に、今年の日付で、万年筆の追記。\n「人形師どのには、十人目の顔をお教えしておきました。今年は、どちらが流されるのでしょう。　灰谷」'}
 },
 pz(rnd,shuf,kj){const d=md(rnd,kj),t=timeAns(rnd,kj,'午後'),n=100+rnd(800);return{hi7:d.v,hi7K:d.k,nagashi:t.v,nagashiK:t.k,nin:String(n),ninK:kj(n),hana:shuf(HN_HANA.slice()).slice(0,4),mel:melody(rnd)}},
 vars(S){const z=S.pz;return{HI7K:z.hi7K,NAGASHIK:z.nagashiK,NINK:z.ninK,HANA:z.hana.join('、'),MEL:z.mel.join('　')}},
 hides:{cb1_store:['診療所の地下の物置','物置の中に、ずぶ濡れの雛人形が座っている。'],cave_nook:['雛の岩屋の割れ目','割れ目の奥から、子どもの笑い声がする。'],school_store:['分校の用具室','用具室の中で、人形たちがこちらを向いている。'],kura_oku:['保存会の奥蔵','奥蔵の扉は、外から閉められている。'],jinja_back:['雛神社の拝殿の裏','拝殿の裏は、濡れた小さな足跡でいっぱいだ。']},
 sites:{dock:'港の桟橋の先',altar:'雛の岩屋の祭壇',north:'流し雛の浜',manhole:'漁協の倉庫のマンホール',shrine:'山の祠',cavemouth:'雛の岩屋の入口',plaza:'港の広場',ward:'診療所の病室',basement:'診療所の地下',harborroad:'港へ下る坂道'},
 vehicle:{name:'大吾の漁船',short:'海',parts:['plug','fuel','belt'],helper:'daigo',goal:'大吾の漁船で島を出る',hint:'港の漁船を直せば、7日目に海から島を出られる（点火プラグ・燃料缶・ベルト）。',txt:'港につながれた大吾の漁船だ。点火プラグが割れ、燃料は空、ベルトが切れている。',ok:'エンジンが唸りを上げた。',depart:'あなたは漁船に乗りこみ、雛流島を離れた。'},
 rescue:{name:'防災ヘリ',place:'港の広場',zone:[28,40,35,42],spot:[30,40],site:'plaza',perm:'hori',need:'radioFixed',hint:'駐在所の無線を直して堀巡査に頼み、5日目までに要請する。7日目の12時〜15時に港の広場へ。',okTxt:'「了解。七日目の正午、雛流島の港の広場に防災ヘリを降ろす。三時間だけ待つ」'},
 seal:{frags:['f1','f2','f3'],relics:['oyabina','kanzashi'],txt:'雛の岩屋の最奥。ずぶ濡れの雛人形が並ぶ岩棚の前に、平たい祭壇がある。',lbl:'親雛を据え、簪を海へ向けて祈る',pray:'親雛を祭壇に据え、銀の簪を、岩屋の奥の海へ向けた。',fragName:'雛祭文',hint:'「眠れるものの名」を知ったうえで、雛の岩屋の祭壇で祈る。祈りは一度きり。'},
 T:{oldbook:'神社の倉から、古い本が出てきたんですって。雛流しの古い言い伝えだとか。読めます？',notice:'{I}がなくなったって、島長さんが……。まさか、宗玄さんのお客さまが、ねえ。',deadline:'防災無線が鳴った。「……防災ヘリの要請受付は、本日までです……」',caught:'浜で倒れてらしたのよ。……小さな手形が、あなたの足首についてた。',glare:'民宿の外で、島の者たちが、人形を抱いたまま、こちらを見ている。'},
 async morning(G,d){const S=G.S;
  if(d===2)await G.say('','朝の道を、母親たちが人形の手を引いて、分校へ歩いていく。人形は、ランドセルを背負っている。母親たちは、ふつうに話しかけている。');
  if(d===3)await G.say('','民宿の雛段の、いちばん下の空いた段に、濡れた小さな足跡がついていた。');
  if(d===5){await G.say('','目を覚ますと、枕元に、宗玄の人形が座っていた。あなたの顔の人形。……誰が運んできたのか。人形の着物の裾が、濡れていた。');await G.sanLoss(2,'枕元の自分の顔の人形')}
  if(d===7)await G.say('','七日目。島じゅうのスピーカーから、雛の唄が流れはじめた。今夜は、雛流しだ。')},
 async night(G,d){if(d===3){await G.say('','夜中に、民宿の戸を、小さな手が叩いた。とん、とん、とん。九回。');G.note('n3','夜中に、小さな手が戸を九回叩いた')}},
 use:{
  async nagasu(G){const S=G.S;await G.say('','流し雛の浜。波打ち際に、観光用の小さな舟が、いくつも並べられている。');
   if(S.day!==7||S.min<1080){await G.say('','（本当の雛流しは、七日目の夕刻にするものらしい）');return}
   const ok=S.items.hinabune&&S.items.migawari&&S.docs.includes('names');
   if(!ok){await G.say('','（九人の名を記した札と、古い流し雛の舟と、身代わりの雛。三つがそろえば、本当の雛流しができる）');return}
   const c=await G.choose(['九人の名の札と、身代わりの雛を古い舟にのせて、海へ流す','やめておく']);if(c)return;return G.ending('hinaokuri')}
 },
 guard:{name:'保存会の見張り',stop:'誰だ！ 保存会の蔵に、何の用だ！',caught:'保存会の男たちに両腕をつかまれ、蔵の奥に閉じこめられた。\n\n「祭りが終わるまで、おとなしくしていてもらおう」\n\n七日目の夜、蔵の外で、雛の唄が聞こえた。誰かが、蔵の戸を外から開けた。立っていたのは、あなたの顔の人形だった。'},
 endings:[
  {id:'hinaokuri',t:'雛送り',k:'真エンド',x:'藁の舟に、九人の名を記した札と、あなたの顔の人形をのせた。\n\n舟は、ひとりでに沖へ流れていった。暗い海の上で、人形が、一度だけ振り返ったように見えた。\n\nしばらくして、波打ち際に、小さな影が九つ、上がってきた。ずぶ濡れの子どもたちだった。七年前と同じ背丈のまま、きょとんとした顔で、島の灯りを見上げていた。\n\n「お母さん」と、誰かが言った。浜じゅうに、泣き声が広がった。\n\nひなは、波打ち際に、ひとりで座っていた。「よかったね」と、ひなは言った。それきり、ひなは動かなくなった。宗玄が、ひなを抱き上げて、声を上げずに泣いた。'},
  {id:'migawari',t:'身代わり',k:'犠牲',x:'宗玄が、あなたの顔に、白い胡粉を塗った。冷たかった。\n\n赤い着物に袖を通すと、体が、ゆっくりと軽く、固くなっていった。\n\n――七日目の夜、流し雛の浜から、一体の雛が流された。あなたの顔の雛だった。\n\n翌朝、浜に、九人の子どもが打ち上げられていた。みんな、息をしていた。\n\n雛流分校の十番目の机に、新しい人形が座るようになった。赤い着物の、目尻に小さなほくろのある人形。ひなが、毎朝、その人形に話しかけている。'}
 ],
 endTx:{
  ship:'漁船は、荒れた海へ出た。\n\n振り返ると、流し雛の浜に、赤い着物の小さな影が立って、手を振っていた。ひなだった。\n\n沖へ出ると、船べりを、小さな手が何度も叩いた。……振り返らなかった。',
  heli:'防災ヘリが、港の広場を離れた。眼下の浜に、観光用の流し雛が、いくつも打ち上げられていた。\n\n分校の窓に、九つの小さな顔が並んで、こちらを見上げていた。',
  hide:'長い夜だった。外で、雛の唄が一晩じゅう流れていた。戸を叩く小さな手の音が、何度も。\n\n八日目の朝。島の人形が、ひとつ残らず、浜のほうを向いて座っていた。',
  slay:'それは、海の底へ崩れ落ちていった。島じゅうのスピーカーから流れていた雛の唄が、ぷつりと止んだ。\n\n夜明け。浜に、九足の小さな靴が、きちんと並べて置かれていた。',
  seal:'親雛が、祭壇の上で、かたりと首を傾けた。岩屋の奥の海が、静かに凪いでいく。\n\n夜明け。分校の九体の人形の頬が、ほんの少しだけ、赤くなっていた。……気のせいかもしれない。',
  doom:'七日目の夜、海の底のお雛さまが、浜に上がってきた。\n\n翌朝、雛流島には、人形しかいなかった。民宿の雛段の、いちばん下の段に、あなたの顔の人形が座っていた。'
 }
});

})(window.K7);
