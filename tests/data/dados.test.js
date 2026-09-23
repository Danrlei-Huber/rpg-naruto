import test from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES, obterClasse } from '../../js/data/classes.js';
import { VILAS, obterVila } from '../../js/data/vilas.js';
import { ESTADOS, obterEstado } from '../../js/data/estados.js';
import { ELEMENTOS } from '../../js/data/elementos.js';
import { RANKS } from '../../js/data/ranks.js';
import { MATERIAIS } from '../../js/data/materiais.js';

const ATRIBUTOS = ['ninjutsu', 'taijutsu', 'genjutsu', 'selamentos', 'destreza', 'percepcao', 'vigor'];
const idsUnicos = (lista) => new Set(lista.map((x) => x.id)).size === lista.length;

test('há 7 classes iniciais com atributos, recursos e ataque básico', () => {
  assert.equal(CLASSES.length, 7);
  assert.ok(idsUnicos(CLASSES));
  for (const c of CLASSES) {
    assert.deepEqual(Object.keys(c.atributos).sort(), [...ATRIBUTOS].sort(), c.id);
    assert.deepEqual(Object.keys(c.recursos).sort(), ['chakra', 'estamina', 'vida'], c.id);
    assert.equal(typeof c.ataqueBasico, 'number', c.id);
  }
});

test('Iniciado em Taijutsu tem os valores de classes.txt', () => {
  const c = obterClasse('iniciado-taijutsu');
  assert.equal(c.nome, 'Iniciado em Taijutsu');
  assert.equal(c.atributos.taijutsu, 4);
  assert.equal(c.atributos.ninjutsu, 1);
  assert.deepEqual(c.recursos, { vida: 5, chakra: 1, estamina: 3 });
  assert.equal(c.ataqueBasico, 2);
});

test('há 8 vilas com ids únicos', () => {
  assert.equal(VILAS.length, 8);
  assert.ok(idsUnicos(VILAS));
  assert.equal(obterVila('konoha').pais, 'País do Fogo');
});

test('há 14 estados; penalidades apontam para atributos válidos', () => {
  assert.equal(ESTADOS.length, 14);
  assert.ok(idsUnicos(ESTADOS));
  for (const e of ESTADOS) {
    if (e.penalidade) {
      assert.equal(e.penalidade.valor, 3, e.id);
      for (const a of e.penalidade.atributos) assert.ok(ATRIBUTOS.includes(a), `${e.id}: ${a}`);
    }
    if (e.dado) assert.ok(['vantagem', 'desvantagem'].includes(e.dado), e.id);
  }
  assert.deepEqual(obterEstado('quebrado').penalidade, { atributos: ['genjutsu'], valor: 3 });
  assert.deepEqual(obterEstado('cegueira').penalidade.atributos, ['percepcao', 'taijutsu', 'ninjutsu']);
  assert.equal(obterEstado('exposto').dado, 'desvantagem');
  assert.equal(obterEstado('preservado').dado, 'vantagem');
});

test('elementos, ranks e materiais', () => {
  assert.deepEqual(ELEMENTOS.map((e) => e.id), ['suiton', 'doton', 'katon', 'futon', 'raiton', 'senjutsu']);
  assert.deepEqual(RANKS, ['D', 'C', 'B', 'A', 'S']);
  assert.deepEqual(MATERIAIS.map((m) => m.rank), ['C', 'B', 'A', 'S']);
});
