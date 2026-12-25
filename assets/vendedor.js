// Roteiro de vendas do Veiguinha: quem procurar, o que dizer, como responder e o que falar ao telefone.
// {empresa} e {cidade} são trocados sozinhos. Edite os textos à vontade.
window.VEIGA_VENDAS = (() => {
  const POST = 'https://www.veigasoftwares.com.br/posts/';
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
    'Traço Vivo': { cobra: true, url: 'https://www.veigasoftwares.com.br/traco-vivo/', img: '/img/traco-vivo.jpg', publicos: ['Escola', 'Loja de roupas', 'Confecção'],
      dor: 'Vocês têm desenhos dos alunos ou artes da loja que ficam só no papel?',
      oferta: 'O Traço Vivo transforma desenho e aquarela em vídeo animado, pelo celular. Os efeitos são grátis, com vídeos de até 8 segundos e a marca. Com inteligência artificial, 3 vídeos custam R$ 14,90, e o plano Escola e Empresa, de R$ 99,90 por mês, tem 30 vídeos.',
      pergunta: 'Quer testar com um desenho de vocês, sem pagar nada?', fechar: 'Comece pelos efeitos grátis hoje. Se gostar, o plano Escola e Empresa tem 30 vídeos com inteligência artificial por mês, por R$ 99,90. Quer que eu ajude no primeiro vídeo?' },
    'ANT': { cobra: true, url: 'https://www.veigasoftwares.com.br/ant/', img: '/img/ant.jpg', publicos: ['Contabilidade', 'Agência de marketing', 'Construtora', 'Imobiliária', 'Vidraçaria', 'Administradora de condomínios'],
      dor: 'Quanto tempo vocês gastam por semana montando relatório, orçamento e e-mail?',
      oferta: 'O ANT é uma inteligência artificial que deixa esse trabalho pronto: relatório com gráficos, orçamento, e-mail e imagem, e lê planilha, foto e PDF. Você só aprova. Isso tudo é do Pro, de R$ 60 por mês. No grátis são 15 mensagens, só de conversa, sem cartão.',
      pergunta: 'Qual dessas tarefas mais toma o tempo de vocês hoje?', fechar: 'Crie a sua conta grátis e converse com o ANT. Para ele fazer o trabalho, o plano é o Pro, de R$ 60 por mês, no botão Conta. Quer que eu acompanhe o seu primeiro acesso?' },
    'FX': { cobra: true, url: 'https://www.fxvidracarias.com', publicos: ['Vidraçaria'],
      dor: 'Como vocês controlam as obras hoje: caderno, planilha ou WhatsApp? E dá para saber na hora qual vidro falta pedir e quanto cada obra deu de lucro?',
      oferta: 'O FX é um sistema feito só para vidraçaria: junta medição, pedido de vidro, estoque, agenda de instalação e o lucro de cada obra. Funciona no celular e dá para testar 14 dias grátis, sem cartão.',
      pergunta: 'Quer cadastrar uma obra de vocês junto comigo, em 10 minutos, para ver como fica?', fechar: 'Vamos começar por uma obra que está em andamento? Me diga o nome dela e o que falta fazer, que eu ajudo a cadastrar.' },
    'Topo da Busca': { cobra: true, url: 'https://www.veigasoftwares.com.br/topo-da-busca/', publicos: ['Clínica odontológica', 'Advocacia', 'Oficina mecânica', 'Academia', 'Pet shop', 'Hotel'],
      dor: 'Quando alguém procura no Google o que vocês fazem, a empresa de vocês aparece?',
      oferta: 'O Topo da Busca mostra o que as pessoas pesquisam no Google sobre o seu tipo de negócio, dá uma nota de 0 a 100 para o site e diz o que corrigir primeiro. A análise é grátis e sai na hora.',
      pergunta: 'Quer que eu faça a análise de vocês e mande a nota aqui?', fechar: 'Vocês podem corrigir por conta própria, com a lista que o sistema mostra, ou a Veiga Softwares corrige. Quer que eu mande uma proposta com prazo e valor?' },
    'Real Condominimo': { cobra: true, post: 'real-condominimo', publicos: ['Condomínio', 'Administradora de condomínios', 'Imobiliária'],
      dor: 'Vocês cuidam de condomínios? Financeiro, portaria, encomendas, reservas e avisos costumam ficar espalhados em papel e grupo de WhatsApp.',
      oferta: 'O Real Condominimo junta tudo isso num sistema só. Dá para testar 15 dias grátis e depois custa R$ 118 por mês por condomínio, sem cobrar por morador.',
      pergunta: 'Posso mostrar em 10 minutos como fica com um condomínio de vocês?', fechar: 'Se fizer sentido, começamos pelo teste de 15 dias com um condomínio só. Me passa o nome dele e quem é o responsável?' },
    'Client Prospect': { cobra: true, post: 'client-prospect', publicos: ['Confecção', 'Agência de marketing', 'Contabilidade', 'Seguros', 'Software', 'Gráfica rápida'],
      dor: 'Vocês vendem para outras empresas? Procurar contato por contato toma muito tempo.',
      oferta: 'O Client Prospect lista empresas por nicho e cidade e acompanha cada venda num CRM. É grátis com 50 empresas por mês, e o Pro custa R$ 97 por mês com 2.000.',
      pergunta: 'Que tipo de cliente vocês procuram hoje? Eu mostro como a busca fica para o caso de vocês.', fechar: 'Comece pelo grátis hoje. Se ajudar a vender, você passa para o Pro de R$ 97. Quer que eu acompanhe o seu primeiro acesso?' },
    'Search to Sold': { cobra: true, post: 'search-to-sold', publicos: ['Imobiliária'],
      dor: 'Vocês têm imóveis que interessariam a compradores de fora da cidade ou de outros países?',
      oferta: 'No Search to Sold a imobiliária anuncia de graça, e os imóveis aparecem num globo 3D em 8 idiomas. Quem paga é o comprador que quiser ver os contatos: US$ 5 por mês.',
      pergunta: 'Quer colocar alguns imóveis de vocês sem custo?', fechar: 'Podemos começar com 3 imóveis ainda hoje, sem pagar nada. Quais vocês querem mostrar primeiro?' },
    'Ainulon': { cobra: true, post: 'ainulon', publicos: ['Restaurante', 'Clínica odontológica', 'Academia', 'Pet shop', 'Loja de roupas', 'Hotel'],
      dor: 'Quando alguém procura na internet o que vocês vendem, a empresa de vocês aparece?',
      oferta: 'O Ainulon é um buscador novo. Vocês podem cadastrar o site ou anunciar com as palavras do negócio, e o anúncio aparece no topo com o selo Patrocinado.',
      pergunta: 'Quer que eu ajude a cadastrar o site de vocês?', fechar: 'Vamos começar com um anúncio e as palavras que mais trazem cliente. Quais são elas? O valor aparece na página antes de pagar.' },
    'We Love PDF': { cobra: false, post: 'we-love-pdf', publicos: ['Contabilidade', 'Advocacia', 'Gráfica rápida'],
      dor: 'Vocês mexem com muito PDF no dia a dia?',
      oferta: 'O We Love PDF converte para Word e Excel, junta, divide e comprime. É grátis, sem cadastro, e o arquivo não sai do computador de vocês.',
      pergunta: 'Pode testar com um arquivo e me contar o que achou?', fechar: 'É só abrir e usar, sem cadastro. Salve nos favoritos e passe para a equipe.' },
    'Empreenda!': { cobra: false, post: 'empreenda', publicos: ['Escola', 'Faculdade', 'Curso profissionalizante'],
      dor: 'Vocês ensinam gestão ou empreendedorismo?',
      oferta: 'O Empreenda! é um jogo em que o aluno cuida de um pequeno negócio e vê a consequência de cada decisão.',
      pergunta: 'Algum professor de vocês gostaria de testar com uma turma?', fechar: 'Vamos marcar um teste com uma turma? Qual professor eu procuro?' },
    'Software sob medida': { cobra: true, post: 'sob-medida', publicos: ['Confecção', 'Construtora', 'Clínica médica', 'Oficina mecânica', 'Escola', 'Contabilidade'],
      dor: 'Tem alguma tarefa aí que ainda é feita em papel ou planilha e toma tempo demais?',
      oferta: 'A Veiga Softwares constrói o sistema, site ou aplicativo do jeito que a empresa trabalha.',
      pergunta: 'Qual tarefa vocês mais gostariam de resolver?', fechar: 'Me conte como a tarefa funciona hoje e eu mando uma proposta com prazo e valor.' }
  };

  const saida = '\n\nSe preferir não receber mensagens, é só me avisar que não chamo mais.';
  const oi = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
  const link = o => o.url || POST + o.post + '.html';

  // 1ª mensagem, 2ª (3 dias depois) e 3ª, a última
  function mensagem(c) {
    const o = ofertas[c.product]; if (!o) return '';
    if (['respondeu', 'negociando'].includes(c.stage)) return o.fechar;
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
      caro: `Entendo. ${p.caro || ''} ${o.pergunta}`,
      tenho: `Que bom que vocês já têm isso organizado. O que mais incomoda no que usam hoje? Se o ${c.product} não resolver melhor, eu mesmo digo que não vale trocar.`,
      pensar: 'Claro, sem pressa. O que falta saber para decidir? E qual dia fica bom para eu voltar a falar com você?',
      preco: `${p.preco || ''} ${o.fechar}`,
      mais: `${o.oferta} Veja aqui: ${link(o)}\n\n${o.pergunta}`,
      sim: o.fechar,
      outro: `Obrigado por responder! ${o.pergunta}`
    }[id];
    return { texto: r.trim(), etapa: ['parar', 'errado'].includes(id) ? 'parar' : ['sim', 'preco', 'caro'].includes(id) ? 'negociando' : 'respondeu', parar: ['parar', 'errado'].includes(id), errado: id === 'errado' };
  }

  function ligacao(c) {
    const o = ofertas[c.product], p = (window.VEIGA_PRODUTOS || []).find(x => x.nome === c.product) || {};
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
