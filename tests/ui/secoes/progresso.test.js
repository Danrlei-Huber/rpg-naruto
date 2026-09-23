import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render } from '../../../js/ui/secoes/progresso.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('identidade', () => { assert.equal(id, 'progresso'); assert.equal(titulo, 'Progresso'); });

test('render tem contadores de missão S..D em ordem, elementos e textos', () => {
  const html = render(novaFicha(), dados);
  const ordem = [...html.matchAll(/data-bind="missoes\.([SABCD])"/g)].map((m) => m[1]);
  assert.deepEqual(ordem, ['S', 'A', 'B', 'C', 'D']);
  for (const e of ['suiton', 'doton', 'katon', 'futon', 'raiton', 'senjutsu']) {
    assert.match(html, new RegExp(`type="checkbox"[^>]*data-bind="elementos\\.${e}"`), e);
  }
  assert.match(html, /Água \(Suiton\)/);
  assert.match(html, /Arte Sábia \(Senjutsu\)/);
  assert.match(html, /<textarea[^>]*data-bind="invocacoes"/);
  assert.match(html, /<textarea[^>]*data-bind="bijuu"/);
  assert.match(html, /<textarea[^>]*data-bind="habilidadesExtras"/);
});
