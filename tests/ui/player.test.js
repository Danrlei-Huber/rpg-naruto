import test from 'node:test';
import assert from 'node:assert/strict';
import { lerVolume, CHAVE_VOLUME, VOLUME_PADRAO } from '../../js/ui/player.js';

const storage = (valor) => ({ getItem: (k) => (k === CHAVE_VOLUME ? valor : null) });

test('lerVolume: padrão de 40% sem valor salvo', () => {
  assert.equal(VOLUME_PADRAO, 0.4);
  assert.equal(lerVolume(storage(null)), 0.4);
  assert.equal(lerVolume(undefined), 0.4);
});

test('lerVolume: usa o valor salvo, limitado entre 0 e 1', () => {
  assert.equal(lerVolume(storage('0.75')), 0.75);
  assert.equal(lerVolume(storage('0')), 0);
  assert.equal(lerVolume(storage('3')), 1);
  assert.equal(lerVolume(storage('-1')), 0);
});

test('lerVolume: valor inválido ou storage quebrado volta ao padrão', () => {
  assert.equal(lerVolume(storage('abc')), 0.4);
  assert.equal(lerVolume({ getItem() { throw new Error('bloqueado'); } }), 0.4);
});
