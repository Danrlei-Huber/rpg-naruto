import { escapar } from '../html.js';
import { icone } from '../icones.js';

export const id = 'progresso';
export const titulo = 'Progresso';
export const subsecoes = [
  { id: 'missoes', titulo: 'Missões' },
  { id: 'elementos', titulo: 'Elementos' },
  { id: 'invocacoes', titulo: 'Invocações' },
  { id: 'bijuu', titulo: 'Bijuu' },
  { id: 'habilidades', titulo: 'Habilidades extras' },
];

export function render(ficha, dados) {
  const ranks = [...dados.RANKS].reverse(); // S, A, B, C, D como na ficha original
  const missoes = ranks.map((r) => `
    <div class="campo"><label for="missao-${r}">Rank ${r}</label>
      <input id="missao-${r}" type="number" min="0" data-bind="missoes.${r}"></div>`).join('');
  const elementos = dados.ELEMENTOS.map((e) => `
    <label class="elemento elemento--${e.id}"><input type="checkbox" data-bind="elementos.${e.id}"> ${icone(e.id)}${escapar(e.nome)} (${escapar(e.japones)})</label>`).join('');
  return `
  <div class="secao">
    <section class="cartao" data-subsecao="missoes"><h2>Missões completadas</h2><div class="missoes">${missoes}</div></section>
    <section class="cartao" data-subsecao="elementos"><h2>Elementos despertados</h2><div class="elementos">${elementos}</div></section>
    <div class="grade">
      <section class="cartao" data-subsecao="invocacoes"><h2>Invocações</h2><textarea aria-label="Invocações" data-bind="invocacoes"></textarea></section>
      <section class="cartao" data-subsecao="bijuu"><h2>Bijuu</h2><textarea aria-label="Bijuu" data-bind="bijuu"></textarea></section>
      <section class="cartao" data-subsecao="habilidades"><h2>Habilidades extras</h2><textarea aria-label="Habilidades extras" data-bind="habilidadesExtras"></textarea></section>
    </div>
  </div>`;
}

export function montar() {
  // Só campos ligados por data-bind.
}
