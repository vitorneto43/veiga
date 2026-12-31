// Aba "Game Hive" do painel do dono: aprovar jogos, ver avisos e ligar a cobrança. Usa as funções do painel.html ($, el, bt, din, dia, token...).
(() => {
  const U = 'https://www.clientprospect.online/api/traco', S = '/gamehive/'; let H = null, lendo = false;
  const foto = i => i.startsWith('/') ? S + i.slice(1) : `${U}?hive=img&s=${i}`, R = c => din(c / 100, 'brl');
  async function pede(x) { let r; try { r = await fetch(U, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify({ hive: true, ...x }) }); } catch { throw new Error('Não consegui falar com o servidor. Tente de novo.'); } const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Erro no servidor. Tente de novo.'); return j; }
  const caixa = (t, ...x) => { const b = el('section', 'box'); if (t) b.append(el('h2', '', t)); b.append(...x); return b; };
  let recado = ''; async function faz(x, ok) { try { H = await pede(x); recado = ok || ''; } catch (e) { recado = e.message; } desenha(); }
  const campo = (t, i) => { const l = el('label', '', t); l.append(i); return l; };
  const link = (t, h, c) => { const a = el('a', c || 'bt', t); a.href = h; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
  const CAMPOS = [['frase', 'Frase'], ['texto', 'Texto'], ['estudio', 'Estúdio']];

  function analise(j) {
    const d = j.proposta || j.dados, k = el('div', 'fn-ficha'), m = el('textarea'), r = el('div', 'row'), g = el('div', 'row');
    k.append(el('h3', 'fn-h', d.titulo + (j.proposta ? ' (mudança)' : '')), el('p', 'muted', [j.email || 'sem conta', dia(j.criado)].join(' • '))); CAMPOS.forEach(([c, t]) => { const p = el('p', '', `${t}: ${d[c]}`); p.style.whiteSpace = 'pre-line'; k.append(p); });
    k.append(el('p', 'muted', `Idade: ${d.idade}. Compras no jogo: ${d.compras ? 'sim' : 'não'}. Preço: ${d.preco === null ? 'ver na loja' : d.preco ? R(d.preco) : 'grátis'}.`));
    [d.capa, ...d.telas].forEach(i => { const a = link('', foto(i), 'x'), g1 = el('img'); g1.src = foto(i); g1.alt = 'Imagem do jogo'; g1.style.cssText = 'width:150px;border-radius:8px;display:block'; a.append(g1); g.append(a); }); k.append(g); d.links.forEach(u => k.append(link(u, u, 'fn-link'))); if (d.video) k.append(link('Ver o vídeo', 'https://youtu.be/' + d.video, 'fn-link'));
    m.rows = 2; m.maxLength = 400; m.placeholder = 'Ex.: as imagens não são do jogo rodando';
    r.append(bt(j.proposta ? 'Aprovar a mudança' : j.pago || j.fundador || j.brinde ? 'Aprovar e publicar' : 'Aprovar', () => faz({ action: 'dono:decidir', id: j.id, ok: true }, 'Feito. A pessoa foi avisada por e-mail.'), 'go'), bt('Recusar', () => faz({ action: 'dono:decidir', id: j.id, ok: false, motivo: m.value }, 'Recusado. A pessoa recebe o motivo.')));
    k.append(campo('Motivo, se for recusar', m), r); return k;
  }
  const EST = { analise: 'em análise', aprovado: 'esperando pagamento', ar: 'no ar', recusado: 'recusado' };
  function desenha() {
    const k = $('aba-hive'); if (!H) { k.replaceChildren(caixa('', vazio(recado || 'Abrindo o Game Hive.'))); return; }
    const fila = H.jogos.filter(j => j.estado === 'analise' || j.proposta), ar = H.jogos.filter(j => j.estado === 'ar'), total = H.compras.reduce((s, c) => s + c.centavos, 0), x = [];
    if (recado) { const p = el('p', '', recado); p.setAttribute('role', 'status'); x.push(p); }
    const t = el('section', 'tiles'); [['Para você olhar', fila.length], ['Jogos no ar', ar.length], ['Esperando pagamento', H.jogos.filter(j => j.estado === 'aprovado').length], ['Recebido', R(total)]].forEach(([n, v]) => { const b = el('div', 'box'); b.append(el('span', '', n), el('b', '', v)); t.append(b); }); x.push(t);
    x.push(caixa('Aprovar jogos', ...(fila.length ? fila.map(analise) : [vazio('Nenhum jogo esperando. Quando alguém enviar, aparece aqui.')])));
    if (H.conversas?.length) x.push(caixa('Mensagens sobre os seus jogos', ...H.conversas.map(c => { const it = el('div', 'fn-ficha'), i = el('textarea'); i.rows = 2; i.maxLength = 1500; it.append(el('h3', 'fn-h', `${c.com}, sobre ${c.titulo}`)); c.recados.slice(-8).forEach(r => { const p = el('p', '', `${r.meu ? 'Você' : c.com}: ${r.texto}`); p.style.whiteSpace = 'pre-line'; it.append(p, el('p', 'muted', dia(r.em))); });
      if (c.fechada) it.append(el('p', 'muted', 'Conversa encerrada.')); else it.append(campo('Sua resposta', i), bt('Responder', () => faz({ action: 'dono:falar', id: c.id, texto: i.value }, 'Resposta enviada. A pessoa foi avisada por e-mail.'), 'go')); return it; })));
    if (H.notas?.length) x.push(caixa('Avaliações com texto', ...H.notas.map(n => { const it = el('div', 'item'), a = el('div'); a.append(el('b', '', `${n.titulo}: ${n.bom ? 'recomenda' : 'não recomenda'}`), el('p', '', n.texto), el('p', 'muted', dia(n.em))); it.append(a, bt('Apagar o texto', () => faz({ action: 'dono:nota', id: n.jogo, quem: n.quem }, 'Texto apagado. O voto continua valendo.'))); return it; })));
    if (H.denuncias.length) x.push(caixa('Avisos de problema', ...H.denuncias.map(d => { const it = el('div', 'item'), a = el('div'), r = el('div', 'row'); a.append(el('b', '', d.titulo), el('p', '', d.texto), el('p', 'muted', dia(d.em))); r.append(link('Ver o jogo', S + 'jogo/?s=' + d.slug), bt('Resolvido', () => faz({ action: 'dono:denuncia', id: d.id }))); it.append(a, r); return it; })));
    const cob = caixa('Cobrança', el('p', 'muted', 'Crie na Stripe três links de pagamento único, com estes valores exatos, e cole aqui. Enquanto um link estiver vazio, o botão dele não aparece no site.'));
    [['publicar', `Publicar: ${R(H.precos.publicar)}`], ['sete', `Impulsionar 7 dias: ${R(H.precos.sete)}`], ['trinta', `Impulsionar 30 dias: ${R(H.precos.trinta)}`], ['vagas', 'Jogos que podem entrar de graça, um por pessoa (0 = todo mundo paga)']].forEach(([c, n]) => { const f = el('form', 'fn-form'), i = el('input'), g = el('button', '', 'Guardar'); i.value = c === 'vagas' ? H.ajustes.vagas : H.ajustes.links[c]; i.placeholder = c === 'vagas' ? '0' : 'https://buy.stripe.com/...'; f.append(campo(n, i), g); f.onsubmit = e => { e.preventDefault(); faz({ action: 'dono:ajuste', key: c, value: i.value }, 'Guardado.'); }; cob.append(f); }); x.push(cob);
    x.push(caixa('Todos os jogos', ...(H.jogos.length ? H.jogos.map(j => { const it = el('div', 'item'), a = el('div'), r = el('div', 'row'), imp = j.destaque_ate && new Date(j.destaque_ate) > new Date(); a.append(el('b', '', j.dados.titulo), el('p', 'muted', [EST[j.estado], j.brinde || j.fundador ? 'grátis' : '', imp ? 'impulsionado até ' + dia(j.destaque_ate) : '', `${j.vistos} viram e ${j.foram} foram para a loja em 14 dias`].filter(Boolean).join(' • ')));
      if (j.estado === 'ar') { const tira = bt('Tirar do ar', () => { if (tira.dataset.ok) return; tira.dataset.ok = 1; const i = el('input'); i.placeholder = 'Motivo'; i.setAttribute('aria-label', 'Motivo'); r.replaceChildren(i, bt('Tirar mesmo', () => faz({ action: 'dono:tirar', id: j.id, motivo: i.value }, 'Saiu do ar.'))); i.focus(); }); r.append(link('Ver', S + 'jogo/?s=' + j.slug), imp && !j.dono ? bt('Tirar de cartaz', () => faz({ action: 'dono:cartaz', id: j.id, dias: 0 }, 'Saiu de cartaz.')) : bt('Pôr em cartaz por 7 dias, de graça', () => faz({ action: 'dono:cartaz', id: j.id, dias: 7 }, 'Em cartaz por 7 dias.')), tira); } it.append(a, r); return it; }) : [vazio('Nenhum jogo ainda.')])));
    k.replaceChildren(...x);
  }
  window.lerHive = async () => { if (lendo) return; lendo = true; recado = ''; if (!H) desenha(); await faz({ action: 'dono:ler' }); lendo = false; };
})();
