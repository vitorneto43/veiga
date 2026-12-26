// ANT: conversa, conectores e memória. O servidor fica em clientprospect.online/api/ant.
(() => {
  const API = 'https://www.clientprospect.online/api/ant', $ = (i) => document.getElementById(i);
  const lugar = (new URLSearchParams(location.search).get('em') || '').slice(0, 40);
  const pegar = (k, d) => { try { return JSON.parse(localStorage.getItem('ant_' + k)) ?? d; } catch { return d; } }, por = (k, v) => { try { localStorage.setItem('ant_' + k, JSON.stringify(v)); } catch {} };
  // Cada conta tem a sua conversa, memória e conectores, mesmo que duas pessoas usem o mesmo aparelho
  let eu = pegar('eu', null), passe = pegar('passe', '');
  const ler = (k, d) => (eu ? pegar(eu.id + '_' + k, d) : d), guardar = (k, v) => { if (eu) por(eu.id + '_' + k, v); };
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  let conversa, ligados, acessos, memoria, lista = [], corte = null, anexos = [], links = {}, convite = '';
  const carregar = () => { conversa = ler('conversa', []); ligados = ler('conectores', []); acessos = ler('acessos', {}); memoria = ler('memoria', []); };
  function mascote() { return $('mascote').content.cloneNode(true); }
  const pedir = async (b) => { let r; try { r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...b, conta: passe }) }); } catch { throw Object.assign(new Error(), { dito: 'Não consegui falar com o servidor. Confira a internet e tente de novo.' }); } const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(), { dito: d.error || 'Algo deu errado. Tente de novo em um minuto.', entrar: d.entrar, reconectar: d.reconectar }); return d; };
  let pedido = (new URLSearchParams(location.search).get('pedido') || '').slice(0, 300);   // vem escrito de outro software; quem envia é a pessoa
  if (lugar && parent !== window) document.body.classList.add('dentro');

  for (const x of document.querySelectorAll('[data-mascote]')) x.append(mascote());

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
    if (m.role === 'user') { d.textContent = m.content; if (m.anexos?.length) d.append(el('span', 'clipe', 'Anexo: ' + m.anexos.join(', '))); } else { if (m.usou?.length) d.append(el('p', 'usou', 'Usou ' + m.usou.join(' e '))); const c = el('div'); escrever(c, m.content); d.append(c); for (const k of m.cartoes || []) d.append(cartao(k)); ouvir(d, m.content); }
    $('fala').append(d); return d;
  }
  /* ---------- cartões: orçamento, WhatsApp, relatório e o que precisa do sim da pessoa ---------- */
  const guardarConversa = () => guardar('conversa', conversa.slice(-60));
  function cartao(k) {
    const d = el('section', 'cartao c-' + k.tipo), bt = (t, f, c = 'add') => { const b = el('button', c, t); b.type = 'button'; b.onclick = f; return b; }, pe = el('div', 'pe'), av = el('p', 'falha'); av.setAttribute('role', 'status');
    if (k.tipo === 'orcamento') { const o = k.orcamento; d.append(el('h3', '', `Orçamento para ${o.cliente}`), el('p', 'grande', AntRelatorio.reais(o.total)), el('p', '', `${o.itens.length} ${o.itens.length === 1 ? 'item' : 'itens'}${o.titulo ? ', ' + o.titulo : ''}`)); pe.append(bt('Abrir orçamento', () => AntRelatorio.orcamento(o))); }
    if (k.tipo === 'relatorio') { const r = k.relatorio; d.append(el('h3', '', r.titulo), el('p', '', r.secoes.map((s) => s.titulo).slice(0, 5).join(', '))); pe.append(bt('Ver relatório', () => AntRelatorio.ver(r)), bt('Apresentar', () => AntRelatorio.apresentar(r), '')); }
    if (k.tipo === 'imagem') {
      const im = el('img', 'arte'); im.alt = k.titulo; const mostrar = (u) => { if (!u) { im.replaceWith(el('p', '', 'Esta imagem não está mais neste aparelho.')); return; } im.src = u; const b = el('a', 'botao', 'Baixar'); b.href = u; b.download = 'ant-imagem.' + (u.match(/^data:image\/(\w+)/)?.[1] || 'webp'); pe.append(b); if (navigator.canShare) pe.append(bt('Compartilhar', async () => { try { const f = new File([await (await fetch(u)).blob()], b.download, { type: u.slice(5, u.indexOf(';')) }); if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); else av.textContent = 'Este aparelho não compartilha imagem por aqui. Use Baixar.'; } catch (e) { if (e.name !== 'AbortError') av.textContent = 'Não consegui compartilhar. Use Baixar.'; } }, '')); };
      d.append(im); k.dados ? mostrar(k.dados) : AntAnexos.pegarImagem(k.id).then(mostrar);
    }
    if (k.tipo === 'plano') { d.append(el('h3', '', 'Isso é trabalho para o Pro'), el('p', '', k.titulo), el('p', '', 'No Pro e no Enterprise a formiga faz imagem, e-mail e relatório e trabalha dentro dos seus softwares.')); pe.append(bt('Ver os planos', abrirPlanos)); }
    if (k.tipo === 'email') { d.append(el('h3', '', k.nome ? `E-mail para ${k.nome}` : 'E-mail pronto'), el('p', '', 'Assunto: ' + k.titulo), el('p', 'balaozap', k.texto)); const a = el('a', 'botao', 'Abrir no e-mail'); a.href = `mailto:${encodeURIComponent(k.email || '').replace('%40', '@')}?subject=${encodeURIComponent(k.titulo)}&body=${encodeURIComponent(k.texto.slice(0, 1800))}`; pe.append(a, bt('Copiar', async () => { try { await navigator.clipboard.writeText(k.texto); av.className = 'feito'; av.textContent = 'Copiado.'; } catch { av.textContent = 'Não consegui copiar.'; } }, '')); if (k.texto.length > 1800) d.append(el('p', '', 'O texto é longo: use Copiar para levar inteiro.')); }
    if (k.tipo === 'zap') {
      d.append(el('h3', '', `WhatsApp para ${k.nome}`), el('p', 'balaozap', k.texto)); const a = el('a', 'botao', 'Abrir no WhatsApp'); a.href = `https://wa.me/${String(k.numero).replace(/\D/g, '')}?text=${encodeURIComponent(k.texto)}`; a.target = '_blank'; a.rel = 'noopener noreferrer'; pe.append(a);
      a.onclick = () => { if (k.bilhete && !k.feito) fazer(k, av, null); else if (!k.feito) { k.feito = 'WhatsApp aberto'; guardarConversa(); } };
    }
    if (k.tipo === 'fazer') {
      d.append(el('h3', '', k.titulo)); const ul = el('ul'); for (const l of k.linhas || []) ul.append(el('li', '', l)); d.append(ul);
      if (k.feito) pe.append(el('p', 'feito', k.feito)); else { const b = bt(k.botao || 'Fazer', () => fazer(k, av, b)); pe.append(b); }
    }
    d.append(pe, av); if (k.tipo === 'zap' && k.feito) av.className = 'feito', av.textContent = k.feito; return d;
  }
  async function fazer(k, av, b) {
    if (b) { b.disabled = true; b.textContent = 'Fazendo'; } av.className = 'falha'; av.textContent = '';
    try {
      const d = await pedir({ action: 'fazer', bilhete: k.bilhete, tokens: acessos }); k.feito = d.feito; delete k.bilhete; guardarConversa();
      if (b) b.replaceWith(el('p', 'feito', d.feito)); else { av.className = 'feito'; av.textContent = d.feito; }
    } catch (x) {
      av.textContent = x.dito; if (b) { b.disabled = false; b.textContent = k.botao || 'Fazer'; }
      if (x.reconectar) { desligar(x.reconectar); $('bCon').click(); }
      if (x.entrar) { passe = ''; por('passe', ''); porta('entrar', 'Entre de novo para continuar. A sua conversa está guardada.'); }
    }
  }
  const desligar = (id) => { delete acessos[id]; ligados = ligados.filter((x) => x !== id); salvarCon(); };
  const situacao = () => conversa.flatMap((m) => m.cartoes || []).slice(-12).map((k) => `${(k.tipo === 'fazer' && k.titulo) || (k.tipo === 'zap' ? 'WhatsApp para ' + k.nome : k.tipo === 'orcamento' ? 'Orçamento para ' + k.orcamento.cliente : k.tipo === 'imagem' ? 'Imagem' : k.tipo === 'email' ? 'E-mail' : k.tipo === 'plano' ? 'Planos' : 'Relatório: ' + k.relatorio.titulo)}: ${k.feito ? 'feito' : k.tipo === 'fazer' ? 'a pessoa ainda não aprovou' : k.tipo === 'zap' ? 'pronto, ainda não aberto' : 'mostrado'}`.slice(0, 160));
  // O que o ANT faz com os conectores que a pessoa ligou
  const abrirPlanos = () => { $('bConta').onclick(); $('planos').scrollIntoView(); };
  function ideias() {
    if (!eu.trabalha) return [['Me ajude a decidir uma coisa'], ['Tenho uma ideia de negócio. Me diga a verdade sobre ela'], ['Ver o que a formiga faz no Pro', abrirPlanos]];
    const tem = (i) => ligados.includes(i), l = [];
    if (tem('fx') || tem('clientprospect')) l.push(['O que precisa da minha atenção hoje?']);
    if (tem('fx')) l.push(['Faça o relatório de uma obra, com gráficos e apresentação']);
    if (tem('imoveis')) l.push(['Junte as minhas pesquisas de imóveis num mapa, com gráficos, prós e contras']);
    if (tem('clientprospect')) l.push(['Ache 10 empresas para eu vender e deixe prontas para salvar'], ['Faça o relatório das minhas vendas']);
    if (tem('condominio')) l.push(['Faça a prestação de contas do condomínio, com gráficos']);
    if (l.length < 3) l.push(['Analisar uma planilha, foto ou PDF', () => $('arq').click()]);
    if (l.length < 4) l.push(['Crie uma arte para o meu negócio']);
    if (l.length < 4) l.push(['Monte um orçamento para um cliente']);
    if (l.length < 4 && tem('ainulon')) l.push(['Pesquise a fundo um assunto e me entregue o relatório']);
    if (!ligados.length) l.push(['Ligar os meus softwares', () => $('bCon').click()]);
    return l.slice(0, 5);
  }
  function desenhar() {
    $('fala').replaceChildren();
    if (!conversa.length) {
      const o = el('div', 'oi'); o.append(el('h1', '', `Oi, ${eu.nome.split(' ')[0]}. O que vamos carregar hoje?`), el('p', '', !eu.trabalha ? 'A formiga chegou pra trabalhar. No grátis a gente conversa. No Pro ela faz imagem, e-mail e relatório e trabalha dentro dos seus softwares.' : ligados.length ? 'A formiga chegou pra trabalhar. Eu consulto os seus softwares, monto relatórios e deixo o trabalho pronto. Você só aprova.' : 'A formiga chegou pra trabalhar. Leio planilha, foto e PDF, crio imagens, faço relatório com gráficos e orçamento. Ligue os seus softwares e eu trabalho dentro deles.'));
      const mc = el('div', 'mc'); mc.append(mascote()); o.prepend(mc);
      for (const [t, f] of ideias()) { const b = el('button', '', t); b.type = 'button'; b.onclick = f || (() => enviar(t)); o.append(b); }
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
    const leva = anexos.filter((a) => !a.lendo); const minha = { role: 'user', content: t, ...(leva.some((a) => a.novo) ? { anexos: leva.filter((a) => a.novo).map((a) => a.nome) } : {}) }; leva.forEach((a) => { a.novo = false; }); calar(); conversa.push(minha); balao(minha); descer(); $('m').value = ''; $('m').placeholder = 'Fale com o ANT'; medir();
    const d = el('div', 'msg ant'), usou = [], cartoes = [], us = el('p', 'usou'), c = el('div'); us.hidden = true; d.append(us, c); $('fala').append(d);
    let texto = '', erro = '', quadro = 0, fora = false; corte = new AbortController(); botao(true); trabalhando('Pensando');
    const pintar = () => { quadro = 0; const f = perto(); escrever(c, texto); if (f) descer(); };
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: corte.signal, body: JSON.stringify({ messages: conversa.slice(-24).map(({ role, content }) => ({ role, content })), fotos: leva.flatMap((a) => a.fotos || []).slice(-4), tabelas: leva.flatMap((a) => a.tabelas || []).slice(-3), textos: leva.flatMap((a) => a.textos || []).slice(-3), connectors: ligados, tokens: Object.fromEntries(ligados.filter((i) => acessos[i]).map((i) => [i, acessos[i]])), feitos: situacao(), memory: memoria, place: lugar, conta: passe }) });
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
          if (e.entrar_de_novo) e.entrar_de_novo.forEach(desligar);
          if (e.cartao) { const g = { ...e.cartao }; if (g.dados && g.tipo === 'imagem') { delete g.dados; AntAnexos.guardarImagem(g.id, e.cartao.dados); } cartoes.push(g); const f = perto(); d.append(cartao(e.cartao)); if (f) descer(); }
          if (e.eu) trocar(e);
          if (e.erro) erro = e.erro;
        }
      }
      if (!texto.trim() && !cartoes.length && !erro) erro = 'Fiquei sem resposta. Mande de novo, por favor.';
    } catch (e) { fora = !!e.entrar; if (e.name !== 'AbortError') erro = e.dito || 'Não consegui falar com o servidor. Confira a internet e tente de novo.'; }
    cancelAnimationFrame(quadro); pintar(); trabalhando(null); corte = null; botao(false);
    if (texto.trim() || cartoes.length) conversa.push({ role: 'assistant', content: texto.trim() || 'Deixei pronto no cartão.', usou, ...(cartoes.length ? { cartoes } : {}) });
    else { conversa.pop(); if (erro) $('m').value = t; else d.remove(); medir(); }   // não perde o que a pessoa escreveu
    if (texto.trim()) ouvir(d, texto);
    if (erro) c.append(el('p', 'falha', erro));
    guardarConversa(); descer();
    if (fora) { passe = ''; por('passe', ''); porta('entrar', 'Entre de novo para continuar. A sua conversa está guardada.'); }
  }
  const botao = (ocupado) => { $('ir').textContent = ocupado ? 'Parar' : 'Enviar'; $('ir').classList.toggle('parar', ocupado); };
  const medir = () => { const m = $('m'); m.style.height = 'auto'; m.style.height = m.scrollHeight + 'px'; };
  $('f').onsubmit = (e) => { e.preventDefault(); if (corte) corte.abort(); else enviar($('m').value); };
  $('m').oninput = medir;
  $('m').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); if (!corte) enviar($('m').value); } };
  $('bNova').onclick = () => { if (corte) corte.abort(); calar(); anexos = []; pintarAnexos(); conversa = []; guardar('conversa', []); setTimeout(desenhar); $('m').focus(); };

  /* ---------- anexos: foto, PDF e planilha ---------- */
  function pintarAnexos() {
    $('anexos').replaceChildren(...anexos.map((a) => { const s = el('span', 'anexo' + (a.erro ? ' ruim' : '')), x = el('button', '', 'Tirar'); if (a.fotos?.[0]) { const i = el('img'); i.src = a.fotos[0]; i.alt = ''; s.append(i); } s.append(el('span', '', a.erro ? `${a.nome}: ${a.erro}` : a.lendo ? `Lendo ${a.nome}` : a.nome + (a.nota ? `, ${a.nota}` : ''))); x.type = 'button'; x.setAttribute('aria-label', 'Tirar ' + a.nome); x.onclick = () => { anexos = anexos.filter((y) => y !== a); pintarAnexos(); }; s.append(x); return s; }));
  }
  async function anexar(arqs) {
    if (!eu.trabalha) return abrirPlanos();
    for (const f of [...arqs].slice(0, 4)) {
      const a = { nome: f.name.slice(0, 60), lendo: true, novo: true }; anexos = [...anexos.filter((x) => !x.erro), a].slice(-4); pintarAnexos();
      try { Object.assign(a, await AntAnexos.ler(f), { nome: a.nome }); } catch (e) { a.erro = e.dito || 'não consegui ler'; } a.lendo = false; pintarAnexos();
    }
    if (!$('m').value) $('m').placeholder = 'O que faço com isso?'; $('m').focus();
  }
  $('bAnexo').onclick = () => (eu.trabalha ? $('arq').click() : abrirPlanos()); $('arq').onchange = () => { anexar($('arq').files); $('arq').value = ''; };
  document.addEventListener('dragover', (e) => { if (eu) e.preventDefault(); }); document.addEventListener('drop', (e) => { if (eu && e.dataTransfer?.files.length) { e.preventDefault(); anexar(e.dataTransfer.files); } });
  $('m').addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); anexar(f); } });

  /* ---------- voz: falar com o ANT e ouvir a resposta ---------- */
  const Voz = window.SpeechRecognition || window.webkitSpeechRecognition; let ouvindo = null;
  if (Voz) {
    $('bVoz').hidden = false;
    $('bVoz').onclick = () => {
      if (ouvindo) return ouvindo.stop(); calar(); const r = ouvindo = new Voz(), antes = $('m').value; r.lang = navigator.language?.startsWith('pt') ? navigator.language : 'pt-BR'; r.interimResults = true;
      const fim = () => { ouvindo = null; $('bVoz').classList.remove('ligado'); $('bVoz').setAttribute('aria-label', 'Falar'); };
      r.onresult = (e) => { $('m').value = (antes ? antes + ' ' : '') + [...e.results].map((x) => x[0].transcript).join(''); medir(); }; r.onend = fim;
      r.onerror = (e) => { fim(); if (e.error === 'not-allowed') { $('m').placeholder = 'Libere o microfone no navegador para falar'; } };
      try { r.start(); $('bVoz').classList.add('ligado'); $('bVoz').setAttribute('aria-label', 'Parar de ouvir'); } catch { fim(); }
    };
  }
  function calar() { try { speechSynthesis.cancel(); } catch {} document.querySelectorAll('.ouvir').forEach((b) => { b.textContent = 'Ouvir'; }); }
  function ouvir(d, t) {
    if (!('speechSynthesis' in window) || !t.trim()) return; const b = el('button', 'ouvir', 'Ouvir'); b.type = 'button'; d.append(b);
    b.onclick = () => { const falando = b.textContent === 'Parar'; calar(); if (falando) return; const limpo = t.replace(/```[\s\S]*?```/g, ' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/https?:\/\/\S+/g, '').replace(/[*#`|_]/g, ' '); for (const p of limpo.match(/[^.!?\n]+[.!?]*/g) || []) if (p.trim()) { const u = new SpeechSynthesisUtterance(p.trim()); u.lang = 'pt-BR'; u.onerror = () => { b.textContent = 'Ouvir'; }; speechSynthesis.speak(u); b.ultima = u; } if (b.ultima) b.ultima.onend = () => { b.textContent = 'Ouvir'; }; b.textContent = 'Parar'; };
  }
  /* ---------- planos e Enterprise ---------- */
  function pintarPlanos() {
    $('planos').replaceChildren(...PLANOS.map(([n, p, ...x]) => {
      const d = el('div', 'plano'), u = el('ul'), url = links[n.toLowerCase()]; d.append(el('h3', '', n), el('p', 'preco', p)); x.forEach((t) => u.append(el('li', '', t))); d.append(u);
      if (n === eu.plano) { d.append(el('p', 'feito', eu.equipe ? `Você usa pela equipe de ${eu.equipe}` : 'Seu plano')); if (eu.assina && !eu.equipe) { const a = el('a', '', links.portal ? 'Trocar cartão ou cancelar' : 'Cancelar pelo WhatsApp'); a.href = links.portal || zap('Quero cancelar a minha assinatura do ANT. O meu e-mail é ' + eu.email); a.target = '_blank'; a.rel = 'noopener'; d.append(a); } }
      else if (n !== 'Grátis' && !eu.equipe) {
        if (eu.assina) { const a = el('a', '', 'Mudar para o ' + n); a.href = zap(`Quero mudar para o ANT ${n}. O meu e-mail é ${eu.email}`); a.target = '_blank'; a.rel = 'noopener'; d.append(a); }
        else if (/^https:\/\/buy\.stripe\.com\//.test(url || '')) { const a = el('a', 'botao', 'Assinar o ' + n), h = new URL(url); h.searchParams.set('client_reference_id', 'ant_' + eu.id); h.searchParams.set('prefilled_email', eu.email); a.href = h.href; d.append(a); }
        else d.append(el('p', '', 'Em breve'));
      } return d;
    }));
  }
  const zap = (t) => 'https://wa.me/5581992512747?text=' + encodeURIComponent(t);
  const trocar = (d) => { if (d.eu) { eu = d.eu; por('eu', eu); AntRelatorio.marcar(eu.marca); } };
  let logo = '';
  function pintarEmpresa() {
    const e = eu.plano === 'Enterprise', dono = e && !eu.equipe; $('ent').hidden = !e; $('entDono').hidden = !dono; $('cEq').hidden = !eu.equipe; if (eu.equipe) { const b = el('button', '', 'Sair da equipe'); b.type = 'button'; b.onclick = async () => { try { trocar(await pedir({ action: 'sair-equipe' })); $('bConta').onclick(); } catch (x) { b.after(el('p', 'falha', x.dito)); } }; $('cEq').replaceChildren(`Equipe de ${eu.equipe}. `, b); }
    $('bResumo').textContent = eu.resumo ? 'Desligar o resumo' : 'Ligar o resumo'; $('rF').textContent = ''; if (!dono) return;
    $('mN').value = eu.marca?.nome || ''; $('mC').value = eu.marca?.cor || '#3c7422'; logo = eu.marca?.logo || ''; $('mI').hidden = !logo; if (logo) $('mI').src = logo; $('mF').textContent = $('eF').textContent = ''; $('eq').replaceChildren(); pedir({ action: 'equipe' }).then(pintarEquipe).catch(() => {});
  }
  function pintarEquipe(d) { $('eqP').textContent = `${d.pessoas.length + 1} de ${d.limite} pessoas, contando você. Todos usam as mensagens do mesmo plano, e cada um tem a sua conversa.`; $('eq').replaceChildren(...d.pessoas.map((p) => { const l = el('li', '', `${p.nome}, ${p.email}`), b = el('button', '', 'Tirar'); b.type = 'button'; b.setAttribute('aria-label', 'Tirar ' + p.nome); b.onclick = () => pedir({ action: 'tirar', id: p.id }).then(pintarEquipe).catch((x) => { $('eF').textContent = x.dito; }); l.append(b); return l; })); }
  $('bResumo').onclick = async () => { const b = $('bResumo'); b.disabled = true; try { const ligar = !eu.resumo; trocar(await pedir({ action: 'resumo', ligar, tokens: acessos })); pintarEmpresa(); $('rF').className = 'feito'; $('rF').textContent = ligar ? 'Ligado. O primeiro chega amanhã de manhã.' : 'Desligado, e os acessos foram apagados.'; } catch (x) { $('rF').className = 'falha'; $('rF').textContent = x.dito; } b.disabled = false; };
  $('mL').onchange = async () => { const f = $('mL').files[0]; if (!f) return; try { const b = await createImageBitmap(f), k = Math.min(1, 420 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, b.width * k); c.height = Math.max(1, b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); logo = c.toDataURL('image/webp', .9); if (logo.length > 210000) logo = c.toDataURL('image/jpeg', .7); $('mI').src = logo; $('mI').hidden = false; } catch { $('mF').textContent = 'Não consegui abrir este logotipo. Use PNG ou JPG.'; } };
  $('fMarca').onsubmit = async (e) => { e.preventDefault(); const f = $('mF'); try { trocar(await pedir({ action: 'marca', marca: { nome: $('mN').value, cor: $('mC').value, logo } })); f.className = 'feito'; f.textContent = 'Marca salva.'; } catch (x) { f.className = 'falha'; f.textContent = x.dito; } };
  $('fEq').onsubmit = async (e) => { e.preventDefault(); const f = $('eF'); f.className = 'falha'; f.textContent = ''; try { const d = await pedir({ action: 'convidar', email: $('eE').value }); f.className = 'feito'; f.textContent = `Convite enviado para ${d.enviado}.`; $('eE').value = ''; } catch (x) { f.textContent = x.dito; } };
  // Convite aberto pelo e-mail: espera a pessoa entrar na conta e só entra na equipe se ela tocar no botão
  function oferecerConvite() {
    if (!convite || !eu) return; const d = el('div', 'cartao'), b = el('button', 'add', 'Entrar na equipe'), f = el('p', 'falha'), pe = el('div', 'pe'), n = el('button', '', 'Agora não'); b.type = n.type = 'button'; pe.append(b, n); d.append(el('h3', '', 'Você foi convidado para uma equipe no ANT Enterprise'), el('p', '', 'Você passa a usar o plano da equipe. As suas conversas continuam só suas.'), pe, f); n.onclick = () => { convite = ''; d.remove(); };
    b.onclick = async () => { b.disabled = true; try { const x = await pedir({ action: 'aceitar', convite }); convite = ''; trocar(x); d.replaceChildren(el('p', 'feito', `Pronto. Você está na equipe de ${x.equipe}.`)); } catch (x) { f.textContent = x.dito; b.disabled = false; } }; $('aviso').replaceChildren(d); rolo.scrollTop = 0;
  }

  const PLANOS = [['Grátis', 'R$ 0', 'Só conversa', '15 mensagens para conhecer', 'Sem imagem, e-mail, arquivo e conectores'], ['Pro', 'R$ 60 por mês', '350 mensagens por semana', '25 imagens por semana', 'E-mail, WhatsApp e orçamento prontos', 'Relatório com gráficos e apresentação', 'Lê planilha, foto e PDF', 'Trabalha dentro dos seus softwares'], ['Enterprise', 'R$ 400 por mês', 'Tudo do Pro, sem limite por semana', '10.000 mensagens por mês', '1.000 imagens por mês', 'Equipe de até 10 pessoas', 'A marca da sua empresa nos relatórios e orçamentos', 'Resumo por e-mail toda manhã']];

  /* ---------- conectores: a pessoa adiciona um por um ---------- */
  function salvarCon() { guardar('conectores', ligados); guardar('acessos', acessos); $('bCon').textContent = ligados.length ? `Conectores (${ligados.length})` : 'Conectores'; if (eu && !conversa.length && !corte) desenhar(); }
  // O lema aparece na hora em que a formiga entra em um software
  let some = 0;
  function chegou(nome) { const c = $('chegou'); clearTimeout(some); c.querySelector('span').textContent = nome + ' ligado. Aqui é trabalho duro.'; ($('dCon').open ? $('dCon') : document.body).append(c); c.hidden = true; void c.offsetWidth; c.hidden = false; some = setTimeout(() => { c.hidden = true; }, 2600); c.onclick = () => { c.hidden = true; }; }
  function mostrarCon(aberto) {
    $('txC').textContent = eu.trabalha ? 'Nenhum vem ligado. Adicione só os que você quiser que o ANT use.' : 'No Pro e no Enterprise ela trabalha dentro destes softwares.';
    $('cons').replaceChildren(...lista.map((k) => {
      const on = ligados.includes(k.id), d = el('div', 'con'), b = el('button', on ? '' : 'add', !eu.trabalha ? 'Ver planos' : on ? 'Remover' : 'Adicionar'); b.type = 'button'; b.setAttribute('aria-label', b.textContent + ' ' + k.nome);
      d.append(el('h3', '', k.nome), el('p', '', k.resumo), b);
      b.onclick = () => {
        if (!eu.trabalha) { $('dCon').close(); return abrirPlanos(); }
        if (on) { ligados = ligados.filter((x) => x !== k.id); delete acessos[k.id]; }
        else if (k.entrar && !acessos[k.id]) return mostrarCon(k.id);
        else { ligados.push(k.id); chegou(k.nome); }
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
        acessos[k.id] = d.token; ligados.push(k.id); chegou(k.nome); salvarCon(); mostrarCon();
      } catch (x) { a.textContent = x.dito || 'Não consegui entrar. Confira a internet e tente de novo.'; b.disabled = false; }
    };
    return f;
  }
  const buscar = () => fetch(API).then((r) => r.json()).then((d) => { links = d.links || {}; lista = d.conectores || []; const ids = lista.map((x) => x.id); ligados = ligados.filter((x) => ids.includes(x)); $('cheg').textContent = d.chegando?.length ? 'A caminho: ' + d.chegando.join(', ') + '.' : ''; salvarCon(); }).catch(() => {});
  $('bCon').onclick = async () => { $('dCon').showModal(); if (!lista.length) await buscar(); mostrarCon(); };
  for (const d of document.querySelectorAll('dialog')) { d.querySelector('[data-x]').onclick = () => d.close(); d.onclick = (e) => { if (e.target === d) d.close(); }; }

  /* ---------- porta de entrada: ninguém conversa sem conta ---------- */
  const TELAS = {
    criar: { t: 'Qual tarefa toma o seu tempo toda semana?', s: 'Crie a sua conta e conte para o ANT. O começo é grátis, sem cartão.', b: 'Criar conta', campos: 'NESA', a: ['Já tenho conta', 'entrar'] },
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
    eu = d.eu; AntRelatorio.marcar(eu.marca); passe = d.token || passe; por('eu', eu); por('passe', passe); carregar();
    document.body.classList.remove('fechado'); $('porta').hidden = true; $('pP').value = ''; salvarCon(); desenhar(); if (!lista.length) buscar(); if (pedido) { $('m').value = pedido; pedido = ''; medir(); $('m').focus(); } oferecerConvite();
  }
  function sair(aviso) {
    if (corte) corte.abort(); document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('ant_')) localStorage.removeItem(k); } catch {}
    AntAnexos.apagarImagens(); AntRelatorio.marcar(null); calar(); anexos = []; pintarAnexos(); eu = null; passe = ''; $('aviso').replaceChildren(); carregar(); $('fala').replaceChildren(); $('m').value = ''; porta('entrar', aviso);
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
  $('bConta').onclick = () => { $('cN').textContent = eu.nome; $('cE').textContent = eu.email; $('cP').textContent = `Plano ${eu.plano}: ${eu.usadas} de ${eu.limite} mensagens usadas${{ semana: ' nesta semana', 'mês': ' neste mês' }[eu.periodo] || ''}.${eu.limite_imagens ? ` Imagens: ${eu.imagens} de ${eu.limite_imagens}.` : ''}`; pintarPlanos(); pintarEmpresa(); $('aP').value = $('aF').textContent = ''; $('dConta').showModal(); };
  $('bSair').onclick = () => sair('Você saiu.');
  $('fa').onsubmit = async (e) => { e.preventDefault(); try { await pedir({ action: 'apagar', password: $('aP').value }); sair('A sua conta foi apagada.'); } catch (x) { $('aF').textContent = x.dito; } };

  try { for (const k of ['conversa', 'conectores', 'acessos', 'memoria']) localStorage.removeItem('ant_' + k); } catch {}  // sobras de quando não havia conta
  carregar();
  addEventListener('hashchange', () => { if (/^#(convite|nova-senha)=/.test(location.hash)) location.reload(); });
  const cv = location.hash.match(/^#convite=([\w.-]{20,1000})$/); if (cv) { convite = cv[1]; history.replaceState(null, '', location.pathname + location.search); }
  const link = location.hash.match(/^#nova-senha=([a-f0-9]{64})$/);
  if (link) { chave = link[1]; history.replaceState(null, '', location.pathname + location.search); porta('nova'); }
  else if (passe && eu) { abrir({ eu }); pedir({ action: 'eu' }).then(trocar).catch((x) => { if (x.entrar) { passe = ''; por('passe', ''); porta('entrar', 'Entre de novo para continuar. A sua conversa está guardada.'); } }); }
  else porta('criar', convite ? 'Crie a conta com o e-mail que recebeu o convite. Se já tem, toque em Já tenho conta.' : '');
})();
