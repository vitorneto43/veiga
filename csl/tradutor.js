// Recebe os pontos de uma pessoa, quadro a quadro, e devolve os sinais reconhecidos.
export const N = 238, QPS = 30;
const MAOS = [40, 82]; // colunas (pontos) das duas mãos
const nan = (v) => v !== v;
export const temMao = (q) => { for (let p = MAOS[0]; p < MAOS[1]; p += 21) if (!nan(q[p * 2])) return true; return false; };

const MIN = 9, MAX = 80, FOLGA = 2;
// Vai dividindo o trecho em sinais enquanto a pessoa ainda está falando. No fim, quase tudo já está pronto.
export class Sequencia {
  constructor(classifica, op = {}) { this.f = classifica; this.piso = op.piso ?? .5; this.multa = op.multa ?? 3; this.L = new Float32Array(N * 256); this.T = 0; this.v = []; this.b = [{ c: 0, s: 0, a: -1 }]; this.esc = 0; this.ne = 0; }
  por(q) { // q: um quadro já a 30 por segundo
    if ((this.T + 1) * N > this.L.length) { const m = new Float32Array(this.L.length * 2); m.set(this.L); this.L = m; }
    const L = this.L, T = this.T++, o = T * N; L.set(q, o);
    const e = Math.hypot(q[172] - q[204], q[173] - q[205]); if (e === e) { this.esc += e; this.ne++; } let m = 0;
    if (T) for (const h of [40, 61]) { let s = 0, k = 0; for (const p of [0, 5, 8, 12, 17]) { const i = o + (h + p) * 2, d = Math.hypot(L[i] - L[i - N], L[i + 1] - L[i + 1 - N]); if (d === d) { s += d; k++; } } if (k) m = Math.max(m, s / k); } this.v.push(m);
    const c = T - 7, u = this.b[this.b.length - 1].c; if (c - u < 6) return; const g = (t) => { let s = 0, k = 0; for (let j = -3; j <= 3; j++) if (t + j >= 0 && t + j <= T) { const w = 4 - Math.abs(j); s += this.v[t + j] * w; k += w; } return s / k; }, x = g(c);
    for (let j = -4; j <= 4; j++) if (g(c + j) < x) { if (c - u < 45) return; break; } this._corta(c);
  }
  _corta(c) {
    const b = this.b, n = { c, s: b[b.length - 1].s, a: b.length - 1 };
    for (let i = b.length - 1; i >= 0; i--) {
      const z = c - b[i].c; if (z < MIN) continue; if (z > MAX) break; const r = this.f(this.L.slice(Math.max(0, b[i].c - FOLGA) * N, Math.min(this.T, c + FOLGA) * N)); if (!r || r.certeza < this.piso) continue;
      const s = b[i].s + z * r.certeza - this.multa; if (s > n.s) { n.s = s; n.a = i; n.r = { ...r, de: b[i].c, ate: c }; }
    } b.push(n);
  }
  agora() { const o = [], b = this.b; for (let j = b.length - 1; j > 0; j = b[j].a) if (b[j].r) { const r = b[j].r; if (o.length && o[0].palavra === r.palavra && o[0].de - r.ate < 12) o[0] = { ...(r.certeza > o[0].certeza ? r : o[0]), de: r.de, ate: o[0].ate }; else o.unshift(r); } return o; }
  fim() { if (this.T - this.b[this.b.length - 1].c >= 3) this._corta(this.T); return this.agora(); }
}
export function separa(L, f, op) { const s = new Sequencia(f, op); for (let t = 0; t < L.length / N; t++) s.por(L.subarray(t * N, t * N + N)); return s.fim(); }
const norma = (v) => { let s = 0; for (const x of v) s += x * x; s = Math.sqrt(s) || 1; return Float32Array.from(v, (x) => x / s); };
// Troca direita e esquerda: serve para quem sinaliza com a mão esquerda
export function espelha(L) { const r = new Float32Array(L.length); for (let o = 0; o < L.length; o += N) { for (let p = 0; p < 119; p++) { const q = p >= 40 && p < 61 ? p + 21 : p >= 61 && p < 82 ? p - 21 : p; r[o + q * 2] = 1 - L[o + p * 2]; r[o + q * 2 + 1] = L[o + p * 2 + 1]; } } return r; }
// Junta o que a rede já sabe com o que foi ensinado neste aparelho
export class Classificador {
  constructor(rede, nomes, op = {}) { this.rede = rede; this.nomes = nomes; this.ens = []; this.usaRede = op.usaRede ?? true; this.libras = null; this.usaLibras = false; this.asp = 1; this.lim = op.lim ?? .45; this.dif = op.dif ?? .06; this.canhoto = op.canhoto ?? true; }
  ensina(palavra, e) { this.ens.push({ palavra, e: norma(e) }); }
  ver(L) { const r = this._ver(L); if (!this.canhoto || r?.certeza >= .5) return r; const q = this._ver(espelha(L)); return q && q.certeza > (r?.certeza ?? 0) + .1 ? q : r; }
  // os 4 sinais mais parecidos, para a pessoa escolher quando ele não tem certeza
  palpites(L, quantos = 4) { if (!this.usaLibras || !this.libras) return []; const m = new Map(); for (const [M, menos] of [[L, 0], [espelha(L), .08]]) this.libras.le(M, this.rede.roda(M).e, this.asp).r.forEach((v, i) => { if (v - menos > (m.get(i) ?? -1)) m.set(i, v - menos); }); return [...m].sort((a, b) => b[1] - a[1]).slice(0, quantos).filter((x) => x[1] > .3).map((x) => this.libras.sinais[x[0]]); }
  _ver(L) {
    const { p, e } = this.rede.roda(L), r = []; if (this.usaRede) { let k = 0; for (let i = 1; i < p.length; i++) if (p[i] > p[k]) k = i; r.push({ palavra: this.nomes[k], certeza: p[k], fonte: 'rede' }); }
    if (this.usaLibras && this.libras) { const b = this.libras.le(L, e, this.asp); if (b.palavra && b.certeza >= .5) r.push({ palavra: b.palavra, certeza: b.certeza, fonte: 'rede' }); }
    if (this.ens.length) {
      const q = norma(e), m = new Map(); for (const x of this.ens) { let s = 0; for (let i = 0; i < 384; i++) s += q[i] * x.e[i]; if (!m.has(x.palavra)) m.set(x.palavra, []); m.get(x.palavra).push(s); }
      const l = [...m].map(([w, s]) => { s.sort((a, b) => b - a); const k = Math.min(3, s.length); return [w, s.slice(0, k).reduce((a, b) => a + b, 0) / k]; }).sort((a, b) => b[1] - a[1]), [w, s] = l[0], d = l[1] ? s - l[1][1] : 1;
      if (s >= this.lim && d >= this.dif) r.push({ palavra: w, certeza: Math.min(.99, (this.base ?? .7) + (s - this.lim) / (1 - this.lim) * .6), fonte: 'ensinado', sem: s });
    }
    return r.sort((a, b) => b.certeza - a.certeza)[0] || null;
  }
}
// Acompanha uma pessoa: percebe quando ela começa e termina de sinalizar e vai montando a frase
export class Pessoa {
  constructor(classifica, op = {}) { this.f = classifica; this.op = op; this.zera(); }
  zera() { this.seq = null; this.ant = null; this.espera = []; this.fora = 0; this.n = 0; this.quieta = 0; }
  _por(t, p) { // completa até 30 quadros por segundo
    const s = this.seq, a = this.ant; if (!a) { s.por(p); this.g = t; this.ant = { t, p }; return; }
    const passo = 1000 / QPS; while (this.g + passo <= t + 1) { this.g += passo; const f = Math.min(1, (this.g - a.t) / (t - a.t)), z = new Float32Array(N), perto = f < .5 ? a.p : p; for (let j = 0; j < N; j++) { const x = a.p[j], y = p[j]; z[j] = x === x && y === y ? x + (y - x) * f : perto[j]; } s.por(z); }
    this.ant = { t, p };
  }
  _acaba() { const s = this.seq, r = s.fim(), L = s.L, T = s.T; this.zera(); return { fim: true, sinais: r.map((x) => ({ ...x, L: L.slice(Math.max(0, x.de - 2) * N, Math.min(T, x.ate + 2) * N) })), tudo: L.slice(0, T * N), T }; }
  // devolve null, {fim:false, sinais} quando a frase cresce, ou {fim:true, sinais} no final
  quadro(t, p, repouso = false) {
    const mao = temMao(p) && !repouso;
    if (!this.seq) { if (!mao) { this.antes = { t, p }; return null; } this.seq = new Sequencia(this.f, this.op); if (this.antes && t - this.antes.t < 200) this._por(this.antes.t, this.antes.p); this.antes = null; }
    if (this.ant && t - this.ant.t > 1500) { const r = this._acaba(); return r; }
    if (mao) { for (const q of this.espera) this._por(q.t, q.p); this.espera = []; this.fora = 0; this._por(t, p); const v = this.seq.v, k = v.length; let m = 1; if (k > 40) { m = 0; for (let j = k - 36; j < k; j++) m = Math.max(m, v[j]); } if (m < .025) return this._acaba(); }
    else { this.fora ||= t; this.espera.push({ t, p }); if (t - this.fora > (this.op.pausa ?? 450)) return this._acaba(); }
    if (this.seq.T > 30 * 20) return this._acaba();
    const a = this.seq.agora(); if (this.seq.b.length !== this.n) { this.n = this.seq.b.length; return { fim: false, sinais: a }; } return null;
  }
}
