import { ATRIBUTOS, RECURSOS, ROTULOS_ATRIBUTO, ROTULOS_RECURSO } from '../../core/schema.js';
import { aplicarClasse, limitar, normalizarRecursos } from '../../core/rules.js';
import { rolarTeste } from '../../core/dice.js';
import { escapar, opcoes } from '../html.js';
import { efeitoRolagem, tipoDeEfeito, ROTULOS_RESULTADO } from '../efeitos.js';
import { estaSaudavel, alternarEstado } from '../../data/estados.js';
import { icone, emblema, retrato, vilaDoPersonagem } from '../icones.js';

export const id = 'ficha';
export const titulo = 'Ficha';
export const subsecoes = [
  { id: 'atributos', titulo: 'Atributos' },
  { id: 'recursos', titulo: 'Recursos' },
  { id: 'estado', titulo: 'Estado' },
];

function porcentagem(rec) {
  if (!rec.max) return 0;
  return Math.round(limitar(rec.atual / rec.max, 0, 1) * 100);
}

export function render(ficha, dados) {
  const atributos = ATRIBUTOS.map((a) => `
    <div class="atributo">
      <label class="atributo__nome" for="atr-${a}">${icone(a)}${ROTULOS_ATRIBUTO[a]}</label>
      <input id="atr-${a}" type="number" data-bind="atributos.${a}" min="0" max="20">
      <span class="atributo__max">/20</span>
      <button type="button" class="icone" title="Rolar d20 de ${ROTULOS_ATRIBUTO[a]}" aria-label="Rolar ${ROTULOS_ATRIBUTO[a]}"
        data-acao="rolar" data-atributo="${a}">${icone('dado')}</button>
    </div>`).join('');

  const recursos = RECURSOS.map((r) => `
    <div class="recurso">
      <div class="recurso__topo"><span class="recurso__nome recurso__nome--${r}">${icone(r)}${ROTULOS_RECURSO[r]}</span></div>
      <div class="barra barra--${r}"><div class="barra__preenchido" data-barra="${r}" style="width:${porcentagem(ficha.recursos[r])}%"></div></div>
      <div class="recurso__controles">
        <button type="button" class="icone" aria-label="Diminuir ${ROTULOS_RECURSO[r]}" data-acao="rec-menos" data-recurso="${r}">−</button>
        <input type="number" min="0" aria-label="${ROTULOS_RECURSO[r]} atual" data-bind="recursos.${r}.atual">
        <button type="button" class="icone" aria-label="Aumentar ${ROTULOS_RECURSO[r]}" data-acao="rec-mais" data-recurso="${r}">+</button>
        <span class="recurso__sep">/</span>
        <input type="number" min="0" aria-label="${ROTULOS_RECURSO[r]} máximo" data-bind="recursos.${r}.max">
      </div>
    </div>`).join('');

  const saudavel = estaSaudavel(ficha.estados);
  const cartao = (e) => `
    <label class="estado ${e.negativo ? 'estado--negativo' : 'estado--positivo'}" title="${escapar(e.descricao)}">
      <input type="checkbox" class="estado__caixa" data-estado="${e.id}"${ficha.estados.includes(e.id) ? ' checked' : ''}>
      <span class="estado__selo">${icone(e.id)}</span>
      <span class="estado__texto"><strong>${escapar(e.nome)}</strong><small>${escapar(e.resumo)}</small></span>
      <span class="estado__marca" aria-hidden="true">${icone('saudavel')}</span>
    </label>`;
  const grupo = (titulo, lista) => `
    <div class="estados__grupo"><h3 class="estados__titulo">${titulo}</h3>
      <div class="estados">${lista.map(cartao).join('')}</div></div>`;
  const s = dados.ESTADOS.find((e) => e.automatico);
  const faixaSaudavel = `
    <label class="saude${saudavel ? ' saude--ok' : ''}" title="${escapar(s.descricao)}">
      <input type="checkbox" class="estado__caixa" data-estado="${s.id}"${saudavel ? ' checked disabled' : ''}>
      <span class="estado__selo">${icone(s.id)}</span>
      <span class="estado__texto"><strong>${escapar(s.nome)}</strong>
        <small class="saude__ok">Nenhum estado negativo ativo.</small>
        <small class="saude__nao">Há estados negativos. Clique aqui para limpá-los.</small></span>
    </label>`;
  const estados = `${faixaSaudavel}
    ${grupo('Negativos', dados.ESTADOS.filter((e) => e.negativo))}
    ${grupo('Positivos', dados.ESTADOS.filter((e) => !e.negativo && !e.automatico))}
    <p class="ajuda">Passe o mouse sobre um estado para ver a regra completa, ou use "Ver regras".</p>`;

  const vila = vilaDoPersonagem(ficha);
  return `
  <div class="secao">
    <section class="cartao identidade">
      <div class="identidade__visual">
        ${retrato(ficha.perfil.retrato, vila, { classe: 'retrato--ficha' })}
        ${emblema(vila, { classe: 'emblema--ficha' })}
      </div>
      <div class="grade">
        <div class="campo campo--largo"><label for="nome">Nome</label><input id="nome" data-bind="nome" placeholder="Nome do ninja" value="${escapar(ficha.nome)}"></div>
        <div class="campo"><label for="nivel">Nível</label><input id="nivel" type="number" min="1" data-bind="nivel"></div>
        <div class="campo"><label for="classe">Classe</label>
          <select id="classe" data-bind="classe">${opcoes(dados.CLASSES, ficha.classe, { vazio: '— sem classe —' })}</select></div>
        <div class="campo"><label>&nbsp;</label><button type="button" data-acao="aplicar-classe">Aplicar base da classe</button></div>
        <div class="campo"><label for="ataque">Ataque básico</label><input id="ataque" type="number" min="0" data-bind="ataqueBasico"></div>
      </div>
      <p class="ajuda">Teste: role 1d20 no botão do dado; sucesso se o resultado for menor ou igual ao atributo.</p>
    </section>
    <div class="grade--2 grade">
      <section class="cartao" data-subsecao="atributos"><h2>Atributos</h2>${atributos}</section>
      <section class="cartao" data-subsecao="recursos"><h2>Recursos</h2>${recursos}</section>
    </div>
    <section class="cartao painel-estados" data-subsecao="estado"><div class="cartao__cabecalho"><h2>Estado</h2><a class="link-regras" href="#referencia/estados">Ver regras →</a></div>${estados}</section>
  </div>`;
}

export function montar(root, ctx) {
  root.addEventListener('click', async (e) => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    const ficha = ctx.obterFicha();

    if (botao.dataset.acao === 'rolar') {
      const a = botao.dataset.atributo;
      const r = rolarTeste({ atributo: a, valorAtributo: ficha.atributos[a], estados: ficha.estados });
      const linhas = [
        r.dados.length > 1 ? `Dados: ${r.dados.join(' e ')} (${r.dado}) → ${r.dadoEscolhido}` : `Dado: ${r.dadoEscolhido}`,
        r.modificador ? `Penalidade de estado: +${r.modificador} (${r.estadosAplicados.join(', ')})` : null,
        `Alvo: ≤ ${r.valorAtributo}`,
        r.critico === 'positivo' ? '1 natural: acerto crítico.' : null,
        r.critico === 'negativo' ? '20 natural: falha crítica.' : null,
      ].filter(Boolean);
      const tipo = tipoDeEfeito(r);
      await ctx.abrirDialogo({
        titulo: `Teste de ${ROTULOS_ATRIBUTO[a]}`,
        corpoHTML: `<div class="rolagem rolagem--${tipo}">
          <div class="rolagem__palco">${efeitoRolagem(r)}
            <div class="rolagem__resultado ${r.sucesso ? 'sucesso' : 'falha'}">${r.resultado}</div></div>
          <p><strong>${ROTULOS_RESULTADO[tipo]}</strong></p>
          <p class="rolagem__detalhe">${linhas.map(escapar).join('<br>')}</p>
        </div>`,
      });
      return;
    }

    if (botao.dataset.acao === 'rec-menos' || botao.dataset.acao === 'rec-mais') {
      const r = botao.dataset.recurso;
      const delta = botao.dataset.acao === 'rec-mais' ? 1 : -1;
      ficha.recursos[r].atual = limitar(ficha.recursos[r].atual + delta, 0, ficha.recursos[r].max);
      ctx.salvar();
      atualizarRecurso(root, ficha, r);
      return;
    }

    if (botao.dataset.acao === 'aplicar-classe') {
      if (!ficha.classe) { await ctx.avisar('Classe', 'Escolha uma classe antes de aplicar a base.'); return; }
      const ok = await ctx.confirmar(
        'Isso substitui os atributos, recursos e ataque básico pelos valores iniciais da classe. Continuar?',
        { titulo: 'Aplicar base da classe', rotuloOk: 'Aplicar' },
      );
      if (ok) ctx.substituirFicha(aplicarClasse(ficha, ficha.classe));
    }
  });

  root.addEventListener('change', (e) => {
    const cb = e.target.closest('[data-estado]');
    if (!cb) return;
    const ficha = ctx.obterFicha();
    ficha.estados = alternarEstado(ficha.estados, cb.dataset.estado, cb.checked);
    sincronizarEstados(root, ficha);
    ctx.salvar();
  });

  // Enquanto digita: o "atual" é limitado na hora; o "máximo" só move a barra, para não rebaixar o atual
  // no meio da digitação (ex.: digitar "12" passa por "1").
  root.addEventListener('input', (e) => {
    const el = e.target.closest('[data-bind^="recursos."]');
    if (!el) return;
    const [, r, campo] = el.dataset.bind.split('.');
    const ficha = ctx.obterFicha();
    if (campo === 'atual') {
      ficha.recursos[r] = normalizarRecursos(ficha).recursos[r];
      atualizarRecurso(root, ficha, r, el);
    } else {
      const barra = root.querySelector(`[data-barra="${r}"]`);
      if (barra) barra.style.width = `${porcentagem(ficha.recursos[r])}%`;
    }
    ctx.salvar();
  });

  // Ao sair do campo: normaliza (atual ≤ máximo, sem negativos) e sincroniza todos os campos do recurso.
  root.addEventListener('change', (e) => {
    const el = e.target.closest('[data-bind^="recursos."]');
    if (!el) return;
    const r = el.dataset.bind.split('.')[1];
    const ficha = ctx.obterFicha();
    ficha.recursos[r] = normalizarRecursos(ficha).recursos[r];
    atualizarRecurso(root, ficha, r);
    ctx.salvar();
  });
}

// Reflete ficha.estados nas caixas (Saudável é derivado dos estados negativos).
function sincronizarEstados(root, ficha) {
  const saudavel = estaSaudavel(ficha.estados);
  for (const cb of root.querySelectorAll('[data-estado]')) {
    const automatico = cb.dataset.estado === 'saudavel';
    cb.checked = automatico ? saudavel : ficha.estados.includes(cb.dataset.estado);
    cb.disabled = automatico && saudavel;
  }
  root.querySelector('.saude')?.classList.toggle('saude--ok', saudavel);
}

function atualizarRecurso(root, ficha, r, origem = null) {
  const rec = ficha.recursos[r];
  for (const input of root.querySelectorAll(`[data-bind="recursos.${r}.atual"], [data-bind="recursos.${r}.max"]`)) {
    if (input === origem) continue;
    input.value = input.dataset.bind.endsWith('.max') ? rec.max : rec.atual;
  }
  const barra = root.querySelector(`[data-barra="${r}"]`);
  if (barra) barra.style.width = `${porcentagem(rec)}%`;
}
