import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { VILAS } from '../../js/data/vilas.js';
import { fundoDaVila } from '../../js/ui/fundo.js';

test('fundoDaVila: imagem da vila de origem', () => {
  assert.deepEqual(fundoDaVila('suna'), { grande: './assets/fundos/suna.webp', pequena: './assets/fundos/suna-960.webp' });
});

test('fundoDaVila: sem vila ou vila desconhecida usa Konoha', () => {
  assert.equal(fundoDaVila('').grande, './assets/fundos/konoha.webp');
  assert.equal(fundoDaVila(undefined).grande, './assets/fundos/konoha.webp');
  assert.equal(fundoDaVila('xyz').pequena, './assets/fundos/konoha-960.webp');
});

test('toda vila tem as duas imagens de fundo em assets/fundos', () => {
  for (const v of VILAS) {
    for (const caminho of Object.values(fundoDaVila(v.id))) {
      assert.ok(existsSync(new URL(`../../${caminho}`, import.meta.url)), `${v.id}: falta ${caminho}`);
    }
  }
});
