// Aba "Funil" do painel do dono: onde está cada cliente e o que fazer agora. Usa as funções do painel.html ($, el, bt, din, dia, hoje, agir, api, D, V...).
(() => {
  const S = 'https://www.veigasoftwares.com.br/', F = window.VEIGA_FUNIS;
  const NOMES = Object.keys(F);
  const ET = [['chamar', 'Responder ou chamar'], ['esperando', 'Esperando resposta'], ['conversando', 'Conversando'], ['testando', 'Testando'], ['decidindo', 'Decidindo'], ['cliente', 'Comprou'], ['perdido', 'Não comprou']];
  const NET = Object.fromEntries(ET);
  const DEP = { novo: 'chamar', enviado: 'esperando', respondeu: 'conversando', testando: 'testando', negociando: 'decidindo', ganho: 'cliente', perdido: 'perdido' };
  const DEL = { novo: 'chamar', conversando: 'conversando', testando: 'testando', decidindo: 'decidindo', vendido: 'cliente', perdido: 'perdido' };
  const PARA = { p: Object.fromEntries(Object.entries(DEP).map(([a, b]) => [b, a])), l: Object.fromEntries(Object.entries(DEL).map(([a, b]) => [b, a])) };
  const MOT = [['nao_entendeu', 'Não entendeu o que faz'], ['nao_precisa', 'Não precisa disso'], ['caro', 'Achou caro'], ['falta', 'Falta algo que ele queria'], ['usa_outro', 'Já usa outro'], ['agora_nao', 'Agora não'], ['desconfiou', 'Ficou desconfiado'], ['sumiu', 'Parou de responder']];
  const NM = Object.fromEntries(MOT);
  const CAN = [['instagram', 'Instagram'], ['whatsapp', 'WhatsApp'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube'], ['google', 'Google'], ['email', 'E-mail'], ['outro', 'Outro']];
  let prod = null, etapa = 'todas', aberto = null, ultimoLink = null;

  const dias = d => Math.floor((Date.now() - new Date(d)) / 864e5), soma = n => { const d = new Date(hoje() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const qd = n => n <= 0 ? 'hoje' : n === 1 ? 'há 1 dia' : `há ${n} dias`, curta = d => d.split('-').reverse().slice(0, 2).join('/');
  const cx = (t, x) => { const b = el('section', 'box'); if (t) b.append(el('h2', '', t)); if (x) b.append(...x); return b; };
  const campo = (t, i) => { const l = el('label', '', t); l.append(i); return l; };
  const lista = (ops, v, vazia) => { const s = el('select'); if (vazia) s.append(new Option(vazia, '')); ops.forEach(([a, b]) => s.append(new Option(b, a))); s.value = v || (vazia ? '' : ops[0][0]); return s; };
  const copiar = (t, texto) => { const b = bt(t, async () => { try { await navigator.clipboard.writeText(texto()); b.textContent = 'Copiado'; } catch { b.textContent = 'Segure o texto para copiar'; } setTimeout(() => { b.textContent = t; }, 1800); }); return b; };

  // Junta quem veio pelo chat do site e quem você chamou
  function pessoas(p) {
    const l = [];
    for (const x of D.leads) l.push({ ...x, tipo: 'lead', et: DEL[x.stage] || 'chamar', desde: x.moved_at || x.created_at, veio: 'pediu contato no site' });
    for (const x of D.prospects) if (x.stage !== 'parar' && x.stage !== 'novo') l.push({ ...x, tipo: 'prospect', et: DEP[x.stage], desde: x.moved_at || x.last_contact || x.created_at, veio: x.source === 'manual' ? 'você adicionou' : 'você chamou' });
    return l.filter(x => !p || x.product === p);
  }
  const VIVAS = ['chamar', 'conversando', 'testando', 'decidindo'];

  // Os números de um software nos últimos 30 dias
  function numeros(p) {
    const f = D.funil, v = f.visitas.find(x => x.item === p) || {}, c = f.contas[p], g = pessoas(p).filter(x => dias(x.created_at) < 30 || VIVAS.includes(x.et)), cp = p === 'Client Prospect';
    const falou = g.filter(x => x.tipo === 'lead' || !['esperando'].includes(x.et)).length, testou = g.filter(x => ['testando', 'decidindo', 'cliente'].includes(x.et)).length;
    const vendas = D.sales.filter(s => s.product === p && dias(s.sold_at) < 30).length;
    return { viram: v.viram || 0, abriram: Math.max(v.abriram || 0, cp ? f.cp.site || 0 : 0), entrou: falou + (c?.contas || 0), testou: testou + (c?.usaram || 0), comprou: Math.max(vendas, c?.pagam || 0), medido: !!c, chamados: D.prospects.filter(x => x.product === p && x.contacts > 0).length };
  }
  const foco = () => { if (NOMES.includes(D.funil.foco)) return D.funil.foco; const nota = p => { const n = numeros(p); return pessoas(p).filter(x => VIVAS.includes(x.et)).length * 1000 + n.entrou * 100 + n.abriram * 3 + n.viram; }; return [...NOMES].sort((a, b) => nota(b) - nota(a))[0]; };

  // A pesquisa separa "não entenderam" de "não é o que procuram". Quem disse que não é do público fica de fora da conta.
  function veredito(p) {
    const tudo = D.funil.testes.filter(x => x.product === p), t = tudo.filter(x => x.target !== false), k = c => { const l = t.filter(x => typeof x[c] === 'boolean'); return [l.filter(x => x[c]).length, l.length]; };
    const e = k('understood'), q = k('needs'), pg = k('pays'), n = t.length, r = { n, total: tudo.length, fora: tudo.length - n, e, q, pg, ruim: x => x[1] >= 5, falta: Math.max(0, 5 - e[1]) }, pc = x => x[0] / x[1];
    if (e[1] >= 5 && pc(e) < .6) return { ...r, t: 'Eles não entendem o que é.', faca: 'Troque a frase do começo antes de gastar com anúncio. Leia abaixo o que eles escreveram e use as palavras deles.', alvo: 'frase' };
    if (q[1] >= 5 && pc(q) < .4) return { ...r, t: 'Eles entendem, mas não precisam.', faca: `Pode ser o grupo errado. Mande em ${F[p].grupos}. Se der igual, este produto não é o que o mercado procura do jeito que está.`, alvo: 'publico' };
    if (pg[1] >= 5 && pc(pg) < .4) return { ...r, t: 'Eles querem, mas não pagariam.', faca: 'Leia abaixo o que faltou para eles. Se três disserem a mesma coisa, é isso que falta no produto.', alvo: 'oferta' };
    if (e[1] >= 5 && q[1] >= 5 && pg[1] >= 5) return { ...r, t: 'Eles entendem, precisam e pagariam.', faca: 'O produto está certo. Agora é levar mais gente até ele.', alvo: 'alcance' };
    return r;
  }
  // O que está travando este software agora. As contas são regras práticas, não certezas.
  function trava(p) {
    const n = numeros(p), v = veredito(p), g = pessoas(p), nao = g.filter(x => x.et === 'perdido' && x.reason), c = {}; nao.forEach(x => { c[x.reason] = (c[x.reason] || 0) + 1; });
    const [m, k] = Object.entries(c).sort((a, b) => b[1] - a[1])[0] || [], N = (t, f, onde) => ({ t, f, onde });
    if (nao.length >= 3 && k / nao.length >= .5) return N(`O motivo que mais se repete: ${NM[m].toLowerCase()} (${k} de ${nao.length}).`, { nao_entendeu: 'Mostre funcionando antes de explicar. Mande o link do teste em vez de texto.', nao_precisa: `Você pode estar falando com o público errado. Procure ${F[p].para}.`, caro: 'Antes de baixar o preço, pergunte: "Caro comparado com o quê?"', falta: 'Leia abaixo o que eles pediram. Se o mesmo pedido aparecer três vezes, vale fazer.', usa_outro: 'Pergunte o que mais incomoda no que eles usam hoje. É por aí que se entra.', agora_nao: 'Marque uma data de volta com cada um. "Agora não" não é "não".', desconfiou: 'Mostre quem você é: vídeo seu, avaliações no Google e o teste sem cadastro.', sumiu: 'Termine toda conversa com um dia marcado para falar de novo.' }[m], 'pessoas');
    if (v.t && v.alvo !== 'alcance') return N(v.t, v.faca, v.alvo === 'frase' ? 'divulgar' : 'teste');
    if (n.testou >= 5 && n.comprou / n.testou < .15) return N(`${n.testou} testaram e ${n.comprou} compraram.`, 'Pergunte a cada um que testou: "O que faltou para você continuar usando?" e marque o motivo.', 'pessoas');
    if (n.entrou >= 5 && n.testou / n.entrou < .4) return N('Eles falam com você, mas não testam.', 'Não mande só o link. Marque 10 minutos e teste junto, com o caso da pessoa.', 'pessoas');
    if (n.abriram >= 50 && n.entrou / n.abriram < .03) return N(`${n.abriram} abriram e quase ninguém seguiu.`, 'Quem abre não está entendendo ou não achou o que procurava. Mande a pesquisa para descobrir qual dos dois.', 'teste');
    if (n.viram >= 100 && n.abriram / n.viram < .1) return N(`${n.viram} viram e só ${n.abriram} abriram.`, 'A frase não fez a pessoa querer ver mais. Troque a capa por uma pessoa com um problema.', 'divulgar');
    if (!v.t) return N(n.viram + n.abriram < 50 ? 'Pouca gente chegou até aqui para saber o que trava.' : 'Ainda não dá para saber se eles entendem.', v.total ? `Mande a pesquisa em mais um grupo. ${v.falta ? `Faltam ${v.falta} respostas para dar uma conclusão.` : 'Falta gente responder até o fim.'}` : `Mande a pesquisa em ${F[p].grupos}. Eles respondem sozinhos.`, 'teste');
    return N('Falta gente chegando.', `Divulgue para ${F[p].para} e chame clientes em "Vender".`, 'divulgar');
  }

  // O que escrever para levar a pessoa à próxima etapa. Pergunta, não argumento.
  function mensagem(x) {
    const f = F[x.product], o = V.ofertas[x.product], nome = x.tipo === 'lead' || x.source === 'manual' ? x.name.split(' ')[0] : '', oi = nome ? `Oi, ${nome}! ` : 'Olá! ', l = f?.link || (o && V.link(o)) || S;
    if (x.et === 'chamar') return `${oi}Aqui é o Vitor, da Veiga Softwares. Você pediu contato sobre o ${x.product}. ${o?.dor || 'O que você precisa resolver?'}`;
    if (x.et === 'conversando') return `${oi}Em vez de eu explicar, veja funcionando. Leva um minuto: ${l}\n\nDepois me diga: ficou claro para que serve?`;
    if (x.et === 'testando') return `${oi}Você conseguiu testar o ${x.product}? O que faltou para resolver o seu caso?`;
    if (x.et === 'decidindo') return `${oi}${o?.fechar || 'O que falta para você decidir?'}`;
    if (x.et === 'cliente') return `${oi}Como está sendo usar o ${x.product}? Tem alguma coisa que você mudaria?`;
    if (x.et === 'perdido') return `${oi}Tudo bem não seguir com o ${x.product}. Pode me ajudar com uma resposta sincera? O que faltou?`;
    return '';
  }
  const PROX = { chamar: 'Responda hoje. Quem pediu contato esfria rápido.', esperando: 'Aguarde. O retorno aparece na aba "Vender" no dia certo.', conversando: 'Leve ao teste: mostre funcionando.', testando: 'Pergunte se conseguiu e o que faltou.', decidindo: 'Descubra o que falta para decidir e marque um dia.', cliente: 'Pergunte como está sendo e peça uma avaliação.', perdido: 'Descubra o motivo e marque abaixo.' };

  function agora() {
    const h = hoje(), g = pessoas(), l = [], fc = foco();
    const abrir = x => () => { prod = x.product; etapa = 'todas'; aberto = x.id; desenhar(); $('fnPessoas').scrollIntoView({ behavior: 'smooth' }); };
    g.filter(x => x.et === 'chamar').sort((a, b) => new Date(a.created_at) - new Date(b.created_at)).forEach(x => l.push([`Responda ${x.name}`, `Pediu contato sobre o ${x.product} ${qd(dias(x.created_at))}.`, 'Abrir', abrir(x)]));
    const ordem = { decidindo: 0, testando: 1, conversando: 2 };
    g.filter(x => x.et in ordem && (x.next_action ? x.next_action <= h : dias(x.desde) >= 3)).sort((a, b) => ordem[a.et] - ordem[b.et]).forEach(x => l.push([`Volte a falar com ${x.name}`, `${x.product} • ${NET[x.et]}. ${x.next_action ? 'O dia combinado chegou.' : `Parado ${qd(dias(x.desde))}.`} ${PROX[x.et]}`, 'Abrir', abrir(x)]));
    const t = trava(fc), vai = () => { prod = fc; desenhar(); $({ teste: 'fnTeste', divulgar: 'fnDiv', pessoas: 'fnPessoas' }[t.onde]).scrollIntoView({ behavior: 'smooth' }); };
    const topo = l.slice(0, 5); topo.push([`${fc}: ${t.t.charAt(0).toLowerCase() + t.t.slice(1)}`, t.f, { teste: 'Pegar o link da pesquisa', divulgar: 'Ver a divulgação', pessoas: 'Ver as pessoas' }[t.onde], vai]);
    const b = cx('Faça agora'); topo.forEach(([a, c, d, f], i) => { const it = el('div', 'item'), q = el('div'); q.append(el('b', '', `${i + 1}. ${a}`), el('p', 'muted', c)); it.append(q, bt(d, f, i ? '' : 'go')); b.append(it); });
    if (l.length > 5) b.append(el('p', 'muted', `Mais ${l.length - 5} pessoas esperam retorno. Elas aparecem conforme você resolve estas.`));
    return b;
  }

  function degraus() {
    const n = numeros(prod), t = trava(prod), s = lista(NOMES.map(x => [x, x]), prod); s.onchange = () => { prod = s.value; aberto = null; ultimoLink = null; desenhar(); };
    const L = [['Viram no site', n.viram], ['Abriram', n.abriram], ['Falaram ou criaram conta', n.entrou], ['Testaram', n.testou], ['Compraram', n.comprou]], max = Math.max(1, ...L.map(x => x[1]));
    const b = cx(''), r = el('div', 'row'); r.append(campo('Software', s));
    r.append(D.funil.foco === prod ? el('span', 'tag', 'É o seu foco') : bt('Focar neste', () => agir({ action: 'funilAjuste', key: 'foco', value: prod }))); b.append(r);
    const g = el('div'); g.style.margin = '14px 0'; L.forEach(([a, v]) => { const d = el('div', 'bar fn-bar'), w = el('div'), i = el('i'); i.style.width = v / max * 100 + '%'; if (!v) i.style.visibility = 'hidden'; w.append(i); d.append(el('span', '', a), w, el('b', '', v)); g.append(d); });
    b.append(g, el('h3', 'fn-h', t.t), el('p', '', t.f), el('p', 'muted', 'Últimos 30 dias.' + (n.chamados ? ` Você já chamou ${n.chamados} empresas por este software.` : '') + (n.medido ? '' : ' As contas criadas no site deste software não chegam até aqui: contam só as pessoas da lista abaixo.')));
    return b;
  }

  const linkP = p => `${S}opiniao/?s=${F[p].slug}`;
  const PR = { nada: 'Nada', ate30: 'Até R$ 30 por mês', ate100: 'De R$ 30 a R$ 100', mais100: 'Mais de R$ 100' };
  function teste() {
    const v = veredito(prod), f = F[prod], b = cx('Eles entendem? Eles querem?'), vi = D.funil.visitas.find(x => x.item === prod) || {}; b.id = 'fnTeste';
    b.append(el('p', '', v.t || (v.total ? `${v.e[1]} de 5 respostas para dar uma conclusão.` : 'Ninguém respondeu ainda. Mande o link: a pessoa vê o produto e responde com toques, sem você perguntar nada.')));
    if (v.faca && trava(prod).f !== v.faca) b.append(el('p', '', v.faca));
    const ab = vi.pesq || 0, us = vi.pesqviu || 0;
    if (ab || v.total) { const t = el('table'), pct = x => x[1] ? `${x[0]} de ${x[1]}` : '–'; [['Abriram a pesquisa', ab], ['Foram ver o produto', us], ['Responderam', v.total], ['Entenderam', pct(v.e)], ['Precisam hoje', pct(v.q)], ['Pagariam', pct(v.pg)]].forEach(([a, x]) => { const r = el('tr'); r.append(el('td', '', a), el('td', '', x)); t.append(r); }); b.append(t); }
    if (v.fora) b.append(el('p', 'muted', `${v.fora} ${v.fora === 1 ? 'pessoa respondeu, mas não é' : 'pessoas responderam, mas não são'} do público. ${v.fora === 1 ? 'Ficou' : 'Ficaram'} fora da conta.`));
    if (ab >= 15 && us / ab < .4) b.append(el('p', '', 'Eles abrem e não vão ver o produto. A pergunta do grupo chamou, mas o assunto não. Tente outro grupo.'));
    else if (us >= 10 && v.total / us < .2) b.append(el('p', '', 'Eles veem o produto e saem sem responder. Isso já é uma resposta: não prendeu.'));
    const msg = el('textarea'); msg.rows = 7; msg.setAttribute('aria-label', 'Mensagem para o grupo'); msg.value = `Pessoal, uma pergunta para ${f.chama}.\n\nFiz um sistema e não sei se dá para entender para que serve. Olhem por 1 minuto e me digam. Pode falar mal.\n\nSem cadastro, é só tocar: ${linkP(prod)}`;
    const a = el('a', 'bt go', 'Mandar no WhatsApp'), r = el('div', 'row'); a.target = '_blank'; a.rel = 'noopener'; a.href = '#'; a.onclick = () => { a.href = 'https://wa.me/?text=' + encodeURIComponent(msg.value); };
    r.style.marginTop = '10px'; r.append(a, copiar('Copiar mensagem', () => msg.value), copiar('Copiar só o link', () => linkP(prod)));
    b.append(el('h3', 'fn-h', 'Mensagem para o grupo'), el('p', 'muted', `Mande em ${f.grupos}.`), msg, r);
    const pr = {}; D.funil.testes.filter(x => x.product === prod && x.price && x.target !== false).forEach(x => { pr[x.price] = (pr[x.price] || 0) + 1; });
    if (Object.keys(pr).length) { b.append(el('h3', 'fn-h', 'Quanto pagariam')); const m = Math.max(...Object.values(pr)); Object.entries(PR).filter(([k]) => pr[k]).forEach(([k, t]) => { const d2 = el('div', 'bar fn-bar'), w = el('div'), i = el('i'); i.style.width = pr[k] / m * 100 + '%'; w.append(i); d2.append(el('span', '', t), w, el('b', '', pr[k])); b.append(d2); }); }
    const l = D.funil.testes.filter(x => x.product === prod); if (l.length) { const h = el('details'); h.append(el('summary', '', 'Ver cada resposta')); l.forEach(x => { const it = el('div', 'item'), q = el('div'), s = x.missing || x.words, sn = (c, y, z) => c === null ? '' : c ? y : z;
      q.append(el('p', '', s ? `"${s}"` : 'Não escreveu nada'), el('p', 'muted', [sn(x.target, 'é do público', 'não é do público'), sn(x.understood, 'entendeu', 'não entendeu'), sn(x.needs, 'precisa', 'não precisa'), x.price ? 'pagaria: ' + PR[x.price].replace(/^./, c => c.toLowerCase()) : sn(x.pays, 'pagaria', 'não pagaria'), dia(x.created_at)].filter(Boolean).join(' • '))); it.append(q, apagarF('teste', x.id)); h.append(it); }); b.append(h); }
    return b;
  }
  function apagarF(tipo, id) { const b = bt('Apagar', () => { if (b.dataset.ok) agir({ action: 'funilApagar', tipo, id }); else { b.dataset.ok = 1; b.textContent = 'Apagar mesmo?'; } }); return b; }

  function gente() {
    const g = pessoas(prod), b = cx('Onde está cada cliente'); b.id = 'fnPessoas';
    const cont = k => g.filter(x => x.et === k).length, ch = el('div', 'row fn-ch'); [['todas', 'Em andamento'], ...ET].forEach(([k, t]) => { const n = k === 'todas' ? g.filter(x => VIVAS.includes(x.et)).length : cont(k), c = bt(`${t} ${n}`, () => { etapa = k; aberto = null; desenhar(); }); c.setAttribute('aria-pressed', etapa === k); ch.append(c); }); b.append(ch);
    const peso = Object.fromEntries(ET.map(([k], i) => [k, i])), l = g.filter(x => etapa === 'todas' ? VIVAS.includes(x.et) || x.id === aberto : x.et === etapa).sort((a, c) => (a.id === aberto ? -1 : c.id === aberto ? 1 : 0) || peso[a.et] - peso[c.et] || new Date(a.desde) - new Date(c.desde));
    if (!l.length) b.append(vazio(etapa === 'todas' ? 'Ninguém em andamento neste software. Quem responder em "Vender", pedir contato no site ou for adicionado abaixo aparece aqui.' : 'Ninguém nesta etapa.'));
    l.slice(0, 100).forEach(x => b.append(x.id === aberto ? ficha(x) : linha(x)));
    const fm = el('form', 'fn-form'), n = el('input'), c = el('input'), d = el('details'), s = el('p', 'err'); s.setAttribute('role', 'alert'); n.required = true; n.maxLength = 120; c.maxLength = 120; c.placeholder = 'WhatsApp, e-mail ou @'; d.append(el('summary', '', 'Adicionar quem falou com você'));
    fm.append(campo('Nome', n), campo('Contato (se tiver)', c), el('button', 'go', 'Colocar no funil'), s); fm.onsubmit = async e => { e.preventDefault(); s.textContent = ''; try { const r = await api({ action: 'funilPessoa', product: prod, name: n.value, contact: c.value }); aberto = r.id; etapa = 'todas'; await carregar(); } catch (x) { s.textContent = x.message; } }; d.append(fm); b.append(d);
    const ped = g.filter(x => x.wanted), nao = {}; g.filter(x => x.et === 'perdido' && x.reason).forEach(x => { nao[x.reason] = (nao[x.reason] || 0) + 1; });
    if (Object.keys(nao).length) { b.append(el('h3', 'fn-h', 'Por que não compraram')); const m = Math.max(...Object.values(nao)); Object.entries(nao).sort((a, c) => c[1] - a[1]).forEach(([k, v]) => { const d2 = el('div', 'bar fn-bar'), w = el('div'), i = el('i'); i.style.width = v / m * 100 + '%'; w.append(i); d2.append(el('span', '', NM[k]), w, el('b', '', v)); b.append(d2); }); }
    if (ped.length) { b.append(el('h3', 'fn-h', 'O que eles pediram')); const u = el('ul'); ped.slice(0, 30).forEach(x => u.append(el('li', '', `${x.wanted} (${x.name})`))); b.append(u); }
    return b;
  }
  function linha(x) {
    const it = el('div', 'item'), a = el('div'); a.append(el('b', '', x.name), el('p', 'muted', [NET[x.et], x.next_action ? 'voltar em ' + curta(x.next_action) : 'nesta etapa ' + (dias(x.desde) <= 0 ? 'desde hoje' : qd(dias(x.desde)))].join(' • ')));
    if (x.et === 'perdido') a.append(el('p', 'muted', NM[x.reason] || 'Falta marcar o motivo.')); it.append(a, bt('Abrir', () => { aberto = x.id; desenhar(); $('fnPessoas').scrollIntoView({ behavior: 'smooth' }); })); return it;
  }
  function ficha(x) {
    const k = el('div', 'fn-ficha'), et = lista(ET.filter(([a]) => PARA[x.tipo === 'lead' ? 'l' : 'p'][a] && a !== 'cliente' || a === x.et), x.et), mt = lista(MOT, x.reason, 'Escolha'), quer = el('input'), nota = el('textarea'), quando = el('input'), er = el('p', 'err'); er.setAttribute('role', 'alert');
    quer.value = x.wanted || ''; quer.maxLength = 300; quer.placeholder = 'Ex.: queria que mandasse boleto'; nota.rows = 2; nota.value = x.note || ''; nota.maxLength = 1000; quando.type = 'date'; quando.value = x.next_action || ''; quando.min = hoje();
    k.append(el('h3', 'fn-h', x.name), el('p', 'muted', [x.product, x.veio, x.whatsapp ? '+' + x.whatsapp : x.phone, x.email, x.instagram].filter(Boolean).join(' • ')), el('p', '', PROX[x.et]));
    const tx = mensagem(x); if (tx) { const m = el('textarea'); m.rows = 5; m.value = tx; m.setAttribute('aria-label', 'Mensagem para ' + x.name); const r = el('div', 'row');
      const env = (t, h, c) => { const a = el('a', 'bt ' + c, t); a.target = '_blank'; a.rel = 'noopener'; a.href = h(m.value); a.onclick = () => { a.href = h(m.value); if (!quando.value && VIVAS.includes(et.value)) quando.value = soma(2); if (et.value === 'chamar') et.value = 'conversando'; ver(); er.className = ''; er.textContent = 'Se enviou, toque em Salvar para guardar a etapa e o dia de voltar.'; }; return a; };
      if (x.whatsapp) r.append(env('Enviar no WhatsApp', t => `https://wa.me/${x.whatsapp}?text=${encodeURIComponent(t)}`, 'go')); if (x.email) r.append(env('Enviar por e-mail', t => `mailto:${x.email}?subject=${encodeURIComponent(x.product)}&body=${encodeURIComponent(t)}`, x.whatsapp ? '' : 'go')); r.append(copiar('Copiar', () => m.value)); k.append(m, r); }
    const lm = campo('Por que não comprou?', mt), lq = campo('Voltar a falar em', quando), ver = () => { lm.hidden = et.value !== 'perdido'; lq.hidden = !VIVAS.concat('esperando').includes(et.value); }; et.onchange = ver;
    const at = el('div', 'row'); [['Amanhã', 1], ['Em 3 dias', 3], ['Em 1 semana', 7]].forEach(([t, n]) => at.append(bt(t, () => { quando.value = soma(n); }))); lq.append(at);
    const r2 = el('div', 'row'), sv = bt('Salvar', async () => { if (et.value === 'perdido' && !mt.value) { er.className = 'err'; er.textContent = 'Marque o motivo. É ele que mostra o que mudar.'; return; } sv.disabled = true;
      try { await api({ action: 'funilMover', tipo: x.tipo, id: x.id, stage: PARA[x.tipo === 'lead' ? 'l' : 'p'][et.value], reason: et.value === 'perdido' ? mt.value : '', wanted: quer.value, note: nota.value, next: lq.hidden ? '' : quando.value }); aberto = null; await carregar(); $('fnPessoas').scrollIntoView(); } catch (e) { er.className = 'err'; er.textContent = e.message; sv.disabled = false; } }, 'go');
    r2.append(sv); if (x.et !== 'cliente') r2.append(bt('Comprou!', () => abrirVenda(x.tipo === 'lead' ? { lead_id: x.id, product: x.product, name: x.name } : { prospect_id: x.id, product: x.product, name: x.name })));
    r2.append(bt('Fechar', () => { aberto = null; desenhar(); })); k.append(campo('Etapa', et), lm, lq, campo('O que ele queria e não tem?', quer), campo('Anotações', nota), er, r2); ver(); return k;
  }

  function divulgar() {
    const f = F[prod], b = cx('Divulgação'); b.id = 'fnDiv';
    const leg = el('textarea'); leg.rows = 7; leg.setAttribute('aria-label', 'Legenda'); leg.value = `${f.capa}\n\n${f.explica}\n\nTeste sem cadastro. O link está no perfil.\n\nConhece alguém assim? Mande para essa pessoa.`;
    if (['ats/', 'gancho/', 'regente/', 'sob-medida.html'].some(x => f.link.endsWith(x))) leg.value = leg.value.replace('Teste sem cadastro. O link está no perfil.', 'O link está no perfil.');
    b.append(el('p', '', `Fale com ${f.para}.`), el('h3', 'fn-h', 'Frase da capa'), el('p', 'fn-capa', f.capa), copiar('Copiar frase', () => f.capa), el('h3', 'fn-h', 'Legenda'), leg, copiar('Copiar legenda', () => leg.value));
    b.append(el('h3', 'fn-h', 'Link que conta'), el('p', 'muted', 'Crie um link para cada vídeo ou anúncio. O painel mostra quantas pessoas vieram por ele.'));
    const fm = el('form', 'fn-form'), n = el('input'), c = lista(CAN), s = el('p', 'err'); s.setAttribute('role', 'alert'); n.required = true; n.maxLength = 80; n.placeholder = 'Ex.: vídeo do Marcos'; fm.append(campo('Nome do vídeo ou anúncio', n), campo('Onde vai postar', c), el('button', 'go', 'Criar link'), s);
    fm.onsubmit = async e => { e.preventDefault(); s.textContent = ''; try { const r = await api({ action: 'funilCampanha', product: prod, channel: c.value, title: n.value }); ultimoLink = url({ code: r.code, channel: c.value, product: prod }); await carregar(); $('fnDiv').scrollIntoView(); } catch (x) { s.textContent = x.message; } }; b.append(fm);
    if (ultimoLink) { const p = el('p', 'fn-link', ultimoLink); b.append(p, copiar('Copiar link', () => ultimoLink)); }
    const l = D.funil.campanhas.filter(x => x.product === prod); if (l.length) { b.append(el('h3', 'fn-h', 'Resultado de cada uma')); l.forEach(x => { const it = el('div', 'item'), a = el('div'), r = el('div', 'row'), g = el('input'); g.inputMode = 'decimal'; g.style.width = '110px'; g.placeholder = 'R$ gastos'; g.setAttribute('aria-label', 'Quanto gastou em ' + x.title); g.value = x.spent ? String(x.spent).replace('.', ',') : '';
      a.append(el('b', '', x.title), el('p', '', `${x.visits} ${x.visits === 1 ? 'pessoa veio' : 'pessoas vieram'}` + (x.signup != null ? `, ${x.signup} ${x.signup === 1 ? 'abriu' : 'abriram'} o cadastro` : '') + (x.spent && x.visits ? `. ${din(x.spent / x.visits, 'brl')} por pessoa` : '')), el('p', 'muted', `${Object.fromEntries(CAN)[x.channel]} • ${dia(x.created_at)}`));
      r.append(g, bt('Guardar', () => { const v = Number(g.value.replace(/[^\d.,]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); agir({ action: 'funilCampanha', id: x.id, spent: v || 0 }); }), copiar('Copiar link', () => url(x)), apagarF('campanha', x.id)); it.append(a, r); b.append(it); }); }
    return b;
  }
  const url = c => `${F[c.product].link}?utm_source=${c.channel}&utm_campaign=${c.code}`;

  function ajustar() {
    const b = cx(''), d = el('details'), t = el('input'), fm = el('form', 'fn-form'); d.style.margin = 0; t.value = D.funil.meus.join(', '); t.placeholder = 'voce@gmail.com, tio@gmail.com';
    fm.append(campo('Seus e-mails e os da família, separados por vírgula', t), el('button', '', 'Guardar')); fm.onsubmit = e => { e.preventDefault(); agir({ action: 'funilAjuste', key: 'meus', value: t.value }); };
    d.append(el('summary', '', `Contas de teste que não contam (${D.funil.meus.length})`), fm); b.append(d); return b;
  }

  function desenhar() {
    const k = $('aba-funil'); if (!D.funil) { k.replaceChildren(cx('', [vazio('Não consegui ler o funil agora. Atualize a página.')])); return; }
    if (!prod) prod = foco();
    k.replaceChildren(agora(), degraus(), teste(), gente(), divulgar(), ajustar());
  }
  window.desenharFunil = desenhar;
})();
