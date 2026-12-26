// Libras. Treinada com MINDS-Libras (UFMG, CC BY 4.0) e com os sinais livres do dicionário do VLibras (LAViD-UFPB, GPL-3.0).
const K = 16, N = 238, OS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],[0,17],[17,18],[18,19],[19,20]], PT = [4, 8, 12, 16, 20];
const mediana = (a) => { a = a.filter((x) => x === x).sort((x, y) => x - y); const n = a.length; return n ? (n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2) : NaN; };
// T quadros de 119 pontos -> 16 passos de 126 números: direção dos ossos, pontas dos dedos e lugar da mão em relação ao rosto
// asp: largura dividida pela altura da imagem (os pontos vêm de 0 a 1 nos dois lados)
export function medidas(L, asp = 1) {
  if (asp !== 1) { L = L.slice(); for (let i = 0; i < L.length; i += 2) L[i] = (L[i] - .5) * asp + .5; }
  const T = L.length / N, O = new Float32Array(K * 126), cx = [], cy = [], s = [];
  for (let t = 0; t < T; t++) { const m = (a, b) => { let x = 0, y = 0, n = 0; for (let p = a; p < b; p++) { const v = L[t * N + p * 2]; if (v === v) { x += v; y += L[t * N + p * 2 + 1]; n++; } } return n ? [x / n, y / n] : [NaN, NaN]; }; const [bx, by] = m(0, 40), [ox, oy] = m(86, 118); cx.push((bx + ox) / 2); cy.push((by + oy) / 2); s.push(Math.hypot(ox - bx, oy - by)); }
  let e = mediana(s), mx = mediana(cx), my = mediana(cy); if (!(e > 1e-4)) e = .06; if (mx !== mx) mx = my = .5;
  for (let m = 0; m < 2; m++) {
    const b = (m ? 61 : 40) * 2, ok = []; for (let t = 0; t < T; t++) ok.push(L[t * N + b] === L[t * N + b]); if (!ok.some(Boolean)) continue; const X = new Float32Array(T * 63);
    for (let t = 0; t < T; t++) {
      let a = t, d = t; while (a >= 0 && !ok[a]) a--; while (d < T && !ok[d]) d++; const H = new Float64Array(42), pega = (q) => { for (let i = 0; i < 42; i++) H[i] = L[q * N + b + i]; };
      if (ok[t]) pega(t); else if (a >= 0 && d < T && d - a <= 10) { const w = (t - a) / (d - a); for (let i = 0; i < 42; i++) H[i] = L[a * N + b + i] * (1 - w) + L[d * N + b + i] * w; } else { const p = a < 0 ? d : d >= T ? a : t - a <= d - t ? a : d; if (Math.abs(p - t) > 5) continue; pega(p); }
      const fx = cx[t] === cx[t] ? cx[t] : mx, fy = cy[t] === cy[t] ? cy[t] : my, o = t * 63; let tam = 0; for (let i = 1; i < 21; i++) tam = Math.max(tam, Math.hypot(H[i * 2] - H[0], H[i * 2 + 1] - H[1])); tam += 1e-6;
      OS.forEach(([i, j], k) => { const x = H[j * 2] - H[i * 2], y = H[j * 2 + 1] - H[i * 2 + 1], n = Math.hypot(x, y) + .12 * tam; X[o + k * 2] = x / n; X[o + k * 2 + 1] = y / n; });
      PT.forEach((p, k) => { X[o + 40 + k * 2] = (H[p * 2] - H[0]) / tam; X[o + 41 + k * 2] = (H[p * 2 + 1] - H[1]) / tam; X[o + 50 + k * 2] = (H[p * 2] - fx) / e * .25; X[o + 51 + k * 2] = (H[p * 2 + 1] - fy) / e * .25; });
      X[o + 60] = ((H[0] + H[18]) / 2 - fx) / e * .25; X[o + 61] = ((H[1] + H[19]) / 2 - fy) / e * .25; X[o + 62] = 1;
    }
    for (let k = 0; k < K; k++) { const z = (T - 1) * k / (K - 1), j = Math.min(Math.floor(z), Math.max(T - 2, 0)), w = z - j, j2 = Math.min(j + 1, T - 1); for (let i = 0; i < 63; i++) O[k * 126 + m * 63 + i] = X[j * 63 + i] * (1 - w) + X[j2 * 63 + i] * w; }
  }
  return O;
}
export class Libras {
  constructor(buf) {
    const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); Object.assign(this, h); let o = 4 + n; const f = (k) => { const r = new Float32Array(buf, o, k); o += k * 4; return r; }, i = (k) => { const r = new Int8Array(buf, o, k); o += k; return r; };
    const { D, H, Z } = h, lin = f(D), a0 = f(H), be = f(Z), b0 = f(Z), A = i(D * H), B = i(H * Z); this.a0 = a0; this.b0 = b0; this.nt = h.sinais.length + h.outros; const C = i(this.nt * Z);
    this.A = new Float32Array(D * H); for (let x = 0; x < D; x++) for (let y = 0; y < H; y++) this.A[x * H + y] = A[x * H + y] * lin[x]; this.B = new Float32Array(H * Z); for (let x = 0; x < H; x++) for (let y = 0; y < Z; y++) this.B[x * Z + y] = B[x * Z + y] * be[y];
    this.C = Float32Array.from(C); for (let k = 0; k < this.nt; k++) { let s = 0; for (let z = 0; z < Z; z++) s += this.C[k * Z + z] ** 2; s = Math.sqrt(s) || 1; for (let z = 0; z < Z; z++) this.C[k * Z + z] /= s; }
  }
  // e: assinatura de 384 números da outra rede. Devolve a semelhança com cada sinal e o melhor entre todos
  ve(L, e, asp) {
    const { D, H, Z, A, B, C } = this, x = new Float32Array(D), h = Float32Array.from(this.a0), z = Float32Array.from(this.b0); x.set(medidas(L, asp)); x.set(e, 2016);
    for (let i = 0; i < D; i++) { const v = x[i]; if (v) for (let j = 0, o = i * H; j < H; j++) h[j] += v * A[o + j]; } for (let i = 0; i < H; i++) { const v = h[i]; if (v > 0) for (let j = 0, o = i * Z; j < Z; j++) z[j] += v * B[o + j]; }
    let s = 0; for (const v of z) s += v * v; s = Math.sqrt(s) || 1; const r = new Float32Array(this.nt); for (let k = 0; k < this.nt; k++) { let q = 0; for (let j = 0, o = k * Z; j < Z; j++) q += z[j] * C[o + j]; r[k] = q / s; } return r;
  }
  // {palavra, certeza} quando é um dos sinais aprendidos com pessoas reais; senão, só palpites
  le(L, e, asp) {
    const r = this.ve(L, e, asp); let k = 0; for (let j = 1; j < r.length; j++) if (r[j] > r[k]) k = j; const n = this.sinais.length;
    return { k, nota: r[k], palavra: this.real[k] ? this.sinais[k] : null, certeza: this.real[k] ? Math.max(0, Math.min(.99, .5 + (r[k] - .78) * 2.2)) : 0, r: r.subarray(0, n) };
  }
}
