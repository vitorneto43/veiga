// Reconhece uma foto impressa na imagem da câmera e diz onde estão os 4 cantos dela. Tudo no aparelho, sem biblioteca de fora.
// 1) procurar: compara pontos marcantes da foto com os da câmera. 2) seguir: acompanha pedacinhos da foto de um quadro para o outro.
(function (G) {
  'use strict';
  let sd = 9; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const CIR = [[0, -3], [1, -3], [2, -2], [3, -1], [3, 0], [3, 1], [2, 2], [1, 3], [0, 3], [-1, 3], [-2, 2], [-3, 1], [-3, 0], [-3, -1], [-2, -2], [-1, -3]];
  // 256 comparações de brilho em volta do ponto, já giradas em 32 ângulos
  const g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 9, lim = (v) => Math.max(-11, Math.min(11, v));
  const PAR = Array.from({ length: 256 }, () => [lim(g()), lim(g()), lim(g()), lim(g())]);
  const GIRO = Array.from({ length: 32 }, (_, k) => { const a = k / 32 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), o = new Int8Array(1024); PAR.forEach((p, i) => { o[i * 4] = Math.round(p[0] * c - p[1] * s); o[i * 4 + 1] = Math.round(p[0] * s + p[1] * c); o[i * 4 + 2] = Math.round(p[2] * c - p[3] * s); o[i * 4 + 3] = Math.round(p[2] * s + p[3] * c); }); return o; });
  const B = 17;

  function cinza(rgba, w, h) { const d = new Uint8Array(w * h); for (let i = 0, j = 0; i < d.length; i++, j += 4) d[i] = (rgba[j] * 77 + rgba[j + 1] * 150 + rgba[j + 2] * 29) >> 8; return { d, w, h }; }
  function borrar(m) {
    const { d, w, h } = m, t = new Uint8Array(w * h), o = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) { const a = x > 1 ? i - 2 : y * w, b = x > 0 ? i - 1 : i, c = x < w - 1 ? i + 1 : i, e = x < w - 2 ? i + 2 : y * w + w - 1; t[i] = (d[a] + 4 * d[b] + 6 * d[i] + 4 * d[c] + d[e] + 8) >> 4; }
    for (let y = 0; y < h; y++) { const a = Math.max(0, y - 2) * w, b = Math.max(0, y - 1) * w, c = Math.min(h - 1, y + 1) * w, e = Math.min(h - 1, y + 2) * w, k = y * w; for (let x = 0; x < w; x++) o[k + x] = (t[a + x] + 4 * t[b + x] + 6 * t[k + x] + 4 * t[c + x] + t[e + x] + 8) >> 4; }
    return { d: o, w, h };
  }
  function reduzir(m, f) { // média de área, para não criar serrilhado
    const w = Math.max(1, Math.round(m.w * f)), h = Math.max(1, Math.round(m.h * f)), d = new Uint8Array(w * h), sx = m.w / w, sy = m.h / h;
    for (let y = 0; y < h; y++) { const y0 = y * sy, y1 = Math.min(m.h, (y + 1) * sy); for (let x = 0; x < w; x++) { const x0 = x * sx, x1 = Math.min(m.w, (x + 1) * sx); let s = 0, p = 0; for (let j = y0 | 0; j < y1; j++) { const wy = Math.min(j + 1, y1) - Math.max(j, y0); for (let i = x0 | 0; i < x1; i++) { const q = wy * (Math.min(i + 1, x1) - Math.max(i, x0)); s += q * m.d[j * m.w + i]; p += q; } } d[y * w + x] = s / p; } }
    return { d, w, h };
  }
  function cantos(m, max, lim0, borda = B) { // pontos marcantes, um por quadradinho, para ficarem espalhados
    const { d, w, h } = m, of = CIR.map(([x, y]) => y * w + x), cel = Math.max(5, Math.sqrt((w * h) / max / 1.6)), cw = Math.ceil(w / cel), best = new Map(), L = lim0;
    for (let y = borda; y < h - borda; y++) for (let x = borda, i = y * w + borda; x < w - borda; x++, i++) {
      const c = d[i], a = c + L, b = c - L, p0 = d[i + of[0]], p4 = d[i + of[4]], p8 = d[i + of[8]], p12 = d[i + of[12]];
      const cl = (p0 > a) + (p4 > a) + (p8 > a) + (p12 > a), es = (p0 < b) + (p4 < b) + (p8 < b) + (p12 < b); if (cl < 2 && es < 2) continue;
      let r = 0, mx = 0, s = 0; for (const t of [1, -1]) { r = 0; for (let k = 0; k < 25; k++) { const v = d[i + of[k & 15]]; if (t > 0 ? v > a : v < b) { if (++r > mx) mx = r; } else r = 0; } } if (mx < 9) continue;
      for (let k = 0; k < 16; k++) s += Math.max(0, Math.abs(d[i + of[k]] - c) - L);
      const q = ((y / cel) | 0) * cw + ((x / cel) | 0), o = best.get(q); if (!o || o.s < s) best.set(q, { x, y, s });
    }
    return [...best.values()].sort((p, q) => q.s - p.s).slice(0, max);
  }
  function descrever(m, b, ps) {
    const { d, w } = m, n = ps.length, D = new Uint32Array(n * 8);
    ps.forEach((p, k) => {
      let mx = 0, my = 0; const i0 = p.y * w + p.x; for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y < 57) { const v = d[i0 + y * w + x]; mx += x * v; my += y * v; }
      const G0 = GIRO[Math.round((Math.atan2(my, mx) / (2 * Math.PI) + 1) * 32) & 31];
      for (let i = 0; i < 256; i++) if (b.d[i0 + G0[i * 4 + 1] * w + G0[i * 4]] < b.d[i0 + G0[i * 4 + 3] * w + G0[i * 4 + 2]]) D[k * 8 + (i >> 5)] |= 1 << (i & 31);
    });
    return D;
  }
  const bits = (v) => { v -= (v >>> 1) & 0x55555555; v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };

  /* ---------- contas de perspectiva: H leva a foto (0..1) para a câmera (pixels) ---------- */
  function resolver(A, n) { // eliminação de Gauss, A tem n linhas por n+1 colunas
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-12) return null; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; if (f) for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; } }
    return A.map((l, i) => l[n] / l[i]);
  }
  function ajustar(ps, esc) { // mínimos quadrados; esc deixa os números da câmera pequenos
    const N = Array.from({ length: 8 }, () => new Float64Array(9)), so = (l, v, p) => { for (let i = 0; i < 8; i++) if (l[i]) { for (let j = 0; j < 8; j++) N[i][j] += p * l[i] * l[j]; N[i][8] += p * l[i] * v; } };
    for (const [u, v, X, Y, p = 1] of ps) { const x = X / esc, y = Y / esc; so([u, v, 1, 0, 0, 0, -u * x, -v * x], x, p); so([0, 0, 0, u, v, 1, -u * y, -v * y], y, p); }
    const h = resolver(N, 8); if (!h || !h.every(Number.isFinite)) return null; return [h[0] * esc, h[1] * esc, h[2] * esc, h[3] * esc, h[4] * esc, h[5] * esc, h[6], h[7], 1];
  }
  const levar = (H, u, v) => { const z = H[6] * u + H[7] * v + H[8]; return [(H[0] * u + H[1] * v + H[2]) / z, (H[3] * u + H[4] * v + H[5]) / z]; };
  const quina = (H) => [levar(H, 0, 0), levar(H, 1, 0), levar(H, 1, 1), levar(H, 0, 1)];
  function sao(H, w, h, prop) { // o quadrilátero tem que parecer uma foto de verdade vista de algum ângulo
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) if (H[6] * u + H[7] * v + 1 < .25) return false;
    const q = quina(H); let a = 0; const ang = [], l = []; for (let i = 0; i < 4; i++) { const p = q[i], r = q[(i + 1) % 4], s = q[(i + 2) % 4], c = (r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0]); if (c <= 0) return false; a += p[0] * r[1] - r[0] * p[1]; const d = Math.hypot(r[0] - p[0], r[1] - p[1]); l.push(d); ang.push(c / (d * Math.hypot(s[0] - r[0], s[1] - r[1]))); }
    a /= 2; if (a < w * h * .015 || a > w * h * 6 || Math.min(...ang) < .35) return false;
    if (l[0] / l[2] > 2.6 || l[2] / l[0] > 2.6 || l[1] / l[3] > 2.6 || l[3] / l[1] > 2.6) return false;
    const r = (l[0] + l[2]) / (l[1] + l[3]) / prop; return r > .3 && r < 3.3;
  }
  function consenso(ps, vezes, tol, esc, ok) {
    let mel = null, qt = 0; const n = ps.length; if (n < 4) return null;
    for (let k = 0; k < vezes; k++) {
      const top = Math.max(4, Math.min(n, 8 + ((n * k * 2) / vezes | 0))), id = new Set(); while (id.size < 4) id.add((rnd() * top) | 0);
      const H = ajustar([...id].map((i) => ps[i].slice(0, 4)), esc); if (!H || !ok(H)) continue;
      let c = 0; for (const p of ps) { const [x, y] = levar(H, p[0], p[1]); if (Math.abs(x - p[2]) < tol && Math.abs(y - p[3]) < tol) c++; }
      if (c > qt) { qt = c; mel = H; if (c > n * .85) break; }
    }
    if (!mel) return null; let den = [];
    for (let v = 0; v < 3; v++) { den = ps.filter((p) => { const [x, y] = levar(mel, p[0], p[1]); return Math.hypot(x - p[2], y - p[3]) < tol * (v ? 1 : 1.4); }); if (den.length < 6) return null; const H = ajustar(den, esc); if (!H || !ok(H)) return null; mel = H; }
    return { H: mel, den };
  }

  /* ---------- preparar a foto uma vez ---------- */
  function preparar(rgba, w, h) {
    let m = cinza(rgba, w, h); const f = 420 / Math.max(w, h); if (f < 1) m = reduzir(m, f);
    const niv = [], P = [], Ds = []; for (let k = 0, s = 1; k < 7; k++, s *= .8) { const r = k ? reduzir(m, s) : m; if (Math.min(r.w, r.h) < 60) break; const b = borrar(r); niv.push({ ...b, s: r.w / m.w }); const c = cantos(r, Math.round(340 * Math.pow(.84, k)), 12); Ds.push(descrever(r, b, c)); c.forEach((p) => P.push([(p.x + .5) / r.w, (p.y + .5) / r.h])); }
    const D = new Uint32Array(P.length * 8); let o = 0; for (const d of Ds) { D.set(d, o); o += d.length; }
    // Pontos para seguir, do mais nítido para o menos, bem espalhados
    const T = cantos(borrar(m), 110, 6, 9).map((p) => [(p.x + .5) / m.w, (p.y + .5) / m.h]);
    const cob = new Set(T.map(([u, v]) => ((u * 4) | 0) + 4 * ((v * 4) | 0))).size;
    return { P, D, T, niv, w: m.w, h: m.h, prop: m.w / m.h, nota: Math.min(1, T.length / 60) * cob / 16 };
  }

  function procurar(ref, m) {
    const b = borrar(m), ps = cantos(m, 420, 14), Q = descrever(m, b, ps), nR = ref.P.length, D = ref.D, pares = [];
    for (let i = 0; i < ps.length; i++) {
      let d1 = 999, d2 = 999, j1 = -1; const q = i * 8;
      for (let j = 0; j < nR; j++) { const r = j * 8; let s = bits(Q[q] ^ D[r]) + bits(Q[q + 1] ^ D[r + 1]) + bits(Q[q + 2] ^ D[r + 2]); if (s > 46) continue; s += bits(Q[q + 3] ^ D[r + 3]) + bits(Q[q + 4] ^ D[r + 4]) + bits(Q[q + 5] ^ D[r + 5]) + bits(Q[q + 6] ^ D[r + 6]) + bits(Q[q + 7] ^ D[r + 7]);
        if (s < d2) { const per = j1 >= 0 && Math.abs(ref.P[j][0] - ref.P[j1][0]) < .035 && Math.abs(ref.P[j][1] - ref.P[j1][1]) < .035; if (s < d1) { if (!per) d2 = d1; d1 = s; j1 = j; } else if (!per) d2 = s; } }
      if (d1 < 76 && d1 < d2 * .86) pares.push([ref.P[j1][0], ref.P[j1][1], ps[i].x + .5, ps[i].y + .5, 1, d1 / Math.max(1, d2)]);
    }
    pares.sort((x, y) => x[5] - y[5]); if (pares.length < 9) return null;
    const r = consenso(pares.map((p) => p.slice(0, 5)), 500, 4, m.w, (H) => sao(H, m.w, m.h, ref.prop)); if (!r || r.den.length < 10 || r.den.length < pares.length * .14) return null;
    // confirma olhando os pedacinhos da foto no lugar: evita falso achado
    let H = r.H; for (let k = 0; k < 2; k++) { const s = seguir(ref, m, H, b); if (!s) return null; H = s.H; } return { H, n: r.den.length };
  }

  const am = (m, x, y) => { const a = x | 0, b = y | 0; if (a < 0 || b < 0 || a >= m.w - 1 || b >= m.h - 1) return -1; const f = x - a, g0 = y - b, i = b * m.w + a, d = m.d; return (d[i] * (1 - f) + d[i + 1] * f) * (1 - g0) + (d[i + m.w] * (1 - f) + d[i + m.w + 1] * f) * g0; };
  const R = 4, LADO = 2 * R + 1, NP = LADO * LADO;
  function molde(ref, H, u, v, mult) { // como este pedacinho da foto aparece agora, com o tamanho e a inclinação de agora
    const e = 1e-3, p = levar(H, u, v), pu = levar(H, u + e, v), pv = levar(H, u, v + e), a = (pu[0] - p[0]) / e * mult, b = (pv[0] - p[0]) / e * mult, c = (pu[1] - p[1]) / e * mult, d = (pv[1] - p[1]) / e * mult, det = a * d - b * c; if (Math.abs(det) < 25) return null;
    const esc = Math.sqrt(Math.abs(det) / (ref.w * ref.h)); let L = ref.niv[0]; for (const n of ref.niv) if (n.s >= esc * .9) L = n;
    const o = new Float32Array(NP); let s = 0, k = 0; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++, k++) { const w = am(L, (u + (d * x - b * y) / det) * L.w - .5, (v + (a * y - c * x) / det) * L.h - .5); if (w < 0) return null; o[k] = w; s += w; }
    s /= NP; let q = 0; for (k = 0; k < NP; k++) { o[k] -= s; q += o[k] * o[k]; } if (q < NP * 12) return null; q = 1 / Math.sqrt(q); for (k = 0; k < NP; k++) o[k] *= q; return o;
  }
  function achar(m, t, X, Y, raio) { // procura o molde em volta do lugar esperado
    const cx = Math.round(X), cy = Math.round(Y), d = m.d, w = m.w, L = 2 * raio + 1, N = new Float32Array(L * L).fill(-1); let mel = -1, bx = 0, by = 0;
    for (let y = -raio; y <= raio; y++) { const y0 = cy + y - R; if (y0 < 0 || y0 + LADO > m.h) continue; for (let x = -raio; x <= raio; x++) { const x0 = cx + x - R; if (x0 < 0 || x0 + LADO > w) continue; let s = 0, q = 0, c = 0, k = 0; for (let j = 0; j < LADO; j++) { let i = (y0 + j) * w + x0; for (let a = 0; a < LADO; a++, i++, k++) { const v = d[i]; s += v; q += v * v; c += v * t[k]; } } const va = q - s * s / NP, n = va < 60 ? -1 : c / Math.sqrt(va); N[(y + raio) * L + x + raio] = n; if (n > mel) { mel = n; bx = x; by = y; } } }
    if (mel < .72) return null; let fx = 0, fy = 0; const i = (by + raio) * L + bx + raio;
    if (Math.abs(bx) < raio) { const a = N[i - 1], b = N[i + 1]; if (a > -1 && b > -1) fx = (a - b) / (2 * (a - 2 * mel + b) || 1); } if (Math.abs(by) < raio) { const a = N[i - L], b = N[i + L]; if (a > -1 && b > -1) fy = (a - b) / (2 * (a - 2 * mel + b) || 1); }
    return [cx + bx + Math.max(-.5, Math.min(.5, fx)), cy + by + Math.max(-.5, Math.min(.5, fy)), mel];
  }
  function seguir(ref, m, H0, borrada) {
    const f = borrada || borrar(m); let H = H0;
    const dentro = (H1) => ref.T.map(([u, v]) => [u, v, ...levar(H1, u, v)]).filter((p) => p[2] > 6 && p[3] > 6 && p[2] < f.w - 7 && p[3] < f.h - 7);
    const passo = (img, mu, raio, max) => { const vis = dentro(H), ps = []; let tent = 0; for (const [u, v, x, y] of vis) { if (tent >= max) break; const t = molde(ref, H, u, v, mu); if (!t) continue; tent++; const a = achar(img, t, (x + .5) * mu - .5 - .5 * mu, (y + .5) * mu - .5 - .5 * mu, raio); if (a) ps.push([u, v, (a[0] + .5) / mu, (a[1] + .5) / mu, (a[2] - .6) ** 2]); } return { ps, tent }; };
    // mão rápida: primeiro procura longe, na imagem pela metade
    const meia = borrar(reduzir(f, .5)), g1 = passo(meia, .5, 8, 34);
    if (g1.ps.length >= 8) { const c = consenso(g1.ps, 90, 5, m.w, (h) => sao(h, m.w, m.h, ref.prop)); if (c && c.den.length >= 8) H = c.H; }
    const r = passo(f, 1, 4, 80); if (r.ps.length < 9) return null;
    const c = consenso(r.ps, 90, 2.2, m.w, (h) => sao(h, m.w, m.h, ref.prop)); if (!c || c.den.length < 9 || c.den.length < r.tent * .28) return null;
    return { H: c.H, n: c.den.length };
  }
  /** Leva o retângulo w x h para os cantos na tela, no formato do CSS */
  function matrizCSS(H, w, h) { const [a, b, c, d, e, f, g0, i] = H; return `matrix3d(${[a / w, d / w, 0, g0 / w, b / h, e / h, 0, i / h, 0, 0, 1, 0, c, f, 0, 1].map((v) => +v.toFixed(9)).join(',')})`; }
  G.Rastreio = { cinza, reduzir, preparar, procurar, seguir, quina, ajustar, matrizCSS };
})(typeof window === 'undefined' ? globalThis : window);
