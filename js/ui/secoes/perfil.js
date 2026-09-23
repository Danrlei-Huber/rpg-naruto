import { ROTULOS_ATRIBUTO, ROTULOS_RECURSO, ROTULOS_TIPO_TECNICA } from '../../core/schema.js';
import { aplicarBonusDoCla, adicionarTecnicasDoCla } from '../../core/rules.js';
import { obterCla, clasDaVila } from '../../data/clas.js';
import { escapar, opcoes } from '../html.js';

export const id = 'perfil';
export const titulo = 'Perfil';

export function descreverBonus(bonus) {
  if (!bonus) return '';
  const partes = [];
  for (const [a, v] of Object.entries(bonus.atributos ?? {})) partes.push(`${ROTULOS_ATRIBUTO[a]} +${v}`);
  for (const [r, v] of Object.entries(bonus.recursos ?? {})) partes.push(`${ROTULOS_RECURSO[r]} +${v}`);
  return partes.join(', ');
}

function campo(rotulo, caminho, tipo = 'text') {
  const idCampo = `perfil-${caminho.split('.').at(-1)}`;
  return `<div class="campo"><label for="${idCampo}">${rotulo}</label><input id="${idCampo}" type="${tipo}" data-bind="${caminho}"></div>`;
}

function selectClas(dados, selecionado) {
  const grupos = dados.VILAS.map((v) =>
    `<optgroup label="${escapar(v.apelido)}">${opcoes(clasDaVila(v.id), selecionado)}</optgroup>`).join('');
  return `<select id="perfil-cla" data-bind="perfil.cla">
    <option value="">— sem clã —</option>${grupos}
    <optgroup label="Outro">${opcoes([dados.CLA_LIVRE], selecionado)}</optgroup>
  </select>`;
}

function painelCla(cla) {
  if (!cla) return '<p class="ajuda">Escolha um clã para ver suas habilidades.</p>';
  const bonus = descreverBonus(cla.bonus);
  const tecnicas = (cla.tecnicas ?? []).map((t) =>
    `<li><span class="etiqueta">${ROTULOS_TIPO_TECNICA[t.tipo]}</span> <strong>${escapar(t.nome)}</strong>
      — custo ${escapar(t.custo || '—')}${t.dano ? `, dano ${escapar(t.dano)}` : ''}, rank ${escapar(t.rank)}<br>
      <small>${escapar(t.aoUsar)}</small></li>`).join('');
  return `
    <h3>${escapar(cla.nome)}</h3>
    <p>${escapar(cla.descricao)}</p>
    ${bonus ? `<p><strong>Bônus passivos:</strong> ${escapar(bonus)}
      <button type="button" data-acao="aplicar-bonus-cla">Aplicar bônus do clã</button></p>` : ''}
    ${tecnicas ? `<p><strong>Técnicas iniciais:</strong></p><ul>${tecnicas}</ul>
      <button type="button" data-acao="adicionar-tecnicas-cla">Adicionar técnicas do clã à ficha</button>` : ''}`;
}

export function render(ficha, dados) {
  const p = ficha.perfil;
  return `
  <div class="secao">
    <section class="cartao"><h2>Perfil do personagem</h2>
      <div class="grade">
        ${campo('Kekkei Genkai', 'perfil.kekkeiGenkai')}
        ${campo('Altura', 'perfil.altura')}
        ${campo('Idade', 'perfil.idade')}
        ${campo('Data de nascimento', 'perfil.dataNascimento')}
        ${campo('Cargo', 'perfil.cargo')}
        ${campo('Moradia', 'perfil.moradia')}
        ${campo('Salário', 'perfil.salario')}
        <div class="campo"><label for="perfil-vilaOrigem">Vila de origem</label>
          <select id="perfil-vilaOrigem" data-bind="perfil.vilaOrigem">${opcoes(dados.VILAS, p.vilaOrigem, { vazio: '— escolha —' })}</select></div>
        <div class="campo"><label for="perfil-vilaAtual">Vila atual</label>
          <select id="perfil-vilaAtual" data-bind="perfil.vilaAtual">${opcoes(dados.VILAS, p.vilaAtual, { vazio: '— escolha —' })}</select></div>
        <div class="campo"><label for="perfil-cla">Clã</label>${selectClas(dados, p.cla)}</div>
        <div class="campo campo--largo"><label for="perfil-historia">História</label>
          <textarea id="perfil-historia" data-bind="perfil.historia"></textarea></div>
      </div>
    </section>
    <section class="cartao"><h2>Clã</h2>${painelCla(obterCla(p.cla))}</section>
  </div>`;
}

export function montar(root, ctx) {
  root.addEventListener('change', (e) => {
    if (e.target.matches('[data-bind="perfil.cla"]')) ctx.rerender();
  });
  root.addEventListener('click', async (e) => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    const ficha = ctx.obterFicha();
    const cla = obterCla(ficha.perfil.cla);
    if (!cla) return;
    if (botao.dataset.acao === 'aplicar-bonus-cla') {
      const ok = await ctx.confirmar(
        `Somar "${descreverBonus(cla.bonus)}" aos atributos e recursos atuais? Aplique só uma vez.`,
        { titulo: `Bônus do clã ${cla.nome}`, rotuloOk: 'Aplicar' },
      );
      if (ok) ctx.substituirFicha(aplicarBonusDoCla(ficha, cla.id));
    }
    if (botao.dataset.acao === 'adicionar-tecnicas-cla') {
      ctx.substituirFicha(adicionarTecnicasDoCla(ficha, cla.id));
      await ctx.avisar('Técnicas adicionadas', `${cla.tecnicas.length} técnica(s) do clã ${cla.nome} foram adicionadas à aba Técnicas.`);
    }
  });
}
