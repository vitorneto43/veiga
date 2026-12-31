// Pesquisa pública "dá para entender?". Usada em /opiniao/ e, sozinha, nos simuladores depois que a pessoa testou.
// Cada toque é enviado na hora: quem para no meio também conta. Sem nome, sem cookies.
window.VEIGA_OPINIAO = (() => {
  const API = 'https://www.clientprospect.online/api/veiga', F = window.VEIGA_FUNIS;
  let dono = false; try { dono = !!localStorage.getItem('vg_dono'); } catch {} // o dono testando não conta
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const manda = d => dono ? Promise.resolve(true) : fetch(API, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }).then(r => r.ok, () => false);
  const marca = p => { try { localStorage.setItem('vg_op_' + F[p].slug, '1'); } catch {} };
  const ja = p => { try { return !!localStorage.getItem('vg_op_' + F[p].slug); } catch { return false; } };
  const mistura = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

  function perguntas(caixa, p, fim) {
    const f = F[p], r = { action: 'opiniao', product: p }, nomes = Object.keys(F).filter(x => x !== p);
    const outros = mistura(nomes).slice(0, 2).map(x => [F[x].explica, { understood: false }]);
    const passos = [
      ['O que você acha que isso faz?', [...mistura([[f.explica, { understood: true }], ...outros]), ['Não entendi', { understood: false }]]],
      [f.eh, [['Sim', { target: true }], ['Não', { target: false }]]],
      ['Você precisa disso hoje?', [['Sim', { needs: true }], ['Não', { needs: false }]]],
      ['Quanto você pagaria por mês?', [['Nada', { price: 'nada' }], ['Até R$ 30', { price: 'ate30' }], ['De R$ 30 a R$ 100', { price: 'ate100' }], ['Mais de R$ 100', { price: 'mais100' }]]]
    ];
    let i = 0;
    const tela = () => {
      caixa.replaceChildren(); if (i === passos.length) return ultima();
      const [q, ops] = passos[i], h = el('h2', '', q); h.tabIndex = -1; caixa.append(el('p', 'op-n', `${i + 1} de ${passos.length}`), h);
      ops.forEach(([t, d]) => { const b = el('button', 'op-b', t); b.type = 'button'; b.onclick = () => { Object.assign(r, d); manda(r); marca(p); i++; tela(); }; caixa.append(b); }); if (i) h.focus({ preventScroll: true });
    };
    const ultima = () => {
      const h = el('h2', '', 'Quer dizer mais alguma coisa?'), t = el('textarea'), l = el('label', 'op-l', 'O que faltou ou o que não ficou claro?'), fm = el('form'), ok = el('button', 'op-b op-go', 'Enviar'), pula = el('button', 'op-t', 'Terminar sem escrever');
      h.tabIndex = -1; t.rows = 3; t.maxLength = 300; l.append(t); pula.type = 'button'; fm.append(h, l, ok, pula); caixa.append(fm); h.focus({ preventScroll: true });
      pula.onclick = obrigado; fm.onsubmit = e => { e.preventDefault(); if (t.value.trim()) manda({ ...r, missing: t.value.trim() }); obrigado(); };
    };
    const obrigado = () => {
      caixa.replaceChildren(); const h = el('h2', '', 'Obrigado! Ajudou de verdade.'); h.tabIndex = -1; caixa.append(h); if (dono) caixa.append(el('p', 'op-n', 'Este aparelho é o seu: a resposta não contou.'));
      const d = el('details'), fm = el('form'), n = el('input'), c = el('input'), a = el('input'), s = el('p', 'op-n'), la = el('label', 'op-c'), ln = el('label', 'op-l', 'Seu nome'), lc = el('label', 'op-l', 'WhatsApp com DDD ou e-mail'), ok = el('button', 'op-b op-go', 'Quero falar com o Vitor');
      n.maxLength = 80; n.required = true; n.autocomplete = 'name'; c.maxLength = 120; c.required = true; a.type = 'checkbox'; a.required = true; ln.append(n); lc.append(c); la.append(a, `Autorizo a Veiga Softwares a me chamar sobre o ${p}.`); s.setAttribute('role', 'status');
      d.append(el('summary', '', 'Quero usar isso'), fm); fm.append(ln, lc, la, ok, s); caixa.append(d); h.focus({ preventScroll: true });
      fm.onsubmit = async e => { e.preventDefault(); ok.disabled = true; s.textContent = 'Enviando'; let j = {}, bom = false; try { const x = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'interessado', name: n.value, contact: c.value, product: p, note: 'Veio da pesquisa', consent: a.checked }) }); bom = x.ok; j = await x.json(); } catch {}
        if (bom) fm.replaceChildren(el('p', '', 'Recebido. O Vitor chama você.')); else { ok.disabled = false; s.textContent = j.error || 'Não consegui enviar. Tente de novo.'; } };
      fim?.();
    };
    tela();
  }

  // Nos simuladores: depois que a pessoa mexeu, uma faixa discreta. Uma vez por aparelho, e some se ela não quiser.
  function convite() {
    const p = document.body.dataset.prod; if (!F[p] || window.top !== window || ja(p) || dono || navigator.webdriver) return;
    let mexeu = 0; const conta = () => { mexeu++; }; document.addEventListener('click', conta); document.addEventListener('change', conta);
    const t = setInterval(() => { if (mexeu < 2 || document.hidden || document.querySelector('dialog[open]')) return; clearInterval(t); document.removeEventListener('click', conta); document.removeEventListener('change', conta);
      const f = el('section', 'op op-faixa'), x = el('button', 'op-t', 'Agora não'), s = el('button', 'op-b op-go', 'Responder'); f.setAttribute('aria-label', 'Pesquisa rápida'); x.type = s.type = 'button';
      f.append(el('p', '', 'Deu para entender para que serve? São 4 toques.'), s, x); document.body.append(f); x.onclick = () => { marca(p); f.remove(); };
      s.onclick = () => { const c = el('div'); f.replaceChildren(c); perguntas(c, p, () => { const y = el('button', 'op-t', 'Fechar'); y.type = 'button'; y.onclick = () => f.remove(); f.append(y); }); }; }, 1000 * 25);
  }
  return { perguntas, convite, dono };
})();
if (document.currentScript?.dataset.convite != null) window.VEIGA_OPINIAO.convite();
