import { criarRepositorio, criarStorageEmMemoria, exportarJSON, importarJSON, nomeDoArquivo, duplicarFicha } from './core/storage.js';
import { novaFicha } from './core/schema.js';
import { escapar } from './ui/html.js';
import { dados } from './data/index.js';
import { hidratar, ligarEntradas } from './ui/bind.js';
import { montarAbas } from './ui/tabs.js';
import { abrirDialogo, confirmar, avisar } from './ui/dialogo.js';
import * as secaoFicha from './ui/secoes/ficha.js';
import * as secaoPerfil from './ui/secoes/perfil.js';
import * as secaoInventario from './ui/secoes/inventario.js';
import * as secaoProgresso from './ui/secoes/progresso.js';
import * as secaoTecnicas from './ui/secoes/tecnicas.js';
import * as secaoDiario from './ui/secoes/diario.js';
import * as secaoReferencia from './ui/secoes/referencia.js';

const SECOES = [secaoFicha, secaoPerfil, secaoInventario, secaoProgresso, secaoTecnicas, secaoDiario, secaoReferencia];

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
let abaAtual = SECOES[0].id;
let temporizador = null;

const main = document.getElementById('conteudo');
const seletor = document.getElementById('seletor-ficha');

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
}

function renderizar() {
  const secao = SECOES.find((s) => s.id === abaAtual) ?? SECOES[0];
  const raiz = document.createElement('div');
  raiz.className = 'secao-raiz';
  raiz.innerHTML = secao.render(ficha, dados);
  hidratar(raiz, ficha);
  // Ordem importa: o binding é registrado antes de montar(), então, num mesmo evento
  // "input", a ficha já está atualizada quando o handler da seção rodar.
  ligarEntradas(raiz, () => ficha, aoMudarCampo);
  secao.montar(raiz, ctx);
  main.replaceChildren(raiz);
}

function aoMudarCampo(caminho) {
  salvar();
  if (caminho === 'nome') atualizarSeletor();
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

function rotuloFicha(f) {
  return f.nome?.trim() || 'Sem nome';
}

function atualizarSeletor() {
  // A ficha ativa vem da memória: o nome digitado ainda pode não ter sido salvo (debounce).
  seletor.innerHTML = repo.listar()
    .map((f) => (f.id === ficha.id ? ficha : f))
    .map((f) => `<option value="${escapar(f.id)}"${f.id === ficha.id ? ' selected' : ''}>${escapar(rotuloFicha(f))}</option>`)
    .join('');
}

function trocarPara(id) {
  if (temporizador) salvarAgora();
  const carregada = repo.carregar(id);
  if (!carregada) return;
  ficha = carregada;
  repo.definirAtiva(ficha.id);
  atualizarSeletor();
  renderizar();
}

seletor.addEventListener('change', () => trocarPara(seletor.value));

document.getElementById('btn-nova-ficha').addEventListener('click', () => {
  if (temporizador) salvarAgora();
  const nova = comAvisoDeGravacao(() => repo.salvar(novaFicha()));
  if (nova) trocarPara(nova.id);
  document.getElementById('nome')?.focus();
});

document.getElementById('btn-duplicar-ficha').addEventListener('click', () => {
  salvarAgora();
  const copia = comAvisoDeGravacao(() => repo.salvar(duplicarFicha(ficha)));
  if (copia) trocarPara(copia.id);
});

document.getElementById('btn-excluir-ficha').addEventListener('click', async () => {
  const ok = await confirmar(`Excluir a ficha "${rotuloFicha(ficha)}"? Isso não pode ser desfeito.`,
    { titulo: 'Excluir ficha', rotuloOk: 'Excluir', perigo: true });
  if (!ok) return;
  clearTimeout(temporizador); temporizador = null;
  comAvisoDeGravacao(() => { repo.excluir(ficha.id); ficha = repo.garantirUmaFicha(); });
  atualizarSeletor();
  renderizar();
});

document.getElementById('btn-exportar').addEventListener('click', () => {
  salvarAgora();
  const blob = new Blob([exportarJSON(ficha)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: nomeDoArquivo(ficha) });
  document.body.append(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
});

const inputImportar = document.getElementById('input-importar');
document.getElementById('btn-importar').addEventListener('click', () => { inputImportar.value = ''; inputImportar.click(); });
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

atualizarSeletor();

const abas = montarAbas(document.getElementById('abas'), SECOES, {
  storage,
  aoTrocar(id) { abaAtual = id; renderizar(); },
});

// Links diretos: #referencia ou #referencia/<seção> abre a Referência e rola até a seção.
function abrirPeloEndereco() {
  const m = location.hash.match(/^#referencia(?:\/([\w-]+))?$/);
  if (!m) return;
  if (abaAtual !== 'referencia') abas.ativar('referencia');
  if (m[1]) secaoReferencia.rolarParaSecao(main, m[1]);
}
window.addEventListener('hashchange', abrirPeloEndereco);
abrirPeloEndereco();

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
