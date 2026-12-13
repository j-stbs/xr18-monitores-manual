// Generador de códigos QR sin dependencias (modo byte, corrección M, versiones 1–10: hasta 213 bytes).
// Basado en el algoritmo de referencia de Nayuki (MIT). Uso en el navegador: XRQR.svg('http://…').
(function (raiz) {
  'use strict';
  const ECC_M = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
  const BLOQUES_M = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];

  function modulosDatos(v) {
    let r = (16 * v + 128) * v + 64;
    if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
    return r;
  }
  const palabrasDatos = (v) => Math.floor(modulosDatos(v) / 8) - ECC_M[v] * BLOQUES_M[v];

  function mulGF(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
    return z & 0xff;
  }
  function divisorRS(grado) {
    const r = new Array(grado).fill(0); r[grado - 1] = 1;
    let raizG = 1;
    for (let i = 0; i < grado; i++) {
      for (let j = 0; j < r.length; j++) { r[j] = mulGF(r[j], raizG); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      raizG = mulGF(raizG, 0x02);
    }
    return r;
  }
  function restoRS(datos, div) {
    const r = div.map(() => 0);
    for (const b of datos) {
      const f = b ^ r.shift(); r.push(0);
      div.forEach((c, i) => { r[i] ^= mulGF(c, f); });
    }
    return r;
  }

  function matriz(texto) {
    const bytes = Array.from(new TextEncoder().encode(texto));
    let v = 1;
    for (; v <= 10; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= palabrasDatos(v) * 8) break;
    if (v > 10) throw new Error('Texto demasiado largo para el QR');
    // --- Bits de datos
    const bits = [];
    const poner = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    poner(4, 4); poner(bytes.length, v < 10 ? 8 : 16);
    bytes.forEach((b) => poner(b, 8));
    const cap = palabrasDatos(v) * 8;
    poner(0, Math.min(4, cap - bits.length));
    poner(0, (8 - (bits.length % 8)) % 8);
    for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) poner(p, 8);
    const datos = [];
    for (let i = 0; i < bits.length; i += 8) datos.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    // --- Bloques + Reed-Solomon, intercalados
    const nB = BLOQUES_M[v], ecl = ECC_M[v], brutas = Math.floor(modulosDatos(v) / 8);
    const cortos = nB - (brutas % nB), largoCorto = Math.floor(brutas / nB);
    const div = divisorRS(ecl), bloques = [];
    for (let i = 0, k = 0; i < nB; i++) {
      const dat = datos.slice(k, k + largoCorto - ecl + (i < cortos ? 0 : 1));
      k += dat.length;
      const b = dat.concat(restoRS(dat, div));
      if (i < cortos) b.splice(largoCorto - ecl, 0, null);
      bloques.push(b);
    }
    const final = [];
    for (let i = 0; i < bloques[0].length; i++) for (const b of bloques) if (b[i] !== null) final.push(b[i]);
    // --- Dibujo
    const n = v * 4 + 17;
    const m = Array.from({ length: n }, () => new Array(n).fill(false));
    const fn = Array.from({ length: n }, () => new Array(n).fill(false));
    const fijo = (x, y, d) => { m[y][x] = d; fn[y][x] = true; };
    for (let i = 0; i < n; i++) { fijo(6, i, i % 2 === 0); fijo(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
        if (x >= 0 && x < n && y >= 0 && y < n) fijo(x, y, d !== 2 && d !== 4);
      }
    }
    if (v >= 2) {
      const na = Math.floor(v / 7) + 2, paso = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2, pos = [6];
      for (let p = n - 7; pos.length < na; p -= paso) pos.splice(1, 0, p);
      pos.forEach((a, i) => pos.forEach((b, j) => {
        if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) return;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) fijo(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }));
    }
    const bit = (x, i) => ((x >>> i) & 1) !== 0;
    const formato = (mask) => {
      const d = (0 << 3) | mask; // corrección M = 00
      let r = d;
      for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((d << 10) | r) ^ 0x5412;
      for (let i = 0; i <= 5; i++) fijo(8, i, bit(b, i));
      fijo(8, 7, bit(b, 6)); fijo(8, 8, bit(b, 7)); fijo(7, 8, bit(b, 8));
      for (let i = 9; i < 15; i++) fijo(14 - i, 8, bit(b, i));
      for (let i = 0; i < 8; i++) fijo(n - 1 - i, 8, bit(b, i));
      for (let i = 8; i < 15; i++) fijo(8, n - 15 + i, bit(b, i));
      fijo(8, n - 8, true);
    };
    formato(0);
    if (v >= 7) {
      let r = v;
      for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
      const b = (v << 12) | r;
      for (let i = 0; i < 18; i++) { const a = n - 11 + (i % 3), c = Math.floor(i / 3); fijo(a, c, bit(b, i)); fijo(c, a, bit(b, i)); }
    }
    let i = 0;
    for (let der = n - 1; der >= 1; der -= 2) {
      if (der === 6) der = 5;
      for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
        const x = der - j, y = ((der + 1) & 2) === 0 ? n - 1 - vert : vert;
        if (!fn[y][x] && i < final.length * 8) { m[y][x] = bit(final[i >>> 3], 7 - (i & 7)); i++; }
      }
    }
    // --- Máscara con menor penalización
    const MASCARAS = [
      (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
      (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
    ];
    const enmascarar = (k) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x] && MASCARAS[k](x, y)) m[y][x] = !m[y][x]; };
    let mejor = 0, minP = Infinity;
    for (let k = 0; k < 8; k++) {
      enmascarar(k); formato(k);
      const p = penalizacion(m, n);
      if (p < minP) { minP = p; mejor = k; }
      enmascarar(k);
    }
    enmascarar(mejor); formato(mejor);
    return m;
  }

  function penalizacion(m, n) {
    let p = 0, oscuros = 0;
    const linea = (get) => {
      let run = 1;
      for (let i = 1; i <= n; i++) {
        if (i < n && get(i) === get(i - 1)) run++;
        else { if (run >= 5) p += 3 + run - 5; run = 1; }
      }
      const pat = [1, 0, 1, 1, 1, 0, 1];
      for (let i = 0; i + 7 <= n; i++) {
        if (!pat.every((b, k) => get(i + k) === !!b)) continue;
        const claro = (a, b) => { for (let k = a; k < b; k++) if (k >= 0 && k < n && get(k)) return false; return true; };
        if (claro(i - 4, i) || claro(i + 7, i + 11)) p += 40;
      }
    };
    for (let y = 0; y < n; y++) { linea((x) => m[y][x]); for (let x = 0; x < n; x++) if (m[y][x]) oscuros++; }
    for (let x = 0; x < n; x++) linea((y) => m[y][x]);
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) {
      const c = m[y][x];
      if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
    }
    const t = n * n;
    p += (Math.ceil(Math.abs(oscuros * 20 - t * 10) / t) - 1) * 10;
    return p;
  }

  // SVG con margen de 4 módulos. Colores fijos: los lectores necesitan oscuro sobre claro.
  function svg(texto, { tam = 220 } = {}) {
    const m = matriz(texto), n = m.length, t = n + 8;
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" width="${tam}" height="${tam}" shape-rendering="crispEdges" role="img" aria-label="Código QR: ${texto.replace(/[<&"]/g, '')}"><rect width="${t}" height="${t}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }

  const api = { matriz, svg };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.XRQR = api;
})(typeof self !== 'undefined' ? self : this);
