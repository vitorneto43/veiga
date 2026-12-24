// Página do programa de parceria: apresentação, cadastro e painel do parceiro.
(() => {
  const API = 'https://www.clientprospect.online/api/parceria', $ = i => document.getElementById(i);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const din = (c, m = 'brl') => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: m.toUpperCase() }), dia = d => new Date(d).toLocaleDateString('pt-BR');
  // Planos em centavos. O valor da comissão de verdade é sempre calculado no servidor, sobre o que o cliente pagou.
  const PLANOS = [['Real Condominimo', '', 11800], ['FX', 'Essencial', 14900], ['FX', 'Pro', 29900], ['FX', 'Enterprise', 69900], ['Client Prospect', 'Pro', 9700], ['Client Prospect', 'Empresa', 29700]];
  const TEXTOS = {
    'Real Condominimo': ['real-condominimo', 'Seu condomínio ainda usa caderno e grupo de WhatsApp? O Real Condominimo junta financeiro, portaria, encomendas, reservas e avisos num lugar só. São R$ 118 por mês pelo condomínio inteiro, com 15 dias grátis.'],
    'FX': ['fx', 'Tem vidraçaria? O FX organiza projetos, compras, estoque, instalação e o financeiro de cada obra. Dá para testar 14 dias grátis, sem cartão.'],
    'Client Prospect': ['client-prospect', 'Precisa de mais clientes? O Client Prospect encontra empresas por tipo e cidade e acompanha cada venda. O plano grátis tem 50 empresas por mês.']
  };

  // Primeira mensagem curta e sem link: parece conversa, não propaganda. O link vai quando a empresa responde.
  const VENDA = {
    'Real Condominimo': { slug: 'real-condominimo', dor: 'Vocês cuidam de condomínio? Queria saber como fazem hoje com financeiro, portaria, encomendas e avisos: é no papel, em planilha ou no WhatsApp?',
      oferta: 'O Real Condominimo junta financeiro, portaria, encomendas, reservas e avisos num sistema só. São R$ 118 por mês pelo condomínio inteiro, sem cobrar por morador, e dá para testar 15 dias grátis.' },
    'FX': { slug: 'fx', dor: 'Como vocês controlam as obras hoje: caderno, planilha ou WhatsApp?',
      oferta: 'O FX é um sistema feito só para vidraçaria: junta medição, pedido de vidro, estoque, agenda de instalação e o financeiro de cada obra. Os planos começam em R$ 149 por mês, e dá para testar 14 dias grátis, sem cartão.' },
    'Client Prospect': { slug: 'client-prospect', dor: 'Vocês vendem para outras empresas? Queria saber como procuram cliente novo hoje.',
      oferta: 'O Client Prospect lista empresas por tipo e cidade, com telefone, e acompanha cada venda. Dá para começar grátis, com 50 empresas por mês.' }
  };

  /* ---------- o céu ---------- */
  function ceu(alvo) {
    alvo.innerHTML = `<svg viewBox="0 0 600 220" aria-hidden="true"><rect id="fundo" width="600" height="220" fill="#1b2436"/>
      <g id="sol" style="transform-origin:300px 112px"><circle cx="300" cy="112" r="82" fill="#ffb627" opacity=".18"/><circle cx="300" cy="112" r="56" fill="#ffc94d"/><path d="M278 118q22 24 44 0" fill="none" stroke="#7a4a00" stroke-width="5" stroke-linecap="round"/><circle cx="282" cy="101" r="5" fill="#7a4a00"/><circle cx="318" cy="101" r="5" fill="#7a4a00"/></g>
      <g id="chuva" stroke="#7fb4ff" stroke-width="5" stroke-linecap="round"><path d="M236 156v16"/><path d="M262 164v16"/><path d="M288 156v16"/><path d="M314 164v16"/><path d="M340 156v16"/><path d="M366 164v16"/></g>
      <path id="nuvem" d="M232 146a34 34 0 0 1-4-68 52 52 0 0 1 99-20 42 42 0 0 1 48 34 28 28 0 0 1-3 54z" fill="#8b9ab8"/></svg>`;
    const g = i => alvo.querySelector('#' + i);
    return n => { // 0 = tempestade, 1 a 4 = abrindo, 5+ = sol
      const f = n >= 5 ? 1 : n ? .35 + n * .1 : 0;
      g('sol').style.transform = `translateY(${(1 - f) * 34}px) scale(${.7 + f * .3})`; g('sol').style.opacity = n ? 1 : 0;
      g('chuva').style.opacity = n ? 0 : 1; g('nuvem').style.transform = `translate(${n ? 70 + f * 90 : 0}px,${n ? 22 : 0}px)`; g('nuvem').setAttribute('fill', n ? '#dfe7f7' : '#8b9ab8');
      g('fundo').setAttribute('fill', n >= 5 ? '#2769b5' : n ? '#26476f' : '#1b2436');
    };
  }
  const c1 = ceu($('ceu1')), c2 = ceu($('ceu2'));

  /* ---------- apresentação ---------- */
  PLANOS.forEach(([s, p, v], i) => { $('sw').append(new Option(p ? `${s} ${p}` : s, i)); const tr = el('tr'), a = el('td', '', p ? `${s} ${p}` : s); a.append(el('small', '', `O cliente paga ${din(v)} por mês`)); tr.append(a, ...[1, 5, 10].map(n => el('td', '', (Math.floor(v / 4) * n / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })))); $('precos').append(tr); });
  $('sw').value = 2;
  function simular() {
    const n = +$('qt').value, um = Math.floor(PLANOS[$('sw').value][2] / 4), v = um * n;
    $('conta').textContent = n ? `${n} ${n === 1 ? 'cliente' : 'clientes'} × ${din(um)} =` : `Cada cliente vale ${din(um)} por mês`;
    $('ganho').textContent = din(v); $('qtn').textContent = n; $('qtl').textContent = n === 1 ? 'indicação que virou cliente' : 'indicações que viraram clientes'; $('menos').disabled = n <= 0; $('mais').disabled = n >= 30; c1(n);
    $('frase').textContent = n ? `por mês, enquanto ${n === 1 ? 'ele continuar' : 'eles continuarem'} pagando` : 'Todo mundo começa do zero. Toque no + para ver o tempo abrir.';
  }
  $('sw').onchange = $('qt').oninput = simular; simular();
  $('menos').onclick = () => { $('qt').stepDown(); simular(); }; $('mais').onclick = () => { $('qt').stepUp(); simular(); };
  $('irEntrar').onclick = () => { $('entrar').scrollIntoView(); $('eMail').focus({ preventScroll: true }); };

  /* ---------- servidor ---------- */
  let token = null; try { token = localStorage.getItem('vg_parceiro'); } catch {}
  const guardar = t => { token = t; try { t ? localStorage.setItem('vg_parceiro', t) : localStorage.removeItem('vg_parceiro'); } catch {} };
  async function api(dados) {
    let r; try { r = await fetch(API, { method: dados ? 'POST' : 'GET', headers: { ...(dados ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: dados ? JSON.stringify(dados) : undefined }); }
    catch { throw new Error('Sem conexão com o servidor. Verifique a internet e tente de novo.'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || 'Erro no servidor. Tente de novo.'), { status: r.status });
    return j;
  }
  function envio(form, dados, depois) {
    form.onsubmit = async e => {
      e.preventDefault(); const b = form.querySelector('button.b'), m = form.querySelector('.msg'); b.disabled = true; m.className = 'msg'; m.textContent = 'Enviando...';
      try { const r = await api(dados()); m.textContent = ''; await depois(r, m); } catch (x) { m.className = 'msg e'; m.textContent = x.message; }
      b.disabled = false; if (form.id === 'fb') b.textContent = 'Buscar empresas';
    };
  }
  /* ---------- achar clientes ---------- */
  let L = [], B = null, eu = null, pulados = new Set(), aberto = null, linkBase = '';
  envio($('fb'), () => { $('fb').querySelector('.b').textContent = 'Procurando, pode levar até 1 minuto...'; return { action: 'buscarClientes', product: $('bSw').value, niche: $('bNi').value, city: $('bCi').value, state: $('bUf').value }; }, async (r, m) => {
    try { localStorage.setItem('vg_busca', JSON.stringify([$('bSw').value, $('bCi').value, $('bUf').value])); } catch {}
    aberto = null; await abrir(); m.className = r.saved ? 'msg' : 'msg e';
    m.textContent = r.saved ? `${r.saved} ${r.saved === 1 ? 'empresa nova' : 'empresas novas'} para você chamar. Você tem ${B.keepDays} dias para falar com elas.` : r.found ? 'As empresas daqui já estão com outros parceiros. Tente outra cidade.' : 'Não achei empresas desse tipo nessa cidade. Tente uma cidade maior ou vizinha.';
    if (r.saved) $('fila').scrollIntoView({ behavior: 'smooth' });
  });
  const nichos = () => { const l = B.niches[$('bSw').value] || []; $('bNi').replaceChildren(...l.map(x => new Option(x, x))); $('bNl').hidden = l.length < 2; };
  $('bSw').onchange = nichos;
  const SL = { novo: ['Ainda não chamada', 'w'], chamado: ['Chamada, esperando resposta', 'w'], respondeu: ['Respondeu', 'ok'], indicado: ['Virou indicação sua', 'ok'], naoquer: ['Não quer', 'n'], parar: ['Pediu para não chamar', 'n'], errado: ['Número errado', 'n'] };
  const velho = l => Date.now() - new Date(l.last_contact) > B.retryDays * 864e5;
  function fila() {
    const l = L.filter(x => !pulados.has(x.id)), cheio = B.today >= B.daily;
    return [...l.filter(x => x.status === 'respondeu'), ...l.filter(x => x.status === 'chamado' && x.contacts < B.messages && velho(x)), ...(cheio ? [] : l.filter(x => x.status === 'novo').sort((a, b) => !!b.whatsapp - !!a.whatsapp))];
  }
  async function agir(dados, depois) { const e = $('leadMsg'); try { await api(dados); if (depois) depois(); await abrir(); } catch (x) { if (e) { e.className = 'msg e'; e.textContent = x.message; } else alert(x.message); } }
  function cartao() {
    const q = fila(), l = (aberto && L.find(x => x.id === aberto)) || q[0], k = $('fila'); k.replaceChildren();
    const novos = L.filter(x => x.status === 'novo').length;
    if (!l) { if (L.length) { const c = el('div', 'lead'); c.append(el('h3', '', B.today >= B.daily ? 'Por hoje chega!' : 'Nenhuma empresa para chamar agora'), el('p', '', B.today >= B.daily ? `Você chamou ${B.today} empresas novas. Volte amanhã para continuar: chamar gente demais num dia pode bloquear o seu WhatsApp.` : 'Faça uma busca nova em outra cidade ou com outro software.')); k.append(c); } return; }
    const v = VENDA[l.product], nome = eu.name.split(/\s+/)[0], c = el('div', 'lead'), resp = l.status === 'respondeu', dois = l.status === 'chamado';
    c.append(el('p', '', `${l.product}. Novas hoje: ${B.today} de ${B.daily}. Faltam ${novos}.`), el('h3', '', l.name), el('p', '', [l.address || `${l.city}, ${l.state}`, l.phone || l.email].filter(Boolean).join('. ')));
    const tx = el('textarea'); tx.setAttribute('aria-label', 'Mensagem para ' + l.name);
    tx.value = resp ? `Que bom que respondeu! ${v.oferta}\n\nVeja aqui como funciona: ${linkBase}&s=${v.slug}\n\nSe quiser, eu peço para a equipe te mostrar. Qual o melhor horário?`
      : dois ? `Oi! Aqui é ${nome} de novo, da parceria da Veiga Softwares. ${v.oferta}\n\nFaz sentido para vocês? Se não fizer, é só me dizer que eu não chamo mais.`
      : `Olá, tudo bem? Aqui é ${nome}, da parceria da Veiga Softwares. Achei o contato da ${l.name} em um cadastro público de empresas.\n\n${v.dor}\n\nSe não quiser receber mensagem, é só me avisar que eu não chamo mais.`;
    const espera = jaChamou === l.id || (dois && (!velho(l) || l.contacts >= B.messages));
    if (espera) c.append(el('p', '', jaChamou === l.id ? 'Contato anotado! Siga para a próxima. Quando ela responder, abra a empresa na lista abaixo e toque em "Ela respondeu".' : l.contacts >= B.messages ? 'Você já mandou as duas mensagens. Agora é com ela.' : `Você chamou em ${dia(l.last_contact)}. Espere ${B.retryDays} dias antes de mandar outra.`));
    else c.append(el('b', '', resp ? 'Ela respondeu. Mande a explicação:' : dois ? 'Já faz uns dias. Segunda e última mensagem:' : 'Mensagem pronta (pode mudar):'), tx);
    const chamar = (t, href) => { const a = el('a', 'b', t); a.target = '_blank'; a.rel = 'noopener'; a.href = href(); a.onclick = () => { a.href = href(); aberto = l.id; setTimeout(() => agir({ action: 'chamei', id: l.id }, () => { jaChamou = l.id; }), 0); }; return a; };
    if (!espera) {
      if (l.whatsapp) c.append(chamar('Chamar no WhatsApp', () => `https://wa.me/${l.whatsapp}?text=${encodeURIComponent(tx.value)}`));
      else if (l.phone) c.append(chamar('Ligar para ' + l.phone, () => 'tel:' + l.phone.replace(/[^\d+]/g, '')));
      else c.append(chamar('Mandar e-mail', () => `mailto:${l.email}?subject=${encodeURIComponent('Sistema para a ' + l.name)}&body=${encodeURIComponent(tx.value)}`));
    }
    const bot = (t, f, cls) => { const x = el('button', 'b m ' + (cls ?? 's'), t); x.type = 'button'; x.onclick = f; return x; }, r = el('div', 'row'), prox = () => { aberto = null; jaChamou = null; };
    const marca = (t, s) => bot(t, () => agir({ action: 'resposta', id: l.id, status: s }, prox));
    if (jaChamou === l.id) r.append(bot('Próxima empresa', () => { prox(); cartao(); }, ''), bot('Não cheguei a mandar', () => agir({ action: 'naoChamei', id: l.id }, () => { jaChamou = null; })));
    else if (l.status === 'novo') r.append(bot('Pular', () => { pulados.add(l.id); prox(); cartao(); }));
    if (l.contacts > 0) {
      if (!resp) r.append(bot('Ela respondeu', () => agir({ action: 'resposta', id: l.id, status: 'respondeu' }, () => { aberto = l.id; jaChamou = null; })));
      r.append(marca('Não quer', 'naoquer'), marca('Número errado', 'errado'), marca('Pediu para não chamar', 'parar'));
      const g = el('div'), lb = el('label', 'ck'), ck = el('input'); ck.type = 'checkbox'; lb.append(ck, el('span', '', 'A empresa demonstrou interesse e sabe que vou passar o contato dela.')); g.style.marginTop = '16px';
      const bi = bot('Guardar como minha indicação', () => ck.checked ? agir({ action: 'leadIndicar', id: l.id, consent: true }, prox) : ck.focus(), ''); bi.style.cssText = 'width:100%;margin-top:10px'; g.append(lb, bi);
      c.append(r); if (resp) c.append(g);
    } else c.append(r);
    const m = el('p', 'msg'); m.id = 'leadMsg'; m.setAttribute('role', 'status'); c.append(m); k.append(c);
  }
  let jaChamou = null;
  function busca(d) {
    L = d.leads; B = d.search; eu = d.me; linkBase = 'https://www.veigasoftwares.com.br/indicado/?c=' + eu.code;
    if (!$('bSw').options.length) { $('bSw').replaceChildren(...Object.keys(B.niches).map(p => new Option(p, p))); let g = null; try { g = JSON.parse(localStorage.getItem('vg_busca')); } catch {} if (Array.isArray(g)) { $('bSw').value = g[0]; $('bCi').value = g[1]; $('bUf').value = g[2]; } else { $('bUf').value = 'PE'; $('bCi').value = d.me.city || ''; } nichos(); }
    $('fb').querySelector('.b').textContent = 'Buscar empresas'; cartao();
    const f = L.filter(x => x.status !== 'novo'); $('lisD').hidden = !f.length; $('lisT').textContent = `Empresas que você já chamou (${f.length})`;
    $('lista').replaceChildren(...f.map(x => { const i = el('div', 'it'), p = el('p'), [t, c] = SL[x.status]; p.append(el('span', 'st ' + c, t), `. ${x.product}, ${x.city}. Falou em ${dia(x.last_contact)}.`); i.append(el('b', '', x.name), p);
      if (['chamado', 'respondeu'].includes(x.status)) { const b = el('button', 'b s m', 'Abrir'); b.type = 'button'; b.style.marginTop = '8px'; b.onclick = () => { aberto = x.id; jaChamou = null; cartao(); $('fila').scrollIntoView({ behavior: 'smooth' }); }; i.append(b); } return i; }));
  }

  const entrou = async r => { guardar(r.token); await abrir(); scrollTo(0, 0); };
  envio($('fc'), () => ({ action: 'cadastrar', name: $('cNome').value, whatsapp: $('cZap').value, city: $('cCid').value, email: $('cMail').value, password: $('cSen').value, terms: $('cOk').checked }), entrou);
  envio($('fe'), () => ({ action: 'entrar', email: $('eMail').value, password: $('eSen').value }), entrou);
  envio($('fi'), () => ({ action: 'indicar', product: $('iSw').value, company: $('iEmp').value, whatsapp: $('iZap').value, email: $('iMail').value, doc: $('iDoc').value, contact: $('iCon').value, note: $('iObs').value, consent: $('iOk').checked }),
    async (_, m) => { const s = $('iSw').value; $('fi').reset(); await abrir(); $('iSw').value = s; m.textContent = 'Indicação guardada. Peça para o cliente usar esse mesmo contato no cadastro.'; });
  envio($('fp'), () => ({ action: 'pix', pix_type: $('pTipo').value, pix_key: $('pKey').value, pix_name: $('pNome').value, password: $('pSen').value }), async (_, m) => { $('fp').reset(); await abrir(); m.textContent = 'Chave Pix salva.'; });
  envio($('fs'), () => ({ action: 'senha', password: $('sA').value, nova: $('sN').value }), (r, m) => { guardar(r.token); $('fs').reset(); m.textContent = 'Senha trocada.'; });
  $('sair').onclick = () => { guardar(null); location.hash = ''; location.reload(); };

  /* ---------- painel do parceiro ---------- */
  const soma = l => { const s = {}; l.forEach(c => { s[c.currency] = (s[c.currency] || 0) + c.cents; }); return Object.entries(s).sort().map(([m, v]) => din(v, m)).join(' + ') || din(0); };
  async function abrir() {
    if (!token) return;
    let d; try { d = await api(); } catch (e) { if (e.status === 401 || e.status === 403) guardar(null); const m = $('fe').querySelector('.msg'); m.className = 'msg e'; m.textContent = e.message; return; }
    $('fora').hidden = $('irEntrar').hidden = true; $('dentro').hidden = $('sair').hidden = false;
    const { me, refs, commissions: cs, rules } = d, livre = c => Date.now() - new Date(c.paid_at) >= rules.hold * 864e5;
    $('ola').textContent = `Olá, ${me.name.split(/\s+/)[0]}!`;
    $('faltaPix').hidden = !!me.pix_key; $('faltaPix').innerHTML = '<a href="#pix">Cadastre a sua chave Pix</a> para poder receber.';
    busca(d);
    const n = refs.filter(r => r.status === 'cliente').length; c2(n);
    $('nivel').textContent = n === 0 ? 'Seu primeiro cliente faz a chuva parar.' : n < 5 ? `${n} ${n === 1 ? 'cliente' : 'clientes'}. Com 5, o sol abre de vez.` : n < 20 ? `${n} clientes. Tempo aberto!` : `${n} clientes. Você é parceiro de ouro!`;
    const abertas = cs.filter(c => c.status === 'aberta');
    $('nums').replaceChildren(...[['Para receber', soma(abertas)], ['Já recebido', soma(cs.filter(c => c.status === 'paga'))], ['Indicações', refs.length]].map(([a, b]) => { const x = el('div'); x.append(el('span', '', a), el('b', '', b)); return x; }));
    const s = $('iSw').value; $('iSw').replaceChildren(...d.products.map(p => new Option(p, p))); if (s) $('iSw').value = s;

    const link = 'https://www.veigasoftwares.com.br/indicado/?c=' + me.code, zap = t => 'https://wa.me/?text=' + encodeURIComponent(t);
    $('meuLink').textContent = link; $('zap').href = zap('Conheça os softwares da Veiga Softwares: ' + link);
    const copiar = (b, t) => async () => { const o = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Copiado'; } catch { b.textContent = 'Não consegui copiar'; } setTimeout(() => { b.textContent = o; }, 1800); };
    $('copiar').onclick = copiar($('copiar'), link);
    $('material').replaceChildren(...d.products.filter(p => TEXTOS[p]).map(p => {
      const [slug, t] = TEXTOS[p], x = el('details'), txt = `${t}\n\n${link}&s=${slug}`, r = el('div', 'row'), b = el('button', 'b s m', 'Copiar texto'), a = el('a', 'b s m', 'Mandar no WhatsApp'), v = el('a', 'b s m', 'Baixar o vídeo');
      b.type = 'button'; b.onclick = copiar(b, txt); a.href = zap(txt); a.target = '_blank'; a.rel = 'noopener'; v.href = `/videos/${slug}.mp4`; v.download = `Veiguinha ${p}.mp4`; r.append(b, a, v); x.append(el('summary', '', p), el('p', '', t), r); return x;
    }));

    const ST = { indicada: ['Esperando o cliente assinar', 'w'], conferir: ['Em conferência', 'w'], cliente: ['Virou cliente', 'ok'], recusada: ['Não valeu', 'n'] };
    $('refs').replaceChildren(...(refs.length ? refs.map(r => {
      const x = el('div', 'it'), venceu = r.status === 'indicada' && Date.now() - new Date(r.created_at) > rules.window * 864e5, [t, c] = venceu ? ['Prazo de 90 dias terminou', 'n'] : ST[r.status], p = el('p');
      p.append(el('span', 'st ' + c, t), ` em ${r.product}. Indicação de ${dia(r.created_at)}${r.origin === 'link' ? ', pelo seu link' : r.origin === 'busca' ? ', achada na busca' : ''}.`); x.append(el('b', '', r.company), p); if (r.status === 'recusada' && r.reason) x.append(el('p', '', r.reason)); return x;
    }) : [el('p', '', 'A sua primeira indicação aparece aqui.')]));
    const nome = Object.fromEntries(refs.map(r => [r.id, r.company]));
    $('coms').replaceChildren(...(cs.length ? cs.map(c => {
      const x = el('div', 'it'), p = el('p'), lib = new Date(new Date(c.paid_at).getTime() + rules.hold * 864e5);
      p.append(el('span', 'st ' + (c.status === 'cancelada' ? 'n' : c.status === 'paga' ? 'ok' : 'w'), c.status === 'paga' ? `Pix feito em ${dia(c.settled_at)}` : c.status === 'cancelada' ? 'Cancelada' : livre(c) ? 'Liberada, esperando o Pix' : `Liberada em ${dia(lib)}`), `. ${c.product}, o cliente pagou em ${dia(c.paid_at)}.`);
      x.append(el('b', '', `${din(c.cents, c.currency)}: ${nome[c.ref_id] || 'cliente'}`), p); return x;
    }) : [el('p', '', 'Quando um cliente seu pagar, a comissão aparece aqui.')]));
    $('pixAtual').textContent = me.pix_key ? `Chave atual: ${me.pix_key}, em nome de ${me.pix_name}.` : 'Você ainda não cadastrou a chave Pix.'; $('pixD').open = !me.pix_key;
  }
  abrir();
})();
