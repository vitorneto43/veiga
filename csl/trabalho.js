// Faz as contas da rede fora da tela, para a câmera não travar.
import { abreRede } from './rapida.js?v=2';
import { Libras } from './libras.js?v=2';
import { Classificador, Pessoa, separa } from './tradutor.js?v=2';
let C, gente = {}; const fila = []; let ocupado = false;
async function abre() { const [m, n] = await Promise.all([fetch('modelo.bin?v=1').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }), fetch('nomes.json?v=1').then((r) => r.json())]); C = new Classificador(await abreRede(m, fetch('rede.wasm?v=2').then((r) => r.arrayBuffer())), n.map((x) => x[0])); C.rede.roda(new Float32Array(238 * 12).fill(.5)); }
const pronto = abre();
const pessoa = (q) => gente[q] ??= new Pessoa((L) => C.ver(L));
let baixa; const libras = () => baixa ??= fetch('libras.bin?v=2').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => { C.libras = new Libras(b); }).catch(() => { baixa = null; postMessage({ tipo: 'semlibras' }); });
// frase sem nenhum sinal certo: manda os mais parecidos, para a pessoa escolher
const fim = (r) => { if (r.fim && !r.sinais.length && r.T >= 12) { const p = C.palpites(r.tudo); if (p.length) r.palpites = p; } return r; };
async function faz(m) {
  if (m.tipo === 'ajusta') { C.usaRede = m.usaRede; C.usaLibras = m.usaLibras; if (m.usaLibras) await libras(); C.ens = []; for (const x of m.ensinados) C.ensina(x.palavra, x.e); gente = {}; }
  else if (m.tipo === 'zera') { gente = {}; if (m.asp) C.asp = m.asp; }
  else if (m.tipo === 'quadro') { const r = pessoa(m.quem).quadro(m.t, m.p, m.repouso); if (r) postMessage({ tipo: 'frase', quem: m.quem, t: m.t, ...fim(r) }); }
  else if (m.tipo === 'fecha') { for (const [q, p] of Object.entries(gente)) if (p.seq) postMessage({ tipo: 'frase', quem: +q, t: m.t, ...fim(p._acaba()) }); postMessage({ tipo: 'fechou', id: m.id }); }
  else if (m.tipo === 'aprende') postMessage({ tipo: 'aprendeu', id: m.id, e: C.rede.roda(m.L).e });
}
onmessage = async ({ data }) => { fila.push(data); if (ocupado) return; ocupado = true; try { await pronto; while (fila.length) { await faz(fila.shift()); if (fila.length % 8 === 0) postMessage({ tipo: 'fila', n: fila.length }); } } catch (e) { postMessage({ tipo: 'erro', m: String(e?.message || e) }); } ocupado = false; };
pronto.then(() => postMessage({ tipo: 'pronto' }), () => postMessage({ tipo: 'erro', m: 'modelo' }));
