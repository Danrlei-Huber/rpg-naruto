// Textos de regras transcritos/resumidos de SISTEMA_NARUTO_YEARS_OF_THE_ASHES_ABNT.docx (1ª edição aprimorada).

export const REGRAS_ROLAGEM = [
  'Teste: role 1d20. Se cair um número menor ou igual ao seu atributo, passou (quando a rolagem não envolve acertar um inimigo).',
  'Em combate o adversário também rola 1d20. Se ele tirar um número maior ou igual ao seu, os dois somam os bônus das fichas para definir se você acerta ou ele desvia. Dá para se defender com outro atributo (ex.: taijutsu contra ninjutsu).',
  'Genjutsu só é evitado em combate com o atributo de genjutsu: quem tirar o maior número no dado + o bônus aplica ou escapa do genjutsu.',
  'Críticos: quando você age sobre um inimigo (maior é melhor), 20 é crítico positivo e 1 é negativo. Quando não age sobre um inimigo (menor é melhor), 1 é crítico positivo e 20 é negativo. Treinos e sorte: maior é melhor.',
  'Forçar rolagem: você pode rerolar para tentar acertar, mas se falhar conta como falha crítica; falha crítica na rerolagem vira erro crítico duplo.',
  'Inspiração: prêmio do mestre pela melhor interpretação. Transforma uma rolagem ruim ou erro crítico em acerto (num acerto crítico, duplica o crítico). Pode ser dada a outro jogador; some se não for usada em 3 sessões.',
];

export const REGRAS_COMBATE = [
  'Iniciativa: todos rolam 1d20 no começo de todo combate; o maior vai primeiro. Empates rerolam.',
  'Ataque de oportunidade: quem corta a vez do outro dá a quem respeitou a vez o direito de jogar 2 vezes no mesmo turno.',
  'Movimentação: estamina ÷ 4 quadrados (mínimo 1). Cada quadrado costuma ter 2 metros, dependendo da proporção do mapa.',
  'Clones e invocações: clones das sombras = ninjutsu ÷ 4; invocações = selamentos ÷ 4. Limite de 5 aliados apoiando 1 personagem (6 em campo). Jutsus como o multiclones viram "numeradores" de dano: para superá-los, use um jutsu com mais dano que o numerador.',
  'Ao usar um jutsu, fale o nome dele na interpretação (português, japonês ou inglês).',
];

export const REGRAS_RECURSOS = [
  'Vida é gasta quando você é atacado. Estamina é gasta em movimentos especiais de taijutsu. Chakra é gasto em jutsus e genjutsus.',
  'Quando acabam estamina e chakra, a luta segue com taijutsu simples: o dano é o ataque básico da ficha ou o dano das armas.',
  'Estamina em 0: Exausto, luta por 1d6 turnos e depois desmaia (com 1 de estamina ainda luta normalmente).',
  'Vida em 0: desmaiado. Só morre se a equipe perder o combate ou se o mestre narrar a morte; se a equipe vencer, tentam estabilizar o ninja.',
  'Treinos usam d20 (maior é melhor). Treinar sem parar não dá pontos e deixa o personagem Exausto, salvo em sessões de treino anunciadas pelo mestre. Os pontos vêm das missões, das experiências e da decisão do mestre.',
];

export const REGRAS_ARMAS = [
  'Armas usam destreza. Podem ser apoiadas por ninjutsu, genjutsu ou taijutsu especial para causar mais dano, gastando chakra ou estamina, e exigem um movimento daquela categoria.',
  'O dano da arma soma ao ataque básico (ex.: ataque básico + dano da arma).',
  'O rank (D, C, B, A, S) define a vantagem de uma técnica sobre outra, mas nem sempre o rank maior tem mais dano: pode ser mais barato, dar efeitos etc. Isso é decidido com o mestre ao criar a técnica.',
  'Toda técnica nova precisa da autorização do mestre.',
];

// Modelos de criação com os exemplos do livro.
export const MODELOS_CRIACAO = [
  { tipo: 'ninjutsu', titulo: 'Ninjutsu', campos: [
    ['Nome do movimento', 'Jutsu Bomba do Dragão de Água'], ['Custo', '10 de chakra'], ['Dano', '20'],
    ['Nível', '1'], ['Rank', 'B'], ['Exigências', 'Suiton'],
    ['Ao usar', 'Após os selos de mão, um dragão de água enorme aparece e é lançado contra o alvo, causando dano imenso e espalhando água pelo cenário.']] },
  { tipo: 'taijutsu', titulo: 'Taijutsu', campos: [
    ['Nome do movimento', 'Tigre Diurno'], ['Custo', '10 de estamina e 10 de vida'], ['Dano', '40'],
    ['Nível', '1'], ['Rank', 'A'], ['Exigências', 'Abrir o sétimo portão'],
    ['Ao usar', 'Com a força e a pressão do vento, o usuário cria uma fera que vai em direção ao alvo, causando dano massivo, ao custo de 10 de vida no próprio corpo.']] },
  { tipo: 'genjutsu', titulo: 'Genjutsu', campos: [
    ['Nome do movimento', 'Genjutsu Básico'], ['Custo', '1 de chakra'], ['Dano', '0'],
    ['Nível', '1'], ['Rank', 'C'], ['Exigências', 'Conhecer genjutsus'],
    ['Ao usar', 'Prende o alvo numa distração mental; ele não entende a ilusão e perde 1 de estamina por turno.']] },
  { tipo: 'arma', titulo: 'Arma', campos: [
    ['Nome da arma', 'Garra'], ['Custo para produção', '5 barras de ferro'], ['Dano', '6'],
    ['Nível', '1'], ['Rank', 'C'], ['Exigências para uso', 'Ser chunin'],
    ['Ao usar', 'Ao acertar, causa 6 de dano somado ao ataque comum do usuário.']] },
];

// Regras da mesa, resumidas.
export const REGRAS_MESA = [
  'RPG old school: todos carregam a mesa. O jogador anda com as próprias pernas; o mestre não precisa explicar nuances nem dar dicas, no máximo ajuda a montar a ficha.',
  'O mestre não é bobo da corte: as sessões devem ser interessantes para todos, incluindo ele. Nem toda informação vem mastigada e nem toda luta é épica.',
  'Este livro é um guia, não uma bíblia. Recomenda-se 60–70% de interpretação e 30–40% de mecânica: interpretar bem não dispensa os dados (exceto pela Inspiração), e dominar a mecânica não garante vitória.',
  'O clã não muda os dados nem o destino do personagem. Um gennin que enfrenta um jounin confiando na combinação de classe e clã vai perder. Todos os clãs podem chegar ao nível de Madara e Hashirama treinando na campanha.',
  'O powerscaling não é o do anime: o poder vem da vontade de evoluir, não da genética. Mendigar pontos ao mestre não acelera a evolução.',
  'Tenha bom senso: não faça com os outros o que não quer que façam com você.',
];
