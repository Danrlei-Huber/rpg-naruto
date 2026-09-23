import test from 'node:test';
import assert from 'node:assert/strict';
import { rolarDado, rolarTeste } from '../../js/core/dice.js';

// rng determinístico: devolve a sequência dada, em ordem
const seq = (...valores) => { let i = 0; return () => valores[i++]; };

test('rolarDado cobre o intervalo 1..faces', () => {
  assert.equal(rolarDado(20, () => 0), 1);
  assert.equal(rolarDado(20, () => 0.999999), 20);
  assert.equal(rolarDado(6, () => 0.5), 4);
  for (let i = 0; i < 200; i++) {
    const v = rolarDado(20);
    assert.ok(v >= 1 && v <= 20 && Number.isInteger(v));
  }
});

test('teste simples: sucesso quando dado ≤ atributo', () => {
  const r = rolarTeste({ atributo: 'ninjutsu', valorAtributo: 10, rng: seq(0.45) }); // d20 = 10
  assert.equal(r.dados.length, 1);
  assert.equal(r.dadoEscolhido, 10);
  assert.equal(r.modificador, 0);
  assert.equal(r.resultado, 10);
  assert.equal(r.sucesso, true);
  assert.equal(r.dado, 'nenhum');
});

test('teste simples: falha quando dado > atributo', () => {
  const r = rolarTeste({ atributo: 'ninjutsu', valorAtributo: 10, rng: seq(0.5) }); // d20 = 11
  assert.equal(r.sucesso, false);
});

test('penalidade de estado soma ao dado e pode virar falha', () => {
  const r = rolarTeste({ atributo: 'genjutsu', valorAtributo: 10, estados: ['quebrado'], rng: seq(0.45) }); // 10 + 3
  assert.equal(r.modificador, 3);
  assert.deepEqual(r.estadosAplicados, ['quebrado']);
  assert.equal(r.resultado, 13);
  assert.equal(r.sucesso, false);
});

test('estado que não penaliza o atributo não muda nada', () => {
  const r = rolarTeste({ atributo: 'vigor', valorAtributo: 10, estados: ['quebrado'], rng: seq(0.45) });
  assert.equal(r.modificador, 0);
  assert.equal(r.sucesso, true);
});

test('vantagem (Preservado) rola 2d20 e fica com o menor', () => {
  const r = rolarTeste({ atributo: 'taijutsu', valorAtributo: 8, estados: ['preservado'], rng: seq(0.7, 0.2) }); // 15, 5
  assert.equal(r.dado, 'vantagem');
  assert.deepEqual(r.dados, [15, 5]);
  assert.equal(r.dadoEscolhido, 5);
  assert.equal(r.sucesso, true);
});

test('desvantagem (Exposto) rola 2d20 e fica com o maior', () => {
  const r = rolarTeste({ atributo: 'taijutsu', valorAtributo: 8, estados: ['exposto'], rng: seq(0.7, 0.2) }); // 15, 5
  assert.equal(r.dado, 'desvantagem');
  assert.equal(r.dadoEscolhido, 15);
  assert.equal(r.sucesso, false);
});

test('Preservado + Exposto se anulam: 1d20 só', () => {
  const r = rolarTeste({ atributo: 'taijutsu', valorAtributo: 8, estados: ['preservado', 'exposto'], rng: seq(0.2) });
  assert.equal(r.dado, 'nenhum');
  assert.equal(r.dados.length, 1);
});

test('devolve atributo e valor de entrada para a interface exibir', () => {
  const r = rolarTeste({ atributo: 'percepcao', valorAtributo: 12, rng: seq(0.1) });
  assert.equal(r.atributo, 'percepcao');
  assert.equal(r.valorAtributo, 12);
});
