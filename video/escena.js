'use strict';
// Escena 3D y textos del video. 120 pulsaciones por minuto: una negra cada 0,5 s (ver herramientas/musica-video.mjs).
const Q = new URLSearchParams(location.search), EN = Q.get('lang') === 'en', L = (es, en) => (EN ? en : es);
document.documentElement.lang = EN ? 'en' : 'es';
const $ = (id) => document.getElementById(id);
const DURACION = 52, FPS = 30, W = 1920, H = 1080;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const E = { lin: (x) => x, out: (x) => 1 - (1 - x) ** 3, fuerte: (x) => 1 - (1 - x) ** 5, in: (x) => x ** 3, io: (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), rebote: (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2 };
const p = (t, a, b, e = E.out) => e(cl((t - a) / (b - a)));
const az = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---- La consola: 16 canales de una banda
const NOM = L(['Bombo', 'Caja', 'Hi-Hat', 'Tom 1', 'Tom 2', 'Over L', 'Over R', 'Bajo', 'Guitarra 1', 'Guitarra 2', 'Teclas L', 'Teclas R', 'Voz', 'Coro 1', 'Coro 2', 'Acústica'],
  ['Kick', 'Snare', 'Hi-Hat', 'Tom 1', 'Tom 2', 'Over L', 'Over R', 'Bass', 'Guitar 1', 'Guitar 2', 'Keys L', 'Keys R', 'Vocal', 'Choir 1', 'Choir 2', 'Acoustic']);
const COL = ['#ff4a4a', '#ff4a4a', '#ff4a4a', '#ff4a4a', '#ff4a4a', '#ff4a4a', '#ff4a4a', '#3d8bff', '#ffd02e', '#ffd02e', '#d65bff', '#d65bff', '#3ddc5a', '#2fd3e6', '#2fd3e6', '#ffd02e'];
const MEZ = L(['Batería', 'Bajo', 'Guitarra', 'Teclas', 'Voz', 'Coros'], ['Drums', 'Bass', 'Guitar', 'Keys', 'Vocal', 'Choir']), COLM = ['#ff4a4a', '#3d8bff', '#ffd02e', '#d65bff', '#3ddc5a', '#2fd3e6'];
const activo = (t) => (t < 4 ? p(t, 0, 4, E.lin) * .35 : t >= 28 && t < 34 ? .4 : 1);
// Faders: a cada compás van a otro sitio, con el golpe del bombo.
function fader(c, t) {
  const b = Math.floor(t), v = (n) => .28 + .6 * az(c * 7.3 + n * 3.1), k = p(t, b, b + .45, E.fuerte);
  return t < 4 ? .12 + .1 * az(c) : mix(b <= 4 ? .16 : v(b - 1), v(b), k);
}
function nivel(c, t) { // medidor: sube en su pulso y cae
  const paso = [1, 1, .25, .5, .5, .25, .25, .25, .5, .5, .25, .5, .5, .5, .5, .25][c], des = [0, .5, 0, .25, 0, 0, .125, .25, 0, .25, .125, 0, 0, .25, 0, .125][c];
  const n = Math.floor((t - des) / paso), d = t - des - n * paso;
  return cl((.5 + .5 * az(c * 5.1 + n * 1.7)) * Math.exp(-d * 2.6) * activo(t) + .03 * activo(t));
}

const R = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
R.setSize(W, H, false); R.setPixelRatio(1); R.outputEncoding = THREE.LinearEncoding; R.autoClear = true;
const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(80, W / H, .02, 200), col = (h) => new THREE.Color(h);
S.background = col('#08090c'); S.fog = new THREE.FogExp2(0x08090c, .022);
// Reflejos: un «estudio» de paneles de luz.
{ const e = new THREE.Scene(); e.background = col('#0b0c10'); const pan = (x, y, z, w, h, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  pan(0, 9, -3, 12, 3, '#ffffff', 5); pan(-9, 4, 3, 4, 6, '#ff7a33', 3); pan(9, 4, 3, 4, 6, '#4f8dff', 3); pan(0, 3, 10, 10, 2, '#ffffff', 1.5);
  const g = new THREE.PMREMGenerator(R); S.environment = g.fromScene(e, .03).texture; }
const std = (c, r, m, o = {}) => new THREE.MeshStandardMaterial({ color: col(c), roughness: r, metalness: m, ...o });
const luz = (c, o = {}) => new THREE.MeshBasicMaterial({ color: col(c), ...o });
const pon = (g, m, x, y, z, pa = S) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); pa.add(o); return o; };
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f?.(x, w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return { c, x, t }; };
const caja = (w, h, d, r = .06) => { const s = new THREE.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, 1.5 * Math.PI); s.absarc(a, -b, r, 1.5 * Math.PI, 2 * Math.PI); const g = new THREE.ExtrudeGeometry(s, { depth: h - r, bevelEnabled: true, bevelSize: r * .5, bevelThickness: r * .5, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0); return g; };
const brillo = lienzo(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }).t;
const halo = (c, s, x, y, z, pa = S, o = .7) => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, color: col(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, fog: false })); h.scale.set(s, s, 1); h.position.set(x, y, z); pa.add(h); return h; };

S.add(new THREE.HemisphereLight(0x8fa4c8, 0x1a1210, .35));
const foco = (c, i, x, y, z) => { const l = new THREE.PointLight(col(c), i, 40, 1.6); l.position.set(x, y, z); S.add(l); return l; };
const luces = [foco('#ff8a4a', 1.2, -9, 6, 4), foco('#5b8cff', 1.6, 9, 6, 3), foco('#ffffff', .9, 0, 9, -4)];
// Suelo con rejilla
const suelo = lienzo(512, 512, (x) => { x.fillStyle = '#0b0c10'; x.fillRect(0, 0, 512, 512); x.strokeStyle = '#23262e'; x.lineWidth = 3; x.strokeRect(0, 0, 512, 512); }).t; suelo.wrapS = suelo.wrapT = THREE.RepeatWrapping; suelo.repeat.set(40, 40);
{ const m = pon(new THREE.PlaneGeometry(120, 120), std('#ffffff', .8, .15, { map: suelo }), 0, -1.6, 0); m.rotation.x = -Math.PI / 2; }

// ---- Mesa: tiras de 1 de ancho, de z = -4 (fondo) a z = 5 (músico)
const X = (c) => c - 7.5, Z0 = 4.3, Z1 = .4; // recorrido del fader
pon(caja(18, 1, 10.6, .3), std('#17191e', .42, .75), 0, -.52, .2);
pon(caja(18.6, .7, .5, .12), std('#0d0e11', .3, .9), 0, -.3, 5.6);
for (const s of [-1, 1]) pon(caja(.5, 1.5, 11, .16), std('#c8622a', .5, .15), s * 9.2, -.35, .2);
const capG = caja(.5, .3, .86, .07), tapas = [], rellenos = [], anillos = [], botones = [];
const ranura = luz('#020203');
const LEDS = 26, ledG = new THREE.BoxGeometry(.13, .035, .1), leds = new THREE.InstancedMesh(ledG, luz('#ffffff'), 16 * LEDS); S.add(leds);
const ledP = new THREE.InstancedMesh(new THREE.BoxGeometry(.66, .1, .05), luz('#ffffff'), 16 * LEDS); // puente de medidores
const puente = new THREE.Group(); puente.position.set(0, .25, -4.7); puente.rotation.x = -.35; S.add(puente);
pon(new THREE.BoxGeometry(17.6, 5, .5), std('#101216', .35, .8), 0, 2.2, -.3, puente); puente.add(ledP);
const M4 = new THREE.Matrix4(), VERDE = col('#2be07a'), AMAR = col('#ffc53d'), ROJO = col('#ff4438'), tmp = new THREE.Color();
for (let c = 0; c < 16; c++) {
  const x = X(c), co = COL[c];
  pon(new THREE.BoxGeometry(.012, .01, 9), luz('#2b2e36'), x + .5, .0, 0);
  pon(new THREE.BoxGeometry(.1, .012, 4.5), ranura, x + .1, .002, 2.35);
  rellenos.push(pon(new THREE.BoxGeometry(.075, .02, 1), luz(co), x + .1, .008, 3));
  for (let k = 0; k <= 8; k++) pon(new THREE.BoxGeometry(k === 3 ? .34 : .2, .008, .018), luz(k === 3 ? '#d7dae0' : '#565b66'), x + .1, .001, mix(Z0, Z1, k / 8));
  const g = new THREE.Group(); g.position.set(x + .1, .22, 3); S.add(g);
  pon(capG, std('#8b8f98', .5, .05, { envMapIntensity: .45 }), 0, 0, 0, g); pon(new THREE.BoxGeometry(.52, .02, .055), luz('#17181b'), 0, .165, 0, g); pon(new THREE.BoxGeometry(.42, .02, .03), luz(co), 0, .166, .16, g); pon(new THREE.BoxGeometry(.42, .02, .03), luz(co), 0, .166, -.16, g);
  tapas.push(g);
  const et = lienzo(256, 128, (q) => { q.fillStyle = co; q.fillRect(0, 0, 256, 128); q.fillStyle = 'rgba(8,9,12,.72)'; q.fillRect(0, 14, 256, 114); q.fillStyle = '#fff'; q.font = '700 46px -apple-system, system-ui'; q.textAlign = 'center'; q.fillText(NOM[c], 128, 88, 236); }).t;
  const e = pon(new THREE.PlaneGeometry(.86, .43), new THREE.MeshBasicMaterial({ map: et }), x, .02, -.12); e.rotation.x = -Math.PI / 2;
  for (let k = 0; k < 3; k++) { // mandos
    const z = -1.15 - k * .95, m = new THREE.Group(); m.position.set(x, .13, z); S.add(m);
    pon(new THREE.CylinderGeometry(.2, .24, .3, 28), std('#22252b', .35, .7), 0, 0, 0, m); pon(new THREE.BoxGeometry(.035, .02, .17), luz('#ffffff'), 0, .155, -.1, m);
    const a = pon(new THREE.RingGeometry(.29, .335, 40, 1, 0, Math.PI * 1.5), luz(k === 0 ? '#ff7a33' : k === 1 ? '#5b8cff' : co), x, .01, z); a.rotation.set(-Math.PI / 2, 0, -Math.PI / 4); anillos.push({ m, k, c });
  }
  for (let k = 0; k < 2; k++) botones.push({ c, k, m: pon(caja(.3, .12, .22, .05), luz('#30343c'), x - .18 + k * .36, .05, -3.95) });
}
const chispas = COL.map((c, i) => halo(c, 1.5, X(i) + .1, .35, 3, S, .0));

// ---- Caja de escenario con sus 16 entradas y los cables
const cajaE = new THREE.Group(); cajaE.position.set(0, 0, -15); S.add(cajaE);
pon(caja(13, 4.6, 5, .3), std('#1a1c21', .4, .8), 0, .7, -2.5, cajaE);
for (const s of [-1, 1]) { const a = pon(new THREE.TorusGeometry(1, .16, 14, 30, Math.PI), std('#33363d', .3, .9), s * 6.3, 3.1, -.6, cajaE); a.rotation.y = Math.PI / 2; }
const xlr = new THREE.TorusGeometry(.5, .075, 14, 40), fondoX = new THREE.CylinderGeometry(.47, .47, .1, 36), plata = std('#c5c9d1', .22, 1), negro = std('#050507', .6, .2), oro = std('#e7c26a', .25, 1), pinG = new THREE.CylinderGeometry(.05, .05, .16, 12), focosE = [];
for (let i = 0; i < 16; i++) {
  const x = (i % 8 - 3.5) * 1.42, y = i < 8 ? 1.9 : -.1, co = COL[i];
  pon(xlr, plata, x, y, .06, cajaE); const f = pon(fondoX, negro, x, y, 0, cajaE); f.rotation.x = Math.PI / 2;
  for (let k = 0; k < 3; k++) { const an = Math.PI / 2 + k * 2.094, o = pon(pinG, oro, x + Math.cos(an) * .22, y + Math.sin(an) * .22, .08, cajaE); o.rotation.x = Math.PI / 2; }
  focosE.push({ l: pon(new THREE.SphereGeometry(.055, 12, 10), luz(co), x + .55, y + .62, .1, cajaE), h: halo(co, .9, x + .55, y + .62, .2, cajaE, 0) });
  if (i % 3 !== 1) { // conector y cable del color del canal
    const c1 = pon(new THREE.CylinderGeometry(.36, .3, 1.1, 24), std('#2a2d34', .3, .9), x, y, .62, cajaE); c1.rotation.x = Math.PI / 2;
    const c2 = pon(new THREE.CylinderGeometry(.31, .31, .14, 24), luz(co), x, y, .95, cajaE); c2.rotation.x = Math.PI / 2;
    const v = [[x, y, 1.1], [x + .1, y - .1, 2], [x * 1.25, y - .9 - az(i), 3.2], [x * 1.6 + (az(i * 3) - .5) * 2, -1.4, 4.4 + az(i) * 2], [x * 2.3, -1.45, 7 + az(i * 9) * 3], [x * 3.2, -1.45, 15]].map((q) => new THREE.Vector3(...q));
    pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v), 90, .1, 10), std(co, .5, .1), 0, 0, 0, cajaE);
  }
}
{ const r = lienzo(1024, 96, (x) => { x.clearRect(0, 0, 1024, 96); x.fillStyle = '#cfd3da'; x.font = '700 48px -apple-system, system-ui'; x.fillText('16 IN  ·  6 AUX  ·  MAIN', 20, 64); }).t; pon(new THREE.PlaneGeometry(6, .56), new THREE.MeshBasicMaterial({ map: r, transparent: true }), -2.6, -1.05, .06, cajaE); }

// ---- Haces de luz y polvo
const haces = []; { const g = new THREE.ConeGeometry(2.6, 22, 40, 1, true); g.translate(0, -11, 0);
  const te = lienzo(4, 256, (x) => { const q = x.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 4, 256); }).t;
  for (let i = 0; i < 8; i++) { const m = pon(g, new THREE.MeshBasicMaterial({ map: te, color: col(['#ff7a33', '#5b8cff', '#ff4a8a', '#ffffff'][i % 4]), transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), (i - 3.5) * 5, 15, -22); haces.push(m); halo(['#ff7a33', '#5b8cff', '#ff4a8a', '#ffffff'][i % 4], 4, (i - 3.5) * 5, 15, -22, S, .9); } }
const polvo = (() => { const n = 700, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (az(i) - .5) * 30; a[i * 3 + 1] = az(i * 2.3) * 9 - 1; a[i * 3 + 2] = (az(i * 5.7) - .5) * 34; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: brillo, size: .09, color: 0xffd9bf, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); S.add(m); return m; })();

// ---- Móviles con la vista del músico dibujada en vivo
function redondo(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
const FA = '-apple-system, system-ui, sans-serif';
function dibujaLista(x, m, t, o = {}) {
  const w = 390, h = 800; x.setTransform(2, 0, 0, 2, 0, 0); x.fillStyle = '#111214'; x.fillRect(0, 0, w, h);
  x.textAlign = 'left'; x.fillStyle = '#34d27b'; x.beginPath(); x.arc(20, 40, 5, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '700 20px ' + FA; x.fillText(MEZ[m], 36, 40); x.fillStyle = '#8e939c'; x.font = '12px ' + FA; x.fillText(L('Mezcla ', 'Mix ') + (m + 1) + ' · XR18', 36, 57);
  const bot = (a, w2, s, on) => { x.fillStyle = on ? '#ff7a33' : '#26282d'; redondo(x, a, 22, w2, 36, 18); x.fill(); x.fillStyle = on ? '#1a0b02' : '#fff'; x.textAlign = 'center'; x.font = '600 14px ' + FA; x.fillText(s, a + w2 / 2, 45); x.textAlign = 'left'; };
  bot(222, 40, '↶', o.deshace); bot(270, 104, L('Mi mezcla', 'My mix'), o.guarda);
  const orden = [[12, 13, 0, 1, 2, 7, 8, 10, 15], [0, 1, 7, 12, 3, 4, 8, 10, 2], [7, 0, 12, 1, 8, 10, 13, 5, 2], [8, 9, 12, 0, 1, 7, 10, 13, 2], [10, 11, 12, 7, 0, 1, 8, 13, 2]][[1, 2, 3, 4, 0, 0][m]];
  orden.slice(0, 9).forEach((c, i) => {
    const y = 78 + i * 72, v = o.valores?.[i] ?? .35 + .5 * az(c * 3 + m * 7), sel = o.dedo === i;
    x.fillStyle = sel ? '#26211e' : '#1a1b1f'; redondo(x, 10, y, w - 20, 64, 14); x.fill(); x.strokeStyle = sel ? '#ff7a33' : '#2a2c31'; x.lineWidth = sel ? 2 : 1; x.stroke();
    x.globalAlpha = .35; x.fillStyle = COL[c]; redondo(x, 17, y + 8, 88, 48, 10); x.fill(); x.globalAlpha = 1; x.fillRect(22, y + 7, 78, 3); x.fillStyle = '#fff'; x.font = '700 13px ' + FA; x.textAlign = 'center'; x.fillText(NOM[c], 61, y + 37, 82); x.textAlign = 'left';
    x.fillStyle = '#050506'; redondo(x, 122, y + 25, 172, 7, 3); x.fill(); x.fillStyle = COL[c]; redondo(x, 122, y + 25, Math.max(8, 172 * v), 7, 3); x.fill();
    for (let k = 0; k < 34; k++) { const on = k / 34 < nivel(c, t); x.fillStyle = on ? (k > 29 ? '#ff4438' : k > 24 ? '#ffc53d' : '#2be07a') : '#24262b'; x.fillRect(122 + k * 5.1, y + 46, 3.6, 5); }
    x.fillStyle = '#f3f4f6'; redondo(x, 122 + 172 * v - 12, y + 14, 24, 29, 7); x.fill(); x.fillStyle = '#17181b'; x.fillRect(122 + 172 * v - 1, y + 19, 2, 19);
    x.fillStyle = '#8e939c'; x.font = '12px ' + FA; x.textAlign = 'center'; x.fillText(v > .02 ? (v * 40 - 30).toFixed(1) : '-∞', 338, y + 33); x.textAlign = 'left';
    if (sel) { x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(122 + 172 * v, y + 30, 26, 0, 7); x.fill(); }
  });
  if (o.aviso > 0) { const y = 800 - 190 * o.aviso; x.fillStyle = '#1a1b1e'; redondo(x, 12, y, w - 24, 172, 20); x.fill(); x.strokeStyle = '#ff7a33'; x.lineWidth = 2.5; x.stroke(); x.fillStyle = '#fff'; x.font = '700 19px ' + FA; x.fillText(L('Otro móvil quiere entrar', 'Another phone wants'), 32, y + 38); x.fillText(L('en tu mezcla', 'to join your mix'), 32, y + 63); x.fillStyle = o.no ? '#5a5e67' : '#2c2e33'; redondo(x, 30, y + 92, 158, 54, 14); x.fill(); x.fillStyle = '#ff7a33'; redondo(x, 200, y + 92, 160, 54, 14); x.fill(); x.font = '700 17px ' + FA; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('No', 109, y + 125); x.fillStyle = '#1a0b02'; x.fillText(L('Dejar entrar', 'Let them in'), 280, y + 125); x.textAlign = 'left'; }
  if (o.menu > 0) { x.globalAlpha = o.menu; x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, w, h); const y = 210 + 40 * (1 - o.menu); x.fillStyle = '#1b1c20'; redondo(x, 14, y, w - 28, 318, 22); x.fill(); x.fillStyle = '#fff'; x.font = '700 24px ' + FA; x.fillText(MEZ[m], 36, y + 44);
    L(['Domingo', 'Ensayo', 'Acústico'], ['Sunday', 'Rehearsal', 'Acoustic']).forEach((n, i) => { const a = cl(o.filas - i); if (!a) return; x.globalAlpha = o.menu * a; const yy = y + 68 + i * 78 + 16 * (1 - a); x.fillStyle = '#27292e'; redondo(x, 32, yy, w - 64, 66, 14); x.fill(); x.fillStyle = '#fff'; x.font = '700 18px ' + FA; x.fillText(n, 50, yy + 40); x.fillStyle = '#ff7a33'; redondo(x, 254, yy + 12, 90, 42, 12); x.fill(); x.fillStyle = '#1a0b02'; x.font = '700 15px ' + FA; x.textAlign = 'center'; x.fillText(L('Cargar', 'Load'), 299, yy + 38); x.textAlign = 'left'; }); x.globalAlpha = 1; }
}
function dibujaElegir(x, t, elige) {
  const w = 390; x.setTransform(2, 0, 0, 2, 0, 0); x.fillStyle = '#111214'; x.fillRect(0, 0, w, 800); x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = '700 22px ' + FA; x.fillText(L('Monitores', 'Monitors'), 24, 46); x.fillStyle = '#8e939c'; x.font = '14px ' + FA; x.fillText(L('Elige tu mezcla', 'Choose your mix'), 24, 68);
  MEZ.forEach((n, i) => { const k = p(t, i * .12, i * .12 + .4, E.fuerte), y = 88 + i * 112, s = i === 4 && elige > 0; x.globalAlpha = k; x.save(); x.translate((1 - k) * 90, 0); x.fillStyle = '#1b1c20'; redondo(x, 16, y, w - 32, 100, 20); x.fill(); x.globalAlpha = k * (s ? .75 : .2); x.fillStyle = COLM[i]; x.fill(); x.globalAlpha = k; x.fillStyle = COLM[i]; x.fillRect(16, y + 20, 5, 60); x.fillStyle = '#c3c6cc'; x.font = '15px ' + FA; x.fillText(L('Mezcla ', 'Mix ') + (i + 1), 42, y + 38); x.fillStyle = '#fff'; x.font = '700 25px ' + FA; x.fillText(n, 42, y + 70); x.restore(); x.globalAlpha = 1; });
  if (elige > 0) { x.fillStyle = `rgba(255,255,255,${.4 * (1 - cl(elige - 1))})`; x.beginPath(); x.arc(210, 88 + 4 * 112 + 50, 20 + elige * 24, 0, 7); x.fill(); }
}
const cuerpoM = caja(2.15, .2, 4.35, .3); cuerpoM.rotateX(Math.PI / 2); // de pie, mirando a +z
const pantG = new THREE.PlaneGeometry(1.98, 1.98 * 800 / 390), bordeP = lienzo(390, 800, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, 390, 800); x.fillStyle = '#fff'; redondo(x, 0, 0, 390, 800, 42); x.fill(); }).t;
const moviles = MEZ.map((_, i) => { const g = new THREE.Group(); S.add(g); pon(cuerpoM, std('#23262c', .25, .9), 0, 0, 0, g); const l = lienzo(780, 1600); pon(pantG, new THREE.MeshBasicMaterial({ map: l.t, alphaMap: bordeP, transparent: true, fog: false }), 0, 0, .145, g); const h = halo(COLM[i], 6.5, 0, 0, -.5, g, .35); return { g, l, h, i }; });
// Hilos de luz de la mesa a cada móvil
const hilos = MEZ.map((_, i) => { const m = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(60 * 3), 3)), new THREE.LineBasicMaterial({ color: col(COLM[i]), transparent: true, opacity: .5, blending: THREE.AdditiveBlending, fog: false })); m.frustumCulled = false; S.add(m); return { m, pu: [0, 1, 2].map(() => halo(COLM[i], .55, 0, 0, 0, S, 1)) }; });
// Portátil del técnico
const TX = new THREE.TextureLoader(), pc = new THREE.Group(); S.add(pc);
const tecT = TX.load(L('../img/tecnico-pc.jpg', '../img/en/tecnico-pc.jpg')); tecT.anisotropy = 8;
{ const m = pon(caja(9.2, .22, 6.3, .2), std('#22242a', .3, .9), 0, 3.2, 0, pc); m.rotation.x = Math.PI / 2; pon(new THREE.PlaneGeometry(8.8, 8.8 * 950 / 1400), new THREE.MeshBasicMaterial({ map: tecT, fog: false }), 0, 3.2, .16, pc); pon(caja(9.4, .22, 5.6, .2), std('#24262c', .6, .5), 0, 0, 2.9, pc);
  const te = lienzo(1024, 512, (x) => { x.clearRect(0, 0, 1024, 512); for (let f = 0; f < 5; f++) for (let k = 0; k < 14; k++) { x.fillStyle = '#0c0d10'; redondo(x, 14 + k * 72, 12 + f * 62, 64, 54, 9); x.fill(); } x.strokeStyle = '#3a3e47'; x.lineWidth = 3; redondo(x, 342, 344, 340, 156, 14); x.stroke(); }).t; const q = pon(new THREE.PlaneGeometry(8.4, 4.6), new THREE.MeshBasicMaterial({ map: te, transparent: true }), 0, .13, 3, pc); q.rotation.x = -Math.PI / 2; }

// ---- Cámara de acción: tomas cortadas al pulso. pos/mira según k (0→1)
const V = (x, y, z) => [x, y, z], ent = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const curva = (l) => { const c = new THREE.CatmullRomCurve3(l.map((q) => new THREE.Vector3(...q)), false, 'centripetal'); return (k) => c.getPoint(cl(k)).toArray(); };
const vuelo1 = curva([[-7.6, 1.5, 7], [-5.8, 1.05, 4.9], [-2.8, .95, 4.1], [.4, 1.1, 3.6], [3.2, 1.15, 3], [5.6, 1.9, 2.2]]), mira1 = curva([[-4, .1, 2.2], [-1.6, .2, 2], [1.4, .2, 1.8], [4.6, .3, .6], [7, .8, -2], [8, 1.6, -5]]);
const vuelo2 = curva([[4.6, 2.1, 7], [4.7, 1.25, 4.4], [4.8, 1, 1.4], [4.6, 1.2, -1.2], [3.4, 2, -3.2], [1, 4.4, -2.6]]), mira2 = curva([[5, .3, 1], [5, .3, -1], [4.6, .6, -4], [3, 1.6, -7], [1, 1, -12], [0, 1.4, -15]]);
const TOMAS = [
  { a: 0, b: 2, n: 'INPUTS', f: 58, s: .5, pos: (k) => ent(V(-7.6, 3.6, -10.4), V(-3.2, 2.9, -9.6), k), mi: (k) => ent(V(-3.6, 1.2, -15), V(-.6, .9, -15), k), r: (k) => mix(.14, .03, k) },
  { a: 2, b: 4, n: 'INPUTS', f: 74, s: .8, pos: (k) => ent(V(3, .2, -9.5), V(1.2, .9, -12.6), k * k), mi: () => V(.6, 1, -15), r: (k) => mix(-.16, 0, k) },
  { a: 4, b: 6, n: 'FADERS', f: 100, s: 1.5, pos: (k) => vuelo1(k), mi: (k) => mira1(k), r: (k) => -.28 * Math.sin(k * 5) },
  { a: 6, b: 8, n: 'CH 13', f: 104, s: 1.6, pos: (k) => vuelo2(k), mi: (k) => mira2(k), r: (k) => .24 * Math.sin(k * 4) },
  { a: 8, b: 12, n: 'FOH', f: 82, s: .9, pos: (k) => { const g = mix(-.9, .5, k); return V(Math.sin(g) * 13, mix(3.2, 6, k), 1 + Math.cos(g) * 11.5); }, mi: () => V(0, 1.4, -2), r: (k) => mix(.14, -.05, k) },
  { a: 12, b: 16, n: 'PHONE 5', f: 60, s: .5, pos: (k) => ent(V(-3.4, 4.9, 12.2), V(-1.5, 4.6, 10.6), k), mi: (k) => ent(V(-1.4, 4.2, 4), V(-1.35, 4.4, 4), k), r: (k) => mix(-.06, .02, k) },
  { a: 16, b: 20, n: 'PHONES', f: 84, s: 1, pos: (k) => { const g = mix(.75, -.55, k); return V(Math.sin(g) * 13.5, mix(4, 6.4, k), 2 + Math.cos(g) * 11); }, mi: () => V(0, 3.6, 0), r: (k) => mix(-.16, .08, k) },
  { a: 20, b: 24, n: 'PHONE 5', f: 58, s: .5, pos: (k) => ent(V(-.6, 4.6, 11.2), V(-1.6, 4.5, 10), k), mi: () => V(-1.4, 4.35, 4), r: (k) => mix(.07, -.02, k) },
  { a: 24, b: 28, n: 'PHONE 5', f: 60, s: .7, pos: (k) => ent(V(-3.6, 3.3, 9.8), V(-2.1, 4, 10.4), k), mi: () => V(-1.4, 4.2, 4), r: (k) => mix(-.1, 0, k) },
  { a: 28, b: 34, n: 'PHONE 5 · 240 FPS', f: 54, s: .15, pos: (k) => ent(V(-.4, 5, 10.6), V(-2.4, 4.3, 10.2), k), mi: () => V(-1.45, 4.3, 4), r: (k) => mix(.04, -.04, k) },
  { a: 34, b: 36, n: 'ENGINEER', f: 88, s: 1.4, pos: (k) => ent(V(-8.5, 1, 10.5), V(-1.4, 4.4, 10.4), E.out(k)), mi: () => V(0, 3.7, 3), r: (k) => mix(-.35, 0, E.out(k)) },
  { a: 36, b: 40, n: 'ENGINEER', f: 76, s: .9, pos: (k) => ent(V(-1.4, 4.4, 10.4), V(1.6, 4.8, 11.6), k), mi: () => V(0, 3.6, 3), r: (k) => mix(0, .05, k) },
  { a: 40, b: 41, n: 'FADERS', f: 106, s: 1.8, pos: (k) => vuelo1(1 - k), mi: (k) => ent(V(-2, .2, 0), V(-6, .2, 0), k), r: (k) => .3 - .4 * k },
  { a: 41, b: 42, n: 'INPUTS', f: 100, s: 1.8, pos: (k) => ent(V(-5, 2.8, -9.4), V(1.6, 2.2, -10.6), k), mi: (k) => ent(V(-3, .9, -15), V(2, .9, -15), k), r: (k) => -.3 + .4 * k },
  { a: 42, b: 44, n: 'CH 13', f: 104, s: 1.8, pos: (k) => vuelo2(k), mi: (k) => mira2(k), r: (k) => .3 * Math.sin(k * 5) },
  { a: 44, b: 52, n: 'STAGE', f: 80, s: .8, pos: (k) => { const e = E.out(k), g = mix(.35, -.25, e); return V(Math.sin(g) * mix(7, 19, e), mix(1.6, 8.6, e), 2 + Math.cos(g) * mix(7, 17, e)); }, mi: (k) => ent(V(0, 1.5, -2), V(0, 2.6, -3), E.out(k)), r: (k) => mix(-.2, 0, E.out(k)) },
];
const toma = (t) => TOMAS.find((s) => t < s.b) || TOMAS[TOMAS.length - 1];
const golpe = (t) => (t < 4 ? 0 : t >= 28 && t < 34 ? 0 : t > 48.6 ? 0 : Math.exp(-(t % .5) * 9));
const oro5 = (t) => { // valores del móvil 5 (voz) en cada momento
  const v = [.4, .5, .72, .66, .45, .6, .62, .5, .4];
  if (t >= 20 && t < 24) { v[0] = mix(.32, .82, p(t, 20.7, 22, E.io)); v[2] = mix(.74, .38, p(t, 22.4, 23.4, E.io)); } else if (t >= 24) { v[0] = .82; v[2] = .38; }
  if (t >= 31 && t < 34) v[2] = t < 31.9 ? mix(.38, .92, p(t, 31.1, 31.8, E.io)) : mix(.92, .38, p(t, 32.4, 32.8, E.rebote));
  return v;
};
function mundo(t) {
  const k0 = golpe(t);
  for (let c = 0; c < 16; c++) {
    const v = fader(c, t), z = mix(Z0, Z1, v); tapas[c].position.z = z; rellenos[c].scale.z = Math.max(.01, Z0 + .1 - z); rellenos[c].position.z = (Z0 + .1 + z) / 2;
    const n = nivel(c, t); chispas[c].position.z = z; chispas[c].material.opacity = .5 * n * activo(t);
    for (let k = 0; k < LEDS; k++) { const on = k / LEDS < n, base = k > 22 ? ROJO : k > 18 ? AMAR : VERDE; tmp.copy(base).multiplyScalar(on ? 1.15 : .07); const q = c * LEDS + k; M4.makeTranslation(X(c) - .3, .015, mix(Z0 + .1, Z1 - .1, k / (LEDS - 1))); leds.setMatrixAt(q, M4); leds.setColorAt(q, tmp); M4.makeTranslation(X(c), .2 + k * .165, 0); ledP.setMatrixAt(q, M4); ledP.setColorAt(q, tmp); }
    const on = t < 4 ? t >= c * .25 : true; focosE[c].l.material.color.set(on ? COL[c] : '#1c1e22'); focosE[c].h.material.opacity = on ? .35 + .6 * n : 0;
  }
  leds.instanceMatrix.needsUpdate = ledP.instanceMatrix.needsUpdate = true; leds.instanceColor.needsUpdate = ledP.instanceColor.needsUpdate = true;
  for (const { m, k, c } of anillos) m.rotation.y = -(.8 * Math.sin(t * (.6 + k * .3) + c * .7 + k) * activo(t));
  for (const { c, k, m } of botones) m.material.color.set(k === 0 && az(c + Math.floor(t * 2) * 7) > .8 && t > 4 ? '#ffc53d' : k === 1 && c === 5 ? '#ff4438' : '#30343c');
  haces.forEach((h, i) => { h.rotation.z = Math.sin(t * .9 + i * 1.3) * .5; h.rotation.x = -.35 + .3 * Math.sin(t * .7 + i); h.material.opacity = (t < 4 ? .04 + .02 * t : t >= 28 && t < 34 ? .07 : .12 + .3 * k0); });
  luces[0].intensity = (t < 4 ? .9 : .95) + k0 * .7; luces[1].intensity = (t < 4 ? 1.1 : 1) + k0 * .6;
  polvo.position.set(Math.sin(t * .2) * .8, (t * .12) % 1, t * .15);
  // Móviles
  const solo = t >= 12 && t < 16 || t >= 20 && t < 34, vis = t >= 12 && t < 34 || t >= 44;
  moviles.forEach(({ g, l, h, i }) => {
    const prota = i === 4; g.visible = vis && (!solo || prota || (t >= 24 && t < 28 && i === 1)); hilos[i].m.visible = g.visible && t < 24 && (!solo || t < 24) || (g.visible && t >= 44); hilos[i].pu.forEach((q) => (q.visible = hilos[i].m.visible)); if (!g.visible) return;
    if (solo && prota) { const e = p(t, t < 20 ? 12 : 20, t < 20 ? 12.7 : 20.4, E.rebote); g.position.set(1.0, t < 20 ? mix(-1, 4.4, e) : 4.4, 5.6); g.rotation.set(-.04, mix(-1.2, -.3, e) + .06 * Math.sin(t * 1.3), .02 * Math.sin(t)); g.scale.setScalar(1.12); }
    else if (solo) { const e = p(t, 24.2, 24.9, E.fuerte), f = p(t, 26.5, 27, E.in), g2 = Math.sin(t * 40) * .05 * (t > 26.3 && t < 26.7 ? 1 : 0); g.position.set(mix(9, 3.9, e) + f * 8 + g2, 3.7, 3.6); g.rotation.set(0, -.5, -.08); g.scale.setScalar(.8); }
    else { const a = t < 34 ? 16 : 44, e = p(t, a + i * .12, a + i * .12 + .7, E.rebote), an = (i - 2.5) * .42; g.position.set(Math.sin(an) * 9, mix(-3, 4.2 + .2 * Math.sin(t * 1.6 + i), e), 5 - Math.cos(an) * 5.2 + 1); g.rotation.set(-.06, -an * .5 + (1 - e) * 3, 0); g.scale.setScalar(t < 34 ? .95 : 1.05); }
    h.material.opacity = .28 + .2 * k0;
    const x = l.x;
    if (prota && t < 16) dibujaElegir(x, t - 12.9, 0); else if (prota && t < 18) dibujaElegir(x, 9, cl((t - 17) * 3, 0, 2));
    else if (prota) dibujaLista(x, 4, t, { valores: oro5(t), dedo: t >= 20.5 && t < 22.2 ? 0 : t >= 22.3 && t < 23.6 || t >= 31 && t < 31.9 ? 2 : -1, aviso: p(t, 24.9, 25.4, E.fuerte) * (1 - p(t, 26.4, 26.8, E.in)) * (t < 28 ? 1 : 0), no: t > 26.1, menu: t >= 28 && t < 31 ? p(t, 28.3, 28.8) * (1 - p(t, 30.6, 30.95)) : 0, filas: (t - 28.7) * 2, guarda: t >= 28 && t < 28.5, deshace: t > 32.2 && t < 33 });
    else dibujaLista(x, i, t, {});
    l.t.needsUpdate = true;
    // hilo
    const o = new THREE.Vector3(X(i * 3), .1, -.2), d = g.position.clone().add(new THREE.Vector3(0, -2, 0)), arr = hilos[i].m.geometry.attributes.position, pt = (k) => new THREE.Vector3(mix(o.x, d.x, k), mix(o.y, d.y, k) + Math.sin(k * Math.PI) * 1.4, mix(o.z, d.z, k));
    for (let q = 0; q < 60; q++) { const v = pt(q / 59); arr.setXYZ(q, v.x, v.y, v.z); } arr.needsUpdate = true; hilos[i].pu.forEach((s, q) => { const k = (t * .9 + q / 3 + i * .13) % 1; s.position.copy(pt(k)); });
  });
  pc.visible = t >= 34 && t < 40; if (pc.visible) { pc.position.set(1.6, .8, 2.6); pc.rotation.set(-.06, -.18 + .05 * Math.sin(t), 0); }
}
function camara(t) {
  const s = toma(t), k = cl((t - s.a) / (s.b - s.a)), P = s.pos(k), M = s.mi(k), A = s.s * (.035 + .09 * golpe(t)), n = (f, d) => Math.sin(t * f + d) * .6 + Math.sin(t * f * 2.3 + d * 2) * .4;
  C.position.set(P[0] + n(11, 1) * A, P[1] + n(13, 2) * A, P[2] + n(9, 3) * A * .5); C.up.set(Math.sin(s.r(k) + n(7, 4) * A * .3), Math.cos(s.r(k)), 0);
  C.lookAt(M[0] + n(8, 5) * A * .7, M[1] + n(10, 6) * A * .7, M[2]);
  C.fov = s.f + 9 * Math.exp(-(t - s.a) * 7) + 2.5 * golpe(t); C.updateProjectionMatrix();
}

// ---- Obturador (varias subimágenes por fotograma) y lente de gran angular
const RT = (o = {}) => new THREE.WebGLRenderTarget(W * 1.25 | 0, H * 1.25 | 0, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
const rA = RT(), rB = RT({ type: THREE.HalfFloatType, depthBuffer: false }), plano = new THREE.PlaneGeometry(2, 2), camO = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const paso = (fs, u, o = {}) => { const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: fs, depthTest: false, depthWrite: false, ...o }), e = new THREE.Scene(); e.add(new THREE.Mesh(plano, m)); return { m, e }; };
const suma = paso('varying vec2 v; uniform sampler2D a; uniform float w; void main(){ vec3 c = texture2D(a, v).rgb; gl_FragColor = vec4(c * w, 1.); }', { a: { value: rA.texture }, w: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true });
const lente = paso(`varying vec2 v; uniform sampler2D a; uniform float k, ab, t, gris;
  vec2 d(vec2 u, float q){ vec2 c = (u - .5) * vec2(1.7778, 1.); float r2 = dot(c, c) / 1.04; return .5 + (u - .5) * (1. - q + q * r2); }
  float h(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233)) + t) * 43758.5453); }
  void main(){ float r = length(v - .5); vec3 c = vec3(texture2D(a, d(v, k - ab * r)).r, texture2D(a, d(v, k)).g, texture2D(a, d(v, k + ab * r)).b);
    vec3 b = vec3(0.); for (int i = 0; i < 16; i++) { float an = float(i) * 2.399, q = sqrt(float(i) + .5) * .0085; vec3 s = texture2D(a, d(v + vec2(cos(an) * .5625, sin(an)) * q, k)).rgb; b += max(s - .62, 0.); }
    c += b * .11; c = mix(c, vec3(dot(c, vec3(.3, .59, .11))), gris); c = c * (1. + .18 * c) ; c = pow(c, vec3(.92)); c *= 1. - .85 * r * r; c += (h(v) - .5) * .022; gl_FragColor = vec4(c, 1.); }`, { a: { value: rB.texture }, k: { value: .2 }, ab: { value: .012 }, t: { value: 0 }, gris: { value: 0 } });
const SUB = Number(Q.get('sub')) || (Q.has('grabar') || Q.has('t') ? 14 : 1);
function render(t) {
  R.setRenderTarget(rB); R.setClearColor(0, 1); R.clear(); const s = toma(t);
  for (let i = 0; i < SUB; i++) {
    const q = Math.min(t + (i / SUB) * (.6 / FPS), s.b - .001); if (i === 0 || SUB > 1) { if (i === 0) mundo(t); camara(q); for (let c = 0; c < 16; c++) tapas[c].position.z = mix(Z0, Z1, fader(c, q)); }
    R.autoClear = true; R.setRenderTarget(rA); R.setClearColor(0x08090c, 1); R.render(S, C);
    R.autoClear = false; suma.m.uniforms.w.value = 1 / SUB; R.setRenderTarget(rB); R.render(suma.e, camO);
  }
  lente.m.uniforms.k.value = s.f > 80 ? .3 : .15; lente.m.uniforms.ab.value = .012 + .05 * golpe(t) * (s.s > 1 ? 1 : .4); lente.m.uniforms.t.value = (t * 10) % 7; lente.m.uniforms.gris.value = t < 4 ? .35 : 0;
  R.setRenderTarget(null); R.autoClear = true; R.render(lente.e, camO);
}

// ---- Textos: entran por líneas, cortados al pulso
const TXT = [], texto = (a, b, x, y, tam, lineas, sub, o = {}) => { const e = document.createElement('div'); e.className = 't'; Object.assign(e.style, { fontSize: tam + 'px', ...(o.centro ? { left: 0, right: 0, textAlign: 'center' } : { left: x + 'px' }), top: y + 'px' }); e.innerHTML = lineas.map((l) => `<span class="l"><span>${l}</span></span>`).join('') + (sub ? `<small>${sub}</small>` : '') + (o.extra || ''); $('textos').append(e); TXT.push({ e, a, b, l: [...e.querySelectorAll('.l > span')], s: e.querySelector('small'), o }); return e; };
texto(.5, 1.5, 130, 470, 150, [L('«Súbeme la voz.»', '“More vocals.”')]);
texto(1.5, 2.5, 130, 470, 150, [L('«Bájame la batería.»', '“Less drums.”')]);
texto(2.5, 3.9, 130, 470, 150, [L('«No me oigo.»', '“I can’t hear myself.”')]);
texto(4, 7.9, 130, 610, 172, L(['Que cada uno', '<em>mezcle lo suyo.</em>'], ['Let everyone', '<em>mix their own.</em>']));
texto(8, 11.9, 0, 350, 210, [L('Monitores XR18', 'XR18 Monitors')], L('La mezcla de in-ears de cada músico, en su móvil', 'Every musician’s in-ear mix, on their own phone'), { centro: true });
const url = texto(12, 15.9, 130, 330, 132, L(['Abre el', 'navegador.'], ['Open your', 'browser.']), '', { extra: '<div class="url"><span></span><i></i></div>' });
texto(16, 19.9, 130, 136, 150, [L('Elige <em>tu mezcla.</em>', 'Pick <em>your mix.</em>')]);
texto(20, 23.9, 130, 340, 138, L(['Más de ti', 'en tus oídos.'], ['More of you', 'in your ears.']), L('La mezcla de la sala no cambia', 'The room mix stays the same'));
texto(24, 27.9, 130, 340, 138, L(['Tu mezcla', 'es <em>tuya.</em>'], ['Your mix', 'is <em>yours.</em>']), L('Otro móvil tiene que pedir permiso', 'Any other phone has to ask first'));
texto(28, 30.9, 130, 380, 170, [L('Guárdala.', 'Save it.')], L('Y cárgala el próximo domingo', 'And load it again next Sunday'));
texto(31, 33.9, 130, 380, 138, L(['¿Te pasaste?', '<em>Deshaz.</em>'], ['Too much?', '<em>Undo.</em>']));
texto(34, 35.95, 130, 130, 124, [L('El técnico, <em>la mesa entera.</em>', 'The engineer gets <em>it all.</em>')]);
texto(40, 40.95, 0, 430, 210, [L('Sin instalar nada.', 'Nothing to install.')], '', { centro: true });
texto(41, 41.95, 0, 430, 210, [L('Sin cuentas.', 'No accounts.')], '', { centro: true });
texto(42, 43.9, 0, 430, 210, [L('Sin internet.', 'No internet.')], '', { centro: true });
texto(44, 47.9, 0, 120, 120, [L('Para tu <em>Behringer XR18</em>', 'For your <em>Behringer XR18</em>')], '', { centro: true });
texto(48, 52.1, 0, 330, 190, [L('Monitores XR18', 'XR18 Monitors')], L('Que cada uno se escuche bien', 'Everyone hears themselves'), { centro: true, extra: '<div class="url" style="font-size:44px; padding:20px 34px; margin-top:60px">j-stbs.github.io/xr18-monitores-manual</div>' });
const FICHAS = [['acoples', L('Detector de acoples', 'Feedback detector')], ['escenas', L('Escenas', 'Scenes')], ['grabar', L('Grabación por USB', 'USB recording')], ['mensajes', L('Mensajes a los músicos', 'Messages to musicians')]].map(([f, n], i) => { const e = document.createElement('div'); e.className = 'ficha'; const im = new Image(); im.src = L('../img/', '../img/en/') + f + '.jpg'; e.innerHTML = `<div style="background-image:url(${im.src}); background-size:${[150, 185, 165, 190][i]}%; background-position:50% ${[12, 45, 30, 45][i]}%"></div><b>${n}</b>`; $('fichas').append(e); return { e, im, i }; });
const barras = Array.from({ length: 12 }, () => { const e = document.createElement('span'); e.style.cssText = 'width:9px;background:rgba(255,255,255,.8)'; $('niv').append(e); return e; });

function verFotograma(t) {
  t = cl(t, 0, DURACION - .001); render(t);
  const g = golpe(t);
  for (const { e, a, b, l, s, o } of TXT) {
    const on = t >= a && t < b; e.style.display = on ? '' : 'none'; if (!on) continue;
    const corta = b - a < 1.5, sal = p(t, b - (corta ? .08 : .22), b, E.in);
    l.forEach((x, i) => { const k = p(t, a + i * .12, a + i * .12 + (corta ? .22 : .42), E.fuerte); x.style.transform = `translateY(${(1 - k) * 112 - sal * 112}%) skewY(${(1 - k) * 5}deg)`; });
    if (s) { const k = p(t, a + .5, a + .95); s.style.opacity = k * (1 - sal); s.style.transform = `translateY(${(1 - k) * 24}px)`; }
    const u = e.querySelector('.url'); if (u) { const k = p(t, a + (o.centro ? .8 : .4), a + (o.centro ? 1.3 : .8)); u.style.opacity = k * (1 - sal); u.style.transform = `translateY(${(1 - k) * 30}px)`; }
    e.style.scale = 1 + .02 * g + (o.centro ? .012 * (t - a) : 0);
  }
  if (t >= 12 && t < 16) { const n = Math.floor(cl((t - 12.9) / 1.1) * 12); url.querySelector('.url span').textContent = 'mezcla.local'.slice(0, n); url.querySelector('.url i').style.opacity = Math.floor(t * 4) % 2 ? .2 : 1; }
  FICHAS.forEach(({ e, i }) => { const a = 36 + i, on = t >= a && t < 40; e.style.display = on ? '' : 'none'; if (!on) return; const k = p(t, a, a + .4, E.rebote), q = Math.min(3, t - 36) - i, sal = p(t, 39.75, 40, E.in); e.style.left = [230, 990][i % 2] + 'px'; e.style.top = [96, 560][i >> 1] + 'px'; e.style.zIndex = i; e.style.opacity = cl(k * 3) * (1 - sal); e.style.transform = `translate(${(1 - k) * 500}px, ${(1 - k) * 180 - sal * 200}px) rotate(${mix(14, [-3, 2, -2, 3][i], k)}deg) scale(${1 + .03 * Math.max(0, 1 - q * 4)})`; });
  $('sombra').style.background = t >= 8 && t < 12 || t >= 40 && t < 44 || t >= 48 ? `radial-gradient(60% 60% at 50% 50%, rgba(5,5,6,${t >= 48 ? .72 : .5}), rgba(5,5,6,.12))` : t >= 36 && t < 40 ? 'rgba(5,5,6,.45)' : 'linear-gradient(90deg, rgba(5,5,6,.62), rgba(5,5,6,.18) 48%, transparent 70%)';
  const f = Math.floor(t * FPS), dd = (n) => String(n).padStart(2, '0'); $('tc').textContent = `00:00:${dd(Math.floor(t))}:${dd(f % FPS)}`; $('rec').firstElementChild.style.opacity = Math.floor(t * 2) % 2 ? .15 : 1; $('cam').textContent = 'XR CAM · ' + toma(t).n; barras.forEach((b, i) => (b.style.height = 4 + 40 * nivel(i, t) + 'px')); $('hud').style.opacity = t > 48 ? 1 - p(t, 48, 48.6) : p(t, 0, .5) * .9;
  const cortes = [4, 34, 48]; $('flash').style.opacity = Math.max(0, ...cortes.map((c) => (t >= c ? .75 * Math.exp(-(t - c) * 11) : 0)), ...TOMAS.map((s) => (t >= s.a && s.a > 4 ? .16 * Math.exp(-(t - s.a) * 16) : 0)));
  $('negro').style.opacity = Math.max(1 - p(t, 0, .6), t > 3.86 && t < 4 ? 1 : 0, p(t, 51.3, 52, E.lin));
}
const listo = Promise.all([...FICHAS.map((f) => f.im.decode().catch(() => {})), new Promise((r) => { const f = () => (tecT.image?.complete ? r() : setTimeout(f, 50)); f(); setTimeout(r, 4000); })]);
const encaja = () => { const k = Math.min(innerWidth / W, innerHeight / H); $('escenario').style.transform = `translate(${(innerWidth - W * k) / 2}px, ${(innerHeight - H * k) / 2}px) scale(${k})`; };
addEventListener('resize', encaja); encaja();
listo.then(() => { if (Q.has('grabar')) return; if (Q.has('t')) return verFotograma(Number(Q.get('t'))); const t0 = performance.now(); const f = () => { verFotograma(((performance.now() - t0) / 1000) % DURACION); requestAnimationFrame(f); }; f(); });
