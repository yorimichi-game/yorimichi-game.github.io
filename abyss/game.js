/* 深淵ノ七日間 ― ゲーム本体 */
(function(K){
'use strict';
const TS=16,VW=20,VH=14,SPD=5,MINPS=4;
const T=K.T,WALK=K.WALK,hash=K.hash;
const $=s=>document.querySelector(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv=$('#cv'),g=cv.getContext('2d');cv.width=VW*TS;cv.height=VH*TS;g.imageSmoothingEnabled=false;
const hp=(x,y,s,n)=>Math.floor(hash(x,y,s)*n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=n=>Math.floor(Math.random()*n);
const dice=(n,s)=>{let t=0;for(let i=0;i<n;i++)t+=1+rnd(s);return t};
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
function shade(h,a){const n=parseInt(h.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(a<0?v*(1+a):v+(255-v)*a)));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
const DIRS=[[0,1],[-1,0],[1,0],[0,-1]];
const dirTo=(x,y,nx,ny)=>nx>x?2:nx<x?1:ny>y?0:3;

let MAPS={},SC=null,IT=K.ITEMS,DOCS=K.DOCS,SITES=K.SITES,HIDES=K.HIDES,BOSSES=K.BOSS;
const TIERB={1:K.BOSS,2:K.BOSS2||{},3:K.BOSS3||{}},TIERN={1:'初級',2:'中級',3:'上級'},TIERP={1:'島',2:'山の集落',3:'都市'};
const BB=()=>BOSSES[S.boss];
const ng=k=>{const n=BB().ng||{};return k==='v'?!!(n.v||n.ship):k==='r'?!!(n.r||n.heli):!!(n.h||n.hide)};
const kf=Bd=>(SC.killAlt&&SC.killAlt[Bd.key])||Bd.f;
function loadSC(id){SC=K.SCN[id]||K.SCN.naru;MAPS={};for(const m of SC.build()){if(typeof m.pal==='string')m.pal=PALS[m.pal]||PALS.def;for(const o of m.objs){o.mid=m.id;if(!o.id)o.id=m.id+'_'+o.x+'_'+o.y}MAPS[m.id]=m}
 IT=Object.assign({},K.ITEMS,SC.items||{});DOCS=SC.docs;SITES=SC.sites;HIDES=SC.hides;BOSSES=TIERB[SC.tier];for(const k in BOSSES)BOSSES[k].key=k;
 for(const k in NPC)delete NPC[k];for(const d of SC.npcs)NPC[d.id]={id:d.id,name:d.name,d,map:d.map,x:d.x,y:d.y,px:d.x*TS,py:d.y*TS,dir:d.dir||0,mv:false,prog:0,anim:0};
 PAT=[];CH=[];bfsPrev=null}
const PALS={def:{g:['#364d31','#2c4128','#455e3d'],tr:['#1d371d','#2a4e28','#3b6634','#203624','#2c4b31','#3a5f40'],path:['#7d715b','#695e4b'],sand:['#a9966b','#958359','#bfad81'],sea:['#163140','#20445a'],foam:'#d6d1bb'},
 snow:{g:['#d3d9df','#bcc4cc','#e6eaee'],tr:['#1c3324','#28452f','#e8ecf0','#1a3026','#24402c','#dfe5ea'],path:['#a9aeb4','#979ca2'],sand:['#c4c2ba','#b2b0a8','#d6d4cc'],sea:['#1d3140','#2a4456'],foam:'#e8ecf0',snow:1},
 autumn:{g:['#4e4a2c','#403c22','#5e5834'],tr:['#5a2a18','#7a3a1c','#a05a24','#4a3a1a','#6a5222','#8a7030'],path:['#7a6e56','#665a46'],sand:['#a9966b','#958359','#bfad81'],sea:['#1a2e36','#244450'],foam:'#c8c4b0'},
 city:{g:['#3a5232','#2f4428','#4a6440'],tr:['#1d371d','#2a4e28','#3b6634','#203624','#2c4b31','#3a5f40'],path:['#8a8478','#77716a'],sand:['#9a917e','#8a826f','#aaa18e'],sea:['#16303e','#1f4152'],foam:'#c8ccc8'},
 night:{g:['#2a3a2c','#223024','#34463a'],tr:['#14261a','#1e3622','#2a4a30','#16281c','#203826','#2c4a34'],path:['#5a5448','#4a463c'],sand:['#7a7058','#6a604a','#8a8066'],sea:['#0e2230','#163444'],foam:'#a8a89a'}};
const JOB=Object.fromEntries(K.JOBS.map(j=>[j.id,j]));

/* ================= tiles ================= */
function tileArt(c,m,x,y){
 const t=K.mapGet(m,x,y),X=x*TS,Y=y*TS,PL=m.pal||PALS.def;
 const grass=()=>{R(c,X,Y,16,16,PL.g[0]);for(let i=0;i<4;i++)R(c,X+hp(x,y,40+i,15),Y+hp(x,y,80+i,14),1,2,i%2?PL.g[1]:PL.g[2])};
 switch(t){
 case T.SEA:R(c,X,Y,16,16,PL.sea[0]);if(hash(x,y,2)>.55)R(c,X+hp(x,y,12,11),Y+hp(x,y,13,14),4,1,PL.sea[1]);break;
 case T.SAND:case T.ROCK:{const rk=t===T.ROCK&&K.mapGet(m,x,y+1)!==T.SEA&&K.mapGet(m,x,y-1)!==T.SEA&&K.mapGet(m,x-1,y)!==T.SEA&&K.mapGet(m,x+1,y)!==T.SEA&&m.rockGround;if(rk)grass();else{R(c,X,Y,16,16,PL.sand[0]);for(let i=0;i<4;i++)R(c,X+hp(x,y,20+i,16),Y+hp(x,y,60+i,16),1,1,i%2?PL.sand[1]:PL.sand[2])}
  const fo=PL.foam;if(K.mapGet(m,x,y-1)===T.SEA)R(c,X,Y,16,2,fo);if(K.mapGet(m,x,y+1)===T.SEA)R(c,X,Y+14,16,2,fo);if(K.mapGet(m,x-1,y)===T.SEA)R(c,X,Y,2,16,fo);if(K.mapGet(m,x+1,y)===T.SEA)R(c,X+14,Y,2,16,fo);
  if(t===T.ROCK){R(c,X+3,Y+12,11,2,'rgba(0,0,0,.25)');R(c,X+3,Y+7,10,6,'#6c6e68');R(c,X+4,Y+6,7,2,'#85877f');R(c,X+5,Y+7,3,1,'#9a9c93');R(c,X+3,Y+12,10,1,'#4a4c47')}break}
 case T.GRASS:grass();break;
 case T.TREE:{grass();const v=hash(x,y,8)>.5,tr=PL.tr,c1=v?tr[0]:tr[3],c2=v?tr[1]:tr[4],c3=v?tr[2]:tr[5];
  R(c,X+3,Y+13,11,2,'rgba(0,0,0,.3)');R(c,X+7,Y+10,2,5,'#3b2a1b');
  if(PL.snow||m.conifer){R(c,X+7,Y+1,2,2,c1);R(c,X+5,Y+3,6,3,c1);R(c,X+3,Y+6,10,3,c1);R(c,X+2,Y+9,12,3,c1);R(c,X+6,Y+3,3,1,c3);R(c,X+4,Y+6,4,1,c3);R(c,X+3,Y+9,5,1,c3);R(c,X+9,Y+7,2,1,c2);R(c,X+10,Y+10,2,1,c2);break}
  R(c,X+3,Y+3,10,8,c1);R(c,X+2,Y+5,12,5,c1);R(c,X+5,Y+1,6,2,c1);R(c,X+4,Y+3,6,4,c2);R(c,X+5,Y+2,4,1,c2);R(c,X+5,Y+3,3,2,c3);R(c,X+10,Y+7,2,2,c2);break}
 case T.TRAIL:R(c,X,Y,16,16,'#2f432b');for(let i=0;i<3;i++)R(c,X+hp(x,y,90+i,14),Y+hp(x,y,95+i,14),2,1,'#4a4434');break;
 case T.PATH:R(c,X,Y,16,16,PL.path[0]);for(let i=0;i<3;i++)R(c,X+hp(x,y,30+i,15),Y+hp(x,y,70+i,15),2,1,PL.path[1]);break;
 case T.FIELD:{const sn=PL.snow;R(c,X,Y,16,16,sn?'#c9cfd5':'#5a4630');for(let i=2;i<16;i+=5){R(c,X,Y+i,16,2,sn?'#b9c0c7':'#46361f');if(!sn)for(let j=1;j<16;j+=3)R(c,X+j,Y+i-2,1,2,m.crop||'#5f8a3a')}break}
 case T.ROAD:{R(c,X,Y,16,16,'#3b3e40');if(hash(x,y,3)>.72)R(c,X+hp(x,y,4,12),Y+hp(x,y,5,12),3,1,'#46494b');if(PL.snow&&hash(x,y,6)>.55)R(c,X+hp(x,y,7,10),Y+hp(x,y,8,12),5,2,'#c9ced3');
  const g2=(a,b)=>K.mapGet(m,x+a,y+b)===T.ROAD;if(g2(-1,0)&&g2(1,0)&&!g2(0,-1)&&!g2(0,1)&&x%2)R(c,X+3,Y+7,10,1,'#b8b070');if(g2(0,-1)&&g2(0,1)&&!g2(-1,0)&&!g2(1,0)&&y%2)R(c,X+7,Y+3,1,10,'#b8b070');break}
 case T.WALKW:R(c,X,Y,16,16,'#7e807c');R(c,X,Y+15,16,1,'#6c6e6a');R(c,X+15,Y,1,16,'#6c6e6a');R(c,X+7,Y,1,16,'#757773');if(PL.snow&&hash(x,y,9)>.5)R(c,X+2,Y+3,7,3,'#d0d5da');break;
 case T.RAIL:{R(c,X,Y,16,16,'#5a524a');for(let i=0;i<6;i++)R(c,X+hp(x,y,60+i,15),Y+hp(x,y,70+i,15),1,1,'#6e665c');const vv=K.mapGet(m,x,y-1)===T.RAIL||K.mapGet(m,x,y+1)===T.RAIL;
  if(vv){for(let i=1;i<16;i+=4)R(c,X+2,Y+i,12,2,'#4a3828');R(c,X+4,Y,2,16,'#9a9ca0');R(c,X+10,Y,2,16,'#9a9ca0')}else{for(let i=1;i<16;i+=4)R(c,X+i,Y+2,2,12,'#4a3828');R(c,X,Y+4,16,2,'#9a9ca0');R(c,X,Y+10,16,2,'#9a9ca0')}break}
 case T.BRIDGE:{R(c,X,Y,16,16,PL.sea[0]);const vv=K.mapGet(m,x,y-1)===T.BRIDGE||K.mapGet(m,x,y+1)===T.BRIDGE||WALK.has(K.mapGet(m,x,y-1))&&WALK.has(K.mapGet(m,x,y+1));
  if(vv){R(c,X+2,Y,12,16,'#7a5a3a');for(let i=3;i<16;i+=4)R(c,X+2,Y+i,12,1,'#5a4026');R(c,X+1,Y,1,16,'#3d2d1f');R(c,X+14,Y,1,16,'#3d2d1f')}else{R(c,X,Y+2,16,12,'#7a5a3a');for(let i=3;i<16;i+=4)R(c,X+i,Y+2,1,12,'#5a4026');R(c,X,Y+1,16,1,'#3d2d1f');R(c,X,Y+14,16,1,'#3d2d1f')}break}
 case T.MTN:{R(c,X,Y,16,16,'#4a4640');R(c,X+hp(x,y,1,10),Y+3,5,2,'#5a564e');R(c,X+hp(x,y,2,10),Y+9,6,2,'#3a3732');R(c,X+hp(x,y,3,12),Y+13,4,1,'#5e5a52');
  if(PL.snow){R(c,X,Y,16,5,'#dfe4e9');R(c,X+hp(x,y,4,12),Y+5,4,2,'#cfd5db');R(c,X+hp(x,y,5,10),Y+8,3,1,'#cfd5db')}break}
 case T.MUD:R(c,X,Y,16,16,'#6b5d48');R(c,X+hp(x,y,1,10),Y+hp(x,y,2,14),6,1,'#55483a');R(c,X+hp(x,y,3,12),Y+hp(x,y,4,14),1,4,'#55483a');if(hash(x,y,5)>.7)R(c,X+hp(x,y,6,12),Y+hp(x,y,7,12),3,2,'#7a6c56');break;
 case T.CARPET:R(c,X,Y,16,16,m.carpet||'#5a2a2e');R(c,X+1,Y+1,14,14,shade(m.carpet||'#5a2a2e',.08));if((x+y)%2===0)R(c,X+7,Y+7,2,2,shade(m.carpet||'#5a2a2e',.3));break;
 case T.PLAZA:R(c,X,Y,16,16,'#8a7f69');R(c,X,Y+15,16,1,'#7a6f5a');R(c,X+15,Y,1,16,'#7a6f5a');break;
 case T.DOCK:R(c,X,Y,16,16,'#163140');R(c,X+2,Y,12,16,'#6a4f35');for(let i=3;i<16;i+=5)R(c,X+2,Y+i,12,1,'#4a3725');R(c,X+1,Y,1,16,'#3d2d1f');R(c,X+14,Y,1,16,'#3d2d1f');break;
 case T.CONC:R(c,X,Y,16,16,'#5c5f5a');R(c,X,Y+15,16,1,'#4b4e4a');R(c,X+15,Y,1,16,'#4b4e4a');if(hash(x,y,4)>.8)R(c,X+hp(x,y,5,12),Y+hp(x,y,6,12),3,1,'#535651');break;
 case T.WOOD:R(c,X,Y,16,16,'#6b5038');for(let i=3;i<16;i+=4)R(c,X,Y+i,16,1,'#59412d');R(c,X+hp(x,y,7,12),Y+hp(x,y,8,3)*4+1,2,1,'#4a3524');break;
 case T.TILE:R(c,X,Y,16,16,'#c2c9c6');R(c,X,Y,16,1,'#a8b1ae');R(c,X,Y,1,16,'#a8b1ae');R(c,X+8,Y+8,8,8,'#bac2bf');break;
 case T.TATAMI:R(c,X,Y,16,16,'#a19d63');for(let i=1;i<16;i+=2)R(c,X,Y+i,16,1,'#959158');if(y%2===0)R(c,X,Y,16,1,'#4c4a2e');if(x%2===0)R(c,X,Y,1,16,'#4c4a2e');break;
 case T.WALL:case T.CAVEW:{const cave=t===T.CAVEW,b=K.mapGet(m,x,y+1),face=WALK.has(b)||b===T.WATER||b===T.VOID;
  if(face){const col=m.wallFace||'#777777';R(c,X,Y,16,16,col);R(c,X,Y,16,2,shade(col,.2));R(c,X,Y+13,16,3,shade(col,-.45));if(cave){R(c,X+hp(x,y,3,12),Y+4,3,1,shade(col,-.3));R(c,X+hp(x,y,4,10),Y+8,5,1,shade(col,-.25))}else{R(c,X+7,Y+2,1,11,shade(col,-.12))}}
  else{const col=m.wallTop||'#222222';R(c,X,Y,16,16,col);if(cave&&hash(x,y,6)>.6)R(c,X+hp(x,y,7,12),Y+hp(x,y,8,12),2,2,shade(col,.25))}break}
 case T.CAVEF:R(c,X,Y,16,16,'#3a3530');for(let i=0;i<3;i++)R(c,X+hp(x,y,50+i,15),Y+hp(x,y,55+i,15),1,1,'#4c463f');break;
 case T.WATER:R(c,X,Y,16,16,'#122830');if(hash(x,y,9)>.5)R(c,X+3,Y+6,5,1,'#24505c');break;
 case T.VOID:R(c,X,Y,16,16,'#050505');R(c,X,Y,16,1,'#2a2420');break;
 case T.CLIFF:case T.MOUTH:{R(c,X,Y,16,16,'#5a554d');R(c,X,Y,16,2,'#6e695f');R(c,X+hp(x,y,1,10),Y+5,4,1,'#47433c');R(c,X+hp(x,y,2,10),Y+10,5,1,'#47433c');
  if(t===T.MOUTH){R(c,X+2,Y+4,12,12,'#050505');R(c,X+4,Y+2,8,2,'#050505');R(c,X+1,Y+15,14,1,'#050505')}break}
 }
}
function drawBuilding(c,o){
 const fh=o.fh||1,X=o.x*TS,Y=o.y*TS,W=o.w*TS,H=o.h*TS,wy=Y+(o.h-fh)*TS,by=Y+(o.h-1)*TS,mk=o.mark||'';
 R(c,X+3,Y+H,W,3,'rgba(0,0,0,.35)');
 if(o.tower){R(c,X+8,Y-30,W-16,H+30-4,'#e6e2d6');for(let i=0;i<4;i++)R(c,X+8,Y-30+i*14,W-16,5,'#a8342a');R(c,X+12,Y-40,W-24,10,'#2a2a2a');R(c,X+15,Y-38,W-30,6,'#f0d070');R(c,X+10,Y-42,W-20,3,'#a8342a');const DX=o.door*TS;R(c,DX+4,by+5,8,11,'#2b1d14');return}
 const rh=(o.h-fh)*TS+4;R(c,X-1,Y,W+2,rh,o.roof);
 if(o.flat){R(c,X-1,Y,W+2,3,shade(o.roof,.2));R(c,X-1,Y,2,rh,shade(o.roof,.12));R(c,X+W-1,Y,2,rh,shade(o.roof,-.2));for(let i=0;i<Math.floor(o.w*o.h/6);i++){const ux=X+5+hp(o.x+i,o.y,31,Math.max(1,W-14)),uy=Y+6+hp(o.x,o.y+i,32,Math.max(1,rh-16));R(c,ux,uy,8,6,'#7e8284');R(c,ux+1,uy+1,6,2,'#9a9ea0')}if(o.pad){const px=X+W/2-10,py=Y+rh/2-10;R(c,px,py,20,20,'#5a5e5a');R(c,px+4,py+3,2,14,'#e0d8a0');R(c,px+14,py+3,2,14,'#e0d8a0');R(c,px+4,py+9,12,2,'#e0d8a0')}}
 else for(let yy=Y+4;yy<wy+4;yy+=4)R(c,X-1,yy,W+2,1,shade(o.roof,-.28));
 R(c,X-1,Y,W+2,2,shade(o.roof,.22));R(c,X-1,wy+3,W+2,1,shade(o.roof,-.45));
 R(c,X,wy+4,W,fh*TS-4,o.wall);R(c,X,wy+4,W,1,shade(o.wall,-.35));
 for(let r=0;r<fh;r++){const ry=wy+r*TS;for(let i=0;i<o.w;i++){const tx=o.x+i;if(r===fh-1&&tx===o.door)continue;const lit=o.lit&&hash(tx,ry,77)>.6;
  if(mk==='apt'){R(c,tx*TS+2,ry+7,12,6,lit?'#d8c070':'#17262c');R(c,tx*TS+1,ry+12,14,2,shade(o.wall,-.25));R(c,tx*TS+1,ry+11,14,1,shade(o.wall,.15))}
  else{R(c,tx*TS+4,ry+7,8,5,lit?'#d8c070':'#17262c');R(c,tx*TS+4,ry+7,8,1,lit?'#f0e0a0':'#36525c');R(c,tx*TS+7,ry+7,1,5,'#3a3a36')}}}
 const DX=o.door*TS;
 if(mk==='glass'||mk==='station'||mk==='mall'){R(c,DX+1,by+5,14,11,'#20343c');R(c,DX+2,by+6,5,10,'#3a5a66');R(c,DX+9,by+6,5,10,'#3a5a66')}
 else{R(c,DX+3,by+6,10,10,'#24180f');R(c,DX+4,by+7,8,9,o.doorCol||'#4a3324');R(c,DX+10,by+11,1,1,'#c9b37a')}
 if(mk==='clinic'||mk==='hospital'){const cx=X+W/2-5,cy=Y+5;R(c,cx,cy,10,10,'#e9e5d8');R(c,cx+4,cy+2,2,6,'#b8352c');R(c,cx+2,cy+4,6,2,'#b8352c')}
 if(mk==='police'){R(c,DX+5,by-1,6,4,'#b8352c');R(c,DX+6,by,2,1,'#ff8c7a')}
 if(mk==='inn'){R(c,DX+3,by+5,10,4,'#2b4766');R(c,DX+7,by+5,1,4,'#1c3048')}
 if(mk==='shop'){R(c,X+4,wy+1,W-8,5,'#d8cfae');R(c,X+6,wy+2,W-12,1,'#5b4a2c');R(c,X+6,wy+4,W-16,1,'#5b4a2c')}
 if(mk==='store'){for(let i=0;i<W;i+=4)R(c,X+i,wy+1,4,4,(i/4)%2?'#e8e4dc':(o.awn||'#3a7a4a'))}
 if(mk==='hall'){R(c,X-4,Y-2,W+8,3,shade(o.roof,-.3));R(c,X+W/2-3,Y+3,6,6,'#a8342a')}
 if(mk==='temple'){R(c,X-5,Y-3,W+10,4,shade(o.roof,-.35));R(c,X-5,Y-3,3,6,shade(o.roof,-.35));R(c,X+W+2,Y-3,3,6,shade(o.roof,-.35));R(c,X+W/2-2,Y-6,4,4,'#c9a24a')}
 if(mk==='shrine'){R(c,X-3,Y-1,W+6,3,'#1f1612');R(c,DX+2,by+5,12,10,'#120c09');R(c,DX+6,by+8,4,4,'#3b4a40')}
 if(mk==='power'||mk==='factory'){R(c,X+W-8,Y-14,5,18,'#4d514b');R(c,X+W-9,Y-15,7,2,'#3a3e39');if(mk==='power'){R(c,X+4,by+6,6,6,'#d8b030');R(c,X+6,by+7,2,4,'#1a1a1a')}}
 if(mk==='ware'){for(let i=1;i<W;i+=3)R(c,X+i,wy+4,1,fh*TS-4,shade(o.wall,-.15))}
 if(mk==='school'){R(c,X+W/2-5,Y+2,10,10,'#e8e4d8');R(c,X+W/2-1,Y+4,1,4,'#222');R(c,X+W/2,Y+7,3,1,'#222')}
 if(mk==='church'){R(c,X+W/2-1,Y-12,3,14,'#d8d4c8');R(c,X+W/2-4,Y-8,9,3,'#d8d4c8')}
 if(mk==='theater'){R(c,X+3,wy+1,W-6,6,'#c8a020');R(c,X+5,wy+2,W-10,4,'#2a1a10');for(let i=X+6;i<X+W-6;i+=4)R(c,i,wy+3,2,2,'#f0d060')}
 if(mk==='station'){R(c,X+4,wy+1,W-8,5,'#2a4a7a');R(c,X+6,wy+2,W-12,3,'#e8eef4')}
 if(mk==='gas'){R(c,X-2,Y+4,W+4,4,'#c03030');R(c,X+4,Y+10,4,10,'#e8e8e8');R(c,X+W-8,Y+10,4,10,'#e8e8e8')}
 if(mk==='kura'){R(c,X,wy+4,W,3,'#2a2622');R(c,X,by+12,W,4,'#3a3632');for(let i=X+3;i<X+W-2;i+=6)R(c,i,by+12,3,3,'#e8e4dc')}
 if(o.sign){R(c,X+W/2-10,wy-6,20,6,'#e8e2d0');R(c,X+W/2-9,wy-5,18,4,o.sign)}
 if(o.broken){R(c,X+10,Y+3,14,9,'#120f0d');R(c,X+W-18,Y+12,8,6,'#120f0d');R(c,X+20,by+8,6,3,'#1a1512')}
}
function prerender(m){
 const c=document.createElement('canvas');c.width=m.w*TS;c.height=m.h*TS;const x2=c.getContext('2d');
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)tileArt(x2,m,x,y);
 if(!m.indoor){
  for(const[x,y]of (m.fence||[])){const X=x*TS,Y=y*TS;R(x2,X+7,Y+3,2,12,'#7a7d76');R(x2,X+7,Y+3,2,1,'#a0a39a');R(x2,X,Y+6,16,1,'#8f928a');R(x2,X,Y+11,16,1,'#8f928a')}
  if(SC&&SC.legacy){R(x2,52*TS,18*TS+2,1,13,'#cccccc');R(x2,52*TS+15,18*TS+2,1,13,'#cccccc')}
  for(const b of (m.build||[]))drawBuilding(x2,b);
 }
 m.bg=c;
}

/* ================= sprites ================= */
function drawChar(c,X,Y,d,f,p){
 X=Math.round(X);Y=Math.round(Y);
 R(c,X+3,Y+14,10,2,'rgba(0,0,0,.35)');
 if(d===0||d===3){R(c,X+5,Y+12,2,f===1?2:3,p.leg);R(c,X+9,Y+12,2,f===2?2:3,p.leg)}
 else{const s=f===1?1:f===2?-1:0;R(c,X+6+s,Y+12,2,3,p.leg);R(c,X+8-s,Y+12,2,3,shade(p.leg,-.25))}
 R(c,X+4,Y+7,8,6,p.top);
 if(p.coat&&d!==3)R(c,X+7,Y+7,2,5,p.inner);
 if(d===0||d===3){R(c,X+3,Y+8,1,4,p.top);R(c,X+12,Y+8,1,4,p.top);R(c,X+3,Y+11,1,1,p.skin);R(c,X+12,Y+11,1,1,p.skin)}
 else{const ax=d===1?X+9:X+6;R(c,ax,Y+8,1,4,shade(p.top,-.2));R(c,ax,Y+11,1,1,p.skin)}
 R(c,X+4,Y+1,8,7,p.skin);R(c,X+4,Y+1,8,2,p.hair);
 if(d===3)R(c,X+4,Y+1,8,6,p.hair);
 else if(d===0){R(c,X+4,Y+3,1,3,p.hair);R(c,X+11,Y+3,1,3,p.hair);R(c,X+6,Y+4,1,2,p.eye||'#141414');R(c,X+9,Y+4,1,2,p.eye||'#141414')}
 else if(d===1){R(c,X+9,Y+2,3,5,p.hair);R(c,X+5,Y+4,1,2,p.eye||'#141414')}
 else{R(c,X+4,Y+2,3,5,p.hair);R(c,X+10,Y+4,1,2,p.eye||'#141414')}
 if(p.hat){R(c,X+4,Y,8,2,p.hat);if(p.brim)R(c,X+2,Y+2,12,1,shade(p.hat,-.2))}
}
const MOB_PAL={skin:'#b99a7c',hair:'#2a2a2a',top:'#4a4a44',leg:'#33332e',eye:'#e8e0a0'};
const ISL_PAL={skin:'#b99a7c',hair:'#2a2a2a',top:'#3d3a36',leg:'#2a2826'};
const PAT_PAL={skin:'#dcb592',hair:'#222222',top:'#4d5839',leg:'#434d2e',hat:'#3c452b'};
function drawMon(c,k,X,Y,d,f,t,near){
 X=Math.round(X);Y=Math.round(Y);
 if(k==='mob'){drawChar(c,X,Y,d,f,MOB_PAL);const fx=X+(d===1?1:13),fl=Math.sin(t*20)>0?'#ffd070':'#ff8a30';R(c,fx,Y+6,2,6,'#5a3a1a');R(c,fx-1,Y+3,4,3,fl);return}
 if(k==='invisible'){if(!near)return;c.globalAlpha=.35+.2*Math.sin(t*9);R(c,X+3,Y+3,10,10,'#c03040');R(c,X+1,Y+6,3,1,'#c03040');R(c,X+12,Y+5,3,1,'#c03040');R(c,X+5,Y+13,1,2,'#c03040');c.globalAlpha=1;R(c,X+7,Y+15,1,1,'#a01828');return}
 R(c,X+2,Y+14,12,2,'rgba(0,0,0,.4)');
 const fl=f===1;
 if(k==='deep'){R(c,X+5,Y+12,2,3,'#3d5547');R(c,X+9,Y+12,2,3,'#3d5547');R(c,X+4,Y+6,8,7,'#4f6b5a');R(c,X+6,Y+8,4,4,'#7d9a7e');R(c,X+3,Y+7,1,5,'#4f6b5a');R(c,X+12,Y+7,1,5,'#4f6b5a');R(c,X+2,Y+11,2,2,'#3d5547');R(c,X+12,Y+11,2,2,'#3d5547');
  R(c,X+3,Y+1,10,6,'#5b7a68');R(c,X+7,Y,2,2,'#3d5547');if(d!==3){R(c,X+3,Y+2,3,3,'#e8f0d0');R(c,X+10,Y+2,3,3,'#e8f0d0');R(c,X+4,Y+3,1,1,'#000');R(c,X+11,Y+3,1,1,'#000');R(c,X+5,Y+5,6,1,'#22302a')}return}
 if(k==='blob'){R(c,X+1,Y+8,14,7,'#0b0b10');R(c,X+3,Y+5,10,4,'#0b0b10');R(c,X+5,Y+3,6,2,'#0b0b10');R(c,X+4,Y+6,3,1,'#1d1d28');for(let i=0;i<4;i++){const ex=X+2+((i*5+Math.floor(t*3))%11),ey=Y+6+((i*3+Math.floor(t*2))%7);R(c,ex,ey,2,2,'#9af0b0');R(c,ex,ey,1,1,'#000')}return}
 if(k==='fungus'){const w=fl?4:2;R(c,X+1,Y+3,w,7,'rgba(230,200,210,.7)');R(c,X+15-w,Y+3,w,7,'rgba(230,200,210,.7)');R(c,X+4,Y+6,8,6,'#b46a7a');R(c,X+5,Y+8,6,1,'#8a4a5a');R(c,X+5,Y+10,6,1,'#8a4a5a');R(c,X+5,Y+2,6,4,'#d08a9a');R(c,X+4,Y+1,2,2,'#e0a0b0');R(c,X+10,Y+1,2,2,'#e0a0b0');R(c,X+5,Y+12,1,3,'#8a4a5a');R(c,X+10,Y+12,1,3,'#8a4a5a');return}
 if(k==='shadow'){const w=fl?6:3;R(c,X+2-w+3,Y+2,w,6,'#0a0a0e');R(c,X+11,Y+2,w,6,'#0a0a0e');R(c,X+5,Y+4,6,9,'#0f0f14');R(c,X+6,Y+1,4,4,'#0f0f14');R(c,X+5,Y,1,2,'#0f0f14');R(c,X+10,Y,1,2,'#0f0f14');R(c,X+6,Y+12,1,3,'#0f0f14');R(c,X+9,Y+12,1,3,'#0f0f14');return}
 if(k==='flesh'){R(c,X+2,Y+6,12,9,'#7a2424');R(c,X+4,Y+3,8,4,'#8a2e2e');R(c,X+3,Y+8,3,2,'#a84040');R(c,X+9,Y+5,3,2,'#a84040');for(const[a,b]of[[5,5],[10,9],[6,11]]){R(c,X+a,Y+b,2,2,'#f0e0c0');R(c,X+a,Y+b,1,1,'#300')}R(c,X+1,Y+12,2,3,'#5a1a1a');R(c,X+13,Y+11,2,4,'#5a1a1a');return}
 if(k==='goat'){R(c,X+2,Y+5,12,8,'#151018');R(c,X+4,Y+3,8,3,'#151018');R(c,X+3,Y+1,2,3,'#4a3a2a');R(c,X+11,Y+1,2,3,'#4a3a2a');if(d!==3){R(c,X+5,Y+5,1,1,'#f0e8a0');R(c,X+10,Y+5,1,1,'#f0e8a0');R(c,X+6,Y+9,4,2,'#7a1a2a');R(c,X+7,Y+10,2,1,'#e8e0d0')}for(let i=0;i<4;i++)R(c,X+2+i*3+(fl&&i%2?1:0),Y+13,2,2+(i%2),'#221a24');for(let i=0;i<3;i++)R(c,X+1+i*6,Y+7+Math.round(Math.sin(t*4+i)),1,4,'#221a24');return}
 if(k==='wind'){const by=Math.round(Math.sin(t*3)*1.5)-2;c.globalAlpha=.85;R(c,X+5,Y+11+by,2,3,'#a8c4d8');R(c,X+9,Y+11+by,2,3,'#a8c4d8');R(c,X+4,Y+6+by,8,6,'#c8dce8');R(c,X+3,Y+7+by,1,4,'#c8dce8');R(c,X+12,Y+7+by,1,4,'#c8dce8');R(c,X+4,Y+1+by,8,6,'#dceaf2');if(d!==3){R(c,X+6,Y+3+by,1,2,'#c02020');R(c,X+9,Y+3+by,1,2,'#c02020')}R(c,X+4,Y+1+by,8,2,'#eef6fa');c.globalAlpha=1;for(let i=0;i<3;i++)R(c,X+((t*40+i*7)%18)-1,Y+4+i*4,4,1,'rgba(230,240,255,.6)');return}
 if(k==='serpent'){R(c,X+5,Y+12,2,3,'#3a5a2a');R(c,X+9,Y+12,2,3,'#3a5a2a');R(c,X+4,Y+6,8,7,'#4a7a3a');R(c,X+5,Y+7,6,1,'#6a9a4a');R(c,X+5,Y+9,6,1,'#6a9a4a');R(c,X+5,Y+1,6,6,'#5a8a40');R(c,X+6,Y+5,4,2,'#5a8a40');if(d!==3){R(c,X+5,Y+2,2,2,'#e8d040');R(c,X+9,Y+2,2,2,'#e8d040');R(c,X+5,Y+2,1,2,'#000');R(c,X+10,Y+2,1,2,'#000');if(Math.sin(t*8)>0)R(c,X+7,Y+7,2,2,'#c02020')}R(c,X+12,Y+11,3,2,'#4a7a3a');R(c,X+14,Y+9,1,3,'#4a7a3a');return}
 if(k==='thrall'){R(c,X+5,Y+12,2,3,'#4a5048');R(c,X+9,Y+12,2,3,'#4a5048');R(c,X+4,Y+6,8,7,'#6a7266');R(c,X+3,Y+7,1,5,'#6a7266');R(c,X+12,Y+7,1,5,'#6a7266');R(c,X+4,Y+1,8,6,'#8a9284');if(d!==3){R(c,X+5,Y+3,2,2,'#101010');R(c,X+9,Y+3,2,2,'#101010');R(c,X+6,Y+5,4,1,'#2a2a2a')}else for(let i=0;i<3;i++)R(c,X+7,Y+5+i*3,2,2,'#c8c8b8');R(c,X+6,Y+7,1,2,'#8a2020');return}
 if(k==='fire'){const fk=Math.sin(t*14)>0;c.fillStyle='rgba(255,140,40,.16)';c.fillRect(X-4,Y-3,24,21);R(c,X+3,Y+5,10,9,'#c83010');R(c,X+4,Y+2+(fk?0:1),8,6,'#f06020');R(c,X+6,Y+(fk?0:1),4,4,'#ffa030');R(c,X+5,Y+7,6,5,'#ffd060');R(c,X+7,Y+8,2,2,'#fff4c0');R(c,X+2,Y+9,2,3,'#c83010');R(c,X+12,Y+8,2,3,'#c83010');return}
 if(k==='worm'){R(c,X+3,Y+12,10,3,'#2a2420');for(let i=0;i<4;i++)R(c,X+4+(i%2),Y+3+i*3,8,3,i%2?'#6a625a':'#7a7268');R(c,X+5,Y+1,6,3,'#8a8278');for(let i=0;i<4;i++)R(c,X+3+i*3,Y-1+Math.round(Math.sin(t*6+i)),1,3,'#9a9288');R(c,X+7,Y+2,2,1,'#1a1010');return}
 if(k==='color'){const hu=(t*80)%360;R(c,X+5,Y+12,2,3,'#7a7a7a');R(c,X+9,Y+12,2,3,'#7a7a7a');R(c,X+4,Y+6,8,7,'#8a8a88');R(c,X+4,Y+1,8,6,'#9a9a98');c.fillStyle=`hsla(${hu},80%,60%,.5)`;c.fillRect(X+3,Y,10,14);if(d!==3){R(c,X+6,Y+3,1,2,'#fff');R(c,X+9,Y+3,1,2,'#fff')}for(let i=0;i<3;i++)R(c,X+3+hp(i,Math.floor(t*3),5,10),Y+14+((t*8+i*5)%4|0),1,1,'#9a9a98');return}
 if(k==='pale'){R(c,X+4,Y+6,8,9,'#4a3a40');R(c,X+3,Y+9,10,6,'#4a3a40');R(c,X+5,Y+1,6,6,'#d8ccc0');if(d!==3){R(c,X+6,Y+3,1,1,'#c01818');R(c,X+9,Y+3,1,1,'#c01818');R(c,X+7,Y+5,2,4+Math.round(Math.sin(t*3)),'#c8bcb0')}return}
 if(k==='faceless'){const gx=Math.random()<.04?2:0;R(c,X+5,Y+12,2,3,'#111');R(c,X+9,Y+12,2,3,'#111');R(c,X+4,Y+5,8,8,'#16161a');R(c,X+7,Y+5,2,4,'#e8e4dc');R(c,X+3,Y+6,1,6,'#16161a');R(c,X+12,Y+6,1,6,'#16161a');R(c,X+4+gx,Y,8,6,'#d8d0c4');R(c,X+4+gx,Y,8,1,'#2a2a2a');return}
 if(k==='hound'){c.globalAlpha=.92;R(c,X+1,Y+6,13,5,'#1a2236');R(c,X+11,Y+3,4,5,'#1a2236');R(c,X+2,Y+11,2,4,'#1a2236');R(c,X+5,Y+11,1,4,'#1a2236');R(c,X+9,Y+11,1,4,'#1a2236');R(c,X+12,Y+11,2,4,'#1a2236');R(c,X+13,Y+4,1,1,'#80e0ff');R(c,X+14,Y+7,1,4+Math.round(Math.sin(t*10)),'#6040a0');for(let i=0;i<3;i++)R(c,X+3+i*3,Y+5,2,1,'#2a3456');c.globalAlpha=1;return}
 if(k==='ghoul'){R(c,X+4,Y+12,2,3,'#4a5246');R(c,X+10,Y+12,2,3,'#4a5246');R(c,X+3,Y+6,10,7,'#5e6a58');R(c,X+2,Y+9,2,4,'#5e6a58');R(c,X+12,Y+9,2,4,'#5e6a58');R(c,X+1,Y+12,2,1,'#c8c0a8');R(c,X+13,Y+12,2,1,'#c8c0a8');R(c,X+4,Y+2,8,5,'#6e7a66');R(c,X+5,Y+5,6,3,'#7e8a74');if(d!==3){R(c,X+5,Y+3,1,1,'#e0d040');R(c,X+10,Y+3,1,1,'#e0d040');R(c,X+6,Y+7,4,1,'#2a2a22')}R(c,X+4,Y+1,1,2,'#5e6a58');R(c,X+11,Y+1,1,2,'#5e6a58');return}
 if(k==='sphere'){for(let i=0;i<5;i++){const a=t*2+i*1.3,bx=X+8+Math.cos(a)*4,by=Y+7+Math.sin(a*1.3)*3,r=2+i%3;c.fillStyle=`hsla(${(t*60+i*70)%360},80%,65%,.75)`;c.beginPath();c.arc(bx,by,r,0,7);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.fillRect(bx-1,by-1,1,1)}return}
 if(k==='yellow'){R(c,X+4,Y+5,8,10,'#b8a028');R(c,X+3,Y+9,10,6,'#a89020');for(let i=0;i<4;i++)R(c,X+3+i*3,Y+14+(i%2),2,2,'#8a7418');R(c,X+4,Y+1,8,5,'#8a7418');if(d!==3){R(c,X+5,Y+2,6,4,'#e8e4d4');R(c,X+6,Y+3,1,1,'#111');R(c,X+9,Y+3,1,1,'#111')}return}
 if(k==='swapped'){c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.moveTo(X+8,Y+14);c.lineTo(X+1,Y+19);c.lineTo(X+15,Y+19);c.fill();drawChar(c,X,Y,d,0,{skin:'#c8b8a8',hair:'#3a3a3a',top:'#5a6070',leg:'#3a3e48',eye:'#f8f8f8'});return}
 if(k==='insect'){drawChar(c,X,Y,d,f,{skin:'#b8a890',hair:'#2a2a2a',top:'#4a4a40',leg:'#33332e',eye:'#a0e070'});for(let i=0;i<6;i++){const a=t*9+i*1.05;R(c,X+8+Math.cos(a)*7,Y+4+Math.sin(a*1.4)*4,1,1,'#a0e070')}return}
 if(k==='mouth'){R(c,X+5,Y+12,2,3,'#5a4a40');R(c,X+9,Y+12,2,3,'#5a4a40');R(c,X+3,Y+3,10,10,'#c8a890');R(c,X+4,Y+3,8,2,'#b89880');R(c,X+1,Y+6,2,6,'#c8a890');R(c,X+13,Y+6,2,6,'#c8a890');const op=Math.sin(t*6)>0;R(c,X+1,Y+10,2,op?2:1,'#6a1018');R(c,X+13,Y+10,2,op?2:1,'#6a1018');R(c,X+5,Y+7,6,1,'#8a6a5a');return}
 if(k==='spider'){R(c,X+4,Y+5,8,7,'#141214');R(c,X+5,Y+2,6,4,'#1e1a1e');R(c,X+6,Y+3,1,1,'#e02020');R(c,X+9,Y+3,1,1,'#e02020');R(c,X+7,Y+4,2,1,'#e02020');R(c,X+6,Y+8,4,2,'#801818');for(let i=0;i<4;i++){const l=fl&&i%2?1:0;R(c,X+1-l,Y+4+i*3,3,1,'#141214');R(c,X+12+l,Y+4+i*3,3,1,'#141214');R(c,X,Y+5+i*3,1,2,'#141214');R(c,X+15,Y+5+i*3,1,2,'#141214')}return}
}
const MON_DESC={deep:'魚の顔をしている',blob:'黒く形を持たない',fungus:'甲殻の羽をもつ',shadow:'顔のない影だ',invisible:'目に見えない',flesh:'眼のついた肉だ',goat:'黒い山羊の仔の姿をしている',wind:'宙に浮かぶ凍えた人の姿をしている',serpent:'蛇の顔をしている',thrall:'背に棘のある死人だ',fire:'生きた炎だ',worm:'地を這う巨大な虫だ',color:'灰色に崩れかけた人だ',pale:'血の気のない人の姿をしている',faceless:'顔がない',hound:'角から現れる獣だ',ghoul:'犬の顔をした屍喰いだ',sphere:'虹色の泡だ',yellow:'黄色い衣をまとっている',swapped:'人の姿のまま、中身が違う',insect:'虫にたかられている',mouth:'手のひらに口がある',spider:'蜘蛛の姿をしている'};
const MON_NAME={deep:'魚の顔をした何か',blob:'黒い粘液の塊',fungus:'甲殻の羽をもつもの',shadow:'顔のない黒い影',invisible:'見えない何か',flesh:'眼のついた肉の塊',mob:'松明を持った島民',goat:'黒い仔山羊',wind:'宙に浮かぶ凍えた人影',serpent:'蛇の顔をした人',thrall:'背に棘のある死人',fire:'生きた炎',worm:'地を這う巨大な虫',color:'灰色に崩れかけた人',pale:'血の気のない従者',faceless:'顔のない人',hound:'角から現れた猟犬',ghoul:'犬の顔をした屍喰い',sphere:'虹色の泡の群れ',yellow:'黄色い衣の者',swapped:'中身の違う人',insect:'虫にたかられた人',mouth:'手のひらに口のある男',spider:'人ほどもある蜘蛛'};

function drawObj(c,o,X,Y,t){
 const s=o.s;if(!s)return;
 switch(s){
 case 'futon':R(c,X+1,Y+2,14,13,'#e8e2d0');R(c,X+3,Y+3,10,3,'#cfc8b4');R(c,X+1,Y+7,14,8,'#7a3b3b');R(c,X+3,Y+9,10,1,'#8f4d4d');R(c,X+3,Y+12,10,1,'#8f4d4d');break;
 case 'desk':R(c,X,Y+5,16,9,'#5e4229');R(c,X,Y+5,16,2,'#80603f');R(c,X+3,Y+3,6,3,'#e4e0d2');R(c,X+10,Y+3,3,3,'#2f4466');break;
 case 'counter':R(c,X,Y+4,16,11,'#5a4330');R(c,X,Y+4,16,3,'#7d5f3f');R(c,X,Y+14,16,1,'#3a2a1c');break;
 case 'counterbook':R(c,X,Y+4,16,11,'#5a4330');R(c,X,Y+4,16,3,'#7d5f3f');R(c,X+4,Y+2,8,4,'#3a4a6a');R(c,X+5,Y+3,6,1,'#e4e0d2');break;
 case 'bookcase':case 'shelf':R(c,X+1,Y,14,15,'#4f3a28');for(let i=0;i<3;i++){R(c,X+2,Y+4+i*4,12,1,'#2f2218');for(let j=0;j<5;j++)R(c,X+2+j*2+(i%2),Y+1+i*4,1,3,['#8a3a2a','#3a5a7a','#c0a050','#4a6a3a','#6a4a6a'][(j+i)%5])}break;
 case 'bed':R(c,X+1,Y+1,14,14,'#d9dedc');R(c,X+3,Y+2,10,3,'#f0f2f0');R(c,X+1,Y+7,14,8,'#93aab6');R(c,X+6,Y+3,4,3,'#c8a888');break;
 case 'bench':R(c,X,Y+6,16,5,'#6b5038');R(c,X,Y+6,16,1,'#8a6a4a');R(c,X+2,Y+11,2,3,'#3a2a1a');R(c,X+12,Y+11,2,3,'#3a2a1a');break;
 case 'stairsD':for(let i=0;i<4;i++)R(c,X+1,Y+i*4,14,4,shade('#5a5f62',-i*.2));break;
 case 'stairsU':for(let i=0;i<4;i++)R(c,X+1,Y+i*4,14,4,shade('#3a3d40',i*.12));break;
 case 'medshelf':R(c,X+1,Y,14,15,'#7d8486');for(let i=0;i<3;i++){R(c,X+2,Y+4+i*4,12,1,'#4a5052');for(let j=0;j<4;j++)R(c,X+3+j*3,Y+1+i*4,2,3,j%2?'#e8e4d8':'#8a5a2a')}break;
 case 'labdesk':R(c,X,Y+6,16,8,'#6a7072');R(c,X,Y+6,16,1,'#8a9092');R(c,X+3,Y+2,2,5,'#b0d8c0');R(c,X+7,Y+3,3,4,'#c8d0e8');R(c,X+12,Y+1,2,6,'#e0c0a0');break;
 case 'chest':R(c,X+2,Y+5,12,9,'#5a3d22');R(c,X+2,Y+5,12,3,'#7a5532');R(c,X+7,Y+8,2,2,'#c9b37a');break;
 case 'drawer':R(c,X+1,Y+1,14,14,'#7f888a');R(c,X+2,Y+3,12,4,'#949c9e');R(c,X+2,Y+9,12,4,'#949c9e');R(c,X+7,Y+5,2,1,'#3a3d40');R(c,X+7,Y+11,2,1,'#3a3d40');break;
 case 'radio':R(c,X+2,Y+4,12,10,'#3b3f38');R(c,X+4,Y+6,5,3,'#a8c070');R(c,X+10,Y+6,2,2,'#c03030');R(c,X+12,Y,1,5,'#666');break;
 case 'board':R(c,X+1,Y+1,14,12,'#8a6a42');R(c,X+3,Y+3,5,6,'#e8e4d8');R(c,X+9,Y+4,4,5,'#e8d8b8');R(c,X+5,Y+4,1,1,'#c03030');break;
 case 'locker':R(c,X+2,Y,12,15,'#55605e');R(c,X+8,Y,1,15,'#3a4240');R(c,X+5,Y+6,1,2,'#9aa');R(c,X+10,Y+6,1,2,'#9aa');break;
 case 'shelfcan':case 'shelfpaint':{R(c,X+1,Y,14,15,'#5a4330');for(let i=0;i<3;i++){R(c,X+2,Y+4+i*4,12,1,'#3a2a1c');for(let j=0;j<4;j++)R(c,X+3+j*3,Y+1+i*4,2,3,s==='shelfcan'?'#b0b4b8':['#c03030','#3060c0','#e0c030','#e8e8e8'][j])}break}
 case 'bucket':R(c,X+3,Y+6,10,8,'#7a5a3a');R(c,X+3,Y+8,10,1,'#3a2a1a');R(c,X+3,Y+12,10,1,'#3a2a1a');R(c,X+4,Y+6,8,2,'#2a4a5a');break;
 case 'camera':R(c,X+7,Y+9,2,6,'#3a3a3a');R(c,X+4,Y+14,8,1,'#2a2a2a');R(c,X+3,Y+3,10,7,'#2a2a2a');R(c,X+1,Y+4,3,5,'#5a4a3a');R(c,X+9,Y+5,3,3,'#8a9aaa');break;
 case 'mirror':R(c,X+3,Y+1,10,13,'#4a3a2a');R(c,X+4,Y+2,8,11,'#9aaab8');R(c,X+5,Y+3,2,6,'#c8d8e8');break;
 case 'tree':R(c,X+6,Y+9,4,6,'#5a3a22');R(c,X+1,Y+1,14,10,'#3a6a3a');R(c,X+3,Y,10,3,'#4a7a4a');R(c,X+1,Y+8,14,1,'#d8d0c0');break;
 case 'barrel':R(c,X+3,Y+3,10,12,'#6a4a2a');R(c,X+3,Y+5,10,1,'#3a2a1a');R(c,X+3,Y+11,10,1,'#3a2a1a');R(c,X+4,Y+3,8,2,'#8a6a3a');break;
 case 'shrinealtar':R(c,X,Y+4,16,11,'#3a2a22');R(c,X+1,Y+4,14,2,'#a8342a');R(c,X+5,Y,6,5,'#4a5a50');R(c,X+6,Y+1,1,1,'#d0e070');if(!(S&&S.items.relic))R(c,X+7,Y+7,3,3,'#151515');break;
 case 'candle':R(c,X+7,Y+5,2,10,'#3a2a1a');R(c,X+5,Y+13,6,2,'#3a2a1a');R(c,X+7,Y+2,2,3,'#e8e0c8');R(c,X+7,Y+(Math.sin(t*12)>0?0:1),2,2,'#ffc050');break;
 case 'hatch':R(c,X+2,Y+2,12,12,'#4a3a2a');for(let i=4;i<14;i+=3)R(c,X+2,Y+i,12,1,'#3a2a1a');R(c,X+7,Y+7,2,2,'#8a8a8a');break;
 case 'crate':R(c,X+2,Y+13,13,2,'rgba(0,0,0,.3)');R(c,X+2,Y+4,12,10,'#7a5a36');R(c,X+2,Y+4,12,1,'#a07a4c');R(c,X+2,Y+8,12,1,'#5a4026');R(c,X+7,Y+4,1,10,'#5a4026');break;
 case 'gascan':R(c,X+2,Y+6,5,9,'#a8342a');R(c,X+9,Y+6,5,9,'#a8342a');R(c,X+3,Y+4,2,2,'#555');R(c,X+10,Y+4,2,2,'#555');R(c,X+2,Y+8,5,1,'#c84a3a');break;
 case 'manhole':R(c,X+2,Y+2,12,12,'#2e302e');R(c,X+3,Y+3,10,10,'#3e403d');R(c,X+5,Y+7,6,1,'#2e302e');R(c,X+7,Y+5,1,6,'#2e302e');break;
 case 'mil':case 'milred':R(c,X+1,Y+4,14,10,'#4d5839');R(c,X+1,Y+4,14,2,'#5e6a47');R(c,X+4,Y+8,8,2,s==='milred'?'#c03030':'#d8d0a0');break;
 case 'comms':R(c,X,Y+2,16,13,'#3a4038');R(c,X+2,Y+4,6,4,'#1a2a1a');R(c,X+3,Y+5,4,2,'#60c070');R(c,X+10,Y+4,2,2,Math.sin(t*4)>0?'#e04040':'#601818');R(c,X+13,Y+4,2,2,'#e0c040');R(c,X+2,Y+10,12,2,'#555');break;
 case 'lockdoor':if(o.open){R(c,X,Y,16,16,'#2a2e28');R(c,X,Y,2,16,'#4a5048');break}R(c,X,Y,16,16,'#4a5048');R(c,X+1,Y+1,14,14,'#5a6058');R(c,X+11,Y+6,3,4,'#222');R(c,X+12,Y+7,1,1,'#e04040');break;
 case 'altar':R(c,X+1,Y+5,14,10,'#4a4640');R(c,X,Y+4,16,2,'#5e5a52');R(c,X+5,Y+6,6,3,'#151311');if(S&&S.F.statueReturned)R(c,X+6,Y+1,4,6,'#4a5a50');break;
 case 'carving':R(c,X,Y,16,16,'#3e3832');R(c,X+3,Y+3,1,9,'#6aa090');R(c,X+3,Y+3,6,1,'#6aa090');R(c,X+8,Y+3,1,5,'#6aa090');R(c,X+5,Y+8,6,1,'#6aa090');R(c,X+11,Y+6,2,6,'#6aa090');break;
 case 'skull':R(c,X+4,Y+9,8,5,'#d8d2c0');R(c,X+5,Y+10,2,2,'#222');R(c,X+9,Y+10,2,2,'#222');R(c,X+10,Y+13,5,1,'#c8c2b0');break;
 case 'engine':R(c,X+4,Y+2,8,7,'#4a4f52');R(c,X+5,Y+3,6,2,'#6a7074');R(c,X+7,Y+9,2,6,'#3a3d40');R(c,X+5,Y+14,6,1,'#3a3d40');break;
 case 'doll':R(c,X+6,Y+8,5,6,'#a85050');R(c,X+5,Y+13,2,2,'#e0c8b0');R(c,X+10,Y+13,2,2,'#e0c8b0');break;
 case 'nook':R(c,X+2,Y+3,12,12,'#080605');R(c,X+4,Y+1,8,2,'#080605');break;
 case 'table':R(c,X+1,Y+6,14,7,'#5a3d28');R(c,X+1,Y+6,14,2,'#7a5538');R(c,X+5,Y+4,3,3,'#c8c0a8');break;
 case 'plant':R(c,X+5,Y+10,6,5,'#8a5a3a');R(c,X+3,Y+2,10,8,'#3a6a3a');R(c,X+5,Y+1,6,2,'#4a7a4a');break;
 case 'spiral':R(c,X+2,Y+2,12,12,'#3a3530');for(let i=0;i<4;i++)R(c,X+3+i*2,Y+3+i*3,6,2,'#6a5a4a');break;
 case 'stonebox':R(c,X+2,Y+5,12,9,'#151515');R(c,X+2,Y+5,12,2,'#2a2a2a');R(c,X+4,Y+9,8,1,'#2a4a4a');break;
 case 'netpile':R(c,X+1,Y+6,14,9,'#6a7a5a');for(let i=2;i<15;i+=3)R(c,X+i,Y+6,1,9,'#4a5a3a');for(let i=8;i<15;i+=3)R(c,X+1,Y+i,14,1,'#4a5a3a');R(c,X+5,Y+4,3,3,'#e0d0a0');break;
 case 'tower':R(c,X+6,Y-24,4,39,'#7a7d76');for(let i=-22;i<14;i+=6){R(c,X+3,Y+i,10,1,'#8f928a')}R(c,X+7,Y-26,2,2,Math.sin(t*3)>0?'#ff4040':'#601818');break;
 case 'gap':if(S&&S.F.gap){R(c,X+3,Y+8,10,8,'#1a1d1a');R(c,X+2,Y+7,12,1,'#8f928a')}break;
 case 'bunker':R(c,X,Y+4,16,12,'#4a5a3a');R(c,X+2,Y+2,12,4,'#3e4a32');R(c,X+4,Y+8,8,7,'#6a6a64');R(c,X+5,Y+9,6,6,'#151515');break;
 case 'torii':R(c,X+6,Y-2,4,18,'#a8342a');R(c,X+4,Y-1,40,3,'#a8342a');R(c,X+2,Y-5,44,3,'#2a1a14');R(c,X+2,Y-5,44,1,'#4a3328');break;
 case 'post':R(c,X+6,Y-2,4,18,'#a8342a');break;
 case 'helipad':R(c,X-8,Y-8,32,32,'#4a4d48');R(c,X-6,Y-6,28,28,'#5c5f5a');R(c,X+2,Y,2,16,'#e0d8a0');R(c,X+12,Y,2,16,'#e0d8a0');R(c,X+2,Y+7,12,2,'#e0d8a0');break;
 case 'hmark':R(c,X-4,Y-4,24,24,'#7a6f5a');R(c,X+2,Y,2,16,'#d8d0b0');R(c,X+12,Y,2,16,'#d8d0b0');R(c,X+2,Y+7,12,2,'#d8d0b0');break;
 case 'boat':R(c,X+2,Y+13,29,2,'rgba(0,0,0,.35)');R(c,X+1,Y+5,30,8,'#5a3d28');R(c,X,Y+5,32,2,'#7a5638');R(c,X+3,Y+7,26,3,'#2e2015');R(c,X+4,Y+12,24,1,'#3b2819');R(c,X+24,Y+2,5,6,S&&S.R.boat?'#6a8a6a':'#55585a');break;
 case 'mat':R(c,X+2,Y,12,16,'#120d0a');R(c,X+3,Y+12,10,4,'#3a2a20');break;
 case 'clock':{const sw=S&&S.F.clockOpen?Math.round(Math.sin(t*3)*2):0;R(c,X+3,Y-8,10,23,'#4a3020');R(c,X+3,Y-8,10,1,'#6a4a30');R(c,X+4,Y-7,8,8,'#e8e0c8');R(c,X+7,Y-6,1,4,'#222');R(c,X+7,Y-3,3,1,'#222');R(c,X+5,Y+2,6,10,'#2a1a10');R(c,X+7+sw,Y+3,2,7,'#c9b37a');break}
 case 'pcandle':{const lit=S&&(S.F.candlesDone||(S.F.cseq||[]).includes(o.sym));R(c,X+6,Y+5,4,10,'#3a2a1a');R(c,X+4,Y+13,8,2,'#3a2a1a');R(c,X+6,Y+2,4,4,'#e8e0c8');if(lit){R(c,X+6,Y-2+(Math.sin(t*12+o.x)>0?0:1),4,4,'#ffc050');R(c,X+7,Y-1,2,2,'#fff0b0')}break}
 case 'stonedoor':if(o.open){R(c,X+1,Y+12,14,3,'#4a4640');break}R(c,X,Y,16,16,'#58534b');R(c,X+1,Y+1,14,14,'#6a655c');for(let i=0;i<4;i++)R(c,X+2+i*3,Y+6,2,3,'#2a2622');break;
 case 'safe':R(c,X+2,Y+3,12,12,'#3a3d40');R(c,X+3,Y+4,10,10,'#4a4e52');R(c,X+7,Y+7,3,3,'#c9b37a');R(c,X+11,Y+6,1,4,'#222');if(S&&S.F.safeOpen)R(c,X+3,Y+4,4,10,'#151515');break;
 case 'organ':R(c,X+1,Y+2,14,13,'#5a3a22');R(c,X+1,Y+2,14,3,'#7a5232');R(c,X+2,Y+7,12,3,'#e8e4d8');for(let i=3;i<14;i+=2)R(c,X+i,Y+7,1,2,'#222');R(c,X+3,Y+12,3,3,'#3a2414');R(c,X+10,Y+12,3,3,'#3a2414');break;
 case 'car':{const cl=o.col||'#7a2a2a',ok=S&&S.R.veh;R(c,X+1,Y+13,30,3,'rgba(0,0,0,.35)');R(c,X+1,Y+6,30,8,cl);R(c,X+6,Y+1,18,6,shade(cl,-.15));R(c,X+8,Y+2,6,4,'#8ab0c0');R(c,X+16,Y+2,6,4,'#8ab0c0');R(c,X+3,Y+12,6,4,'#1a1a1a');R(c,X+22,Y+12,6,4,'#1a1a1a');R(c,X+28,Y+8,2,2,ok?'#f0e8a0':'#555');break}
 case 'truck':R(c,X+1,Y+13,30,3,'rgba(0,0,0,.35)');R(c,X+1,Y+2,20,12,'#8a8e86');R(c,X+21,Y+5,10,9,o.col||'#3a5a7a');R(c,X+23,Y+6,6,4,'#8ab0c0');R(c,X+3,Y+12,6,4,'#1a1a1a');R(c,X+22,Y+12,6,4,'#1a1a1a');break;
 case 'door':case 'gate':{const op=o.open||(S&&o.flag&&S.F[o.flag]);if(s==='gate'){if(op){R(c,X,Y+12,2,4,'#555');R(c,X+14,Y+12,2,4,'#555');break}R(c,X,Y+2,16,14,'#5a5e5c');for(let i=1;i<16;i+=3)R(c,X+i,Y+2,1,14,'#7a7e7c');R(c,X+7,Y+8,2,2,'#c9b37a');break}
  if(op){R(c,X,Y,16,16,'#151210');R(c,X,Y,2,16,shade(o.col||'#5a4a38',-.2));break}R(c,X,Y,16,16,o.col||'#5a4a38');R(c,X+1,Y+1,14,14,shade(o.col||'#5a4a38',.1));R(c,X+11,Y+7,2,3,'#c9b37a');if(o.pad){R(c,X+3,Y+5,4,6,'#222');R(c,X+4,Y+6,2,1,'#60c070')}break}
 case 'grave':R(c,X+4,Y+3,8,11,'#8a8a84');R(c,X+5,Y+2,6,2,'#9a9a94');R(c,X+5,Y+5,6,1,'#6a6a64');R(c,X+5,Y+8,6,1,'#6a6a64');R(c,X+2,Y+13,12,2,'#6a6a64');break;
 case 'well':R(c,X+1,Y+6,14,9,'#6a6a64');R(c,X+3,Y+7,10,6,'#0a0a0a');R(c,X+1,Y+6,14,2,'#8a8a84');R(c,X+2,Y,2,8,'#4a3424');R(c,X+12,Y,2,8,'#4a3424');R(c,X+1,Y,14,2,'#3a2a1a');break;
 case 'jizo':R(c,X+4,Y+4,8,10,'#8a8a84');R(c,X+5,Y+1,6,5,'#9a9a94');R(c,X+4,Y+7,8,3,'#b83030');R(c,X+3,Y+13,10,2,'#6a6a64');break;
 case 'statue':R(c,X+3,Y+11,10,4,'#5a5a54');R(c,X+5,Y+1,6,11,o.col||'#4a5a50');R(c,X+6,Y+2,4,3,shade(o.col||'#4a5a50',.2));break;
 case 'lamp':R(c,X+7,Y+2,2,13,'#3a3a3a');R(c,X+5,Y,6,3,'#2a2a2a');R(c,X+6,Y+2,4,2,S&&S.min>=1080?'#f0e0a0':'#8a8a70');break;
 case 'vending':R(c,X+2,Y,12,15,o.col||'#c83030');R(c,X+3,Y+2,10,6,'#d8e0e8');for(let i=0;i<4;i++)R(c,X+4+i*2,Y+3,1,4,['#3060c0','#e0c030','#30a050','#c03030'][i]);R(c,X+10,Y+10,3,3,'#222');break;
 case 'sign':R(c,X+7,Y+8,2,8,'#4a3424');R(c,X+1,Y+2,14,7,'#d8d0b8');R(c,X+3,Y+4,10,1,'#3a3a3a');R(c,X+3,Y+6,7,1,'#3a3a3a');break;
 case 'monument':R(c,X+3,Y+1,10,13,'#6a6c68');R(c,X+4,Y+2,8,11,'#7a7c78');R(c,X+5,Y+4,6,1,'#4a4c48');R(c,X+5,Y+7,6,1,'#4a4c48');R(c,X+5,Y+10,4,1,'#4a4c48');R(c,X+1,Y+13,14,2,'#5a5c58');break;
 case 'pc':R(c,X,Y+5,16,9,'#5e4229');R(c,X+3,Y,10,7,'#2a2e30');R(c,X+4,Y+1,8,5,S&&Math.sin(t*2)>0?'#3a6a8a':'#2a5a7a');R(c,X+4,Y+8,8,2,'#cfd2d0');break;
 case 'piano':R(c,X,Y+2,16,13,'#141414');R(c,X+1,Y+3,14,4,'#222');R(c,X+1,Y+8,14,3,'#e8e4d8');for(let i=2;i<15;i+=2)R(c,X+i,Y+8,1,2,'#111');break;
 case 'bell':R(c,X+2,Y,12,2,'#4a3424');R(c,X+2,Y,2,16,'#4a3424');R(c,X+12,Y,2,16,'#4a3424');R(c,X+5,Y+3,6,8,'#6a5a3a');R(c,X+4,Y+10,8,2,'#7a6a4a');break;
 case 'tank':R(c,X+1,Y+2,14,13,'#8a9094');R(c,X+1,Y+2,14,3,'#a0a6aa');R(c,X+3,Y+8,10,1,'#6a7074');R(c,X+6,Y+11,4,4,'#4a5054');break;
 case 'gen':R(c,X+1,Y+5,14,10,'#c8a030');R(c,X+1,Y+5,14,2,'#e0b840');R(c,X+3,Y+8,4,4,'#2a2a2a');R(c,X+10,Y+9,3,2,S&&o.flag&&S.F[o.flag]?'#60e060':'#802020');break;
 case 'drill':R(c,X+5,Y-14,6,29,'#c8a030');for(let i=-12;i<14;i+=5)R(c,X+3,Y+i,10,1,'#8a6a20');R(c,X+2,Y+12,12,4,'#5a5a5a');break;
 case 'console':R(c,X,Y+3,16,12,'#3a4048');R(c,X+1,Y+4,14,4,'#1a2a2a');for(let i=0;i<5;i++)R(c,X+2+i*3,Y+10,2,2,['#e04040','#40c040','#e0c040','#4080e0','#e04040'][i]);R(c,X+2,Y+5,10,2,'#60c070');break;
 case 'books':R(c,X+1,Y+8,14,7,'#6a4a2a');for(let i=0;i<4;i++)R(c,X+2+i*3,Y+2+i%2*2,3,7,['#8a3a2a','#3a5a7a','#c0a050','#4a6a3a'][i]);break;
 case 'shrinebox':R(c,X+3,Y+6,10,9,'#5a3a22');R(c,X+2,Y+4,12,3,'#2a1a14');R(c,X+6,Y+9,4,4,'#151010');R(c,X+5,Y+14,6,1,'#7a7a72');break;
 case 'stones':for(const[a,b2]of[[1,4],[6,1],[11,4],[3,10],[9,10]])R(c,X+a,Y+b2,4,5,'#6a6c68');break;
 case 'elevator':R(c,X+1,Y,14,16,'#8a8e90');R(c,X+2,Y+1,5,15,'#6a7074');R(c,X+9,Y+1,5,15,'#6a7074');R(c,X+7,Y+1,2,15,'#4a5054');R(c,X+14,Y+6,1,3,'#e0c040');break;
 case 'phone':R(c,X+3,Y+1,10,14,'#3a7a4a');R(c,X+4,Y+3,8,6,'#a0c8a8');R(c,X+5,Y+10,6,3,'#222');break;
 case 'bin':R(c,X+3,Y+5,10,10,'#3a5a7a');R(c,X+2,Y+4,12,2,'#2a4a6a');break;
 case 'sofa':R(c,X,Y+4,16,10,'#5a4a6a');R(c,X,Y+4,16,3,'#6a5a7a');R(c,X,Y+7,2,7,'#4a3a5a');R(c,X+14,Y+7,2,7,'#4a3a5a');break;
 case 'tv':R(c,X+2,Y+3,12,9,'#1a1a1a');R(c,X+3,Y+4,10,7,S&&Math.sin(t*9)>0?'#5a6a7a':'#4a5a6a');R(c,X+6,Y+12,4,3,'#333');break;
 case 'mask':R(c,X+4,Y+3,8,10,'#e8e0c8');R(c,X+5,Y+6,2,2,'#111');R(c,X+9,Y+6,2,2,'#111');R(c,X+7,Y+10,2,1,'#111');break;
 case 'telescope':R(c,X+7,Y+8,2,7,'#3a3a3a');R(c,X+4,Y+14,8,1,'#3a3a3a');R(c,X+2,Y+2,12,4,'#c8ccd0');R(c,X+12,Y+1,3,6,'#a0a4a8');break;
 case 'lift':R(c,X+1,Y,14,16,'#3a3632');R(c,X+2,Y+2,12,13,'#151310');for(let i=3;i<14;i+=3)R(c,X+2,Y+i,12,1,'#4a4640');R(c,X+7,Y-6,2,7,'#6a6660');break;
 case 'snowman':R(c,X+3,Y+7,10,8,'#e8ecf0');R(c,X+5,Y+2,6,6,'#f0f4f8');R(c,X+6,Y+4,1,1,'#222');R(c,X+9,Y+4,1,1,'#222');break;
 case 'pump':R(c,X+2,Y+5,12,10,'#b83030');R(c,X+2,Y+5,12,2,'#d84a40');R(c,X+5,Y+9,6,4,'#2a2a2a');R(c,X+12,Y+2,2,5,'#6a6a6a');break;
 case 'site':{const pl=S&&S.placed[o.site];const n=pl?Object.values(pl).reduce((a,b)=>a+b,0):0;if(n){R(c,X+3,Y+6,10,8,'#5a4a30');R(c,X+3,Y+6,10,2,'#7a6a40');R(c,X+6,Y+9,4,2,'#c03030')}else{R(c,X+5,Y+7,6,1,'rgba(220,200,150,.35)');R(c,X+7,Y+5,1,5,'rgba(220,200,150,.35)')}break}
 }
}
function drawBig(c,cx,cy,t){
 if(!SC.legacy)return drawBigG(c,cx,cy,t);
 const b=S.boss,bob=Math.round(Math.sin(t*1.2)*2);
 const at=(tx,ty)=>[tx*TS-cx,ty*TS-cy];
 const giant=(tx,ty,body,eye,w,h)=>{const[X,Y]=at(tx,ty),dk2=shade(body,-.35),md=shade(body,-.15),sh=Math.round(h*.45);
  R(c,X-w/2-14,Y-sh+bob,w+28,sh,body);R(c,X-w/2-24,Y-sh+8+bob,12,sh-8,md);R(c,X+w/2+12,Y-sh+8+bob,12,sh-8,md);
  R(c,X-w/2,Y-h+bob,w,h-sh+4,body);R(c,X-w/2+6,Y-h-8+bob,w-12,10,body);R(c,X-w/2+14,Y-h-14+bob,w-28,8,body);
  for(let i=0;i<5;i++)R(c,X-14+i*7,Y-h-24+bob+(i%2)*5,3,12,dk2);
  R(c,X-18,Y-h+12+bob,10,6,eye);R(c,X+8,Y-h+12+bob,10,6,eye);R(c,X-15,Y-h+14+bob,3,2,'#000');R(c,X+11,Y-h+14+bob,3,2,'#000');
  for(let i=0;i<6;i++)R(c,X-16+i*6,Y-sh+bob,3,10+((i*5)%7)+Math.round(Math.sin(t*2+i)*2),md);
  R(c,X-w/2-28,Y-3,w+56,3,'rgba(200,230,240,.35)')};
 const swarm=(tx,ty,k,n,r)=>{const[X,Y]=at(tx,ty);for(let i=0;i<n;i++){const a=t*.8+i*Math.PI*2/n;drawMon(c,k,X+Math.cos(a)*r*(1+.2*Math.sin(i)),Y+Math.sin(a)*r*.5-30,0,Math.floor(t*6+i)%2,t,true)}};
 if(b==='dagon')giant(36,53,'#1f3a30','#d6e86a',80,70);
 else if(b==='hydra'){giant(46,53,'#2a2a3e','#e0a0d0',70,64);const[X,Y]=at(46,53);for(let i=0;i<6;i++)R(c,X-40+i*14,Y-90+bob+Math.round(Math.sin(t*2+i)*4),4,30,'#2a2a3e')}
 else if(b==='starspawn'){giant(40,3,'#253228','#f0f070',96,90);const[X,Y]=at(40,3);for(let i=0;i<5;i++)R(c,X-20+i*10,Y-20+bob,4,26+((i*7)%9),'#253228');R(c,X-70,Y-110+bob,22,40,'#1a241d');R(c,X+48,Y-110+bob,22,40,'#1a241d')}
 else if(b==='shoggoth'){const[X,Y]=at(30,41);R(c,X-46,Y-38,92,40,'#0b0b10');R(c,X-34,Y-58,68,22,'#0b0b10');R(c,X-18,Y-70,36,14,'#0b0b10');for(let i=0;i<9;i++){const ex=X-40+((i*17+Math.floor(t*4))%80),ey=Y-60+((i*11+Math.floor(t*3))%50);R(c,ex,ey,4,4,'#9af0b0');R(c,ex+1,ey+1,2,2,'#000')}}
 else if(b==='migo')swarm(35,9,'fungus',7,70);
 else if(b==='shantak')swarm(22,9,'shadow',6,80);
 else if(b==='nightgaunt')swarm(51,35,'shadow',9,90);
 else if(b==='starvampire'){const[X,Y]=at(27,22);c.globalAlpha=.4+.2*Math.sin(t*5);R(c,X-30,Y-40+bob,60,40,'#c02838');R(c,X-46,Y-30+bob,14,6,'#c02838');R(c,X+32,Y-26+bob,14,6,'#c02838');c.globalAlpha=1}
 else if(b==='mnagalah'){const[X,Y]=at(27,23);R(c,X-60,Y-60,120,64,'#6a1e1e');R(c,X-44,Y-80,88,24,'#7a2424');for(let i=0;i<12;i++){const ex=X-52+(i*37)%104,ey=Y-74+(i*23)%60;R(c,ex,ey,5,5,'#f0e0c0');R(c,ex+2,ey+2,2,2,Math.sin(t*3+i)>0?'#300':'#f0e0c0')}}
 else if(b==='deepones'){for(let i=0;i<14;i++){const tx=31+(i*5)%10,ty=39+(i*3)%5;if(tx===P.x&&ty===P.y)continue;const[X,Y]=at(tx,ty);drawMon(c,'deep',X+((i*7)%8)-4,Y-3,0,Math.floor(t*3+i)%2,t,true)}}
}
function drawBigG(c,cx,cy,t){
 const Bd=BB(),bg=Bd.big;if(!bg)return;const so=MAPS.world.objs.find(o=>o.t==='site'&&o.site===kf(Bd).site);const[tx,ty]=bg.at||(so?[so.x,so.y-2]:(SC.bigAt||[36,8]));
 const X=tx*TS-cx,Y=ty*TS-cy,bob=Math.round(Math.sin(t*1.2)*2);if(X<-200||X>520||Y<-200||Y>420)return;
 if(bg.type==='swarm'){for(let i=0;i<(bg.n||8);i++){const a=t*.8+i*Math.PI*2/(bg.n||8),r=bg.r||70;drawMon(c,bg.k||Bd.m,X+Math.cos(a)*r*(1+.2*Math.sin(i)),Y+Math.sin(a)*r*.5-30,0,Math.floor(t*6+i)%2,t,true)}return}
 if(bg.type==='glow'){c.globalAlpha=.35+.2*Math.sin(t*3);const gr=c.createRadialGradient(X,Y-30,4,X,Y-30,90);gr.addColorStop(0,bg.col);gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(X-100,Y-130,200,200);c.globalAlpha=1;return}
 const body=bg.col,eye=bg.eye||'#e0d070',w=bg.w||80,h=bg.h||70,dk2=shade(body,-.35),md=shade(body,-.15),sh=Math.round(h*.45);
 R(c,X-w/2-14,Y-sh+bob,w+28,sh,body);R(c,X-w/2-24,Y-sh+8+bob,12,sh-8,md);R(c,X+w/2+12,Y-sh+8+bob,12,sh-8,md);
 R(c,X-w/2,Y-h+bob,w,h-sh+4,body);R(c,X-w/2+6,Y-h-8+bob,w-12,10,body);R(c,X-w/2+14,Y-h-14+bob,w-28,8,body);
 if(bg.horn)for(let i=0;i<2;i++)R(c,X+(i?w/2-18:-w/2+10),Y-h-30+bob,8,22,dk2);else for(let i=0;i<5;i++)R(c,X-14+i*7,Y-h-24+bob+(i%2)*5,3,12,dk2);
 const ne=bg.eyes||2;for(let i=0;i<ne;i++){const ex=X-w/2+12+(w-30)*(ne===1?.5:i/(ne-1));R(c,ex,Y-h+12+bob,10,6,eye);R(c,ex+3,Y-h+14+bob,3,2,'#000')}
 for(let i=0;i<6;i++)R(c,X-16+i*6,Y-sh+bob,3,10+((i*5)%7)+Math.round(Math.sin(t*2+i)*2),md);
 if(bg.trunk)R(c,X-4,Y-h+20+bob,8,40+Math.round(Math.sin(t*2)*4),md);
}
function drawHeli(c,cx,cy,t){const sp=(SC&&SC.rescue&&SC.rescue.spot)||[50,34],X=sp[0]*TS-cx,Y=sp[1]*TS-cy;R(c,X,Y+20,46,4,'rgba(0,0,0,.35)');R(c,X+4,Y+6,28,14,'#3e4a3a');R(c,X+8,Y+8,10,6,'#9ac0d0');R(c,X+30,Y+10,16,4,'#3e4a3a');R(c,X+44,Y+6,2,10,'#3e4a3a');R(c,X+6,Y+21,26,2,'#222');const a=t*20;R(c,X+18-Math.abs(Math.cos(a))*22,Y+3,Math.abs(Math.cos(a))*44+1,2,'#222');R(c,X+17,Y+2,2,4,'#222')}

/* ================= state ================= */
const MKEY='k7v2-meta',SKEY='k7v2-save';
let meta={hist:[],end:{},docs:{}};
try{const o=JSON.parse(localStorage.getItem(MKEY)||'null');if(o&&typeof o==='object'){meta.hist=Array.isArray(o.hist)?o.hist:[];meta.end=o.end&&typeof o.end==='object'?o.end:{};meta.docs=o.docs&&typeof o.docs==='object'?o.docs:{};meta.zukan=o.zukan&&typeof o.zukan==='object'?o.zukan:{};meta.last=typeof o.last==='string'?o.last:'naru'}}catch(e){}
{const fx=o=>{for(const k of Object.keys(o))if(!k.includes(':')){o['naru:'+k]=o[k];delete o[k]}};fx(meta.end);fx(meta.docs);meta.zukan=meta.zukan||{}}
const saveMeta=()=>{try{localStorage.setItem(MKEY,JSON.stringify({hist:meta.hist.slice(-40),end:meta.end,docs:meta.docs,zukan:meta.zukan,last:meta.last}))}catch(e){}};
const loadSave=()=>{try{const s=JSON.parse(localStorage.getItem(SKEY)||'null');if(!s||(s.v!==2&&s.v!==3))return null;s.sc=s.sc||'naru';const sc=K.SCN[s.sc];return sc&&TIERB[sc.tier][s.boss]?s:null}catch(e){return null}};
const writeSave=()=>{try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}};
const clearSave=()=>{try{localStorage.removeItem(SKEY)}catch(e){}};

let S=null,ov=null,menuOpen=false,busy=false,held=[],shake=0,wanderT=1,lastMin=-1,menuTab='items';
const P={x:36,y:24,px:0,py:0,dir:0,mv:false,prog:0,anim:0,ox:0,oy:0};
const NPC={};
let CH=[],PAT=[];
const place=(c,x,y)=>{c.x=x;c.y=y;c.ox=x;c.oy=y;c.px=x*TS;c.py=y*TS;c.mv=false};
function resetNPCs(){for(const d of SC.npcs){const n=NPC[d.id];if(!n)continue;const at=d.at&&S?d.at(S):null;n.map=at?at[0]:d.map;place(n,at?at[1]:d.x,at?at[2]:d.y);n.dir=at&&at[3]!=null?at[3]:(d.dir||0)}
 if(SC.legacy){if(S&&S.F.oldAt==='clinic'){NPC.oldman.map='clinic';place(NPC.oldman,11,9)}if(S&&S.job==='sol'){place(NPC.soldier,53,19);NPC.soldier.dir=1}}}
function resetPatrols(){PAT=[];for(const id in MAPS)for(const r of(MAPS[id].patrols||[]))PAT.push({kind:'patrol',map:id,x:r[0][0],y:r[0][1],px:r[0][0]*TS,py:r[0][1]*TS,dir:2,route:r,ri:1,mv:false,prog:0,anim:0})}
function applyState(){
 if(SC.legacy){const w=MAPS.world,g2=w.objs.find(o=>o.t==='gap');w.b[g2.y*w.w+g2.x]=S.F.gap?0:1;const bm=MAPS.barrack,ld=bm.objs.find(o=>o.t==='lockdoor');ld.open=!!S.F.lockOpen;bm.b[ld.y*bm.w+ld.x]=S.F.lockOpen?0:1;const cvm=MAPS.cave,sd=cvm.objs.find(o=>o.t==='stonedoor');sd.open=!!S.F.stoneOpen;cvm.b[sd.y*cvm.w+sd.x]=S.F.stoneOpen?0:1}
 for(const id in MAPS){const m=MAPS[id];for(const o of m.objs)if((o.t==='door'||o.t==='gate')&&o.flag){const op=!!S.F[o.flag];o.open=op;m.b[o.y*m.w+o.x]=op?0:1}}
 resetNPCs();resetPatrols();CH=[]}
function present(n){if(!S)return n.map==='world';if(!n.map)return false;if(SC.legacy){if(n.id==='shop')return S.min<1200;if(n.id==='elder')return!(S.min>=720&&S.min<840);return true}return n.d.present?!!n.d.present(S):true}
const skill=k=>S.sk[k]??K.BASE[k]??1;
const perk=p=>!!S&&!!JOB[S.job]&&JOB[S.job].perks.includes(p);
const coldTh=()=>perk('charm')?60:40;
const best=list=>list.reduce((a,b)=>skill(b)>skill(a)?b:a);
const give=(k,n)=>{S.items[k]=(S.items[k]||0)+(n||1);if(AU.ready)SE.pick()};
const take=(k,n)=>{S.items[k]=Math.max(0,(S.items[k]||0)-(n||1));if(!S.items[k])delete S.items[k]};
const tier=()=>S.day<=2?0:S.day<=4?1:S.day<=6?2:3;
const clock=()=>{const m=Math.floor(S.min);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const hLabel=h=>h>=90?'殺意':h>=70?'敵意':h>=40?'冷たい':h>=20?'よそよそしい':'ふつう';

const KJD='〇一二三四五六七八九';
function kj(n){let t='';const h=Math.floor(n/100),te=Math.floor(n%100/10),o=n%10;if(h)t+=(h>1?KJD[h]:'')+'百';if(te)t+=(te>1?KJD[te]:'')+'十';if(o)t+=KJD[o];return t||'〇'}
const shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
function genPz(){const pm=4+rnd(3),pd=1+rnd(28),ch=1+rnd(11),cm=5*(1+rnd(11)),lost=100+rnd(81),nk=['ド','レ','ミ','ファ','ソ','ラ','シ'];let mel;do{mel=Array.from({length:5},()=>nk[rnd(7)])}while(new Set(mel).size<3);
 return{key:String(pm).padStart(2,'0')+String(pd).padStart(2,'0'),plan:`${kj(pm)}月${kj(pd)}日`,clock:`${ch}:${String(cm).padStart(2,'0')}`,clockK:`午前${kj(ch)}時${kj(cm)}分`,lost:String(lost),lostK:kj(lost),cand:[...shuf(['海','山','日','月']),'中'],stone:shuf(['魚','月','眼','波','星','手']).slice(0,4),mel}}
const HIRA={海:'うみ',山:'やま',日:'おひさま',月:'おつきさま',中:'まんなか'};
function docText(id,live){const d=DOCS[id];if(!d)return'';if(d.f)return d.f(live&&S?S:null,meta,G);if(!SC.legacy){const V=live&&S&&S.pz&&SC.vars?SC.vars(S,G):null;return d.x.replace(/\{(\w+)\}/g,(m,k)=>V&&V[k]!=null?V[k]:'■■')}const V=live&&S&&S.pz?{JOB:JOB[S.job].name,PLAN:S.pz.plan,CLOCK:S.pz.clockK,LOST:S.pz.lostK,STONE:[...S.pz.stone].reverse().join('　'),MELODY:S.pz.mel.join('　'),CANDLE:S.pz.cand.slice(0,4).map(c=>HIRA[c]).join('、')+'、さいごに まんなか'}:null;return d.x.replace(/\{(\w+)\}/g,(m,k)=>V?V[k]:'■■')}
function rollStats(){const r3=()=>dice(3,6)*5,r2=()=>(dice(2,6)+6)*5;return{STR:r3(),CON:r3(),SIZ:r2(),DEX:r3(),APP:r3(),INT:r2(),POW:r3(),EDU:r2()}}
function newGame(job,st){
 const keys=Object.keys(BOSSES).filter(k=>!SC.bossPool||SC.bossPool.includes(k)),boss=keys[rnd(keys.length)];
 const decoys=Object.keys(BOSSES).filter(k=>k!==boss).sort(()=>Math.random()-.5).slice(0,4);
 const sk=Object.assign({},K.BASE,{回避:Math.floor(st.DEX/2)},job.skills);
 const hides=Object.keys(HIDES),st0=SC.start;
 S={v:3,sc:SC.id,loop:meta.hist.length+1,job:job.id,st,hpMax:Math.max(4,Math.floor((st.CON+st.SIZ)/10)),hp:0,san:st.POW,sanMax:st.POW,sk,boss,decoys,day:1,min:360,map:st0.map,x:st0.x,y:st0.y,dir:st0.dir,items:{},placed:{},F:{},notes:[],docs:[],talked:{},H:0,watch:0,hideSpot:hides[rnd(hides.length)],known:false,R:{},stock:Object.assign({},SC.stock||{}),rum:{},duty:{},use:{},follow:null};
 S.hp=S.hpMax;S.pz=SC.pz?SC.pz(rnd,shuf,kj):genPz();meta.last=SC.id;saveMeta();
 if(SC.init)SC.init(G);
 if(perk('merc'))give('pistol');if(perk('farm'))give('rifle');if(perk('rich'))give('cash',3);if(perk('yakuza'))S.F.wareOK=1;if(perk('medic'))S.F.medOK=1;
}
function rumWho(slot){if(SC.legacy)return S.rum[slot]?null:slot;const fit=SC.npcs.filter(d=>(d.slots||[]).includes(slot)&&!S.rum[d.id]);if(fit.length)return fit[0].id;const any=SC.npcs.filter(d=>d.rumor!==false&&!S.rum[d.id]&&!(d.slots||[]).includes('none'));return any.length?any[(S.day+slot.length)%any.length].id:null}
function omens(Bd){return SC.legacy?Bd.om:(Bd.og||Bd.om)}
function assignRumors(){
 const Bd=BB(),d=S.day;S.rum={};
 const tc=[1,2,3,4,5,6,6][d-1];
 for(let i=tc-1;i>=0;i--){const o=omens(Bd)[i],w=rumWho(o[0]);if(w)S.rum[w]={k:'om'+i,t:o[1],n:o[2]}}
 const fc=[2,2,2,1,1,0,0][d-1];let n=0;
 for(let j=0;j<8&&n<fc;j++){const dk=S.decoys[(d*2+j)%S.decoys.length],idx=(Math.floor((d-1)/2)+j)%3,o=omens(BOSSES[dk])[idx],w=rumWho(o[0]);if(!w)continue;S.rum[w]={k:'fk_'+dk+idx,t:o[1],n:o[2],fake:dk};n++}
}

/* ================= ui ================= */
const hudEl=$('#hud'),hT=$('#hT'),hP=$('#hP'),hS=$('#hS'),toastEl=$('#toast'),fadeEl=$('#fade');
const box=$('#msg'),mname=$('#mname'),mtext=$('#mtext'),mch=$('#mch');
const titleEl=$('#title'),menuEl=$('#menu'),endEl=$('#end');
function areaName(x,y){if(SC.area)return SC.area(x,y);const a=(MAPS.world.areas||[]).find(r=>x>=r[0]&&y>=r[1]&&x<=r[2]&&y<=r[3]);return a?a[4]:(SC.place2||SC.name)}
const place2name=()=>S.map==='world'?areaName(P.x,P.y):MAPS[S.map].name;
function hud(){if(!S||ov){hudEl.hidden=true;return}hudEl.hidden=false;hT.textContent=`第${S.loop}周　${S.day}日目　${clock()}`;hP.textContent=place2name();hS.textContent=`HP ${S.hp}/${S.hpMax}　SAN ${S.san}/${S.sanMax}`;hS.classList.toggle('low',S.san<S.sanMax*.4||S.hp<=2)}
let toastT=0;function toast(t){toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),1600)}
function note(k,t){if(S.notes.some(n=>n.k===k))return;S.notes.push({k,t,d:S.day});toast('手帳に書き留めた')}
let msgState=null,msgTimer=0,sel=0;
function say(name,text){return new Promise(res=>{box.hidden=false;mch.hidden=true;mch.innerHTML='';mname.textContent=name||'';mname.hidden=!name;clearInterval(msgTimer);let i=RM?text.length:0;mtext.textContent=text.slice(0,i);
 if(i<text.length)msgTimer=setInterval(()=>{i+=1;mtext.textContent=text.slice(0,i);if(i>=text.length)clearInterval(msgTimer)},24);
 msgState={kind:'say',done:()=>i>=text.length,finish:()=>{i=text.length;mtext.textContent=text;clearInterval(msgTimer)},res}})}
function choose(opts){return new Promise(res=>{box.hidden=false;mch.hidden=false;mch.innerHTML=opts.map((o,i)=>`<button type="button" class="ch" data-i="${i}">${esc(o)}</button>`).join('');sel=0;mark();msgState={kind:'choice',n:opts.length,res}})}
const mark=()=>mch.querySelectorAll('.ch').forEach((el,i)=>el.classList.toggle('on',i===sel));
function pick(i){if(!msgState||msgState.kind!=='choice')return;const r=msgState.res;msgState=null;mch.hidden=true;r(i)}
mch.addEventListener('click',e=>{const bt=e.target.closest('.ch');if(bt){e.stopPropagation();pick(+bt.dataset.i)}});
box.addEventListener('click',()=>{if(msgState&&msgState.kind==='say')pressA()});
function endTalk(){box.hidden=true;msgState=null;clearInterval(msgTimer)}
async function run(fn){if(busy)return;busy=true;held=[];try{await fn()}catch(e){if(e!=='OVER')console.error(e)}finally{endTalk();busy=false;if(S&&!ov)hud()}}
async function menuChoice(opts){if(!opts.length)return;opts.push(['やめておく',async()=>{}]);const c=await choose(opts.map(o=>o[0]));await opts[c][1]()}
async function check(sk,bonus){const md=(JOB[S.job].mod||{})[sk]||0,v=Math.max(1,Math.min(99,skill(sk)+md+(bonus||0))),r=1+rnd(100);let lv;
 if(r===1)lv='クリティカル';else if(r===100||(r>=96&&v<50))lv='ファンブル';else if(r<=Math.floor(v/5))lv='イクストリーム成功';else if(r<=Math.floor(v/2))lv='ハード成功';else if(r<=v)lv='成功';else lv='失敗';
 await say('',`〔${sk} ${v}${md?`（職業${md>0?'＋':'−'}${Math.abs(md)}）`:''}〕 ダイス ${r} …… ${lv}`);return{ok:/成功|クリティカル/.test(lv),lv,hard:/ハード|イクストリーム|クリティカル/.test(lv)}}
async function spend(m){S.min=Math.min(1320,S.min+m);hud()}
async function sanLoss(n,why){S.san=Math.max(0,S.san-n);SE.san();hud();if(!RM)shake=.35;await say('',`SAN −${n}（${why}）`);if(S.san<=0)await ending('insane')}
function gainSan(n){S.san=Math.min(S.sanMax,S.san+n);hud()}
function hostile(n,why,theft){if(n>0&&perk('charm'))n=Math.ceil(n/2);if(n>0&&theft&&perk('thief'))n=Math.ceil(n/2);S.H=Math.max(0,Math.min(100,S.H+n));if(n>0&&why)toast(why)}
/* ---- sound ---- */
let AC=null;
function audio(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function tone(f,d,type,vol){if(typeof AU!=='undefined'&&!AU.on)return;const a=audio();if(!a)return;try{const o=a.createOscillator(),gn=a.createGain();o.type=type||'sine';o.frequency.value=f;gn.gain.setValueAtTime(vol||.2,a.currentTime);gn.gain.exponentialRampToValueAtTime(.001,a.currentTime+(d||.3));o.connect(gn);gn.connect(AU.M||a.destination);o.start();o.stop(a.currentTime+(d||.3)+.02)}catch(e){}}
function thump(){if(!AU.on)return;const a=audio();if(!a)return;try{const o=a.createOscillator(),gn=a.createGain();o.type='triangle';o.frequency.setValueAtTime(150,a.currentTime);o.frequency.exponentialRampToValueAtTime(42,a.currentTime+.2);gn.gain.setValueAtTime(.5,a.currentTime);gn.gain.exponentialRampToValueAtTime(.001,a.currentTime+.28);o.connect(gn);gn.connect(AU.M||a.destination);o.start();o.stop(a.currentTime+.3)}catch(e){}}
/* ---- puzzle input ---- */
const NOTES={ド:261.6,レ:293.7,ミ:329.6,ファ:349.2,ソ:392,ラ:440,シ:493.9};
const pzEl=$('#pz');let pzOpen=false;
function puzzle(o){return new Promise(res=>{
 pzOpen=true;const val=[];let h=12,mi=0;
 const render=()=>{let body='';
  if(o.mode==='time')body=`<div class="clockset"><div><button type="button" data-k="h+">▲</button><b>${h}</b><span>時</span><button type="button" data-k="h-">▼</button></div><div><button type="button" data-k="m+">▲</button><b>${String(mi).padStart(2,'0')}</b><span>分</span><button type="button" data-k="m-">▼</button></div></div>`;
  else{const keys=o.mode==='digits'?['1','2','3','4','5','6','7','8','9','0']:o.mode==='notes'?Object.keys(NOTES):o.opts;
   body=`<div class="slots">${Array.from({length:o.n},(_,i)=>`<span>${esc(val[i]??'')}</span>`).join('')}</div><div class="pkeys">${keys.map(k=>`<button type="button" data-v="${esc(k)}">${esc(k)}</button>`).join('')}<button type="button" data-k="del">←</button></div>`}
  pzEl.innerHTML=`<p class="pt">${esc(o.title)}</p>${body}<div class="row"><button type="button" class="big" data-k="ok">決定</button><button type="button" class="link" data-k="no">やめる</button></div>`};
 const done=r=>{pzOpen=false;pzEl.hidden=true;pzEl.onclick=null;removeEventListener('keydown',kd,true);res(r)};
 const press=(k,v)=>{
  if(v!=null){if(val.length<o.n){val.push(v);if(o.mode==='notes')tone(NOTES[v],.5,'triangle',.25);else tone(o.mode==='digits'?660:520,.06,'square',.06)}render();return}
  if(k==='del'){val.pop();render()}else if(k==='h+'){h=h%12+1;render()}else if(k==='h-'){h=(h+10)%12+1;render()}
  else if(k==='m+'){mi=(mi+5)%60;render()}else if(k==='m-'){mi=(mi+55)%60;render()}
  else if(k==='ok')done(o.mode==='time'?`${h}:${String(mi).padStart(2,'0')}`:val.join(o.mode==='digits'?'':','));
  else if(k==='no')done(null)};
 const kd=e=>{if(!pzOpen)return;let hit=true;if(/^Digit\d$/.test(e.code)&&o.mode==='digits')press(null,e.code.slice(5));else if(e.code==='Backspace')press('del');else if(e.code==='Enter')press('ok');else if(e.code==='Escape')press('no');else hit=false;if(hit){e.preventDefault();e.stopImmediatePropagation()}};
 pzEl.onclick=e=>{const b=e.target.closest('button');if(b)press(b.dataset.k,b.dataset.v??null)};
 addEventListener('keydown',kd,true);render();pzEl.hidden=false;
})}
function fadeOn(){fadeEl.classList.add('on')}function fadeOff(){fadeEl.classList.remove('on')}
function addDoc(id){if(!S.docs.includes(id)){S.docs.push(id);meta.docs[SC.id+':'+id]=1;saveMeta();toast('資料に記録した')}}

/* ================= movement ================= */
const startMove=(c,nx,ny)=>{c.ox=c.x;c.oy=c.y;c.x=nx;c.y=ny;c.mv=true;c.prog=0};
function upd(c,dt,sp){if(!c.mv){c.px=c.x*TS;c.py=c.y*TS;return false}c.prog=Math.min(1,c.prog+dt*sp);c.px=(c.ox+(c.x-c.ox)*c.prog)*TS;c.py=(c.oy+(c.y-c.oy)*c.prog)*TS;c.anim=(c.anim||0)+dt*sp*2;if(c.prog>=1){c.mv=false;return true}return false}
const terrOK=(m,x,y)=>WALK.has(K.mapGet(m,x,y))&&!m.b[y*m.w+x];
function npcAt(mapId,x,y,ig){for(const id in NPC){const n=NPC[id];if(n.map===mapId&&present(n)&&n.x===x&&n.y===y&&!(ig&&S&&S.follow===id))return n}for(const p of PAT)if(p.map===mapId&&p.x===x&&p.y===y)return p;return null}
function walkable(mapId,x,y,ig){const m=MAPS[mapId];return terrOK(m,x,y)&&!npcAt(mapId,x,y,ig)}
const objAt=(mapId,x,y)=>MAPS[mapId].objs.find(o=>o.x===x&&o.y===y&&o.t!=='warp');
function warp(mapId,x,y,dir){
 const from=S.map;if(from!==mapId)SE.door();if(from==='world'&&mapId!=='world')S.wpos=[P.x,P.y];S.map=mapId;place(P,x,y);if(dir!=null)P.dir=dir;S.x=x;S.y=y;
 if(S.follow&&(!SC.legacy||mapId==='world')){const f=NPC[S.follow];for(const[dx,dy]of[[0,-1],[1,0],[-1,0],[0,1]])if(walkable(mapId,x+dx,y+dy)){f.map=mapId;place(f,x+dx,y+dy);break}}
 if(!RM){fadeEl.classList.add('quick');setTimeout(()=>fadeEl.classList.remove('quick'),160)}
 hud();
 if(SC.legacy&&mapId==='hall'&&S.min>=1200&&S.day>=3&&from!=='hall')setTimeout(()=>run(hallNight),50);
 if(!SC.legacy&&SC.onEnter&&from!==mapId){const fn=SC.onEnter(G,mapId,from);if(fn)setTimeout(()=>run(fn),60)}
}

/* ================= scripts ================= */
async function talk(n){
 if(n.kind==='patrol')return spotted(n);
 if(!SC.legacy)return talkG(n);
 const id=n.id;S.talked[id]=(S.talked[id]||0)+1;
 if(!n.mv)n.dir=[3,2,1,0][P.dir];
 if(id==='oldman')return talkOld(n);
 if(id==='officer')return talkOfficer(n);
 const cold=S.H>=coldTh()&&!(id==='yakuza'&&perk('yakuza')),tr=tier();
 if(id==='soldier'&&S.job==='sol')await say(n.name,'お疲れさまです。上官がお待ちです。');
 else if(id==='yakuza'&&perk('yakuza'))await say(n.name,['おう、来たか。倉庫は好きに使え。','島の連中、妙な目でこっち見てやがる。気ぃつけろ。','……兄弟、この島はもうだめだ。','生き残るぞ、兄弟。'][tr]);
 else await say(n.name,cold?n.d.cold:n.d.l[tr]);
 const r=S.rum[id];if(r&&!cold){await say(n.name,r.t);note(r.k+'_'+id,`${n.d.role}の話：${r.n}`)}
 if(id==='keeper'&&tr>=1&&!cold){await say(n.name,`戦争のときはね、島の者はみんな「${HIDES[S.hideSpot][0]}」に隠れて、生きのびたんだって。`);note('hidehint',`灯子さんの話：昔の避難場所は「${HIDES[S.hideSpot][0]}」`)}
 if(id==='nurse'&&tr>=2)S.F.medOK=1;
 if(id==='police'&&S.talked.police>=2&&!S.F.lightGiven&&!cold){S.F.lightGiven=1;give('light');await say(n.name,'夜は街灯もねえ。これを持ってけ。');await say('','懐中電灯を手に入れた。');note('light','駐在から懐中電灯を借りた（夜の視界が広がる）')}
 if(cold&&id!=='police')return;
 const O=[];
 if(perk('detective')&&r&&!cold&&!S.use['lie_'+id])O.push(['今の話が本当か見極める（心理学）',async()=>{S.use['lie_'+id]=1;const c2=await check('心理学');if(c2.ok){const f=!!r.fake;await say('',f?'……どこか、ちぐはぐだ。この人は、自分で見たのではない話を、見たように話している。':'嘘は言っていない。この人は、自分の目で見たことを話している。');note('lie_'+r.k,`【見極め】${n.d.role}の話「${r.n}」は${f?'怪しい':'本当らしい'}`)}else await say('','本当かどうか、わからなかった。')}]);
 if(id==='okami'&&!S.F.clockHint&&!S.F.clockOpen)O.push(['振り子時計のことを聞く',async()=>{S.F.clockHint=1;await say(n.name,'あの時計かい？ ばあちゃんが息を引き取った時刻に合わせると、からくりが動くって言い伝えがあるのよ。いつだったかねえ……昔のことなら、診療所に記録が残ってるかもしれないよ。');note('clockhint','女将の話：振り子時計は、大女将が亡くなった時刻に合わせると開く')}]);
 if(id==='okami'&&S.day>=2&&!S.F.tsuruTalk)O.push(['大女将のことを聞く',async()=>{S.F.tsuruTalk=1;await say(n.name,'ばあちゃん――ツルばあちゃんはね、島では「封じ手」って呼ばれてた。何を封じてたのかは、誰も教えてくれなかったけど。');await say(n.name,'母さんは島が嫌いで、若いうちに出ていったの。だから私は、なんにも教わってない。……奥の座敷の箪笥に、ばあちゃんの書き置きがあるはずだよ。読んでもわからなかったけどね。');note('tsurutalk','女将の話：大女将ツルは「封じ手」だった。書き置きが奥の座敷の箪笥にある')}]);
 if(id==='doctor'&&tr>=1&&!S.F.kugaTalk)O.push(['先代の久我医師のことを聞く',async()=>{S.F.kugaTalk=1;await say(n.name,'祖父は、七十年前の夏のことを記録に残して死にました。……その記録は、本土から来た役人が持っていったと聞いています。');await say(n.name,'地下の金庫に、祖父の私物が残っているはずです。ただ、番号は誰も知らない。扉に何か書いてあったと思いますが。');note('kugatalk','久我医師の話：先代の記録は国の役人が持ち去った。地下の金庫に先代の私物がある')}]);
 if(id==='elder'&&S.docs.includes('maneki')&&!S.F.confront)O.push(['招き帳のことを問いただす',async()=>{S.F.confront=1;await say(n.name,'……見たのか。');await say(n.name,'門は、よそ者の血を最初に欲しがる。島の者を差し出せば、島は絶える。だから七十年ごとに、外から客人を招くんじゃ。');await say(n.name,'七十年前、わしはまだ子どもじゃった。招かれた客人たちが、どんな顔で岩屋へ連れていかれたか……一日たりとも、忘れたことはない。');await say(n.name,'……すまんの。七日目の夜、お前さんには門へ行ってもらう。それで、島の半分は助かるんじゃ。');note('confront','長老は、あなたを生贄として島に招いたと認めた');const c=await choose(['ふざけるな、と詰め寄る','黙って立ち去る']);if(c===0)hostile(15,'長老の顔から、表情が消えた');else await say('','あなたは何も言わずに、集会所をあとにした。背中に、長老の視線が刺さっていた。')}]);
 if(id==='okami'&&!S.use.okami)O.push(['食べ物を分けてもらう',async()=>{S.use.okami=1;give('can');await say(n.name,'握り飯じゃなくて悪いけど、缶詰でも持っていきな。');await say('','缶詰を手に入れた。')}]);
 if(id==='soldier'&&S.job!=='sol'&&S.items.cash&&!S.use.gate)O.push(['金を握らせて通してもらう',async()=>{take('cash');S.use.gate=1;place(NPC.soldier,53,19);NPC.soldier.dir=1;await say(n.name,'……今日だけだ。中で何を見ても、おれは知らん。')}]);
 if(id==='yakuza'&&!S.F.wareOK&&S.items.cash)O.push(['金を握らせる',async()=>{take('cash');S.F.wareOK=1;await say(n.name,'……へっ、話のわかる旦那だ。倉庫は好きにしな。')}]);
 if(id==='yakuza'&&perk('yakuza')&&S.day>=4&&!S.F.gouda)O.push(['一緒に島を出ないか',async()=>{S.F.gouda=1;await say(n.name,'……船があるならな。兄弟、おまえに乗った。');note('gouda','剛田と、一緒に島を出る約束をした')}]);
 if(id==='doctor'){
  if(S.day===7&&(perk('medic')||perk('psy')))O.push(['最後まで、ここで患者を看る',async()=>{await say(n.name,'……君も、残るのか。ありがとう。');await ending('lastround')}]);
  if(!S.use.psy)O.push(['話を聞いてもらう（精神分析）',async()=>{S.use.psy=1;await spend(30);await say(n.name,'座りなさい。少し、話をしよう。');if(rnd(100)<55){const v=dice(1,3);gainSan(v);await say('',`気持ちが、少し落ち着いた。（SAN +${v}）`)}else await say('','話しても、胸のざわつきは消えなかった。')}]);
  if(perk('chart')&&!S.F.chart)O.push(['カルテを見せてもらう',async()=>{S.F.chart=1;await say(n.name,'同業の方なら、まあいいでしょう。');const r2=await check('医学');if(r2.ok){const B=BB();await say('',`カルテの片隅に、気になる記録があった。\n「${B.ch}」`);note('chart','カルテの記録：'+B.ch)}else await say('','専門外の検査記録が多く、読み取れなかった。')}]);
  if(!S.F.medOK&&!perk('medic'))O.push(['薬品を分けてほしいと頼む',async()=>{const r2=await check('説得');if(r2.ok){S.F.medOK=1;await say(n.name,'……わかった。地下の薬品庫のものを使いなさい。')}else await say(n.name,'すまないが、患者の分で手一杯だ。')}]);
 }
 if(id==='nurse'&&!S.use.sed)O.push(['鎮静剤をもらう',async()=>{S.use.sed=1;give('sedative');await say(n.name,'一日一錠までですよ。');await say('','鎮静剤を手に入れた。')}]);
 if(id==='police'&&S.F.radioFixed&&!S.R.heli&&S.day<=5&&!cold)O.push(['無線で本土に救助を頼みたい',async()=>{let ok=perk('cop');if(!ok)ok=(await check(best(['説得','法律']))).ok;if(ok){await say(n.name,'……わかった。おれから本土に話を通してやる。');await heliOK()}else await say(n.name,'よそ者に無線は触らせられねえ。')}]);
 if(id==='elder'&&S.items.statue&&!S.items.relic)O.push(['黒い鈴を貸してほしいと頼む（言いくるめ）',async()=>{const r2=await check('言いくるめ');if(r2.ok){give('relic');hostile(5);await say(n.name,'……祠の御神体を、お前さんが持っておるのか。ならば、これを持っていけ。だが、返さねばただではすまんぞ。');await say('','黒い鈴を手に入れた。')}else{hostile(15,'島民の目が厳しくなった');await say(n.name,'たわけたことを。……お前さん、何を企んでおる。')}}]);
 if(id==='yakuza'&&!S.F.wareOK)O.push(['倉庫を使わせてほしいと頼む',async()=>{const r2=await check(best(['説得','言いくるめ']),S.day>=5?20:0);if(r2.ok){S.F.wareOK=1;await say(n.name,'……ちっ。好きにしろ。ただし、余計なもんには触るなよ。');note('wareok','組員の剛田が倉庫を使わせてくれることになった')}else{hostile(5);await say(n.name,'ふざけんな。とっとと失せろ。')}}]);
 if(id==='fisher'){
  if(!S.F.netOK)O.push(['網を分けてほしいと頼む',async()=>{S.F.netOK=1;await say(n.name,'網か？ そこの網なら好きなだけ持っていけ。どうせ、もう漁には出られねえ。')}]);
  if(!S.F.fisherHelp&&S.day>=3&&(S.items.plug||S.items.fuel||S.items.belt))O.push(['船の修理を手伝ってほしい',async()=>{S.F.fisherHelp=1;await say(n.name,'部品を集めてきたのか。……いいだろう、修理のときは手を貸してやる。');note('fisherhelp','漁師の源さんが、船の修理を手伝ってくれる')}]);
 }
 if(id==='keeper'&&!S.F.coil)O.push(['予備の部品を分けてほしい',async()=>{S.F.coil=1;give('coil');await say(n.name,'灯台の予備のコイルかい？ 何に使うのか知らないけど、持っていきな。');await say('','銅線コイルを手に入れた。')}]);
 await menuChoice(O);
}
async function talkOld(n){
 if(S.F.oldAngry){await say(n.name,n.d.cold);return}
 if(S.follow==='oldman'){await say(n.name,'……早う連れて行け。');return}
 if(S.F.oldDone){await say(n.name,'先生のとこで話したとおりじゃ。……七日目の晩には、海に近づくな。');return}
 await say(n.name,S.talked.oldman>1?'……まだ何か用か。':'……海がなあ、今年は静かすぎる。');
 const r=S.rum.oldman;if(r){await say(n.name,r.t);note(r.k+'_oldman',`浜の老人の話：${r.n}`)}
 await say('','老人の顔色はひどく悪い。診療所へ連れて行ったほうがよさそうだ。');
 const opts=S.F.persFail?['無理やり連れて行く','そっとしておく']:['診療所へ連れて行く（説得）','無理やり連れて行く','そっとしておく'];
 let c=await choose(opts);if(S.F.persFail)c++;
 if(c===0){const r2=await check('説得');if(r2.ok){await say(n.name,'……先生のとこか。まあ、ええじゃろ。');await say('','老人がついてくる。診療所の前まで連れて行こう。');S.follow='oldman'}else{S.F.persFail=1;await say(n.name,'よそ者の言うことなぞ聞かん。帰れ。')}}
 else if(c===1){await say('','あなたは老人の腕をつかみ、強引に引っ張った。');await say(n.name,'な、何をする！ 離せ、離さんか！');S.F.forced=1;S.follow='oldman';await sanLoss(1,'老人を無理やり連れ出した');await say('','老人を引きずって、診療所の前まで連れて行こう。')}
}
async function clinicArrive(){
 const n=NPC.oldman;S.follow=null;
 if(S.F.forced){await say(n.name,'離せと言うとるんじゃ！ よそ者が、島のことに首を突っ込むな！');await say('','老人は腕を振りほどき、浜のほうへ走り去った。通りの島民たちが、こちらを見ている。');place(n,n.d.x,n.d.y);n.map='world';S.F.oldAngry=1;S.F.oldDone=1;hostile(20,'島民の目が厳しくなった');note('old_angry','老人を無理やり連れて行き、怒らせた（もう話を聞けない）')}
 else{await say('','診療所の前まで来ると、看護師の美咲が駆け出してきた。');await say(NPC.nurse.name,'茂吉さん！ 顔色が真っ青……中で休んでください。');await say(n.name,'……わしの若いころにも、こんなことがあった。七日目の晩じゃ。海が鳴いて……それきり、島の半分がおらんようになった。');S.F.oldDone=1;S.F.oldAt='clinic';n.map='clinic';place(n,11,9);n.dir=3;hostile(-10);note('old_story','老人の昔話：昔も同じことがあった。七日目の晩に、島の半分が消えた')}
}
async function talkOfficer(n){
 if(S.job!=='sol')return spotted(n);
 if(!S.duty.roll&&S.min<720){S.duty.roll=1;await say(n.name,n.d.l[tier()]);await say('','（点呼を済ませた）');return}
 if(S.docs.includes('abyss2')&&!S.F.kurokiTalk){const c=await choose(['深淵計画について聞く','何も言わない']);if(c===0){S.F.kurokiTalk=1;await say(n.name,'……報告書を読んだのか。');await say(n.name,'あれは止めるべきだと、上には何度も言った。聞く耳を持たん。');await say(n.name,'もし誰かが、六日目の昼までに通信室の奥の装置を止めたとしても――私は、何も見なかったことにする。');note('kuroki','黒木の話：六日目の昼までに通信室の奥の装置を止めれば、見逃す');return}}
 await say(n.name,S.watch>=50?n.d.cold:'持ち場に戻れ。');
}
async function enterBuilding(b){
 if(!SC.legacy)return enterG(b);
 if(b.id==='shrine')return shrine();
 if(b.id==='power')return power();
 if(b.id==='ware'&&!S.F.wareOK&&!S.F.wareOpen){
  await say('','鉄の扉に、頑丈な錠がかかっている。');
  const opts=['鍵開けを試す'];if(perk('body'))opts.push('力ずくでこじ開ける');opts.push('やめておく');
  const c=await choose(opts);if(c===opts.length-1)return;
  if(c===1){if(!(await force())){await say('','びくともしない。');return}S.F.wareOpen=1;hostile(10,'島民の目が厳しくなった',1);await say('','扉の錠が、ねじ切れた。……派手な音がした。')}
  else{await spend(30);const r=await check('鍵開け');if(!r.ok){await say('','錠はびくともしない。');return}S.F.wareOpen=1;hostile(5,'',1);await say('','カチリ、と錠が外れた。……組の倉庫に、無断で入ることになる。')}}
 const m=MAPS[b.to];warp(b.to,m.entry[0],m.entry[1],3);
}
async function readDoc(o){
 const id=o.doc;SE.paper();
 if(o.check&&!S.F['found_'+id]){await say('',o.ctxt||'古い木箱がある。中を探ってみる。');await spend(20);const r=await check(o.check);if(!r.ok){await say('','何も見つからなかった。');return}S.F['found_'+id]=1}
 const d=DOCS[id];if(!SC.legacy){await say('',`『${d.t}』`);for(const pg of docText(id,true).split('\n\n'))await say('',pg);addDoc(id);if(d.on)await d.on(G);return}
 const text=id==='oldmap'?`昭和の防災地図。島のあちこちに印がつけられている。赤い丸で囲まれているのは――「${HIDES[S.hideSpot][0]}」。横に「避難壕」と書きこまれている。`:docText(id,true);
 await say('',`『${d.t}』`);await say('',text);addDoc(id);
 if(id==='oldmap')note('oldmap',`防災地図の避難壕：${HIDES[S.hideSpot][0]}`);
}
async function shrine(){
 if(!S.F.inscr){S.F.inscr=1;await say('','苔むした祠だ。台座に、かすれた文字が刻まれている。');const r=await check('オカルト');if(r.ok){await say('','「七度目の夜、眠れるものが目を覚ます」……そう読める。');addDoc('shrine_inscr')}else await say('','見たことのない文字だ。意味はわからない。')}
 if(!S.items.statue&&!S.F.statueTaken){await say('','祠の奥に、魚とも人ともつかない小さな石像が祀られている。');const c=await choose(['持っていく','やめておく']);if(c===0){S.F.statueTaken=1;give('statue');await say('','奇妙な石像を手に入れた。ずしりと重く、ひんやりと濡れている。');note('statue','祠から奇妙な石像を持ち出した');
  if(perk('antique')){const r=await check('歴史');if(r.ok){const sea=BB().sea;await say('',sea?'……間違いない。この像は、海の底に眠る神を祀ったものだ。台座の摩耗は、何度も海に浸された跡だ。':'海のものを模しているが、台座の紋は海とは無関係だ。……この島が恐れているのは、海から来るものではないのかもしれない。');note('appraise',sea?'鑑定：石像は海の底の神を祀ったもの':'鑑定：石像の紋は海とは無関係。脅威は海以外から来る？')}}}}
 else if(S.F.statueTaken)await say('','石像のあった場所に、湿った跡だけが残っている。');
 await siteMenu('shrine',true);
}
function placeables(site){const r=new Set();for(const k in BOSSES){const f=kf(BOSSES[k]);if(f.site===site&&f.put)for(const it in f.put)if(S.items[it])r.add(it)}return[...r]}
async function siteMenu(site,quiet){
 const pl=placeables(site),B=BB(),fightNow=S.day===7&&S.min>=720&&kf(B).site===site;
 const placed=S.placed[site]||{},ptxt=Object.entries(placed).filter(e=>e[1]>0).map(([k,v])=>`${IT[k].n}×${v}`).join('、');
 if(!pl.length&&!fightNow){if(!quiet)await say('',ptxt?`${SITES[site]}。仕掛けたもの：${ptxt}`:`${SITES[site]}だ。……何かを仕掛けるなら、ここかもしれない。`);return}
 if(ptxt)await say('',`${SITES[site]}。仕掛けたもの：${ptxt}`);else if(!quiet)await say('',`${SITES[site]}だ。`);
 const O=[];
 if(fightNow)O.push([`${B.n}に挑む`,fight]);
 for(const it of pl)O.push([`${IT[it].n}を仕掛ける（${S.items[it]}個）`,async()=>{const n=S.items[it];take(it,n);S.placed[site]=S.placed[site]||{};S.placed[site][it]=(S.placed[site][it]||0)+n;await spend(30);await say('',`${IT[it].n}を${n}個、${SITES[site]}に仕掛けた。`);note('put_'+site+'_'+it+'_'+S.placed[site][it],`${SITES[site]}に${IT[it].n}を仕掛けた（計${S.placed[site][it]}）`)}]);
 await menuChoice(O);
}
async function fight(){
 const B=BB(),f=kf(B),pl=S.placed[f.site]||{};let ok=true;
 for(const k in(f.inv||{}))if((S.items[k]||0)<f.inv[k])ok=false;
 for(const k in(f.put||{}))if((pl[k]||0)<f.put[k])ok=false;
 if(f.flag&&!S.F[f.flag])ok=false;
 await say('',`${B.n}が、目の前にいる。`);
 await ending(ok?'slay':'fail',ok?f.win:null);
}
async function altar(){
 await say('','岩屋の奥の祭壇。黒い石の台座に、何かを据える窪みがある。');
 const O=[];
 if((S.known||S.day===7)&&S.items.statue&&S.items.relic&&!S.F.sealTried)O.push(['石像を還し、黒い鈴を鳴らして祈る',seal]);
 else if(S.items.statue&&S.items.relic&&!S.F.sealTried)await say('','……祈るには、眠れるものの名を知らなければならない気がする。');
 if(S.day===7&&(perk('occult')||perk('scholar'))&&S.docs.length>=8)O.push(['眠れるものの夢を覗く',async()=>{await say('','あなたは祭壇に額をつけ、目を閉じた。');await ending('abyss')}]);
 if(O.length){await menuChoice(O);if(S.F.sealTried)return}
 await siteMenu('altar',true);
}
async function seal(){
 S.F.sealTried=1;take('statue');S.F.statueReturned=1;
 await say('','石像を窪みに据え、黒い鈴を鳴らした。澄んだ音が、岩屋に響きわたる。');
 if(!['frag1','frag2','frag3'].every(d=>S.docs.includes(d))){await say('','……何も起きない。祈りの言葉も作法も、あなたはすべては知らなかった。');await sanLoss(dice(1,6),'祈りが届かなかった');return}
 await say('',`胸の内で、その名を思い浮かべる。――${BB().n}。`);
 const r=await check('オカルト',perk('faith')?50:30);
 if(r.ok)await ending('seal');
 await say('','言葉が途切れた。海の底から、怒りに満ちた唸りが返ってくる。');await sanLoss(dice(1,10),'祈りの失敗');
}
async function hallAltar(){
 if(S.F.candlesDone&&!S.docs.includes('frag1')){await say('','祭壇の下の引き出しが開いている。古びた巻物が入っている。');await readDoc({doc:'frag1'})}
 if(S.F.candlesDone&&!S.docs.includes('maneki')){await say('','巻物の下に、もう一冊。和綴じの帳面が隠されていた。');await readDoc({doc:'maneki'})}
 else if(!S.F.candlesDone)await say('','祭壇の下に引き出しがある。……取っ手も鍵穴もない。どこかに仕掛けがあるようだ。');
 if(S.F.candlesDone&&S.docs.includes('maneki')&&!S.docs.includes('gray')&&DOCS.gray){await say('','帳面の最後の頁に、灰色の紙片が一枚、挟まっていた。');await readDoc({doc:'gray'})}
 if(S.items.relic){await say('','祭壇の中央に、鈴を置いていた跡がある。');return}
 await say('','祭壇の中央に、黒い鈴が祀られている。');
 if(present(NPC.elder)){await say(NPC.elder.name,'触るでない。それは島の祭具じゃ。');return}
 const c=await choose(['黒い鈴を持ち出す','やめておく']);if(c)return;
 give('relic');hostile(20,'島民の目が厳しくなった',1);await say('','黒い鈴を懐に入れた。……誰にも見られていない、はずだ。');note('relic','集会所から黒い鈴を持ち出した');
}
async function hallNight(){
 const B=BB();
 if(S.day===6&&B.sea){await say('','集会所の中に、島民たちが並んで座っていた。灯りは蝋燭だけ。誰も、まばたきをしていない。');await say(NPC.elder.name,'……よう来た。お前さんも、盃を受けるか。海に還る、祝いの盃じゃ。');const c=await choose(['盃を受ける','断って逃げ出す']);if(c===0)return ending('return');hostile(25,'島民の目が厳しくなった');await say('','あなたは集会所を飛び出した。背後で、誰かが笑った。');warp('world',43,31,0);return}
 await say('','集会所の中から、低い詠唱が聞こえる。……島民たちが、いっせいにこちらを振り向いた。');await say(NPC.elder.name,'よそ者が、何の用じゃ。出ていけ。');hostile(10,'島民の目が厳しくなった');warp('world',43,31,0);
}
async function medshelf(){
 if(S.stock.med<=0){await say('','薬品棚はもう空っぽだ。');return}
 if(!(perk('medic')||S.F.medOK)){await say('','薬品棚だ。勝手に持ち出せば、盗みになる。');const c=await choose(['こっそり持ち出す','やめておく']);if(c)return;hostile(8,'島民の目が厳しくなった',1)}
 const n=Math.min(2,S.stock.med);S.stock.med-=n;give('med',n);await spend(15);await say('',`薬品を${n}つ手に入れた。（残り${S.stock.med}）`);
}
async function lab(){
 const O=[],md=S.items.med||0;
 if(md>=3)O.push(['強酸を調合する（薬品3）',async()=>{await spend(60);const r=await check(best(['科学','薬学']));if(r.ok){take('med',3);give('acid');await say('','強酸の瓶ができた。蓋の隙間から、刺激臭が漏れる。')}else{take('med');await say('','調合に失敗した。薬品をひとつ無駄にした。')}}]);
 if(md>=2)O.push(['血清を作る（薬品2）',async()=>{await spend(60);const r=await check(best(['医学','薬学']));if(r.ok){take('med',2);give('serum');await say('','血清ができた。')}else{take('med');await say('','うまくいかなかった。薬品をひとつ無駄にした。')}}]);
 if(!O.length){await say('','実験台だ。薬品があれば、何か調合できそうだ。');return}
 await say('','実験台だ。何を作る？');await menuChoice(O);
}
async function power(){
 await say('','島の発電所。古いディーゼル発電機が、苦しげに唸っている。');
 const O=[];
 if(!S.F.powerFixed)O.push(['発電機を修理する',async()=>{await spend(60);const r=await check(best(['電気修理','機械修理']));if(r.ok){S.F.powerFixed=1;await say('','発電機の唸りが安定した。これなら、大きな電気も使える。');note('power','発電所の発電機を修理した')}else await say('','うまくいかない。')}]);
 if(!S.F.fuel)O.push(['燃料缶を持っていく',async()=>{S.F.fuel=1;give('fuel');await say('','燃料缶を手に入れた。小舟のエンジンに使えそうだ。')}]);
 if(S.stock.flood>0)O.push([`投光器を持ち出す（残り${S.stock.flood}）`,async()=>{S.stock.flood--;give('flood');await spend(20);await say('','投光器を手に入れた。')}]);
 if(!S.items.igniter)O.push(['発火装置を組み立てる',async()=>{await spend(60);const r=await check('電気修理');if(r.ok){give('igniter');await say('','発火装置ができた。')}else await say('','うまく組み立てられなかった。')}]);
 if(S.items.coil&&!S.items.shield)O.push(['電磁シールド装置を作る（コイル）',async()=>{await spend(60);const r=await check(best(['電子工学','電気修理']));if(r.ok){take('coil');give('shield');await say('','妨害電波を出す装置ができた。')}else await say('','配線がうまくいかない。')}]);
 await menuChoice(O);
}
async function yakuzaCheck(){if(S.F.wareOK||S.H<50||rnd(100)>=35)return;
 await say(NPC.yakuza.name,'てめえ！ 何してやがる！');const dmg=dice(1,6);S.hp=Math.max(0,S.hp-dmg);hud();if(!RM)shake=.4;await say('',`殴り倒された。（HP −${dmg}）`);
 if(S.hp<=0)await ending('mob','組員の拳が、何度も振り下ろされた。「よそ者が、島で好き勝手しやがって」――意識が、遠のいていく。');
 warp('world',30,41,0)}
async function gascan(){if(S.stock.gas<=0){await say('','ガソリン缶はもうない。');return}if(!S.F.wareOK)hostile(5,'島民の目が厳しくなった',1);S.stock.gas--;give('gas');await spend(15);await say('',`ガソリン缶を手に入れた。（残り${S.stock.gas}）`);await yakuzaCheck()}
async function parts(){if(S.F.plug){await say('','部品棚には、もう使えそうなものはない。');return}await say('','船の部品が並んだ棚だ。点火プラグがある。');const c=await choose(['持っていく','やめておく']);if(c)return;S.F.plug=1;if(!S.F.wareOK)hostile(5,'島民の目が厳しくなった',1);give('plug');await say('','点火プラグを手に入れた。');await yakuzaCheck()}
async function boat(){
 if(S.R.boat){if(S.day===7){const c=await choose(['島を出る','まだやめておく']);if(c===0)return sail();return}await say('','修理した小舟だ。……海が荒れすぎている。出るなら、七日目だ。');return}
 await say('','エンジンの壊れた小舟だ。');
 const need=['plug','fuel','belt'].filter(k=>!S.items[k]);
 if(need.length){await say('',`修理には、${need.map(k=>IT[k].n).join('、')}が足りない。`);note('boat','小舟の修理には点火プラグ・燃料缶・ベルトが要る');return}
 const c=await choose(['修理する','やめておく']);if(c)return;
 await spend(60);const r=await check(best(['機械修理','操縦']),S.F.fisherHelp?25:0);
 if(r.ok){take('plug');take('fuel');take('belt');S.R.boat=1;await say('','エンジンが咳きこむように動き出した。……これで、島を出られる。');note('boatfix','小舟を修理した。七日目に出航できる')}
 else await say('','うまくいかない。もう少しで、何かがわかりそうなのに。');
}
async function sail(){const B=BB();await say('','あなたは小舟に乗りこみ、荒れた海へ漕ぎ出した。');if(B.ng.ship){if(perk('sea')){await say('','海が、山のように盛り上がる。あなたは舵を握りしめた。');const r=await check('操縦');if(r.hard)await ending('stormrun');await say('','……舵が、きかない。')}await ending('sink',B.sink)}await ending('ship')}
async function heliOK(){S.R.heli=1;const RS=SC.rescue;await say('',SC.legacy?'「了解。七日目の正午、島東部の広場に救助ヘリを向かわせる。三時間だけ待つ」':(RS.okTxt||`「了解。七日目の正午、${RS.place}に救助ヘリを向かわせる。三時間だけ待つ」`));note('heli',`救助ヘリを要請した。七日目の12時〜15時、${RS.place}へ`)}
async function comms(){
 if(S.job==='sol'&&S.day>=6&&S.min<720&&!S.F.mutinyTried){await say('','基地の通信機。その奥の部屋で、「深淵計画」の装置が低く唸っている。');const c0=await choose(['深淵計画の装置を止める（電子工学）','通信機を使う','やめておく']);if(c0===2)return;if(c0===0){S.F.mutinyTried=1;await spend(30);const r=await check('電子工学');if(!r.ok){S.watch+=30;await say('','操作を誤った。警報が鳴り響く。（監視度 +30）');return}if(BB().sea)await ending('mutiny');await say('','装置は止まった。……だが、島を覆う気配は消えない。原因は、これではなかった。');note('mutiny','深淵計画の装置を止めたが、何も変わらなかった');return}}
 if(S.R.heli){await say('','救助はもう要請してある。七日目の正午、東の広場だ。');return}
 if(S.day>5){await say('','本土からの返信：「救助ヘリの手配は、もう間に合わない」');return}
 await say('','基地の通信機だ。本土の司令部につながっている。');const c=await choose(['救助ヘリを要請する','やめておく']);if(c)return;
 await spend(30);if(S.job==='sol'){S.watch+=10;return heliOK()}
 const r=await check(best(['電子工学','図書館']));if(r.ok)await heliOK();else await say('','使い方がわからない。');
}
async function radio(){
 if(S.F.radioFixed){await say('','直した無線機だ。駐在に頼めば、本土と連絡が取れる。');return}
 await say('','交番の無線機。壊れていて、雑音しか出ない。');const c=await choose(['修理してみる','やめておく']);if(c)return;
 await spend(60);const r=await check(best(['電気修理','電子工学']));if(r.ok){S.F.radioFixed=1;await say('','雑音の向こうに、本土の声が聞こえた。……直った。駐在に頼めば、救助を呼べる。');note('radio','交番の無線を直した。駐在に頼めば救助を呼べる（5日目まで）')}else await say('','どこが悪いのか、わからない。');
}
async function hideObj(o){
 const[name,bad]=HIDES[o.hid];
 if(o.hid!==S.hideSpot){await say('',bad);return}
 if(!S.R.hide){S.R.hide=1;note('hide',`隠れ場所を見つけた：${name}`)}
 if(S.day===7&&S.min<720){await say('',`${name}。ここなら、身を潜められそうだ。`);const c=await choose(['ここに隠れてやり過ごす','まだやめておく']);if(c===0)return hideOut();return}
 if(S.day===7){await say('','……もう遅い。外の気配が、すぐそこまで来ている。');return}
 await say('',`${name}。ここなら、身を潜められそうだ。……七日目の正午までに、ここへ来よう。`);
}
async function hideOut(){const B=BB();await say('','息を殺して、時が過ぎるのを待った。外で、何かが島を蹂躙していく音がする。');if(B.ng.hide)await ending('found',B.found);await ending('hide')}
async function mil(o){
 const it=o.item;
 if(it==='launcher'?S.F.launcher:S.stock[it]<=0){await say('','箱は空だ。');return}
 const n=it==='launcher'?1:it==='ammo'?10:2;
 await say('',`${IT[it].n}の木箱だ。`);const c=await choose([`持ち出す（${n}）`,'やめておく']);if(c)return;
 await spend(30);
 if(S.job==='sol'){if(S.watch>=50&&rnd(100)<S.watch){await say('','「おい、何をしている」――背後に、上官が立っていた。');await ending('caught','上官の目は、冷たかった。「備品の横流しは重罪だ。……だが、計画を知った者を、本土に帰すわけにもいかん」')}S.watch+=4}
 if(it==='launcher')S.F.launcher=1;else S.stock[it]-=n;give(it,n);
 await say('',`${IT[it].n}を${n}つ持ち出した。`);note('mil_'+it+S.items[it],`基地の備品庫から${IT[it].n}を持ち出した（所持${S.items[it]}）`);
}
async function lockdoor(o){
 if(S.job==='sol'||S.items.key){openLock(o);await say('',S.items.key?'錆びた鍵が合った。備品庫の扉が開いた。':'隊員証で、備品庫の扉を開けた。');return}
 await say('','備品庫の扉。テンキー式の電子錠と、古い南京錠がかかっている。');
 const O=[['暗証番号を入力する',async()=>{const v=await puzzle({title:'備品庫のテンキー（4桁）',mode:'digits',n:4});if(v==null)return;if(v===S.pz.key){openLock(o);tone(880,.15,'square',.08);await say('','ピッ――電子錠が外れた。錆びた南京錠も、ひねると簡単に外れた。');note('keypad','備品庫の暗証番号を解いた')}else{tone(160,.35,'square',.1);await say('','ブー、と低い音が鳴った。……誰かに聞かれなかっただろうか。')}}],
  ['鍵開けを試す',async()=>{await spend(30);const r=await check('鍵開け');if(r.ok){openLock(o);await say('','錠が外れた。')}else await say('','開かない。')}]];
 if(perk('body'))O.push(['力ずくで開ける',async()=>{if(await force()){openLock(o);await say('','蝶番ごと、扉がはじけ飛んだ。……大きな音がした。')}else await say('','びくともしない。')}]);
 await menuChoice(O);
}
async function force(){if(perk('brute')){await say('','力まかせに、押し開けた。');return true}const v=S.st.STR,r=1+rnd(100);await say('',`〔STR ${v}〕 ダイス ${r} …… ${r<=v?'成功':'失敗'}`);return r<=v}
async function clockObj(){
 if(S.F.clockOpen){await say('','振り子時計。文字盤の下の小さな扉が開いている。');if(!S.docs.includes('old_book'))await readDoc({doc:'old_book'});return}
 await say('','大きな振り子時計だ。針は止まっている。文字盤の下に、小さな扉がついている。');
 if(perk('scholar')||perk('occult'))await say('','（からくり時計だ。ある時刻に合わせると開く仕掛けだろう）');
 const c=await choose(['針を合わせる','やめておく']);if(c)return;
 const v=await puzzle({title:'振り子時計の針を合わせる',mode:'time'});if(v==null)return;
 if(v===S.pz.clock){S.F.clockOpen=1;tone(880,.25,'sine',.15);await say('','カチリ――振り子が揺れはじめ、文字盤の下の扉が開いた。中に、古い和綴じの本が入っている。');note('clock','振り子時計のからくりを解いた');await readDoc({doc:'old_book'})}
 else await say('','……何も起きない。');
}
async function pcandle(o){
 if(S.F.candlesDone){await say('','燭台の火が、静かに揺れている。');return}
 if(present(NPC.elder)){await say(NPC.elder.name,'燭台に触るでない。祭りの日でもないのに。……わしが昼餉に戻っておる間も、勝手な真似はするでないぞ。');return}
 const lit=S.F.cseq||[];
 await say('',`燭台だ。台座に「${o.sym}」と刻まれている。${lit.includes(o.sym)?'火が灯っている。':''}`);
 if(lit.includes(o.sym))return;
 const c=await choose(['火をつける','やめておく']);if(c)return;
 const order=S.pz.cand;lit.push(o.sym);S.F.cseq=lit;tone(520,.15,'sine',.1);
 if(order[lit.length-1]!==o.sym){S.F.cseq=[];await say('','ふっ――と、すべての火が消えた。');return}
 if(lit.length===order.length){S.F.candlesDone=1;tone(392,.7,'triangle',.2);await say('','五つの火が揃った瞬間、祭壇の下で、何かが外れる音がした。');note('candles','集会所の燭台の謎を解いた。祭壇の下が開いた')}
}
async function stonedoor(o){
 if(S.F.stoneOpen)return;
 await say('','巨大な石の扉が、奥への道をふさいでいる。表面に四つの窪みがあり、紋を嵌めこむようになっている。');
 if(perk('scholar')||perk('occult'))await say('','（古い文字は、右から左へ読むものだ）');
 const c=await choose(['紋を嵌めこむ','やめておく']);if(c)return;
 const v=await puzzle({title:'石扉に嵌める紋を、順番に選ぶ',mode:'symbols',n:4,opts:['魚','月','眼','波','星','手']});if(v==null)return;
 if(v===S.pz.stone.join(',')){openStone(o);thump();await say('','地響きとともに、石の扉が沈んでいった。奥から、冷たい風が吹いてくる。');note('stone','洞窟の石扉を開いた')}
 else await say('','扉はびくともしない。');
}
function openStone(o){S.F.stoneOpen=1;o.open=true;MAPS.cave.b[o.y*MAPS.cave.w+o.x]=0}
async function safeObj(){
 if(S.F.safeOpen){await say('','開いた金庫だ。もう何も入っていない。');return}
 await say('','古い金庫だ。三桁のダイヤル錠がついている。扉に、色あせた文字で「失われた者の数を」と書かれている。');
 const c=await choose(['番号を合わせる','やめておく']);if(c)return;
 const v=await puzzle({title:'金庫のダイヤル（3桁）',mode:'digits',n:3});if(v==null)return;
 if(v===S.pz.lost){S.F.safeOpen=1;thump();give('pistol');await say('','重い扉が開いた。中には、古い拳銃と、一冊の手帳が入っていた。拳銃を手に入れた。');note('safe','診療所地下の金庫を開けた');await readDoc({doc:'kuga_note'})}
 else await say('','開かない。');
}
async function organObj(){
 if(S.F.organDone){await say('','埃をかぶった足踏みオルガンだ。');return}
 await say('','埃をかぶった足踏みオルガン。いくつかの鍵盤だけ、指の跡で黒ずんでいる。');
 const c=await choose(['弾いてみる','やめておく']);if(c)return;
 const v=await puzzle({title:'オルガンを弾く（5音）',mode:'notes',n:5});if(v==null)return;
 if(v===S.pz.mel.join(',')){S.F.organDone=1;give('charm');await say('','最後の音が消えると、オルガンの脚元の板が、ことりと外れた。小さな木箱が隠されている。');await say('','中には、星の形をした古い石が入っていた。旧神の印を手に入れた。');note('organ','廃屋のオルガンで子守唄を弾き、旧神の印を手に入れた')}
 else await say('','……音が、むなしく響いただけだった。');
}
async function lockerObj(){
 if(S.F.locker){await say('','空のロッカーだ。');return}
 if(perk('cop')){S.F.locker=1;give('pistol');await say('','応援要員の権限で、ロッカーを開けた。拳銃を手に入れた。');return}
 await say('','鍵のかかったロッカー。駐在の私物らしい。');
 if(!perk('body'))return;
 const c=await choose(['力ずくでこじ開ける','やめておく']);if(c)return;
 if(await force()){S.F.locker=1;give('pistol');hostile(10,'島民の目が厳しくなった',1);await say('','バキン、と扉がひしゃげた。中に、拳銃が入っていた。')}else await say('','びくともしない。');
}
function openLock(o){S.F.lockOpen=1;o.open=true;MAPS.barrack.b[o.y*MAPS.barrack.w+o.x]=0}
async function shelfItem(o){
 const it=o.item;if(S.stock[it]<=0){await say('','棚は空っぽだ。');return}
 const keeper=present(NPC.shop);
 if(keeper&&S.H<coldTh()){if(S.use['shop_'+it]){await say(NPC.shop.name,'今日はもう、それで勘弁してくれ。');return}S.use['shop_'+it]=1;S.stock[it]--;give(it);await say(NPC.shop.name,'持っていきな。ツケにしとくよ。');await say('',`${IT[it].n}を手に入れた。`);return}
 if(keeper){if(S.items.cash){await say(NPC.shop.name,'……あんたに売るもんはないよ。');const c2=await choose(['金を払う（現金を一束）','あきらめる']);if(c2)return;take('cash');S.stock[it]--;give(it);await say(NPC.shop.name,'……金なら、まあ。持っていきな。');await say('',`${IT[it].n}を手に入れた。`);return}await say(NPC.shop.name,'……それに触るな。あんたに売るもんはない。');return}
 await say('','店主はいない。棚には、まだ品物が残っている。');const c=await choose(['黙って持っていく','やめておく']);if(c)return;
 S.stock[it]--;give(it);hostile(10,'島民の目が厳しくなった',1);await say('',`${IT[it].n}を手に入れた。……盗みだ。`);note('steal_'+it,'よろず屋から黙って品物を持ち出した');
}
async function netpile(){
 if(S.stock.net<=0){await say('','網はもう残っていない。');return}
 if(!S.F.netOK){await say('','漁師たちの網だ。勝手に持ち出せば、盗みになる。');const c=await choose(['こっそり持ち出す','やめておく']);if(c)return;hostile(5,'島民の目が厳しくなった',1)}
 S.stock.net--;give('net');await spend(15);await say('',`漁網を手に入れた。（残り${S.stock.net}）`);
}
async function engine(){if(S.F.belt){await say('','錆びた船外機だ。もう使える部品はない。');return}await say('','錆びた古い船外機だ。何か使える部品が残っているかもしれない。');await spend(30);const r=await check('目星');if(r.ok){S.F.belt=1;give('belt');await say('','ゴムのベルトが、まだ使えそうだ。ベルトを手に入れた。')}else await say('','暗くて、よくわからない。')}
async function coilObj(){if(S.F.coil){await say('','棚には、もう予備の部品はない。');return}if(present(NPC.keeper)&&S.H<coldTh()){S.F.coil=1;give('coil');await say(NPC.keeper.name,'その部品かい？ 持っていきな。');await say('','銅線コイルを手に入れた。');return}const c=await choose(['黙って持っていく','やめておく']);if(c)return;S.F.coil=1;give('coil');hostile(5,'',1)}
async function tower(){
 if(S.job!=='sol'){await say('','通信塔だ。てっぺんで、赤いランプが点滅している。');return}
 if(S.min<900){await say('','見回り報告は夕方（15時以降）だ。');return}
 if(S.duty.patrol){await say('','今日の見回り報告は済ませた。');return}
 S.duty.patrol=1;await spend(30);await say('','通信塔の見回りを終え、報告を入れた。「異常なし」……そう書くしかなかった。');await say('','（今日の職務は終わり。ここからは自由時間だ）');if(!S.F.solGuide){S.F.solGuide=1;await say('','自衛官のあなたにできること――兵舎の通信機で救助ヘリを呼ぶ（5日目まで）。隊員証で備品庫を開け、武器や爆薬を持ち出す（監視度が高いと危険）。そして島を回り、異変の噂を集めること。');note('solguide','自衛官：職務のあとは自由時間。通信機でヘリ要請、備品庫で武器の調達ができる')}
}
async function gapObj(o){
 if(S.F.gap){await say('','金網の破れ目だ。ここから基地に出入りできる。');return}
 await say('','基地のフェンスだ。');await spend(20);const r=await check('目星');
 if(r.ok){S.F.gap=1;MAPS.world.b[o.y*MAPS.world.w+o.x]=0;await say('','金網の下が破れている。……ここから、くぐれそうだ。');note('gap','基地の西のフェンスに破れ目がある')}else await say('','頑丈な金網だ。');
}
async function futon(){const c=await choose(['今日はもう休む','まだ起きている']);if(c===0)await endDay('sleep')}
async function useObj(o){
 switch(o.t){
  case 'deco':return say('',o.txt||'');
  case 'doc':return readDoc(o);
  case 'futon':await say('','座敷に敷かれた布団だ。');return futon();
  case 'medshelf':return medshelf();
  case 'lab':return lab();
  case 'mil':return mil(o);
  case 'lockdoor':return lockdoor(o);
  case 'comms':return comms();
  case 'radio':return radio();
  case 'boat':return boat();
  case 'netpile':return netpile();
  case 'shelfitem':return shelfItem(o);
  case 'gascan':return gascan();
  case 'parts':return parts();
  case 'engine':return engine();
  case 'coil':return coilObj();
  case 'hide':return hideObj(o);
  case 'altar':return altar();
  case 'hallaltar':return hallAltar();
  case 'tower':return tower();
  case 'gap':return gapObj(o);
  case 'site':return siteMenu(o.site);
  case 'counter':return say('','カウンターだ。');
  case 'clock':return clockObj();
  case 'pcandle':return pcandle(o);
  case 'stonedoor':return stonedoor(o);
  case 'safe':return safeObj();
  case 'organ':return organObj();
  case 'locker':return lockerObj();
  case 'stock':return stockG(o);
  case 'craft':return craftG(o);
  case 'repair':return repairG(o);
  case 'vehicle':return vehicleG(o);
  case 'rescue':return rescueG(o);
  case 'relic':return relicG(o);
  case 'puzzle':return puzzleG(o);
  case 'door':case 'gate':return doorG(o);
  case 'galtar':return altarG(o);
  case 'script':return SC.use[o.fn](G,o);
  case 'bed':await say('',o.txt||'布団だ。');return futon();
 }
 if(SC.use&&SC.use[o.t])return SC.use[o.t](G,o);
}
function heliActive(){return S.day===7&&S.R.heli&&S.min>=720&&S.min<900}
async function heliMenu(){
 const B=BB(),RS=SC.rescue;await say('',RS.wait||'救助ヘリが、ローターを回したまま待っている。');
 const O=[[RS.board||'救助ヘリに乗りこむ',async()=>{await say('',RS.leave||`ヘリが、ゆっくりと${SC.place}を離れていく。`);if(ng('r'))await ending('crash',B.crash);await ending('heli')}]];
 if(kf(B).site===(RS.site||'plaza'))O.push([`${B.n}に挑む`,fight]);
 await menuChoice(O);
}
function interact(){
 const fx=P.x+DIRS[P.dir][0],fy=P.y+DIRS[P.dir][1];
 let n=npcAt(S.map,fx,fy);const o=objAt(S.map,fx,fy);
 if(!n&&o&&o.pass)n=npcAt(S.map,fx+DIRS[P.dir][0],fy+DIRS[P.dir][1]);
 if(n)return run(()=>talk(n));
 if(S.map==='world'&&P.dir===3){const b=(MAPS.world.build||[]).find(b=>fx===b.door&&fy===b.y+b.h-1);if(b)return run(()=>enterBuilding(b))}
 {const z=SC.rescue.zone;if(S.map==='world'&&heliActive()&&P.x>=z[0]&&P.x<=z[2]&&P.y>=z[1]&&P.y<=z[3])return run(heliMenu)}
 if(o)return run(()=>useObj(o));
 const here=objAt(S.map,P.x,P.y);if(here&&here.t==='site')return run(()=>siteMenu(here.site));
}
function onArrive(){
 SE.step();S.x=P.x;S.y=P.y;hud();
 if(perk('ghost')&&!S.use['emf_'+S.map]){const h=MAPS[S.map].objs.find(o=>o.t==='hide'&&o.hid===S.hideSpot);if(h&&Math.abs(h.x-P.x)+Math.abs(h.y-P.y)<=6){S.use['emf_'+S.map]=1;toast('計器の針が、大きく振れている……');note('emf','計器が強く反応した場所：'+(S.map==='world'?areaName(P.x,P.y):MAPS[S.map].name))}}
 const w=MAPS[S.map].objs.find(o=>o.t==='warp'&&o.x===P.x&&o.y===P.y);
 if(w){warp(w.to,w.tx,w.ty,w.dir);return}
 if(!SC.legacy){if(SC.onArrive){const fn=SC.onArrive(G,S.map,P.x,P.y);if(fn)run(fn)}return}
 if(S.map==='world'&&S.follow==='oldman'&&Math.abs(P.x-27)<=2&&P.y>=24&&P.y<=26){run(clinicArrive);return}
 if(S.items.statue&&!S.F.statueSea&&S.map==='world'&&K.mapGet(MAPS.world,P.x,P.y)===T.SAND){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(K.mapGet(MAPS.world,P.x+i,P.y+j)===T.SEA){run(statueSea);return}}
}
async function statueSea(){S.F.statueSea=1;await say('','波打ち際に立ったとき、懐の石像がかすかに震えた。');
 if(BB().sea){await say('','寄せる波の泡が、石像に向かって集まってくる……！ 海の底から、何かがこちらを見ている。');note('statue_sea','石像を海に近づけると、波が反応した');await sanLoss(3,'海の底からの視線')}
 else{await say('','……それきり、何も起きない。気のせいだったのだろうか。');note('statue_sea','石像を海に近づけたが、何も起きなかった')}}

/* ================= 汎用シナリオの仕組み（集落・都市・追加の島） ================= */
const G={get S(){return S},get SC(){return SC},get NPC(){return NPC},get MAPS(){return MAPS},get B(){return BB()},get P(){return P},IT:k=>IT[k],
 say,choose,menuChoice,check,best,give,take,note,addDoc,readDoc:id=>readDoc({doc:id}),ending,hostile,sanLoss,gainSan,spend,perk,warp,present,puzzle,tone,thump,scare,dice,rnd,wait,fadeOn,fadeOff,toast,spawnChaser,docText,tier,clock,cine,heliOK,
 has:(k,n)=>(S.items[k]||0)>=(n||1),
 open:(mid,x,y)=>{const m=MAPS[mid];const o=m.objs.find(o=>o.x===x&&o.y===y&&o.t!=='warp');if(o){o.open=true;if(o.flag)S.F[o.flag]=1}m.b[y*m.w+x]=0},
 move:(id,mid,x,y,dir)=>{const n=NPC[id];n.map=mid;if(mid)place(n,x,y);if(dir!=null)n.dir=dir},
 follow:id=>{S.follow=id},shake:v=>{if(!RM)shake=v},cold:()=>S.H>=coldTh(),hide:()=>HIDES[S.hideSpot][0],job:()=>JOB[S.job],
 meta:()=>meta,saveMeta,K,TS};
const npcName=id=>NPC[id]?NPC[id].name:'';
async function talkG(n){
 const d=n.d,id=n.id;S.talked[id]=(S.talked[id]||0)+1;if(!n.mv)n.dir=[3,2,1,0][P.dir];
 const cold=S.H>=coldTh()&&!d.warm,tr=tier();
 if(d.talk){if((await d.talk(G,n,cold))===false)return}
 else await say(n.name,cold?(d.cold||'……'):((d.ld&&d.ld[S.day-1])||d.l[tr]));
 const r=S.rum[id];if(r&&!cold){await say(n.name,r.t);note(r.k+'_'+id,`${d.role}の話：${r.n}`)}
 if(d.hint==='hide'&&tr>=1&&!cold){const nm=HIDES[S.hideSpot][0];await say(n.name,(d.hintTxt||'昔から、いざというときは「{H}」に逃げこめって言われてるんだ。').replace('{H}',nm));note('hidehint',`${d.role}の話：いざというときの逃げ場は「${nm}」`)}
 if(cold&&!d.coldOK)return;
 const O=[];
 if(perk('detective')&&r&&!cold&&!S.use['lie_'+id])O.push(['今の話が本当か見極める（心理学）',async()=>{S.use['lie_'+id]=1;const c2=await check('心理学');if(c2.ok){const f=!!r.fake;await say('',f?'……どこか、ちぐはぐだ。この人は、自分で見たのではない話を、見たように話している。':'嘘は言っていない。この人は、自分の目で見たことを話している。');note('lie_'+r.k,`【見極め】${d.role}の話「${r.n}」は${f?'怪しい':'本当らしい'}`)}else await say('','本当かどうか、わからなかった。')}]);
 for(const tp of d.topics||[]){const key='tp_'+id+'_'+tp.id;if(!tp.daily&&tp.once!==false&&S.F[key])continue;if(tp.daily&&S.use[key])continue;if(tp.when&&!tp.when(G,S))continue;
  O.push([typeof tp.label==='function'?tp.label(G,S):tp.label,async()=>{if(tp.daily)S.use[key]=1;else if(tp.once!==false)S.F[key]=1;await tp.run(G,n)}])}
 if(d.food&&!S.use.food)O.push(['食べ物を分けてもらう',async()=>{S.use.food=1;give('can');await say(n.name,d.foodTxt||'こんなものしかないけど、持っていきな。');await say('','缶詰を手に入れた。')}]);
 if(d.sed&&!S.use.sed)O.push(['鎮静剤をもらう',async()=>{S.use.sed=1;give('sedative');await say(n.name,'一日一錠までですよ。');await say('','鎮静剤を手に入れた。')}]);
 if(d.doc){
  if(S.day===7&&(perk('medic')||perk('psy')))O.push(['最後まで、ここで人々を看る',async()=>{await say(n.name,'……君も、残るのか。ありがとう。');await ending('lastround')}]);
  if(!S.use.psy)O.push(['話を聞いてもらう（精神分析）',async()=>{S.use.psy=1;await spend(30);await say(n.name,'座りなさい。少し、話をしよう。');if(rnd(100)<55){const v=dice(1,3);gainSan(v);await say('',`気持ちが、少し落ち着いた。（SAN +${v}）`)}else await say('','話しても、胸のざわつきは消えなかった。')}]);
  if(perk('chart')&&!S.F.chart)O.push(['カルテを見せてもらう',async()=>{S.F.chart=1;await say(n.name,'同業の方なら、まあいいでしょう。');const r2=await check('医学');if(r2.ok){await say('',`カルテの片隅に、気になる記録があった。\n「${BB().ch}」`);note('chart','カルテの記録：'+BB().ch)}else await say('','専門外の検査記録が多く、読み取れなかった。')}]);
  if(!S.F.medOK&&!perk('medic'))O.push(['薬品を分けてほしいと頼む',async()=>{const r2=await check('説得');if(r2.ok){S.F.medOK=1;await say(n.name,d.medTxt||'……わかった。薬品庫のものを使いなさい。')}else await say(n.name,'すまないが、患者の分で手一杯だ。')}]);
 }
 const V=SC.vehicle;
 if(V&&V.helper===id&&!S.F.vhelp&&S.day>=3&&V.parts.some(k=>S.items[k]))O.push([V.helpAsk||'修理を手伝ってほしい',async()=>{S.F.vhelp=1;await say(n.name,V.helpTxt||'部品を集めてきたのか。……いいだろう、修理のときは手を貸す。');note('vhelp',`${d.role}が${V.name}の修理を手伝ってくれる`)}]);
 const RS=SC.rescue;
 if(RS&&RS.perm===id&&(!RS.need||S.F[RS.need])&&!S.R.heli&&S.day<=5)O.push([RS.ask||'救助を呼んでほしいと頼む',async()=>{let ok=perk('cop');if(!ok)ok=(await check(best(['説得','法律']))).ok;if(ok){await say(n.name,RS.permTxt||'……わかった。こちらから話を通そう。');await heliOK()}else await say(n.name,RS.denyTxt||'よそ者に、それは任せられない。')}]);
 await menuChoice(O);
}
async function enterG(b){
 if(b.enter&&SC.use[b.enter]){if((await SC.use[b.enter](G,b))===false)return}
 const L=b.lock;
 if(L&&!S.F[L.flag]&&!(L.perk&&perk(L.perk))&&!(L.okFlag&&S.F[L.okFlag])){
  await say('',L.txt||'鍵がかかっている。');
  if(L.key&&S.items[L.key]){S.F[L.flag]=1;await say('',L.keyTxt||`${IT[L.key].n}で、扉が開いた。`)}
  else{const O=[];
   if(L.pick!==false)O.push(['鍵開けを試す',async()=>{await spend(30);const r=await check('鍵開け');if(r.ok){S.F[L.flag]=1;if(L.theft)hostile(L.theft,`${SC.folk}の目が厳しくなった`,1);await say('','カチリ、と錠が外れた。')}else await say('','開かない。')}]);
   if(perk('body')&&L.force!==false)O.push(['力ずくでこじ開ける',async()=>{if(await force()){S.F[L.flag]=1;hostile(10,`${SC.folk}の目が厳しくなった`,1);await say('','錠がねじ切れた。……派手な音がした。')}else await say('','びくともしない。')}]);
   await menuChoice(O)}
  if(!S.F[L.flag])return}
 if(!b.to){if(b.txt)await say('',b.txt);return}
 const m=MAPS[b.to];warp(b.to,m.entry[0],m.entry[1],3);
}
async function stockG(o){
 const it=o.item,pool=o.pool||it,once=!!o.once;
 if(once?S.F['got_'+o.id]:((S.stock[pool]??0)<=0)){await say('',o.empty||'もう何も残っていない。');return}
 if(o.txt)await say('',o.txt);
 const allowed=(o.perm&&S.F[o.perm])||(o.perk&&perk(o.perk));
 if(o.check&&!allowed&&!S.F['chk_'+o.id]){await spend(20);const r=await check(o.check);if(!r.ok){await say('',o.fail||'見つからなかった。');return}S.F['chk_'+o.id]=1}
 const own=o.own?NPC[o.own]:null;let theft=0;
 if(own&&!allowed){
  if(present(own)&&own.map===S.map){
   if(S.H<coldTh()){if(S.use['g_'+o.id]){await say(own.name,o.limitTxt||'今日はもう、それで勘弁してくれ。');return}S.use['g_'+o.id]=1;await say(own.name,o.giveTxt||'持っていきな。')}
   else if(S.items.cash){await say(own.name,'……あんたに渡すものはないよ。');const c2=await choose(['金を払う（現金を一束）','あきらめる']);if(c2)return;take('cash')}
   else{await say(own.name,o.denyTxt||'……それに触るな。');return}}
  else{const c=await choose([o.stealTxt||'黙って持っていく','やめておく']);if(c)return;theft=o.theft??10}
 }else if(o.theft&&!allowed){const c=await choose([o.stealTxt||'持っていく','やめておく']);if(c)return;theft=o.theft}
 else if(o.ask!==false&&!own){const c=await choose([o.takeLbl||'持っていく','やめておく']);if(c)return}
 const n=once?(o.n||1):Math.min(o.n||1,S.stock[pool]??1);
 if(once)S.F['got_'+o.id]=1;else S.stock[pool]-=n;
 give(it,n);await spend(o.time||15);
 if(theft)hostile(theft,`${SC.folk}の目が厳しくなった`,1);
 await say('',`${IT[it].n}を${n>1?n+'つ':''}手に入れた。${once?'':`（残り${S.stock[pool]}）`}`);
 if(o.note)note('st_'+o.id,o.note);
 if(o.after&&SC.use[o.after])await SC.use[o.after](G,o);
}
async function craftG(o){
 const rs=o.r.map(k=>(SC.recipes&&SC.recipes[k])||K.RECIPES[k]).filter(Boolean);
 const O=[];for(const r of rs){const need=Object.entries(r.need||{});if(r.flag&&!S.F[r.flag])continue;if(need.every(([k,v])=>(S.items[k]||0)>=v)&&!(r.one!==false&&r.out!=='acid'&&r.out!=='serum'&&S.items[r.out]))O.push([`${IT[r.out].n}を作る${need.length?'（'+need.map(([k,v])=>IT[k].n+v).join('・')+'）':''}`,async()=>{await spend(r.t||60);const c2=await check(best(r.sk));if(c2.ok){for(const[k,v]of need)take(k,v);give(r.out);await say('',r.ok)}else{if(r.lose)take(r.lose);await say('',r.ng)}}])}
 if(!O.length){await say('',o.txt0||'作業台だ。材料があれば、何か作れそうだ。');return}
 await say('',o.txt||'作業台だ。何を作る？');await menuChoice(O);
}
async function repairG(o){
 if(S.F[o.flag]){await say('',o.done||'もう直してある。');if(o.then&&SC.use[o.then])await SC.use[o.then](G,o);return}
 await say('',o.txt||'壊れている。');
 if(o.need){const miss=Object.entries(o.need).filter(([k,v])=>(S.items[k]||0)<v);if(miss.length){await say('',`直すには、${miss.map(([k])=>IT[k].n).join('、')}が要る。`);return}}
 const c=await choose([o.lbl||'修理してみる','やめておく']);if(c)return;
 await spend(o.t||60);const r=await check(best(o.sk||['機械修理','電気修理']));
 if(r.ok){S.F[o.flag]=1;if(o.need)for(const[k,v]of Object.entries(o.need))take(k,v);await say('',o.ok||'直った。');note('rp_'+o.flag,o.note||(o.ok||'直した'))}else await say('',o.ng||'うまくいかない。');
}
async function vehicleG(o){
 const V=SC.vehicle;
 if(S.R.veh){if(S.day===7){const c=await choose([V.go||'ここを出る','まだやめておく']);if(c===0)return departG();return}await say('',V.wait||`修理した${V.name}だ。……出るなら、七日目だ。`);return}
 await say('',V.txt||`壊れた${V.name}だ。`);
 const need=V.parts.filter(k=>!S.items[k]);
 if(need.length){await say('',`修理には、${need.map(k=>IT[k].n).join('、')}が足りない。`);note('veh',`${V.name}の修理には${V.parts.map(k=>IT[k].n).join('・')}が要る`);return}
 const c=await choose(['修理する','やめておく']);if(c)return;
 await spend(60);const r=await check(best(V.sk||['機械修理','運転']),S.F.vhelp?25:0);
 if(r.ok){for(const k of V.parts)take(k);S.R.veh=1;await say('',V.ok||'エンジンがかかった。……これで、ここを出られる。');note('vehfix',`${V.name}を修理した。七日目に出られる`)}
 else await say('','うまくいかない。もう少しで、何かがわかりそうなのに。');
}
async function departG(){const V=SC.vehicle,t1=SC.tier===1;await say('',V.depart||`あなたは${V.name}に乗りこんだ。`);
 if(ng('v')){if(t1&&perk('sea')){await say('','海が、山のように盛り上がる。あなたは舵を握りしめた。');const r=await check('操縦');if(r.hard)await ending('stormrun');await say('','……舵が、きかない。')}
  if(!t1&&perk('driver')){await say('','目の前で、道が裂けた。あなたはとっさにハンドルを切った。');const r=await check('運転');if(r.hard)await ending('escape');await say('','……間に合わない。')}
  await ending(t1?'sink':'wreck',t1?BB().sink:(BB().wreck||BB().sink))}
 await ending(t1?'ship':'escape')}
async function rescueG(o){
 const RS=SC.rescue;
 if(S.R.heli){await say('',`救助はもう要請してある。七日目の正午、${RS.place}だ。`);return}
 if(S.day>5){await say('',RS.late||'「救助の手配は、もう間に合わない」');return}
 if(o.flag&&!S.F[o.flag]){await say('',o.txt||'壊れていて、雑音しか出ない。');const c=await choose(['修理してみる','やめておく']);if(c)return;
  await spend(60);const r=await check(best(o.sk||['電気修理','電子工学']));if(r.ok){S.F[o.flag]=1;await say('',o.ok||'雑音の向こうに、人の声が聞こえた。……直った。');note('rsfix',o.note||'救助を呼べる機械を直した（5日目まで）')}else{await say('','どこが悪いのか、わからない。');return}
  if((o.perm!==undefined?o.perm:RS.perm)){await say('',`${npcName(o.perm!==undefined?o.perm:RS.perm)}に頼めば、救助を呼んでもらえる。`);return}}
 else if(o.txt2)await say('',o.txt2);
 const perm=o.perm!==undefined?o.perm:RS.perm;
 if(perm&&!perk('cop')){await say('',o.permTxt||`勝手には使えない。${npcName(perm)}に頼もう。`);return}
 const c=await choose([RS.call||'救助ヘリを要請する','やめておく']);if(c)return;
 await spend(30);const r=await check(best(o.useSk||['電子工学','図書館']));if(r.ok)await heliOK();else await say('','うまく使えない。');
}
async function relicG(o){
 if(S.F['took_'+o.item]||S.items[o.item]){await say('',o.gone||'そこには、もう何もない。');return}
 await say('',o.txt);
 if(o.own&&NPC[o.own]&&present(NPC[o.own])&&NPC[o.own].map===S.map){await say(npcName(o.own),o.ownTxt||'触るでない。');return}
 if(o.need&&SC.use[o.need]&&!(await SC.use[o.need](G,o)))return;
 const c=await choose([o.takeLbl||'持ち出す','やめておく']);if(c)return;
 S.F['took_'+o.item]=1;give(o.item);if(o.theft!==0)hostile(o.theft??20,`${SC.folk}の目が厳しくなった`,1);
 await say('',o.takeTxt||`${IT[o.item].n}を手に入れた。`);note('relic_'+o.item,o.note||`${IT[o.item].n}を持ち出した`);
}
async function puzzleG(o){
 if(S.F[o.done]){await say('',o.after||'もう解いてある。');if(o.again&&SC.use[o.again])await SC.use[o.again](G,o);return}
 if(o.block&&NPC[o.block]&&present(NPC[o.block])&&NPC[o.block].map===S.map){await say(npcName(o.block),o.blockTxt||'触るな。');return}
 await say('',o.txt);
 if(o.hint&&(perk('scholar')||perk('occult')))await say('',o.hint);
 const c=await choose([o.lbl||'試してみる','やめておく']);if(c)return;
 const v=await puzzle({title:o.title,mode:o.mode,n:o.n,opts:o.opts});if(v==null)return;
 const ans=S.pz[o.key],ok=Array.isArray(ans)?v===ans.join(','):v===String(ans);
 if(ok){S.F[o.done]=1;tone(880,.2,'sine',.15);if(o.open)G.open(o.open[0],o.open[1],o.open[2]);await say('',o.ok||'……開いた。');
  const rw=o.reward||{};if(rw.items){for(const[k,v2]of Object.entries(rw.items))give(k,v2);await say('',`${Object.entries(rw.items).map(([k,v2])=>IT[k].n+(v2>1?'×'+v2:'')).join('、')}を手に入れた。`)}
  note('pz_'+o.done,o.note||'謎を解いた');for(const dd of rw.docs||[])await readDoc({doc:dd});if(rw.fn&&SC.use[rw.fn])await SC.use[rw.fn](G,o)}
 else{tone(160,.35,'square',.1);await say('',o.ng||'……何も起きない。');if(o.ngFn&&SC.use[o.ngFn])await SC.use[o.ngFn](G,o)}
}
async function doorG(o){
 if(o.open||(o.flag&&S.F[o.flag]))return;
 if(o.pz)return puzzleG(Object.assign({done:o.flag,open:[o.mid,o.x,o.y]},o.pz));
 if(o.fn&&SC.use[o.fn])return SC.use[o.fn](G,o);
 if(o.key&&S.items[o.key]){G.open(o.mid,o.x,o.y);await say('',o.keyTxt||`${IT[o.key].n}が合った。扉が開いた。`);return}
 await say('',o.txt||'扉は閉ざされている。');
 const O=[];
 if(o.pick)O.push(['鍵開けを試す',async()=>{await spend(30);const r=await check('鍵開け');if(r.ok){G.open(o.mid,o.x,o.y);await say('','錠が外れた。')}else await say('','開かない。')}]);
 if(o.force&&perk('body'))O.push(['力ずくで開ける',async()=>{if(await force()){G.open(o.mid,o.x,o.y);if(o.theft)hostile(o.theft,`${SC.folk}の目が厳しくなった`,1);await say('','扉が、はじけ飛んだ。……大きな音がした。')}else await say('','びくともしない。')}]);
 await menuChoice(O);
}
async function altarG(o){
 const SL=SC.seal;await say('',SL.txt||'祭壇だ。');
 const O=[],has=SL.relics.every(k=>S.items[k]);
 if((S.known||S.day===7)&&has&&!S.F.sealTried)O.push([SL.lbl||'祭具を据え、祈る',sealG]);
 else if(has&&!S.F.sealTried)await say('','……祈るには、眠れるものの名を知らなければならない気がする。');
 if(S.day===7&&(perk('occult')||perk('scholar'))&&S.docs.length>=8)O.push(['眠れるものの夢を覗く',async()=>{await say('','あなたは祭壇に額をつけ、目を閉じた。');await ending('abyss')}]);
 if(SC.use.altarOpts)await SC.use.altarOpts(G,O);
 if(O.length){await menuChoice(O);if(S.F.sealTried)return}
 await siteMenu('altar',true);
}
async function sealG(){const SL=SC.seal;S.F.sealTried=1;
 await say('',SL.pray||'祭具を据え、祈りの言葉を唱えた。');
 if(!SL.frags.every(d=>S.docs.includes(d))){await say('','……何も起きない。祈りの言葉も作法も、あなたはすべては知らなかった。');await sanLoss(dice(1,6),'祈りが届かなかった');return}
 await say('',`胸の内で、その名を思い浮かべる。――${BB().n}。`);
 const r=await check('オカルト',perk('faith')?50:30);
 if(r.ok){if(SC.use.sealed)await SC.use.sealed(G);await ending('seal')}
 await say('','言葉が途切れた。地の底から、怒りに満ちた唸りが返ってくる。');await sanLoss(dice(1,10),'祈りの失敗');
}
async function morningG(dn){
 const Bd=BB(),T2=SC.T||{},hn=SC.host?npcName(SC.host):'';
 if(dn===1&&SC.intro&&!S.F.introSeen){S.F.introSeen=1;await cine(SC.intro,'open',null)}
 await say('',`（${dn}日目　6:00）`);
 if(dn===1){for(const[w,t]of SC.greet||[])await say(w?npcName(w)||w:'',t);await say('','歩いて、話を聞いてみよう。持ち物や、生き残る方法はメニューで確かめられる。')}
 for(const it of Object.keys(S.items))if(S.F['took_'+it]&&!S.F['ntc_'+it]&&IT[it]){S.F['ntc_'+it]=1;hostile(10);await say(hn,(T2.notice||'{I}がなくなったって、えらい騒ぎになってるよ。……まさか、あんたじゃないだろうね？').replace('{I}',IT[it].n))}
 if(SC.morning)await SC.morning(G,dn);
 if(dn===4){await say(hn,T2.oldbook||'古い本が出てきたんだけど、あたしには読めなくてね。あんたなら読めるかい？');await say('',T2.oldbook2||'古びた和綴じの本。異形の挿絵と、見慣れない文字がびっしりと並んでいる。');
  if(perk('occult')||perk('scholar')){const r=await check(perk('occult')?'オカルト':'図書館');if(r.ok){S.known=true;await say('',`……間違いない。ここで起きている異変は、すべてこの記述と一致する。\nここに潜んでいるのは――「${Bd.n}」だ。`);note('known',`古文書から正体を突き止めた：${Bd.n}`)}else await say('','何かがわかりかけたが、肝心なところが読み取れなかった。')}
  else await say('','何が書いてあるのか、まったくわからない。……オカルトや古文書に通じた者なら、読めるのかもしれない。')}
 if(dn===5&&!S.R.heli)await say('',T2.deadline||'防災無線が、ノイズ混じりに鳴った。「……救助の受付は……本日まで……」');
 if(dn===7){S.known=true;await say('','――七日目の朝。');await say('',Bd.rv);note('reveal','正体：'+Bd.n);await sanLoss(dice(1,4),'その姿を見た');if(perk('media'))await photo(true);await say('','生き残る方法は、メニューの「目的」で確かめられる。');for(let i=0;i<2;i++)spawnChaser(Bd.m)}
 if(SC.after)await SC.after(G,dn);
 if(S.H>=70)await say('',T2.glare||`外で、${SC.folk}たちがこちらをじっと見ている。……敵意を、隠そうともしない。`);
}

/* ================= days ================= */
async function startDay(dn){
 S.day=dn;S.min=360;S.duty={};S.use={};S.follow=null;
 resetNPCs();resetPatrols();CH=[];assignRumors();
 if(SC.legacy){S.map='inn';if(dn===1){place(P,8,7);P.dir=3}else{place(P,3,3);P.dir=0}}
 else{const w=dn===1?SC.start:SC.wake;S.map=w.map;place(P,w.x,w.y);P.dir=w.dir||0}
 S.x=P.x;S.y=P.y;fadeOff();hud();writeSave();
 if(dn===1&&!S.F.nameSeen){S.F.nameSeen=1;await cine([`${TIERN[SC.tier]}・${TIERP[SC.tier]}\n\n${SC.name}（${SC.kana||''}）\n\n――${SC.sub||''}`],'open',null)}
 await morning(dn);
}
async function morning(dn){
 if(!SC.legacy)return morningG(dn);
 const B=BB();
 await say('',`（${dn}日目　6:00）`);
 if(dn===1){await say(NPC.okami.name,'いらっしゃい。連絡船は嵐で止まっちまってね、次に来るのは七日後だって。……それまで、うちでゆっくりしていきな。');await say('','島を歩いて、話を聞いてみよう。持ち物や、生き残る方法はメニューで確かめられる。');return}
 if(S.F.statueTaken&&!S.F.statueNoticed){S.F.statueNoticed=1;hostile(15);await say(NPC.okami.name,'お客さん……祠の御神体がなくなったって、長老さまがえらい剣幕でね。まさか、あんたじゃないだろうね？')}
 if(S.items.relic&&!S.F.relicNoticed){S.F.relicNoticed=1;hostile(10);await say('','窓の外で、島民たちが言い争っている。「鈴が……」という声が聞こえた。')}
 if(dn===4){
  await say(NPC.okami.name,'お客さん、蔵の奥からこんなものが出てきたんだよ。あたしには読めなくてね。');
  await say('','古びた和綴じの本。異形の挿絵と、見慣れない文字がびっしりと並んでいる。');
  if(perk('occult')||perk('scholar')){const r=await check(perk('occult')?'オカルト':'図書館');if(r.ok){S.known=true;await say('',`……間違いない。島で起きている異変は、すべてこの記述と一致する。\nこの島に潜んでいるのは――「${B.n}」だ。`);note('known',`古文書から正体を突き止めた：${B.n}`)}else await say('','何かがわかりかけたが、肝心なところが読み取れなかった。')}
  else await say('','何が書いてあるのか、まったくわからない。……オカルトや古文書に通じた者なら、読めるのかもしれない。');
 }
 if(dn===5&&!S.R.heli)await say('','防災無線が、ノイズ混じりに鳴った。「……本土との……救助の受付は……本日まで……」');
 if(dn===6)await say(NPC.okami.name,'お客さん、今夜は集会所に近づいちゃいけないよ。……祭りがあるんだ。');
 if(dn===5&&!S.F.letter){S.F.letter=1;await say('','荷物の底から、この島に来るきっかけになった依頼の手紙が出てきた。何気なく読み返して、手が止まる。');await say('','差出人の名前は「海老原」。……集会所の長老と、同じ名字だ。');note('letter','依頼の手紙の差出人は「海老原」――長老と同じ名字')}
 if(dn===7){S.known=true;await say('','――七日目の朝。');await say('',B.rv);note('reveal','正体：'+B.n);await sanLoss(dice(1,4),'その姿を見た');if(perk('media'))await photo(true);await say('','生き残る方法は、メニューの「目的」で確かめられる。');for(let i=0;i<2;i++)spawnChaser(B.m)}
 if(S.H>=70)await say('','民宿の外で、島民たちがこちらをじっと見ている。……敵意を、隠そうともしない。');
 if(S.job==='sol'&&dn<7)await say('','（職務：正午までに兵舎で上官に点呼、15時以降に通信塔の見回り報告）');
}
async function noonEvent(){
 const d=S.day,tr=d<=2?0:d<=4?1:2;let key=S.boss;
 if(Math.random()<[.5,.4,.3,0,0,0][d-1])key=S.decoys[rnd(S.decoys.length)];
 const e=BOSSES[key].tr[tr];if(BOSSES[key].quake&&!RM)shake=.6;
 await say('',e[0]);note('noon'+d,'昼の出来事：'+e[1]);if(perk('media'))await photo(false);
}
async function photo(boss){const c=await choose([boss?'その姿を写真に撮る（写真術）':'写真に撮る（写真術）','撮らない']);if(c)return;const r=await check('写真術');if(r.ok){if(boss)S.F.bossPhoto=1;else S.F.photos=(S.F.photos||0)+1;tone(1400,.05,'square',.08);await say('','カシャッ――シャッターを切った。');note('photo'+(boss?'b':S.day),boss?'ボスの姿を撮影した':`異変を撮影した（${S.F.photos}枚目）`)}else await say('','手が震えて、うまく撮れなかった。')}
async function day7noon(){
 const B=BB();await say('','正午。');
 if(S.R.heli)await say('',SC.legacy?'東の空から、ローター音が近づいてくる。救助ヘリが、東の広場に降りていく！（15時まで待ってくれる）':(SC.rescue.arrive||`ローター音が近づいてくる。救助ヘリが、${SC.rescue.place}に降りていく！（15時まで待ってくれる）`));
 await say('',`${B.n}の気配が、「${SITES[kf(B).site]}」のあたりで、いちばん濃くなった。`);
 if(SC.noon7)await SC.noon7(G);
}
async function endDay(kind){
 const T2=SC.T||{};
 if(kind==='late')await say('',SC.legacy?'急に、ひどい眠気が襲ってきた。あなたは這うように民宿へ戻り、倒れこんだ。':(T2.late||`急に、ひどい眠気が襲ってきた。あなたは這うように${SC.homeName||'宿'}へ戻り、倒れこんだ。`));
 if(S.day===7)return ending('doom',BB().doom);
 if(SC.night){const r=await SC.night(G,S.day);if(r==='stop')return}
 if(S.job==='sol'&&SC.legacy){let p=0;if(!S.duty.roll)p+=25;if(!S.duty.patrol)p+=15;if(p){S.watch+=p;await say('',`職務を怠った。基地での監視が厳しくなる。（監視度 +${p}）`)}}
 fadeOn();await wait(700);
 const hm=SC.legacy?'民宿':(SC.homeName||'宿');
 if(S.H>=70&&S.day>=4&&perk('street')){await say('',`あなたは${hm}には戻らず、物陰で夜を明かした。……遠くで、${hm}の戸が叩き破られる音がした。`);await sanLoss(1,'野宿')}
 else if(S.H>=70&&S.day>=4&&(S.day>=6||Math.random()<.5)){await say('','深夜。戸を叩く音で目が覚めた。……ひとつではない。');await say('',SC.legacy?'「よそ者を出せ」――松明の明かりが、障子を赤く染めている。':(T2.mobNight||'「よそ者を出せ」――いくつもの明かりが、窓を赤く染めている。'));return ending('mob')}
 const d=S.day,tr=d<=2?0:d<=4?1:2;let key=S.boss;
 if(Math.random()<[.3,.2,0,0,0,0][d-1])key=S.decoys[rnd(S.decoys.length)];
 const e=BOSSES[key].tr[tr];
 await say('','――その夜。');await say('',e[2]);note('night'+d,'夜の出来事：'+e[3]);
 await sanLoss(tr+1,'眠れぬ夜');
 S.hp=Math.min(S.hpMax,S.hp+1);
 await startDay(d+1);
}
function timeTriggers(){
 const d=S.day,F=S.F;
 if(!busy&&d>=3&&S.min>=1230&&S.map!=='world'&&!MAPS[S.map].dark&&!F['peek'+d]&&Math.random()<.0005){F['peek'+d]=1;return run(async()=>{await scare(curFace(BB().m));await say('','……窓の外に、何かがいた。');await sanLoss(1,'窓の外の何か')})}
 if(d===7&&S.min>=720&&!F.d7noon){F.d7noon=1;return run(day7noon)}
 if(d<7&&S.min>=780&&!F['noon'+d]){F['noon'+d]=1;return run(noonEvent)}
 if(d>=6&&S.min>=900&&!F['aft'+d]){F['aft'+d]=1;spawnChaser(BB().m)}
 if(S.H>=90&&d>=5&&S.min>=540&&!F['dmob'+d]){F['dmob'+d]=1;spawnChaser('mob')}
 if(S.min>=1080&&!F['eve'+d]){F['eve'+d]=1;return run(()=>say('',`日が傾いてきた。……夜の${SC.place}を出歩くのは、やめておいたほうがいい。`))}
 if(SC.timer){const fn=SC.timer(G,d,S.min);if(fn)return run(fn)}
 if(S.min>=1200&&!F['night'+d]){F['night'+d]=1;const n=[0,0,1,1,2,2,3][d-1];for(let i=0;i<n;i++)spawnChaser(BB().m);if(S.H>=70&&d>=3){spawnChaser('mob');spawnChaser('mob')}if(n||S.H>=70)return run(()=>say('','夜が来た。……どこかで、何かが動き出した気配がする。'))}
 if(d===7&&S.min>=900&&S.R.heli&&!F.heliGone){F.heliGone=1;return run(()=>say('','遠くで、ヘリのローター音が遠ざかっていった。'))}
 if(S.min>=1320){S.min=1320;return run(()=>endDay('late'))}
}

/* ================= chasers & patrols ================= */
function spawnChaser(kind){
 const m=MAPS.world;
 const mz=SC.mobZone||[20,20,50,34];
 for(let i=0;i<300;i++){const x=2+rnd(m.w-4),y=2+rnd(m.h-4);if(!walkable('world',x,y))continue;if(S.map==='world'&&Math.abs(x-P.x)+Math.abs(y-P.y)<14)continue;if(kind==='mob'&&!(x>=mz[0]&&x<=mz[2]&&y>=mz[1]&&y<=mz[3]))continue;CH.push({kind,x,y,px:x*TS,py:y*TS,ox:x,oy:y,dir:0,mv:false,prog:0,anim:0,state:'wander',t:0});return}
}
let bfsPrev=null,bfsQ=null;
function bfsStep(sx,sy,tx,ty){
 const m=MAPS.world,W=m.w,H=m.h,N=W*H;if(!bfsPrev){bfsPrev=new Int32Array(N);bfsQ=new Int32Array(N)}bfsPrev.fill(-1);
 const s=sy*W+sx,goal=ty*W+tx;let h=0,t=0;bfsPrev[s]=s;bfsQ[t++]=s;let found=false;
 while(h<t&&h<1800){const cur=bfsQ[h++];if(cur===goal){found=true;break}const cx=cur%W,cy=(cur/W)|0;for(let k=0;k<4;k++){const nx=cx+DIRS[k][0],ny=cy+DIRS[k][1];if(nx<0||ny<0||nx>=W||ny>=H)continue;const ni=ny*W+nx;if(bfsPrev[ni]!==-1)continue;if(ni!==goal&&!terrOK(m,nx,ny))continue;bfsPrev[ni]=cur;bfsQ[t++]=ni}}
 if(!found)return null;let c=goal;while(bfsPrev[c]!==s)c=bfsPrev[c];return[c%W,(c/W)|0];
}
function updChasers(dt){
 const sp=S.day>=6?3.9:3.3,onW=S.map==='world';
 for(const c of CH){
  upd(c,dt,c.kind==='mob'?3.6:sp);
  if(onW&&!busy&&Math.hypot(c.px-P.px,c.py-P.py)<11){const cc=c;run(()=>caught(cc));return}
  if(c.mv)continue;
  const dist=onW?Math.abs(c.x-P.x)+Math.abs(c.y-P.y):99,sight=S.items.light?8:6;
  if(dist<=sight)c.state='chase';else if(dist>13)c.state='wander';
  let st=null;
  if(c.state==='chase')st=bfsStep(c.x,c.y,P.x,P.y);
  if(!st){c.t-=dt;if(c.t>0)continue;c.t=.3+Math.random()*.9;const k=rnd(4);st=[c.x+DIRS[k][0],c.y+DIRS[k][1]]}
  if(terrOK(MAPS.world,st[0],st[1])&&!npcAt('world',st[0],st[1])&&!CH.some(o=>o!==c&&o.x===st[0]&&o.y===st[1])){c.dir=dirTo(c.x,c.y,st[0],st[1]);startMove(c,st[0],st[1])}
 }
}
async function caught(c){
 S.F.lastKind=curFace(c.kind);await scare(S.F.lastKind);
 if(c.kind==='mob'){await say('',`明かりを掲げた${SC.folk}たちに、囲まれた。`);return ending('mob')}
 if(S.items.charm){take('charm');CH=CH.filter(o=>o!==c);await say('',`${MON_NAME[c.kind]}に捕まった――その瞬間、懐の旧神の印が白く光った。`);const v=dice(1,3);gainSan(v);await say('',`それは悲鳴を上げて、闇へ退いていった。（SAN +${v}）`);note('charmuse'+S.day,'旧神の印が眷属を退けた');return}
 if(S.items.pistol||S.items.rifle||S.items.shotgun){await say('',`${MON_NAME[c.kind]}に捕まった！ とっさに${S.items.shotgun?'散弾銃':S.items.rifle?'猟銃':'拳銃'}を構える。`);const r=await check('火器技能');if(r.ok){CH=CH.filter(o=>o!==c);const v=dice(1,3);gainSan(v);await say('',`撃退した。それは闇の向こうへ逃げていった。（SAN +${v}）`);note('repel'+S.day,'眷属を撃退した');return}}
 else if(perk('body')){await say('',`${MON_NAME[c.kind]}に捕まった！`);const r=await check('素手の近接戦技能');if(r.ok){CH=CH.filter(o=>o!==c);spawnChaser(c.kind);await say('','力まかせに振りほどき、突き飛ばした。');return}}
 const dmg=dice(S.day>=6?2:1,6);S.hp=Math.max(0,S.hp-dmg);if(!RM)shake=.5;hud();
 await say('',`${GRAB[c.kind]||MON_NAME[c.kind]+'に捕まった！'}（HP −${dmg}）`);
 if(S.hp<=0)return ending('eaten');
 await sanLoss(dice(1,4),'襲われた');
 CH=CH.filter(o=>o!==c);S.min=Math.min(1310,S.min+120);
 await say('','あなたは無我夢中でもがき、振りほどいて走った。どこをどう逃げたのか、覚えていない。');
 if(SC.legacy){warp('inn',3,3,0);await say('','……気がつくと、民宿の布団の中だった。');await say(NPC.okami.name,'玄関の前で倒れてたのよ。泥だらけで、震えてて……いったい、何に会ったの？')}
 else{const w=SC.wake;warp(w.map,w.x,w.y,w.dir||0);await say('',`……気がつくと、${SC.homeName||'宿'}の布団の中だった。`);if(SC.host)await say(npcName(SC.host),(SC.T||{}).caught||'入口の前で倒れてたんだよ。泥だらけで、震えて……いったい、何に会ったの？')}
 await say('','夜も、すっかり更けていた。今夜はもう、外に出ないほうがいい。');
 note('caught'+S.day,`${S.day}日目の夜、${MON_NAME[c.kind]}に襲われた。逃げのびて、${SC.legacy?'民宿':(SC.homeName||'宿')}で目を覚ました`);
}
const GRAB={deep:'ぬめった水かきの手が、あなたの首をつかんだ。魚の顔が、鼻先まで迫る。丸い目は、瞬きひとつしない。',blob:'足もとの闇が盛り上がり、あなたの脚を呑みこんだ。冷たい泥の中で、無数の目が一斉に開いた。',fungus:'背後から、鋏があなたの肩を挟んだ。頭の中に直接、羽音のような声が響く。「ノウ……ヲ……」',shadow:'顔のない影が、音もなく覆いかぶさってきた。冷たい指が、脇腹を這う。……くすぐっている。',invisible:'何もない空間に、首筋をつかまれた。耳元で、くすくすと笑う声。首に、冷たい牙が二つ食いこむ。',flesh:'物陰から伸びた肉の腕が、あなたの腕に絡みついた。触れたところが、じくじくと熱を持ちはじめる。'};Object.assign(GRAB,K.GRAB||{});
function sees(p,r){const m=MAPS[p.map];let x=p.x,y=p.y;const[dx,dy]=DIRS[p.dir];for(let i=0;i<r;i++){x+=dx;y+=dy;if(!WALK.has(K.mapGet(m,x,y))||m.b[y*m.w+x])return false;if(x===P.x&&y===P.y)return true}return false}
function updPatrols(dt){
 for(const p of PAT){upd(p,dt,2.2);if(!p.mv){const tg=p.route[p.ri];if(p.x===tg[0]&&p.y===tg[1])p.ri=(p.ri+1)%p.route.length;else{const nx=p.x+Math.sign(tg[0]-p.x),ny=p.x===tg[0]?p.y+Math.sign(tg[1]-p.y):p.y;p.dir=dirTo(p.x,p.y,nx,ny);if(!(S.map===p.map&&nx===P.x&&ny===P.y))startMove(p,nx,ny)}}}
 if(busy)return;
 if(!SC.legacy){if(SC.guardOK&&SC.guardOK(S))return;for(const p of PAT)if(p.map===S.map&&sees(p,perk('merc')?2:4)){run(()=>spotted(p));return}return}
 if(S.map!=='barrack')return;
 const sol=S.job==='sol',inStore=P.y<=4&&P.x<=9;
 for(const p of PAT)if(p.map==='barrack'&&sees(p,perk('merc')?2:4)&&(!sol||(inStore&&!S.use.spotted))){run(()=>spotted(p));return}
 const o=NPC.officer;if(S.job!=='sol'&&Math.abs(o.x-P.x)+Math.abs(o.y-P.y)<=2)run(()=>spotted(o));
}
async function spotted(p){
 if(!SC.legacy){const g=SC.guard||{};await say(g.name||'警備員',g.stop||'誰だ！ 止まれ！');if(g.fn&&SC.use[g.fn]){const r=await SC.use[g.fn](G,p);if(r===false)return}await ending('caught',g.caught||null)}
 if(S.job==='sol'){if(P.y<=4&&P.x<=9&&!S.use.spotted){S.use.spotted=1;S.watch+=20;await say('見張りの隊員','……備品庫で何をしている？ 上に報告しておくぞ。');await say('','（監視度 +20）')}else if(p.kind==='patrol')await say('見張りの隊員','異常なし、か。……お前も早く持ち場に戻れ。');return}
 await say('見張りの隊員','誰だ！ 止まれ！');await ending('caught');
}

/* ================= endings ================= */
function endList(sc){sc=sc||SC;return sc.legacy?K.ENDINGS:[...(sc.endings||[]),...K.TEND(sc.tier)]}
function fillE(t){return String(t||'').replace(/\{PLACE\}/g,SC.name).replace(/\{P\}/g,SC.place).replace(/\{FOLK\}/g,SC.folk).replace(/\{VEH\}/g,SC.vehicle?SC.vehicle.name:'車')}
async function ending(id,text){
 const L=endList();let E=L.find(e=>e.id===id)||L.find(e=>e.id==='doom');const B=BB();
 const V=L.find(e=>e.base&&e.base.includes(id)&&(!e.jobs||e.jobs.includes(S.job))&&(!e.cond||e.cond(S,G)));
 if(V){E=V;text=null;id=V.id}
 endTalk();
 const x=fillE((SC.endTx&&SC.endTx[id])||E.x);text=text?fillE(text):text;
 const key=SC.id+':'+id,first=!meta.end[key];if(first)meta.end[key]={loop:S.loop,boss:B.n};
 meta.zukan=meta.zukan||{};const newZ=!meta.zukan[S.boss],zk=meta.zukan[S.boss]=meta.zukan[S.boss]||{c:0,e:[]};zk.c++;if(!zk.e.includes(key))zk.e.push(key);
 meta.hist.push({sc:SC.id,loop:S.loop,boss:B.n,job:JOB[S.job].name,end:E.t,day:S.day,notes:S.notes.map(n=>`${n.d}日目　${n.t}`)});saveMeta();clearSave();
 {const pages=[text,...x.split('\n\n')].filter(Boolean),mode=/死亡|人怖/.test(E.k)?'death':/生還|撃破|真エンド|残留/.test(E.k)?'live':'dark';
  const face=id==='mob'?'mob':id==='caught'?(SC.guardFace||'soldier'):id==='eaten'?(S.F.lastKind||B.m):mode==='death'?bossFace(B,S.boss):null;
  await cine(pages,mode,face)}
 fadeOn();
 const decoys=S.decoys.map(k=>BOSSES[k].n).join('、'),got=L.filter(e=>meta.end[SC.id+':'+e.id]).length;
 endEl.innerHTML=`<p class="kind">${esc(E.k)}${first?'　<b>NEW</b>':''}</p><h2>${esc(E.t)}</h2>${newZ?`<p class="ok">怪異図鑑に「${esc(B.n)}」が登録された</p>`:''}<p class="mute small">${esc(SC.name)}・第${S.loop}周・${esc(JOB[S.job].name)}・${S.day}日目　この舞台の結末 ${got}/${L.length}</p><details><summary>答え合わせ</summary><p>${esc(SC.name)}に潜んでいたのは<b>${esc(B.n)}</b>。偽の予兆を見せていたのは、${esc(decoys)}。</p></details><button type="button" class="big" id="toTitle">タイトルへ</button><button type="button" class="big alt" id="toZk">図鑑を見る</button>`;
 ov='end';showOv(endEl);hud();
 $('#toTitle').onclick=()=>{fadeOff();showTitle()};$('#toZk').onclick=()=>{menuTab='zukan';openMenu(true)};
 throw'OVER';
}

/* ================= overlays & menu ================= */
function showOv(el){[titleEl,endEl].forEach(e=>e.hidden=e!==el);if(!el)focusGame()}
function focusGame(){try{const f=$('#frame').getBoundingClientRect(),pd=$('.pad').getBoundingClientRect();if(f.top<0||pd.bottom>innerHeight+2||(matchMedia('(pointer:coarse)').matches&&f.top>12))$('main.game').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})}catch(e){}}
function allEndCount(){let got=0,tot=0;for(const id of K.SCORDER){const sc=K.SCN[id],L=endList(sc);tot+=L.length;got+=L.filter(e=>meta.end[id+':'+e.id]).length}return[got,tot]}
const grayCount=()=>Object.keys(meta.docs).filter(k=>/:gray$/.test(k)).length;
/* アクセス計測（公開ページだけ。gtag がないところでは何もしない） */
const TIERK={1:'island',2:'village',3:'city'};
function track(mode){try{if(window.gtag&&SC)gtag('event','play_abyss',{mode,tier:TIERK[SC.tier],stage:SC.id})}catch(e){}}
const gaNote=()=>window.gtag?'<p class="ga">遊ばれた回数などを、Googleアナリティクスで計測しています。<a href="https://yorimichi-game.github.io/#analytics" target="_blank" rel="noopener">くわしく</a></p>':'';
function showTitle(){
 S=null;ov='title';CH=[];menuOpen=false;menuEl.hidden=true;hud();showOv(titleEl);fadeOff();
 const sv=loadSave(),want=sv?sv.sc:(meta.last||'naru');if(!SC||SC.id!==want)loadSC(want);
 const[eg,et]=allEndCount();
 titleEl.innerHTML=`<h2>深淵ノ七日間</h2><p class="sub2">島・山の集落・都市――十五の七日間</p><p>あなたは、閉ざされた土地に取り残された。助けが来るのは七日後。そこでは、何かが目覚めようとしている。</p><div class="row">${sv?`<button type="button" class="big" id="cont">続きから（${esc(K.SCN[sv.sc].name)}・${sv.day}日目の朝）</button>`:''}<button type="button" class="big${sv?' alt':''}" id="newg">はじめから</button></div><p class="mute small">結末 ${eg}/${et}　資料 ${Object.keys(meta.docs).length}　灰色の頁 ${grayCount()}/15　<button type="button" class="link" id="recs">記録を見る</button></p>${gaNote()}`;
 $('#newg').onclick=()=>{if(sv){titleEl.querySelector('.row').innerHTML=`<p>続きのデータは消えます。よろしいですか？</p><button type="button" class="big" id="yes">はじめから</button><button type="button" class="link" id="no">戻る</button>`;$('#yes').onclick=()=>{clearSave();scSelect()};$('#no').onclick=showTitle}else scSelect()};
 if(sv)$('#cont').onclick=()=>continueGame(sv);
 $('#recs').onclick=()=>{menuTab='ends';openMenu(true)};
}
const TIERD={1:'嵐で連絡船が止まった、海の上の小さな島。島の者は、よそ者に何かを隠している。',2:'土砂崩れや雪崩で道がふさがった、山あいの集落。古い祠と、古い約束が残っている。',3:'封鎖線に囲まれた、都市の一角。表向きは災害か事故。その裏で、何かが処理されようとしている。'};
const playedSet=()=>new Set(Object.keys(meta.end).map(k=>k.split(':')[0]));
const FINAL='kasumi',FINAL_NEED=4;
function finalOpen(){const p=playedSet();p.delete(FINAL);return p.size>=FINAL_NEED}
function tierPool(t){return K.SCORDER.map(id=>K.SCN[id]).filter(sc=>sc.tier===t&&(sc.id!==FINAL||finalOpen()))}
function drawSC(t){
 let pool=tierPool(t);if(pool.length>1)pool=pool.filter(sc=>sc.id!==meta.last);
 const p=playedSet(),fresh=pool.filter(sc=>!p.has(sc.id));
 const from=fresh.length&&Math.random()<.7?fresh:pool;return from[Math.floor(Math.random()*from.length)];
}
function scSelect(){
 const p=playedSet();
 titleEl.innerHTML=`<h2>どこで七日間を過ごすか</h2><p class="mute small">えらべるのは土地の種類だけです。どの舞台になるかは、着くまでわかりません。まだ行っていない舞台が出やすくなっています。</p><div class="scs">${[1,2,3].map(t=>{const all=K.SCORDER.map(id=>K.SCN[id]).filter(sc=>sc.tier===t),L=all.flatMap(sc=>endList(sc).map(e=>sc.id+':'+e.id)),got=L.filter(k=>meta.end[k]).length,seen=all.filter(sc=>p.has(sc.id)).length;
  return`<button type="button" class="sc" data-t="${t}"><b>${TIERP[t]}<small>${TIERN[t]}</small></b><span>${esc(TIERD[t])}</span><em>行った舞台 ${seen}/${all.length}　結末 ${got}/${L.length}</em>${t===3&&!finalOpen()?'<em>最後の舞台は、ほかの舞台で結末を'+FINAL_NEED+'つ見ると現れます</em>':''}</button>`}).join('')}</div><button type="button" class="link" id="back">戻る</button>`;
 titleEl.querySelectorAll('.sc').forEach(bt=>bt.onclick=()=>{const sc=drawSC(+bt.dataset.t);loadSC(sc.id);meta.last=SC.id;saveMeta();jobSelect()});
 $('#back').onclick=showTitle;titleEl.scrollTop=0;
}
function jobSelect(){
 titleEl.innerHTML=`<h2>職業をえらぶ</h2><p class="small">舞台：${TIERN[SC.tier]}・${TIERP[SC.tier]}（どこになるかは、着いてからわかります）</p><p class="mute small">全30職業。職業ごとに6つの技能と、固有の能力・選択肢・エンディングがあります。</p><div class="jobwrap">${K.JOB_CATS.map((c,ci)=>`<h3 class="jcat">${esc(c)}</h3><div class="jobs">${K.JOBS.filter(j=>j.cat===ci).map(j=>`<button type="button" class="job" data-j="${j.id}"><b>${esc(j.name)}</b><span>${esc(j.desc)}</span></button>`).join('')}</div>`).join('')}</div><button type="button" class="link" id="back" style="margin-top:.8em">土地をえらびなおす</button>`;
 titleEl.querySelectorAll('.job').forEach(bt=>bt.onclick=()=>statScreen(JOB[bt.dataset.j]));$('#back').onclick=()=>scSelect();titleEl.scrollTop=0;
}
let rollTok=0;
function statScreen(j){
 const st=rollStats(),hpM=Math.max(4,Math.floor((st.CON+st.SIZ)/10)),tok=++rollTok;let skip=false;
 const KEYS=Object.keys(st),NAMES={STR:'筋力',CON:'体力',SIZ:'体格',DEX:'敏捷',APP:'外見',INT:'知性',POW:'精神',EDU:'教育'};
 titleEl.innerHTML=`<h2>${esc(j.name)}</h2><p class="small">${esc(j.desc)}</p><div class="stats roll">${KEYS.map(k=>`<span id="st_${k}"><i>${k}<em>${NAMES[k]}</em></i><b>－</b></span>`).join('')}</div><div class="derived" id="drv"><span id="d_hp"><i>HP</i><b>－</b></span><span id="d_san"><i>SAN</i><b>－</b></span><span id="d_av"><i>回避</i><b>－</b></span></div><div id="after" hidden><div class="chips">${Object.entries(j.skills).map(([k,v])=>`<span>${esc(k)} ${v}</span>`).join('')}</div><ul class="perks small">${j.perks.map(p=>`<li>${esc(K.PERKS[p])}</li>`).join('')}</ul>${modTxt(j)}<button type="button" class="big" id="go">この能力ではじめる</button><button type="button" class="link" id="reroll">振りなおす</button><button type="button" class="link" id="back">職業をえらびなおす</button></div><p class="mute small" id="skiphint">タップで早送り</p>`;
 const sk=()=>{skip=true};titleEl.addEventListener('pointerdown',sk,{once:true});
 const wait=ms=>new Promise(r=>setTimeout(r,skip||RM?0:ms));
 const land=(el,v,cls)=>{const b=el.querySelector('b');b.textContent=v;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');if(cls)el.classList.add(cls);if(!skip)thump()};
 (async()=>{
  await wait(250);
  for(const k of KEYS){if(tok!==rollTok)return;const el=$('#st_'+k),b=el.querySelector('b');el.classList.add('spin');
   for(let f=0;f<7&&!skip&&!RM;f++){b.textContent=(rnd(16)+3)*5;tone(500+rnd(400),.02,'square',.03);await wait(40)}
   el.classList.remove('spin');land(el,st[k],st[k]>=70?'hi':st[k]<=35?'lo':'');await wait(260)}
  if(tok!==rollTok)return;await wait(150);land($('#d_hp'),hpM);await wait(200);land($('#d_san'),st.POW);await wait(200);land($('#d_av'),Math.floor(st.DEX/2));await wait(250);
  if(tok!==rollTok)return;$('#skiphint').hidden=true;$('#after').hidden=false;
  $('#go').onclick=()=>{rollTok++;newGame(j,st);track('new');ov=null;showOv(null);applyState();run(()=>startDay(1))};$('#reroll').onclick=()=>statScreen(j);$('#back').onclick=()=>{rollTok++;jobSelect()};$('#go').focus({preventScroll:true});
 })();
}
function continueGame(sv){loadSC(sv.sc||'naru');S=sv;track('continue');if(!S.pz)S.pz=SC.pz?SC.pz(rnd,shuf,kj):genPz();ov=null;showOv(null);applyState();place(P,S.x,S.y);P.dir=S.dir||0;hud();run(()=>morning(S.day))}
function openMenu(fromTitle){if(!fromTitle&&(!S||busy||ov))return;menuOpen=true;if(ov==='end')endEl.hidden=true;held=[];renderMenu();menuEl.hidden=false}
function closeMenu(){menuOpen=false;menuEl.hidden=true;if(ov==='end')endEl.hidden=false}
function renderMenu(){
 const tabs=S&&!ov?[['items','持ち物'],['map','地図'],['status','ステータス'],['goal','目的'],['notes','手帳'],['docs','資料'],['zukan','図鑑'],['ends','記録'],['set','設定']]:[['notes','手帳'],['docs','資料'],['zukan','図鑑'],['ends','記録'],['set','設定']];
 if(!tabs.some(t=>t[0]===menuTab))menuTab=tabs[0][0];
 menuEl.innerHTML=`<div class="tabs">${tabs.map(([k,n])=>`<button type="button" class="tab${k===menuTab?' on':''}" data-tab="${k}">${n}</button>`).join('')}</div><div class="tabbody">${tabBody(menuTab)}</div><button type="button" class="big" id="mclose">閉じる</button>`;
 menuEl.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{menuTab=b.dataset.tab;renderMenu()});
 menuEl.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>useItem(b.dataset.use));
 const fa=$('#firstaid');if(fa)fa.onclick=firstAid;
 [['#selfpsy',selfPsy],['#pray',pray],['#divine',divine]].forEach(([q,f])=>{const b=$(q);if(b)b.onclick=f});
 $('#mclose').onclick=closeMenu;
 if(menuTab==='map')drawMiniMap();if(menuTab==='set')bindSet();
}
function useItem(k){if(!S.items[k])return;if(k==='can'){const v=dice(1,3);take('can');S.hp=Math.min(S.hpMax,S.hp+v);toast(`HP +${v}`)}if(k==='sedative'){const v=dice(1,3);take('sedative');gainSan(v);toast(`SAN +${v}`)}hud();renderMenu()}
function firstAid(){const lim=perk('medic')?2:1;if((S.use.aid||0)>=lim){toast(`応急手当は一日${lim}回まで`);return}S.use.aid=(S.use.aid||0)+1;const v=skill('応急手当')+((JOB[S.job].mod||{})['応急手当']||0),r=1+rnd(100);if(r<=v){const h=dice(1,3);S.hp=Math.min(S.hpMax,S.hp+h);toast(`応急手当 ${r}/${v} 成功　HP +${h}`)}else toast(`応急手当 ${r}/${v} 失敗`);hud();renderMenu()}
function selfPsy(){if(S.use.spsy){toast('自己分析は一日一回まで');return}S.use.spsy=1;const v=skill('精神分析'),r=1+rnd(100);if(r<=v){const g2=dice(1,4);gainSan(g2);toast(`精神分析 ${r}/${v} 成功　SAN +${g2}`)}else toast(`精神分析 ${r}/${v} 失敗`);renderMenu()}
function pray(){if(S.use.pray){toast('祈りは一日一回まで');return}S.use.pray=1;const g2=dice(1,3);gainSan(g2);toast(`祈りを捧げた　SAN +${g2}`);renderMenu()}
function divine(){if(S.use.div){toast('占いは一日一回まで');return}S.use.div=1;const B=BB(),t1=SC.tier===1,vn=SC.vehicle?(SC.vehicle.short||SC.vehicle.name):(t1?'海':'道');const pool=[t1?(B.sea?'海から来るものだ':'海から来るものではない'):(B.from||'遠くから来るものだ'),ng('v')?(t1&&SC.legacy?'海の道は閉ざされる':`${vn}の道は閉ざされる`):(t1&&SC.legacy?'海の道は閉ざされない':`${vn}の道は閉ざされない`),ng('r')?'空の道は閉ざされる':'空の道は閉ざされない',ng('h')?'隠れても、見つかる':'息を潜めれば、やり過ごせる','眷属は、'+(MON_DESC[B.m]||'異形だ')];const tx=pool[rnd(pool.length)];note('div_'+S.day,`占い（${S.day}日目）：${tx}`);toast('占いの結果を手帳に書き留めた');renderMenu()}
const modTxt=j=>{const up=Object.entries(j.mod||{}).filter(e=>e[1]>0),dn=Object.entries(j.mod||{}).filter(e=>e[1]<0);return up.length||dn.length?`<p class="small">${up.length?'<b class="ok">得意</b> '+up.map(([k,v])=>esc(k)+'＋'+v).join('、'):''}${up.length&&dn.length?'　':''}${dn.length?'<b class="warn">苦手</b> '+dn.map(([k,v])=>esc(k)+'−'+(-v)).join('、'):''}</p>`:''};
const yes=b=>b?'<b class="ok">済</b>':'<span class="mute">未</span>';
/* ---- 地図（メニュー） ---- */
const MAPC=()=>{const T=K.T,pl=MAPS.world.pal||PALS.def,c={};c[T.SEA]=pl.sea[0];c[T.SAND]=pl.sand[0];c[T.GRASS]=pl.g[0];c[T.PATH]=pl.path[0];c[T.TRAIL]=pl.path[1];c[T.DOCK]='#6a5238';c[T.TREE]=pl.tr[1]||pl.tr[0];c[T.ROCK]='#5c5a56';c[T.CONC]='#7c7a74';c[T.WOOD]='#6a5238';c[T.WALL]='#1e1c1a';c[T.CAVEF]='#3a342c';c[T.CAVEW]='#16120e';c[T.WATER]='#2a5a74';c[T.VOID]='#000';c[T.CLIFF]='#3a3530';c[T.MOUTH]='#000';c[T.PLAZA]='#8c8272';c[T.FIELD]='#5e5a2c';c[T.ROAD]='#3c3c42';c[T.WALKW]='#8a8680';c[T.RAIL]='#4a4440';c[T.BRIDGE]='#7a5a3a';c[T.MTN]='#2c2824';c[T.MUD]='#4a3a2a';c[T.CARPET]='#6a2a2a';return c};
function mapBody(){const m=MAPS.world,bs=(m.build||[]).filter(b=>b.name),here=S.map==='world'?null:bs.find(b=>b.to===S.map),pos=S.map==='world'?[P.x,P.y]:S.wpos;
 const pc=(x,w)=>(x/w*100).toFixed(2)+'%';
 const pins=bs.map((b,i)=>`<span class="pin${b===here?' on':''}" style="left:${pc(b.x+b.w/2,m.w)};top:${pc(b.y+b.h/2,m.h)}">${i+1}</span>`).join('');
 const ar=(m.areas||[]).map(a=>`<span class="arn" style="left:${pc((a[0]+a[2]+1)/2,m.w)};top:${pc((a[1]+a[3]+1)/2,m.h)}">${esc(a[4])}</span>`).join('');
 const me=pos?`<span class="me" style="left:${pc(pos[0]+.5,m.w)};top:${pc(pos[1]+.5,m.h)}" aria-label="現在地"></span>`:'';
 return`<p>いまいる場所：<b class="ok">${esc(place2name())}</b>${S.map!=='world'&&!here?'<span class="small mute">（赤い印は、最後に外にいた場所）</span>':''}</p>
 <div class="mapw"><canvas id="mmap" aria-label="${esc(SC.name)}の地図"></canvas>${ar}${pins}${me}</div>
 <ol class="mleg">${bs.map((b,i)=>`<li${b===here?' class="on"':''}><i>${i+1}</i>${esc(b.name)}</li>`).join('')}</ol>`}
function drawMiniMap(){const cvm=$('#mmap');if(!cvm)return;const m=MAPS.world,s=4,C=MAPC();cvm.width=m.w*s;cvm.height=m.h*s;const q=cvm.getContext('2d');
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const t=m.t[y*m.w+x];q.fillStyle=C[t]||'#333';q.fillRect(x*s,y*s,s,s);if(t===K.T.TREE){q.fillStyle='rgba(0,0,0,.28)';q.fillRect(x*s+1,y*s+2,2,2)}}
 for(const b of(m.build||[])){q.fillStyle=b.roof||'#444';q.fillRect(b.x*s,b.y*s,b.w*s,(b.h-1)*s);q.fillStyle=b.wall||'#888';q.fillRect(b.x*s,(b.y+b.h-1)*s,b.w*s,s);q.fillStyle='#000';q.fillRect(b.door*s+1,(b.y+b.h-1)*s+1,s-2,s-1);q.strokeStyle='rgba(0,0,0,.6)';q.lineWidth=1;q.strokeRect(b.x*s+.5,b.y*s+.5,b.w*s-1,b.h*s-1)}}
function bindSet(){const on=$('#sndOn'),v=$('#sndVol'),val=$('#sndVal'),tr=$('#sndTry');if(!on)return;
 on.onclick=()=>{AU.on=!AU.on;AU.save();AU.apply();renderMenu()};
 v.oninput=()=>{AU.vol=+v.value/100;val.textContent=v.value;AU.apply();AU.save()};
 v.onchange=()=>{if(AU.on&&AU.ready)SE.pick()};
 tr.onclick=()=>{AU.init();if(!AU.on){AU.on=true;AU.save();AU.apply();renderMenu()}SE.door();setTimeout(()=>SE.pick(),350)}}
function tabBody(k){
 if(k==='map')return mapBody();
 if(k==='set')return`<h3 class="hd">音</h3><div class="row"><button type="button" class="use" id="sndOn" aria-pressed="${AU.on}">${AU.on?'音：ON':'音：OFF'}</button><button type="button" class="use" id="sndTry">ためしに鳴らす</button></div>
  <label class="vol" for="sndVol"><span>音量</span><input type="range" id="sndVol" min="0" max="100" step="5" value="${Math.round(AU.vol*100)}"><b id="sndVal">${Math.round(AU.vol*100)}</b></label>
  <p class="small mute">夜の物音・追跡曲・効果音すべての大きさです。OFFにすると完全に消音します。</p>`;
 if(k==='items'){const e=Object.entries(S.items);if(!e.length)return'<p class="mute">何も持っていない。</p>';return`<ul class="inv">${e.map(([id,n])=>`<li><div><b>${esc(IT[id].n)}</b>${n>1?` ×${n}`:''}<br><span class="mute small">${esc(IT[id].d)}</span></div>${IT[id].use?`<button type="button" class="use" data-use="${id}">使う</button>`:''}</li>`).join('')}</ul>`}
 if(k==='status'){const j=JOB[S.job],bar=(v,m,c)=>`<div class="bar"><i style="width:${Math.round(v/m*100)}%;background:${c}"></i></div>`;
  const others=Object.entries(S.sk).filter(([n])=>!(n in j.skills)).sort((a,b)=>b[1]-a[1]);
  return`<p><b>${esc(j.name)}</b>　第${S.loop}周・${S.day}日目</p><p>HP ${S.hp}/${S.hpMax}</p>${bar(S.hp,S.hpMax,'#c0504a')}<p>SAN ${S.san}/${S.sanMax}</p>${bar(S.san,S.sanMax,'#5a8ac0')}<div class="stats">${Object.entries(S.st).map(([a,v])=>`<span><i>${a}</i>${v}</span>`).join('')}</div><h3>職業技能</h3><div class="chips">${Object.entries(j.skills).map(([a,v])=>`<span>${esc(a)} ${v}</span>`).join('')}</div><h3>その他の技能</h3><div class="chips small">${others.map(([a,v])=>`<span>${esc(a)} ${v}</span>`).join('')}</div><h3>${SC.folk}の目</h3><p>${hLabel(S.H)}${S.H>=70?'　<span class="warn">夜は特に危ない</span>':''}</p>${S.job==='sol'&&SC.legacy?`<h3>基地での監視度</h3><p>${S.watch}${S.watch>=50?'　<span class="warn">備品の持ち出しは危険</span>':''}</p>`:''}<h3>固有の能力</h3><ul class="small">${j.perks.map(p=>`<li>${esc(K.PERKS[p])}</li>`).join('')}</ul>${modTxt(j)}<div class="row"><button type="button" class="use" id="firstaid">応急手当（一日${perk('medic')?2:1}回）</button>${perk('psy')?'<button type="button" class="use" id="selfpsy">自分を精神分析（一日一回）</button>':''}${perk('faith')?'<button type="button" class="use" id="pray">祈る（一日一回）</button>':''}${perk('seer')?'<button type="button" class="use" id="divine">占う（一日一回）</button>':''}</div>`}
 if(k==='goal'){if(!SC.legacy)return goalG();const B=BB(),parts=['plug','fuel','belt'].map(p=>`${IT[p].n} ${S.items[p]||S.R.boat?'<b class="ok">有</b>':'<span class="mute">無</span>'}`).join('　');
  const placed=Object.entries(S.placed).map(([s,o])=>`${SITES[s]}：${Object.entries(o).map(([i,n])=>IT[i].n+'×'+n).join('、')}`).join('<br>')||'<span class="mute">まだ何も仕掛けていない</span>';
  const fr=['frag1','frag2','frag3'].filter(d=>S.docs.includes(d)).length;
  return`<div class="goal"><h3>船で脱出する</h3><p>${parts}　修理 ${yes(S.R.boat)}</p><p class="mute small">港の小舟を直せば、7日目に出航できる。</p></div>
${S.job==='sol'?`<div class="goal"><h3>自衛官の職務</h3><p>点呼 ${yes(S.duty.roll)}　見回り報告 ${yes(S.duty.patrol)}　監視度 ${S.watch}</p><p class="mute small">正午までに兵舎で上官に点呼、15時以降に通信塔の見回り報告。終われば自由時間。兵舎の通信機でヘリを呼べる（5日目まで）。備品庫は隊員証で開く。${S.day>=6?'六日目の正午までなら、通信機の奥の装置を止められる。':''}</p></div>`:''}<div class="goal"><h3>救助ヘリを呼ぶ</h3><p>救助要請 ${yes(S.R.heli)}${!S.R.heli&&S.day>5?'　<span class="warn">期限切れ</span>':''}</p><p class="mute small">交番の無線か基地の通信機から、5日目までに。7日目の12時〜15時に東の広場へ。</p></div>
<div class="goal"><h3>隠れてやり過ごす</h3><p>隠れ場所 ${S.R.hide?'<b class="ok">'+esc(HIDES[S.hideSpot][0])+'</b>':'<span class="mute">まだ見つけていない</span>'}</p><p class="mute small">7日目の正午までに、隠れ場所へ入る。</p></div>
<div class="goal"><h3>正体に挑む</h3><p>正体 ${S.known?'<b>'+esc(B.n)+'</b>':'<span class="mute">まだわからない</span>'}</p><p class="small">${placed}</p><p class="mute small">正体に合った武器や罠を用意し、7日目の正午以降、それが現れる場所で挑む。準備が足りなければ死ぬ。</p></div>
<div class="goal"><h3>封印する</h3><p>祭文の欠片 ${fr}/3　石像 ${yes(S.items.statue||S.F.statueReturned)}　黒い鈴 ${yes(S.items.relic)}</p><p class="mute small">「眠れるものの名」を知ったうえで、海へ通じる岩屋の祭壇で祈る。祈りは一度きり。</p></div>`}
 if(k==='notes'){
  const cur=S&&!ov?(S.notes.length?[1,2,3,4,5,6,7].filter(d=>S.notes.some(n=>n.d===d)).map(d=>`<h3>${d}日目</h3><ul>${S.notes.filter(n=>n.d===d).map(n=>`<li>${esc(n.t)}</li>`).join('')}</ul>`).join(''):'<p class="mute">まだ何も書き留めていない。</p>'):'';
  const past=meta.hist.slice(-8).reverse().map(h=>`<details><summary>第${esc(h.loop)}周　${esc((K.SCN[h.sc||'naru']||{}).name||'')}（${esc(h.job)}）${esc(h.end||'')}</summary><p class="small mute">正体：${esc(h.boss)}</p><ul>${(Array.isArray(h.notes)?h.notes:[]).map(t=>`<li>${esc(t)}</li>`).join('')}</ul></details>`).join('');
  return(cur?`<h3 class="hd">この周回</h3>${cur}`:'')+(past?`<h3 class="hd">過去の周回</h3>${past}`:'')||'<p class="mute">まだ何もない。</p>'}
 if(k==='docs'){const one=(sc,live)=>{const D=sc.docs,ids=Object.keys(D);return`<p class="mute small">${esc(sc.name)}の資料 ${ids.filter(i=>meta.docs[sc.id+':'+i]).length}/${ids.length}（周回をまたいで残る。この周回で読んでいない資料は、周回ごとに変わる部分がにじんで■■になる）</p>`+ids.map(i=>meta.docs[sc.id+':'+i]?`<details><summary>${esc(D[i].t)}</summary><p class="small" style="white-space:pre-wrap">${esc(docBody(sc,i,live&&S.docs.includes(i)))}</p></details>`:'<p class="mute">？？？</p>').join('')};
  if(S&&!ov)return one(SC,true);
  const h=K.SCORDER.map(id=>K.SCN[id]).filter(sc=>Object.keys(sc.docs).some(i=>meta.docs[sc.id+':'+i])).map(sc=>`<details class="scd"><summary>${TIERN[sc.tier]}・${esc(sc.name)}</summary>${one(sc,false)}</details>`).join('');return h||'<p class="mute">まだ何もない。</p>'}
 if(k==='zukan')return zukanBody();
 if(k==='ends'){const[eg,et]=allEndCount();return`<p class="mute small">結末 ${eg}/${et}</p>`+K.SCORDER.map(id=>K.SCN[id]).sort((a,b)=>a.tier-b.tier||a.no-b.no).map(sc=>{const L=endList(sc),got=L.filter(e=>meta.end[sc.id+':'+e.id]).length;return`<details class="scd"${S&&!ov&&sc===SC?' open':''}><summary>${TIERN[sc.tier]}・${esc(sc.name)}　${got}/${L.length}</summary><ul class="ends">${L.map(e=>meta.end[sc.id+':'+e.id]?`<li><b>${esc(e.t)}</b><span class="tag">${esc(e.k)}</span></li>`:'<li class="mute">？？？？？</li>').join('')}</ul></details>`}).join('')}
 return'';
}

function docBody(sc,i,live){if(sc===SC){if(SC.legacy&&i==='oldmap')return'島の避難壕に赤い丸がつけられた古い地図。印の場所は周回ごとに違う。';return docText(i,live)}const d=sc.docs[i];if(d.f)return d.f(null,meta,G);return d.x.replace(/\{(\w+)\}/g,'■■')}
function goalG(){const B=BB(),V=SC.vehicle,RS=SC.rescue,SL=SC.seal;
 const parts=V.parts.map(p=>`${esc(IT[p].n)} ${S.items[p]||S.R.veh?'<b class="ok">有</b>':'<span class="mute">無</span>'}`).join('　');
 const placed=Object.entries(S.placed).map(([s2,o])=>`${esc(SITES[s2])}：${Object.entries(o).map(([i,n])=>esc(IT[i].n)+'×'+n).join('、')}`).join('<br>')||'<span class="mute">まだ何も仕掛けていない</span>';
 const fr=SL.frags.filter(d=>S.docs.includes(d)).length;
 return`<div class="goal"><h3>${esc(V.goal||V.name+'で出る')}</h3><p>${parts}　修理 ${yes(S.R.veh)}</p><p class="mute small">${esc(V.hint||'')}</p></div>
<div class="goal"><h3>救助ヘリを呼ぶ</h3><p>救助要請 ${yes(S.R.heli)}${!S.R.heli&&S.day>5?'　<span class="warn">期限切れ</span>':''}</p><p class="mute small">${esc(RS.hint||`5日目までに要請し、7日目の12時〜15時に${RS.place}へ。`)}</p></div>
<div class="goal"><h3>隠れてやり過ごす</h3><p>隠れ場所 ${S.R.hide?'<b class="ok">'+esc(HIDES[S.hideSpot][0])+'</b>':'<span class="mute">まだ見つけていない</span>'}</p><p class="mute small">7日目の正午までに、隠れ場所へ入る。</p></div>
<div class="goal"><h3>正体に挑む</h3><p>正体 ${S.known?'<b>'+esc(B.n)+'</b>':'<span class="mute">まだわからない</span>'}</p><p class="small">${placed}</p><p class="mute small">正体に合った武器や罠を用意し、7日目の正午以降、それが現れる場所で挑む。準備が足りなければ死ぬ。</p></div>
<div class="goal"><h3>封印する</h3><p>${esc(SL.fragName||'祭文の欠片')} ${fr}/${SL.frags.length}　${SL.relics.map(k=>`${esc(IT[k].n)} ${yes(S.items[k])}`).join('　')}</p><p class="mute small">${esc(SL.hint||'「眠れるものの名」を知ったうえで、祭壇で祈る。祈りは一度きり。')}</p></div>${SC.goalExtra?SC.goalExtra(G,esc,yes):''}`}
/* ================= input ================= */
function pressA(){if(cineOpen){if(cineKick)cineKick();return}if(menuOpen||ov||pzOpen)return;if(msgState){if(msgState.kind==='say'){if(!msgState.done())msgState.finish();else{const r=msgState.res;msgState=null;r()}}else pick(sel);return}if(!busy&&S&&!P.mv)interact()}
function moveSel(d){SE.tick();if(d===3)sel=(sel+msgState.n-1)%msgState.n;else if(d===0)sel=(sel+1)%msgState.n;mark()}
const KD={ArrowDown:0,KeyS:0,ArrowLeft:1,KeyA:1,ArrowRight:2,KeyD:2,ArrowUp:3,KeyW:3};
addEventListener('keydown',e=>{
 if(pzOpen||cineOpen)return;
 if(e.target&&e.target.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space'))return;
 if(e.code in KD){if(ov||menuOpen)return;e.preventDefault();const d=KD[e.code];if(msgState&&msgState.kind==='choice'){if(!e.repeat)moveSel(d);return}if(!held.includes(d))held.push(d);return}
 if(e.code==='KeyZ'||e.code==='Enter'||e.code==='Space'){if(ov||menuOpen)return;e.preventDefault();if(!e.repeat)pressA()}
 else if(e.code==='KeyX'||e.code==='Escape'||e.code==='KeyC'||e.code==='KeyM'){if(menuOpen)closeMenu();else openMenu()}
});
addEventListener('keyup',e=>{if(e.code in KD){const d=KD[e.code];held=held.filter(x=>x!==d)}});
addEventListener('blur',()=>{held=[]});
document.querySelectorAll('[data-d]').forEach(bt=>{const d=+bt.dataset.d;
 bt.addEventListener('pointerdown',e=>{e.preventDefault();if(msgState&&msgState.kind==='choice'){moveSel(d);return}if(!held.includes(d))held.push(d)});
 const off=()=>{held=held.filter(x=>x!==d)};['pointerup','pointerleave','pointercancel'].forEach(ev=>bt.addEventListener(ev,off));
 bt.addEventListener('contextmenu',e=>e.preventDefault())});
const tap=(id,fn)=>{const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();fn()});el.addEventListener('keydown',e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();fn()}})};
tap('#bA',pressA);tap('#bN',()=>{if(menuOpen)closeMenu();else openMenu()});

/* ================= loop ================= */
function pSpeed(){let s2=SPD;if(perk('athlete'))s2*=1.25;if(perk('brute'))s2*=.9;if(perk('driver')&&S.map==='world'){const t=K.mapGet(MAPS.world,P.ox,P.oy);if(t===T.PATH||t===T.PLAZA)s2*=1.3}return s2}
function update(dt){
 if(shake>0)shake=Math.max(0,shake-dt);
 if(!S||ov)return;
 for(const id in NPC){const n=NPC[id];upd(n,dt,S.follow===id?SPD:2.5)}
 const arrived=upd(P,dt,pSpeed());
 if(menuOpen)return;
 if(arrived&&!busy)onArrive();
 updPatrols(dt);
 if(busy)return;
 updChasers(dt);
 if(busy)return;
 S.min+=dt*MINPS;const mm=Math.floor(S.min);if(mm!==lastMin){lastMin=mm;hud()}
 timeTriggers();if(busy)return;
 wanderT-=dt;const o=NPC.oldman;
 if(wanderT<=0){wanderT=1+Math.random()*1.8;const wb=o.d.wander;if(o.map==='world'&&!o.mv&&S.follow!=='oldman'&&!(S.F.oldDone&&!S.F.oldAngry)){const k=rnd(4),nx=o.x+DIRS[k][0],ny=o.y+DIRS[k][1];if(nx>=wb[0]&&nx<=wb[2]&&ny>=wb[1]&&ny<=wb[3]&&walkable('world',nx,ny)&&!(nx===P.x&&ny===P.y)){o.dir=k;startMove(o,nx,ny)}}}
 if(!P.mv&&held.length){const d=held[held.length-1];P.dir=d;S.dir=d;const nx=P.x+DIRS[d][0],ny=P.y+DIRS[d][1];
  if(walkable(S.map,nx,ny,true)){const ox=P.x,oy=P.y;startMove(P,nx,ny);if(S.follow){const f=NPC[S.follow];if(f.map===S.map){f.dir=d;if(Math.abs(f.x-ox)+Math.abs(f.y-oy)>1||f.mv)place(f,ox,oy);else startMove(f,ox,oy)}}}}
}
const dk=document.createElement('canvas');dk.width=cv.width;dk.height=cv.height;const dc=dk.getContext('2d');
function darkness(m){if(m<420)return .4*(1-(m-360)/60);if(m<960)return 0;if(m<1080)return(m-960)/120*.3;if(m<1200)return .3+(m-1080)/120*.56;return .88}
function draw(t){
 const cw=cv.width,ch=cv.height,m=S&&!(ov==='title')?MAPS[S.map]:MAPS.world;
 if(!m.bg)prerender(m);
 let cx,cy;
 if(S&&ov!=='title'){cx=P.px+8-cw/2;cy=P.py+8-ch/2}else{cx=m.w/2*TS-cw/2+Math.sin(t*.1)*260;cy=m.h/2*TS-ch/2+Math.sin(t*.07)*120}
 const mw=m.w*TS,mh=m.h*TS;
 cx=mw<=cw?(mw-cw)/2:Math.max(0,Math.min(mw-cw,cx));cy=mh<=ch?(mh-ch)/2:Math.max(0,Math.min(mh-ch,cy));
 cx=Math.round(cx);cy=Math.round(cy);
 const sx=shake>0?Math.round((Math.random()-.5)*4):0,sy=shake>0?Math.round((Math.random()-.5)*3):0;
 g.setTransform(1,0,0,1,sx,sy);
 g.fillStyle=m.indoor?'#000':'#163140';g.fillRect(-4,-4,cw+8,ch+8);
 if(cx<0||cy<0)g.drawImage(m.bg,-cx,-cy);else g.drawImage(m.bg,cx,cy,cw,ch,0,0,cw,ch);
 const x0=Math.floor(cx/TS)-1,y0=Math.floor(cy/TS)-1,x1=x0+VW+3,y1=y0+VH+4;
 if(!m.indoor)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(K.mapGet(m,x,y)!==T.SEA||hash(x,y,9)<.8)continue;const ph=(t*.7+hash(x,y,10)*6)%3;if(ph<1.6)R(g,x*TS-cx+3+Math.floor(ph*3),y*TS-cy+7,4,1,'#3a6879')}
 const play=S&&ov!=='title';
 for(const o of m.objs){if(o.x<x0||o.x>x1||o.y<y0||o.y>y1+2)continue;drawObj(g,o,o.x*TS-cx,o.y*TS-cy,t)}
 if(play)for(const p of PAT){if(p.map!==m.id)continue;let x=p.x,y=p.y;const[dx,dy]=DIRS[p.dir];for(let i=0;i<(perk('merc')?2:4);i++){x+=dx;y+=dy;if(!WALK.has(K.mapGet(m,x,y))||m.b[y*m.w+x])break;g.fillStyle='rgba(255,230,140,.13)';g.fillRect(x*TS-cx,y*TS-cy,16,16)}}
 const ents=[];
 for(const id in NPC){const n=NPC[id];if(n.map===m.id&&present(n))ents.push({e:n,f:()=>drawChar(g,n.px-cx,n.py-cy-3,n.dir,n.mv?[1,0,2,0][Math.floor(n.anim)%4]:0,n.d.pal)})}
 if(play){
  for(const p of PAT)if(p.map===m.id)ents.push({e:p,f:()=>drawChar(g,p.px-cx,p.py-cy-3,p.dir,p.mv?[1,0,2,0][Math.floor(p.anim)%4]:0,SC.guardPal||PAT_PAL)});
  if(SC.legacy&&m.id==='hall'&&S.min>=1200&&S.day>=3)for(const[x,y]of[[6,4],[12,4],[7,6],[11,6]])ents.push({e:{py:y*TS},f:()=>drawChar(g,x*TS-cx,y*TS-cy-3,3,0,ISL_PAL)});
  if(m.id==='world')for(const c of CH){const near=Math.abs(c.x-P.x)+Math.abs(c.y-P.y)<=(perk('ghost')?8:4);ents.push({e:c,f:()=>drawMon(g,c.kind,c.px-cx,c.py-cy-3,c.dir,c.mv?[1,0,2,0][Math.floor(c.anim)%4]:0,t,near)})}
  ents.push({e:P,f:()=>drawChar(g,P.px-cx,P.py-cy-3,P.dir,P.mv?[1,0,2,0][Math.floor(P.anim)%4]:0,JOB[S.job].pal)});
 }
 ents.sort((a,b)=>a.e.py-b.e.py);for(const e of ents)e.f();
 if(play&&m.id==='world'){if(S.day===7)drawBig(g,cx,cy,t);if(heliActive())drawHeli(g,cx,cy,t)}
 let a=.5,rad=0;
 if(play){const base=darkness(S.min);a=m.dark?.92:m.indoor?Math.min(.55,base*.6+.06):Math.min(.92,base+Math.max(0,(S.day-3)*.03)+((S.boss==='nightgaunt'||BB().dark)&&S.day>=6?.35:0));rad=(S.items.light?5.5:m.dark?2.4:m.indoor?6:2.8)*TS;
  if(!m.indoor&&S.min>=960&&S.min<1200){g.fillStyle=`rgba(170,80,40,${Math.min(.14,(S.min-960)/600)})`;g.fillRect(0,0,cw,ch)}}
 if(a>0){dc.globalCompositeOperation='source-over';dc.clearRect(0,0,cw,ch);dc.fillStyle=`rgba(5,9,20,${a})`;dc.fillRect(0,0,cw,ch);
  if(play&&a>.2){const px=P.px-cx+8,py=P.py-cy+5;dc.globalCompositeOperation='destination-out';const gr=dc.createRadialGradient(px,py,rad*.25,px,py,rad);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');dc.fillStyle=gr;dc.beginPath();dc.arc(px,py,rad,0,7);dc.fill()}
  g.drawImage(dk,0,0)}
 if(play&&S.san<S.sanMax*.3){g.fillStyle=`rgba(140,10,20,${.12+.06*Math.sin(t*3)})`;g.fillRect(0,0,cw,ch)}
 g.setTransform(1,0,0,1,0,0);
}
let last=0;
function loop(ts){const dt=Math.min(.05,last?(ts-last)/1000:0);last=ts;try{update(dt);draw(ts/1000);AU.tick(dt)}catch(e){console.error(e)}requestAnimationFrame(loop)}
window.__k7={get S(){return S},get cine(){return cineOpen},get AU(){return AU},get meta(){return meta},get MAPS(){return MAPS},get SC(){return SC},loadSC,G,P,NPC,walkable,get pz(){return pzOpen},startDay:d=>run(()=>startDay(d)),warp:(m,x,y)=>{warp(m,x,y,0)},give,get busy(){return busy},pressA,CH:()=>CH,drawFace:(g,k,p,t)=>drawFace(g,k,p,t),drawBg:(g,m,t)=>drawBg(g,m,t,null)};
/* ================= sound ================= */
const AU={on:true,ready:false,chase:0,step:0,ev:6,tk:0,alt:false};
AU.vol=.8;try{AU.on=localStorage.getItem('k7-sound')!=='off';const v=parseFloat(localStorage.getItem('k7-vol'));if(v>=0&&v<=1)AU.vol=v}catch(e){}
AU.gain=()=>AU.on?Math.pow(AU.vol,1.6)*1.15:0;
AU.apply=()=>{if(AU.M&&AC)AU.M.gain.setTargetAtTime(AU.gain(),AC.currentTime,.05)};
AU.save=()=>{try{localStorage.setItem('k7-sound',AU.on?'on':'off');localStorage.setItem('k7-vol',String(AU.vol))}catch(e){}};
AU.init=function(){if(AU.ready)return;const a=audio();if(!a)return;AU.ready=true;
 const G=v=>{const g=a.createGain();g.gain.value=v;return g};
 const mk=(type,f,q)=>{const b=a.createBiquadFilter();b.type=type;b.frequency.value=f;if(q)b.Q.value=q;return b};
 const lfo=(rate,depth,target)=>{const o=a.createOscillator(),g=G(depth);o.frequency.value=rate;o.connect(g);g.connect(target);o.start()};
 const M=G(AU.gain()),cp=a.createDynamicsCompressor();M.connect(cp);cp.connect(a.destination);AU.M=M;
 const b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.nb=b;
 const src=()=>{const s=a.createBufferSource();s.buffer=b;s.loop=true;s.start(0,Math.random()*2);return s};
 const wf=mk('bandpass',420,.8),wm=G(1),wg=G(0);src().connect(wf);wf.connect(wm);wm.connect(wg);wg.connect(M);lfo(.07,.5,wm.gain);lfo(.05,160,wf.frequency);
 const vf=mk('lowpass',520),vm=G(1),vg=G(0);src().connect(vf);vf.connect(vm);vm.connect(vg);vg.connect(M);lfo(.11,.8,vm.gain);
 const df=mk('lowpass',320),dm=G(1),dg=G(0);df.connect(dm);dm.connect(dg);dg.connect(M);lfo(.03,.3,dm.gain);
 [[55,'sine',1],[58.3,'triangle',.7],[110.4,'sine',.25]].forEach(([f,t,v])=>{const o=a.createOscillator(),g=G(v);o.type=t;o.frequency.value=f;o.connect(g);g.connect(df);o.start()});
 const tm=G(1),tg=G(0);tm.connect(tg);tg.connect(df);{const o=a.createOscillator();o.frequency.value=77.8;o.connect(tm);o.start()}lfo(.2,.5,tm.gain);
 const cf=mk('lowpass',900),cg=G(0);cf.connect(cg);cg.connect(M);
 const echo=G(1),dl=a.createDelay(1),fb=G(.35),wet=G(.5);dl.delayTime.value=.33;echo.connect(M);echo.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(M);AU.echo=echo;
 AU.n={wf,wg,vf,vg,dg,tg,cg,cf};setInterval(AU.beat,180);
};
AU.tick=function(dt){if(!AU.ready)return;AU.tk-=dt;if(AU.tk>0)return;AU.tk=.25;const n=AU.n,t=AC.currentTime,set=(p,v)=>p.setTargetAtTime(v,t,.6);
 const scene=cineOpen||ov==='end'?'end':S&&!ov?'game':'title';let wind=0,wave=0,drone=0,tri=0,ch=0;
 if(scene==='game'){const out=S.map==='world',night=S.min>=1140;
  wind=out?(night?.16:.10)*(SC.tier===2?1.3:1):.025;wave=out?(SC.tier===1?.12:SC.tier===2?.04:.025):(MAPS[S.map].dark?.06:.025);drone=.035+S.day*.012+(night?.05:0);tri=S.day>=4?(night?.07:.03):0;
  set(n.wf.frequency,out?420:220);set(n.vf.frequency,out?520:260);
  if(out){let best=99;for(const c of CH)if(c.state==='chase'){const dd=Math.abs(c.x-P.x)+Math.abs(c.y-P.y);if(dd<best)best=dd}ch=best<=12?Math.min(1,(13-best)/9):0}
  if(night&&S.day>=2&&!busy){AU.ev-=.25;if(AU.ev<=0){AU.ev=8+Math.random()*14;AU.night(out)}}
 }else if(scene==='end'){drone=.07;tri=.05;wave=.04}
 else if(AU.on)AU.musicbox();
 set(n.wg.gain,wind);set(n.vg.gain,wave);set(n.dg.gain,drone);set(n.tg.gain,tri);AU.chase=ch;set(n.cg.gain,ch*.22);
};
AU.beat=function(){if(!AU.ready||!AU.on||AU.chase<.02)return;const s=AU.step++,a=AC,t=a.currentTime,f=[82.4,87.3,82.4,87.3,82.4,87.3,98,87.3][s%8];
 const o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.value=f;g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);g.connect(AU.n.cf);o.start(t);o.stop(t+.18);
 if(s%4===0)SE.heart(AU.chase)};
const MB=[['ミ',1],['ソ',1],['ラ',2],['ソ',1],['ミ',3],['ミ',1],['ソ',1],['ラ',1],['シ',1],['ラ',2],['ソ',2],['ミ',1],['レ',1],['ミ',4]];
AU.musicbox=function(){const a=AC,t=a.currentTime;if(!AU.mbT||AU.mbT<t)AU.mbT=t+.1;
 while(AU.mbT<t+.6){const i=AU.mbI||0,[nm,du]=MB[i%MB.length];AU.mbI=i+1;
  const f=NOTES[nm]*2*.985;[1,2.01].forEach((m,j)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(j?.03:.09,AU.mbT);g.gain.exponentialRampToValueAtTime(.0008,AU.mbT+1.6);o.connect(g);g.connect(AU.echo);o.start(AU.mbT);o.stop(AU.mbT+1.7)});
  AU.mbT+=du*.42;if(AU.mbI%MB.length===0)AU.mbT+=1.4}};
AU.night=function(out){const r=Math.random();if(!out&&r<.35){for(let i=0;i<3;i++)SE._o(90,.15,'triangle',.2,i*.28,45)}else if(r<.6)SE._n(1.2,'bandpass',2600,3,.035);else if(r<.8)SE._o(150,.9,'sawtooth',.02,0,95);else SE._o(320,1.4,'sine',.025,0,250)};
const SE={
 _n(dur,type,f,q,vol,t0,sweep){const a=AC;if(!a||!AU.on||!AU.ready)return;const t=a.currentTime+(t0||0),s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=AU.nb;b.type=type;b.frequency.setValueAtTime(f,t);if(sweep)b.frequency.exponentialRampToValueAtTime(sweep,t+dur);b.Q.value=q||1;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);s.connect(b);b.connect(g);g.connect(AU.M);s.start(t,Math.random());s.stop(t+dur+.05)},
 _o(f,dur,type,vol,t0,f2){const a=AC;if(!a||!AU.on||!AU.ready)return;const t=a.currentTime+(t0||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g);g.connect(AU.M);o.start(t);o.stop(t+dur+.05)},
 step(){const w=S&&S.map==='world',cv=S&&S.map==='cave';AU.alt=!AU.alt;SE._n(.06,'bandpass',(w?800:cv?600:1600)*(AU.alt?1:.85),w?1.2:3,w?.05:.07)},
 door(){SE._o(120,.25,'triangle',.25,0,50);SE._n(.5,'bandpass',500,9,.06,.05,300)},
 pick(){SE._o(880,.12,'sine',.12);SE._o(1320,.25,'sine',.1,.1)},
 paper(){SE._n(.25,'highpass',2200,1,.06);SE._n(.18,'highpass',3000,1,.04,.2)},
 san(){[220,233,311].forEach((f,i)=>SE._o(f,.9,'sawtooth',.05,i*.03,f*.5))},
 tick(){SE._o(1200,.03,'square',.02)},
 type(){SE._o(900+Math.random()*200,.02,'triangle',.012)},
 sting(){SE._n(.9,'highpass',300,1,.5,0,4000);[110,116.5,155.6,233,349].forEach(f=>SE._o(f,1.4,'sawtooth',.09,0,f*.7));SE._o(90,.6,'triangle',.6,0,30)},
 heart(l){SE._o(62,.18,'sine',.45*l,0,40);SE._o(58,.18,'sine',.32*l,.2,38)}
};
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>AU.init(),true));


/* ================= horror presentation ================= */
let cineOpen=false,cineKick=null,lastScareT=-1e9;
const scEl=$('#scare'),scCv=$('#sc'),frameEl=$('#frame');
/* 一枚絵（img/名前.png）。届いた絵の名前を IMG_HAVE に足すと、コードの絵のかわりに使う */
const IMG_HAVE=new Set(K.IMG_HAVE||[]),IMG={};
for(const n of IMG_HAVE){IMG[n]=null;const im=new Image();im.onload=()=>{IMG[n]=im;for(const k in faceURL)delete faceURL[k]};im.src='img/'+n+'.png'}
const img=n=>IMG[n]||null;
function coverDraw(g,im,W,H,z,ox,oy){const s=Math.max(W/im.width,H/im.height)*(z||1),w=im.width*s,h=im.height*s;g.imageSmoothingEnabled=false;g.drawImage(im,(W-w)/2+(ox||0),(H-h)/2+(oy||0),w,h)}
const bossFace=(B,k)=>img('face_'+k)?'B:'+k:(B.face||(k==='starspawn'?'octo':B.m));
const curFace=fb=>S&&img('face_'+S.boss)?'B:'+S.boss:fb;
const OLDF=new Set(['deep','octo','blob','fungus','shadow','invisible','flesh','mob','soldier']);
function drawFace(g,kind,ph,tw){const W=160,H=112,cv=g.canvas;
 if(typeof kind==='string'&&kind.indexOf('B:')===0){const im=img('face_'+kind.slice(2));if(im){if(cv.width!==320){cv.width=320;cv.height=224}g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,320,224);coverDraw(g,im,320,224,1);const v=g.createRadialGradient(160,100,70,160,112,200);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.75)');g.fillStyle=v;g.fillRect(0,0,320,224);return}kind=BOSSES[kind.slice(2)]?(BOSSES[kind.slice(2)].face||BOSSES[kind.slice(2)].m):'deep'}
 const F2=K.FACE2||{};if(!F2[kind]&&!OLDF.has(kind)&&!(K.FACES&&K.FACES[kind]))kind='shadow';
 if(F2[kind]){if(cv.width!==240){cv.width=240;cv.height=168}g.setTransform(1.5,0,0,1.5,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);g.save();
  const p=ph==null?1:ph,t=tw||0;if(t>.5&&!RM){const j=Math.sin(t*37)*Math.sin(t*13);if(Math.abs(j)>.85)g.translate(j*2,Math.cos(t*29)*1.2)}
  F2[kind](K.FKIT(g,p,t));g.restore();g.setTransform(1,0,0,1,0,0);K.FPOST(g,t,ph!=null&&ph<=1&&t>0,240,168);return}
 if(cv.width!==160){cv.width=160;cv.height=112}
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);
 const E=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
 const Rc=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const L=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w||1;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
 const eye=(x,y,r,sc,ir,pu)=>{E(x,y,r+2,r*1.05+2,'#000');E(x,y,r,r*1.05,sc);if(ir)E(x,y,r*.55,r*.6,ir);E(x+(pu||0),y,r*.22,r*.3,'#000');E(x-r*.35,y-r*.4,r*.15,r*.15,'rgba(255,255,255,.8)')};
 const tri=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w/2,y+h);g.fill()};
 let sd=7;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const vig=c=>{const v=g.createRadialGradient(80,56,10,80,56,95);v.addColorStop(0,c);v.addColorStop(1,'#000');g.fillStyle=v;g.fillRect(0,0,W,H)};
 switch(kind){
 case 'deep':{vig('#0a1410');E(80,66,50,58,'#1c2e24');E(80,62,46,54,'#34503f');E(70,40,30,22,'#426450');
  for(let y=14;y<112;y+=5)for(let x=34;x<128;x+=6){const ox=(y/5%2)*3;if(((x+ox-80)/44)**2+((y-62)/52)**2<1)Rc(x+ox,y,3,1,'#243a2e')}
  const sh=g.createLinearGradient(0,0,0,112);sh.addColorStop(0,'rgba(0,0,0,.75)');sh.addColorStop(.45,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=sh;g.fillRect(0,0,W,H);
  for(let i=0;i<3;i++){L([34,60+i*7,44,64+i*7],'#7a2a2a',2);L([126,60+i*7,116,64+i*7],'#7a2a2a',2)}
  const fe=(x,y,r)=>{E(x,y,r+3,r+2,'#0e1812');E(x,y,r,r*.92,'#b4ae86');E(x+1,y+1,r*.8,r*.7,'#d2cca0');for(let i=0;i<6;i++){const an=rr()*6.28;L([x+Math.cos(an)*r*.95,y+Math.sin(an)*r*.85,x+Math.cos(an)*r*.4,y+Math.sin(an)*r*.35],'#a03030')}E(x,y,1.6,2.4,'#000');E(x-r*.4,y-r*.45,2,1.4,'rgba(255,255,255,.6)')};
  fe(48,50,15);fe(113,55,13);
  const ty=t=>(1-t)**2*84+2*t*(1-t)*76+t*t*86,by=t=>(1-t)**2*84+2*t*(1-t)*110+t*t*86;
  g.fillStyle='#0a0202';g.beginPath();g.moveTo(42,84);g.quadraticCurveTo(80,76,118,86);g.quadraticCurveTo(80,110,42,84);g.fill();
  for(let x=46;x<116;x+=4){const t=(x-42)/76,l=3+rr()*7;g.fillStyle='#ddd6bc';g.beginPath();g.moveTo(x,ty(t));g.lineTo(x+3,ty(t));g.lineTo(x+1.5,ty(t)+l);g.fill();const l2=2+rr()*6;g.beginPath();g.moveTo(x,by(t));g.lineTo(x+3,by(t));g.lineTo(x+1.5,by(t)-l2);g.fill()}
  for(let i=0;i<7;i++)Rc(50+rr()*60|0,96,1,6+rr()*14|0,'rgba(150,200,170,.35)');break}
 case 'octo':vig('#0c1a14');E(80,40,48,36,'#3a5a3c');E(72,30,30,18,'#4c7048');eye(60,44,8,'#ffdd55','#ff6600',0);eye(100,44,8,'#ffdd55','#ff6600',0);
  for(let i=0;i<9;i++){const x=36+i*11;g.strokeStyle=i%2?'#2e4a30':'#41623f';g.lineWidth=6;g.beginPath();g.moveTo(x,64);g.quadraticCurveTo(x+(rr()-.5)*30,90,x+(rr()-.5)*20,116);g.stroke()}
  for(let i=0;i<20;i++)E(40+rr()*80,70+rr()*40,1.5,1.5,'#9ab890');break;
 case 'blob':vig('#0a120c');for(let i=0;i<26;i++)E(20+rr()*120,20+rr()*80,10+rr()*24,8+rr()*20,i%3?'#0d110e':'#18221a');
  for(let i=0;i<10;i++)E(20+rr()*120,20+rr()*80,4+rr()*8,3+rr()*6,'rgba(80,140,90,.25)');
  for(let i=0;i<16;i++){const r=2+rr()*9;eye(18+rr()*124,14+rr()*80,r,'#c8f0b0','#3a7a30',(rr()-.5)*r)}
  E(70,84,16,9,'#000');for(let x=56;x<84;x+=4)tri(x,76,3,6,'#d8e0c8');for(let i=0;i<8;i++)Rc(20+rr()*120|0,90,2,10+rr()*20|0,'#0d110e');break;
 case 'fungus':vig('#1a0a14');E(80,96,44,30,'#5a3a40');E(80,46,34,40,'#b06a78');for(let i=0;i<6;i++){g.strokeStyle='#7a4050';g.lineWidth=2;g.beginPath();g.ellipse(80,46,34-i*5,40-i*6,0,0,7);g.stroke()}
  for(let i=0;i<7;i++){const x=56+i*8;L([x,14,x+(i-3)*3,2],'#c88090',2);E(x+(i-3)*3,2,2.5,2.5,'#f0b0c0')}
  g.strokeStyle='#9a5a64';g.lineWidth=9;g.beginPath();g.arc(22,64,18,-1.2,1.6);g.stroke();g.beginPath();g.arc(138,64,18,1.5,4.4);g.stroke();E(80,56,14,10,'rgba(255,180,220,.25)');break;
 case 'shadow':vig('#0c0c16');g.fillStyle='#0c0c12';g.beginPath();g.moveTo(80,40);g.lineTo(0,10);g.lineTo(10,60);g.lineTo(0,112);g.lineTo(60,80);g.fill();g.beginPath();g.moveTo(80,40);g.lineTo(160,10);g.lineTo(150,60);g.lineTo(160,112);g.lineTo(100,80);g.fill();
  for(let i=0;i<4;i++){L([80,44,i*4,14+i*28],'#1e1e2c');L([80,44,160-i*4,14+i*28],'#1e1e2c')}
  g.strokeStyle='#22222e';g.lineWidth=5;g.beginPath();g.moveTo(66,30);g.quadraticCurveTo(52,10,70,4);g.stroke();g.beginPath();g.moveTo(94,30);g.quadraticCurveTo(108,10,90,4);g.stroke();
  E(80,58,26,32,'#2a3040');E(80,58,24,30,'#050507');E(80,112,30,26,'#050507');break;
 case 'invisible':vig('#200404');g.globalAlpha=.75;E(80,56,58,48,'#7a1010');for(let i=0;i<10;i++){const a=i/10*Math.PI*2;g.strokeStyle='#a02020';g.lineWidth=4;g.beginPath();g.moveTo(80,56);g.quadraticCurveTo(80+Math.cos(a)*50,56+Math.sin(a)*20,80+Math.cos(a+.6)*90,56+Math.sin(a+.6)*70);g.stroke()}g.globalAlpha=1;
  E(80,58,30,28,'#200000');for(let k=0;k<2;k++){const r=28-k*10;for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=80+Math.cos(a)*r,y=58+Math.sin(a)*r*.93;g.fillStyle='#f0e0d0';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a+1.6)*3,y+Math.sin(a+1.6)*3);g.lineTo(80+Math.cos(a)*(r-7),58+Math.sin(a)*(r-7));g.fill()}}
  E(80,58,8,8,'#000');for(let i=0;i<10;i++)Rc(60+rr()*40|0,80,2,8+rr()*24|0,'#8a0000');break;
 case 'flesh':vig('#1c0606');for(let i=0;i<30;i++)E(rr()*160,rr()*112,10+rr()*22,8+rr()*18,['#8a3a3a','#a04848','#6a2828'][i%3]);
  for(let i=0;i<20;i++){g.strokeStyle='rgba(70,10,20,.7)';g.lineWidth=1;g.beginPath();g.moveTo(rr()*160,rr()*112);g.quadraticCurveTo(rr()*160,rr()*112,rr()*160,rr()*112);g.stroke()}
  for(let i=0;i<14;i++){const r=3+rr()*10;eye(14+rr()*132,12+rr()*88,r,'#e8d8a0','#5a3010',(rr()-.5)*r*.8)}break;
 case 'mob':{const v=g.createRadialGradient(30,112,5,30,112,150);v.addColorStop(0,'#c06020');v.addColorStop(.4,'#401808');v.addColorStop(1,'#000');g.fillStyle=v;g.fillRect(0,0,W,H);
  E(80,20,38,22,'#0e0a08');E(80,60,34,44,'#a07050');const sh=g.createLinearGradient(0,16,0,104);sh.addColorStop(0,'rgba(0,0,0,.75)');sh.addColorStop(.6,'rgba(0,0,0,.1)');sh.addColorStop(1,'rgba(255,140,60,.25)');g.fillStyle=sh;g.beginPath();g.ellipse(80,60,34,44,0,0,7);g.fill();
  E(66,52,9,8,'#1a0c06');E(94,52,9,8,'#1a0c06');E(66,53,4,4,'#f4efe0');E(94,53,4,4,'#f4efe0');E(66,53,1.3,1.6,'#000');E(94,53,1.3,1.6,'#000');
  E(80,84,10,8,'#1a0604');for(let x=73;x<88;x+=3)Rc(x,77,2,3,'#e0d4c0');for(let i=0;i<14;i++)E(50+rr()*60,40+rr()*60,.8+rr()*1.6,.8+rr()*2,'#6a0808');
  E(20,96,8,14,'#ffb030');E(20,98,4,8,'#fff0a0');Rc(18,104,4,8,'#3a2010');break}
 case 'soldier':vig('#101410');E(80,42,40,30,'#2e3626');Rc(40,42,80,6,'#2a3022');E(80,66,30,34,'#6a5040');g.fillStyle='rgba(0,0,0,.65)';g.fillRect(48,46,64,18);E(68,56,3,1.5,'#d0d8d0');E(92,56,3,1.5,'#d0d8d0');
  E(80,86,30,30,'#111');E(80,86,24,24,'#2a2a2a');E(80,86,18,18,'#000');break;
 default:if(K.FACES&&K.FACES[kind])K.FACES[kind](g,{E,Rc,L,eye,tri,rr,vig,W,H});else vig('#100808');
 }
 for(let i=0;i<900;i++){const v=rr()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},.08)`;g.fillRect(rr()*160|0,rr()*112|0,1,1)}
}
async function scare(kind,hold){
 lastScareT=performance.now();const sg=scCv.getContext('2d'),anim=!RM&&K.FACE2&&K.FACE2[kind],t0=performance.now();let raf=0;drawFace(sg,kind,anim?0:1,0);
 if(anim){const step=()=>{const e=(performance.now()-t0)/1000;drawFace(sg,kind,Math.min(1,e/.5),e+.01);raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}scEl.hidden=false;scEl.classList.remove('go','out');void scEl.offsetWidth;scEl.classList.add('go');SE.sting();
 if(!RM){frameEl.classList.remove('shk');void frameEl.offsetWidth;frameEl.classList.add('shk')}
 await wait(hold||1100);scEl.classList.add('out');await wait(300);cancelAnimationFrame(raf);scEl.hidden=true;scEl.classList.remove('go','out');frameEl.classList.remove('shk');
}
const BGN={1:'sea',2:'mountain',3:'city'};
const hsh=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function bgScene(g,tier,mode,t){const W=240,H=168,live=mode==='live',dark=mode==='dark',k=live?Math.min(1,t/8):0;
 const sid=SC?[...SC.id].reduce((a,c)=>a+c.charCodeAt(0),0):1,R=i=>hsh(i*1.37+sid*.71);
 const lp=(a,b,u)=>a+(b-a)*u,mix=(a,b,u)=>`rgb(${lp(a[0],b[0],u)|0},${lp(a[1],b[1],u)|0},${lp(a[2],b[2],u)|0})`;
 const E=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,7);g.fill()};
 const P=(p,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
 const GL=(x,y,r,c)=>{const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)};
 const hz=tier===1?104:tier===2?100:118;
 const sky=g.createLinearGradient(0,0,0,hz+10);
 if(live){sky.addColorStop(0,mix([8,12,30],[74,104,156],k));sky.addColorStop(.6,mix([22,26,50],[222,146,124],k));sky.addColorStop(1,mix([40,36,60],[255,210,150],k))}
 else if(dark){sky.addColorStop(0,'#060002');sky.addColorStop(.6,'#2c0709');sky.addColorStop(1,'#661410')}
 else{sky.addColorStop(0,'#02030a');sky.addColorStop(.6,'#0b1222');sky.addColorStop(1,tier===3?'#2e1c2c':'#1c2638')}
 g.fillStyle=sky;g.fillRect(0,0,W,H);
 if(!live||k<.7){const a=live?1-k/.7:1;for(let i=0;i<110;i++){const tw=.35+.65*Math.abs(Math.sin(t*(.4+R(i)*2)+i));g.fillStyle=dark?`rgba(255,190,180,${(.1+.4*R(i+7))*tw})`:`rgba(215,225,255,${(.12+.55*R(i+7))*tw*a})`;g.fillRect(R(i)*W|0,R(i+300)*(hz-10)|0,1,1)}}
 const mx=tier===3?60+R(5)*40|0:150+R(5)*50|0,my=22+R(6)*16|0;
 if(!live){GL(mx,my,dark?46:36,dark?'rgba(220,40,30,.38)':'rgba(220,230,255,.22)');E(mx,my,dark?13:9,dark?13:9,dark?'#c8321e':'#e8e6d6');if(!dark){E(mx-2,my-1,2,2,'rgba(150,150,140,.5)');E(mx+3,my+3,1.5,1.5,'rgba(150,150,140,.5)')}else{E(mx+2,my-2,3,2,'rgba(90,10,10,.5)')}}
 const sx=tier===3?176:tier===2?120:72,sy=hz+10-38*k;if(live){GL(sx,sy,90,`rgba(255,190,120,${.45*k})`);E(sx,sy,12,12,`rgb(255,${220+30*k|0},${170+40*k|0})`)}
 for(let i=0;i<7;i++){const y=12+R(i+50)*(hz-40),w=50+R(i+70)*80,x=((R(i+60)*(W+160)+t*(1.5+R(i)*2.5))%(W+160))-80;
  g.fillStyle=live?`rgba(255,${170+50*k|0},150,${.1+.25*k})`:dark?'rgba(110,14,12,.32)':'rgba(34,44,66,.45)';g.beginPath();g.ellipse(x,y,w/2,3+R(i)*4,0,0,7);g.fill();g.beginPath();g.ellipse(x+w*.2,y-3,w/3,3,0,0,7);g.fill()}
 const fog=(y,a,c,sp)=>{for(let i=0;i<5;i++){const x=((i*70+t*sp*(1+i*.2))%(W+140))-70;g.fillStyle=c.replace('A',a);g.beginPath();g.ellipse(x,y+Math.sin(i)*4,60,6,0,0,7);g.fill()}};
 const giant=(cx,base,s)=>{g.fillStyle='rgba(8,0,0,.92)';g.beginPath();g.moveTo(cx-70*s,base);g.quadraticCurveTo(cx-60*s,base-80*s,cx-26*s,base-100*s);g.quadraticCurveTo(cx,base-122*s,cx+26*s,base-100*s);g.quadraticCurveTo(cx+60*s,base-80*s,cx+70*s,base);g.fill();
  for(let i=0;i<6;i++){g.strokeStyle='rgba(8,0,0,.9)';g.lineWidth=5*s;g.beginPath();g.moveTo(cx+(i-2.5)*12*s,base-40*s);g.quadraticCurveTo(cx+(i-2.5)*26*s+Math.sin(t+i)*8,base-20*s,cx+(i-2.5)*20*s,base);g.stroke()}
  const ey=base-88*s,bl=Math.sin(t*.7)>.96?0:1;for(const dx of[-12,12]){GL(cx+dx*s,ey,10*s,'rgba(255,40,20,.5)');if(bl)E(cx+dx*s,ey,2.2*s,1.4*s,'#ff5a30')}};
 if(tier===1){
  const sea=g.createLinearGradient(0,hz,0,H);if(live){sea.addColorStop(0,mix([20,30,50],[120,110,130],k));sea.addColorStop(1,'#0a0e16')}else if(dark){sea.addColorStop(0,'#3a0a0a');sea.addColorStop(1,'#050000')}else{sea.addColorStop(0,'#101c30');sea.addColorStop(1,'#020509')}
  if(dark)giant(120,hz+2,.9);
  P([140,hz,150,hz-8,168,hz-12,180,hz-22,190,hz-20,198,hz-30,214,hz-26,226,hz-14,240,hz-10,240,hz],live?mix([8,10,16],[60,50,60],k):'#05070c');
  g.fillStyle=live?mix([10,12,18],[70,60,66],k):'#070a10';g.fillRect(203,hz-52,5,24);P([202,hz-52,209,hz-52,205.5,hz-58],g.fillStyle);
  const lit=!live||k<.5;if(lit){GL(205,hz-50,10,'rgba(255,240,190,.7)');if(!dark){const a=t*.9,c=Math.cos(a);g.save();g.globalAlpha=.16*Math.abs(c);g.fillStyle='#fff4d0';g.beginPath();g.moveTo(205,hz-50);g.lineTo(205+c*240,hz-50-26);g.lineTo(205+c*240,hz-50+20);g.fill();g.restore()}}
  g.fillStyle=sea;g.fillRect(0,hz,W,H-hz);
  const rx=live?sx:mx,rc=live?`rgba(255,200,140,${.5*k})`:dark?'rgba(255,60,40,.45)':'rgba(220,230,255,.32)';for(let y=hz+1;y<H;y+=2){const u=(y-hz)/(H-hz),w=4+u*30*(.6+.4*Math.sin(t*2+y*.7));g.fillStyle=rc;g.globalAlpha=1-u*.8;g.fillRect(rx-w/2+Math.sin(t*1.3+y)*3,y,w,1)}g.globalAlpha=1;
  for(let i=0;i<40;i++){const y=hz+3+R(i+400)*(H-hz-3),x=((R(i+500)*W+t*(4+R(i)*6))%(W+20))-10;g.fillStyle=live?`rgba(255,220,190,${.12+.15*k})`:dark?'rgba(200,60,50,.18)':'rgba(140,170,220,.16)';g.fillRect(x,y,4+R(i+600)*10,1)}
  if(dark||!live)fog(hz+4,dark?.35:.18,dark?'rgba(80,10,10,A)':'rgba(60,80,110,A)',3);
  P([0,H,0,132,14,126,26,130,40,124,58,136,70,146,84,H],'#020306');P([0,H,0,148,30,140,60,152,90,H],'#000');
  g.fillStyle='#0a0806';g.fillRect(150,144,90,3);for(const x of[156,176,196,216,236])g.fillRect(x,144,2,24);g.fillRect(170,120,2,24);
  if(!live){const f=.7+.3*Math.sin(t*9)*Math.sin(t*3.3);GL(171,120,18*f,dark?'rgba(255,60,30,.5)':'rgba(255,190,110,.55)');E(171,120,2,2.5,dark?'#ff6a40':'#ffe0a0')}
  if(live){P([96,hz+6,118,hz+6,114,hz+10,100,hz+10],'#0a0c12');g.fillStyle='#0a0c12';g.fillRect(106,hz-4,1,10)}
 }else if(tier===2){
  const ridge=(base,amp,seed,c,step)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=step||3)g.lineTo(x,base-amp*(.55+.45*Math.sin(x*.03+seed))-amp*.5*Math.abs(Math.sin(x*.11+seed*3))-amp*.25*hsh(Math.floor(x/6)+seed*10));g.lineTo(W,H);g.closePath();g.fill()};
  const tint=(a,b)=>live?mix(a,b,k):dark?mix(a,[60,10,10],.35):`rgb(${a})`;
  ridge(hz-6,34,1,live?mix([24,30,48],[150,120,140],k):dark?'#2a0a10':'#141c2e');
  if(dark)giant(120,hz+18,.8);
  if(!live&&!dark)for(let i=0;i<3;i++)E(60+i*70,hz-30+i*3,10,1,'rgba(230,235,255,.08)');
  ridge(hz+10,26,4,live?mix([16,20,30],[96,80,96],k):dark?'#1a0608':'#0c1220');
  fog(hz+12,live?.25:dark?.35:.22,live?'rgba(255,220,190,A)':dark?'rgba(90,10,10,A)':'rgba(120,140,170,A)',2);
  const vx=84;for(let i=0;i<9;i++){const x=vx+i*10+R(i+20)*4,y=hz+30+R(i+30)*8,w=7+R(i)*4|0,hh=5+R(i+3)*3|0;g.fillStyle=live?mix([10,12,16],[54,44,52],k):'#070910';g.fillRect(x,y-hh,w,hh+2);P([x-1,y-hh,x+w/2,y-hh-4,x+w+1,y-hh],g.fillStyle);
   if(!live||k<.4){const on=Math.sin(t*(.3+R(i)*.5)+i*3)>-.7;if(on){g.fillStyle=dark?'rgba(255,70,40,.9)':'rgba(255,196,110,.9)';g.fillRect(x+2,y-hh+2,2,2);GL(x+3,y-hh+3,6,dark?'rgba(255,60,30,.25)':'rgba(255,180,90,.25)')}}
   if(i%3===0){for(let s=0;s<5;s++){const yy=y-hh-4-s*5-(t*4%5),xx=x+w/2+Math.sin(t+s+i)*2*s*.5;g.fillStyle=`rgba(${live?'240,230,220':'140,150,170'},${.12-s*.02})`;g.beginPath();g.arc(xx,yy,2+s*.8,0,7);g.fill()}}}
  ridge(hz+44,18,8,live?mix([8,10,14],[40,34,38],k):'#05070c',2);
  const torii=(x,y)=>{g.fillStyle=live?mix([20,8,8],[110,30,24],k):dark?'#3a0606':'#1a0606';g.fillRect(x-9,y-18,2,18);g.fillRect(x+7,y-18,2,18);g.fillRect(x-13,y-19,26,2);g.fillRect(x-10,y-14,20,1.5);g.fillRect(x-14,y-21,28,1.5)};torii(46,hz+38);
  const cedar=(x,b,h,c)=>{g.fillStyle=c;for(let i=0;i<6;i++){const w=(h/6)*(1-i/7)*1.2,yy=b-i*h/6;P([x-w,yy,x,yy-h/4.5,x+w,yy],c)}g.fillRect(x-1,b,2,8)};
  for(const[x,h]of[[8,80],[22,62],[34,52],[214,74],[228,90],[200,50]])cedar(x,H-4,h,'#020304');
  fog(H-16,live?.18:.12,live?'rgba(255,230,210,A)':dark?'rgba(100,10,10,A)':'rgba(140,160,190,A)',5);
  if(live){g.strokeStyle=`rgba(230,200,170,${.35*k})`;g.lineWidth=2;g.beginPath();g.moveTo(140,H);g.quadraticCurveTo(150,hz+50,176,hz+28);g.stroke()}
 }else{
  const sky2=(x,w,h,c,win,seed)=>{g.fillStyle=c;g.fillRect(x,hz-h,w,h+50);if(win)for(let wy=hz-h+3;wy<hz+40;wy+=4)for(let wx=x+2;wx<x+w-2;wx+=3){const r=hsh(wx*7.3+wy*13.1+seed);if(r>win){const fl=Math.sin(t*(.2+r)+wx)>-.9;if(fl){g.fillStyle=dark?`rgba(255,${60+r*60|0},40,.85)`:live?`rgba(255,230,190,${.5*(1-k)})`:`rgba(255,${200+r*40|0},${130+r*40|0},.8)`;g.fillRect(wx,wy,1,2)}}}};
  for(let i=0;i<26;i++){const w=8+R(i)*12|0,h=26+R(i+40)*40|0;sky2(i*9.5-6,w,h,live?mix([20,24,40],[150,130,150],k):dark?'#2a0a10':'#141826',0,i)}
  if(dark)giant(70,hz-14,1.1);
  if(!live)for(let i=0;i<2;i++){const a=Math.sin(t*.35+i*2)*.6+(i?.4:-.4);g.save();g.globalAlpha=dark?.1:.08;g.fillStyle=dark?'#ff9070':'#d8e8ff';g.beginPath();g.moveTo(60+i*120,hz+20);g.lineTo(60+i*120+Math.sin(a)*260-16,hz+20-Math.cos(a)*260);g.lineTo(60+i*120+Math.sin(a)*260+16,hz+20-Math.cos(a)*260);g.fill();g.restore()}
  for(let i=0;i<16;i++){const w=12+R(i+90)*16|0,h=20+R(i+120)*56|0;sky2(i*16-4+R(i+150)*6,w,h,live?mix([10,12,20],[60,52,64],k):'#070810',live?.92:.74,i*31)}
  g.fillStyle=live?mix([6,8,12],[40,36,44],k):'#04050a';g.fillRect(150,hz-96,3,96);g.fillRect(144,hz-70,15,2);g.fillRect(146,hz-84,11,1.5);P([148,hz-96,155,hz-96,151.5,hz-110],g.fillStyle);
  const bl=Math.sin(t*3)>0;if(bl){E(151.5,hz-110,1.5,1.5,'#ff3020');GL(151.5,hz-110,8,'rgba(255,40,20,.5)')}
  g.fillStyle=live?mix([4,5,8],[34,30,36],k):'#030307';g.fillRect(0,hz+8,W,H-hz-8);
  if(!dark)fog(hz+10,.2,live?'rgba(255,220,200,A)':'rgba(120,100,130,A)',3);
  g.fillStyle='#08080c';g.fillRect(0,hz+22,W,4);for(let x=6;x<W;x+=26)g.fillRect(x,hz+26,3,20);
  if(live){for(let i=0;i<4;i++){const x=((t*30+i*70)%(W+40))-20;E(x,hz+21,1.4,1,'#ffe0b0');E(x-8,hz+21,1.4,1,'#ffe0b0')}}
  const fy=H-30;g.strokeStyle='rgba(90,96,110,.7)';g.lineWidth=.6;for(let x=-30;x<W+30;x+=6){g.beginPath();g.moveTo(x,fy);g.lineTo(x+22,H);g.stroke();g.beginPath();g.moveTo(x+22,fy);g.lineTo(x,H);g.stroke()}
  g.fillStyle='#14161c';g.fillRect(0,fy-2,W,2);for(let x=0;x<W;x+=40)g.fillRect(x,fy-2,2,32);
  g.fillStyle='#d8b020';g.fillRect(100,fy+6,40,12);g.fillStyle='#111';for(let x=100;x<140;x+=8)P([x,fy+18,x+4,fy+18,x+8,fy+6,x+4,fy+6],'#111');
  if(!live){const ph=Math.floor(t*3)%2;GL(30,fy-6,26,ph?'rgba(255,30,30,.35)':'rgba(40,80,255,.35)');GL(210,fy-6,26,ph?'rgba(40,80,255,.35)':'rgba(255,30,30,.35)');E(30,fy-6,2,2,ph?'#ff4040':'#4060ff');E(210,fy-6,2,2,ph?'#4060ff':'#ff4040')}
 }
 const v=g.createRadialGradient(W/2,H*.45,H*.35,W/2,H/2,W*.66);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${dark?.75:.6})`);g.fillStyle=v;g.fillRect(0,0,W,H);
 if(dark){g.fillStyle=`rgba(120,0,0,${.06+.04*Math.sin(t*1.3)})`;g.fillRect(0,0,W,H)}
}
function drawBg(g,mode,t,fc){const W=160,H=112,cv=g.canvas,tier=SC?SC.tier:1;
 const im=mode==='open'?img('sc_'+(SC&&SC.id)):mode==='live'?img('end_dawn_'+BGN[tier]):mode==='death'&&!fc?img('end_doom'):mode==='dark'?(img('end_dark_'+BGN[tier])||img('end_change')):null;
 if(im){if(cv.width!==320){cv.width=320;cv.height=224}g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,320,224);coverDraw(g,im,320,224,1.06+Math.min(t,30)*.003,Math.sin(t*.05)*6,0);
  const sh=g.createLinearGradient(0,0,0,224);sh.addColorStop(0,'rgba(0,0,0,.15)');sh.addColorStop(.55,'rgba(0,0,0,.1)');sh.addColorStop(1,'rgba(0,0,0,.72)');g.fillStyle=sh;g.fillRect(0,0,320,224);
  if(mode==='death'){g.fillStyle=`rgba(120,0,0,${.12+.06*Math.sin(t*1.7)})`;g.fillRect(0,0,320,224)}return}
 if(mode!=='death'){if(cv.width!==240){cv.width=240;cv.height=168}g.setTransform(1,0,0,1,0,0);bgScene(g,tier,mode,t);return}
 if(cv.width!==160){cv.width=160;cv.height=112}g.setTransform(1,0,0,1,0,0);
 if(mode==='death'){g.fillStyle='#000';g.fillRect(0,0,W,H);if(fc){const fl=Math.sin(t*.9)*Math.sin(t*2.3)>.93;g.globalAlpha=fl?.42:.1+.2*Math.max(0,1-t/5);g.drawImage(fc,0,0,W,H);g.globalAlpha=1}
  const p=.1+.06*Math.sin(t*1.7),rg=g.createRadialGradient(80,56,20,80,56,100);rg.addColorStop(0,'rgba(0,0,0,0)');rg.addColorStop(1,`rgba(130,0,0,${p})`);g.fillStyle=rg;g.fillRect(0,0,W,H);
  for(let i=0;i<160;i++){const v=Math.random()*60|0;g.fillStyle=`rgba(${v+40},${v>>1},${v>>1},.35)`;g.fillRect(Math.random()*W|0,Math.random()*H|0,1,1)}}
}
function kick(){return new Promise(r=>{cineKick=()=>{cineKick=null;r()}})}
async function typeOut(tx,p,nx){tx.textContent='';tx.classList.remove('in');void tx.offsetWidth;tx.classList.add('in');let done=false;cineKick=()=>{done=true};
 for(let i=1;i<=p.length&&!done&&!RM;i++){tx.textContent=p.slice(0,i);if(i%3===0)SE.type();await wait(42)}
 tx.textContent=p;cineKick=null;await wait(160);nx.hidden=false}
async function cine(pages,mode,face){
 cineOpen=true;const el=$('#cine'),tx=$('#ctext'),nx=$('#cnext'),g=$('#cbg').getContext('2d');el.hidden=false;el.dataset.m=mode;tx.textContent='';nx.hidden=true;
 let fc=null;if(face){fc=document.createElement('canvas');fc.width=160;fc.height=112;drawFace(fc.getContext('2d'),face,1,0)}
 let on=true;const t0=performance.now(),bg=()=>{if(!on)return;drawBg(g,mode,(performance.now()-t0)/1000,fc);requestAnimationFrame(bg)};bg();
 if(face&&performance.now()-lastScareT>6000)await scare(face,1300);
 for(const p of pages){await typeOut(tx,p,nx);await kick();nx.hidden=true}
 on=false;el.hidden=true;cineOpen=false;
}
$('#cine').addEventListener('pointerdown',e=>{e.preventDefault();if(cineKick)cineKick()});
addEventListener('keydown',e=>{if(!cineOpen)return;if(['KeyZ','Enter','Space','KeyX','Escape'].includes(e.code)){e.preventDefault();if(cineKick)cineKick()}e.stopImmediatePropagation()},true);

/* ================= 怪異図鑑 ================= */
const KIN={deep:'魚の顔をした眷属',blob:'黒い粘液の眷属',fungus:'甲殻の羽をもつ眷属',shadow:'顔のない影の眷属',invisible:'目に見えない眷属',flesh:'眼のついた肉の眷属',goat:'黒い仔山羊',wind:'宙に浮かぶ凍えた人影',serpent:'蛇の顔をした人',thrall:'背に棘のある死人',fire:'生きた炎',worm:'地を這う巨大な虫',color:'色に食われた人',pale:'血の気のない従者',faceless:'顔のない人々',hound:'角から現れる猟犬',ghoul:'犬の顔をした屍喰い',sphere:'虹色の泡',yellow:'黄色い衣の者',swapped:'中身の入れ替わった人',insect:'脳に棲む虫にたかられた人',mouth:'手のひらに口のある者',spider:'蜘蛛の子'};
const faceURL={};function faceImg(k){if(!faceURL[k]){const c=document.createElement('canvas');c.width=160;c.height=112;drawFace(c.getContext('2d'),k);faceURL[k]=c.toDataURL()}return faceURL[k]}
const ROUTE={1:['船','ヘリ','隠れる'],2:['車','ヘリ','隠れる'],3:['車','ヘリ','隠れる']};
function zukanBody(){const Z=meta.zukan||{},ok=b=>b?'<b class="warn">×</b>':'<b class="ok">○</b>';let out='';
 for(const t of[1,2,3]){const BS=TIERB[t],keys=Object.keys(BS);if(!keys.length)continue;const n=keys.filter(k=>Z[k]).length,SN=t===1?K.SITES:(K.ZSITE[t]||{});
  out+=`<h3 class="hd">${TIERN[t]}・${TIERP[t]}　${n}/${keys.length}</h3>`+keys.map(k=>{const B=BS[k],z=Z[k];if(!z)return'<p class="mute">？？？？？</p>';const f=B.f,g=B.ng||{};
   const lst=o=>Object.entries(o||{}).map(([i,c])=>`${(K.ITEMS[i]||{n:i}).n}${c>1?'×'+c:''}`).join('・');
   const kill=[f.inv?'持っていく：'+lst(f.inv):'',f.put?'仕掛ける：'+lst(f.put):'',f.flag==='powerFixed'?'（発電所の修理も必要）':f.flag==='genFixed'?'（発電機の修理も必要）':f.flag==='pumpFixed'?'（消防ポンプの修理も必要）':''].filter(Boolean).join('　');
   const R=ROUTE[t],nv=!!(g.v||g.ship),nr=!!(g.r||g.heli),nh=!!(g.h||g.hide);
   const seen=z.e.map(id=>{const[sid,eid]=id.includes(':')?id.split(':'):['naru',id];const sc=K.SCN[sid];if(!sc)return id;const e=endList(sc).find(e=>e.id===eid);return(e?e.t:eid)+(t>0&&sid!=='naru'||sc.tier===1?'':'')}).join('、');
   return`<details class="zk"><summary>${esc(B.n)}<span class="tag">遭遇 ${z.c}回</span></summary><img alt="${esc(B.n)}の姿" src="${faceImg(bossFace(B,k))}"><p class="small">${esc(B.lore||'')}</p><p class="small">眷属：${esc(KIN[B.m]||'')}</p><p class="small">予兆：${(B.og||B.om).map(o=>esc(o[2])).join('／')}</p><p class="small">${R[0]} ${ok(nv)}　${R[1]} ${ok(nr)}　${R[2]} ${ok(nh)}　封印 <b class="ok">○</b></p><p class="small">撃破：${esc(SN[f.site]||f.site)}で。${esc(kill)}</p><p class="small mute">見た結末：${esc(seen)}</p></details>`}).join('')}
 return`<p class="mute small">その相手と七日間を過ごすと、プレイ後に登録される</p>`+out}

showTitle();requestAnimationFrame(loop);
})(window.K7);
