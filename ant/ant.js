// ANT: conversa, conectores e memória. O servidor fica em clientprospect.online/api/ant.
(() => {
  const API = 'https://www.clientprospect.online/api/ant', $ = (i) => document.getElementById(i);
  const lugar = (new URLSearchParams(location.search).get('em') || '').slice(0, 40);
  const pegar = (k, d) => { try { return JSON.parse(localStorage.getItem('ant_' + k)) ?? d; } catch { return d; } }, por = (k, v) => { try { localStorage.setItem('ant_' + k, JSON.stringify(v)); } catch {} };
  // Cada conta tem a sua conversa, memória e conectores, mesmo que duas pessoas usem o mesmo aparelho
  let eu = pegar('eu', null), passe = pegar('passe', '');
  const ler = (k, d) => (eu ? pegar(eu.id + '_' + k, d) : d), guardar = (k, v) => { if (eu) por(eu.id + '_' + k, v); };
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  let conversa, ligados, acessos, memoria, lista = [], corte = null;
  const carregar = () => { conversa = ler('conversa', []); ligados = ler('conectores', []); acessos = ler('acessos', {}); memoria = ler('memoria', []); };
  const pedir = async (b) => { let r; try { r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...b, conta: passe }) }); } catch { throw Object.assign(new Error(), { dito: 'Não consegui falar com o servidor. Confira a internet e tente de novo.' }); } const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(), { dito: d.error || 'Algo deu errado. Tente de novo em um minuto.', entrar: d.entrar }); return d; };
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
      const o = el('div', 'oi'); o.append(el('h1', '', `Oi, ${eu.nome.split(' ')[0]}. O que vamos carregar hoje?`), el('p', '', 'Pergunte, peça uma ideia ou me conte um problema. Se quiser que eu pesquise ou use outros softwares, adicione um conector.'));
      for (const t of ['Me ajude a escrever uma mensagem para um cliente', 'Tenho uma ideia de negócio. Me diga a verdade sobre ela', 'Me explique um assunto difícil de um jeito simples']) { const b = el('button', '', t); b.type = 'button'; b.onclick = () => enviar(t); o.append(b); }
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
    const minha = { role: 'user', content: t }; conversa.push(minha); balao(minha); descer(); $('m').value = ''; medir();
    const d = el('div', 'msg ant'), usou = [], us = el('p', 'usou'), c = el('div'); us.hidden = true; d.append(us, c); $('fala').append(d);
    let texto = '', erro = '', quadro = 0, fora = false; corte = new AbortController(); botao(true); trabalhando('Pensando');
    const pintar = () => { quadro = 0; const f = perto(); escrever(c, texto); if (f) descer(); };
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: corte.signal, body: JSON.stringify({ messages: conversa.slice(-24).map(({ role, content }) => ({ role, content })), connectors: ligados, tokens: acessos, memory: memoria, place: lugar, conta: passe }) });
      if (!r.ok) { const x = await r.json().catch(() => ({})); throw Object.assign(new Error(), { dito: x.error, entrar: x.entrar }); }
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
          if (e.eu) { eu = e.eu; por('eu', eu); }
          if (e.erro) erro = e.erro;
        }
      }
      if (!texto.trim() && !erro) erro = 'Fiquei sem resposta. Mande de novo, por favor.';
    } catch (e) { fora = !!e.entrar; if (e.name !== 'AbortError') erro = e.dito || 'Não consegui falar com o servidor. Confira a internet e tente de novo.'; }
    cancelAnimationFrame(quadro); pintar(); trabalhando(null); corte = null; botao(false);
    if (texto.trim()) conversa.push({ role: 'assistant', content: texto.trim(), usou });
    else { conversa.pop(); if (erro) $('m').value = t; else d.remove(); medir(); }   // não perde o que a pessoa escreveu
    if (erro) c.append(el('p', 'falha', erro));
    guardar('conversa', conversa.slice(-60)); descer();
    if (fora) { passe = ''; por('passe', ''); porta('entrar', 'Entre de novo para continuar. A sua conversa está guardada.'); }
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
    $('mem').replaceChildren(...(memoria.length ? memoria.map((t, i) => { const li = el('li', '', t), b = el('button', '', 'Esquecer'); b.type = 'button'; b.setAttribute('aria-label', 'Esquecer: ' + t); b.onclick = () => { memoria.splice(i, 1); guardar('memoria', memoria); mostrarCon(); }; li.append(b); return li; }) : [el('li', '', 'Nada ainda. Diga, por exemplo: lembre que eu trabalho com vidros.')]));
    $('cons').querySelector('input')?.focus();
  }
  function entrar(k) {
    const f = el('form'), campo = (t, tipo, ac) => { const l = el('label', '', t), i = el('input'); i.type = tipo; i.autocomplete = ac; i.required = true; l.append(i); f.append(l); return i; };
    const em = campo('Seu e-mail no ' + k.nome, 'email', 'username'), se = campo('Sua senha no ' + k.nome, 'password', 'current-password'), b = el('button', 'add', 'Entrar e adicionar'), a = el('p', 'falha'); a.setAttribute('role', 'alert');
    f.append(b, a);
    f.onsubmit = async (e) => {
      e.preventDefault(); b.disabled = true; a.textContent = '';
      try {
        const d = await pedir({ action: 'entrar', connector: k.id, email: em.value, password: se.value });
        acessos[k.id] = d.token; ligados.push(k.id); salvarCon(); mostrarCon();
      } catch (x) { a.textContent = x.dito || 'Não consegui entrar. Confira a internet e tente de novo.'; b.disabled = false; }
    };
    return f;
  }
  const buscar = () => fetch(API).then((r) => r.json()).then((d) => { lista = d.conectores || []; const ids = lista.map((x) => x.id); ligados = ligados.filter((x) => ids.includes(x)); $('cheg').textContent = d.chegando?.length ? 'A caminho: ' + d.chegando.join(', ') + '.' : ''; salvarCon(); }).catch(() => {});
  $('bCon').onclick = async () => { $('dCon').showModal(); if (!lista.length) await buscar(); mostrarCon(); };
  for (const d of document.querySelectorAll('dialog')) { d.querySelector('[data-x]').onclick = () => d.close(); d.onclick = (e) => { if (e.target === d) d.close(); }; }

  /* ---------- porta de entrada: ninguém conversa sem conta ---------- */
  const TELAS = {
    criar: { t: 'Crie a sua conta no ANT', s: 'Teste com 30 mensagens, sem cartão.', b: 'Criar conta', campos: 'NESA', a: ['Já tenho conta', 'entrar'] },
    entrar: { t: 'Entre no ANT', s: 'A sua conversa continua de onde parou neste aparelho.', b: 'Entrar', campos: 'ES', a: ['Criar conta', 'criar'], c: ['Esqueci a senha', 'esqueci'] },
    esqueci: { t: 'Criar nova senha', s: 'Mandamos um link para o seu e-mail.', b: 'Mandar o link', campos: 'E', a: ['Voltar', 'entrar'] },
    nova: { t: 'Escolha a nova senha', s: 'Depois disso você já entra.', b: 'Salvar e entrar', campos: 'S', a: ['Voltar', 'entrar'] },
  };
  let tela = '', chave = '';
  function porta(qual, aviso) {
    const T = TELAS[tela = qual], nova = qual === 'criar' || qual === 'nova'; document.body.classList.add('fechado'); $('porta').hidden = false;
    $('pT').textContent = T.t; $('pS').textContent = aviso || T.s; $('pI').textContent = T.b; $('pF').textContent = '';
    for (const c of 'NESA') $('l' + c).hidden = !T.campos.includes(c);
    $('tS').textContent = nova ? 'Senha, com 8 caracteres ou mais' : 'Senha'; $('pP').autocomplete = nova ? 'new-password' : 'current-password'; $('pP').value = '';
    [['tA', T.a], ['tB', T.c]].forEach(([i, x]) => { $(i).hidden = !x; if (x) { $(i).textContent = x[0]; $(i).onclick = () => porta(x[1]); } });
  }
  function abrir(d) {
    eu = d.eu; passe = d.token || passe; por('eu', eu); por('passe', passe); carregar();
    document.body.classList.remove('fechado'); $('porta').hidden = true; $('pP').value = ''; salvarCon(); desenhar(); if (!lista.length) buscar();
  }
  function sair(aviso) {
    if (corte) corte.abort(); document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('ant_')) localStorage.removeItem(k); } catch {}
    eu = null; passe = ''; carregar(); $('fala').replaceChildren(); $('m').value = ''; porta('entrar', aviso);
  }
  $('fp').onsubmit = async (e) => {
    e.preventDefault(); const T = TELAS[tela], b = $('pI'); if (b.disabled) return; b.disabled = true; $('pF').textContent = '';
    try {
      const d = await pedir({ action: { criar: 'criar', entrar: 'login', esqueci: 'esqueci', nova: 'nova-senha' }[tela], name: $('pN').value, email: $('pE').value, password: $('pP').value, accept: $('pA').checked, token: chave });
      if (tela === 'esqueci') porta('entrar', 'Se este e-mail tem conta, o link chega em alguns minutos. Olhe também o spam.'); else abrir(d);
    } catch (x) { $('pF').textContent = x.dito || 'Algo deu errado. Tente de novo.'; }
    b.disabled = false;
  };
  $('bDados').onclick = () => $('dDados').showModal();
  $('bConta').onclick = () => { $('cN').textContent = eu.nome; $('cE').textContent = eu.email; $('cP').textContent = `Plano ${eu.plano}: ${eu.usadas} de ${eu.limite} mensagens usadas${eu.mensal ? ' neste mês' : ''}.`; $('aP').value = $('aF').textContent = ''; $('dConta').showModal(); };
  $('bSair').onclick = () => sair('Você saiu.');
  $('fa').onsubmit = async (e) => { e.preventDefault(); try { await pedir({ action: 'apagar', password: $('aP').value }); sair('A sua conta foi apagada.'); } catch (x) { $('aF').textContent = x.dito; } };

  try { for (const k of ['conversa', 'conectores', 'acessos', 'memoria']) localStorage.removeItem('ant_' + k); } catch {}  // sobras de quando não havia conta
  carregar();
  const link = location.hash.match(/^#nova-senha=([a-f0-9]{64})$/);
  if (link) { chave = link[1]; history.replaceState(null, '', location.pathname + location.search); porta('nova'); }
  else if (passe && eu) { abrir({ eu }); pedir({ action: 'eu' }).then((d) => { eu = d.eu; por('eu', eu); }).catch((x) => { if (x.entrar) { passe = ''; por('passe', ''); porta('entrar', 'Entre de novo para continuar. A sua conversa está guardada.'); } }); }
  else porta('criar');
})();
