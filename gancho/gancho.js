const $ = (i) => document.getElementById(i), API = 'https://www.clientprospect.online/api/', CORES = ['--sol', '--rosa', '--folha', '--ceu'];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const cor = (n) => `var(${CORES[(n - 1) % 4]})`;
let passe = '', eu = null, loja = { link: '' }, series = [], serie = null, eps = [], aberto = 0, depois = null, modo = 'criar', ocupado = false;
try { passe = localStorage.getItem('gc_passe') || localStorage.getItem('tv_passe') || ''; } catch {}
const guarda = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };

/* ---------- a amostra ---------- */
const TIPOS = [['comedia', 'Comédia'], ['novela', 'Novela'], ['romance', 'Romance'], ['suspense', 'Suspense'], ['misterio', 'Mistério'], ['superacao', 'Superação']];
const DEMO = {
  comedia: ['Reinaldo jura para a sogra que sabe assar peru. São dez da noite, e ele está pesquisando como liga o forno.', 'Ele compra o peru pronto na padaria. A sogra prova, elogia, pega um caderno e pede a receita.', 'Reinaldo inventa a receita na hora. A sogra anota tudo e avisa: domingo ela faz, para quarenta pessoas.'],
  novela: ['Na festa, dona Lúcia demite Rosa na frente de todos. Rosa tira um papel do avental e pede que o advogado leia em voz alta.', 'É a escritura da mansão, no nome de Rosa. Dona Lúcia ri, até ver a assinatura: é do marido dela, enterrado em março.', 'A data da assinatura é ontem. A campainha toca, e Rosa é a única que não se assusta.'],
  romance: ['Lia deixa um bilhete reclamando do violão do vizinho. A resposta chega por baixo da porta: qual música ela prefere?', 'Ela pede a mais difícil que conhece. Às nove da noite, ele toca inteira. Só erra o final.', 'Lia sobe para ensinar o final. Ele abre a porta com duas xícaras na mão.'],
  suspense: ['O elevador para no sétimo andar. Caio mora num prédio de seis.', 'A porta abre num corredor igual ao dele. No fim, está o tapete da casa dele.', 'Caio toca a campainha. Lá de dentro, a voz dele responde: já vai.'],
  misterio: ['Toda segunda some um livro da biblioteca de dona Ivete. Toda sexta ele volta, com uma frase sublinhada.', 'Ela põe as frases em ordem. Dão o endereço da biblioteca e uma data: amanhã.', 'O dia chega, e não falta nenhum livro. Na estante, há um a mais, com o nome dela na capa.'],
  superacao: ['Aos 58 anos, Nilza entra numa sala de aula pela primeira vez. A turma acha que ela veio limpar.', 'A primeira prova volta com nota 3. Ela prega na geladeira e escreve embaixo: começou.', 'A segunda prova é 8. O neto pede ajuda no dever, e ela puxa a cadeira.'],
};
let d = 0, tipo = 'comedia'; const demo = () => { $('dn').textContent = `Episódio ${d + 1}`; $('dt').textContent = DEMO[tipo][d]; $('db').textContent = d < 2 ? 'Ver o próximo' : 'E agora? Escrever a minha'; $('demo').style.setProperty('--p', cor(d + 1)); }; demo();
$('db').onclick = () => { if (d < 2) { d++; demo(); } else { $('nova').scrollIntoView({ behavior: 'smooth' }); $('ideia').focus({ preventScroll: true }); } };

/* ---------- escolhas ---------- */
const opcoes = (onde, nome, l) => $(onde).replaceChildren(...l.map(([v, t], i) => { const a = el('label'), r = el('input'); r.type = 'radio'; r.name = nome; r.value = v; r.checked = !i; a.append(r, t); return a; }));
opcoes('oe', 'estilo', TIPOS); opcoes('od', 'amostra', TIPOS);
// escolher o tipo na amostra já deixa o mesmo tipo marcado no pedido
$('od').onchange = (e) => { tipo = e.target.value; d = 0; demo(); document.querySelector(`#oe [value="${tipo}"]`).checked = true; };
opcoes('ov', 'visual', [['real', 'Realista'], ['animado', 'Animação 3D'], ['desenho', 'Desenho 2D']]);

async function pedir(c, x) {
  let r; try { r = await fetch(API + c, x ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ conta: passe || undefined, ...x }) } : {}); } catch { throw Error('Não consegui falar com o servidor. Confira a internet e tente de novo.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 401 && c === 'traco') sair(); throw Object.assign(Error(j.error || 'O servidor demorou demais. Tente de novo.'), { s: r.status }); } return j;
}
const gc = (x) => pedir('traco', { gancho: true, ...x });
const diz = (id, t, erro) => { $(id).textContent = t; $(id).classList.toggle('er', !!erro); };
async function copiar(b, t) { const a = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Copiado'; } catch { const x = el('textarea'); x.value = t; document.body.append(x); x.select(); const ok = document.execCommand('copy'); x.remove(); b.textContent = ok ? 'Copiado' : 'Não deu para copiar'; } setTimeout(() => { b.textContent = a; }, 1600); }

/* ---------- desenhar ---------- */
function pintar() {
  $('bent').hidden = !!eu; $('bsai').hidden = !eu; $('hero').hidden = !!eu && series.length > 0; $('minhas').hidden = !eu || !series.length;
  if (eu) $('saldo').textContent = eu.pro ? `Restam ${eu.restam} episódios neste mês.` : eu.restam ? `Restam ${eu.restam} de ${eu.limite} episódios grátis.` : 'Os episódios grátis acabaram.';
  $('nova').hidden = !!eu && !eu.pro && series.length > 0;
  $('sl').replaceChildren(...series.map((s) => { const l = el('li'), a = el('button', 'lk', `${s.titulo} (${s.eps} ${s.eps === 1 ? 'episódio' : 'episódios'})`), x = el('button', 'lk', 'Apagar'); a.type = x.type = 'button'; x.setAttribute('aria-label', 'Apagar ' + s.titulo); a.onclick = () => abrir(s.id); x.onclick = async () => { if (!confirm(`Apagar "${s.titulo}" e todos os episódios? Não dá para desfazer.`)) return; try { series = (await gc({ action: 'apagar', id: s.id })).series; if (serie?.id === s.id) { serie = null; $('serie').hidden = true; } pintar(); } catch (e) { alert(e.message); } }; l.append(a, x); return l; }));
  const p = $('pg'); p.replaceChildren();
  if (eu?.pro) { p.append(el('b', '', eu.cortesia ? 'Seu plano, de cortesia' : 'Seu plano')); if (eu.assina) { const a = el('a', 'bt', 'Cancelar pelo WhatsApp'); a.style.marginTop = '10px'; a.href = zap(`Quero cancelar a minha assinatura do Gancho. O meu e-mail é ${eu.email}`); a.target = '_blank'; a.rel = 'noopener'; p.append(a); } }
  else { const a = el('a', 'bt go', 'Assinar o Pro'); a.href = '#planos'; if (!eu) a.onclick = (e) => { e.preventDefault(); depois = () => $('planos').scrollIntoView(); porta('criar'); }; else if (loja.link) { const u = new URL(loja.link); u.searchParams.set('client_reference_id', 'gc_' + eu.id); u.searchParams.set('prefilled_email', eu.email); a.href = u.href; } else { a.href = zap(`Quero assinar o Gancho Pro. O meu e-mail é ${eu.email}`); a.target = '_blank'; a.rel = 'noopener'; } p.append(a); }
}
const zap = (t) => 'https://wa.me/5581992512747?text=' + encodeURIComponent(t);
function pintarSerie() {
  $('serie').hidden = !serie; if (!serie) return;
  $('stit').textContent = serie.titulo; $('ssin').textContent = serie.sinopse; const n = eps.length + 1;
  const l = eps.map((e) => { const b = el('button'); b.type = 'button'; b.style.setProperty('--p', cor(e.n)); b.append(el('span', '', 'Episódio ' + e.n), el('b', '', e.dados.titulo)); b.setAttribute('aria-current', e.n === aberto); b.onclick = () => { aberto = e.n; pintarSerie(); $('ep').scrollIntoView({ behavior: 'smooth', block: 'start' }); }; return b; });
  const nv = el('button', 'novo'); nv.type = 'button'; nv.disabled = ocupado; nv.append(el('span', '', 'Episódio ' + n), el('b', '', ocupado ? 'Escrevendo' : 'Escrever')); nv.onclick = () => escrever(); $('varal').replaceChildren(...l, nv); if (aberto === eps.length) $('varal').scrollLeft = 1e5;
  $('fp').hidden = false; $('bp').textContent = `Escrever o episódio ${n}`; $('bp').disabled = $('refaz').disabled = ocupado; $('refaz').hidden = !eps.length;
  $('pers').replaceChildren(...serie.personagens.map((p) => { const x = el('div'); x.append(el('b', '', p.nome), el('p', '', p.papel)); return x; }));
  const e = eps.find((x) => x.n === aberto); $('ep').replaceChildren(); if (!e) return; const D = e.dados;
  const c = el('div', 'fo'); c.style.setProperty('--p', cor(e.n)); c.append(el('h2', '', `${e.n}. ${D.titulo}`), el('p', '', D.gancho));
  const cenas = D.cenas.map((k, i) => { const x = el('div', 'cena'); x.style.setProperty('--p', cor(e.n)); x.append(el('h3', '', 'Cena ' + (i + 1)), el('p', '', k.acao)); k.falas.forEach((f) => { const q = el('p', 'fala'); q.append(el('b', '', f.quem), f.texto); x.append(q); }); const dt = el('details'), m = el('p', 'cmd', k.comando), b = el('button', '', 'Copiar o comando'); m.lang = 'en'; b.type = 'button'; b.onclick = () => copiar(b, k.comando); dt.append(el('summary', '', 'Ver o comando do vídeo'), m); x.append(b, dt); return x; });
  const f = el('div', 'cena'), leg = `${D.legenda}\n${D.hashtags.join(' ')}`, bl = el('button', '', 'Copiar a legenda'), bt = el('button', 'go', 'Copiar o episódio inteiro'), a = el('div', 'acoes'); bl.type = bt.type = 'button'; bl.onclick = () => copiar(bl, leg); bt.onclick = () => copiar(bt, inteiro(e)); a.append(bt, bl);
  f.append(el('h3', '', 'Termina assim'), el('p', '', D.suspense), el('h3', '', 'Legenda do post'), el('p', '', D.legenda), el('p', 'mut', D.hashtags.join(' ')), a); $('ep').append(c, ...cenas, f);
}
const inteiro = (e) => { const D = e.dados; return [`${serie.titulo}\nEpisódio ${e.n}: ${D.titulo}`, `Gancho: ${D.gancho}`, ...D.cenas.map((c, i) => `CENA ${i + 1}\n${c.acao}\n${c.falas.map((f) => `${f.quem}: ${f.texto}`).join('\n')}${c.falas.length ? '\n' : ''}Comando: ${c.comando}`), `Termina assim: ${D.suspense}`, `Legenda: ${D.legenda}\n${D.hashtags.join(' ')}`].join('\n\n'); };

/* ---------- ações ---------- */
async function abrir(id) { try { const x = await gc({ action: 'abrir', id }); serie = x.serie; eps = x.eps; aberto = eps.at(-1)?.n || 0; diz('sts', ''); pintarSerie(); $('serie').scrollIntoView({ behavior: 'smooth' }); } catch (e) { alert(e.message); } }
async function escrever(refazer) {
  if (ocupado || !serie) return; const id = serie.id; ocupado = true; pintarSerie(); diz('sts', refazer ? 'Reescrevendo o último episódio. Leva até um minuto.' : `Escrevendo o episódio ${eps.length + 1}. Leva até um minuto.`);
  try { const x = await gc({ action: 'episodio', id, refazer: !!refazer, quer: $('quer').value }); eu = x.eu; if (serie?.id === id) { eps = [...eps.filter((e) => e.n !== x.ep.n), x.ep]; aberto = x.ep.n; } const s = series.find((k) => k.id === id); if (s) s.eps = Math.max(s.eps, x.ep.n); $('quer').value = ''; diz('sts', ''); }
  catch (e) { diz('sts', e.message, true); if (e.s === 402) $('planos').scrollIntoView({ behavior: 'smooth' }); }
  ocupado = false; pintar(); pintarSerie();
}
$('fp').onsubmit = (e) => { e.preventDefault(); escrever(); }; $('refaz').onclick = () => { if (confirm('Refazer o último episódio? O texto atual some, e isso gasta 1 episódio do seu saldo.')) escrever(true); };
async function criar() {
  const v = (n) => document.querySelector(`[name=${n}]:checked`).value; if (ocupado) return; ocupado = true; $('bs').disabled = true; diz('stn', 'Criando os personagens e o rumo da história. Leva até um minuto.');
  try { const x = await gc({ action: 'criar', ideia: $('ideia').value, estilo: v('estilo'), visual: v('visual') }); serie = x.serie; eps = []; aberto = 0; eu = x.eu; series = x.series; $('ideia').value = ''; diz('stn', ''); ocupado = false; pintar(); pintarSerie(); $('serie').scrollIntoView({ behavior: 'smooth' }); escrever(); }
  catch (e) { diz('stn', e.message, true); ocupado = false; if (e.s === 402) $('planos').scrollIntoView({ behavior: 'smooth' }); } $('bs').disabled = false;
}
$('fs').onsubmit = (e) => { e.preventDefault(); if (!eu) { depois = criar; porta('criar'); } else criar(); };

/* ---------- conta, a mesma do ANT ---------- */
function sair() { passe = ''; guarda('gc_passe'); eu = null; series = []; serie = null; eps = []; pintar(); pintarSerie(); }
async function atualiza() { if (passe) try { const x = await gc({ action: 'eu' }); eu = x.eu; series = x.series; } catch {} pintar(); }
const TX = { criar: ['Criar conta', 'É grátis. A mesma conta vale no ANT e no Traço Vivo.', 'Criar conta', 'Já tenho conta'], login: ['Entrar', 'Use o e-mail e a senha da sua conta do Gancho, do ANT ou do Traço Vivo.', 'Entrar', 'Criar conta'], esqueci: ['Nova senha', 'Mandamos um link para o seu e-mail. Ele abre na página do ANT; depois de criar a senha, volte aqui e entre.', 'Mandar o link', 'Voltar'] };
function porta(m) { modo = m; const [t, s, b, x] = TX[m]; $('lt').textContent = t; $('ls').textContent = s; $('lb').textContent = b; $('lx').textContent = x; $('lf').textContent = ''; $('lln').hidden = $('lla').hidden = m !== 'criar'; $('llp').hidden = m === 'esqueci'; $('lp').required = m !== 'esqueci'; $('ln').required = $('la').required = m === 'criar'; $('lp').autocomplete = m === 'criar' ? 'new-password' : 'current-password'; $('lq').hidden = m !== 'login'; if (!$('dl').open) $('dl').showModal(); }
$('bent').onclick = () => { depois = null; porta('login'); }; $('bsai').onclick = sair; $('lx').onclick = () => porta(modo === 'login' ? 'criar' : 'login'); $('lq').onclick = () => porta('esqueci'); $('lc').onclick = () => $('dl').close();
$('fl').onsubmit = async (e) => { e.preventDefault(); $('lb').disabled = true; $('lf').textContent = ''; try { const x = await pedir('ant', { conta: undefined, action: modo, name: $('ln').value, email: $('le').value, password: $('lp').value, accept: $('la').checked }); if (modo === 'esqueci') $('lf').textContent = 'Se este e-mail tem conta, o link chega em alguns minutos. Olhe também o spam.'; else { passe = x.token; guarda('gc_passe', passe); $('lp').value = ''; $('dl').close(); await atualiza(); const f = depois; depois = null; f?.(); } } catch (x) { $('lf').textContent = x.message; } $('lb').disabled = false; };
pintar(); atualiza(); fetch(API + 'traco?gancho=1').then((r) => r.json()).then((x) => { loja = x; pintar(); }).catch(() => {});
