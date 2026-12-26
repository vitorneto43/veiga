// Rede que reconhece sinais a partir dos pontos do rosto e das mãos. Roda no aparelho, sem servidor.
// Pesos: solução vencedora do desafio Google Isolated Sign Language Recognition (hoyso48), treinada por 209sontung (MIT).
export const PONTOS = 119, SINAIS = 250;
const f16 = (h) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, m = h & 1023; return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24); };
const swish = (a) => { for (let i = 0; i < a.length; i++) { const x = a[i]; a[i] = x / (1 + Math.exp(-x)); } return a; };
export class Rede {
  constructor(buf) {
    const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), r = new Uint16Array(buf.slice(4 + n)), t = new Float32Array(65536);
    for (let i = 0; i < 65536; i++) t[i] = f16(i);
    this.w = {}; for (const [k, [o, ...s]] of Object.entries(h)) { const z = s.reduce((a, b) => a * b, 1), v = new Float32Array(z); for (let i = 0; i < z; i++) v[i] = t[r[o + i]]; this.w[k] = v; }
  }
  // x: T linhas de A colunas; k: A x B
  _mul(x, k, T, A, B, b) { const y = new Float32Array(T * B); for (let t = 0; t < T; t++) { const o = t * B; for (let a = 0; a < A; a++) { const v = x[t * A + a]; if (v === 0) continue; const p = a * B; for (let j = 0; j < B; j++) y[o + j] += v * k[p + j]; } if (b) for (let j = 0; j < B; j++) y[o + j] += b[j]; } return y; }
  _bn(x, e, b) { const n = e.length, y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { const j = i % n; y[i] = x[i] * e[j] + b[j]; } return y; }
  _conv(x, T, i) {
    const w = this.w, p = 'c' + i + '_', y = swish(this._mul(x, w[p + 'xk'], T, 192, 384, w[p + 'xb'])), k = w[p + 'd'], z = new Float32Array(T * 384), e = w[p + 'e'], b = w[p + 'b'], m = new Float32Array(388), a = w[p + 'a'];
    for (let t = 0; t < T; t++) { const o = t * 384; for (let j = Math.max(0, 16 - t); j < 17; j++) { const s = (t + j - 16) * 384, q = j * 384; for (let c = 0; c < 384; c++) z[o + c] += y[s + c] * k[q + c]; } for (let c = 0; c < 384; c++) { z[o + c] = z[o + c] * e[c] + b[c]; m[c + 2] += z[o + c] / T; } }
    const g = new Float32Array(384); for (let c = 0; c < 384; c++) { let s = 0; for (let j = 0; j < 5; j++) s += m[c + j] * a[j]; g[c] = 1 / (1 + Math.exp(-s)); }
    for (let i = 0; i < z.length; i++) z[i] *= g[i % 384];
    const r = this._mul(z, w[p + 'pk'], T, 384, 192, w[p + 'pb']); for (let i = 0; i < r.length; i++) r[i] += x[i]; return r;
  }
  _trans(x, T, i) {
    const w = this.w, p = 't' + i + '_', q = this._mul(this._bn(x, w[p + 'e1'], w[p + 'b1']), w[p + 'q'], T, 192, 576), v = new Float32Array(T * 192), l = new Float32Array(T), esc = 192 ** -0.5;
    for (let h = 0; h < 4; h++) for (let t = 0; t < T; t++) { let mx = -1e9, s = 0; const a = t * 576 + h * 144; for (let u = 0; u < T; u++) { const b = u * 576 + h * 144 + 48; let d = 0; for (let c = 0; c < 48; c++) d += q[a + c] * q[b + c]; l[u] = d * esc; if (l[u] > mx) mx = l[u]; } for (let u = 0; u < T; u++) s += l[u] = Math.exp(l[u] - mx); const o = t * 192 + h * 48; for (let u = 0; u < T; u++) { const g = l[u] / s, b = u * 576 + h * 144 + 96; for (let c = 0; c < 48; c++) v[o + c] += g * q[b + c]; } }
    const r = this._mul(v, w[p + 'o'], T, 192, 192); for (let i = 0; i < r.length; i++) r[i] += x[i];
    const y = this._mul(swish(this._mul(this._bn(r, w[p + 'e2'], w[p + 'b2']), w[p + '1'], T, 192, 384)), w[p + '2'], T, 384, 192); for (let i = 0; i < r.length; i++) r[i] += y[i]; return r;
  }
  // L: Float32Array T*119*2 (x, y), com NaN onde o ponto não apareceu
  prepara(L) {
    const T = L.length / 238; let cx = 0, cy = 0, n = 0, s = 0, m = 0;
    for (let t = 0; t < T; t++) { const x = L[t * 238 + 236]; if (x === x) { cx += x; cy += L[t * 238 + 237]; n++; } }
    if (n) { cx /= n; cy /= n; } else cx = cy = .5;
    // a rede foi treinada com a mesma escala para x e y, contas separadas por eixo
    let sx = 0, sy = 0; for (let t = 0; t < T; t++) for (let p = 0; p < 118; p++) { const i = t * 238 + p * 2; if (L[i] === L[i]) { sx += (L[i] - cx) ** 2; sy += (L[i + 1] - cy) ** 2; m++; } }
    sx = Math.sqrt(sx / m) || 1; sy = Math.sqrt(sy / m) || 1;
    const X = new Float32Array(T * 708), g = (t, j) => { const v = L[t * 238 + j]; return j & 1 ? (v - cy) / sy : (v - cx) / sx; };
    for (let t = 0; t < T; t++) for (let j = 0; j < 236; j++) { const a = g(t, j), o = t * 708 + j; if (a === a) X[o] = a; if (t + 1 < T) { const d = g(t + 1, j) - a; if (d === d) X[o + 236] = d; } if (t + 2 < T) { const d = g(t + 2, j) - a; if (d === d) X[o + 472] = d; } }
    return X;
  }
  roda(L) {
    const T = L.length / 238, w = this.w; let x = this._bn(this._mul(this.prepara(L), w.s_k, T, 708, 192), w.s_e, w.s_b);
    for (const i of [1, 2, 3]) x = this._conv(x, T, i); x = this._trans(x, T, 0); for (const i of [4, 5, 6]) x = this._conv(x, T, i); x = this._trans(x, T, 1);
    const e = new Float32Array(384); for (let t = 0; t < T; t++) for (let c = 0; c < 192; c++) e[c] += x[t * 192 + c] / T; // média antes da camada: dá o mesmo
    const v = this._mul(e.slice(0, 192), w.f_k, 1, 192, 384, w.f_b), l = this._mul(v, w.g_k, 1, 384, 250, w.g_b); let mx = -1e9, s = 0; for (const a of l) if (a > mx) mx = a; for (let i = 0; i < 250; i++) s += l[i] = Math.exp(l[i] - mx); for (let i = 0; i < 250; i++) l[i] /= s;
    return { p: l, e: v };
  }
}
