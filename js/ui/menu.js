import { escapar } from './html.js';
import { icone, retrato, vilaDoPersonagem } from './icones.js';
import { hashDaRota } from './rotas.js';
import { rotuloFicha, subtituloFicha, badgeSecao } from './resumo-ficha.js';

export const CHAVE_RECOLHIDO = 'naruto-rpg:menu-recolhido';

const ACOES = [
  { id: 'nova', rotulo: 'Nova ficha', titulo: 'Criar uma ficha em branco', classe: 'acao--primaria' },
  { id: 'duplicar', rotulo: 'Duplicar', titulo: 'Duplicar a ficha ativa' },
  { id: 'importar', rotulo: 'Importar', titulo: 'Importar ficha de um arquivo .json' },
  { id: 'exportar', rotulo: 'Exportar', titulo: 'Baixar a ficha ativa em .json' },
  { id: 'excluir', rotulo: 'Excluir', titulo: 'Excluir a ficha ativa', classe: 'acao--perigo' },
];

const GAVETA = '(max-width: 1023.98px)';

/**
 * Menu lateral: marca, seletor de personagem, ações rápidas, árvore de seções e rodapé.
 * Não decide rotas: links levam ao hash e `irPara` (do app) aplica a rota.
 *
 * @param {object} op
 * @param {HTMLElement} op.raiz         o <aside>
 * @param {HTMLElement} op.fundo        backdrop da gaveta
 * @param {HTMLElement} op.botaoGaveta  botão ☰ da barra superior
 * @param {Array} op.secoes             módulos de seção ({ id, titulo, subsecoes? })
 * @param {object} op.dados
 * @param {() => object} op.obterFicha
 * @param {() => object[]} op.listarFichas  todas as fichas (a ativa já com os dados em memória)
 * @param {(hash: string) => void} op.irPara
 * @param {Record<string, Function>} op.acoes  nova, duplicar, importar, exportar, excluir, trocar(id), rolar
 * @param {Storage} [op.storage]
 */
export function montarMenu({ raiz, fundo, botaoGaveta, secoes, dados, obterFicha, listarFichas, irPara, acoes, storage = globalThis.localStorage }) {
  let rota = { secao: secoes[0].id, sub: null };
  const abertas = new Set(); // seções com subitens visíveis

  raiz.innerHTML = `
    <a class="menu__marca" href="${hashDaRota({ secao: secoes[0].id, sub: null })}" data-nav>
      ${icone('ninjutsu', { classe: 'ico--marca' })}<span class="menu__rotulo">Ficha <span>RPG de Naruto</span></span>
    </a>
    <div class="seletor">
      <button type="button" class="seletor__botao" aria-haspopup="listbox" aria-expanded="false" aria-controls="seletor-lista"></button>
      <ul class="seletor__lista" id="seletor-lista" role="listbox" aria-label="Personagens salvos" tabindex="-1" hidden></ul>
    </div>
    <div class="menu__acoes" role="group" aria-label="Ações da ficha">
      ${ACOES.map((a) => `<button type="button" class="acao ${a.classe ?? ''}" data-acao="${a.id}" title="${a.titulo}">${icone(a.id)}<span class="menu__rotulo">${a.rotulo}</span></button>`).join('')}
    </div>
    <nav class="menu__nav" aria-label="Seções">
      <ul class="arvore">${secoes.map(itemArvore).join('')}</ul>
    </nav>
    <div class="menu__rodape">
      <div class="player" id="player" hidden></div>
      <button type="button" class="rodape__botao" data-acao="rolar" title="Rolar 1d20 livre">${icone('dado')}<span class="menu__rotulo">Rolar d20</span></button>
      <button type="button" class="rodape__botao rodape__recolher" data-acao="recolher" aria-pressed="false" aria-label="Recolher menu" title="Recolher menu">${icone('recolher')}</button>
    </div>`;

  function itemArvore(s) {
    const subs = s.subsecoes ?? [];
    const chevron = subs.length
      ? `<button type="button" class="arvore__chevron" aria-expanded="false" aria-controls="sub-${s.id}" aria-label="Subseções de ${escapar(s.titulo)}" tabindex="-1">${icone('chevron')}</button>`
      : '';
    const lista = subs.length
      ? `<ul class="arvore__sub" id="sub-${s.id}" hidden>${subs.map((x) => `
          <li><a class="arvore__link arvore__link--sub" href="${hashDaRota({ secao: s.id, sub: x.id })}" data-nav data-secao="${s.id}" data-sub="${x.id}">${escapar(x.titulo)}</a></li>`).join('')}
        </ul>`
      : '';
    return `<li class="arvore__item" data-secao="${s.id}">
      <div class="arvore__linha">
        <a class="arvore__link arvore__link--pai" href="${hashDaRota({ secao: s.id, sub: null })}" data-nav data-secao="${s.id}" title="${escapar(s.titulo)}">
          ${icone(s.id)}<span class="menu__rotulo">${escapar(s.titulo)}</span><span class="badge" data-badge="${s.id}" hidden></span>
        </a>${chevron}
      </div>${lista}
    </li>`;
  }

  const botaoSeletor = raiz.querySelector('.seletor__botao');
  const listaSeletor = raiz.querySelector('.seletor__lista');

  // ---------- Resumo da ficha (seletor + badges) ----------
  function avatar(f) {
    return retrato(f.perfil?.retrato, vilaDoPersonagem(f), { classe: 'retrato--avatar' });
  }

  function atualizarResumo() {
    const f = obterFicha();
    botaoSeletor.innerHTML = `
      <span class="seletor__avatar">${avatar(f)}</span>
      <span class="seletor__texto menu__rotulo"><strong>${escapar(rotuloFicha(f))}</strong><span class="seletor__sub">${escapar(subtituloFicha(f, dados))}</span></span>
      ${icone('seletor', { classe: 'seletor__seta' })}`;
    botaoSeletor.setAttribute('aria-label', `Personagem ativo: ${rotuloFicha(f)}. Trocar personagem`);
    botaoSeletor.title = rotuloFicha(f);
    for (const el of raiz.querySelectorAll('[data-badge]')) {
      const texto = badgeSecao(el.dataset.badge, f);
      el.textContent = texto;
      el.hidden = !texto;
    }
  }

  // ---------- Seletor de personagem (listbox) ----------
  function opcoes() { return [...listaSeletor.querySelectorAll('[role="option"]')]; }

  function abrirSeletor() {
    const ativa = obterFicha().id;
    listaSeletor.innerHTML = listarFichas().map((f) => `
      <li role="option" id="opcao-${escapar(f.id)}" data-id="${escapar(f.id)}" aria-selected="${f.id === ativa}" tabindex="-1" class="seletor__opcao">
        <span class="seletor__avatar">${avatar(f)}</span>
        <span class="seletor__texto"><strong>${escapar(rotuloFicha(f))}</strong><span class="seletor__sub">${escapar(subtituloFicha(f, dados))}</span></span>
      </li>`).join('');
    listaSeletor.hidden = false;
    botaoSeletor.setAttribute('aria-expanded', 'true');
    (opcoes().find((o) => o.getAttribute('aria-selected') === 'true') ?? opcoes()[0])?.focus();
  }

  function fecharSeletor({ focar = true } = {}) {
    if (listaSeletor.hidden) return;
    listaSeletor.hidden = true;
    botaoSeletor.setAttribute('aria-expanded', 'false');
    if (focar) botaoSeletor.focus();
  }

  function escolher(op) {
    const id = op?.dataset.id;
    fecharSeletor();
    if (id && id !== obterFicha().id) { acoes.trocar(id); fecharGaveta(); }
  }

  botaoSeletor.addEventListener('click', () => (listaSeletor.hidden ? abrirSeletor() : fecharSeletor()));
  botaoSeletor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); abrirSeletor(); }
  });
  listaSeletor.addEventListener('click', (e) => escolher(e.target.closest('[role="option"]')));
  listaSeletor.addEventListener('keydown', (e) => {
    const lista = opcoes();
    const i = lista.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); lista[Math.min(i + 1, lista.length - 1)]?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); lista[Math.max(i - 1, 0)]?.focus(); }
    else if (e.key === 'Home') { e.preventDefault(); lista[0]?.focus(); }
    else if (e.key === 'End') { e.preventDefault(); lista.at(-1)?.focus(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolher(lista[i]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecharSeletor(); }
    else if (e.key === 'Tab') fecharSeletor({ focar: false });
  });
  document.addEventListener('pointerdown', (e) => {
    if (!listaSeletor.hidden && !e.target.closest('.seletor')) fecharSeletor({ focar: false });
  });

  // ---------- Ações e rodapé ----------
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-acao]');
    if (b) {
      const id = b.dataset.acao;
      if (id === 'recolher') { definirRecolhido(!document.body.classList.contains('menu-recolhido')); return; }
      fecharGaveta({ focar: false });
      acoes[id]?.();
      return;
    }
    const chev = e.target.closest('.arvore__chevron');
    if (chev) { alternar(chev.closest('.arvore__item').dataset.secao); return; }
    const link = e.target.closest('a[data-nav]');
    if (link) {
      e.preventDefault();
      fecharGaveta({ focar: false });
      irPara(link.hash);
    }
  });

  // ---------- Árvore ----------
  function aplicarAbertas() {
    for (const item of raiz.querySelectorAll('.arvore__item')) {
      const sub = item.querySelector('.arvore__sub');
      if (!sub) continue;
      const aberta = abertas.has(item.dataset.secao);
      sub.hidden = !aberta;
      item.classList.toggle('arvore__item--aberto', aberta);
      item.querySelector('.arvore__chevron').setAttribute('aria-expanded', String(aberta));
    }
  }

  function alternar(id, aberta = !abertas.has(id)) {
    if (aberta) abertas.add(id); else abertas.delete(id);
    aplicarAbertas();
  }

  /** Marca a rota ativa. `trocouSecao` reabre só a seção ativa (accordion). */
  function marcar(nova) {
    const trocouSecao = nova.secao !== rota.secao;
    rota = nova;
    if (trocouSecao || !abertas.size) { abertas.clear(); abertas.add(rota.secao); }
    for (const item of raiz.querySelectorAll('.arvore__item')) {
      item.classList.toggle('arvore__item--ativo', item.dataset.secao === rota.secao);
    }
    for (const a of raiz.querySelectorAll('.arvore__link')) {
      const atual = a.dataset.secao === rota.secao && (a.dataset.sub ?? null) === rota.sub;
      if (atual) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
    aplicarAbertas();
  }

  // Teclado na árvore: ↑/↓ entre itens visíveis, → abre/entra, ← fecha/volta ao pai.
  const nav = raiz.querySelector('.menu__nav');
  nav.addEventListener('keydown', (e) => {
    const atual = document.activeElement.closest('.arvore__link');
    if (!atual) return;
    const visiveis = [...nav.querySelectorAll('.arvore__link')].filter((a) => !a.closest('[hidden]'));
    const i = visiveis.indexOf(atual);
    const item = atual.closest('.arvore__item');
    const ehPai = atual.classList.contains('arvore__link--pai');
    const temSub = !!item.querySelector('.arvore__sub');
    if (e.key === 'ArrowDown') { e.preventDefault(); visiveis[Math.min(i + 1, visiveis.length - 1)].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); visiveis[Math.max(i - 1, 0)].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); visiveis[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); visiveis.at(-1).focus(); }
    else if (e.key === 'ArrowRight' && ehPai && temSub) {
      e.preventDefault();
      if (!abertas.has(item.dataset.secao)) alternar(item.dataset.secao, true);
      else item.querySelector('.arvore__link--sub')?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (!ehPai) item.querySelector('.arvore__link--pai').focus();
      else if (temSub) alternar(item.dataset.secao, false);
    }
  });

  // ---------- Modo recolhido (desktop) ----------
  function definirRecolhido(sim) {
    document.body.classList.toggle('menu-recolhido', sim);
    const b = raiz.querySelector('.rodape__recolher');
    b.setAttribute('aria-pressed', String(sim));
    b.setAttribute('aria-label', sim ? 'Expandir menu' : 'Recolher menu');
    b.title = sim ? 'Expandir menu' : 'Recolher menu';
    try { storage?.setItem(CHAVE_RECOLHIDO, sim ? '1' : '0'); } catch { /* sem armazenamento */ }
  }
  let recolhido = false;
  try { recolhido = storage?.getItem(CHAVE_RECOLHIDO) === '1'; } catch { /* ignora */ }
  definirRecolhido(recolhido);

  // ---------- Gaveta (telas menores) ----------
  const ehGaveta = () => globalThis.matchMedia?.(GAVETA).matches ?? false;

  function abrirGaveta() {
    document.body.classList.add('gaveta-aberta');
    fundo.hidden = false;
    botaoGaveta.setAttribute('aria-expanded', 'true');
    (raiz.querySelector('[aria-current="page"]') ?? botaoSeletor).focus();
  }

  function fecharGaveta({ focar = true } = {}) {
    if (!document.body.classList.contains('gaveta-aberta')) return;
    document.body.classList.remove('gaveta-aberta');
    fundo.hidden = true;
    botaoGaveta.setAttribute('aria-expanded', 'false');
    if (focar) botaoGaveta.focus();
  }

  botaoGaveta.addEventListener('click', () => (document.body.classList.contains('gaveta-aberta') ? fecharGaveta() : abrirGaveta()));
  fundo.addEventListener('click', () => fecharGaveta());
  globalThis.matchMedia?.(GAVETA).addEventListener?.('change', () => fecharGaveta({ focar: false }));

  raiz.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('gaveta-aberta')) { fecharGaveta(); return; }
    // Prende o foco dentro da gaveta aberta.
    if (e.key !== 'Tab' || !ehGaveta() || !document.body.classList.contains('gaveta-aberta')) return;
    const foco = [...raiz.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]')]
      .filter((el) => !el.closest('[hidden]') && el.tabIndex >= 0);
    if (!foco.length) return;
    if (e.shiftKey && document.activeElement === foco[0]) { e.preventDefault(); foco.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === foco.at(-1)) { e.preventDefault(); foco[0].focus(); }
  });

  atualizarResumo();
  marcar(rota);

  return { marcar, atualizarResumo, fecharGaveta, rota: () => rota };
}
