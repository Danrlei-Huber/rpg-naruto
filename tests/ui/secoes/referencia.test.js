import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render } from '../../../js/ui/secoes/referencia.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

const rx = (s) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

test('referência: identidade', () => { assert.equal(id, 'referencia'); assert.equal(titulo, 'Referência'); });

test('referência lista regras, 15 estados, 5 ranks de material, 7 classes, 8 vilas e 49 clãs', () => {
  const html = render(novaFicha(), dados);
  assert.match(html, /Como jogar/);
  assert.match(html, /d20/);
  for (const e of dados.ESTADOS) assert.match(html, rx(e.nome), e.id);
  for (const r of dados.RANKS_MATERIAL) assert.match(html, new RegExp(`Rank ${r}`));
  for (const m of dados.MATERIAIS) assert.match(html, rx(m.nome), m.nome);
  for (const a of dados.ARMAS_BASICAS) assert.match(html, rx(a.nome), a.nome);
  assert.match(html, /Iniciativa/);
  assert.match(html, /750 mil pessoas/);
  for (const c of dados.CLASSES) assert.match(html, rx(c.nome));
  for (const v of dados.VILAS) assert.match(html, rx(v.nome));
  for (const c of dados.CLAS) assert.match(html, rx(c.nome), c.id);
  assert.doesNotMatch(html, /data-bind=/);
});
