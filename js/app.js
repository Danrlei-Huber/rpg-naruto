import { criarRepositorio, criarStorageEmMemoria } from './core/storage.js';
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

function salvarAgora() {
  clearTimeout(temporizador);
  temporizador = null;
  repo.salvar(ficha);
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
};

montarAbas(document.getElementById('abas'), SECOES, {
  storage,
  aoTrocar(id) { abaAtual = id; renderizar(); },
});

window.addEventListener('beforeunload', () => { if (temporizador) salvarAgora(); });
