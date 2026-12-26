// A rede do rede.js compilada (rede.wasm, fonte em /fontes/csl/rede.c): mesma conta, umas 10 vezes mais rápida.
import { Rede } from './rede.js?v=1';
const ORDEM = ['s_k', 's_e', 's_b']; for (let i = 1; i < 7; i++) for (const x of ['xk', 'xb', 'd', 'e', 'b', 'a', 'pk', 'pb']) ORDEM.push(`c${i}_${x}`); for (const i of [0, 1]) for (const x of ['e1', 'b1', 'q', 'o', 'e2', 'b2', '1', '2']) ORDEM.push(`t${i}_${x}`); ORDEM.push('f_k', 'f_b', 'g_k', 'g_b');
class Rapida {
  constructor(x, r) { this.x = x; const m = x.memory.buffer, p = new Float32Array(m, x.pesos()), o = new Int32Array(m, x.ordem(), 72); let q = 0; ORDEM.forEach((k, i) => { o[i] = q; p.set(r.w[k], q); q += r.w[k].length; }); this.L = new Float32Array(m, x.entrada(), 400 * 238); this.S = new Float32Array(m, x.saida(), 634); }
  roda(L) { const T = Math.min(400, L.length / 238); this.L.set(L.subarray(0, T * 238)); this.x.roda(T); return { p: this.S.slice(0, 250), e: this.S.slice(250) }; }
}
export async function abreRede(modelo, wasm) { const r = new Rede(modelo); try { const { instance } = await WebAssembly.instantiate(await wasm, {}); return new Rapida(instance.exports, r); } catch { return r; } } // aparelho antigo: usa a conta em JavaScript
