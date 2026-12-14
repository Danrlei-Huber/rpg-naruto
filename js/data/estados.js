// Transcrito de SISTEMA_NARUTO_YEARS_OF_THE_ASHES_ABNT.docx (1ª edição aprimorada), seção "ESTADOS".
// penalidade: "+3 na rolagem" soma 3 ao dado nos testes (piora, pois o alvo é rolar baixo).
//   Em combate contra um alvo o efeito vira -3 na rolagem contra o inimigo (descrito no texto).
// resumo: uma linha para o cartão da ficha; efeito/condicao trazem a regra completa.
// dado: Confiante = vantagem (2d20, fica com o melhor); Cegueira = desvantagem (2d20, fica com o pior).
// Preservado (-50% de dano) e Exposto (+50% de dano) mexem no dano, não no dado.
export const ESTADOS = [
  { id: 'saudavel', nome: 'Saudável', resumo: 'Sem estados negativos', automatico: true,
    efeito: 'Nenhum efeito negativo. Marcado automaticamente quando o ninja não tem estado negativo; marcá-lo limpa os estados negativos.',
    condicao: 'Seu ninja está bem, a saúde está boa e não tem nada afetando o mental dele.' },
  { id: 'quebrado', negativo: true, nome: 'Quebrado', resumo: '+3 em testes de pensar · −3 em combate',
    efeito: '+3 em todas as rolagens que envolvam pensar, quando não for combate e for algo apenas introspectivo. Em combate, lutando com o mental quebrado, o debuff é de -3 nas rolagens contra o inimigo.',
    condicao: 'O mental de seu ninja está afetado.',
    penalidade: { atributos: ['genjutsu'], valor: 3 } },
  { id: 'fragilizado', negativo: true, nome: 'Fragilizado', resumo: '+3 em ninjutsu e taijutsu · −3 contra alvo',
    efeito: '+3 na rolagem de ninjutsu e taijutsu quando não for para acertar um alvo. Contra um alvo, o debuff é de -3 na rolagem desses atributos.',
    condicao: 'O seu ninja sofreu um ataque poderoso.',
    penalidade: { atributos: ['ninjutsu', 'taijutsu'], valor: 3 } },
  { id: 'sangrando', negativo: true, nome: 'Sangrando', resumo: '−3 de vida e −2 de estamina por turno',
    efeito: 'Perde 3 de vida e 2 de estamina por turno, dependendo do tamanho do sangramento. Médio: não pode usar taijutsu de rank A e S. Grande: não pode usar ninjutsu de rank A e S. O mestre define o sangramento quando o ataque vem de arma cortante ou perfurante (espadas, kunais).',
    condicao: 'Seu ninja sofreu um ataque cortante ou perfurante.' },
  { id: 'exausto', negativo: true, nome: 'Exausto', resumo: 'Desmaia em até 1d6 turnos', efeito: 'Desmaia em até 1d6 turnos.',
    condicao: 'A estamina de seu ninja acabou (chegou a zero).' },
  { id: 'cegueira', negativo: true, nome: 'Cegueira', resumo: 'Desvantagem: 2d20, fica com o pior',
    efeito: 'Desvantagem nos rolls: role o dado 2 vezes e fique com o pior resultado. O mestre define quando uma ação no RP obstruiu ou removeu a visão do personagem.',
    condicao: 'Algo atrapalha seu ninja de ver.',
    dado: 'desvantagem' },
  { id: 'exposto', negativo: true, nome: 'Exposto', resumo: '+50% de dano recebido', efeito: 'Leva +50% de dano do oponente.',
    condicao: 'Seu ninja está mal posicionado no grid do mapa.' },
  { id: 'estrategia-falha', negativo: true, nome: 'Estratégia Falha', resumo: 'Algo ruim acontece mesmo vencendo',
    efeito: 'Mesmo que você vença na rolagem, algo negativo acontece com seu ninja no turno (definido pelo mestre).',
    condicao: 'Depois de 5 turnos de combate, o oponente pode rolar 1d20 para notar seu padrão: precisa tirar 10 ou mais se você não se defender, ou mais que você se defender. Só é removido se você fizer o mesmo com ele e vencer ou empatar. Pode ser tentado de novo a cada 5 turnos.' },
  { id: 'resistencia', nome: 'Resistência', resumo: 'Aguenta 1 hit por turno sem perder vida', efeito: 'O seu ninja consegue aguentar 1 hit no turno sem perder vida.',
    condicao: 'Usar um manto de Bijuu, ter uma transformação que faça isso, usar um jutsu que dê esse poder ou ser de algum clã específico.' },
  { id: 'estrategia-forte', nome: 'Estratégia Forte', resumo: 'Algo ruim acontece ao oponente',
    efeito: 'Mesmo que você perca a rolagem, algo negativo acontece com seu oponente no turno (definido pelo mestre).',
    condicao: 'Depois de 5 turnos de combate, você pode rolar 1d20 para notar o padrão adversário: precisa tirar 10 ou mais se ele não se defender, ou mais que ele se defender. Só é removido se o oponente fizer o mesmo com você e vencer ou empatar. Pode ser tentado de novo a cada 5 turnos.' },
  { id: 'fortalecido', nome: 'Fortalecido', resumo: '+3 temporário no atributo',
    efeito: '+3 temporário no atributo onde foi fortalecido (aplique manualmente no atributo).',
    condicao: 'Seu ninja recebeu algum recurso, jutsu, energia ou incentivo que o fortaleceu.' },
  { id: 'regeneracao', nome: 'Regeneração', resumo: '+3 de vida por turno',
    efeito: 'Ganha 3 de vida por turno; dependendo da recuperação, pode ganhar mais.',
    condicao: 'Está com uma pedra de Gelel, usou ninjutsu médico ou um jutsu que dá esse estado, está com manto de bijuu ou pertence a um clã específico.' },
  { id: 'recuperacao-chakra', nome: 'Recuperação de Chakra', resumo: '+3 de chakra por turno',
    efeito: 'Ganha 3 de chakra por turno; ninjas mais experientes podem receber mais.',
    condicao: 'Aprendeu a meditação de recuperação de chakra para não ter que dormir para regenerar o chakra.' },
  { id: 'preservado', nome: 'Preservado', resumo: '−50% de dano recebido', efeito: 'Seu ninja recebe -50% de dano.',
    condicao: 'Seu ninja está lutando com segurança.' },
  { id: 'confiante', nome: 'Confiante', resumo: 'Vantagem: 2d20, fica com o melhor',
    efeito: 'Vantagem nos rolls: role o dado 2 vezes e fique com o melhor resultado.',
    condicao: 'Seu ninja está com Estratégia Forte, Fortalecido e Preservado ao mesmo tempo.',
    dado: 'vantagem' },
];

// Estados que, juntos, dão Confiante automaticamente.
export const REQUISITOS_CONFIANTE = ['estrategia-forte', 'fortalecido', 'preservado'];

for (const e of ESTADOS) e.descricao = `${e.efeito} (${e.condicao})`;

export const ESTADOS_NEGATIVOS = ESTADOS.filter((e) => e.negativo).map((e) => e.id);

/** Saudável é derivado: vale quando nenhum estado negativo está ativo. */
export function estaSaudavel(estadosIds) {
  return !estadosIds.some((id) => ESTADOS_NEGATIVOS.includes(id));
}

/** Liga/desliga um estado. Saudável não é guardado: marcá-lo remove os estados negativos. */
export function alternarEstado(estadosIds, id, ativo) {
  const atuais = estadosIds.filter((x) => x !== 'saudavel');
  if (id === 'saudavel') return ativo ? atuais.filter((x) => !ESTADOS_NEGATIVOS.includes(x)) : atuais;
  return ativo ? [...new Set([...atuais, id])] : atuais.filter((x) => x !== id);
}

export function obterEstado(id) {
  return ESTADOS.find((e) => e.id === id);
}
