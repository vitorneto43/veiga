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
  PLANOS.forEach(([s, p, v], i) => { $('sw').append(new Option(p ? `${s} ${p}` : s, i)); const tr = el('tr'), a = el('td', '', p ? `${s} ${p}` : s); a.append(el('small', '', `O cliente paga ${din(v)} por mês`)); tr.append(a, el('td', '', din(Math.floor(v / 4)))); $('precos').append(tr); });
  $('sw').value = 2;
  function simular() {
    const n = +$('qt').value, v = Math.floor(PLANOS[$('sw').value][2] / 4) * n;
    $('ganho').textContent = din(v); $('qtl').textContent = n === 1 ? '1 cliente' : n + ' clientes'; c1(n);
    $('frase').textContent = n ? `por mês, enquanto ${n === 1 ? 'ele continuar' : 'eles continuarem'} pagando` : 'Todo mundo começa do zero. Arraste para ver o tempo abrir.';
  }
  $('sw').onchange = $('qt').oninput = simular; simular();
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
      b.disabled = false;
    };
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
      p.append(el('span', 'st ' + c, t), ` em ${r.product}. Indicação de ${dia(r.created_at)}${r.origin === 'link' ? ', pelo seu link' : ''}.`); x.append(el('b', '', r.company), p); if (r.status === 'recusada' && r.reason) x.append(el('p', '', r.reason)); return x;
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
