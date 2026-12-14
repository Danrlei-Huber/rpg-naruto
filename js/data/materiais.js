// Transcrito de "Estados e rebalanceamento de materiais.xlsx" (materiais e armas básicas).
const m = (rank, nome, bonus, propriedades = []) => ({ rank, nome, bonus, propriedades });

export const MATERIAIS = [
  m('D', 'Madeira', 2), m('D', 'Cobre', 3), m('D', 'Bronze', 4), m('D', 'Metal', 5), m('D', 'Ferro', 6),
  m('C', 'Aço', 8), m('C', 'Ouro', 10), m('C', 'Ônix', 11), m('C', 'Chumbo', 12), m('C', 'Alumínio', 14),
  m('B', 'Esmeralda', 16, ['Gera o estado de regeneração por 3 turnos no usuário.']),
  m('B', 'Diamante', 16, ['Gera o estado de resistência por 1 turno no usuário.']),
  m('B', 'Água-marinha', 16, ['Gera o estado de recuperação de chakra por 3 turnos no usuário.']),
  m('B', 'Safira', 16, ['Aumenta em 5 o dano de ataques de suiton do usuário.']),
  m('B', 'Rubi', 16, ['Aumenta em 5 o dano de ataques de katon do usuário.']),
  m('B', 'Ametista', 16, ['Aumenta em 5 o dano de ataques de futon do usuário.']),
  m('B', 'Quartzo', 16, ['Aumenta em 5 o dano de ataques de doton do usuário.']),
  m('B', 'Citrino', 16, ['Aumenta em 5 o dano de ataques de raiton do usuário.']),
  m('B', 'Turquesa', 16, ['Aumenta o chakra do usuário em 10 (não conta para ajudar na liberação de elementos novos).']),
  m('B', 'Topázio', 16, ['Aumenta a vida do usuário em +10.']),
  m('B', 'Opala', 16, ['Aumenta a estamina do usuário em +10.']),
  m('B', 'Granada', 16, ['Ataques em área ganham mais 1 metro quadrado no mapa.']),
  m('A', 'Madeira encantada', 20, [
    'Além de tirar 20 de dano em vida, remove 5 de chakra do adversário.',
    'Diminui os danos recebidos em 25%.']),
  m('A', 'Hakum', 20, [
    'Os ataques com a arma equipada com Hakum reduzem 5 pontos de estamina do adversário adicionalmente.',
    'Usuário recebe resistência contra todo tipo de ataque focado em movimentação.']),
  m('A', 'Saizoku', 20, [
    'Quando o usuário é alvo de um genjutsu, recebe vantagem na rolagem para resistir aos seus efeitos.',
    'O usuário ganha +5 em genjutsu na ficha.']),
  m('A', 'Pedras de Gelel', 20, [
    'Regeneração de 15 de HP por turno.',
    'Revive quem tocar na pedra em até 5 turnos após sua morte, com a vida cheia, mas destrói a pedra.']),
  m('A', 'Gelo Eterno', 20, [
    'Imune a suiton, katon, raiton e congelamento.',
    'Ao acertar um oponente com algo feito de Gelo Eterno, ele deve rolar 1d20 para resistir a um stun por congelamento.']),
  m('A', 'Hoshihoseki', 20, [
    'Vantagem nos rolls contra taijutsu e ninjutsu, e +5 em taijutsu e destreza na ficha.',
    'Ganha mais 2 tiles de movimentação pelo mapa.']),
  m('S', 'Evébros', 30, [
    'Conduz energia com facilidade: +100% de dano com ninjutsus conduzidos por esse material.',
    'Praticamente indestrutível: reduz 50% do dano recebido.',
    'Absorve energia natural com facilidade.']),
  m('S', 'Utacto', 30, [
    'Quando o usuário bloqueia um ataque, libera uma onda de impacto que dificulta a ofensiva adversária; o usuário ganha resistência sempre que recebe ataques de taijutsu.',
    'Sempre que ataca ou é atacado, cria explosões que impulsionam o adversário 5 tiles para longe, além de causar 30 de dano.',
    'O usuário consegue se impulsionar com explosões para ganhar 3 tiles de movimentação no mapa.']),
  m('S', 'Diamante Negro', 30, [
    'Dobra o poder do elemento natural principal do usuário.',
    'Concede vantagem em ninjutsus do seu elemento natural principal.',
    'Reduz em 50% os danos recebidos de adversários que atacaram com o seu elemento natural principal.']),
  m('S', 'Édamos', 30, [
    'Conduz genjutsus pelo material: o alvo é afetado sem precisar olhar ou ter um sentido afetado, e precisa perceber o genjutsu com sorte, roleplay e experiência. O usuário fica imune a genjutsus.',
    'Absorve o chakra das invocações do usuário em combate e as potencializa, dando os estados Preservado e Recuperação de Chakra.',
    'Absorve chakra de bijuus e fortalece a bijuu quando conectado a ela.']),
  m('S', 'Seinarukesshō', 30, [
    'O usuário recebe +30 de estamina.',
    'Recupera 15 de estamina por turno.',
    'Com o medidor de ódio cheio em combate, pode rolar 1d6 para decepar algum membro do oponente num golpe em extrema velocidade.']),
];

export const RANKS_MATERIAL = ['D', 'C', 'B', 'A', 'S'];

// Dano das armas básicas feitas de ferro.
export const ARMAS_BASICAS = [
  { nome: 'Shurikens', dano: 3, danoMaximo: 3,
    nota: 'Ocupam menos espaço e podem ser jogadas em maior quantidade que as kunais.' },
  { nome: 'Kunais', dano: 6, danoMaximo: 6, nota: '' },
  { nome: 'Agulhas', dano: 4, danoMaximo: 4,
    nota: 'Podem acertar pontos de chakra e travá-los ao tirar de 1 a 3 no d20.' },
];
