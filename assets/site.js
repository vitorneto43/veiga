// Site da Veiga: a conversa do começo, os cartazes vistos há pouco, as setas das fileiras e as abas.
(() => {
  const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  // endereços antigos da página única continuam valendo
  const velho = { '#contato': '/contato/', '#qrcodes': '/contato/#qrcodes', '#sobre': '/sobre/', '#servicos': '/servicos/', '#sob-medida': '/servicos/#sob-medida', '#monte': '/servicos/#monte', '#revistas': '/revista/', '#parceria': '/parceiros/', '#simulador': '/simulador/', '#lancamento': null }[location.hash];
  if (velho && location.pathname === '/') return location.replace(velho);
  const aba = document.querySelector('.abas [aria-current]'); if (aba) aba.parentNode.scrollLeft = aba.offsetLeft - 20;
  document.querySelectorAll('#year').forEach(e => { e.textContent = new Date().getFullYear(); });

  /* ---------- o que está atrapalhando ---------- */
  const D = window.VEIGA_DORES, cx = $('dores'); if (D && cx) {
    const fala = $('vgFala'), img = $('vgImg'); D.forEach(x => { new Image().src = `/img/veiguinha/${x.pose}.webp`; });
    D.forEach(x => { const b = el('button', '', x.dor); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => {
      cx.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', String(y === b))); const a = el('a', 'bt f', x.botao); a.href = x.link; a.onclick = () => window.VeigaViu?.(x.soft);
      fala.replaceChildren(el('b', '', x.nome), el('span', '', x.diz), a); img.src = `/img/veiguinha/${x.pose}.webp`; if (!matchMedia('(prefers-reduced-motion:reduce)').matches) img.animate?.([{ transform: 'translateY(34px) rotate(-3deg)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,1.4,.4,1)' });
      if (innerWidth < 900) fala.parentNode.scrollIntoView({ block: 'center', behavior: 'smooth' }); }; cx.append(b); });
  }

  /* ---------- vistos há pouco: fica só neste aparelho ---------- */
  const le = () => { try { return JSON.parse(localStorage.getItem('vg_vistos')) || []; } catch { return []; } };
  window.VeigaViu = n => { try { localStorage.setItem('vg_vistos', JSON.stringify([n, ...le().filter(x => x !== n)].slice(0, 10))); } catch {} };
  const volta = $('volta'); if (volta) { const r = volta.querySelector('.vt-r'); le().slice(0, 5).forEach(n => { const a = document.querySelector(`.vt-a:not(#volta) a[data-soft="${CSS.escape(n)}"]`); if (a) r.append(a.parentNode.cloneNode(true)); }); volta.hidden = r.children.length < 2; if (volta.hidden) volta.remove(); }

  /* ---------- setas das fileiras, no computador ---------- */
  document.querySelectorAll('.vt-a').forEach(a => { const r = a.querySelector('.vt-r'), c = a.querySelector('.vt-c'); if (!r || !c || r.scrollWidth <= r.clientWidth + 8) return; const s = el('div', 'vt-s'); [[-1, 'Voltar', 180], [1, 'Ver mais', 0]].forEach(([d, t, g]) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', `${t}: ${a.querySelector('h3').textContent}`); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" transform="rotate(${g} 12 12)"/></svg>`; b.onclick = () => r.scrollBy({ left: d * r.clientWidth * .8, behavior: 'smooth' }); s.append(b); }); c.append(s); });
  /* um comercial de cada vez */
  document.querySelectorAll('.filmes video').forEach(v => v.addEventListener('play', () => document.querySelectorAll('.filmes video').forEach(o => o !== v && o.pause())));

  /* ---------- formulário de contato ---------- */
  const f = $('contactForm'), st = $('formStatus'); if (f) f.addEventListener('submit', async e => {
    e.preventDefault(); st.textContent = 'Enviando'; try { const r = await fetch('https://formspree.io/f/xvgwlapy', { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
      if (r.ok) { st.textContent = 'Mensagem enviada. A gente responde no seu e-mail.'; f.reset(); } else { const j = await r.json().catch(() => null); st.textContent = (j?.errors?.map(x => x.message).join(', ') || 'Não foi possível enviar') + '. Tente de novo ou chame no WhatsApp.'; }
    } catch { st.textContent = 'A internet falhou. Tente de novo ou chame no WhatsApp.'; } });

  /* ---------- exemplo do montador, que se monta sozinho ---------- */
  const O = window.VEIGA_ORCAMENTO, op = $('mtOp'); if (O && op) {
    const tela = $('mtTela'), preco = $('mtPreco'), R = n => 'R$\u00a0' + n.toLocaleString('pt-BR'), F = id => O.funcoes.find(x => x.id === id);
    for (const t of O.tipos) { const a = el('a'); a.href = '/monte-seu-software/#t=' + t.id + '&i=1'; a.append(el('b', '', t.nome), el('small', '', t.para), el('span', '', 'A partir de ' + R(t.base))); op.append(a); }
    $('mtEsc').addEventListener('submit', e => { e.preventDefault(); const x = $('mtTxt'), v = x.value.trim(); if (!v) return x.focus(); location.href = '/monte-seu-software/#' + new URLSearchParams({ t: 'outra', q: v, i: 1 }); });
    const t = O.tipos.find(x => x.id === 'delivery') || O.tipos[0], extras = [...t.combina, 'painel']; let n = 0, total = t.base, tm; $('mtDemo').href = '/monte-seu-software/#t=' + t.id + '&i=1';
    const linha = (id, inc) => { const d = el('div'); d.append(el('span', '', F(id).nome), el('i', '', inc ? 'Incluído' : '+ ' + R(F(id).preco))); tela.append(d); }, zera = () => { tela.replaceChildren(); n = 0; total = t.base; t.vem.forEach(i => linha(i, true)); preco.textContent = R(total); };
    const passo = () => { if (n >= extras.length + 2) return zera(); if (n < extras.length) { linha(extras[n]); total += F(extras[n]).preco; preco.textContent = R(total); } n++; }; zera();
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) extras.forEach(passo); else new IntersectionObserver(([e]) => { clearInterval(tm); if (e.isIntersecting) tm = setInterval(passo, 1300); }).observe(tela);
  }
})();
