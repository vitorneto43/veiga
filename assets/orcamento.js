// Preços do "Monte seu software". Mude os números aqui: a página atualiza sozinha.
// Mudou um preço? Mude também em posts/quanto-custa-software-sob-medida.html, sistema-de-gestao.html e criacao-de-aplicativos.html.
window.VEIGA_ORCAMENTO = {
  whatsapp: '5581992512747',
  // Pedido escrito pelo cliente que não está na lista de funções: valor de partida, confirmado depois
  sobMedida: { simples: 2500, grande: 6000, enorme: 30000 },
  // base = preço para começar; vem = já incluído na base; combina = sugestões que aparecem primeiro
  tipos: [
    { id: 'agenda', nome: 'Agendamento', para: 'Salão, clínica, barbearia', base: 6000, vem: ['clientes', 'agenda'], combina: ['whatsapp', 'pagamento', 'notificacoes', 'avaliacoes'] },
    { id: 'delivery', nome: 'Pedidos e delivery', para: 'Restaurante, lanchonete, mercado', base: 9000, vem: ['catalogo', 'pedidos'], combina: ['pagamento', 'mapa', 'cupons', 'whatsapp'] },
    { id: 'loja', nome: 'Loja virtual', para: 'Roupas, peças, presentes', base: 8000, vem: ['catalogo', 'pedidos'], combina: ['pagamento', 'estoque', 'cupons', 'avaliacoes'] },
    { id: 'gestao', nome: 'Gestão da empresa', para: 'Oficina, fábrica, vidraçaria', base: 10000, vem: ['clientes', 'pedidos'], combina: ['estoque', 'financeiro', 'relatorios', 'nota'] },
    { id: 'vendas', nome: 'Vendas e clientes', para: 'Equipe comercial, representante', base: 8000, vem: ['clientes', 'painel'], combina: ['whatsapp', 'relatorios', 'agenda', 'ia'] },
    { id: 'corridas', nome: 'Corridas e entregas', para: 'Motoboy, transporte, frota', base: 25000, vem: ['login', 'mapa'], combina: ['pagamento', 'chat', 'notificacoes', 'avaliacoes'] },
    { id: 'cursos', nome: 'Cursos e escola', para: 'Professor, escola, treinamento', base: 9000, vem: ['login', 'arquivos'], combina: ['pagamento', 'agenda', 'chat', 'relatorios'] },
    { id: 'outra', nome: 'Outra ideia', para: 'Você inventa, a gente constrói', base: 6000, vem: ['login'], combina: ['painel', 'clientes', 'ia', 'notificacoes'] }
  ],
  onde: [
    { id: 'web', nome: 'Computador e navegador', preco: 0, fixo: true },
    { id: 'android', nome: 'App Android', preco: 6000 },
    { id: 'ios', nome: 'App iPhone', preco: 7000 }
  ],
  funcoes: [
    { id: 'login', nome: 'Login e senha', diz: 'Cada pessoa entra com a sua conta', preco: 1500 },
    { id: 'clientes', nome: 'Cadastro de clientes', diz: 'Nome, contato e histórico', preco: 1200 },
    { id: 'painel', nome: 'Painel com gráficos', diz: 'Os números do dia em uma tela', preco: 2500 },
    { id: 'agenda', nome: 'Agenda de horários', diz: 'O cliente marca sozinho', preco: 3000 },
    { id: 'catalogo', nome: 'Catálogo de produtos', diz: 'Foto, preço e descrição', preco: 2000 },
    { id: 'pedidos', nome: 'Pedidos', diz: 'Acompanhe do novo ao entregue', preco: 2500 },
    { id: 'pagamento', nome: 'Pix e cartão', diz: 'Receba direto no sistema', preco: 3500 },
    { id: 'whatsapp', nome: 'Avisos no WhatsApp', diz: 'Lembretes e confirmações', preco: 2800 },
    { id: 'notificacoes', nome: 'Notificações no celular', diz: 'Avisos na tela do cliente', preco: 1500 },
    { id: 'estoque', nome: 'Controle de estoque', diz: 'Avisa quando está acabando', preco: 3500 },
    { id: 'financeiro', nome: 'Financeiro', diz: 'Entradas, saídas e saldo', preco: 4500 },
    { id: 'relatorios', nome: 'Relatórios', diz: 'Baixe em PDF e Excel', preco: 1800 },
    { id: 'mapa', nome: 'Mapa ao vivo', diz: 'Veja quem está a caminho', preco: 6500 },
    { id: 'chat', nome: 'Conversa no sistema', diz: 'Mensagens entre as pessoas', preco: 3500 },
    { id: 'arquivos', nome: 'Fotos e arquivos', diz: 'Envie e guarde documentos', preco: 1500 },
    { id: 'codigo', nome: 'Leitor de código', diz: 'Código de barras e QR', preco: 1800 },
    { id: 'avaliacoes', nome: 'Avaliações', diz: 'O cliente dá nota', preco: 1000 },
    { id: 'cupons', nome: 'Cupons de desconto', diz: 'Promoções com validade', preco: 1000 },
    { id: 'nota', nome: 'Nota fiscal', diz: 'Emissão ligada ao pedido', preco: 7000 },
    { id: 'filiais', nome: 'Várias lojas', diz: 'Cada filial com os seus dados', preco: 3500 },
    { id: 'ia', nome: 'Assistente com IA', diz: 'Responde e ajuda a equipe', preco: 6000 }
  ]
};

// Entende o que o cliente escreveu: separa em pedidos, reconhece as funções da lista e o que sobra vira "sob medida".
(O => {
  const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const FUNCOES = {
    login: /\blogin\b|\bsenhas?\b|controle de acesso|permiss(ao|oes)|cada (um|funcionario|usuario) com (a )?sua conta/,
    clientes: /cadastr\w* (de |dos |os |meus )*(clientes?|pacientes?|alunos?|pessoas)|\bfichas?\b|historico|prontuario|cadern(o|inho)|no papel|planilhas?/,
    painel: /grafico|\bpainel\b|dashboard|indicador/,
    agenda: /\bagend\w*|marcar? (uma |a |um |o )?(hora|horario|consulta)|\bhorarios?\b|\breservas?\b|\breservar\b|calendario/,
    catalogo: /catalogo|cardapio|vitrine/,
    pedidos: /\bpedidos?\b|comandas?|encomendas?|ordem de servico|ordens de servico/,
    pagamento: /\bpix\b|\bcartao\b|pagamentos?|pagar (com|pelo|pela|online|no|na)\b|cobranca|\bcobrar\b|\bboletos?\b|mensalidade|inadimpl/,
    whatsapp: /whats|\bzap\b|\blembr\w+|avisar? (o |a |os |as |meu |meus )?(cliente|paciente|aluno)|(clientes?|pacientes?|alunos?) (faltam?|esquecem?|somem)/,
    notificacoes: /notifica|\bpush\b/,
    estoque: /estoque|inventario|almoxarifado|(acabando|faltando|falta) (o |a |de )?(produto|mercadoria|peca|material)|(produto|mercadoria|peca|material)s? (acaba|acabando|falta|faltando)/,
    financeiro: /financeir|fluxo de caixa|\bcaixa\b|contas a (pagar|receber)|despesas?|\blucros?\b|quanto (eu )?(ganh|entr|gast|lucr)|prejuizo/,
    relatorios: /relatorios?|\bpdf\b|\bexcel\b/,
    mapa: /\bmapas?\b|rastre|\bgps\b|localizacao|\brotas?\b|onde (esta|estao|anda)/,
    chat: /\bchat\b|conversar|troca(r)? (de )?mensage/,
    arquivos: /\barquivos?\b|\banex|documentos?|\bfotos?\b/,
    codigo: /codigo de barras?|\bqr\b|\bbipar\b/,
    avaliacoes: /\bavalia\w*|estrelas|satisfacao/,
    cupons: /\bcupo(m|ns)\b|\bdescontos?\b|promoc(ao|oes)|fidelidade/,
    nota: /notas? fisca(l|is)|\bnf-?e\b|\bnfc|\bnfs/,
    filiais: /\bfilia(l|is)\b|(varias|outras|duas|tres|minhas) (lojas|unidades)/,
    ia: /inteligencia artificial|\bia\b|\brobo\b|chatbot|responde\w* sozinho|atendimento automatico/
  };
  const ONDE = { android: /android|play store/, ios: /iphone|\bios\b|app store/ };
  const TIPOS = { agenda: /barbearia|\bsalao\b|clinica|dentista|manicure|estetica|consultorio|psicolog/, delivery: /restaurante|lanchonete|pizzaria|hamburgueria|delivery|marmita/, corridas: /motoboy|motoristas?|\bfrota\b|transportadora|entregador/,
    cursos: /\bescola\b|\bcursos?\b|professor/, gestao: /oficina|\bfabrica\b|vidracaria|serralheria|marcenaria|construtora/, vendas: /vendedor|representante|equipe de vendas/, loja: /\bloja\b|boutique|e-?commerce/ };
  const NAO = /\b(nao (quero|preciso|precisa)|sem precisar de)\b/, OI = /^(oi|ola|opa|bom dia|boa tarde|boa noite|obrigad[oa]|por favor|etc|ok|tudo bem)$/;
  const GRANDE = /integra|\bapi\b|automatic|reconhec|camera|video|sensor|maquina|equipamento|balanca|impressora|catraca|calcul|previsao|contrato|assinatura|marketplace|leilao|ao vivo|importar/;
  // Pedir um produto inteiro ("igual ao Uber") não é uma função: é outro sistema
  const ENORME = /\b(igual|tipo|como|parecido|estilo|clone|copia|feito)\b.{0,12}\b(uber|99|ifood|airbnb|mercado livre|amazon|facebook|instagram|tiktok|netflix|nubank)\b|\brede social\b|banco digital/;
  const VAZIAS = /^(eu|quero|queria|gostaria|preciso|precisa|de|do|da|dos|das|um|uma|o|a|os|as|que|para|pra|e|tambem|com|ter|tenha|tem|fazer|faca|no|na|meu|minha|sistema|software|aplicativo|app|programa|isso|algo|coisa|muito|mais|ele|ela|seja|possa|poder|tenho)$/;
  const limpa = t => { let x = t.trim().replace(/\s+/g, ' '); for (let i = 0; i < 6; i++) x = x.replace(/^(e|eu|também|que|quero|queria|gostaria de|preciso|preciso de|de|ter|tenha|um|uma|(um |uma )?(sistema|software|aplicativo|app|programa) (que|para|pra)|para|pra)\s+/i, ''); x = x.replace(/[\s,.!?:-]+$/, ''); return x.charAt(0).toUpperCase() + x.slice(1); };

  O.entender = texto => {
    const r = { funcoes: [], onde: [], tipo: null, pedidos: [], duvida: [] };
    const partes = String(texto).slice(0, 1500).replace(/[|<>]/g, ' ').split(/[\n;,•]+|\.(?=\s|$)|[!?]+|\s+e\s+(?=(?:também\s+)?(?:n[ãa]o\s+)?[a-zà-ú]+[aei]r\b)|\s+e também\s+/i);
    for (const p of partes) {
      const n = norm(p).trim().replace(/\s+/g, ' ');
      if (!n || OI.test(n)) continue;
      const f = Object.keys(FUNCOES).filter(k => FUNCOES[k].test(n)), o = Object.keys(ONDE).filter(k => ONDE[k].test(n));
      if (NAO.test(n)) continue; // "não preciso de X" não entra no orçamento
      f.forEach(k => r.funcoes.includes(k) || r.funcoes.push(k)); o.forEach(k => r.onde.includes(k) || r.onde.push(k));
      const t = Object.keys(TIPOS).find(k => TIPOS[k].test(n));
      // Só muda o tipo se a pessoa disse qual é o negócio dela, não por citar uma palavra
      if (t && /\b(tenho|sou|trabalho|minha|meu|numa|para (uma?|minha|meu))\b/.test(n)) r.tipo ??= t;
      if (f.length || o.length) continue;
      const uteis = n.split(/[^a-z0-9]+/).filter(w => w && !VAZIAS.test(w));
      // "tenho uma barbearia": é o tipo de empresa, não um pedido
      if (t && (uteis.length <= 2 || /^(eu )?(tenho|sou|trabalho|minha empresa|meu negocio)/.test(n))) continue;
      if (!uteis.length || (uteis.length === 1 && uteis[0].length < 5)) { r.duvida.push(p.trim()); continue; }
      const nome = limpa(p).slice(0, 90);
      if (!r.pedidos.some(x => norm(x.nome) === norm(nome))) r.pedidos.push({ nome, preco: O.precoPedido(nome) });
    }
    return r;
  };
  O.precoPedido = nome => ENORME.test(norm(nome)) ? O.sobMedida.enorme : GRANDE.test(norm(nome)) ? O.sobMedida.grande : O.sobMedida.simples;
})(window.VEIGA_ORCAMENTO);
