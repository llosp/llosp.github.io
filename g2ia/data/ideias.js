/*
  Banco de ideias de "O cemitério das ideias".

  Campos de cada card:
    id     identificador único
    texto  1 ou 2 frases
    base   id da ideia-base (A a E) ou null nas raras
    rara   true nas ideias raras (projetos reais de pessoas da área)
    pai    id do card que originou este (usado pelo Ramificar) ou null

  As raras têm também area, autor, obra, ano e fonte.
  Esses campos só aparecem na revelação e na tela de fontes, nunca durante o jogo.

  As variações de uma base mudam palavras, formato, tom e canal,
  mas mantêm a mesma ideia central. Isso é o que a revelação mostra.
*/

var BASES = {
  A: { nome: "Gente que deu certo", cor: "#a4532a", tinta: "#fff7ef" },
  B: { nome: "Seu eu do futuro", cor: "#3f6597", tinta: "#f2f6ff" },
  C: { nome: "Profissões que ainda não existem", cor: "#5f7330", tinta: "#f6f9ec" },
  D: { nome: "A IA faz o chato, você cria", cor: "#d4a72c", tinta: "#231a00" },
  E: { nome: "Trabalho com propósito", cor: "#7d3f5c", tinta: "#fff2f7" }
};

var IDEIAS = [
  /* A. Gente que deu certo: depoimentos de quem já trabalha provam que vale a pena */
  { id: "a01", base: "A", rara: false, pai: null, texto: "Série de vídeos curtos com ex-alunos contando como foi o primeiro emprego e o que mudou desde então." },
  { id: "a02", base: "A", rara: false, pai: null, texto: "Podcast semanal: uma designer formada há cinco anos conversa com alguém que está no segundo período." },
  { id: "a03", base: "A", rara: false, pai: null, texto: "Ocupar os corredores da faculdade com retratos grandes de profissionais e uma frase de cada um sobre o dia em que soube que tinha escolhido certo." },
  { id: "a04", base: "A", rara: false, pai: null, texto: "Um perfil que posta, todo dia, a rotina real de alguém trabalhando numa área diferente." },
  { id: "a05", base: "A", rara: false, pai: "a01", texto: "E se o vídeo fosse gravado no próprio local de trabalho, com a câmera na mão de quem trabalha?" },
  { id: "a06", base: "A", rara: false, pai: "a01", texto: "Trechos de 15 segundos para o TikTok, cada um terminando numa pergunta para quem está assistindo." },
  { id: "a07", base: "A", rara: false, pai: "a02", texto: "Mentoria relâmpago: uma tarde em que veteranos ocupam mesas no pilotis e qualquer calouro pode puxar uma cadeira." },
  { id: "a08", base: "A", rara: false, pai: "a02", texto: "Uma newsletter em que cada edição é a carta de alguém que já trabalha, respondendo à dúvida de um estudante." },
  { id: "a09", base: "A", rara: false, pai: "a03", texto: "Lambe-lambes pela cidade com o rosto de quem saiu da PUC e hoje faz o que gosta. Sem logo, só o nome e a profissão." },
  { id: "a10", base: "A", rara: false, pai: "a03", texto: "Exposição em que cada peça é o primeiro projeto pago de um designer, com a história contada ao lado." },
  { id: "a11", base: "A", rara: false, pai: "a04", texto: "Um dia com: estudantes passam uma manhã acompanhando um profissional e publicam o diário." },
  { id: "a12", base: "A", rara: false, pai: "a04", texto: "Mapa do Rio mostrando onde trabalham os formados do curso, com um relato curto em cada ponto." },

  /* B. Seu eu do futuro: falar com o estudante a partir de uma versão futura dele, que deu certo */
  { id: "b01", base: "B", rara: false, pai: null, texto: "Uma carta escrita pelo seu eu de 2035, contando o que você faz hoje e agradecendo pelas escolhas de agora." },
  { id: "b02", base: "B", rara: false, pai: null, texto: "Filtro de câmera que mostra você daqui a dez anos, no seu lugar de trabalho." },
  { id: "b03", base: "B", rara: false, pai: null, texto: "Cápsula do tempo: cada estudante escreve onde quer estar e recebe o papel de volta na formatura." },
  { id: "b04", base: "B", rara: false, pai: null, texto: "Instalação com um espelho que, quando você se aproxima, mostra uma frase dita por você mesmo, no futuro." },
  { id: "b05", base: "B", rara: false, pai: "b01", texto: "A carta chega pelo correio, com selo e carimbo de 2035." },
  { id: "b06", base: "B", rara: false, pai: "b01", texto: "Áudio de WhatsApp: “oi, sou eu, daqui a dez anos. Relaxa.”" },
  { id: "b07", base: "B", rara: false, pai: "b02", texto: "Um gerador: você conta do que gosta e recebe o cartão de visita do seu eu de 2035." },
  { id: "b08", base: "B", rara: false, pai: "b02", texto: "Outdoor na saída do metrô: “Daqui a dez anos você vai passar aqui indo para o trabalho que escolheu hoje.”" },
  { id: "b09", base: "B", rara: false, pai: "b03", texto: "Um app que, uma vez por mês, manda uma notificação do seu eu futuro comentando o que você fez." },
  { id: "b10", base: "B", rara: false, pai: "b03", texto: "Oficina em que cada estudante desenha o próprio crachá de 2035 e pendura num varal." },
  { id: "b11", base: "B", rara: false, pai: "b04", texto: "Cabine de fotos que imprime você com roupa de trabalho e a legenda “já deu certo”." },
  { id: "b12", base: "B", rara: false, pai: "b04", texto: "Zine em quadrinhos: um estudante perdido encontra a si mesmo, mais velho, na fila do bandejão." },

  /* C. Profissões que ainda não existem: o futuro vai trazer trabalhos novos e empolgantes */
  { id: "c01", base: "C", rara: false, pai: null, texto: "Catálogo de 50 profissões que ainda não existem, com descrição de cargo e salário imaginado." },
  { id: "c02", base: "C", rara: false, pai: null, texto: "Feira de estágios do futuro: estandes de empresas inventadas, para cargos que ainda vão surgir." },
  { id: "c03", base: "C", rara: false, pai: null, texto: "Série de cartazes: “Em 2035, alguém vai trabalhar como ______. Pode ser você.”" },
  { id: "c04", base: "C", rara: false, pai: null, texto: "Jogo de cartas em que você combina habilidades e descobre a profissão nova que nasce delas." },
  { id: "c05", base: "C", rara: false, pai: "c01", texto: "Classificados de um jornal de 2040, impressos e distribuídos no campus." },
  { id: "c06", base: "C", rara: false, pai: "c01", texto: "Vagas no LinkedIn para cargos do futuro, que levam para a página da campanha." },
  { id: "c07", base: "C", rara: false, pai: "c02", texto: "Teste vocacional que, em vez de uma profissão de hoje, recomenda uma que ainda vai ser inventada." },
  { id: "c08", base: "C", rara: false, pai: "c02", texto: "Palestra com convidados que se apresentam com títulos de 2040 e contam como chegaram lá." },
  { id: "c09", base: "C", rara: false, pai: "c03", texto: "Uma playlist em que cada faixa leva o nome de uma profissão nova, com a descrição na capa." },
  { id: "c10", base: "C", rara: false, pai: "c03", texto: "Adesivo nos computadores do laboratório: esta máquina está treinando alguém para um emprego que ainda não tem nome." },
  { id: "c11", base: "C", rara: false, pai: "c04", texto: "Um verbete de dicionário para cada profissão futura, colado na porta das salas." },
  { id: "c12", base: "C", rara: false, pai: "c04", texto: "Hackathon de um dia para inventar uma profissão e o primeiro dia de trabalho dela." },

  /* D. A IA faz o chato, você cria: a tecnologia libera você para o que é humano */
  { id: "d01", base: "D", rara: false, pai: null, texto: "Vídeo em tela dividida: de um lado a máquina organiza planilhas, do outro uma pessoa desenha. Cada um no seu." },
  { id: "d02", base: "D", rara: false, pai: null, texto: "Slogan: “Deixa a repetição com ela. A ideia é sua.”" },
  { id: "d03", base: "D", rara: false, pai: null, texto: "Workshop em que estudantes delegam a parte chata de um projeto e mostram o que fizeram com o tempo que sobrou." },
  { id: "d04", base: "D", rara: false, pai: null, texto: "Uma conta simples: quantas horas de trabalho repetitivo você economiza por ano, e o que daria para criar com elas." },
  { id: "d05", base: "D", rara: false, pai: "d01", texto: "Stop-motion com um robô carregando caixas enquanto uma estudante pinta um mural." },
  { id: "d06", base: "D", rara: false, pai: "d01", texto: "Antes e depois: a mesma semana de um designer, com e sem ferramentas automáticas." },
  { id: "d07", base: "D", rara: false, pai: "d02", texto: "Camisetas com a frase “eu cuido do porquê”." },
  { id: "d08", base: "D", rara: false, pai: "d02", texto: "Série de memes em que a IA reclama de fazer tudo o que ninguém quer fazer." },
  { id: "d09", base: "D", rara: false, pai: "d03", texto: "Desafio de 48 horas: entregar um projeto usando IA só nas tarefas mecânicas e contar o que mudou." },
  { id: "d10", base: "D", rara: false, pai: "d03", texto: "Cartaz assinado em dupla por uma estudante e um assistente de IA, com a parte de cada um marcada." },
  { id: "d11", base: "D", rara: false, pai: "d04", texto: "Um relógio na entrada do prédio contando as horas devolvidas aos estudantes." },
  { id: "d12", base: "D", rara: false, pai: "d04", texto: "Calculadora: você lista suas tarefas e ela separa as que podem ser automatizadas das que só você faz." },

  /* E. Trabalho com propósito: o trabalho vale a pena quando tem sentido */
  { id: "e01", base: "E", rara: false, pai: null, texto: "Descubra o seu porquê: uma campanha que pergunta o que te move antes de perguntar o que você quer ser." },
  { id: "e02", base: "E", rara: false, pai: null, texto: "Um muro onde cada estudante cola um post-it com o problema do mundo que quer resolver trabalhando." },
  { id: "e03", base: "E", rara: false, pai: null, texto: "Documentário curto sobre designers que trabalham em projetos sociais e ambientais." },
  { id: "e04", base: "E", rara: false, pai: null, texto: "Manifesto em cartaz tipográfico: “Trabalho bom é trabalho que importa.”" },
  { id: "e05", base: "E", rara: false, pai: "e01", texto: "Um quiz que liga o que você gosta de fazer aos problemas que precisam disso." },
  { id: "e06", base: "E", rara: false, pai: "e01", texto: "Rodas de conversa no fim do dia, com uma pergunta só: o que você faria de graça?" },
  { id: "e07", base: "E", rara: false, pai: "e02", texto: "Os post-its viram um mapa de causas, e cada causa ganha o contato de alguém que já trabalha nela." },
  { id: "e08", base: "E", rara: false, pai: "e02", texto: "Projeção na fachada da universidade com as frases que mais se repetem no muro." },
  { id: "e09", base: "E", rara: false, pai: "e03", texto: "Cartões-postais com problemas reais do bairro, cada um terminando em: isso aqui é trabalho de alguém. Pode ser o seu." },
  { id: "e10", base: "E", rara: false, pai: "e03", texto: "Visitas guiadas a ONGs e coletivos que contratam designers." },
  { id: "e11", base: "E", rara: false, pai: "e04", texto: "Bordados com frases sobre trabalho e sentido, vendidos para financiar bolsas." },
  { id: "e12", base: "E", rara: false, pai: "e04", texto: "Uma conta que reposta, todo dia, um projeto de design que mudou a vida de alguém." },

  /* RARAS: projetos reais de pessoas de jogos, design gráfico e UX, traduzidos e creditados. */
  { id: "r1", base: null, rara: true, pai: null,
    texto: "Um jogo em que você é uma IA programada para fazer clipes de papel. Só isso. O jogador vai otimizando até perceber o que a meta significa.",
    area: "Jogos", autor: "Frank Lantz", obra: "Universal Paperclips", ano: "2017",
    fonte: "https://en.wikipedia.org/wiki/Universal_Paperclips" },
  { id: "r2", base: null, rara: true, pai: null,
    texto: "Um jogo curto em que você acorda, se veste e vai para o escritório, todo dia igual, até descobrir como sair da rotina.",
    area: "Jogos", autor: "Paolo Pedercini (Molleindustria)", obra: "Every Day the Same Dream", ano: "2009",
    fonte: "https://en.wikipedia.org/wiki/Every_Day_the_Same_Dream" },
  { id: "r3", base: null, rara: true, pai: null,
    texto: "Um manifesto assinado por designers recusando gastar o talento vendendo qualquer coisa, e pedindo que ele vá para o que realmente importa.",
    area: "Design gráfico", autor: "Ken Garland e 21 colegas", obra: "First Things First", ano: "1964",
    fonte: "https://eyemagazine.com/feature/article/there-is-such-a-thing-as-society" },
  { id: "r4", base: null, rara: true, pai: null,
    texto: "Fechar o estúdio por um ano inteiro a cada sete anos de trabalho, sem clientes, só para experimentar o que nunca cabe na rotina.",
    area: "Design gráfico", autor: "Stefan Sagmeister", obra: "The power of time off", ano: "desde 2000",
    fonte: "https://www.ted.com/talks/stefan_sagmeister_the_power_of_time_off" },
  { id: "r5", base: null, rara: true, pai: null,
    texto: "Mapear os pintores ribeirinhos que desenham à mão as letras dos barcos da Amazônia, para que esse jeito de escrever não desapareça.",
    area: "Design gráfico", autor: "Fernanda Martins", obra: "Letras que Flutuam", ano: "desde 2004",
    fonte: "https://diariodopara.com.br/cotidiano/letras-de-barcos-da-amazonia-viram-patrimonio-cultural-do-para-e-preservam-tradicao-centenaria/" },
  { id: "r6", base: null, rara: true, pai: null,
    texto: "Dar nome e expor publicamente as interfaces feitas de propósito para enganar quem usa, até elas virarem assunto de lei.",
    area: "UX", autor: "Harry Brignull", obra: "Dark Patterns (hoje Deceptive Patterns)", ano: "2010",
    fonte: "https://www.deceptive.design/about-us/dr-harry-brignull" }
];
