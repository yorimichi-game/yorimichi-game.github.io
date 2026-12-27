// 3Dの世界：部屋・廊下・友だち・先生・光・カメラ
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const ease = t => t * t * (3 - 2 * t);
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const W = { t: 0 };

/* ---------- テクスチャ（その場で描く） ---------- */
function tex(w, h, fn, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
}
const woodTex = (base, dark, rep, w = 256, h = 512) => tex(w, h, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h); const r = rnd(base.charCodeAt(2) * 91 + 7);
  for (let i = 0; i < 46; i++) { const x = r() * w; c.strokeStyle = dark; c.globalAlpha = .06 + r() * .2; c.lineWidth = .6 + r() * 2.4; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + r() * 14 - 7, h * .3, x + r() * 14 - 7, h * .7, x + r() * 6 - 3, h); c.stroke(); }
}, rep);
const T = {};
function makeTextures() {
  T.wall = tex(512, 512, (c, w, h) => { c.fillStyle = '#c3b58c'; c.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 9000; i++) { c.fillStyle = r() < .5 ? 'rgba(80,62,30,.16)' : 'rgba(255,246,210,.18)'; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1.3); } }, [3, 2]);
  T.wood = woodTex('#7a5230', '#2b1608'); T.woodD = woodTex('#5a3a20', '#1c0d04'); T.ceil = tex(512, 512, (c, w, h) => { const r = rnd(9); for (let i = 0; i < 4; i++) { c.fillStyle = ['#a9804f', '#b28958', '#a27947', '#ad8351'][i]; c.fillRect(i * 128, 0, 128, h); for (let k = 0; k < 22; k++) { c.strokeStyle = `rgba(70,40,12,${r() * .22})`; c.lineWidth = r() * 2; const x = i * 128 + r() * 128; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + r() * 16 - 8, h / 2, x, h); c.stroke(); } c.fillStyle = 'rgba(40,20,5,.7)'; c.fillRect(i * 128, 0, 3, h); } }, [2.2, 2]);
  T.tatami = tex(1024, 1024, (c, w, h) => {
    const r = rnd(3), mat = (x, y, mw, mh, vert) => { c.save(); c.beginPath(); c.rect(x, y, mw, mh); c.clip(); c.fillStyle = r() < .5 ? '#a89d57' : '#b0a55e'; c.fillRect(x, y, mw, mh); for (let i = 0; i < (vert ? mh : mw); i += 2.4) { c.fillStyle = `rgba(${r() < .5 ? '70,62,18' : '240,230,150'},${.08 + r() * .13})`; vert ? c.fillRect(x, y + i, mw, 1.2) : c.fillRect(x + i, y, 1.2, mh); } c.fillStyle = '#263a30'; if (vert) { c.fillRect(x, y, 9, mh); c.fillRect(x + mw - 9, y, 9, mh); } else { c.fillRect(x, y, mw, 9); c.fillRect(x, y + mh - 9, mw, 9); } c.fillStyle = 'rgba(200,168,80,.55)'; if (vert) for (let i = 4; i < mh; i += 14) { c.fillRect(x + 3, y + i, 3, 7); c.fillRect(x + mw - 6, y + i, 3, 7); } else for (let i = 4; i < mw; i += 14) { c.fillRect(x + i, y + 3, 7, 3); c.fillRect(x + i, y + mh - 6, 7, 3); } c.restore(); };
    mat(0, 0, 256, 512, 1); mat(256, 0, 512, 256, 0); mat(256, 256, 512, 256, 0); mat(768, 0, 256, 512, 1); mat(0, 512, 512, 256, 0); mat(0, 768, 512, 256, 0); mat(512, 512, 256, 512, 1); mat(768, 512, 256, 512, 1);
  }, [1, 1]);
  T.fusuma = tex(384, 1024, (c, w, h) => { c.fillStyle = '#d9cfb2'; c.fillRect(0, 0, w, h); c.globalAlpha = .4; for (let j = 0; j < 15; j++) for (let i = -1; i < 6; i++) { const x = i * 84 + (j % 2) * 42, y = h - 20 - j * 34; for (const q of [40, 27, 13]) { c.beginPath(); c.arc(x, y, q, Math.PI, 0); c.strokeStyle = '#5f7c8c'; c.lineWidth = 2.6; c.stroke(); } } c.globalAlpha = .6; c.fillStyle = '#b8aa80'; for (const [x, y, s] of [[90, 200, 1], [240, 300, .8], [150, 390, .9]]) { c.beginPath(); c.ellipse(x, y, 90 * s, 16 * s, 0, 0, 7); c.ellipse(x + 40, y - 14, 50 * s, 13 * s, 0, 0, 7); c.fill(); } c.globalAlpha = 1; c.strokeStyle = '#2b1a10'; c.lineWidth = 22; c.strokeRect(6, 6, w - 12, h - 12); });
  T.poster = tex(320, 220, (c, w, h) => { c.fillStyle = '#f3ecd6'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#b3221a'; c.font = '64px YuseiS'; c.fillText('消灯22時', 160, 96); c.fillStyle = '#221a22'; c.font = '30px YuseiS'; c.fillText('※しゃべらず寝ること', 160, 156, 290); c.fillStyle = 'rgba(214,190,120,.85)'; c.fillRect(120, 0, 80, 26); });
  T.clock = tex(256, 256, (c) => { c.fillStyle = '#f4efdd'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#1d1420'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '34px YuseiS'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(i, 128 + Math.sin(a) * 96, 130 - Math.cos(a) * 96); } });
  const quilt = (bg, fg, kind) => tex(512, 768, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.fillStyle = fg; c.lineWidth = 5; const s = 64;
    if (kind === 0) for (let y = 0; y <= h; y += s) for (let x = 0; x <= w; x += s) { c.beginPath(); c.arc(x, y, s * .707, 0, 7); c.stroke(); }
    if (kind === 1) for (let j = 0; j < 26; j++) for (let i = -1; i < 9; i++) { const x = i * s + (j % 2) * s / 2, y = j * 32; for (const q of [31, 20, 9]) { c.beginPath(); c.arc(x, y, q, Math.PI, 0); c.stroke(); } }
    if (kind === 2) for (let y = -40; y < h; y += 80) for (let x = 0; x < w; x += s) { const o = (x / s) % 2 ? 40 : 0; c.beginPath(); c.moveTo(x, y + o); c.lineTo(x + 32, y + 28 + o); c.lineTo(x + 64, y + o); c.lineTo(x + 64, y + 44 + o); c.lineTo(x + 32, y + 72 + o); c.lineTo(x, y + 44 + o); c.fill(); }
    if (kind === 3) for (let y = 0; y <= h; y += 74) for (let x = 0; x <= w; x += 74) { const X = x + ((y / 74) % 2) * 37; for (let k = 0; k < 5; k++) { const a = k * 1.2566; c.beginPath(); c.arc(X + Math.sin(a) * 12, y - Math.cos(a) * 12, 9, 0, 7); c.fill(); } c.fillStyle = bg; c.beginPath(); c.arc(X, y, 6, 0, 7); c.fill(); c.fillStyle = fg; }
    c.fillStyle = '#f3ede0'; c.fillRect(0, 0, w, 100); c.fillStyle = 'rgba(80,60,60,.18)'; c.fillRect(0, 96, w, 6); });
  T.q = { mori: quilt('#3f6696', '#c9d3dc', 1), imai: quilt('#9a4450', '#e9cfc0', 0), fujii: quilt('#47795a', '#d5dcc0', 2), me: quilt('#b8792c', '#f2dfb6', 3), x: quilt('#5b4b7c', '#cfc6dc', 0) };
  // 口（友だち用。表情ごとに1こま）
  T.mouth = tex(768, 128, (c) => { const I = '#2a1216'; c.lineCap = c.lineJoin = 'round'; const at = (i, f) => { c.save(); c.translate(i * 128 + 64, 64); c.strokeStyle = I; c.lineWidth = 7; f(); c.restore(); };
    const P = (d, fill, st) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (st !== 0) c.stroke(p); };
    at(0, () => P('M-20 -2Q0 10 22 -3')); at(1, () => { P('M-15 -6Q0 -14 15 -6Q18 14 0 17Q-18 14 -15 -6Z', '#6d1c22'); }); at(2, () => { P('M-28 -16Q0 -24 28 -16Q30 26 0 31Q-30 26 -28 -16Z', '#6d1c22'); P('M-15 20Q0 6 15 20Q0 30 -15 20Z', '#d9605c', 0); P('M-21 -14Q0 -20 21 -14L18 -6H-18Z', '#fff', 0); });
    at(3, () => { P('M-44 -20Q0 -8 44 -20Q38 34 0 36Q-38 34 -44 -20Z', '#6d1c22'); P('M-38 -16Q0 -6 38 -16L33 -2Q0 8 -33 -2Z', '#fff', 0); P('M-20 26Q0 10 20 26Q0 36 -20 26Z', '#d9605c', 0); }); at(4, () => P('M-22 9Q0 -12 22 9')); at(5, () => P('M-30 0q7 -10 15 0t15 0t15 0t15 0')); });
  T.eye = tex(256, 128, (c) => { c.fillStyle = '#f6f2ea'; c.fillRect(0, 0, 256, 128); c.translate(64, 64); c.fillStyle = '#1a0f10'; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-7, -9, 6, 0, 7); c.fill(); });
  T.eyeT = tex(512, 256, (c) => { c.fillStyle = '#efe8dc'; c.fillRect(0, 0, 512, 256); c.translate(128, 128); const g = c.createRadialGradient(0, 0, 4, 0, 0, 40); g.addColorStop(0, '#0c0605'); g.addColorStop(.5, '#0c0605'); g.addColorStop(.55, '#3a2213'); g.addColorStop(1, '#1b0e08'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 38, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-12, -14, 8, 0, 7); c.fill(); });
  T.eyeR = tex(512, 256, (c) => { c.fillStyle = '#f1e2d4'; c.fillRect(0, 0, 512, 256); c.translate(128, 128); const r = rnd(21); for (let i = 0; i < 46; i++) { let a = r() * 6.28, q = 112; c.strokeStyle = `rgba(${170 + r() * 50 | 0},14,18,${.45 + r() * .5})`; c.lineWidth = 1 + r() * 2.6; c.beginPath(); c.moveTo(Math.cos(a) * q, Math.sin(a) * q); while (q > 34 + r() * 40) { q -= 9; a += (r() - .5) * .28; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); } const g = c.createRadialGradient(0, 0, 30, 0, 0, 120); g.addColorStop(0, 'rgba(200,30,20,0)'); g.addColorStop(1, 'rgba(190,20,20,.5)'); c.fillStyle = g; c.fillRect(-128, -128, 512, 256); c.fillStyle = '#7a3a12'; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = '#200804'; c.stroke(); c.fillStyle = '#060202'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); });
  T.name = n => tex(128, 80, (c) => { c.fillStyle = '#f7f3ea'; c.fillRect(0, 0, 128, 80); c.fillStyle = '#15121c'; c.textAlign = 'center'; c.font = '24px YuseiS'; c.fillText('2年3組', 64, 28); c.font = '38px YuseiS'; c.fillText(n, 64, 68); });
  T.chips = tex(256, 320, (c) => { c.fillStyle = '#d99a22'; c.fillRect(0, 0, 256, 320); c.fillStyle = '#b32a1e'; c.beginPath(); c.arc(128, 170, 88, 0, 7); c.fill(); c.fillStyle = '#fff3d6'; c.textAlign = 'center'; c.font = '62px YuseiS'; c.fillText('のり塩', 128, 168); c.font = '26px YuseiS'; c.fillText('静かに食べて', 128, 212); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, 256, 14); c.fillRect(0, 306, 256, 14); });
  T.shiori = tex(256, 340, (c) => { c.fillStyle = '#ee9db1'; c.fillRect(0, 0, 256, 340); c.fillStyle = '#1d1420'; c.textAlign = 'center'; c.font = '44px YuseiS'; c.fillText('修学旅行', 134, 76); c.font = '34px YuseiS'; c.fillText('の しおり', 134, 122); c.lineWidth = 5; c.strokeStyle = '#1d1420'; c.lineCap = 'round'; c.stroke(new Path2D('M92 296Q84 232 116 222Q98 190 112 170M116 222Q138 204 162 222Q186 250 178 296M162 222Q182 190 168 168M112 190l-16 -10M170 190l16 -10')); c.fillRect(20, 0, 4, 340); });
  T.moon = tex(256, 256, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) c.fillRect(34 + i * 48, 26 + j * 42, 43, 37); });
}
/* ---------- 粘土の材質。pat は服の模様（GLSL） ---------- */
const PAT = {
  jersey: 'float s=abs(vP.x);', none: '',
  torso_iwata: 'c=mix(c,W,L(vP.x,.005)*F);c=mix(c,W,L(vP.y-1.12-.25*abs(vP.x),.020));c=mix(c,vec3(.012,.012,.02),step(vP.y,.80));',
  arm_iwata: 'c=mix(c,W,L(vP.x-.050+vP.y*.10,.010)*step(vP.z,.10)*step(.0,vP.x));',
  torso_kito: 'float v=abs(vP.x)-.018-.30*clamp(vP.y-1.02,0.,.3);c=mix(c,vec3(.72,.70,.66),step(v,0.)*step(1.02,vP.y)*F);c=mix(c,vec3(.20,.012,.02),step(abs(vP.x),.017+.05*clamp(1.27-vP.y,0.,.12))*step(1.0,vP.y)*F);c=mix(c,vec3(.6),(1.-smoothstep(.007,.009,length(vP.xy-vec2(.0,.95))))*F);c=mix(c,vec3(.01,.01,.013),step(vP.y,.80));',
  torso_hosokawa: 'float v=abs(vP.x)-.018-.30*clamp(vP.y-1.02,0.,.3);c=mix(c,vec3(.80,.78,.74),step(v,0.)*step(1.02,vP.y)*F);c=mix(c,vec3(.06,.22,.36),step(abs(vP.x),.015+.05*clamp(1.27-vP.y,0.,.10))*step(1.0,vP.y)*F);c=mix(c,vec3(.02),(1.-smoothstep(.007,.009,length(vP.xy-vec2(.0,.94))))*F);c=mix(c,c*.55,step(vP.y,.80));',
  torso_kasuga: 'float v=abs(vP.x)-.012-.36*clamp(vP.y-1.05,0.,.3);c=mix(c,vec3(.82,.80,.76),step(v,0.)*step(1.05,vP.y)*F);c=mix(c,vec3(.55,.08,.04),step(abs(vP.x),.015+.05*clamp(1.27-vP.y,0.,.10))*step(1.05,vP.y)*F);c=mix(c,vec3(.07,.05,.035),step(vP.y,.80));',
  torso_okawara: 'float a=step(.55,sin(vP.x*70.)*sin(vP.y*70.+1.))*step(.45,length(vec2(1.)));c=mix(c,vec3(.75,.74,.68),a*step(.24,abs(vP.y-.90)*5.4));float v=abs(vP.x)-.40*clamp(vP.y-1.06,0.,.3);c=mix(c,vec3(.72,.36,.19),step(v,0.)*step(1.06,vP.y)*F);',
  arm_okawara: 'c=mix(c,vec3(.75,.74,.68),step(.55,sin(vP.x*70.)*sin(vP.y*70.+1.))*step(vP.z,.2));',
  torso_kubodera: 'float v=abs(vP.x)-.022-.26*clamp(vP.y-.95,0.,.4);c=mix(c,vec3(.36,.52,.60),step(v,0.)*F);c=mix(c,vec3(.14,.10,.035),step(abs(vP.x),.014)*step(.95,vP.y)*F);',
  boy_prone: 'float e=abs(vP.x)-.150-(.20-vP.y)*.42;c=mix(c,W,(L(e-.050,.008)+L(e-.072,.004))*step(vP.z,.07)*step(.07,vP.y));',
  boy_seiza: 'float e=abs(vP.x)-.205-(.45-vP.y)*.24;c=mix(c,W,(L(e-.050,.008)+L(e-.030,.004))*step(.28,vP.y));c=mix(c,W,L(abs(vP.x)-.170,.007)*step(vP.y,.21)*step(.07,vP.y));c=mix(c,W*.8,L(vP.x,.004)*step(.26,vP.y)*F);',
};
function clay(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rough ?? .62, color: o.color ?? 0xffffff });
  m.userData.jaw = { value: 0 }; const pat = PAT[o.pat] || '';
  m.onBeforeCompile = s => {
    s.uniforms.uJaw = m.userData.jaw;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aJaw;uniform float uJaw;varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;{float a=uJaw*aJaw;vec3 q=transformed-vec3(0.,-.30,-.05);transformed=vec3(q.x,q.y*cos(a)-q.z*sin(a),q.y*sin(a)+q.z*cos(a))+vec3(0.,-.30,-.05);}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;float L(float d,float w){float f=fwidth(d);return 1.-smoothstep(w-f,w+f,abs(d));}').replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 c=diffuseColor.rgb;vec3 W=vec3(.83,.80,.74);float F=step(0.,vP.z);${pat}float n=fract(sin(dot(floor(vP*${o.grain || '900.'}),vec3(12.98,78.2,37.7)))*43758.5);c*=.965+.07*n;diffuseColor.rgb=c;}`);
  };
  m.customProgramCacheKey = () => (o.pat || '') + (o.grain || ''); return m;
}
const G = {};
let PK = null; // models/pack.txt に（文字の形にして）、全部の3Dモデルが入っている
function unb64(s) { const t = new Uint8Array(128), A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; for (let i = 0; i < 64; i++) t[A.charCodeAt(i)] = i; let n = s.length; while (n && (s[n - 1] === 61 || s[n - 1] < 33)) n--; const o = new Uint8Array(n * 3 >> 2); for (let i = 0, j = 0; i < n; i += 4) { const v = t[s[i]] << 18 | t[s[i + 1]] << 12 | (i + 2 < n ? t[s[i + 2]] << 6 : 0) | (i + 3 < n ? t[s[i + 3]] : 0); o[j++] = v >> 16; if (j < o.length) o[j++] = v >> 8 & 255; if (j < o.length) o[j++] = v & 255; } return o.buffer; }
async function loadPack(onP) { const r = await fetch('models/pack.txt?v=382e938c'); if (!r.ok) throw new Error('models ' + r.status); const rd = r.body && r.body.getReader ? r.body.getReader() : null, tot = 5.3e6; let b; if (rd) { const a = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; a.push(value); n += value.length; onP(Math.min(.96, n / tot)); } b = new Uint8Array(n); let o = 0; for (const v of a) { b.set(v, o); o += v.length; } b = b.buffer; } else b = await r.arrayBuffer(); b = unb64(new Uint8Array(b)); const jl = new DataView(b).getUint32(0, true); PK = { b, o: 4 + jl, i: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, jl))) }; }
function loadGeo(name) {
  if (G[name]) return G[name];
  const [po, pl] = PK.i[name], b = PK.b.slice(PK.o + po, PK.o + po + pl), dv = new DataView(b), nv = dv.getUint32(4, true), nf = dv.getUint32(8, true), lo = [12, 16, 20].map(o => dv.getFloat32(o, true)), sc = dv.getFloat32(24, true);
  let o = 28; const P = new Uint16Array(b, o, nv * 4); o += nv * 8; const N = new Int8Array(b, o, nv * 4); o += nv * 4; const K = new Uint8Array(b, o, nv * 4); o += nv * 4; const I = new Uint16Array(b.slice(o, o + nf * 6));
  const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), c = new Float32Array(nv * 3), j = new Float32Array(nv);
  for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { p[i * 3 + k] = lo[k] + P[i * 4 + k] / 65535 * sc; n[i * 3 + k] = N[i * 4 + k] / 127; c[i * 3 + k] = (K[i * 4 + k] / 255) ** 2; } j[i] = K[i * 4 + 3] / 255; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aJaw', new THREE.BufferAttribute(j, 1)); g.setIndex(new THREE.BufferAttribute(I, 1)); return G[name] = g;
}
const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: .8 }, o));
const box = (w, h, d, m, x, y, z, cast) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, cast);
// 頭の表面にはりつける板（口・名札など）
function decal(head, map, cx, cy, w, h, seg = 10) {
  const g = new THREE.PlaneGeometry(w, h, seg, seg), p = g.attributes.position, r = new THREE.Raycaster(), m = new THREE.Mesh(head.geometry); let last = .8;
  for (let i = 0; i < p.count; i++) { const x = cx + p.getX(i), y = cy + p.getY(i); r.set(V(x, y, 5), V(0, 0, -1)); const q = r.intersectObject(m)[0]; if (q) last = q.point.z; p.setXYZ(i, x, y, last + .014); }
  g.computeVertexNormals(); const t = map.clone(); t.needsUpdate = true; const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -4 })); o.userData.t = t; return o;
}
/* ---------- メガネ・まゆ ---------- */
// r: 横の半径、h: たての半径、n: 角の丸さ（2でだ円、大きいほど四角）、ear: 耳の上の位置。つるは耳の後ろまで曲げる
function glasses(o) {
  const g = new THREE.Group(), mt = std({ color: o.color, roughness: o.metal ? .25 : .38, metalness: o.metal ? .75 : .1 }), hh = o.h || o.r, n = o.n || 2, yaw = o.yaw ?? .2, tb = (p, r, k = 24, cl = false, w = 8) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, cl), k, r, w, cl), mt, 0, 0, 0, false);
  const rim = (k = 1) => { const a = []; for (let i = 0; i < 36; i++) { const t = i / 36 * 6.2832, c = Math.cos(t), s = Math.sin(t); a.push(V(Math.sign(c) * Math.abs(c) ** (2 / n) * o.r * k, Math.sign(s) * Math.abs(s) ** (2 / n) * hh * k - (o.drop || 0) * c * 0, 0)); } return a; };
  for (const s of [-1, 1]) {
    const c = new THREE.Group(); c.position.set(s * o.x, o.y, o.z); c.rotation.y = s * yaw; c.add(tb(rim(), o.t, 72, true)); if (o.brow) { const q = rim().filter(v => v.y > hh * .25).sort((a, b) => a.x - b.x); c.add(tb(q, o.t * 1.7, 24)); }
    if (o.lens) { const sh = new THREE.Shape(rim(.985).map(v => new THREE.Vector2(v.x, v.y))), l = new THREE.Mesh(new THREE.ShapeGeometry(sh, 1), new THREE.MeshPhysicalMaterial(Object.assign({ roughness: .06, side: 2 }, o.lens))); c.add(l); if (o.glint) { const e = new THREE.Mesh(new THREE.PlaneGeometry(o.r * .16, hh * 1.0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o.glint })); e.position.set(-o.r * .42, hh * .12, .004); e.rotation.z = -.42; c.add(e); } }
    g.add(c); const hx = s * (o.x + Math.cos(yaw) * o.r), hz = o.z - Math.sin(yaw) * o.r, hy = o.y + hh * .30, [ex, ey, ez] = o.ear; // ちょうつがい → 耳の上 → 耳の後ろ
    g.add(tb([V(hx, hy, hz), V(hx + s * o.t * 1.6, hy, hz - .05), V(lerp(hx, s * ex, .62), lerp(hy, ey, .4), lerp(hz, ez, .45)), V(s * ex, ey, ez), V(s * (ex + .012), ey - .10, ez - .12), V(s * (ex - .02), ey - .27, ez - .17)], o.t * .92, 40));
    const px = s * (o.x - Math.cos(yaw) * o.r); const pad = mesh(new THREE.SphereGeometry(.028, 10, 8), mt, px * .72, o.y - hh * .22, o.z - .045, false); pad.scale.set(.55, 1.25, .8); if (o.metal) g.add(pad);
  }
  const bx = o.x - Math.cos(yaw) * o.r, bz = o.z + Math.sin(yaw) * o.r; g.add(tb([V(-bx, o.y + hh * .16, bz), V(-bx * .45, o.y + hh * .34, bz + .03), V(bx * .45, o.y + hh * .34, bz + .03), V(bx, o.y + hh * .16, bz)], o.t * 1.05, 14)); return g;
}
// 顔の表面にそったまゆ（(0,0) がまゆの中心。いっしょに動かせる）
function browMesh(head, cx, cy, len, r, mat, arch = .03) {
  const ray = new THREE.Raycaster(), m = new THREE.Mesh(head.geometry), P = []; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1, x = cx + u * len / 2, y = cy + arch * (1 - u * u); ray.set(V(x, y, 5), V(0, 0, -1)); const q = ray.intersectObject(m)[0]; P.push(V(x - cx, y - cy, q ? q.point.z : .8)); }
  const z0 = P[4].z; for (const p of P) p.z -= z0 - r * .35; const c = new THREE.CatmullRomCurve3(P), g = new THREE.TubeGeometry(c, 20, r, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 9) / 20, k = Math.sqrt(Math.max(.02, 1 - (2 * u - 1) ** 4)), q = c.getPointAt(u); p.setXYZ(i, lerp(q.x, p.getX(i), k), lerp(q.y, p.getY(i), k), lerp(q.z, p.getZ(i), k)); } g.computeVertexNormals(); const o = new THREE.Mesh(g, mat); o.position.set(cx, cy, z0); return o;
}
/* ---------- 友だち ---------- */
export const BOYS = { imai: { name: '今井', x: 0, z: -1.62, yaw: 0 }, mori: { name: '森', x: -.44, z: -1.02, yaw: .40 }, fujii: { name: '藤井', x: .44, z: -1.02, yaw: -.40 }, me: { name: '自分' } };
const HS = .148;
function boyHead(id) {
  const g = new THREE.Group(), h = mesh(G['boy_' + id], clay({ rough: .6 })); g.add(h); const skin = { mori: 0xcf9264, imai: 0xefc6a0, fujii: 0xe6b98f, me: 0xe9be96 }[id], hair = { mori: 0x1c1416, imai: 0x141828, fujii: 0x3a231b, me: 0x1a1720 }[id];
  const f = { g, h, eyes: [], lids: [], brows: [], blink: 2 + Math.random() * 3, lid: 0, lidT: 0, mouthT: 0, look: [0, 0] };
  for (const s of [-1, 1]) {
    const e = mesh(new THREE.SphereGeometry(.185, 24, 18), std({ map: T.eye, roughness: .22 }), s * .345, -.05, .665, false); e.rotation.y = 0; g.add(e); f.eyes.push(e);
    const l = mesh(new THREE.SphereGeometry(.200, 24, 12, 0, 6.2832, 0, Math.PI / 2), std({ color: skin, roughness: .6, side: 2 }), s * .345, -.05, .665, false); g.add(l); f.lids.push(l);
const b = browMesh(h, s * .35, .24, id === 'mori' ? .27 : .22, id === 'mori' ? .036 : .023, std({ color: hair, roughness: .8 })); g.add(b); f.brows.push(b);
  }
  if (id === 'fujii') f.brows.forEach(b => b.visible = false);
  if (id === 'imai') g.add(glasses({ r: .235, h: .215, n: 2.4, x: .345, y: -.05, z: .955, t: .021, color: 0x15192a, ear: [.868, .10, -.02], lens: { color: 0xe8f2ff, transparent: true, opacity: .10 }, glint: .16 }));
  f.mouth = decal(h, T.mouth, 0, -.50, .62, .62 * 1); f.mouth.userData.t.repeat.set(1 / 6, 1); g.add(f.mouth); g.scale.setScalar(HS);
  f.setMouth = i => { f.mouth.userData.t.offset.x = i / 6; }; f.setMouth(0); f.expr = 'open'; return f;
}
const LID = { open: -1.02, sleepy: -.32, closed: .62, wide: -1.5, smile: .30, tight: .75 };
function boyFaceTick(f, dt) {
  f.blink -= dt; let to = LID[f.expr] ?? -1; if (f.blink < 0) { to = .6; if (f.blink < -.09) f.blink = 1.6 + Math.random() * 3.6; } f.lid = lerp(f.lid, to, 1 - Math.exp(-dt * 26)); for (const l of f.lids) l.rotation.x = f.lid;
  for (const [i, e] of f.eyes.entries()) { e.rotation.y = lerp(e.rotation.y, f.look[0] - Math.PI * 0, .2); e.rotation.x = lerp(e.rotation.x, f.look[1], .2); const s = f.expr === 'wide' ? 1.12 : 1; e.scale.setScalar(lerp(e.scale.x, s, .3)); }
  const by = { wide: .10, sleepy: -.02, smile: .05, tight: -.05 }[f.expr] || 0, br = { wide: .18, tight: -.35, sad: .4 }[f.brow || f.expr] || 0; f.brows.forEach((b, i) => { b.position.y = lerp(b.position.y, .24 + by, .2); b.rotation.z = i ? -br : br; });
}
function slab(w, h, d) { const r = .05, q = new THREE.Shape(), x = w / 2 - r, z = d / 2 - r; q.absarc(x, z, r, 0, 1.571); q.absarc(-x, z, r, 1.571, 3.1416); q.absarc(-x, -z, r, 3.1416, 4.712); q.absarc(x, -z, r, 4.712, 6.283); const g = new THREE.ExtrudeGeometry(q, { depth: h * .5, bevelEnabled: true, bevelThickness: h * .25, bevelSize: h * .25, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, h * .25, 0); return g; }
function pouch(w, h, t) { const g = new THREE.PlaneGeometry(w, h, 14, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * 2, v = p.getY(i) / h * 2; p.setZ(i, t * Math.sqrt(Math.max(0, (1 - u * u * .98) * (1 - v ** 4))) + Math.sin(u * 7 + v * 5) * .003); } g.computeVertexNormals(); return g; }
function quiltMesh(map, w = 1.0, l = 1.5) {
  const nx = 26, nz = 34, g = new THREE.PlaneGeometry(w, l, nx, nz), p = g.attributes.position, r = rnd(w * 1000 + l * 77 | 0), n = []; for (let i = 0; i < 6; i++) n.push([r() * 9 + 3, r() * 9 + 3, r() * 6]);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = .5 - p.getY(i) / l, u = x / (w / 2); let y = .055; const b = Math.exp(-(x * x) / .045), prof = v < .16 ? .19 : lerp(.19, .13, ease(clamp((v - .16) / .5))) + (v > .84 ? .05 * Math.exp(-(((v - .92) / .05) ** 2)) : 0); y += b * prof; for (const q of n) y += Math.sin(x * q[0] * 2 + v * q[1] * 1.6 + q[2]) * .0055; const ed = Math.min(1 - Math.abs(u), v * 5 + .15, (1 - v) * 6); y *= Math.sqrt(clamp(ed * 5)); p.setXYZ(i, x * (1 + .04 * Math.sin(v * 9)), y + .012, -v * l); }
  g.computeVertexNormals(); const m = mesh(g, std({ map, roughness: .92, side: 2 })); return m;
}
function makeBoy(id) {
  const b = BOYS[id], g = new THREE.Group(); g.position.set(b.x, 0, b.z); g.rotation.y = b.yaw; b.g = g;
  const futon = mesh(slab(.80, .075, 1.9), std({ color: 0xe9e4d8, roughness: .95 }), 0, 0, -.60); g.add(futon);
  const pil = mesh(G.pillow, clay({ rough: .95 }), 0, .07, .14); g.add(pil); b.pil = pil;
  b.body = mesh(G.boy_prone, clay({ pat: 'boy_prone', rough: .85 }), 0, .075, 0); b.body.scale.setScalar(1.0); g.add(b.body);
  b.f = boyHead(id); b.f.g.position.set(0, .47, .06); g.add(b.f.g); b.quilt = quiltMesh(T.q[id]); b.quilt.position.set(0, .075, -.06); g.add(b.quilt);
  b.up = 1; b.upT = 1; b.ph = Math.random() * 6; b.talk = 0; W.room.add(g);
}
function boyTick(b, id, dt) {
  b.up = lerp(b.up, b.upT, 1 - Math.exp(-dt * (b.upT ? 9 : 13))); const u = ease(clamp(b.up)), t = W.t + b.ph, f = b.f; b.talk = Math.max(0, b.talk - dt);
  const s = { mori: 1, imai: -1, fujii: 1 }[id] || 1; f.g.position.set(lerp(s * .03, 0, u), lerp(.215, .505 + (b.talk ? Math.abs(Math.sin(t * 11)) * .012 : Math.sin(t * 1.5) * .003), u), lerp(.16, .06, u)); f.g.rotation.set(lerp(-.30, -.24 + (b.nod || 0), u), lerp(0, (b.turn || 0) + Math.sin(t * .7) * .05, u), lerp(s * 1.28, Math.sin(t * .9) * .03 + (b.talk ? Math.sin(t * 9) * .035 : 0), u));
  b.body.position.y = lerp(-.09, .075, u); b.quilt.position.z = lerp(.10, -.06, u); b.quilt.position.y = lerp(.095, .075, u); b.pil.position.y = .07;
  if (b.talk > 0) f.setMouth([1, 2, 1, 0][(t * 9 | 0) % 4]); else f.setMouth(f.mouthT); boyFaceTick(f, dt);
}
/* ---------- 先生 ---------- */
const TS = .128, EYL = { hosokawa: 1.1 };
export const TK = ['iwata', 'kito', 'kasuga', 'hosokawa', 'okawara', 'kubodera'];
const LEGC = { iwata: 0x16161f, kito: 0x131218, kasuga: 0x3a3028, hosokawa: 0x3f4148, okawara: 0xc98d62, kubodera: 0x39342e };
function teacherHead(id, rage) {
  const g = new THREE.Group(), m = clay({ rough: .5, grain: '60.' }), h = mesh(G[id + (rage ? '_rage' : '')], m), lg = EYL[id] || 1; g.add(h); g.userData = { jaw: m.userData.jaw, eyes: [] };
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.204, 30, 22), std({ map: rage ? T.eyeR : T.eyeT, roughness: .15 }), s * .325, .045 * lg, .66 + (rage ? .03 : 0), false); g.add(e); g.userData.eyes.push(e); }
  const add = o => { const q = glasses(o); g.add(q); return q; };
  if (id === 'kito') { const q = add({ r: .262, h: .185, n: 3.4, x: .335, y: .035, z: 1.0, t: .020, color: 0x0a0a0c, brow: 1, yaw: .24, ear: [.885, .16, -.10], lens: { color: 0x07070a, roughness: .04, clearcoat: 1 }, glint: .28 }); if (rage) { q.position.set(0, .16, -.10); for (const c of q.children) c.position.y -= .16, c.position.z += .10; q.rotation.x = -.66; q.scale.set(1.03, 1.10, 1.10); } }
  if (id === 'kasuga') add({ r: .232, h: .222, n: 2.1, x: .335, y: .035, z: 1.005, t: .019, color: 0x6a3d22, ear: [.885, .16, -.10] });
  if (id === 'hosokawa') add({ r: .225, h: .150, n: 3.6, x: .335, y: .035 * lg, z: 1.0, t: .011, color: 0xc8ccd4, metal: 1, ear: [.88, .17 * lg, -.10], lens: { color: 0xdfe8ff, transparent: true, opacity: .16 }, glint: .3 });
  if (id === 'kubodera') add({ r: .250, h: .240, n: 2.2, x: .340, y: .035, z: 1.0, t: .030, color: 0x1c1614, ear: [.89, .16, -.10], lens: { color: 0xe8f2ff, transparent: true, opacity: .14 }, glint: .26 });
  if (id === 'okawara') { const w = mesh(G.wig, clay({ rough: .45 })); g.add(w); g.userData.wig = w; } g.scale.setScalar(TS); return g;
}
const TE = {};
function makeTeacher(id) {
  const g = new THREE.Group(), up = new THREE.Group(), o = { g, up, id }; up.position.y = .82; g.add(up); const t = mesh(G['torso_' + id], clay({ pat: 'torso_' + id, rough: .85 }), 0, -.82, 0); up.add(t);
  o.head = teacherHead(id); const lg = EYL[id] || 1; o.head.position.set(0, .82 + .02 * (lg - 1), .012); o.head.position.y = .755 + .03 * (lg - 1) * 5; up.add(o.head);
  o.arms = []; const w = { iwata: 1.12, kito: 1.05, kasuga: .88, hosokawa: .86, okawara: 1.2, kubodera: .9 }[id];
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * .205 * w, .425, 0); a.scale.x = s; const m = mesh(G['arm_' + id], clay({ pat: 'arm_' + id, rough: .85 })); a.add(m); up.add(a); o.arms.push(a); }
  // 懐中電灯（むかって左の手）
  const fl = new THREE.Group(), mt = std({ color: 0x23252c, roughness: .4 }); const a = new THREE.Mesh(new THREE.CylinderGeometry(.020, .020, .17, 14), mt); a.rotation.x = Math.PI / 2; const hd = new THREE.Mesh(new THREE.CylinderGeometry(.036, .024, .06, 18), mt); hd.rotation.x = Math.PI / 2; hd.position.z = .11; const lens = new THREE.Mesh(new THREE.CircleGeometry(.032, 18), new THREE.MeshBasicMaterial({ color: 0xfff3cf })); lens.position.z = .142; fl.add(a, hd, lens); fl.position.set(0, -.165, .30); o.arms[0].add(fl); o.fl = fl; o.lens = lens;
  o.legs = []; for (const s of [-1, 1]) { const l = mesh(G.leg, clay({ color: LEGC[id], rough: .85 }), s * .085, .86, 0); g.add(l); o.legs.push(l); }
  if (id === 'kubodera') { const k = new THREE.Group(), m = mesh(G.moke, clay({ rough: .28 })); k.add(m); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), std({ map: T.eyeT, roughness: .1 })); e.position.set(s * .31, 0, .70); k.add(e); } const sc = new THREE.Mesh(new THREE.TorusGeometry(.46, .15, 12, 28), std({ color: 0xb23a46, roughness: .95 })); sc.rotation.x = Math.PI / 2 + .1; sc.position.set(0, -1.18, -.12); sc.scale.set(1, 1, 1.5); k.add(sc); const tl = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .8, 4, 10), std({ color: 0xb23a46, roughness: .95 })); tl.position.set(.42, -1.72, .40); tl.rotation.z = .12; k.add(tl); k.scale.setScalar(.122); k.position.set(.27, .55, .24); k.rotation.set(0, -.12, -.10); up.add(k); o.moke = k; }
  o.walk = 0; o.lean = 0; o.x = 0; o.z = -4; o.y = 0; o.yaw = 0; o.step = 0; o.look = [0, 0]; o.jawT = 0; o.talk = 0; g.visible = false; W.scene.add(g); return TE[id] = o;
}
function teacherTick(o, dt) {
  if (!o.g.visible) return; const s = Math.sin(o.step * Math.PI), c = Math.cos(o.step * Math.PI), mv = o.walk;
  o.g.position.set(o.x, o.y + Math.abs(c) * .025 * mv, o.z); o.g.rotation.set(0, o.yaw, s * .045 * mv + (o.flip ? Math.PI : 0) + (o.lie || 0) * Math.PI / 2); o.up.rotation.x = lerp(o.up.rotation.x, o.lean + mv * .06, 1 - Math.exp(-dt * 8)); o.legs[0].rotation.x = s * .55 * mv; o.legs[1].rotation.x = -s * .55 * mv; o.legs.forEach(l => l.visible = o.id !== 'okawara' || true);
  const hold = o.armUp ?? 0; o.arms[0].rotation.x = lerp(o.arms[0].rotation.x, .25 - hold * .5 - o.up.rotation.x * .5, .15); o.arms[1].rotation.x = lerp(o.arms[1].rotation.x, o.arm2 ?? (.55 + s * .35 * mv), .15); o.arms[1].rotation.z = lerp(o.arms[1].rotation.z, o.arm2z ?? 0, .15);
  const h = o.head; h.rotation.x = lerp(h.rotation.x, -o.up.rotation.x * .55 + (o.nod || 0), .12); h.rotation.y = lerp(h.rotation.y, o.turn || 0, .12); h.rotation.z = lerp(h.rotation.z, o.tilt || 0, .1); for (const e of h.userData.eyes) { e.rotation.y = lerp(e.rotation.y, o.look[0], .18); e.rotation.x = lerp(e.rotation.x, o.look[1], .18); }
  o.talk = Math.max(0, o.talk - dt); h.userData.jaw.value = lerp(h.userData.jaw.value, o.talk > 0 ? .10 + .12 * Math.abs(Math.sin(W.t * 15)) : 0, .4); if (h.userData.wig) { const w = h.userData.wig; w.rotation.z = lerp(w.rotation.z, o.wig || 0, .1); w.position.x = lerp(w.position.x, (o.wig || 0) * .5, .1); w.position.y = lerp(w.position.y, o.flip ? .62 : 0, .06); } // さかさまだと、カツラが落ちかける
}
// 手に持つ小道具（むかって右の手）
const PROPS = {
  koyori() { const g = new THREE.Group(), m = mesh(new THREE.CylinderGeometry(.0015, .005, .26, 8), std({ color: 0xfaf7ee, roughness: .9 }), 0, .05, .12, false); m.rotation.x = 1.2; g.add(m); return g; },
  can() { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(.031, .031, .115, 22), std({ color: 0x2f7fb8, roughness: .3, metalness: .4 }), 0, .02, .02), mesh(new THREE.CylinderGeometry(.0315, .0315, .035, 22), std({ color: 0xf4efe2, roughness: .4 }), 0, .02, .02), mesh(new THREE.CylinderGeometry(.027, .031, .008, 22), std({ color: 0xc9ced4, roughness: .3, metalness: .7 }), 0, .081, .02)); return g; },
  snack() { const m = mesh(pouch(.17, .21, .04), std({ map: T.chips, roughness: .28, side: 2 }), 0, .06, .04); return m; },
  photo() { const g = new THREE.Group(); g.add(mesh(slab(.075, .010, .15), std({ color: 0x15161c, roughness: .3 }), 0, 0, 0)); g.children[0].rotation.x = Math.PI / 2; const l = new THREE.Mesh(new THREE.CircleGeometry(.010, 16), std({ color: 0x3c4a66, roughness: .1 })), f = g.userData.f = new THREE.Mesh(new THREE.CircleGeometry(.007, 12), new THREE.MeshBasicMaterial({ color: 0xfff6dd })); l.position.set(-.02, .055, .014); f.position.set(.004, .055, .014); g.add(l, f); g.position.set(0, .07, .02); return g; },
  phone() { const g = PROPS.photo(), s = new THREE.Mesh(new THREE.PlaneGeometry(.066, .135), new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); s.position.z = .0145; g.add(s); return g; },
  alarm() { const g = new THREE.Group(), r = std({ color: 0xc8402e, roughness: .35 }), b = mesh(new THREE.CylinderGeometry(.052, .052, .035, 26), r); b.rotation.x = Math.PI / 2; const f = new THREE.Mesh(new THREE.CircleGeometry(.044, 26), std({ map: T.clock })); f.position.z = .0185; g.add(b, f); for (const s of [-1, 1]) { const q = mesh(new THREE.SphereGeometry(.019, 14, 8, 0, 6.2832, 0, 1.571), std({ color: 0xd9b45a, metalness: .6, roughness: .3 }), s * .032, .046, 0); q.rotation.z = -s * .6; g.add(q); } g.position.y = .04; return g; },
};
export function prop(id, kind) { const o = TE[id]; if (o.prop) { o.prop.visible = false; o.prop = null; } o.arm2 = undefined; if (!kind || !PROPS[kind]) return; o.props = o.props || {}; const p = o.props[kind] || (o.props[kind] = (() => { const h = new THREE.Group(); h.position.set(-.01, -.155, .31); h.add(PROPS[kind]()); o.arms[1].add(h); return h; })()); p.visible = true; o.prop = p; o.arm2 = -.15; }
// 先生を好きな場所に立たせる（2人組、みこし、職員会議）
export function place(id, x, z, yaw = 0, o = {}) { const t = TE[id]; t.g.visible = true; t.x = x; t.z = z; t.y = o.y || 0; t.yaw = yaw; t.lean = o.lean || 0; t.walk = 0; t.turn = o.turn || 0; t.tilt = 0; t.nod = 0; t.wig = 0; t.look = [0, .1]; t.flip = 0; t.lie = 0; return t; }
/* ---------- 部屋 ---------- */
export const DOOR = { x0: -.98, x1: .62, h: 1.80, z: -3.1 };
const CLO = { x0: .74, x1: 2.1 };
function makeRoom() {
  const R = W.room = new THREE.Group(); W.scene.add(R); const wood = std({ map: T.wood, roughness: .6 }), woodD = std({ map: T.woodD, roughness: .55 }), wall = std({ map: T.wall, roughness: 1 });
  const fl = mesh(new THREE.PlaneGeometry(4.3, 5.0), std({ map: T.tatami, roughness: .95 }), 0, 0, -.6, false); fl.rotation.x = -Math.PI / 2; R.add(fl);
  const ce = mesh(new THREE.PlaneGeometry(4.3, 5.0), std({ map: T.ceil, roughness: .9 }), 0, 2.4, -.6, false); ce.rotation.x = Math.PI / 2; R.add(ce); for (let i = 0; i < 6; i++) R.add(box(4.3, .035, .045, woodD, 0, 2.38, -3 + i * .85, false));
  // 奥の壁（扉と押し入れの穴をあけて）
  R.add(box(4.3, .60, .08, wall, 0, 2.10, -3.14, false), box(1.14, 1.80, .08, wall, -1.55, .90, -3.14, false));
  R.add(box(4.3, .09, .12, wood, 0, 1.845, -3.10), box(4.3, .05, .10, woodD, 0, 2.34, -3.08)); for (const x of [-1.03, .68, 2.08, -2.08]) R.add(box(.10, 2.4, .13, wood, x, 1.2, -3.08)); R.add(box(1.7, .03, .16, woodD, -.18, .015, -3.10, false));
  // 左の壁と窓（障子）・右の壁
  const L = mesh(new THREE.PlaneGeometry(5, 2.4), wall, -2.13, 1.2, -.6, false); L.rotation.y = Math.PI / 2; R.add(L); const Q = mesh(new THREE.PlaneGeometry(5, 2.4), wall, 2.13, 1.2, -.6, false); Q.rotation.y = -Math.PI / 2; R.add(Q); const K = mesh(new THREE.PlaneGeometry(4.3, 2.4), wall, 0, 1.2, 1.9, false); K.rotation.y = Math.PI; R.add(K);
  const paper = W.shoji = new THREE.MeshStandardMaterial({ color: 0xdfe4ea, emissive: 0x6f8fd0, emissiveIntensity: .5, roughness: 1 }); const win = new THREE.Group(); win.position.set(-2.08, 1.15, -1.55); win.rotation.y = Math.PI / 2; win.add(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.05), paper)); for (let i = 0; i <= 8; i++) win.add(box(i % 4 ? .012 : .035, 1.05, .02, wood, -.8 + i * .2, 0, .012, false)); for (let i = 0; i <= 5; i++) win.add(box(1.6, i % 5 ? .012 : .035, .02, wood, 0, -.525 + i * .21, .012, false)); R.add(win); W.winG = win; const ny = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .98), new THREE.MeshBasicMaterial({ map: tex(256, 168, c => { const g = c.createLinearGradient(0, 0, 0, 168); g.addColorStop(0, '#0d1634'); g.addColorStop(1, '#2a3f74'); c.fillStyle = g; c.fillRect(0, 0, 256, 168); c.fillStyle = '#f6efd0'; c.beginPath(); c.arc(190, 46, 17, 0, 7); c.fill(); c.fillStyle = '#0a1024'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(i * 34, 172, 26 + (i * 7) % 13, 0, 7); c.fill(); } }) })); ny.position.set(-2.122, 1.15, -1.55); ny.rotation.y = Math.PI / 2; R.add(ny); W.win = W.winT = 0;
  // 廊下
  const hall = W.hall = new THREE.Group(); const hf = mesh(new THREE.PlaneGeometry(9, 1.7), std({ color: 0x7c3b30, roughness: .95 }), 0, .001, -4.0, false); hf.rotation.x = -Math.PI / 2; hall.add(hf, box(9, 2.4, .05, std({ color: 0xcdb68d, roughness: 1 }), 0, 1.2, -4.78, false), box(9, .85, .03, std({ map: T.wood, color: 0xc9b090 }), 0, .42, -4.74, false), box(9, .05, .06, woodD, 0, .86, -4.73, false)); R.add(hall);
  // 引き戸
  const gc = W.gc = document.createElement('canvas'); gc.width = 160; gc.height = 176; W.gt = new THREE.CanvasTexture(gc); W.gt.colorSpace = THREE.SRGBColorSpace; const pw = (DOOR.x1 - DOOR.x0) / 2; W.panels = [];
  for (let k = 0; k < 2; k++) { const p = new THREE.Group(), gl = new THREE.PlaneGeometry(pw, DOOR.h), uv = gl.attributes.uv; W.panels.push(p); p.userData.x = DOOR.x0 + pw * (k + .5); p.position.set(p.userData.x, DOOR.h / 2, k ? -3.085 : -3.12); const m = new THREE.MeshBasicMaterial({ map: W.gt }); const gm = new THREE.Mesh(gl, m); gm.userData.uv0 = Float32Array.from(uv.array); p.userData.gm = gm; p.add(gm); const a = (w, h, x, y, d = .03) => p.add(box(w, h, d, wood, x, y, .004)); a(.06, DOOR.h, -pw / 2 + .03, 0); a(.06, DOOR.h, pw / 2 - .03, 0); a(pw, .06, 0, DOOR.h / 2 - .03); a(pw, .46, 0, -DOOR.h / 2 + .23); for (let i = 1; i < 5; i++) a(.014, DOOR.h, -pw / 2 + i * pw / 5, 0, .022); for (const y of [.42, -.02]) a(pw, .014, 0, y, .022); if (k) { const hd = box(.022, .16, .012, std({ color: 0x1b0e06 }), pw / 2 - .03, -.10, .022, false); p.add(hd); } R.add(p); }
  // 押し入れ
  R.add(box(1.4, 1.8, .02, new THREE.MeshBasicMaterial({ color: 0x07050a }), 1.42, .9, -3.75, false), box(1.4, .04, .6, woodD, 1.42, .86, -3.45, false)); const cw = (CLO.x1 - CLO.x0) / 2; W.clo = []; for (let k = 0; k < 2; k++) { const p = box(cw, 1.80, .022, std({ map: T.fusuma, roughness: .95 }), CLO.x0 + cw * (k + .5), .90, k ? -3.115 : -3.085); p.userData.x = p.position.x; const hd = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .012, 18), std({ color: 0x3a2c1c, metalness: .5, roughness: .4 })); hd.rotation.x = Math.PI / 2; hd.position.set(k ? cw / 2 - .07 : -cw / 2 + .07, .02, .014); p.add(hd); W.clo.push(p); R.add(p); }
  const ce2 = W.cloEyes = new THREE.Group(); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.024, 16, 12), new THREE.MeshBasicMaterial({ map: T.eyeR })); e.position.x = s * .042; e.rotation.y = -.1; ce2.add(e); } ce2.position.set(.835, 1.12, -3.24); ce2.visible = false; R.add(ce2);
  // 時計・はり紙
  const ck = W.clock = new THREE.Group(); ck.position.set(-.18, 2.10, -3.08); const rim = new THREE.Mesh(new THREE.CylinderGeometry(.165, .165, .04, 32), std({ color: 0x23443a, roughness: .4 })); rim.rotation.x = Math.PI / 2; const fc = new THREE.Mesh(new THREE.CircleGeometry(.142, 32), std({ map: T.clock })); fc.position.z = .022; ck.add(rim, fc); ck.h = box(.014, .075, .006, std({ color: 0x120c14 }), 0, .03, 0, false); ck.m = box(.010, .115, .006, std({ color: 0x120c14 }), 0, .05, 0, false); for (const q of [ck.h, ck.m]) { const a = new THREE.Group(); q.parentG = a; a.position.z = .03; a.add(q); ck.add(a); } R.add(ck);
  const po = new THREE.Mesh(new THREE.PlaneGeometry(.40, .275), std({ map: T.poster })); po.position.set(1.02, 2.09, -3.095); po.rotation.z = -.03; R.add(po);
  // 照明
  const lp = W.lampG = new THREE.Group(); lp.position.set(0, 2.02, -1.15); W.lampM = new THREE.MeshStandardMaterial({ color: 0xfff4da, emissive: 0xffd896, emissiveIntensity: 1.2 }); lp.add(box(.50, .15, .50, W.lampM, 0, 0, 0, false)); for (const s of [-1, 1]) { lp.add(box(.53, .02, .02, woodD, 0, .075, s * .255, false), box(.53, .02, .02, woodD, 0, -.075, s * .255, false), box(.02, .02, .53, woodD, s * .255, .075, 0, false), box(.02, .02, .53, woodD, s * .255, -.075, 0, false)); for (const q of [-1, 1]) lp.add(box(.02, .17, .02, woodD, s * .255, 0, q * .255, false)); } lp.add(box(.012, .32, .012, woodD, 0, .23, 0, false)); const st = W.string = new THREE.Group(); st.position.y = -.08; st.add(box(.006, .40, .006, std({ color: 0xe9e2cf }), 0, -.20, 0, false)); const kn = new THREE.Mesh(new THREE.CapsuleGeometry(.014, .03, 4, 8), std({ color: 0xc8483a })); kn.position.y = -.42; st.add(kn); lp.add(st); R.add(lp);
  // ちゃぶ台・ポット・かばん・木刀
  const tb = new THREE.Group(); tb.position.set(-1.52, 0, -2.55); const top = mesh(new THREE.CylinderGeometry(.42, .42, .035, 36), wood, 0, .32, 0); tb.add(top); for (let i = 0; i < 4; i++) tb.add(box(.05, .31, .05, woodD, Math.cos(i * 1.57 + .78) * .3, .155, Math.sin(i * 1.57 + .78) * .3)); const pot = mesh(new THREE.LatheGeometry([[0, 0], [.085, 0], [.09, .05], [.085, .22], [.055, .27], [.05, .30], [0, .31]].map(a => new THREE.Vector2(a[0], a[1])), 22), std({ color: 0xbf4436, roughness: .35 }), -.12, .34, -.05); tb.add(pot); for (const [x, z, c] of [[.10, .08, 0x5a7d86], [.22, -.03, 0x8a6a4a], [.05, .22, 0x5a7d86]]) tb.add(mesh(new THREE.LatheGeometry([[0, 0], [.03, 0], [.042, .06], [.036, .06], [.028, .01]].map(a => new THREE.Vector2(a[0], a[1])), 16), std({ color: c, roughness: .4 }), x, .34, z)); R.add(tb);
  const bag = mesh(new THREE.CapsuleGeometry(.15, .30, 6, 16), std({ color: 0x27446f, roughness: .9 }), -1.25, .15, -1.75); bag.rotation.set(0, .5, Math.PI / 2); R.add(bag); const hn = new THREE.Mesh(new THREE.TorusGeometry(.12, .013, 8, 20, Math.PI), std({ color: 0x14243f })); hn.position.set(-1.25, .28, -1.75); hn.rotation.y = .5; R.add(hn); const bg2 = mesh(new THREE.CapsuleGeometry(.13, .22, 6, 16), std({ color: 0xa8432f, roughness: .9 }), 1.35, .13, -2.45); bg2.rotation.set(0, -.4, Math.PI / 2); R.add(bg2);
  const bk = mesh(new THREE.CylinderGeometry(.012, .017, .98, 10), std({ map: T.wood, color: 0xd9a878 }), .69, .50, -2.93); bk.rotation.set(-.12, 0, .04); R.add(bk);
  // 手もと：お菓子・トランプ・しおり
  const put = (map, w, h, x, z, r, y = .012) => { const o = mesh(new THREE.BoxGeometry(w, .006, h), [std({ color: 0xe8e0d0 }), std({ color: 0xe8e0d0 }), std({ map }), std({ color: 0xe8e0d0 }), std({ color: 0xe8e0d0 }), std({ color: 0xe8e0d0 })], x, y, z); o.rotation.y = r; R.add(o); return o; }; put(T.shiori, .15, .20, .33, -.34, -.35); const cb = mesh(pouch(.22, .28, .05), std({ map: T.chips, roughness: .28, side: 2 }), -.27, .012, -.40); cb.rotation.set(-Math.PI / 2, 0, .35); R.add(cb);
  const chip = std({ color: 0xe9bd4c, roughness: .7, side: 2 }); for (const [x, z, a] of [[-.12, -.33, 1], [-.08, -.42, 2.2], [-.16, -.46, .3]]) { const o = mesh(new THREE.CylinderGeometry(.026, .026, .005, 14), chip, x, .012, z); o.rotation.set(.15, a, .1); R.add(o); }
  for (const [x, z, a, n, col] of [[.06, -.40, .3, '7', '#b3221a'], [.11, -.36, -.05, 'K', '#15121c'], [.155, -.40, -.35, '3', '#b3221a']]) put(tex(96, 136, c => { c.fillStyle = '#fbf8ef'; c.fillRect(0, 0, 96, 136); c.fillStyle = col; c.font = '76px YuseiS'; c.textAlign = 'center'; c.fillText(n, 48, 94); }), .058, .084, x, z, a, .012 + x * .02);
  // 枕もとの焼き肉・太鼓（『明けない夜』だけ）
  const gr = W.grill = new THREE.Group(); gr.add(mesh(new THREE.CylinderGeometry(.19, .15, .07, 28), std({ color: 0x33302e, roughness: .6 }), 0, .035, 0)); const fire = new THREE.Mesh(new THREE.CircleGeometry(.165, 28), new THREE.MeshBasicMaterial({ color: 0xff6a22 })); fire.rotation.x = -Math.PI / 2; fire.position.y = .072; gr.add(fire); for (let i = -4; i < 5; i++) gr.add(box(.006, .006, 2 * Math.sqrt(.17 * .17 - (i * .036) ** 2), std({ color: 0x15130f }), i * .036, .08, 0, false)); for (const [x, z, r, c] of [[-.07, -.05, .3, 0x8a3a2a], [.05, -.07, -.5, 0xa3492f], [-.02, .06, 1.1, 0x7c2f24], [.09, .05, .2, 0xb0593a]]) { const q = mesh(new THREE.SphereGeometry(.042, 14, 8), std({ color: c, roughness: .4 }), x, .09, z); q.scale.set(1, .22, .62); q.rotation.y = r; gr.add(q); } gr.position.set(.36, 0, -.30); gr.visible = false; R.add(gr);
  const dr = W.drum = new THREE.Group(), db = mesh(new THREE.CylinderGeometry(.20, .20, .34, 32), std({ color: 0x9a2c22, roughness: .45 }), 0, .24, 0); db.rotation.x = Math.PI / 2; dr.add(db); for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.CircleGeometry(.185, 32), std({ color: 0xf1e6cc, side: 2 })); q.position.set(0, .24, s * .172); dr.add(q); } dr.add(box(.06, .1, .3, wood, -.13, .05, 0), box(.06, .1, .3, wood, .13, .05, 0)); dr.position.set(-.40, 0, -.42); dr.visible = false; R.add(dr);
  // 5人目
  const lu = W.fifth = new THREE.Group(); const lq = quiltMesh(T.q.x, 1.05, 1.5); lq.position.set(0, .04, .1); const lh = mesh(G.hosokawa, clay({ rough: .6 }), 0, .17, .20); lh.scale.setScalar(.125); lh.rotation.set(.5, Math.PI, 0); const lp2 = mesh(G.pillow, clay({ rough: .95 }), 0, .0, .22); lu.add(lq, lh, lp2); lu.position.set(.60, .10, -2.32); lu.rotation.y = -.32; lu.visible = false; R.add(lu);
}
/* 自分の布団（引きあげる）と手 */
function makeMine() {
  const g = W.mine = new THREE.Group(), nx = 30, nz = 16, w = 2.6, geo = new THREE.PlaneGeometry(w, 1, nx, nz), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = .5 - p.getY(i); const y = .30 - x * x * .10 + Math.sin(x * 9 + v * 4) * .010 + Math.sin(x * 21 + 2) * .005 - (v < .07 ? (1 - v / .07) ** 2 * .06 : 0) + v * .05; p.setXYZ(i, x, y, v * .95); uv.setXY(i, x * 1.15 + .5, 1 - v * .72); }
  geo.computeVertexNormals(); const t = T.q.me.clone(); t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; g.add(mesh(geo, std({ map: t, roughness: .93, side: 2 }))); for (const s of [-1, 1]) { const h = mesh(G.hand, clay({ rough: .6 }), s * .15, .285, .045); h.scale.set(s * 1.05, 1.05, 1.05); h.rotation.set(.35, Math.PI, 0); g.add(h); } W.scene.add(g); W.pull = 0; W.pullT = 0;
  const f = W.mineF = mesh(slab(1.15, .08, 1.7), std({ color: 0xe9e4d8, roughness: .95 }), 0, 0, .80); W.scene.add(f); const q = W.mineLow = quiltMesh(T.q.me, 1.3, 1.1); q.rotation.y = Math.PI; q.position.set(0, .06, .18); q.scale.y = .8; W.scene.add(q);
}
/* ---------- 廊下で正座 ---------- */
function makeSeiza() {
  const g = W.seiza = new THREE.Group(); g.position.set(40, 0, 0); g.visible = false; const wood = std({ map: T.wood }), wl = std({ color: 0xc9b48c, roughness: 1 });
  const ct = tex(512, 512, (c) => { c.fillStyle = '#7a2f2a'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#b8863e'; c.lineWidth = 5; for (let y = 0; y <= 512; y += 128) for (let x = 0; x <= 512; x += 128) { c.save(); c.translate(x, y); c.rotate(.785); c.strokeRect(-38, -38, 76, 76); c.strokeRect(-20, -20, 40, 40); c.restore(); } }, [2, 7]); const fl = mesh(new THREE.PlaneGeometry(2.4, 12), std({ map: ct, roughness: .95 }), 0, 0, -4, false); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const cl = mesh(new THREE.PlaneGeometry(2.4, 12), std({ color: 0xd8c9a6 }), 0, 2.4, -4, false); cl.rotation.x = Math.PI / 2; g.add(cl); for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(12, 2.4), wl, s * 1.2, 1.2, -4, false); w.rotation.y = -s * Math.PI / 2; g.add(w); g.add(box(.03, .9, 12, std({ map: T.wood, color: 0xcaa884 }), s * 1.185, .45, -4, false), box(.05, .05, 12, wood, s * 1.18, .92, -4, false)); for (let i = 0; i < 4; i++) { const z = -1.5 - i * 2.4 - (s > 0 ? 1.0 : 0); const d = box(.05, 1.85, .95, std({ map: T.woodD, color: 0xd9b48c }), s * 1.17, .925, z, false); g.add(d); const nm = new THREE.Mesh(new THREE.PlaneGeometry(.22, .13), std({ map: tex(128, 76, c => { c.fillStyle = '#efe6cc'; c.fillRect(0, 0, 128, 76); c.fillStyle = '#15121c'; c.font = '46px YuseiS'; c.textAlign = 'center'; c.fillText(String(301 + i * 2 + (s > 0 ? 1 : 0)), 64, 55); }) })); nm.position.set(s * 1.14, 1.55, z); nm.rotation.y = -s * Math.PI / 2; g.add(nm); } }
  g.add(box(2.4, 2.4, .05, wl, 0, 1.2, -9.6, false)); const ex = new THREE.Mesh(new THREE.PlaneGeometry(.62, .22), new THREE.MeshBasicMaterial({ map: tex(256, 92, c => { c.fillStyle = '#1c8a4a'; c.fillRect(0, 0, 256, 92); c.fillStyle = '#fff'; c.font = '58px YuseiS'; c.textAlign = 'center'; c.fillText('非常口', 128, 68); }) })); ex.position.set(0, 2.05, -7.5); g.add(ex);
  W.tubes = []; for (let i = 0; i < 4; i++) { const m = new THREE.MeshBasicMaterial({ color: 0xfff6dd }); g.add(box(.9, .03, .16, m, 0, 2.38, -1.4 - i * 2.2, false)); W.tubes.push(m); }
  g.kids = []; const P = [['mori', -.44, -1.95, .16], ['me', .04, -1.62, -.02], ['imai', .50, -1.98, -.20], ['fujii', .06, -2.52, .0]]; for (const [id, x, z, y] of P) { const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = y; k.scale.setScalar(1.08); const bd = mesh(G.boy_seiza, clay({ pat: 'boy_seiza', rough: .85 })); k.add(bd); const f = boyHead(id); f.g.position.set(0, .685, .015); k.add(f.g); const nm = new THREE.Mesh(new THREE.PlaneGeometry(.075, .047), std({ map: T.name(BOYS[id].name === '自分' ? '？' : BOYS[id].name) })); nm.position.set(-.075, .425, .112); nm.rotation.set(-.12, -.32, 0); k.add(nm); g.add(k); g.kids.push({ id, k, f, bd, ph: Math.random() * 6 }); }
  const L = W.seizaL = new THREE.SpotLight(0xffeccb, 0, 9, 1.15, .8, 1.1); L.position.set(0, 2.3, -1.2); L.target.position.set(0, 0, -2.0); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -.0006; L.shadow.normalBias = .02; g.add(L, L.target); const fl2 = W.seizaF = new THREE.PointLight(0xffe2bc, 0, 5, .8); fl2.position.set(0, .75, .25); g.add(fl2); W.scene.add(g);
}
/* ---------- 怒り顔だけの場面 ---------- */
function makeRage() {
  const s = W.rs = new THREE.Scene(); s.background = new THREE.Color(0x120203); W.rcam = new THREE.PerspectiveCamera(46, 1, .05, 20); const lo = W.rl1 = new THREE.PointLight(0xffb070, 5, 6, 1.4), hi = W.rl2 = new THREE.PointLight(0xff2a10, 3, 8, 1.2), rim = new THREE.DirectionalLight(0xff5a30, 1.6); lo.position.set(.05, -.42, .62); hi.position.set(-.7, .5, .4); rim.position.set(1, 1.2, -1.5); s.add(lo, hi, rim, new THREE.HemisphereLight(0x50141a, 0xff7a40, .55)); W.rh = {}; W.spit = []; const m = std({ color: 0xffffff, transparent: true, opacity: .8, roughness: .1 }); for (let i = 0; i < 26; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(.0012 + Math.random() * .0022, 8, 6), m); o.visible = false; s.add(o); W.spit.push({ o, v: V(0, 0, 0), l: 0 }); }
}
function rageHead(id) { if (W.rh[id]) return W.rh[id]; const g = new THREE.Group(), h = teacherHead(id, true); const t = mesh(G['torso_' + id], clay({ pat: 'torso_' + id, rough: .85 }), 0, -1.55, -.03); g.add(h, t); g.h = h; g.visible = false; W.rs.add(g); return W.rh[id] = g; }

/* ---------- 起動 ---------- */
export async function init(canvas, onProgress) {
  makeTextures(); const r = W.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = W.scene = new THREE.Scene(); s.background = new THREE.Color(0x05050a); W.cam = new THREE.PerspectiveCamera(70, 1, .04, 30);
  await loadPack(p => onProgress && onProgress(p)); for (const k in PK.i) loadGeo(k); PK = null; onProgress && onProgress(1);
  makeRoom(); for (const id of ['mori', 'imai', 'fujii']) makeBoy(id); makeMine(); for (const id of TK) makeTeacher(id); makeSeiza(); makeRage(); for (const id of TK) rageHead(id);
  // 光
  W.hemi = new THREE.HemisphereLight(0xfff0d8, 0x5a4428, 0); W.key = new THREE.SpotLight(0xffe2b0, 0, 7, 1.28, .7, 1.0); W.key.position.set(0, 1.92, -1.05); W.key.target.position.set(0, 0, -1.05); W.key.castShadow = true; W.key.shadow.mapSize.set(1024, 1024); W.key.shadow.bias = -.0008; W.key.shadow.normalBias = .02; W.key.shadow.camera.near = .2; W.fill = new THREE.PointLight(0xffdfae, 0, 7, 1.0); W.fill.position.set(0, 1.55, -.55);
  W.moon = new THREE.SpotLight(0x8fb2ff, 0, 9, .55, .15, .6); W.moon.position.set(-3.9, 3.3, -.9); W.moon.target.position.set(-.05, 0, -1.1); W.moon.map = T.moon; W.hallL = new THREE.PointLight(0xffcf90, 0, 2.3, .7); W.hallL.position.set(-.1, 2.1, -3.95); W.spill = new THREE.PointLight(0xffc27a, 0, 3.2, 1.6); W.spill.position.set(-.18, .5, -2.75);
  W.torch = new THREE.SpotLight(0xfff0c8, 0, 8, .30, .55, .9); W.torch.castShadow = true; W.torch.shadow.mapSize.set(512, 512); W.torch.shadow.bias = -.001; W.torch.shadow.camera.near = .05; W.under = new THREE.PointLight(0xffc890, 0, 1.6, 1.4);
  s.add(W.hemi, W.key, W.key.target, W.fill, W.moon, W.moon.target, W.hallL, W.spill, W.torch, W.torch.target, W.under); W.lampOn = 1; W.lamp = 1; W.hallOn = 1; W.door = 0; W.doorT = 0; W.closet = 0; W.closetT = 0; W.sw = 0; W.swv = 0; W.min = 1320; W.look = [0, 0]; W.lookT = [0, 0]; W.shake = 0; W.sleep = 0; W.sil = null; W.torchOn = 0; W.torchAt = V(0, .3, -1); W.torchP = V(0, .3, -1); W.dawn = 0; W.mode = 'room';
  const cg = new THREE.CylinderGeometry(.03, .52, 2.6, 28, 1, true); cg.translate(0, -1.3, 0); cg.rotateX(-Math.PI / 2); W.beam = new THREE.Mesh(cg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying float z;varying vec3 n,v;void main(){z=position.z;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float z;varying vec3 n,v;uniform float k;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(1.,.92,.7,1.)*f*k*exp(-z*1.25)*.34;}' })); W.beam.visible = false; s.add(W.beam);
  resize(); return W;
}
export function resize() { const w = innerWidth, h = innerHeight, a = w / h; const d = Math.min(devicePixelRatio || 1, W.lowq ? 1 : 2, Math.sqrt(2.3e6 / (w * h))); W.r.setPixelRatio(d); W.r.setSize(w, h, false); W.cam.aspect = W.rcam.aspect = a; W.cam.fov = a < 1 ? Math.min(86, 2 * Math.atan(Math.tan(.40) / a) * 57.3) : 56; W.cam.updateProjectionMatrix(); W.rcam.fov = a < 1 ? Math.min(74, 2 * Math.atan(Math.tan(.27) / a) * 57.3) : 42; W.rcam.updateProjectionMatrix(); }
// 絵日記用：いまの場面を横長（3:2）で描いて、小さな canvas に写す。すぐあとのふつうの描画で画面は元にもどる
export function snap(w = 330, h = 220) {
  const r = W.r, cam = W.mode === 'rage' ? W.rcam : W.cam, sc = W.mode === 'rage' ? W.rs : W.scene, a0 = cam.aspect, f0 = cam.fov, cw = Math.min(innerWidth, innerHeight * 1.5, 600), ch = cw / 1.5, c = document.createElement('canvas'); c.width = w; c.height = h;
  try { cam.aspect = 1.5; cam.fov = W.mode === 'rage' ? 38 : 50; cam.updateProjectionMatrix(); r.setViewport(0, 0, cw, ch); r.render(sc, cam); const g = r.domElement, d = r.getPixelRatio(); c.getContext('2d').drawImage(g, 0, g.height - ch * d, cw * d, ch * d, 0, 0, w, h); } catch (e) { return null; }
  finally { cam.aspect = a0; cam.fov = f0; cam.updateProjectionMatrix(); r.setViewport(0, 0, innerWidth, innerHeight); }
  return c;
}
export const teacher = id => TE[id];
export function hideTeachers() { for (const k in TE) { const o = TE[k]; o.g.visible = false; o.flip = 0; o.lie = 0; prop(k); } W.sil = null; W.torchOn = 0; }
export function calm() { W.tiltT = W.liftT = W.bob = W.winT = 0; W.grill.visible = W.drum.visible = false; }
// すりガラスにうつる影
function drawGlass() {
  const c = W.gc.getContext('2d'), w = 160, h = 176, on = W.hallOn; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgb(${255 * on | 0},${206 * on | 0},${132 * on | 0})`); g.addColorStop(1, `rgb(${196 * on | 0},${128 * on | 0},${64 * on | 0})`); c.fillStyle = g; c.fillRect(0, 0, w, h); const s = W.sil;
  if (s) { const px = (s.x - DOOR.x0) / (DOOR.x1 - DOOR.x0) * w, sc = h / DOOR.h, b = 3 + s.far * 26; const L = 9; for (let i = 0; i < L; i++) { const k = i / (L - 1), e = b * (1 - k * 1.7); c.globalAlpha = (s.a ?? 1) * .26; c.fillStyle = '#1d0f0a'; const y = Y => h - Y * sc, r = Math.max(1, e); c.beginPath(); c.ellipse(px, y(1.55), Math.max(2, .155 * sc * (s.w || 1) ** .3 + e), Math.max(2, .20 * sc + e), 0, 0, 7); c.fill(); c.beginPath(); c.roundRect(px - .235 * sc * (s.w || 1) - e, y(1.33) - e, Math.max(3, .47 * sc * (s.w || 1) + 2 * e), 1.4 * sc, Math.max(2, 12 + e)); c.fill(); if (s.moke) { c.beginPath(); c.ellipse(px + .44 * sc, y(1.38), Math.max(2, .11 * sc + e), Math.max(2, .13 * sc + e), 0, 0, 7); c.fill(); c.beginPath(); c.roundRect(px + .30 * sc - e, y(1.22) - e, Math.max(3, .28 * sc + 2 * e), .45 * sc + e, 8); c.fill(); } if (s.wig) { c.beginPath(); c.ellipse(px + 5, y(1.76), Math.max(2, .17 * sc + e), Math.max(2, .08 * sc + e), .3, 0, 7); c.fill(); } } c.globalAlpha = 1; }
  const im = (x) => { c.fillStyle = 'rgba(255,240,210,.05)'; for (let i = 0; i < 40; i++) c.fillRect(i * 4, 0, 2, h); }; im(); W.gt.needsUpdate = true;
}
let glassT = 0;
export function tick(dt) {
  W.t += dt; const t = W.t, k = q => 1 - Math.exp(-dt * q); W.lamp = lerp(W.lamp, W.lampOn, W.lampOn ? k(30) : k(22)); const L = W.lamp * (W.flick || 1), day = W.dawn;
  if (W.mode === 'rage') { rageTick(dt); W.r.render(W.rs, W.rcam); return; }
  const seiza = W.mode === 'seiza'; W.room.visible = !seiza; W.mine.visible = W.mineLow.visible = !seiza; W.seiza.visible = seiza; W.seizaL.intensity = seiza ? 13 : 0; W.seizaF.intensity = seiza ? 1.7 : 0;
  W.hemi.color.set(seiza ? 0xffeeda : day ? 0xfff6e6 : L > .3 ? 0xffe9c8 : 0x5f78c4); W.hemi.groundColor.set(seiza ? 0x6a3a2a : day ? 0xb8a070 : L > .3 ? 0x6a4c2a : 0x10131f); W.hemi.intensity = seiza ? 1.0 : lerp(lerp(1.15, 1.45, L), 2.2, day); W.key.intensity = seiza ? 0 : L * 7.5 * (1 - day); W.fill.intensity = seiza ? 0 : L * 2.2 * (1 - day); W.lampM.emissiveIntensity = L * 1.25; W.lampM.color.setScalar(lerp(.35, 1, L));
  W.moon.intensity = seiza ? 0 : lerp(9 * (1 - L * .93), 30, day); W.moon.color.set(day ? 0xfff0cc : 0x8fb2ff); W.shoji.emissive.set(day ? 0xfff2d0 : 0x5f82d0); W.shoji.emissiveIntensity = lerp(.42 * (1 - L * .75), 1.5, day); W.hallL.intensity = seiza ? 0 : W.hallOn * 3.6; W.spill.intensity = seiza ? 0 : W.hallOn * (1 - L * .8) * (.5 + W.door * 2.6) * (1 - day);
  // 扉・押し入れ
  W.door = lerp(W.door, W.doorT, k(W.doorSp || 14)); W.closet = lerp(W.closet, W.closetT, k(W.closetSp || 6)); const pw = (DOOR.x1 - DOOR.x0) / 2; W.panels[1].position.x = W.panels[1].userData.x - (pw - .05) * W.door; const cw = (CLO.x1 - CLO.x0) / 2; W.clo[0].position.x = W.clo[0].userData.x + cw * W.closet; W.cloEyes.visible = !!W.cloE && W.closet > .05; W.cloEyes.scale.y = (t % 3.3) < .12 ? .1 : 1;
  glassT -= dt; if (glassT <= 0) { glassT = W.sil ? .033 : .2; drawGlass(); for (const p of W.panels) { const g = p.userData.gm.geometry.attributes.uv, u0 = p.userData.gm.userData.uv0, off = (p.position.x - pw / 2 - DOOR.x0) / (2 * pw); for (let i = 0; i < g.count; i++) g.setX(i, off + u0[i * 2] * .5); g.needsUpdate = true; } }
  const m = W.min, c = W.clock; c.h.parentG.rotation.z = -(m / 60 % 12) / 12 * 6.2832; c.m.parentG.rotation.z = -(m % 60) / 60 * 6.2832; W.swv += (-W.sw * 38 - W.swv * 1.4) * dt; W.sw += W.swv * dt; W.string.rotation.set(W.sw * .5, 0, W.sw);
  if (!seiza) for (const id of ['mori', 'imai', 'fujii']) boyTick(BOYS[id], id, dt); for (const id in TE) teacherTick(TE[id], dt);
  W.pull = lerp(W.pull, W.pullT, k(11)); W.sleep = lerp(W.sleep, W.pullT, k(8)); const P = ease(clamp(W.pull)), S = ease(clamp(W.sleep));
  // カメラ
  const cam = W.cam; W.look[0] = lerp(W.look[0], W.lookT[0], k(7)); W.look[1] = lerp(W.look[1], W.lookT[1], k(7)); const por = cam.aspect < 1, sh = W.shake; W.shake = Math.max(0, W.shake - dt * 1.6); const br = Math.sin(t * 1.3) * .004;
  if (seiza) seizaTick(dt); else { const y = lerp(por ? .93 : .86, .50, S), z = lerp(por ? .62 : .72, .74, S); W.tilt = lerp(W.tilt || 0, W.tiltT || 0, k(5)); W.lift = lerp(W.lift || 0, W.liftT || 0, k(5)); W.bobA = lerp(W.bobA || 0, W.bob || 0, k(6)); cam.position.set(Math.sin(t * .5) * .004 + Math.sin(t * 5.8) * .05 * W.bobA + (Math.random() - .5) * sh * .05, y + br + W.lift + Math.abs(Math.sin(t * 5.8)) * .10 * W.bobA + (Math.random() - .5) * sh * .05, z); const pit = lerp(por ? -.235 : -.21, por ? .02 : .06, S) + W.look[1]; let tp = 0, ty = 0; if (W.track) { const q = W.trackP || (W.trackP = V(0, 1, -3)), o = W.trackBy && TE[W.trackBy]; if (o && o.g.visible) o.head.getWorldPosition(q); else q.set(W.cloE ? .7 : .05, 1.05, -3); const dx = q.x - cam.position.x, dy = q.y - cam.position.y, dz = cam.position.z - q.z; tp = Math.atan2(dy, Math.hypot(dx, dz)) - (W.trackOff ?? .12); ty = -Math.atan2(dx, dz); } W.tk = lerp(W.tk || 0, W.track ? 1 : 0, k(W.track ? 9 : 6)); W.tpp = lerp(W.tpp || 0, tp, k(W.track ? 14 : 5)); W.tyy = lerp(W.tyy || 0, ty, k(W.track ? 14 : 5)); cam.rotation.set(lerp(pit, W.tpp, W.tk), W.look[0] + W.tyy * W.tk, Math.sin(t * .4) * .003 + (Math.random() - .5) * sh * .04 + W.tilt, 'YXZ'); W.mine.position.set(0, lerp(-.55, por ? .02 : .03, P) + br, lerp(.62, por ? .10 : .20, P)); W.mine.position.y += W.lift; W.mine.visible = P > .02; W.win = lerp(W.win, W.winT, k(5)); W.winG.position.z = -1.55 + W.win * 1.35; W.mineLow.visible = P < .6; }
  // 懐中電灯
  const o = W.torchBy && TE[W.torchBy]; W.torchP.lerp(W.torchAt, k(6)); W.torch.intensity = 0; W.under.intensity = 0; W.beam.visible = false; if (o && o.g.visible) { o.lens.material.color.setScalar(W.torchOn ? 1 : .1); if (W.torchOn) { const q = o.lens.getWorldPosition(V(0, 0, 0)); W.torch.position.copy(q); W.torch.target.position.copy(W.torchP); W.torch.intensity = W.torchOn * 9; W.beam.visible = true; W.beam.position.copy(q); W.beam.lookAt(W.torchP); W.beam.material.uniforms.k.value = W.torchOn; } if (W.underOn) { const h = o.head.getWorldPosition(V(0, 0, 0)); W.under.position.set(h.x + .02, h.y - .30, h.z + .34); W.under.intensity = W.underOn; } }
  W.r.render(W.scene, cam);
}
/* 怒り */
export function startRage(id) { for (const k in W.rh) W.rh[k].visible = k === id; W.mode = 'rage'; W.rt = 0; W.rid = id; }
function rageTick(dt) {
  W.rt += dt; const g = W.rh[W.rid], h = g.h, t = W.rt, z = lerp(-1.25, -.50, 1 - Math.pow(1 - clamp(t / .16), 3)) + Math.max(0, t - .16) * .035, a = Math.min(1, 1.25 - t * .30); const j = (q) => (Math.sin(t * 47 * q) + Math.sin(t * 71 * q + 1)) * .5; g.position.set(j(1) * .010 * a, -.012 + j(1.3) * .010 * a, z); g.rotation.set(-.06 + j(.8) * .025 * a, j(.7) * .05 * a, j(1.1) * .045 * a); h.userData.jaw.value = -.10 + .16 * Math.abs(Math.sin(t * 19)) * a; for (const e of h.userData.eyes) { e.rotation.set(j(2.1) * .03, j(1.7) * .03, 0); }
  if (h.userData.wig) { const w = h.userData.wig, q = clamp((t - .15) * 2.2); w.position.set(q * .25, q * .75 + Math.sin(t * 9) * .06 * q, -.1 * q); w.rotation.z = -q * .5 + Math.sin(t * 13) * .12 * q; } W.rl1.intensity = 5.2 + j(2) * .9; W.rl2.intensity = 3 + j(1.4) * 1.4; const c = W.rcam; c.position.set(0, 0, 0); c.rotation.set(0, 0, j(.9) * .012 * a);
  for (const p of W.spit) { if (p.l <= 0 && t > .1 && t < 2.4 && Math.random() < .16) { p.l = .5; p.o.visible = true; p.o.position.set((Math.random() - .5) * .07, -.11 + (Math.random() - .5) * .05, z + .12); p.v.set((Math.random() - .5) * .8, (Math.random() - .4) * .7, 1 + Math.random() * 1.2); } if (p.l > 0) { p.l -= dt; p.v.y -= dt * 2.4; p.o.position.addScaledVector(p.v, dt); if (p.l <= 0 || p.o.position.z > -.05) { p.l = 0; p.o.visible = false; } } }
}
export function startSeiza(id) { W.mode = 'seiza'; W.st = 0; hideTeachers(); calm(); const o = TE[id]; W.sid = id; o.g.visible = true; o.lean = .10; o.walk = 0; o.y = 0; o.yaw = 0; o.armUp = 0; o.fl.visible = false; o.arm2 = .2; o.arm2z = 0; o.turn = 0; o.nod = 0; for (const k of W.seiza.kids) { k.f.expr = { mori: 'tight', imai: 'closed', fujii: 'sleepy', me: 'open' }[k.id]; k.f.brow = 'sad'; k.f.setMouth(k.id === 'mori' ? 5 : 4); } }
function seizaTick(dt) {
  W.st += dt; const t = W.st, o = TE[W.sid], cam = W.cam, por = cam.aspect < 1, q = ease(clamp(t / 4.5)); cam.position.set(40 + lerp(.35, 0, q), lerp(1.35, por ? 1.06 : .98, q), lerp(-.75, por ? -.04 : .35, q)); cam.rotation.set(lerp(-.42, por ? -.17 : -.06, q), lerp(.18, 0, q), 0, 'YXZ');
  const ph = t * .42, x = Math.sin(ph) * .62, dx = Math.cos(ph); o.x = 40 + x; o.z = -3.25; o.walk = Math.min(1, Math.abs(dx) * 1.3) * .75; o.step += dt * 1.7 * o.walk; o.yaw = clamp(dx * 1.6, -1, 1) * .75; o.turn = -o.yaw * .6; o.look = [0, .22]; o.nod = .12;
  for (const k of W.seiza.kids) { const s = Math.sin(t * 34 + k.ph) * .004 * (Math.sin(t * 1.3 + k.ph) > .2 ? 1 : .2); k.bd.position.x = s; k.f.g.position.x = s * 1.4; k.f.g.rotation.set(.15 + Math.sin(t * 1.1 + k.ph) * .04 - (k.up || 0), Math.sin(t * .6 + k.ph) * .08 + (k.tn || 0), Math.sin(t * .9 + k.ph) * .05 + (k.id === 'fujii' ? Math.sin(t * .8) * .16 : 0)); k.f.look = [Math.sin(t * .9 + k.ph) * .35, .2]; boyFaceTick(k.f, dt); }
  for (const [i, m] of W.tubes.entries()) m.color.setScalar(i === 1 && (t % 2.7) < .08 ? .3 : 1);
}
export function resetSeiza() { calm(); for (const k in TE) { TE[k].fl.visible = true; TE[k].arm2 = undefined; TE[k].lean = 0; TE[k].nod = 0; TE[k].look = [0, 0]; } W.mode = 'room'; hideTeachers(); }
// 部屋の中の点が、画面のどこに見えるか
export function project(x, y, z) { const v = V(x, y, z).project(W.cam); return [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * innerHeight]; }
export { THREE, V, lerp, clamp, ease };
