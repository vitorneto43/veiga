const $ = (i) => document.getElementById(i), API = 'https://www.clientprospect.online/api/';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
let passe = '', eu = null, loja = { link: '' }, pronto = null, depois = null, modo = 'criar', ocupado = false;
try { passe = localStorage.getItem('gc_passe') || localStorage.getItem('tv_passe') || ''; } catch {}
const guarda = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
const zap = (t) => 'https://wa.me/5581992512747?text=' + encodeURIComponent(t);

/* ---------- a amostra: os mesmos fatos, contados para cada vaga. O que está entre [ ] sai marcado ---------- */
const DEMO = [
  ['loja', 'Loja', ['[Atendimento ao cliente] no balcão, de segunda a sábado', '[Operação de caixa] e conferência no fim do dia', 'Organização da vitrine e da prateleira']],
  ['estoque', 'Estoque', ['[Recebimento de mercadoria] e conferência com a nota', '[Controle de validade] na prateleira e no depósito', 'Contagem de produtos toda semana']],
  ['escritorio', 'Escritório', ['[Planilha de vendas] atualizada todos os dias', '[Conferência de notas] dos fornecedores', 'Resposta aos clientes por telefone e mensagem']]];
const opcoes = (onde, nome, l) => $(onde).replaceChildren(...l.map(([v, t], i) => { const a = el('label'), r = el('input'); r.type = 'radio'; r.name = nome; r.value = v; r.checked = !i; a.append(r, t); return a; }));
function demo(v) { const u = el('ul'); DEMO.find((d) => d[0] === v)[2].forEach((t) => { const l = el('li'); t.split(/[[\]]/).forEach((p, i) => { if (p) l.append(i % 2 ? el('mark', '', p) : p); }); u.append(l); }); $('demo').replaceChildren(el('h3', '', 'Experiência'), el('h4', '', 'Mercadinho Bom Dia, 2022 a 2025'), u); }
opcoes('od', 'amostra', DEMO); demo('loja'); $('od').onchange = (e) => demo(e.target.value); opcoes('ol', 'lingua', [['pt', 'Português'], ['en', 'Inglês']]);

async function pedir(c, x) {
  let r; try { r = await fetch(API + c, x ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ conta: passe || undefined, ...x }) } : {}); } catch { throw Error('Não consegui falar com o servidor. Confira a internet e tente de novo.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 401 && c === 'traco') sair(); throw Object.assign(Error(j.error || 'O servidor demorou demais. Tente de novo.'), { s: r.status }); } return j;
}
const at = (x) => pedir('traco', { ats: true, ...x });
const diz = (id, t, erro) => { $(id).textContent = t; $(id).classList.toggle('er', !!erro); };
const ir = (id) => { $(id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); $(id).focus?.({ preventScroll: true }); };

$('bcom').onclick = () => { $('bcom').hidden = true; $('vcom').hidden = false; $('vcom').play().catch(() => {}); $('vcom').focus(); };

/* ---------- comparar palavras, no aparelho e sem conta ---------- */
const chapa = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const COMUNS = new Set(chapa(`a o as os um uma uns umas de do da dos das em no na nos nas por para pelo pela pelos pelas com sem sob sobre entre ate apos ante desde e ou mas nem que se como quando onde quem qual quais cujo cuja isso este esta estes estas esse essa esses essas aquele aquela ele ela eles elas nos voce voces eu meu minha seu sua seus suas nosso nossa nossos nossas lhe me te ao aos à às ser estar ter haver sera serao sao foi era tem temos possui possuir ter tenha seja sejam estao esta fazer faz pode podem poder deve devera devem ira vai vamos busca buscamos busque procuramos procura contratar contrata contratamos vaga vagas empresa empresas cargo funcao funcoes oportunidade candidato candidata candidatos candidatar profissional profissionais requisito requisitos obrigatorio obrigatorios obrigatoria desejavel desejaveis diferencial diferenciais necessario necessaria necessarios exigido experiencia experiencias conhecimento conhecimentos atividade atividades responsabilidade responsabilidades responsavel atribuicao atribuicoes principais principal area areas trabalho trabalhar atuar atuacao atuando beneficio beneficios salario salarial vale refeicao alimentacao transporte plano saude odontologico assistencia medica seguro vida bolsa auxilio remuneracao compativel mercado combinar contratacao clt pj regime horario horarios escala segunda terca quarta quinta sexta sabado domingo feira dia dias mes meses ano anos hora horas semana semanal local presencial hibrido remoto home office bairro cidade estado inicio imediato enviar envie curriculo email whatsapp interessados inscricao inscreva mais menos muito muita bem bom boa todo toda todos todas outro outra outros outras cada mesmo tambem ja ainda apenas alem etc ex exemplo conforme atraves dentro fora novo nova novos novas grande melhor alto alta nivel completo completa cursando desejado parte junto time venha fazer sobre nosso somos lider ambiente crescimento carreira desenvolvimento pessoa pessoas pessoal quais garantir realizar realizacao auxiliar apoiar apoio executar demais diversos diversas geral gerais forma tipo ensino medio superior formacao minimo minima maximo disponibilidade facilidade capacidade habilidade habilidades the and for with you your our are will have has from that this work job team role experience years skills required requirements preferred ability strong about who what they their able must including other all any not more we us an is be to of in on or as at by it`).split(/\s+/));
const raiz = (w) => { const a = w.replace(/(coes|cao|ções)$/, 'c').replace(/(mentos?|adoras?|adores?|ador)$/, '').replace(/(ando|endo|indo|aram|eram|iram|ados?|adas?|idos?|idas?|ar|er|ir)$/, '').replace(/(ais|eis|ois)$/, 'l').replace(/s$/, '').replace(/[aeio]$/, ''); return (a.length >= 3 ? a : w).slice(0, 6); };
const palavras = (t) => (t.match(/[\p{L}][\p{L}\p{N}+#.]*[\p{L}\p{N}+#]|[A-Z]\b/gu) || []);
function comparar(cv, vaga) {
  const meu = new Set(palavras(cv).map((w) => raiz(chapa(w)))), v = new Map();
  palavras(vaga).forEach((w, i) => { const c = chapa(w); if (COMUNS.has(c) || (c.length < 4 && w !== w.toUpperCase()) || c.length < 2) return; const r = raiz(c), x = v.get(r); x ? x.n++ : v.set(r, { w: w === w.toUpperCase() && w.length < 7 ? w : /\p{Lu}/u.test(w.slice(1)) ? w : w.toLowerCase(), n: 1, i }); });
  const l = [...v].map(([r, x]) => ({ ...x, tem: meu.has(r) })).sort((a, b) => b.n - a.n || a.i - b.i), pega = (t) => l.filter((x) => x.tem === t).slice(0, 14).map((x) => x.w);
  return { tem: pega(true), nao: pega(false), total: l.length, quantas: l.filter((x) => x.tem).length };
}
const salvar = () => { const d = { cv: $('cv').value, vaga: $('vaga').value, pronto }; guarda('ats_trabalho', d.cv || d.vaga || pronto ? JSON.stringify(d) : ''); $('limpa').hidden = !(d.cv || d.vaga || pronto); };
$('arq').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; diz('stc', 'Abrindo o arquivo.'); try { const t = await Arquivos.ler(f); $('cv').value = t.slice(0, 16000); $('an').textContent = f.name; diz('stc', t.length > 16000 ? 'O currículo é muito longo, e o final ficou de fora. Tire o que for mais antigo.' : 'Pronto. Confira se o texto veio certo.'); salvar(); } catch (x) { diz('stc', x.message, true); } e.target.value = ''; };
$('cv').oninput = $('vaga').oninput = () => { $('comp').hidden = true; salvar(); };
$('fc').onsubmit = (e) => {
  e.preventDefault(); const cv = $('cv').value.trim(), vaga = $('vaga').value.trim();
  if (cv.length < 150) { diz('stc', cv ? 'O currículo está muito curto. Coloque ele inteiro.' : 'Falta o seu currículo.', true); return $('cv').focus(); }
  if (vaga.length < 80) { diz('stc', vaga ? 'Cole o anúncio inteiro da vaga, com o que ela pede.' : 'Falta o anúncio da vaga.', true); return $('vaga').focus(); }
  const r = comparar(cv, vaga); diz('stc', ''); $('ct').textContent = r.nao.length ? `De ${r.total} palavras da vaga, ${r.quantas} estão no seu currículo` : 'O seu currículo já usa as palavras da vaga';
  $('pn').replaceChildren(...r.nao.map((w) => el('li', '', w))); $('ps').replaceChildren(...r.tem.map((w) => el('li', '', w))); $('cn').hidden = !r.nao.length; $('cs').hidden = !r.tem.length; $('comp').hidden = false; diz('sta', ''); ir('comp');
};
$('limpa').onclick = () => { if (!confirm('Apagar o currículo, a vaga e o resultado deste aparelho?')) return; $('cv').value = $('vaga').value = ''; pronto = null; $('comp').hidden = true; $('an').textContent = 'Abrir um PDF, Word ou texto'; diz('stc', ''); salvar(); pintarPronto(); };

/* ---------- adaptar ---------- */
async function adaptar() {
  if (ocupado) return; if (!eu) { depois = adaptar; return porta('criar'); }
  if (!eu.restam) { diz('sta', eu.pro ? 'Os currículos deste mês acabaram.' : 'Os seus 2 currículos grátis acabaram.', true); return ir('planos'); }
  ocupado = true; $('ba').disabled = true; diz('sta', 'Lendo a vaga e reescrevendo o currículo. Leva até um minuto.'); const lingua = document.querySelector('[name=lingua]:checked').value;
  try { const x = await at({ action: 'adaptar', cv: $('cv').value, vaga: $('vaga').value, lingua }); eu = x.eu; pronto = { texto: x.curriculo, conferir: x.conferir, comparacao: x.comparacao, lingua }; diz('sta', ''); editando(false); salvar(); pintar(); pintarPronto(); ir('pronto'); }
  catch (e) { diz('sta', e.message, true); if (e.s === 402) ir('planos'); }
  ocupado = false; $('ba').disabled = false;
}
$('ba').onclick = adaptar;
// "# " seção, "## " emprego ou curso, "- " item. A primeira linha é o nome
const linhas = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean).map((l, i) => (l.startsWith('## ') ? ['item', l.slice(3)] : l.startsWith('# ') ? [i ? 'secao' : 'nome', l.slice(2)] : l.startsWith('- ') ? ['ponto', l.slice(2)] : [i ? 'texto' : 'nome', l]));
function pintarPronto() {
  $('pronto').hidden = !pronto; if (!pronto) return; const f = $('folha'); f.replaceChildren(); f.lang = pronto.lingua === 'en' ? 'en' : 'pt-BR'; let u = null;
  for (const [t, s] of linhas(pronto.texto)) { if (t === 'ponto') { if (!u) f.append(u = el('ul')); u.append(el('li', '', s)); } else { u = null; f.append(el({ nome: 'h2', secao: 'h3', item: 'h4', texto: 'p' }[t], '', s)); } }
  const c = pronto.conferir || []; $('av').hidden = !c.length; if (c.length) $('av').replaceChildren(el('b', '', 'Confira antes de enviar. '), `Isto não estava igual no seu currículo original: ${c.join(', ')}.`);
  const k = pronto.comparacao; $('cmp').hidden = !k; if (k) { $('cg').textContent = 'O que a vaga pede' + (k.cargo ? `: ${k.cargo}` : ''); $('ped').replaceChildren(...k.itens.map((i) => { const l = el('li'); l.append(el('b', '', i.pede), el('b', 's' + (i.tem === 'nao' ? ' n' : ''), { sim: '✓ Seu currículo mostra', parte: 'Mostra em parte', nao: '✕ Não aparece' }[i.tem])); if (i.prova) { const p = el('p'); p.append(el('mark', '', i.prova)); l.append(p); } if (i.pergunta) l.append(el('p', '', i.pergunta)); return l; })); if (k.itens.some((i) => i.pergunta)) { const l = el('li'); l.append(el('p', 'mut', 'Se já fez alguma dessas, escreva no currículo original e adapte de novo.')); $('ped').append(l); } }
}
function editando(s) { $('ed').hidden = !s; $('folha').hidden = s; $('be').textContent = s ? 'Ver como ficou' : 'Editar o texto'; if (s) { $('ed').value = pronto.texto; $('ed').focus(); } }
$('be').onclick = () => { editando($('ed').hidden); pintarPronto(); }; $('ed').oninput = () => { pronto.texto = $('ed').value; salvar(); };
const nome = () => 'Curriculo ' + ((linhas(pronto.texto)[0]?.[1] || '').replace(/[^\p{L}\p{N} ]/gu, '').trim().slice(0, 50));
$('bw').onclick = () => { const a = el('a'); a.href = URL.createObjectURL(Arquivos.criarWord(linhas(pronto.texto), pronto.lingua)); a.download = nome().trim() + '.docx'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
$('bp').onclick = () => { editando(false); pintarPronto(); const t = document.title; document.title = nome(); window.print(); document.title = t; };
$('bx').onclick = async () => { const b = $('bx'), t = pronto.texto.replace(/^##? /gm, ''); try { await navigator.clipboard.writeText(t); b.textContent = 'Copiado'; } catch { b.textContent = 'Não deu para copiar'; } setTimeout(() => { b.textContent = 'Copiar'; }, 1600); };

/* ---------- conta, a mesma do ANT, e plano ---------- */
function pintar() {
  $('bent').hidden = !!eu; $('bsai').hidden = !eu;
  $('saldo').textContent = !eu ? 'Os 2 primeiros são grátis, sem cartão.' : eu.pro ? `Restam ${eu.restam} currículos neste mês.` : eu.restam ? `Restam ${eu.restam} de ${eu.limite} currículos grátis.` : 'Os currículos grátis acabaram.';
  const p = $('pg'); p.replaceChildren();
  if (eu?.pro) { p.append(el('b', '', eu.cortesia ? 'Seu plano, de cortesia' : 'Seu plano')); if (eu.assina) { const a = el('a', 'bt', 'Cancelar pelo WhatsApp'); a.style.marginTop = '10px'; a.href = zap(`Quero cancelar a minha assinatura do ATS Inteligente. O meu e-mail é ${eu.email}`); a.target = '_blank'; a.rel = 'noopener'; p.append(a); } return; }
  const a = el('a', 'bt go', 'Assinar o Candidato'); a.href = '#planos';
  if (!eu) a.onclick = (e) => { e.preventDefault(); depois = () => ir('planos'); porta('criar'); };
  else if (loja.link) { const u = new URL(loja.link); u.searchParams.set('client_reference_id', 'ats_' + eu.id); u.searchParams.set('prefilled_email', eu.email); a.href = u.href; }
  else { a.href = zap(`Quero assinar o plano Candidato do ATS Inteligente. O meu e-mail é ${eu.email}`); a.target = '_blank'; a.rel = 'noopener'; }
  p.append(a);
}
function sair() { passe = ''; guarda('gc_passe'); eu = null; pintar(); }
async function atualiza() { if (passe) try { eu = (await at({ action: 'eu' })).eu; } catch {} pintar(); }
const TX = { criar: ['Criar conta', 'É grátis. A mesma conta vale no ANT, no Gancho e no Traço Vivo.', 'Criar conta', 'Já tenho conta'], login: ['Entrar', 'Use o e-mail e a senha da sua conta do ATS, do ANT, do Gancho ou do Traço Vivo.', 'Entrar', 'Criar conta'], esqueci: ['Nova senha', 'Mandamos um link para o seu e-mail. Ele abre na página do ANT; depois de criar a senha, volte aqui e entre.', 'Mandar o link', 'Voltar'] };
function porta(m) { modo = m; const [t, s, b, x] = TX[m]; $('lt').textContent = t; $('ls').textContent = s; $('lb').textContent = b; $('lx').textContent = x; $('lf').textContent = ''; $('lln').hidden = $('lla').hidden = m !== 'criar'; $('llp').hidden = m === 'esqueci'; $('lp').required = m !== 'esqueci'; $('ln').required = $('la').required = m === 'criar'; $('lp').autocomplete = m === 'criar' ? 'new-password' : 'current-password'; $('lq').hidden = m !== 'login'; if (!$('dl').open) $('dl').showModal(); }
$('bent').onclick = () => { depois = null; porta('login'); }; $('bsai').onclick = sair; $('lx').onclick = () => porta(modo === 'login' ? 'criar' : 'login'); $('lq').onclick = () => porta('esqueci'); $('lc').onclick = () => $('dl').close();
$('fl').onsubmit = async (e) => { e.preventDefault(); $('lb').disabled = true; $('lf').textContent = ''; try { const x = await pedir('ant', { conta: undefined, action: modo, name: $('ln').value, email: $('le').value, password: $('lp').value, accept: $('la').checked }); if (modo === 'esqueci') $('lf').textContent = 'Se este e-mail tem conta, o link chega em alguns minutos. Olhe também o spam.'; else { passe = x.token; guarda('gc_passe', passe); $('lp').value = ''; $('dl').close(); await atualiza(); const f = depois; depois = null; f?.(); } } catch (x) { $('lf').textContent = x.message; } $('lb').disabled = false; };

try { const d = JSON.parse(localStorage.getItem('ats_trabalho') || '{}'); $('cv').value = d.cv || ''; $('vaga').value = d.vaga || ''; if (typeof d.pronto?.texto === 'string') pronto = d.pronto; } catch {}
salvar(); pintar(); pintarPronto(); atualiza(); fetch(API + 'traco?ats=1').then((r) => r.json()).then((x) => { loja = x; pintar(); }).catch(() => {});
