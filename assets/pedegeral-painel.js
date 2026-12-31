// Aba "Pede Geral" do painel do dono: os armazéns, quem pagou e os botões de liberar e tirar do ar.
(() => {
  window.lerPedecana = async (x = { action: 'dono:ler' }) => {
    const k = $('aba-pedecana'), b = el('section', 'box'); let j; try { const r = await fetch('https://www.clientprospect.online/api/traco', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify({ pedecana: true, ...x }) }); j = await r.json(); if (!r.ok) throw new Error(j.error); } catch (e) { b.append(el('p', 'err', e.message || 'Não consegui falar com o servidor.')); return k.replaceChildren(b); }
    b.append(el('h2', '', 'Sites do Pede Geral'), el('p', 'muted', `${j.lojas.length} ${j.lojas.length === 1 ? 'site montado' : 'sites montados'}, ${j.pagantes} ${j.pagantes === 1 ? 'pagante' : 'pagantes'}.`));
    for (const o of j.lojas) {
      const it = el('div', 'item'), a = el('div'), r = el('div', 'row'), noar = o.pago && o.completo && o.ligado && !o.suspenso, link = (t, h) => { const v = el('a', 'bt', t); v.href = h; v.target = '_blank'; v.rel = 'noopener'; return v; };
      a.append(el('b', '', `${o.nome}${o.bairro ? ', ' + o.bairro : ''}${o.cidade ? ', ' + o.cidade : ''}`), el('p', 'muted', [o.ramo, o.email || 'sem conta', dia(o.em), o.itens + ' produtos', `${o.vistos} visitas e ${o.pedidos} pedidos em 30 dias`, o.assina ? 'assina pela Stripe' : o.pago ? (o.ate ? 'pago até ' + dia(o.ate) : 'cortesia') : 'não pagou', o.suspenso ? 'fora do ar por você' : noar ? 'no ar' : !o.completo ? 'falta preencher' : !o.pago ? 'fora do ar' : 'desligado pelo dono'].filter(Boolean).join(' • ')));
      r.append(...(noar ? [link('Ver', '/pedegeral/?a=' + o.slug)] : []), ...(o.whats ? [link('WhatsApp', 'https://wa.me/' + o.whats)] : []), ...(o.assina ? [] : [bt('Recebi: pôr no ar por 31 dias', () => window.lerPedecana({ action: 'dono:liberar', id: o.id }))]), bt(o.suspenso ? 'Liberar' : 'Tirar do ar', () => window.lerPedecana({ action: 'dono:suspender', id: o.id, valor: !o.suspenso }))); it.append(a, r); b.append(it);
    }
    k.replaceChildren(b);
  };
})();
