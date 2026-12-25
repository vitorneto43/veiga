// Relatórios do ANT: ver, apresentar e salvar em PDF. O conteúdo chega pronto do servidor e entra sempre como texto.
window.AntRelatorio = (() => {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null && x !== '') e.textContent = x; return e; };
  const web = (u) => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };
  const brd = (d) => String(d || '').split('-').reverse().join('/');
  const reais = (n) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  /* ---------- mapa (OpenStreetMap com Leaflet); sem internet, vira uma lista ---------- */
  let leaflet = null;
  const pedirLeaflet = () => (leaflet ??= new Promise((ok, no) => {
    const base = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/', c = el('link'); c.rel = 'stylesheet'; c.href = base + 'leaflet.min.css'; c.crossOrigin = 'anonymous'; c.integrity = 'sha512-h9FcoyWjHcOcmEVkxOfTLnmZFWIH0iZhZT1H2TbOq55xssQGEJHEaIm+PgoUaZbRvQTNTluNOEfb1ZRy6D3BOw=='; document.head.append(c);
    const s = el('script'); s.src = base + 'leaflet.min.js'; s.crossOrigin = 'anonymous'; s.integrity = 'sha512-puJW3E/qXDqYp9IfhAI54BJEaWIfloJ7JWs7OeD5i6ruC9JZL1gERT1wjtwXFlh7CjE7ZJ+/vcRZRkIYIb6p4g=='; s.onload = () => (window.L ? ok(window.L) : no()); s.onerror = no; document.head.append(s);
  }).catch((e) => { leaflet = null; throw e; }));
  async function mapa(alvo, pontos) {
    try {
      const L = await pedirLeaflet(); if (!alvo.isConnected) return;
      const m = L.map(alvo, { scrollWheelZoom: false }), caixa = [];
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(m);
      for (const p of [...pontos].sort((a, b) => !!a.forte - !!b.forte)) {
        const b = el('div'); b.append(el('b', '', p.nome), el('br'), p.texto || ''); const u = web(p.link); if (u) { const a = el('a', '', 'Ver imóvel'); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; b.append(el('br'), a); }
        L.circleMarker([p.lat, p.lng], { radius: p.forte ? 11 : 7, color: '#fff', weight: 2, fillColor: p.forte ? '#A63A1B' : '#3C7422', fillOpacity: 1 }).bindPopup(b).addTo(m); caixa.push([p.lat, p.lng]);
      }
      m.fitBounds(caixa, { padding: [34, 34], maxZoom: 14 }); setTimeout(() => m.invalidateSize(), 200);
    } catch { alvo.classList.add('sem'); alvo.replaceChildren(el('p', '', 'O mapa não carregou. Estes são os lugares:'), ...pontos.slice(0, 12).map((p) => el('p', '', `${p.nome}, ${p.texto}`))); }
  }

  let marca = null; const vestir = (d) => { if (marca?.cor) d.style.setProperty('--marca', marca.cor); };
  const timbre = () => { const f = document.createDocumentFragment(); if (marca?.logo && /^data:image\/(png|jpeg|webp);base64,/.test(marca.logo)) { const i = el('img', 'logo'); i.src = marca.logo; i.alt = marca.nome || ''; f.append(i); } else if (marca?.nome) f.append(el('p', 'casa', marca.nome)); return f; };
  /* ---------- partes ---------- */
  function parte(s) {
    const d = el('section', 'parte p-' + s.tipo); d.append(el('h2', '', s.titulo));
    if (s.tipo === 'numeros') { const g = el('dl'); for (const i of s.itens) { const x = el('div'); x.append(el('dt', '', i.rotulo), el('dd', '', i.valor)); g.append(x); } d.append(g); }
    if (s.tipo === 'barras') {
      const max = Math.max(...s.itens.map((i) => Math.abs(i.valor)), 0) || 1, g = el('div', 'barras');
      for (const i of s.itens) { const l = el('div', 'barra'), t = el('div', 'fio'), b = el('i', i.valor < 0 ? 'neg' : ''); b.style.width = Math.max(Math.abs(i.valor) / max * 100, i.valor ? 1 : 0) + '%'; t.append(b); l.append(el('span', 'bn', i.nome), el('span', 'bv', i.texto), t); g.append(l); } d.append(g);
    }
    if (s.tipo === 'mapa') { const m = el('div', 'mapa'); d.append(m); if (s.nota) d.append(el('p', 'miudo', s.nota)); d.ligar = () => mapa(m, s.pontos); }
    if (s.tipo === 'proscontras') for (const i of s.itens) {
      const c = el('article', 'pc'), h = el('div', 'pch'), u = web(i.link), f = web(i.foto);
      if (f) { const im = el('img'); im.src = f; im.alt = ''; im.loading = 'lazy'; im.onerror = () => im.remove(); h.append(im); }
      const t = el('div'), n = el('h3', '', u ? '' : i.nome); if (u) { const a = el('a', '', i.nome); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; n.append(a); } t.append(n); if (i.linha) t.append(el('p', '', i.linha)); h.append(t); c.append(h);
      const cs = el('div', 'pcs'); for (const [k, tit, l] of [['pro', 'Prós', i.pros], ['contra', 'Contras', i.contras]]) { const x = el('div', k), ul = el('ul'); x.append(el('h4', '', tit)); for (const v of l.length ? l : ['Nada a destacar']) ul.append(el('li', '', v)); x.append(ul); cs.append(x); }
      c.append(cs); d.append(c);
    }
    if (s.tipo === 'tabela') { const w = el('div', 'rola'), t = el('table'), h = el('tr'); for (const c of s.cab) h.append(el('th', '', c)); t.append(h); for (const l of s.itens) { const r = el('tr'); for (const c of l) r.append(el('td', '', c)); t.append(r); } w.append(t); d.append(w); }
    if (s.tipo === 'fontes') { const u = el('ol'); for (const i of s.itens) { const l = el('li'), h = web(i.link); if (h) { const a = el('a', '', i.nome); a.href = h; a.target = '_blank'; a.rel = 'noopener noreferrer'; l.append(a, el('br'), el('span', 'miudo', new URL(h).hostname.replace(/^www\./, ''))); } else l.append(i.nome); u.append(l); } d.append(u); }
    if (s.tipo === 'texto') for (const p of s.texto.split(/\n+/)) if (p.trim()) d.append(el('p', '', p.trim()));
    return d;
  }
  const capa = (r) => { const c = el('header', 'capa'); c.append(timbre(), el('h1', '', r.titulo)); if (r.subtitulo) c.append(el('p', '', r.subtitulo)); c.append(el('p', 'miudo', [brd(r.data), r.fonte && 'Dados do ' + r.fonte, r.origem].filter(Boolean).join(', '))); if (r.interno) c.append(el('p', 'interno', 'Uso interno: mostra custo e resultado. Para o cliente, peça a versão do cliente.')); return c; };

  /* ---------- janela ---------- */
  function janela(nome, montar) {
    const d = el('dialog', 'folha'); d.setAttribute('aria-label', nome); vestir(d); const barra = el('div', 'fb'), corpo = el('div', 'fc'), x = el('button', '', 'Fechar'); x.type = 'button'; x.onclick = () => d.close(); barra.append(x); d.append(barra, corpo);
    d.onclose = () => { d.remove(); document.body.classList.remove('imprimir'); }; document.body.append(d); montar(barra, corpo, d); d.showModal(); return d;
  }
  const pdf = (barra, nome) => { const b = el('button', 'cheio', 'Salvar em PDF'); b.type = 'button'; b.onclick = () => { const t = document.title; document.title = nome; document.body.classList.add('imprimir'); window.print(); setTimeout(() => { document.title = t; }, 500); }; barra.append(b); };
  function ver(r) {
    janela(r.titulo, (b, c) => { const a = el('button', '', 'Apresentar'); a.type = 'button'; a.onclick = () => apresentar(r); b.append(a); pdf(b, r.titulo); const f = el('article', 'papel'), ps = r.secoes.map(parte); f.append(capa(r), ...ps); c.append(f); setTimeout(() => ps.forEach((p) => p.ligar?.()), 60); });
  }
  function apresentar(r) {
    // Uma ideia por tela: prós e contras viram uma tela para cada opção
    const telas = [() => capa(r), ...r.secoes.flatMap((s) => (s.tipo === 'proscontras' ? s.itens.map((i) => () => parte({ ...s, itens: [i] })) : s.tipo === 'tabela' && s.itens.length > 8 ? Array.from({ length: Math.ceil(s.itens.length / 8) }, (_, k) => () => parte({ ...s, itens: s.itens.slice(k * 8, k * 8 + 8) })) : [() => parte(s)]))]; let n = 0;
    janela('Apresentação: ' + r.titulo, (b, c, d) => {
      d.classList.add('palco'); const v = el('button', '', 'Voltar'), p = el('button', 'cheio', 'Avançar'), q = el('span', 'qual'); v.type = p.type = 'button'; b.append(q, v, p);
      const ir = (k) => { n = Math.max(0, Math.min(telas.length - 1, k)); const t = telas[n](); t.classList.add('tela'); c.replaceChildren(t); c.scrollTop = 0; q.textContent = `${n + 1} de ${telas.length}`; v.disabled = !n; p.disabled = n === telas.length - 1; setTimeout(() => t.ligar?.(), 60); };
      v.onclick = () => ir(n - 1); p.onclick = () => ir(n + 1); d.onkeydown = (e) => { if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); ir(n + 1); } if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); ir(n - 1); } };
      let x0 = null; c.ontouchstart = (e) => { x0 = e.target.closest('.mapa,.rola') ? null : e.touches[0].clientX; }; c.ontouchend = (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 70) ir(n + (dx < 0 ? 1 : -1)); x0 = null; }; ir(0);
    });
  }
  function orcamento(o) {
    janela('Orçamento', (b, c) => {
      pdf(b, `Orçamento ${o.cliente}`); const f = el('article', 'papel orc'), h = el('header', 'capa'); if (marca?.logo) h.append(timbre()); else if (o.empresa) h.append(el('p', 'casa', o.empresa)); h.append(el('h1', '', 'Orçamento'), el('p', '', `Para ${o.cliente}${o.titulo ? ': ' + o.titulo : ''}`), el('p', 'miudo', `Data: ${brd(o.data)}${o.validade ? `. Válido até ${brd(o.validade)}` : ''}`));
      const ls = el('div', 'itens'); for (const i of o.itens) { const l = el('div', 'item'), t = el('div'); t.append(el('b', '', i.descricao), el('span', '', `${i.quantidade.toLocaleString('pt-BR')} ${i.unidade} x ${reais(i.preco)}`)); l.append(t, el('b', '', reais(i.total))); ls.append(l); }
      const tt = el('div', 'tot'); if (o.desconto) { for (const [k, v] of [['Subtotal', o.subtotal], ['Desconto', -o.desconto]]) { const l = el('p'); l.append(el('span', '', k), el('span', '', reais(v))); tt.append(l); } } const l = el('p', 'final'); l.append(el('span', '', 'Total'), el('span', '', reais(o.total))); tt.append(l); f.append(h, ls, tt);
      for (const [k, v] of [['Pagamento', o.pagamento], ['Prazo', o.prazo], ['Observações', o.observacoes]]) if (v) { const p = el('p', 'cond'); p.append(el('b', '', k + ': '), v); f.append(p); } c.append(f);
    });
  }
  return { marcar: (m) => { marca = m || null; }, ver, apresentar, orcamento, reais, janela };
})();
