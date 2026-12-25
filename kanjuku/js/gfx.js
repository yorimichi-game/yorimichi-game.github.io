// 描画の土台：共通の光・汚れ・映りこみの計算と、画面の仕上げ
import * as THREE from 'three';
export const Q = { level: 2, refl: 1, msaa: 4, dpr: 1.5, st: 8 }; // 画質
const v = x => ({ value: x });
export const U = {
  uLM: v(null), uShR: v(null), uShG: v(null), uShB: v(null), uGridA: v(null), uGridB: v(null), uStD: v(null), uStT: v(null),
  uEnv0: v(null), uEnv1: v(null), uEnv2: v(null), uRefl: v(null), uRes: v(new THREE.Vector2(1, 1)), uCam: v(new THREE.Vector3()), uTime: v(0),
  uOcc: v(null), uOccC: v(new THREE.Vector4(0, 0, 36, 28)), uSun: v(new THREE.Vector3(.36, .8, .42).normalize()), uSunOcc: v(null), uPass: v(0), uReflOn: v(1), uFlash: v(0)
};
export const TOM = new THREE.Color(.50, .022, .010), ORA = new THREE.Color(.80, .21, .008);
export const COMMON = /* glsl */`
precision highp float; precision highp sampler2D; precision highp sampler3D; precision highp sampler2DArray; precision highp samplerCube;
uniform sampler2D uLM,uStD,uStT,uRefl,uOcc,uSunOcc; uniform sampler3D uShR,uShG,uShB; uniform sampler2DArray uGridA,uGridB; uniform samplerCube uEnv0,uEnv1,uEnv2;
uniform vec2 uRes; uniform vec3 uCam,uSun; uniform float uTime,uPass,uReflOn; uniform vec4 uOccC;
const vec3 GMIN=vec3(-36.,.2,-14.),GSZ=vec3(72.,4.5,28.),GN=vec3(61.,6.,25.);
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);} float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float lum(vec3 c){return dot(c,vec3(.25,.6,.15));}
// 空間に置いた光（人や投げた物を照らす）
vec3 probe(vec3 p,vec3 n){vec3 q=clamp((p-GMIN)/GSZ,0.,1.);q=(q*(GN-1.)+.5)/GN;vec4 r=texture(uShR,q),g=texture(uShG,q),b=texture(uShB,q);vec4 k=vec4(1.,n*.667);return max(vec3(dot(r,k),dot(g,k),dot(b,k)),vec3(.004));}
vec3 envc(vec3 p,vec3 d,float lod){vec3 a,b,c;float z=p.x<-20.?0.:p.x>20.?2.:1.;if(z==1.){a=vec3(-20,0,-14);b=vec3(20,4.2,14);c=vec3(0,2.1,1.8);}else{a=vec3(z<1.?-36.:20.,0.,-14.);b=vec3(z<1.?-20.:36.,11.,14.);c=vec3(z<1.?-24.5:24.5,2.4,3.);}
 vec3 i=1./(d+vec3(1e-5)),t=max((a-p)*i,(b-p)*i);float m=min(t.x,min(t.y,t.z));vec3 r=p+d*max(m,0.)-c;return z==0.?textureLod(uEnv0,r,lod).rgb:z==1.?textureLod(uEnv1,r,lod).rgb:textureLod(uEnv2,r,lod).rgb;}
// 汚れ：近くの飛び散りを格子から引いて、面に投影する
struct Wet{float a,pulp,seed;vec3 col;vec3 n;};
void oneSt(float id,vec3 p,vec3 N,inout Wet w){int i=int(id)-1;vec4 a=texelFetch(uStD,ivec2(i*4,0),0),b=texelFetch(uStD,ivec2(i*4+1,0),0),c=texelFetch(uStD,ivec2(i*4+2,0),0);vec3 d=p-a.xyz;float r=a.w,h=dot(d,b.xyz);if(abs(h)>.34)return;float fc=smoothstep(-.05,.45,dot(N,b.xyz));if(fc<=0.)return;
 vec3 T=c.xyz,B=cross(b.xyz,T);float x=dot(d,B),y=dot(d,T);float age=uTime-c.w,ty=floor(b.w),va=fract(b.w)*16.;float grow=smoothstep(0.,.07,age);vec2 q=vec2(x,y)/(2.*r*mix(.45,1.,grow));vec3 s=vec3(0);vec2 cell=vec2(mod(va,4.),floor(va/4.));
 if(abs(q.x)<.5&&abs(q.y)<.5){float lod=clamp(log2(length(p-uCam)*.55/r)+.0,0.,5.);s=textureLod(uStT,(vec2(q.x,-q.y)+.5+cell)/vec2(4.,2.)*vec2(1.,1.),lod).rgb;}
 // たれる筋
 float vert=1.-abs(b.y);if(vert>.5&&y<r*.35&&abs(x)<r*.75){float k=x/(r*.105),ci=floor(k),rn=h21(vec2(ci,id)),f=(fract(k)-.5-(h11(ci*7.+id)-.5)*.5)*1.9;if(rn>.64){float L=min(age*(.05+.12*h11(ci+id)),(.25+.95*rn*rn)*r*1.5)*(1.-abs(x)/r);float yy=-(y-r*.05*(rn-.5));if(yy>-r*.25&&yy<L){float wd=mix(.34,.20,clamp(yy/max(L,.01),0.,1.))+.16*smoothstep(L-.03,L-.008,yy);float dr=smoothstep(wd,wd-.12,abs(f))*smoothstep(L,L-.010,yy);s.r=max(s.r,dr*.85);}}}
 float al=min(1.,s.r*1.30)*fc*smoothstep(.34,.22,abs(h));if(al<.004)return;vec3 col=ty<.5?vec3(${TOM.r},${TOM.g},${TOM.b}):vec3(${ORA.r},${ORA.g},${ORA.b});float pu=s.g*fc;col=mix(col,ty<.5?vec3(.62,.075,.03):vec3(.90,.36,.03),pu*.75);col=mix(col,vec3(.72,.55,.22),s.b*.8*fc);w.col=mix(w.col,col,clamp(al*1.3,0.,1.));w.a=max(w.a,al)+(1.-max(w.a,al))*min(w.a,al)*.6;w.pulp=max(w.pulp,pu);
 vec2 e=vec2(.5);w.n+=(B*(h21(floor(q*90.)+id)-.5)+T*(h21(floor(q.yx*90.)+id)-.5))*pu*.5;}
Wet stain(vec3 p,vec3 N){Wet w;w.a=0.;w.pulp=0.;w.seed=0.;w.col=vec3(0);w.n=vec3(0);vec3 g=vec3((p.x+36.)*2.,(p.z+14.)*2.,p.y*2.);if(g.x<0.||g.y<0.||g.z<0.||g.x>=144.||g.y>=56.||g.z>=12.)return w;ivec3 c=ivec3(g);
 #if ST>4
 vec4 b=texelFetch(uGridB,c,0);if(b.w>.5)oneSt(b.w,p,N,w);if(b.z>.5)oneSt(b.z,p,N,w);if(b.y>.5)oneSt(b.y,p,N,w);if(b.x>.5)oneSt(b.x,p,N,w);
 #endif
 vec4 a=texelFetch(uGridA,c,0);if(a.w>.5)oneSt(a.w,p,N,w);if(a.z>.5)oneSt(a.z,p,N,w);if(a.y>.5)oneSt(a.y,p,N,w);if(a.x>.5)oneSt(a.x,p,N,w);return w;}
// 動く物の足もとの影（真上からの高さの地図をぼかして使う）
float occl(vec3 p){vec2 u=(p.xz-uOccC.xy)/uOccC.zw+.5;if(u.x<.01||u.y<.01||u.x>.99||u.y>.99)return 1.;float s=0.;for(int i=0;i<13;i++){float r=sqrt((float(i)+.5)/13.);float t=float(i)*2.39996;vec2 o=vec2(cos(t),sin(t))*r;float h=texture(uOcc,u+o*.30/uOccC.zw).r-p.y;s+=smoothstep(.0,.16,h)*.66*exp(-max(h,0.)*.9);if(i<6){float h2=texture(uOcc,u+o*.11/uOccC.zw).r-p.y;s+=smoothstep(.0,.06,h2)*1.0*exp(-max(h2,0.)*4.5);}}return 1.-min(s/13.,.88);}
float sunSh(vec3 p){if(abs(p.x)<20.)return 1.;vec3 q=p-uSun*(p.y/uSun.y);vec2 u=(q.xz-uOccC.xy)/uOccC.zw+.5;if(u.x<.01||u.y<.01||u.x>.99||u.y>.99)return 1.;float s=0.;for(int i=0;i<5;i++){vec2 o=vec2(float(i%2)-.5,float(i/2)-1.)*.03;s+=texture(uSunOcc,u+o/uOccC.zw).r>p.y+.04?1.:0.;}return 1.-s/5.;}
vec3 fres(vec3 f0,float c){return f0+(1.-f0)*pow(clamp(1.-c,0.,1.),5.);}
`;
const FS = /* glsl */`
in vec3 vP,vN; in vec2 vUv,vL; in vec4 vC; in vec3 vE; in vec3 vM; uniform sampler2D map; uniform vec3 uK;
#ifdef OUTD
uniform sampler2D mapN;
#endif
layout(location=0) out vec4 o;
void main(){
 #ifdef OUTD
 {float sg=sign(vP.x);vec3 q=normalize(vP-uCam),O=vec3(sg*uCam.z,sg*uCam.x-36.,uCam.y),D=vec3(sg*q.z,sg*q.x,q.y);vec2 a=O.xy-vec2(0.,-.4);float A=dot(D.xy,D.xy),B=dot(a,D.xy),C=dot(a,a);vec3 K=vec3(0.,-.4,1.7);float lo=uPass>.5?2.:0.;
 float s=(-B+sqrt(max(B*B-A*(C-1764.),0.)))/A;if(D.z<0.)s=min(s,-O.z/D.z);vec3 d=normalize(O+D*s-K);vec3 c=textureLod(map,clamp(vec2(atan(d.x,d.y)/3.35103+.5,(asin(clamp(d.z,-1.,1.))+.837758)/1.989675),.002,.998),lo).rgb;
 s=(-B+sqrt(max(B*B-A*(C-169.),0.)))/A;d=normalize(O+D*s-K);vec4 n=textureLod(mapN,clamp(vec2(atan(d.x,d.y)/3.35103+.5,(asin(clamp(d.z,-1.,1.))+.837758)/1.989675),.002,.998),lo);c=mix(c,n.rgb,n.a);o=vec4(c*c*uK.y*.55+c*uK.y,1.);return;}
 #endif
 vec4 t=texture(map,vUv);
 #ifdef ALPHA
 if(t.a<.45)discard;
 #endif
 #ifdef NOMAP
 t=vec4(1.);
 #endif
 #ifdef CALYX
 if(vC.a<.5)t.rgb=vec3(1);
 #endif
 #ifdef GOODS
 t.rgb=mix(vC.rgb,t.rgb,vC.a);vec3 alb=t.rgb;
 #else
 vec3 alb=t.rgb*vC.rgb;
 #endif
 vec3 N=normalize(vN);
 #ifdef TWO
 if(!gl_FrontFacing)N=-N;
 #endif
 vec3 V=normalize(uCam-vP);float rough=vM.x,met=vM.y;
 #ifdef LM
 vec3 e=texture(uLM,vL).rgb;e=e*e*8.;
 #else
 vec3 e=vE;
 #ifdef MESH
 e=mix(vec3(lum(e)),e,.45);
 #endif
 #endif
 #ifdef MOV
 e=probe(vP+N*.1,N)*mix(.6,1.,smoothstep(-.1,.4,vP.y));
 #endif
 #ifdef GOODS
 e*=mix(.80,1.12,clamp(N.y*.5+.5,0.,1.))*mix(.88,1.,clamp(dot(N,V)+.3,0.,1.));
 #endif
 #ifdef STAIN
 Wet w=stain(vP,N);alb=mix(alb,w.col,clamp(w.a,0.,1.));rough=mix(rough,.16+.3*w.pulp,min(1.,w.a*1.6));met*=1.-w.a;vec3 N0=N;N=normalize(N+w.n*w.a);
 #endif
 #ifdef SHADOW
 if(N.y>.5){float le=lum(e);float ss=sunSh(vP);e*=mix(1.,.30,(1.-ss)*smoothstep(1.4,2.6,le));e*=occl(vP);}
 #endif
 float nv=max(dot(N,V),.02);vec3 f0=mix(vec3(.04),alb,met),F=fres(f0,nv);vec3 R=reflect(-V,N);float so=clamp(lum(e)*1.5+.05,0.,1.);vec3 sp;
 #ifdef FLOOR
 float gl=t.a;rough=mix(.30,.10,gl);
 #ifdef STAIN
 rough=mix(rough,.05,clamp(w.a*1.4,0.,1.));F=fres(vec3(mix(.045,.05,w.a)),nv);
 #endif
 if(uPass<.5&&uReflOn>.5){vec2 q=gl_FragCoord.xy/uRes;float l=mix(3.6,1.6,gl)*(1.-.55*float(rough<.09));vec2 j=(vec2(h21(gl_FragCoord.xy),h21(gl_FragCoord.yx+7.))-.5);sp=vec3(0);
 #ifdef STAIN
 q+=w.n.xz*.05*w.a;
 #endif
 for(int i=0;i<5;i++){float k=float(i)-2.+j.x;sp+=textureLod(uRefl,q+vec2(j.y*.004*rough*8.,k*.010*rough*6.),l).rgb;}sp/=5.;}
 else sp=envc(vP,R,rough*8.)*so;
 F*=mix(.55,1.25,gl);
 #else
 sp=envc(vP,R,clamp(rough*7.,0.,6.))*so*(1.-.55*rough);
 #endif
 vec3 c=alb*e*(1.-met)*(1.-F*.6)+sp*F*uK.x;
 #ifdef EMIS
 c+=t.rgb*uK.y;
 #endif
 c+=alb*vM.z*uK.z;
 o=vec4(c,1.);
}`;
const VS = /* glsl */`
uniform vec3 uRM; uniform sampler2D map; out vec3 vP,vN; out vec2 vUv,vL; out vec4 vC; out vec3 vE,vM;
#ifdef QUADS
in vec2 aL; in vec4 aC;
#endif
#ifdef MESH
in vec4 aC,aL; in float aK;
#endif
#ifdef GOODS
in vec4 aC; in vec4 iA,iB,iL;
#ifdef DYN
in vec4 iQ;
#endif
#endif
#ifdef MOV
in vec4 aC;in vec3 aM;uniform mat4 uMM;
#endif
#ifdef FRUIT
in vec4 iA,iB,iL,aC; uniform vec3 uCol; uniform vec3 uScl;
#endif
vec3 rq(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
void main(){vec3 p=position,n=normal;vUv=uv;vL=vec2(0);vC=vec4(1);vE=vec3(1);vM=uRM;
 #ifdef QUADS
 vL=aL;vC=aC;
 #endif
 #ifdef MESH
 p=p*80.-40.;vC=vec4(aC.rgb*aC.rgb*1.3,1.);vE=aL.rgb*aL.rgb*8.;vM=vec3(aL.a,aK,aC.a);
 #endif
 #ifdef GOODS
 float k=iB.y;vC=aC;vUv=(vec2(mod(k,16.),7.-floor(k/16.+.001))+uv*.984+.008)/vec2(16.,8.);
 // ふたや本体の色は、絵の地の色を使う
 if(aC.a<.5&&aC.r>1.5)vC=vec4(textureLod(map,(vec2(mod(k,16.),7.-floor(k/16.+.001))+vec2(.03,.55))/vec2(16.,8.),2.).rgb,0.);
 p*=iB.x;
 #ifdef DYN
 p=rq(iQ,p)+iA.xyz;n=rq(iQ,n);
 #else
 if(iB.z>.5){p=vec3(p.x,p.z,-p.y+iB.w);n=vec3(n.x,n.z,-n.y);}
 float c=cos(iA.w),s=sin(iA.w);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iA.xyz;n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
 #endif
 vE=iL.rgb*iL.rgb*8.;
 #endif
 #ifdef FRUIT
 p*=uScl*iA.w;n=normalize(n/uScl);vec4 q=vec4(sin(iB.y*.5),0.,sin(iB.z*.5),0.);q.w=sqrt(max(0.,1.-dot(q.xyz,q.xyz)*.5));q=normalize(q);p=rq(q,p);n=rq(q,n);float c=cos(iB.x),s=sin(iB.x);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iA.xyz;n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);vE=iL.rgb*iL.rgb*8.*mix(.34,1.08,smoothstep(-.35,.8,n.y));vC=vec4(mix(aC.rgb,uCol,aC.a),aC.a);
 #endif
 #ifdef MOV
 vC=aC;vM=aM;p=(uMM*vec4(p,1.)).xyz;n=mat3(uMM)*n;
 #endif
 #ifdef INSET
 p-=n*.006;
 #endif
 vP=p;vN=n;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;
export function mat(def, o = {}) {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: COMMON + FS, defines: { ...def, ST: Q.st }, uniforms: { ...U, map: v(o.map || null), mapN: v(o.mapN || null), uRM: v(new THREE.Vector3(o.rough ?? .5, o.metal ?? 0, 0)), uK: v(new THREE.Vector3(o.spec ?? 1, o.emis ?? 0, o.glow ?? 0)), uCol: v(new THREE.Color(...(o.col || [1, 1, 1]))), uScl: v(new THREE.Vector3(...(o.scl || [1, 1, 1]))), uMM: v(new THREE.Matrix4()) } });
  if (o.two) m.side = THREE.DoubleSide; if (o.off) { m.polygonOffset = true; m.polygonOffsetFactor = o.off; m.polygonOffsetUnits = o.off; } return m;
}
// ---------- 仕上げ ----------
const FV = `out vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const fs = (f, un, d = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FV, fragmentShader: 'precision highp float; in vec2 u; out vec4 o;' + f, uniforms: un, depthTest: false, depthWrite: false, defines: d });
export class Post {
  constructor(r) {
    this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.q);
    this.down = fs(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 d=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);vec3 s=min(texture(t,u+d*px).rgb,vec3(24.));if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(0.,l-th)/max(l,1e-4);s/=1.+l*.06;}c+=s;}o=vec4(c*.25,1.);}`, { t: v(null), px: v(new THREE.Vector2()), th: v(0) });
    this.up = fs(`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture(t,u).rgb*4.;for(int i=0;i<4;i++){c+=texture(t,u+vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)*px).rgb+2.*texture(t,u+(i<2?vec2(float(i)*2.-1.,0.):vec2(0.,float(i)*2.-5.))*px).rgb;}o=vec4(texture(b,u).rgb+c/16.*k,1.);}`, { t: v(null), b: v(null), px: v(new THREE.Vector2()), k: v(.8) });
    this.fin = fs(`uniform sampler2D t,b,juice;uniform float time,ex,bl,vg,dz,fade,sat;uniform vec4 jc;uniform vec2 px;
      vec3 tone(vec3 x){x*=ex;float a=2.51,b_=.03,c=2.43,d=.59,e=.14;vec3 l=x*vec3(.92)+dot(x,vec3(.2126,.7152,.0722))*.08;vec3 y=clamp((l*(a*l+b_))/(l*(c*l+d)+e),0.,1.);return y;}
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec2 q=u-.5;vec3 c=texture(t,u).rgb;if(dz>0.){vec3 s=c;for(int i=1;i<7;i++)s+=texture(t,.5+q*(1.-dz*float(i)*.012)).rgb;c=s/7.;}
       c+=texture(b,u).rgb*bl;vec2 jp=1./vec2(textureSize(juice,0));vec2 J=texture(juice,u).rg;float j=max(J.r,J.g);
       if(j>.02){vec2 a_=texture(juice,u+vec2(jp.x,0.)).rg-texture(juice,u-vec2(jp.x,0.)).rg,b_=texture(juice,u+vec2(0.,jp.y)).rg-texture(juice,u-vec2(0.,jp.y)).rg;vec2 g=vec2(max(abs(a_.x),abs(a_.y))*sign(a_.x+a_.y),max(abs(b_.x),abs(b_.y))*sign(b_.x+b_.y));
        float k=smoothstep(.05,.30,j);vec3 n=normalize(vec3(-g*2.4,.55));vec3 r=texture(t,clamp(u-n.xy*.075*j,0.,1.)).rgb*.85+texture(b,u).rgb*.12;vec3 tn=J.r>J.g?vec3(.86,.04,.02):vec3(1.,.42,.03);vec3 w=r*mix(vec3(1.),tn,.45+.5*j)+tn*(.08+.22*j)*(.5+.5*n.y);
        w*=.80+.20*smoothstep(.1,.6,j);w+=pow(max(0.,dot(n,normalize(vec3(-.35,.62,.70)))),42.)*.8;c=mix(c,w,k*.96);}
       c*=1.-vg*dot(q,q)*1.1;c=tone(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=pow(c,vec3(1./2.2));c=c+(c-.5)*.05*(1.-abs(c-.5)*2.);c+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*.018;o=vec4(c*fade,1.);}`,
      { t: v(null), b: v(null), juice: v(null), time: v(0), ex: v(.92), bl: v(.055), vg: v(.55), dz: v(0), fade: v(1), sat: v(1.02), jc: v(new THREE.Vector4()), px: v(new THREE.Vector2()) });
  }
  size(w, h) {
    [this.main, this.res, ...(this.m || [])].forEach(t => t && t.dispose()); const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.main = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: Q.msaa }); this.m = []; let a = w, b = h; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.m.push(new THREE.WebGLRenderTarget(a, b, o)); }
    this.n = this.m.map(t => new THREE.WebGLRenderTarget(t.width, t.height, o)); this.w = w; this.h = h;
  }
  pass(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.sc, this.cam); }
  run(out = null) {
    let s = this.main.texture, d = this.down.uniforms; for (let i = 0; i < 6; i++) { d.t.value = s; const sw = i ? this.m[i - 1].width : this.w, sh = i ? this.m[i - 1].height : this.h; d.px.value.set(.5 / sw, .5 / sh); d.th.value = i ? 0 : 1.5; this.pass(this.down, this.m[i]); s = this.m[i].texture; }
    let c = this.m[5].texture; const p = this.up.uniforms; for (let i = 4; i >= 0; i--) { p.t.value = c; p.b.value = this.m[i].texture; p.px.value.set(1 / this.m[i + 1].width, 1 / this.m[i + 1].height); this.pass(this.up, this.n[i]); c = this.n[i].texture; }
    const f = this.fin.uniforms; f.t.value = this.main.texture; f.b.value = c; f.time.value = U.uTime.value; this.pass(this.fin, out);
  }
}
