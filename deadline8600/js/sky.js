// 空・時刻・天候・降るもの
import * as THREE from 'three';
import { sm, clamp } from './world.js';
import { mtn } from './terrain.js';
import { M } from './peaks.js';
const K = c => new THREE.Color(c);
// 太陽の高さごとの色
const KEY = [
  { e: -.24, top: 0x0a1430, hor: 0x26406a, glow: 0x34507c, hs: 0x34508c, hg: 0x26355a, hi: .85, ex: 1.12 },
  { e: -.09, top: 0x1d3160, hor: 0x8a7899, glow: 0xd98e78, hs: 0x5a70b0, hg: 0x51557f, hi: .95, ex: 1.05 },
  { e: .06, top: 0x34508a, hor: 0xeba487, glow: 0xffbf80, hs: 0x7d92d0, hg: 0x8a80a6, hi: 1.0, ex: .92 },
  { e: .24, top: 0x3f76b4, hor: 0xc3d6e4, glow: 0xffeccb, hs: 0x93b6e4, hg: 0xa9b1c4, hi: .86, ex: .98 },
  { e: .7, top: 0x3a72b4, hor: 0xbcd5e8, glow: 0xfff3da, hs: 0x9cc0ea, hg: 0xb4bccb, hi: .84, ex: .97 }];
for (const k of KEY) for (const c of ['top', 'hor', 'glow', 'hs', 'hg']) k[c] = K(k[c]);
export const WX = { // 天候：雲・霧・降る量・風・日差し
  clear: { n: '晴れ', cloud: .34, fog: .000085, fall: 0, wind: 1, sun: 1, rain: 0 }, cloudy: { n: '曇り', cloud: .95, fog: .00015, fall: 0, wind: 2, sun: .35, rain: 0 },
  snow: { n: '雪', cloud: 1, fog: .0024, fall: .42, wind: 2.2, sun: .12, rain: 0 }, blizzard: { n: '吹雪', cloud: 1, fog: .036, fall: 1, wind: 11, sun: 0, rain: 0 },
  rain: { n: '雨', cloud: 1, fog: .0017, fall: .65, wind: 3, sun: .1, rain: 1 }, storm: { n: '雷雨', cloud: 1, fog: .0032, fall: 1, wind: 7, sun: 0, rain: 1 } };
const SOON = { clear: '', cloudy: '雲がふえてきた。', snow: '空が白く重い。風に湿り気がある。', blizzard: '風の向きが変わった。遠くの山が、かすみはじめている。', rain: '空気がぬるい。雲が低く下りてきた。', storm: '遠くで、低い音が鳴っている。' };
const NEXT = { clear: [['clear', 4], ['cloudy', 6]], cloudy: [['clear', 4], ['snow', 5], ['blizzard', 2.2], ['rain', 1.1]], snow: [['cloudy', 5], ['blizzard', 3], ['clear', 2]], blizzard: [['snow', 4], ['cloudy', 3]], rain: [['storm', 2], ['cloudy', 4]], storm: [['rain', 2], ['cloudy', 3]] };
const LEN = { clear: [420, 1200], cloudy: [180, 600], snow: [180, 600], blizzard: [150, 480], rain: [120, 360], storm: [60, 180] }; // ゲーム内の分

const GUST = { clear: [.5, 3], cloudy: [.6, 2.4], snow: [.7, 2.4], blizzard: [.85, 1.15], rain: [.7, 1.6], storm: [.85, 1.2] }; // その天候の中での風の強さの幅
export function initSky(scene, touch) {
  const S = { top: K(0), hor: K(0), glow: K(0), hs: K(0), hg: K(0), fog: K(0), sun: K(0), dir: new THREE.Vector3(0, 1, 0), si: 0, hi: 1, ex: 1, fd: .0001, wind: 1, fall: 0, cloud: .3, rain: 0, el: 1, star: 0, flash: 0, night: 0, drift: 0 };
  const w = { now: 'clear', next: 'cloudy', left: 700, pre: 0, said: false, k: 1, a: .35, ta: .35 }, c = { ...WX.clear }; let onSay = () => {}, flashT = 0, boom = null;
  const pick = l => { let r = Math.random() * l.reduce((a, b) => a + b[1], 0); for (const [n, p] of l) if ((r -= p) < 0) return n; return l[0][0]; };
  const roll = n => { w.now = n; w.next = pick(NEXT[n]); const [a, b] = LEN[n]; w.left = a + Math.random() * (b - a); w.said = false; const [p, q] = GUST[n]; w.k = p + Math.random() * (q - p); w.ta = (w.a ?? 0) + (Math.random() - .5) * 2.4; };
  const N = `float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
  const u = { top: { value: S.top }, hor: { value: S.hor }, glow: { value: S.glow }, sun: { value: S.sun }, dir: { value: S.dir }, cloud: { value: .5 }, star: { value: 0 }, veil: { value: 0 }, fogc: { value: S.fog }, t: { value: 0 }, off: { value: new THREE.Vector2() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(30000, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,hor,glow,sun,dir,fogc;uniform vec2 off;uniform float cloud,star,veil,t;${N}
    void main(){vec3 v=normalize(d);float h=max(v.y,0.),s=max(dot(v,dir),0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,h),.62));c=mix(c,glow,pow(s,5.)*.6*(1.-h));
    vec2 p=v.xz/(h+.16)*vec2(.9,1.5)+off;float f=fbm(p*1.25),g=fbm(p*1.25+normalize(dir.xz+.001)*.16);float m=smoothstep(.64-cloud*.42,.88-cloud*.34,f)*smoothstep(.0,.13,h);
    vec3 lit=mix(mix(top,hor,.62)*1.02,mix(glow,sun*.35+.1,.3)*1.05,clamp((f-g)*3.6+.5+s*.3,0.,1.));float ov=smoothstep(.8,1.,cloud);vec3 gr=vec3(dot(mix(hor,top,.35),vec3(.33)))*vec3(.94,.98,1.07)*(.72+.5*fbm(p*.8+3.));lit=mix(lit,gr,ov*.85);c=mix(c,lit,max(m*.88,ov*.72));
    vec2 q=v.xz/(h+.4)*150.;float st=step(.9925,hh(floor(q)))*smoothstep(.42,.05,length(fract(q)-.5));c+=st*star*(1.-m)*(1.-ov)*vec3(.9,.95,1.1)*smoothstep(.05,.35,h);
    c+=sun*(smoothstep(.9991,.9996,s)*(star>.5?1.6:4.)+pow(s,350.)*.5)*(1.-m*.8)*(1.-ov)*(1.-veil);c=mix(c,fogc,max(veil,smoothstep(.10,0.,h)*.55));gl_FragColor=vec4(c,1.);}` })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  // 雪と雨
  const NS = touch ? 5000 : 14000, BX = 20, sp = new Float32Array(NS * 3), sr = new Float32Array(NS); for (let i = 0; i < NS; i++) { for (let k = 0; k < 3; k++) sp[i * 3 + k] = Math.random() * BX; sr[i] = Math.random(); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); fg.setAttribute('r', new THREE.BufferAttribute(sr, 1));
  const f = { off: { value: new THREE.Vector3() }, cp: { value: new THREE.Vector3() }, amt: { value: 0 }, col: { value: K(0) }, px: { value: 1 }, tt: { value: 0 }, rain: { value: 0 }, b0: { value: new THREE.Vector4(0, 0, 1, 0) }, b1: { value: new THREE.Vector4(0, 0, -1, 0) } };
  const fl = new THREE.Points(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: f, vertexShader: `attribute float r;uniform vec3 off,cp;uniform vec4 b0,b1;uniform float amt,px,tt,rain;varying float a;void main(){vec3 p=position+off*(.75+r*.5);p.x+=sin(tt*(.6+r)+r*40.)*.3*(1.-rain);p.z+=cos(tt*(.5+r)+r*70.)*.3*(1.-rain);p=mod(p-cp,${BX}.)-${BX / 2}.+cp;
    vec2 d=p.xz-b0.xy,l=vec2(d.x*b0.z-d.y*b0.w,d.x*b0.w+d.y*b0.z);bool in1=abs(l.x)<b1.x+.25&&l.y>-b1.y-.2&&l.y<b1.y+b1.w&&p.y<b1.z;vec4 m=modelViewMatrix*vec4(p,1.);float D=length(m.xyz);a=(r<amt&&!in1?1.:0.)*smoothstep(10.,6.,D)*smoothstep(1.2,2.6,D);gl_Position=projectionMatrix*m;gl_PointSize=px*(.011+.022*fract(r*17.)+rain*.045)/max(D,.5);}`,
    fragmentShader: `uniform vec3 col;uniform float rain;varying float a;void main(){vec2 q=gl_PointCoord-.5;float d=rain>.5?max(abs(q.x)*9.,abs(q.y)):length(q);if(a<.01||d>.5)discard;gl_FragColor=vec4(col,a*smoothstep(.5,.15,d)*mix(.9,.4,rain));}` })); fl.frustumCulled = false; scene.add(fl);

  // h:時刻 min:進むゲーム内の分 alt:標高
  function update(h, min, dt, cam, alt, inside, calm) {
    if (min > 0) { w.left -= min; if (w.left < 75 && !w.said) { w.said = true; if (w.next !== w.now) onSay(SOON[w.next]); } if (w.left <= 0) roll(w.next); }
    const to = WX[w.now], nx = WX[w.next], pre = w.left < 75 ? sm(75, 0, w.left) : 0, k = min > 3 ? 1 : 1 - Math.exp(-dt * .22);
    w.k ??= 1; w.a ??= .35; w.ta ??= w.a; w.a += (w.ta - w.a) * Math.min(1, min / 45); { const v = to.wind * w.k; c.wind += (v + (nx.wind - v) * pre * .8 - c.wind) * k; } for (const q of ['cloud', 'sun']) c[q] += (to[q] + (nx[q] - to[q]) * pre * .8 - c[q]) * k; const wf = to.fog * Math.pow(nx.fog / to.fog, pre * .35); c.fog = Math.exp(Math.log(c.fog) + (Math.log(wf) - Math.log(c.fog)) * k); c.fall += (to.fall - c.fall) * k; const rn = to.rain && alt < M.c.rain ? 1 : 0; c.rain += (rn - c.rain) * Math.min(1, k * 4);
    const H = (h - 12.4) / 24 * Math.PI * 2, d = -.13, ph = .8, sx = -Math.cos(d) * Math.sin(H), sy = Math.sin(ph) * Math.sin(d) + Math.cos(ph) * Math.cos(d) * Math.cos(H), sz = Math.sin(ph) * Math.cos(d) * Math.cos(H) - Math.cos(ph) * Math.sin(d); S.el = sy;
    let i = 0; while (i < KEY.length - 2 && sy > KEY[i + 1].e) i++; const A = KEY[i], B = KEY[i + 1], t = clamp((sy - A.e) / (B.e - A.e), 0, 1); for (const q of ['top', 'hor', 'glow', 'hs', 'hg']) S[q].copy(A[q]).lerp(B[q], t); S.ex = A.ex + (B.ex - A.ex) * t; S.hi = A.hi + (B.hi - A.hi) * t;
    const day = sy > -.075, si = day ? sm(-.03, .16, sy) * 3.7 : sm(-.09, -.2, sy) * .95; S.night = sm(.02, -.16, sy);
    if (day) S.dir.set(sx, Math.max(sy, .02), sz).normalize(), S.sun.setRGB(1, .52 + .42 * sm(0, .35, sy), .24 + .6 * sm(.02, .45, sy)); else S.dir.set(-sx * .8 + .2, .42 + .2 * Math.abs(sy), .55).normalize(), S.sun.set(0x9db8ee);
    const gray = sm(.6, 1, c.cloud), lum = q => (q.r + q.g + q.b) / 3; for (const q of ['top', 'hor', 'glow', 'hs', 'hg']) { const l = lum(S[q]); S[q].lerp(tmp.setRGB(l * .93, l * .99, l * 1.09), gray * .72); } S.si = si * (c.sun + (1 - gray) * 0); S.hi *= 1 + gray * .25 * (1 - S.night);
    S.fog.copy(S.hor).lerp(S.hs, .25).multiplyScalar(gray > .5 ? .82 : .92); S.fd = c.fog; S.wind = c.wind * (1 + sm(M.c.gale[0], M.c.gale[1], alt) * M.c.gale[2]); S.fall = c.fall; S.star = S.night * (1 - gray); S.cloud = c.cloud; S.rain = c.rain;
    flashT -= dt; if (w.now === 'storm' && flashT < 0) { flashT = 5 + Math.random() * 16; S.flash = 1; boom?.(.6 + Math.random() * 3); } S.flash *= Math.exp(-dt * 7);
    u.cloud.value = c.cloud; u.star.value = S.star; u.veil.value = sm(.0009, .006, c.fog); const wx = Math.cos(w.a), wz = Math.sin(w.a); u.off.value.x -= dt * .0016 * c.wind * wx; u.off.value.y -= dt * .0016 * c.wind * wz; u.t.value += dt; sky.position.copy(cam);
    const mo = calm ? .25 : 1; f.tt.value += dt * mo; f.off.value.x += dt * S.wind * wx * mo; f.off.value.y -= dt * (.7 + S.wind * .16 + c.rain * 11) * mo; f.off.value.z += dt * S.wind * wz * mo; for (const q of ['x', 'y', 'z']) f.off.value[q] %= 20000; f.cp.value.copy(cam); const dr = c.rain > .5 ? 0 : clamp((S.drift - 6) / 45, 0, .25); f.amt.value = Math.max(c.fall, dr); f.rain.value = c.rain > .5 ? 1 : 0; f.col.value.copy(S.hs).lerp(S.sun, .35).multiplyScalar(.35 + S.hi * .7); fl.visible = f.amt.value > .01;
  }
  const tmp = K(0);
  return { S, w, c, f, update, roll, set say(q) { onSay = q; }, set boom(q) { boom = q; }, force: n => { roll(n); Object.assign(c, WX[n]); c.wind *= w.k; } };
}
