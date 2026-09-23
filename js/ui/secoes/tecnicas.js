import { novaTecnica, TIPOS_TECNICA, ROTULOS_TIPO_TECNICA } from '../../core/schema.js';
import { escapar, opcoes } from '../html.js';

export const id = 'tecnicas';
export const titulo = 'Técnicas';

const TIPOS = TIPOS_TECNICA.map((t) => ({ id: t, nome: ROTULOS_TIPO_TECNICA[t] }));

function cartao(t, i, dados) {
  const b = (c) => `data-bind="tecnicas.${i}.${c}"`;
  const ranks = dados.RANKS.map((r) => ({ id: r, nome: r }));
  return `
  <article class="item" data-tecnica="${escapar(t.id)}">
    <div class="item__topo">
      <select aria-label="Tipo" ${b('tipo')}>${opcoes(TIPOS, t.tipo)}</select>
      <input aria-label="Nome do movimento" placeholder="Nome do movimento" ${b('nome')} value="${escapar(t.nome)}">
      <button type="button" class="icone perigo" aria-label="Excluir técnica" data-acao="rm-tecnica" data-id="${escapar(t.id)}">✕</button>
    </div>
    <div class="grade">
      <div class="campo"><label>Custo</label><input placeholder="ex.: 10 de Chakra" ${b('custo')} value="${escapar(t.custo)}"></div>
      <div class="campo"><label>Dano</label><input placeholder="ex.: 20" ${b('dano')} value="${escapar(t.dano)}"></div>
      <div class="campo"><label>Nível</label><input type="number" min="1" ${b('nivel')}></div>
      <div class="campo"><label>Rank</label><select aria-label="Rank" ${b('rank')}>${opcoes(ranks, t.rank)}</select></div>
      <div class="campo campo--largo"><label>Exigências</label><input ${b('exigencias')} value="${escapar(t.exigencias)}"></div>
      <div class="campo campo--largo"><label>Ao usar</label><textarea ${b('aoUsar')}>${escapar(t.aoUsar)}</textarea></div>
    </div>
  </article>`;
}

export function render(ficha, dados) {
  const lista = ficha.tecnicas.length
    ? `<div class="lista">${ficha.tecnicas.map((t, i) => cartao(t, i, dados)).join('')}</div>`
    : '<p class="vazio">Nenhuma técnica ainda. Crie um ninjutsu, taijutsu, genjutsu ou arma seguindo o modelo do sistema.</p>';
  return `
  <div class="secao">
    <section class="cartao">
      <div class="cartao__cabecalho">
        <h2>Técnicas e armas</h2>
        <button type="button" class="primario" data-acao="add-tecnica">+ Nova técnica</button>
      </div>
      <p class="ajuda">Cada técnica precisa de autorização do mestre. Ninjutsu/genjutsu gastam chakra; taijutsu gasta estamina.</p>
      ${lista}
    </section>
  </div>`;
}

export function montar(root, ctx) {
  root.addEventListener('click', async (e) => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    const ficha = ctx.obterFicha();
    if (botao.dataset.acao === 'add-tecnica') {
      ficha.tecnicas.push(novaTecnica());
      ctx.salvar();
      ctx.rerender();
      const ultimo = ctx.obterFicha().tecnicas.length - 1;
      root.ownerDocument.querySelector(`[data-bind="tecnicas.${ultimo}.nome"]`)?.focus();
      return;
    }
    if (botao.dataset.acao === 'rm-tecnica') {
      const t = ficha.tecnicas.find((x) => x.id === botao.dataset.id);
      const ok = await ctx.confirmar(`Excluir "${t?.nome || 'técnica sem nome'}"?`, { titulo: 'Excluir técnica', rotuloOk: 'Excluir', perigo: true });
      if (!ok) return;
      ficha.tecnicas = ficha.tecnicas.filter((x) => x.id !== botao.dataset.id);
      ctx.salvar();
      ctx.rerender();
    }
  });
}
