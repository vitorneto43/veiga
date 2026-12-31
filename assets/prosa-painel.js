// Aba "New BOT Now" do painel do dono: quais bots estão no ar e o botão de tirar do ar quem quebra as regras.
(() => {
  window.lerProsa = async (x = { action: 'dono:ler' }) => {
    const k = $('aba-prosa'), b = el('section', 'box'); let j; try { const r = await fetch('https://www.clientprospect.online/api/traco', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify({ prosa: true, ...x }) }); j = await r.json(); if (!r.ok) throw new Error(j.error); } catch (e) { b.append(el('p', 'err', e.message || 'Não consegui falar com o servidor.')); return k.replaceChildren(b); }
    b.append(el('h2', '', 'Bots do New BOT Now'), el('p', 'muted', `${j.bots.length} ${j.bots.length === 1 ? 'bot criado' : 'bots criados'}, ${j.pagantes} ${j.pagantes === 1 ? 'pagante' : 'pagantes'}.`));
    for (const o of j.bots) { const it = el('div', 'item'), a = el('div'), v = el('a', 'bt', 'Ver'), r = el('div', 'row'); v.href = '/newbotnow/conversa/?b=' + o.slug; v.target = '_blank'; v.rel = 'noopener'; a.append(el('b', '', `${o.nome}, ${o.empresa}`), el('p', 'muted', [o.email || 'sem conta', dia(o.em), o.conversas === 1 ? '1 conversa' : o.conversas + ' conversas', o.pago ? (o.assina ? 'assina pela Stripe' : 'pago até ' + dia(o.ate)) : 'não pagou', o.suspenso ? 'fora do ar por você' : !o.pago ? 'fora do ar' : o.ligado ? 'no ar' : 'desligado pelo dono'].join(' • '))); r.append(...(o.pago ? [v] : []), ...(o.assina ? [] : [bt('Recebi: pôr no ar por 31 dias', () => window.lerProsa({ action: 'dono:liberar', id: o.id }))]), bt(o.suspenso ? 'Liberar' : 'Tirar do ar', () => window.lerProsa({ action: 'dono:suspender', id: o.id, valor: !o.suspenso }))); it.append(a, r); b.append(it); }
    k.replaceChildren(b);
  };
})();
