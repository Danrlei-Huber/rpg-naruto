import { ROTULOS_ATRIBUTO, ROTULOS_TIPO_TECNICA, ATRIBUTOS } from '../../core/schema.js';
import { clasDaVila } from '../../data/clas.js';
import { escapar } from '../html.js';

export const id = 'referencia';
export const titulo = 'Referência';

const COMO_JOGAR = [
  'Teste: role 1d20. Se cair um número menor ou igual ao seu atributo, passou. Em combate o adversário também rola; se tirar menos que você, ele desvia.',
  'Vida é gasta quando você é atacado. Estamina é gasta em movimentos especiais de taijutsu. Chakra é gasto em jutsus e genjutsus.',
  'Quando acabam estamina e chakra, a luta segue com taijutsu simples: o dano é o seu ataque básico.',
  'Cada habilidade tem dano próprio e cada classe tem seu limitador para balanceamento.',
  'Armas podem ser apoiadas por ninjutsu (1d20 taijutsu + 1d20 ninjutsu), genjutsu (1d20 genjutsu + 1d20 percepção) ou taijutsu especial (1d20 taijutsu + 1d20 destreza). Usar a perícia duas vezes aumenta o dano, mas com azar o ataque erra automaticamente.',
];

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
  return `<details><summary>${escapar(vila.nome)} (${escapar(vila.apelido)}) — ${escapar(vila.pais)}</summary>
    <p class="ajuda">${escapar(vila.descricao)}</p>${tabela(['Clã', 'Habilidades', 'Técnicas iniciais'], linhas)}</details>`;
}

export function render(_ficha, dados) {
  const estados = tabela(['Estado', 'Efeito'], dados.ESTADOS.map((e) => [`<strong>${escapar(e.nome)}</strong>`, escapar(e.descricao)]));
  const materiais = tabela(['Rank', 'Materiais', 'Dano'], dados.MATERIAIS.map((m) =>
    [`Rank ${m.rank}`, escapar(m.itens.join(', ')), `${escapar(m.dano)}${m.observacao ? ` — ${escapar(m.observacao)}` : ''}`]));
  const classes = tabela(['Classe', ...ATRIBUTOS.map((a) => ROTULOS_ATRIBUTO[a]), 'Vida', 'Chakra', 'Estamina', 'Atq.'],
    dados.CLASSES.map((c) => [escapar(c.nome), ...ATRIBUTOS.map((a) => c.atributos[a]), c.recursos.vida, c.recursos.chakra, c.recursos.estamina, c.ataqueBasico]));
  return `
  <div class="secao referencia">
    <section class="cartao"><h2>Como jogar</h2><ul>${COMO_JOGAR.map((t) => `<li>${escapar(t)}</li>`).join('')}</ul></section>
    <section class="cartao"><h2>Estados</h2>${estados}</section>
    <section class="cartao"><h2>Classes iniciais (nível 1)</h2>${classes}</section>
    <section class="cartao"><h2>Materiais</h2>${materiais}</section>
    <section class="cartao"><h2>Vilas e clãs</h2><div class="lista">${dados.VILAS.map(blocoClas).join('')}</div></section>
  </div>`;
}

export function montar() {}
