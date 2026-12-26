# Listas usadas para montar as frases. A ordem importa: o mais usado vem primeiro.
# {o} vira o ou a, conforme a pessoa que usa o programa escolher.
def L(t): return [x.strip() for x in t.replace('\n', '|').split('|') if x.strip()]
def com_vazio(l): return [''] + l

# ---------- quando ----------
FUT = com_vazio(L('''agora|hoje|amanhã|depois|mais tarde|daqui a pouco|agora mesmo|hoje à tarde|hoje à noite|amanhã cedo|amanhã de manhã|amanhã à tarde|amanhã à noite|depois do almoço|antes do almoço|depois do jantar|antes de dormir|no fim de semana|no sábado|no domingo|na segunda-feira|na terça-feira|na quarta-feira|na quinta-feira|na sexta-feira|esta semana|na semana que vem|neste mês|no mês que vem|no fim do dia|ainda hoje|daqui a uma hora|daqui a meia hora|daqui a dez minutos|assim que der|sem pressa|o quanto antes'''))
PED = com_vazio(L('''por favor|agora|agora, por favor|para mim|para mim, por favor|quando puder|quando puder, por favor|mais tarde|depois|daqui a pouco|hoje|hoje à tarde|hoje à noite|amanhã|amanhã cedo|amanhã à tarde|antes de sair|depois do almoço|sem pressa|o quanto antes'''))
PAS = com_vazio(L('''hoje|ontem|hoje cedo|hoje de manhã|ontem à noite|ontem à tarde|agora há pouco|na semana passada|no fim de semana|anteontem|no mês passado'''))
DIAS = L('''hoje|amanhã|depois de amanhã|segunda-feira|terça-feira|quarta-feira|quinta-feira|sexta-feira|sábado|domingo|segunda-feira da semana que vem|terça-feira da semana que vem|quarta-feira da semana que vem|quinta-feira da semana que vem|sexta-feira da semana que vem''')
HORAS = L('''às nove horas|às dez horas|às oito horas|às onze horas|às duas da tarde|às três da tarde|às quatro da tarde|ao meio-dia|à uma da tarde|às cinco da tarde|às seis da tarde|às sete da noite|às oito da noite|às nove da noite|às sete da manhã|às seis da manhã|às oito e meia|às nove e meia|às dez e meia|às onze e meia|às duas e meia da tarde|às três e meia da tarde|às quatro e meia da tarde|às cinco e meia da tarde|de manhã|à tarde|à noite''')
DUR = L('''cinco minutos|dez minutos|quinze minutos|vinte minutos|meia hora|uma hora|uma hora e meia|duas horas|um instante|um minuto|um pouco''')

# ---------- pessoas ----------
PESSOAS = L('''a minha esposa|o meu marido|a minha mãe|o meu pai|o meu filho|a minha filha|os meus filhos|o meu irmão|a minha irmã|a minha família|o meu cuidador|a minha cuidadora|o enfermeiro|a enfermeira|o médico|a médica|o fisioterapeuta|a fisioterapeuta|o fonoaudiólogo|a fonoaudióloga|a psicóloga|o psicólogo|o meu amigo|a minha amiga|os meus amigos|o meu chefe|a minha chefe|a equipe|o pessoal do trabalho|o meu colega|a minha colega|o cliente|a cliente|o fornecedor|o meu sócio|a minha sócia|o financeiro|o suporte|o gerente|a gerente|a secretária|o meu vizinho|a minha vizinha|o porteiro|o motorista|a minha avó|o meu avô|a minha tia|o meu tio|o meu primo|a minha prima|o meu neto|a minha neta|a minha sogra|o meu sogro|o meu genro|a minha nora|o meu cunhado|a minha cunhada|o professor|a professora|o advogado|a advogada|o contador|a contadora|o técnico|o entregador|a farmácia|a clínica|o hospital|o plano de saúde|o banco''')
COM = com_vazio(['com ' + x for x in ['você', 'vocês'] + PESSOAS[:34]])

# ---------- o que outra pessoa faz: verbo no infinitivo / quero que você / você já ----------
_P = '''
me ajudar~me ajude~me ajudou~|com isto|um pouco|a sentar|a deitar|a levantar|a virar de lado|a mudar de posição|a me vestir|a tirar a roupa|a tomar banho|a ir ao banheiro|a escovar os dentes|a comer|a beber água|a tomar o remédio|a ir para a cama|a ir para a cadeira|a sair da cama|a sair de casa|a entrar no carro|a sair do carro|a colocar o casaco|a tirar o casaco|a colocar os sapatos|a tirar os sapatos|a colocar as meias|a pentear o cabelo|a fazer a barba|a lavar o rosto|a lavar as mãos|a lavar o cabelo|a limpar a boca|a assoar o nariz|a coçar o nariz|a colocar os óculos|a limpar os óculos|a usar o telefone|a usar o computador|a ligar o computador|a escrever um e-mail|a escolher uma roupa|a achar uma coisa|a organizar a mesa|a organizar os remédios|a fazer os exercícios|a preparar a reunião|a terminar o trabalho|a resolver um problema|a preencher um formulário|a pagar uma conta|a marcar uma consulta
abrir~abra~abriu~a janela|a porta|a cortina|o portão|o arquivo|o e-mail|o meu e-mail|a minha agenda|a garrafa|o pacote|a embalagem|a gaveta|o armário|a geladeira|o documento|a planilha|a apresentação|o site|o aplicativo|a torneira|a mochila|a caixa
fechar~feche~fechou~a janela|a porta|a cortina|o portão|a gaveta|o armário|a torneira|o arquivo|o programa|a geladeira|o meu casaco|a mochila|as janelas
ligar~ligue~ligou~a luz|o ventilador|o ar-condicionado|a televisão|o rádio|o computador|o som|o abajur|o aquecedor|a câmera|o microfone|para mim|para o médico|para a farmácia|para a minha família|para o meu trabalho|para a emergência|para a clínica|para um táxi|o carregador
desligar~desligue~desligou~a luz|o ventilador|o ar-condicionado|a televisão|o rádio|o computador|o som|o abajur|o aquecedor|a câmera|o microfone|o fogão|o telefone
aumentar~aumente~aumentou~o volume|a temperatura|a velocidade do ventilador|o tamanho da letra|o brilho da tela|a luz
diminuir~diminua~diminuiu~o volume|a temperatura|a velocidade do ventilador|o tamanho da letra|o brilho da tela|a luz|o barulho
trazer~traga~trouxe~água|um copo de água|a minha água|o meu remédio|um café|um suco|um chá|uma fruta|a comida|o prato|uma toalha|um lenço|um guardanapo|um cobertor|um travesseiro|o meu celular|o carregador|os meus óculos|a minha carteira|o meu casaco|o meu tablet|o meu computador|o controle da televisão|um canudo|uma colher|um pano|uma almofada|a cadeira|as minhas chaves|o jornal|o livro|um papel e uma caneta
me dar~me dê~me deu~água|um copo de água|um gole de água|o remédio|a mão|um abraço|um beijo|um lenço|um minuto|um tempo|uma opinião|uma resposta|um retorno|uma informação|um conselho|carona|notícias
pegar~pegue~pegou~o meu celular|os meus óculos|a minha água|um cobertor|um travesseiro|o meu casaco|a minha carteira|o meu remédio|a minha bolsa|o meu documento|o controle da televisão|o carregador|aquele livro|a encomenda|o que caiu no chão|a correspondência
colocar~coloque~colocou~o travesseiro mais alto|o travesseiro mais baixo|os meus óculos|o cobertor em mim|a almofada nas minhas costas|os meus pés para cima|o meu braço para cima|o computador mais perto|o computador mais longe|o celular para carregar|a tela mais alta|a tela mais baixa|a cadeira perto da mesa|a mesa mais perto|uma música|um filme|o jogo|o jornal|o ventilador para lá|a água perto de mim|isto na mesa|isto no lugar|a cama mais alta|a cama mais baixa|uma toalha|o lixo para fora
tirar~tire~tirou~o cobertor|o travesseiro|os meus óculos|o meu casaco|os meus sapatos|as minhas meias|uma foto|uma dúvida|isto daqui|a mesa daqui|o prato|a almofada|o lixo|uma cópia|a poeira da mesa
arrumar~arrume~arrumou~o meu travesseiro|a minha cama|o meu cabelo|a minha roupa|a minha postura|o meu braço|a minha mão|a minha perna|a minha cabeça|a minha cadeira|a mesa|o quarto|o cobertor|os meus óculos|a tela
mudar~mude~mudou~a minha posição|o canal|a música|a data|o horário|a senha|a cadeira de lugar|de assunto
virar~vire~virou~a minha cabeça para a direita|a minha cabeça para a esquerda|a cadeira para cá|a cadeira para a janela|a tela para mim|o meu corpo de lado|a página
levantar~levante~levantou~a minha cabeça|as minhas costas|o encosto|os meus pés|o meu braço|a cama|a tela
abaixar~abaixe~abaixou~a minha cabeça|o encosto|os meus pés|o meu braço|a cama|a tela|a música|o som
limpar~limpe~limpou~a minha boca|o meu rosto|os meus olhos|o meu nariz|as minhas mãos|os meus óculos|a tela|a mesa|o chão|o quarto|o teclado|a cadeira
coçar~coce~coçou~o meu nariz|a minha cabeça|as minhas costas|o meu braço|a minha perna|a minha orelha|o meu olho|o meu pé|a minha mão
chamar~chame~chamou~alguém|a enfermeira|o enfermeiro|o médico|a minha esposa|o meu marido|a minha mãe|o meu filho|a minha filha|um táxi|um carro|uma ambulância|o elevador|o técnico|o porteiro|a próxima pessoa|o garçom
avisar~avise~avisou~a minha família|o meu chefe|a minha equipe|o médico|todo mundo|que eu vou atrasar|que eu já cheguei|que eu não vou|que eu estou bem|quando chegar|quando terminar|quando estiver pront{x}
falar~fale~falou~mais alto|mais baixo|mais devagar|mais perto de mim|com o médico|com a minha família|com o meu chefe|com a equipe|com o gerente|com o cliente|comigo depois|olhando para mim|sobre isso|de novo|a verdade|um de cada vez
esperar~espere~esperou~um pouco|um minuto|eu terminar de escrever|eu terminar|por mim|lá fora|aqui comigo|a minha resposta|a minha vez|dez minutos|até amanhã
repetir~repita~repetiu~a pergunta|o que disse|o nome|o número|o endereço|a última parte|mais devagar|mais alto
explicar~explique~explicou~de novo|melhor|mais devagar|isso para mim|como funciona|o que aconteceu|o problema|o resultado do exame|o tratamento|o próximo passo|o motivo|para a minha família
ler~leia~leu~para mim|esta mensagem|este e-mail|a carta|o documento|o cardápio|as notícias|um livro|a bula|o contrato|em voz alta|a última mensagem|o que está escrito
escrever~escreva~escreveu~isto para mim|uma mensagem|um e-mail|um bilhete|o endereço|o número|a lista|no caderno|o meu nome
mostrar~mostre~mostrou~para mim|a foto|o vídeo|a tela|o documento|o resultado|o caminho|como se faz|onde fica|o cardápio|a lista|o preço
me levar~me leve~me levou~para o quarto|para a sala|para o banheiro|para a cozinha|para a varanda|para fora|para casa|ao médico|ao hospital|para passear|para o trabalho|para a reunião|para perto da janela|para tomar sol|à igreja|ao banco|ao cinema|ao shopping|à praia|ao parque|à farmácia
me buscar~me busque~me buscou~aqui|em casa|no trabalho|no médico|na clínica|no hospital|na entrada|mais cedo|mais tarde
buscar~busque~buscou~o meu filho|a minha filha|o remédio na farmácia|a encomenda|o almoço|o jantar|o exame|o carro|as crianças
comprar~compre~comprou~pão|leite|frutas|o meu remédio|água|café|o almoço|o jantar|um presente|flores|um lanche|material de escritório|um carregador|pilhas|a passagem|os ingressos|fraldas|sabonete|pasta de dente|ração
preparar~prepare~preparou~o café|o almoço|o jantar|um lanche|um suco|um chá|o banho|a cama|a minha roupa|a sala|a reunião|o relatório|a minha mochila|o remédio
cozinhar~cozinhe~cozinhou~alguma coisa leve|uma sopa|arroz e feijão|um macarrão|uns legumes
cortar~corte~cortou~a comida em pedaços menores|o pão|a fruta|as minhas unhas|o meu cabelo|a carne|o papel
esquentar~esquente~esquentou~a comida|o café|a água|o leite|a sopa|o pão
esfriar~esfrie~esfriou~a comida um pouco|a água|o chá
guardar~guarde~guardou~isto|a comida|os remédios|os documentos|o meu computador|a roupa|o segredo|o recibo|um lugar para mim
procurar~procure~procurou~o meu celular|os meus óculos|as minhas chaves|o documento|o e-mail|na internet|um horário|outra opção|o telefone da clínica|o meu cartão
verificar~verifique~verificou~a agenda|o e-mail|o horário|o preço|o meu remédio|o equipamento|a bateria|a internet|se a porta está fechada|se chegou alguma coisa|se está tudo certo|a minha pressão|a minha temperatura|o meu oxigênio
cuidar~cuide~cuidou~disso para mim|das crianças|do cachorro|do gato|das plantas|da casa
ficar~fique~ficou~aqui comigo|perto de mim|mais um pouco|à vontade|quiet{x}|de olho no telefone|do meu lado
voltar~volte~voltou~aqui|mais tarde|daqui a pouco|amanhã|para a tela anterior|ao assunto|logo
sair~saia~saiu~do quarto um instante|da frente da tela|mais cedo|comigo
conversar~converse~conversou~comigo|com o médico|com a minha família|com a equipe|sobre isso
pagar~pague~pagou~a conta|o boleto|a conta de luz|a conta de água|a internet|o aluguel|o entregador|o táxi|o estacionamento
marcar~marque~marcou~uma consulta|uma reunião|o exame|um horário|a fisioterapia|a data|o corte de cabelo|a vacina|o dentista
desmarcar~desmarque~desmarcou~a consulta|a reunião|o exame|a fisioterapia|o compromisso
confirmar~confirme~confirmou~a consulta|a reunião|o horário|a presença|o endereço|o pagamento|o recebimento|a reserva|a data
resolver~resolva~resolveu~isso|este problema|a questão do pagamento|o problema da internet|o problema da cadeira|isso com o suporte
consertar~conserte~consertou~a cadeira|a cama|o computador|a torneira|o ventilador|a luz|a porta|o equipamento
trocar~troque~trocou~a roupa de cama|a minha roupa|a minha fralda|o curativo|a lâmpada|a pilha|a bateria|o canal|o filme|o lençol|a toalha|a data da consulta
aplicar~aplique~aplicou~o remédio|a injeção|a pomada|o colírio|o creme nas minhas mãos|o protetor solar
medir~meça~mediu~a minha pressão|a minha temperatura|o meu oxigênio|a minha glicose
fazer~faça~fez~silêncio|um favor para mim|uma massagem nas minhas costas|uma massagem nas minhas pernas|uma massagem nos meus pés|companhia para mim|uma pergunta de cada vez|o pedido|uma lista|uma cópia|um café|a minha barba|a comida|os exercícios comigo|uma ligação para mim|uma pesquisa|um teste|de novo|como eu pedi
passar~passe~passou~o creme|o protetor solar|o recado|a informação|o endereço|o número|o contato|a bola|um pano na mesa|a roupa|na farmácia|no mercado|na padaria
pedir~peça~pediu~a comida|uma pizza|ajuda|um carro|a conta|silêncio|desculpas|um desconto|uma segunda opinião|o cardápio|o almoço
respeitar~respeite~respeitou~a minha vontade|o meu tempo|a minha opinião|o meu espaço|a minha decisão
lembrar~lembre~lembrou~do meu remédio|da consulta|da reunião|do aniversário|de comprar pão|de pagar a conta|de ligar para a clínica|de trancar a porta|de levar o documento|de carregar o computador
trancar~tranque~trancou~a porta|o portão|o carro|a casa
carregar~carregue~carregou~o computador|o celular|a cadeira|a mochila|o tablet
'''
_TRAB_V = '''enviar~envie~enviou|revisar~revise~revisou|corrigir~corrija~corrigiu|aprovar~aprove~aprovou|imprimir~imprima~imprimiu|assinar~assine~assinou|terminar~termine~terminou|conferir~confira~conferiu|salvar~salve~salvou|compartilhar~compartilhe~compartilhou|atualizar~atualize~atualizou|analisar~analise~analisou|me mandar~me mande~me mandou|reenviar~reenvie~reenviou|baixar~baixe~baixou|apresentar~apresente~apresentou|organizar~organize~organizou|arquivar~arquive~arquivou|encaminhar~encaminhe~encaminhou|cancelar~cancele~cancelou|adiantar~adiante~adiantou|receber~receba~recebeu'''
DOCS = L('''o relatório|a planilha|o documento|o contrato|a proposta|o orçamento|a apresentação|o e-mail|o arquivo|a nota fiscal|o projeto|a lista|o cronograma|o pedido|a ata da reunião|o formulário|o currículo|o boleto|o comprovante|a tarefa|o resumo|o texto|as fotos|os dados|o convite|a agenda|o link da reunião|o pagamento|a resposta|o material|a pesquisa|o catálogo|a tabela de preços|o plano|o controle de estoque|a escala|os documentos|as notas fiscais|os relatórios|os contratos''')
INF, SUB, PRE = ['me ajudar'], ['me ajude'], ['me ajudou']
for ln in _P.strip().splitlines():
    a, b, c, o = ln.split('~')
    for x in [y for y in o.split('|') if y]:
        # quem ouve pode ser homem ou mulher: evita a palavra que muda
        if '{x}' in x: continue
        INF.append(f'{a} {x}'); SUB.append(f'{b} {x}'); PRE.append(f'{c} {x}')
TI, TS, TP = zip(*[v.split('~') for v in _TRAB_V.split('|')])

# ---------- o que eu faço ----------
_E = '''
beber~bebi~bebendo~água|um copo de água|água gelada|água de coco|um suco|um café|um chá|um café com leite|um refrigerante|leite|uma vitamina
comer~comi~comendo~|alguma coisa|uma fruta|um lanche|pão|bolo|arroz e feijão|macarrão|carne|frango|peixe|sopa|salada|pizza|um hambúrguer|sorvete|chocolate|açaí|tapioca|cuscuz|queijo|ovos|biscoito|purê|legumes|um sanduíche|feijoada|churrasco
tomar~tomei~tomando~o meu remédio|banho|café da manhã|um pouco de sol|uma decisão|um ar|sorvete|o remédio para dor|a vacina|um café
descansar~descansei~descansando~|um pouco|no quarto|os olhos|na cama|depois do trabalho
dormir~dormi~dormindo~|um pouco|mais cedo|até mais tarde|no quarto
deitar~deitei~deitando~|um pouco|de lado|de costas|na cama|no sofá
sentar~sentei~sentando~|um pouco|na cadeira|no sofá|perto da janela|mais reto|perto de você
levantar~levantei~levantando~|agora|um pouco|da cama|da cadeira
ir~fui~indo~ao banheiro|para casa|para a cama|para o quarto|para a sala|para a cozinha|para a varanda|para fora|ao médico|ao hospital|à farmácia|ao mercado|ao shopping|ao cinema|à praia|ao parque|à igreja|ao banco|ao trabalho|à reunião|passear|embora|viajar|ao dentista|ao salão|à casa da minha mãe|à casa de um amigo|ao restaurante|à padaria|a um show|ao estádio|à fisioterapia
ficar~fiquei~ficando~aqui|em casa|sozinh{o}|sozinh{o} um pouco|em silêncio|perto da janela|na sala|no quarto|na varanda|com você|com a minha família|mais um pouco|acordad{o}|tranquil{o}|no sol|na sombra|longe do barulho
sair~saí~saindo~|de casa|um pouco|daqui|do quarto|da cama|mais cedo|para passear|para jantar|para almoçar|para tomar um ar
voltar~voltei~voltando~|para casa|para o quarto|ao trabalho|para a cama|mais tarde|amanhã
ver~vi~vendo~televisão|um filme|uma série|o jogo|as notícias|o jornal|a novela|um vídeo|as fotos|a minha família|os meus amigos|o mar|a previsão do tempo|o resultado|o cardápio|a tela melhor|o que está acontecendo
assistir~assisti~assistindo~ao jogo|a um filme|a uma série|às notícias|a um documentário|à missa|ao culto|a um show|a uma aula
ouvir~ouvi~ouvindo~música|uma música calma|um sertanejo|um forró|um rock|um samba|uma música de igreja|as notícias|um audiolivro|o rádio|a sua opinião|você|a resposta|um podcast
ler~li~lendo~um livro|as notícias|os meus e-mails|a mensagem|o documento|a Bíblia|uma revista|o contrato|o jornal
escrever~escrevi~escrevendo~|uma mensagem|um e-mail|um texto|uma carta|a minha resposta|um relatório|um livro|uma lista
falar~falei~falando~com você|com vocês|com o médico|com a minha família|com a minha esposa|com o meu marido|com a minha mãe|com o meu chefe|com a equipe|com o cliente|com o gerente|sobre isso|sobre o trabalho|sobre a minha saúde|sobre dinheiro|uma coisa|uma coisa importante|a minha opinião|em particular|por vídeo|da minha vida
conversar~conversei~conversando~|um pouco|com você|com os amigos|com a minha família|com o médico|com a equipe|sobre outra coisa|sobre o futuro|sobre futebol|sobre política
trabalhar~trabalhei~trabalhando~|um pouco|no computador|em casa|em silêncio|até mais tarde|no relatório|no projeto|com a equipe|sem interrupção
estudar~estudei~estudando~|um pouco|inglês|para a prova|um assunto novo|programação
usar~usei~usando~o computador|o celular|o banheiro|a internet|os óculos|a cadeira|o tablet|a calculadora
mudar~mudei~mudando~de posição|de roupa|de lugar|de assunto|de ideia|de canal|a senha
trocar~troquei~trocando~de roupa|de cadeira|de música|de médico|mensagens|uma ideia
fazer~fiz~fazendo~uma pergunta|um comentário|um pedido|uma compra|uma ligação|uma reunião|uma pausa|fisioterapia|os exercícios|um exame|uma lista|as unhas|a barba|uma surpresa|uma oração|um curso|novos amigos|a minha parte|isso sozinh{o}|do meu jeito|uma videochamada
pedir~pedi~pedindo~ajuda|desculpas|comida|uma pizza|um favor|um tempo|uma informação|um desconto|a conta|a sua opinião|demissão|um carro
comprar~comprei~comprando~um presente|roupa|comida|um livro|um celular|um computador|passagens|remédio|flores|uma cadeira nova|ingressos
pagar~paguei~pagando~a conta|o boleto|o almoço|o jantar|as contas|o aluguel|a minha parte
marcar~marquei~marcando~uma consulta|uma reunião|um horário|um encontro|uma viagem|uma visita
cancelar~cancelei~cancelando~a reunião|a consulta|o compromisso|o pedido|a viagem|a assinatura
visitar~visitei~visitando~a minha mãe|o meu pai|os meus amigos|a minha família|o meu irmão|a minha irmã|os meus avós|a cidade
encontrar~encontrei~encontrando~os meus amigos|a minha família|uma solução|o cliente|a equipe|o documento
ajudar~ajudei~ajudando~você|vocês|a minha família|os outros|a equipe|em casa
aprender~aprendi~aprendendo~inglês|uma coisa nova|a usar isto|a cozinhar|a programar
jogar~joguei~jogando~|xadrez|baralho|dominó|videogame|no computador|damas|com vocês
brincar~brinquei~brincando~com o meu filho|com a minha filha|com as crianças|com o cachorro|com o gato
passear~passeei~passeando~|um pouco|no parque|na praia|com o cachorro|com a família|de carro|no shopping
viajar~viajei~viajando~|com a família|para a praia|para o interior|nas férias|a trabalho|de avião|de carro
mandar~mandei~mandando~uma mensagem|um e-mail|uma foto|um áudio|o relatório|o documento|flores|um abraço para todos
terminar~terminei~terminando~|o trabalho|o relatório|de escrever|de comer|esta tarefa|este livro|a conversa
começar~comecei~começando~|o trabalho|a reunião|o tratamento|de novo|um projeto novo|a fisioterapia
resolver~resolvi~resolvendo~isso|este problema|umas coisas|isso sozinh{o}|as minhas contas
participar~participei~participando~|da reunião|da conversa|da decisão|do projeto|da festa|do grupo|por vídeo
esperar~esperei~esperando~|um pouco|aqui|lá fora|a minha vez|você|o médico|a resposta
abraçar~abracei~abraçando~você|a minha família|o meu filho|a minha filha|a minha mãe
agradecer~agradeci~agradecendo~a você|a todos|a ajuda|à equipe|à minha família|a Deus|o carinho
comemorar~comemorei~comemorando~|o aniversário|a vitória|com a família|com os amigos
respirar~respirei~respirando~melhor|um pouco|fundo|com calma|ar fresco
rezar~rezei~rezando~|um pouco|com vocês|pela minha família
pensar~pensei~pensando~|um pouco|melhor|nisso|com calma|antes de responder|no assunto
decidir~decidi~decidindo~isso|sozinh{o}|com calma|com a minha família|depois
continuar~continuei~continuando~|o trabalho|a conversa|o tratamento|tentando|daqui
'''
EI, EP, EG = [], [], []
for ln in _E.strip().splitlines():
    a, b, c, o = ln.split('~')
    for x in o.split('|'): EI.append(f'{a} {x}'.strip()); EP.append(f'{b} {x}'.strip()); EG.append(f'{c} {x}'.strip())

# ---------- como estou ----------
SINTO = L('''bem|cansad{o}|feliz|triste|com calor|com frio|com fome|com sede|com sono|com dor|melhor|pior|animad{o}|preocupad{o}|ansios{o}|nervos{o}|tranquil{o}|calm{o}|irritad{o}|chatead{o}|enjoad{o}|tont{o}|fraco{z}|desconfortável|confortável|entediad{o}|sozinh{o}|assustad{o}|confus{o}|orgulhos{o}|emocionad{o}|grat{o}|surpres{o}|envergonhad{o}|ocupad{o}|atrasad{o}|pront{o}|acordad{o}|de bom humor|de mau humor|com medo|com saudade|com pressa|com preguiça|com falta de ar|com febre|com tosse|com coceira|com cãibra|com azia|com tontura|com vontade de ir ao banheiro|com vontade de sair|com vontade de conversar|sem fome|sem sono|sem paciência|sem ar|sem forças''')
SINTO = [x.replace('fraco{z}', 'frac{o}') for x in SINTO]
PORQUE = com_vazio(L('''com você|com vocês|com a notícia|com o resultado|com o trabalho|com a sua visita|com essa situação|com a conversa|com a reunião|com o tratamento'''))
CORPO = L('''nas costas|na cabeça|na barriga|no pescoço|no braço direito|no braço esquerdo|na perna direita|na perna esquerda|no ombro direito|no ombro esquerdo|na mão direita|na mão esquerda|no pé direito|no pé esquerdo|no joelho direito|no joelho esquerdo|no peito|na garganta|no dente|no ouvido direito|no ouvido esquerdo|nos olhos|na cintura|no quadril|na lombar|na coluna|na boca|no nariz|no rosto|nas pernas|nos braços|nos pés|nas mãos|no estômago|no corpo todo|no lado direito|no lado esquerdo''')
DOR = L('''dor|uma dor forte|uma dor fraca|uma dor aguda|um incômodo|coceira|formigamento|dormência|uma cãibra|queimação|pressão|frio|calor|fraqueza|um aperto|inchaço''')
DTEMPO = com_vazio(L('''agora|desde ontem|desde hoje cedo|há dois dias|há uma semana|há algumas horas|quando mexo|quando fico sentad{o}|quando fico deitad{o}|à noite|o tempo todo|de vez em quando|depois de comer'''))

# ---------- recados ----------
REC = L('''eu estou bem|eu já cheguei|eu vou atrasar|eu não vou poder ir|eu estou chegando|eu estou em casa|eu estou no hospital|eu estou no médico|eu estou no trabalho|eu estou em reunião|eu preciso de ajuda|eu preciso conversar|eu estou esperando|eu mandei o e-mail|eu recebi a mensagem|eu recebi o e-mail|eu respondo mais tarde|eu ligo mais tarde|eu estou sem internet|eu estou sem celular|eu estou com saudade|eu mandei um abraço|eu mandei um beijo|eu agradeço a ajuda|eu concordo|eu não concordo|eu aceito|eu não aceito|eu já terminei|eu ainda não terminei|eu já paguei|eu já comi|eu já tomei o remédio|eu não estou me sentindo bem|eu estou melhor|eu quero uma visita|eu quero participar|eu vou participar por vídeo|eu vou trabalhar de casa|eu vou sair mais cedo|eu vou chegar mais cedo|eu vou precisar de um carro|a reunião mudou de horário|a reunião foi cancelada|a reunião vai começar|a consulta foi marcada|a consulta foi desmarcada|a consulta é amanhã|o remédio acabou|o remédio está acabando|a encomenda chegou|a comida chegou|a comida está pronta|a internet caiu|a cadeira está com problema|o computador está com problema|o equipamento está apitando|o carro chegou|a visita chegou|o exame ficou pronto|o relatório está pronto|o prazo mudou|o prazo é amanhã|o cliente confirmou|o cliente cancelou|está tudo certo|deu tudo certo|não precisa se preocupar|pode entrar|pode vir|não precisa vir|pode deixar comigo|eu escrevo a resposta|eu falo pelo computador|eu entendo tudo|eu escuto muito bem|eu preciso de um tempo para escrever''')

# ---------- coisas e lugares ----------
COISAS = L('''a minha água|o meu remédio|o meu celular|os meus óculos|o meu computador|a minha carteira|o meu casaco|o carregador|as minhas chaves|o controle da televisão|o meu documento|o meu cartão|a minha bolsa|o meu tablet|o cobertor|o travesseiro|a toalha|a minha roupa|o meu livro|a receita do médico|o resultado do exame|a conta|o meu almoço|o jantar|o café|a cadeira|o banheiro|a saída|o elevador|a farmácia|a rampa|o estacionamento|a recepção|a sala de reunião|a tomada|o médico|a enfermeira|o meu cuidador|a minha cuidadora|a minha família|a minha esposa|o meu marido|a minha mãe|o meu pai|o meu filho|a minha filha|o meu chefe|a equipe|o motorista|o cachorro|o gato''')
EVENTOS = L('''a reunião|a consulta|o exame|a fisioterapia|o almoço|o jantar|a visita|o jogo|a festa|o aniversário|a viagem|a entrevista|a apresentação|a aula|a missa|o culto|o filme|o show|o casamento|o próximo compromisso|a próxima consulta|a próxima reunião|o feriado|o trabalho|a cirurgia|a entrega''')
ENC = L('''uma reunião|uma conversa|uma consulta|uma videochamada|um almoço|um jantar|um café|uma visita|uma entrevista|uma apresentação|um encontro|a fisioterapia|o exame|a entrega|um passeio|uma ligação''')
ASSUNTO = com_vazio(L('''sobre o projeto|sobre o contrato|sobre o orçamento|sobre o relatório|sobre a proposta|sobre o pagamento|sobre o prazo|com a equipe|com o cliente|com o gerente|com o fornecedor|com a diretoria|com o médico|com a família|por vídeo|por telefone|aqui em casa|no escritório'''))
ADJ_COISA = L('''muito bom|ótimo|bom|ruim|péssimo|difícil|fácil|importante|urgente|caro|barato|bonito|feio|interessante|chato|engraçado|estranho|perigoso|injusto|justo|certo|errado|possível|impossível|necessário|demorado|rápido demais|lento demais|alto demais|baixo demais|quente demais|frio demais|apertado demais|salgado demais|doce demais|melhor assim|suficiente''')
DEMO = L('''isso|isto|este lugar|esse barulho|o som|o filme|o jogo|esse trabalho|esse preço|esse horário|esse prazo|esse plano|o café|o almoço|o jantar|o remédio|o travesseiro|o tempo hoje|esse projeto|esse texto|o relatório|o tratamento|esse assunto''')
GOSTO = L('''isso|você|vocês|música|futebol|cinema|ler|escrever|viajar|cozinhar|praia|café|chocolate|animais|cachorro|gato|sol|chuva|silêncio|trabalhar|aprender|conversar|estar com a minha família|estar com os amigos|ver televisão|ouvir rádio|passear|dormir cedo|acordar cedo|receber visitas|programar|estudar|jogar|frio|calor|esse lugar|essa música|esse filme|essa comida|essa ideia|do jeito que ficou''')
GOSTO = [x for x in GOSTO if x != 'do jeito que ficou']
TEMAS = L('''o trabalho|a família|a viagem|o jogo|o filme|a reunião|a consulta|o tratamento|a escola|a faculdade|o fim de semana|o aniversário|a festa|a casa|o carro|a saúde|o projeto|o dia|a semana|a noite|o almoço|o passeio|as crianças|os seus pais|os seus filhos|o cachorro|a mudança|a fisioterapia''')
SEUS = L('''a sua família|a sua mãe|o seu pai|o seu filho|a sua filha|a sua esposa|o seu marido|o seu irmão|a sua irmã|o seu trabalho|o seu dia|a sua semana|a sua saúde|o seu fim de semana|o seu cachorro''')

# ---------- recortes: quem combina com o quê ----------
PLURAL = {'os meus filhos', 'os meus amigos'}
LUGARES = {'a farmácia', 'a clínica', 'o hospital', 'o plano de saúde', 'o banco', 'o financeiro', 'o suporte'}
GENTE = [p for p in PESSOAS if p not in LUGARES]; UMA = [p for p in GENTE if p not in PLURAL]
PERTO = UMA[:22] + ['o meu vizinho', 'a minha vizinha', 'o motorista', 'a minha avó', 'o meu avô', 'a minha tia', 'o meu tio', 'o meu neto', 'a minha neta']; PERTO = [p for p in PERTO if p not in ('o médico', 'a médica', 'a psicóloga', 'o psicólogo')]
TRABALHO = [p for p in ['o meu chefe', 'a minha chefe', 'a equipe', 'o pessoal do trabalho', 'o meu colega', 'a minha colega', 'o cliente', 'a cliente', 'o fornecedor', 'o meu sócio', 'a minha sócia', 'o gerente', 'a gerente', 'a secretária', 'o advogado', 'a advogada', 'o contador', 'a contadora', 'o financeiro', 'o técnico']]
COISA1 = [x for x in COISAS if not x.startswith(('os ', 'as '))]; COISA2 = [x for x in COISAS if x.startswith(('os ', 'as '))]
TEMA1 = [x for x in TEMAS if not x.startswith(('os ', 'as '))]; TEMA2 = [x for x in TEMAS if x.startswith(('os ', 'as '))]
EIN = [x for x in EI if '{o}' not in x and 'você' not in x]; EGV = [x for x in EG if '{o}' not in x and 'você' not in x]
ADJ = [x for x in SINTO if x.split()[0] not in ('com', 'sem', 'bem', 'melhor', 'pior', 'de')]
COMX = L('com muito calor|com muito frio|com muita fome|com muita sede|com muito sono|com muita dor|com muito medo|com muita saudade|com muita pressa|com muita preguiça|com muita falta de ar|com muita coceira|com muita tontura')
EMO = [x for x in ADJ if x.split('{')[0] in ('feliz', 'triste', 'animad', 'preocupad', 'ansios', 'nervos', 'tranquil', 'calm', 'irritad', 'chatead', 'assustad', 'confus', 'orgulhos', 'emocionad', 'grat', 'surpres')]
DUR2 = [d for d in DUR if d not in ('um instante', 'um minuto', 'um pouco')]
GOSTO_NOUN = [g for g in GOSTO]
# Uma frase é ruim quando repete o tempo, o "para mim" ou o "com"
_T = r'(?:agora|hoje|ontem|anteontem|amanhã|depois|mais tarde|mais cedo|daqui a \w+|cedo|à noite|à tarde|de manhã|no fim de semana|na semana passada|no mês|neste mês|esta semana|na semana|no sábado|no domingo|na \w+-feira|ainda hoje|no fim do dia|assim que der|quando puder|antes de|o quanto antes|um pouco|logo|nas férias|até \w+)'
RUIM = [r'para mim.* para mim', r' com .* com ', r'sozinh.* com ', r'comigo.* com ', r'(?<!\w)' + _T + r'(?!\w).*(?<!\w)' + _T + r'(?!\w)', r'por favor.*por favor', r'gentileza.*por favor', r'(?:minutos|minuto|hora|horas|instante) (?:agora|hoje|amanhã|depois|daqui)', r'embora com', r'[Dd]epois eu.*(?:agora|hoje cedo|depois)', r'[Pp]rimeiro eu.*depois', r'[Aa]gora eu.*(?:hoje|amanhã|depois|daqui|mais tarde|sem pressa|segunda|terça|quarta|quinta|sexta|sábado|domingo|mês|semana)', r'[Hh]oje eu.*(?:amanhã|segunda-|terça-|quarta-|quinta-|sexta-|sábado|domingo|mês|semana|ontem)', r'me .* para mim', r' eu .* para mim$']

# "Eu preciso de ..."
NECES = L('ajuda|água|um copo de água|descanso|um banho|ajuda para ir ao banheiro|ajuda para levantar|ajuda para deitar|ajuda para sentar|ajuda para virar de lado|ajuda para comer|ajuda para beber|ajuda para me vestir|um médico|um remédio|remédio para dor|ar|silêncio|um pouco de silêncio|um abraço|companhia|um tempo sozinh{o}|um cobertor|um travesseiro|um casaco|roupa limpa|uma toalha|um lenço de papel|uma massagem|óculos|um carregador|internet|um carro|um táxi|dinheiro|um papel e uma caneta|uma cadeira|mais tempo|mais informações|mais detalhes|uma resposta|uma cópia|uma opinião|um favor|férias|atenção|paciência|calma|carinho|privacidade|espaço|você|você aqui|vocês|alguém aqui comigo|alguém para conversar|alguém para me acompanhar|um atestado|uma receita nova|um relatório|um orçamento|uma reunião com a equipe|uma consulta')
