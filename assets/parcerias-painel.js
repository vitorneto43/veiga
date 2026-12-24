// Aba "Parcerias" do painel do dono. Usa as funções do painel.html ($, el, bt, din, dia, token...).
(() => {
  const URL_P = 'https://www.clientprospect.online/api/parceria'; let P = null, lendo = false;
  const R = c => din(c.cents / 100, c.currency), soma = l => { const s = {}; l.forEach(c => { s[c.currency] = (s[c.currency] || 0) + c.cents; }); return Object.entries(s).sort().map(([m, v]) => din(v / 100, m)).join(' + ') || din(0, 'brl'); };
  const PIX = { celular: 'Celular', email: 'E-mail', cpf: 'CPF', cnpj: 'CNPJ', aleatoria: 'Chave aleatória' };
  async function api2(dados) {
    let r; try { r = await fetch(URL_P, { method: dados ? 'POST' : 'GET', headers: { ...(dados ? { 'content-type': 'application/json' } : {}), authorization: 'Bearer ' + token }, body: dados ? JSON.stringify(dados) : undefined }); }
    catch { throw new Error('Não consegui falar com o servidor. Verifique a internet e tente de novo.'); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Erro no servidor. Tente de novo.'); return j;
  }
  const dizer = (t, erro) => { $('pMsg').className = erro ? 'err' : ''; $('pMsg').textContent = t || ''; };
  async function fazer(dados, ok) { try { const r = await api2(dados); await ler(); dizer(r.aviso || ok || ''); return r; } catch (e) { dizer(e.message, true); } }
  const zap = n => { const d = String(n).replace(/\D/g, ''); return d.length <= 11 ? '55' + d : d; };
  const linkZap = (t, n, msg) => { const a = el('a', 'bt', t); a.href = `https://wa.me/${zap(n)}?text=${encodeURIComponent(msg)}`; a.target = '_blank'; a.rel = 'noopener'; return a; };
  const certeza = (t, t2, f, c) => { const b = bt(t, () => { if (b.dataset.ok) f(); else { b.dataset.ok = 1; b.textContent = t2; } }, c); return b; };

  async function ler() { P = await api2(); desenhaP(); }
  function desenhaP() {
    const livre = c => Date.now() - new Date(c.paid_at) >= P.rules.hold * 864e5, ref = Object.fromEntries(P.refs.map(r => [r.id, r])), par = Object.fromEntries(P.partners.map(p => [p.id, p]));
    const abertas = P.commissions.filter(c => c.status === 'aberta'), pagar = abertas.filter(livre), duvida = P.refs.filter(r => r.status === 'conferir'), devol = P.commissions.filter(c => c.status === 'paga' && c.note);
    const alertas = new Set(pagar.map(c => c.partner_id)).size + duvida.length + devol.length;
    document.querySelector('[data-aba=parcerias]').textContent = alertas ? `Parcerias (${alertas})` : 'Parcerias';
    $('pTiles').replaceChildren(...[['Pagar agora', soma(pagar)], ['Liberando em até 7 dias', soma(abertas.filter(c => !livre(c)))], ['Clientes por indicação', P.refs.filter(r => r.status === 'cliente').length], ['Parceiros', P.partners.length]].map(([n, v]) => { const b = el('div', 'box'); b.append(el('span', '', n), el('b', '', v)); return b; }));

    const grupos = [...new Set(pagar.map(c => c.partner_id))].map(id => [par[id], pagar.filter(c => c.partner_id === id)]);
    $('pPagar').replaceChildren(...(grupos.length ? grupos.map(([p, l]) => {
      const it = el('div', 'item'), a = el('div'), b = el('div', 'row');
      a.append(el('b', '', `${soma(l)} para ${p.name}`)); l.forEach(c => a.append(el('p', '', `${R(c)}: ${ref[c.ref_id]?.customer_name || ref[c.ref_id]?.company}, ${c.product}. Pagou ${din(c.paid_cents / 100, c.currency)} em ${dia(c.paid_at)}.`)));
      if (p.pix_key) { a.append(el('p', '', `Pix (${PIX[p.pix_type]}): ${p.pix_key}, em nome de ${p.pix_name}`));
        if (Date.now() - new Date(p.pix_changed) < 7 * 864e5) a.append(el('p', 'err', `⚠️ Esta chave Pix foi cadastrada ou trocada em ${dia(p.pix_changed)}. Confirme com o parceiro antes de pagar.`));
        const cp = bt('Copiar chave Pix', async () => { try { await navigator.clipboard.writeText(p.pix_key); cp.textContent = 'Copiada'; } catch { cp.textContent = 'Não consegui copiar'; } }); b.append(cp);
        b.append(certeza('Já fiz o Pix', `Confirmar ${soma(l)}?`, async () => { const r = await fazer({ action: 'pagas', ids: l.map(c => c.id) }); if (r) { dizer(`Marcado como pago: ${soma(l)} para ${p.name}. `); $('pMsg').append(linkZap('Avisar o parceiro', p.whatsapp, `Olá, ${p.name.split(' ')[0]}! Fiz o Pix da sua comissão da Veiga Softwares: ${soma(l)}. Obrigado pela parceria!`)); } }, 'go'));
      } else { a.append(el('p', 'err', 'Este parceiro ainda não cadastrou a chave Pix.')); b.append(linkZap('Pedir a chave', p.whatsapp, `Olá, ${p.name.split(' ')[0]}! Você tem ${soma(l)} de comissão para receber da Veiga Softwares. Cadastre a sua chave Pix em https://www.veigasoftwares.com.br/parceiros/`)); }
      it.append(a, b); return it;
    }) : [vazio('Nenhuma comissão para pagar agora.')]));

    $('pDuvidaBox').hidden = !duvida.length && !devol.length;
    $('pDuvida').replaceChildren(...duvida.map(r => { const it = el('div', 'item'), a = el('div'), b = el('div', 'row'), p = par[r.partner_id];
      a.append(el('b', '', `${r.company} é o cliente ${r.customer_name}?`), el('p', '', `${p.name} indicou para ${r.product} em ${dia(r.created_at)}.`), el('p', 'err', r.reason), el('p', 'muted', ['Contato indicado:', r.contact, r.whatsapp, r.email, r.doc].filter(Boolean).join(' ')));
      b.append(bt('Sim, é ele', () => fazer({ action: 'decidir', id: r.id, sim: true }, 'Indicação confirmada.'), 'go'), bt('Não é', () => fazer({ action: 'decidir', id: r.id, sim: false }, 'Indicação recusada.'))); it.append(a, b); return it; }),
      ...devol.map(c => { const it = el('div', 'item'), a = el('div'); a.append(el('b', '', `${R(c)} pagos a ${par[c.partner_id].name}`), el('p', 'err', c.note), el('p', 'muted', `${ref[c.ref_id]?.company}, ${c.product}`)); it.append(a); return it; }));

    $('pVar').replaceChildren(...P.products.map(x => { const s = P.scans.find(y => y.product === x), p = el('p', s && !s.ok ? 'err' : '');
      p.style.margin = '4px 0'; p.textContent = !s ? `${x}: ainda não conferido.` : s.ok ? `✓ ${x}: conferido em ${new Date(s.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : `⚠️ ${x}: não consegui conferir (${s.error}).`; return p; }));

    const ST = { indicada: 'Esperando assinar', conferir: 'Para conferir', cliente: 'Cliente', recusada: 'Recusada' };
    $('pRefs').replaceChildren(...(P.refs.length ? P.refs.map(r => { const it = el('div', 'item'), a = el('div'), b = el('div', 'row'), p = par[r.partner_id], velha = r.status === 'indicada' && Date.now() - new Date(r.created_at) > P.rules.window * 864e5;
      a.append(el('b', '', `${r.company} • ${r.product}`), el('p', '', `Indicação de ${p.name} em ${dia(r.created_at)}${r.origin === 'link' ? ', pelo link' : r.origin === 'busca' ? ', pela busca' : ''}. ${velha ? 'Prazo terminou' : ST[r.status]}${r.customer_name && r.status === 'cliente' ? ': ' + r.customer_name : ''}.`), el('p', 'muted', [r.contact, r.whatsapp, r.email, r.doc, r.note].filter(Boolean).join(' • ')));
      if (r.status === 'recusada' && r.reason) a.append(el('p', 'muted', r.reason));
      if (r.whatsapp && r.status === 'indicada') b.append(linkZap('Chamar', r.whatsapp, `Olá! Aqui é o Vitor, da Veiga Softwares. ${p.name.split(' ')[0]} me passou o seu contato porque a ${r.company} pode se interessar pelo ${r.product}. Posso te mostrar como funciona?`));
      if (!P.commissions.some(c => c.ref_id === r.id)) b.append(certeza('Apagar', 'Apagar mesmo?', () => fazer({ action: 'apagarIndicacao', id: r.id }, 'Indicação apagada.')));
      it.append(a, b); return it; }) : [vazio('As indicações dos parceiros aparecem aqui.')]));

    $('pParc').replaceChildren(...(P.partners.length ? P.partners.map(p => { const it = el('div', 'item'), a = el('div'), b = el('div', 'row'), l = P.commissions.filter(c => c.partner_id === p.id && c.status === 'paga');
      a.append(el('b', '', p.name + (p.active ? '' : ' (pausado)')), el('p', '', [p.whatsapp, p.email, p.city].filter(Boolean).join(' • ')), el('p', 'muted', `${P.refs.filter(r => r.partner_id === p.id).length} indicações, ${P.refs.filter(r => r.partner_id === p.id && r.status === 'cliente').length} clientes. Já recebeu ${soma(l)}.`)); const w = (P.work || []).find(x => x.partner_id === p.id); if (w?.called) a.append(el('p', 'muted', `Na busca, chamou ${w.called} empresas e ${w.answered} responderam. Última em ${dia(w.last)}.`));
      b.append(linkZap('WhatsApp', p.whatsapp, `Olá, ${p.name.split(' ')[0]}! Aqui é o Vitor, da Veiga Softwares.`), certeza('Nova senha', 'Criar senha nova?', async () => { const r = await fazer({ action: 'novaSenha', id: p.id }); if (r) dizer(`Senha nova de ${p.name}: ${r.senha} . Mande só para o WhatsApp dele. Ela não aparece de novo.`); }), bt(p.active ? 'Pausar' : 'Ativar', () => fazer({ action: 'parceiroAtivo', id: p.id, active: !p.active }))); it.append(a, b); return it; }) : [vazio('Divulgue veigasoftwares.com.br/parceiros para chamar os primeiros parceiros.')]));

    const feitas = P.commissions.filter(c => c.status !== 'aberta' || !livre(c));
    $('pHist').replaceChildren(...(feitas.length ? feitas.slice(0, 300).map(c => { const it = el('div', 'item'), a = el('div'), b = el('div', 'row'), lib = new Date(new Date(c.paid_at).getTime() + P.rules.hold * 864e5);
      a.append(el('b', '', `${R(c)} • ${par[c.partner_id].name}`), el('p', 'muted', `${ref[c.ref_id]?.company}, ${c.product}. ${c.status === 'paga' ? 'Pix em ' + dia(c.settled_at) : c.status === 'cancelada' ? 'Cancelada. ' + (c.note || '') : 'Libera em ' + dia(lib)}`));
      if (c.status === 'paga') b.append(certeza('Desfazer', 'O Pix não foi feito?', () => fazer({ action: 'desfazer', ids: [c.id] }, 'Voltou para a lista de pagar.')));
      if (c.status === 'aberta') b.append(certeza('Cancelar', 'Cancelar comissão?', () => fazer({ action: 'cancelar', id: c.id }, 'Comissão cancelada.'))); it.append(a, b); return it; }) : [vazio('Nenhum pagamento ainda.')]));
  }
  async function varrer(forcar) {
    if (lendo) return; lendo = true; $('pBt').disabled = true;
    try { await ler(); const t = P.scans.filter(s => s.product).map(s => +new Date(s.at)), velho = t.length < 3 || Date.now() - Math.min(...t) > 30 * 6e4;
      if (forcar || velho) { if (forcar) dizer('Conferindo os pagamentos em cada software...'); await api2({ action: 'varrer' }); await ler(); if (forcar) dizer('Pronto, tudo conferido.'); } } catch (e) { dizer(e.message, true); }
    $('pBt').disabled = false; lendo = false;
  }
  $('pBt').onclick = () => varrer(true);
  window.lerParcerias = () => varrer(false);
  if (D) window.lerParcerias(); // o painel abriu antes deste arquivo
})();
