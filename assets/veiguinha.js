// Veiguinha Vendedor: atendente automático do site, com roteiro pronto (sem IA paga).
// Para mudar um preço ou uma resposta, edite a lista PRODUTOS ou RESPOSTAS abaixo.
(() => {
  const API = 'https://www.clientprospect.online/api/veiga';
  const ZAP = 'https://wa.me/5581992512747?text=';

  // status: "ar" = já dá para usar; "breve" = ainda não lançado (só avisa o interessado)
  const PRODUTOS = [
    { nome: 'Real Condominimo', status: 'ar', link: 'https://www.realcondominimo.com.br', botao: 'Testar 15 dias grátis',
      resumo: 'Organiza o condomínio inteiro num lugar só: financeiro, portaria, encomendas, reservas, avisos e zeladoria.',
      preco: 'R$ 118 por mês por condomínio, com usuários ilimitados. Os 15 dias grátis começam depois que o cadastro é aprovado.',
      caro: 'O valor é por condomínio, não por morador. Num prédio com 40 apartamentos, R$ 118 dá menos de R$ 3 por apartamento ao mês. E dá para testar 15 dias antes de pagar.',
      chaves: ['condominio', 'condominimo', 'sindico', 'predio', 'morador', 'portaria', 'porteiro', 'encomenda', 'administradora', 'boleto', 'assembleia', 'zelador', 'apartamento do predio'] },
    { nome: 'Client Prospect', status: 'ar', link: 'https://www.clientprospect.online', botao: 'Começar grátis',
      resumo: 'Encontra empresas por nicho e cidade, com telefone, WhatsApp, e-mail e site quando estão disponíveis, e acompanha cada venda num CRM.',
      preco: 'Grátis com 50 empresas por mês. Pro: R$ 97 por mês com 2.000 empresas. Empresa: R$ 297 por mês com 10.000 empresas.',
      caro: 'Comece pelo plano grátis: são 50 empresas por mês sem pagar nada. Só vale assinar se ele já estiver trazendo resultado para você.',
      chaves: ['cliente', 'clientes', 'vender', 'vendas', 'prospectar', 'prospeccao', 'prospect', 'crm', 'lead', 'leads', 'empresas', 'b2b', 'vendedor'] },
    { nome: 'Search to Sold', status: 'ar', link: 'https://searchtosold.net', botao: 'Pesquisar imóveis',
      resumo: 'Reúne imóveis à venda em vários países num globo 3D, com fotos, preço e localização.',
      preco: 'São 3 pesquisas grátis sem conta. O Pro custa US$ 5 por mês e libera os contatos dos vendedores, o endereço completo e até 1.000 pesquisas por mês. Imobiliárias anunciam de graça.',
      caro: 'Você pode pesquisar antes sem pagar. O Pro custa US$ 5 e pode ser cancelado a qualquer momento: dá para assinar só no mês em que estiver procurando.',
      chaves: ['imovel', 'imoveis', 'casa', 'comprar casa', 'apartamento', 'terreno', 'investidor', 'investir', 'imobiliaria', 'corretor', 'search', 'sold', 'exterior'] },
    { nome: 'Ainulon', status: 'ar', link: 'https://ainulon.com/anunciar', botao: 'Anunciar no Ainulon',
      resumo: 'É um buscador. A sua empresa pode aparecer no topo quando alguém procura as palavras que você escolheu, com o selo Patrocinado e sem rastrear o perfil das pessoas.',
      preco: 'Pesquisar é grátis. O anúncio é cobrado por mês, e o valor aparece na página de anúncios antes de você pagar.',
      caro: 'Se ainda não quiser anunciar, comece cadastrando o seu site no Ainulon para poder ser encontrado nas buscas.',
      chaves: ['ainulon', 'buscador', 'anunciar', 'anuncio', 'divulgar', 'google', 'propaganda', 'publicidade', 'aparecer', 'meu site'] },
    { nome: 'We Love PDF', status: 'ar', link: 'https://pdfwelove.com', botao: 'Usar grátis',
      resumo: 'Converte PDF para Word, Excel, PowerPoint e imagem, e também junta, divide e comprime. O arquivo não sai do seu aparelho. O site é em inglês.',
      preco: 'É grátis, sem cadastro.', caro: 'Esse é grátis mesmo, sem cadastro.',
      chaves: ['pdf', 'converter', 'word', 'excel', 'documento', 'juntar', 'comprimir'] },
    { nome: 'Empreenda!', status: 'ar', link: 'https://veiganeto48.itch.io/empreenda-simulador-de-gesto', botao: 'Jogar agora',
      resumo: 'Jogo em que você cuida de um pequeno negócio e aprende gestão tomando decisões.',
      preco: 'As condições estão na página do jogo.', caro: 'Dê uma olhada na página do jogo antes de decidir.',
      chaves: ['jogo', 'jogar', 'game', 'empreenda', 'empreendedor', 'empreendedorismo', 'gestao', 'aprender'] },
    { nome: 'ATS Inteligente', status: 'breve', resumo: 'Adapta o seu currículo para cada vaga com auxílio de IA.',
      chaves: ['curriculo', 'curriculos', 'emprego', 'vaga', 'vagas', 'ats', 'desempregado', 'recolocacao', 'trabalho', 'entrevista'] },
    { nome: 'Doom', status: 'breve', resumo: 'Mobilidade urbana com só 10% de taxa para o motorista.',
      chaves: ['doom', 'motorista', 'corrida', 'uber', 'passageiro', 'mobilidade', 'transporte'] },
    { nome: 'Lixo na Hora', status: 'breve', resumo: 'Avisa o morador quando o caminhão de lixo está chegando. Feito para empresas de coleta e prefeituras.',
      chaves: ['lixo', 'coleta', 'caminhao', 'prefeitura', 'lixeiro'] },
    { nome: 'Photo to Talk', status: 'breve', resumo: 'Lê em voz alta o texto de uma foto, no próprio celular.', chaves: ['foto para fala', 'photo', 'ler texto', 'voz alta', 'acessibilidade', 'leitura'] },
    { nome: 'Óculos Guia', status: 'breve', resumo: 'Óculos inteligente que ajuda pessoas com pouca visão a se orientar.', chaves: ['oculos', 'visao', 'cego', 'cega', 'enxergar', 'baixa visao'] },
    { nome: 'Foto em 3D', status: 'breve', resumo: 'Transforma fotos em modelos 3D.', chaves: ['3d', 'modelo 3d', 'impressora', 'estatueta'] },
    { nome: 'PV Ambiental', status: 'breve', resumo: 'Serviços ambientais, com podas corretas e cuidado com as árvores.', chaves: ['poda', 'arvore', 'arvores', 'ambiental', 'jardim'] },
    { nome: 'Vision Market', status: 'breve', resumo: 'Marketplace que dá visibilidade e transparência aos projetos.', chaves: ['marketplace', 'vision'] },
    { nome: 'FX', status: 'breve', resumo: 'Gestão para vidraçarias: orçamentos, pedidos, produção, estoque e financeiro.', chaves: ['vidracaria', 'vidraceiro', 'vidro', 'vidros', 'erp', 'fx'] },
    { nome: 'Software sob medida', status: 'medida', resumo: 'A Veiga Softwares constrói o seu app, site, sistema ou automação, para empresa ou pessoa física.',
      preco: 'Depende do projeto. Deixe o seu contato e conte a ideia para receber uma proposta.',
      caro: 'Dá para começar por uma versão menor, só com o essencial. Conte o que você precisa e a proposta vem de acordo com isso.',
      chaves: ['sob medida', 'criar app', 'criar site', 'aplicativo', 'sistema', 'meu app', 'automacao', 'chatbot', 'desenvolver', 'orcamento', 'projeto', 'ideia', 'programador'] }
  ];

  const RESPOSTAS = [
    { id: 'humano', chaves: ['humano', 'pessoa de verdade', 'atendente', 'falar com alguem', 'whatsapp', 'telefone', 'cnpj', 'nota fiscal', 'contrato'] },
    { id: 'robo', chaves: ['robo', 'voce e uma ia', 'inteligencia artificial', 'e gente'] },
    { id: 'preco', chaves: ['preco', 'quanto', 'valor', 'custa', 'mensalidade', 'plano', 'planos', 'gratis', 'gratuito', 'pagar'] },
    { id: 'caro', chaves: ['caro', 'carissimo', 'desconto', 'sem dinheiro', 'mais barato', 'nao tenho dinheiro'] },
    { id: 'seguro', chaves: ['golpe', 'confiavel', 'seguro', 'seguranca', 'confiar', 'fraude', 'cartao'] },
    { id: 'pensar', chaves: ['vou pensar', 'depois', 'mais tarde', 'agora nao', 'talvez'] },
    { id: 'problema', chaves: ['nao funciona', 'erro', 'reclamar', 'reclamacao', 'reembolso', 'cancelar', 'cancelamento', 'suporte', 'nao consigo'] },
    { id: 'contato', chaves: ['me chama', 'me liga', 'quero comprar', 'quero contratar', 'quero assinar', 'tenho interesse'] },
    { id: 'lista', chaves: ['todos', 'lista', 'quais', 'outros', 'softwares', 'produtos'] },
    { id: 'obrigado', chaves: ['obrigado', 'obrigada', 'valeu', 'tchau'] },
    { id: 'oi', chaves: ['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'opa', 'eai'] }
  ];

  const norm = t => ' ' + String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const pontos = (txt, chaves) => chaves.reduce((s, c) => s + (txt.includes(' ' + norm(c).trim() + ' ') ? norm(c).trim().split(' ').length : 0), 0);
  const melhor = (txt, lista, extra) => {
    let top = null, n = 0;
    for (const x of lista) { const p = pontos(txt, x.chaves) + (extra ? extra(x, txt) : 0); if (p > n) { n = p; top = x; } }
    return top;
  };
  const acharProduto = txt => melhor(txt, PRODUTOS, (p, t) => t.includes(norm(p.nome)) ? 5 : 0);

  let sid;
  try { sid = sessionStorage.getItem('vg_sid'); } catch {}
  if (!sid) { sid = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); try { sessionStorage.setItem('vg_sid', sid); } catch {} }
  const enviar = d => fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sid, ...d }), keepalive: true });
  const evento = (type, product) => enviar({ action: 'evento', type, product }).catch(() => {});

  /* ---------- janela ---------- */
  const css = document.createElement('style');
  css.textContent = `
  .vg-btn{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;align-items:center;gap:10px;border:0;cursor:pointer;padding:6px 18px 6px 6px;border-radius:999px;background:linear-gradient(135deg,#1a63cc,#0b7f69);color:#fff;font:700 1rem system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45)}
  .vg-btn img,.vg-top img{width:46px;height:46px;border-radius:50%;object-fit:cover}
  .vg-box{padding:0;margin:0;position:fixed;right:18px;bottom:18px;z-index:61;width:380px;max-width:calc(100vw - 24px);height:600px;max-height:calc(100dvh - 90px);display:flex;flex-direction:column;background:#0e1420;border:1px solid #2c3a52;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.6);color:#e8eefc;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  .vg-box[hidden],.vg-btn[hidden]{display:none}
  .vg-top{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#141926;border-bottom:1px solid #2c3a52}
  .vg-top div{flex:1;min-width:0}.vg-top b{display:block}.vg-top small{color:#a9b7d6}
  .vg-x{width:44px;height:44px;border:0;background:none;color:#e8eefc;font-size:1.5rem;cursor:pointer}
  .vg-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}
  .vg-m{max-width:88%;padding:10px 13px;border-radius:14px;line-height:1.45;white-space:pre-line;overflow-wrap:anywhere}
  .vg-m.bot{align-self:flex-start;background:#1b2436;border-bottom-left-radius:4px}
  .vg-m.eu{align-self:flex-end;background:#1a63cc;color:#fff;border-bottom-right-radius:4px}
  .vg-ops{display:flex;flex-wrap:wrap;gap:8px}
  .vg-ops button,.vg-ops a{font:600 .93rem system-ui,sans-serif;padding:11px 14px;border-radius:12px;border:1px solid #3a4c6b;background:#141926;color:#e8eefc;cursor:pointer;text-decoration:none}
  .vg-ops .vg-go{background:#18e0b5;border-color:#18e0b5;color:#062a22}
  .vg-form{display:flex;flex-direction:column;gap:9px;background:#1b2436;padding:13px;border-radius:14px}
  .vg-form label{font-size:.88rem;color:#c6d2ec;display:flex;flex-direction:column;gap:4px}
  .vg-form label.vg-ok{flex-direction:row;align-items:flex-start;gap:9px}
  .vg-form label.vg-ok input{width:20px;height:20px;flex:none;margin:0}
  .vg-form input:not([type=checkbox]),.vg-form textarea,.vg-say input{font:1rem system-ui,sans-serif;padding:11px;border-radius:10px;border:1px solid #3a4c6b;background:#0b0d12;color:#e8eefc;width:100%;min-width:0}
  .vg-form textarea{min-height:0;height:64px}
  .vg-form button,.vg-say button{font:700 1rem system-ui,sans-serif;padding:12px 16px;border:0;border-radius:10px;background:#18e0b5;color:#062a22;cursor:pointer}
  .vg-form button:disabled{opacity:.55}
  .vg-form p{margin:0;font-size:.88rem;color:#ffb4b4}
  .vg-say{display:flex;gap:8px;padding:10px;border-top:1px solid #2c3a52;background:#141926}
  .vg-btn:focus-visible,.vg-box :focus-visible{outline:3px solid #7fb4ff;outline-offset:2px}
  @media(max-width:480px){.vg-box{right:12px;bottom:12px}}`;
  document.head.append(css);

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const foto = () => { const i = el('img'); i.src = 'img/veiguinha.jpg'; i.alt = ''; return i; };
  const abrir = el('button', 'vg-btn'); abrir.type = 'button'; abrir.append(foto(), 'Fale com o Veiguinha');
  const box = el('section', 'vg-box'); box.hidden = true; box.setAttribute('aria-label', 'Conversa com o Veiguinha');
  const topo = el('div', 'vg-top'), tit = el('div'); tit.append(el('b', '', 'Veiguinha'), el('small', '', 'Atendente automático da Veiga Softwares'));
  const x = el('button', 'vg-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Fechar conversa'); topo.append(foto(), tit, x);
  const log = el('div', 'vg-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
  const say = el('form', 'vg-say'), inp = el('input'); inp.placeholder = 'Escreva aqui'; inp.maxLength = 300; inp.setAttribute('aria-label', 'Sua mensagem');
  const ok = el('button', '', 'Enviar'); say.append(inp, ok); box.append(topo, log, say);
  document.body.append(abrir, box);

  let atual = null, comecou = false;
  const conversa = [];
  const descer = n => { log.scrollTop = Math.max(0, n.offsetTop - log.offsetTop - 60); };
  const fala = (t, quem = 'bot') => { const m = el('div', 'vg-m ' + quem, t); log.append(m); descer(m); conversa.push((quem === 'eu' ? 'Cliente: ' : 'Veiguinha: ') + t); };
  function opcoes(lista) {
    log.querySelectorAll('.vg-ops').forEach(o => o.remove());
    const d = el('div', 'vg-ops');
    for (const o of lista) {
      const e = el(o.href ? 'a' : 'button', o.go ? 'vg-go' : '', o.t);
      if (o.href) { e.href = o.href; e.target = '_blank'; e.rel = 'noopener'; if (o.f) e.addEventListener('click', o.f); }
      else { e.type = 'button'; e.addEventListener('click', () => { fala(o.t, 'eu'); o.f(); }); }
      d.append(e);
    }
    log.append(d);
  }
  const zap = t => ZAP + encodeURIComponent(t);

  const op = {
    menu: { t: 'Ver outro software', f: () => inicio('O que você quer resolver?') },
    contato: { t: 'Quero que me chamem', f: () => formulario() },
    aviso: { t: 'Quero ser avisado', go: true, f: () => formulario() },
    preco: { t: 'Quanto custa?', f: () => responder('preco') },
    humano: { t: 'Falar no WhatsApp', get href() { return zap('Olá! Vim do chat do Veiguinha' + (atual ? ' e quero saber sobre: ' + atual.nome : '')); } }
  };
  const ir = p => ({ t: p.botao, go: true, href: p.link, f: () => evento('link', p.nome) });
  const acoes = (p, semPreco) => p.status === 'ar' ? [ir(p), ...(semPreco ? [] : [op.preco]), op.contato, op.menu]
    : p.status === 'breve' ? [op.aviso, op.menu] : [{ ...op.contato, t: 'Pedir uma proposta', go: true }, op.humano, op.menu];

  function inicio(t) {
    atual = null; fala(t);
    opcoes([['Cuidar do condomínio', 'Real Condominimo'], ['Conseguir clientes', 'Client Prospect'], ['Encontrar imóveis', 'Search to Sold'], ['Divulgar meu site', 'Ainulon'],
      ['Mexer com PDF', 'We Love PDF'], ['Melhorar meu currículo', 'ATS Inteligente'], ['Criar meu software', 'Software sob medida']]
      .map(([t, n]) => ({ t, f: () => produto(PRODUTOS.find(p => p.nome === n)) })).concat({ t: 'Ver todos', f: () => responder('lista') }));
  }
  function produto(p, comPreco) {
    atual = p; evento('interesse', p.nome);
    fala(p.status === 'medida' ? p.resumo : `${p.nome}: ${p.resumo}`);
    if (p.status === 'breve') fala('Ele ainda não foi lançado. Deixe o seu contato e a gente avisa quando entrar no ar.');
    else if (comPreco) fala(p.preco);
    opcoes(acoes(p, comPreco));
  }
  function responder(id) {
    const p = atual;
    if (id === 'preco' || id === 'caro') {
      if (!p) { fala('Cada software tem o seu preço. Qual deles interessa a você?'); return responder('lista', true); }
      if (p.status === 'breve') { fala(`O preço do ${p.nome} ainda não foi divulgado, porque ele não foi lançado. Posso avisar quando sair.`); return opcoes(acoes(p)); }
      fala(id === 'preco' ? p.preco : p.caro); return opcoes(acoes(p, true));
    }
    if (id === 'lista') {
      if (!arguments[1]) fala('Estes são os softwares da Veiga Softwares. Os marcados com ⏳ ainda não foram lançados.');
      return opcoes(PRODUTOS.map(q => ({ t: (q.status === 'breve' ? '⏳ ' : '') + q.nome, f: () => produto(q, !!arguments[1]) })));
    }
    if (id === 'humano') { fala('Claro. No WhatsApp você fala direto com a equipe da Veiga Softwares.'); return opcoes([op.humano, op.contato, op.menu]); }
    if (id === 'robo') { fala('Sou um atendente automático, com respostas preparadas pela Veiga Softwares. Se preferir falar com uma pessoa, é só chamar no WhatsApp.'); return opcoes([op.humano, op.menu]); }
    if (id === 'seguro') {
      fala('É bom ter esse cuidado. Eu nunca peço senha nem número de cartão aqui no chat. ' + (p && p.status === 'ar' ? 'Abra o site oficial pelo botão abaixo, olhe com calma e tire suas dúvidas com a equipe antes de pagar.' : 'Se quiser, tire suas dúvidas direto com a equipe pelo WhatsApp.'));
      return opcoes(p && p.status === 'ar' ? [ir(p), op.humano, op.menu] : [op.humano, op.menu]);
    }
    if (id === 'pensar') { fala('Sem problema, decida com calma. Se quiser, deixe o seu contato e a equipe fala com você depois.'); return opcoes([op.contato, op.menu]); }
    if (id === 'problema') { fala('Sinto muito por isso. Quem resolve é a equipe, pelo WhatsApp. Conte qual software você usa e o que aconteceu.'); return opcoes([op.humano]); }
    if (id === 'contato') { if (p) return formulario(); fala('Ótimo! Qual software interessa a você?'); return responder('lista', true); }
    if (id === 'obrigado') { fala('Eu que agradeço! Se precisar, é só chamar.'); return opcoes([op.menu]); }
    if (id === 'oi') return inicio('Olá! O que você quer resolver?');
  }
  function entender(t) {
    const txt = norm(t), r = melhor(txt, RESPOSTAS), p = acharProduto(txt);
    if (r && ['humano', 'problema', 'robo'].includes(r.id)) { if (p) atual = p; return responder(r.id); }
    if (p && p !== atual) return r && r.id === 'preco' ? produto(p, true) : produto(p);
    if (r && !(r.id === 'oi' && atual)) return responder(r.id);
    if (p) return produto(p);
    fala('Essa eu não sei responder. Escolha uma opção ou fale com a equipe.');
    opcoes([op.humano, ...(atual ? acoes(atual) : [op.menu])]);
  }
  function formulario() {
    const p = atual; if (!p) return responder('contato');
    log.querySelectorAll('.vg-ops,.vg-form').forEach(o => o.remove());
    fala(p.status === 'breve' ? `Deixe o seu contato para saber do lançamento do ${p.nome}.` : 'Deixe o seu contato que a equipe chama você.');
    const f = el('form', 'vg-form');
    const campo = (rot, tag, extra) => { const l = el('label', '', rot), i = el(tag); Object.assign(i, extra); l.append(i); f.append(l); return i; };
    const nome = campo('Seu nome', 'input', { required: true, maxLength: 80, autocomplete: 'name' });
    const cont = campo('WhatsApp com DDD ou e-mail', 'input', { required: true, maxLength: 120 });
    const obs = p.status === 'breve' ? null : campo(p.status === 'medida' ? 'Conte a sua ideia' : 'Sua dúvida (opcional)', 'textarea', { maxLength: 500, rows: 2 });
    const l = el('label', 'vg-ok'), aceito = el('input'); aceito.type = 'checkbox'; aceito.required = true;
    l.append(aceito, el('span', '', `Autorizo a Veiga Softwares a guardar estes dados e me chamar sobre ${p.nome}. Posso pedir para apagar quando quiser.`)); f.append(l);
    const b = el('button', '', 'Enviar'), erro = el('p'); erro.setAttribute('role', 'alert'); f.append(b, erro);
    f.addEventListener('submit', async e => {
      e.preventDefault(); b.disabled = true; erro.textContent = '';
      try {
        const r = await enviar({ action: 'interessado', name: nome.value, contact: cont.value, product: p.nome, note: obs ? obs.value : '', consent: aceito.checked });
        const d = await r.json().catch(() => ({}));
        if (r.status === 400) { erro.textContent = d.error; b.disabled = false; return; }
        if (!r.ok) throw new Error();
        f.remove(); fala(`Recebido, ${nome.value.trim().split(' ')[0]}! ` + (p.status === 'breve' ? 'A equipe avisa quando ele for lançado.' : 'A equipe vai chamar você.'));
        opcoes(p.status === 'ar' ? [ir(p), op.menu] : [op.menu]);
      } catch {
        f.remove(); fala('Não consegui guardar o seu contato agora. Mande pelo WhatsApp, que a mensagem já vai pronta.');
        opcoes([{ t: 'Enviar pelo WhatsApp', go: true, href: zap(`Olá! Sou ${nome.value}. Tenho interesse em: ${p.nome}. ${obs ? obs.value : ''}`) }, op.menu]);
      }
    });
    log.append(f); descer(f);
  }

  abrir.addEventListener('click', () => {
    box.hidden = false; abrir.hidden = true;
    if (!comecou) { comecou = true; evento('abriu'); inicio('Oi! Eu sou o Veiguinha, o atendente automático da Veiga Softwares. O que você quer resolver?'); }
    if (matchMedia('(min-width:700px)').matches) inp.focus(); else x.focus();
  });
  const fechar = () => { box.hidden = true; abrir.hidden = false; abrir.focus(); };
  x.addEventListener('click', fechar);
  box.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  say.addEventListener('submit', e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; inp.value = ''; fala(t, 'eu'); entender(t); });
})();
