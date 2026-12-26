// Banco de frases: monta e procura entre milhões de frases enquanto a pessoa escreve.
export const limpo = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 -]/g, ' ').replace(/ +/g, ' ').replace(/^ /, '');
const arruma = (s) => { s = s.replace(/ +/g, ' ').trim().replace(/([^,]) por favor$/, '$1, por favor'); return s[0].toUpperCase() + s.slice(1); };
const INICIO = ['Eu', 'Você', 'Quero', 'Preciso', 'Pode', 'Vamos', 'Obrigad{o}', 'Não', 'Sim', 'Estou', 'Onde', 'Quando', 'Que', 'Como', 'Por favor', 'Bom dia'];
export class Banco {
  constructor(d, palavras = [], op = {}) {
    this.genero = op.genero || 'o'; this.ruim = d.r.map((x) => new RegExp(x)); this.l = {}; for (const [k, v] of Object.entries(d.l)) this.l[k] = v.map((t) => ({ t, n: limpo(t.replace('{o}', 'o')) }));
    this.m = d.m.map(([p, m]) => ({ p, fim: m.at(-1), ps: m.slice(0, -1).split(/(<\w+>)/).filter(Boolean).map((x) => x[0] === '<' ? { l: this.l[x.slice(1, -1)], k: x.slice(1, -1) } : { l: [{ t: x, n: limpo(x.replace('{o}', 'o')).trimEnd(), cola: /\S$/.test(x) }], fixo: 1 }) }));
    this._ordena();
    this.prontas = d.p.map((t, i) => ({ t, n: limpo(t.replace('{o}', 'o')).trim(), i })); this.pal = palavras.map((t, i) => ({ t, n: limpo(t), i })); this.sabe = new Set(this.pal.slice(0, 9000).map((x) => x.n)); this.minhas = []; this.pares = new Map();
    const conta = (t) => { const q = limpo(t.replace('{o}', 'o')).trim().split(' '), o = t.split(' '); if (q.length !== o.length) return; for (let i = 1; i < q.length; i++) this._par(q[i - 1], o[i], 1); }; for (const l of Object.values(d.l)) l.forEach(conta); d.p.forEach(conta);
    this.pessoas = [];
  }
  // ordem variada: uma opção de cada verbo antes de repetir (beber, comer, ir... e só depois outro beber)
  _ordena() { const v = new Map(); for (const l of Object.values(this.l)) { const c = new Map(); v.set(l, l.map((x, i) => { const w = x.n.split(' ')[0], k = c.get(w) || 0; c.set(w, k + 1); return [k, i, x]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2])); } for (const m of this.m) for (const p of m.ps) p.v = v.get(p.l) || p.l; }
  _par(a, b, n) { b = b.replace(/[.,!?:;]/g, ''); if (!b) return; if (!this.pares.has(a)) this.pares.set(a, new Map()); const m = this.pares.get(a); m.set(b, (m.get(b) || 0) + n); }
  g(t) { return t.replaceAll('{o}', this.genero); }
  // o que a pessoa já falou: [{t, n: vezes, u: última vez, fixa}]
  usa(minhas, pessoas = []) { this.minhas = minhas.map((x) => ({ ...x, l: limpo(x.t).trim() })); for (const x of minhas) { const q = limpo(x.t).trim().split(' '), o = x.t.trim().split(/\s+/); if (q.length === o.length) for (let i = 1; i < q.length; i++) this._par(q[i - 1], o[i], 3 * Math.min(5, x.n)); } this.nomes(pessoas); }
  nomes(pessoas) { for (const k of ['pessoa', 'gente', 'perto', 'uma']) if (this.l[k]) { this.l[k] = this.l[k].filter((x) => !x.meu); this.l[k].unshift(...pessoas.map((t) => ({ t, n: limpo(t), meu: 1 }))); } for (const m of this.m) for (const p of m.ps) if (p.k) p.l = this.l[p.k]; this._ordena(); }
  // escolhas possíveis de um modelo a partir do que já foi escrito
  _modelo(m, q, max) {
    const r = [], ps = m.ps; let n = 0;
    const segue = (i, q, ja, ns, peso) => {
      if (n > 60000 || r.length > max * 6) return; if (i === ps.length) { if (!q) r.push([ja, peso]); return; }
      const L = !q && ns ? ps[i].v : ps[i].l; let achou = 0;
      for (let k = 0; k < L.length; k++) {
        const x = L[k]; n++; const d = peso / (1 + .06 * k);
        if (!q) { // daqui para a frente é sugestão
          const t = ja + x.t; if (i + 1 === ps.length) { if (!this._mau(t)) { r.push([t, d]); if (++achou >= (ns ? max : 1)) return; } } else { const a = r.length; segue(i + 1, '', t, ns && !x.n, d); if (r.length > a && ++achou >= (ns ? max : 1)) return; } continue;
        }
        if (!x.n) { segue(i + 1, q, ja + x.t, ns, d); continue; }
        if (q.startsWith(x.n) && (q.length === x.n.length || q[x.n.length] === ' ' || (x.cola && i + 1 < ps.length))) { const s = q.slice(x.n.length).replace(/^ /, ''); if (!s && !q.endsWith(' ') && q.length === x.n.length) segue(i + 1, '', ja + x.t, true, d); else segue(i + 1, s, ja + x.t, true, d); }
        else if (x.n.startsWith(q)) { const a = r.length; segue(i + 1, '', ja + x.t, false, d); if (r.length > a) achou++; if (achou >= max) return; }
      }
    };
    segue(0, q, '', true, m.p); return r;
  }
  _mau(t) { t = t.replace(/ +/g, ' ').trim(); t = t[0].toUpperCase() + t.slice(1); return this.ruim.some((r) => r.test(t)); }
  // texto inteiro da caixa -> { frases: [...], palavras: [...] }. Só a última frase é completada.
  sugere(texto, qf = 8, qp = 8, agora = new Date()) {
    if (/[a-zà-ÿ]$/i.test(texto) && !texto.endsWith(' ')) { const u = limpo(texto).split(' ').at(-1); if (this.sabe.has(u) && u.length > 1) { const a = this.sugere(texto + ' ', qf, qp, agora), b = this._sugere(texto, qf, qp, agora); if (a.frases.length > 2) return { antes: a.antes, frases: [...new Set([...a.frases, ...b.frases])].slice(0, qf), palavras: a.palavras.slice(0, qp), espaco: true }; return b; } }
    return this._sugere(texto, qf, qp, agora);
  }
  _sugere(texto, qf, qp, agora) {
    const c = texto.match(/^([\s\S]*[.!?\n]\s*)?([\s\S]*)$/), antes = c[1] || '', atual = c[2], q = limpo(atual), h = agora.getHours();
    if (!q.trim()) { const b = h < 12 ? 'bom dia' : h < 18 ? 'boa tarde' : 'boa noite', f = [...this.minhas].filter((x) => x.fixa || x.n > 1).sort((a, b) => (b.fixa ? 1e4 : 0) + b.n - (a.fixa ? 1e4 : 0) - a.n).slice(0, qf >> 1).map((x) => x.t); const s = [...f, ...this.prontas.filter((x) => x.n.startsWith(b)).slice(0, 2).map((x) => this.g(x.t)), ...['Preciso de ajuda.', 'Espere, eu estou escrevendo.', 'Eu falo pelo computador.', 'Tudo bem?', 'Obrigad{o}.', 'Quero dizer uma coisa.', 'Pode repetir?', 'Estou bem.'].map((x) => this.g(x))]; return { antes, frases: [...new Set(s)].slice(0, qf), palavras: INICIO.slice(0, qp).map((x) => this.g(x)) }; }
    const C = new Map(), qs = q.trimEnd(), qi = q.endsWith(' ') ? qs + ' ' : qs, poe = (t, s, m) => { const k = limpo(t).trim(); if (!(C.get(k)?.s >= s)) C.set(k, { t, s, k, m }); };
    for (const x of this.minhas) if (x.l.startsWith(qi) && x.l !== qs) poe(x.t, 300 + 40 * Math.log2(1 + x.n) + (x.fixa ? 80 : 0));
    for (const x of this.prontas) if (x.n.startsWith(qi) && x.n !== qs) poe(this.g(x.t), 130 - x.i * .08);
    for (const m of this.m) for (const [t, s] of this._modelo(m, q, 10)) { const f = this.g(arruma(t)) + m.fim; if (limpo(f).trim() !== qs) poe(f, s, m); }
    let l = [...C.values()].sort((a, b) => b.s - a.s);
    // próxima palavra: a que mais aparece entre as frases possíveis
    const nt = q.endsWith(' ') ? qs.split(' ').length : qs.split(' ').length - 1, pw = new Map(), dá = (w, s) => { w = w.replace(/[.,!?:;]/g, ''); if (!w) return; const k = limpo(w).trim(); const a = pw.get(k); if (a) a.s += s; else pw.set(k, { w, s }); };
    for (const x of l) { const w = x.t.split(' ')[nt]; if (w) dá(nt ? (/^(Deus|Pix|Bíblia|Natal|Páscoa|Ano)/.test(w) ? w : w.toLowerCase()) : w, x.s); }
    const ult = q.endsWith(' ') ? '' : qs.split(' ').at(-1), ante = q.endsWith(' ') ? qs.split(' ').at(-1) : qs.split(' ').at(-2);
    if (ante && this.pares.has(ante)) for (const [w, n] of this.pares.get(ante)) if (limpo(w).startsWith(ult)) dá(this.g(w), Math.min(30, n * 1.5));
    if (ult && pw.size < qp) { let n = 0; for (const x of this.pal) if (x.n.startsWith(ult)) { dá(x.t, 12 / (1 + n * .4)); if (++n > 12) break; } }
    const palavras = [...pw.values()].sort((a, b) => b.s - a.s).filter((x) => limpo(x.w).trim() !== ult).slice(0, qp).map((x) => x.w);
    // frases variadas: primeiro uma de cada caminho, depois o resto
    const v = new Set(), a = [], b = [], cm = new Map(); for (const x of l) { const nm = x.m ? cm.get(x.m) || 0 : 0; if (x.m) cm.set(x.m, nm + 1); if (nm > 4) { b.push(x); continue; } const k = x.k.split(' ').slice(0, nt + (q.endsWith(' ') ? 1 : 2)).join(' '); (v.has(k) ? b : (v.add(k), a)).push(x); } l = [...a, ...b].slice(0, qf); let frases = l.map((x) => x.t);
    if (frases.length < qf) for (const t of this.assunto(qs, qf)) if (!frases.includes(t) && frases.length < qf) frases.push(t);
    return { antes, frases, palavras };
  }
  // quando nada começa assim, procura frases que falem do assunto
  assunto(q, max = 8) {
    const p = q.split(' ').filter((x) => x.length > 2); if (!p.length) return []; const r = [], tem = (n) => p.every((x) => (' ' + n).includes(' ' + x));
    for (const x of this.minhas) if (tem(x.l)) r.push(x.t); for (const x of this.prontas) if (r.length < max && tem(x.n)) r.push(this.g(x.t));
    const faz = [['inf', 'Você pode ', '?'], ['ei', 'Eu quero ', '.'], ['coisax', 'Quero ', '.'], ['coisa1', 'Onde está ', '?'], ['evento', 'Quando é ', '?'], ['rec', '', '.'], ['tema', 'Me conte sobre ', '.'], ['gosto', 'Eu gosto de ', '.'], ['pessoa', 'Quero falar com ', '.'], ['corpo', 'Estou com dor ', '.'], ['doc', 'Pode enviar ', '?'], ['sinto', 'Eu estou ', '.']];
    const l = faz.map(([k, a, f]) => (this.l[k] || []).filter((x) => x.n && tem(x.n)).slice(0, 4).map((x) => this.g(arruma(a + x.t)) + f)); for (let i = 0; i < 4; i++) for (const x of l) if (x[i] && r.length < max * 2) r.push(x[i]); return [...new Set(r)].slice(0, max);
  }
}
