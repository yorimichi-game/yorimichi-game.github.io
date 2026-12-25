/* 深淵ノ七日間 — 恐怖顔（人に似ているのに、どこかがおかしい顔）
   160×112 の座標で描き、240×168 のキャンバスに 1.5 倍で描く。ph:0→1 で「目がこちらを向く・口が開く」 */
(function(K){
/* 一枚絵の差しかえ：img/ フォルダに置いた PNG の名前（拡張子なし）をここに並べると、コードの絵のかわりに使う。
   例 'face_dagon'（ボスの顔）, 'sc_naru'（オープニング背景）, 'end_dawn_sea'（生還エンドの背景）, 'end_dark_city'（変異・残留エンドの背景） */
K.IMG_HAVE=K.IMG_HAVE||[];
const TAU=Math.PI*2;
K.FKIT=function(g,ph,tw){
 let sd=11;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const E=(x,y,rx,ry,c,rot)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot||0,0,TAU);g.fill()};
 const poly=(p,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
 const line=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w||1;g.lineCap='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
 const curve=(x0,y0,cx,cy,x1,y1,c,w)=>{g.strokeStyle=c;g.lineWidth=w||1;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(cx,cy,x1,y1);g.stroke()};
 const bg=(a,b)=>{const v=g.createLinearGradient(0,0,0,112);v.addColorStop(0,a);v.addColorStop(1,b||'#000');g.fillStyle=v;g.fillRect(0,0,160,112)};
 const glow=(x,y,r,c)=>{const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)};
 const head=(cx,cy,rx,ry,c,o)=>{o=o||{};E(cx,cy,rx,ry,c[0],o.rot);const gr=g.createRadialGradient(cx+(o.lx||0)*rx,cy+(o.ly==null?-.35:o.ly)*ry,2,cx,cy,Math.max(rx,ry)*1.05);gr.addColorStop(0,c[2]);gr.addColorStop(.5,c[1]);gr.addColorStop(1,c[0]);g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy,rx,ry,o.rot||0,0,TAU);g.fill()};
 const socket=(x,y,rx,ry,a)=>{g.save();g.translate(x,y);g.scale(1,ry/rx);const v=g.createRadialGradient(0,0,rx*.15,0,0,rx);v.addColorStop(0,`rgba(0,0,0,${a==null?.7:a})`);v.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=v;g.beginPath();g.arc(0,0,rx,0,TAU);g.fill();g.restore()};
 const look=a=>ph<.42?a:[0,0];
 /* 人の目。o:{sc,iris,ir,pu,look,blank,black,slit,round,lid,lidc,vein,glow} */
 const eye=(x,y,w,h,o)=>{o=o||{};const lk=o.look||[0,0];g.save();g.beginPath();
  if(o.round)g.ellipse(x,y,w,h,0,0,TAU);else{g.moveTo(x-w,y);g.quadraticCurveTo(x,y-h*1.7,x+w,y);g.quadraticCurveTo(x,y+h*1.5,x-w,y);g.closePath()}
  g.fillStyle=o.black?'#040203':(o.sc||'#e4dcc6');g.fill();g.clip();
  if(!o.black){if(o.vein!==false)for(let i=0;i<6;i++){const s=i%2?1:-1,yy=y+(rr()-.5)*h;curve(x+s*w,yy,x+s*w*.6,yy+(rr()-.5)*h,x+s*w*(.25+rr()*.2),y+(rr()-.5)*h*.6,'rgba(170,30,30,.55)',.6)}
   if(!o.blank){const ix=x+lk[0]*w*.55,iy=y+lk[1]*h*.45,ir=(o.ir||.55)*h;E(ix,iy,ir,ir,o.iris||'#3a2a1c');
    if(o.slit==='v')E(ix,iy,ir*.22,ir*.95,'#000');else if(o.slit==='h'){g.fillStyle='#000';g.fillRect(ix-ir*.85,iy-ir*.2,ir*1.7,ir*.4)}else E(ix,iy,ir*(o.pu||.3),ir*(o.pu||.3),'#000');
    if(o.glow)glow(ix,iy,ir*2,o.glow)}}
  else if(o.glow)glow(x,y,w,o.glow);
  const sh=g.createLinearGradient(0,y-h,0,y+h*.3);sh.addColorStop(0,'rgba(0,0,0,.55)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.fillRect(x-w,y-h*1.7,w*2,h*2.2);
  if(o.lid){g.fillStyle=o.lidc||'#000';g.fillRect(x-w-1,y-h*1.7,w*2+2,h*1.7*o.lid+h*.9*o.lid)}
  g.restore();
  if(!o.blank&&o.glint!==false){g.fillStyle='rgba(255,255,255,.9)';const ix=o.black?x+w*.25:x+lk[0]*w*.55-h*.22,iy=o.black?y-h*.2:y+lk[1]*h*.45-h*.25;g.fillRect(ix,iy,1,1)}
  if(!o.round){g.strokeStyle=o.line||'rgba(12,4,4,.95)';g.lineWidth=1.1;g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y-h*1.7,x+w,y);g.stroke();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=.7;g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y+h*1.5,x+w,y);g.stroke()}
  else{g.strokeStyle=o.line||'rgba(10,6,6,.9)';g.lineWidth=1;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.stroke()}};
 /* 人の歯の笑い口。o:{up,open,dep,n,th,teeth,gum,dark,lip} */
 const grin=(cx,y,w,o)=>{o=o||{};const up=o.up==null?6:o.up,op=o.open==null?.3:o.open,dep=o.dep||14,n=o.n||Math.max(6,Math.round(w/3.1)),th=o.th||4.2;
  const yl=y-up,tc=y+up*.6,bc=tc+dep*op*2+2,qy=(t,c)=>(1-t)*(1-t)*yl+2*t*(1-t)*c+t*t*yl;
  const path=()=>{g.beginPath();g.moveTo(cx-w,yl);g.quadraticCurveTo(cx,tc,cx+w,yl);g.quadraticCurveTo(cx,bc,cx-w,yl);g.closePath()};
  g.save();path();g.fillStyle=o.dark||'#120305';g.fill();g.clip();
  for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,xa=cx-w+2*w*t0,xb=cx-w+2*w*t1,tm=(t0+t1)/2,yy=qy(tm,tc)+1.2,hh=th*(1-Math.abs(tm-.5)*1.1)*(.85+rr()*.3);
   g.fillStyle=o.gum||'#6e1e28';g.fillRect(xa,yy-2.4,xb-xa,2.6);g.fillStyle=o.teeth||'#e0d8c0';g.fillRect(xa+.3,yy,xb-xa-.6,hh);g.fillStyle='rgba(60,40,20,.35)';g.fillRect(xa+.3,yy+hh-1,xb-xa-.6,1)}
  if(op>.12)for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,xa=cx-w+2*w*t0,xb=cx-w+2*w*t1,tm=(t0+t1)/2,yy=qy(tm,bc)-1,hh=th*.8*(1-Math.abs(tm-.5)*1.2);g.fillStyle=o.teeth||'#e0d8c0';g.fillRect(xa+.3,yy-hh,xb-xa-.6,hh);g.fillStyle='rgba(60,40,20,.35)';g.fillRect(xa+.3,yy-hh,xb-xa-.6,1)}
  g.restore();if(o.lip!==false){g.strokeStyle=o.lip||'rgba(70,20,22,.9)';g.lineWidth=1.3;path();g.stroke()}
  line([cx-w,yl,cx-w-3,yl-4],'rgba(0,0,0,.4)',1);line([cx+w,yl,cx+w+3,yl-4],'rgba(0,0,0,.4)',1)};
 const nose=(x,y,s)=>{s=s||1;socket(x,y-5*s,4*s,9*s,.22);E(x-2.6*s,y,1.6*s,1*s,'rgba(0,0,0,.65)');E(x+2.6*s,y,1.6*s,1*s,'rgba(0,0,0,.65)')};
 const drip=(x,y,l,c)=>{g.fillStyle=c;g.fillRect(x,y,1,l);E(x+.5,y+l,1,1.3,c)};
 const hand=(cx,cy,s,c)=>{g.save();g.translate(cx,cy);g.scale(s,s);E(0,6,22,26,c[0]);const fg=[[-15,-22,-.25],[-6,-28,-.08],[4,-28,.08],[13,-23,.22]];for(const[fx,fy,r]of fg)E(fx,fy,4.6,13,c[0],r);E(25,4,5,13,c[0],.9);const gr=g.createRadialGradient(-4,0,2,0,6,26);gr.addColorStop(0,c[2]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.beginPath();g.ellipse(0,6,20,24,0,0,TAU);g.fill();for(const[fx,fy,r]of fg)E(fx,fy,3.6,12,c[1],r);g.restore()};
 return{g,ph,tw,rr,E,poly,line,curve,bg,glow,head,socket,eye,grin,nose,drip,hand,look,TAU};
};
K.FPOST=function(g,tw,anim,W,H){
 const sl=g.createLinearGradient(0,0,0,H);
 const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H/2,W*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.82)');g.fillStyle=v;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(0,0,0,.13)';for(let y=0;y<H;y+=3)g.fillRect(0,y,W,1);
 const R=anim?Math.random:(()=>{let s=3;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
 for(let i=0;i<W*H/14;i++){const c=R()<.5?0:255;g.fillStyle=`rgba(${c},${c},${c},.07)`;g.fillRect(R()*W|0,R()*H|0,1,1)}
 if(anim&&tw>.5&&R()<.22){const y=R()*H|0,h=4+R()*16|0,dx=(R()-.5)*18|0;g.drawImage(g.canvas,0,y,W,h,dx,y,W,h);g.fillStyle='rgba(180,0,0,.12)';g.fillRect(0,y,W,h)}
};
const F={};
/* ── 島（初級）── */
F.deep=h=>{const{g}=h;h.bg('#0b1a16','#020605');
 h.head(80,62,62,74,['#1d2c26','#56705f','#9bb5a2'],{ly:.55});
 for(let y=10;y<112;y+=5)for(let x=26;x<136;x+=6){const ox=(y/5%2)*3;if(((x+ox-80)/58)**2+((y-62)/70)**2<.9){g.strokeStyle='rgba(20,40,30,.35)';g.lineWidth=.8;g.beginPath();g.arc(x+ox,y,2.4,0,Math.PI);g.stroke()}}
 for(let i=0;i<3;i++){h.curve(24,58+i*8,30,62+i*8,28,68+i*8,'#7a2a30',1.6);h.curve(136,58+i*8,130,62+i*8,132,68+i*8,'#7a2a30',1.6)}
 h.socket(44,46,20,18,.6);h.socket(116,46,20,18,.6);
 const lk=h.look([.7,.2]);h.eye(44,46,15,14,{round:1,sc:'#d6d09e',iris:'#1a1408',ir:.28,pu:.9,look:lk,vein:true});h.eye(116,46,15,14,{round:1,sc:'#d6d09e',iris:'#1a1408',ir:.28,pu:.9,look:lk});
 h.E(75,66,1.2,4,'rgba(0,0,0,.7)');h.E(85,66,1.2,4,'rgba(0,0,0,.7)');
 h.grin(80,88,46,{up:7,open:.18+h.ph*.35,lip:'rgba(30,40,34,.9)',gum:'#4a2a2a',teeth:'#d8d2b8',n:16});
 for(let i=0;i<6;i++)h.drip(54+h.rr()*52|0,96,6+h.rr()*12|0,'rgba(150,200,170,.35)')};
F.octo=h=>{const{g}=h;h.bg('#0a1a14','#020604');
 h.head(80,48,50,60,['#2a3a30','#8a9c88','#c4d0bc'],{ly:-.2});
 h.socket(60,40,16,12,.75);h.socket(100,40,16,12,.75);h.eye(60,41,11,6,{blank:1,sc:'#e8ecdc'});h.eye(100,41,11,6,{blank:1,sc:'#e8ecdc'});
 h.nose(80,58,.9);const op=.5+h.ph*.5;h.E(80,80,20,10+op*10,'#2a0a0c');h.E(80,80,17,8+op*9,'#0a0204');
 for(let i=0;i<9;i++){const a=(i-4)/4,x0=80+a*10,ln=40+h.rr()*30;g.strokeStyle=i%2?'#3e5a40':'#577a54';g.lineWidth=7-Math.abs(a)*2;g.lineCap='round';g.beginPath();g.moveTo(x0,82);g.bezierCurveTo(x0+a*20,96,x0+a*50+(h.rr()-.5)*20,100,x0+a*60,82+ln*.6);g.stroke();
  for(let k=0;k<4;k++){h.E(x0+a*(14+k*12),92+k*3,1.3,1.3,'#c8d8b8')}}
 for(let i=0;i<5;i++)h.drip(60+h.rr()*40|0,70,8+h.rr()*10|0,'rgba(140,190,150,.4)')};
F.blob=h=>{const{g}=h;h.bg('#06080a','#000');
 for(let i=0;i<28;i++)h.E(h.rr()*160,h.rr()*112,12+h.rr()*26,10+h.rr()*20,i%3?'#0b0f0c':'#151d17');
 for(let i=0;i<12;i++)h.E(h.rr()*160,h.rr()*112,4+h.rr()*10,2+h.rr()*4,'rgba(120,170,130,.12)');
 const lk=h.look([-.6,.1]);const P=[[30,24,9],[66,18,7],[110,22,10],[140,40,6],[22,62,7],[50,52,12],[118,58,13],[86,46,6],[146,82,8],[30,94,9],[104,94,6],[66,100,5]];
 for(const[x,y,s]of P){h.socket(x,y,s*1.6,s*1.2,.8);h.eye(x,y,s,s*.55,{look:lk,sc:'#e6e2d0',iris:'#4a3a2a'})}
 h.grin(82,76,26,{up:6,open:.2+h.ph*.4,lip:'#5a2a30',n:12})};
F.fungus=h=>{const{g}=h;h.bg('#1a0a12','#040103');
 for(let i=0;i<2;i++){g.fillStyle='#2a1218';g.beginPath();g.ellipse(i?150:10,70,30,60,i?-.3:.3,0,TAU);g.fill()}
 h.head(80,66,50,64,['#3a2e2c','#a69690','#d4c6c0'],{ly:.3});
 for(let i=0;i<26;i++){const x=34+h.rr()*92,y=4+h.rr()*26;h.E(x,y,6+h.rr()*8,4+h.rr()*5,i%2?'#b45a6e':'#d07a8a');h.curve(x-5,y,x,y-4,x+5,y,'rgba(90,20,40,.6)',.8)}
 h.curve(34,30,80,20,126,30,'rgba(60,10,20,.7)',2);for(let i=0;i<5;i++)h.drip(44+i*18,28,6+h.rr()*12|0,'rgba(170,60,80,.7)');
 h.socket(62,52,15,12,.7);h.socket(98,52,15,12,.7);h.eye(62,54,11,6,{look:[0,-1.3],sc:'#e0d6cc',ir:.6});h.eye(98,54,11,6,{look:[0,-1.3],sc:'#e0d6cc',ir:.6});
 h.nose(80,70);g.fillStyle='#1a0406';g.beginPath();g.ellipse(80,90,10,5+h.ph*8,0,0,TAU);g.fill();for(let x=72;x<88;x+=3)g.fillStyle='#d6ccb8',g.fillRect(x,85-h.ph*2,2,2.5)};
F.shadow=h=>{const{g}=h;h.bg('#0a0a12','#000');
 g.fillStyle='#030305';g.beginPath();g.moveTo(40,112);g.quadraticCurveTo(30,30,80,8);g.quadraticCurveTo(130,30,120,112);g.fill();
 h.curve(56,24,40,4,52,-4,'#08080c',6);h.curve(104,24,120,4,108,-4,'#08080c',6);
 const o=h.ph<.3?0:1;if(o){h.glow(62,46,10,'rgba(255,255,255,.18)');h.glow(98,46,10,'rgba(255,255,255,.18)');h.E(62,46,2.2,2.6,'#f4f4f0');h.E(98,46,2.2,2.6,'#f4f4f0')}else{h.line([58,46,66,46],'#888',1);h.line([94,46,102,46],'#888',1)}
 h.grin(80,78,44,{up:12,open:.05+h.ph*.25,lip:false,dark:'#000',teeth:'#ecebe4',gum:'#000',n:20,th:5})};
F.invisible=h=>{const{g}=h;h.bg('#1a0606','#050101');
 for(let i=0;i<40;i++){g.fillStyle=`rgba(255,255,255,${.03+h.rr()*.05})`;g.fillRect(0,h.rr()*112,160,1+h.rr()*2)}
 g.globalAlpha=.16;h.head(80,56,64,70,['#000','#6a3030','#b07070']);g.globalAlpha=1;
 h.socket(54,44,18,12,.9);h.socket(106,44,18,12,.9);h.E(54,44,2,2,'#e8d8c8');h.E(106,44,2,2,'#e8d8c8');
 g.save();g.translate(80,80);g.rotate(Math.PI/2);h.grin(0,0,26,{up:4,open:.4+h.ph*.5,lip:'#8a2a30',n:12,th:5});g.restore();
 for(let i=0;i<5;i++)h.drip(70+h.rr()*20|0,100,6+h.rr()*10|0,'rgba(170,30,30,.6)')};
F.flesh=h=>{const{g}=h;h.bg('#2a0a0a','#080202');
 for(let i=0;i<24;i++)h.E(h.rr()*160,h.rr()*112,16+h.rr()*20,12+h.rr()*16,['#7a3434','#94473f','#5e2424'][i%3]);
 for(let i=0;i<16;i++)h.curve(h.rr()*160,h.rr()*112,h.rr()*160,h.rr()*112,h.rr()*160,h.rr()*112,'rgba(60,10,20,.5)',1);
 const lk=h.look([.5,.3]);h.head(56,50,36,42,['#5a2a24','#b08070','#d8b0a0'],{rot:-.4});h.head(112,64,30,38,['#5a2a24','#a87868','#d0a898'],{rot:.5});
 h.socket(46,38,12,9,.7);h.eye(46,40,8,4.5,{look:lk});h.socket(70,46,12,9,.7);h.eye(70,48,7,4,{look:lk});h.socket(120,50,12,9,.7);h.eye(120,52,9,5,{look:lk});
 g.save();g.translate(110,82);g.rotate(1.3);h.grin(0,0,14,{up:3,open:.3+h.ph*.3,n:8});g.restore();h.grin(56,78,18,{up:4,open:.2+h.ph*.4,n:9})};
F.mob=h=>{const{g}=h;h.bg('#0a0604','#000');h.glow(26,112,90,'rgba(220,110,30,.45)');
 for(const[x,y,s]of[[20,40,.45],[140,34,.5]]){g.save();g.translate(x,y);g.scale(s,s);h.head(0,0,40,48,['#120a06','#4a3424','#6a4c36'],{ly:.6});h.E(-13,-4,7,6,'#000');h.E(13,-4,7,6,'#000');h.grin(0,20,12,{up:3,open:.1,n:7});g.restore()}
 g.save();g.translate(80,62);g.rotate(-.13);h.E(0,-46,52,26,'#0c0806');h.head(0,0,46,60,['#1a100a','#8a6a54','#c49a7a'],{ly:.65,lx:-.4});h.E(0,-50,50,20,'#0c0806');
 h.socket(-17,-10,14,12,.8);h.socket(17,-10,14,12,.8);h.eye(-17,-9,9,5.5,{black:1});h.eye(17,-9,9,5.5,{black:1});
 h.nose(0,10);h.grin(0,32,17,{up:5,open:.08+h.ph*.3,n:10});for(let i=0;i<10;i++)h.E((h.rr()-.5)*60,(h.rr()-.2)*50,.8,.8+h.rr()*1.5,'#5a0808');g.restore();
 h.E(20,100,7,12,'#ffb040');h.E(20,102,3.5,7,'#fff0b0');g.fillStyle='#2a1808';g.fillRect(18,108,4,6)};
F.soldier=h=>{const{g}=h;h.bg('#0e120e','#000');
 h.head(80,58,56,66,['#0c0f0a','#2a3224','#44503a'],{ly:.5});g.fillStyle='#161a12';g.fillRect(24,30,112,6);
 const lens=(x,y,on)=>{h.E(x,y,19,19,'#0a0c08');h.E(x,y,16,16,'#141810');g.save();g.beginPath();g.arc(x,y,14,0,TAU);g.clip();g.fillStyle='#050605';g.fillRect(x-14,y-14,28,28);
  if(on){h.E(x,y+2,18,14,'#8a6a58');h.eye(x,y+2,13,8,{look:h.look([.6,0]),ir:.5})}g.fillStyle='rgba(200,230,255,.18)';g.beginPath();g.ellipse(x-5,y-6,8,3,-.6,0,TAU);g.fill();g.restore()};
 lens(56,48,1);lens(104,48,h.ph>.5);
 h.E(80,86,22,20,'#0a0c08');h.E(80,86,18,16,'#262c20');for(let i=0;i<6;i++)h.line([66,78+i*3,94,78+i*3],'rgba(0,0,0,.6)',1);h.E(80,86,6,6,'#050505')};
/* ── 集落（中級）── */
F.goat=h=>{const{g}=h;h.bg('#120a12','#030103');
 for(let i=0;i<22;i++)h.E(h.rr()*160,30+h.rr()*82,14+h.rr()*20,10+h.rr()*16,i%2?'#0b080b':'#171119');
 h.curve(52,34,14,20,30,-8,'#2e241a',9);h.curve(108,34,146,20,130,-8,'#2e241a',9);h.curve(52,34,14,20,30,-8,'rgba(255,255,255,.08)',2);
 h.head(80,46,40,34,['#0c080c','#2a1e26','#3e2e38']);
 const lk=h.look([.5,0]);h.eye(60,42,13,8,{sc:'#d8b840',iris:'#c8a020',ir:1.1,slit:'h',look:[lk[0]*.3,0],vein:false});h.eye(100,42,13,8,{sc:'#d8b840',iris:'#c8a020',ir:1.1,slit:'h',look:[lk[0]*.3,0],vein:false});
 for(const[x,y,w]of[[44,84,14],[84,78,18],[124,90,13]]){h.grin(x,y,w,{up:4,open:.25+h.ph*.4,lip:'#6a2030',n:Math.round(w/2.4)});h.drip(x-2,y+6,10+h.rr()*12|0,'rgba(200,220,180,.45)')}
 for(let i=0;i<6;i++)h.curve(14+i*26,112,10+i*24+h.rr()*20,88,30+i*22,70,'#0e090e',5)};
F.wind=h=>{const{g}=h;h.bg('#0c1622','#3a4a58');
 for(let i=0;i<50;i++){g.fillStyle='rgba(230,240,255,.3)';g.fillRect(h.rr()*160,h.rr()*112,6+h.rr()*18,1)}
 h.head(80,62,34,76,['#2a3440','#a8b8c4','#dce6ee']);
 for(let i=0;i<10;i++)h.curve(60+h.rr()*40,20+h.rr()*70,70+h.rr()*20,30+h.rr()*60,60+h.rr()*40,20+h.rr()*80,'rgba(80,110,140,.35)',.7);
 h.socket(66,40,13,16,.95);h.socket(94,40,13,16,.95);h.E(66,42,1.8,1.8,'#ff2a20');h.E(94,42,1.8,1.8,'#ff2a20');h.glow(66,42,6,'rgba(255,40,30,.4)');h.glow(94,42,6,'rgba(255,40,30,.4)');
 h.E(76,64,1,3,'rgba(0,0,0,.6)');h.E(84,64,1,3,'rgba(0,0,0,.6)');
 h.grin(80,92,30,{up:2,open:.06+h.ph*.4,dep:20,lip:'rgba(60,80,100,.9)',teeth:'#e8eef0',gum:'#2a3a4a',n:16,th:3})};
F.serpent=h=>{const{g}=h;h.bg('#0a160c','#020402');
 h.head(80,60,50,66,['#2a2418','#a8906c','#d4bc98'],{ly:.4});
 g.save();g.beginPath();g.ellipse(80,60,50,66,0,0,TAU);g.clip();for(let y=0;y<112;y+=4)for(let x=20;x<84;x+=5){const ox=(y/4%2)*2.5;if(x+ox<40+y*.35){g.fillStyle=(x+y)%3?'#3e6230':'#2e4a24';g.beginPath();g.arc(x+ox,y,2.6,0,Math.PI);g.fill()}}g.restore();
 h.socket(62,46,15,11,.6);h.socket(98,46,15,11,.6);h.eye(62,47,11,6.5,{sc:'#e0c840',iris:'#c0a020',ir:1,slit:'v',vein:false,look:h.look([.5,0])});h.eye(98,47,11,6.5,{sc:'#e0c840',iris:'#c0a020',ir:1,slit:'v',vein:false,look:h.look([.5,0])});
 h.nose(80,64,.8);h.grin(80,84,22,{up:3,open:.15+h.ph*.3,n:10});
 if(h.ph>.4){h.line([80,86,80,100],'#b02020',2);h.line([80,100,76,107],'#b02020',1.5);h.line([80,100,84,107],'#b02020',1.5)}};
F.toad=h=>{const{g}=h;h.bg('#0c0a06','#000');
 h.head(80,72,80,52,['#1c160e','#5a4a32','#7c6a4a'],{ly:-.5});for(let i=0;i<120;i++){const x=10+h.rr()*140,y=30+h.rr()*80;h.E(x,y,1+h.rr()*2.2,1+h.rr()*2,'rgba(30,22,10,.5)')}
 const lid=h.ph<.45?.62:.32;h.socket(48,52,20,12,.6);h.socket(112,52,20,12,.6);h.eye(48,54,15,8,{lid,lidc:'#4a3c28',sc:'#ddd2b0',look:[0,0]});h.eye(112,54,15,8,{lid,lidc:'#4a3c28',sc:'#ddd2b0',look:[0,0]});
 h.grin(80,90,62,{up:-2,open:.04+h.ph*.2,lip:'rgba(30,20,10,.9)',n:24,th:3,dep:10})};
F.glaaki=h=>{const{g}=h;h.bg('#061210','#0e2a24');
 h.head(80,62,52,66,['#2a3434','#8a9a9a','#c0cccc'],{ly:-.1});
 for(let i=0;i<22;i++){const a=h.rr()*TAU,r0=20+h.rr()*20,x=80+Math.cos(a)*r0,y=58+Math.sin(a)*r0*1.2;h.line([x,y,x+Math.cos(a)*40,y+Math.sin(a)*40],'#9aa0a8',1.4);h.E(x,y,1.5,1.5,'#3a0a0a')}
 h.socket(62,48,15,12,.65);h.socket(98,48,15,12,.65);h.eye(62,49,11,6,{sc:'#d8dcd6',iris:'#a8b0ae',ir:.6,pu:.15,look:h.look([.3,.4])});h.eye(98,49,11,6,{sc:'#d8dcd6',iris:'#a8b0ae',ir:.6,pu:.15,look:h.look([.3,.4])});
 h.nose(80,66);g.fillStyle='#140808';g.beginPath();g.ellipse(80,88,13,4+h.ph*7,0,0,TAU);g.fill();for(let i=0;i<7;i++)h.drip(56+h.rr()*48|0,92,8+h.rr()*16|0,'rgba(120,180,170,.4)')};
F.fire=h=>{const{g}=h;g.fillStyle='#0c0200';g.fillRect(0,0,160,112);
 for(let i=0;i<26;i++){const x=80+(h.rr()-.5)*150,y=112-h.rr()*110;h.glow(x,y,16+h.rr()*20,'rgba(255,120,30,.35)')}
 h.head(80,60,46,60,['#050202','#1a0c08','#2a160e']);
 for(let i=0;i<16;i++){const x=46+h.rr()*68,y=14+h.rr()*90;h.line([x,y,x+(h.rr()-.5)*14,y+(h.rr()-.5)*14,x+(h.rr()-.5)*20,y+(h.rr()-.5)*18],'#ff6a1a',1)}
 h.eye(62,48,11,6,{black:1,glow:'rgba(255,230,140,.9)',glint:false});h.E(62,48,6,3,'#fff4c0');h.eye(98,48,11,6,{black:1,glow:'rgba(255,230,140,.9)',glint:false});h.E(98,48,6,3,'#fff4c0');
 h.grin(80,82,26,{up:6,open:.15+h.ph*.4,dark:'#ffb040',teeth:'#1a0804',gum:'#ff7a20',lip:'#2a0a04',n:12})};
F.worm=h=>{const{g}=h;h.bg('#0e0a08','#000');
 h.E(80,56,80,64,'#4a443e');for(let r=70;r>8;r-=9){h.E(80,56,r,r*.82,r%18?'#5a524a':'#3e3832');
  const n=Math.max(8,r/2.6|0);for(let i=0;i<n;i++){const a=i/n*TAU,x=80+Math.cos(a)*(r-3),y=56+Math.sin(a)*(r-3)*.82;g.save();g.translate(x,y);g.rotate(a+Math.PI/2);g.fillStyle='#e2d8c2';g.fillRect(-1.2,0,2.4,4);g.restore()}}
 h.E(80,56,14,12,'#0a0404');g.save();g.translate(80,56);g.scale(.22,.22);h.head(0,0,40,50,['#3a2a22','#c0a088','#e8d0b8']);h.eye(-14,-6,9,5,{look:[0,0]});h.eye(14,-6,9,5,{look:[0,0]});g.fillStyle='#000';g.beginPath();g.ellipse(0,22,8,6+h.ph*8,0,0,TAU);g.fill();g.restore();
 for(let i=0;i<10;i++)h.curve(20+h.rr()*120,0,h.rr()*160,20,20+h.rr()*120,30,'#6a625a',2)};
F.color=h=>{const{g}=h;h.bg('#080808','#000');
 h.head(80,60,50,64,['#2a2a28','#8c8c88','#c8c8c2']);for(let i=0;i<30;i++){const x=40+h.rr()*80,y=10+h.rr()*100;h.line([x,y,x+(h.rr()-.5)*12,y+h.rr()*10,x+(h.rr()-.5)*16,y+h.rr()*18],'rgba(30,30,30,.6)',.8)}
 const iri=(x,y,r)=>{const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,'#fff');v.addColorStop(.3,`hsl(${(h.tw*200+x*3)%360},95%,70%)`);v.addColorStop(.7,`hsl(${(h.tw*200+x*3+120)%360},90%,45%)`);v.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)};
 h.socket(62,48,15,12,.9);h.socket(98,48,15,12,.9);iri(62,48,10);iri(98,48,10);
 h.nose(80,66);g.fillStyle='#000';g.beginPath();g.ellipse(80,88,12,4+h.ph*8,0,0,TAU);g.fill();iri(80,88,10+h.ph*6);
 for(let i=0;i<8;i++){const x=56+h.rr()*48;g.fillStyle=`hsla(${h.rr()*360|0},90%,60%,.5)`;g.fillRect(x,52+h.rr()*40,1.2,10+h.rr()*30)}};
F.dunwich=h=>{const{g}=h;h.bg('#140808','#020101');
 h.head(80,60,48,64,['#2a1c16','#a88a74','#d4b49c'],{ly:.4});h.curve(56,10,40,-6,46,-12,'#3a2a20',4);
 g.save();g.beginPath();g.moveTo(84,0);for(let y=0;y<=112;y+=8)g.lineTo(84+(y/8%2?6:-4),y);g.lineTo(160,112);g.lineTo(160,0);g.closePath();g.clip();g.fillStyle='#2a0e10';g.fillRect(80,0,80,112);
 for(let i=0;i<12;i++)h.curve(86,10+i*8,110+h.rr()*30,h.rr()*112,130+h.rr()*30,h.rr()*112,i%2?'#6a3a3a':'#4e2a2a',5);
 for(let i=0;i<7;i++){const x=96+h.rr()*50,y=12+h.rr()*86,s=2.5+h.rr()*4;h.eye(x,y,s,s*.6,{sc:'#e0d070',iris:'#5a2010',look:h.look([-.6,0])})}g.restore();
 h.socket(62,46,15,11,.6);h.eye(62,47,11,6,{look:h.look([.6,0]),iris:'#4a3020'});h.nose(70,64,.9);h.grin(68,84,16,{up:5,open:.1+h.ph*.3,n:8})};
F.elephant=h=>{const{g}=h;h.bg('#0c0a0a','#000');
 poly([12,24,0,80,30,104,52,60],'#4a4642');poly([148,24,160,80,130,104,108,60],'#4a4642');
 h.head(80,46,44,42,['#2a2826','#6e6a64','#96928a']);for(let i=0;i<22;i++)h.line([46+h.rr()*68,14+h.rr()*60,46+h.rr()*68,14+h.rr()*60],'rgba(30,28,26,.5)',.8);
 h.socket(62,42,13,10,.7);h.socket(98,42,13,10,.7);h.eye(62,43,9,5,{iris:'#a01818',ir:.7,look:h.look([.4,.2])});h.eye(98,43,9,5,{iris:'#a01818',ir:.7,look:h.look([.4,.2])});
 g.strokeStyle='#5e5a54';g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(80,60);g.quadraticCurveTo(86,94,64,104);g.stroke();
 h.E(62,104,10,8,'#3a0a0a');for(let i=0;i<10;i++){const a=i/10*TAU;g.fillStyle='#e0d8c0';g.fillRect(62+Math.cos(a)*6-1,104+Math.sin(a)*5-1,2,2)}h.E(62,104,4,3,'#000');
 poly([50,68,56,70,46,100],'#e0d8c0');poly([110,68,104,70,114,100],'#e0d8c0');function poly(p,c){h.poly(p,c)}};
/* ── 都市（上級）── */
F.nyar=h=>{const{g}=h;h.bg('#120810','#000');
 poly(h,[20,112,50,82,80,96,110,82,140,112],'#0a0a0e');poly(h,[66,86,80,112,94,86,80,94],'#e8e4dc');poly(h,[77,92,83,92,82,112,78,112],'#6a0c14');
 h.head(80,46,36,46,['#000','#0a080c','#141016']);g.save();g.beginPath();g.ellipse(80,46,30,40,0,0,TAU);g.clip();g.fillStyle='#000';g.fillRect(40,0,80,100);
 for(let i=0;i<40;i++){g.fillStyle=`rgba(255,255,255,${.1+h.rr()*.5})`;g.fillRect(50+h.rr()*60,8+h.rr()*76,1,1)}g.restore();
 const on=h.ph>.25;for(const[x,y]of[[68,36],[92,36],[80,52]]){h.glow(x,y,10,'rgba(255,60,20,.4)');if(on){h.E(x,y,3,2.2,'#ff3a18');h.E(x,y,1.2,1.2,'#fff0a0')}}
 h.grin(80,72,22,{up:6,open:.04+h.ph*.12,lip:false,dark:'#000',teeth:'#ecebe4',gum:'#000',n:14,th:3})};
function poly(h,p,c){h.poly(p,c)}
F.tindalos=h=>{const{g}=h;g.fillStyle='#04080c';g.fillRect(0,0,160,112);
 for(let i=0;i<10;i++){g.fillStyle=`rgba(60,120,200,${.05+h.rr()*.08})`;g.beginPath();g.moveTo(0,h.rr()*112);g.lineTo(160,h.rr()*112);g.lineTo(160,h.rr()*112);g.fill()}
 poly(h,[16,112,34,40,80,6,126,40,144,112],'#141c24');poly(h,[44,64,80,14,116,64,100,104,60,104],'#2a3844');poly(h,[80,14,116,64,100,104,80,90],'#1e2a34');
 h.line([44,64,80,14,116,64],'#4a6a84',1);h.eye(64,56,9,5,{blank:1,sc:'#b8d8f4',vein:false});h.eye(96,56,9,5,{blank:1,sc:'#b8d8f4',vein:false});
 h.grin(80,84,18,{up:1,open:.2+h.ph*.3,lip:'#0a1218',teeth:'#c8d8e0',gum:'#0a2030',n:12});
 if(h.ph>.3){g.strokeStyle='#3a80c0';g.lineWidth=3;g.beginPath();g.moveTo(80,90);g.quadraticCurveTo(74,104,70+h.ph*30,112);g.stroke();h.E(70+h.ph*30,110,3,2,'#60c0ff')}};
F.hound=F.tindalos;
F.ghoul=h=>{const{g}=h;h.bg('#100e0a','#000');
 h.curve(44,34,30,4,40,-4,'#4e4e44',8);h.curve(116,34,130,4,120,-4,'#4e4e44',8);
 h.head(80,52,46,50,['#22231c','#6a6c5e','#9a9c8c']);h.head(80,84,30,24,['#22231c','#5e6052','#8a8c7c'],{ly:-.6});
 for(let i=0;i<20;i++)h.E(40+h.rr()*80,20+h.rr()*80,1+h.rr()*2,1+h.rr()*1.5,'rgba(60,80,40,.45)');
 h.socket(60,46,14,11,.7);h.socket(100,46,14,11,.7);h.eye(60,47,10,6,{sc:'#d8d098',iris:'#5a4010',look:h.look([-.5,.2])});h.eye(100,47,10,6,{sc:'#d8d098',iris:'#5a4010',look:h.look([-.5,.2])});
 h.E(80,72,7,4,'#1a1a14');h.grin(80,94,26,{up:7,open:.2+h.ph*.4,lip:'#2a2a20',teeth:'#cfc6a8',n:11,th:5});
 h.poly([60,90,63,90,61.5,99],'#e0d8c0');h.poly([97,90,100,90,98.5,99],'#e0d8c0')};
F.yog=h=>{const{g}=h;g.fillStyle='#04020a';g.fillRect(0,0,160,112);
 const sph=(x,y,r,big)=>{const v=g.createRadialGradient(x-r*.35,y-r*.35,1,x,y,r);v.addColorStop(0,'rgba(255,255,255,.95)');v.addColorStop(.35,`hsla(${(x*7+y*3+h.tw*60)%360|0},85%,60%,.85)`);v.addColorStop(1,'rgba(20,0,40,.2)');g.fillStyle=v;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  g.save();g.beginPath();g.arc(x,y,r*.8,0,TAU);g.clip();h.eye(x,y,r*.7,r*.4,{look:h.look([.5,.3]),sc:'#f0ece0',iris:'#2a1a40'});g.restore()};
 for(let i=0;i<20;i++)sph(h.rr()*160,h.rr()*112,5+h.rr()*16);sph(80,56,30,1)};
F.sphere=F.yog;
F.hastur=h=>{const{g}=h;h.bg('#0a0804','#2a2006');
 h.E(132,14,6,6,'#000');h.glow(132,14,12,'rgba(0,0,0,.5)');
 poly(h,[6,112,36,28,80,4,124,28,154,112],'#a8882a');for(let i=0;i<16;i++){g.fillStyle=i%2?'#7a6018':'#c8a838';g.fillRect(8+i*9.5,56+h.rr()*30,4,60)}
 h.E(80,52,30,38,'#000');h.head(80,52,24,32,['#b8b4a8','#e8e4d8','#f8f4ec']);
 h.E(70,46,5.5,3,'#000');h.E(90,46,5.5,3,'#000');if(h.ph>.4){h.E(70,46,1,1,'#ffe060');h.E(90,46,1,1,'#ffe060')}h.line([72,68,80,66,88,68],'#5a5a50',1.2);
 h.line([84,22,82,34,86,44,83,56,87,70],'#2a2a24',1.2);if(h.ph>.6){g.fillStyle='#000';g.beginPath();g.moveTo(84,22);g.lineTo(82,34);g.lineTo(86,44);g.lineTo(90,40);g.lineTo(88,28);g.fill()}};
F.yellow=h=>{const{g}=h;h.bg('#0e0a04','#1a1404');
 poly(h,[14,112,40,34,80,10,120,34,146,112],'#b8962e');for(let i=0;i<12;i++){g.fillStyle=i%2?'#806418':'#d0b040';g.fillRect(16+i*11,62+h.rr()*30,5,60)}
 h.E(80,56,26,34,'#000');h.head(80,56,22,30,['#c0bcb0','#ecE8dc','#fcf8f0']);
 h.E(71,50,4.5,2.2,'#000');h.E(89,50,4.5,2.2,'#000');h.grin(80,70,12,{up:5,open:.02,lip:'#5a5a50',dark:'#000',teeth:'#000',gum:'#000',n:6})};
F.yith=h=>{const{g}=h;h.bg('#0a0c12','#000');
 poly(h,[80,0,150,112,10,112],'#2a2620');h.curve(60,30,20,20,14,50,'#3a342a',7);h.curve(100,30,140,20,146,50,'#3a342a',7);
 h.head(80,64,40,50,['#2a2420','#a89888','#d8c8b8'],{ly:.2});h.socket(66,56,12,9,.6);h.socket(94,56,12,9,.6);
 h.eye(66,57,8,4.5,{look:[-.8,.4],iris:'#3a6a9a',glow:'rgba(120,180,255,.4)'});h.eye(94,57,8,4.5,{look:h.look([.8,-.3]),iris:'#3a6a9a',glow:'rgba(120,180,255,.4)'});
 h.nose(80,72,.8);h.line([70,90,80,90.5,90,90],'#5a3a3a',1.2)};
F.swapped=h=>{const{g}=h;h.bg('#0c0c10','#000');
 h.head(80,60,48,62,['#2a201c','#a88a78','#d4b8a4'],{ly:-.1});h.E(80,6,50,22,'#16100c');
 g.fillStyle='#8a8a90';g.fillRect(36,22,88,3);g.fillStyle='#c8c8d0';g.fillRect(36,22,88,1);h.E(80,23,3,3,'#3a80ff');
 h.socket(62,46,14,11,.6);h.socket(98,46,14,11,.6);h.eye(62,47,10,6,{look:[-.9,.1]});h.eye(98,47,10,6,{look:h.look([.9,-.2])});
 h.nose(80,64);g.save();g.translate(80,84);g.rotate(-.12);h.grin(6,0,22+h.ph*8,{up:7,open:.08+h.ph*.15,n:12});g.restore()};
F.shaggai=h=>{const{g}=h;h.bg('#0c0a10','#000');
 h.head(80,60,48,62,['#2a201c','#9a8070','#c8ac98'],{ly:.3});
 h.socket(62,46,16,13,.9);h.socket(98,46,14,11,.6);h.E(62,47,10,7,'#120808');
 g.fillStyle='rgba(160,210,255,.35)';g.beginPath();g.ellipse(54,40,14,5,-.6,0,TAU);g.fill();g.beginPath();g.ellipse(70,38,14,5,.5,0,TAU);g.fill();
 h.E(62,46,6,4.5,'#2a5a20');h.E(62,46,4,3,'#4a9a30');h.E(60,44,1,1,'#c0ff80');h.E(64,44,1,1,'#c0ff80');h.drip(62,52,10,'rgba(120,20,20,.8)');
 h.eye(98,47,10,6,{look:h.look([.6,0]),pu:.2});h.nose(80,64);g.fillStyle='#120406';g.beginPath();g.ellipse(80,86,9,3+h.ph*6,0,0,TAU);g.fill();
 for(let i=0;i<14;i++){const x=40+h.rr()*80,y=30+h.rr()*70;h.E(x,y,1.2,.8,'#0a0a0a',h.rr()*3)}};
F.insect=h=>{F.shaggai(h);const{g}=h;for(let i=0;i<120;i++){const x=20+h.rr()*120,y=10+h.rr()*100;h.E(x,y,1.3,.8,'#050505',h.rr()*3)}};
F.ygolonac=h=>{const{g}=h;h.bg('#140808','#020101');
 h.E(80,112,80,40,'#a08878');h.E(80,96,60,26,'#c8a898');h.E(80,74,14,6,'#5a1a14');
 const hnd=(x,y,s,r)=>{g.save();g.translate(x,y);g.rotate(r);h.hand(0,0,s,['#8a6a5a','#c8a898','#e8ccbc']);h.grin(0,8,10*s/.9,{up:3,open:.3+h.ph*.4,lip:'#7a2a30',n:7});if(h.ph>.5){g.fillStyle='#b03040';g.beginPath();g.ellipse(0,18*s,4,3+h.ph*3,0,0,TAU);g.fill()}g.restore()};
 hnd(40,54,1.15,-.25);hnd(122,50,1.25,.25)};
F.mouth=h=>{const{g}=h;h.bg('#120808','#020101');h.E(80,112,60,30,'#3a2a24');
 g.save();g.translate(80,58);h.hand(0,0,1.6,['#8a6a5a','#c8a898','#e8ccbc']);h.grin(0,12,15,{up:4,open:.3+h.ph*.5,lip:'#7a2a30',n:9,th:5});g.restore()};
F.atlach=h=>{const{g}=h;h.bg('#0c080a','#000');
 for(let i=0;i<14;i++){const a=i/14*TAU;h.line([80,56,80+Math.cos(a)*120,56+Math.sin(a)*120],'rgba(220,220,230,.3)',.7)}
 for(let r=14;r<90;r+=12){g.strokeStyle='rgba(220,220,230,.22)';g.lineWidth=.7;g.beginPath();g.arc(80,56,r,0,TAU);g.stroke()}
 for(let i=0;i<8;i++){const s=i<4?-1:1,k=i%4;h.curve(80+s*16,66,80+s*(40+k*10),20+k*12,80+s*(58+k*18),70+k*14,'#1e181c',5)}
 h.E(80,78,30,24,'#1e181c');h.head(80,50,22,26,['#3a2a26','#c0aa98','#e4d2c2']);
 for(let i=0;i<6;i++){const x=68+i*4.8,y=34-Math.sin(i/5*Math.PI)*3;h.E(x,y,1.8,1.8,'#2a0000');h.E(x,y,1,1,'#ff3030')}
 h.eye(72,50,6,3.4,{look:h.look([.5,0])});h.eye(88,50,6,3.4,{look:h.look([.5,0])});h.grin(80,64,10,{up:4,open:.1+h.ph*.3,n:8,th:2.6})};
F.spider=F.atlach;
F.pale=h=>{const{g}=h;h.bg('#08080c','#000');
 h.E(80,10,56,30,'#060608');h.head(80,62,46,62,['#5a5a60','#d4d4d8','#f4f4f6'],{ly:-.2});h.E(80,8,52,22,'#060608');h.poly([28,30,40,10,46,70,32,110],'#060608');h.poly([132,30,120,10,114,70,128,110],'#060608');
 h.socket(62,48,15,12,.85);h.socket(98,48,15,12,.85);h.eye(62,49,9,5.5,{black:1});h.eye(98,49,9,5.5,{black:1});
 h.nose(80,66,.8);h.grin(80,86,20,{up:7,open:.05+h.ph*.3,lip:'#3a4a6a',gum:'#4a2a3a',n:12})};
F.thrall=h=>{const{g}=h;h.bg('#0a100e','#000');
 h.line([112,112,130,20],'#6a7068',3);h.line([120,112,146,34],'#6a7068',2);
 h.head(76,60,46,60,['#1e2420','#6a7a6c','#98a898'],{ly:.2});for(let i=0;i<16;i++)h.E(46+h.rr()*60,20+h.rr()*80,2+h.rr()*4,1+h.rr()*3,'rgba(40,30,20,.45)');
 h.socket(58,48,15,12,.8);h.socket(94,48,15,12,.8);h.eye(58,49,10,6,{blank:1,sc:'#d8ddd6'});h.eye(94,49,10,6,{blank:1,sc:'#d8ddd6'});
 h.nose(76,66);g.fillStyle='#0a0404';g.beginPath();g.ellipse(76,88,10,4+h.ph*7,0,0,TAU);g.fill();for(let x=68;x<84;x+=3.2){g.fillStyle='#bcb4a0';g.fillRect(x,85-h.ph*2,2.2,2.5)}};
F.faceless=h=>{const{g}=h;h.bg('#0a0a0c','#000');
 h.E(80,18,54,36,'#0a0806');h.head(80,64,44,58,['#3a2a22','#b0907a','#d8b8a0'],{ly:-.3});h.E(80,16,50,26,'#0a0806');h.poly([30,30,42,14,40,80,30,100],'#0a0806');h.poly([130,30,118,14,120,80,130,100],'#0a0806');
 h.socket(64,54,12,8,.14);h.socket(96,54,12,8,.14);h.socket(80,68,4,8,.12);
 if(h.ph>.55){g.save();g.globalAlpha=Math.min(1,(h.ph-.55)*3);h.grin(80,88,18,{up:6,open:.05,lip:'rgba(60,30,30,.6)',n:10,th:2.5});g.restore()}else h.curve(66,86,80,88,94,86,'rgba(60,30,30,.25)',1)};
K.FACE2=F;
})(window.K7);
