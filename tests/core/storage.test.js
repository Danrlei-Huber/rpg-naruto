import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAVE_FICHAS, CHAVE_ATIVA, criarStorageEmMemoria, criarRepositorio, exportarJSON, importarJSON,
  nomeDoArquivo, duplicarFicha,
} from '../../js/core/storage.js';
import { novaFicha } from '../../js/core/schema.js';

function repoNovo() {
  const storage = criarStorageEmMemoria();
  return { storage, repo: criarRepositorio(storage) };
}

test('repositório vazio lista nada e não tem ativa', () => {
  const { repo } = repoNovo();
  assert.deepEqual(repo.listar(), []);
  assert.equal(repo.obterAtivaId(), null);
});

test('salvar persiste no storage sob a chave certa e atualiza atualizadoEm', async () => {
  const { storage, repo } = repoNovo();
  const f = novaFicha({ nome: 'Kaito' });
  const antes = f.atualizadoEm;
  await new Promise((r) => setTimeout(r, 5));
  repo.salvar(f);
  const bruto = JSON.parse(storage.getItem(CHAVE_FICHAS));
  assert.equal(bruto[f.id].nome, 'Kaito');
  assert.notEqual(repo.carregar(f.id).atualizadoEm, antes);
});

test('listar ordena pela mais recente', async () => {
  const { repo } = repoNovo();
  const a = repo.salvar(novaFicha({ nome: 'A' }));
  await new Promise((r) => setTimeout(r, 5));
  repo.salvar(novaFicha({ nome: 'B' }));
  await new Promise((r) => setTimeout(r, 5));
  repo.salvar(a);
  assert.deepEqual(repo.listar().map((f) => f.nome), ['A', 'B']);
});

test('carregar devolve cópia independente', () => {
  const { repo } = repoNovo();
  const f = repo.salvar(novaFicha({ nome: 'X' }));
  const c = repo.carregar(f.id);
  c.nome = 'mudou';
  assert.equal(repo.carregar(f.id).nome, 'X');
  assert.equal(repo.carregar('inexistente'), null);
});

test('definirAtiva e obterAtivaId usam a chave certa', () => {
  const { storage, repo } = repoNovo();
  const f = repo.salvar(novaFicha());
  repo.definirAtiva(f.id);
  assert.equal(storage.getItem(CHAVE_ATIVA), f.id);
  assert.equal(repo.obterAtivaId(), f.id);
});

test('excluir a ativa passa a ativa para a restante mais recente; excluir tudo zera', () => {
  const { repo } = repoNovo();
  const a = repo.salvar(novaFicha({ nome: 'A' }));
  const b = repo.salvar(novaFicha({ nome: 'B' }));
  repo.definirAtiva(b.id);
  repo.excluir(b.id);
  assert.equal(repo.obterAtivaId(), a.id);
  repo.excluir(a.id);
  assert.equal(repo.obterAtivaId(), null);
  assert.deepEqual(repo.listar(), []);
});

test('garantirUmaFicha cria uma ficha quando não há nenhuma e a torna ativa', () => {
  const { repo } = repoNovo();
  const f = repo.garantirUmaFicha();
  assert.equal(repo.listar().length, 1);
  assert.equal(repo.obterAtivaId(), f.id);
  assert.equal(repo.garantirUmaFicha().id, f.id);
});

test('exportarJSON gera JSON indentado da ficha', () => {
  const f = novaFicha({ nome: 'Rin' });
  const texto = exportarJSON(f);
  assert.ok(texto.includes('\n  "nome": "Rin"'));
  assert.deepEqual(JSON.parse(texto), f);
});

test('importarJSON aceita ficha exportada e preenche campos ausentes', () => {
  const f = importarJSON(JSON.stringify({ versao: 1, id: 'f_abc', nome: 'Rin', atributos: { taijutsu: 9 } }));
  assert.equal(f.nome, 'Rin');
  assert.equal(f.atributos.taijutsu, 9);
  assert.equal(f.atributos.vigor, 1);
  assert.equal(f.tecnicas.length, 0);
});

test('importarJSON rejeita JSON quebrado, objeto inválido e versão futura', () => {
  assert.throws(() => importarJSON('{ nome: '), /não é um JSON válido/i);
  assert.throws(() => importarJSON('[1,2,3]'), /objeto de ficha/i);
  assert.throws(() => importarJSON('{"versao":1,"nome":5,"atributos":{}}'), /"nome"/);
  assert.throws(() => importarJSON('{"versao":42,"nome":"x","atributos":{}}'), /versão 42/i);
});

test('storage em memória se comporta como localStorage', () => {
  const s = criarStorageEmMemoria();
  assert.equal(s.getItem('x'), null);
  s.setItem('x', '1');
  assert.equal(s.getItem('x'), '1');
  s.removeItem('x');
  assert.equal(s.getItem('x'), null);
});

test('nomeDoArquivo gera slug seguro', () => {
  assert.equal(nomeDoArquivo(novaFicha({ nome: 'Kaito Ōtsuki da Névoa!' })), 'ficha-kaito-otsuki-da-nevoa.json');
  assert.equal(nomeDoArquivo(novaFicha({ nome: '' })), 'ficha-sem-nome.json');
  assert.equal(nomeDoArquivo(novaFicha({ nome: '   ' })), 'ficha-sem-nome.json');
});

test('duplicarFicha copia tudo com id novo e sufixo no nome', () => {
  const a = novaFicha({ nome: 'Rin' });
  a.tecnicas.push({ id: 't_1', nome: 'X' });
  const b = duplicarFicha(a);
  assert.notEqual(b.id, a.id);
  assert.equal(b.nome, 'Rin (cópia)');
  assert.deepEqual(b.tecnicas, a.tecnicas);
  b.tecnicas[0].nome = 'Y';
  assert.equal(a.tecnicas[0].nome, 'X');
});

test('importarJSON não vaza erro técnico: sub-objeto de tipo errado é aceito com padrão', () => {
  const f = importarJSON('{"versao":1,"nome":"a","atributos":{},"perfil":"x"}');
  assert.equal(f.perfil.cla, '');
});
