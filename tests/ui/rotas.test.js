import test from 'node:test';
import assert from 'node:assert/strict';
import { lerRota, hashDaRota, trilha } from '../../js/ui/rotas.js';

const SECOES = [
  { id: 'ficha', titulo: 'Ficha', subsecoes: [{ id: 'atributos', titulo: 'Atributos' }, { id: 'estado', titulo: 'Estado' }] },
  { id: 'tecnicas', titulo: 'Técnicas' },
  { id: 'referencia', titulo: 'Referência', subsecoes: [{ id: 'estados', titulo: 'Estados' }] },
];

test('lerRota: seção sozinha', () => {
  assert.deepEqual(lerRota('#tecnicas', SECOES), { secao: 'tecnicas', sub: null });
});

test('lerRota: seção com subseção', () => {
  assert.deepEqual(lerRota('#ficha/estado', SECOES), { secao: 'ficha', sub: 'estado' });
  assert.deepEqual(lerRota('#referencia/estados', SECOES), { secao: 'referencia', sub: 'estados' });
});

test('lerRota: subseção desconhecida cai na seção', () => {
  assert.deepEqual(lerRota('#ficha/nada', SECOES), { secao: 'ficha', sub: null });
  assert.deepEqual(lerRota('#tecnicas/x', SECOES), { secao: 'tecnicas', sub: null });
});

test('lerRota: hash vazio ou seção desconhecida devolve null', () => {
  assert.equal(lerRota('', SECOES), null);
  assert.equal(lerRota('#', SECOES), null);
  assert.equal(lerRota('#xyz', SECOES), null);
  assert.equal(lerRota(undefined, SECOES), null);
});

test('lerRota aceita texto sem # (vindo do localStorage)', () => {
  assert.deepEqual(lerRota('ficha/atributos', SECOES), { secao: 'ficha', sub: 'atributos' });
});

test('hashDaRota', () => {
  assert.equal(hashDaRota({ secao: 'ficha', sub: null }), '#ficha');
  assert.equal(hashDaRota({ secao: 'ficha', sub: 'estado' }), '#ficha/estado');
});

test('trilha: seção e subseção com títulos e hashes', () => {
  assert.deepEqual(trilha({ secao: 'ficha', sub: 'estado' }, SECOES), [
    { titulo: 'Ficha', hash: '#ficha' },
    { titulo: 'Estado', hash: '#ficha/estado' },
  ]);
  assert.deepEqual(trilha({ secao: 'tecnicas', sub: null }, SECOES), [{ titulo: 'Técnicas', hash: '#tecnicas' }]);
});
