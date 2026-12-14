import { ROTULOS_ATRIBUTO, ROTULOS_TIPO_TECNICA, ATRIBUTOS } from '../../core/schema.js';
import { clasDaVila } from '../../data/clas.js';
import {
  REGRAS_ROLAGEM, REGRAS_COMBATE, REGRAS_RECURSOS, REGRAS_ARMAS, MODELOS_CRIACAO, REGRAS_MESA,
} from '../../data/regras.js';
import { escapar } from '../html.js';
import { icone, emblema } from '../icones.js';

export const id = 'referencia';
export const titulo = 'Referência';

// Seções na ordem de consulta durante a sessão. O id vira âncora (#ref-<id>) e link (#referencia/<id>).
export const SECOES_REFERENCIA = [
  { id: 'combate', titulo: 'Combate', icone: 'dado' },
  { id: 'estados', titulo: 'Estados', icone: 'saudavel' },
  { id: 'criacao', titulo: 'Criação de técnicas', icone: 'tecnicas' },
  { id: 'itens', titulo: 'Itens', icone: 'arma' },
  { id: 'personagem', titulo: 'Personagem', icone: 'perfil' },
  { id: 'mundo', titulo: 'Mundo', icone: 'referencia' },
  { id: 'mesa', titulo: 'Regras da mesa', icone: 'diario' },
];
export const subsecoes = SECOES_REFERENCIA.map(({ id, titulo }) => ({ id, titulo }));

/** Texto para busca: minúsculo e sem acentos. */
export function normalizar(texto) {
  return String(texto ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

const busca = (...partes) => `data-busca="${escapar(normalizar(partes.join(' ')))}"`;
const fmtPopulacao = (n) => `${(n / 1000).toLocaleString('pt-BR')} mil pessoas`;

const listaRegras = (itens) =>
  `<ul class="ref-lista">${itens.map((t) => `<li ${busca(t)}>${escapar(t)}</li>`).join('')}</ul>`;

function tabela(cabecalhos, linhas) {
  return `<div class="ref-tabela"><table><thead><tr>${cabecalhos.map((c) => `<th>${escapar(c)}</th>`).join('')}</tr></thead>
    <tbody>${linhas.join('')}</tbody></table></div>`;
}

function secao(s, corpo) {
  return `<section class="cartao ref-secao" id="ref-${s.id}" data-sec="${s.id}" data-subsecao="${s.id}">
    <div class="ref-secao__titulo"><h2>${icone(s.icone)} ${escapar(s.titulo)}</h2>
      <button type="button" class="icone ref-copiar" data-acao="copiar-link" data-sec="${s.id}"
        aria-label="Copiar link para ${escapar(s.titulo)}" title="Copiar link desta seção">${icone('link')}</button></div>
    ${corpo}
  </section>`;
}

function cartaoEstado(e) {
  const tom = e.automatico ? 'estado--saudavel' : e.negativo ? 'estado--negativo' : 'estado--positivo';
  return `<article class="ref-estado ${tom}" ${busca(e.nome, e.resumo, e.efeito, e.condicao)}>
    <div class="ref-estado__topo"><span class="estado__selo">${icone(e.id)}</span>
      <span class="estado__texto"><strong>${escapar(e.nome)}</strong><small>${escapar(e.resumo)}</small></span></div>
    <p><strong>Efeito:</strong> ${escapar(e.efeito)}</p>
    <p><strong>Condição:</strong> ${escapar(e.condicao)}</p>
  </article>`;
}

function corpoEstados(dados) {
  const grupo = (t, lista) => `<h3 class="estados__titulo">${t}</h3><div class="ref-estados">${lista.map(cartaoEstado).join('')}</div>`;
  return grupo('Saudável', dados.ESTADOS.filter((e) => e.automatico))
    + grupo('Negativos', dados.ESTADOS.filter((e) => e.negativo))
    + grupo('Positivos', dados.ESTADOS.filter((e) => !e.negativo && !e.automatico));
}

function corpoCriacao() {
  const modelos = MODELOS_CRIACAO.map((m) => `
    <article class="ref-modelo" ${busca(m.titulo, ...m.campos.flat())}>
      <h3>${icone(m.tipo)} ${escapar(m.titulo)}</h3>
      <dl>${m.campos.map(([k, v]) => `<dt>${escapar(k)}</dt><dd>${escapar(v)}</dd>`).join('')}</dl>
    </article>`).join('');
  return `<p class="ajuda">Modelos do livro para pedir uma técnica nova ao mestre. Crie a sua na aba Técnicas.</p>
    <div class="ref-modelos">${modelos}</div>
    <h3>Armas e ranks</h3>${listaRegras(REGRAS_ARMAS)}`;
}

function corpoItens(dados) {
  const armas = tabela(['Arma (de ferro)', 'Dano', 'Dano máximo', 'Observação'], dados.ARMAS_BASICAS.map((a) =>
    `<tr ${busca(a.nome, a.nota)}><td><strong>${escapar(a.nome)}</strong></td><td>${a.dano}</td><td>${a.danoMaximo}</td><td>${escapar(a.nota || '—')}</td></tr>`));
  const filtros = ['todos', ...dados.RANKS_MATERIAL].map((r) =>
    `<button type="button" class="ref-chip" data-acao="filtrar-rank" data-rank="${r}" aria-pressed="${r === 'todos'}">${r === 'todos' ? 'Todos' : `Rank ${r}`}</button>`).join('');
  const materiais = tabela(['Rank', 'Material', 'Bônus', 'Propriedades'], dados.MATERIAIS.map((m) =>
    `<tr data-rank="${m.rank}" ${busca(m.nome, `rank ${m.rank}`, ...m.propriedades)}>
      <td><span class="ref-rank ref-rank--${m.rank}">${m.rank}</span></td><td><strong>${escapar(m.nome)}</strong></td><td>+${m.bonus}</td>
      <td>${m.propriedades.length ? `<ol>${m.propriedades.map((p) => `<li>${escapar(p)}</li>`).join('')}</ol>` : '—'}</td></tr>`));
  return `<h3>Armas básicas</h3>${armas}
    <h3>Materiais</h3><p class="ajuda">Usados para criar armas e itens ninja. A partir do rank B, cada material tem propriedades especiais.</p>
    <div class="ref-chips" role="group" aria-label="Filtrar materiais por rank">${filtros}</div>${materiais}`;
}

function corpoPersonagem(dados) {
  const classes = tabela(['Classe', ...ATRIBUTOS.map((a) => ROTULOS_ATRIBUTO[a]), 'Vida', 'Chakra', 'Estamina', 'Atq.'],
    dados.CLASSES.map((c) => `<tr ${busca(c.nome)}><td><strong>${escapar(c.nome)}</strong></td>${ATRIBUTOS.map((a) => `<td>${c.atributos[a]}</td>`).join('')}
      <td>${c.recursos.vida}</td><td>${c.recursos.chakra}</td><td>${c.recursos.estamina}</td><td>${c.ataqueBasico}</td></tr>`));
  return `<h3>Vida, chakra e estamina</h3>${listaRegras(REGRAS_RECURSOS)}<h3>Classes iniciais (nível 1)</h3>${classes}`;
}

function corpoMundo(dados) {
  const vilas = dados.VILAS.map((v) => {
    const clas = clasDaVila(v.id).map((c) => {
      const tecnicas = (c.tecnicas ?? []).map((t) =>
        `<li><span class="etiqueta">${ROTULOS_TIPO_TECNICA[t.tipo]}</span> <strong>${escapar(t.nome)}</strong> (${escapar(t.rank)}) — ${escapar(t.custo || 'sem custo')}${t.dano ? `, dano ${escapar(t.dano)}` : ''}</li>`).join('');
      return `<article class="ref-cla" ${busca(c.nome, c.descricao, ...(c.tecnicas ?? []).map((t) => t.nome))}>
        <h4>${escapar(c.nome)}</h4><p>${escapar(c.descricao)}</p>${tecnicas ? `<ul class="ref-cla__tecnicas">${tecnicas}</ul>` : ''}</article>`;
    }).join('');
    return `<details class="ref-vila" data-busca-vila="${escapar(normalizar(`${v.nome} ${v.apelido} ${v.pais} ${v.descricao}`))}">
      <summary>${emblema(v, { classe: 'emblema--vila' })}
        <span class="ref-vila__texto"><strong>${escapar(v.nome)}</strong> <small>${escapar(v.apelido)} · ${escapar(v.pais)}</small>
        ${v.populacao ? `<small>${fmtPopulacao(v.populacao)}</small>` : ''}</span></summary>
      <p class="ajuda">${escapar(v.descricao)}</p>
      <div class="ref-clas">${clas}</div>
    </details>`;
  }).join('');
  return `<div class="ref-vilas">${vilas}</div>`;
}

export function render(_ficha, dados) {
  const corpos = {
    combate: `<h3>Rolagens</h3>${listaRegras(REGRAS_ROLAGEM)}<h3>Turnos e campo</h3>${listaRegras(REGRAS_COMBATE)}`,
    estados: corpoEstados(dados),
    criacao: corpoCriacao(),
    itens: corpoItens(dados),
    personagem: corpoPersonagem(dados),
    mundo: corpoMundo(dados),
    mesa: listaRegras(REGRAS_MESA),
  };
  const indice = SECOES_REFERENCIA.map((s) =>
    `<a href="#referencia/${s.id}" class="ref-indice__link" data-sec="${s.id}">${icone(s.icone)}<span>${escapar(s.titulo)}</span><span class="ref-indice__conta" data-conta="${s.id}"></span></a>`).join('');
  return `
  <div class="secao referencia">
    <div class="cartao ref-topo">
      <label class="visualmente-oculto" for="ref-busca">Buscar regra</label>
      <input id="ref-busca" type="search" placeholder="Buscar regra, estado, material, clã…" autocomplete="off">
      <button type="button" data-acao="imprimir-referencia">${icone('imprimir')}Imprimir referência</button>
    </div>
    <p class="vazio ref-vazio" hidden></p>
    <div class="ref-layout">
      <nav class="ref-indice" aria-label="Seções da referência">${indice}</nav>
      <div class="ref-conteudo">${SECOES_REFERENCIA.map((s) => secao(s, corpos[s.id])).join('')}</div>
    </div>
  </div>`;
}

/** Aplica a busca: esconde itens sem o termo e devolve a contagem de resultados por seção. */
export function filtrar(root, termo) {
  const t = normalizar(termo).trim();
  for (const el of root.querySelectorAll('[data-busca]')) el.classList.toggle('oculto-busca', Boolean(t) && !el.dataset.busca.includes(t));
  for (const vila of root.querySelectorAll('.ref-vila')) {
    const cabecalho = Boolean(t) && vila.dataset.buscaVila.includes(t);
    const clas = [...vila.querySelectorAll('.ref-cla')];
    if (cabecalho) clas.forEach((c) => c.classList.remove('oculto-busca'));
    const algumCla = clas.some((c) => !c.classList.contains('oculto-busca'));
    vila.classList.toggle('oculto-busca', Boolean(t) && !cabecalho && !algumCla);
    if (t) vila.open = algumCla && !cabecalho ? true : vila.open;
  }
  const contagem = {};
  for (const sec of root.querySelectorAll('.ref-secao')) {
    const visiveis = [...sec.querySelectorAll('[data-busca], .ref-vila')]
      .filter((el) => !el.classList.contains('oculto-busca') && !(el.matches('.ref-cla') && el.closest('.ref-vila'))).length;
    contagem[sec.dataset.sec] = visiveis;
    sec.classList.toggle('oculto-busca', Boolean(t) && visiveis === 0);
    const conta = root.querySelector(`[data-conta="${sec.dataset.sec}"]`);
    if (conta) conta.textContent = t ? String(visiveis) : '';
    root.querySelector(`.ref-indice__link[data-sec="${sec.dataset.sec}"]`)?.classList.toggle('ref-indice__link--vazio', Boolean(t) && visiveis === 0);
  }
  const vazio = root.querySelector('.ref-vazio');
  if (vazio) {
    const nada = Boolean(t) && Object.values(contagem).every((n) => n === 0);
    vazio.hidden = !nada;
    vazio.textContent = nada ? `Nenhuma regra encontrada para "${termo.trim()}".` : '';
  }
  return contagem;
}

export function rolarParaSecao(root, secId) {
  root.querySelector(`#ref-${CSS.escape(secId)}`)?.scrollIntoView({ block: 'start' });
}

export function montar(root, ctx) {
  const campo = root.querySelector('#ref-busca');
  campo?.addEventListener('input', () => filtrar(root, campo.value));
  campo?.addEventListener('keydown', (e) => { if (e.key === 'Escape') { campo.value = ''; filtrar(root, ''); } });

  root.addEventListener('click', async (e) => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    if (botao.dataset.acao === 'filtrar-rank') {
      const rank = botao.dataset.rank;
      for (const b of root.querySelectorAll('[data-acao="filtrar-rank"]')) b.setAttribute('aria-pressed', String(b === botao));
      for (const tr of root.querySelectorAll('tr[data-rank]')) tr.classList.toggle('oculto-rank', rank !== 'todos' && tr.dataset.rank !== rank);
    }
    if (botao.dataset.acao === 'copiar-link') {
      const url = `${location.origin}${location.pathname}#referencia/${botao.dataset.sec}`;
      let ok = true;
      try { await navigator.clipboard.writeText(url); } catch { ok = false; }
      botao.title = ok ? 'Link copiado!' : 'Não foi possível copiar';
      botao.classList.add(ok ? 'ref-copiar--ok' : 'ref-copiar--erro');
      setTimeout(() => { botao.title = 'Copiar link desta seção'; botao.classList.remove('ref-copiar--ok', 'ref-copiar--erro'); }, 1500);
    }
    if (botao.dataset.acao === 'imprimir-referencia') ctx.imprimirReferencia?.();
  });

  // Destaca no índice a seção visível.
  if ('IntersectionObserver' in globalThis) {
    const obs = new IntersectionObserver((entradas) => {
      for (const en of entradas) {
        if (!en.isIntersecting) continue;
        for (const a of root.querySelectorAll('.ref-indice__link')) a.classList.toggle('ref-indice__link--ativo', a.dataset.sec === en.target.dataset.sec);
      }
    }, { rootMargin: '-20% 0px -70% 0px' });
    root.querySelectorAll('.ref-secao').forEach((s) => obs.observe(s));
  }
}
