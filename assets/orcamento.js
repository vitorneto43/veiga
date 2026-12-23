// Preços do "Monte seu software". Mude os números aqui: a página atualiza sozinha.
window.VEIGA_ORCAMENTO = {
  whatsapp: '5581992512747',
  // base = preço para começar; vem = já incluído na base; combina = sugestões que aparecem primeiro
  tipos: [
    { id: 'agenda', nome: 'Agendamento', para: 'Salão, clínica, barbearia', base: 1500, vem: ['clientes', 'agenda'], combina: ['whatsapp', 'pagamento', 'notificacoes', 'avaliacoes'] },
    { id: 'delivery', nome: 'Pedidos e delivery', para: 'Restaurante, lanchonete, mercado', base: 2500, vem: ['catalogo', 'pedidos'], combina: ['pagamento', 'mapa', 'cupons', 'whatsapp'] },
    { id: 'loja', nome: 'Loja virtual', para: 'Roupas, peças, presentes', base: 2000, vem: ['catalogo', 'pedidos'], combina: ['pagamento', 'estoque', 'cupons', 'avaliacoes'] },
    { id: 'gestao', nome: 'Gestão da empresa', para: 'Oficina, fábrica, vidraçaria', base: 2500, vem: ['clientes', 'pedidos'], combina: ['estoque', 'financeiro', 'relatorios', 'nota'] },
    { id: 'vendas', nome: 'Vendas e clientes', para: 'Equipe comercial, representante', base: 2000, vem: ['clientes', 'painel'], combina: ['whatsapp', 'relatorios', 'agenda', 'ia'] },
    { id: 'corridas', nome: 'Corridas e entregas', para: 'Motoboy, transporte, frota', base: 5000, vem: ['login', 'mapa'], combina: ['pagamento', 'chat', 'notificacoes', 'avaliacoes'] },
    { id: 'cursos', nome: 'Cursos e escola', para: 'Professor, escola, treinamento', base: 2500, vem: ['login', 'arquivos'], combina: ['pagamento', 'agenda', 'chat', 'relatorios'] },
    { id: 'outra', nome: 'Outra ideia', para: 'Você inventa, a gente constrói', base: 1500, vem: ['login'], combina: ['painel', 'clientes', 'ia', 'notificacoes'] }
  ],
  onde: [
    { id: 'web', nome: 'Computador e navegador', preco: 0, fixo: true },
    { id: 'android', nome: 'App Android', preco: 1800 },
    { id: 'ios', nome: 'App iPhone', preco: 2200 }
  ],
  funcoes: [
    { id: 'login', nome: 'Login e senha', diz: 'Cada pessoa entra com a sua conta', preco: 400 },
    { id: 'clientes', nome: 'Cadastro de clientes', diz: 'Nome, contato e histórico', preco: 350 },
    { id: 'painel', nome: 'Painel com gráficos', diz: 'Os números do dia em uma tela', preco: 700 },
    { id: 'agenda', nome: 'Agenda de horários', diz: 'O cliente marca sozinho', preco: 800 },
    { id: 'catalogo', nome: 'Catálogo de produtos', diz: 'Foto, preço e descrição', preco: 600 },
    { id: 'pedidos', nome: 'Pedidos', diz: 'Acompanhe do novo ao entregue', preco: 700 },
    { id: 'pagamento', nome: 'Pix e cartão', diz: 'Receba direto no sistema', preco: 900 },
    { id: 'whatsapp', nome: 'Avisos no WhatsApp', diz: 'Lembretes e confirmações', preco: 700 },
    { id: 'notificacoes', nome: 'Notificações no celular', diz: 'Avisos na tela do cliente', preco: 450 },
    { id: 'estoque', nome: 'Controle de estoque', diz: 'Avisa quando está acabando', preco: 900 },
    { id: 'financeiro', nome: 'Financeiro', diz: 'Entradas, saídas e saldo', preco: 1100 },
    { id: 'relatorios', nome: 'Relatórios', diz: 'Baixe em PDF e Excel', preco: 500 },
    { id: 'mapa', nome: 'Mapa ao vivo', diz: 'Veja quem está a caminho', preco: 1600 },
    { id: 'chat', nome: 'Conversa no sistema', diz: 'Mensagens entre as pessoas', preco: 900 },
    { id: 'arquivos', nome: 'Fotos e arquivos', diz: 'Envie e guarde documentos', preco: 400 },
    { id: 'codigo', nome: 'Leitor de código', diz: 'Código de barras e QR', preco: 500 },
    { id: 'avaliacoes', nome: 'Avaliações', diz: 'O cliente dá nota', preco: 300 },
    { id: 'cupons', nome: 'Cupons de desconto', diz: 'Promoções com validade', preco: 300 },
    { id: 'nota', nome: 'Nota fiscal', diz: 'Emissão ligada ao pedido', preco: 1800 },
    { id: 'filiais', nome: 'Várias lojas', diz: 'Cada filial com os seus dados', preco: 900 },
    { id: 'ia', nome: 'Assistente com IA', diz: 'Responde e ajuda a equipe', preco: 1500 }
  ]
};
