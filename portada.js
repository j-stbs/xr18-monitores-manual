// Demo con sonido de la portada (español e inglés, según <html lang>).
{
  const PISTAS = new URL('audio/', document.currentScript.src), BORDE = 0.25, VUELTA = 15.36; // ver herramientas/pistas-demo.mjs
  const $ = (id) => document.getElementById(id), en = document.documentElement.lang === 'en', L = (es, i) => (en ? i : es);
  const CAN = [['voz', L('Voz', 'Vocal'), '#3ddc5b'], ['guitarra', L('Guitarra', 'Guitar'), '#ffcf2e'], ['teclas', L('Teclas', 'Keys'), '#35d3ea'], ['bajo', L('Bajo', 'Bass'), '#3f86ff'], ['bateria', L('Batería', 'Drums'), '#ff4d4f'], ['claqueta', L('Claqueta', 'Click'), '#c9ccd3']];
  // Niveles en dB, en el orden de CAN. Cada uno oye lo suyo por delante; la claqueta nunca sale a la sala.
  const MEZ = {
    voz: { t: L('Voz', 'Vocal'), c: '#3ddc5b', s: L('Mezcla 5 de la XR18', 'XR18 mix 5'), v: [0, -16, -7, -18, -16, -24], g: 0, d: L('Su voz por delante, las teclas para afinar y la claqueta casi escondida.', 'Their voice up front, keys for pitch, and the click almost hidden.') },
    bateria: { t: L('Batería', 'Drums'), c: '#ff4d4f', s: L('Mezcla 1 de la XR18', 'XR18 mix 1'), v: [-14, -20, -18, -2, -9, -1], g: 0, d: L('Claqueta y bajo arriba. El resto, lo justo para seguir la canción.', 'Click and bass up. Everything else, just enough to follow the song.') },
    bajo: { t: L('Bajo', 'Bass'), c: '#3f86ff', s: L('Mezcla 2 de la XR18', 'XR18 mix 2'), v: [-14, -22, -14, 0, -3, -12], g: 0, d: L('Bajo y batería pegados. La voz, solo como referencia.', 'Bass and drums locked together. The vocal, just for reference.') },
    teclas: { t: L('Teclas', 'Keys'), c: '#35d3ea', s: L('Mezcla 4 de la XR18', 'XR18 mix 4'), v: [-6, -20, 0, -11, -15, -14], g: 0, d: L('Teclas delante y voz clara para acompañarla.', 'Keys in front and a clear vocal to play along with.') },
    sala: { t: L('La sala', 'The room'), c: '#f3f0e8', s: L('Principal de la XR18 (PA)', 'XR18 main (PA)'), v: [-2, -10, -9, -5, -4, -Infinity], g: 0, d: L('Lo que oye el público. Aquí los músicos no pueden mover nada: solo el técnico, con su PIN. La claqueta no sale.', 'What the audience hears. Musicians can’t move anything here: only the engineer can, with a PIN. No click in the room.') },
  };
  // La misma ley de fader que la consola.
  const aDb = (f) => f <= 0 ? -Infinity : f >= .5 ? f * 40 - 30 : f >= .25 ? f * 80 - 50 : f >= .0625 ? f * 160 - 70 : f * 480 - 90;
  const aPos = (d) => d === -Infinity ? 0 : d >= -10 ? (d + 30) / 40 : d >= -30 ? (d + 50) / 80 : d >= -60 ? (d + 70) / 160 : (d + 90) / 480;
  const lin = (d) => d === -Infinity ? 0 : Math.pow(10, d / 20), txt = (d) => d === -Infinity ? '−∞' : (d > 0 ? '+' : '') + d.toFixed(1).replace('-', '−').replace(/^−0\.0$/, '0.0');
  let yo = 'voz', ctx, gan, general, audio, ini = 0, sonando = false;

  const filas = [...CAN.map(([id, n, c]) => ({ id, n, c })), { id: null, n: L('General', 'Master'), c: '#fff' }].map((f, i) => {
    const d = document.createElement('div'); d.className = 'fila' + (f.id ? '' : ' gen'); d.style.setProperty('--c', f.c);
    d.innerHTML = `<span class="nom">${f.n}</span><div class="fad"><input type="range" min="0" max="1" step="0.0025" aria-label="${f.n}"><div class="med"><i></i></div></div><span class="db"></span>`;
    const o = { ...f, d, r: d.querySelector('input'), m: d.querySelector('.med i'), db: d.querySelector('.db') };
    o.r.oninput = () => { const v = aDb(+o.r.value), M = MEZ[yo]; if (f.id) M.v[i] = v; else M.g = v; pinta(); $('dice').textContent = L(`Has cambiado la mezcla de ${M.t}. Las otras cuatro siguen igual: míralas arriba.`, `You changed the ${M.t} mix. The other four stay the same: see them above.`); };
    $('filas').append(d);
    return o;
  });
  for (const [k, M] of Object.entries(MEZ)) {
    const b = document.createElement('button'); b.type = 'button';
    b.innerHTML = `<span class="mini" aria-hidden="true">${CAN.map((c) => `<i style="--c:${c[2]}"></i>`).join('')}</span><span>${M.t}</span>`;
    b.onclick = () => { yo = k; pinta(); $('dice').textContent = M.d; };
    M.b = b; $('pest').append(b);
  }
  function pinta() {
    const M = MEZ[yo], sala = yo === 'sala';
    for (const [k, X] of Object.entries(MEZ)) { X.b.setAttribute('aria-pressed', k === yo); [...X.b.querySelectorAll('.mini i')].forEach((e, i) => (e.style.height = 8 + 92 * aPos(X.v[i]) + '%')); }
    $('mnom').textContent = M.t; $('msub').textContent = M.s; $('movil').classList.toggle('sala', sala);
    filas.forEach((f, i) => {
      const d = f.id ? M.v[i] : M.g, p = aPos(d);
      f.r.value = p; f.r.disabled = sala; f.r.style.setProperty('--p', p * 100 + '%'); f.r.setAttribute('aria-valuetext', txt(d) + ' dB'); f.db.textContent = txt(d);
      if (!f.id) f.d.style.setProperty('--c', M.c);
      const g = f.id ? gan?.[f.id] : general; if (g) g.gain.setTargetAtTime(lin(d) * (f.id ? 1 : .9), ctx.currentTime, .03);
    });
  }
  // Niveles: envolvente de cada pista, calculada una vez.
  const PASO = .04;
  const envolvente = (b) => { const p = b.getChannelData(0), n = Math.floor(PASO * b.sampleRate), e = []; for (let i = Math.round(BORDE * b.sampleRate); i < p.length; i += n) { let m = 0; for (let j = i; j < Math.min(p.length, i + n); j++) m = Math.max(m, Math.abs(p[j])); e.push(m); } return e; };
  const nivel = new Array(filas.length).fill(0);
  function mide() {
    const M = MEZ[yo], t = sonando ? Math.max(0, ctx.currentTime - ini) % VUELTA : 0; let suma = 0, vivo = sonando;
    filas.forEach((f, i) => {
      let x = 0;
      if (sonando) { if (f.id) { x = audio.env[f.id][Math.floor(t / PASO)] || 0; suma += (x * lin(M.v[i])) ** 2; } else x = Math.sqrt(suma) * lin(M.g); }
      const q = x > 0 ? Math.max(0, Math.min(1, (20 * Math.log10(x) + 48) / 48)) : 0;
      nivel[i] = Math.max(q, nivel[i] - .035); if (nivel[i] > 0) vivo = true;
      f.m.style.setProperty('--m', nivel[i] * 100 + '%');
    });
    if (vivo) requestAnimationFrame(mide);
  }
  // Las pistas (0,7 MB) solo se descargan al pulsar «Oír». Llevan un poco de más a cada lado para que el bucle no corte.
  async function cargar() {
    const b = await Promise.all(CAN.map(async ([id]) => { const r = await fetch(new URL(id + '.m4a', PISTAS)); if (!r.ok) throw new Error(r.status); return ctx.decodeAudioData(await r.arrayBuffer()); }));
    audio = { env: {} }; gan = {};
    general = ctx.createGain(); const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 12; general.connect(lim).connect(ctx.destination);
    ini = ctx.currentTime + .27; const previo = .22; // la voz empieza un poco antes del primer pulso
    CAN.forEach(([id], i) => {
      audio.env[id] = envolvente(b[i]);
      const s = ctx.createBufferSource(); s.buffer = b[i]; s.loop = true; s.loopStart = BORDE; s.loopEnd = BORDE + VUELTA; gan[id] = ctx.createGain(); gan[id].gain.value = 0; s.connect(gan[id]).connect(general); s.start(ini - previo, BORDE - previo);
    });
  }
  let cargando = false;
  async function empezar() {
    if (cargando) return;
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone: que suene aunque esté en silencio
    const AC = window.AudioContext || window.webkitAudioContext;
    cargando = true;
    try {
      ctx ||= new AC();
      const listo = ctx.resume(); if (!audio) { texto(L('Cargando…', 'Loading…')); await cargar(); } await listo;
      sonando = true; pinta(); requestAnimationFrame(mide);
    } catch { ctx?.suspend(); $('dice').textContent = L('No se pudo cargar la música. Comprueba la conexión y vuelve a pulsar «Oír».', 'The music could not be loaded. Check your connection and press Listen again.'); }
    cargando = false; boton();
  }
  const texto = (t) => { $('oir').lastChild.textContent = t; };
  const boton = () => { $('oir').classList.toggle('on', sonando); texto(sonando ? L('Parar', 'Stop') : L('Oír', 'Listen')); };
  const parar = () => { sonando = false; ctx?.suspend(); boton(); };
  $('oir').onclick = () => (sonando ? parar() : empezar());
  document.addEventListener('visibilitychange', () => { if (document.hidden && sonando) parar(); });
  $('dice').textContent = L('Pulsa «Oír», cambia de músico y mueve los faders. Mejor con auriculares.', 'Press Listen, switch musicians and move the faders. Best with headphones.');
  pinta();
}
