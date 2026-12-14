export const id = 'inventario';
export const titulo = 'Inventário';
export const subsecoes = [
  { id: 'costas', titulo: 'Costas' },
  { id: 'cintura', titulo: 'Cintura' },
  { id: 'pernas', titulo: 'Pernas' },
];

const MOCHILAS = [
  { chave: 'costas', rotulo: 'Mochila das costas', espacos: 8 },
  { chave: 'cintura', rotulo: 'Mochila da cintura', espacos: 4 },
  { chave: 'pernas', rotulo: 'Mochila das pernas', espacos: 2 },
];

function mochila({ chave, rotulo, espacos }) {
  const slots = Array.from({ length: espacos }, (_, i) => `
    <div class="mochila__slot">
      <span>${i + 1}.</span>
      <input aria-label="${rotulo}, espaço ${i + 1}" data-bind="inventario.${chave}.${i}" placeholder="vazio">
    </div>`).join('');
  return `<section class="cartao" data-subsecao="${chave}"><h2>${rotulo} (${espacos})</h2><div class="mochila">${slots}</div></section>`;
}

export function render() {
  return `
  <div class="secao">
    <section class="cartao">
      <div class="campo" style="max-width:260px">
        <label for="ryous">Dinheiro (Ryous)</label>
        <input id="ryous" type="number" min="0" data-bind="inventario.ryous">
      </div>
    </section>
    <div class="grade">${MOCHILAS.map(mochila).join('')}</div>
  </div>`;
}

export function montar() {
  // Só campos ligados por data-bind; nenhum evento próprio.
}
