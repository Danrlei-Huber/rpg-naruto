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

test('vantagem (Confiante) rola 2d20 e fica com o menor', () => {
  const r = rolarTeste({ atributo: 'taijutsu', valorAtributo: 8, estados: ['confiante'], rng: seq(0.7, 0.2) }); // 15, 5
  assert.equal(r.dado, 'vantagem');
  assert.deepEqual(r.dados, [15, 5]);
  assert.equal(r.dadoEscolhido, 5);
  assert.equal(r.sucesso, true);
});

test('desvantagem (Cegueira) rola 2d20 e fica com o maior', () => {
  const r = rolarTeste({ atributo: 'taijutsu', valorAtributo: 8, estados: ['cegueira'], rng: seq(0.7, 0.2) }); // 15, 5
  assert.equal(r.dado, 'desvantagem');
  assert.equal(r.dadoEscolhido, 15);
  assert.equal(r.sucesso, false);
});

test('Confiante + Cegueira se anulam: 1d20 só', () => {
  const r = rolarTeste({ atributo: 'taijutsu', valorAtributo: 8, estados: ['confiante', 'cegueira'], rng: seq(0.2) });
  assert.equal(r.dado, 'nenhum');
  assert.equal(r.dados.length, 1);
});

test('devolve atributo e valor de entrada para a interface exibir', () => {
  const r = rolarTeste({ atributo: 'percepcao', valorAtributo: 12, rng: seq(0.1) });
  assert.equal(r.atributo, 'percepcao');
  assert.equal(r.valorAtributo, 12);
});

test('1 natural é acerto crítico, mesmo com penalidade que estouraria o atributo', () => {
  const r = rolarTeste({ atributo: 'genjutsu', valorAtributo: 2, estados: ['quebrado'], rng: seq(0) }); // 1 + 3 = 4 > 2
  assert.equal(r.dadoEscolhido, 1);
  assert.equal(r.critico, 'positivo');
  assert.equal(r.sucesso, true);
});

test('20 natural é falha crítica, mesmo com atributo 20', () => {
  const r = rolarTeste({ atributo: 'vigor', valorAtributo: 20, rng: seq(0.99) });
  assert.equal(r.critico, 'negativo');
  assert.equal(r.sucesso, false);
});

test('crítico usa o dado escolhido na vantagem', () => {
  const r = rolarTeste({ atributo: 'vigor', valorAtributo: 5, estados: ['confiante'], rng: seq(0.99, 0) }); // 20 e 1 → 1
  assert.equal(r.critico, 'positivo');
  const s = rolarTeste({ atributo: 'vigor', valorAtributo: 5, rng: seq(0.5) });
  assert.equal(s.critico, null);
});

test('rolarLivre: 1d20 sem estados', async () => {
  const { rolarLivre } = await import('../../js/core/dice.js');
  const r = rolarLivre({ rng: seq(0.45) });
  assert.deepEqual(r.dados, [10]);
  assert.equal(r.dadoEscolhido, 10);
  assert.equal(r.dado, 'nenhum');
});

test('rolarLivre: Confiante fica com o menor, Cegueira com o maior', async () => {
  const { rolarLivre } = await import('../../js/core/dice.js');
  const v = rolarLivre({ estados: ['confiante'], rng: seq(0.5, 0.1) }); // 11 e 3
  assert.deepEqual(v.dados, [11, 3]);
  assert.equal(v.dadoEscolhido, 3);
  assert.equal(v.dado, 'vantagem');
  const d = rolarLivre({ estados: ['cegueira'], rng: seq(0.5, 0.1) });
  assert.equal(d.dadoEscolhido, 11);
  assert.equal(d.dado, 'desvantagem');
});
