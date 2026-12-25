// ANT: conversa, conectores e memória. O servidor fica em clientprospect.online/api/ant.
(() => {
  const API = 'https://www.clientprospect.online/api/ant', $ = (i) => document.getElementById(i);
  const lugar = (new URLSearchParams(location.search).get('em') || '').slice(0, 40);
  const ler = (k, d) => { try { return JSON.parse(localStorage.getItem('ant_' + k)) ?? d; } catch { return d; } }, guardar = (k, v) => { try { localStorage.setItem('ant_' + k, JSON.stringify(v)); } catch {} };
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  let conversa = ler('conversa', []), ligados = ler('conectores', []), acessos = ler('acessos', {}), memoria = ler('memoria', []), lista = [], corte = null;
  if (lugar) document.body.classList.add('dentro');

  /* ---------- texto do ANT: monta os elementos sem nunca aceitar HTML pronto ---------- */
  function linha(alvo, t) {
    const re = /(`[^`]+`)|\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>()\]]+[^\s<>()\].,;:!?])/g; let i = 0, m;
    while ((m = re.exec(t))) {
      alvo.append(t.slice(i, m.index)); i = re.lastIndex;
      if (m[1]) alvo.append(el('code', '', m[1].slice(1, -1)));
      else if (m[2]) { const b = el('b'); linha(b, m[2]); alvo.append(b); }
      else { const a = el('a', '', m[3] || m[5].replace(/^https?:\/\/(www\.)?/, '')); a.href = m[4] || m[5]; a.target = '_blank'; a.rel = 'noopener noreferrer'; alvo.append(a); }
    }
    alvo.append(t.slice(i));
  }
  function escrever(alvo, texto) {
    alvo.replaceChildren(); let lst = null, p = null; const ls = texto.split('\n');
    for (let i = 0; i < ls.length; i++) {
      const l = ls[i]; let m;
      if (/^\s*```/.test(l)) { const c = []; while (++i < ls.length && !/^\s*```/.test(ls[i])) c.push(ls[i]); const pre = el('pre'); pre.append(el('code', '', c.join('\n'))); alvo.append(pre); lst = p = null; }
      else if (/^\s*\|.*\|\s*$/.test(l)) {
        const tb = el('table'); let cab = true;
        for (; i < ls.length && /^\s*\|.*\|\s*$/.test(ls[i]); i++) { if (/^[\s|:-]+$/.test(ls[i])) continue; const tr = el('tr'); for (const c of ls[i].trim().slice(1, -1).split('|')) { const td = el(cab ? 'th' : 'td'); linha(td, c.trim()); tr.append(td); } cab = false; tb.append(tr); }
        i--; alvo.append(tb); lst = p = null;
      } else if ((m = l.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)/))) { const tag = m[1] ? 'OL' : 'UL'; if (lst?.tagName !== tag) { lst = el(tag); if (m[1]) lst.start = +m[1]; alvo.append(lst); } const li = el('li'); linha(li, m[2]); lst.append(li); p = null; }
      else if ((m = l.match(/^#{1,4}\s+(.*)/))) { const h = el('h3'); linha(h, m[1]); alvo.append(h); lst = p = null; }
      else if (!l.trim()) { p = null; if (!/^\s*(?:[-*•]|\d+[.)])\s/.test(ls[i + 1] || '')) lst = null; }
      else { lst = null; if (p) p.append(el('br')); else alvo.append(p = el('p')); linha(p, l); }
    }
  }

  /* ---------- conversa na tela ---------- */
  const rolo = $('rolo'), perto = () => rolo.scrollHeight - rolo.scrollTop - rolo.clientHeight < 120, descer = () => { rolo.scrollTop = rolo.scrollHeight; };
  function balao(m) {
    const d = el('div', 'msg ' + (m.role === 'user' ? 'eu' : 'ant'));
    if (m.role === 'user') d.textContent = m.content; else { if (m.usou?.length) d.append(el('p', 'usou', 'Usou ' + m.usou.join(' e '))); const c = el('div'); escrever(c, m.content); d.append(c); }
    $('fala').append(d); return d;
  }
  function desenhar() {
    $('fala').replaceChildren();
    if (!conversa.length) {
      const o = el('div', 'oi'); o.append(el('h1', '', 'Oi, eu sou o ANT. O que vamos carregar hoje?'), el('p', '', 'Pergunte, peça uma ideia ou me conte um problema. Se quiser que eu pesquise ou use outros softwares, adicione um conector.'));
      for (const t of ['Me ajude a escrever uma mensagem para um cliente', 'Tenho uma ideia de negócio. Me diga a verdade sobre ela', 'O que os softwares da Veiga fazem?']) { const b = el('button', '', t); b.type = 'button'; b.onclick = () => enviar(t); o.append(b); }
      $('fala').append(o); rolo.scrollTop = 0; return;
    }
    conversa.forEach(balao); descer();
  }
  function trabalhando(t) {
    const tr = $('trilha'); tr.hidden = !t; if (!t) return; $('trilhaT').textContent = t;
    if (!tr.querySelector('svg')) tr.querySelector('i').insertAdjacentHTML('beforeend', [0, 1.5, 3, 4.5].map((s) => `<svg viewBox="0 -14 64 54" style="animation-delay:-${s}s" aria-hidden="true"><path class="folhinha" d="M20 12Q14-10 40-13 46 4 30 13Z"/><use href="#ant" width="64" height="40"/></svg>`).join(''));
  }

  /* ---------- falar com o servidor ---------- */
  async function enviar(t) {
    t = t.trim(); if (!t || corte) return;
    if (!conversa.length) $('fala').replaceChildren();
    const eu = { role: 'user', content: t }; conversa.push(eu); balao(eu); descer(); $('m').value = ''; medir();
    const d = el('div', 'msg ant'), usou = [], us = el('p', 'usou'), c = el('div'); us.hidden = true; d.append(us, c); $('fala').append(d);
    let texto = '', erro = '', quadro = 0; corte = new AbortController(); botao(true); trabalhando('Pensando');
    const pintar = () => { quadro = 0; const f = perto(); escrever(c, texto); if (f) descer(); };
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: corte.signal, body: JSON.stringify({ messages: conversa.slice(-24).map(({ role, content }) => ({ role, content })), connectors: ligados, tokens: acessos, memory: memoria, place: lugar }) });
      if (!r.ok) throw Object.assign(new Error(), { dito: (await r.json().catch(() => ({}))).error });
      const rd = r.body.getReader(), dec = new TextDecoder(); let resto = '';
      for (;;) {
        const { done, value } = await rd.read(); if (done) break;
        resto += dec.decode(value, { stream: true }); const ps = resto.split('\n\n'); resto = ps.pop();
        for (const p of ps) {
          if (!p.startsWith('data: ')) continue; const e = JSON.parse(p.slice(6));
          if (e.texto) { if (!texto) trabalhando(null); texto += e.texto; quadro ||= requestAnimationFrame(pintar); }
          if (e.usando) { if (texto && !/\n$/.test(texto)) texto += '\n\n'; if (!usou.includes(e.usando)) usou.push(e.usando); us.hidden = false; us.textContent = 'Usou ' + usou.join(' e '); trabalhando('Usando ' + e.usando); }
          if (e.lembrar && !memoria.includes(e.lembrar)) { memoria = [...memoria, e.lembrar].slice(-30); guardar('memoria', memoria); }
          if (e.entrar_de_novo) { for (const id of e.entrar_de_novo) { delete acessos[id]; ligados = ligados.filter((x) => x !== id); } salvarCon(); }
          if (e.erro) erro = e.erro;
        }
      }
      if (!texto.trim() && !erro) erro = 'Fiquei sem resposta. Mande de novo, por favor.';
    } catch (e) { if (e.name !== 'AbortError') erro = e.dito || 'Não consegui falar com o servidor. Confira a internet e tente de novo.'; }
    cancelAnimationFrame(quadro); pintar(); trabalhando(null); corte = null; botao(false);
    if (texto.trim()) conversa.push({ role: 'assistant', content: texto.trim(), usou });
    else { conversa.pop(); if (erro) $('m').value = t; else d.remove(); medir(); }   // não perde o que a pessoa escreveu
    if (erro) c.append(el('p', 'falha', erro));
    guardar('conversa', conversa.slice(-60)); descer();
  }
  const botao = (ocupado) => { $('ir').textContent = ocupado ? 'Parar' : 'Enviar'; $('ir').classList.toggle('parar', ocupado); };
  const medir = () => { const m = $('m'); m.style.height = 'auto'; m.style.height = m.scrollHeight + 'px'; };
  $('f').onsubmit = (e) => { e.preventDefault(); if (corte) corte.abort(); else enviar($('m').value); };
  $('m').oninput = medir;
  $('m').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); if (!corte) enviar($('m').value); } };
  $('bNova').onclick = () => { if (corte) corte.abort(); conversa = []; guardar('conversa', []); setTimeout(desenhar); $('m').focus(); };

  /* ---------- conectores: a pessoa adiciona um por um ---------- */
  function salvarCon() { guardar('conectores', ligados); guardar('acessos', acessos); $('bCon').textContent = ligados.length ? `Conectores (${ligados.length})` : 'Conectores'; }
  function mostrarCon(aberto) {
    $('cons').replaceChildren(...lista.map((k) => {
      const on = ligados.includes(k.id), d = el('div', 'con'), b = el('button', on ? '' : 'add', on ? 'Remover' : 'Adicionar'); b.type = 'button'; b.setAttribute('aria-label', b.textContent + ' ' + k.nome);
      d.append(el('h3', '', k.nome), el('p', '', k.resumo), b);
      b.onclick = () => {
        if (on) { ligados = ligados.filter((x) => x !== k.id); delete acessos[k.id]; }
        else if (k.entrar && !acessos[k.id]) return mostrarCon(k.id);
        else ligados.push(k.id);
        salvarCon(); mostrarCon();
      };
      if (aberto === k.id && !on) d.append(entrar(k));
      return d;
    }));
    if (!lista.length) $('cons').append(el('p', 'falha', 'Não consegui carregar os conectores. Feche e abra de novo.'));
    $('mem').replaceChildren(...(memoria.length ? memoria.map((t, i) => { const li = el('li', '', t), b = el('button', '', 'Esquecer'); b.type = 'button'; b.setAttribute('aria-label', 'Esquecer: ' + t); b.onclick = () => { memoria.splice(i, 1); guardar('memoria', memoria); mostrarCon(); }; li.append(b); return li; }) : [el('li', '', 'Nada ainda. Diga, por exemplo: lembre que o meu nome é Ana.')]));
    $('cons').querySelector('input')?.focus();
  }
  function entrar(k) {
    const f = el('form'), campo = (t, tipo, ac) => { const l = el('label', '', t), i = el('input'); i.type = tipo; i.autocomplete = ac; i.required = true; l.append(i); f.append(l); return i; };
    const em = campo('Seu e-mail no ' + k.nome, 'email', 'username'), se = campo('Sua senha no ' + k.nome, 'password', 'current-password'), b = el('button', 'add', 'Entrar e adicionar'), a = el('p', 'falha'); a.setAttribute('role', 'alert');
    f.append(b, a);
    f.onsubmit = async (e) => {
      e.preventDefault(); b.disabled = true; a.textContent = '';
      try {
        const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'entrar', connector: k.id, email: em.value, password: se.value }) }), d = await r.json();
        if (!r.ok) throw Object.assign(new Error(), { dito: d.error });
        acessos[k.id] = d.token; ligados.push(k.id); salvarCon(); mostrarCon();
      } catch (x) { a.textContent = x.dito || 'Não consegui entrar. Confira a internet e tente de novo.'; b.disabled = false; }
    };
    return f;
  }
  const buscar = () => fetch(API).then((r) => r.json()).then((d) => { lista = d.conectores || []; const ids = lista.map((x) => x.id); ligados = ligados.filter((x) => ids.includes(x)); $('cheg').textContent = d.chegando?.length ? 'A caminho: ' + d.chegando.join(', ') + '.' : ''; salvarCon(); }).catch(() => {});
  $('bCon').onclick = async () => { $('dCon').showModal(); if (!lista.length) await buscar(); mostrarCon(); };
  document.querySelector('[data-x]').onclick = () => $('dCon').close();
  $('dCon').onclick = (e) => { if (e.target === $('dCon')) $('dCon').close(); };

  salvarCon(); desenhar(); buscar();
})();
