// Música de la demo de la portada, sintetizada en el navegador (sin muestras ni descargas).
// Seis pistas mono que encajan en un bucle de 4 compases: Do, Sol, La menor, Fa.
((raiz) => {
  const SR = 32000, NEGRA = 60 / 78, N = Math.round(16 * NEGRA * SR);
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12), PI2 = 2 * Math.PI;
  const ACORDES = [{ b: 36, n: [60, 64, 67, 71] }, { b: 31, n: [59, 62, 67, 69] }, { b: 33, n: [60, 64, 67, 69] }, { b: 29, n: [60, 65, 67, 69] }];

  function crear() {
    let semilla = 7;
    const azar = () => ((semilla = (semilla * 1664525 + 1013904223) >>> 0) / 2147483648 - 1);
    const pista = () => new Float32Array(N);
    // Suma un sonido desde el instante t (en negras); lo que pasa del final vuelve al principio, así el bucle no corta.
    const pon = (p, t, dur, f) => { const i0 = Math.round(t * NEGRA * SR), n = Math.floor(dur * SR); for (let i = 0; i < n; i++) p[(i0 + i) % N] += f(i / SR, i); };

    const bateria = pista();
    for (let c = 0; c < 4; c++) {
      const bombos = c % 2 ? [0, 1.5, 2.5] : [0, 2.5];
      for (const g of bombos) pon(bateria, c * 4 + g, 0.32, (t) => Math.sin(PI2 * (46 * t + 5.2 * (1 - Math.exp(-t * 26)))) * Math.exp(-t * 11) * Math.min(1, t * 900) * 0.95);
      for (const g of [1, 3]) { let ant = 0; pon(bateria, c * 4 + g, 0.24, (t) => { const r = azar(), hp = r - ant; ant = r; return (hp * 0.2 * Math.exp(-t * 19) + Math.sin(PI2 * 188 * t) * 0.36 * Math.exp(-t * 26)) * Math.min(1, t * 1500); }); }
      for (let k = 0; k < 8; k++) { let a1 = 0, a2 = 0; const fz = k % 2 ? 0.055 : 0.09; pon(bateria, c * 4 + k / 2, 0.09, (t) => { const r = azar(), v = r - 2 * a1 + a2; a2 = a1; a1 = r; return v * fz * Math.exp(-t * 55); }); }
    }

    const bajo = pista();
    ACORDES.forEach((a, c) => {
      for (const [g, d, o] of [[0, 1.4, 0], [1.5, 0.9, 0], [2.5, 0.45, 12], [3, 0.9, 7]]) {
        const f = hz(a.b + o), s = d * NEGRA;
        pon(bajo, c * 4 + g, s + 0.08, (t) => { const e = Math.min(1, t * 160) * Math.exp(-t * 1.3) * (t > s ? Math.max(0, 1 - (t - s) / 0.08) : 1); return e * 0.5 * (Math.sin(PI2 * f * t) + 0.5 * Math.exp(-t * 4) * Math.sin(PI2 * 2 * f * t) + 0.22 * Math.exp(-t * 7) * Math.sin(PI2 * 3 * f * t)); });
      }
    });

    const teclas = pista();
    ACORDES.forEach((a, c) => {
      for (const [g, d, fz] of [[0, 2.4, 1], [2.5, 1.45, 0.75]]) for (const m of a.n) {
        const f = hz(m), s = d * NEGRA;
        pon(teclas, c * 4 + g, s + 0.35, (t) => { const e = Math.min(1, t * 220) * Math.exp(-t * 0.9) * (t > s ? Math.max(0, 1 - (t - s) / 0.35) : 1); return fz * e * 0.13 * Math.sin(PI2 * f * t + 1.1 * Math.exp(-t * 3) * Math.sin(PI2 * f * t) + 0.25 * Math.exp(-t * 14) * Math.sin(PI2 * 11 * f * t)) * (1 + 0.12 * Math.sin(PI2 * 4.6 * t)); });
      }
    });

    // Guitarra: cuerda pulsada (los armónicos agudos se apagan antes), arpegio de corcheas.
    const guitarra = pista();
    ACORDES.forEach((a, c) => {
      [0, 2, 1, 3, 2, 1, 3, 2].forEach((k, j) => {
        const f = hz(a.n[k] - (j ? 0 : 12)), am = Array.from({ length: 12 }, (_, h) => Math.sin((h + 1) * Math.PI * 0.19) / (h + 1));
        pon(guitarra, c * 4 + j / 2, 1.5, (t) => { let v = 0; for (let h = 0; h < 12; h++) v += am[h] * Math.exp(-t * (1.7 + 0.75 * h)) * Math.sin(PI2 * (h + 1) * f * t); return v * 0.4 * Math.min(1, t * 500) * (t > 1.3 ? (1.5 - t) / 0.2 : 1); });
      });
    });

    // Voz: armónicos con los formantes de una «a», vibrato y ligado entre notas.
    const voz = pista();
    const MEL = [[0, 1.5, 67], [1.5, 0.5, 69], [2, 1.7, 71], [4, 1, 69], [5, 0.5, 67], [5.5, 2, 62], [8, 1.5, 64], [9.5, 0.5, 67], [10, 1.7, 72], [12, 1, 69], [13, 0.5, 67], [13.5, 2, 64]];
    const formante = (f) => 1 / (1 + ((f - 730) / 130) ** 2) + 0.55 / (1 + ((f - 1150) / 150) ** 2) + 0.22 / (1 + ((f - 2700) / 260) ** 2) + 0.03;
    let previa = 67;
    for (const [g, d, m] of MEL) {
      const de = previa, s = d * NEGRA; previa = m; let fase = 0, amp = [];
      pon(voz, g, s + 0.12, (t, i) => {
        const f = hz(m + (de - m) * Math.exp(-t * 28) + 0.22 * Math.min(1, Math.max(0, t - 0.25) * 3) * Math.sin(PI2 * 5.3 * t));
        if (i % 64 === 0) { amp = []; for (let k = 1; k * f < 5200; k++) amp.push(formante(k * f) / Math.pow(k, 0.45)); }
        fase += f / SR; let v = 0; for (let k = 0; k < amp.length; k++) v += amp[k] * Math.sin(PI2 * (k + 1) * fase);
        return v * 0.2 * Math.min(1, t * 14) * (t > s ? Math.max(0, 1 - (t - s) / 0.12) : 1);
      });
    }

    const claqueta = pista();
    for (let k = 0; k < 16; k++) pon(claqueta, k, 0.05, (t) => Math.sin(PI2 * (k % 4 ? 1100 : 1650) * t) * Math.exp(-t * 95) * 0.8);

    const pistas = { voz, guitarra, teclas, bajo, bateria, claqueta };
    // Niveles parecidos entre pistas: media (o pico, para la claqueta y la batería) y nunca más de 0,8.
    const objetivo = { voz: 0.11, guitarra: 0.085, teclas: 0.09, bajo: 0.13, bateria: 0.12, claqueta: 0.05 };
    for (const [id, p] of Object.entries(pistas)) {
      let e = 0, m = 0; for (const v of p) { e += v * v; m = Math.max(m, Math.abs(v)); }
      const g = Math.min(objetivo[id] / Math.sqrt(e / N), 0.8 / m); for (let i = 0; i < N; i++) p[i] *= g;
    }
    return { SR, N, pistas };
  }
  if (typeof module === 'object' && module.exports) module.exports = { crear }; else raiz.DemoAudio = { crear };
})(typeof window !== 'undefined' ? window : globalThis);
