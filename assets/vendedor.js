// Roteiro de vendas do Veiguinha: quem procurar, o que dizer, como responder e o que falar ao telefone.
// {empresa} e {cidade} são trocados sozinhos. Edite os textos à vontade.
window.VEIGA_VENDAS = (() => {
  const POST = 'https://www.veigasoftwares.com.br/posts/';
  // Nos produtos pagos não há argumento, benefício nem preço: dor, pergunta e fechar são três perguntas, uma por vez, e quem conclui é o cliente.
  // Preço: sempre dito na hora quando ele perguntar.
  // cobra: true = tem venda em dinheiro. false = hoje é grátis; o resultado é cliente ganho.
  const ofertas = {
    'Macaco': { cobra: false, url: 'https://www.veigasoftwares.com.br/ide/', img: '/img/macaco.jpg', publicos: ['Escola'],
      dor: 'As aulas de programação de vocês param porque o programa é em inglês ou difícil de instalar?',
      oferta: 'O Macaco é um programa em português para aprender a programar e criar inteligência artificial. Mostra os erros com dica, roda linha por linha e funciona até no navegador do celular. É grátis e sem conta.',
      pergunta: 'Quer abrir agora no navegador e ver um exemplo rodando?', fechar: 'Abra a página e toque em Usar no navegador. Se gostar, instale nos computadores da escola, sem custo. Quer que eu mostre em uma aula?' },
    'Aiba': { cobra: false, url: 'https://www.veigasoftwares.com.br/aiba/', img: '/img/aiba.jpg', publicos: ['Escola'],
      dor: 'Os alunos de vocês já criaram uma inteligência artificial, ou só usaram as prontas?',
      oferta: 'A Aiba é uma linguagem de programação com IDE em português. O aluno dá os exemplos e cria a própria inteligência artificial em poucas linhas, no navegador ou no computador. É grátis e sem conta.',
      pergunta: 'Quer abrir agora no celular e rodar o primeiro exemplo?', fechar: 'Abra a página, toque em Abrir no navegador e rode o exemplo pronto. Leva um minuto. Quer que eu mostre como usar em uma aula?' },
    'PedeCana': { cobra: true, url: 'https://www.veigasoftwares.com.br/pedecana/', img: '/img/pedecana.jpg', publicos: ['Depósito de bebidas', 'Distribuidora de bebidas', 'Adega', 'Conveniência'],
      dor: 'Quantas vezes por dia perguntam no WhatsApp se vocês estão abertos e se tem gelo?',
      pergunta: 'Quem procura o armazém de vocês no celular acha o quê?', fechar: 'Se a página de vocês já existisse, para quais clientes vocês mandariam primeiro?' },
    'New BOT Now': { cobra: true, url: 'https://www.veigasoftwares.com.br/newbotnow/', img: '/img/newbotnow.jpg?v=2', publicos: ['Restaurante', 'Pet shop', 'Salão de beleza', 'Clínica', 'Loja de roupas', 'Imobiliária'],
      dor: 'Que horas o cliente mais chama vocês e ninguém consegue responder?',
      pergunta: 'Qual pergunta vocês já cansaram de responder?', fechar: 'Se alguém respondesse isso na hora, com o jeito da empresa, que jeito seria?' },
    'Regente': { cobra: true, url: 'https://www.veigasoftwares.com.br/regente/', img: '/img/regente.jpg', publicos: ['Contabilidade', 'Agência de marketing', 'Loja de roupas', 'Imobiliária', 'Vidraçaria', 'Administradora de condomínios'],
      dor: 'O que vocês copiam de um sistema para outro toda semana?',
      pergunta: 'O que acontece quando alguém esquece de fazer isso?', fechar: 'Se isso acontecesse sozinho amanhã, por qual tarefa vocês começariam?' },
    'Gancho': { cobra: true, url: 'https://www.veigasoftwares.com.br/gancho/', img: '/img/gancho.jpg', publicos: ['Agência de marketing', 'Loja de roupas', 'Academia', 'Pet shop', 'Restaurante'],
      dor: 'Quando vocês postam um vídeo, o que faz a pessoa voltar no dia seguinte?',
      pergunta: 'Qual história de vocês os clientes sempre pedem para ouvir de novo?', fechar: 'Se ela virasse uma série, quem vocês gostariam que pedisse o próximo episódio?' },
    'CSL': { cobra: false, url: 'https://www.veigasoftwares.com.br/csl/', img: '/img/edicao-2/csl.jpg', publicos: ['Escola', 'Faculdade'],
      dor: 'Quando chega uma pessoa surda, como vocês conversam com ela hoje?',
      oferta: 'O CSL é uma conversa por vídeo em que a voz vira texto e sinais, e os sinais que ele conhece viram texto e voz. É grátis e funciona no navegador do celular. Ainda está em teste, erra e não substitui um intérprete.',
      pergunta: 'Alguém aí que usa Libras gostaria de testar e dizer o que ele entendeu errado?', fechar: 'É só abrir a página no celular, sem instalar. Quem podemos convidar para o primeiro teste?' },
    'Traço Vivo': { cobra: true, url: 'https://www.veigasoftwares.com.br/traco-vivo/', img: '/img/traco-vivo.jpg', publicos: ['Escola', 'Loja de roupas', 'Confecção'],
      dor: 'Vocês têm desenhos dos alunos ou artes da loja guardados no papel?',
      pergunta: 'O que acontece com esses desenhos depois que ficam prontos?', fechar: 'Se eles ganhassem movimento, para quem vocês mostrariam primeiro?' },
    'ANT': { cobra: true, url: 'https://www.veigasoftwares.com.br/ant/', img: '/img/ant.jpg', publicos: ['Contabilidade', 'Agência de marketing', 'Construtora', 'Imobiliária', 'Vidraçaria', 'Administradora de condomínios'],
      dor: 'Qual tarefa de escritório mais toma o tempo de vocês hoje?',
      pergunta: 'O que fica para trás por causa dela?', fechar: 'Se essas horas voltassem, o que vocês fariam com elas?' },
    'FX': { cobra: true, url: 'https://www.fxvidracarias.com', publicos: ['Vidraçaria'],
      dor: 'Como vocês controlam as obras hoje: caderno, planilha ou WhatsApp?',
      pergunta: 'O que já deu errado numa obra por causa disso, e quanto custou?', fechar: 'Se vocês soubessem na hora como está cada obra, o que mudaria?' },
    'Topo da Busca': { cobra: true, url: 'https://www.veigasoftwares.com.br/topo-da-busca/', publicos: ['Clínica odontológica', 'Advocacia', 'Oficina mecânica', 'Academia', 'Pet shop', 'Hotel'],
      dor: 'Quando alguém procura no Google o que vocês fazem, quem aparece primeiro?',
      pergunta: 'De onde vêm os clientes de vocês hoje, e o que acontece quando isso falha?', fechar: 'O que mudaria se essas pessoas encontrassem vocês?' },
    'Real Condominimo': { cobra: true, post: 'real-condominimo', publicos: ['Condomínio', 'Administradora de condomínios', 'Imobiliária'],
      dor: 'Como vocês cuidam do condomínio hoje: papel, planilha ou grupo de WhatsApp?',
      pergunta: 'O que mais dá dor de cabeça, e o que acontece quando dá errado?', fechar: 'Se isso parasse de acontecer, o que mudaria para vocês?' },
    'Client Prospect': { cobra: true, post: 'client-prospect', publicos: ['Confecção', 'Agência de marketing', 'Contabilidade', 'Seguros', 'Software', 'Gráfica rápida'],
      dor: 'Como vocês procuram cliente novo hoje?',
      pergunta: 'O que mais trava nessa procura?', fechar: 'Se isso não travasse mais, o que vocês fariam primeiro?' },
    'Ainulon': { cobra: true, post: 'ainulon', publicos: ['Restaurante', 'Clínica odontológica', 'Academia', 'Pet shop', 'Loja de roupas', 'Hotel'],
      dor: 'O que alguém digitaria na internet para achar o negócio de vocês?',
      pergunta: 'E hoje, quem procura isso encontra vocês?', fechar: 'Se essas pessoas chegassem até vocês, o que mudaria?' },
    'We Love PDF': { cobra: false, post: 'we-love-pdf', publicos: ['Contabilidade', 'Advocacia', 'Gráfica rápida'],
      dor: 'Vocês mexem com muito PDF no dia a dia?',
      oferta: 'O We Love PDF converte para Word e Excel, junta, divide e comprime. É grátis, sem cadastro, e o arquivo não sai do computador de vocês.',
      pergunta: 'Pode testar com um arquivo e me contar o que achou?', fechar: 'É só abrir e usar, sem cadastro. Salve nos favoritos e passe para a equipe.' },
    'Empreenda!': { cobra: false, post: 'empreenda', publicos: ['Escola', 'Faculdade', 'Curso profissionalizante'],
      dor: 'Vocês ensinam gestão ou empreendedorismo?',
      oferta: 'O Empreenda! é um jogo em que o aluno cuida de um pequeno negócio e vê a consequência de cada decisão.',
      pergunta: 'Algum professor de vocês gostaria de testar com uma turma?', fechar: 'Vamos marcar um teste com uma turma? Qual professor eu procuro?' },
    'Software sob medida': { cobra: true, post: 'sob-medida', publicos: ['Confecção', 'Construtora', 'Clínica médica', 'Oficina mecânica', 'Escola', 'Contabilidade'],
      dor: 'Qual tarefa aí ainda é feita em papel ou planilha?',
      pergunta: 'O que acontece quando quem cuida dela falta ou erra?', fechar: 'Se ela andasse sozinha, o que vocês fariam com o tempo?' }
  };

  const saida = '\n\nSe preferir não receber mensagens, é só me avisar que não chamo mais.';
  const oi = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
  const link = o => o.url || POST + o.post + '.html';

  // 1ª mensagem, 2ª (3 dias depois) e 3ª, a última
  function mensagem(c) {
    const o = ofertas[c.product]; if (!o) return '';
    if (['respondeu', 'testando', 'negociando'].includes(c.stage)) return o.fechar;
    if (o.cobra) {
      if (c.contacts === 0) return `${oi()}! Aqui é o Vitor, da Veiga Softwares. ${c.source === 'receita' ? `Este contato é da ${c.name}${c.city ? ', em ' + c.city : ''}? Encontrei no cadastro público de empresas. Se não for, me avise que não chamo mais.\n\nSe for, queria fazer uma pergunta:` : `Encontrei o contato de vocês (${c.name}${c.city ? ', em ' + c.city : ''}) e queria fazer uma pergunta:`} ${o.dor}${saida}`;
      if (c.contacts === 1) return `${oi()}! É o Vitor, da Veiga Softwares. Fiquei com uma dúvida sobre vocês: ${o.pergunta.charAt(0).toLowerCase() + o.pergunta.slice(1)}`;
    }
    // o telefone do CNPJ pode ter mudado de dono: primeiro confirma com quem está falando
    if (c.contacts === 0 && c.source === 'receita') return `${oi()}! Aqui é o Vitor, da Veiga Softwares. Este contato é da ${c.name}${c.city ? ', em ' + c.city : ''}? Encontrei no cadastro público de empresas. Se não for, me avise que não chamo mais.\n\nSe for: ${o.dor}\n\n${o.oferta}\n\n${o.pergunta}\n\n${link(o)}${saida}`;
    if (c.contacts === 0) return `${oi()}! Aqui é o Vitor, da Veiga Softwares. Encontrei o contato de vocês (${c.name}${c.city ? ', em ' + c.city : ''}).\n\n${o.dor}\n\n${o.oferta}\n\n${o.pergunta}\n\n${link(o)}${saida}`;
    if (c.contacts === 1) return `${oi()}! É o Vitor, da Veiga Softwares. Mandei uma mensagem sobre o ${c.product} e queria saber se faz sentido para vocês.\n\n${o.pergunta}`;
    return `${oi()}! Esta é a minha última mensagem sobre o ${c.product}, para não incomodar. Se um dia precisar, está tudo aqui: ${link(o)}\n\nObrigado pela atenção!`;
  }

  const norm = t => ' ' + String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const sinais = [
    ['parar', ['nao me mande', 'nao mande', 'pare de', 'nao quero receber', 'me tira', 'me tire', 'remover', 'nao chame', 'spam', 'denunciar', 'sair da lista', 'nao tenho interesse', 'nao temos interesse', 'sem interesse', 'nao quero', 'nao obrigado', 'nao obrigada']],
    ['errado', ['numero errado', 'contato errado', 'nunca vi', 'nunca ouvi', 'nao conheco', 'nao conhecemos', 'nao e da empresa', 'nao e dessa empresa', 'nao somos', 'nao sou da', 'engano', 'enganado', 'somos a contabilidade', 'sou o contador', 'sou a contadora']],
    ['robo', ['robo', 'e uma ia', 'mensagem automatica']],
    ['quem', ['quem e', 'quem fala', 'de onde', 'como conseguiu', 'meu numero', 'golpe', 'confiavel', 'cnpj']],
    ['caro', ['caro', 'desconto', 'sem verba', 'nao tenho dinheiro', 'fora do orcamento', 'mais barato', 'sem dinheiro']],
    ['tenho', ['ja tenho', 'ja temos', 'ja uso', 'ja usamos', 'outro sistema', 'ja trabalho com']],
    ['pensar', ['vou pensar', 'vou ver', 'depois', 'mais tarde', 'agora nao', 'sem tempo', 'ocupado', 'mes que vem', 'semana que vem', 'falar com meu', 'falar com o', 'falar com a']],
    ['preco', ['quanto', 'preco', 'valor', 'custa', 'mensalidade', 'gratis', 'planos']],
    ['mais', ['como funciona', 'mais informacoes', 'me explica', 'explica', 'saber mais', 'detalhes', 'manda', 'pode mandar', 'o que e']],
    ['sim', ['sim', 'tenho interesse', 'quero', 'pode ser', 'vamos', 'bora', 'fechado', 'pode', 'claro', 'gostei', 'legal', 'ok']]
  ];
  // O cliente respondeu: qual é a melhor resposta e em que etapa ele fica
  function resposta(c, texto) {
    const t = norm(texto), o = ofertas[c.product], p = (window.VEIGA_PRODUTOS || []).find(x => x.nome === c.product) || {};
    const id = (sinais.find(([, l]) => l.some(k => t.includes(' ' + k + ' '))) || ['outro'])[0];
    const r = {
      parar: 'Tudo bem, não chamo mais. Obrigado por avisar e bom trabalho!',
      errado: 'Desculpe o engano! O número estava no cadastro público dessa empresa. Já tirei da minha lista e não chamo mais. Bom trabalho!',
      robo: 'Sou o Vitor, da Veiga Softwares. Uso um assistente para organizar os contatos, mas quem está falando com você sou eu. Como posso ajudar?',
      quem: `Sou o Vitor, da Veiga Softwares. Encontrei o contato de vocês em fontes públicas, como o cadastro de CNPJ, mapas e o site da empresa. Pode conhecer o nosso trabalho em https://www.veigasoftwares.com.br. Se preferir, apago o seu contato.`,
      caro: o.cobra ? 'Entendo. Caro comparado com o quê? E quanto custa para vocês deixar como está hoje?' : `Entendo. ${p.caro || ''} ${o.pergunta}`,
      tenho: `Que bom que vocês já têm isso organizado. O que mais incomoda no que usam hoje? Se o ${c.product} não resolver melhor, eu mesmo digo que não vale trocar.`,
      pensar: 'Claro, sem pressa. O que falta saber para decidir? E qual dia fica bom para eu voltar a falar com você?',
      preco: `${p.preco || ''} ${o.fechar}`,
      mais: `${o.oferta || (p.nome ? p.nome + ': ' : '') + (p.resumo || '')} Veja aqui: ${link(o)}\n\n${o.pergunta}`,
      sim: o.fechar,
      outro: `Obrigado por responder! ${o.pergunta}`
    }[id];
    return { texto: r.trim(), etapa: ['parar', 'errado'].includes(id) ? 'parar' : ['sim', 'preco', 'caro'].includes(id) ? 'negociando' : 'respondeu', parar: ['parar', 'errado'].includes(id), errado: id === 'errado' };
  }

  function ligacao(c) {
    const o = ofertas[c.product], p = (window.VEIGA_PRODUTOS || []).find(x => x.nome === c.product) || {};
    if (o.cobra) return [
      ['Abra', `${oi()}! Aqui é o Vitor, da Veiga Softwares. Falo com o responsável por ${c.name}? Tem um minutinho?`],
      ['1ª pergunta. Escute sem interromper', o.dor], ['2ª pergunta. Anote as palavras dele', o.pergunta],
      ['Repita o que ele contou, sem acrescentar nada', 'Então hoje é assim: (o que ele contou). E isso custa (o que ele disse) para vocês. É isso mesmo?'],
      ['3ª pergunta', o.fechar], ['Fique em silêncio e deixe ele pedir. Se não pedir', `Quer ver se o ${c.product} dá conta disso no caso de vocês?`],
      ['Se perguntar o preço, diga na hora', p.preco || 'Depende do projeto. A proposta vai com prazo e valor.'],
      ['Se achar caro', 'Caro comparado com o quê? E quanto custa deixar como está?'], ['Se não quiser', 'Tudo bem, obrigado pelo seu tempo. Não ligo mais.']
    ];
    return [
      ['Abra', `${oi()}! Aqui é o Vitor, da Veiga Softwares. Falo com o responsável por ${c.name}? Tem um minutinho?`],
      ['Pergunte e escute', o.dor], ['Mostre a solução', o.oferta],
      ['Se achar caro', p.caro || 'O que caberia no orçamento de vocês?'],
      ['Se quiser pensar', 'Claro. O que falta saber para decidir? Posso ligar na quinta?'],
      ['Feche', o.fechar],
      ['Se não quiser', 'Tudo bem, obrigado pelo seu tempo. Não ligo mais.']
    ];
  }
  return { ofertas, mensagem, resposta, ligacao, link };
})();
