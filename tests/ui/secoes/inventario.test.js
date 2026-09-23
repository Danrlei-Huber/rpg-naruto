import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render, montar } from '../../../js/ui/secoes/inventario.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('identidade', () => { assert.equal(id, 'inventario'); assert.equal(titulo, 'Inventário'); });

test('render tem ryous e 8 + 4 + 2 espaços de mochila', () => {
  const html = render(novaFicha(), dados);
  assert.match(html, /type="number"[^>]*data-bind="inventario\.ryous"/);
  for (let i = 0; i < 8; i++) assert.match(html, new RegExp(`data-bind="inventario\\.costas\\.${i}"`));
  for (let i = 0; i < 4; i++) assert.match(html, new RegExp(`data-bind="inventario\\.cintura\\.${i}"`));
  for (let i = 0; i < 2; i++) assert.match(html, new RegExp(`data-bind="inventario\\.pernas\\.${i}"`));
  assert.doesNotMatch(html, /inventario\.costas\.8"/);
  assert.match(html, /Mochila das costas \(8\)/);
  assert.match(html, /Mochila da cintura \(4\)/);
  assert.match(html, /Mochila das pernas \(2\)/);
});

test('montar existe e não lança sem DOM', () => {
  assert.equal(typeof montar, 'function');
  montar({ addEventListener() {} }, {});
});
