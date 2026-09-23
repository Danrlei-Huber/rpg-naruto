// Transcrito de sistema-rpg.txt, seção "ESTADOS".
// penalidade: "+3 na rolagem" soma 3 ao dado (piora, pois o alvo é rolar baixo).
// dado: Preservado = vantagem (2d20, menor); Exposto = desvantagem (2d20, maior).
export const ESTADOS = [
  { id: 'saudavel', nome: 'Saudável',
    descricao: 'Seu ninja está bem, a saúde está boa e não tem nada afetando o mental dele.' },
  { id: 'quebrado', nome: 'Quebrado',
    descricao: 'O seu ninja está com o mental afetado e não consegue tomar as decisões. (+3 na rolagem em genjutsu)',
    penalidade: { atributos: ['genjutsu'], valor: 3 } },
  { id: 'fragilizado', nome: 'Fragilizado',
    descricao: 'O seu ninja está ferido e não consegue usar um de seus membros em combate. (+3 na rolagem de ninjutsu e taijutsu)',
    penalidade: { atributos: ['ninjutsu', 'taijutsu'], valor: 3 } },
  { id: 'sangrando', nome: 'Sangrando',
    descricao: 'O seu ninja está sangrando e isso atrapalha ele de agir em combate. (Perde 1 de vida por turno dependendo do tamanho do sangramento)' },
  { id: 'exausto', nome: 'Exausto',
    descricao: 'O seu ninja precisa descansar, ele vai desmaiar no número de turnos de 1d6 no dado.' },
  { id: 'cegueira', nome: 'Cegueira',
    descricao: 'O seu ninja não está enxergando o cenário. (+3 na rolagem de percepção, taijutsu e ninjutsu)',
    penalidade: { atributos: ['percepcao', 'taijutsu', 'ninjutsu'], valor: 3 } },
  { id: 'exposto', nome: 'Exposto',
    descricao: 'O seu ninja está em uma posição péssima em combate. (Desvantagem no dado: role 2 vezes e pegue o pior resultado)',
    dado: 'desvantagem' },
  { id: 'estrategia-falha', nome: 'Estratégia Falha',
    descricao: 'O seu ninja foi completamente lido em combate e o adversário sabe como ele se movimenta. (Todos os ataques do oponente causam danos dobrados no seu ninja)' },
  { id: 'resistencia', nome: 'Resistência',
    descricao: 'O seu ninja consegue aguentar 1 hit no turno sem perder vida.' },
  { id: 'estrategia-forte', nome: 'Estratégia Forte',
    descricao: 'Ao ler o ninja adversário, você consegue fazer uma estratégia para combatê-lo. (Todos os seus ataques no alvo dão o dobro de dano)' },
  { id: 'fortalecido', nome: 'Fortalecido',
    descricao: 'O seu ninja ficou mais forte. (+3 na habilidade onde ele foi fortalecido — aplique manualmente no atributo)' },
  { id: 'regeneracao', nome: 'Regeneração',
    descricao: 'O seu ninja consegue se regenerar em combate. (+1 de vida ou mais dependendo da forma que ele está se recuperando)' },
  { id: 'recuperacao-chakra', nome: 'Recuperação de Chakra',
    descricao: 'O seu ninja começa a regenerar chakra em combate. (+1 de chakra por turno; ninjas mais experientes podem receber mais)' },
  { id: 'preservado', nome: 'Preservado',
    descricao: 'Seu ninja está lutando com segurança. (Vantagem no dado: role duas vezes e pegue o melhor resultado)',
    dado: 'vantagem' },
];

export function obterEstado(id) {
  return ESTADOS.find((e) => e.id === id);
}
