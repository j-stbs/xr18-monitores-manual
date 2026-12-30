// Vistazo de las herramientas propias. Cada escena recibe p (0→1, según el desplazamiento) y t (segundos) y pinta su estado:
// así se puede avanzar, retroceder o parar en cualquier punto. Sin movimiento (preferencia del sistema o pantalla baja), se ven una debajo de otra.
{
  const raiz = document.querySelector('.vistazo'), en = document.documentElement.lang === 'en', L = (a, b) => (en ? b : a);
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, suave = (k) => k * k * (3 - 2 * k), f = (p, a, b) => suave(cl((p - a) / (b - a)));
  const az = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const R = '#ff4d4f', A = '#3f86ff', M = '#ffcf2e', V = '#3ddc5b', C = '#35d3ea', P = '#d65bff';
  const el = (pa, cls, html = '', st = {}) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; for (const [k, v] of Object.entries(st)) e.style.setProperty(k, typeof v === 'number' ? v + 'px' : v); pa.append(e); return e; };
  const pon = (e, x, y, s = 1, o = 1, r = 0) => { e.style.transform = `translate(${x}px, ${y}px) scale(${s}) rotate(${r}deg)`; e.style.opacity = o; };
  const redondo = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const lienzo = (li) => { const c = document.createElement('canvas'); c.width = 1280; c.height = 1000; li.append(c); const x = c.getContext('2d'); return x; };
  const FU = '-apple-system, "Segoe UI", system-ui, sans-serif';

  const DIB = {
    // El técnico quita canales y desaparecen del móvil
    ve(li) {
      const CA = [[L('Bombo', 'Kick'), R, 0], [L('Caja', 'Snare'), R, 1], ['Hi-Hat', R, 1], ['Tom 1', R, 1], [L('Bajo', 'Bass'), A, 0], [L('Guitarra', 'Guitar'), M, 0], [L('Teclas', 'Keys'), P, 0], [L('Voz', 'Vocal'), V, 0], [L('Coro 1', 'Choir 1'), C, 1], [L('Coro 2', 'Choir 2'), C, 1], [L('Pistas', 'Tracks'), C, 1], [L('Clic', 'Click'), '#c9ccd3', 0]];
      const pa = el(li, 'pa', '', { left: 0, top: 50, width: 386, height: 400 }); el(pa, '', L('Qué ve el músico', 'What the musician sees'), { position: 'absolute', left: 24, top: 22 });
      const te = CA.map(([n, c], i) => el(pa, 'te', n, { '--c': c, left: 20 + (i % 3) * 118, top: 66 + Math.floor(i / 3) * 80, width: 110, height: 70 }));
      const tel = el(li, 'tel', `<div class="cab">${L('Voz', 'Vocal')}<small>${L('Mezcla 5', 'Mix 5')}</small></div>`, { left: 402, top: 10 });
      const orden = [7, 11, 6, 4, 0, 5, 1, 2, 3, 8, 9, 10].sort((a, b) => a - b), fi = orden.map((i) => el(tel, 'cana', `<b>${CA[i][0]}</b><i style="--v:${30 + 55 * az(i)}%"></i>`, { '--c': CA[i][1] }));
      return (p) => {
        let q = 0; CA.forEach(([, , fuera], i) => { const k = fuera ? f(p, .24 + q * .06, .32 + q++ * .06) : 0; te[i].style.opacity = 1 - .74 * k; te[i].style.transform = `scale(${1 - .07 * Math.sin(k * Math.PI)})`; te[i].style.filter = `grayscale(${k})`; const s = fi[i].style; s.height = 52 * (1 - k) + 'px'; s.marginBottom = 7 * (1 - k) + 'px'; s.paddingBlock = 6 * (1 - k) + 'px'; s.opacity = 1 - k; });
        pon(pa, mix(-50, 0, f(p, 0, .2)), 0); pon(tel, mix(70, 0, f(p, 0, .2)), mix(30, 0, f(p, 0, .2)));
      };
    },
    // Un mensaje llena la pantalla del músico y el técnico ve quién lo ha leído
    mensaje(li) {
      const tel = el(li, 'tel', `<div class="cab">${L('Batería', 'Drums')}<small>${L('Mezcla 1', 'Mix 1')}</small></div>`, { left: 16, top: 10 });
      [[L('Clic', 'Click'), '#c9ccd3'], [L('Bajo', 'Bass'), A], [L('Bombo', 'Kick'), R], [L('Voz', 'Vocal'), V], [L('Teclas', 'Keys'), P], [L('Guitarra', 'Guitar'), M]].forEach(([n, c], i) => el(tel, 'cana', `<b>${n}</b><i style="--v:${40 + 45 * az(i + 3)}%"></i>`, { '--c': c }));
      const men = el(tel, 'men', `<small>${L('El técnico dice', 'From the engineer')}</small>${L('Siguiente canción', 'Next song')}<span>${L('Entendido', 'Got it')}</span>`);
      const qu = [[L('Batería', 'Drums'), R], [L('Bajo', 'Bass'), A], [L('Guitarra', 'Guitar'), M], [L('Teclas', 'Keys'), P], [L('Voz', 'Vocal'), V]].map(([n, c], i) => el(li, 'qu', `<i></i>${n}<span></span>`, { '--c': c, top: 62 + i * 78 }));
      return (p) => {
        const k = f(p, .2, .34); men.style.clipPath = `circle(${k * 170}% at 50% 100%)`; pon(tel, 0, mix(60, 0, f(p, 0, .2)), 1 + .025 * Math.sin(cl((p - .22) / .12) * Math.PI));
        qu.forEach((e, i) => { const a = f(p, .26 + i * .03, .38 + i * .03), v = p > .46 + [0, .16, .05, .26, .1][i]; pon(e, (1 - a) * 90, 0, 1, a); e.classList.toggle('si', v); const s = e.querySelector('span'), t = v ? L('✓ Visto', '✓ Seen') : L('Enviado', 'Sent'); if (s.textContent !== t) s.textContent = t; });
      };
    },
    // Un pico crece, se marca y una muesca estrecha lo quita
    acople(li) {
      const x = lienzo(li), W = 1280, H = 1000, X0 = 40, X1 = 1240, Y0 = 860, fp = .63;
      return (p, t) => {
        x.clearRect(0, 0, W, H); const e = f(p, 0, .16), sube = f(p, .14, .4), baja = f(p, .56, .72), pico = sube * (1 - baja), ver = f(p, .34, .42);
        x.globalAlpha = e; x.font = '500 30px ' + FU; x.textAlign = 'center';
        ['60', '250', '1k', '4k', '16k'].forEach((n, i) => { const q = mix(X0, X1, .07 + i * .215); x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 2; x.beginPath(); x.moveTo(q, 120); x.lineTo(q, Y0); x.stroke(); x.fillStyle = '#85878e'; x.fillText(n, q, Y0 + 54); });
        const esp = (u) => 190 + 170 * Math.exp(-(((u - .3) / .22) ** 2)) + 95 * Math.exp(-(((u - .72) / .16) ** 2)) - 130 * cl((u - .82) / .18) - 100 * cl((.08 - u) / .08) + 16 * Math.sin(u * 60 + t * 3) * Math.sin(u * 23 - t * 2) + 10 * Math.sin(u * 140 + t * 5) + (440 * pico * (1 + .02 * Math.sin(t * 18))) * Math.exp(-(((u - fp) / .013) ** 2));
        const g = x.createLinearGradient(0, 200, 0, Y0); g.addColorStop(0, 'rgba(255,122,51,.95)'); g.addColorStop(1, 'rgba(255,122,51,.06)');
        x.beginPath(); x.moveTo(X0, Y0); for (let i = 0; i <= 400; i++) { const u = i / 400; x.lineTo(mix(X0, X1, u), Y0 - esp(u) * e); } x.lineTo(X1, Y0); x.closePath(); x.fillStyle = g; x.fill();
        x.beginPath(); for (let i = 0; i <= 400; i++) { const u = i / 400, y = 330 + 250 * baja * Math.exp(-(((u - fp) / .02) ** 2)); x[i ? 'lineTo' : 'moveTo'](mix(X0, X1, u), y); } x.strokeStyle = '#fff'; x.lineWidth = 6; x.globalAlpha = e * .9; x.stroke();
        const px = mix(X0, X1, fp), an = baja > .5 ? 470 : 400, txt = baja > .5 ? L('Corte de 6 dB en 2,5 kHz', '6 dB cut at 2.5 kHz') : L('Acople en 2,5 kHz', 'Feedback at 2.5 kHz');
        x.globalAlpha = ver; x.fillStyle = baja > .5 ? '#2fc46f' : '#ff4d4f'; redondo(x, px - an / 2, 96, an, 84, 42); x.fill(); x.fillStyle = baja > .5 ? '#04210f' : '#fff'; x.font = '700 36px ' + FU; x.fillText(txt, px, 151); x.globalAlpha = 1;
      };
    },
    // Mide 16 canales a la vez y lleva cada pico a su zona
    ganancia(li) {
      const CA = [[L('Bombo', 'Kick'), .97, -6], [L('Caja', 'Snare'), 1, -8], [L('Bajo', 'Bass'), .52, 9], [L('Guitarra', 'Guitar'), .6, 6], [L('Teclas', 'Keys'), .84, -2], [L('Voz', 'Vocal'), .45, 12], [L('Coro', 'Choir'), .55, 8]];
      const pa = el(li, 'pa', '', { left: 0, top: 30, width: 640, height: 440 }); const ti = el(pa, '', '', { position: 'absolute', left: 28, top: 26 });
      el(pa, 'zona', '', { left: 148 + 384 * .7, top: 74, width: 384 * .14, height: 344 });
      const fi = CA.map(([n], i) => { const e = el(pa, 'fg', `<span>${n}</span><div class="ba"><i></i></div><em></em>`, { top: 76 + i * 49 }); return { e, b: e.querySelector('i'), m: e.querySelector('em') }; });
      return (p, t) => {
        pon(pa, 0, mix(60, 0, f(p, 0, .18)), mix(.94, 1, f(p, 0, .18))); const s = p < .4 ? L('Escuchando…', 'Listening…') : p < .74 ? L('Ajuste propuesto', 'Suggested gain') : L('Listo para tocar', 'Ready to play'); if (ti.textContent !== s) ti.textContent = s;
        fi.forEach(({ e, b, m }, i) => { const [, v, g] = CA[i], k = f(p, .46 + i * .03, .62 + i * .03), mueve = .035 * Math.sin(t * (5 + i) + i * 2) + .02 * Math.sin(t * 13 + i), x = mix(v, .77, k) * f(p, .08, .3) + mueve * mix(1, .7, k); b.style.transform = `scaleX(${cl(x)})`; b.style.background = x > .93 ? '#ff4d4f' : x > .84 ? '#ffc53d' : '#2fc46f'; m.style.opacity = f(p, .36 + i * .015, .44 + i * .015); m.textContent = (g > 0 ? '+' : '−') + Math.abs(g) + ' dB'; });
      };
    },
    // Una lista de cambios; deshacer uno devuelve el fader a su sitio
    historial(li) {
      const HI = [[L('Voz → mezcla Batería', 'Vocal → Drums mix'), '−12.0 → −8.5 dB'], [L('Guitarra: fader', 'Guitar: fader'), '−4.0 → +6.0 dB'], [L('Teclas → mezcla Voz', 'Keys → Vocal mix'), '−7.0 → −3.0 dB'], [L('Bajo → mezcla Bajo', 'Bass → Bass mix'), '−2.0 → 0.0 dB']];
      const fi = HI.map(([n, d]) => el(li, 'hi', `${n}<small>${d}</small><span>${L('Deshacer', 'Undo')}</span>`)), fv = el(li, 'fv', `<b>${L('Guitarra', 'Guitar')}</b><div class="ra"></div><div class="re"></div><div class="ta"></div><em></em>`), re = fv.querySelector('.re'), ta = fv.querySelector('.ta'), db = fv.querySelector('em');
      return (p) => {
        const D = p > .58, k = f(p, .1, .3) * (1 - f(p, .58, .7)), y = mix(230, 118, k), v = mix(-4, 6, k), pulsa = Math.sin(cl((p - .53) / .08) * Math.PI);
        fi.forEach((e, i) => { const a = f(p, .02 + (3 - i) * .06, .16 + (3 - i) * .06), foco = f(p, .4, .5) * (i === 1 ? 1 : -1); pon(e, (1 - a) * -70, 26 + i * 114 + 40 * (1 - a), 1 + .035 * Math.max(0, foco) - .02 * Math.max(0, -foco), a * (1 - .55 * Math.max(0, -foco))); });
        const b = fi[1].querySelector('span'); b.style.background = D ? '#1f5a38' : pulsa > .05 ? '#ff7a33' : '#2c2d32'; b.style.transform = `scale(${1 - .1 * pulsa})`; const s = D ? L('Deshecho', 'Undone') : L('Deshacer', 'Undo'); if (b.textContent !== s) b.textContent = s;
        ta.style.top = y - 19 + 'px'; re.style.height = 390 - y + 'px'; db.textContent = (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + ' dB'; pon(fv, 0, 0, 1, f(p, 0, .14));
      };
    },
    // Dieciséis ondas a la vez, un archivo por canal
    grabar(li) {
      const x = lienzo(li), CO = [R, R, R, R, R, R, R, A, M, M, P, P, V, C, C, M];
      return (p, t) => {
        x.clearRect(0, 0, 1280, 1000); const e = f(p, 0, .14), av = cl((p - .08) / .74), fin = f(p, .82, .9), X0 = 30, AN = 1220;
        x.globalAlpha = e; x.fillStyle = fin > .5 ? '#2fc46f' : '#ff3b30'; x.beginPath(); x.arc(56, 62, 17 * (fin > .5 ? 1 : .85 + .15 * Math.sin(t * 5)), 0, 7); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = '700 42px ' + FU; const s = Math.floor(av * 3723), dd = (n) => String(n).padStart(2, '0');
        x.fillText(fin > .5 ? L('16 archivos WAV guardados', '16 WAV files saved') : L('Grabando ', 'Recording ') + `${Math.floor(s / 3600)}:${dd(Math.floor(s / 60) % 60)}:${dd(s % 60)}`, 92, 77);
        for (let c = 0; c < 16; c++) { const y = 150 + c * 54, k = f(p, .02 + c * .008, .12 + c * .008); x.globalAlpha = k * .13; x.fillStyle = CO[c]; redondo(x, X0, y - 22, AN, 44, 9); x.fill(); x.globalAlpha = k; const n = 200, h = Math.floor(av * n); x.beginPath(); for (let i = 0; i < h; i++) { const gol = c < 7 ? Math.exp(-((i * (1 + (c % 3) * .5) / 6) % 1) * 3) : .55 + .45 * Math.sin(i * .09 + c * 1.7), a = 2 + 17 * gol * (.35 + .65 * az(i * 1.7 + c * 31)) * (.5 + .5 * Math.sin(i * .021 + c * .9 + 1) ** 2 + .15), q = X0 + (i + .5) * AN / n; x.moveTo(q, y - a); x.lineTo(q, y + a); } x.strokeStyle = CO[c]; x.lineWidth = 3.6; x.lineCap = 'round'; x.stroke(); }
        const q = X0 + av * AN; x.globalAlpha = e * (1 - fin); x.fillStyle = '#fff'; x.fillRect(q - 2, 122, 4, 864); x.globalAlpha = 1;
      };
    },
  };

  const esc = [...raiz.querySelectorAll('.esc')].map((d) => { const vi = d.querySelector('.vi'), li = el(vi, 'li'); return { d, vi, li, tx: d.querySelector('.tx'), pinta: DIB[d.dataset.v](li) }; });
  const carril = raiz.querySelector('.carril'), N = esc.length, menos = matchMedia('(prefers-reduced-motion: reduce)'); raiz.style.setProperty('--n', N);
  const nav = raiz.querySelector('.puntos'), pts = esc.map((e, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', e.d.querySelector('h3').textContent); b.onclick = () => { const r = carril.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i + .5) / N, behavior: 'smooth' }); }; nav.append(b); return b; });
  let mov = null, activo = false, ancho = 0;
  function mide() {
    // En el móvil, la barra del navegador cambia el alto sin parar: solo se decide de nuevo si cambia el ancho.
    if (mov === null || innerWidth !== ancho) { ancho = innerWidth; mov = !menos.matches && innerHeight >= 560; raiz.classList.toggle('mov', mov); }
    for (const e of esc) { e.s = Math.min(e.vi.clientWidth / 660, e.vi.clientHeight / 520, 1.25); if (!mov) { e.d.style.cssText = e.tx.style.cssText = ''; e.li.style.transform = `scale(${e.s})`; e.pinta(.78, 1); } }
    cuadro();
  }
  function cuadro(ms = performance.now()) {
    if (!mov) return; const r = carril.getBoundingClientRect(), g = cl(-r.top / (r.height - innerHeight), 0, .9999) * N, n = Math.floor(g);
    esc.forEach((e, i) => {
      const p = g - i, ver = p > -.0001 && p < 1; e.d.style.visibility = ver ? 'visible' : 'hidden'; pts[i].setAttribute('aria-current', i === n); if (!ver) return;
      const a = i ? f(p, 0, .13) : 1, z = i < N - 1 ? f(p, .9, 1) : 0; e.d.style.opacity = a * (1 - z);
      e.tx.style.transform = `translateY(${(1 - a) * 60 - z * 50}px)`; e.li.style.transform = `perspective(1400px) translateY(${(1 - a) * 90 - z * 40}px) rotateX(${(1 - a) * 14 - z * 6}deg) scale(${e.s * (1 - .1 * (1 - a) - .06 * z)})`; e.pinta(p, ms / 1000);
    });
  }
  const bucle = (ms) => { if (!activo) return; cuadro(ms); requestAnimationFrame(bucle); };
  new IntersectionObserver(([e]) => { const a = activo; activo = e.isIntersecting && mov; if (activo && !a) requestAnimationFrame(bucle); }, { rootMargin: '20% 0px' }).observe(carril);
  addEventListener('resize', mide); menos.addEventListener('change', () => { mov = null; mide(); }); mide();
}
