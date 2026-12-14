import { icone } from './icones.js';

export const CHAVE_ABA = 'naruto-rpg:aba';

export function montarAbas(nav, secoes, { aoTrocar, storage = globalThis.localStorage }) {
  let atual = null;

  nav.innerHTML = secoes.map((s) =>
    `<button type="button" class="aba" role="tab" data-aba="${s.id}" aria-selected="false">${icone(s.id)}<span>${s.titulo}</span></button>`,
  ).join('');

  function ativar(id) {
    if (!secoes.some((s) => s.id === id)) id = secoes[0].id;
    atual = id;
    for (const b of nav.querySelectorAll('.aba')) b.setAttribute('aria-selected', String(b.dataset.aba === id));
    try { storage?.setItem(CHAVE_ABA, id); } catch { /* sem armazenamento: ignora */ }
    aoTrocar(id);
  }

  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.aba');
    if (b) ativar(b.dataset.aba);
  });

  let salva = null;
  try { salva = storage?.getItem(CHAVE_ABA); } catch { /* ignora */ }
  ativar(salva || secoes[0].id);

  return { ativar, ativa: () => atual };
}
