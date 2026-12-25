// 人物：読みこみ、骨の表、近さに応じた細かさ、果汁まみれ・ボロボロの見た目
import * as THREE from 'three';
import { bin } from './bin.js?v=2c604064';
import { U, Q, COMMON } from './gfx.js?v=2c604064';
import { Rig, pose, writeBones } from './anim.js?v=2c604064';
import { tex, hidden, OPT } from './level.js?v=2c604064';
export const NAMES = ['a', 'b', 'c', 'd', 'e', 'f']; export const MAXC = 48, BW = 66; export const P = []; export let boneT, D, happi = [];
const CV = /* glsl */`uniform sampler2D uB; uniform vec3 uLo,uHi; in vec2 aU; in vec4 aJ,aW; in float aAO; in float iR; out vec3 vP,vN,vR; out vec2 vUv; flat out int vK; out float vA; flat out vec4 vX,vY;
#ifdef MORPH
in vec3 aD; in vec4 aN2; uniform float uMo;
#endif
void main(){vec3 p=uLo+(uHi-uLo)*position,n=normal.xyz;int row=int(iR+.5);vK=int(aNK+.5);
#ifdef MORPH
p+=aD*uMo;n=normalize(mix(n,aN2.xyz,uMo));
#endif
vR=p;vec3 q=vec3(0),m=vec3(0);for(int i=0;i<4;i++){float w=aW[i];if(w<=0.)continue;int j=int(aJ[i]+.5)*3;vec4 a=texelFetch(uB,ivec2(j,row),0),b=texelFetch(uB,ivec2(j+1,row),0),c=texelFetch(uB,ivec2(j+2,row),0);q+=w*vec3(dot(a.xyz,p)+a.w,dot(b.xyz,p)+b.w,dot(c.xyz,p)+c.w);m+=w*vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));}
vX=texelFetch(uB,ivec2(63,row),0);vY=texelFetch(uB,ivec2(64,row),0);vP=q;vN=m;vUv=aU;vA=aAO;
#ifdef OCC
#ifdef SUN
q.xz-=uSunD.xz/uSunD.y*q.y;
#endif
#endif
gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(q,1.);}`;
const CF = /* glsl */`uniform sampler2D uA,uAN,uHT,uHO; in vec3 vP,vN,vR; in vec2 vUv; flat in int vK; in float vA; flat in vec4 vX,vY; layout(location=0) out vec4 o;
float sunVis(vec3 p){float ax=abs(p.x);if(ax<20.2)return 0.;vec3 q=p+uSun*((11.-p.y)/uSun.y);float qa=abs(q.x);if(qa<22.4||qa>34.||abs(q.z)>9.4||sign(q.x)!=sign(p.x))return 0.;if(p.y<4.5){vec3 g=p+uSun*((4.5-p.y)/uSun.y);if(abs(g.z)>10.9||abs(g.x)<21.8)return 0.;}float fz=abs(fract((q.z+9.4)/2.35+.5)-.5)*2.35,fx=abs(fract((qa-22.4)/2.9+.5)-.5)*2.9;return smoothstep(.05,.16,fz)*smoothstep(.05,.16,fx);}
void main(){bool team=(vK&1)>0,al=(vK&2)>0,skin=(vK&4)>0,eye=(vK&8)>0,cloth=(vK&16)>0||team;vec4 t=team?(vX.x<.5?texture(uHT,vUv):texture(uHO,vUv)):texture(uA,vUv);float a=1.;
 if(al){a=t.a;
 #ifdef A2C
 a=clamp((a-.42)/max(fwidth(a),1e-3)+.5,0.,1.);if(a<.02)discard;
 #else
 if(a<.42)discard;a=1.;
 #endif
 }
 vec3 alb=t.rgb,N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(uCam-vP);
 if(!team){vec3 nt=texture(uAN,vUv).xyz*2.-1.;vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 d1=dFdx(vUv),d2=dFdy(vUv);vec3 q1=cross(dp2,N),q2=cross(N,dp1);vec3 T=q1*d1.x+q2*d2.x,B=q1*d1.y+q2*d2.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));N=normalize(T*im*nt.x*.9-B*im*nt.y*.9+N*nt.z);}
 else{float w=ns(vR*vec3(34.,12.,34.))*.6+ns(vR*vec3(80.,30.,80.))*.3;vec3 g=vec3(dFdx(w),dFdy(w),0.);N=normalize(N-(dFdx(vP)*g.x/max(dot(dFdx(vP),dFdx(vP)),1e-9)+dFdy(vP)*g.y/max(dot(dFdy(vP),dFdy(vP)),1e-9))*.0009);}
 float ao=clamp(vA,0.,1.),rough=skin?.46:al?.42:eye?.06:.86,f0=skin?.030:al?.045:.04;
 // ボロボロ：すす・ほつれ・破れ
 float dm=vX.w;if(dm>.01){float s=ns(vR*vec3(7.,5.,7.)+vY.x*9.)*.6+ns(vR*21.+vY.x)*.4;alb=mix(alb,alb*vec3(.30,.26,.24)+vec3(.012,.010,.008),smoothstep(.62-.34*dm,.80-.20*dm,s)*dm*(skin?.55:.85));if(cloth){float c=ns(vR*vec3(16.,7.,16.)+vY.x*31.),e=ns(vR*vec3(70.,34.,70.));float k=c+(e-.5)*.16;float hole=smoothstep(.735,.75,k)*dm;alb=mix(alb,vec3(.50,.28,.18)*(.6+.5*e),hole);alb=mix(alb,vec3(.55,.50,.44)*lum(alb+.25),smoothstep(.70,.735,k)*(1.-hole)*dm*.8);}}
 // 果汁まみれ
 float jm=vX.y,wet=vY.y;if(jm>.005){float s=ns(vR*vec3(8.,4.5,8.)+vY.x*17.)*.55+ns(vR*vec3(22.,9.,22.)+vY.x)*.32+ns(vR*vec3(60.,18.,60.))*.13;float th=1.0-jm*.48,k=smoothstep(th,th+.05,s+.03);vec3 jc=vX.z<.5?vec3(.46,.022,.010):vec3(.78,.19,.008);float pu=smoothstep(.55,.75,ns(vR*46.+vY.x*3.))*k;alb=mix(alb,mix(jc,jc*1.5+.03,pu*.55),k*.86);rough=mix(rough,.17,k);f0=mix(f0,.05,k);N=normalize(N+(vec3(ns(vR*50.),ns(vR*50.+9.),ns(vR*50.+19.))-.5)*pu*.6);}
 alb*=mix(1.,.58,wet*(cloth?1.:al?.6:.12));rough=mix(rough,cloth?.42:.22,wet);
 vec3 e=probe(vP+N*.12,N);vec3 A=skin?pow(vec3(ao),vec3(.50,.82,1.)):vec3(ao);float gr=smoothstep(-.02,.5,vP.y);e*=A*mix(.72,1.,gr)*1.14;
 float sv=sunVis(vP);vec3 sc=vec3(1.,.92,.80)*2.7*sv;float nl=dot(N,uSun);vec3 dl=sc*(skin?vec3(smoothstep(-.22,1.,nl),smoothstep(-.08,1.,nl),max(nl,0.)):vec3(max(nl,0.)))*mix(.5,1.,ao);
 float nv=max(dot(N,V),.03);vec3 F=fres(vec3(f0),nv);vec3 R=reflect(-V,N);float so=clamp(lum(e)*1.4,0.,1.)*ao;vec3 sp=envc(vP,R,clamp(rough*7.,0.,6.))*so*(1.-.75*rough);vec3 Hh=normalize(V+uSun);float g=2./max(rough*rough*rough*rough,1e-3)-2.;sp+=sc*nl*(g+8.)*.04*pow(max(dot(N,Hh),0.),g)*step(0.,nl);
 vec3 c=alb*(e+dl)+sp*F*(cloth?.55:1.);if(cloth)c+=alb*e*pow(1.-nv,3.)*.35;if(skin)c+=alb*vec3(.10,.02,.01)*e*(1.-ao*.5);
 o=vec4(c,a);}`;
function parse(b) { const n = new DataView(b).getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))); H.base = 8 + n; H.buf = b; return H; }
const TT = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, u4: Uint32Array, f4: Float32Array }, SZ = { u1: 1, i1: 1, u2: 2, u4: 4, f4: 4 };
function geo(H, l, inst = true, mir = false) {
  const S = k => { const [o, n, t] = l.sec[k], B = H.base + l.off + o; return B % SZ[t] ? new TT[t](H.buf.slice(B, B + n * SZ[t])) : new TT[t](H.buf, B, n); };
  const g = inst ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); let p = S('p'), n = S('n'); const nv = l.nv; let i = S('i').slice(); const K = new Float32Array(nv); n = n.slice(); for (let k = 0; k < nv; k++) K[k] = n[k * 4 + 3]; let d = l.sec.d && S('d').slice(), n2 = l.sec.n2 && S('n2').slice();
  if (mir) { p = p.slice(); for (let k = 0; k < nv; k++) { p[k * 4] = 65535 - p[k * 4]; n[k * 4] = -n[k * 4]; if (d) { d[k * 3] = -d[k * 3]; n2[k * 4] = -n2[k * 4]; } } for (let k = 0; k < i.length; k += 3) { const t = i[k + 1]; i[k + 1] = i[k + 2]; i[k + 2] = t; } }
  g.setAttribute('position', new THREE.BufferAttribute(p, 4, true)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('aNK', new THREE.BufferAttribute(K, 1)); g.setAttribute('aU', new THREE.BufferAttribute(S('u'), 2, true)); g.setAttribute('aJ', new THREE.BufferAttribute(mir ? S('j').map(v => [5, 6, 7, 8, 9].includes(v) ? v + 5 : v) : S('j'), 4)); g.setAttribute('aW', new THREE.BufferAttribute(S('w'), 4, true)); g.setAttribute('aAO', new THREE.BufferAttribute(l.sec.a ? S('a') : new Uint8Array(nv).fill(255), 1, true)); if (d) { g.setAttribute('aD', new THREE.BufferAttribute(d, 3)); g.setAttribute('aN2', new THREE.BufferAttribute(n2, 4, true)); } g.setIndex(new THREE.BufferAttribute(i, 1)); return g;
}
export function charMat(un, l, def = {}) { const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, defines: { ST: 4, ...def }, uniforms: { ...U, uB: { value: boneT }, uLo: { value: new THREE.Vector3(...l.lo) }, uHi: { value: new THREE.Vector3(...l.hi) }, uSunD: U.uSun, uHT: { value: happi[0] }, uHO: { value: happi[1] }, uMo: { value: 0 }, ...un }, vertexShader: 'in float aNK; uniform vec3 uSunD;' + CV, fragmentShader: COMMON + (def.OCC ? 'in vec3 vP;out vec4 o;void main(){o=vec4(vP.y,0.,0.,1.);}' : CF) }); if (def.A2C) m.alphaToCoverage = true; return m; }
export async function load(prog) {
  D = new Float32Array(BW * MAXC * 4); boneT = new THREE.DataTexture(D, BW, MAXC, THREE.RGBAFormat, THREE.FloatType); boneT.needsUpdate = true; happi = await Promise.all(['T', 'O'].map(k => tex(`tex/happi${k}.webp`, { rep: false, flip: false }))); prog();
  await Promise.all(NAMES.map(async (n, i) => {
    const [b, A, N] = await Promise.all([bin(`./chars/${n}.json`), tex(`chars/${n}.webp`, { rep: false, flip: false }), tex(`chars/${n}_n.webp`, { rep: false, flip: false, srgb: false })]); const H = parse(b), o = { H, J: H.lod[0].J, lod: [] };
    H.lod.forEach((l, k) => { const g = geo(H, l), at = new THREE.InstancedBufferAttribute(new Float32Array(MAXC), 1); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iR', at); g.instanceCount = 0; const m = new THREE.Mesh(g, charMat({ uA: { value: A }, uAN: { value: N } }, l, Q.msaa ? { A2C: 1 } : {})); m.frustumCulled = false; o.lod.push({ m, at, n: 0 }); if (k === 2) { const g2 = new THREE.InstancedBufferGeometry(); g2.index = g.index; for (const a in g.attributes) if (a !== 'iR') g2.setAttribute(a, g.attributes[a]); const a2 = new THREE.InstancedBufferAttribute(new Float32Array(MAXC), 1); a2.setUsage(THREE.DynamicDrawUsage); g2.setAttribute('iR', a2); g2.instanceCount = 0; o.occ = [0, 1].map(q => { const mm = new THREE.Mesh(g2, charMat({}, l, q ? { OCC: 1, SUN: 1 } : { OCC: 1 })); mm.frustumCulled = false; return mm; }); o.oa = a2; } }); P[i] = o; prog();
  }));
}
export function mount(root, occ) { P.forEach(o => { o.lod.forEach(l => root.add(l.m)); occ.add(...o.occ); }); occ.userData.sun = k => P.forEach(o => { o.occ[0].visible = !k; o.occ[1].visible = !!k; }); }
const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sph = new THREE.Sphere(new THREE.Vector3(), 1.3), pb = new THREE.Box3(), me2 = new THREE.Vector3();
export function update(list, cam, time, lodK = 1) { // list: 人の一覧。c.row は骨の表の行
  cam.updateMatrixWorld(); fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); P.forEach(o => { o.lod.forEach(l => l.n = 0); o.on = 0; });
  for (const c of list) { if (c.hide) continue; const o = P[c.who], d = c.pos.distanceTo(cam.position), far = d > 45; c.rig ||= new Rig(o.J); c.dist = d; sph.center.copy(c.pos); sph.center.y += .9; const vis = fr.intersectsSphere(sph); c.vis = vis; if (vis || d < 12 || ((c.row + (update.f | 0)) % 3 === 0)) { pose(c.rig, c, time); writeBones(c.rig, D, c.row, BW); } const e = c.row * BW * 4 + 63 * 4; D[e] = c.team; D[e + 1] = c.juice || 0; D[e + 2] = c.jt || 0; D[e + 3] = c.dmg || 0; D[e + 4] = c.seed; D[e + 5] = c.wet || 0; if (!c.noocc) o.oa.array[o.on++] = c.row; if (c.self) continue; if (OPT.on) { // 棚の裏に全身が隠れる人は描かない（影は残る）
      const q = c.pos; pb.min.set(q.x - 1.2, Math.max(0, q.y - 1), q.z - 1.2); pb.max.set(q.x + 1.2, q.y + 2.1, q.z + 1.2); if (hidden(cam.position, pb) && (!Q.refl || hidden(me2.set(cam.position.x, -cam.position.y, cam.position.z), pb))) continue; }
    const l = o.lod[d < 5.5 * lodK ? 0 : d < 15 * lodK ? 1 : 2]; l.at.array[l.n++] = c.row; }
  update.f = (update.f | 0) + 1; boneT.needsUpdate = true; P.forEach(o => { o.lod.forEach(l => { l.m.geometry.instanceCount = l.n; l.m.visible = l.n > 0; l.at.needsUpdate = true; }); o.occ[0].geometry.instanceCount = o.on; o.oa.needsUpdate = true; });
}
// ---- 1人称の腕 ----
export async function loadArms(root) {
  const [b, A, N] = await Promise.all([bin('./chars/arm.json?v=e1bdd459'), tex('chars/arm.webp', { rep: false, flip: false }), tex('chars/arm_n.webp', { rep: false, flip: false, srgb: false })]); const H = parse(b), l = H.lod[0], v = a => new THREE.Vector3(...a), out = [];
  for (const mir of [false, true]) { const lo = [...l.lo], hi = [...l.hi]; if (mir) { const t = lo[0]; lo[0] = -hi[0]; hi[0] = -t; } const g = geo(H, l, true, mir); const at = new THREE.InstancedBufferAttribute(new Float32Array([mir ? MAXC - 1 : MAXC - 2]), 1); g.setAttribute('iR', at); g.instanceCount = 1; const m = new THREE.Mesh(g, charMat({ uA: { value: A }, uAN: { value: N } }, { lo, hi }, { MORPH: 1 })); m.frustumCulled = false; root.add(m); const J = {}; for (const k in l.J) { const k2 = mir ? k.replace(/R$/, '#').replace(/L$/, 'R').replace('#', 'L') : k; J[k2] = mir ? [-l.J[k][0], l.J[k][1], l.J[k][2]] : l.J[k]; } const mx = a => mir ? v([-a[0], a[1], a[2]]) : v(a); out.push({ m, rig: new Rig(J), row: mir ? MAXC - 1 : MAXC - 2, fw: mx(H.fw), pn: mx(H.pn), ball: mx(H.ball), s: mir ? 'L' : 'R' }); }
  return out;
}
