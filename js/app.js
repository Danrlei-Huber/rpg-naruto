import { criarRepositorio, criarStorageEmMemoria, exportarJSON, importarJSON, nomeDoArquivo, duplicarFicha } from './core/storage.js';
import { novaFicha } from './core/schema.js';
import { escapar } from './ui/html.js';
import { dados } from './data/index.js';
import { hidratar, ligarEntradas } from './ui/bind.js';
import { montarMenu } from './ui/menu.js';
import { lerRota, hashDaRota, trilha } from './ui/rotas.js';
import { rotuloFicha, nomeClasse } from './ui/resumo-ficha.js';
import { rolarLivre } from './core/dice.js';
import { aplicarFundo } from './ui/fundo.js';
import { montarPlayer } from './ui/player.js';
import { abrirDialogo, confirmar, avisar } from './ui/dialogo.js';
import * as secaoFicha from './ui/secoes/ficha.js';
import * as secaoPerfil from './ui/secoes/perfil.js';
import * as secaoInventario from './ui/secoes/inventario.js';
import * as secaoProgresso from './ui/secoes/progresso.js';
import * as secaoTecnicas from './ui/secoes/tecnicas.js';
import * as secaoDiario from './ui/secoes/diario.js';
import * as secaoReferencia from './ui/secoes/referencia.js';

const SECOES = [secaoFicha, secaoPerfil, secaoTecnicas, secaoInventario, secaoProgresso, secaoDiario, secaoReferencia];
const CHAVE_ROTA = 'naruto-rpg:rota';

function mostrarAviso(texto) {
  const el = document.getElementById('aviso');
  el.textContent = texto;
  el.hidden = false;
}

function criarRepositorioSeguro() {
  try {
    const chave = 'naruto-rpg:teste';
    localStorage.setItem(chave, '1');
    localStorage.removeItem(chave);
    return { repo: criarRepositorio(localStorage), storage: localStorage };
  } catch {
    mostrarAviso('Não foi possível acessar o armazenamento do navegador. As alterações serão perdidas ao fechar a página.');
    const storage = criarStorageEmMemoria();
    return { repo: criarRepositorio(storage), storage };
  }
}

const { repo, storage } = criarRepositorioSeguro();
let ficha = repo.garantirUmaFicha();
let rota = { secao: SECOES[0].id, sub: null };
let temporizador = null;

const main = document.getElementById('conteudo');

let avisouFalhaDeGravacao = false;

// Executa uma operação de gravação; se o armazenamento falhar (cota cheia, bloqueado),
// avisa uma vez e segue em memória em vez de deixar a exceção escapar.
function comAvisoDeGravacao(operacao) {
  try {
    return operacao();
  } catch (erro) {
    console.error(erro);
    if (!avisouFalhaDeGravacao) {
      avisouFalhaDeGravacao = true;
      mostrarAviso('Não foi possível salvar no navegador (armazenamento cheio ou bloqueado). As alterações desta sessão podem ser perdidas — use Exportar para guardar a ficha.');
    }
    return null;
  }
}

function salvarAgora() {
  clearTimeout(temporizador);
  temporizador = null;
  comAvisoDeGravacao(() => repo.salvar(ficha));
}

function salvar() {
  clearTimeout(temporizador);
  temporizador = setTimeout(salvarAgora, 300);
  atualizarResumo(); // badges, subtítulo e topo acompanham a edição
}

function renderizar() {
  const secao = SECOES.find((s) => s.id === rota.secao) ?? SECOES[0];
  const raiz = document.createElement('div');
  raiz.className = 'secao-raiz';
  raiz.innerHTML = secao.render(ficha, dados);
  hidratar(raiz, ficha);
  // Ordem importa: o binding é registrado antes de montar(), então, num mesmo evento
  // "input", a ficha já está atualizada quando o handler da seção rodar.
  ligarEntradas(raiz, () => ficha, aoMudarCampo);
  secao.montar(raiz, ctx);
  main.replaceChildren(raiz);
  observarSubsecoes();
  aplicarFundo(ficha); // a vila de origem pode ter mudado (Perfil) ou a ficha foi trocada
}

function aoMudarCampo() {
  salvar();
}

const ctx = {
  dados,
  obterFicha: () => ficha,
  substituirFicha(nova) { ficha = nova; salvarAgora(); renderizar(); },
  salvar,
  rerender: renderizar,
  abrirDialogo, confirmar, avisar,
  imprimirReferencia() { imprimindoReferencia = true; window.print(); },
};

let imprimindoReferencia = false;

// A ficha ativa vem da memória: o que foi digitado ainda pode não ter sido salvo (debounce).
function listarFichas() {
  return repo.listar().map((f) => (f.id === ficha.id ? ficha : f));
}

function trocarPara(id) {
  if (temporizador) salvarAgora();
  const carregada = repo.carregar(id);
  if (!carregada) return;
  ficha = carregada;
  repo.definirAtiva(ficha.id);
  atualizarResumo();
  renderizar();
}

function novaFichaAtiva() {
  if (temporizador) salvarAgora();
  const nova = comAvisoDeGravacao(() => repo.salvar(novaFicha()));
  if (!nova) return;
  trocarPara(nova.id);
  irPara(hashDaRota({ secao: 'ficha', sub: null }));
  document.getElementById('nome')?.focus();
}

function duplicarAtiva() {
  salvarAgora();
  const copia = comAvisoDeGravacao(() => repo.salvar(duplicarFicha(ficha)));
  if (copia) trocarPara(copia.id);
}

async function excluirAtiva() {
  const ok = await confirmar(`Excluir a ficha "${rotuloFicha(ficha)}"? Isso não pode ser desfeito.`,
    { titulo: 'Excluir ficha', rotuloOk: 'Excluir', perigo: true });
  if (!ok) return;
  clearTimeout(temporizador); temporizador = null;
  comAvisoDeGravacao(() => { repo.excluir(ficha.id); ficha = repo.garantirUmaFicha(); });
  atualizarResumo();
  renderizar();
}

function exportarAtiva() {
  salvarAgora();
  const blob = new Blob([exportarJSON(ficha)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: nomeDoArquivo(ficha) });
  document.body.append(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

async function rolarD20() {
  const r = rolarLivre({ estados: ficha.estados });
  const detalhe = r.dados.length > 1
    ? `Dados: ${r.dados.join(' e ')} (${r.dado === 'vantagem' ? 'vantagem, fica o menor' : 'desvantagem, fica o maior'})`
    : 'Rolagem livre, sem atributo.';
  await abrirDialogo({
    titulo: 'Rolagem de 1d20',
    corpoHTML: `<div class="rolagem">
      <div class="rolagem__palco"><div class="rolagem__resultado">${r.dadoEscolhido}</div></div>
      <p class="rolagem__detalhe">${escapar(detalhe)}</p>
    </div>`,
  });
}

const inputImportar = document.getElementById('input-importar');
inputImportar.addEventListener('change', async () => {
  const arquivo = inputImportar.files?.[0];
  if (!arquivo) return;
  try {
    const importada = importarJSON(await arquivo.text());
    if (repo.carregar(importada.id)) importada.id = novaFicha().id;
    repo.salvar(importada);
    trocarPara(importada.id);
    await avisar('Ficha importada', `"${rotuloFicha(importada)}" foi adicionada e está ativa.`);
  } catch (erro) {
    await avisar('Não foi possível importar', erro.message);
  }
});

// ---------- Menu e rotas ----------
const menu = montarMenu({
  raiz: document.getElementById('menu'),
  fundo: document.getElementById('menu-fundo'),
  botaoGaveta: document.getElementById('btn-menu'),
  secoes: SECOES,
  dados,
  obterFicha: () => ficha,
  listarFichas,
  irPara,
  storage,
  acoes: {
    nova: novaFichaAtiva,
    duplicar: duplicarAtiva,
    excluir: excluirAtiva,
    exportar: exportarAtiva,
    importar() { inputImportar.value = ''; inputImportar.click(); },
    trocar: trocarPara,
    rolar: rolarD20,
  },
});

montarPlayer(document.getElementById('player'), { storage });

const trilhaEl = document.getElementById('trilha');
const personagemTopo = document.getElementById('personagem-topo');

/** Nome do personagem em destaque no canto superior direito, com a classe abaixo. */
function mostrarPersonagem() {
  const semClasse = !dados.CLASSES.some((c) => c.id === ficha.classe);
  personagemTopo.innerHTML = `<strong class="personagem-topo__nome">${escapar(rotuloFicha(ficha))}</strong>
    <span class="personagem-topo__classe${semClasse ? ' personagem-topo__classe--vazia' : ''}">${escapar(nomeClasse(ficha, dados))}</span>`;
  personagemTopo.title = `${rotuloFicha(ficha)} · ${nomeClasse(ficha, dados)}`;
}

function atualizarResumo() {
  menu.atualizarResumo();
  mostrarPersonagem();
}
mostrarPersonagem();

function mostrarTrilha(r) {
  const itens = trilha(r, SECOES);
  trilhaEl.innerHTML = `<ol>${itens.map((it, i) => (i === itens.length - 1
    ? `<li><span aria-current="location">${escapar(it.titulo)}</span></li>`
    : `<li><a href="${it.hash}">${escapar(it.titulo)}</a></li>`)).join('')}</ol>`;
}

/** Mostra a rota: troca de seção se preciso e rola até a subseção (ou ao topo). */
function aplicarRota(nova, { rolar = true } = {}) {
  const trocou = nova.secao !== rota.secao || !main.firstChild;
  rota = nova;
  if (trocou) renderizar();
  menu.marcar(rota);
  mostrarTrilha(rota);
  try { storage.setItem(CHAVE_ROTA, hashDaRota(rota)); } catch { /* ignora */ }
  if (!rolar) return;
  const alvo = rota.sub && main.querySelector(`[data-subsecao="${CSS.escape(rota.sub)}"]`);
  if (alvo) alvo.scrollIntoView({ block: 'start' });
  else window.scrollTo({ top: 0 });
}

/** Navega de forma síncrona (pushState): quem chama já encontra a seção renderizada. */
function irPara(hash) {
  const r = lerRota(hash, SECOES);
  if (!r) return;
  if (hash !== location.hash) history.pushState(null, '', hash);
  aplicarRota(r); // mesmo link de novo: só rola outra vez
}

// Links no conteúdo (#referencia/estados), hash digitado e voltar/avançar.
function aoMudarEndereco() {
  const r = lerRota(location.hash, SECOES);
  if (r) aplicarRota(r);
}
window.addEventListener('hashchange', aoMudarEndereco);
window.addEventListener('popstate', aoMudarEndereco);

// Destaca no menu e no breadcrumb a subseção visível, sem mexer no histórico.
let observador = null;
function observarSubsecoes() {
  observador?.disconnect();
  if (!('IntersectionObserver' in globalThis)) return;
  const alvos = [...main.querySelectorAll('[data-subsecao]')];
  if (!alvos.length) return;
  const visiveis = new Set();
  observador = new IntersectionObserver((entradas) => {
    for (const en of entradas) { if (en.isIntersecting) visiveis.add(en.target); else visiveis.delete(en.target); }
    const primeiro = alvos.find((el) => visiveis.has(el));
    const sub = window.scrollY < 8 ? null : primeiro?.dataset.subsecao ?? rota.sub;
    if (sub === rota.sub) return;
    rota = { ...rota, sub };
    menu.marcar(rota);
    mostrarTrilha(rota);
  }, { rootMargin: '-15% 0px -70% 0px' });
  alvos.forEach((el) => observador.observe(el));
}

let salva = null;
try { salva = storage.getItem(CHAVE_ROTA); } catch { /* ignora */ }
const inicial = lerRota(location.hash, SECOES) ?? lerRota(salva, SECOES) ?? rota;
if (location.hash !== hashDaRota(inicial)) history.replaceState(null, '', hashDaRota(inicial));
aplicarRota(inicial);

function renderizarTudo() {
  if (imprimindoReferencia) { // imprime só a Referência, com tudo aberto
    main.querySelectorAll('.referencia details').forEach((d) => { d.open = true; });
    main.querySelectorAll('.oculto-busca, .oculto-rank').forEach((el) => el.classList.remove('oculto-busca', 'oculto-rank'));
    return;
  }
  const raizes = SECOES.filter((s) => s.id !== 'referencia').map((secao) => {
    const raiz = document.createElement('div');
    raiz.className = 'secao-raiz';
    raiz.innerHTML = `<h2 class="impressao__titulo">${secao.titulo}</h2>${secao.render(ficha, dados)}`;
    hidratar(raiz, ficha);
    return raiz;
  });
  main.replaceChildren(...raizes);
}

window.addEventListener('beforeprint', renderizarTudo);
window.addEventListener('afterprint', () => { imprimindoReferencia = false; renderizar(); });
window.addEventListener('beforeunload', () => { if (temporizador) salvarAgora(); });
