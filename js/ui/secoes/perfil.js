import { ROTULOS_ATRIBUTO, ROTULOS_RECURSO, ROTULOS_TIPO_TECNICA } from '../../core/schema.js';
import { aplicarBonusDoCla, adicionarTecnicasDoCla } from '../../core/rules.js';
import { obterCla, clasDaVila } from '../../data/clas.js';
import { escapar, opcoes } from '../html.js';
import { emblema, retrato, vilaDoPersonagem } from '../icones.js';
import { obterVila } from '../../data/vilas.js';
import { processarRetrato } from '../retrato.js';

export const id = 'perfil';
export const titulo = 'Perfil';
export const subsecoes = [
  { id: 'retrato', titulo: 'Retrato' },
  { id: 'perfil', titulo: 'Dados pessoais' },
  { id: 'cla', titulo: 'Clã' },
];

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
  const vila = vilaDoPersonagem(ficha);
  return `
  <div class="secao">
    <section class="cartao retrato-cartao" data-subsecao="retrato"><h2>Retrato</h2>
      <div class="retrato-cartao__corpo">
        ${retrato(p.retrato, vila, { classe: 'retrato--perfil' })}
        <div class="retrato-cartao__acoes">
          <p class="ajuda">A imagem é cortada em quadrado e reduzida para 256×256. Ela vai junto ao exportar a ficha.</p>
          <label class="botao-arquivo"><input type="file" accept="image/*" data-acao="enviar-retrato" class="visualmente-oculto">Escolher imagem</label>
          ${p.retrato ? '<button type="button" class="perigo" data-acao="remover-retrato">Remover retrato</button>' : ''}
        </div>
      </div>
    </section>
    <section class="cartao" data-subsecao="perfil"><h2>Perfil do personagem</h2>
      <div class="grade">
        ${campo('Kekkei Genkai', 'perfil.kekkeiGenkai')}
        ${campo('Altura', 'perfil.altura')}
        ${campo('Idade', 'perfil.idade')}
        ${campo('Data de nascimento', 'perfil.dataNascimento')}
        ${campo('Cargo', 'perfil.cargo')}
        ${campo('Moradia', 'perfil.moradia')}
        ${campo('Salário', 'perfil.salario')}
        <div class="campo"><label for="perfil-vilaOrigem">Vila de origem</label>
          <div class="campo--com-emblema"><select id="perfil-vilaOrigem" data-bind="perfil.vilaOrigem">${opcoes(dados.VILAS, p.vilaOrigem, { vazio: '— escolha —' })}</select>${emblema(obterVila(p.vilaOrigem), { classe: 'emblema--campo' })}</div></div>
        <div class="campo"><label for="perfil-vilaAtual">Vila atual</label>
          <div class="campo--com-emblema"><select id="perfil-vilaAtual" data-bind="perfil.vilaAtual">${opcoes(dados.VILAS, p.vilaAtual, { vazio: '— escolha —' })}</select>${emblema(obterVila(p.vilaAtual), { classe: 'emblema--campo' })}</div></div>
        <div class="campo"><label for="perfil-cla">Clã</label>${selectClas(dados, p.cla)}</div>
        <div class="campo campo--largo"><label for="perfil-historia">História</label>
          <textarea id="perfil-historia" data-bind="perfil.historia"></textarea></div>
      </div>
    </section>
    <section class="cartao" data-subsecao="cla"><h2>Clã</h2>${painelCla(obterCla(p.cla))}</section>
  </div>`;
}

export function montar(root, ctx) {
  root.addEventListener('change', (e) => {
    if (e.target.matches('[data-bind="perfil.cla"], [data-bind="perfil.vilaOrigem"], [data-bind="perfil.vilaAtual"]')) ctx.rerender();
    if (e.target.matches('[data-acao="enviar-retrato"]')) enviarRetrato(e.target, ctx);
  });
  root.addEventListener('click', async (e) => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    const ficha = ctx.obterFicha();
    if (botao.dataset.acao === 'remover-retrato') {
      const ok = await ctx.confirmar('Remover o retrato desta ficha?', { titulo: 'Remover retrato', rotuloOk: 'Remover', perigo: true });
      if (ok) ctx.substituirFicha({ ...ficha, perfil: { ...ficha.perfil, retrato: '' } });
      return;
    }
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

async function enviarRetrato(input, ctx) {
  const arquivo = input.files?.[0];
  if (!arquivo) return;
  try {
    const url = await processarRetrato(arquivo);
    const ficha = ctx.obterFicha();
    ctx.substituirFicha({ ...ficha, perfil: { ...ficha.perfil, retrato: url } });
  } catch (erro) {
    await ctx.avisar('Não foi possível usar a imagem', erro.message);
  }
}
