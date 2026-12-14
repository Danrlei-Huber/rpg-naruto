import { ROTULOS_ATRIBUTO, ROTULOS_TIPO_TECNICA, ATRIBUTOS } from '../../core/schema.js';
import { clasDaVila } from '../../data/clas.js';
import { escapar } from '../html.js';
import { icone, emblema } from '../icones.js';

export const id = 'referencia';
export const titulo = 'Referência';

const COMO_JOGAR = [
  'Teste: role 1d20. Se cair um número menor ou igual ao seu atributo, passou (quando a rolagem não envolve acertar um inimigo).',
  'Em combate o adversário também rola 1d20. Se ele tirar um número maior ou igual ao seu, os dois somam os bônus das fichas para definir se você acerta ou ele desvia. Dá para se defender com outro atributo (ex.: taijutsu contra ninjutsu).',
  'Genjutsu só é evitado em combate com o atributo de genjutsu: quem tirar o maior número no dado + o bônus aplica ou escapa do genjutsu.',
  'Vida é gasta quando você é atacado. Estamina é gasta em movimentos especiais de taijutsu. Chakra é gasto em jutsus e genjutsus.',
  'Quando acabam estamina e chakra, a luta segue com taijutsu simples: o dano é o ataque básico da ficha ou o dano das armas.',
  'Estamina em 0: Exausto, luta por 1d6 turnos e depois desmaia (com 1 de estamina ainda luta normalmente). Vida em 0: desmaiado; só morre se a equipe perder o combate ou se o mestre narrar a morte.',
];

const COMBATE = [
  'Iniciativa: todos rolam 1d20 no começo de todo combate; o maior vai primeiro. Empates rerolam.',
  'Ataque de oportunidade: quem corta a vez do outro dá a quem respeitou a vez o direito de jogar 2 vezes no mesmo turno.',
  'Forçar rolagem: você pode rerolar para tentar acertar, mas se falhar conta como falha crítica; falha crítica na rerolagem vira erro crítico duplo.',
  'Movimentação: estamina ÷ 4 quadrados (mínimo 1). Cada quadrado costuma ter 2 metros, dependendo da proporção do mapa.',
  'Críticos: quando você age sobre um inimigo (maior é melhor), 20 é crítico positivo e 1 é negativo. Quando não age sobre um inimigo (menor é melhor), 1 é crítico positivo e 20 é negativo. Treinos e sorte: maior é melhor.',
  'Clones e invocações: clones das sombras = ninjutsu ÷ 4; invocações = selamentos ÷ 4. Limite de 5 aliados apoiando 1 personagem (6 em campo). Jutsus como o multiclones viram "numeradores" de dano: para superá-los, use um jutsu com mais dano que o numerador.',
  'Inspiração: prêmio do mestre pela melhor interpretação. Transforma uma rolagem ruim ou erro crítico em acerto (num acerto crítico, duplica o crítico). Pode ser dada a outro jogador; some se não for usada em 3 sessões.',
  'Treinos usam d20 (maior é melhor). Treinar sem parar não dá pontos e deixa o personagem Exausto, salvo em sessões de treino anunciadas pelo mestre.',
  'Ao usar um jutsu, fale o nome dele na interpretação (português, japonês ou inglês).',
];

const ARMAS = [
  'Armas usam destreza. Podem ser apoiadas por ninjutsu, genjutsu ou taijutsu especial para causar mais dano, gastando chakra ou estamina, e exigem um movimento daquela categoria.',
  'O dano da arma soma ao ataque básico (ex.: ataque básico + dano da arma).',
  'O rank (D, C, B, A, S) define a vantagem de uma técnica sobre outra, mas nem sempre o rank maior tem mais dano: pode ser mais barato, dar efeitos etc. Isso é decidido com o mestre ao criar a técnica.',
];

const lista = (itens) => `<ul>${itens.map((t) => `<li>${escapar(t)}</li>`).join('')}</ul>`;
const fmtPopulacao = (n) => `${(n / 1000).toLocaleString('pt-BR')} mil pessoas`;

function tabela(cabecalhos, linhas) {
  return `<table><thead><tr>${cabecalhos.map((c) => `<th>${escapar(c)}</th>`).join('')}</tr></thead>
    <tbody>${linhas.map((l) => `<tr>${l.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function blocoClas(vila) {
  const linhas = clasDaVila(vila.id).map((c) => {
    const tecnicas = (c.tecnicas ?? []).map((t) =>
      `<div><span class="etiqueta">${ROTULOS_TIPO_TECNICA[t.tipo]}</span> <strong>${escapar(t.nome)}</strong> (${escapar(t.rank)}) — ${escapar(t.custo || 'sem custo')}${t.dano ? `, dano ${escapar(t.dano)}` : ''}</div>`).join('');
    return [`<strong>${escapar(c.nome)}</strong>`, escapar(c.descricao), tecnicas || '—'];
  });
  return `<details><summary>${emblema(vila, { classe: 'emblema--lista' })}${escapar(vila.nome)} (${escapar(vila.apelido)}) — ${escapar(vila.pais)}</summary>
    <p class="ajuda">${escapar(vila.descricao)}${vila.populacao ? ` População: ${fmtPopulacao(vila.populacao)}.` : ''}</p>${tabela(['Clã', 'Habilidades', 'Técnicas iniciais'], linhas)}</details>`;
}

export function render(_ficha, dados) {
  const estados = tabela(['Estado', 'Efeito', 'Condição'], dados.ESTADOS.map((e) =>
    [`${icone(e.id)} <strong>${escapar(e.nome)}</strong>`, escapar(e.efeito), escapar(e.condicao)]));
  const materiais = dados.RANKS_MATERIAL.map((rank) => {
    const itens = dados.MATERIAIS.filter((m) => m.rank === rank);
    const linhas = itens.map((m) => [`<strong>${escapar(m.nome)}</strong>`, `+${m.bonus}`,
      m.propriedades.length ? `<ol>${m.propriedades.map((p) => `<li>${escapar(p)}</li>`).join('')}</ol>` : '—']);
    return `<h3>Rank ${rank}</h3>${tabela(['Material', 'Bônus', 'Propriedades'], linhas)}`;
  }).join('');
  const armas = tabela(['Arma (de ferro)', 'Dano', 'Dano máximo', 'Observação'], dados.ARMAS_BASICAS.map((a) =>
    [`<strong>${escapar(a.nome)}</strong>`, a.dano, a.danoMaximo, escapar(a.nota || '—')]));
  const classes = tabela(['Classe', ...ATRIBUTOS.map((a) => ROTULOS_ATRIBUTO[a]), 'Vida', 'Chakra', 'Estamina', 'Atq.'],
    dados.CLASSES.map((c) => [escapar(c.nome), ...ATRIBUTOS.map((a) => c.atributos[a]), c.recursos.vida, c.recursos.chakra, c.recursos.estamina, c.ataqueBasico]));
  return `
  <div class="secao referencia">
    <section class="cartao"><h2>Como jogar</h2>${lista(COMO_JOGAR)}</section>
    <section class="cartao"><h2>Regras de combate</h2>${lista(COMBATE)}</section>
    <section class="cartao"><h2>Armas e ranks</h2>${lista(ARMAS)}${armas}</section>
    <section class="cartao"><h2>Estados</h2>${estados}</section>
    <section class="cartao"><h2>Classes iniciais (nível 1)</h2>${classes}</section>
    <section class="cartao"><h2>Materiais</h2><p class="ajuda">Usados para criar armas e itens ninja. A partir do rank B, cada material tem propriedades especiais.</p>${materiais}</section>
    <section class="cartao"><h2>Vilas e clãs</h2><div class="lista">${dados.VILAS.map(blocoClas).join('')}</div></section>
  </div>`;
}

export function montar() {}
