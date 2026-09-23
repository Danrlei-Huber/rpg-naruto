import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render } from '../../../js/ui/secoes/diario.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('diário: identidade e textarea ligada', () => {
  assert.equal(id, 'diario'); assert.equal(titulo, 'Diário');
  assert.match(render(novaFicha(), dados), /<textarea[^>]*data-bind="diario"/);
});
