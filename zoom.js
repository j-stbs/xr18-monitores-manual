// Ampliar imágenes: un clic la abre a pantalla completa; otro la pone a tamaño real en ese punto. Esc, ✕ o el fondo la cierran.
{
  const en = document.documentElement.lang === 'en', L = (es, i) => (en ? i : es);
  const imgs = [...document.querySelectorAll('main img')].filter((i) => !i.closest('a'));
  const st = document.createElement('style');
  st.textContent = `
    main img.amp { cursor: zoom-in; } main img.amp:focus-visible { outline: 3px solid #d97757; outline-offset: 4px; }
    #zoom { position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; background: rgba(15,14,13,.94); color: #f3f0e8; }
    #zoom::backdrop { background: none; } #zoom .lienzo { width: 100%; height: 100%; overflow: auto; display: flex; padding: 64px 20px 56px; box-sizing: border-box; overscroll-behavior: contain; }
    #zoom img { margin: auto; max-width: 100%; max-height: 100%; border-radius: 10px; cursor: zoom-in; } #zoom.real .lienzo { padding: 0; } #zoom.real img { max-width: none; max-height: none; border-radius: 0; cursor: zoom-out; }
    #zoom button { position: fixed; top: 12px; right: 14px; width: 46px; height: 46px; border: 0; border-radius: 50%; background: #2c2a28; color: inherit; font: 24px/1 system-ui, sans-serif; cursor: pointer; } #zoom button:focus-visible { outline: 3px solid #d97757; }
    #zoom p { position: fixed; left: 0; right: 0; bottom: 0; margin: 0; padding: 14px 20px; text-align: center; font-size: 15px; line-height: 1.4; color: #cfcac0; pointer-events: none; } #zoom.real p { display: none; }`;
  document.head.append(st);
  const d = document.createElement('dialog'); d.id = 'zoom';
  d.innerHTML = `<div class="lienzo"><img alt=""></div><p></p><button type="button" aria-label="${L('Cerrar', 'Close')}">✕</button>`;
  document.body.append(d);
  const foto = d.querySelector('img'), caja = d.querySelector('.lienzo'); let origen = null;
  const abre = (i) => { origen = i; foto.src = i.currentSrc || i.src; foto.alt = i.alt; d.querySelector('p').textContent = i.alt; d.setAttribute('aria-label', i.alt); d.classList.remove('real'); d.showModal(); document.documentElement.style.overflow = 'hidden'; };
  d.addEventListener('close', () => { document.documentElement.style.overflow = ''; origen?.focus({ preventScroll: true }); });
  d.onclick = (e) => {
    if (e.target !== foto) return d.close();
    const r = foto.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (!d.classList.toggle('real')) return;
    // En pantallas nítidas, «tamaño real» se queda corto: al menos el doble de lo que se veía.
    foto.style.width = Math.max(foto.naturalWidth, r.width * 2) + 'px'; caja.scrollTo(x * foto.offsetWidth - innerWidth / 2, y * foto.offsetHeight - innerHeight / 2);
  };
  new MutationObserver(() => { if (!d.classList.contains('real')) foto.style.width = ''; }).observe(d, { attributes: true, attributeFilter: ['class'] });
  for (const i of imgs) {
    i.classList.add('amp'); i.tabIndex = 0; i.setAttribute('role', 'button'); i.setAttribute('aria-label', L('Ampliar: ', 'Enlarge: ') + i.alt);
    i.onclick = () => abre(i); i.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abre(i); } };
  }
}
