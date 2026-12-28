const $ = (i) => document.getElementById(i), API = 'https://www.clientprospect.online/api/';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const bt = (c, x, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
const NS = 'http://www.w3.org/2000/svg', sv = (t, a, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x != null) e.textContent = x; return e; };
const IC = { sobe: 'M12 19V5M6 11l6-6 6 6', desce: 'M12 5v14M6 13l6 6 6-6', x: 'M6 6l12 12M18 6L6 18' };
const icone = (n, r, f) => { const b = bt('ic', '', f), s = sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }); s.append(sv('path', { d: IC[n] })); b.append(s); b.setAttribute('aria-label', r); b.title = r; return b; };
let passe = '', cat = [], st = { eu: null, conexoes: [], fluxos: [] }, ed = null, sujo = false, falta = [], ultima = null, depois = null, modo = 'criar';
try { passe = localStorage.getItem('rg_passe') || localStorage.getItem('gc_passe') || localStorage.getItem('tv_passe') || ''; } catch {}
const guarda = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
const app = (id) => cat.find((a) => a.id === id) || { nome: id, cor: '#8d7a85', acoes: [], gatilhos: [] }, acaoDe = (p) => app(p.app).acoes.find((a) => a.id === p.acao) || { nome: p.acao, campos: [] }, evDe = (g) => app(g.app).gatilhos.find((a) => a.id === g.evento) || { nome: g.evento, campos: [] };
const diz = (id, t, bom) => { $(id).textContent = t || ''; $(id).classList.toggle('bom', !!bom); };
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], OPS = { igual: 'é igual a', diferente: 'é diferente de', contem: 'contém', nao_contem: 'não contém', maior: 'é maior que', menor: 'é menor que', existe: 'está preenchido', vazio: 'está vazio' };
const selo = (a) => { const s = el('span', 'sl', a.nome[0]); s.style.background = a.cor; s.setAttribute('aria-hidden', 'true'); return s; };

async function pedir(rota, corpo) {
  let r; try { r = await fetch(API + rota, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }); } catch { throw new Error('Sem ligação com o servidor. Confira a internet e tente de novo.'); }
  const d = await r.json().catch(() => ({})); if (r.status === 401 && rota === 'traco') { passe = ''; guarda('rg_passe', ''); st.eu = null; telas('fora'); }
  if (!r.ok) throw Object.assign(new Error(d.error || 'Não deu certo agora. Tente de novo em um minuto.'), d); return d;
}
const rg = async (action, x = {}) => { const d = await pedir('traco', { regente: true, conta: passe, action, ...x }); if (d.eu) { st = { eu: d.eu, conexoes: d.conexoes, fluxos: d.fluxos }; topo(); } return d; };

/* ---------- partitura: cada sistema é uma linha, cada passo é uma nota ---------- */
function notas(f) {
  const l = []; const g = f.gatilho; l.push({ k: 'gatilho', app: g.tipo === 'novo' ? g.app : '_' + g.tipo });
  const anda = (ps) => ps.forEach((p) => { if (p.tipo === 'acao') l.push({ k: p.id, app: p.app }); else l.push({ k: p.id, tipo: p.tipo }); if (p.tipo === 'se') { anda(p.sim); anda(p.nao); } if (p.tipo === 'cada') anda(p.passos); }); anda(f.passos); return l;
}
const NOMEG = { _webhook: 'Aviso recebido', _horario: 'Relógio', _manual: 'Você' };
function partitura(onde, f, { escuro = false, alto = 40, passo = 58 } = {}) {
  const l = notas(f), linhas = [...new Set(l.filter((x) => x.app).map((x) => x.app))].slice(0, 9), X0 = 146, W = Math.max(X0 + l.length * passo + 24, onde.clientWidth || 320), H = linhas.length * alto + 18, tx = escuro ? '#fff' : '#25101a', risco = escuro ? '#e0ad4d' : '#b9a7b2', s = sv('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }), y = (a) => 9 + alto / 2 + linhas.indexOf(a) * alto;
  linhas.forEach((a) => { const n = NOMEG[a] || app(a).nome; s.append(sv('text', { x: 14, y: y(a) + 5, fill: tx, 'font-size': 14.5, 'font-weight': 500 }, n.length > 16 ? n.slice(0, 14).trim() + '…' : n), sv('line', { x1: X0 - 6, x2: W, y1: y(a), y2: y(a), stroke: risco, 'stroke-width': 1.3 })); });
  const cx = (i) => X0 + i * passo + 26, bolas = {}; let ant = null; const lig = sv('g', {}); s.append(lig);
  l.forEach((x, i) => {
    if (x.app && !linhas.includes(x.app)) return; const yy = x.app ? y(x.app) : null;
    if (x.app) { const c = app(x.app).cor || (escuro ? '#fff' : '#4d0f29'); if (ant) lig.append(sv('path', { d: `M${ant[0]} ${ant[1]}C${(ant[0] + cx(i)) / 2} ${ant[1]} ${(ant[0] + cx(i)) / 2} ${yy} ${cx(i)} ${yy}`, fill: 'none', stroke: tx, 'stroke-width': 1.6, opacity: .45 })); const b = sv('circle', { class: 'n', cx: cx(i), cy: yy, r: 11, fill: x.app[0] === '_' ? (escuro ? '#e0ad4d' : '#4d0f29') : escuro ? '#4d0f29' : c, stroke: escuro ? '#e0ad4d' : c, 'stroke-width': 2.5 }); s.append(b); bolas[x.k] = b; ant = [cx(i), yy]; }
    else { const m = ant?.[1] || H / 2, b = x.tipo === 'se' ? sv('rect', { class: 'n', x: cx(i) - 8, y: m - 8, width: 16, height: 16, transform: `rotate(45 ${cx(i)} ${m})`, fill: escuro ? '#4d0f29' : '#fff', stroke: tx, 'stroke-width': 2.5 }) : x.tipo === 'espera' ? sv('rect', { class: 'n', x: cx(i) - 4, y: m - 13, width: 8, height: 26, fill: tx }) : sv('path', { class: 'n', d: `M${cx(i) - 10} ${m - 13}v26M${cx(i) - 5} ${m - 13}v26M${cx(i) + 5} ${m - 13}v26M${cx(i) + 10} ${m - 13}v26`, stroke: tx, 'stroke-width': 2.5, fill: 'none' }); s.append(b); bolas[x.k] = b; }
  });
  onde.replaceChildren(s); return { bolas, l };
}
const CALMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
function acender(b, cor) { if (!b) return; b.setAttribute(b.tagName === 'path' ? 'stroke' : 'fill', cor); if (b.tagName === 'circle') { b.setAttribute('stroke', cor); if (!CALMO) { b.setAttribute('r', 16); setTimeout(() => b.setAttribute('r', 11), 260); } } }

/* ---------- entrada ---------- */
const DEMO = { gatilho: { tipo: 'novo', app: 'mercadopago' }, passos: [{ id: 'a', tipo: 'acao', app: 'planilhas' }, { id: 'b', tipo: 'acao', app: 'clientprospect' }, { id: 'c', tipo: 'acao', app: 'telegram' }] };
let tocando = 0; const tocarDemo = () => { const n = ++tocando, { bolas } = partitura($('demo'), DEMO, { escuro: true, alto: 46, passo: Math.min(150, Math.floor(($('demo').clientWidth - 172) / 4)) }); ['gatilho', 'a', 'b', 'c'].forEach((k, i) => setTimeout(() => n === tocando && acender(bolas[k], '#e0ad4d'), CALMO ? 0 : 500 + i * 480)); };
$('bdemo').onclick = tocarDemo;
function catalogo(onde, lista, clica) {
  onde.replaceChildren(); for (const g of [...new Set(lista.map((a) => a.grupo))]) { const d = el('div', 'cs'); for (const a of lista.filter((x) => x.grupo === g)) { const c = el(clica ? 'button' : 'div', 'c1'), s = el('span'); s.append(el('b', '', a.nome), el('small', '', a.desc)); c.append(selo(a), s); if (clica) { c.type = 'button'; c.onclick = () => clica(a); } d.append(c); } onde.append(el('h3', '', g), d); }
}

/* ---------- telas ---------- */
function telas(q) { for (const x of ['fora', 'lista', 'editor', 'cx']) $(x).hidden = x !== q; if (q === 'lista') pintarLista(); if (q === 'cx') pintarCx(); scrollTo(0, 0); }
function topo() { $('bent').textContent = st.eu ? 'Sair' : 'Entrar'; $('bcx').hidden = !st.eu?.entra; if (st.eu) $('uso').textContent = st.eu.entra ? `${st.eu.usados.toLocaleString('pt-BR')} de ${st.eu.limite.toLocaleString('pt-BR')} execuções usadas neste mês.` : 'O Regente está em teste e ainda não abriu para outras contas.'; $('fped').hidden = !!st.eu && !st.eu.entra; }
$('bcx').onclick = () => livre() && telas('cx'); $('bvolta').onclick = () => livre() && telas('lista'); $('bvolta2').onclick = () => telas('lista');
const livre = () => { if (sujo && !$('editor').hidden && !confirm('Sair sem salvar as mudanças?')) return false; sujo = false; return true; };
addEventListener('beforeunload', (e) => { if (sujo) e.preventDefault(); });
const quandoG = (g) => g.tipo === 'webhook' ? 'Quando outro sistema avisar' : g.tipo === 'manual' ? 'Quando você tocar em Rodar agora' : g.tipo === 'novo' ? `${app(g.app).nome}: ${evDe(g).nome}` : g.modo === 'minutos' ? `A cada ${g.cada} minutos` : g.modo === 'dia' ? `Todo dia às ${g.hora}` : g.modo === 'mes' ? `Todo dia ${g.dia} do mês, às ${g.hora}` : `${g.dias.map((d) => DIAS[d]).join(', ') || 'Escolha os dias'}, às ${g.hora}`;
function chaveDe(f, aviso) { const l = el('label', 'ch'), i = el('input'), b = el('b', '', f.ativo ? 'Ligado' : 'Desligado'); i.type = 'checkbox'; i.setAttribute('role', 'switch'); i.checked = f.ativo; i.setAttribute('aria-label', `Ligar ${f.nome}`); i.onchange = async () => { i.disabled = true; try { await rg('ligar', { id: f.id, ativo: i.checked }); } catch (e) { aviso(e.message); } pintarLista(); }; l.append(i, el('span'), b); return l; }
function pintarLista() {
  $('fl').replaceChildren(...st.fluxos.map((f) => {
    const li = el('li'), pt = el('div', 'pt'), info = el('div', 'ls'), av = el('p', 'av', f.aviso || ''); partitura(pt, f, { alto: 30, passo: 44 });
    (f.ultimas || []).slice().reverse().forEach((u) => { const i = el('i', u.estado); i.title = u.estado; info.append(i); }); info.append(el('small', '', f.ultimas?.length ? `Última vez em ${hora(f.ultimas[0].criado)}` : 'Ainda não rodou'));
    li.append(bt('lk tt', f.nome, () => abrir(f)), f.gatilho.tipo === 'manual' ? el('span', 'mut', 'Manual') : chaveDe(f, (m) => { diz('sped', m); }), el('p', 'mut', quandoG(f.gatilho)), el('span')); li.append(pt, info); if (f.aviso) li.append(av); return li;
  }));
}
const hora = (d) => new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

/* ---------- a IA monta ---------- */
async function montar(pedido, b, aviso, atual) {
  if (pedido.trim().length < 8) return diz(aviso, 'Conte um pouco mais do que você quer.'); const t = b.textContent; b.disabled = true; b.textContent = 'Montando'; diz(aviso, 'Isso leva alguns segundos.', true);
  try { const d = await rg('montar', { pedido, ...(atual ? { atual } : {}) }); diz(aviso, ''); const id = atual ? ed.id : null; editar({ ...d.fluxo, id, nome: atual ? ed.nome : d.fluxo.nome }, d.pendente); sujo = true; const n = $('explica'), u = el('ul'); n.replaceChildren(el('p', '', d.explica)); d.falta.forEach((x) => u.append(el('li', '', x))); n.append(u); n.hidden = !d.explica && !d.falta.length; diz('sed', 'Confira os passos e salve.', true); return true; }
  catch (e) { diz(aviso, e.message); } finally { b.disabled = false; b.textContent = t; }
}
$('fped').onsubmit = async (e) => { e.preventDefault(); if (await montar($('ped').value, $('bped'), 'sped')) $('ped').value = ''; };
$('fped0').onsubmit = (e) => { e.preventDefault(); const t = $('ped0').value; const vai = () => { telas('lista'); if (st.eu.entra) { $('ped').value = t; $('fped').requestSubmit(); } }; if (st.eu) vai(); else { depois = vai; porta('criar'); } };
$('fmuda').onsubmit = async (e) => { e.preventDefault(); if (await montar($('muda').value, $('bmuda'), 'sed', limpo())) $('muda').value = ''; };
$('bzero').onclick = () => { editar({ nome: '', gatilho: { tipo: 'webhook' }, passos: [] }, []); };

/* ---------- editor ---------- */
const limpo = () => ({ nome: $('nome').value, gatilho: ed.gatilho, passos: ed.passos }), salvo = () => st.fluxos.find((f) => f.id === ed.id);
function abrir(f) { editar(JSON.parse(JSON.stringify(f)), []); historico(); }
function editar(f, pend) { ed = f; falta = pend || []; ultima = null; sujo = false; $('nome').value = f.nome; $('explica').hidden = true; diz('sed', f.aviso || ''); $('hist').replaceChildren(); $('bapaga').hidden = !f.id; telas('editor'); pintar(); }
const mudou = () => { sujo = true; falta = []; pintar(); };
$('nome').oninput = () => { sujo = true; };
let bolas = {};
function pintar() {
  bolas = partitura($('part'), ed).bolas; const f = salvo(), l = $('lig'); l.checked = !!f?.ativo; l.disabled = !f || f.gatilho.tipo === 'manual'; $('ligt').textContent = f?.ativo ? 'Ligado' : 'Desligado';
  const c = $('passos'); c.replaceChildren(cartaoG()); lista(c, ed.passos);
}
const claro = (t) => String(t ?? '').replace(/\{\{\s*([^{}|]+?)\s*(\|[^{}]*)?\}\}/g, (_, c) => `[${c.split('.').at(-1)}]`);
const resumo = (o) => Object.values(o || {}).map((v) => (Array.isArray(v) ? v.map((x) => `${x.k}: ${x.v}`).join(', ') : v)).filter(Boolean).join(' / ').slice(0, 130), erros = (k) => falta.filter((x) => x.onde === k).map((x) => el('p', 'ff', x.texto));
function cartaoG() {
  const g = ed.gatilho, d = el('div', 'ps'), m = el('div', 'm'); d.style.setProperty('--c', g.tipo === 'novo' ? app(g.app).cor : '#4d0f29'); m.append(bt('', quandoG(g), folhaG), el('p', '', 'Começa assim')); const f = salvo();
  if (g.tipo === 'webhook') { if (f?.webhook && f.gatilho.tipo === 'webhook') { const u = el('p', 'cod', f.webhook), cp = bt('lk', 'Copiar endereço', async () => { try { await navigator.clipboard.writeText(f.webhook); cp.textContent = 'Copiado'; } catch { getSelection().selectAllChildren(u); } }); m.append(u, cp); } else m.append(el('p', '', 'Salve para receber o endereço do aviso.')); }
  m.append(...erros('gatilho')); d.append(m); if (falta.some((x) => x.onde === 'gatilho')) d.classList.add('falta'); return d;
}
let arrasta = null;
function lista(onde, l) {
  const mais = (i) => { const fim = i === l.length, b = bt('mais', fim ? 'Adicionar passo' : '+', () => folhaNovo((p) => { l.splice(i, 0, p); mudou(); folhaP(p); })); if (!fim) b.setAttribute('aria-label', 'Adicionar passo aqui'); b.ondragover = (e) => { if (arrasta) { e.preventDefault(); b.classList.add('sobre'); } }; b.ondragleave = () => b.classList.remove('sobre'); b.ondrop = (e) => { e.preventDefault(); const { p, de } = arrasta; if (JSON.stringify(p).includes(JSON.stringify(l)) && l.length) return pintar(); let j = i; const o = de.indexOf(p); if (de === l && o < i) j--; de.splice(o, 1); l.splice(j, 0, p); mudou(); }; return b; };
  onde.append(mais(0)); l.forEach((p, i) => {
    const d = el('div', 'ps'), m = el('div', 'm'), a = el('div', 'ac'); d.draggable = true; d.ondragstart = (e) => { e.stopPropagation(); arrasta = { p, de: l }; d.classList.add('arr'); e.dataTransfer.effectAllowed = 'move'; }; d.ondragend = () => { arrasta = null; d.classList.remove('arr'); };
    let nome, sub = '', cor = '#25101a'; if (p.tipo === 'acao') { nome = `${app(p.app).nome}: ${acaoDe(p).nome}`; sub = resumo(p.campos); cor = app(p.app).cor; } else if (p.tipo === 'se') { nome = 'Só se'; sub = p.regras.map((r) => `${r.a} ${OPS[r.op]} ${['existe', 'vazio'].includes(r.op) ? '' : r.b}`).join(p.junta === 'ou' ? ' ou ' : ' e '); } else if (p.tipo === 'cada') { nome = 'Repetir para cada item'; sub = p.lista; } else nome = `Esperar ${p.quanto} ${p.quanto === 1 ? p.unidade.slice(0, -1) : p.unidade}`;
    d.style.setProperty('--c', cor); m.append(bt('', nome, () => folhaP(p)), ...(sub ? [el('p', '', claro(sub))] : []), ...erros(p.id)); if (falta.some((x) => x.onde === p.id)) d.classList.add('falta');
    if (i) a.append(icone('sobe', 'Mover para cima', () => { l.splice(i - 1, 0, l.splice(i, 1)[0]); mudou(); })); if (i < l.length - 1) a.append(icone('desce', 'Mover para baixo', () => { l.splice(i + 1, 0, l.splice(i, 1)[0]); mudou(); })); a.append(icone('x', 'Tirar este passo', () => { l.splice(i, 1); mudou(); }));
    d.append(m, a); onde.append(d);
    const ramo = (t, x) => { const r = el('div', 'ra'); r.append(el('h4', '', t)); lista(r, x); onde.append(r); }; if (p.tipo === 'se') { ramo('Se sim', p.sim); ramo('Se não', p.nao); } if (p.tipo === 'cada') ramo('Para cada item', p.passos); onde.append(mais(i + 1));
  });
  if (l === ed.passos) onde.append(...erros('fim').map((e) => (e.className = 'av', e)));
}
async function salvar() { const b = $('bsalva'); b.disabled = true; try { const d = await rg('salvar', { id: ed.id, fluxo: limpo() }); const f = st.fluxos.find((x) => x.id === d.id), h = ultima; ed = JSON.parse(JSON.stringify(f)); sujo = false; falta = d.falta; ultima = h; $('nome').value = ed.nome; $('bapaga').hidden = false; pintar(); diz('sed', d.falta.length ? `Salvo. ${d.desligou ? 'O fluxo foi desligado. ' : ''}Falta terminar o que está em vermelho.` : 'Salvo.', !d.falta.length); return !d.falta.length; } catch (e) { diz('sed', e.message); } finally { b.disabled = false; } }
$('bsalva').onclick = salvar;
$('lig').onchange = async () => { const q = $('lig').checked; if (sujo && !(await salvar())) return pintar(); try { await rg('ligar', { id: ed.id, ativo: q }); diz('sed', q ? (ed.gatilho.tipo === 'novo' ? 'Ligado. Ele age só no que aparecer daqui para a frente.' : 'Ligado.') : 'Desligado.', true); } catch (e) { falta = e.falta || []; diz('sed', e.message); } pintar(); };
$('broda').onclick = async () => {
  if ((sujo || !ed.id) && !(await salvar())) return; if (!confirm('Rodar agora faz de verdade: manda as mensagens e grava nos sistemas. Continuar?')) return;
  const b = $('broda'); b.disabled = true; b.textContent = 'Rodando'; diz('sed', '');
  try { const { execucao: e } = await rg('rodar', { id: ed.id }); ultima = e; pintar(); acender(bolas.gatilho, '#1d7a4f'); Object.entries(e.feitos).sort((x, y) => x[1].n - y[1].n).forEach(([k, v], i) => setTimeout(() => acender(bolas[k.split('.').at(-1)], v.falhou ? '#b3261e' : '#1d7a4f'), CALMO ? 0 : 200 + i * 260)); diz('sed', e.estado === 'pronto' ? 'Rodou até o fim.' : e.estado === 'espera' ? `Rodou até a espera. Continua em ${hora(e.quando)}.` : e.erro, e.estado !== 'falhou'); historico(); } catch (e) { falta = e.falta || falta; pintar(); diz('sed', e.message); } finally { b.disabled = false; b.textContent = 'Rodar agora'; }
};
$('bapaga').onclick = async () => { if (!confirm(`Apagar "${ed.nome}" e tudo o que ele já rodou? Não dá para desfazer.`)) return; try { await rg('apagar', { id: ed.id }); sujo = false; telas('lista'); } catch (e) { diz('sed', e.message); } };
const COR = { pronto: '#1d7a4f', falhou: '#b3261e' }, NOMEE = { pronto: 'Pronto', falhou: 'Parou', espera: 'Esperando', fila: 'Na fila', rodando: 'Rodando' };
async function historico() {
  const id = ed.id; if (!id) return; try { const { execucoes } = await rg('execucoes', { id }); if (ed?.id !== id) return; $('hist').replaceChildren(...(execucoes.length ? execucoes.slice(0, 20).map((e) => { const li = el('li'), b = bt('', '', () => verExec(e.id)), i = el('i'), s = el('span', '', `${NOMEE[e.estado]}${e.teste ? ', rodada manual' : ''}`); i.style.background = COR[e.estado] || '#e0ad4d'; s.append(el('small', '', hora(e.criado))); b.append(i, s); li.append(b); return li; }) : [el('li', 'mut', 'Ainda não rodou.')])); if (!ultima && execucoes[0]) ultima = (await rg('execucao', { id: execucoes[0].id })).execucao; } catch {}
}
const pre = (v) => el('pre', '', typeof v === 'string' ? v : JSON.stringify(v, null, 2));
async function verExec(id) {
  try { const { execucao: e } = await rg('execucao', { id }); const c = [el('h2', '', `${NOMEE[e.estado]}, ${hora(e.criado)}`)]; if (e.erro) c.push(el('p', e.estado === 'falhou' ? 'av' : 'mut', e.erro)); const dt = (t, cor, ...x) => { const d = el('details'), s = el('summary', '', t); s.style.color = cor || ''; d.append(s, ...x); return d; };
    c.push(dt('O que chegou', '', pre(e.gatilho)), ...Object.values(e.feitos).sort((a, b) => a.n - b.n).map((v) => dt(v.nome, v.falhou ? '#b3261e' : '', ...(v.entrada ? [el('small', '', 'Enviado'), pre(v.entrada)] : []), ...(v.erro ? [pre(v.erro)] : v.saida !== undefined ? [el('small', '', 'Resposta'), pre(v.saida)] : []))));
    const ln = el('div', 'ln'); if (['fila', 'espera'].includes(e.estado)) ln.append(bt('b2', 'Parar esta execução', async () => { await rg('parar', { id }); $('dg').close(); historico(); })); ln.append(bt('b1', 'Fechar', () => $('dg').close())); c.push(ln); folha(c); } catch (e) { diz('sed', e.message); }
}

/* ---------- folhas ---------- */
const folha = (c) => { $('dgc').replaceChildren(...c); if (!$('dg').open) $('dg').showModal(); $('dg').scrollTop = 0; }, fechar = (t = 'Pronto') => { const l = el('div', 'ln'); l.append(bt('b1', t, () => $('dg').close())); return l; };
$('dg').onclose = () => { if (ed && !$('editor').hidden) pintar(); }; $('dg').onclick = (e) => { if (e.target === $('dg')) $('dg').close(); };
function folhaNovo(feito) {
  const b = el('input'); b.type = 'search'; b.placeholder = 'Procurar sistema'; b.setAttribute('aria-label', 'Procurar sistema'); const r = el('div'), lim = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), extra = el('div', 'cs');
  for (const [t, n, d, p] of [['se', 'Condição', 'Segue por um caminho ou por outro', { regras: [{ a: '', op: 'igual', b: '' }], junta: 'e', sim: [], nao: [] }], ['cada', 'Repetir', 'Faz para cada item de uma lista', { lista: '', passos: [] }], ['espera', 'Esperar', 'Continua depois de um tempo', { quanto: 1, unidade: 'horas' }]]) { const c = bt('c1', '', () => feito({ id: novoId(), tipo: t, ...p })), s = el('span'); s.append(el('b', '', n), el('small', '', d)); c.append(selo({ nome: n, cor: '#25101a' }), s); extra.append(c); }
  const pinta = () => catalogo(r, cat.filter((a) => lim(a.nome + a.desc + a.grupo).includes(lim(b.value))), (a) => { if (a.acoes.length === 1) return feito(nova(a, a.acoes[0])); folha([el('h2', '', a.nome), ...a.acoes.map((x) => { const c = bt('c1', '', () => feito(nova(a, x))), s = el('span'); s.append(el('b', '', x.nome), el('small', '', x.desc)); c.append(selo(a), s); return c; }), bt('lk', 'Escolher outro sistema', () => folhaNovo(feito))]); });
  b.oninput = pinta; pinta(); folha([el('h2', '', 'O que acontece agora?'), extra, b, r, fechar('Fechar')]);
}
const todos = (l) => l.flatMap((p) => [p, ...todos(p.sim || []), ...todos(p.nao || []), ...todos(p.passos || [])]), novoId = () => { const u = new Set(todos(ed.passos).map((p) => p.id)); let i = 1; while (u.has('p' + i)) i++; return 'p' + i; }, unica = (id) => { const l = st.conexoes.filter((c) => c.app === id && c.estado === 'ok'); return l.length === 1 ? l[0].id : ''; };
const nova = (a, x) => ({ id: novoId(), tipo: 'acao', app: a.id, acao: x.id, conexao: a.auth ? (a.auth.opcional ? '' : unica(a.id)) : '', campos: Object.fromEntries(x.campos.filter((c) => c.padrao).map((c) => [c.k, c.padrao])), falha: 'parar' });

/* dados que já passaram, para escolher com um toque */
function dados(p) {
  const r = [], anda = (v, c, f) => { if (f > 4 || r.length > 150) return; if (v && typeof v === 'object') { const e = Array.isArray(v) ? v.slice(0, 1).map((x, i) => [i, x]) : Object.entries(v); if (Array.isArray(v) && c) r.push([c, `lista com ${v.length}`]); e.forEach(([k, x]) => anda(x, c ? `${c}.${k}` : k, f + 1)); } else r.push([c, String(v ?? '').slice(0, 60)]); }, f = salvo(), am = ultima?.gatilho && Object.keys(ultima.gatilho).length ? ultima.gatilho : f?.amostra; if (am) anda(am, 'gatilho', 0);
  const achaPai = (l, pais) => { for (const x of l) { if (x === p) return pais; for (const s of [x.sim, x.nao, x.passos]) if (s) { const a = achaPai(s, x.tipo === 'cada' ? [...pais, x] : pais); if (a) return a; } } return null; }, cada = achaPai(ed.passos, []) || [];
  if (cada.length) { const it = Object.entries(ultima?.feitos || {}).find(([k]) => k.split('.').at(-1) === cada.at(-1).id)?.[1]?.itens?.[0]; it === undefined ? r.push(['item', 'o item da vez']) : anda(it, 'item', 0); r.push(['indice', 'o número da vez']); }
  for (const x of todos(ed.passos)) { if (x === p) break; if (x.tipo !== 'acao') continue; const v = Object.entries(ultima?.feitos || {}).find(([k]) => k.split('.').at(-1) === x.id)?.[1]?.saida; v !== undefined ? anda(v, x.id, 0) : r.push([x.id, `resposta de ${app(x.app).nome}`]); } r.push(['agora.data', 'a data de hoje'], ['agora.hora', 'a hora em que rodar']); return r;
}
function campo(c, valor, muda, p) {
  const w = el('div', 'cp'), id = 'c' + Math.random().toString(36).slice(2), td = el('div', 'td'), lb = el('label', '', c.nome + (c.obrig ? '' : ' (opcional)')); lb.htmlFor = id; td.append(lb); let i, alvo = null;
  if (c.tipo === 'mapa') { const l = Array.isArray(valor) ? valor : []; const cx = el('div'), pinta = () => { cx.replaceChildren(...l.map((x, n) => { const r = el('div', 'mp'), a = el('input'), b = el('input'); a.value = x.k; b.value = x.v; a.placeholder = 'Nome'; b.placeholder = 'Valor'; a.setAttribute('aria-label', 'Nome'); b.setAttribute('aria-label', 'Valor'); a.oninput = () => { x.k = a.value; muda(l); }; b.oninput = () => { x.v = b.value; muda(l); }; b.onfocus = () => { alvo = b; }; r.append(a, b, icone('x', 'Tirar', () => { l.splice(n, 1); muda(l); pinta(); })); return r; }), bt('lk', 'Adicionar campo', () => { l.push({ k: '', v: '' }); muda(l); pinta(); cx.querySelectorAll('.mp input')[l.length * 2 - 2].focus(); })); }; pinta(); i = cx; lb.removeAttribute('for'); if (!l.length) { l.push({ k: '', v: '' }); pinta(); } }
  else if (c.tipo === 'opcao' && !String(valor || '').includes('{{')) { i = el('select'); i.append(new Option('Escolha', '')); c.opcoes.forEach((o) => i.append(new Option(o, o))); i.value = valor || ''; i.onchange = () => muda(i.value); }
  else { i = el(c.tipo === 'longo' ? 'textarea' : 'input'); if (c.tipo === 'longo') i.rows = 4; i.value = valor ?? ''; i.oninput = () => muda(i.value); alvo = i; }
  i.id = id; w.append(td, i); if (c.ajuda) w.append(el('small', '', c.ajuda));
  if (p && i.tagName !== 'SELECT') { const v = el('div', 'vs'); v.hidden = true; const b = bt('lk', 'Usar um dado', async () => { v.hidden = !v.hidden; if (v.hidden) return; const sf = salvo(); if (sf && !sf.amostra && !Object.keys(ultima?.gatilho || {}).length && sf.gatilho.tipo !== 'manual' && sf.gatilho.tipo !== 'horario') { v.replaceChildren(el('p', 'mut', 'Procurando um exemplo')); try { sf.amostra = (await rg('exemplo', { id: sf.id })).amostra; } catch {} } const d = dados(p); v.replaceChildren(...d.map(([k, x]) => { const o = bt('', k.replace(/^gatilho\.(corpo\.)?/, 'Início: ').replace(/^p(\d+)/, 'Passo $1').replace(/^agora\.(.)/, (_, x) => x.toUpperCase()).replaceAll('.', ' › '), () => { const a = alvo?.isConnected ? alvo : w.querySelector('.mp input:nth-child(2)'); if (!a) return; const s = a.selectionStart ?? a.value.length; a.setRangeText(`{{${k}}}`, s, a.selectionEnd ?? s, 'end'); a.dispatchEvent(new Event('input')); v.hidden = true; a.focus(); }); o.append(el('small', '', x)); return o; })); if (d.length < 3) v.prepend(el('p', 'mut', 'Rode o fluxo uma vez, ou mande um aviso de exemplo, para ver os dados aqui.')); }); td.append(b); w.append(v); }
  return w;
}
function escolheCx(id, valor, muda, volta) {
  const a = app(id), w = el('div'), s = el('select'), l = el('label', '', a.auth.opcional ? 'Chave (opcional)' : 'Conta'); s.id = 'scx'; l.htmlFor = 'scx'; s.append(new Option(a.auth.opcional ? 'Sem chave' : 'Escolha', '')); st.conexoes.filter((c) => c.app === id).forEach((c) => s.append(new Option(`${c.nome}${c.detalhe ? `, ${c.detalhe}` : ''}${c.estado === 'ok' ? '' : ', precisa reconectar'}`, c.id))); s.value = valor || ''; s.onchange = () => muda(s.value); w.append(l, s, bt('lk', `Conectar ${a.nome}`, () => folhaCx(a, (n) => { muda(n); volta(); }, volta))); return w;
}
function folhaP(p) {
  const m = () => { sujo = true; }; if (p.tipo === 'acao') { const a = app(p.app), x = acaoDe(p), seg = el('label', 'ck'), ch = el('input'); ch.type = 'checkbox'; ch.checked = p.falha === 'seguir'; ch.onchange = () => { p.falha = ch.checked ? 'seguir' : 'parar'; m(); }; seg.append(ch, el('span', '', 'Se este passo falhar, continuar o fluxo')); p.campos ??= {};
    return folha([el('h2', '', `${a.nome}: ${x.nome}`), ...(x.desc ? [el('p', 'mut', x.desc)] : []), ...(a.auth ? [escolheCx(p.app, p.conexao, (v) => { p.conexao = v; m(); }, () => folhaP(p))] : []), ...x.campos.map((c) => campo(c, p.campos[c.k], (v) => { p.campos[c.k] = v; m(); }, p)), seg, fechar()]); }
  if (p.tipo === 'espera') { const n = el('input'), u = el('select'), l = el('label', '', 'Quanto tempo'), r = el('div', 'ln'); n.type = 'number'; n.min = 1; n.id = 'qt'; l.htmlFor = 'qt'; n.value = p.quanto; n.oninput = () => { p.quanto = Math.max(1, Number(n.value) || 1); m(); }; ['minutos', 'horas', 'dias'].forEach((x) => u.append(new Option(x, x))); u.setAttribute('aria-label', 'Unidade'); u.value = p.unidade; u.onchange = () => { p.unidade = u.value; m(); }; const w = el('div'); w.append(l, n); return folha([el('h2', '', 'Esperar'), w, u, fechar()]); }
  if (p.tipo === 'cada') return folha([el('h2', '', 'Repetir para cada item'), campo({ k: 'l', nome: 'Lista', obrig: true, ajuda: 'Nos passos de dentro, use os dados do item da vez.' }, p.lista, (v) => { p.lista = v; m(); }, p), fechar()]);
  const j = el('select'), jw = el('div'), jl = el('label', '', 'Precisa valer'); j.id = 'jt'; jl.htmlFor = 'jt'; j.append(new Option('Todas as condições', 'e'), new Option('Qualquer uma', 'ou')); j.value = p.junta; j.onchange = () => { p.junta = j.value; m(); }; jw.append(jl, j);
  const rs = p.regras.map((r, n) => { const w = el('div', 'rg'), b = campo({ k: 'b', nome: 'Valor', obrig: true }, r.b, (v) => { r.b = v; m(); }, p), o = el('select'), ow = el('div'), ol = el('label', '', 'Comparação'); ol.htmlFor = o.id = 'op' + n; Object.entries(OPS).forEach(([k, t]) => o.append(new Option(t, k))); o.value = r.op; const ve = () => { b.hidden = ['existe', 'vazio'].includes(o.value); }; ve(); o.onchange = () => { r.op = o.value; ve(); m(); }; ow.append(ol, o); w.append(campo({ k: 'a', nome: 'Dado', obrig: true }, r.a, (v) => { r.a = v; m(); }, p), ow, b, icone('x', 'Tirar condição', () => { p.regras.splice(n, 1); m(); folhaP(p); })); return w; });
  folha([el('h2', '', 'Só se'), ...rs, bt('lk', 'Adicionar condição', () => { p.regras.push({ a: '', op: 'igual', b: '' }); m(); folhaP(p); }), ...(p.regras.length > 1 ? [jw] : []), fechar()]);
}
function folhaG() {
  const g = ed.gatilho, m = () => { sujo = true; falta = []; }, s = el('select'), l = el('label', '', 'Quando começa'), w = el('div'), c = []; s.id = 'gt'; l.htmlFor = 'gt'; for (const [k, t] of [['novo', 'Quando aparecer uma novidade em um sistema'], ['horario', 'Em um horário'], ['webhook', 'Quando outro sistema ou um formulário avisar'], ['manual', 'Só quando eu mandar']]) s.append(new Option(t, k)); s.value = g.tipo; s.onchange = () => { ed.gatilho = s.value === 'horario' ? { tipo: 'horario', modo: 'dia', hora: '08:00', cada: 60, dias: [1, 2, 3, 4, 5], dia: 1 } : s.value === 'novo' ? { tipo: 'novo', app: '', evento: '', campos: {} } : { tipo: s.value }; m(); folhaG(); }; w.append(l, s);
  if (g.tipo === 'novo') { const e = el('select'), el2 = el('label', '', 'Novidade'), ew = el('div'); e.id = 'gv'; el2.htmlFor = 'gv'; e.append(new Option('Escolha', '')); cat.filter((a) => a.gatilhos.length).forEach((a) => { const o = el('optgroup'); o.label = a.nome; a.gatilhos.forEach((x) => o.append(new Option(`${a.nome}: ${x.nome}`, `${a.id}.${x.id}`))); e.append(o); }); e.value = g.app ? `${g.app}.${g.evento}` : ''; e.onchange = () => { const [a, x] = e.value.split('.'); Object.assign(g, { app: a, evento: x, conexao: unica(a), campos: {} }); m(); folhaG(); }; ew.append(el2, e, el('small', '', 'O Regente procura a cada poucos minutos.')); c.push(ew); if (g.app) { if (app(g.app).auth) c.push(escolheCx(g.app, g.conexao, (v) => { g.conexao = v; m(); }, folhaG)); evDe(g).campos.forEach((x) => c.push(campo(x, g.campos[x.k], (v) => { g.campos[x.k] = v; m(); }))); } }
  if (g.tipo === 'horario') { const sel = (id, t, ops, v, f) => { const d = el('div'), q = el('select'), b = el('label', '', t); b.htmlFor = q.id = id; ops.forEach(([k, n]) => q.append(new Option(n, k))); q.value = v; q.onchange = () => { f(q.value); m(); folhaG(); }; d.append(b, q); return d; }; c.push(sel('gm', 'Frequência', [['minutos', 'De tempos em tempos'], ['dia', 'Todo dia'], ['semana', 'Em dias da semana'], ['mes', 'Uma vez por mês']], g.modo, (v) => { g.modo = v; }));
    if (g.modo === 'minutos') c.push(sel('gc', 'A cada', [[5, '5 minutos'], [15, '15 minutos'], [30, '30 minutos'], [60, '1 hora'], [180, '3 horas'], [360, '6 horas'], [720, '12 horas']], g.cada, (v) => { g.cada = Number(v); })); else { if (g.modo === 'semana') { const d = el('div', 'ds'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Dias da semana'); DIAS.forEach((n, i) => { const b = el('label', '', n), k = el('input'); k.type = 'checkbox'; k.checked = g.dias.includes(i); k.onchange = () => { g.dias = k.checked ? [...g.dias, i].sort() : g.dias.filter((x) => x !== i); m(); }; b.prepend(k); d.append(b); }); c.push(d); } if (g.modo === 'mes') c.push(sel('gd', 'Dia', Array.from({ length: 31 }, (_, i) => [i + 1, `Dia ${i + 1}`]), g.dia, (v) => { g.dia = Number(v); })); const d = el('div'), h = el('input'), b = el('label', '', 'Hora, no horário de Recife'); h.type = 'time'; b.htmlFor = h.id = 'gh'; h.value = g.hora; h.onchange = () => { if (h.value) g.hora = h.value; m(); }; d.append(b, h); c.push(d); } }
  if (g.tipo === 'webhook') c.push(el('p', '', 'Depois de salvar, você recebe um endereço. Cole no formulário do seu site ou no campo de webhook do outro sistema. Mande um aviso de exemplo, mesmo com o fluxo desligado, e os dados aparecem para você usar.'));
  folha([el('h2', '', 'Começo do fluxo'), w, ...c, fechar()]);
}
function folhaCx(a, feito, volta, antiga) {
  const f = el('form', 'fm'), s = el('p', 'av'), b = el('button', 'b1', 'Conectar'), v = {}; f.style.padding = 0; s.setAttribute('role', 'status'); f.append(...a.auth.campos.map((c) => { v[c.k] = c.padrao || ''; const w = campo(c, v[c.k], (x) => { v[c.k] = x; }), i = w.querySelector('input,textarea'); i.autocomplete = 'off'; if (c.secreto && i.tagName === 'INPUT') { i.type = 'password'; i.autocomplete = 'new-password'; } return w; }), s, b);
  f.onsubmit = async (e) => { e.preventDefault(); b.disabled = true; b.textContent = 'Conferindo'; s.textContent = ''; try { const d = await rg('conectar', { app: a.id, campos: v, id: antiga }); feito(d.conexao); } catch (x) { s.textContent = x.message; b.disabled = false; b.textContent = 'Conectar'; } }; folha([el('h2', '', `Conectar ${a.nome}`), f, bt('lk', 'Voltar', volta || (() => $('dg').close()))]);
}
function pintarCx() {
  $('cxl').replaceChildren(...(st.conexoes.length ? st.conexoes.map((c) => { const a = app(c.app), li = el('li', 'cxi'), d = el('div'), ln = el('div', 'ln'); d.append(el('b', '', c.nome)); if (c.detalhe) d.append(el('small', '', c.detalhe)); if (c.estado !== 'ok') d.append(el('p', 'av', 'O acesso venceu. Reconecte.')); const fim = () => { $('dg').close(); pintarCx(); }; ln.append(bt('lk', c.estado === 'ok' ? 'Trocar chave' : 'Reconectar', () => folhaCx(a, fim, null, c.id)), bt('lk pe', 'Apagar', async () => { if (!confirm(`Apagar a conexão ${c.nome}?`)) return; try { await rg('desconectar', { id: c.id }); pintarCx(); } catch (e) { alert(e.message); } })); li.append(selo(a), d, ln); return li; }) : [el('li', 'mut', 'Nenhuma ainda.')]));
  catalogo($('cxn'), cat.filter((a) => a.auth), (a) => folhaCx(a, () => { $('dg').close(); pintarCx(); }));
}

/* ---------- conta ---------- */
const TX = { criar: ['Criar conta', 'A mesma conta vale no ANT, no Traço Vivo e no Gancho.', 'Criar conta', 'Já tenho conta'], login: ['Entrar', 'Use a conta do ANT, do Traço Vivo ou do Gancho.', 'Entrar', 'Criar conta'], esqueci: ['Nova senha', 'Mandamos um link para o seu e-mail. Ele abre na página do ANT. Crie a senha e volte aqui.', 'Mandar o link', 'Voltar'] };
function porta(m) { modo = m; const t = TX[m]; $('lt').textContent = t[0]; $('ls').textContent = t[1]; $('lb').textContent = t[2]; $('lm').textContent = t[3]; $('lnw').hidden = $('law').hidden = m !== 'criar'; $('lpw').hidden = m === 'esqueci'; $('lp').required = m !== 'esqueci'; $('lp').autocomplete = m === 'criar' ? 'new-password' : 'current-password'; $('lq').hidden = m !== 'login'; diz('lf', ''); if (!$('dl').open) $('dl').showModal(); }
$('lm').onclick = () => porta(modo === 'login' ? 'criar' : 'login'); $('lq').onclick = () => porta('esqueci'); document.querySelector('[data-f]').onclick = () => $('dl').close();
$('bent').onclick = () => { if (!st.eu) return depois = null, porta('login'); if (!livre()) return; passe = ''; for (const k of ['rg_passe', 'gc_passe', 'tv_passe']) guarda(k, ''); st = { eu: null, conexoes: [], fluxos: [] }; ed = null; topo(); telas('fora'); };
$('fl2').onsubmit = async (e) => { e.preventDefault(); $('lb').disabled = true; diz('lf', ''); try { const x = await pedir('ant', { action: modo, name: $('ln').value, email: $('le').value, password: $('lp').value, accept: $('la').checked }); if (modo === 'esqueci') diz('lf', 'Se este e-mail tem conta, o link chega em alguns minutos. Olhe também o spam.', true); else { passe = x.token; guarda('rg_passe', passe); await rg('eu'); $('lp').value = ''; $('dl').close(); const d = depois; depois = null; d ? d() : telas('lista'); } } catch (x) { diz('lf', x.message); } finally { $('lb').disabled = false; } };

(async () => {
  try { const r = await fetch(API + 'traco?regente=1'); cat = (await r.json()).apps || []; } catch {}
  tocarDemo(); catalogo($('cat'), cat); if (passe) try { await rg('eu'); telas('lista'); } catch {}
  // enquanto a página está aberta, ela também ajuda a marcar o compasso
  setInterval(() => { if (st.eu?.entra && !document.hidden) fetch(API + 'traco?compasso=1').catch(() => {}); }, 60000);
})();
