// 広い地形の表示：近くは1m単位、遠くは粗い板に切りかえる。遠景の陰影と、山が落とす影もここで作る
import * as THREE from 'three';
import { W, SIZE, HALF, N, ground, hBil, sm, clamp, cutAt, CREV } from './world.js';
import { M } from './peaks.js';
import { noise, snowTex, stoneTex } from './cabin.js';

const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
export const mtn = { value: white }, U = { nrm: { value: null }, ext: { value: null }, sno: { value: null }, stn: { value: null }, haze: { value: 0 }, tint: { value: new THREE.Color(0x1c2b27) }, lakeY: { value: 0 }, stp: { value: 0 } };
// すべての材質に「山の影」をかける
const SC = THREE.ShaderChunk;
SC.common += '\nvarying vec2 vMt;\n';
SC.project_vertex += `\n{vec4 mq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmq=instanceMatrix*mq;\n#endif\nvMt=(modelMatrix*mq).xz/${SIZE}.+.5;}\n`;
SC.lights_pars_begin = 'uniform sampler2D mtnMap;\n' + SC.lights_pars_begin;
SC.lights_fragment_begin = SC.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n directLight.color*=texture2D(mtnMap,vMt).r;');
export function lit(m) {
  if (!m || m.userData.lit || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial)) return m; m.userData.lit = true;
  const f = m.onBeforeCompile, own = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey() : ''; m.onBeforeCompile = (s, r) => { f?.call(m, s, r); s.uniforms.mtnMap = mtn; }; m.customProgramCacheKey = () => 'lit' + own; return m;
}
export const litAll = o => { o.traverse(c => { if (c.material) (Array.isArray(c.material) ? c.material : [c.material]).forEach(lit); }); return o; };

export function initTerrain(renderer, scene) {
  const FAR = M.c.far, mid = W.info.h0 + 1500, n = N * N, H = W.H, nb = new Uint8Array(n * 4);
  for (let j = 0, o = 0; j < N; j++) for (let i = 0; i < N; i++, o++) {
    const a = H[j * N + Math.min(N - 1, i + 1)] - H[j * N + Math.max(0, i - 1)], b = H[Math.min(N - 1, j + 1) * N + i] - H[Math.max(0, j - 1) * N + i], l = 1 / Math.sqrt(a * a + b * b + 64);
    nb[o * 4] = 128 - a * l * 127; nb[o * 4 + 1] = 128 - b * l * 127; nb[o * 4 + 2] = W.path[o]; const q = (j >> 1) * 1024 + (i >> 1); nb[o * 4 + 3] = W.tree[q];
  }
  const tex = (d, s, f, t, mip) => { const x = new THREE.DataTexture(d, s, s, f, t); x.magFilter = THREE.LinearFilter; x.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; x.generateMipmaps = !!mip; x.anisotropy = mip ? 8 : 1; x.needsUpdate = true; return x; };
  U.nrm.value = tex(nb, N, THREE.RGBAFormat, THREE.UnsignedByteType, true);
  // くぼみの暗さ（大きなスケールの陰り）と氷
  const m = 512, lo = new Float32Array(m * m), bl = new Float32Array(m * m), tp = new Float32Array(m * m); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) lo[j * m + i] = H[j * 4 * N + i * 4];
  bl.set(lo); for (let p = 0; p < 2; p++) { const r = 9; for (let j = 0; j < m; j++) { let s = 0; for (let i = -r; i <= r; i++) s += bl[j * m + clamp(i, 0, m - 1)]; for (let i = 0; i < m; i++) { tp[j * m + i] = s / (2 * r + 1); s += bl[j * m + Math.min(m - 1, i + r + 1)] - bl[j * m + Math.max(0, i - r)]; } } for (let i = 0; i < m; i++) { let s = 0; for (let j = -r; j <= r; j++) s += tp[clamp(j, 0, m - 1) * m + i]; for (let j = 0; j < m; j++) { bl[j * m + i] = s / (2 * r + 1); s += tp[Math.min(m - 1, j + r + 1) * m + i] - tp[Math.max(0, j - r) * m + i]; } } }
  const eb = new Uint8Array(1024 * 1024 * 2); for (let j = 0, o = 0; j < 1024; j++) for (let i = 0; i < 1024; i++, o++) { const q = (j >> 1) * m + (i >> 1); eb[o * 2] = W.ice[o]; eb[o * 2 + 1] = clamp(150 + (lo[q] - bl[q]) * 1.7, 30, 255); }
  U.ext.value = tex(eb, 1024, THREE.RGFormat, THREE.UnsignedByteType, false);
  U.sno.value ||= snowTex(); U.stn.value ||= stoneTex(); U.lakeY.value = W.info.lake; U.stp.value = M.c.snow || 0;

  // ---------- 山が落とす影 ----------
  const hf = new Uint16Array(1024 * 1024); for (let j = 0, o = 0; j < 1024; j++) for (let i = 0; i < 1024; i++, o++) hf[o] = THREE.DataUtils.toHalfFloat(H[j * 2 * N + i * 2] - mid);
  const ht = tex(hf, 1024, THREE.RedFormat, THREE.HalfFloatType, false), rt = new THREE.WebGLRenderTarget(1024, 1024, { format: THREE.RedFormat, depthBuffer: false }); mtn.value = rt.texture;
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms: { h: { value: ht }, d: { value: new THREE.Vector3(0, 1, 0) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D h;uniform vec3 d;void main(){float y=texture2D(h,v).r+5.,s=1.,t=14.;vec2 k=d.xz/${SIZE}.;for(int i=0;i<84;i++){vec2 p=v+k*t;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)break;float q=y+d.y*t-texture2D(h,p).r;s=min(s,q/(t*.035+5.)+.5);if(s<=0.)break;t+=10.+t*.045;}gl_FragColor=vec4(clamp(s,0.,1.),0.,0.,1.);}` })), ss = new THREE.Scene(), sc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); sq.frustumCulled = false; ss.add(sq);
  const shade = d => { sq.material.uniforms.d.value.copy(d); renderer.setRenderTarget(rt); renderer.render(ss, sc); renderer.setRenderTarget(null); };

  // ---------- 材質 ----------
  const mat = new THREE.MeshLambertMaterial(); mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float cut;varying float vC;varying vec3 vW;varying vec3 vG;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vG=normal;vC=cut;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vC;varying vec3 vW;varying vec3 vG;uniform sampler2D nrm,ext,sno,stn;uniform float haze,lakeY,stp;uniform vec3 tint;
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec3 WN;
float rip(vec2 p){vec2 q=vec2(p.x*.86+p.y*.5,p.y*.86-p.x*.5);q+=vn(p*.13)*3.;return vn(q*vec2(.42,1.5))*.20+vn(q*vec2(1.6,5.5)+3.)*.045+vn(p*.23)*.5;}`)
      .replace('#include <color_fragment>', `
vec4 nt=texture2D(nrm,vMt);vec2 et=texture2D(ext,vMt).rg;vec2 nx=(nt.rg*255.-128.)/127.;vec3 N0=vec3(nx.x,sqrt(max(.02,1.-dot(nx,nx))),nx.y);
float D=distance(cameraPosition,vW),nearK=smoothstep(170.,50.,D);WN=normalize(mix(N0,normalize(vG),nearK));
float n1=vn(vW.xz*.035),n2=vn(vW.xz*.21+vW.y*.13),n3=vn(vW.xz*1.1+vW.y*.6);
vec3 snowc=texture2D(sno,vW.xz*.11).rgb*mix(vec3(1.),texture2D(sno,vW.xz*.013).rgb,.7);snowc=mix(snowc,vec3(.80,.86,.95),n1*.24)*.98;
vec3 aw=pow(abs(WN),vec3(3.));aw/=aw.x+aw.y+aw.z;vec3 rk=texture2D(stn,vW.zy*vec2(.06,.10)).rgb*aw.x+texture2D(stn,vW.xz*.07).rgb*aw.y+texture2D(stn,vW.xy*vec2(.06,.10)).rgb*aw.z;
vec3 rk2=texture2D(stn,vW.zy*vec2(.009,.02)).rgb*aw.x+texture2D(stn,vW.xz*.01).rgb*aw.y+texture2D(stn,vW.xy*vec2(.009,.02)).rgb*aw.z;
float st=vn(vec2(vW.y*.16+n1*5.+n2*1.4,n1*3.));vec3 rock=mix(vec3(.20,.21,.26),vec3(.43,.40,.40),st)*(.45+.8*rk)*(.5+.75*rk2);
float rs=smoothstep(.80,.66,WN.y+stp+(n2-.5)*.16+(n3-.5)*.14*nearK+(n1-.5)*.12);rs=max(rs,smoothstep(.72,.60,N0.y+stp)*.7*step(.45,n3));
vec3 col=mix(snowc,rock,rs);
float fo=nt.a,ff=smoothstep(520.,1500.,D);col=mix(col,tint*(.5+.6*n2+.5*n3),smoothstep(.12,.5,fo)*ff*.93*(1.-rs*.5));col*=mix(1.,.80,fo*(1.-ff));
float pt=smoothstep(.45,.85,nt.b)*(1.-rs);col=mix(col,col*vec3(.80,.84,.92),pt*(.55+.3*n3));
float lk=step(abs(vW.y-lakeY),.6)*smoothstep(.85,.97,et.r),gl=smoothstep(.2,.7,et.r)*(1.-lk);
float ck=smoothstep(.025,.0,abs(vn(vW.xz*.09+n2*.8)-.5))+smoothstep(.03,.0,abs(vn(vW.xz*.23+7.)-.5))*.5;
vec3 icec=mix(vec3(.10,.27,.36),vec3(.30,.52,.60),n2)+ck*vec3(.28,.36,.38);col=mix(col,mix(icec,col,smoothstep(.42,.66,n1*.6+n2*.4)*.92),lk);
col=mix(col,mix(vec3(.42,.66,.78),vec3(.62,.80,.88),n3)*(.7+.4*rk2),gl*smoothstep(.97,.86,WN.y+(n2-.5)*.08)*.8);
col*=mix(.62,1.06,smoothstep(.1,.85,et.g));
float dk=clamp(vC/7.,0.,1.);col=mix(col,mix(vec3(.45,.72,.84),vec3(.10,.26,.38),dk)*(.75+.35*n3),smoothstep(.03,.16,dk));
float rk0=smoothstep(95.,18.,D)*(1.-rs)*(1.-lk);if(rk0>.01){float e=.09,a=rip(vW.xz),b=rip(vW.xz+vec2(e,0.)),c=rip(vW.xz+vec2(0.,e));WN=normalize(WN-vec3(b-a,0.,c-a)/e*.62*rk0*(1.-pt*.6));}
diffuseColor.rgb=col;`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize((viewMatrix*vec4(WN,0.)).xyz);vec3 nonPerturbedNormal=normal;');
  }; mat.customProgramCacheKey = () => 'terrain'; lit(mat);

  // ---------- 四分木 ----------
  const S = 32, V = S + 1, tot = V * V + 4 * V, idx = []; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const a = j * V + i; idx.push(a, a + V, a + 1, a + 1, a + V, a + V + 1); }
  { const b = V * V; const side = (k, f) => { for (let i = 0; i < S; i++) { const a = f(i), c = f(i + 1), d = b + k * V + i; idx.push(a, c, d, c, d + 1, d, a, d, c, c, d, d + 1); } }; side(0, i => i); side(1, i => S * V + i); side(2, i => i * V); side(3, i => i * V + S); }
  const index = new THREE.BufferAttribute(new Uint16Array(idx), 1), pool = [], group = new THREE.Group(); scene.add(group); const tmp = new Float32Array((V + 2) * (V + 2));
  function make(nd) {
    const { x, z, s } = nd, st = s / S; let me = nd.m || pool.pop(); const redo = !!nd.m;
    if (!me) { const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tot * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(tot * 3), 3)); g.setAttribute('cut', new THREE.BufferAttribute(new Float32Array(tot), 1)); g.boundingSphere = new THREE.Sphere(); me = new THREE.Mesh(g, mat); me.receiveShadow = true; me.matrixAutoUpdate = false; }
    const f = st <= 2 ? ground : hBil, P = me.geometry.attributes.position, Q = me.geometry.attributes.normal, p = P.array, q = Q.array; let lo = 1e9, hi = -1e9;
    for (let j = -1, o = 0; j <= V; j++) for (let i = -1; i <= V; i++, o++) tmp[o] = f(x + i * st, z + j * st);
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { const o = (j + 1) * (V + 2) + i + 1, k = (j * V + i) * 3, h = tmp[o]; if (h < lo) lo = h; if (h > hi) hi = h; p[k] = i * st; p[k + 1] = h; p[k + 2] = j * st; const a = tmp[o - 1] - tmp[o + 1], b = tmp[o - V - 2] - tmp[o + V + 2], l = 1 / Math.sqrt(a * a + b * b + 4 * st * st); q[k] = a * l; q[k + 1] = 2 * st * l; q[k + 2] = b * l; }
    const Cu = me.geometry.attributes.cut, cu = Cu.array; if (CREV.length) { const on = st <= 2; for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) cu[j * V + i] = on ? cutAt(x + i * st, z + j * st) : 0; Cu.needsUpdate = true; } else cu.fill(0);
    const drop = st * 1.6 + 1; for (let k = 0; k < 4; k++) for (let i = 0; i < V; i++) { const a = [i, S * V + i, i * V, i * V + S][k] * 3, d = (V * V + k * V + i) * 3; for (let c = 0; c < 3; c++) { p[d + c] = p[a + c]; q[d + c] = q[a + c]; } p[d + 1] -= drop; cu[d / 3] = cu[a / 3]; }
    P.needsUpdate = Q.needsUpdate = true; me.geometry.boundingSphere.center.set(s / 2, (lo + hi) / 2, s / 2); me.geometry.boundingSphere.radius = Math.hypot(s * .71, (hi - lo) / 2 + drop); me.position.set(x, 0, z); me.updateMatrix(); me.matrixWorldNeedsUpdate = true; nd.lo = lo; nd.hi = hi; nd.m = me; if (redo) return; me.visible = false; group.add(me);
  }
  const node = (x, z, s) => ({ x, z, s, m: null, k: null, lo: W.info.h0, hi: M.c.top, used: 0 }), root = node(-HALF, -HALF, SIZE); let frame = 0, queue = [];
  const free = nd => { if (nd.m) { group.remove(nd.m); pool.push(nd.m); nd.m = null; } if (nd.k) { nd.k.forEach(free); nd.k = null; } };
  let detail = 1.75;
  function walk(nd, p) {
    nd.used = frame; const dx = Math.max(nd.x - p.x, 0, p.x - nd.x - nd.s), dz = Math.max(nd.z - p.z, 0, p.z - nd.z - nd.s), dy = Math.max(0, nd.lo - p.y, p.y - nd.hi), d = Math.hypot(dx, dy, dz);
    if (nd.s > 32 && (nd.s > 2048 || d < nd.s * detail)) {
      if (!nd.k) { const h = nd.s / 2; nd.k = [node(nd.x, nd.z, h), node(nd.x + h, nd.z, h), node(nd.x, nd.z + h, h), node(nd.x + h, nd.z + h, h)]; for (const c of nd.k) c.lo = nd.lo, c.hi = nd.hi; }
      let ok = true; for (const c of nd.k) if (!c.m && !(c.s > 2048)) { ok = false; queue.push([d / c.s, c]); }
      if (ok || nd.s > 2048) { for (const c of nd.k) walk(c, p); return; }
    } else if (nd.k && frame - (nd.kf || 0) > 90) { nd.k.forEach(free); nd.k = null; }
    if (nd.k) nd.kf = nd.kf || frame; if (nd.m) nd.m.visible = true;
  }
  const update = (p, ms) => { frame++; let left = 0; const t0 = performance.now(); do { queue = []; for (const c of group.children) c.visible = false; walk(root, p); left = queue.length; if (!left) break; queue.sort((a, b) => a[0] - b[0]); for (const [, c] of queue) { if (!c.m) make(c); if (performance.now() - t0 > ms) break; } if (ms < 1e3) break; } while (true); return left; };
  const touch = (x, z, r, nd = root) => { if (nd.x > x + r || nd.z > z + r || nd.x + nd.s < x - r || nd.z + nd.s < z - r) return; if (nd.m && nd.s <= 64) make(nd); nd.k?.forEach(c => touch(x, z, r, c)); }; // 地形が変わった所だけ作り直す
  const dispose = () => { for (const k of ['nrm', 'ext', 'sno', 'stn']) if (k === 'nrm' || k === 'ext') U[k].value.dispose(); ht.dispose(); rt.dispose(); mtn.value = white; };
  const rebuild = () => { root.k?.forEach(free); root.k = null; };

  // ---------- 山域の外の山なみ ----------
  { const na = 560, nr = 96, pos = [], ix = [], col = [], c = new THREE.Color(), rock = new THREE.Color(0x4b4f60), sn = new THREE.Color(0xe6ecf6);
    const rg = (x, y) => { let s = 0, a = 1, f = 1; for (let i = 0; i < 6; i++) { s += a * (1 - Math.abs(noise(x * f + i * 13, y * f + i * 7) * 2 - 1)); a *= .5; f *= 2.07; } return s / 1.97; };
    for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) { const r = 3950 * Math.pow(5.2, M.n > 1 ? (j / nr) ** 1.4 : j / nr), a = i / na * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, out = Math.max(Math.abs(x), Math.abs(z)) - HALF, k = sm(0, 1900, out), pr = FAR[0] + Math.pow(rg(x * .00042 + 5, z * .00042 + 9), 2.2) * FAR[1] * (.75 + .35 * noise(a * 2 + 9, 1)); pos.push(x, out < 0 ? hBil(x, z) - 60 : hBil(x, z) * (1 - k) + pr * k - 14, z); if (i < na && j < nr) { const q = j * (na + 1) + i, w = q + na + 1; ix.push(q, q + 1, w, q + 1, w + 1, w); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const q = g.attributes.normal;
    for (let i = 0; i < q.count; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], k = sm(.55, .8, q.getY(i) + (noise(x * .004, z * .004) - .5) * .3); c.copy(rock).lerp(sn, k); if (y < FAR[2]) c.lerp(new THREE.Color(0x3d4f4c), sm(FAR[2] + 100, FAR[2] - 300, y) * .7); col.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const me = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: M.n === 1 })); me.material.onBeforeCompile = s => { s.uniforms.mtnMap = { value: white }; }; me.material.customProgramCacheKey = () => 'far'; me.frustumCulled = false; scene.add(me); }
  return { update, shade, rebuild, touch, dispose, count: () => group.children.filter(c => c.visible).length, setDetail: v => detail = v };
}
