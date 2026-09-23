import test from 'node:test';
import assert from 'node:assert/strict';
import { obterCaminho, definirCaminho, lerValorDoInput } from '../../js/ui/bind.js';

test('obterCaminho navega objetos e arrays', () => {
  const o = { a: { b: [10, { c: 'x' }] }, n: 0 };
  assert.equal(obterCaminho(o, 'a.b.0'), 10);
  assert.equal(obterCaminho(o, 'a.b.1.c'), 'x');
  assert.equal(obterCaminho(o, 'n'), 0);
  assert.equal(obterCaminho(o, 'a.z.q'), undefined);
});

test('definirCaminho grava, cria intermediários e devolve o objeto', () => {
  const o = { a: { b: ['', ''] } };
  assert.equal(definirCaminho(o, 'a.b.1', 'kunai'), o);
  assert.equal(o.a.b[1], 'kunai');
  definirCaminho(o, 'novo.campo', 5);
  assert.equal(o.novo.campo, 5);
});

test('lerValorDoInput tipa checkbox, número e texto', () => {
  assert.equal(lerValorDoInput({ type: 'checkbox', checked: true, dataset: {} }), true);
  assert.equal(lerValorDoInput({ type: 'number', value: '12', min: '0', max: '20', dataset: {} }), 12);
  assert.equal(lerValorDoInput({ type: 'number', value: '99', min: '0', max: '20', dataset: {} }), 20);
  assert.equal(lerValorDoInput({ type: 'number', value: '-4', min: '0', max: '20', dataset: {} }), 0);
  assert.equal(lerValorDoInput({ type: 'number', value: 'abc', min: '', max: '', dataset: {} }), 0);
  assert.equal(lerValorDoInput({ type: 'text', value: '7', dataset: { tipo: 'numero' } }), 7);
  assert.equal(lerValorDoInput({ type: 'text', value: ' Kaito ', dataset: {} }), ' Kaito ');
  assert.equal(lerValorDoInput({ tagName: 'SELECT', value: 'konoha', dataset: {} }), 'konoha');
});
