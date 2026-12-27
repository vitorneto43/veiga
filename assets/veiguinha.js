// Veiguinha Vendedor: atendente automático do site, com roteiro pronto (sem IA paga).
// Para mudar um preço ou uma resposta, edite assets/produtos.js. As outras respostas ficam na lista RESPOSTAS abaixo.
(() => {
  const API = 'https://www.clientprospect.online/api/veiga';
  const ZAP = 'https://wa.me/5581992512747?text=';

  const PRODUTOS = window.VEIGA_PRODUTOS; // preços e textos em assets/produtos.js

  const RESPOSTAS = [
    { id: 'humano', chaves: ['humano', 'pessoa de verdade', 'atendente', 'falar com alguem', 'whatsapp', 'telefone', 'cnpj', 'nota fiscal', 'contrato'] },
    { id: 'robo', chaves: ['robo', 'voce e uma ia', 'inteligencia artificial', 'e gente'] },
    { id: 'preco', chaves: ['preco', 'quanto', 'valor', 'custa', 'mensalidade', 'plano', 'planos', 'gratis', 'gratuito', 'pagar'] },
    { id: 'oque', chaves: ['o que e', 'o que faz', 'como funciona', 'para que serve', 'explica', 'saber mais'] },
    { id: 'caro', chaves: ['caro', 'carissimo', 'desconto', 'sem dinheiro', 'mais barato', 'nao tenho dinheiro'] },
    { id: 'seguro', chaves: ['golpe', 'confiavel', 'seguro', 'seguranca', 'confiar', 'fraude', 'cartao'] },
    { id: 'pensar', chaves: ['vou pensar', 'depois', 'mais tarde', 'agora nao', 'talvez'] },
    { id: 'problema', chaves: ['nao funciona', 'erro', 'reclamar', 'reclamacao', 'reembolso', 'cancelar', 'cancelamento', 'suporte', 'nao consigo'] },
    { id: 'contato', chaves: ['me chama', 'me liga', 'quero comprar', 'quero contratar', 'quero assinar', 'tenho interesse'] },
    { id: 'lista', chaves: ['todos', 'lista', 'quais', 'outros', 'softwares', 'produtos'] },
    { id: 'obrigado', chaves: ['obrigado', 'obrigada', 'valeu', 'tchau'] },
    { id: 'oi', chaves: ['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'opa', 'eai'] }
  ];

  // Programa de parceria. As regras completas ficam em /parceiros: mudou lá, mude aqui.
  const PARCERIA = [
    { id: 'como', t: 'Como funciona?', r: 'Você se cadastra de graça, indica uma empresa e acompanha tudo no seu painel. Quando ela assina e paga, você ganha 25% da mensalidade, todo mês, enquanto ela continuar pagando.',
      chaves: ['como funciona', 'funciona', 'o que e', 'parceria', 'parceiro', 'parceiros', 'programa', 'explica', 'renda extra', 'trabalhar', 'revender', 'revenda', 'afiliado', 'afiliados', 'representante'] },
    { id: 'quanto', t: 'Quanto eu ganho?', r: 'Você ganha 25% do que o cliente pagar, todo mês:\n\n• Real Condominimo: R$ 29,50\n• FX: de R$ 37,25 a R$ 174,75\n• Client Prospect: R$ 24,25 ou R$ 74,25\n\nÉ por cliente. Com 10 vidraçarias no plano Pro do FX, por exemplo, são R$ 747,50 por mês.',
      chaves: ['quanto', 'quanto ganho', 'quanto eu ganho', 'ganho', 'ganhar', 'comissao', 'comissoes', 'porcentagem', '25', 'valor', 'valores', 'todo mes'] },
    { id: 'quando', t: 'Quando e como recebo?', r: 'Por Pix. A comissão é liberada 7 dias depois que o cliente paga, para o caso de ele pedir o dinheiro de volta. Depois disso, a equipe faz o Pix. Cadastre a sua chave no painel do parceiro.',
      chaves: ['quando', 'recebo', 'receber', 'como recebo', 'quando recebo', 'pix', 'chave', 'pagamento', 'pagam', 'cai', 'demora', 'prazo para receber', 'dias'] },
    { id: 'indicar', t: 'Como faço uma indicação?', r: 'São dois jeitos. No seu painel, coloque o nome da empresa e o WhatsApp ou o e-mail dela. Ou mande o seu link: quem abrir e preencher já fica como indicação sua. Avise a pessoa antes de passar o contato dela.',
      chaves: ['indicar', 'indico', 'indicacao', 'indicacoes', 'fazer uma indicacao', 'como indico', 'link', 'meu link', 'cadastrar cliente', 'quem indicar'] },
    { id: 'achar', t: 'E se eu não conhecer ninguém?', r: 'O sistema acha para você. No seu painel, em "Achar clientes", escolha o software e a cidade: aparecem empresas com telefone e a mensagem já pronta. Você chama uma por uma no WhatsApp, até 20 novas por dia, para não bloquear o seu número.',
      chaves: ['nao conheco', 'nao conheco ninguem', 'achar clientes', 'buscar clientes', 'procurar clientes', 'encontrar clientes', 'onde acho', 'busca de clientes', 'arrumar cliente', 'conseguir clientes', 'lista de empresas', 'acho clientes', 'quem eu indico'] },
    { id: 'prova', t: 'Como sabem que fui eu?', r: 'O sistema compara o e-mail, o telefone e o CNPJ da sua indicação com os clientes de cada software. Por isso, peça para o cliente usar no cadastro o mesmo contato que você colocou. Se ficar dúvida, a equipe confere.',
      chaves: ['como sabem', 'como voces sabem', 'sabem que fui eu', 'fui eu', 'provar', 'prova', 'garantia', 'quem indicou', 'conferem', 'confere', 'rastreia', 'enganar', 'passar a perna'] },
    { id: 'quais', t: 'Quais softwares posso indicar?', r: 'Três, que já estão funcionando:\n\n• Real Condominimo, para condomínios\n• FX, para vidraçarias\n• Client Prospect, para quem precisa de clientes\n\nOs outros softwares e os projetos sob medida não fazem parte do programa por enquanto.',
      chaves: ['quais', 'quais softwares', 'qual software', 'softwares', 'produtos', 'sob medida', 'search to sold', 'ainulon', 'outros', 'o que posso indicar'] },
    { id: 'custo', t: 'Preciso pagar algo?', r: 'Não. O cadastro é grátis e você não compra nada. E o seu cliente não paga nada a mais por ter vindo por você.',
      chaves: ['pagar algo', 'pagar alguma coisa', 'gratis', 'gratuito', 'de graca', 'custa', 'taxa', 'investir', 'preciso pagar', 'paga a mais', 'mais caro', 'investimento'] },
    { id: 'piramide', r: 'Não é pirâmide. Ninguém paga para entrar e ninguém ganha por chamar outros parceiros. A comissão só existe quando um cliente paga por um software.',
      chaves: ['piramide', 'golpe', 'confiavel', 'seguro', 'e verdade', 'verdade', 'marketing multinivel', 'fraude', 'serio', 'mentira', 'chamar parceiros', 'chamar amigos'] },
    { id: 'quem', t: 'Quem pode participar?', r: 'Qualquer pessoa com 18 anos ou mais. Não pedimos CNPJ no cadastro, só nome, WhatsApp e e-mail. O parceiro é independente: não é funcionário e cuida dos próprios impostos.',
      chaves: ['quem pode', 'posso participar', 'participar', 'cnpj', 'mei', 'idade', '18 anos', 'menor', 'emprego', 'funcionario', 'vinculo', 'carteira assinada', 'imposto', 'impostos', 'nota fiscal', 'empresa', 'outro estado', 'cidade'] },
    { id: 'prazo', r: 'A indicação vale por 90 dias. Se a empresa virar cliente nesse tempo, a comissão é sua em todos os pagamentos seguintes. Quem indicou primeiro fica com a indicação.',
      chaves: ['90 dias', 'validade', 'vale', 'quanto tempo', 'tempo', 'vence', 'expira', 'primeiro', 'outra pessoa indicou', 'ja foi indicado', 'mesma empresa', 'repetida', 'ate quando'] },
    { id: 'naovale', r: 'Não vale indicar você mesmo nem uma empresa que já era cliente. O teste grátis também não gera comissão: ela começa no primeiro pagamento.',
      chaves: ['eu mesmo', 'me indicar', 'minha empresa', 'minha propria', 'propria empresa', 'ja e cliente', 'ja era cliente', 'teste gratis', 'nao vale', 'parente'] },
    { id: 'desistiu', r: 'Se o cliente cancelar, você para de receber dali para a frente. O que você já ganhou continua seu. Só se ele receber o dinheiro de volta é que aquela comissão é cancelada.',
      chaves: ['desistir', 'desistiu', 'cancelar', 'cancelou', 'cancela', 'parar de pagar', 'parou de pagar', 'dinheiro de volta', 'reembolso', 'se ele sair'] },
    { id: 'material', r: 'Tem sim! No seu painel, em "Textos prontos para divulgar", você encontra o texto para o WhatsApp já com o seu link e o vídeo de cada software para baixar.',
      chaves: ['material', 'texto', 'textos', 'video', 'videos', 'divulgar', 'divulgacao', 'mensagem pronta', 'o que falo', 'o que eu falo', 'postar', 'status', 'instagram'] },
    { id: 'limite', r: 'Não tem limite de clientes nem de ganho. Só há um limite de 40 indicações novas por dia, para evitar spam.', chaves: ['limite', 'maximo', 'quantos', 'quantas', 'quantos clientes', 'quantas indicacoes'] },
    { id: 'cadastro', t: 'Como me cadastro?', r: 'Toque no botão abaixo e preencha nome, WhatsApp, e-mail e uma senha. O seu painel abre na hora, com o seu link.', chaves: ['cadastro', 'cadastrar', 'me cadastrar', 'me cadastro', 'inscrever', 'inscricao', 'quero ser', 'quero ser parceiro', 'ser parceiro', 'virar parceiro', 'entrar', 'comecar', 'participo'] },
    { id: 'ajuda', r: 'Essa a equipe resolve com você no WhatsApp. Conte o seu nome, o e-mail do cadastro e o que aconteceu.', humano: true,
      chaves: ['senha', 'esqueci', 'esqueci a senha', 'esqueci minha senha', 'nao recebi', 'nao caiu', 'nao apareceu', 'nao aparece', 'sumiu', 'erro', 'nao consigo', 'nao funciona', 'problema', 'apagar meus dados', 'sair do programa', 'recusada', 'nao valeu'] }
  ];
  const CHAMA_PARCERIA = ['parceria', 'parceiro', 'parceiros', 'parceira', 'comissao', 'comissoes', 'indicar', 'indico', 'indicacao', 'indicacoes', 'afiliado', 'afiliados', 'revender', 'revenda', 'renda extra', 'ganhar dinheiro', 'quanto ganho', 'quanto eu ganho', 'piramide', 'ganhar 25', 'representante'];
  const GANHO = { 'Real Condominimo': 'Você ganha R$ 29,50 por mês por condomínio. Ele paga R$ 118 e pode testar 15 dias grátis.', 'FX': 'Você ganha por mês, por vidraçaria: R$ 37,25 no plano Essencial, R$ 74,75 no Pro ou R$ 174,75 no Enterprise. Ela pode testar 14 dias grátis.',
    'Client Prospect': 'Você ganha por mês, por empresa: R$ 24,25 no plano Pro ou R$ 74,25 no Empresa. O plano grátis não gera comissão.' };
  const NA_PARCERIA = /^\/parceiros/.test(location.pathname);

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
  const foto = () => { const i = el('img'); i.src = '/img/veiguinha.jpg'; i.alt = ''; return i; };
  const abrir = el('button', 'vg-btn'); abrir.type = 'button'; abrir.append(foto(), 'Fale com o Veiguinha');
  const box = el('section', 'vg-box'); box.hidden = true; box.setAttribute('aria-label', 'Conversa com o Veiguinha');
  const topo = el('div', 'vg-top'), tit = el('div'); tit.append(el('b', '', 'Veiguinha'), el('small', '', 'Atendente automático da Veiga Softwares'));
  const x = el('button', 'vg-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Fechar conversa'); topo.append(foto(), tit, x);
  const log = el('div', 'vg-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
  const say = el('form', 'vg-say'), inp = el('input'); inp.placeholder = 'Escreva aqui'; inp.maxLength = 300; inp.setAttribute('aria-label', 'Sua mensagem');
  const ok = el('button', '', 'Enviar'); say.append(inp, ok); box.append(topo, log, say);
  document.body.append(abrir, box);

  let atual = null, comecou = false, parceria = false, diag = null, pausa = null;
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
    const falta = d.getBoundingClientRect().bottom + 14 - log.getBoundingClientRect().bottom; if (falta > 0) log.scrollTop += falta;
  }
  const zap = t => ZAP + encodeURIComponent(t);

  const contou = {}; // o que a pessoa respondeu, por produto, com as palavras dela
  const op = {
    menu: { t: 'Ver os softwares', f: () => inicio('O que você quer resolver?') },
    contato: { t: 'Quero que me chamem', f: () => formulario() },
    aviso: { t: 'Quero ser avisado', go: true, f: () => formulario() },
    preco: { t: 'Quanto custa?', f: () => responder('preco') },
    humano: { t: 'Falar no WhatsApp', get href() { return zap('Olá! Vim do chat do Veiguinha' + (parceria ? ' e quero saber sobre a parceria' : atual ? ' e quero saber sobre: ' + atual.nome : '')); } }
  };
  const ir = p => ({ t: p.botao, go: true, href: p.link, f: () => evento('link', p.nome) });
  // quem ainda não respondeu pode começar as perguntas, ou continuar de onde parou
  const segue = p => !p.q || contou[p.nome] ? [] : [pausa && pausa.p === p ? { t: 'Continuar as perguntas', f: () => { diag = pausa; pausa = null; perguntar(); } } : { t: 'Ver se serve para mim', f: () => produto(p) }];
  // simulador de cada software (veja assets/simuladores.js)
  const SIM = { FX: 'fx', 'Real Condominimo': 'condominio', 'Client Prospect': 'clientes', Ainulon: 'anuncio', 'Search to Sold': 'imoveis', ANT: 'relatorio', 'Topo da Busca': 'google', Autonomia: 'voz', 'Traço Vivo': 'desenho', 'We Love PDF': 'pdf', Aiba: 'ia', Macaco: 'ia' };
  const simular = p => SIM[p.nome] && document.body.dataset.sim !== SIM[p.nome] ? [{ t: 'Testar o simulador', href: `/simulador/${SIM[p.nome]}/` }] : [];
  const acoes = (p, semPreco) => p.status === 'ar' ? [ir(p), ...simular(p), ...segue(p), ...(semPreco ? [] : [op.preco]), op.contato, op.menu]
    : p.status === 'breve' ? [op.aviso, op.menu] : [{ ...op.contato, t: 'Pedir uma proposta', go: true }, ...segue(p), op.humano, op.menu];

  function inicio(t) {
    atual = null; parceria = false; diag = null; fala(t);
    opcoes([['Cuidar do condomínio', 'Real Condominimo'], ['Cuidar da vidraçaria', 'FX'], ['Conseguir clientes', 'Client Prospect'], ['Encontrar imóveis', 'Search to Sold'], ['Divulgar meu site', 'Ainulon'],
      ['Mexer com PDF', 'We Love PDF'], ['Melhorar meu currículo', 'ATS Inteligente'], ['Criar meu software', 'Software sob medida']]
      .map(([t, n]) => ({ t, f: () => produto(PRODUTOS.find(p => p.nome === n)) })).concat({ t: 'Ser parceiro e ganhar 25%', go: true, f: () => falarParceria() }, { t: 'Ver todos', f: () => responder('lista') }));
  }
  /* ---------- programa de parceria ---------- */
  const irCadastro = { t: 'Quero ser parceiro', go: true, f: () => evento('link', '') };
  if (NA_PARCERIA) Object.assign(irCadastro, { f: () => { fechar(); const c = document.getElementById('cadastro'); if (c && c.offsetParent) { c.scrollIntoView(); document.getElementById('cNome').focus({ preventScroll: true }); } } });
  else irCadastro.href = '/parceiros/#cadastro';
  const jaDisse = new Set();
  function falarParceria(q) {
    parceria = true; atual = null;
    const x = q || PARCERIA[0]; jaDisse.add(x.id); fala(x.r);
    const jaE = NA_PARCERIA && document.getElementById('dentro') && !document.getElementById('dentro').hidden;
    const mais = PARCERIA.filter(y => y.t && !jaDisse.has(y.id)).slice(0, 4).map(y => ({ t: y.t, f: () => falarParceria(y) }));
    opcoes(x.humano ? [{ ...op.humano, href: op.humano.href, go: true }, ...mais.slice(0, 2)] : [...(jaE ? [] : [irCadastro]), ...mais, { t: op.humano.t, href: op.humano.href }, ...(NA_PARCERIA ? [] : [op.menu])]);
  }
  function entenderParceria(txt) { // devolve true quando a pergunta é da parceria
    const chamou = pontos(txt, CHAMA_PARCERIA) > 0;
    if (!parceria && !chamou) return false;
    if (/ (humano|atendente|falar com alguem|whatsapp|pessoa de verdade) /.test(txt)) { parceria = true; fala('Claro. No WhatsApp você fala direto com a equipe da Veiga Softwares.'); opcoes([{ t: op.humano.t, href: op.humano.href, go: true }]); return true; }
    // Quer comprar, e não indicar: volta para o atendimento de vendas
    if (!NA_PARCERIA && !chamou && (/ (preciso de um|preciso de uma|quero um|quero uma|comprar|contratar|assinar) /.test(txt) || (acharProduto(txt) && !GANHO[acharProduto(txt).nome]))) { parceria = false; return false; }
    const q = melhor(txt, PARCERIA), p = PRODUTOS.find(y => GANHO[y.nome] && txt.includes(norm(y.nome)));
    if (p && (!q || ['quanto', 'quais', 'indicar', 'como'].includes(q.id))) { parceria = true; atual = null; fala(`${p.nome}: ${GANHO[p.nome]}`); opcoes([irCadastro, ...PARCERIA.filter(y => ['quando', 'indicar'].includes(y.id)).map(y => ({ t: y.t, f: () => falarParceria(y) }))]); return true; }
    if (q) { falarParceria(q); return true; }
    const r = melhor(txt, RESPOSTAS);
    if (r && ['oi', 'obrigado', 'robo'].includes(r.id)) { if (r.id === 'oi') { fala('Oi! Pode perguntar o que quiser sobre a parceria.'); return true; } responder(r.id); return true; }
    if (!NA_PARCERIA && (acharProduto(txt) || r)) { parceria = false; return false; } // mudou de assunto
    fala('Essa eu não sei responder. Escolha uma pergunta ou fale com a equipe.');
    opcoes([{ t: op.humano.t, href: op.humano.href, go: true }, ...PARCERIA.filter(y => y.t).slice(0, 5).map(y => ({ t: y.t, f: () => falarParceria(y) }))]);
    return true;
  }

  /* ---------- o cliente se vende: só perguntas, sem argumento nem preço ---------- */
  function perguntar() {
    const { p, n } = diag, [t, l] = p.q[n]; fala(t);
    opcoes([...l.map(t => ({ t, f: () => anotar(t) })), { t: 'Pular as perguntas', f: () => { pausa = diag; diag = null; fala('Sem problema. Como você prefere seguir?'); opcoes(acoes(p)); } }]);
  }
  function anotar(t) {
    const { p, r } = diag; r.push(t); if (++diag.n < p.q.length) return perguntar();
    diag = null; contou[p.nome] = r;
    fala('Foi isto que você me contou:\n\n' + r.map(x => '• ' + x).join('\n'));
    fala(p.status === 'medida' ? 'Quer que a gente desenhe isso com você?' : `Quer ver se o ${p.nome} dá conta disso no seu caso?`);
    opcoes(acoes(p));
  }
  function produto(p, comPreco) {
    parceria = false; atual = p; diag = null; evento('interesse', p.nome);
    if (p.q && !comPreco) { diag = { p, n: 0, r: [] }; return perguntar(); }
    if (p.q) { fala(`${p.nome}: ${p.preco}`); return opcoes(acoes(p, true)); }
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
      fala(id === 'preco' ? p.preco : p.q ? 'Entendo. E quanto custa para você deixar como está hoje?' : p.caro); return opcoes(acoes(p, true));
    }
    if (id === 'oque') { if (!p) return inicio('Me conta: o que você quer resolver?'); fala(`${p.nome}: ${p.resumo}`); return opcoes(acoes(p)); }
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
    const txt = norm(t);
    if (diag) { // no meio das perguntas, o que a pessoa escreve é a resposta dela; dúvida direta é respondida na hora
      const d = melhor(txt, RESPOSTAS), duvida = d && ['humano', 'robo', 'preco', 'oque', 'caro', 'seguro', 'problema'].includes(d.id) && (/\?/.test(t) || txt.trim().split(' ').length <= 3 || d.id === 'humano' && /humano|atendente|whatsapp/.test(txt) && txt.trim().split(' ').length <= 6);
      if (!duvida) return anotar(t); pausa = diag; diag = null; return responder(d.id);
    }
    if (entenderParceria(txt)) return;
    const r = melhor(txt, RESPOSTAS), p = acharProduto(txt);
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
    const obs = p.status === 'breve' ? null : campo(p.status === 'medida' ? 'Conte a sua ideia' : 'O que você contou, ou a sua dúvida (opcional)', 'textarea', { maxLength: 500, rows: 2 });
    if (obs && contou[p.nome]) { obs.value = contou[p.nome].join('; ').slice(0, 480); obs.style.height = '96px'; }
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

  const OLA = 'Oi! Eu sou o Veiguinha, o atendente automático da Veiga Softwares. ';
  const mostrar = (sobreParceria, nome) => {
    box.hidden = false; abrir.hidden = true;
    const novo = !comecou; if (novo) { comecou = true; evento('abriu'); }
    const alvo = nome && PRODUTOS.find(p => p.nome === nome);
    if (alvo) { if (novo) fala(OLA + 'São 4 perguntas rápidas.'); produto(alvo); }
    else if (sobreParceria && !parceria || novo && NA_PARCERIA) {
      parceria = true; atual = null; fala((novo ? OLA : '') + 'Pergunte o que quiser sobre a parceria.');
      opcoes(PARCERIA.filter(y => y.t).slice(0, 6).map(y => ({ t: y.t, f: () => falarParceria(y) })));
    } else if (novo) { inicio(OLA + 'O que você quer resolver?'); }
    if (matchMedia('(min-width:700px)').matches) inp.focus(); else x.focus();
  };
  abrir.addEventListener('click', () => mostrar());
  document.querySelectorAll('[data-veiguinha]').forEach(b => { b.hidden = false; b.addEventListener('click', () => mostrar(true)); });
  window.VeiguinhaAbre = nome => mostrar(false, nome);
  const pede = new URLSearchParams(location.search).get('conversa'); if (pede) mostrar(false, pede);
  const fechar = () => { box.hidden = true; abrir.hidden = false; abrir.focus(); };
  x.addEventListener('click', fechar);
  box.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  say.addEventListener('submit', e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; inp.value = ''; fala(t, 'eu'); entender(t); });
})();
